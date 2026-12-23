/* ============================================================
   블로그 예문 소리 파일 (#160). 있으면 speak() 가 파일을, 없으면 브라우저 TTS.
   파일: public/notes/audio/<key>.mp3 — npm run audio:notes
   목록: audio-manifest.json { 문장: [key, mp3 sha1 앞 8자리] } — 생성물, 손으로 고치지 않는다.
   ============================================================ */
import { setAudioSource } from "@yj/ui";
import manifest from "./audio-manifest.json";

/** [key, v] — JSON 이라 튜플 타입은 못 받는다 */
const files: Record<string, string[]> = manifest;

setAudioSource((text) => {
  const f = files[text];
  return f ? `${import.meta.env.BASE_URL}notes/audio/${f[0]}.mp3?v=${f[1]}` : undefined;
});
