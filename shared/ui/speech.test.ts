import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/* speechSynthesis 가짜. speech.ts 는 불러올 때 canSpeak 를 정하므로
   전역을 깐 뒤 매번 새로 import 한다. */
type Voice = { lang: string; name: string; localService: boolean };

class FakeUtterance {
  lang = "";
  rate = 1;
  voice: Voice | null = null;
  onstart: (() => void) | null = null;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(public text: string) {}
}

function setup(initialVoices: Voice[] = []) {
  const vc = new Set<() => void>();
  const synth = {
    speaking: false,
    pending: false,
    paused: false,
    voices: initialVoices,
    getVoices: vi.fn(() => synth.voices),
    speak: vi.fn((_u: FakeUtterance) => {}),
    cancel: vi.fn(),
    resume: vi.fn(),
    addEventListener: (_: string, fn: () => void) => vc.add(fn),
    removeEventListener: (_: string, fn: () => void) => vc.delete(fn),
    fireVoices(v: Voice[]) {
      synth.voices = v;
      vc.forEach((fn) => fn());
    },
  };
  vi.stubGlobal("speechSynthesis", synth);
  vi.stubGlobal("SpeechSynthesisUtterance", FakeUtterance);
  vi.stubGlobal("window", globalThis);
  vi.stubGlobal("document", { hidden: false, addEventListener: () => {} });
  vi.stubGlobal("addEventListener", () => {});
  vi.stubGlobal("navigator", { userAgent: "test", platform: "", maxTouchPoints: 0 });
  return synth;
}

const ko: Voice = { lang: "ko-KR", name: "Yuna", localService: true };
const lastU = (s: ReturnType<typeof setup>) => s.speak.mock.calls.at(-1)![0];

describe("speak()", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("말하는 중이 아니면 cancel 없이 같은 tick 에 말한다", async () => {
    const s = setup([ko]);
    const { speak } = await import("./speech");
    speak("기역");
    expect(s.cancel).not.toHaveBeenCalled();
    expect(s.speak).toHaveBeenCalledTimes(1);
    expect(lastU(s).text).toBe("기역");
    expect(lastU(s).lang).toBe("ko-KR");
    expect(lastU(s).rate).toBe(0.8);
  });

  it("말하는 중이고 아직 unlocked 전이면 cancel 뒤 동기로 말한다", async () => {
    const s = setup([ko]);
    const { speak } = await import("./speech");
    s.speaking = true;
    speak("니은");
    expect(s.cancel).toHaveBeenCalledTimes(1);
    expect(s.speak).toHaveBeenCalledTimes(1);
  });

  it("unlocked 뒤 연타하면 마지막 것만 말한다", async () => {
    const s = setup([ko]);
    const { speak } = await import("./speech");
    speak("가");
    lastU(s).onstart?.(); // 소리가 났다 → unlocked
    s.speaking = true;
    speak("나");
    speak("다");
    speak("라");
    expect(s.speak).toHaveBeenCalledTimes(1);
    vi.runAllTimers();
    expect(s.speak).toHaveBeenCalledTimes(2);
    expect(lastU(s).text).toBe("라");
  });

  it("voiceschanged 가 오면 다음 speak 에 한국어 목소리가 들어간다", async () => {
    const s = setup([]);
    const { speak } = await import("./speech");
    speak("가");
    expect(lastU(s).voice).toBeNull();
    s.fireVoices([{ lang: "en-US", name: "Sam", localService: true }, ko]);
    speak("나");
    expect(lastU(s).voice).toBe(ko);
  });

  it("기기 안 ko-KR 목소리를 먼저 고른다", async () => {
    const remote: Voice = { lang: "ko_KR", name: "Enhanced", localService: false };
    const s = setup([remote, ko]);
    const { speak } = await import("./speech");
    speak("가");
    expect(lastU(s).voice).toBe(ko);
  });

  it("한국어 목소리가 없으면 voice 없이 lang 만 ko-KR", async () => {
    const s = setup([{ lang: "en-US", name: "Sam", localService: true }]);
    const { speak, hasKoreanVoice } = await import("./speech");
    speak("가");
    expect(lastU(s).voice).toBeNull();
    expect(lastU(s).lang).toBe("ko-KR");
    expect(hasKoreanVoice()).toBe(false);
  });

  it("paused 면 resume 한다", async () => {
    const s = setup([ko]);
    const { speak } = await import("./speech");
    s.paused = true;
    speak("가");
    expect(s.resume).toHaveBeenCalled();
  });

  it("onSpeech 는 request → start → end 를 알리고, 끊으면 그만 듣는다", async () => {
    const s = setup([ko]);
    const { speak, onSpeech, nowSpeaking } = await import("./speech");
    const seen: string[] = [];
    const off = onSpeech((e) => seen.push(`${e.type}:${e.text}:${e.via}`));
    speak("가");
    expect(nowSpeaking()).toBeNull();
    lastU(s).onstart?.();
    expect(nowSpeaking()).toEqual({ text: "가", via: "tts", slow: false });
    lastU(s).onend?.();
    expect(nowSpeaking()).toBeNull();
    off();
    speak("나");
    expect(seen).toEqual(["request:가:tts", "start:가:tts", "end:가:tts"]);
  });

  it("end 를 알릴 때 nowSpeaking() 은 이미 null — 화면이 알림 안에서 다시 읽는다", async () => {
    const s = setup([ko]);
    const { speak, onSpeech, nowSpeaking } = await import("./speech");
    const seen: unknown[] = [];
    onSpeech((e) => e.type === "end" && seen.push(nowSpeaking()));
    speak("가");
    lastU(s).onstart?.();
    lastU(s).onend?.();
    expect(seen).toEqual([null]);
  });

  it("새 speak 는 앞 소리의 말하는 중 표시를 바로 끝낸다", async () => {
    const s = setup([ko]);
    const { speak, nowSpeaking } = await import("./speech");
    speak("가");
    const first = lastU(s);
    first.onstart?.();
    s.speaking = true;
    speak("나");
    expect(nowSpeaking()).toBeNull();
    first.onerror?.(); // 끊긴 utterance 의 늦은 이벤트는 무시
    vi.runAllTimers();
    lastU(s).onstart?.();
    expect(nowSpeaking()?.text).toBe("나");
  });

  it(`SILENT_MS 안에 소리가 시작되지 않으면 silent`, async () => {
    setup([ko]);
    const { speak, onSpeech, SILENT_MS } = await import("./speech");
    const fn = vi.fn();
    onSpeech((e) => e.type === "silent" && fn(e.text));
    speak("가");
    vi.advanceTimersByTime(SILENT_MS);
    expect(fn).toHaveBeenCalledWith("가");
  });

  it("소리가 시작되면 silent 가 오지 않는다", async () => {
    const s = setup([ko]);
    const { speak, onSpeech } = await import("./speech");
    const fn = vi.fn();
    onSpeech((e) => e.type === "silent" && fn());
    speak("가");
    lastU(s).onstart?.();
    vi.runAllTimers();
    expect(fn).not.toHaveBeenCalled();
  });

  it("slow 면 TTS 를 더 천천히", async () => {
    const s = setup([ko]);
    const { speak } = await import("./speech");
    speak("가", { slow: true });
    expect(lastU(s).rate).toBe(0.5);
  });

  it("iOS 첫 speak 에 audioSession 과 무음 <audio> 를 같이 건다 (한 번만, 동기로)", async () => {
    const s = setup([ko]);
    const nav = { userAgent: "iPhone", platform: "iPhone", maxTouchPoints: 5, audioSession: { type: "auto" } };
    vi.stubGlobal("navigator", nav);
    const play = vi.fn(() => Promise.resolve());
    vi.stubGlobal("Audio", vi.fn(() => ({ play })));
    vi.stubGlobal("URL", { createObjectURL: () => "blob:silent" });
    const { speak } = await import("./speech");
    speak("가");
    expect(nav.audioSession.type).toBe("playback");
    expect(play).toHaveBeenCalledTimes(1);
    expect(s.speak).toHaveBeenCalledTimes(1);
    speak("나");
    expect(play).toHaveBeenCalledTimes(1);
  });

  it("iOS 가 아니면 무음 <audio> 를 틀지 않는다", async () => {
    setup([ko]);
    const A = vi.fn();
    vi.stubGlobal("Audio", A);
    const { speak } = await import("./speech");
    speak("가");
    expect(A).not.toHaveBeenCalled();
  });

  it("play() 가 거절돼도 speak 는 그대로 말한다", async () => {
    const s = setup([ko]);
    vi.stubGlobal("navigator", { userAgent: "iPhone", platform: "iPhone", maxTouchPoints: 5 });
    vi.stubGlobal("Audio", vi.fn(() => ({ play: () => Promise.reject(new Error("NotAllowedError")) })));
    vi.stubGlobal("URL", { createObjectURL: () => "blob:silent" });
    const { speak } = await import("./speech");
    speak("가");
    expect(s.speak).toHaveBeenCalledTimes(1);
  });

  it("목록이 아직 비었으면 hasKoreanVoice 는 null", async () => {
    setup([]);
    const { hasKoreanVoice } = await import("./speech");
    expect(hasKoreanVoice()).toBeNull();
  });
});

/* ---------- 소리 파일 (#39 · #126) ---------- */
class FakeAudio {
  static made: FakeAudio[] = [];
  static reject = false;
  playbackRate = 1;
  preservesPitch = false;
  preload = "";
  onplaying: (() => void) | null = null;
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  play = vi.fn(() => (FakeAudio.reject ? Promise.reject(new Error("NotAllowedError")) : Promise.resolve()));
  pause = vi.fn();
  constructor(public src: string) {
    FakeAudio.made.push(this);
  }
}

describe("speak() — 소리 파일", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
    FakeAudio.made = [];
    FakeAudio.reject = false;
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  async function withFiles() {
    const s = setup([ko]);
    vi.stubGlobal("Audio", FakeAudio);
    const mod = await import("./speech");
    mod.setAudioSource((t) => (t === "가" ? "/a/ac00.mp3" : undefined));
    return { s, ...mod };
  }

  it("파일이 있으면 TTS 대신 파일을 같은 tick 에 튼다", async () => {
    const { s, speak } = await withFiles();
    speak("가");
    expect(FakeAudio.made).toHaveLength(1);
    expect(FakeAudio.made[0].src).toBe("/a/ac00.mp3");
    expect(FakeAudio.made[0].play).toHaveBeenCalledTimes(1);
    expect(s.speak).not.toHaveBeenCalled();
  });

  it("파일이 없는 글은 TTS", async () => {
    const { s, speak } = await withFiles();
    speak("나");
    expect(FakeAudio.made).toHaveLength(0);
    expect(s.speak).toHaveBeenCalledTimes(1);
  });

  it("slow 면 파일은 0.8배, 높이는 그대로", async () => {
    const { speak } = await withFiles();
    speak("가", { slow: true });
    expect(FakeAudio.made[0].playbackRate).toBe(0.8);
    expect(FakeAudio.made[0].preservesPitch).toBe(true);
  });

  it("play() 가 거절되면 TTS 로 한 번만 넘어간다", async () => {
    const { s, speak } = await withFiles();
    FakeAudio.reject = true;
    speak("가");
    await vi.runAllTimersAsync();
    FakeAudio.made[0].onerror?.(); // 늦게 온 onerror 로 두 번 읽지 않는다
    expect(s.speak).toHaveBeenCalledTimes(1);
    expect(lastU(s).text).toBe("가");
  });

  it("파일 재생도 start · end 를 알린다", async () => {
    const { speak, nowSpeaking } = await withFiles();
    speak("가");
    FakeAudio.made[0].onplaying?.();
    expect(nowSpeaking()).toEqual({ text: "가", via: "file", slow: false });
    FakeAudio.made[0].onended?.();
    expect(nowSpeaking()).toBeNull();
  });

  it("다음 speak 는 앞 파일을 멈춘다", async () => {
    const { speak } = await withFiles();
    speak("가");
    speak("나");
    expect(FakeAudio.made[0].pause).toHaveBeenCalled();
  });

  it("TTS 가 없어도 파일이 있는 글은 소리 낼 수 있다", async () => {
    vi.stubGlobal("Audio", FakeAudio);
    vi.stubGlobal("window", {});
    vi.stubGlobal("navigator", { userAgent: "test", platform: "", maxTouchPoints: 0 });
    const { canSpeak, canSay, setAudioSource } = await import("./speech");
    setAudioSource((t) => (t === "가" ? "/a/ac00.mp3" : undefined));
    expect(canSpeak).toBe(false);
    expect(canSay("가")).toBe(true);
    expect(canSay("나")).toBe(false);
  });
});
