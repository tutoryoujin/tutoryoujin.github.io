/* 덱 목록. 새 무료 덱 파일을 만들면 여기 한 줄 추가 (홈 화면 순서 = 이 순서).
   덱에는 added(더한 날)를 꼭 적는다 — 가장 늦은 무료 덱이 홈 더미 맨 끝에 펼쳐진다 (#155).
   유료 덱은 paid.ts 에 겉면만. */
import { SITE, visibleProducts, type Product, type SiteConfig } from "@yj/site";
import type { Card, Deck, DeckInfo } from "../types";
import cafe from "./cafe";
import emotions from "./emotions";
import family from "./family";
import food from "./food";
import jobs from "./jobs";
import loanwords from "./loanwords";
import location from "./location";
import { PAID } from "./paid";
import places from "./places";
import weather from "./weather";

/** 무료 덱 — 카드까지 번들에 들어 있다 */
export const DECKS: Deck[] = [emotions, food, family, places, weather, cafe, loanwords, jobs, location];

export const infoOf = (d: Deck): DeckInfo => ({
  id: d.id,
  added: d.added,
  title: d.title,
  emoji: d.emoji,
  cover: d.cover,
  color: d.color,
  folderArt: d.folderArt,
  unit: d.unit,
  count: d.cards.length,
  access: "free",
});

/** 모든 덱의 겉면 — 무료 다음 유료 */
export const CATALOG: DeckInfo[] = [...DECKS.map(infoOf), ...PAID];

export type ShelfItem = { info: DeckInfo; product?: Product };

/** 홈 더미에 놓을 덱. 무료 덱 전부 + 판매 링크가 있는 유료 덱 (잠긴 카드로) */
export function shelf(c: SiteConfig = SITE, catalog: DeckInfo[] = CATALOG): ShelfItem[] {
  const links = new Map(visibleProducts(c).map((p) => [p.id, p]));
  return catalog.flatMap((info): ShelfItem[] => {
    if (info.access === "free") return [{ info }];
    const product = info.product ? links.get(info.product) : undefined;
    return product ? [{ info, product }] : [];
  });
}

/** 홈 더미에서 그림까지 펼칠 덱 — 무료 덱 중 added 가 가장 늦은 것.
    같은 날이면 목록에서 뒤의 것(나중에 더한 줄). 잠긴 유료 덱은 고르지 않는다 */
export function newestFree(items: ShelfItem[]): string | undefined {
  let best: DeckInfo | undefined;
  for (const { info, product } of items) {
    if (product || info.access !== "free") continue;
    if (!best || info.added >= best.added) best = info;
  }
  return best?.id;
}

/** 펼친 덱의 New 뱃지가 붙어 있는 날 수 */
export const NEW_DAYS = 14;

/** 더한 지 NEW_DAYS 일이 안 된 덱인지. 날짜는 이 기기의 하루 기준 */
export function isNewDeck(added: string, now: Date = new Date()): boolean {
  const [y, m, d] = added.split("-").map(Number);
  if (!y || !m || !d) return false;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((today.getTime() - new Date(y, m - 1, d).getTime()) / 864e5);
  return days >= 0 && days < NEW_DAYS;
}

/** 마지막으로 연 덱(kcards:lastDeck)으로 리본과 맨 위 Continue 줄을 정한다.
    - 기록이 없거나 · 지금 더미에 없는 id 거나 · 유료 덱이면 둘 다 없다
    - 다 외운 덱이면 리본만 (이어서 할 게 없다)
    - 펼친 최신 덱이어도 같다 — 리본은 펼친 폴더에 달린다 */
export function resumeOf(items: ShelfItem[], last: string | null, isDone: (id: string) => boolean): { ribbon?: string; resume?: string } {
  const hit = last ? items.find((s) => s.info.id === last) : undefined;
  if (!hit || hit.product || hit.info.access !== "free") return {};
  return isDone(hit.info.id) ? { ribbon: hit.info.id } : { ribbon: hit.info.id, resume: hit.info.id };
}

/* ---------- 덱 내용 받기 ----------
   앱은 loadDeck() 만 부른다. 무료 덱은 번들에서 바로.
   유료 덱은 아직 받을 곳이 없다 — 계정·서버(#12)가 생기면 fetchPaidDeck 에서
   로그인 확인 뒤 서버에서 받는다. 그때 앱 화면은 바뀌지 않는다. */
const cache = new Map<string, Deck>(DECKS.map((d) => [d.id, d]));

/** 이미 받아 둔 덱 (무료 덱은 처음부터 있다). 없으면 undefined */
export const peekDeck = (id: string) => cache.get(id);

export async function loadDeck(id: string): Promise<Deck | undefined> {
  const hit = cache.get(id);
  if (hit) return hit;
  const d = await fetchPaidDeck(id);
  if (d) cache.set(id, d);
  return d;
}

async function fetchPaidDeck(_id: string): Promise<Deck | undefined> {
  return undefined;
}

/* ---------- 카드 찾기 — 나중에 받은 덱도 같이 ---------- */
const cardMaps = new WeakMap<Deck, Map<string, Card>>();
const cardsOf = (deck: Deck) => {
  let m = cardMaps.get(deck);
  if (!m) cardMaps.set(deck, (m = new Map(deck.cards.map((c) => [c.id, c]))));
  return m;
};
export const cardOf = (deck: Deck, id: string) => cardsOf(deck).get(id) as Card;
export const hasCard = (deck: Deck, id: string) => cardsOf(deck).has(id);

export const imgSrc = (deck: Deck, card: Card) => `img/${deck.id}/${card.id}.webp`;
/** 홈 더미 겉면 그림. 사진은 잘라 내면 그냥 잘린 사진으로 보이므로 투명 아이콘만 쓴다 */
export const folderArtSrc = (deck: Pick<DeckInfo, "id" | "folderArt" | "cover">) => `img/${deck.id}/${deck.folderArt || deck.cover}.webp`;
export const colorOf = (deck: Deck, card: Card) => deck.groups[card.group]?.color ?? "gray";
