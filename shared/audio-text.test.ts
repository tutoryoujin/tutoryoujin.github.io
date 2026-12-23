/* ============================================================
   문장 소리 파일 (#160 · #163) — 앱이 소리 내는 글마다 mp3 가 있는지.
   목록(audio-list.ts)이 바뀌면 npm run audio:<묶음> — 안 돌리면 여기서 실패해 배포가 막힌다 (의도한 것).
   ============================================================ */
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import calendarManifest from "../apps/calendar-practice/audio-manifest.json";
import { calendarAudioList } from "../apps/calendar-practice/audio-list";
import ieungManifest from "../apps/ieung/audio-manifest.json";
import { ieungAudioList } from "../apps/ieung/audio-list";
import clockManifest from "../apps/korean-clock/audio-manifest.json";
import { clockAudioList } from "../apps/korean-clock/audio-list";
import notesManifest from "../apps/notes/audio-manifest.json";
import type { TextAudioItem } from "./audio-text";
import { notesAudioList } from "./notes/audio-list";
import { widgetTexts } from "./notes/widget-say";

const SETS: [slug: string, run: string, list: () => TextAudioItem[], manifest: Record<string, string[]>][] = [
  ["notes", "audio:notes", notesAudioList, notesManifest],
  ["ieung", "audio:ieung", ieungAudioList, ieungManifest],
  ["korean-clock", "audio:clock", clockAudioList, clockManifest],
  ["calendar-practice", "audio:calendar", calendarAudioList, calendarManifest],
];

describe.each(SETS)("소리 파일 — %s", (slug, run, listOf, files) => {
  const pub = fileURLToPath(new URL(`../public/${slug}/audio/`, import.meta.url));
  const list = listOf();

  it(`소리 내는 글마다 소리 파일이 있다 — 없으면 npm run ${run}`, () => {
    const missing = list.filter((i) => !files[i.text]).map((i) => i.text);
    expect(missing, `소리 없는 글 — npm run ${run}`).toEqual([]);
  });

  it("manifest 의 글은 모두 목록에 있고, key 가 맞고, mp3 가 있다", () => {
    const byText = new Map(list.map((i) => [i.text, i.key]));
    for (const [text, [key, h]] of Object.entries(files)) {
      expect(byText.get(text), `목록에 없는 글: ${text}`).toBe(key);
      expect(h).toMatch(/^[0-9a-f]{8}$/);
      expect(existsSync(`${pub}${key}.mp3`), `${key}.mp3 없음`).toBe(true);
    }
  });
});

describe("목록 개수 — 범위가 바뀌면 여기도 (#163)", () => {
  it("블로그 위젯 — 띠 12 · 날짜 366", () => {
    expect(widgetTexts()).toHaveLength(378);
    expect(widgetTexts()).toContain("저는 용띠예요.");
    expect(widgetTexts()).toContain("이월 이십구 일.");
  });
  it("시계 — 시 12 · 분 줄 13 · 퀴즈 답 132 (전체 시각 1,440 은 TTS)", () => {
    expect(clockAudioList()).toHaveLength(12 + 13 + 132);
  });
  it("달력 — 월 12 · 퀴즈 답 365 (고른 날짜 전체는 TTS)", () => {
    expect(calendarAudioList()).toHaveLength(12 + 365);
  });
});
