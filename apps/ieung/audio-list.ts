/* ============================================================
   한국어 이응이 소리 내는 글 전부 (#163) — AI 음성 소리 파일을 만들 대상.
   손으로 적지 않고 data.ts 에서 뽑는다. App.tsx 의 speak() 와 같은 글이어야 파일을 찾는다.
   tools/audio/build_audio.ts 와 테스트가 쓴다. 페이지 번들에는 안 들어간다.
   ============================================================ */
import { compose } from "@yj/korean/hangul";
import { textAudioItems } from "@yj/audio-text";
import { linked, MOUTH_MODES, MOVES, NG_WORDS, PAIRS, pairLoop, SILENT_WORDS, STAYS, SWITCH_VOWELS } from "./data";

export const ieungAudioList = () =>
  textAudioItems([
    // 두 얼굴 스위치 — 아 / 앙 (위 · 아래)
    ...SWITCH_VOWELS.flatMap(({ v }) => [compose("ㅇ", v, "")!, compose("ㅇ", v, "ㅇ")!]),
    ...SILENT_WORDS.map((w) => w.ko),
    ...NG_WORDS.map((w) => w.ko),
    // ng ≠ g — 입 모양 · 짝 · ⇄ · 듣기 퀴즈 답
    ...MOUTH_MODES.map((x) => x.syl),
    ...PAIRS.flatMap((p) => [p.ng.ko, p.g.ko, pairLoop(p)]),
    // 이어 읽기 — 넘어가는 예 · 안 넘어가는 예(⭕ 그대로 / ❌ g 로 넘긴 것)
    ...MOVES.map((w) => w.ko),
    ...STAYS.flatMap((w) => [w.ko, linked(w.ko, true)]),
  ]);
