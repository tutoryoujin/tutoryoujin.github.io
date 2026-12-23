import { useEffect, useRef, useState } from "react";
import { Note } from "./parts";
import { isIOS, onSpeech } from "./speech";

/** 닫았는지. kcards:* 와 섞이지 않게 yj: 아래 */
export const SOUND_HINT_KEY = "yj:soundhint";

const dismissed = () => {
  try {
    return localStorage.getItem(SOUND_HINT_KEY) === "1";
  } catch {
    return false;
  }
};

const TEXT = {
  ios: "No sound? Turn off Silent mode on your iPhone.",
  silent: "No sound? Check your volume, or try another browser.",
} as const;

/**
 * 소리 안내. <Page> 가 그린다 — 앱에서 따로 넣지 않는다.
 * - silent (#126): 🔊 를 누르고 SILENT_MS 안에 소리가 시작되지 않으면. 컴퓨터 포함.
 *   소리가 나면 저절로 닫히고, ✕ 는 이 페이지에서만 닫는다 (다음에 또 안 나면 다시 알려야 한다).
 * - ios (#40): 무음 스위치면 Safari TTS 가 소리 없이 "끝까지 말한" 것처럼 이벤트가 와서
 *   코드로는 알 수 없다. 그래서 iOS 에서 처음 TTS 로 읽을 때 한 번만 띄우고, 닫으면 다시 띄우지 않는다.
 *   소리 파일(<audio>)은 무음 스위치를 넘으므로 이 안내가 필요 없다.
 */
export function SoundHint() {
  const [show, setShow] = useState<keyof typeof TEXT | null>(null);
  /** 이 페이지에서 silent 안내를 닫았는지 */
  const closedSilent = useRef(false);
  useEffect(() => {
    let iosAsked = !isIOS() || dismissed();
    return onSpeech((e) => {
      if (e.type === "silent") {
        if (!closedSilent.current) setShow("silent");
      } else if (e.type === "start") {
        setShow((s) => (s === "silent" ? null : s));
      } else if (e.type === "request" && e.via === "tts" && !iosAsked) {
        iosAsked = true;
        setShow((s) => s ?? "ios");
      }
    });
  }, []);
  if (!show) return null;

  const close = () => {
    setShow(null);
    if (show === "silent") {
      closedSilent.current = true;
      return;
    }
    try {
      localStorage.setItem(SOUND_HINT_KEY, "1");
    } catch {
      /* 저장 못 해도 이번엔 닫힌다 */
    }
  };
  return (
    <div className="fixed inset-x-0 bottom-[calc(--spacing(3)+env(safe-area-inset-bottom,0px))] z-20 mx-auto w-full max-w-(--content-width) px-4" role="status">
      <div className="relative rounded-md border-2 border-ink bg-surface">
        <Note tone="gray" className="mt-0 pr-13" en={TEXT[show]} />
        <button
          type="button"
          className="absolute top-0 right-0 grid size-11 place-items-center rounded-sm text-[1.2rem] text-muted"
          aria-label="Close / 닫기"
          onClick={close}
        >
          ✕
        </button>
      </div>
    </div>
  );
}
