/* ============================================================
   블로그 글에서 🔊 로 읽히는 문장 (#160) — AI 음성 소리 파일을 만들 대상.
   Doc 이 Listen 을 그리는 곳과 같게: 예문(ex) · 문장 카드(cards 중 줄 목록) · 쪼갠 문장(segs).
   위젯(띠 찾기 · 오늘 날짜)이 읽을 수 있는 문장도 전부 (#163, widget-say.ts).
   tools/audio/build_audio.ts 와 테스트가 쓴다. node:crypto 를 써서 페이지 번들에 넣지 않는다.
   ============================================================ */
import { textAudioItems, textAudioKey } from "../audio-text";
import { cardsAsRows, segsKo, type Block } from "../doc";
import { NOTES } from "./index";
import { widgetTexts } from "./widget-say";

/** 이 블록에서 🔊 로 읽는 문장 */
export function listenTexts(b: Block): string[] {
  if (b.t === "ex") return b.items.map((i) => i.ko);
  if (b.t === "cards" && cardsAsRows(b.items)) return b.items.map((i) => i.ko);
  if (b.t === "segs") return [segsKo(b)];
  return [];
}

/** 문장 → 파일 이름 */
export const noteAudioKey = textAudioKey;

/** 모든 글의 🔊 문장 + 위젯 문장 (겹치면 하나) */
export const notesAudioList = () => textAudioItems([...NOTES.flatMap((n) => n.blocks.flatMap(listenTexts)), ...widgetTexts()]);
