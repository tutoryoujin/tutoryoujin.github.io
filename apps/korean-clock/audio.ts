/* ============================================================
   소리 파일 (#163). 있으면 speak() 가 파일을, 없으면 브라우저 TTS.
   파일: public/korean-clock/audio/<key>.mp3 · 목록 audio-manifest.json (생성물) — audio-list.ts 를 보고 npm run audio:clock
   ============================================================ */
import { setTextAudio } from "@yj/ui";
import manifest from "./audio-manifest.json";

setTextAudio("korean-clock", manifest);
