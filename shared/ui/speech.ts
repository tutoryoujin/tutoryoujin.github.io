/* ============================================================
   한국어를 읽어 준다. 모든 🔊 가 speak() 하나를 지난다.
   앱이 setAudioSource() 로 소리 파일 목록을 걸면 파일(mp3)이 먼저,
   없거나 실패하면 브라우저 TTS (#39 · #126).

   iOS Safari 에서 지킬 것 (#40):
   - 첫 speak 는 탭 핸들러 안에서 **동기로**. await · setTimeout 뒤면 조용히 버린다.
   - 말하는 중이 아닐 때 cancel() 하지 않는다. 구버전 WebKit 은 cancel 콜백이
     늦게 와서 바로 뒤의 utterance 까지 지운다 (WebKit 191745).
   - 백그라운드에 갔다 오면 합성기가 멈춰 있을 수 있다 → 숨을 때 비우고, paused 면 resume.
   - 무음 스위치가 켜져 있으면 소리가 안 나는데 코드로 알 수 없다 → SoundHint 로 안내.
   ============================================================ */
export const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;

let voices: SpeechSynthesisVoice[] = [];
/** 말하는 utterance 를 잡아 둔다 — GC 되면 onend 가 안 오는 브라우저가 있다 */
let current: SpeechSynthesisUtterance | null = null;
/** 이 페이지에서 제스처 안의 speak 가 한 번 소리를 냈는지. 그 뒤로만 잠깐 미룰 수 있다 */
let unlocked = false;
let pendingTimer: ReturnType<typeof setTimeout> | undefined;
let sessionTried = false;

/* ---------- 말하는 상태 (#126) ---------- */
/**
 * request: speak() 가 불렸다 · start: 소리가 나기 시작 · end: 끝났거나 끊겼다
 * silent: request 뒤 SILENT_MS 안에 start 가 안 왔다 (소리가 안 나는 기기 · 브라우저)
 * via: file = 소리 파일, tts = 브라우저 TTS
 */
export type SpeechEvent = { type: "request" | "start" | "end" | "silent" } & Speaking;
/** 소리 하나 — 무슨 글을, 어디서(file · tts), 천천히인지 */
export type Speaking = { text: string; via: "file" | "tts"; slow: boolean };
const listeners = new Set<(e: SpeechEvent) => void>();
const emit = (e: SpeechEvent) => listeners.forEach((fn) => fn(e));
/** 지금 소리가 나는 글. 없으면 null */
let active: Speaking | null = null;
const setActive = (next: Speaking | null) => {
  // 상태를 먼저 바꾸고 알린다 — 듣는 쪽(useSyncExternalStore)이 알림 안에서 nowSpeaking() 을 다시 읽는다
  const prev = active;
  active = next;
  if (prev) emit({ type: "end", ...prev });
  if (next) emit({ type: "start", ...next });
};
/** 이만큼 기다려도 소리가 안 나면 안내 */
export const SILENT_MS = 2000;
let silentTimer: ReturnType<typeof setTimeout> | undefined;

/* ---------- 소리 파일 ---------- */
let source: ((text: string) => string | undefined) | null = null;
/** 지금 재생 중인 파일. 재생 중에 GC 되지 않게 잡아 둔다 */
let audio: HTMLAudioElement | null = null;

/**
 * 글 → 소리 파일 주소. 앱이 manifest 로 한 번 건다. 없는 글은 undefined → TTS.
 * null 이면 다시 TTS 만.
 */
export function setAudioSource(fn: ((text: string) => string | undefined) | null) {
  source = fn;
}
const fileFor = (text: string) => (typeof Audio === "undefined" ? undefined : source?.(text));

const isKo = (v: SpeechSynthesisVoice) => (v.lang ?? "").replace("_", "-").toLowerCase().startsWith("ko");
const loadVoices = () => {
  voices = speechSynthesis.getVoices();
};

if (canSpeak) {
  // 목소리 목록은 처음 부를 때 비어 있는 브라우저가 있어서 미리 깨우고, 바뀌면 다시 받는다
  loadVoices();
  speechSynthesis.addEventListener?.("voiceschanged", loadVoices);
  // 백그라운드에서 멈춘 합성기 정리
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAll();
  });
  addEventListener("pageshow", (e) => {
    if ((e as PageTransitionEvent).persisted) stopAll();
  });
}

/** ko-KR 이면서 기기 안 목소리 먼저. 없으면 아무 한국어. 그것도 없으면 undefined (lang 만으로 말하게) */
function koVoice(): SpeechSynthesisVoice | undefined {
  const ko = voices.filter(isKo);
  return ko.find((v) => v.lang.replace("_", "-").toLowerCase() === "ko-kr" && v.localService) ?? ko[0];
}

/** 0.1초 무음 WAV (8kHz · 8bit · mono). 파일 없이 만든다 */
function silentWavUrl(): string {
  const n = 800;
  const b = new DataView(new ArrayBuffer(44 + n));
  const str = (o: number, s: string) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
  str(0, "RIFF");
  b.setUint32(4, 36 + n, true);
  str(8, "WAVEfmt ");
  b.setUint32(16, 16, true);
  b.setUint16(20, 1, true); // PCM
  b.setUint16(22, 1, true); // mono
  b.setUint32(24, 8000, true);
  b.setUint32(28, 8000, true);
  b.setUint16(32, 1, true);
  b.setUint16(34, 8, true);
  str(36, "data");
  b.setUint32(40, n, true);
  for (let i = 0; i < n; i++) b.setUint8(44 + i, 128); // 8bit 의 0 은 128
  return URL.createObjectURL(new Blob([b.buffer], { type: "audio/wav" }));
}
/** 재생 중에 GC 되지 않게 잡아 둔다 */
let silent: HTMLAudioElement | null = null;

/**
 * 무음 스위치 넘기 — 첫 speak 때 두 방법을 **같이** 건다.
 * 무음이어도 TTS 이벤트가 정상으로 와서 어느 쪽이 통했는지 코드로 알 수 없기 때문이다.
 * 하나라도 통하면 들리고, 둘 다 안 되면 아무 일도 없다 (SoundHint 가 안내).
 *  1. iOS 17+ navigator.audioSession = "playback" — 웹판 AVAudioSession
 *  2. iOS 에서만: 무음 <audio> 를 한 번 재생해 페이지 오디오를 미디어 채널로 돌린다
 * 둘 다 speechSynthesis 에 듣는지는 실제 iPhone 에서 확인할 것. #39 의 mp3 도 이걸 쓴다.
 * 탭 핸들러 안에서 동기로 불려야 한다 (play() 가 제스처를 요구).
 */
export function playThroughSilentSwitch() {
  if (sessionTried) return;
  sessionTried = true;
  try {
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession) nav.audioSession.type = "playback";
  } catch {
    /* 지원 안 함 */
  }
  if (!isIOS() || typeof Audio === "undefined") return;
  try {
    silent = new Audio(silentWavUrl());
    silent.play()?.catch(() => {}).finally(() => {
      silent = null;
    });
  } catch {
    silent = null;
  }
}

/** 보통 · 천천히 빠르기. TTS 는 학습자용으로 보통도 조금 느리게, 파일은 원래 빠르기가 보통 */
const RATE = { tts: { normal: 0.8, slow: 0.5 }, file: { normal: 1, slow: 0.8 } };

function ttsSay(text: string, slow: boolean) {
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ko-KR";
  u.rate = RATE.tts[slow ? "slow" : "normal"];
  const v = koVoice();
  if (v) u.voice = v;
  current = u;
  u.onstart = () => {
    unlocked = true;
    if (current === u) started({ text, via: "tts", slow });
  };
  u.onend = u.onerror = () => {
    if (current !== u) return;
    current = null;
    if (active?.text === text) setActive(null);
  };
  speechSynthesis.speak(u);
}

/** 숨을 때 — 합성기 · 파일 · 표시 · 안내 타이머를 모두 비운다 */
function stopAll() {
  clearTimeout(pendingTimer);
  clearTimeout(silentTimer);
  stopFile();
  current = null;
  if (canSpeak) speechSynthesis.cancel();
  setActive(null);
}

function started(next: Speaking) {
  clearTimeout(silentTimer);
  setActive(next);
}

/** 파일을 멈추고 이벤트를 뗀다 — 끊긴 파일의 늦은 onerror 가 TTS 로 넘어가지 않게 */
function stopFile() {
  if (!audio) return;
  const a = audio;
  audio = null;
  a.onplaying = a.onended = a.onerror = null;
  a.pause();
}

/**
 * 파일 재생. play() 는 탭 핸들러 안에서 동기로 부른다 (iOS).
 * 못 받거나 거절되면 같은 글을 TTS 로 — 한 번만.
 */
function playFile(url: string, text: string, slow: boolean) {
  const a = new Audio(url);
  a.preload = "auto";
  a.playbackRate = RATE.file[slow ? "slow" : "normal"];
  a.preservesPitch = true;
  audio = a;
  const fail = () => {
    if (audio !== a) return;
    stopFile();
    if (active?.text === text) setActive(null);
    if (canSpeak) ttsSay(text, slow);
  };
  a.onplaying = () => audio === a && started({ text, via: "file", slow });
  a.onended = () => {
    if (audio !== a) return;
    audio = null;
    if (active?.text === text) setActive(null);
  };
  a.onerror = fail;
  try {
    a.play()?.catch(fail);
  } catch {
    fail();
  }
}

/** 이 글을 소리 낼 수 있는지 — 파일이 있거나 TTS 가 된다 (🔊 를 그릴지) */
export const canSay = (text: string) => canSpeak || !!fileFor(text);

/**
 * 읽어 주기. slow 면 천천히 (🐢).
 * 앞 소리는 끊고 마지막 것만 — 연타해도 쌓이지 않는다.
 */
export function speak(text: string, opts: { slow?: boolean } = {}) {
  if (!text) return;
  const url = fileFor(text);
  if (!url && !canSpeak) return;
  const slow = !!opts.slow;
  playThroughSilentSwitch();
  clearTimeout(pendingTimer);
  clearTimeout(silentTimer);
  stopFile();
  setActive(null);
  const via = url ? "file" : "tts";
  emit({ type: "request", text, via, slow });
  silentTimer = setTimeout(() => emit({ type: "silent", text, via, slow }), SILENT_MS);

  const s = canSpeak ? speechSynthesis : null;
  if (url) {
    // TTS 가 말하는 중일 때만 끊는다 (위 주석: 말하지 않을 때 cancel 금지)
    if (s && (s.speaking || s.pending)) {
      current = null;
      s.cancel();
    }
    return playFile(url, text, slow);
  }
  if (!s) return;
  if (s.paused) s.resume();
  // 말하는 중이 아니면 cancel 하지 않고 바로
  if (!s.speaking && !s.pending) return ttsSay(text, slow);
  current = null;
  s.cancel();
  // 제스처로 한 번 열린 페이지에서만 잠깐 미룬다 — 연타하면 마지막 것만. 처음이면 동기로 바로
  if (unlocked) pendingTimer = setTimeout(() => ttsSay(text, slow), 60);
  else ttsSay(text, slow);
}

/** 말하는 상태가 바뀔 때마다 (말하는 중 표시 · SoundHint). 되돌린 함수로 그만 듣는다 */
export function onSpeech(fn: (e: SpeechEvent) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** 지금 나는 소리 (없으면 null). 바뀔 때만 새 객체라 useSyncExternalStore 에 그대로 쓴다 */
export const nowSpeaking = (): Speaking | null => active;

/**
 * 이 기기에 한국어 목소리가 있는지. 목록이 아직 안 왔으면 null.
 * 없으면 speak() 는 다른 언어 목소리로 한국어를 읽는다 — 학생에게 알려 줘야 한다.
 */
export function hasKoreanVoice(): boolean | null {
  if (!canSpeak) return false;
  if (voices.length === 0) loadVoices();
  if (voices.length === 0) return null;
  return voices.some(isKo);
}

/** 목소리 목록이 바뀌면(처음 도착하면) 부른다. 되돌린 함수로 그만 듣는다 */
export function onVoicesChanged(fn: () => void): () => void {
  if (!canSpeak) return () => {};
  // 캐시가 먼저 갱신되게 loadVoices 다음에 등록된다 (모듈을 불러올 때 이미 걸었다)
  speechSynthesis.addEventListener("voiceschanged", fn);
  return () => speechSynthesis.removeEventListener("voiceschanged", fn);
}

/** iPhone · iPad (iPadOS 는 데스크톱 UA 라 터치 수로 가른다) */
export const isIOS = () =>
  typeof navigator !== "undefined" &&
  (/iP(hone|od|ad)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
