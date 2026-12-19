/* 한국에서 나이가 왜 중요해요? — 나이가 말투(존댓말 · 반말)를 정하는 이유 (#159).
   한국어 초안(2판)을 유진 님이 검토한 뒤 영어로 옮긴 것 (2026-12-19). 학습자 질문에서 나온 글.
   - 존댓말은 반말 + -요 가 아니다 (유진 님이 정함) — 높이는 세 가지: -요 · -시- · 낱말 바꾸기(진지 · 드시다 …)
   - 한국 나이 셈법은 짧게만 — 자세한 것은 #133 후보 「한국 나이」 글로 (유진 님이 정함)
   - 만 나이 통일 2023-06-28 (행정기본법 · 민법). 빠른 년생: 2008 초 · 중등교육법 개정, 2009학년도부터 취학 기준 1월 1일 → 2003년 1 · 2월생부터 없음 (정책브리핑)
   - 「저도 회사에서 사귄 친구와 5년째 존댓말 중」은 유진 님 이야기
   - 98년생은 「구팔 년생」 — 두 자리 해는 한 자리씩. 🔊 가 「구십팔」로 읽지 않게 한글로 적는다
   설명 글은 영어만, 배우는 한국어(예문 · 카드 · 이응이 · 퀴즈 보기)는 한국어 + 영어 (#122) */
import type { Note } from "./types";

export const whyAgeMattersInKorea: Note = {
  slug: "why-age-matters-in-korea",
  added: "2026-12-19",
  title: { ko: "한국에서는 왜 나이가 중요해요?", en: "Why is age so important in Korea?" },
  // 검색 제목에는 한글을 넣지 않는다 (#72). 「| Korean with Youjin」까지 65자 안
  searchTitle: "Why Age Matters in Korea: Banmal & Jondaemal",
  description:
    "In Korea, age decides how you talk: honorific 존댓말 or casual 반말. Why Koreans ask your age, how to ask someone’s age politely, and when you can switch to banmal. 한국에서는 왜 나이를 묻고, 나이에 따라 말투가 달라질까요?",
  summary: {
    ko: "처음 만나면 나이를 묻는 이유 — 나이가 말투를 정해요.",
    en: "Why Koreans ask your age: it decides how you talk.",
  },
  category: "korean-culture",
  // 높임 -시- · 진지 · 드시다 · 주무시다 · 연세 · 말 놓다 — 초급 뒤쪽 (유진 님 확인 전)
  topik: 2,
  thumb: { tone: "lavender", mark: "🙇" },
  // 형 · 언니 · 동생 — 나이로 정해지는 부르는 말이 가족 덱에
  apps: ["korean-cards"],
  appLinks: { "korean-cards": { hash: "#/deck/family", label: { en: "Family Words cards", ko: "가족 카드" } } },
  blocks: [
    {
      t: "p",
      en: "When you meet Koreans for the first time, one of the first questions is often your age. In many countries that would feel rude, so a lot of people are surprised. But it isn’t nosiness. Koreans ask so they know how to talk to you. In Korean, the way you speak changes depending on whether the other person is older or younger than you: not just the ending of the sentence, but sometimes the words themselves.",
    },
    { t: "ieung", mood: "huh", ko: "몇 살이에요?", en: "How old are you?" },

    { t: "h", id: "banmal-vs-jondaemal", en: "Banmal vs jondaemal: two ways of talking" },
    {
      t: "p",
      en: "Korean has 존댓말 (jondaemal), speech that raises the other person, and 반말 (banmal), casual speech. In English they’re often called “polite” and “casual,” but 존댓말 isn’t just 반말 with a “please” added. It puts the other person above you, so the endings change and some words change too.",
    },
    {
      t: "cards",
      items: [
        { mark: "🙇", ko: "존댓말", en: "honorific speech", sub: "strangers · elders" },
        { mark: "🙌", ko: "반말", en: "casual speech", sub: "close friends · younger people" },
      ],
    },
    {
      t: "p",
      en: "Take “Have you eaten?” Here’s how it changes depending on who you ask.",
    },
    {
      t: "ex",
      items: [
        { ko: "밥 먹었어?", en: "Have you eaten? (to a friend or someone younger)" },
        { ko: "밥 먹었어요?", en: "Have you eaten? (to someone around your age)" },
        { ko: "식사하셨어요?", en: "Have you had your meal? (to a boss or an adult you just met)" },
        { ko: "진지 드셨어요?", en: "Have you had your meal? (to your grandma or grandpa)" },
      ],
    },
    {
      t: "p",
      en: "The last one doesn’t share a single word with 밥 먹었어? 존댓말 raises the other person in three ways:",
    },
    {
      t: "list",
      items: [
        { en: "Add -요 to the end: 먹었어 → 먹었어요." },
        { en: "Add -시- when the other person is the one doing it: 가요 → 가세요, 먹었어요 → 드셨어요." },
        { en: "Swap in a special word: 밥 → 진지, 먹다 → 드시다, 자다 → 주무시다, 있다 → 계시다, 나이 → 연세, 집 → 댁." },
      ],
    },
    {
      t: "cards",
      items: [
        { mark: "🍚", ko: "진지", en: "meal", sub: "honorific of 밥" },
        { mark: "🍽️", ko: "드시다", en: "to eat", sub: "honorific of 먹다" },
        { mark: "😴", ko: "주무시다", en: "to sleep", sub: "honorific of 자다" },
        { mark: "🏠", ko: "계시다", en: "to be (somewhere)", sub: "honorific of 있다" },
        { mark: "🎂", ko: "연세", en: "age", sub: "honorific of 나이" },
        { mark: "🏡", ko: "댁", en: "home", sub: "honorific of 집" },
      ],
    },
    {
      t: "ex",
      items: [
        { ko: "어디 가?", en: "Where are you going? (casual)" },
        { ko: "어디 가세요?", en: "Where are you going? (honorific)" },
        { ko: "고마워.", en: "Thanks. (casual)" },
        { ko: "고마워요.", en: "Thank you. (polite)" },
        { ko: "감사합니다.", en: "Thank you. (more formal)" },
      ],
    },
    {
      t: "p",
      en: "So adding -요 isn’t always enough. If you ask your grandma 밥 먹었어요?, the sentence isn’t wrong, but it sounds a little cheeky. You should say 진지 드셨어요? 반말 goes the other way: it drops all of this, so it’s easy to make. The hard part is knowing when to use it.",
    },
    {
      t: "tip",
      en: "There’s an even stiffer kind of 존댓말 ending in -습니다, like 감사합니다 and 반갑습니다. You’ll hear it in the news, in speeches and at work. In everyday life, the -요 style is enough.",
    },

    { t: "h", id: "why-age-matters", en: "Why is age so important in Korean culture?" },
    {
      t: "p",
      en: "Korean society has long held the idea that older people come first and should be respected. It comes from old Confucian teaching, which sees an order between people: parents and children, older and younger siblings, teachers and students. 존댓말 is that order built into the language.",
    },
    {
      t: "p",
      en: "So once you know each other’s age, you know the order between you, and once you know the order, you know how to talk.",
    },
    {
      t: "list",
      items: [
        { en: "Older than you: use 존댓말. Once you’re close, you may call them 형, 오빠, 누나 or 언니." },
        { en: "Same age: once you’re close, you both use 반말 and you’re 친구, friends." },
        { en: "Younger than you: once you’re close, you can use 반말, and they may call you 형 or 언니." },
      ],
    },
    {
      t: "link",
      mark: "👫",
      href: "https://koreanwithyoujin.com/notes/hyung-oppa-noona-unni/",
      en: "Hyung, oppa, noona, unni: which one do I use?",
    },
    {
      t: "p",
      en: "Age isn’t the only thing that counts. At work, your job title comes before age. At school, your grade does. In a shop, it’s customer and staff. And adults who have just met use 존댓말 with each other whatever their ages. Age is really what decides who may suggest talking casually first.",
    },
    {
      t: "tip",
      en: "These days, many people find it rude when someone uses 반말 with a stranger just because they’re older. The older person uses 존댓말 at first too.",
    },

    { t: "h", id: "same-age", en: "Does one year really matter? Same age, friends, sunbae and hoobae" },
    {
      t: "p",
      en: "Yes, even one year matters. In Korea, children born in the same year start school together and stay in the same grade. So someone one year older is a grade above you, your 선배, and someone one year younger is a grade below, your 후배. That feeling stays with people into adulthood.",
    },
    {
      t: "cards",
      items: [
        { mark: "🤝", ko: "동갑", en: "same age" },
        { mark: "🧑‍🤝‍🧑", ko: "친구", en: "friend", sub: "usually same age" },
        { mark: "⬆️", ko: "선배", en: "senior", sub: "above you at school · work" },
        { mark: "⬇️", ko: "후배", en: "junior", sub: "below you at school · work" },
      ],
    },
    {
      t: "p",
      en: "That’s why the Korean 친구 is narrower than the English “friend.” It usually means a close friend of the same age. However close you are with someone five years older, you’d more likely call them 친한 언니 or 친한 형, a close older friend, than 친구.",
    },
    {
      t: "ex",
      items: [
        { ko: "우리 동갑이네요!", en: "We’re the same age!" },
        { ko: "저는 민수랑 친구예요.", en: "Minsu and I are friends. (same age)" },
        { ko: "친한 언니예요.", en: "She’s an older friend I’m close to." },
      ],
    },

    { t: "h", id: "how-to-ask-age", en: "How to ask someone’s age in Korean (politely)" },
    {
      t: "p",
      en: "How you ask depends on who you’re asking. 몇 살이에요? is a bit direct for someone you’ve just met, so with adults people use more respectful words.",
    },
    {
      t: "ex",
      items: [
        { ko: "나이가 어떻게 되세요?", en: "May I ask how old you are? (someone you’ve just met)" },
        { ko: "연세가 어떻게 되세요?", en: "May I ask how old you are? (someone much older)" },
        { ko: "몇 살이에요?", en: "How old are you? (around your age or younger)" },
        { ko: "몇 살이야?", en: "How old are you? (casual, to a child or a close friend)" },
        { ko: "몇 년생이에요?", en: "What year were you born?" },
      ],
    },
    {
      t: "p",
      en: "To say your age, use the 하나, 둘, 셋 numbers with 살. To say your birth year, use the 일, 이, 삼 numbers.",
    },
    {
      t: "ex",
      items: [
        { ko: "스물다섯 살이에요.", en: "I’m twenty-five." },
        { ko: "서른 살이에요.", en: "I’m thirty." },
        { ko: "이천 년생이에요.", en: "I was born in 2000." },
        { ko: "구팔 년생이에요.", en: "I was born in ’98. (two-digit years are read one digit at a time)" },
      ],
    },
    {
      t: "p",
      en: "Koreans often ask your birth year rather than your age. Your age changes depending on whether your birthday has passed yet, but your birth year never does. Born in the same year means the same school year, so you’re 동갑. Some people even ask 무슨 띠예요?, “What’s your zodiac animal?”, to find out.",
    },
    {
      t: "link",
      mark: "🐑",
      href: "https://koreanwithyoujin.com/notes/korean-zodiac-tti/",
      en: "What’s your Korean zodiac animal?",
    },

    { t: "h", id: "korean-age", en: "Korean age: why is everyone a year older?" },
    {
      t: "p",
      en: "Korea used to count age differently. You were one year old at birth, and everyone got a year older together on New Year’s Day. That’s why people said Koreans are a year or two older in Korea. But since June 2023, law and government use only international age (만 나이), where you get a year older on your birthday.",
    },
    {
      t: "p",
      en: "Even so, when people work out who is older in everyday life, many still go by birth year, the school year. So 몇 년생이에요? is sometimes the more useful question than 몇 살이에요? And the old saying that eating rice cake soup on Seollal makes you a year older is now just a joke.",
    },
    {
      t: "link",
      mark: "🥣",
      href: "https://koreanwithyoujin.com/notes/seollal-korean-lunar-new-year/",
      en: "What do Koreans do on Seollal? Bows, New Year money and nagging",
    },
    {
      t: "tip",
      en: "You may hear 빠른 년생, “early birth year.” Children born in January or February used to start school a year early, in the same grade as kids a year older. So they were a year younger but had friends a grade up, and it got confusing who was 동갑 with whom. The school entry rule changed from the 2009 school year (for children born from January 2003), so today’s students don’t have this.",
    },

    { t: "h", id: "when-to-use-banmal", en: "When can you use banmal?" },
    {
      t: "p",
      en: "You start using 반말 when both of you agree to. Usually the older person says 말 편하게 하세요, “feel free to talk casually,” or, if you’re the same age, either of you asks 말 놓을까요? Until you hear something like that, 존댓말 is the safe choice.",
    },
    {
      t: "ex",
      items: [
        { ko: "말 편하게 하세요.", en: "Feel free to talk casually with me. (usually from the older person)" },
        { ko: "우리 말 놓을까요?", en: "Shall we drop the formal speech?" },
        { ko: "그럼 말 놓을게요.", en: "Then I’ll talk casually." },
        { ko: "반말해도 돼요?", en: "Can I talk casually?" },
      ],
    },
    {
      t: "p",
      en: "말을 놓다 literally means to put down your 존댓말. For Koreans this moment is a signal that you’re close now, so it feels like a small event.",
    },
    {
      t: "p",
      en: "Even after switching, the younger person often keeps calling the older one 형 or 언니. And sometimes the younger one keeps using 존댓말 even after being told to relax. Some people simply feel more comfortable that way.",
    },

    { t: "h", id: "is-banmal-rude", en: "Is it rude to use banmal?" },
    {
      t: "p",
      en: "Suddenly using 반말 with a stranger or someone older feels rude. There are lines you’ll hear in K-dramas right when a fight is about to start. 😆",
    },
    {
      t: "ex",
      items: [
        { ko: "왜 반말하세요?", en: "Why are you talking down to me?" },
        { ko: "언제 봤다고 반말이야?", en: "Since when are we close enough for banmal?" },
      ],
    },
    {
      t: "p",
      en: "But most people are understanding when a learner slips up. If you’re not sure, speaking with -요 is always safe. Keep using -요 until your friend says 말 놓자!, “let’s talk casually!”",
    },
    {
      t: "tip",
      en: "The opposite can happen too. If you keep using 존댓말 with a close friend, they may feel a little hurt, as if you’re not that close yet. Once you’ve agreed to switch, it’s nice to actually switch.",
    },

    { t: "h", id: "korea-today", en: "Is age still a big deal in Korea today?" },
    {
      t: "p",
      en: "It’s slowly changing. More companies have people call each other by name with -님, or by English names, instead of job titles. More people also feel that asking someone’s age when you first meet is too personal. And it’s common for two people to use 존댓말 with each other whatever their ages. (I’ve been using 존댓말 with a friend I met at work for five years now! We’re close, I promise 😉)",
    },
    {
      t: "p",
      en: "Still, the link between age and the way you talk runs deep in Korean. So if someone asks how old you are, don’t take it badly. What they’re really asking is, “How should we talk to each other?”",
    },

    {
      t: "quiz",
      label: { ko: "확인해 봐요", en: "Quick check" },
      items: [
        {
          q: { en: "You want to ask your grandma how old she is. What do you say?" },
          answer: "연세가 어떻게 되세요?",
          wrong: [
            { text: "몇 살이에요?", why: "That’s for someone around your age or younger." },
            { text: "몇 살이야?", why: "That’s 반말, for a child or a close friend." },
            { text: "나이가 어떻게 되세요?", why: "Good for someone you’ve just met, but for your grandma use 연세, the honorific word for age." },
          ],
        },
        {
          q: { en: "Two people were born in the same year. What are they?" },
          answer: "동갑",
          wrong: [
            { text: "선배", why: "That’s someone a grade or more above you." },
            { text: "후배", why: "That’s someone a grade or more below you." },
            { text: "연세", why: "That’s the honorific word for an older person’s age." },
          ],
        },
        {
          q: { en: "Your new friend is the same age as you, and you’d like to talk casually. What do you ask?" },
          answer: "우리 말 놓을까요?",
          wrong: [
            { text: "연세가 어떻게 되세요?", why: "That’s how you ask an older person’s age." },
            { text: "왜 반말하세요?", why: "That’s what you say when you’re upset someone used 반말 with you." },
            { text: "몇 년생이에요?", why: "That asks what year they were born." },
          ],
        },
      ],
    },
    { t: "ieung", mood: "yay", ko: "우리 말 놓을까요?", en: "Shall we talk casually?" },
  ],
};
