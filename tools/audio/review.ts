/* ============================================================
   들어 보기용 묶음 — AI 음성을 사람이 한 번에 듣게 이어 붙인다.

     npm run audio:review

   tools/audio/.review/ 에 쓴다 (gitignore — 저장소에 넣지 않는다).
     01-<글>.mp3 …   블로그 글마다 🔊 문장 (0.9초 쉼)
     20-블록낱말N.mp3  한국어 블록 낱말 26개씩 (0.6초 쉼)
     30-…            이응 · 시계 · 달력 · 블로그 위젯 (#163) — 40개씩
     순서.txt          파일마다 몇 번째가 무슨 글인지 — 이상한 건 「07번 5번째」처럼 적는다
   ffmpeg 가 있어야 한다 (mac: brew install ffmpeg · Windows: winget install Gyan.FFmpeg).
   소리 길이 검사로는 「다른 글자로 읽기」를 못 잡는다 → 사람이 듣는 게 마지막 검사.
   ============================================================ */
import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { calendarAudioList } from "../../apps/calendar-practice/audio-list";
import { hangulAiList } from "../../apps/hangul-blocks/audio-list";
import { ieungAudioList } from "../../apps/ieung/audio-list";
import { clockAudioList } from "../../apps/korean-clock/audio-list";
import { textAudioItems, type TextAudioItem } from "../../shared/audio-text";
import { NOTES } from "../../shared/notes";
import { listenTexts, noteAudioKey } from "../../shared/notes/audio-list";
import { widgetTexts } from "../../shared/notes/widget-say";

/** ffmpeg 목록 파일 안의 경로는 / 로 (Windows 의 \ 는 이스케이프로 읽힌다) */
const fwd = (p: string) => p.replace(/\\/g, "/");
const root = fwd(fileURLToPath(new URL("../../", import.meta.url)));
const OUT = `${root}tools/audio/.review/`;

function ffmpeg(args: string[]) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args]);
  if (r.status !== 0) throw new Error(`ffmpeg: ${r.stderr?.toString() || r.error}`);
}

/** 쉼 파일 */
function gap(sec: number): string {
  const f = `${OUT}gap-${sec}.mp3`;
  ffmpeg(["-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", String(sec), "-c:a", "libmp3lame", "-b:a", "48k", f]);
  return f;
}

/** 파일들을 쉼을 두고 이어 붙인다 */
function join(name: string, files: string[], pause: string) {
  const list = `${OUT}list.txt`;
  writeFileSync(list, files.flatMap((f) => [`file '${f}'`, `file '${pause}'`]).join("\n"));
  ffmpeg(["-f", "concat", "-safe", "0", "-i", list, "-c:a", "libmp3lame", "-b:a", "64k", `${OUT}${name}.mp3`]);
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
let txt = "";

// 블로그 — 글마다. 앞 글에 나온 문장은 다시 넣지 않는다
const g9 = gap(0.9);
const seen = new Set<string>();
NOTES.forEach((n, i) => {
  const texts = [...new Set(n.blocks.flatMap(listenTexts))].filter((t) => !seen.has(t));
  texts.forEach((t) => seen.add(t));
  if (!texts.length) return;
  const name = `${String(i + 1).padStart(2, "0")}-${n.slug}`;
  join(name, texts.map((t) => `${root}public/notes/audio/${noteAudioKey(t)}.mp3`), g9);
  txt += `${name} (${texts.length})\n${texts.map((t, k) => `  ${k + 1}. ${t}`).join("\n")}\n\n`;
});

// 한국어 블록 낱말 — 26개씩
const g6 = gap(0.6);
const words = hangulAiList();
for (let k = 0; k * 26 < words.length; k++) {
  const part = words.slice(k * 26, k * 26 + 26);
  const name = `${20 + k}-블록낱말${k + 1}`;
  join(name, part.map((i) => `${root}public/hangul-blocks/audio/${i.key}.mp3`), g6);
  txt += `${name} (${part.length})\n  ${part.map((i, n) => `${n + 1}.${i.text}`).join("  ")}\n\n`;
}

// 이응 · 시계 · 달력 · 블로그 위젯 — 40개씩 (#163)
const sets: [string, string, TextAudioItem[]][] = [
  ["이응", "ieung", ieungAudioList()],
  ["시계", "korean-clock", clockAudioList()],
  ["달력", "calendar-practice", calendarAudioList()],
  ["블로그위젯", "notes", textAudioItems(widgetTexts())],
];
let no = 30;
for (const [label, dir, items] of sets) {
  for (let k = 0; k * 40 < items.length; k++) {
    const part = items.slice(k * 40, k * 40 + 40);
    const name = `${no++}-${label}${k + 1}`;
    join(name, part.map((i) => `${root}public/${dir}/audio/${i.key}.mp3`), g6);
    txt += `${name} (${part.length})\n${part.map((i, n) => `  ${n + 1}. ${i.text}`).join("\n")}\n\n`;
  }
}

for (const f of [`${OUT}list.txt`, g9, g6]) rmSync(f);
writeFileSync(`${OUT}순서.txt`, txt);
console.log(`${OUT} — 블로그 ${seen.size}문장 · 블록 낱말 ${words.length}개`);
