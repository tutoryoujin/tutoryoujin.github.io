/* 글 /notes/ (#50) — 글을 더하면 목록 · 주소 · 검색 메타 · 앱 링크에 저절로 들어가는지 */
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { APPS } from "../apps";
import { cardsAsRows, docHtml, headingId, headings, keepTogether, segsKo } from "../doc";
import { FEED_PATH, headTags, jsonLd, llmsTxt, pageMeta, prerenderHtml, rssXml, sitemapXml } from "../seo";
import { readMonth, WEEK } from "../korean/date";
import { PAGES } from "../pages";
import {
  CATEGORIES,
  categoryBySlug,
  categoryOf,
  filterNotes,
  LEVEL_BANDS,
  levelOf,
  liveBands,
  liveCategories,
  moreIn,
  neighbors,
  noteBySlug,
  noteLevel,
  NOTE_UI,
  TOC_MIN,
  NOTES,
  NOTES_PER_PAGE,
  NOTES_INTRO,
  NOTES_TITLE,
  notesForApp,
  notesIn,
  pageList,
  paginate,
  practiceHref,
  sameCategory,
  type Topik,
} from "./index";

const HANJA = /[一-鿿]/;

describe("글 원본", () => {
  it("주소는 영어 소문자 낱말, 겹치지 않는다", () => {
    for (const n of NOTES) expect(n.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(new Set(NOTES.map((n) => n.slug)).size).toBe(NOTES.length);
  });
  it("날짜 · 최신순", () => {
    for (const n of NOTES) expect(n.added).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect([...NOTES].sort((a, b) => b.added.localeCompare(a.added))).toEqual(NOTES);
  });
  it("관련 앱은 있는 앱", () => {
    for (const n of NOTES) for (const s of n.apps) expect(APPS.map((a) => a.slug), n.slug).toContain(s);
  });
  it("제목 · 소개 · 배우는 한국어(예문 · 카드 · 이응이)는 한국어 + 영어, 한자 없음", () => {
    for (const n of NOTES) {
      const learn = n.blocks.flatMap((b) => (b.t === "ex" || b.t === "cards" || b.t === "segs" ? b.items : b.t === "ieung" ? [b] : []));
      for (const i of [n.title, n.summary, ...learn]) {
        expect(i.ko, `${n.slug} ${JSON.stringify(i)}`).toMatch(/[가-힣]/);
        expect(i.en, `${n.slug} ${JSON.stringify(i)}`).toMatch(/[A-Za-z]/);
        expect(i.ko + i.en, n.slug).not.toMatch(HANJA);
      }
    }
  });
  it("설명 글(소제목 · 문단 · 알아 두기 · 목록 · 링크)은 영어만 — 한국어 병기 없음 (#122)", () => {
    for (const n of NOTES)
      for (const b of n.blocks) {
        const prose = b.t === "list" ? b.items : b.t === "h" || b.t === "p" || b.t === "tip" || b.t === "link" ? [b] : [];
        for (const i of prose) {
          expect(i.ko, `${n.slug} ${i.en}`).toBeUndefined();
          expect(i.en, n.slug).toMatch(/[A-Za-z]/);
          expect(i.en, n.slug).not.toMatch(HANJA);
        }
      }
  });
  it("바깥 링크는 https", () => {
    for (const n of NOTES) for (const b of n.blocks) if (b.t === "link") expect(b.href, n.slug).toMatch(/^https:\/\//);
  });
  it("그림: public 에 파일이 있고, 영어 alt, 출처는 tools/notes/images.json 과 같다 — 남의 사진은 credit 필수 (#137)", () => {
    const credits = JSON.parse(readFileSync("tools/notes/images.json", "utf-8")) as Record<string, { kind: string; source?: string }>;
    for (const n of NOTES)
      for (const b of n.blocks) {
        if (b.t !== "img") continue;
        expect(b.src, n.slug).toMatch(new RegExp(`^/notes/${n.slug}/[a-z0-9-]+\\.webp$`));
        expect(existsSync(`public${b.src}`), b.src).toBe(true);
        expect(b.alt, b.src).toMatch(/[A-Za-z]/);
        const c = credits[b.src.replace(/^\/notes\//, "").replace(/\.webp$/, "")];
        expect(c, b.src).toBeDefined();
        if (c.kind === "photo") {
          expect(b.credit?.href, b.src).toBe(c.source);
          expect(b.credit?.text, b.src).toMatch(/[A-Za-z]/);
        } else expect(b.credit, b.src).toBeUndefined();
      }
  });
});

describe("글 페이지 — 검색 · 정적 본문", () => {
  it("글마다 주소 · 제목 · 설명", () => {
    for (const n of NOTES) {
      const m = pageMeta(`notes/${n.slug}`);
      expect(m.url).toBe(`https://koreanwithyoujin.com/notes/${n.slug}/`);
      expect(m.title.length, m.title).toBeLessThanOrEqual(65);
      expect(m.description).toMatch(/^[A-Z]/);
      expect(m.description).toMatch(/[가-힣]/);
    }
  });
  it("sitemap · llms.txt 에 목록과 글", () => {
    const xml = sitemapXml();
    expect(xml).toContain("<loc>https://koreanwithyoujin.com/notes/</loc>");
    for (const n of NOTES) {
      expect(xml).toContain(`<loc>https://koreanwithyoujin.com/notes/${n.slug}/</loc>`);
      expect(llmsTxt()).toContain(`(https://koreanwithyoujin.com/notes/${n.slug}/)`);
    }
  });
  it("구조화 데이터: 글은 BlogPosting(+ 분류 articleSection) + 경로(첫 화면 → 목록 → 글), 목록은 CollectionPage", () => {
    for (const n of NOTES) {
      const g = (jsonLd(`notes/${n.slug}`) as { "@graph": Record<string, unknown>[] })["@graph"];
      expect(g[0]["@type"]).toBe("BlogPosting");
      expect(g[0].articleSection).toBe(categoryOf(n).en);
      expect(g[0].datePublished).toBe(n.added);
      expect((g[1].itemListElement as unknown[]).length).toBe(3);
      expect(JSON.stringify(g)).not.toMatch(/aggregateRating|review/i);
    }
    expect((jsonLd("notes") as { "@graph": { "@type": string }[] })["@graph"][0]["@type"]).toBe("CollectionPage");
  });
  it("정적 본문 = 화면의 글 + 앱 링크 + 목록 링크", () => {
    for (const n of NOTES) {
      const html = prerenderHtml(`notes/${n.slug}`);
      expect(html).toMatch(/^<main data-prerender /);
      expect(html).toContain(docHtml(n.blocks, "en")); // 블로그는 영어 먼저 (#94)
      expect(html).toContain(`href="/notes/"`);
      for (const s of n.apps) expect(html).toContain(`href="${practiceHref(n, s)}"`);
    }
    const list = prerenderHtml("notes");
    for (const n of paginate(NOTES, 1).items) expect(list).toContain(`href="/notes/${n.slug}/"`); // 화면 첫 쪽과 같게
  });
  it("이름 · 영어 먼저 (#94)", () => {
    expect(NOTES_TITLE).toEqual({ ko: "한국어 공부 블로그", en: "Korean Learning Blog" });
    expect(prerenderHtml("notes")).toMatch(/Korean Learning Blog<span[^>]*>한국어 공부 블로그</);
    expect(pageMeta("notes").title).toContain("Korean Learning Blog");
  });
  it("소개 — 화면 · 정적 본문이 같은 말, 글이 없는 분류는 적지 않는다 (#154)", () => {
    const list = prerenderHtml("notes");
    expect(list).toContain("Short posts on the Korean you’ll actually run into.");
    expect(list).toContain(NOTES_INTRO.more);
    expect(NOTES_INTRO.more).toContain("Youjin, a Korean teacher who lives in Seoul"); // 쓰는 사람 (#164)
    const intro = `${NOTES_INTRO.lead} ${NOTES_INTRO.more}`;
    for (const c of CATEGORIES) if (!liveCategories().includes(c)) expect(intro.toLowerCase()).not.toContain(c.en.split(" ")[0].toLowerCase());
  });
});

describe("쪽 나누기 (#94)", () => {
  const xs = Array.from({ length: 23 }, (_, i) => i + 1);
  it("한 쪽에 열 개, 범위 밖은 가까운 끝 쪽", () => {
    expect(NOTES_PER_PAGE).toBe(10);
    expect(paginate(xs, 1)).toEqual({ items: xs.slice(0, 10), page: 1, pages: 3 });
    expect(paginate(xs, 3).items).toEqual([21, 22, 23]);
    expect(paginate(xs, 99).page).toBe(3);
    expect(paginate(xs, 0).page).toBe(1);
    expect(paginate(xs, NaN).page).toBe(1);
    expect(paginate([], 2)).toEqual({ items: [], page: 1, pages: 1 });
  });
  it("쪽 번호 줄 — 일곱 쪽까지는 모두, 넘으면 …", () => {
    expect(pageList(1, 1)).toEqual([1]);
    expect(pageList(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(pageList(1, 20)).toEqual([1, 2, null, 20]);
    expect(pageList(10, 20)).toEqual([1, null, 9, 10, 11, null, 20]);
    expect(pageList(20, 20)).toEqual([1, null, 19, 20]);
  });
  it("관련 앱의 정적 본문에도 글 링크", () => {
    for (const a of APPS) for (const n of notesForApp(a.slug)) expect(prerenderHtml(a.slug)).toContain(`href="/notes/${n.slug}/"`);
  });
});

describe("글: 지금 몇 시예요? (#114)", () => {
  // 예문은 shared/korean/time.ts 로 만든다 — 시계 앱과 같은 읽기인지 글자로 한 번 더
  const html = docHtml(noteBySlug("what-time-is-it-in-korean")!.blocks, "en");
  it.each(["세 시예요.", "세 시 십 분이에요.", "세 시 반이에요. (= 세 시 삼십 분이에요.)", "네 시 사십오 분이에요.", "오전 아홉 시예요.", "오후 두 시 반이에요.", "저녁 일곱 시에 만나요.", "세 시쯤 갈게요.", "열두 시 정각이에요."])(
    "%s",
    (s) => expect(html).toContain(s),
  );
  it("예문 옆 시계는 같은 시각", () => {
    const ex = noteBySlug("what-time-is-it-in-korean")!.blocks.flatMap((b) => (b.t === "ex" ? b.items : []));
    const clock = (ko: string) => ex.find((i) => i.ko === ko)?.clock;
    expect(clock("세 시 십 분이에요.")).toBe(3 * 60 + 10);
    expect(clock("오후 두 시 반이에요.")).toBe(14 * 60 + 30);
    expect(clock("저녁 일곱 시에 만나요.")).toBe(19 * 60);
  });
  it("분 — 한자어 숫자 1~10 과 분 읽기", () => {
    const cards = noteBySlug("what-time-is-it-in-korean")!.blocks.flatMap((b) => (b.t === "cards" ? [b.items] : []));
    expect(cards.some((c) => c.map((i) => i.ko).join(" ") === "일 이 삼 사 오 육 칠 팔 구 십")).toBe(true);
    for (const s of ["오 분", "십 분", "십오 분", "이십 분", "이십삼 분", "삼십 분", "사십오 분", "오십구 분"]) expect(html).toContain(s);
    expect(html).not.toContain("일십");
  });
  it("시 카드 12장 — 짧아지는 것만 표시", () => {
    for (const s of ["한 시", "두 시", "세 시", "네 시", "열한 시", "열두 시", "하나 → 한", "열둘 → 열두"]) expect(html).toContain(s);
    expect(html).not.toContain("다섯 → 다섯");
  });
});

describe("글: 오늘 며칠이에요? (#115)", () => {
  // 예문은 shared/korean/date.ts 로 만든다 — 달력 앱과 같은 읽기인지 글자로 한 번 더
  const n = noteBySlug("todays-date-in-korean")!;
  const html = docHtml(n.blocks, "en");
  it.each([
    "오늘 며칠이에요?",
    "오늘 몇 월 며칠이에요?",
    "삼월 일 일이에요.",
    "오월 오 일이에요.",
    "유월 육 일이에요.",
    "시월 십 일이에요.",
    "유월 십 일이에요.",
    "이천이십육 년 십일월 이십칠 일이에요.",
    "금요일이에요.",
    "오늘은 십일월 이십칠 일 금요일이에요.",
  ])("%s", (s) => expect(html).toContain(s));
  it("달 카드 12장 — 유월 · 시월만 바뀜 표시", () => {
    const months = n.blocks.flatMap((b) => (b.t === "cards" && b.items[0].mark === "1월" ? b.items : []));
    expect(months.map((c) => c.ko)).toEqual(Array.from({ length: 12 }, (_, i) => readMonth(i + 1)));
    expect(months.filter((c) => c.sub).map((c) => c.sub)).toEqual(["육월 → 유월", "십월 → 시월"]);
  });
  it("틀린 읽기 · 철자는 바른 쪽으로만 나온다", () => {
    const learn = n.blocks.flatMap((b) => (b.t === "ex" ? b.items.map((i) => i.ko) : [])).join(" ");
    for (const w of ["육월", "십월", "몇 일", "몇일"]) expect(learn).not.toContain(w);
  });
  it("요일 일곱 — 2026-11-27 은 금요일", () => {
    expect(new Date(2026, 10, 27).getDay()).toBe(5);
    for (const s of ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"]) expect(html).toContain(s);
  });
});

describe("글: 무슨 띠예요?", () => {
  it("대답은 동물 + 띠, 붙여 쓴다 — 카드도 같은 꼴", () => {
    const n = noteBySlug("korean-zodiac-tti")!;
    expect(docHtml(n.blocks, "en")).toContain("말 (horse) + 띠 → 말띠");
    const cards = n.blocks.flatMap((b) => (b.t === "cards" ? b.items : []));
    for (const c of cards) expect(c.ko).toMatch(/^[가-힣]+띠$/);
  });
});

describe("글: 메리 크리스마스 (#134)", () => {
  const n = noteBySlug("merry-christmas-in-korean")!;
  const html = docHtml(n.blocks, "en");
  it("인사는 「즐거운 ○○ 보내세요 / 되세요」 — 「크리스마스 잘 보내세요」는 쓰지 않는다 (유진 님이 정함)", () => {
    for (const s of ["메리 크리스마스!", "즐거운 크리스마스 보내세요.", "즐거운 크리스마스 되세요.", "즐거운 성탄절 보내세요.", "즐거운 하루 되세요", "즐거운 주말 보내세요", "즐거운 크리스마스 보내시고, 새해 복 많이 받으세요."]) expect(html).toContain(s);
    expect(html).not.toContain("잘 보내세요");
    expect(html).not.toContain("가족이랑");
  });
  it("통행금지 이야기는 넣지 않는다 (유진 님이 정함)", () => {
    expect(html).not.toMatch(/curfew|통행금지/i);
  });
  it("이브 · 당일을 나누지 않는다 — 둘 다 주로 연인의 날, 나머지는 사람마다 (4판 #144, 유진 님이 정함)", () => {
    expect(html).not.toMatch(/big night|On the 25th itself/);
    expect(html).toContain("depends on the person");
    expect(html).toContain("Christmas markets");
  });
  it("솔크 · 케빈 · 성탄절", () => {
    for (const s of ["솔크", "솔로 + 크리스마스", "크리스마스는 케빈과 함께", "나 홀로 집에", "성탄절"]) expect(html).toContain(s);
  });
  it("글 끝 연습은 외래어 덱으로", () => {
    expect(practiceHref(n, "korean-cards")).toBe("/korean-cards/#/deck/loanwords");
  });
  it("제목 · 소제목은 검색어로 — 제목이 약속한 것은 본문이 답한다 (3판)", () => {
    expect(n.title.en).toBe("How to say Merry Christmas in Korean, and how Koreans celebrate");
    expect(n.title.en).not.toMatch(/date night/);
    expect(headings(n.blocks).map((h) => h.en)).toEqual([
      "How to say Merry Christmas in Korean (formal and informal)",
      "Happy holidays in Korean: 즐거운 ○○ 보내세요",
      "How to answer",
      "How to write Christmas in Hangul",
      "Do Koreans celebrate Christmas?",
      "솔크: solo Christmas in Korea",
      "Korean Christmas cake, and Santa Claus in Korean",
    ]);
    const i = n.blocks.findIndex((b) => b.t === "h" && b.en === "Do Koreans celebrate Christmas?");
    const next = n.blocks[i + 1];
    expect(next.t === "p" && next.en.startsWith("Yes.")).toBe(true);
  });
});

describe("글: 새해 복 많이 받으세요 (#136)", () => {
  const n = noteBySlug("happy-new-year-in-korean")!;
  const html = docHtml(n.blocks, "en");
  it("높인 말 · 편한 말 · 대답 · 미리", () => {
    for (const s of ["새해 복 많이 받으세요", "새해 복 많이 받으십시오", "새해 복 많이 받아!", "해피 뉴 이어!", "올해도 잘 부탁드려요", "미리 새해 복 많이 받으세요.", "즐거운 크리스마스 보내시고, 새해 복 많이 받으세요."]) expect(html).toContain(s);
  });
  it("「새복많」 같은 줄임말은 넣지 않는다 (유진 님이 정함)", () => {
    expect(html).not.toContain("새복많");
  });
  it("설날 2027 = 2월 7일 일요일, 연휴 2/6~9 (우주항공청 월력요항) — 춘절 2/6 과 헷갈리지 않게", () => {
    expect(new Date(2027, 1, 7).getDay()).toBe(0);
    expect(html).toContain("Sunday, February 7");
    expect(html).toContain("February 6 to 9");
    expect(n.description).toContain("February 7, 2027");
  });
  it("뜻풀이는 문장 쪼개기 — 알약을 이으면 문장, 정적 본문에도 낱말 · 뜻 · 직역 (#139)", () => {
    const segs = n.blocks.filter((b) => b.t === "segs");
    expect(segs.map(segsKo)).toEqual(["새해 복 많이 받으세요"]);
    for (const s of ["새해 <span class=\"text-muted\">new year</span> — 새 + 해", "받으세요 <span class=\"text-muted\">please receive</span>", "“Receive lots of luck in the new year.”"]) expect(html).toContain(s);
  });
  it("세배 · 떡국 · 세뱃돈은 설날 글(#137)로", () => {
    for (const w of ["세배", "떡국", "세뱃돈"]) expect(html).not.toContain(w);
  });
  it("제목 · 소제목은 검색어로", () => {
    expect(headings(n.blocks).map((h) => h.en)).toEqual([
      "How to say Happy New Year in Korean",
      "What does 새해 복 많이 받으세요 mean?",
      "Happy New Year in Korean, formal and informal",
      "How to respond to 새해 복 많이 받으세요",
      "How long can you say Happy New Year in Korean?",
      "Korea says Happy New Year twice: January 1 and Seollal",
      "Happy New Year messages in Korean",
    ]);
  });
  it("크리스마스 글 · 띠 글 · 설날 글(#137)로 이어진다 — 있는 글 주소", () => {
    const links = n.blocks.flatMap((b) => (b.t === "link" ? [b.href] : []));
    for (const slug of ["merry-christmas-in-korean", "korean-zodiac-tti", "seollal-korean-lunar-new-year"]) {
      expect(noteBySlug(slug), slug).toBeDefined();
      expect(links).toContain(`https://koreanwithyoujin.com/notes/${slug}/`);
    }
  });
});

describe("글: 설날 (#137)", () => {
  const n = noteBySlug("seollal-korean-lunar-new-year")!;
  const html = docHtml(n.blocks, "en");
  const learn = n.blocks.flatMap((b) => (b.t === "ex" || b.t === "cards" ? b.items.map((i) => i.ko) : b.t === "ieung" ? [b.ko] : [])).join(" ");
  it("설날 2027 = 2월 7일 일요일, 연휴 2/6~9 (우주항공청 월력요항)", () => {
    expect(new Date(2027, 1, 7).getDay()).toBe(0);
    expect(html).toContain("Sunday, February 7");
    expect(html).toContain("Tuesday, February 9 is a substitute holiday");
    expect(n.description).toContain("February 7, 2027");
  });
  it("날짜 카드의 요일이 맞다", () => {
    const dates = n.blocks.flatMap((b) => (b.t === "cards" ? b.items.map((i) => i.ko.match(/^(\d+)월 (\d+)일 \((.)\)$/)) : [])).filter((m) => m !== null);
    expect(dates.length).toBe(4);
    for (const [, m, d, wd] of dates) expect(WEEK[new Date(2027, Number(m) - 1, Number(d)).getDay()][0], `${m}/${d}`).toBe(wd);
  });
  it("유진 님 키워드: 민족 대명절 · 민족 대이동 · 큰절 · 세뱃돈 몇 살까지 · 떡국 한 살 · 잔소리 메뉴판 · 윷놀이 · 고스톱 · 핵가족 · 해외여행", () => {
    for (const w of ["민족 대명절", "민족 대이동", "큰절", "세뱃돈은 몇 살까지 받아요?", "떡국 몇 그릇 먹었어요?", "잔소리", "윷놀이", "고스톱", "핵가족", "해외여행"]) expect(html).toContain(w);
    expect(n.blocks.some((b) => b.t === "img" && b.src.endsWith("/jansori-menu.webp"))).toBe(true);
    expect(n.blocks.some((b) => b.t === "img" && b.src.endsWith("/tteokguk.webp"))).toBe(true);
  });
  it("넣지 않는 것 (유진 님이 정함): 춘절 · 설빔 · 큰집 · 나흘", () => {
    expect(html).not.toMatch(/Chinese|China|춘절|설빔|큰집|나흘/);
  });
  it("「떡국 = 한 살 더」는 농담으로만 — 만 나이 (2023-06)", () => {
    expect(html).toContain("June 2023");
    expect(html).toContain("만 나이");
    expect(html).toContain("just a Seollal joke");
  });
  it("새해 인사 뜻 · 대답은 새해 글로 — 링크, 이 글에 받으십시오 · 미리 없음", () => {
    const links = n.blocks.flatMap((b) => (b.t === "link" ? [b.href] : []));
    for (const slug of ["happy-new-year-in-korean", "korean-zodiac-tti"]) {
      expect(noteBySlug(slug), slug).toBeDefined();
      expect(links).toContain(`https://koreanwithyoujin.com/notes/${slug}/`);
    }
    expect(learn).not.toMatch(/받으십시오|미리 새해/);
  });
  it("어른 → 아이는 받아라, 설날 인사는 설 잘 보내세요 · 보냈어요?", () => {
    for (const s of ["새해 복 많이 받아라", "설 잘 보내세요", "설 잘 보냈어요?"]) expect(learn).toContain(s);
  });
  it("제목 · 소제목은 검색어로", () => {
    expect(n.searchTitle).toBe("Seollal: Korean Lunar New Year Traditions");
    expect(headings(n.blocks).map((h) => h.id)).toEqual([
      "what-is-seollal",
      "seollal-2027-dates",
      "sebae",
      "sebaetdon",
      "tteokguk",
      "jansori",
      "games",
      "seollal-today",
      "year-of-the-sheep",
      "seollal-greetings",
    ]);
  });
  it("글 끝 연습은 가족 덱으로", () => {
    expect(practiceHref(n, "korean-cards")).toBe("/korean-cards/#/deck/family");
  });
});

describe("나이 글 (#159)", () => {
  const n = noteBySlug("why-age-matters-in-korea")!;
  const html = docHtml(n.blocks, "en");
  const learn = n.blocks.flatMap((b) => (b.t === "ex" || b.t === "cards" ? b.items.map((i) => i.ko) : b.t === "ieung" ? [b.ko] : [])).join(" ");
  it("제목 · 소제목은 검색어로 — 제목이 약속한 「왜」에 본문이 답한다", () => {
    expect(n.title.en).toBe("Why is age so important in Korea?");
    expect(`${n.searchTitle} | Korean with Youjin`.length).toBeLessThanOrEqual(65);
    expect(headings(n.blocks).map((h) => h.id)).toEqual([
      "banmal-vs-jondaemal",
      "why-age-matters",
      "same-age",
      "how-to-ask-age",
      "korean-age",
      "when-to-use-banmal",
      "is-banmal-rude",
      "korea-today",
    ]);
  });
  it("존댓말은 반말 + -요 가 아니다 — -요 · -시- · 낱말 바꾸기 (유진 님이 정함)", () => {
    for (const w of ["밥 먹었어?", "밥 먹었어요?", "식사하셨어요?", "진지 드셨어요?", "어디 가세요?", "진지", "드시다", "주무시다", "계시다", "연세", "댁"]) expect(learn).toContain(w);
    expect(learn).not.toContain("어디 가요?");
  });
  it("두 자리 해는 한 자리씩 — 구팔 년생, 🔊 가 숫자를 읽지 않게 한글로", () => {
    expect(learn).toContain("구팔 년생이에요.");
    expect(learn).not.toMatch(/구십팔|\d+년생/);
  });
  it("한국 나이는 짧게 — 만 나이 2023-06, 빠른 년생 2009학년도 · 2003년 1 · 2월생부터", () => {
    expect(html).toContain("June 2023");
    expect(html).toContain("만 나이");
    expect(html).toContain("2009 school year");
    expect(html).toContain("January 2003");
  });
  it("유진 님이 넣은 말: 요즘엔 · 😆 · 5년째 존댓말 친구", () => {
    expect(html).toContain("These days, many people find it rude");
    expect(html).toContain("right when a fight is about to start. 😆");
    expect(html).toContain("for five years now! We’re close, I promise 😉");
  });
  it("형 · 오빠 · 띠 · 설날 글과 이어진다 — 있는 글 주소, 형 · 오빠 글에서도 이 글로", () => {
    const links = n.blocks.flatMap((b) => (b.t === "link" ? [b.href] : []));
    for (const slug of ["hyung-oppa-noona-unni", "korean-zodiac-tti", "seollal-korean-lunar-new-year"]) {
      expect(noteBySlug(slug), slug).toBeDefined();
      expect(links).toContain(`https://koreanwithyoujin.com/notes/${slug}/`);
    }
    const back = noteBySlug("hyung-oppa-noona-unni")!.blocks.flatMap((b) => (b.t === "link" ? [b.href] : []));
    expect(back).toContain("https://koreanwithyoujin.com/notes/why-age-matters-in-korea/");
  });
  it("글 끝 연습은 가족 덱으로", () => {
    expect(practiceHref(n, "korean-cards")).toBe("/korean-cards/#/deck/family");
  });
});

describe("카드 레이아웃 (#140)", () => {
  const cardBlocks = (slug: string) => noteBySlug(slug)!.blocks.flatMap((b) => (b.t === "cards" ? [b.items] : []));
  it("문장이 든 묶음만 한 줄 목록 — 인사말은 목록, 낱말 격자는 그대로", () => {
    const rows = NOTES.flatMap((n) => n.blocks.flatMap((b) => (b.t === "cards" && cardsAsRows(b.items) ? [b.items[0].ko] : [])));
    expect(rows).toEqual(["설 잘 보내세요", "새해 복 많이 받으세요", "새해 복 많이 받으십시오", "메리 크리스마스!", "즐거운 크리스마스 보내세요", "크리스마스이브"]);
    for (const items of [...cardBlocks("korean-zodiac-tti"), ...cardBlocks("todays-date-in-korean"), ...cardBlocks("hyung-oppa-noona-unni")]) expect(cardsAsRows(items)).toBe(false);
  });
  it("작은 줄은 점 앞 · 짧은 괄호 안에서 끊기지 않는다", () => {
    expect(keepTogether("1972 · 1984 · 2020")).toBe("1972\u00a0· 1984\u00a0· 2020");
    expect(keepTogether("Christmas Eve (Dec 24)")).toBe("Christmas Eve (Dec\u00a024)");
    expect(keepTogether("Santa (lit. Grandpa Santa)")).toBe("Santa (lit. Grandpa Santa)");
  });
});

describe("분류 (#116)", () => {
  it("분류 slug 는 영어 소문자, 겹치지 않는다. 이름은 영어 + 한국어", () => {
    for (const c of CATEGORIES) {
      expect(c.slug).toMatch(/^[a-z]+(-[a-z]+)*$/);
      expect(c.en).toMatch(/[A-Za-z]/);
      expect(c.ko).toMatch(/[가-힣]/);
    }
    expect(new Set(CATEGORIES.map((c) => c.slug)).size).toBe(CATEGORIES.length);
  });
  it("모든 글에 있는 분류", () => {
    for (const n of NOTES) expect(CATEGORIES.map((c) => c.slug), n.slug).toContain(n.category);
  });
  it("같은 분류 글: 자기 자신은 빼고 같은 분류만. 글 끝 「More in」은 보류 (#123)", () => {
    for (const n of NOTES) {
      for (const x of sameCategory(n)) {
        expect(x.category).toBe(n.category);
        expect(x.slug).not.toBe(n.slug);
      }
      const html = prerenderHtml(`notes/${n.slug}`);
      expect(html).toContain(categoryOf(n).en.replace(/&/g, "&amp;"));
      expect(html).not.toContain(moreIn(n).en);
    }
  });
});

describe("글 페이지 다듬기 (#119)", () => {
  it("소제목 id: 영어 소문자 낱말, 글 안에서 겹치지 않는다", () => {
    expect(headingId({ en: "AM, PM, and “around”" })).toBe("am-pm-and-around");
    expect(headingId({ id: "keep-me", en: "New title" })).toBe("keep-me");
    for (const n of NOTES) {
      const ids = headings(n.blocks).map((h) => h.id);
      for (const id of ids) expect(id, n.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(new Set(ids).size, n.slug).toBe(ids.length);
    }
  });
  it("목차: 소제목이 넉넉한 글은 정적 본문에도 목차 · 같은 id", () => {
    for (const n of NOTES) {
      const html = prerenderHtml(`notes/${n.slug}`);
      const toc = headings(n.blocks);
      if (toc.length >= TOC_MIN) for (const h of toc) {
        expect(html).toContain(`href="#${h.id}"`);
        expect(html).toContain(`<h2 id="${h.id}"`);
      }
      else expect(html).not.toContain(NOTE_UI.toc.en);
    }
  });
  it("이전 · 다음 글: 날짜순으로 이어진다", () => {
    NOTES.forEach((n, i) => {
      const { newer, older } = neighbors(n);
      expect(newer).toBe(NOTES[i - 1]);
      expect(older).toBe(NOTES[i + 1]);
    });
  });
  it("RSS: 모든 글 · 자기 주소 · 날짜는 글 날짜 (빌드마다 바뀌지 않는다)", () => {
    const x = rssXml();
    expect(x.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(x).toContain(`<atom:link href="https://koreanwithyoujin.com${FEED_PATH}" rel="self"`);
    for (const n of NOTES) expect(x).toContain(`<guid isPermaLink="true">https://koreanwithyoujin.com/notes/${n.slug}/</guid>`);
    expect(x).toContain("<pubDate>Thu, 19 Nov 2026 15:00:00 GMT</pubDate>"); // 수능 글 2026-11-20 서울 0시
    expect(x).not.toContain("lastBuildDate");
    expect(rssXml()).toBe(x);
  });
  it("블로그 페이지에만 피드 링크", () => {
    const feed = (slug: string) => headTags(slug).some((t) => t.attrs?.type === "application/rss+xml");
    expect(feed("notes")).toBe(true);
    for (const n of NOTES) expect(feed(`notes/${n.slug}`)).toBe(true);
    expect(feed("")).toBe(false);
    expect(feed("korean-clock")).toBe(false);
  });
});

describe("글 안 퀴즈 (#120)", () => {
  const quizzes = NOTES.flatMap((n) => n.blocks.flatMap((b) => (b.t === "quiz" ? [{ n, b }] : [])));
  it("정답은 보기 중 하나뿐, 오답은 서로 다르고 정답과 다르다, 한자 없음", () => {
    for (const { n, b } of quizzes)
      for (const i of b.items) {
        const texts = i.wrong.map((w) => w.text);
        expect(texts, n.slug).not.toContain(i.answer);
        expect(new Set(texts).size, n.slug).toBe(texts.length);
        expect(texts.length, n.slug).toBeGreaterThanOrEqual(2);
        expect(i.answer + texts.join(""), n.slug).not.toMatch(HANJA);
      }
  });
  it("시간 글: 글 안 퀴즈 대신 시계 앱으로 (#123). 수능 · 띠는 연결할 앱 없음", () => {
    const n = noteBySlug("what-time-is-it-in-korean")!;
    expect(n.blocks.some((b) => b.t === "quiz")).toBe(false);
    expect(n.apps).toEqual(["korean-clock"]);
    expect(noteBySlug("korean-suneung-exam")!.apps).toEqual([]);
    expect(noteBySlug("korean-zodiac-tti")!.apps).toEqual([]);
    expect(prerenderHtml("notes/korean-zodiac-tti")).not.toContain("Practice in the app");
  });
});

describe("Practice in the app 링크 — 글이 가리키는 앱 안 주소로", () => {
  it("appLinks 가 있으면 그 주소, 없으면 앱 첫 화면", () => {
    const n = noteBySlug("hyung-oppa-noona-unni")!;
    expect(practiceHref(n, "korean-cards")).toBe("/korean-cards/#/deck/family");
    expect(prerenderHtml(`notes/${n.slug}`)).toContain(`href="/korean-cards/#/deck/family"`);
    expect(prerenderHtml(`notes/${n.slug}`)).toContain("Family Words cards");
    expect(prerenderHtml(`notes/${n.slug}`)).toContain("가족 카드");
    expect(practiceHref(noteBySlug("what-time-is-it-in-korean")!, "korean-clock")).toBe("/korean-clock/");
  });
  it("appLinks 는 관련 앱(apps)에 있는 앱만, # 로 시작", () => {
    for (const n of NOTES)
      for (const [s, l] of Object.entries(n.appLinks ?? {})) {
        expect(n.apps, n.slug).toContain(s);
        expect(l.hash, n.slug).toMatch(/^#/);
        expect(l.label.ko, n.slug).toMatch(/[가-힣]/);
        expect(l.label.en, n.slug).toMatch(/[A-Za-z]/);
      }
  });
});

describe("목록 필터 — 분류 칩 · 난이도 셀렉트 (#117 · #150)", () => {
  const culture = categoryBySlug("korean-culture");
  it("분류 페이지는 만들지 않는다 — 화면 안 필터만 (주인이 정함)", () => {
    for (const c of CATEGORIES) expect(PAGES.map((p) => p.slug), c.slug).not.toContain(`notes/${c.slug}`);
    const xml = sitemapXml();
    for (const c of CATEGORIES) expect(xml).not.toContain(`/notes/${c.slug}/</loc>`);
  });
  it("칩은 글이 있는 분류만, 셀렉트 보기는 글이 있는 난이도만", () => {
    for (const c of CATEGORIES) expect(liveCategories().includes(c), c.slug).toBe(notesIn(c).length > 0);
    for (const b of LEVEL_BANDS) expect(liveBands().includes(b), b.slug).toBe(filterNotes({ level: b }).length > 0);
  });
  it("거르기: 분류 · 난이도 둘 다 맞는 글만, 최신순 그대로", () => {
    expect(filterNotes({})).toEqual(NOTES);
    expect(filterNotes({ cat: culture })).toEqual(notesIn(culture));
    for (const b of LEVEL_BANDS)
      for (const n of filterNotes({ cat: culture, level: b })) {
        expect(n.category).toBe("korean-culture");
        expect(noteLevel(n).band.slug).toBe(b.slug);
      }
  });
  it("정적 본문 목록 줄에도 분류 · 난이도", () => {
    const html = prerenderHtml("notes");
    for (const n of paginate(NOTES, 1).items) expect(html).toContain(noteLevel(n).en);
  });
});

describe("난이도 (#150)", () => {
  it("모든 글에 TOPIK 1~6 급 하나", () => {
    for (const n of NOTES) {
      expect(Number.isInteger(n.topik), n.slug).toBe(true);
      expect(n.topik, n.slug).toBeGreaterThanOrEqual(1);
      expect(n.topik, n.slug).toBeLessThanOrEqual(6);
    }
  });
  it("주인이 확인한 급 (2026-12-18)", () => {
    const want: Record<string, Topik> = {
      "korean-zodiac-tti": 1,
      "what-time-is-it-in-korean": 1,
      "todays-date-in-korean": 1,
      "hyung-oppa-noona-unni": 1,
      "happy-new-year-in-korean": 2,
      "merry-christmas-in-korean": 2,
      "seollal-korean-lunar-new-year": 2,
      "korean-suneung-exam": 2,
    };
    for (const [slug, topik] of Object.entries(want)) expect(noteBySlug(slug)?.topik, slug).toBe(topik);
  });
  it("쉬운 말 묶음: 1–2 Beginner · 3–4 Intermediate · 5–6 Advanced, 칩 글자는 쉬운 말 + 급", () => {
    const band = (t: Topik) => levelOf(t).band.en;
    expect(([1, 2, 3, 4, 5, 6] as Topik[]).map(band)).toEqual(["Beginner", "Beginner", "Intermediate", "Intermediate", "Advanced", "Advanced"]);
    expect(levelOf(1)).toMatchObject({ en: "Beginner · TOPIK 1", ko: "초급 · 토픽 1급" });
    expect(new Set(LEVEL_BANDS.map((b) => b.tone)).size).toBe(LEVEL_BANDS.length);
  });
  it("정적 본문 · 구조화 데이터에 같은 급, CEFR 은 쓰지 않는다", () => {
    const cefr = /\b[ABC][12]\b|CEFR/;
    for (const n of NOTES) {
      const l = noteLevel(n);
      expect(prerenderHtml(`notes/${n.slug}`)).toContain(l.en);
      const g = (jsonLd(`notes/${n.slug}`) as { "@graph": Record<string, unknown>[] })["@graph"][0];
      expect(g.educationalLevel).toBe(l.band.en);
      expect(g.educationalAlignment).toEqual({ "@type": "AlignmentObject", alignmentType: "educationalLevel", educationalFramework: "TOPIK", targetName: `TOPIK ${n.topik}` });
      expect(JSON.stringify(g)).not.toMatch(cefr);
    }
  });
});
