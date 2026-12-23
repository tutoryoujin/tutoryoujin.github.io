/* ============================================================
   블로그 글에서 🔊 로 읽히는 문장 (#160) — AI 음성 소리 파일을 만들 대상.
   Doc 이 Listen 을 그리는 곳과 같게: 예문(ex) · 문장 카드(cards 중 줄 목록) · 쪼갠 문장(segs).
   위젯(띠 찾기 · 오늘 날짜)은 그때그때 바뀌어 브라우저 TTS 그대로.
   tools/audio/build_audio.ts 와 테스트가 쓴다. node:crypto 를 써서 페이지 번들에 넣지 않는다.
   ============================================================ */
import { createHash } from "node:crypto";
import { cardsAsRows, segsKo, type Block } from "../doc";
import { NOTES } from "./index";

/** 이 블록에서 🔊 로 읽는 문장 */
export function listenTexts(b: Block): string[] {
  if (b.t === "ex") return b.items.map((i) => i.ko);
  if (b.t === "cards" && cardsAsRows(b.items)) return b.items.map((i) => i.ko);
  if (b.t === "segs") return [segsKo(b)];
  return [];
}

/** 문장 → 파일 이름. 문장이 길어서 해시 앞 10자리 */
export const noteAudioKey = (text: string) => createHash("sha1").update(text).digest("hex").slice(0, 10);

/** 모든 글의 🔊 문장 (겹치면 하나) */
export function notesAudioList(): { key: string; text: string; say: string }[] {
  const texts = new Set(NOTES.flatMap((n) => n.blocks.flatMap(listenTexts)));
  return [...texts].map((text) => ({ key: noteAudioKey(text), text, say: text }));
}
