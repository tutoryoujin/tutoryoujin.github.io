import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Btn,
  ListenBtn,
  Note,
  Page,
  TabPanel,
  Tabs,
  boxClass,
  canSpeak,
  cn,
  hasKoreanVoice,
  onVoicesChanged,
  speak,
  useHashTab,
  useSpeaking,
} from "@yj/ui";
import { tabsOf } from "@yj/apps";
import { DOUBLE_JONG, MIXED_PARTS, canBeJong, compose, isCommon, joinJong, joinJung, readJong, shapeOf, soundOf } from "@yj/korean/hangul";
import { josa } from "@yj/korean/numbers";
import { AIR_PAIRS, CONSONANTS, MIXED, VOWELS, Y_PAIRS, cellsOf, type StrokePair } from "./glyphs";
import { layoutSyllable, longStroke, strokeDiff, type Role } from "./layout";
import { WORDS } from "./words";
import { Blocks, bevel, fitSize, type BlockCell } from "./Blocks";
import "./audio";
import "./hangul-blocks.css";

/* 탭 이름은 shared/apps.ts — 정적 본문 h2 와 같은 원본 (#101) */
const TABS = tabsOf("hangul-blocks", ["build", "air", "chart"] as const);
const [BUILD, AIR, CHART] = TABS;

export function App() {
  const [tab, setTab] = useHashTab(TABS);
  return (
    <Page
      app="hangul-blocks"
      // 꼬리말 고지는 영어만 (#100 · #102)
      legal={{
        en: (
          <>
            The block letters are drawn by hand on a 5×5 grid. Word sounds are an AI voice (Google Cloud Text-to-Speech). Single letters and letter names use your device&apos;s voice, so they vary by device.
          </>
        ),
      }}
    >
      <VoiceNote />
      <Tabs tabs={TABS} value={tab} onChange={setTab} />
      {/* 탭 셋을 모두 그린다 — 안 열린 탭은 hidden (#101) */}
      <TabPanel tab={BUILD} value={tab} className={section}>
        <BuildTab />
      </TabPanel>
      <TabPanel tab={AIR} value={tab} className={section}>
        <AirTab />
      </TabPanel>
      <TabPanel tab={CHART} value={tab} className={section}>
        <ChartTab />
      </TabPanel>
    </Page>
  );
}

/** 한국어 목소리가 없는 기기라면 미리 알린다 */
function VoiceNote() {
  const [has, setHas] = useState(hasKoreanVoice);
  useEffect(() => onVoicesChanged(() => setHas(hasKoreanVoice())), []);
  if (canSpeak && has !== false) return null;
  return (
    <Note
      tone="gray"
      en="This device has no Korean voice, so sounds may be missing or odd."
    />
  );
}

const TONE: Record<Role, string> = { cho: "blk-cho", jung: "blk-jung", jong: "blk-jong" };
/** 별칭 쌍을 바탕·글자로. Tailwind 가 찾을 수 있게 이름을 통째로 적는다 */
const TONE_CLASS: Record<string, string> = {
  "blk-cho": "bg-(--blk-cho-bg) text-(--blk-cho-ink)",
  "blk-jung": "bg-(--blk-jung-bg) text-(--blk-jung-ink)",
  "blk-jong": "bg-(--blk-jong-bg) text-(--blk-jong-ink)",
  "blk-add": "bg-(--blk-add-bg) text-(--blk-add-ink)",
};

/* ---------- 이 앱의 모양 ---------- */
const section = "flex flex-col gap-3";
/* 언어 규칙 (#102) — 라벨은 영어가 크고(big) 한국어가 아래 작게(small), 안내 문장은 영어만(say).
   자모 이름 · 글자처럼 배우는 한국어는 한국어가 크다 */
/** 큰 줄 — 라벨의 영어, 또는 배우는 한국어 */
const big = "font-display";
/** 작은 줄 — 라벨의 한국어 */
const small = "text-[0.75rem] font-bold text-muted";
/** 파스텔 위의 작은 줄 — muted 를 쓰지 않는다, 대비가 모자란다 */
const smallOnTone = "text-[0.75rem] font-bold opacity-85";
/** 안내 문장 — 영어만 */
const say = "font-bold";
/**
 * 무대 — 블록 + 보통 글꼴 글자. 폰에서도 나란히, 작게 — 고르는 버튼과 한 화면에 같이 보이게 (iPhone SE 667px 기준).
 * overflow-hidden: 떨어지는 칸이 상자 밖으로 보이지 않게
 */
const stage = cn(boxClass, "relative grid min-h-[170px] grid-cols-2 items-center gap-3 overflow-hidden");
const glyph = "flex flex-col items-center gap-2 text-center";
/** 블록 옆의 진짜 글자. 학생이 책·간판에서 보는 모양이라 제목 글꼴 대신 읽기 글꼴 */
const sylClass = "font-reading text-[4rem] leading-none text-ink min-[480px]:text-[5.5rem]";
const lines = "flex flex-col gap-0.5 leading-[1.3]";
const tip = "flex flex-col items-center text-center leading-[1.3]";
const title = "mt-2 flex items-baseline gap-2 text-[1.05rem] font-normal";
const press =
  "transition-transform duration-80 ease-[ease] active:scale-[0.96] " +
  // 동작 줄이기: 움직임 대신 살짝 어두워지기만
  "motion-reduce:transition-none motion-reduce:active:scale-100 motion-reduce:active:brightness-95";
const sayBtn = cn("relative flex min-h-24 flex-col items-center justify-center gap-0.5 rounded-lg px-1.5 py-px", press);
const sayRow = "grid grid-cols-2 gap-2";
const sayChar = "font-reading text-[2.2rem] leading-[1.1] font-medium";
const chip = "inline-flex items-baseline gap-1.5 rounded-full px-3 py-1";
/** 말하는 동안 살짝 커진다 — 소리를 꺼도 보이게 (#126). 움직임 줄이기면 바로 바뀐다 */
const grow = "transition-transform duration-200 ease-out motion-reduce:transition-none";
const grown = "scale-[1.08]";
/** 버튼의 소리가 나는 동안 모서리에 🔊 — 색이 아니라 모양으로 (#126) */
function SpeakMark({ text }: { text: string }) {
  const now = useSpeaking();
  if (now?.text !== text) return null;
  return (
    <span className="absolute top-1 right-1.5 text-[0.9rem] leading-none" aria-hidden="true">
      🔊
    </span>
  );
}
/** 패널 안 소제목 — 탭 h2 아래라 h3 */
const Title = ({ k, e }: { k: ReactNode; e: ReactNode }) => (
  <h3 className={title}>
    <span className={big}>{e}</span>{" "}
    <span className={small} lang="ko">
      {k}
    </span>
  </h3>
);

const ROLE_NAME: Record<Role, { ko: string; en: string }> = {
  cho: { ko: "첫 자음", en: "First consonant" },
  jung: { ko: "모음", en: "Vowel" },
  jong: { ko: "받침", en: "Bottom letter" },
};

/* ============================================================
   만들기
   ============================================================ */
type Parts = { cho: string | null; jung: string | null; jong: string | null };
type Msg = { ko: ReactNode; en: ReactNode };

/** 첫 자음이 비어 있으면 소리 없는 ㅇ 이 자리를 채운다 (교재: 모든 칸은 자음으로 시작) */
const choOf = (p: Parts) => p.cho ?? (p.jung ? "ㅇ" : null);
const syllableOf = (p: Parts) => {
  const c = choOf(p);
  return c && p.jung ? compose(c, p.jung, p.jong ?? "") : null;
};
/**
 * 들려줄 소리. 자음만 있으면 이름(기역)이 아니라 ㅡ 를 붙인 소리(그) — 학생은 "g" 를 기대한다 (#126).
 * 이름은 화면 글자로만
 */
const soundTextOf = (p: Parts) => syllableOf(p) ?? (p.cho ? compose(p.cho, "ㅡ", "") : null);

type Kb = "cons" | "vowel";
/** 다음에 고를 것 — 첫 자음이 있고 모음이 없으면 모음, 나머지는 자음 (첫 자음 또는 받침) */
const nextKb = (p: Parts): Kb => (choOf(p) && !p.jung ? "vowel" : "cons");

/* 만들기 — 무대 · 자리 · 키보드가 폰 한 화면에 같이 보이게 */
const kbKeys = "grid grid-cols-7 gap-1.5";
const kbKey = cn("min-h-12 rounded-sm border border-line px-0.5 py-px font-display text-[1.4rem]", press);

/** 넓은 화면이면 블록을 크게. Blocks 는 칸 크기를 px 로 받아서 CSS 만으로는 못 바꾼다 */
function useWide(q = "(min-width: 480px)") {
  const [wide, setWide] = useState(() => matchMedia(q).matches);
  useEffect(() => {
    const m = matchMedia(q);
    const f = () => setWide(m.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, [q]);
  return wide;
}

function BuildTab() {
  const [parts, setParts] = useState<Parts>({ cho: "ㄱ", jung: "ㅏ", jong: null });
  const [msg, setMsg] = useState<Msg | null>(null);
  const [kb, setKb] = useState<Kb>("cons");
  const notesRef = useRef<HTMLDivElement>(null);

  const apply = (next: Parts) => {
    setParts(next);
    setMsg(null);
    setKb(nextKb(next));
    const s = soundTextOf(next);
    if (s) speak(s);
  };

  const tapConsonant = (c: string) => {
    // 모음 앞이면 첫 자음, 모음 뒤면 받침
    if (!parts.cho || !parts.jung) return apply({ ...parts, cho: c });
    // 받침 하나 뒤에 짝이 되는 자음이면 겹받침 — ㄹ + ㄱ → ㄺ
    const double = parts.jong && joinJong(parts.jong, c);
    if (double) return apply({ ...parts, jong: double });
    if (!canBeJong(c))
      return setMsg({ ko: "ㄸ · ㅃ · ㅉ은 받침이 될 수 없어요.", en: "ㄸ, ㅃ and ㅉ never sit at the bottom." });
    apply({ ...parts, jong: c });
  };
  // 가로 모음 뒤에 짝이 되는 세로 모음이면 섞인 모음 — ㅗ + ㅏ → ㅘ
  const tapVowel = (v: string) => apply({ ...parts, jung: (parts.jung && joinJung(parts.jung, v)) || v });
  // 겹받침 · 섞인 모음을 빼면 뒤의 것만 빠진다 — ㄺ → ㄹ, ㅘ → ㅗ
  const remove = (r: Role) => {
    const v = parts[r];
    const front = r === "jong" && v && v in DOUBLE_JONG ? DOUBLE_JONG[v][0] : r === "jung" && v && v in MIXED_PARTS ? MIXED_PARTS[v][0] : null;
    apply({ ...parts, [r]: front });
  };

  const cho = choOf(parts);
  const ghost = !parts.cho && !!cho;
  const syl = syllableOf(parts);
  const sound = soundTextOf(parts);
  const now = useSpeaking();
  const talking = !!now && now.text === sound;
  const jongTarget = !!(parts.cho && parts.jung);
  /** 지금 받침 뒤에 붙어 겹받침이 되는 자음 */
  const pairsWith = (c: string) => !!(parts.jong && joinJong(parts.jong, c));
  /** 지금 모음 뒤에 붙어 섞인 모음이 되는 모음 */
  const mixesWith = (v: string) => !!(parts.jung && joinJung(parts.jung, v));
  const notes = buildNotes(parts, syl, ghost);

  const kbTabs: { key: Kb; ko: string; en: string }[] = [
    { key: "cons", ko: jongTarget ? "자음 · 받침" : "자음 · 첫 자음", en: jongTarget ? "Bottom letter" : "First consonant" },
    { key: "vowel", ko: "모음", en: "Vowel" },
  ];

  return (
    <>
      <div className={stage}>
        {/* 블록 조각을 누르면 그 자모가 빠지고, 키보드가 그 자리에 맞게 넘어간다 (nextKb).
            빈자리 ㅇ 은 뺄 것이 없으니 자음 키보드로만 */}
        <div className={cn(grow, talking && grown)}>
          <BuildBlock parts={parts} ghost={ghost} onPick={(r) => (parts[r] ? remove(r) : setKb("cons"))} />
        </div>
        <div className={glyph} aria-live="polite">
          {syl ? (
            <>
              <span className={cn(sylClass, grow, talking && grown)}>{syl}</span>
              {/* 받침까지 넣은 글자가 진짜 단어면 뜻 */}
              {parts.jong && WORDS[syl] && (
                <span className="text-[0.95rem] leading-[1.25] font-bold text-muted">{WORDS[syl]}</span>
              )}
            </>
          ) : (
            <span className={lines}>
              <span className={cn(big, "text-[1.1rem]")}>{cho ? "Now pick a vowel" : "Start with a consonant"}</span>
              <span className={small} lang="ko">
                {cho ? "모음을 골라요" : "자음부터 골라요"}
              </span>
            </span>
          )}
        </div>
        {parts.jung && <ShapeHint key={parts.jung} jung={parts.jung} />}
        {notes.length > 0 && (
          <button
            type="button"
            className={cn(
              // 블록 칸과 같은 입체 — 누르면 살짝 눌린다
              "absolute top-2 right-2 flex min-h-11 min-w-11 flex-col items-center justify-center rounded-md px-2.5 py-1 leading-[1.1]",
              "[--bevel:3px] active:translate-y-px",
              bevel,
              TONE_CLASS["blk-add"],
            )}
            aria-label={`${notes.length} notes · 알아 두기 ${notes.length}개 보기`}
            onClick={() => notesRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
          >
            <span className="font-display text-[0.85rem]">Notes {notes.length}</span>
            <span className="text-[0.62rem] font-bold opacity-85" lang="ko">
              알아 두기
            </span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2">
        {(["cho", "jung", "jong"] as Role[]).map((r) => {
          const ch = r === "cho" ? cho : parts[r];
          const isGhost = r === "cho" && ghost;
          return (
            <button
              key={r}
              type="button"
              className={cn(
                "flex min-h-15 flex-col items-center justify-center rounded-md px-1 py-1 leading-[1.1]",
                ch ? TONE_CLASS[TONE[r]] : "border-2 border-dashed border-line bg-surface text-muted",
              )}
              disabled={!parts[r]}
              onClick={() => remove(r)}
              aria-label={parts[r] ? `Remove ${ch} (${ROLE_NAME[r].en}) · ${ROLE_NAME[r].ko} 빼기` : `${ROLE_NAME[r].en} · ${ROLE_NAME[r].ko}`}
            >
              <small className="font-display text-[0.75rem]">{isGhost ? "Seat filler" : ROLE_NAME[r].en}</small>
              <b className={cn("font-display text-[1.4rem] font-extrabold", isGhost && "opacity-55")}>{ch ?? "—"}</b>
              <em className="text-[0.62rem] font-bold not-italic" lang="ko">
                {isGhost ? "빈자리" : ROLE_NAME[r].ko}
              </em>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 rounded-full border border-line bg-surface p-1" role="tablist" aria-label="Letters · 자모">
        {kbTabs.map((k) => (
          <button
            key={k.key}
            type="button"
            role="tab"
            id={`kb-${k.key}`}
            aria-selected={kb === k.key}
            aria-controls="kb-panel"
            className={cn(
              "group flex min-h-11 flex-col items-center justify-center rounded-full px-1 py-1 leading-[1.1]",
              kb === k.key && TONE_CLASS[k.key === "cons" ? (jongTarget ? "blk-jong" : "blk-cho") : "blk-jung"],
            )}
            onClick={() => setKb(k.key)}
          >
            <span className="font-display text-[1rem]">{k.en}</span>
            <span className="text-[0.68rem] font-bold text-muted group-aria-selected:text-current group-aria-selected:opacity-85" lang="ko">
              {k.ko}
            </span>
          </button>
        ))}
      </div>

      <div className={kbKeys} role="tabpanel" id="kb-panel" aria-labelledby={`kb-${kb}`}>
        {kb === "cons"
          ? Object.entries(CONSONANTS).map(([c, g]) => (
              <button
                key={c}
                type="button"
                className={cn(
                  kbKey,
                  "relative",
                  // 받침 자리인데 받침이 될 수 없는 자음. 눌러도 이유를 알려 준다
                  jongTarget && !canBeJong(c)
                    ? "border-dashed bg-surface text-muted"
                    : TONE_CLASS[jongTarget ? "blk-jong" : "blk-cho"],
                  // 겹받침이 되는 자음 — 테두리에 + 표시까지 (색만으로 구분하지 않는다)
                  pairsWith(c) && "border-2 border-(--blk-jong-ink)",
                )}
                aria-label={pairsWith(c) ? `${c} ${g.ko} · 겹받침 ${joinJong(parts.jong!, c)}` : `${c} ${g.ko}`}
                onClick={() => tapConsonant(c)}
              >
                {c}
                {pairsWith(c) && (
                  <span className="absolute top-0 right-1 font-display text-[0.8rem] leading-none" aria-hidden="true">
                    +
                  </span>
                )}
              </button>
            ))
          : [...Object.keys(VOWELS), ...Object.keys(MIXED)].map((v) => (
              <button
                key={v}
                type="button"
                className={cn(
                  kbKey,
                  "relative",
                  TONE_CLASS["blk-jung"],
                  // 섞인 모음이 되는 모음 — 테두리에 + 표시까지 (색만으로 구분하지 않는다)
                  mixesWith(v) && "border-2 border-(--blk-jung-ink)",
                )}
                aria-label={mixesWith(v) ? `${v} · 섞인 모음 ${joinJung(parts.jung!, v)}` : v}
                onClick={() => tapVowel(v)}
              >
                {v}
                {mixesWith(v) && (
                  <span className="absolute top-0 right-1 font-display text-[0.8rem] leading-none" aria-hidden="true">
                    +
                  </span>
                )}
              </button>
            ))}
      </div>

      {msg && <Note tone="bad" en={msg.en} />}

      {/* [🔊 Listen | 🐢 Slow | New block] — 한 줄에 셋 (#126) */}
      <div className="grid grid-cols-3 gap-2">
        {sound ? (
          <>
            <ListenBtn text={sound} className="mt-0" />
            <ListenBtn text={sound} slow variant="ghost" className="mt-0" />
          </>
        ) : (
          <span className="col-span-2" />
        )}
        <Btn variant="ghost" className="mt-0" ko="새 글자" en="New block" onClick={() => apply({ cho: null, jung: null, jong: null })} />
      </div>

      <div ref={notesRef} className="flex scroll-mt-20 flex-col gap-3">
        {syl && (
          <p className={tip}>
            <ShapeLine jung={parts.jung!} jong={parts.jong} />
          </p>
        )}
        {notes}
        <p className={cn(tip, say)}>Before the vowel: first consonant. After it: bottom letter.</p>
        <p className={cn(tip, say)}>Tap a + key after the bottom letter to make a double bottom letter. (ㄹ + ㄱ → ㄺ)</p>
        <p className={cn(tip, say)}>Tap a + vowel after the vowel to join the two vowels. (ㅗ + ㅏ → ㅘ)</p>
        <p className={cn(tip, say)}>Tap the block or a slot above to take that letter out.</p>
      </div>
    </>
  );
}

function BuildBlock({ parts, ghost, onPick }: { parts: Parts; ghost: boolean; onPick: (r: Role) => void }) {
  const wide = useWide();
  const box = wide ? 190 : 130;
  const cho = choOf(parts);
  if (!cho) return <div className="mx-auto size-[110px] rounded-md border-2 border-dashed border-line" aria-hidden="true" />;
  const l = layoutSyllable(cho, parts.jung, parts.jong);
  // 모음의 긴 획은 깜빡. key 에 모음이 들어 있어서 모음을 바꿀 때만 새로 돈다 (받침을 넣을 땐 그대로)
  const jungCells = l.pieces.find((p) => p.role === "jung")?.cells ?? [];
  const long = longStroke(jungCells);
  // key 에 자모를 넣는다 — 모음만 바뀌면 첫 자음 칸은 key 가 그대로라서 미끄러져 간다
  const cells: BlockCell[] = l.pieces.flatMap((p) =>
    p.cells.map(([x, y], i) => ({
      key: `${p.role}-${p.ch}-${i}`,
      x,
      y,
      tone: TONE[p.role],
      ghost: p.role === "cho" && ghost,
      flash: p.role === "jung" && long.has(`${x},${y}`),
    })),
  );
  const syl = syllableOf(parts);
  return (
    <div className="flex items-center justify-center">
      <Blocks
        cells={cells}
        w={l.w}
        h={l.h}
        size={fitSize(l.w, l.h, box, 30)}
        label={syl ?? cho}
        onPick={(c) => onPick(c.key.split("-")[0] as Role)}
      />
    </div>
  );
}

/**
 * 모음을 넣을 때 무대 오른쪽 아래에 잠깐 — 긴 획이 깜빡이는 것과 같이 (색만으로 알리지 않는다).
 * key 를 모음으로 줘서 모음이 바뀔 때마다 다시 뜬다.
 */
function ShapeHint({ jung }: { jung: string }) {
  const s = shapeOf(jung);
  const [k, e] = s === "tall" ? ["오른쪽", "→ right"] : s === "flat" ? ["아래", "↓ below"] : ["아래 + 오른쪽", "↓ below + → right"];
  return (
    <span
      className="pointer-events-none absolute right-0 bottom-2 flex w-1/2 justify-center motion-safe:animate-[blk-hint_2.2s_ease_0.35s_both]"
      aria-hidden="true"
    >
      <span className={cn(chip, "py-0.5 whitespace-nowrap", TONE_CLASS["blk-jung"])}>
        <span className={cn(big, "text-[0.85rem]")}>{e}</span> <span className={smallOnTone} lang="ko">
          {k}
        </span>
      </span>
    </span>
  );
}

/** 교재의 말: 세우면 오른쪽, 눕히면 아래. 교재의 모양 번호(1~4번)는 교재를 모르면 뜻이 없어서 보여 주지 않는다 */
function ShapeLine({ jung, jong }: { jung: string; jong: string | null }) {
  const s = shapeOf(jung);
  // 설명이라 영어만 (#102)
  const where =
    s === "mixed" ? "Two vowels: one below, one on the right" : s === "tall" ? "Long line standing up → goes RIGHT" : "Long line lying down → goes BELOW";
  return (
    <span className={say}>
      {where}
      {jong && "; the bottom letter (batchim) goes at the bottom"}
    </span>
  );
}

/** 교재에서 짚어 주는 것들 — 지금 만든 글자에 해당하는 것만 */
function buildNotes(parts: Parts, syl: string | null, ghost: boolean): ReactNode[] {
  const notes: ReactNode[] = [];
  const { jung, jong } = parts;

  if (ghost)
    notes.push(
      <Note
        key="ghost"
        en="Every block starts with a consonant. With no sound, a silent ㅇ just fills the seat."
      />,
    );
  else if (parts.cho === "ㅇ" && jung)
    notes.push(<Note key="o-top" en="ㅇ at the start has no sound." />);
  if (jong === "ㅇ")
    notes.push(<Note key="o-bottom" en="At the bottom, ㅇ sounds like ng — as in singer, not finger." />);

  const read = syl && readJong(syl);
  if (syl && jong && read) {
    const said = soundOf(syl);
    const [f, b] = DOUBLE_JONG[jong];
    notes.push(
      <Note
        key="double"
        tone="blk-jong"
        en={`Two bottom letters (${f} + ${b}), but only one is read: ${syl} sounds like [${said}].`}
      />,
    );
    if (syl === "밟")
      notes.push(<Note key="balp" tone="gray" en="밟 is an exception: unlike 넓 [널], it is read with ㅂ." />);
  } else if (syl && jong) {
    const said = soundOf(syl);
    if (said !== syl)
      notes.push(
        <Note
          key="sound"
          tone="blk-jong"
          en={`Only 7 sounds at the bottom: ${syl} sounds like [${said}].`}
        />,
      );
  }

  if (jung === "ㅐ" || jung === "ㅔ") notes.push(<Note key="ae" en="ㅐ and ㅔ sound the same." />);
  if (jung === "ㅒ" || jung === "ㅖ") notes.push(<Note key="yae" en="ㅒ and ㅖ sound the same." />);
  if (jung === "ㅚ" || jung === "ㅙ" || jung === "ㅞ")
    notes.push(<Note key="oe" en="ㅚ, ㅙ and ㅞ sound almost the same." />);
  if (jung && jung in MIXED_PARTS) {
    const [a, b] = MIXED_PARTS[jung];
    notes.push(
      <Note key="mixed" en={`${a} + ${b} = ${jung}. Two vowels, but one beat.`} />,
    );
  }

  if (syl && !isCommon(syl))
    notes.push(
      <Note
        key="rare"
        tone="gray"
        en="This block is rarely used, so the voice may read it oddly."
      />,
    );
  return notes;
}

/* ============================================================
   획 하나 더 (교재 CV01 · CV02)
     자음: ㄱ→ㅋ · ㄷ→ㅌ · ㅂ→ㅍ · ㅈ→ㅊ   획 하나 더 = 바람 한 번
     모음: ㅏ→ㅑ · ㅓ→ㅕ · ㅗ→ㅛ · ㅜ→ㅠ · ㅐ→ㅒ · ㅔ→ㅖ   획 하나 더 = 앞에 y 소리
   ============================================================ */
const PAIRS = [...AIR_PAIRS, ...Y_PAIRS];

/**
 * 자모 하나를 5×5 에. 자음은 아래 맞춤(ㅈ→ㅊ 처럼 윗줄에 칸이 얹히게),
 * 모음은 가운데. key 는 자리라서 같은 자리 칸은 그대로 남고 새 칸만 떨어진다.
 */
const stageCells = (ch: string) => {
  const isCons = ch in CONSONANTS;
  const rows = (isCons ? CONSONANTS : VOWELS)[ch].rows;
  const ox = (5 - rows[0].length) >> 1;
  const oy = isCons ? 5 - rows.length : (5 - rows.length) >> 1;
  return cellsOf(rows).map(([x, y]) => [x + ox, y + oy] as const);
};

const SAY: Record<StrokePair["kind"], { off: [string, string]; on: [string, string] }> = {
  air: { off: ["바람 없음", "No air · plain"], on: ["바람 있음", "With air · aspirated"] },
  y: { off: ["그냥 소리", "Plain"], on: ["앞에 y", "Y in front"] },
};

function AirTab() {
  const [i, setI] = useState(0);
  const [on, setOn] = useState(false);
  const [g, setG] = useState<StrokePair["kind"]>("air");
  const wide = useWide();
  const p = PAIRS[i];
  const ch = on ? p.more : p.plain;
  const info = CONSONANTS[ch] ?? VOWELS[ch];
  const plainName = (CONSONANTS[p.plain] ?? VOWELS[p.plain]).ko;
  const baseTone = p.kind === "air" ? "blk-cho" : "blk-jung";

  // 옮긴 칸은 원래 자리 key 를 그대로 써서 미끄러지고, 더한 칸만 노랗게 떨어진다
  const cells: BlockCell[] = on
    ? strokeDiff(stageCells(p.plain), stageCells(p.more)).map((c) => ({
        key: `${c.from[0]},${c.from[1]}`,
        x: c.x,
        y: c.y,
        tone: c.added ? "blk-add" : baseTone,
      }))
    : stageCells(p.plain).map(([x, y]) => ({ key: `${x},${y}`, x, y, tone: baseTone }));

  const pick = (n: number) => {
    setI(n);
    setOn(false);
  };
  const toggle = () => {
    setOn(!on);
    speak(p.syl[on ? 0 : 1]);
  };

  const groups: { key: StrokePair["kind"]; ko: string; en: string; list: StrokePair[]; offset: number; cols: string }[] = [
    { key: "air", ko: "자음", en: "One puff of air", list: AIR_PAIRS, offset: 0, cols: "grid-cols-4" },
    { key: "y", ko: "모음", en: "A y sound in front", list: Y_PAIRS, offset: AIR_PAIRS.length, cols: "grid-cols-6" },
  ];
  const shown = groups.find((x) => x.key === g)!;
  const sound = SAY[p.kind];

  return (
    <>
      <div className={stage}>
        <div className="flex items-center justify-center">
          <Blocks cells={cells} w={5} h={5} size={wide ? 36 : 26} label={ch} />
        </div>
        <div className={glyph}>
          <span className={sylClass}>{ch}</span>
          <span className={lines}>
            <span className={big}>
              {info.ko} · {info.en}
            </span>
            <span className={small}>
              {p.kind === "air" ? (on ? "With a puff of air (aspirated)" : "No puff of air (plain)") : on ? "A y sound in front" : "No y sound"}
            </span>
          </span>
        </div>
      </div>

      <div className="flex justify-center gap-2">
        <span className={cn(chip, "py-0.5", TONE_CLASS[baseTone])}>
          <span className={big}>Kept</span>{" "}
          <span className={smallOnTone} lang="ko">
            원래 칸
          </span>
        </span>
        <span className={cn(chip, "py-0.5", TONE_CLASS["blk-add"])}>
          <span className={big}>Added</span>{" "}
          <span className={smallOnTone} lang="ko">
            더한 칸
          </span>
        </span>
      </div>

      {/* 자음 · 모음 — 만들기의 키보드처럼 한 번에 한 줄만. 짝 고르기 → 「획 하나 더」 가 붙어 있어서 엄지가 덜 움직인다 */}
      <div className="grid grid-cols-2 rounded-full border border-line bg-surface p-1" role="tablist" aria-label="Pairs · 짝">
        {groups.map((x) => (
          <button
            key={x.key}
            type="button"
            role="tab"
            aria-selected={g === x.key}
            className={cn(
              "group flex min-h-11 flex-col items-center justify-center rounded-full px-1 py-1 leading-[1.1]",
              g === x.key && TONE_CLASS[x.key === "air" ? "blk-cho" : "blk-jung"],
            )}
            onClick={() => {
              // 탭을 바꾸면 그 묶음의 첫 짝부터
              if (g === x.key) return;
              setG(x.key);
              pick(x.offset);
            }}
          >
            <span className="font-display text-[1rem]">{x.en}</span>
            <span className="text-[0.68rem] font-bold text-muted group-aria-selected:text-current group-aria-selected:opacity-85" lang="ko">
              {x.ko}
            </span>
          </button>
        ))}
      </div>
      <div className={cn("grid gap-1.5", shown.cols)} role="radiogroup" aria-label={`${shown.en} · ${shown.ko}`}>
        {shown.list.map((q, n) => (
          <button
            key={q.plain}
            type="button"
            role="radio"
            aria-checked={n + shown.offset === i}
            aria-label={`${q.plain} → ${q.more}`}
            className={cn(
              "min-h-12 rounded-full border border-line bg-surface px-0.5 py-px font-display text-[1.1rem] whitespace-nowrap text-ink aria-checked:border-primary aria-checked:bg-primary aria-checked:text-primary-ink",
              press,
            )}
            onClick={() => pick(n + shown.offset)}
          >
            {q.plain}→{q.more}
          </button>
        ))}
      </div>

      <Btn
        ko={on ? `${p.plain}${josa(plainName, "으로", "로").slice(plainName.length)} 돌아가기` : `획 하나 더 → ${p.more}`}
        en={on ? `↩ Back to ${p.plain}` : `➕ Add one stroke → ${p.more}`}
        className="mt-0"
        onClick={toggle}
      />

      {p.kind === "air" ? (
        <Note
          en="One extra stroke = one puff of air. These are called aspirated consonants. The mouth shape does not change. Only the breath changes."
        />
      ) : (
        <Note
          en={`Add ONE more line → the sound gets a Y in front. ${p.syl[0]} → ${p.syl[1]}`}
        />
      )}

      <Title k="소리 비교" e="Say the difference" />
      <div className={sayRow}>
        {p.syl.map((s, n) => (
          <button key={s} type="button" className={cn(sayBtn, TONE_CLASS[n ? "blk-add" : baseTone])} onClick={() => speak(s)}>
            <SpeakMark text={s} />
            <b className={sayChar}>{s}</b>
            <span className={big}>{(n ? sound.on : sound.off)[1]}</span>
            <span className={smallOnTone} lang="ko">
              {(n ? sound.on : sound.off)[0]}
            </span>
          </button>
        ))}
      </div>
      {p.words && (
        <div className={sayRow}>
          {p.words.map(([w, en], n) => (
            <button key={w} type="button" className={cn(sayBtn, TONE_CLASS[n ? "blk-add" : baseTone])} onClick={() => speak(w)}>
              <SpeakMark text={w} />
              <b className={sayChar}>{w}</b>
              <span className={smallOnTone}>{en}</span>
            </button>
          ))}
        </div>
      )}

      {p.kind === "air" && (
        <Note
          en="Put your hand in front of your mouth. With ㅋ ㅌ ㅍ ㅊ you feel the air. With ㄱ ㄷ ㅂ ㅈ you do not."
        />
      )}
      {(p.plain === "ㅐ" || p.plain === "ㅔ") && (
        <Note
          en="Just like ㅐ and ㅔ, ㅒ and ㅖ sound exactly the same."
        />
      )}
    </>
  );
}

/* ============================================================
   자모표 — 교재 순서
   ============================================================ */
const GROUPS: { ko: string; en: string; items: string[] }[] = [
  { ko: "자음 · 기본 10개", en: "Basic consonants", items: ["ㄱ", "ㄴ", "ㄷ", "ㄹ", "ㅁ", "ㅂ", "ㅅ", "ㅇ", "ㅈ", "ㅎ"] },
  { ko: "자음 · 거센소리 4개", en: "Aspirated consonants", items: ["ㅋ", "ㅌ", "ㅍ", "ㅊ"] },
  { ko: "자음 · 된소리 5개", en: "Tense consonants", items: ["ㄲ", "ㄸ", "ㅃ", "ㅆ", "ㅉ"] },
  { ko: "모음 · 기본 10개", en: "Basic vowels", items: ["ㅏ", "ㅑ", "ㅓ", "ㅕ", "ㅗ", "ㅛ", "ㅜ", "ㅠ", "ㅡ", "ㅣ"] },
  { ko: "모음 · ㅣ를 더한 4개", en: "Compound vowels: + ㅣ", items: ["ㅐ", "ㅔ", "ㅒ", "ㅖ"] },
  { ko: "모음 · 두 모음을 한 박자로 7개", en: "Compound vowels: two in one beat", items: ["ㅘ", "ㅙ", "ㅚ", "ㅝ", "ㅞ", "ㅟ", "ㅢ"] },
];

function ChartTab() {
  return (
    <>
      <p className={cn(tip, say)}>Tap a letter to hear its name.</p>
      {GROUPS.map((g) => (
        <div key={g.en}>
          <Title k={g.ko} e={g.en} />
          <div className="grid grid-cols-[repeat(auto-fill,minmax(92px,1fr))] gap-2">
            {g.items.map((ch) => (
              <ChartTile key={ch} ch={ch} />
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

function ChartTile({ ch }: { ch: string }) {
  const info: { ko: string; en: string } = CONSONANTS[ch] ?? VOWELS[ch] ?? MIXED[ch];
  // 자모표는 블록 대신 보통 글꼴(Pretendard)로 크게 — 잘 보이는 게 먼저다
  const tone = ch in CONSONANTS ? "blk-cho" : "blk-jung";
  const parts = MIXED_PARTS[ch];
  return (
    <button
      type="button"
      className={cn(
        "relative flex flex-col items-center gap-0.5 rounded-lg border border-line bg-surface px-1.5 pt-3 pb-2.5 leading-[1.2] text-ink",
        press,
      )}
      aria-label={`${ch} ${info.ko}`}
      onClick={() => speak(info.ko)}
    >
      <SpeakMark text={info.ko} />
      {/* 자모표는 블록 대신 읽기 글꼴로 크게. 책에서 보는 모양 그대로 */}
      <span className={cn("mb-1.5 w-full rounded-md pt-3 pb-3.5 font-reading text-[3rem] leading-none font-medium", TONE_CLASS[tone])}>
        {ch}
      </span>
      <span className={cn(big, "text-[1rem]")}>{info.ko}</span>
      <span className={small}>{parts ? `${parts[0]} + ${parts[1]} · ${info.en}` : info.en}</span>
    </button>
  );
}
