/* ============================================================
   주소 — #/            홈 (덱 더미)
          #/deck/<id>   학습
          #/credits     이미지 출처
   학생들에게 #/deck/<id> 링크가 나가 있어서 해시 주소를 그대로 둔다.
   ============================================================ */
import { useEffect, useState } from "react";
import { cn, Page } from "@yj/ui";
import { screenTitle } from "@yj/seo";
import { Credits } from "./Credits";
import { loadDeck, peekDeck } from "./decks";
import { Home } from "./Home";
import { Study } from "./Study";
import type { Deck } from "./types";
import "./cards.css";

// 출처 문구는 영어만 — 주인이 정함 (#92 6번, #100)
const LEGAL = {
  en: (
    <>
      Illustrations by Microsoft Fluent Emoji (MIT) and Youjin. Photos by Openverse contributors, used under CC BY / CC BY-SA. Images remain
      the property of their respective owners.
    </>
  ),
};

/* <Page> 가 그리는 main — body 의 flex 안에서 남는 높이를 채운다.
   폭 · 좌우 여백은 다른 앱과 같은 내용 폭 --content-width · px-4 — 가운데 (#165). 헤더 · 꼬리말은 바깥 틀 */
const main = "mx-auto flex w-full max-w-(--content-width) flex-[1_0_auto] flex-col px-4 pt-5 pb-3.5 sm:gap-4 sm:py-6";

function useRoute() {
  const read = () => location.hash.replace(/^#/, "") || "/";
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => setRoute(read());
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  return route;
}

/** 주소의 덱. 받아 둔 덱은 바로, 아니면 loadDeck() 으로 받는다 (decks/index.ts) */
function useDeck(id: string | undefined): { deck?: Deck; pending: boolean } {
  const [got, setGot] = useState<Record<string, Deck | null>>({});
  const ready = id ? peekDeck(id) : undefined;
  const asked = !!id && id in got;
  useEffect(() => {
    if (!id || ready || asked) return;
    let live = true;
    loadDeck(id).then((d) => live && setGot((g) => ({ ...g, [id]: d ?? null })));
    return () => {
      live = false;
    };
  }, [id, ready, asked]);
  if (!id) return { pending: false };
  if (ready) return { deck: ready, pending: false };
  return asked ? { deck: got[id] ?? undefined, pending: false } : { pending: true };
}

export function App() {
  const route = useRoute();
  const m = route.match(/^\/deck\/([\w-]+)$/);
  const { deck, pending } = useDeck(m?.[1]);
  const credits = route === "/credits";

  useEffect(() => {
    // 홈은 빌드가 넣은 검색 제목 그대로 — 문구는 shared/seo.ts 한 곳에서 (#51)
    document.title = screenTitle("korean-cards", deck ? deck.title.ko : credits ? "Image credits" : undefined);
    if (pending) return;
    if (!deck && !credits && route !== "/") history.replaceState(null, "", "#/");
    window.scrollTo(0, 0);
  }, [route, deck, credits, pending]);

  // 덱을 받는 동안 (유료 덱 · 서버) 홈이 한 번 번쩍이지 않게 비워 둔다. 무료 덱은 기다림이 없다
  if (pending) return null;

  // 학습 화면은 카드에 집중하도록 헤더·꼬리말 없이 자체 상단바만 쓴다
  if (deck) return <Study key={deck.id} deck={deck} />;

  return (
    <Page
      app="korean-cards"
      legal={LEGAL}
      mainClass={cn(main, credits ? "gap-3" : "gap-5")}
      links={[{ href: "#/credits", ko: "이미지 출처", en: "Image credits", active: credits }]}
    >
      {credits ? <Credits /> : <Home />}
    </Page>
  );
}
