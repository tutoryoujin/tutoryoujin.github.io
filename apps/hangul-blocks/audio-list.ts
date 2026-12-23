/* ============================================================
   한국어 블록이 소리 낼 수 있는 글 목록 (#39) — 소리 파일을 만들 대상.
   손으로 적지 않고 앱 데이터에서 뽑는다: WORDS 가 바뀌면 목록도 바뀐다.
   녹음 대본은 전부(hangulAudioList), AI 음성은 진짜 낱말만(hangulAiList).
   tools/audio/build_audio.ts 와 audio.test.ts 가 쓴다. 앱 번들에는 안 들어간다.
   ============================================================ */
import { CHO, JUNG, compose, decompose } from "@yj/korean/hangul";
import { AIR_PAIRS, CONSONANTS, MIXED, VOWELS, Y_PAIRS } from "./glyphs";
import { WORDS } from "./words";

/** 글자마다 유니코드 hex 를 - 로 잇는다. 가 → ac00, 기역 → ae30-c5ed (파일 이름에 한글을 넣지 않는다) */
export const audioKey = (text: string) => [...text].map((c) => c.codePointAt(0)!.toString(16)).join("-");

/**
 * 실제로 읽힐 소리. 자음 + ㅢ 는 표준 발음 [ㅣ] — 늬 [니] · 희 [히] (표준 발음법 제5항, #39 결정).
 * ㅇ 줄의 「의」만 [의]. 그 밖에는 글 그대로 (받침은 목소리가 표준 발음으로 읽는다: 닭 [닥])
 */
export function sayOf(text: string): string {
  const d = [...text].length === 1 ? decompose(text) : null;
  if (d && d.jung === "ㅢ" && d.cho !== "ㅇ") return compose(d.cho, "ㅣ", d.jong)!;
  return text;
}

export type AudioItem = { key: string; text: string; say: string };

/** 만들기 · 획 하나 더 · 자모표에서 speak() 로 나가는 글 전부. 순서는 대본 순서 */
export function hangulAudioList(): AudioItem[] {
  const texts = [
    // 자모표 · 자모 이름
    ...Object.values(CONSONANTS).map((g) => g.ko),
    ...Object.values(VOWELS).map((g) => g.ko),
    ...Object.values(MIXED).map((g) => g.ko),
    // 받침 없는 글자 전부 (19 × 21) — 만들기 · 획 하나 더 · 자음만 눌렀을 때의 「그」 줄
    ...CHO.flatMap((c) => JUNG.map((j) => compose(c, j)!)),
    // 획 하나 더의 소리 · 낱말
    ...[...AIR_PAIRS, ...Y_PAIRS].flatMap((p) => [...p.syl, ...(p.words ?? []).map(([w]) => w)]),
    // 받침 있는 한 글자 단어
    ...Object.keys(WORDS),
  ];
  return [...new Set(texts)].map((text) => ({ key: audioKey(text), text, say: sayOf(text) }));
}

/**
 * AI 음성으로 만들 것 — 진짜 낱말만 (#39, 2026-12-21 결정).
 * 뜻 없는 한 글자(가나다표 · 모음 이름)는 AI 가 다른 글자로 읽어서(깨 → [꺠]) 유진 녹음만.
 * 받침 단어 · 획 하나 더의 낱말(비 · 피 · 자다 · 차다).
 * 자음 이름(기역 · 니은 …)도 빼 둔다 — 유진이 들어 보니 어색했다 (#39, 2026-12-23). 녹음 전까지 브라우저 TTS
 */
export function hangulAiList(): AudioItem[] {
  const words = new Set([
    ...[...AIR_PAIRS, ...Y_PAIRS].flatMap((p) => (p.words ?? []).map(([w]) => w)),
    ...Object.keys(WORDS),
  ]);
  return hangulAudioList().filter((i) => words.has(i.text));
}
