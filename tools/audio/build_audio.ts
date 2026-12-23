/* ============================================================
   소리 파일 만들기 — AI 음성 (Google Cloud TTS · Chirp 3 HD Kore).

     npm run audio:hangul                         한국어 블록 (#39) — 진짜 낱말만 (148개)
     npm run audio:notes                          블로그 예문 (#160) — 글의 🔊 문장 + 위젯 문장 (#163)
     npm run audio:ieung · audio:clock · audio:calendar   이응 · 시계 · 달력 (#163) — 앱의 audio-list.ts
     npm run audio:notes -- --only "세 시예요."    이 글만 다시
     npm run audio:hangul -- --force              전부 다시
   바뀐 것 · 없는 것만 만든다.

   1. 목록은 코드에서 뽑는다 (아래 SETS). 손으로 적지 않는다.
      한국어 블록의 가나다표는 AI 가 다른 글자로 읽어서(깨 → [꺠]) 만들지 않는다 — 유진 녹음만.
   2. WAV 로 받아 실제 소리 길이를 잰다. 한 글자만 주면 가끔 빈 소리가 온다 → 짧으면 다시 부른다 (MAX_TRY 번).
      한 글자가 그래도 안 되면 「아, 아」처럼 두 번 읽혀서 뒤의 것만 자른다.
      그래도 안 되면 「아.」처럼 마침표를 붙여 읽힌다 — 「아」는 그냥 주면 늘 빈 소리였다 (#163).
      끝내 안 되면 파일을 만들지 않는다 → 페이지는 브라우저 TTS 로 읽는다.
   3. 앞뒤 무음을 자르고 크기를 맞춰 mp3 로 (ffmpeg — brew install ffmpeg).
        public/<set>/audio/<key>.mp3
        manifest  — 페이지가 번들에 넣는다 (있는 글인지 동기로 안다: iOS 는 play() 를 탭 안에서 동기로)
        state     — 무엇을 어떤 목소리로 읽었는지. 바뀐 것만 다시 만들려고
   4. 다 만들면 새로 만든 글을 출력한다 → 유진이 듣는다. 소리 길이 검사로는 「다른 글자로 읽기」를 못 잡는다.

   키: .env.local 의 GOOGLE_TTS_API_KEY (gitignore). 클라이언트 번들 · CI 에 넣지 않는다.
   CI 는 이 스크립트를 돌리지 않는다 — 커밋한 mp3 만 쓴다.
   ============================================================ */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { hangulAiList, type AudioItem } from "../../apps/hangul-blocks/audio-list";
import { calendarAudioList } from "../../apps/calendar-practice/audio-list";
import { ieungAudioList } from "../../apps/ieung/audio-list";
import { clockAudioList } from "../../apps/korean-clock/audio-list";
import { notesAudioList } from "../../shared/notes/audio-list";

/** 목소리 — 유진이 8개를 비교해 고름 (2026-12-21) */
const VOICE = "ko-KR-Chirp3-HD-Kore";
const RATE = 24000;
/** 빈 소리 다시 부르기 */
const MAX_TRY = 6;
/** 이보다 소리 나는 시간이 짧으면 빈 소리로 본다 */
const MIN_VOICED_MS = 150;
/** 한 글자인데 소리가 이보다 길면 「아~」처럼 끈 것 — 다시 부른다 */
const MAX_ONE_MS = 750;
/** 한 글자인데 이보다 짧으면 잘린 것 — 다시 부른다 */
const MIN_ONE_MS = 200;
/** 10ms 칸의 가장 큰 값이 이걸 넘으면 소리 (약 -30 dBFS) */
const LOUD = 1000;
/** 크기 맞추기 — 소리 부분 RMS 를 이만큼(약 -18 dBFS)으로, 단 가장 큰 값은 PEAK(약 -1.5 dBFS)를 넘지 않게 */
const TARGET_RMS = 4100;
const PEAK = 27500;
const PAD_START_MS = 50;
const PAD_END_MS = 80;
const WORKERS = 4;
/** 분당 요청 한도(429)에 걸리면 이만큼 쉬고 다시 — 몇 번까지 */
const QUOTA_WAIT_MS = 20_000;
const QUOTA_TRIES = 10;

const root = fileURLToPath(new URL("../../", import.meta.url));

/** say · voice 가 같으면 다시 만들지 않는다. src: tts = AI 음성, rec = 유진 녹음(나중에) */
type Entry = { text: string; say: string; voice: string; src: "tts" | "rec"; h: string };

/** { 문장: [key, h] } — 문장은 길어서 key 는 해시 (shared/audio-text.ts). 페이지는 문장으로 찾는다 (shared/ui/textAudio.ts) */
function textSet(slug: string, list: () => AudioItem[]) {
  return {
    list,
    out: `public/${slug}/audio/`,
    manifest: `apps/${slug}/audio-manifest.json`,
    state: `tools/${slug}/audio-state.json`,
    line: (key: string, e: Entry): [string, unknown] => [e.text, [key, e.h]],
  };
}

/** 소리 묶음 — 어디서 목록을 뽑아 어디에 쓰는지. manifest 한 줄의 모양은 페이지가 읽는 모양 */
const SETS: Record<string, { list: () => AudioItem[]; out: string; manifest: string; state: string; line: (key: string, e: Entry) => [string, unknown] }> = {
  // { key: h } — key 가 글에서 바로 나온다 (audioKey)
  "hangul-blocks": {
    list: hangulAiList,
    out: "public/hangul-blocks/audio/",
    manifest: "apps/hangul-blocks/audio-manifest.json",
    state: "tools/hangul-blocks/audio-state.json",
    line: (key, e) => [key, e.h],
  },
  notes: textSet("notes", notesAudioList),
  ieung: textSet("ieung", ieungAudioList),
  "korean-clock": textSet("korean-clock", clockAudioList),
  "calendar-practice": textSet("calendar-practice", calendarAudioList),
};

type State = Record<string, Entry>;

function apiKey(): string | null {
  if (process.env.GOOGLE_TTS_API_KEY) return process.env.GOOGLE_TTS_API_KEY.trim();
  const f = `${root}.env.local`;
  if (!existsSync(f)) return null;
  const line = readFileSync(f, "utf8")
    .split(/\r?\n/)
    .find((l) => l.startsWith("GOOGLE_TTS_API_KEY="));
  return line?.slice("GOOGLE_TTS_API_KEY=".length).trim() || null;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function synth(key: string, text: string): Promise<Int16Array> {
  for (let i = 1; ; i++) {
    try {
      return await synthOnce(key, text);
    } catch (e) {
      if (!(e instanceof QuotaError) || i >= QUOTA_TRIES) throw e;
      await sleep(QUOTA_WAIT_MS);
    }
  }
}

class QuotaError extends Error {}

async function synthOnce(key: string, text: string): Promise<Int16Array> {
  const res = await fetch("https://texttospeech.googleapis.com/v1/text:synthesize", {
    method: "POST",
    headers: { "X-Goog-Api-Key": key, "Content-Type": "application/json" },
    body: JSON.stringify({
      input: { text },
      voice: { languageCode: "ko-KR", name: VOICE },
      audioConfig: { audioEncoding: "LINEAR16", sampleRateHertz: RATE },
    }),
  });
  if (res.status === 429) throw new QuotaError("TTS 429");
  if (!res.ok) throw new Error(`TTS ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const wav = Buffer.from(((await res.json()) as { audioContent: string }).audioContent, "base64");
  // WAV 의 data 묶음을 찾는다 (머리가 늘 44바이트라고 믿지 않는다)
  let p = 12;
  while (p + 8 <= wav.length) {
    const id = wav.toString("ascii", p, p + 4);
    const size = wav.readUInt32LE(p + 4);
    if (id === "data") {
      const body = wav.subarray(p + 8, p + 8 + size);
      return new Int16Array(body.buffer.slice(body.byteOffset, body.byteOffset + body.length));
    }
    p += 8 + size;
  }
  throw new Error("WAV 에 data 가 없어요");
}

/** 10ms 칸마다 소리인지 */
function loudWindows(pcm: Int16Array): boolean[] {
  const win = RATE / 100;
  const out: boolean[] = [];
  for (let i = 0; i + win <= pcm.length; i += win) {
    let peak = 0;
    for (let k = i; k < i + win; k++) peak = Math.max(peak, Math.abs(pcm[k]));
    out.push(peak > LOUD);
  }
  return out;
}

/**
 * 「아, 아」처럼 두 번 읽힌 소리에서 뒤의 것만. 한 글자만 주면 끝내 빈 소리인 글자가 있는데,
 * 두 번 쓰면 거의 늘 소리가 나고 뒤의 것이 끝이 내려가 혼자 읽는 소리에 가깝다.
 * 사이 무음(GAP_MS 넘게)이 정확히 하나일 때만 — 아니면 null (다시 부른다)
 */
const GAP_MS = 120;
function lastOfTwo(pcm: Int16Array): Int16Array | null {
  const loud = loudWindows(pcm);
  const first = loud.indexOf(true);
  const last = loud.lastIndexOf(true);
  if (first < 0) return null;
  const gaps: number[] = [];
  let run = 0;
  for (let i = first; i <= last; i++) {
    if (!loud[i]) run++;
    else {
      if (run * 10 >= GAP_MS) gaps.push(i - run);
      run = 0;
    }
  }
  return gaps.length === 1 ? pcm.slice(gaps[0] * (RATE / 100)) : null;
}

/** 앞뒤 무음 자르기 + 크기 맞추기 + 끝 페이드. 소리가 너무 짧으면 null (빈 소리) */
function clean(pcm: Int16Array, one = false): Int16Array | null {
  const loud = loudWindows(pcm);
  if (loud.filter(Boolean).length * 10 < MIN_VOICED_MS) return null;
  const win = RATE / 100;
  const first = loud.indexOf(true);
  const last = loud.lastIndexOf(true);
  const span = (last - first + 1) * 10;
  if (one && (span > MAX_ONE_MS || span < MIN_ONE_MS)) return null;
  const start = Math.max(0, first * win - (PAD_START_MS * RATE) / 1000);
  const end = Math.min(pcm.length, (last + 1) * win + (PAD_END_MS * RATE) / 1000);
  const cut = pcm.slice(start, end);

  let sum = 0;
  let peak = 1;
  for (const v of cut) {
    sum += v * v;
    peak = Math.max(peak, Math.abs(v));
  }
  const rms = Math.sqrt(sum / cut.length) || 1;
  const gain = Math.min(TARGET_RMS / rms, PEAK / peak);

  const fadeIn = Math.round(RATE * 0.005);
  const fadeOut = Math.round(RATE * 0.01);
  const out = new Int16Array(cut.length);
  for (let i = 0; i < cut.length; i++) {
    const f = Math.min(1, i / fadeIn, (cut.length - 1 - i) / fadeOut);
    out[i] = Math.max(-32768, Math.min(32767, Math.round(cut[i] * gain * f)));
  }
  return out;
}

function toMp3(pcm: Int16Array, file: string) {
  const r = spawnSync(
    "ffmpeg",
    ["-hide_banner", "-loglevel", "error", "-y", "-f", "s16le", "-ar", String(RATE), "-ac", "1", "-i", "pipe:0", "-c:a", "libmp3lame", "-b:a", "48k", file],
    { input: Buffer.from(pcm.buffer) },
  );
  if (r.status !== 0) throw new Error(`ffmpeg: ${r.stderr?.toString() || r.error}`);
}

const sha8 = (f: string) => createHash("sha1").update(readFileSync(f)).digest("hex").slice(0, 8);
const readJson = <T>(f: string, empty: T): T => (existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as T) : empty);
const sorted = <T>(o: Record<string, T>) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));

/** manifest(페이지용) · state(스크립트용) 쓰기. manifest 개수를 돌려준다 */
function save(set: (typeof SETS)[string], state: State): number {
  const manifest = Object.fromEntries(Object.entries(state).map(([k, e]) => set.line(k, e)));
  writeFileSync(root + set.manifest, JSON.stringify(sorted(manifest), null, 0) + "\n");
  mkdirSync(dirname(root + set.state), { recursive: true });
  writeFileSync(root + set.state, JSON.stringify(sorted(state), null, 1) + "\n");
  return Object.keys(manifest).length;
}

async function main() {
  const [name, ...args] = process.argv.slice(2);
  const set = SETS[name];
  if (!set) throw new Error(`묶음 이름: ${Object.keys(SETS).join(" · ")}`);
  const OUT = root + set.out;
  const force = args.includes("--force");
  const onlyArg = args[args.indexOf("--only") + 1];
  const only = args.includes("--only") && onlyArg ? new Set(onlyArg.split(",").map((s) => s.trim())) : null;

  const ffmpeg = spawnSync("ffmpeg", ["-version"]);
  if (ffmpeg.status !== 0) throw new Error("ffmpeg 가 없어요 — brew install ffmpeg");

  const list = set.list();
  const state = readJson<State>(root + set.state, {});
  mkdirSync(OUT, { recursive: true });

  // 목록에서 빠진 글은 파일 · 기록을 지운다
  const keys = new Set(list.map((i) => i.key));
  for (const f of readdirSync(OUT)) {
    const k = f.replace(/\.mp3$/, "");
    if (f.endsWith(".mp3") && !keys.has(k)) {
      unlinkSync(OUT + f);
      delete state[k];
      console.log(`지움: ${f}`);
    }
  }
  for (const k of Object.keys(state)) if (!keys.has(k)) delete state[k];

  const todo = list.filter((i) => {
    if (only) return only.has(i.text);
    const s = state[i.key];
    if (s?.src === "rec") return false; // 녹음이 이긴다
    return force || !s || s.say !== i.say || s.voice !== VOICE || !existsSync(`${OUT}${i.key}.mp3`);
  });

  const key = apiKey();
  if (todo.length && !key) {
    console.log("GOOGLE_TTS_API_KEY 가 없어요 (.env.local) — TTS 는 건너뜀");
  } else if (todo.length) {
    console.log(`${todo.length}개 만들기 (${VOICE})`);
    const made: AudioItem[] = [];
    const failed: AudioItem[] = [];
    const retried: string[] = [];
    const twiced: string[] = [];
    let next = 0;
    let done = 0;
    const work = async () => {
      while (next < todo.length) {
        const item = todo[next++];
        const one = [...item.text].length === 1;
        let pcm: Int16Array | null = null;
        let tries = 0;
        while (!pcm && tries < MAX_TRY) {
          tries++;
          pcm = clean(await synth(key!, item.say), one);
        }
        // 한 글자가 끝내 빈 소리면 두 번 읽혀서 뒤의 것만 (문장은 사이 쉼이 많아 못 가른다)
        let twice = false;
        for (let t = 0; one && !pcm && t < MAX_TRY; t++) {
          const two = lastOfTwo(await synth(key!, `${item.say}, ${item.say}`));
          pcm = two && clean(two, one);
          twice = !!pcm;
        }
        // 그래도 빈 소리면 마침표를 붙여서 — 「아」처럼 그냥은 늘 빈 소리인 글자가 있다
        let dotted = false;
        for (let t = 0; one && !pcm && t < MAX_TRY; t++) {
          pcm = clean(await synth(key!, `${item.say}.`), one);
          dotted = !!pcm;
        }
        if (dotted) twiced.push(`${item.text}(.)`);
        else if (twice) twiced.push(item.text);
        else if (tries > 1) retried.push(`${item.text}(${tries})`);
        const file = `${OUT}${item.key}.mp3`;
        if (pcm) {
          toMp3(pcm, file);
          state[item.key] = { text: item.text, say: item.say, voice: VOICE, src: "tts", h: sha8(file) };
          made.push(item);
        } else {
          // 빈 소리 — 새 파일은 만들지 않는다. 전에 만든 게 있으면 그대로 (없으면 앱은 브라우저 TTS)
          failed.push(item);
        }
        if (++done % 50 === 0) console.log(`  ${done}/${todo.length}`);
      }
    };
    try {
      await Promise.all(Array.from({ length: Math.min(WORKERS, todo.length) }, work));
    } finally {
      // 중간에 멈춰도 만든 것까지는 남긴다 — 다시 돌리면 나머지만
      save(set, state);
    }

    console.log(`\n새로 만듦 ${made.length}개 — 들어 보세요:`);
    console.log(made.map((i) => (i.say === i.text ? i.text : `${i.text}[${i.say}]`)).join(" "));
    if (retried.length) console.log(`\n빈 소리라 다시 부름 (횟수): ${retried.join(" ")}`);
    if (twiced.length) console.log(`\n두 번 읽혀서 뒤의 것만 · (.) 는 마침표를 붙여서 — 특히 들어 보세요: ${twiced.join(" ")}`);
    if (failed.length) console.log(`\n⚠️ 못 만듦 ${failed.length}개 (모두 빈 소리 → 브라우저 TTS): ${failed.map((i) => i.text).join(" ")}`);
  } else {
    console.log("바뀐 것 없음");
  }

  const n = save(set, state);
  console.log(`\nmanifest ${n} / ${list.length}`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
