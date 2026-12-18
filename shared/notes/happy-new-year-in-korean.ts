/* 새해 인사 — 새해 복 많이 받으세요: 뜻 · 높인 말/편한 말 · 대답 · 새해가 두 번 (#136).
   한국어 초안을 유진 님이 검토한 뒤 영어로 옮긴 것 (2026-12-16).
   - 「새복많」 같은 줄임말은 넣지 않는다. 편한 말로는 영어를 그대로 옮긴 「해피 뉴 이어」를 든다 (유진 님이 정함)
   - 세배 · 세뱃돈 · 떡국 · 받아라 · 띠 자세히는 설날 글(#137)로. 이 글은 맛보기 한 줄 + 설날 글 링크
   - 설날 날짜는 우주항공청 「2027년 월력요항」: 2027-02-07(일), 연휴 2/6~2/8 + 2/9 대체공휴일 (2026-12-16 확인).
     중국 춘절(2/6)과 하루 다르다. 해마다 날짜 문장 · description 을 고치고 updated 를 적는다
   - 소제목은 구글 자동완성 검색어로 (formal · informal · meaning · reply · lunar new year · messages)
   설명 글은 영어만, 배우는 한국어(예문 · 카드 · 이응이 · 퀴즈 보기)는 한국어 + 영어 (#122) */
import type { Note } from "./types";

export const happyNewYearInKorean: Note = {
  slug: "happy-new-year-in-korean",
  added: "2026-12-16",
  title: { ko: "새해 복 많이 받으세요! 새해 인사와 대답하는 법", en: "How to say Happy New Year in Korean, and how to answer" },
  // 검색 제목에는 한글을 넣지 않는다 (#72). 「| Korean with Youjin」까지 65자 안
  searchTitle: "Happy New Year in Korean: Formal & Informal",
  description:
    "How to say Happy New Year in Korean, what 새해 복 많이 받으세요 means, formal and informal, how to answer, and why Korea says it twice: on January 1 and on Seollal (February 7, 2027). 새해 인사와 대답하는 법.",
  summary: {
    ko: "새해 인사의 뜻, 대답하는 법, 언제 하는지.",
    en: "What it means, how to answer, and when to say it.",
  },
  category: "words-expressions",
  topik: 2,
  thumb: { tone: "yellow", mark: "🌅" },
  // 1월 1일 · 신정을 한국어로 읽기 — 달력 앱 첫 화면
  apps: ["calendar-practice"],
  blocks: [
    {
      t: "p",
      en: "In Korea, the New Year greeting is almost always the same sentence: 새해 복 많이 받으세요. You say it on January 1, and again on Seollal, the Lunar New Year. Let’s learn what it means, how to say it to friends, and how to answer.",
    },
    { t: "ieung", mood: "yay", ko: "새해 복 많이 받으세요!", en: "Happy New Year!" },

    { t: "h", id: "how-to-say-happy-new-year", en: "How to say Happy New Year in Korean" },
    {
      t: "cards",
      items: [
        { mark: "🎉", ko: "새해 복 많이 받으세요", en: "Happy New Year!", sub: "polite · works for almost anyone" },
        { mark: "🙌", ko: "새해 복 많이 받아!", en: "Happy New Year!", sub: "close friends" },
      ],
    },
    {
      t: "p",
      en: "새해 복 많이 받으세요 (saehae bok mani badeuseyo) works for almost anyone: someone you just met, a teacher, a coworker, a shop clerk, an older person. When in doubt, just say this.",
    },
    {
      t: "p",
      en: "When you say it out loud, watch two spots. The ㅎ in 많이 is silent, so it sounds like [마니]. In 받으세요, the ㄷ moves over to the next block: [바드세요]. Said quickly, 복 많이 even sounds like [봉마니].",
    },

    { t: "h", id: "meaning", en: "What does 새해 복 많이 받으세요 mean?" },
    {
      t: "p",
      en: "It’s built differently from the English. It doesn’t say “happy new year.” It’s a wish for the other person: “Receive lots of luck in the new year.”",
    },
    // 낱말 카드 넷 대신 문장 한 줄로 쪼개기 (#139)
    {
      t: "segs",
      items: [
        { ko: "새해", en: "new year", sub: "새 + 해" },
        { ko: "복", en: "luck" },
        { ko: "많이", en: "a lot" },
        { ko: "받으세요", en: "please receive", sub: "받다 + -으세요" },
      ],
      en: "Receive lots of luck in the new year.",
    },
    // 직역은 바로 위 쪼개기 블록에 — 여기는 자연스러운 뜻만 (#139)
    { t: "ex", items: [{ ko: "새해 복 많이 받으세요.", en: "Happy New Year!" }] },
    {
      t: "tip",
      en: "해 means “year” here, but the same word also means “sun.” 올해 is “this year,” and 해가 떠요 is “the sun is rising.”",
    },

    { t: "h", id: "formal-and-informal", en: "Happy New Year in Korean, formal and informal" },
    { t: "p", en: "Change only the ending of 받으세요, and the politeness level changes." },
    {
      t: "cards",
      items: [
        { mark: "🎤", ko: "새해 복 많이 받으십시오", en: "Happy New Year", sub: "very formal · speeches, ads, TV" },
        { mark: "🙂", ko: "새해 복 많이 받으세요", en: "Happy New Year", sub: "polite · everyday" },
        { mark: "🙌", ko: "새해 복 많이 받아!", en: "Happy New Year!", sub: "close friends, younger people" },
      ],
    },
    {
      t: "p",
      en: "You’ll rarely say 받으십시오 yourself. It’s what you see in New Year messages from companies, in ads and on the news. When you talk, 받으세요 is enough, and 받아 for close friends.",
    },
    {
      t: "p",
      en: "You’ll also hear 해피 뉴 이어 now and then. Like 메리 크리스마스, it’s just the English words written in Hangul. People use it casually: with friends, in messages and on social media.",
    },
    {
      t: "ex",
      items: [
        { ko: "새해 복 많이 받아!", en: "Happy New Year! (to a close friend)" },
        { ko: "해피 뉴 이어!", en: "Happy New Year! (casual)" },
      ],
    },

    { t: "h", id: "how-to-respond", en: "How to respond to 새해 복 많이 받으세요" },
    {
      t: "p",
      en: "Just like at Christmas, say it back. Or put 도 after their name or title: “___도요” means “you too.”",
    },
    {
      t: "ex",
      items: [
        { ko: "네, 새해 복 많이 받으세요!", en: "Happy New Year to you too!" },
        { ko: "감사합니다. 선생님도 새해 복 많이 받으세요.", en: "Thank you. Happy New Year to you too. (to a teacher)" },
        { ko: "고마워요. 민수 씨도요!", en: "Thanks, Minsu. You too!" },
        { ko: "너도! 새해 복 많이 받아.", en: "You too! Happy New Year. (to a close friend)" },
      ],
    },
    {
      t: "p",
      en: "At work or school, people often add one more line: 올해도 잘 부탁드려요. It’s like saying “Let’s have another good year together.”",
    },
    {
      t: "ex",
      items: [
        { ko: "새해 복 많이 받으세요. 올해도 잘 부탁드려요.", en: "Happy New Year. I look forward to another year with you." },
        { ko: "저야말로 잘 부탁드려요.", en: "The pleasure is mine. (lit. “I’m the one asking you.”)" },
      ],
    },
    { t: "ieung", mood: "wink", ko: "올해도 잘 부탁드려요!", en: "Let’s have a great year together!" },

    { t: "h", id: "how-long", en: "How long can you say Happy New Year in Korean?" },
    {
      t: "p",
      en: "Longer than you might think. People start saying it in late December, keep saying it in January to anyone they’re seeing for the first time that year, and say it again on Seollal.",
    },
    {
      t: "p",
      en: "In December, if it’s the last time you’ll see someone this year, add 미리 (“in advance”). To people you spent the year with, also thank them for their hard work this year.",
    },
    {
      t: "ex",
      items: [
        { ko: "미리 새해 복 많이 받으세요.", en: "Happy New Year in advance." },
        { ko: "올 한 해 수고 많으셨어요.", en: "Thank you for all your hard work this year." },
      ],
    },
    {
      t: "p",
      en: "Even in mid-January, if it’s the first time you’ve met someone in the new year, 새해 복 많이 받으세요 still sounds natural. After Seollal, it’s time to stop.",
    },

    { t: "h", id: "two-new-years", en: "Korea says Happy New Year twice: January 1 and Seollal" },
    {
      t: "p",
      en: "Korea has two New Years: January 1, and Seollal, the first day of the lunar calendar. The greeting is the same for both: 새해 복 많이 받으세요. That’s also how you say “Happy Lunar New Year” in Korean.",
    },
    {
      t: "cards",
      items: [
        { mark: "🌅", ko: "새해 첫날", en: "New Year’s Day (Jan 1)", sub: "on calendars: 신정" },
        { mark: "🏡", ko: "설날", en: "Lunar New Year", sub: "Feb 7, 2027 · family holiday" },
      ],
    },
    {
      t: "p",
      en: "January 1 is a one-day public holiday. At midnight on December 31, people watch the bell ringing at Bosingak in Seoul on TV. On the morning of January 1, many people go to the sea or up a mountain to watch the first sunrise of the year.",
    },
    {
      t: "cards",
      items: [
        { mark: "🔔", ko: "제야의 종", en: "New Year’s Eve bell (Dec 31, midnight)" },
        { mark: "🌄", ko: "해돋이", en: "sunrise" },
      ],
    },
    {
      t: "p",
      en: "The bigger holiday is Seollal. In 2027, Seollal is Sunday, February 7, and the holiday runs from February 6 to 9 (the 9th is a substitute holiday). Many people go back to their hometowns and spend it with family. Here’s what people do and eat on Seollal:",
    },
    { t: "link", mark: "🏡", href: "https://koreanwithyoujin.com/notes/seollal-korean-lunar-new-year/", en: "What do Koreans do on Seollal? Bows, New Year money and nagging" },
    {
      t: "ex",
      items: [
        { ko: "1월 1일은 신정이에요.", en: "January 1 is New Year’s Day." },
        { ko: "설날에 고향에 가요.", en: "I’m going to my hometown for Seollal." },
      ],
    },
    { t: "p", en: "2027 is the Year of the Sheep. Want to know your own animal?" },
    { t: "link", mark: "🐑", href: "https://koreanwithyoujin.com/notes/korean-zodiac-tti/", en: "What’s your Korean zodiac animal?" },

    { t: "h", id: "new-year-messages", en: "Happy New Year messages in Korean" },
    {
      t: "p",
      en: "On cards and in messages, people add one more line after 새해 복 많이 받으세요. Pick one to go with it.",
    },
    {
      t: "ex",
      items: [
        { ko: "새해 복 많이 받으세요. 올해도 잘 부탁드려요.", en: "Happy New Year. I look forward to another year with you." },
        { ko: "올 한 해 수고 많으셨어요. 새해 복 많이 받으세요.", en: "Thank you for this year. Happy New Year." },
        { ko: "새해에도 건강하세요.", en: "Stay healthy in the new year." },
        { ko: "새해에는 좋은 일만 가득하길 바라요.", en: "I hope the new year brings you only good things." },
        { ko: "새해 복 많이 받아! 올해도 자주 보자.", en: "Happy New Year! Let’s hang out more this year. (to a close friend)" },
      ],
    },
    { t: "p", en: "On Christmas cards, the two greetings go into one sentence." },
    { t: "ex", items: [{ ko: "즐거운 크리스마스 보내시고, 새해 복 많이 받으세요.", en: "Have a merry Christmas and a happy New Year." }] },
    { t: "link", mark: "🎄", href: "https://koreanwithyoujin.com/notes/merry-christmas-in-korean/", en: "How to say Merry Christmas in Korean, and how Koreans celebrate" },

    {
      t: "quiz",
      label: { ko: "확인해 봐요", en: "Quick check" },
      items: [
        {
          q: { en: "On January 2, a coworker says 새해 복 많이 받으세요. What do you say?" },
          answer: "감사합니다. 지수 씨도 새해 복 많이 받으세요.",
          wrong: [
            { text: "너도!", why: "That’s for a close friend. It’s too casual for a coworker." },
            { text: "즐거운 주말 보내세요.", why: "That’s “have a nice weekend.”" },
            { text: "잘 먹겠습니다.", why: "That’s what you say before a meal." },
          ],
        },
        {
          q: { en: "On January 1, you text a close friend. Which one fits?" },
          answer: "새해 복 많이 받아!",
          wrong: [
            { text: "새해 복 많이 받으십시오.", why: "That’s very formal, for speeches and ads. It sounds stiff to a friend." },
            { text: "메리 크리스마스!", why: "That’s the Christmas greeting." },
          ],
        },
        {
          q: { en: "It’s December 30, and you won’t see your teacher again until next year. What do you say?" },
          answer: "미리 새해 복 많이 받으세요.",
          wrong: [
            { text: "생일 축하합니다!", why: "That’s “happy birthday.”" },
            { text: "새해 복 많이 받아!", why: "That’s casual, for close friends. Use 받으세요 with a teacher." },
          ],
        },
      ],
    },

    {
      t: "p",
      en: "This year, try sending the first New Year greeting to a Korean friend. Want to practice reading dates like 1월 1일? Try the calendar app below.",
    },
    { t: "ieung", mood: "yay", ko: "새해 복 많이 받으세요!", en: "Happy New Year!" },
  ],
};
