/* 크리스마스 — 인사말 + 한국 크리스마스는 연인의 날 (#134).
   한국어 초안을 유진 님이 검토한 뒤 영어로 옮긴 것 (2026-12-08).
   - 「크리스마스 잘 보내세요」는 쓰지 않는다 — 인사는 「즐거운 크리스마스 보내세요 / 되세요」로 (유진 님이 정함)
   - 통행금지 이야기는 넣지 않는다 (유진 님이 정함)
   - 「즐거운 ○○ 보내세요 / 되세요」는 크리스마스 밖에서도 쓰는 틀이라 따로 칸을 둔다
   - 제목 · 소제목은 구글 자동완성 검색어로 (3판). 제목이 약속한 것은 본문이 답한다
   - 4판 (#144): 「진짜 큰 날은 이브, 당일엔 쉬거나 친구」처럼 날짜로 나누지 않는다 — 이브 · 당일 모두 주로 연인의 날,
     나머지는 사람마다 다르다. 크리스마스 마켓은 유럽처럼 크지 않다는 이야기는 유진 님 느낌이라 「In my experience」로 (유진 님이 정함)
   설명 글은 영어만, 배우는 한국어(예문 · 카드 · 이응이 · 퀴즈 보기)는 한국어 + 영어 (#122) */
import type { Note } from "./types";

export const merryChristmasInKorean: Note = {
  slug: "merry-christmas-in-korean",
  added: "2026-12-08",
  title: { ko: "메리 크리스마스! 한국어 인사와 한국의 크리스마스", en: "How to say Merry Christmas in Korean, and how Koreans celebrate" },
  // 검색 제목에는 한글을 넣지 않는다 (#72). 「| Korean with Youjin」까지 65자 안
  searchTitle: "Merry Christmas in Korean: Formal & Informal",
  description:
    "How to say Merry Christmas in Korean, formal and informal, how to write it in Hangul, and how Koreans celebrate Christmas. 크리스마스 인사와 한국의 크리스마스.",
  summary: {
    ko: "크리스마스 인사, 대답하는 법, 그리고 한국의 크리스마스.",
    en: "How to say it, how to answer, and how Koreans celebrate.",
  },
  category: "korean-culture",
  topik: 2,
  thumb: { tone: "mint", mark: "🎄" },
  apps: ["korean-cards"],
  // 크리스마스 · 케이크 같은 영어에서 온 낱말 → 외래어 덱으로 바로
  appLinks: { "korean-cards": { hash: "#/deck/loanwords", label: { en: "Loanwords cards", ko: "외래어 카드" } } },
  blocks: [
    {
      t: "p",
      en: "Korea has Christmas too. It’s a public holiday, and the streets fill up with lights. But in Korea, Christmas feels less like a day for family and more like a day for couples to go on dates. First, let’s learn how to say it.",
    },
    { t: "ieung", mood: "yay", ko: "메리 크리스마스!", en: "Merry Christmas!" },

    { t: "h", id: "how-to-say-merry-christmas", en: "How to say Merry Christmas in Korean (formal and informal)" },
    {
      t: "cards",
      items: [
        { mark: "🎄", ko: "메리 크리스마스!", en: "Merry Christmas!", sub: "friends · cards · posts" },
        { mark: "🎁", ko: "즐거운 크리스마스 보내세요.", en: "Have a merry Christmas.", sub: "polite · also 되세요" },
      ],
    },
    {
      t: "p",
      en: "메리 크리스마스 (meri keuriseumaseu) is simply the English words written in Hangul. People say it to friends and write it on cards and social media.",
    },
    {
      t: "p",
      en: "For someone you speak politely to, like a teacher, a coworker or a shop clerk, say 즐거운 크리스마스 보내세요 or 즐거운 크리스마스 되세요. Both mean “have a merry Christmas,” and people use them the same way.",
    },
    {
      t: "ex",
      items: [
        { ko: "메리 크리스마스!", en: "Merry Christmas!" },
        { ko: "즐거운 크리스마스 보내세요.", en: "Have a merry Christmas." },
        { ko: "즐거운 크리스마스 되세요.", en: "Have a merry Christmas." },
        { ko: "가족들과 즐거운 크리스마스 보내세요.", en: "Have a merry Christmas with your family." },
      ],
    },
    {
      t: "p",
      en: "On cards and end-of-year messages, it often comes together with a New Year greeting.",
    },
    { t: "ex", items: [{ ko: "즐거운 크리스마스 보내시고, 새해 복 많이 받으세요.", en: "Have a merry Christmas and a happy New Year." }] },
    {
      t: "p",
      en: "Christmas also has another name: 성탄절. It’s the same day, just a more formal word. You’ll see it on calendars, in the news, in holiday messages from companies and shops, and at church. With friends, people usually just say 크리스마스.",
    },
    {
      t: "ex",
      items: [
        { ko: "즐거운 성탄절 보내세요.", en: "Have a merry Christmas. (more formal)" },
        { ko: "성탄절은 공휴일이에요.", en: "Christmas is a public holiday." },
      ],
    },

    { t: "h", id: "happy-holidays", en: "Happy holidays in Korean: 즐거운 ○○ 보내세요" },
    {
      t: "p",
      en: "This greeting isn’t just for Christmas. Swap 크리스마스 for another day or time, and you can use it for a weekend, a vacation or the end of the year. You’ll hear it all the time, when you leave a shop or at the end of a message. For something like “Happy holidays” that covers all of late December, say 즐거운 연말 보내세요.",
    },
    {
      t: "cards",
      items: [
        { mark: "🎄", ko: "즐거운 크리스마스 보내세요", en: "Have a merry Christmas" },
        { mark: "☀️", ko: "즐거운 하루 되세요", en: "Have a nice day" },
        { mark: "🛋️", ko: "즐거운 주말 보내세요", en: "Have a nice weekend" },
        { mark: "✈️", ko: "즐거운 휴가 보내세요", en: "Enjoy your vacation" },
        { mark: "🎉", ko: "즐거운 연말 보내세요", en: "Happy holidays (end of the year)" },
      ],
    },
    {
      t: "ex",
      items: [
        { ko: "즐거운 하루 되세요!", en: "Have a nice day!" },
        { ko: "즐거운 주말 보내세요.", en: "Have a nice weekend." },
        { ko: "즐거운 연말 보내세요.", en: "Have a happy end of the year." },
      ],
    },
    {
      t: "tip",
      en: "With close friends, drop the -세요 from 보내세요: 즐거운 주말 보내! The 되세요 version isn’t really used casually.",
    },
    { t: "ex", items: [{ ko: "즐거운 크리스마스 보내!", en: "Have a merry Christmas! (to a close friend)" }] },

    { t: "h", en: "How to answer" },
    {
      t: "p",
      en: "Just say it back. Or keep it short: put 도요 after their name or title. “___도요” means “you too.”",
    },
    {
      t: "ex",
      items: [
        { ko: "네, 즐거운 크리스마스 보내세요!", en: "Thanks, have a merry Christmas!" },
        { ko: "감사합니다. 선생님도요!", en: "Thank you. You too! (to a teacher)" },
        { ko: "고마워요. 민수 씨도 즐거운 크리스마스 보내세요.", en: "Thanks, Minsu. Have a merry Christmas too." },
        { ko: "너도!", en: "You too! (to a close friend)" },
      ],
    },

    { t: "h", id: "write-christmas-in-hangul", en: "How to write Christmas in Hangul" },
    {
      t: "p",
      en: "In English, Christmas sounds like two beats. In Korean it’s five blocks: 크-리-스-마-스.",
    },
    {
      t: "p",
      en: "A Korean block can start with only one consonant. So when consonants sit together, like the chr in Christmas, Korean adds the vowel ㅡ between them to split them into blocks. The s at the end becomes 스, too. Most words that come from English work this way.",
    },
    {
      t: "p",
      en: "So 메리 크리스마스 is seven blocks, read me-ri keu-ri-seu-ma-seu. Give every block the same length, nice and even, and it will sound Korean.",
    },
    {
      t: "cards",
      items: [
        { mark: "🎄", ko: "크리스마스", en: "Christmas" },
        { mark: "🎂", ko: "케이크", en: "cake" },
        { mark: "🌲", ko: "트리", en: "tree" },
        { mark: "🎅", ko: "산타", en: "Santa" },
      ],
    },

    { t: "h", id: "do-koreans-celebrate-christmas", en: "Do Koreans celebrate Christmas?" },
    {
      t: "p",
      en: "Yes. December 25 is a public holiday. But in Korea, Christmas is more a day for couples than for family.",
    },
    {
      t: "p",
      en: "In many countries, Christmas is family time. In Korea, the big family holidays are 설날 (Lunar New Year) and 추석 (Chuseok).",
    },
    {
      t: "p",
      en: "Christmas Eve and Christmas Day mostly belong to couples. Popular restaurants are booked weeks ahead, and the streets are full of people on dates. Of course, it depends on the person. Some people get together with friends for a party, and some just rest at home.",
    },
    {
      t: "p",
      en: "You won’t find huge Christmas markets running for weeks like in Europe. Some places hold small Christmas markets, and trees and lights go up on the streets and in shops, but that’s about it. In my experience, the whole country doesn’t go all in on Christmas. It feels more like a fun day at the end of the year. But again, it depends on the person!",
    },
    {
      t: "cards",
      items: [
        { mark: "🌙", ko: "크리스마스이브", en: "Christmas Eve (Dec 24)" },
        { mark: "🎄", ko: "크리스마스", en: "Christmas Day (Dec 25)" },
      ],
    },
    {
      t: "ex",
      items: [
        { ko: "크리스마스에 뭐 해요?", en: "What are you doing for Christmas?" },
        { ko: "크리스마스이브에 데이트해요.", en: "I have a date on Christmas Eve." },
        { ko: "친구들이랑 크리스마스 파티해요.", en: "I’m having a Christmas party with friends." },
        { ko: "저는 집에서 쉬어요.", en: "I’m just resting at home." },
      ],
    },

    { t: "h", id: "solo-christmas", en: "솔크: solo Christmas in Korea" },
    {
      t: "p",
      en: "So what if you don’t have a partner? There’s a word for that: 솔크 (solkeu), short for 솔로 크리스마스, “solo Christmas.” 솔로 comes from the English word solo, and in Korean it means someone who’s single. People use 솔크 as a joke about spending Christmas without a date.",
    },
    {
      t: "cards",
      items: [
        { mark: "🙋", ko: "솔로", en: "single (no partner)", sub: "from English “solo”" },
        { mark: "🎄", ko: "솔크", en: "solo Christmas", sub: "솔로 + 크리스마스" },
      ],
    },
    {
      t: "p",
      en: "You may also hear 크리스마스는 케빈과 함께, “Christmas with Kevin.” Kevin is the boy from the movie Home Alone (나 홀로 집에 in Korean). Lots of people in Korea watch the Home Alone movies every Christmas, so spending Christmas at home with no plans, watching movies, becomes “spending it with Kevin.”",
    },
    {
      t: "ex",
      items: [
        { ko: "올해도 솔크예요.", en: "I’m spending Christmas solo again this year." },
        { ko: "크리스마스는 케빈과 함께!", en: "Christmas with Kevin! (watching Home Alone at home)" },
        { ko: "집에서 「나 홀로 집에」 볼 거예요.", en: "I’m going to watch Home Alone at home." },
      ],
    },
    { t: "ieung", mood: "huh", ko: "크리스마스에 뭐 해요?", en: "What are you doing for Christmas?" },

    { t: "h", id: "christmas-cake-and-santa", en: "Korean Christmas cake, and Santa Claus in Korean" },
    {
      t: "p",
      en: "One thing you’ll find at almost every Korean Christmas is cake. Every bakery sells Christmas cakes, usually white cream with strawberries on top, and many people order one ahead and pick it up on Christmas Eve.",
    },
    {
      t: "p",
      en: "Kids call Santa 산타 할아버지. 할아버지 means “grandpa.”",
    },
    {
      t: "cards",
      items: [
        { mark: "🎂", ko: "크리스마스 케이크", en: "Christmas cake" },
        { mark: "🎅", ko: "산타 할아버지", en: "Santa (lit. Grandpa Santa)" },
        { mark: "🎁", ko: "선물", en: "gift" },
        { mark: "❄️", ko: "눈", en: "snow" },
      ],
    },
    {
      t: "ex",
      items: [
        { ko: "케이크 예약했어요.", en: "I pre-ordered a cake." },
        { ko: "산타 할아버지가 선물을 주셨어요.", en: "Santa brought me a present." },
        { ko: "화이트 크리스마스였으면 좋겠어요.", en: "I hope it’s a white Christmas." },
      ],
    },
    {
      t: "tip",
      en: "The Korean version of “Santa Claus Is Coming to Town” starts with 울면 안 돼, “Don’t cry!” Santa doesn’t bring presents to kids who cry.",
    },

    {
      t: "quiz",
      label: { ko: "확인해 봐요", en: "Quick check" },
      items: [
        {
          q: { en: "Your Korean teacher says 즐거운 크리스마스 보내세요. What do you say?" },
          answer: "감사합니다. 선생님도요!",
          wrong: [
            { text: "너도!", why: "That’s for a close friend. It’s too casual for a teacher." },
            { text: "생일 축하합니다!", why: "That’s “happy birthday.”" },
            { text: "잘 먹겠습니다!", why: "That’s what you say before a meal." },
          ],
        },
        {
          q: { en: "It’s Friday afternoon. What do you say to a coworker as you leave?" },
          answer: "즐거운 주말 보내세요!",
          wrong: [
            { text: "즐거운 크리스마스 보내세요!", why: "That’s for Christmas. For the weekend, swap in 주말." },
            { text: "생일 축하합니다!", why: "That’s “happy birthday.”" },
          ],
        },
        {
          q: { en: "Your friend says 올해도 솔크예요. What do they mean?" },
          answer: "올해 크리스마스도 연인 없이 보내요.",
          wrong: [
            { text: "올해 크리스마스에 일해요.", why: "솔크 is 솔로 + 크리스마스: Christmas without a partner." },
            { text: "올해 크리스마스에 여행 가요.", why: "솔크 is 솔로 + 크리스마스: Christmas without a partner." },
          ],
        },
      ],
    },

    {
      t: "p",
      en: "This Christmas, try greeting a Korean friend in Korean. Want to read more words that came from English, like 크리스마스 and 케이크? Practice with the Loanwords cards below.",
    },
    { t: "ieung", mood: "yay", ko: "즐거운 크리스마스 보내세요!", en: "Have a merry Christmas!" },
  ],
};
