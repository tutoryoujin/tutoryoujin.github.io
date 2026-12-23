import { useEffect, type ReactNode } from "react";
import { NOTES_NAV } from "../notes";
import { cn } from "./cn";
import { currentPage, menuLink, MenuButton, menuPanel, useMenu } from "./Menu";
import { Footer, Mark, ThemeIcon, ThemeToggle, WithYoujin } from "./Page";
import { useTheme } from "./theme";

/* ============================================================
   앱이 아닌 페이지의 겉 — 첫 화면(/) · 개인정보 처리방침 · 블로그(/notes/) · 404.
   앱은 <Page> 를 쓴다 (헤더에 앱 이름 · 형제 앱 메뉴).

   헤더 = 이응 + 「Korean with Youjin」(첫 화면으로) + 오른쪽 링크 + 테마.
   폰(600px 아래)에서는 오른쪽이 햄버거 하나 — 링크 · 테마가 모두 메뉴 안에 (#107).
   여닫기 · 버튼 · 상자는 앱 헤더와 같은 부품 (Menu.tsx)
   ============================================================ */
const focus = "focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-primary";
/** 바깥 틀 — 헤더 · 꼬리말 · 첫 화면 본문. 앱 헤더와 같은 선 (#165) */
export const siteWrap = "mx-auto w-full max-w-(--shell-width) px-4";
/** 내용 폭 — 글 · 처방침 · 404 본문. 앱 본문과 같은 폭, 가운데 */
export const contentWrap = "mx-auto w-full max-w-(--content-width) px-4";

/** 헤더 링크 하나. 영어만 (#125). primary = 주색 테 버튼(첫 화면의 Free apps) */
export type SiteLink = { href: string; en: string; current?: boolean; primary?: boolean };

/** 페이지마다 같은 헤더 링크 — 앱 목록 · 블로그 */
export const siteLinks = (current?: "notes"): SiteLink[] => [
  { href: "/#apps", en: "Apps" },
  { href: "/notes/", en: NOTES_NAV.en, current: current === "notes" },
];

/** 넓은 화면 헤더의 글자 링크 */
function NavLink({ l }: { l: SiteLink }) {
  return (
    <a
      className={cn(
        "inline-flex min-h-11 items-center rounded-full px-4 font-bold whitespace-nowrap text-ink no-underline",
        l.primary
          ? "mx-1.5 border-2 border-primary font-extrabold text-primary hover:bg-primary hover:text-primary-ink"
          : cn("hover:bg-surface", l.current && "bg-surface"),
        focus,
      )}
      href={l.href}
      {...currentPage(l.current)}
    >
      {l.en}
    </a>
  );
}

export function SiteHeader({ links }: { links: SiteLink[] }) {
  const { open, setOpen, btn } = useMenu();
  const { dark, setTheme } = useTheme();
  return (
    <header className="sticky top-0 z-10 border-b-2 border-ink bg-bg/90 backdrop-blur-[14px]">
      <div className={cn(siteWrap, "flex min-h-[72px] items-center justify-between gap-3")}>
        <a className={cn("flex min-w-0 items-center gap-2.5 rounded-full text-ink no-underline", focus)} href="/">
          <Mark className="size-11 max-[460px]:size-9" />
          <span className="font-display text-[1.3rem] whitespace-nowrap max-[460px]:text-[1.05rem]">
            Korean <WithYoujin />
          </span>
        </a>
        {/* 넓은 화면 — 지금 모양 그대로 */}
        <nav className="hidden shrink-0 items-center gap-1.5 sm:flex" aria-label="Menu">
          {links.map((l) => (
            <NavLink key={l.href} l={l} />
          ))}
          <ThemeToggle />
        </nav>
        {/* 폰 — 햄버거 하나. 넓은 화면의 링크 · 테마가 빠짐없이 메뉴 안에 */}
        <div className="relative shrink-0 sm:hidden">
          <MenuButton open={open} setOpen={setOpen} btn={btn} controls="siteMenu" />
          <nav className={menuPanel} id="siteMenu" aria-label="Menu" hidden={!open}>
            <div className="flex flex-col gap-0.5 p-1.5">
              {links.map((l) => (
                <a key={l.href} href={l.href} className={menuLink(l.current)} {...currentPage(l.current)}>
                  {l.en}
                </a>
              ))}
            </div>
            <div className="border-t border-line p-1.5">
              {/* 테마를 바꿔도 메뉴는 닫지 않는다 — 바뀐 화면을 보고 다시 고를 수 있게 */}
              <button
                type="button"
                className={cn(menuLink(), "items-center")}
                aria-pressed={dark}
                onClick={(e) => {
                  e.stopPropagation();
                  setTheme(dark ? "light" : "dark");
                }}
              >
                <span>Dark mode</span>
                <ThemeIcon dark={dark} />
              </button>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}

/**
 * 앱이 아닌 페이지 한 장. 헤더 · 본문 · 꼬리말.
 * title 은 브라우저 탭 제목 — 빌드가 넣은 검색 제목을 화면 안에서 바꿀 때만 (글 목록 ↔ 글)
 */
export function SitePage({ children, title, links = siteLinks() }: { children: ReactNode; title?: string; links?: SiteLink[] }) {
  useEffect(() => {
    if (title) document.title = title;
  }, [title]);
  return (
    <>
      <SiteHeader links={links} />
      <main className={cn(contentWrap, "flex-[1_0_auto] pt-8")}>{children}</main>
      <Footer>
        <div className="flex items-start gap-2.5">
          <Mark className="size-8" />
          <div>
            <b className="block font-display text-[1.1rem] font-extrabold text-ink">
              Korean <WithYoujin />
            </b>
            <span>
              Small apps for learning Korean, a little every day.
              <br />
              <span lang="ko">한국어를 배우는 작은 앱, 매일 조금씩.</span>
            </span>
          </div>
        </div>
      </Footer>
    </>
  );
}

/** 페이지 제목 (h1). lead 쪽이 크고 다른 말이 아래 작게. lead 를 주면 두 줄에 lang 을 붙인다 */
export function SiteTitle({ big, small, lead, children }: { big: string; small: string; lead?: "ko" | "en"; children?: ReactNode }) {
  return (
    <header className="break-keep">
      <h1 className="font-display text-[clamp(2.1rem,7vw,2.8rem)] leading-[1.15] font-extrabold text-balance" lang={lead}>
        {big}
        <span className="mt-1.5 block font-app text-[1.05rem] font-bold text-muted" lang={lead && (lead === "ko" ? "en" : "ko")}>
          {small}
        </span>
      </h1>
      {children}
    </header>
  );
}
