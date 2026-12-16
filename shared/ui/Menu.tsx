import { useEffect, useRef, useState, type RefObject } from "react";
import { cn } from "./cn";

/* ============================================================
   헤더 메뉴 부품 — 앱 헤더(Page.tsx, #100)와 사이트 헤더(Site.tsx, #107)가 같이 쓴다.
   여닫기(Esc · 바깥 누르기) · 햄버거 버튼 · 메뉴 상자 · 메뉴 줄 모양이 한 벌이다.
   ============================================================ */

/** 헤더 아이콘 버튼 — 메뉴 · 테마 버튼이 같은 모양 */
export const iconBtn = "grid size-11 place-items-center rounded-sm border border-line bg-surface p-0";

/**
 * 메뉴 열림 상태. Esc 로 닫고 버튼으로 초점을 돌린다.
 * 메뉴 밖을 누르면 닫고, 메뉴 안의 링크를 눌러도 닫는다 (해시 이동은 새로고침이 없다).
 * 메뉴 안에서 닫지 않을 것(테마 바꾸기)은 onClick 에서 e.stopPropagation()
 */
export function useMenu() {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!btn.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [open]);
  return { open, setOpen, btn };
}

const bar = "block h-0.5 w-4.5 rounded-[2px] bg-ink transition-[transform,background] duration-200";

/** 햄버거 — 열리면 그 자리에서 X 가 된다. 아이콘을 두 벌 두지 않는다 */
export function MenuButton({
  open,
  setOpen,
  btn,
  controls,
  className,
}: {
  open: boolean;
  setOpen: (f: (o: boolean) => boolean) => void;
  btn: RefObject<HTMLButtonElement>;
  controls: string;
  className?: string;
}) {
  return (
    <button
      ref={btn}
      className={cn(iconBtn, "group", className)}
      type="button"
      aria-label={open ? "Close menu / 메뉴 닫기" : "Open menu / 메뉴 열기"}
      aria-expanded={open}
      aria-controls={controls}
      onClick={() => setOpen((o) => !o)}
    >
      <span className="relative block w-4.5" aria-hidden="true">
        <span className={cn(bar, "absolute -top-1.5 left-0 group-aria-expanded:translate-y-1.5 group-aria-expanded:rotate-45")} />
        <span className={cn(bar, "group-aria-expanded:bg-transparent")} />
        <span className={cn(bar, "absolute top-1.5 left-0 group-aria-expanded:-translate-y-1.5 group-aria-expanded:-rotate-45")} />
      </span>
    </button>
  );
}

/** 메뉴 상자 — 버튼 아래 오른쪽 끝에 붙는다. 높이는 보이는 화면(dvh)에서 헤더와 위아래 틈을 뺀 만큼 */
export const menuPanel =
  "absolute top-[calc(100%+8px)] right-0 z-1 flex max-h-[calc(100dvh-76px)] w-max max-w-[calc(100vw-32px)] min-w-64 flex-col overflow-hidden rounded-md border-2 border-ink bg-surface shadow-[0_4px_0_var(--ink)]";

/** 메뉴 한 줄 — 영어 왼쪽, (있으면) 한국어 오른쪽 작게 (#100). 누르는 자리 44px */
export const menuLink = (active?: boolean) =>
  cn(
    "flex min-h-11 w-full items-baseline justify-between gap-3 rounded-sm px-3 py-2.5 text-left text-[0.88rem] font-bold whitespace-nowrap text-ink no-underline hover:bg-bg",
    active && "bg-bg text-primary",
  );
export const menuSmall = "text-[0.7rem] font-semibold text-muted";
/** 지금 페이지 표시 */
export const currentPage = (active?: boolean) => (active ? { "aria-current": "page" as const } : {});
