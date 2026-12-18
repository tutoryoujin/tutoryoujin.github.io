/* 설날 — 세배 · 세뱃돈 · 떡국 · 잔소리 · 요즘 설날 (#137).
   한국어 초안(3판)을 유진 님이 검토한 뒤 영어로 옮긴 것 (2026-12-17).
   - 유진 님이 고른 키워드: 민족 대명절 · 민족 대이동 · 큰절 · 세뱃돈 「몇 살까지?」 · 떡국 한 살 썰 · 설날 잔소리 + 메뉴판 ·
     윷놀이는 전통이지만 요즘은 잘 안 함, 고스톱 · 핵가족 · 해외여행
   - 넣지 않는 것 (유진 님이 정함): 중국 춘절 이야기 · 설빔 · 큰집 · 큰절 자세한 순서(손 위치 한 줄만) · 「나흘」
   - 새해 인사(뜻 · 높인 말 · 대답)는 새해 인사 글(#136)과 겹치지 않게 링크만
   - 「떡국 = 한 살 더」는 농담으로만 — 2023-06-28 만 나이 통일 (행정기본법 · 민법)
   - 날짜는 우주항공청 「2027년 월력요항」: 2027-02-07(일), 연휴 2/6~2/8 + 2/9 대체공휴일. 해마다 날짜 문장 · description 을 고치고 updated 를 적는다
   - 떡국 사진 CC0 (출처 tools/notes/images.json), 잔소리 메뉴판은 tools/notes/build_jansori_menu.py 로 새로 그린 그림
   - 낱말 나누기(설 + 날 · 세배 + 돈 · 떡 + 국)는 문장 쪼개기(segs) 대신 카드 sub 로 — segs 는 띄어 이어서 「설 날」이 된다
   설명 글은 영어만, 배우는 한국어(예문 · 카드 · 이응이 · 퀴즈 보기)는 한국어 + 영어 (#122) */
import type { Note } from "./types";

const DIR = "/notes/seollal-korean-lunar-new-year";

export const seollalKoreanLunarNewYear: Note = {
  slug: "seollal-korean-lunar-new-year",
  added: "2026-12-17",
  title: { ko: "설날에 뭐 해요? 세배 · 세뱃돈 · 잔소리", en: "What do Koreans do on Seollal? Bows, New Year money and nagging" },
  // 검색 제목에는 한글을 넣지 않는다 (#72). 「| Korean with Youjin」까지 65자 안
  searchTitle: "Seollal: Korean Lunar New Year Traditions",
  description:
    "Seollal, the Korean Lunar New Year (February 7, 2027): the New Year bow (세배), New Year money (세뱃돈), rice cake soup (떡국), holiday nagging (잔소리), how Seollal is changing, and Seollal greetings in Korean. 설날에 하는 일과 인사.",
  summary: {
    ko: "세배, 세뱃돈, 떡국, 잔소리, 그리고 설날 인사.",
    en: "The bow, the money, the soup, the nagging, and what to say.",
  },
  category: "korean-culture",
  topik: 2,
  thumb: { tone: "coral", mark: "🥣" },
  // 세배를 드리는 할머니 · 할아버지 · 부모님 — 가족 덱으로 바로
  apps: ["korean-cards"],
  appLinks: { "korean-cards": { hash: "#/deck/family", label: { en: "Family Words cards", ko: "가족 카드" } } },
  blocks: [
    {
      t: "p",
      en: "Seollal is the biggest holiday in Korea. It’s the first day of the lunar new year, and many people go back to their hometowns to spend it with family. Kids bow to their elders and get money, everyone eats rice cake soup, and the grown-ups ask a lot of questions. Here’s what Koreans do on Seollal, and the Korean you’ll hear.",
    },
    { t: "ieung", scene: "sebae", ko: "새해 복 많이 받으세요!", en: "Happy New Year!" },

    { t: "h", id: "what-is-seollal", en: "What is Seollal? Meaning and pronunciation" },
    {
      t: "p",
      en: "설날 (Seollal) is the first day of the first month of the lunar calendar. On the regular calendar it moves every year, landing somewhere between late January and mid-February. 설 is an old word for the new year, and 날 means “day.” People also get the day before and the day after off, so it’s usually called the 설 연휴, the Seollal holiday. You can also just say 설.",
    },
    {
      t: "p",
      en: "It’s written 설날, but it sounds like [설랄]. When ㄴ comes right after ㄹ, the ㄴ turns into an ㄹ sound too. That’s why Seollal is spelled with a double l in English.",
    },
    {
      t: "p",
      en: "On the news, Seollal and Chuseok are called 민족 대명절, “the nation’s great holidays.” When the holiday starts, huge numbers of people head home at the same time. Highways are jammed for hours, and train tickets sell out early. People call this 민족 대이동, “the great migration.”",
    },
    {
      t: "cards",
      items: [
        { mark: "🏡", ko: "설날", en: "Seollal, Lunar New Year", sub: "설 + 날 (day) · sounds like [설랄]" },
        { mark: "🎎", ko: "민족 대명절", en: "the nation’s great holidays", sub: "설날 · 추석" },
        { mark: "🚗", ko: "민족 대이동", en: "the great holiday migration", sub: "everyone heading home at once" },
        { mark: "🏠", ko: "고향", en: "hometown" },
      ],
    },
    {
      t: "ex",
      items: [
        { ko: "설날에 고향에 가요.", en: "I’m going to my hometown for Seollal." },
        { ko: "길이 너무 막혀요. 다섯 시간 걸렸어요!", en: "The traffic is terrible. It took five hours!" },
      ],
    },

    { t: "h", id: "seollal-2027-dates", en: "Seollal 2027 dates" },
    {
      t: "p",
      en: "In 2027, Seollal is Sunday, February 7. The holiday runs from Saturday, February 6 to Monday, February 8. Because Seollal falls on a Sunday, Tuesday, February 9 is a substitute holiday, so most people get February 6 to 9 off.",
    },
    {
      t: "cards",
      items: [
        { mark: "📅", ko: "2월 6일 (토)", en: "Feb 6 (Sat)", sub: "the day before Seollal" },
        { mark: "🏡", ko: "2월 7일 (일)", en: "Feb 7 (Sun)", sub: "설날" },
        { mark: "📅", ko: "2월 8일 (월)", en: "Feb 8 (Mon)", sub: "the day after Seollal" },
        { mark: "🛋️", ko: "2월 9일 (화)", en: "Feb 9 (Tue)", sub: "대체 공휴일 · substitute holiday" },
      ],
    },
    { t: "ex", items: [{ ko: "올해 설날은 2월 7일이에요.", en: "This year, Seollal is on February 7." }] },

    { t: "h", id: "sebae", en: "세배: the Korean New Year bow" },
    {
      t: "p",
      en: "On Seollal morning, children and younger family members take turns giving a deep bow to their grandparents and parents. This bow is called 세배 (sebae). In families that hold 차례, a morning ritual to honor their ancestors, 세배 comes after it.",
    },
    {
      t: "cards",
      items: [
        { mark: "🙇", ko: "세배", en: "New Year’s bow", sub: "세배하다 · to give the New Year bow" },
        { mark: "🙏", ko: "큰절", en: "deep bow (down to the floor)" },
        { mark: "🕯️", ko: "차례", en: "ancestral rite on Seollal morning" },
      ],
    },
    {
      t: "p",
      en: "A 큰절 isn’t the everyday bow where you stand and lower your head. You kneel and bring your whole body down to the floor. Your hands are joined in front of you: for men, the left hand goes on top, and for women, the right. People only do it a few times a year, so plenty of Koreans stop on Seollal morning and wonder, “Wait, which hand goes on top?”",
    },
    {
      t: "p",
      en: "While bowing, you say 새해 복 많이 받으세요. For what it means, and the formal and casual versions, see the Happy New Year post.",
    },
    { t: "link", mark: "🎉", href: "https://koreanwithyoujin.com/notes/happy-new-year-in-korean/", en: "How to say Happy New Year in Korean, and how to answer" },
    {
      t: "p",
      en: "The elder who receives the bow answers with a few kind words, like 그래, 너도 새해 복 많이 받아라. These New Year wishes are called 덕담. Elders talk to children in casual speech, so it’s 받아라, not 받으세요.",
    },
    {
      t: "ex",
      items: [
        { ko: "할머니, 새해 복 많이 받으세요.", en: "Happy New Year, Grandma." },
        { ko: "그래, 너도 새해 복 많이 받아라.", en: "You too, have a happy New Year." },
        { ko: "올해도 건강해라.", en: "Stay healthy this year." },
      ],
    },

    { t: "h", id: "sebaetdon", en: "세뱃돈: Korean New Year money" },
    {
      t: "p",
      en: "Along with the 덕담, the elder gives the child some money. This is 세뱃돈 (sebaetdon): 세배 + 돈, “money for the bow.” It usually comes in an envelope, and many adults go to the bank beforehand to get crisp new bills.",
    },
    {
      t: "cards",
      items: [
        { mark: "💵", ko: "세뱃돈", en: "New Year’s money", sub: "세배 + 돈 (money)" },
        { mark: "✉️", ko: "봉투", en: "envelope" },
        { mark: "💴", ko: "새 돈", en: "crisp new bills" },
      ],
    },
    {
      t: "p",
      en: "Every year, as Seollal gets closer, the same debate starts up: until what age should you get 세뱃돈? Through college? Until you get a job? Until you get married? There’s no right answer, and people argue about it half as a joke. Once you start earning money, you become the one handing out 세뱃돈 to your nieces and nephews. Grown-up children often give their parents some money too.",
    },
    {
      t: "ex",
      items: [
        { ko: "세뱃돈 얼마 받았어?", en: "How much New Year’s money did you get?" },
        { ko: "세뱃돈은 몇 살까지 받아요?", en: "Until what age do you get New Year’s money?" },
        { ko: "대학생도 세뱃돈 받아요?", en: "Do college students still get New Year’s money?" },
        { ko: "취직했으니까 이제 네가 줘야지!", en: "You’ve got a job now, so it’s your turn to give!" },
      ],
    },
    { t: "ieung", mood: "wow", ko: "세뱃돈이다!", en: "New Year’s money!" },

    { t: "h", id: "tteokguk", en: "떡국: what Koreans eat on Seollal" },
    {
      t: "p",
      en: "On Seollal morning, people eat 떡국 (tteokguk): thin slices of white rice cake in a clear broth. People say the white rice cake stands for starting the year clean and fresh.",
    },
    {
      t: "img",
      src: `${DIR}/tteokguk.webp`,
      w: 1200,
      h: 900,
      alt: "A bowl of tteokguk: sliced white rice cakes in clear broth, topped with thin egg strips and beef.",
      credit: { text: "Photo: soscs (Pixabay), CC0 1.0, via Wikimedia Commons", href: "https://commons.wikimedia.org/wiki/File:Tteokguk.jpg" },
    },
    {
      t: "cards",
      items: [
        { mark: "🥣", ko: "떡국", en: "rice cake soup", sub: "떡 + 국 (soup) · sounds like [떡꾹]" },
        { mark: "🥟", ko: "떡만둣국", en: "rice cake soup with dumplings" },
        { mark: "🍳", ko: "전", en: "pan-fried dishes (jeon)" },
      ],
    },
    {
      t: "p",
      en: "There’s also a famous saying: eat one bowl of 떡국, and you get one year older. In the old way of counting age, everyone turned a year older at the new year. So people use it to ask someone’s age as a joke.",
    },
    {
      t: "ex",
      items: [
        { ko: "떡국 몇 그릇 먹었어요?", en: "How many bowls of tteokguk have you had? (a joking way to ask someone’s age)" },
        { ko: "떡국 두 그릇 먹으면 두 살 먹어요?", en: "If I eat two bowls, do I get two years older?" },
        { ko: "나이 먹기 싫어서 떡국 안 먹을래!", en: "I don’t want to get older, so I’m skipping the tteokguk!" },
      ],
    },
    {
      t: "p",
      en: "Since June 2023, official ages in Korea are counted only from your birthday (만 나이). Eating 떡국 doesn’t really change your age. Today it’s just a Seollal joke.",
    },
    {
      t: "tip",
      en: "그릇 is the counter for bowls of food. It goes with native Korean numbers: 한 그릇, 두 그릇, 세 그릇 (one, two, three bowls).",
    },

    { t: "h", id: "jansori", en: "잔소리: Seollal nagging" },
    {
      t: "p",
      en: "When relatives get together for the first time in a while, the elders want to catch up, so they ask about everything: which college you’re going to, whether you’ve found a job, when you’re getting married. To the person answering, it all counts as 잔소리 (jansori), nagging. “Seollal nagging” shows up on the news and social media every single year.",
    },
    {
      t: "cards",
      items: [
        { mark: "🗣️", ko: "잔소리", en: "nagging", sub: "잔소리하다 · to nag" },
        { mark: "👪", ko: "친척", en: "relatives" },
        { mark: "💬", ko: "덕담", en: "kind New Year wishes", sub: "the nice version" },
      ],
    },
    {
      t: "p",
      en: "Then someone online made a “Seollal nagging menu”: if you want to nag, you have to pay first. The heavier the question, the higher the price.",
    },
    {
      t: "img",
      src: `${DIR}/jansori-menu.webp`,
      w: 1080,
      h: 1644,
      alt: "Seollal Nagging Menu (설 연휴 잔소리 메뉴판). “My worries are a paid service now. Please pay first.” 어느 대학 갈 거니? (Which university are you going to?) 100,000 won. 취업 준비는 잘 돼 가니? (How’s the job hunt going?) 150,000 won. 연봉은 얼마나 받니? (How much do you make a year?) 500,000 won. 살 좀 빼야겠다. (You should lose some weight.) 300,000 won. 애인 있니? (Are you seeing anyone?) 100,000 won. 결혼은 언제 하니? (When are you getting married?) 300,000 won. 애는 언제 가질 거니? (When are you having kids?) 500,000 won. Cash only. Kind wishes are free!",
    },

    { t: "h", id: "games", en: "Korean New Year games: 윷놀이 and 고스톱" },
    {
      t: "p",
      en: "The traditional Seollal game is 윷놀이 (yutnori). You throw four wooden sticks called 윷, and your piece moves depending on how many land flat side up. These days, though, not many families play it. Instead, some families sit down together for 고스톱 (go-stop), a game played with small cards called 화투. Some play for small amounts of money.",
    },
    {
      t: "cards",
      items: [
        { mark: "🪵", ko: "윷놀이", en: "yutnori", sub: "traditional stick-throwing board game" },
        { mark: "🎴", ko: "고스톱", en: "go-stop", sub: "a card game played with 화투" },
        { mark: "🃏", ko: "화투", en: "hwatu (flower cards)" },
      ],
    },
    {
      t: "ex",
      items: [
        { ko: "우리 고스톱 칠까요?", en: "Shall we play go-stop?" },
        { ko: "윷놀이 해 본 적 있어요?", en: "Have you ever played yutnori?" },
      ],
    },

    { t: "h", id: "seollal-today", en: "How Seollal is changing" },
    {
      t: "p",
      en: "In the past, the whole family always got together on Seollal. Now that more people live in small families of just parents and children, things are changing. Some families keep the 차례 simple or skip it, and more people use the long holiday to travel abroad together.",
    },
    {
      t: "cards",
      items: [
        { mark: "👨‍👩‍👧", ko: "핵가족", en: "nuclear family" },
        { mark: "✈️", ko: "해외여행", en: "trip abroad" },
      ],
    },
    {
      t: "ex",
      items: [
        { ko: "이번 설에는 가족끼리 여행 가요.", en: "We’re taking a family trip this Seollal." },
        { ko: "올해는 차례를 안 지내기로 했어요.", en: "We decided not to hold the ancestral rite this year." },
        { ko: "연휴에 그냥 집에서 쉬어요.", en: "I’m just resting at home over the holiday." },
      ],
    },

    { t: "h", id: "year-of-the-sheep", en: "2027 is the Year of the Sheep" },
    {
      t: "p",
      en: "2027 is the Year of the Sheep. Some English sources call it the Year of the Goat, but in Korean it’s 양, sheep. As Seollal gets closer, you’ll see the year’s animal everywhere, from the news to shop windows.",
    },
    {
      t: "ex",
      items: [
        { ko: "올해는 양띠 해예요.", en: "This is the Year of the Sheep." },
        { ko: "저 양띠예요!", en: "I’m a Sheep!" },
      ],
    },
    { t: "link", mark: "🐑", href: "https://koreanwithyoujin.com/notes/korean-zodiac-tti/", en: "What’s your Korean zodiac animal?" },

    { t: "h", id: "seollal-greetings", en: "Seollal greetings in Korean" },
    {
      t: "p",
      en: "Besides 새해 복 많이 받으세요, there are greetings just for Seollal. Before the holiday, you’ll hear 설 잘 보내세요 a lot at work, at school and in shops.",
    },
    {
      t: "cards",
      items: [
        { mark: "🏡", ko: "설 잘 보내세요", en: "Have a good Seollal", sub: "polite · before the holiday" },
        { mark: "🎉", ko: "즐거운 설 보내세요", en: "Have a happy Seollal" },
        { mark: "🙌", ko: "설 잘 보내!", en: "Have a good Seollal!", sub: "close friends" },
      ],
    },
    {
      t: "ex",
      items: [
        { ko: "설 연휴 잘 보내세요.", en: "Enjoy the Seollal holiday." },
        { ko: "가족들과 따뜻한 설 보내세요.", en: "Have a warm Seollal with your family." },
        { ko: "고향 잘 다녀오세요.", en: "Have a safe trip home." },
      ],
    },
    { t: "p", en: "When you see each other again after the holiday, people ask:" },
    {
      t: "ex",
      items: [
        { ko: "설 잘 보냈어요?", en: "Did you have a good Seollal?" },
        { ko: "네, 잘 보냈어요. 가족들이랑 떡국 먹었어요.", en: "Yes, it was good. I had tteokguk with my family." },
        { ko: "잔소리 많이 들었어요…", en: "I got nagged a lot…" },
      ],
    },
    { t: "ieung", mood: "wink", ko: "설 잘 보냈어요?", en: "Did you have a good Seollal?" },

    {
      t: "quiz",
      label: { ko: "확인해 봐요", en: "Quick check" },
      items: [
        {
          q: { en: "On Seollal morning, you give your grandma a deep bow. What is this bow called?" },
          answer: "세배",
          wrong: [
            { text: "세뱃돈", why: "That’s the money you get after the bow." },
            { text: "잔소리", why: "That’s nagging, what elders do when they worry about you." },
            { text: "떡국", why: "That’s the rice cake soup people eat on Seollal." },
          ],
        },
        {
          q: { en: "It’s the day before the Seollal holiday. What do you say to a coworker?" },
          answer: "설 잘 보내세요.",
          wrong: [
            { text: "설 잘 보냈어요?", why: "That’s what you ask after the holiday." },
            { text: "설 잘 보내!", why: "That’s casual, for close friends." },
            { text: "메리 크리스마스!", why: "That’s the Christmas greeting." },
          ],
        },
        {
          q: { en: "A friend grins and asks you, “떡국 몇 그릇 먹었어?” What do they really mean?" },
          answer: "몇 살이야?",
          wrong: [
            { text: "배고파?", why: "It’s not about food. It’s a joking way to ask your age." },
            { text: "세뱃돈 얼마 받았어?", why: "That’s a different question, about New Year’s money." },
          ],
        },
      ],
    },

    {
      t: "p",
      en: "This Seollal, try being the first to say 설 잘 보내세요 to a Korean friend. You can practice family words like 할머니, 할아버지 and 부모님, the people you bow to on Seollal, with the cards below.",
    },
    { t: "ieung", mood: "yay", ko: "새해 복 많이 받으세요!", en: "Happy New Year!" },
  ],
};
