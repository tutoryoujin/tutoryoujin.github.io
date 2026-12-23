/* ============================================================
   문장으로 찾는 소리 파일 걸기 (#160 · #163) — 블로그 · 이응 · 시계 · 달력.
   manifest { 문장: [key, v] } 는 생성물 (npm run audio:<묶음>, shared/audio-text.ts).
   번들에 넣어서 파일이 있는지 동기로 안다 (iOS 는 play() 를 탭 안에서 동기로 불러야 한다).
   없거나 실패하면 speak() 가 브라우저 TTS 로 읽는다.
   ============================================================ */
import { setAudioSource } from "./speech";

/** dir = public/<dir>/audio/ */
export function setTextAudio(dir: string, manifest: Record<string, string[]>) {
  setAudioSource((text) => {
    const f = manifest[text];
    return f ? `${import.meta.env.BASE_URL}${dir}/audio/${f[0]}.mp3?v=${f[1]}` : undefined;
  });
}
