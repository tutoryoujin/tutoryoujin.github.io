// @vitest-environment jsdom
/* ============================================================
   블로그 🔊 — 말하는 동안 그 문장 버튼만 「Playing」 (#160 · #126)
   소리는 가짜(speech 모의) — 여기서는 화면이 nowSpeaking 을 따라가는지만 본다.
   ============================================================ */
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeAll, expect, it, vi } from "vitest";

type Now = { text: string; via: "file" | "tts"; slow: boolean } | null;
const state = vi.hoisted(() => ({ now: null as Now, subs: new Set<() => void>() }));
vi.mock("./speech", () => ({
  canSay: () => true,
  speak: vi.fn(),
  nowSpeaking: () => state.now,
  onSpeech: (fn: () => void) => {
    state.subs.add(fn);
    return () => state.subs.delete(fn);
  },
}));

const { Doc } = await import("./Doc");

const setNow = (now: Now) =>
  act(() => {
    state.now = now;
    state.subs.forEach((f) => f());
  });

let root: Root | null = null;
beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
afterEach(() => {
  act(() => root?.unmount());
  root = null;
});

it("말하는 문장의 🔊 만 Playing — 끝나면 돌아온다", () => {
  const host = document.createElement("div");
  root = createRoot(host);
  act(() =>
    root!.render(
      <Doc
        lead="en"
        blocks={[
          {
            t: "ex",
            items: [
              { ko: "세 시예요.", en: "It's three o'clock." },
              { ko: "네 시예요.", en: "It's four o'clock." },
            ],
          },
        ]}
      />,
    ),
  );
  const labels = () => [...host.querySelectorAll("button[aria-label]")].map((b) => b.getAttribute("aria-label"));

  expect(labels()).toEqual(["Listen / 들어 보기: 세 시예요.", "Listen / 들어 보기: 네 시예요."]);
  setNow({ text: "세 시예요.", via: "file", slow: false });
  expect(labels()).toEqual(["Playing / 재생 중: 세 시예요.", "Listen / 들어 보기: 네 시예요."]);
  setNow(null);
  expect(labels()).toEqual(["Listen / 들어 보기: 세 시예요.", "Listen / 들어 보기: 네 시예요."]);
});
