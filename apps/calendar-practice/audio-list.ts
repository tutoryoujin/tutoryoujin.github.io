/* ============================================================
   한국어 달력이 소리 내는 글 (#163) — AI 음성 소리 파일을 만들 대상.
   월(연간 탭) · 퀴즈 답(월 + 일). 달력에서 고른 날짜 전체(해가 끝없음)는 브라우저 TTS 그대로 (유진이 정함).
   tools/audio/build_audio.ts 와 테스트가 쓴다. 페이지 번들에는 안 들어간다.
   ============================================================ */
import { textAudioItems } from "@yj/audio-text";
import { quizAnswer, quizDays, readMonth } from "./reading";

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

export const calendarAudioList = () =>
  textAudioItems([...MONTHS.map(readMonth), ...MONTHS.flatMap((m) => Array.from({ length: quizDays(m) }, (_, d) => quizAnswer(m, d + 1)))]);
