/* ============================================================
   블로그 위젯이 🔊 로 읽는 문장 (#163) — 위젯과 소리 목록(audio-list.ts)이 같은 함수를 쓴다.
   글자가 하나라도 다르면 소리 파일을 못 찾아 브라우저 TTS 로 읽는다.
   ============================================================ */
import { readDate } from "../korean/date";
import { TTI, ttiName, type Tti } from "../korean/tti";

/** 띠 찾기 — 저는 용띠예요. */
export const ttiSay = (t: Tti) => `저는 ${ttiName(t)}예요.`;

/** 오늘 날짜 — 십이월 이십삼 일. */
export const dateSay = (m: number, d: number) => `${readDate(m, d)}.`;

/** 위젯이 읽을 수 있는 문장 전부 — 띠 12 · 날짜 366 (윤년 2월 29일까지) */
export function widgetTexts(): string[] {
  const days = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return [...TTI.map(ttiSay), ...days.flatMap((n, i) => Array.from({ length: n }, (_, d) => dateSay(i + 1, d + 1)))];
}
