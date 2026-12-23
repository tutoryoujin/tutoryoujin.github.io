import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { audioKey, hangulAiList, hangulAudioList, sayOf } from "./audio-list";
import manifest from "./audio-manifest.json";

const pub = fileURLToPath(new URL("../../public/hangul-blocks/audio/", import.meta.url));
const files: Record<string, string> = manifest;

describe("한국어 블록 소리 목록 (#39)", () => {
  const list = hangulAudioList();
  const keys = new Set(list.map((i) => i.key));

  it("564개 — 자음 이름 19 · 받침 없는 글자 399 · 낱말 2 · 받침 단어 144", () => {
    expect(list).toHaveLength(564);
    expect(keys.size).toBe(564);
  });

  it("자음만 눌렀을 때의 「그」 줄 · 자모 이름이 들어 있다", () => {
    const texts = new Set(list.map((i) => i.text));
    for (const t of ["그", "크", "흐", "기역", "쌍지읒", "아", "의", "자다", "닭"]) expect(texts).toContain(t);
  });

  it("key 는 유니코드 hex", () => {
    expect(audioKey("가")).toBe("ac00");
    expect(audioKey("기역")).toBe("ae30-c5ed");
  });

  it("자음 + ㅢ 는 표준 발음 [ㅣ], 「의」는 그대로", () => {
    expect(sayOf("희")).toBe("히");
    expect(sayOf("늬")).toBe("니");
    expect(sayOf("의")).toBe("의");
    expect(sayOf("닭")).toBe("닭");
  });

  it("AI 음성은 진짜 낱말만 — 가나다표 · 모음 이름 · 자음 이름은 없다 (#39)", () => {
    const ai = new Set(hangulAiList().map((i) => i.text));
    expect(ai.size).toBe(148);
    for (const t of ["닭", "칼", "자다", "비"]) expect(ai).toContain(t);
    for (const t of ["가", "깨", "꺠", "그", "아", "의", "기역", "쌍기역"]) expect(ai).not.toContain(t);
    for (const k of Object.keys(files)) expect(ai, `AI 목록 밖 key ${k}`).toContain(hangulAudioList().find((i) => i.key === k)?.text);
  });

  it("manifest 의 글은 모두 목록에 있고, mp3 가 있다 — 없으면 npm run audio:hangul", () => {
    for (const [k, h] of Object.entries(files)) {
      expect(keys, `목록에 없는 key ${k}`).toContain(k);
      expect(h).toMatch(/^[0-9a-f]{8}$/);
      expect(existsSync(`${pub}${k}.mp3`), `${k}.mp3 없음`).toBe(true);
    }
  });
});
