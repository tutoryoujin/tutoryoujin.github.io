/* ============================================================
   홈 — 덱 더미 + 진행률.
   덱 하나가 카드 한 장. 세로로 깊게 겹쳐 이름표 줄만 보이게 쌓고,
   가장 늦게 더한 무료 덱 하나만 그림까지 펼쳐 맨 끝에 둔다 (#155).
   ============================================================ */
import { Fragment, useEffect, useRef, useState } from "react";
import { Bubble, cn, Ieung, pokeClass, track, type Mood } from "@yj/ui";
import { Art, TONE } from "./Art";
import { folderArtSrc, isNewDeck, newestFree, peekDeck, resumeOf, shelf, type ShelfItem } from "./decks";
import { daysAway, howtoSeen, lastDeck, markHowtoSeen, progress } from "./store";
import type { Deck } from "./types";

/** 화면 맨 위 제목 (홈, 출처). 헤더의 앱 이름이 h1 이라 h2 (#101) */
export function Hero({ ko, en }: { ko: string; en: string }) {
  return (
    <section className="px-0.5 pt-1">
      <h2 className="font-display text-[1.55rem] leading-[1.25]">{en}</h2>
      <p className="mt-1 text-[0.92rem] font-bold text-muted" lang="ko">
        {ko}
      </p>
    </section>
  );
}

/* ---------- 이응이의 쓰는 법 ----------
   첫 화면 이응이처럼 누를 때마다 한 줄씩. 처음 온 학생이 회차 방식과
   "기록은 이 기기에만" 을 모르고 시작하지 않게 한다. 덱 더미를 밀어내지 않게
   이응이는 왼쪽에 작게, 말풍선은 높이를 잡아 둬서 줄이 바뀌어도 들썩이지 않는다.
   딱 한 번만 — 마지막 줄까지 보면 기록해 두고 다음부터는 안 그린다.
   마지막 줄에서 한 번 더 누르면 그 자리에서 닫힌다. */
const TIPS: { mood: Mood; ko: string; en: string }[] = [
  { mood: "basic", ko: "카드 쓰는 법을 알려 드릴게요. 저를 눌러 보세요!", en: "Let me show you how the cards work. Tap me!" },
  { mood: "wink", ko: "카드는 몇 번이고 다시 돌아요. 못 외운 카드는 다음 회차에 또 나와요.", en: "Cards come around in rounds. The ones you miss come back next round." },
  { mood: "focus", ko: "첫 회차는 가볍게 눈에 익히기만 해요.", en: "In round 1, just get used to seeing them." },
  { mood: "love", ko: "한 번에 다 외우지 않아도 괜찮아요. 매일 조금씩!", en: "No need to learn them all at once. A little every day!" },
  { mood: "huh", ko: "기록은 이 기기에만 남아요. 폰에서 시작했으면 폰으로 이어 해요.", en: "Progress is saved on this device only. Started on your phone? Keep going there." },
];

function HowTo() {
  const [n, setN] = useState(0);
  const [shown, setShown] = useState(() => !howtoSeen());
  const end = n === TIPS.length - 1;
  useEffect(() => {
    if (end) markHowtoSeen();
  }, [end]);
  if (!shown) return null;
  const tip = TIPS[n];
  return (
    <section className="mt-3 mb-6 flex items-center gap-3.5" aria-label="How to use the cards / 카드 쓰는 법">
      <button
        type="button"
        className="w-21 shrink-0 cursor-pointer rounded-lg bg-transparent p-0 [-webkit-tap-highlight-color:transparent] focus-visible:outline-offset-4"
        onClick={() => (end ? setShown(false) : setN(n + 1))}
        aria-label={end ? "Tap Ieung-i to close / 이응이 누르기, 닫기" : "Tap Ieung-i for the next tip / 이응이 누르기, 다음 말"}
      >
        <span className={pokeClass} key={n}>
          <Ieung mood={tip.mood} />
        </span>
      </button>
      <div className="min-w-0 flex-1">
        <Bubble tail="left" className="min-h-35 text-[1rem] sm:min-h-22" key={n} aria-live="polite" ko={tip.ko} en={tip.en} />
        <p className="mt-1.5 pl-1 text-[0.75rem] font-bold text-muted" aria-hidden="true">
          {n + 1} / {TIPS.length}
          {end && " · Tap to close"}
        </p>
      </div>
    </section>
  );
}

/* ---------- 덱 더미 ----------
   덱 하나가 카드 한 장. 음수 마진으로 깊게 겹쳐 쌓는다 — 뒤의 카드가 앞 카드의 밑동을 덮는다.
   겹침(24px)은 모서리(rounded-md 14px)보다 깊어야 한다. 얕으면 둥근 아래 모서리가 드러나
   카드가 포개진 게 아니라 알약이 떨어져 놓인 것처럼 보인다.
   펼치지 않은 덱(row)은 이름표 줄만 보인다. 덮이는 밑동만큼(pb) 키를 늘려 두어서
   보이는 자리는 48px — 누르는 영역 44px 를 넘는다.
   가장 늦게 더한 무료 덱(folder)만 예전 폴더 그대로 그림까지. 더미 맨 끝이라 아무것도 덮지 않는다.
   hover · 누름은 서류철에서 서류를 쏙 빼듯 위로만 — z 를 올리지 않아서 밑동은 다음 카드에 그대로 덮이고,
   그림자도 더하지 않는다. 키보드 focus 만 z-2 로 올린다 — 안 올리면 focus 테가 다음 카드에 가린다.
   hover: 는 포인터가 있는 기기에서만 — 터치에서는 hover 가 눌린 채로 남는다. */
const stack =
  "relative text-ink no-underline shadow-folder not-first:-mt-6 " +
  "transition-[translate] duration-180 ease-out hover:-translate-y-2 active:-translate-y-1 " +
  "focus-visible:z-2 focus-visible:-translate-y-2 motion-reduce:translate-none! motion-reduce:transition-none";
/* 펼친 폴더. overflow-hidden 이 핵심 — 겉면 그림이 이 모서리에 잘린다.
   오른쪽 padding 은 겉면 그림 자리. 그림 폭(artClass)과 같이 움직여야
   좁은 화면에서 글자가 그림에 닿지 않는다. */
const folder = cn(stack, "block min-h-44 overflow-hidden rounded-md p-5 pr-[clamp(136px,42%,168px)]");
/* 이름표 줄. 위 48px 에 가운데 맞추고, 아래 24px(pb-6)는 다음 카드에 덮인다 */
const row = cn(stack, "flex h-18 items-center gap-2.5 rounded-md px-4 pb-6");
/* 이름표 줄의 영어 이름 · 상태는 덱 색의 -ink — -bg 와 짝이라 대비가 맞는다 */
const rowText = "text-(--g-ink)";
/* 제목은 알약 — 서류철에 붙이는 이름표다. 카드가 -bg 이므로 알약은 -ink 로
   채우고 글자를 -bg 로 뺀다. 흰 알약은 파스텔 위에서 1.3:1 이라 안 보인다.
   한글은 Pretendard 라 기준선이 가운데에 있어 위아래 padding 을 같게 둔다. */
const label = "inline-block rounded-full px-4 py-2.5 font-display text-[1.2rem] leading-none";
const tag = "inline-block shrink-0 rounded-full px-3 py-1.5 font-display text-[1rem] leading-none";
/* 폴더 위에서는 muted 를 쓰지 않는다 — 파스텔 8색 중 넷이 4.5:1 에 못 미친다.
   영문도 ink 로 두고 크기와 굵기로만 눌러 준다. */
const gloss = "mt-1.5 text-[0.76rem] font-semibold";
/* 책갈피 — 마지막으로 연 덱. 위 모서리에 꽂아 둔 리본이라 아래 카드에 가리지 않는다.
   색만으로 알리지 않게 모양(리본)으로 보이고, 읽기 프로그램에는 글자로 알린다 */
const ribbon = "pointer-events-none absolute top-0 right-6 h-9 w-6 fill-(--g-ink)";
const rowRibbon = "pointer-events-none absolute top-0 right-4 h-7 w-5 fill-(--g-ink)";
/* 겉면 그림 — 바탕 타일 없이 투명 PNG 를 그대로. 일부러 밖으로 밀어 내
   카드 모서리가 잘라 주게 둔다. 잘리는 자리가 그림마다 달라서
   같은 틀인데도 덱마다 다르게 보인다. */
const artClass = "pointer-events-none absolute -right-4 -bottom-5.5 h-auto w-[clamp(112px,37%,150px)] [-webkit-user-drag:none]";
/* 이미지를 못 불러왔을 때의 대체 (예전 .folder-art.emoji — mb-4 는 그때 같이 붙던 .emoji 몫) */
const artFallback = "pointer-events-none absolute right-1 -bottom-1.5 mb-4 text-[clamp(3rem,14vw,4.6rem)] leading-none";
/* 진행 바 바탕 — 같은 -ink 를 옅게 */
const track22 = "rounded-full bg-[color-mix(in_srgb,var(--g-ink)_22%,transparent)]";

function Ribbon({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 36" aria-hidden="true">
      <path d="M0 0h24v36l-12-9-12 9z" />
    </svg>
  );
}

/** 덱 하나의 진행 — 이름표 줄 · 폴더 · Continue 줄이 같이 쓴다 */
type Stat = { deck: Deck; done: number; total: number; started: boolean; finished: boolean; meta: { ko: string; en: string } };
function statOf(deck: Deck): Stat {
  const p = progress(deck);
  const finished = p.started && p.done === p.total;
  const meta = !p.started
    ? { ko: `${p.total}장 · 아직 안 열어봤어요`, en: `${p.total} cards · Not opened yet` }
    : finished
      ? { ko: `${p.total}장 모두 외웠어요 🎉`, en: `All ${p.total} memorized` }
      : { ko: `${p.done} / ${p.total} 외웠어요`, en: `${p.done} / ${p.total} memorized` };
  return { deck, done: p.done, total: p.total, started: p.started, finished, meta };
}

export function Home() {
  // 이응은 보통 손을 흔든다. 사흘 넘게 안 왔으면 졸고 있다 — 매일 오는 학습자에게는 보이지 않는다
  const away = daysAway();
  const rest: Mood = away !== null && away >= 3 ? "sleepy" : "basic";
  const [mood, setMood] = useState<Mood>(rest);
  const tease = useRef(0);
  useEffect(() => () => clearTimeout(tease.current), []);

  const items = shelf();
  const stats = new Map<string, Stat>();
  for (const { info, product } of items) if (!product) stats.set(info.id, statOf(peekDeck(info.id)!));
  const newest = newestFree(items);
  const { ribbon: marked, resume } = resumeOf(items, lastDeck(), (id) => !!stats.get(id)?.finished);
  const open = newest ? stats.get(newest) : undefined;

  return (
    <>
      <Hero ko="오늘은 어떤 카드로 공부할까요?" en="What would you like to learn today?" />
      <HowTo />
      {resume && <Resume s={stats.get(resume)!} />}
      <nav aria-label="Decks / 덱">
        {/* 순서는 shelf() 그대로 — 진행 상태로 바꾸지 않는다 */}
        {items.map((item) => {
          if (item.info.id === newest) return null;
          if (item.product) return <Locked key={item.info.id} item={item} />;
          return <Row key={item.info.id} s={stats.get(item.info.id)!} last={item.info.id === marked} />;
        })}
        {open && <Folder s={open} last={open.deck.id === marked} />}
        {/* 더미 아래 점선 한 줄. 펼친 폴더 뒤에 큰 카드가 또 오지 않게 작게 둔다 */}
        <div className="mt-5 flex min-h-15 items-center gap-3 rounded-md border-2 border-dashed border-line py-1 pr-2 pl-4">
          <p className="min-w-0 flex-1 text-[0.85rem] font-bold text-muted">
            More decks coming soon ·{" "}
            <span className="whitespace-nowrap" lang="ko">
              곧 추가돼요
            </span>
          </p>
          {/* 숨은 재미 — 이응을 누르면 메롱 하고 돌아온다. 입체 이응은 240x250, 48px 보다 작게 두지 않는다.
              눌러 볼 수 있는 숨은 재미라 버튼이지만 버튼처럼 보이지 않게 둔다. */}
          <button
            className="h-14 w-13 shrink-0 p-0 focus-visible:rounded-sm [&_svg]:size-full"
            type="button"
            aria-label="Ieung / 이응"
            onClick={() => {
              clearTimeout(tease.current);
              setMood("tongue");
              tease.current = window.setTimeout(() => setMood(rest), 2800);
            }}
          >
            {/* 평소에는 커피 한 잔 하며 새 덱을 기다린다 (#111). 오래 쉬다 오면 졸고, 누르면 메롱 */}
            {mood === "basic" ? <Ieung scene="coffee" /> : <Ieung mood={mood} />}
          </button>
        </div>
      </nav>
    </>
  );
}

/* 맨 위 이어서 하기 — 마지막으로 연 덱이 아직 남았을 때만 (decks/index.ts 의 resumeOf).
   큰 카드가 아니라 얇은 띠 하나. 덱 색 바탕에 책갈피 · 「Continue · 카페 8/20」 · Study 알약.
   띠 전체가 링크라 Study 알약은 모양만 (읽기 프로그램에는 링크 글자로 충분하다) */
function Resume({ s: { deck, done, total, started, meta } }: { s: Stat }) {
  return (
    <a
      href={`#/deck/${deck.id}`}
      className={cn(
        TONE[deck.color],
        "flex min-h-14 items-center gap-3 rounded-md bg-(--g-bg) py-2 pr-2 pl-4 text-(--g-ink) no-underline shadow-card",
        "transition-[translate,box-shadow] duration-140 ease-[ease] hover:-translate-y-0.5 active:translate-y-0.5 motion-reduce:translate-none! motion-reduce:transition-none",
      )}
    >
      <Ribbon className="pointer-events-none h-6 w-4 shrink-0 fill-(--g-ink)" />
      <span className="min-w-0 flex-1 truncate text-[1rem] font-extrabold">
        Continue ·{" "}
        <span lang="ko">{deck.title.ko}</span>{" "}
        <span className="tabular-nums" aria-hidden="true">
          {started ? `${done}/${total}` : `${total} cards`}
        </span>
        <span className="sr-only">
          {" "}
          {deck.title.en} · {meta.en} · <span lang="ko">이어서 하기</span>
        </span>
      </span>
      <span className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-(--g-ink) px-4 text-[0.95rem] font-extrabold text-(--g-bg)" aria-hidden="true">
        Study
        <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </span>
    </a>
  );
}

/* 이름표 줄 — 펼치지 않은 덱. 그림은 뺀다.
   오른쪽 상태는 영어 · 숫자만 (줄 폭이 좁다). 「New」는 펼친 덱 뱃지 전용이라 안 연 덱은 「20 cards」.
   읽기 프로그램에는 지금 한국어 문구까지 글자로 알린다 */
function Row({ s: { deck, done, total, started, finished, meta }, last }: { s: Stat; last: boolean }) {
  return (
    <a className={cn(row, TONE[deck.color], "bg-(--g-bg)", last && "pr-12")} href={`#/deck/${deck.id}`}>
      <span className={cn(tag, "bg-(--g-ink) text-(--g-bg)")} lang="ko">
        {deck.title.ko}
      </span>
      <span className={cn("min-w-0 flex-1 truncate text-[0.85rem] font-bold", rowText)}>{deck.title.en}</span>
      <span className={cn("flex shrink-0 items-center gap-2 text-[0.85rem] font-extrabold tabular-nums", rowText)} aria-hidden="true">
        {started && !finished && (
          <span className={cn(track22, "block h-[5px] w-10")}>
            <i className="block h-full rounded-[inherit] bg-(--g-ink)" style={{ width: Math.round((done / total) * 100) + "%" }} />
          </span>
        )}
        {!started ? `${total} cards` : finished ? "All done" : `${done}/${total}`}
      </span>
      <span className="sr-only">
        {meta.en} · <span lang="ko">{meta.ko}</span>
      </span>
      {last && <span className="sr-only">Last opened / 마지막으로 연 덱</span>}
      {last && <Ribbon className={rowRibbon} />}
    </a>
  );
}

/* 펼친 폴더 — 가장 늦게 더한 무료 덱. 예전 폴더 그대로 */
function Folder({ s: { deck, done, total, started, finished, meta }, last }: { s: Stat; last: boolean }) {
  return (
    <a className={cn(folder, TONE[deck.color], "bg-(--g-bg)")} href={`#/deck/${deck.id}`}>
      <span className={cn(label, "bg-(--g-ink) text-(--g-bg)")} lang="ko">
        {deck.title.ko}
      </span>
      {/* 사이트 홈 앱 카드의 New 와 같은 모양 */}
      {isNewDeck(deck.added) && (
        <span className="ml-2 inline-block rounded-full bg-primary px-2.5 py-0.5 align-middle text-[0.75rem] font-extrabold text-primary-ink">New</span>
      )}
      {last && <span className="sr-only">Last opened / 마지막으로 연 덱</span>}
      {/* 한글은 font-app 의 두 번째 글꼴인 Pretendard 로 떨어진다.
          .85rem 에서는 빽빽해서, 본문보다 한 단계만 작게 둔다. */}
      {/* 상태는 영어가 크게, 덱 영어 이름 · 한국어 상태가 아래 작게 (#102) */}
      <p className="mt-3 text-[0.92rem] leading-[1.45] font-bold">{meta.en}</p>
      <p className={gloss}>
        {/* 덩어리째로만 줄을 바꾼다 — "Not opened / yet" 처럼 꺾이지 않게 */}
        <span className="whitespace-nowrap">{deck.title.en}</span>
        {meta.ko.split(" · ").map((t, i) => (
          <Fragment key={i}>
            {" · "}
            <span className="whitespace-nowrap" lang="ko">
              {t}
            </span>
          </Fragment>
        ))}
      </p>
      {started && !finished && (
        <div className={cn(track22, "mt-3 h-1.5 w-[56%]")} aria-hidden="true">
          <i className="block h-full rounded-[inherit] bg-(--g-ink)" style={{ width: Math.round((done / total) * 100) + "%" }} />
        </div>
      )}
      <Art src={folderArtSrc(deck)} emoji={deck.emoji} className={artClass} fallbackClass={artFallback} />
      {/* 그림보다 뒤에 둬야 위로 올라온 그림(감정)에 덮이지 않는다 */}
      {last && <Ribbon className={ribbon} />}
    </a>
  );
}

/* 유료 덱 — 판매 링크가 있을 때만 (decks/index.ts 의 shelf). 같은 더미에 잠긴 이름표 줄로 끼운다.
   누르면 판매 페이지가 새 탭에서 열린다. 잠김은 색이 아니라 🔒 와 글자로 알린다 */
function Locked({ item: { info, product } }: { item: ShelfItem }) {
  if (!product) return null;
  return (
    <a
      className={cn(row, TONE[info.color], "bg-(--g-bg)")}
      href={product.href}
      target="_blank"
      rel="noopener"
      onClick={() => track("product-click", { product: product.id, source: "korean-cards-shelf" })}
    >
      <span className={cn(tag, "bg-(--g-ink) text-(--g-bg)")} lang="ko">
        {info.title.ko}
      </span>
      <span className={cn("min-w-0 flex-1 truncate text-[0.85rem] font-bold", rowText)}>{info.title.en}</span>
      <span className={cn("shrink-0 text-[0.85rem] font-extrabold", rowText)} aria-hidden="true">
        🔒 Paid{product.price ? ` · ${product.price}` : ""}
      </span>
      <span className="sr-only">
        {info.count} cards · Paid deck{product.price ? ` · ${product.price}` : ""} · <span lang="ko">{info.count}장 · 유료 덱</span> (opens in a new tab / 새 탭에서 열려요)
      </span>
    </a>
  );
}
