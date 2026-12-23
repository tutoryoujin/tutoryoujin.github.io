/* ============================================================
   블로그 소리 파일 (#160) — 예문 · 위젯 문장. 있으면 speak() 가 파일을, 없으면 브라우저 TTS.
   파일: public/notes/audio/<key>.mp3 — npm run audio:notes
   목록: audio-manifest.json { 문장: [key, mp3 sha1 앞 8자리] } — 생성물, 손으로 고치지 않는다.
   ============================================================ */
import { setTextAudio } from "@yj/ui";
import manifest from "./audio-manifest.json";

setTextAudio("notes", manifest);
