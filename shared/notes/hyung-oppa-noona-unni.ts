/* 형 · 오빠 · 누나 · 언니 — 누가 말하느냐에 따라 달라요 (#85 초안 3번).
   내용은 가족 덱(apps/korean-cards/decks/family.ts) 카드 note 와 같게 — 한쪽을 고치면 다른 쪽도 본다.
   주소 · 검색 제목은 학습자가 실제로 치는 철자(hyung · oppa · noona · unni)로. 덱 카드의 로마자(Hyeong)는 그대로 둔다.
   설명 글은 영어만, 배우는 한국어(예문 · 카드 · 이응이)는 한국어 + 영어 (#122) */
import type { Note } from "./types";

export const hyungOppaNoonaUnni: Note = {
  slug: "hyung-oppa-noona-unni",
  added: "2026-11-29",
  title: { ko: "형 · 오빠 · 누나 · 언니, 뭐라고 불러요?", en: "Hyung, oppa, noona, unni: which one do I use?" },
  // 검색 제목에는 한글을 넣지 않는다 (#72)
  searchTitle: "Hyung, Oppa, Noona, Unni: Which One to Use",
  description:
    "Hyung, oppa, noona and unni all mean older brother or older sister in Korean. Which one you say depends on whether you’re a man or a woman. 형 · 오빠 · 누나 · 언니, 누가 말하느냐에 따라 달라요.",
  summary: {
    ko: "말하는 사람이 남자인지 여자인지에 따라 달라지는 네 낱말.",
    en: "Four words for older siblings, and why the speaker decides which one.",
  },
  category: "words-expressions",
  topik: 1,
  thumb: { tone: "pink", mark: "👫" },
  apps: ["korean-cards"],
  // 카드 앱 첫 화면이 아니라 가족 덱으로 바로. 이름은 덱 제목(가족 · Family Words)에서
  appLinks: { "korean-cards": { hash: "#/deck/family", label: { en: "Family Words cards", ko: "가족 카드" } } },
  blocks: [
    {
      t: "p",
      en: "Korean has no single word for “older brother” or “older sister.” It has four, and the one you pick depends on you, the speaker. Are you a man or a woman?",
    },
    { t: "ieung", mood: "huh", ko: "형이에요? 오빠예요?", en: "Is it hyung or oppa?" },

    { t: "h", en: "Four words, two questions" },
    {
      t: "p",
      en: "Ask yourself two things. Is the older sibling a man or a woman? And are you a man or a woman? The answers point to exactly one word.",
    },
    {
      t: "cards",
      items: [
        { mark: "🙆‍♂️", ko: "형", en: "older brother", sub: "man speaking" },
        { mark: "🙋‍♂️", ko: "오빠", en: "older brother", sub: "woman speaking" },
        { mark: "🙋‍♀️", ko: "누나", en: "older sister", sub: "man speaking" },
        { mark: "🙆‍♀️", ko: "언니", en: "older sister", sub: "woman speaking" },
      ],
    },
    {
      t: "p",
      en: "So a brother and a sister can call the very same person by different words. Their older brother is 형 to the boy and 오빠 to the girl.",
    },
    {
      t: "ex",
      items: [
        { ko: "형, 같이 가요.", en: "Hyung, let’s go together. (a man speaking)" },
        { ko: "오빠가 운전해 줬어요.", en: "My older brother drove me. (a woman speaking)" },
        { ko: "누나는 저보다 세 살 많아요.", en: "My older sister is three years older than me. (a man speaking)" },
        { ko: "언니랑 같이 살아요.", en: "I live with my older sister. (a woman speaking)" },
      ],
    },
    {
      t: "tip",
      en: "A quick way to remember: 형 and 언니 are for the same gender as you, 오빠 and 누나 are for the other one.",
    },

    { t: "h", en: "Younger siblings are easy" },
    {
      t: "p",
      en: "Going down is simpler. Everyone, man or woman, calls a younger sibling 동생. Add 남 (male) or 여 (female) in front if you need to say which.",
    },
    {
      t: "cards",
      items: [
        { mark: "🧒", ko: "동생", en: "younger sibling" },
        { mark: "👦", ko: "남동생", en: "younger brother" },
        { mark: "👧", ko: "여동생", en: "younger sister" },
      ],
    },
    {
      t: "ex",
      items: [
        { ko: "동생이 두 명 있어요.", en: "I have two younger siblings." },
        { ko: "남동생은 고등학생이에요.", en: "My younger brother is a high school student." },
      ],
    },

    { t: "h", en: "Calling them by name" },
    {
      t: "p",
      en: "In Korean you don’t call an older sibling by their name alone. You say the word instead, or put it after their name with a space: 민수 형, 지은 언니.",
    },
    {
      t: "ex",
      items: [
        { ko: "민수 형, 어디 가요?", en: "Minsu, where are you going? (a man speaking)" },
        { ko: "지은 언니, 이거 봐요!", en: "Jieun, look at this! (a woman speaking)" },
      ],
    },

    { t: "h", en: "Not just for family" },
    {
      t: "p",
      en: "These words are about the relationship, not blood. Once you’re close to someone a bit older, you’ll often call them 형, 오빠, 누나 or 언니, using the same rules.",
    },
    {
      t: "list",
      items: [
        { en: "Friends: an older friend you’re close to. Often the older person says, “Just call me 언니!”" },
        { en: "Couples: many women call an older boyfriend 오빠. That’s the 오빠 you hear in K-dramas." },
        { en: "Shops: you may hear a customer call a friendly young woman working there 언니." },
      ],
    },
    {
      t: "ex",
      items: [
        { ko: "그냥 언니라고 불러요.", en: "Just call me unni." },
        { ko: "언니, 이거 얼마예요?", en: "Excuse me, how much is this?" },
      ],
    },
    {
      t: "tip",
      en: "Wait until you’re invited, or until you know each other well. Calling someone you just met 오빠 or 누나 can feel too familiar.",
    },
    // 나이로 정해지는 말투 이야기는 나이 글(#159)로
    {
      t: "link",
      mark: "🙇",
      href: "https://koreanwithyoujin.com/notes/why-age-matters-in-korea/",
      en: "Why is age so important in Korea? Banmal vs jondaemal",
    },
    { t: "ieung", mood: "yay", ko: "여러분은 형제가 있어요?", en: "Do you have any brothers or sisters?" },
  ],
};
