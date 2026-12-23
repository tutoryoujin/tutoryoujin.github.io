/* ============================================================
   한국어 시계가 소리 내는 글 (#163) — AI 음성 소리 파일을 만들 대상.
   시 줄 · 분 줄 · 퀴즈 답(5분 단위). 위 🔊 전체 시각(1,440가지)은 브라우저 TTS 그대로 (유진이 정함).
   tools/audio/build_audio.ts 와 테스트가 쓴다. 페이지 번들에는 안 들어간다.
   ============================================================ */
import { textAudioItems } from "@yj/audio-text";
import { MINUTES, QUIZ_MINUTES, readHour, readMin, readTime } from "./reading";

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);

export const clockAudioList = () =>
  textAudioItems([...HOURS.map(readHour), ...MINUTES.map(readMin), ...HOURS.flatMap((h) => QUIZ_MINUTES.map((m) => readTime(h, m)))]);
