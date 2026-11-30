/* 오늘 달력 — 「오늘 며칠이에요?」 글 속 부품 (#115).
   이번 달 탁상 달력 위에 이응이가 앉아 있고, 고른 날을 한국어로 말해 준다. 처음엔 오늘.
   말은 날짜만 (십일월 이십구 일.) — 문장 · 요일은 붙이지 않는다.
   읽기는 shared/korean/date.ts — 글 본문 · 달력 앱과 같은 함수 */
import { readDate, readMonth, WEEK } from "@yj/korean/date";
import { Bubble, canSpeak, cn, Ieung, speak } from "@yj/ui";
import { useMemo, useState } from "react";

const MONTH_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const ord = (d: number) => d + (d % 10 === 1 && d !== 11 ? "st" : d % 10 === 2 && d !== 12 ? "nd" : d % 10 === 3 && d !== 13 ? "rd" : "th");

export function TodayCalendar() {
  const now = useMemo(() => new Date(), []);
  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  const today = now.getDate();
  const [picked, setPicked] = useState(today);

  const first = new Date(y, m - 1, 1).getDay();
  const days = new Date(y, m, 0).getDate();
  const cells = [...Array<null>(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];

  // 날짜만 읽는다 — 십일월 이십구 일. (문장으로 만들지 않는다, 주인이 정함)
  const say = `${readDate(m, picked)}.`;
  const en = `${MONTH_EN[m - 1]} ${ord(picked)}${picked === today ? " (today)" : ""}`;
  const mood = picked === today ? "yay" : "wink";

  return (
    <div className="mt-6">
      <div className="relative mt-14 rounded-xl border-2 border-ink bg-surface px-2 pt-0 pb-3 shadow-card min-[440px]:px-4">
        {/* 이응이 — 달력 윗변에 걸터앉기. 말은 아래 말풍선이 하니 그림은 장식 */}
        <span className="absolute -top-17 right-3 w-20 min-[440px]:right-5" aria-hidden="true">
          <Ieung mood={mood} />
        </span>
        {/* 스프링 고리 */}
        <div className="absolute -top-2.5 left-6 flex gap-3.5" aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className="h-5 w-2 rounded-full border-2 border-ink bg-bg" />
          ))}
        </div>
        {/* 달 — 한국어 크게, 영어 아래 */}
        <div className="-mx-2 flex items-end gap-3 rounded-t-[26px] bg-cal-month-bg px-4 pt-5 pb-2.5 text-cal-month-ink min-[440px]:-mx-4">
          <span className="font-display text-[2.4rem] leading-none" lang="ko">
            {m}월
          </span>
          <span className="pb-0.5">
            <span className="block font-display text-[1.1rem] leading-tight" lang="ko">
              {readMonth(m)}
            </span>
            <span className="block text-[0.8rem] font-bold">
              {MONTH_EN[m - 1]} {y}
            </span>
          </span>
        </div>
        <table className="mt-2 w-full table-fixed border-collapse text-center">
          <caption className="sr-only">
            {MONTH_EN[m - 1]} {y}. Tap a day to hear it in Korean.
          </caption>
          <thead>
            <tr>
              {WEEK.map(([ko, short], i) => (
                <th key={short} scope="col" className={cn("pb-1 font-display text-[0.95rem]", i === 0 ? "text-sun" : i === 6 ? "text-sat" : "text-muted")}>
                  <abbr title={WEEK[i][2]} className="no-underline" lang="ko">
                    {ko}
                  </abbr>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: Math.ceil(cells.length / 7) }, (_, r) => (
              <tr key={r}>
                {Array.from({ length: 7 }, (_, c) => {
                  const d = cells[r * 7 + c];
                  return (
                    <td key={c} className="p-0">
                      {d && (
                        <button
                          type="button"
                          aria-pressed={d === picked}
                          aria-label={`${MONTH_EN[m - 1]} ${d}${d === today ? ", today" : ""}`}
                          onClick={() => setPicked(d)}
                          className={cn(
                            "relative mx-auto grid size-11 place-items-center rounded-full text-[1.05rem] font-bold tabular-nums",
                            c === 0 ? "text-sun" : c === 6 ? "text-sat" : "text-ink",
                            d === today && "ring-2 ring-ink",
                            d === picked && "bg-cal-day-bg text-cal-day-ink",
                            "focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-primary",
                          )}
                        >
                          {d}
                          {d === today && (
                            <span className="absolute -bottom-1 rounded-full bg-ink px-1 text-[0.55rem] leading-[1.4] font-extrabold text-bg" aria-hidden="true" lang="ko">
                              오늘
                            </span>
                          )}
                        </button>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <Bubble key={picked} ko={say} en={en} tail="bottom" className="min-w-0 flex-1 after:hidden" aria-live="polite" />
        {canSpeak && (
          <button
            type="button"
            className="grid size-11 flex-none place-items-center rounded-full border border-line bg-bg text-[1.1rem]"
            aria-label={`Listen / 들어 보기: ${say}`}
            onClick={() => speak(say)}
          >
            <span aria-hidden="true">🔊</span>
          </button>
        )}
      </div>
    </div>
  );
}
