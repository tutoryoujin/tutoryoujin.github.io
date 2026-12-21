/* ============================================================
   한국어 블록의 소리 파일 (#39). 있으면 speak() 가 파일을, 없으면 브라우저 TTS 를 쓴다.
   파일: public/hangul-blocks/audio/<key>.mp3 — 만드는 법은 #39 (AI 음성 먼저, 녹음이 생기면 바꿈)
   목록: audio-manifest.json { "<key>": "<mp3 sha1 앞 8자리>" } — 생성물, 손으로 고치지 않는다.
   번들에 넣어서 파일이 있는지 동기로 안다 (iOS 는 play() 를 탭 안에서 동기로 불러야 한다)
   ============================================================ */
import { setAudioSource } from "@yj/ui";
import { audioKey } from "./audio-list";
import manifest from "./audio-manifest.json";

const files: Record<string, string> = manifest;

setAudioSource((text) => {
  const key = audioKey(text);
  const v = files[key];
  return v ? `${import.meta.env.BASE_URL}hangul-blocks/audio/${key}.mp3?v=${v}` : undefined;
});
