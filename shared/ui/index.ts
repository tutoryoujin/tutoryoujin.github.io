/* 공통 컴포넌트. 앱에서는 이 파일만 import 한다.
     import { mount, Page, Tabs, Quiz } from "@yj/ui";            */
import "./styles.css";

export { Page, Footer, Mark, ThemeToggle, WithYoujin, mainClass, type NavLink } from "./Page";
export { SitePage, SiteHeader, siteLinks, SiteTitle, siteWrap, homeWrap, type SiteLink } from "./Site";
export { Doc } from "./Doc";
export { ClockFace } from "./ClockFace";
export { Share, shareLink, pageUrl, type ShareHow } from "./Share";
export { cn } from "./cn";
export { useTheme, THEME_KEY, type ThemePref } from "./theme";
export { Ieung, type Mood, type Scene } from "./Ieung";
export { Bubble, pokeClass } from "./Bubble";
export { Quiz, type Question, type Choice } from "./Quiz";
export { Box, boxClass, Btn, ListenBtn, ListenIcon, SayBtn, sayingClass, SpeakMark, useSaying, useSpeaking, Seg, Segments, Note, Tabs, TabPanel, useHashTab, type TabDef, type Accent, type Tone } from "./parts";
export { setTextAudio } from "./textAudio";
export { speak, canSpeak, canSay, hasKoreanVoice, onVoicesChanged, onSpeech, nowSpeaking, setAudioSource, SILENT_MS, isIOS, playThroughSilentSwitch, type SpeechEvent, type Speaking } from "./speech";
export { SoundHint, SOUND_HINT_KEY } from "./SoundHint";
export { mount } from "./mount";
export { shuffle } from "./shuffle";
export { Subscribe } from "./Subscribe";
export { Products } from "./Products";
export { track, type EventName } from "../analytics";
