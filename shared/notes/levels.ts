/* 블로그 난이도 (#150) — 글 하나에 TOPIK 급 하나.
   기준은 TOPIK 1~6급 (국립국어원 「국제 통용 한국어 표준 교육과정」과 같은 급). 급마다 어휘 · 문법 목록이 있어 근거를 댈 수 있다.
   CEFR(A1~C2)은 쓰지 않는다 — 한국어와 공식 대응표가 없어 「A1」이라 적으면 근거 없는 주장이 된다.
   문화 글은 본문이 영어라, 급은 글에서 배우는 한국어(카드 · 예문) 기준.
   화면에는 쉬운 말 + 급을 같이 — 처음 온 학습자는 TOPIK 을 모를 수 있다. */
import type { Accent } from "../ui/parts";

export type Topik = 1 | 2 | 3 | 4 | 5 | 6;

/** 쉬운 말 묶음 — 1–2 · 3–4 · 5–6. 칩 색은 분류 칩(무채색)과 헷갈리지 않게 악센트, 글자를 늘 같이 */
export const LEVEL_BANDS = [
  { slug: "beginner", en: "Beginner", ko: "초급", topik: [1, 2], tone: "mint" },
  { slug: "intermediate", en: "Intermediate", ko: "중급", topik: [3, 4], tone: "yellow" },
  { slug: "advanced", en: "Advanced", ko: "고급", topik: [5, 6], tone: "coral" },
] as const satisfies readonly { slug: string; en: string; ko: string; topik: readonly Topik[]; tone: Accent }[];

export type LevelBand = (typeof LEVEL_BANDS)[number];

export type Level = {
  topik: Topik;
  band: LevelBand;
  /** 칩 큰 줄 — 「Beginner · TOPIK 1」 */
  en: string;
  /** 칩 작은 줄 — 「초급 · 토픽 1급」 */
  ko: string;
};

export function levelOf(topik: Topik): Level {
  const band = LEVEL_BANDS.find((b) => (b.topik as readonly number[]).includes(topik))!;
  return { topik, band, en: `${band.en} · TOPIK ${topik}`, ko: `${band.ko} · 토픽 ${topik}급` };
}
