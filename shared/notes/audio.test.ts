import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import manifest from "../../apps/notes/audio-manifest.json";
import { notesAudioList } from "./audio-list";

const pub = fileURLToPath(new URL("../../public/notes/audio/", import.meta.url));
const files: Record<string, string[]> = manifest;

describe("블로그 예문 소리 (#160)", () => {
  const list = notesAudioList();

  it("글의 🔊 문장마다 소리 파일이 있다 — 새 글이면 npm run audio:notes", () => {
    const missing = list.filter((i) => !files[i.text]).map((i) => i.text);
    expect(missing, "소리 없는 문장 — npm run audio:notes").toEqual([]);
  });

  it("manifest 의 문장은 모두 글에 있고, key 가 맞고, mp3 가 있다", () => {
    const byText = new Map(list.map((i) => [i.text, i.key]));
    for (const [text, [key, h]] of Object.entries(files)) {
      expect(byText.get(text), `글에 없는 문장: ${text}`).toBe(key);
      expect(h).toMatch(/^[0-9a-f]{8}$/);
      expect(existsSync(`${pub}${key}.mp3`), `${key}.mp3 없음`).toBe(true);
    }
  });
});
