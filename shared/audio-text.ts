/* ============================================================
   문장 → 소리 파일 목록 (#160 · #163) — 블로그 · 이응 · 시계 · 달력이 같이 쓴다.
   파일 이름은 문장 sha1 앞 10자리 (문장이 길고 한글이라). manifest 는 { 문장: [key, mp3 sha1 앞 8자리] }.
   node:crypto 를 써서 페이지 번들에 넣지 않는다 — tools/audio/build_audio.ts 와 테스트만.
   페이지 쪽은 shared/ui/textAudio.ts
   ============================================================ */
import { createHash } from "node:crypto";

export type TextAudioItem = { key: string; text: string; say: string };

export const textAudioKey = (text: string) => createHash("sha1").update(text).digest("hex").slice(0, 10);

/** 겹치는 문장은 하나로 */
export const textAudioItems = (texts: string[]): TextAudioItem[] => [...new Set(texts)].map((text) => ({ key: textAudioKey(text), text, say: text }));
