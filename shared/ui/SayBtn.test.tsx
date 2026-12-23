// @vitest-environment jsdom
/* ============================================================
   말하는 중 표시 (#163) — SayBtn 은 그 글이 소리 나는 동안만 눌린 채 + 모서리 🔊 + 「Playing」.
   아이콘뿐인 버튼(mark={false})은 모서리 대신 잉크 테. 소리는 가짜(speech 모의).
   ============================================================ */
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeAll, expect, it, vi } from "vitest";

type Now = { text: string; via: "file" | "tts"; slow: boolean } | null;
const state = vi.hoisted(() => ({ now: null as Now, subs: new Set<() => void>(), said: [] as string[] }));
vi.mock("./speech", () => ({
  canSay: () => true,
  speak: (t: string) => state.said.push(t),
  nowSpeaking: () => state.now,
  onSpeech: (fn: () => void) => {
    state.subs.add(fn);
    return () => state.subs.delete(fn);
  },
}));

const { SayBtn } = await import("./parts");

const setNow = (text: string | null) =>
  act(() => {
    state.now = text ? { text, via: "file", slow: false } : null;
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

function draw() {
  const host = document.createElement("div");
  root = createRoot(host);
  const picked: string[] = [];
  act(() =>
    root!.render(
      <>
        <SayBtn text="방" onClick={() => picked.push("방")}>
          방
        </SayBtn>
        <SayBtn text="방. 박. 방. 박." mark={false} label={(on) => (on ? "Playing: 방, 박" : "Listen to both: 방, 박")}>
          ⇄
        </SayBtn>
      </>,
    ),
  );
  const [word, loop] = [...host.querySelectorAll("button")];
  return { word, loop, picked };
}

it("누르면 소리를 내고 onClick 도 부른다", () => {
  const { word, picked } = draw();
  act(() => word.click());
  expect(state.said.at(-1)).toBe("방");
  expect(picked).toEqual(["방"]);
});

it("그 글이 소리 나는 동안만 모서리 🔊 · Playing · 눌린 채", () => {
  const { word, loop } = draw();
  expect(word.textContent).toBe("방");
  setNow("방");
  expect(word.textContent).toBe("방🔊Playing / 재생 중");
  expect(word.className).toContain("translate-y-0.5");
  expect(loop.className).not.toContain("translate-y-0.5");
  setNow(null);
  expect(word.textContent).toBe("방");
  expect(word.className).not.toContain("translate-y-0.5");
});

it("아이콘 버튼(mark={false})은 모서리 🔊 대신 잉크 테, Playing 은 aria-label 로", () => {
  const { loop } = draw();
  expect(loop.getAttribute("aria-label")).toBe("Listen to both: 방, 박");
  setNow("방. 박. 방. 박.");
  expect(loop.textContent).toBe("⇄");
  expect(loop.className).toContain("ring-ink");
  expect(loop.getAttribute("aria-label")).toBe("Playing: 방, 박");
});
