/* 블로그 /notes/ (#50 · #94) — 목록과 글 하나를 이 페이지 하나가 그린다. 영어가 크고 한국어가 아래.
   주소를 보고 고른다: /notes/ = 목록(?page=N), /notes/<slug>/ = 글. 분류 · 난이도는 목록 안 필터 (#117 · #150).
   글마다 HTML 은 빌드가 따로 만든다 (vite.config.ts notesPages) — 메타 · 정적 본문이 글마다 다르다.
   글 원본은 shared/notes/ */
import { appBySlug } from "@yj/apps";
import { docText, headings } from "@yj/doc";
import {
  ALL_LEVELS,
  ALL_POSTS,
  categoryOf,
  filterNotes,
  LEVEL_BANDS,
  liveBands,
  liveCategories,
  neighbors,
  noteBySlug,
  noteLevel,
  NOTE_UI,
  NOTES,
  NOTES_INTRO,
  NOTES_TITLE,
  pageList,
  paginate,
  practiceAbout,
  practiceHref,
  TOC_MIN,
  type Category,
  type Note,
  type NoteFilter,
} from "@yj/notes";
import { pageMeta } from "@yj/seo";
import "./audio";
import { cn, Doc, Ieung, mount, Share, siteLinks, SitePage, SiteTitle } from "@yj/ui";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { TodayCalendar } from "./TodayCalendar";
import { TtiFinder } from "./TtiFinder";

/** 글 속 움직이는 부품 — 블록 { t: "widget", id } */
const WIDGETS: Record<string, ReactNode> = { "tti-finder": <TtiFinder />, "today-calendar": <TodayCalendar /> };

const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary";
const lift = "transition-transform duration-150 hover:-translate-y-0.5 motion-reduce:transition-none";

/** 헤더 링크 — 목록 페이지에서만 Blog 가 「지금 페이지」 */
const nav = (current: boolean) => siteLinks(current ? "notes" : undefined);

/** 목록 썸네일 — 악센트 바탕 네모 + 글의 이모지. 제목이 옆에 있으니 장식 */
function Thumb({ n }: { n: Note }) {
  return (
    <span
      className="grid size-16 flex-none place-items-center rounded-lg border-2 border-ink text-[2rem] leading-none min-[380px]:size-20 min-[380px]:text-[2.4rem] min-[440px]:size-24 min-[440px]:text-[2.8rem]"
      style={{ background: `var(--${n.thumb.tone}-bg)` }}
      aria-hidden="true"
    >
      {n.thumb.mark}
    </span>
  );
}

const chip = "inline-flex shrink-0 items-baseline gap-1 rounded-full border px-2.5 py-0.5 text-[0.78rem] leading-[1.35] font-bold whitespace-nowrap";
/** 칩의 한국어 — compact(목록 줄)면 좁은 화면에서 숨긴다: 두 칩이 한 줄에 들어가야 한다. 위 필터 칩에 한국어 이름이 있다 */
const chipKo = (compact?: boolean) => cn("text-[0.92em] font-semibold opacity-80", compact && "hidden sm:inline");

/** 분류 칩 — 무채색. 목록 줄 안에서는 표시만 (줄이 통째로 링크라 링크 안 링크 금지, #117) */
function CategoryChip({ c, compact }: { c: Category; compact?: boolean }) {
  return (
    <span className={cn(chip, "border-line bg-surface text-ink")}>
      {c.en}
      <span className={chipKo(compact)} lang="ko">
        {c.ko}
      </span>
    </span>
  );
}

/** 난이도 칩 (#150) — 악센트 바탕 + 글자. 색만으로 구분하지 않는다 */
function LevelChip({ n, compact }: { n: Note; compact?: boolean }) {
  const l = noteLevel(n);
  return (
    <span className={chip} style={{ background: `var(--${l.band.tone}-bg)`, color: `var(--${l.band.tone}-ink)`, borderColor: "transparent" }}>
      {/* 목록 줄은 제목 칸 안이라 좁다 — 440px 아래에선 「Beginner」만 보이고 급은 화면 읽기에만 */}
      {compact ? (
        <span>
          {l.band.en}
          <span className="max-[439px]:sr-only"> · TOPIK {l.topik}</span>
        </span>
      ) : (
        l.en
      )}
      <span className={chipKo(compact)} lang="ko">
        {l.ko}
      </span>
    </span>
  );
}

/** 게시판 한 줄 — 왼쪽 썸네일, 오른쪽 칸에 제목 · 한 줄 · 분류 · 난이도 칩 · 날짜가 같은 시작선. 영어가 크고 한국어가 아래 (#94) */
function Row({ n }: { n: Note }) {
  return (
    <li className="border-b border-line">
      <a href={`/notes/${n.slug}/`} className={cn("block px-2 py-4 text-ink no-underline hover:bg-surface", focus)}>
        <span className="flex items-start gap-4">
          <Thumb n={n} />
          <span className="min-w-0 flex-1 break-keep">
            <span className="block text-[1.12rem] leading-[1.3] font-extrabold">{n.title.en}</span>
            <span className="block font-display text-[1.02rem] text-muted" lang="ko">
              {n.title.ko}
            </span>
            <span className="mt-1.5 block text-[0.92rem] font-semibold">{n.summary.en}</span>
            <span className="block text-[0.85rem] font-semibold text-muted" lang="ko">
              {n.summary.ko}
            </span>
            <span className="mt-3 flex flex-wrap items-center gap-1.5">
              <CategoryChip c={categoryOf(n)} compact />
              <LevelChip n={n} compact />
            </span>
            <time dateTime={n.added} className="mt-1.5 block text-[0.85rem] font-bold text-muted tabular-nums">
              {n.added}
            </time>
          </span>
        </span>
      </a>
    </li>
  );
}

const readPage = () => Number(new URLSearchParams(location.search).get("page")) || 1;
const pageHref = (p: number) => (p > 1 ? `?page=${p}` : location.pathname);

/** 쪽 번호. 진짜 링크(?page=N)라 새 탭 · 공유도 된다 */
function Pager({ page, pages, go }: { page: number; pages: number; go: (p: number) => void }) {
  const box = "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-3 font-bold no-underline";
  const to = (p: number, label: ReactNode, aria: string) => (
    <a
      href={pageHref(p)}
      aria-label={aria}
      className={cn(box, "text-ink hover:bg-surface", focus)}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // 새 탭은 그대로
        e.preventDefault();
        go(p);
      }}
    >
      {label}
    </a>
  );
  const off = (label: ReactNode) => (
    <span className={cn(box, "text-muted opacity-50")} aria-disabled="true">
      {label}
    </span>
  );
  const prev = (
    <>
      <span aria-hidden="true">←</span>&nbsp;Prev<span className="ml-1 text-[0.78rem] font-semibold text-muted" lang="ko">이전</span>
    </>
  );
  const next = (
    <>
      Next<span className="ml-1 text-[0.78rem] font-semibold text-muted" lang="ko">다음</span>&nbsp;<span aria-hidden="true">→</span>
    </>
  );
  return (
    <nav className="mt-6 flex flex-wrap items-center justify-center gap-1" aria-label="Pages / 쪽">
      {page > 1 ? to(page - 1, prev, "Previous page / 이전 쪽") : off(prev)}
      {pageList(page, pages).map((p, i) =>
        p === null ? (
          <span key={`gap${i}`} className="px-1 text-muted" aria-hidden="true">
            …
          </span>
        ) : p === page ? (
          // 지금 쪽 — 색에 더해 밑줄 · aria-current 로도 알린다
          <span key={p} className={cn(box, "bg-primary text-primary-ink underline underline-offset-4")} aria-current="page">
            {p}
          </span>
        ) : (
          <span key={p}>{to(p, p, `Page ${p} / ${p}쪽`)}</span>
        ),
      )}
      {page < pages ? to(page + 1, next, "Next page / 다음 쪽") : off(next)}
    </nav>
  );
}

/** 분류 칩 + 난이도 셀렉트 (#117 · #150) — 화면 안 단순 필터. 아래 글 목록만 바뀌고 위 제목 · 설명 · 주소는 그대로.
 *  수는 다른 쪽 필터를 건 채로 센다. 글이 없는 분류 · 난이도는 보이지 않는다 */
function Filters({ filter, set }: { filter: NoteFilter; set: (f: NoteFilter) => void }) {
  const chip = (cat: Category | undefined, en: string, ko: string) => {
    const on = cat?.slug === filter.cat?.slug;
    return (
      <li key={cat?.slug ?? "all"}>
        <button
          type="button"
          aria-pressed={on}
          // 고른 칩을 다시 누르면 풀려서 All 로
          onClick={() => set({ ...filter, cat: on ? undefined : cat })}
          className={cn(
            "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border-2 border-ink px-4 font-bold",
            // 고른 칩 — 빨강으로 채운다
            on ? "bg-primary text-primary-ink" : "bg-surface text-ink hover:bg-bg",
            focus,
          )}
        >
          {en}
          <span className="text-[0.82rem] font-semibold opacity-80" lang="ko">
            {ko}
          </span>
          <span className="text-[0.82rem] tabular-nums opacity-80">{filterNotes({ cat, level: filter.level }).length}</span>
        </button>
      </li>
    );
  };
  return (
    <div className="mt-6">
      <ul className="flex flex-wrap gap-2" aria-label="Categories / 분류">
        {chip(undefined, ALL_POSTS.en, ALL_POSTS.ko)}
        {liveCategories().map((c) => chip(c, c.en, c.ko))}
      </ul>
      {/* 난이도 — 기본 셀렉트 모양을 지우고 칩과 같은 테두리 · 둥근 모양 + ▾. 보기 글자는 짧게 */}
      <label
        className={cn(
          "relative mt-3 inline-flex min-h-11 items-center rounded-full border-2 border-ink bg-surface text-ink hover:bg-bg",
          "has-[select:focus-visible]:outline-3 has-[select:focus-visible]:outline-offset-2 has-[select:focus-visible]:outline-primary",
        )}
      >
        <span className="pl-4 text-[0.88rem] font-bold text-muted">
          Level{" "}
          <span className="text-[0.92em] font-semibold" lang="ko">
            난이도
          </span>
        </span>
        <select
          className="min-h-11 cursor-pointer appearance-none bg-transparent py-0 pr-10 pl-2 font-bold text-ink outline-none [&_option]:bg-surface [&_option]:text-ink"
          value={filter.level?.slug ?? ""}
          onChange={(e) => set({ ...filter, level: LEVEL_BANDS.find((b) => b.slug === e.target.value) })}
        >
          <option value="">{ALL_LEVELS.en}</option>
          {liveBands().map((b) => (
            <option key={b.slug} value={b.slug}>
              {b.en}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute right-4 text-[0.62rem] text-muted" aria-hidden="true">
          ▼
        </span>
      </label>
    </div>
  );
}

function List() {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<NoteFilter>({});
  const [page, setPage] = useState(readPage);
  useEffect(() => {
    const on = () => setPage(readPage()); // 뒤로 가기
    addEventListener("popstate", on);
    return () => removeEventListener("popstate", on);
  }, []);
  // 제목 · 한 줄 · 본문에서 찾는다. 띄어쓰기 · 대소문자는 무시
  const index = useMemo(
    () =>
      new Map(
        NOTES.map((n) => [n.slug, [n.title.ko, n.title.en, n.summary.ko, n.summary.en, categoryOf(n).en, categoryOf(n).ko, noteLevel(n).en, docText(n.blocks)].join(" ").toLowerCase()]),
      ),
    [],
  );
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const found = filterNotes(filter).filter((n) => words.every((w) => index.get(n.slug)!.includes(w)));
  const view = paginate(found, page);
  // 없는 쪽(?page=99)으로 오면 주소도 보이는 쪽으로
  useEffect(() => {
    if (view.page !== page) {
      history.replaceState(null, "", pageHref(view.page));
      setPage(view.page);
    }
  }, [view.page, page]);

  const go = (p: number) => {
    history.pushState(null, "", pageHref(p));
    setPage(p);
    scrollTo({ top: 0 });
  };
  /** 찾기 · 거르기를 바꾸면 1쪽부터 */
  const first = () => {
    if (page !== 1) {
      history.replaceState(null, "", location.pathname);
      setPage(1);
    }
  };
  const search = (v: string) => {
    setQ(v);
    first();
  };
  const refilter = (f: NoteFilter) => {
    setFilter(f);
    first();
  };

  return (
    <SitePage links={nav(true)}>
      {/* 노트북 앞 이응이 — 서울에서 여러분 화면으로 (#111) */}
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <SiteTitle big={NOTES_TITLE.en} small={NOTES_TITLE.ko} lead="en">
            <p className="mt-3 font-bold">{NOTES_INTRO.lead}</p>
            <p className="mt-2 text-[0.95rem] font-semibold text-muted">{NOTES_INTRO.more}</p>
          </SiteTitle>
        </div>
        <div className="w-24 shrink-0 min-[440px]:w-36 [&_svg]:h-auto [&_svg]:w-full">
          <Ieung scene="laptop" />
        </div>
      </div>
      <Filters filter={filter} set={refilter} />
      <label className="mt-4 block">
        <span className="sr-only">Search posts / 글 찾기</span>
        <input
          type="search"
          className="min-h-12 w-full rounded-full border-2 border-ink bg-surface px-5 font-bold text-ink placeholder:text-muted focus-visible:border-primary"
          placeholder="Search · 찾기"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      <p className="mt-5 px-2 text-[0.85rem] font-bold text-muted" aria-live="polite">
        {found.length} {found.length === 1 ? "post" : "posts"} · 글 {found.length}개
      </p>
      {found.length > 0 ? (
        <ul className="mt-2 border-t-2 border-ink">
          {view.items.map((n) => (
            <Row key={n.slug} n={n} />
          ))}
        </ul>
      ) : (
        <div className="mt-2 flex items-center gap-3 rounded-lg border-2 border-ink bg-surface px-5 py-4 font-bold">
          {/* 붕어빵 먹으며 기다리는 이응이 — 꾸밈 (#111) */}
          <div className="w-20 shrink-0 [&_svg]:h-auto [&_svg]:w-full">
            <Ieung scene="bungeoppang" />
          </div>
          <p>
            No posts match yet. Try another word.
          </p>
        </div>
      )}
      {found.length > 0 && <Pager page={view.page} pages={view.pages} go={go} />}
    </SitePage>
  );
}

function Article({ n }: { n: Note }) {
  const apps = n.apps.map(appBySlug);
  const cat = categoryOf(n);
  const toc = headings(n.blocks);
  const { older, newer } = neighbors(n);
  return (
    <SitePage links={nav(false)} title={pageMeta(`notes/${n.slug}`).title}>
      <BackToBlog />
      <article>
        <SiteTitle big={n.title.en} small={n.title.ko} lead="en">
          <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.9rem] font-bold text-muted">
            <CategoryChip c={cat} />
            <LevelChip n={n} />
            <span>
              <time dateTime={n.added}>{n.added}</time> · Youjin
            </span>
            {n.updated && (
              <span>
                · {NOTE_UI.updated} <time dateTime={n.updated}>{n.updated}</time>
              </span>
            )}
          </p>
        </SiteTitle>
        {toc.length >= TOC_MIN && (
          <nav className="mt-6 rounded-lg border-2 border-ink bg-surface px-5 py-4" aria-labelledby="toc">
            <h2 id="toc" className="font-display text-[1.15rem]">
              {NOTE_UI.toc.en}{" "}
              <span className="font-app text-[0.8rem] font-bold text-muted" lang="ko">
                {NOTE_UI.toc.ko}
              </span>
            </h2>
            <ol className="mt-1 list-decimal pl-6 font-bold marker:text-muted">
              {toc.map((h) => (
                <li key={h.id}>
                  <a href={`#${h.id}`} className={cn("inline-flex min-h-11 items-center text-ink underline-offset-4 hover:underline", focus)}>
                    {h.en}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}
        <Doc blocks={n.blocks} lead="en" widgets={WIDGETS} />
        <Share where="note" title={n.title.en} text={n.summary.en} className="mx-auto mt-10 max-w-80" />
      </article>
      {apps.length > 0 && (
        <section className="mt-12" aria-labelledby="practice">
          <h2 id="practice" className="font-display text-[1.45rem] font-extrabold">
            Practice in the app
            <span className="block font-app text-[0.95rem] font-bold text-muted" lang="ko">
              앱에서 연습하기
            </span>
          </h2>
          <ul className="mt-3 flex flex-col gap-3">
            {apps.map((a) => (
              <li key={a.slug}>
                <a
                  href={practiceHref(n, a.slug)}
                  className={cn("flex items-center gap-4 rounded-xl px-5 py-4 no-underline", lift, focus)}
                  style={{ background: `var(--${a.tone}-bg)`, color: `var(--${a.tone}-ink)` }}
                >
                  <span className="text-[2rem]" aria-hidden="true">
                    {a.emoji}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-[1.3rem]">
                      {a.en}{" "}
                      <span className="font-app text-[0.85rem] font-bold break-keep" lang="ko">
                        {a.ko}
                      </span>
                    </span>
                    <span className="block text-[0.95rem] font-bold">{practiceAbout(n, a).en}</span>
                    <span className="block text-[0.82rem] font-semibold" lang="ko">
                      {practiceAbout(n, a).ko}
                    </span>
                  </span>
                  <span aria-hidden="true" className="font-bold">
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      {(older || newer) && (
        <nav className="mt-12 grid gap-3 min-[440px]:grid-cols-2" aria-label="Older and newer posts / 이전 글 · 다음 글">
          {older && <Neighbor n={older} dir="older" />}
          {newer && <Neighbor n={newer} dir="newer" />}
        </nav>
      )}
    </SitePage>
  );
}

/** 이전 글 · 다음 글 카드 (#119). 다음 글은 넓은 화면에서 늘 오른쪽 칸 */
function Neighbor({ n, dir }: { n: Note; dir: "older" | "newer" }) {
  const label = NOTE_UI[dir];
  const newer = dir === "newer";
  return (
    <a
      href={`/notes/${n.slug}/`}
      className={cn(
        "flex min-h-11 flex-col rounded-lg border-2 border-ink bg-surface px-4 py-3 text-ink no-underline",
        newer && "min-[440px]:col-start-2 min-[440px]:text-right",
        lift,
        focus,
      )}
    >
      <span className="text-[0.85rem] font-bold text-muted">
        {!newer && "← "}
        {label.en} <span lang="ko">{label.ko}</span>
        {newer && " →"}
      </span>
      <span className="mt-0.5 leading-[1.3] font-extrabold">{n.title.en}</span>
    </a>
  );
}

/** 블로그로 돌아가기 — 글 · 분류 페이지 위 */
function BackToBlog() {
  return (
    <a href="/notes/" className={cn("mb-4 inline-flex min-h-11 items-center gap-1.5 rounded-full font-bold text-muted no-underline hover:text-ink", focus)}>
      <span aria-hidden="true">←</span> {NOTES_TITLE.en}
      <span className="text-[0.85rem] font-semibold" lang="ko">
        {NOTES_TITLE.ko}
      </span>
    </a>
  );
}

function NotFound() {
  return (
    <SitePage links={nav(false)}>
      <SiteTitle big="We couldn’t find that post." small="글을 찾을 수 없어요" lead="en" />
      <a href="/notes/" className={cn("mt-6 inline-flex min-h-11 items-center font-bold text-primary underline", focus)}>
        {NOTES_TITLE.en} · {NOTES_TITLE.ko}
      </a>
    </SitePage>
  );
}

const slug = location.pathname.match(/^\/notes\/([a-z0-9-]+)\/?$/)?.[1];
const note = slug ? noteBySlug(slug) : undefined;
mount(slug ? note ? <Article n={note} /> : <NotFound /> : <List />);
