import {
  createContext,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  memo,
  type MouseEvent,
  type ReactNode,
  type SyntheticEvent,
  type UIEvent,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { daysBetween, type Format } from "../foundation/format";
import { useEvent, usePrinting, useRoom } from "../foundation/hooks";
import { type Tone, useHadi } from "../foundation/provider";
import { type Nearer, TimeSteps, useTurns } from "./nearer";
import { afterMonth, monthOf, monthsOf, periodName, periodsOf, type Sight } from "./sight";

/** What a mark speaks of: `mark` comes back in `onOpen` and `tell`. */
interface Marked {
  mark?: string;
  /** Read out, and needed where the mark can be reached by the keyboard. */ label?: string;
}
interface Days {
  first: string;
  many: number;
  /** The places of the periods: a map has squares of one width, a timeline goes by its days. */ cells: Cell[];
}
interface Cell {
  key: string;
  label: string;
  short: string;
  at: number;
  size: number;
}
const DaysContext = createContext<Days>({ first: "2000-01-01", many: 1, cells: [] });
const inside = (share: number) => Math.min(1, Math.max(0, share)),
  percent = (of: number) => `${(of * 100).toFixed(3)}%`,
  over = (at: number, size: number): CSSProperties => ({
    insetInlineStart: percent(at),
    inlineSize: percent(size),
  });

export interface DateRowsProps<R> {
  /** Names the whole for a screen reader. */
  label: string;
  rows: R[];
  rowKey: (row: R) => string;
  /** The months that are drawn and how they are cut. With `useNearer`: its `now`. */
  time: Sight;
  /** One goes into the time and out again: the wheel over the dates on top, elsewhere with Ctrl, two fingers, + and −. */
  near?: Nearer;
  /** `days`: a timeline, where a day stands at its place. `periods`: a map, where every period is as wide as the others and is a cell of its own. */
  by?: "days" | "periods";
  /** What one period needs at least, in pixels. With more room they fill the width. */
  least?: number;
  /** The heads of the columns beside the dates and their widths. `last` stays in sight at the far edge, such as what has no date yet. */
  names: { head: string; wide?: number };
  last?: { head: string; wide?: number };
  /** The height of a row, 46 when left out. */
  high?: number;
  /** A line over all rows on this day: `2026-12-26`. While it is in sight, the button that goes into the time goes into its month. */
  today?: string;
  /** What stands in a row: `DateSpan`, `DateDot`, `DateStart` or `DateSquare` in `dates`. Give the same function as long as nothing in the rows changes, or each move draws all of them anew. */
  draw: (row: R) => {
    name: ReactNode;
    /** What more there is to say of the row, for whoever hears it. */ says?: string;
    dates: ReactNode;
    last?: ReactNode;
  };
  /** What is said of a mark when it is pointed at or reached, or of the row where nothing is marked (`""`). */
  tell?: (row: R, mark: string) => ReactNode;
  onOpen: (row: R, mark: string) => void;
  openKey?: string | null;
}
type Stretch = [start: number, end: number];
/** Where the word of a span goes when a dot lies on its usual place: inside, behind the dot, or before the beginning. Never onto what is `taken` by another word or a mark, nor outside onto another span. Where nothing of all this is free: over its own beginning, in the room above the dots, where the row has that room (`above`: the words that stand there already). Null: it stays. All in pixels from the start of the row. */
export function wordPlace(
  [start, end]: Stretch,
  { wide, word, near }: { wide: number; word: number; /** It stands inside by itself. */ near: boolean },
  dots: Stretch[],
  taken: Stretch[] = [],
  spans: Stretch[] = [],
  above?: Stretch[],
): { at: "after" | "in" | "before" | "above"; by?: number } | null {
  const lies = (a: number, all: Stretch[]) => all.find(([from, to]) => from < a + word && to > a),
    marks = [...dots, ...taken],
    free = (a: number) => a >= 0 && a + word <= wide && !lies(a, marks) && !lies(a, spans),
    behind = end + 6,
    within = end - 6 - word;
  if (!lies(near ? within : behind, dots)) return near ? { at: "in" } : { at: "after" };
  if (!near && within >= start + 6 && !lies(within, marks)) return { at: "in" };
  if (near && free(behind)) return { at: "after" };
  let past = behind;
  for (let mark = lies(past, marks); mark; mark = lies(past, marks)) past = mark[1];
  // Behind another span it would read as the word of that one.
  if (free(past) && !spans.some(([a]) => a >= end && a < past)) return { at: "after", by: past - end };
  let early = start - 6 - word;
  for (let mark = lies(early, marks); mark; mark = lies(early, marks)) early = mark[0] - word;
  if (free(early) && !spans.some(([, b]) => b <= start && b > early)) return { at: "before", by: start - early - word };
  // At the far edge it moves back, so that the row does not cut it.
  const high = Math.max(0, Math.min(start, wide - word));
  return above && high + word <= wide && !lies(high, above) ? { at: "above", by: high - start } : null;
}
/** The words of the spans in these rows, where no dot covers them. All is measured first and written after, so that the page is laid out once. */
function placeWords(box: HTMLElement, rtl: boolean) {
  const any = box.querySelector(".hd-dates-body .hd-date-span>b"),
    letters = any ? parseFloat(getComputedStyle(any).fontSize) : 0;
  const rows = [...box.querySelectorAll<HTMLElement>(".hd-dates-body .hd-dates-axis:has(.hd-date-span>b)")].map(
    (row) => {
      const wide = row.offsetWidth,
        // A dot with a figure is 18 high, in the middle of the row; the foot of the letters may touch it.
        room = (row.offsetHeight - 18) / 2 + 1 >= letters,
        at = (el: HTMLElement): Stretch => {
          const from = rtl ? wide - el.offsetLeft - el.offsetWidth : el.offsetLeft;
          return [from, from + el.offsetWidth];
        },
        all = (of: string) => [...row.querySelectorAll<HTMLElement>(of)],
        spans = all(".hd-date-span").map((el) => {
          const b = el.querySelector<HTMLElement>(":scope>b");
          return { el, at: at(el), word: b?.offsetWidth ?? 0, near: el.hasAttribute("data-near") };
        });
      return { wide, room, spans, dots: all(".hd-date-dot").map(at), starts: all(".hd-date-start").map(at) };
    },
  );
  for (const { wide, room, spans, dots, starts } of rows) {
    const usual = (s: (typeof spans)[number]): Stretch =>
        s.near ? [s.at[1] - 6 - s.word, s.at[1] - 6] : [s.at[1] + 6, s.at[1] + 6 + s.word],
      covered = (s: (typeof spans)[number]) => {
        const [a, b] = usual(s);
        return dots.some(([from, to]) => from < b && to > a);
      },
      stay = spans.filter((s) => s.word && !covered(s)),
      taken = stay.map(usual),
      above: Stretch[] = [];
    for (const s of spans) {
      const others = spans.filter((o) => o !== s).map((o) => o.at),
        // The mark at its own beginning is part of it.
        marks = starts.filter(([from, to]) => Math.abs((from + to) / 2 - s.at[0]) > 2),
        to =
          s.word && !stay.includes(s)
            ? wordPlace(s.at, { ...s, wide }, dots, [...taken, ...marks], others, room ? above : undefined)
            : null;
      if (to?.at === "above") {
        const from = s.at[0] + to.by!;
        above.push([from, from + s.word]);
        s.el.dataset.word = to.at;
      } else if (to) {
        const by = to.by ?? 6;
        taken.push(
          to.at === "after"
            ? [s.at[1] + by, s.at[1] + by + s.word]
            : to.at === "before"
              ? [s.at[0] - by - s.word, s.at[0] - by]
              : [s.at[1] - 6 - s.word, s.at[1] - 6],
        );
        s.el.dataset.word = to.at;
      } else {
        if (s.word && !stay.includes(s)) taken.push(usual(s));
        delete s.el.dataset.word;
      }
      if (to?.by) s.el.style.setProperty("--past", `${to.by}px`);
      else s.el.style.removeProperty("--past");
    }
  }
}
/** How many rows more than those in sight are drawn on each side. */
const MORE = 6,
  HEAD = 54;

/** Rows over dates: the names stay at the side and the dates on top, and only the rows in sight are drawn, so a thousand orders move as easily as ten. A timeline of what happens when, or a map of squares that shows where it runs short. A grid for the keyboard: arrows, Page Up and Down, Home and End. */
export function DateRows<R>(props: DateRowsProps<R>) {
  const { label, rows, rowKey, time, by = "days", least: needs, names, last, high: tall = 46 } = props,
    { today, draw, tell, onOpen, openKey } = props,
    { format, t, wider: larger, dir } = useHadi(),
    rtl = dir === "rtl",
    // Nothing where there is no step to go into and none to come back from.
    near = props.near && (props.near.deeper || props.near.path.length > 1) ? props.near : undefined,
    box = useRef<HTMLDivElement>(null),
    { w: wide, h: room } = useRoom(box, { w: 900, h: 600 }),
    paper = usePrinting(true, box),
    [at, setAt] = useState({ top: 0, left: 0 }),
    /** The row that Tab comes to; the arrows go from there. */ [stop, setStop] = useState(0),
    [pointed, setTip] = useState<{ r: R; row: number; mark: string; of: DOMRect; draw: unknown } | null>(null),
    /** Of the rows and the dates that are there now: a mark of others can be one that is gone. */
    tip = pointed && pointed.r === rows[pointed.row] && pointed.draw === draw ? pointed : null,
    /** What the keys reached, when, and in which month it stands. */
    wantsNow = useRef(false),
    reached = useRef<{ el: HTMLElement; row: number; at: number; month: string | null } | null>(null);
  const grown = paper ? 1 : larger,
    { first: begins, months: long, cut } = time,
    sight = useMemo((): Sight => ({ first: begins, months: long, cut }), [begins, long, cut]),
    months = useMemo(() => monthsOf(sight), [sight]),
    days = useMemo(() => axisOf(sight, by, format), [sight, by, format]),
    least = (needs ?? (by === "periods" ? 44 : { month: 64, half: 34, week: 24, day: 24 }[time.cut])) * grown,
    high = Math.round(tall * grown),
    narrow = wide < 560,
    namesWide = Math.round(Math.min((names.wide ?? 200) * grown, narrow ? wide * 0.42 : Infinity)),
    lastWide = last ? Math.round((last.wide ?? 120) * grown) : 0,
    headHigh = Math.round(HEAD * grown);

  const count = rows.length,
    first = Math.max(0, Math.min(count - 1, Math.floor(at.top / high))),
    end = Math.min(count, Math.ceil((at.top + room) / high) + 1),
    held = Math.min(stop, count - 1),
    from = paper ? 0 : Math.max(0, first - MORE),
    to = paper ? count : Math.min(count, end + MORE),
    drawn = Array.from({ length: Math.max(0, to - from) }, (_, i) => from + i);
  // The one with the focus stays there, or the focus would be lost with it.
  if (held >= 0 && held < from) drawn.unshift(held);
  if (held >= to) drawn.push(held);

  const whose = (target: EventTarget | null) => {
    const el = target instanceof Element ? target : null,
      row = el?.closest<HTMLElement>("[data-row]");
    if (!row) return null;
    const mark = el!.closest<HTMLElement>("[data-mark]");
    return {
      row: Number(row.dataset.row),
      mark: mark?.dataset.mark ?? "",
      el: mark ?? row.querySelector<HTMLElement>(".hd-dates-name")!,
    };
  };
  const show = (it: { row: number; mark: string; el: HTMLElement }) =>
    setTip({ r: rows[it.row]!, row: it.row, mark: it.mark, of: it.el.getBoundingClientRect(), draw });
  const point = (e: SyntheticEvent) => {
    const it = whose(e.target);
    if (!it) return setTip(null);
    if (tip?.row !== it.row || tip.mark !== it.mark) show(it);
  };
  const focused = (e: FocusEvent<HTMLElement>) => {
    const it = whose(e.target);
    reached.current = it && {
      el: e.target,
      row: it.row,
      at: e.timeStamp,
      month: it.mark && e.target.closest(".hd-dates-axis") ? monthOfMark(e.target) : null,
    };
    if (e.target.matches(":focus-visible")) point(e);
  };
  /** Nothing changes until another row comes in sight. */
  const moved = ({ currentTarget: { scrollTop: top, scrollLeft: left }, timeStamp }: UIEvent) => {
    if (Math.floor(top / high) !== Math.floor(at.top / high) || left !== at.left) setAt({ top, left });
    if (!tip) return;
    // What the keys reach is moved into sight, and what is said of it goes along. Moved by hand it goes.
    const keys = reached.current,
      it = keys && timeStamp - keys.at < 250 ? whose(keys.el) : null;
    if (it) show(it);
    else setTip(null);
  };
  const press = (e: MouseEvent) => {
    const it = whose(e.target),
      r = it && rows[it.row];
    if (!r) return;
    setTip(null);
    setStop(it.row);
    onOpen(r, it.mark);
  };
  const go = (e: KeyboardEvent) => {
    if (e.key === "Escape" && said) {
      e.preventDefault(); // it closes what is said, and nothing under it
      e.stopPropagation();
      return setTip(null);
    }
    const it = whose(e.target);
    if (!it || e.altKey || e.metaKey) return;
    const stops = (row: number) => [
        ...(box.current?.querySelectorAll<HTMLElement>(`[data-row="${row}"] [data-stop]`) ?? []),
      ],
      col = stops(it.row).indexOf(e.target as HTMLElement),
      page = Math.max(1, Math.floor((room - headHigh) / high) - 1),
      far = e.ctrlKey,
      on = rtl ? -1 : 1;
    const next = {
      ArrowDown: [it.row + 1, col],
      ArrowUp: [it.row - 1, col],
      PageDown: [Math.min(count - 1, it.row + page), col],
      PageUp: [Math.max(0, it.row - page), col],
      ArrowRight: [it.row, col + on],
      ArrowLeft: [it.row, col - on],
      Home: [far ? 0 : it.row, 0],
      End: [far ? count - 1 : it.row, far ? 0 : Infinity],
    }[e.key];
    if (!next || col < 0) return;
    e.preventDefault();
    const [row, place] = next as [number, number];
    if (row < 0 || row >= count || place < 0) return;
    flushSync(() => setStop(row));
    const there = stops(row);
    there[Math.min(place, there.length - 1)]?.focus();
  };

  /** Where the dates begin and end in the window. */
  const span = () => box.current!.querySelector(".hd-dates-head .hd-dates-axis")!.getBoundingClientRect();
  /** The month under a place of the window. Null: the first in sight. */
  const monthAt = (x: number | null): string => {
    const { left, right, width } = span(),
      view = box.current!.getBoundingClientRect(),
      start = rtl ? Math.min(right, view.right - namesWide) - 1 : Math.max(left, view.left + namesWide) + 1,
      share = rtl ? (right - (x ?? start)) / width : ((x ?? start) - left) / width;
    return months.filter((m) => days.months.find((d) => d.key === m)!.at <= share).at(-1) ?? months[0]!;
  };
  /** How far the line of today is from the middle of the dates in sight, and whether it is one of them. */
  const fromNow = () => {
    const line = box.current!.querySelector(".hd-dates-head .hd-dates-now")?.getBoundingClientRect().left,
      view = box.current!.getBoundingClientRect(),
      end = narrow ? 0 : lastWide,
      [from, to] = rtl ? [view.left + end, view.right - namesWide] : [view.left + namesWide, view.right - end];
    return line === undefined ? null : { off: line - (from + to) / 2, seen: line >= from && line <= to };
  };
  /** Where the button goes in: the month of today while its line is in sight, else the first in sight. */
  const monthNow = () => {
    wantsNow.current = !!fromNow()?.seen;
    return wantsNow.current ? monthOf(today!) : monthAt(null);
  };
  const monthOfMark = (mark: Element) => {
    const { left, right } = mark.getBoundingClientRect();
    return monthAt(rtl ? right - 6 : left + 6);
  };
  // The keyboard goes in where it stands.
  useTurns(
    box,
    near,
    (x) => {
      const mark = x === null && document.activeElement?.closest(".hd-dates-axis [data-mark]");
      return mark ? monthOfMark(mark) : monthAt(x);
    },
    { over: ".hd-dates-head" },
  );
  /** The mark with the focus can be gone in another cut: then the focus goes to the one nearest to its month, or the next + or arrow would do nothing. */
  const hold = useEvent(() => {
    const was = reached.current;
    if (!was || was.el.isConnected || document.activeElement !== document.body) return;
    const row = box.current!.querySelector(`[data-row="${was.row}"]`),
      { left, right, width } = span(),
      share = days.months.find((m) => m.key === was.month)?.at ?? 0,
      goal = rtl ? right - share * width : left + share * width,
      far = (el: Element) => Math.abs(el.getBoundingClientRect()[rtl ? "right" : "left"] - goal),
      marks = [...(row?.querySelectorAll<HTMLElement>(".hd-dates-axis [data-mark]") ?? [])];
    (marks.length
      ? marks.reduce((a, b) => (far(b) < far(a) ? b : a))
      : row?.querySelector<HTMLElement>("[data-stop]")
    )?.focus();
  });
  useLayoutEffect(() => hold(), [draw, days, hold]);
  // Gone into for today: its line stays in sight, where the box stood moved sideways.
  const showNow = useEvent(() => {
    const now = wantsNow.current ? fromNow() : null;
    wantsNow.current = false;
    if (now && !now.seen) box.current!.scrollLeft += now.off;
  });
  useLayoutEffect(() => showNow(), [days, showNow]);
  // After each drawing: the rows in sight, the dates and the width of a word can all have changed.
  useLayoutEffect(() => placeWords(box.current!, rtl));
  // The row whose panel is open is brought into sight: next and previous in the panel go through it.
  const bring = useEvent((key: string) => {
    const place = rows.findIndex((r) => rowKey(r) === key),
      el = box.current;
    if (!el || place < 0) return;
    setStop(place);
    const top = place * high,
      under = (place + 1) * high + headHigh - el.clientHeight;
    if (el.scrollTop > top) el.scrollTop = top;
    else if (el.scrollTop < under) el.scrollTop = under;
  });
  useLayoutEffect(() => {
    if (openKey) bring(openKey);
  }, [openKey, bring]);

  const track = Math.max(wide - namesWide - lastWide, least * days.cells.length),
    tightBy = (cells: Cell[], px: number) => track * Math.min(...cells.map((c) => c.size)) < px,
    close = tightBy(days.months, 76 * grown),
    tight = tightBy(days.cells, 43 * grown),
    every = Math.ceil((20 * grown) / Math.max(1, track * Math.min(...days.cells.map((c) => c.size)))),
    day = today && by === "days" ? daysBetween(days.first, today) / days.many : null,
    now =
      day === null || day < 0 || day >= 1 ? null : (
        <i className="hd-dates-now" style={{ insetInlineStart: percent(day) }} aria-hidden />
      ),
    cells = by === "periods";
  const said = tip && tell?.(tip.r, tip.mark);
  return (
    <div className="hd-dated">
      {near && <TimeSteps near={near} month={monthNow} />}
      <div
        ref={box}
        className="hd-scroll hd-dates"
        data-time={near ? "" : undefined}
        data-escape={said ? "" : undefined}
        data-narrow={narrow || undefined}
        role="grid"
        aria-label={label}
        aria-rowcount={count + 1}
        style={
          {
            "--names": `${namesWide}px`,
            "--last": `${lastWide}px`,
            "--least": `${least * days.cells.length}px`,
            "--high": `${high}px`,
            "--head": `${headHigh}px`,
          } as CSSProperties
        }
        onScroll={moved}
        onPointerOver={(e) => {
          if (e.pointerType === "mouse") point(e);
        }}
        onPointerLeave={() => setTip(null)}
        onFocus={focused}
        onBlur={(e) => {
          setTip(null);
          // Gone with its cut, not left by the person: `hold` finds the nearest one.
          if (e.target.isConnected) reached.current = null;
        }}
        onClick={press}
        onKeyDown={go}
      >
        <div className="hd-dates-head" role="rowgroup">
          <div role="row" className="hd-dates-row" aria-rowindex={1}>
            <div role="columnheader" className="hd-dates-name">
              {names.head}
            </div>
            <div className="hd-dates-axis" {...(cells ? { role: "presentation" } : { role: "columnheader" })}>
              {!cells && <span className="hd-sr">{`${format.month(months[0])} – ${format.month(months.at(-1))}`}</span>}
              {days.months.map((m, i) => (
                <span
                  key={m.key}
                  className="hd-dates-month"
                  data-close={close || undefined}
                  style={over(m.at, m.size)}
                  aria-hidden
                >
                  <b>
                    {m.label}
                    {(i === 0 || m.key.slice(5, 7) === "01") && <small> {m.key.slice(0, 4)}</small>}
                  </b>
                </span>
              ))}
              {days.cells.map((c, i) => (
                <span
                  key={c.key}
                  className="hd-dates-cut"
                  style={over(c.at, c.size)}
                  {...(cells ? { role: "columnheader" } : { "aria-hidden": true })}
                >
                  {cells && <span className="hd-sr">{c.label}</span>}
                  {time.cut !== "month" && i % every === 0 && (
                    <span aria-hidden>{tight || cut === "day" ? c.short : c.label.replace(/^\S+ /, "")}</span>
                  )}
                </span>
              ))}
              {now}
            </div>
            {last && (
              <div role="columnheader" className="hd-dates-last">
                {last.head}
              </div>
            )}
          </div>
        </div>
        <DaysContext.Provider value={days}>
          <div className="hd-dates-body" role="rowgroup" style={paper ? undefined : { blockSize: count * high }}>
            <div className="hd-dates-row hd-dates-lines" aria-hidden>
              <div className="hd-dates-axis">
                {!cells &&
                  days.cells.map((c) => (
                    <i
                      key={c.key}
                      data-month={c.key.endsWith("-01") || undefined}
                      style={{ insetInlineStart: percent(c.at) }}
                    />
                  ))}
                {now}
              </div>
            </div>
            {drawn.map((i) => (
              <Row
                key={rowKey(rows[i]!)}
                r={rows[i]}
                i={i}
                top={i * high}
                stop={i === held}
                open={rowKey(rows[i]!) === openKey}
                last={!!last}
                draw={draw as DrawAny}
                cells={cells}
              />
            ))}
          </div>
        </DaysContext.Provider>
      </div>
      {!count && <p className="hd-empty">{t.nothing}</p>}
      {said && <Tip of={tip!.of}>{said}</Tip>}
    </div>
  );
}
function axisOf(time: Sight, by: "days" | "periods", format: Format): Days & { months: Cell[] } {
  const months = monthsOf(time),
    first = months[0]!,
    many = daysBetween(first, afterMonth(months.at(-1)!)),
    all = periodsOf(time),
    even = by === "periods";
  const cells = all.map((p, i): Cell => ({
      key: p.first,
      label: periodName(p, time.cut, format),
      short: String(Number(p.first.slice(8))),
      at: even ? i / all.length : daysBetween(first, p.first) / many,
      size: even ? 1 / all.length : (daysBetween(p.first, p.last) + 1) / many,
    })),
    of = months.map((m): Cell => {
      const its = cells.filter((c) => c.key.slice(0, 7) === m.slice(0, 7));
      return {
        key: m,
        label: format.monthShort(m),
        short: "",
        at: its[0]!.at,
        size: its.reduce((n, c) => n + c.size, 0),
      };
    });
  return { first, many, cells, months: of };
}
type DrawAny = (row: unknown) => { name: ReactNode; says?: string; dates: ReactNode; last?: ReactNode };
const Row = memo(function Row({
  r,
  i,
  top,
  stop,
  open,
  last,
  draw,
  cells,
}: {
  r: unknown;
  i: number;
  top: number;
  stop: boolean;
  open: boolean;
  last: boolean;
  draw: DrawAny;
  cells: boolean;
}) {
  const it = draw(r);
  return (
    <div
      role="row"
      aria-rowindex={i + 2}
      aria-selected={open}
      data-row={i}
      className="hd-dates-row"
      style={{ insetBlockStart: top }}
    >
      <div role="rowheader" className="hd-dates-name">
        <button type="button" data-stop tabIndex={stop ? 0 : -1}>
          {it.name}
          {it.says && <span className="hd-sr">. {it.says}</span>}
        </button>
      </div>
      <div role={cells ? "presentation" : "gridcell"} className="hd-dates-axis">
        {it.dates}
      </div>
      {last && (
        <div role="gridcell" className="hd-dates-last">
          {it.last}
        </div>
      )}
    </div>
  );
});
/** Beside what it speaks of, and always inside the window. */
function Tip({ of, children }: { of: DOMRect; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = box.current!,
      { width, height } = el.getBoundingClientRect(),
      under = of.bottom + 8 + height <= window.innerHeight - 8;
    el.style.top = `${Math.max(8, under ? of.bottom + 8 : of.top - 8 - height)}px`;
    el.style.left = `${Math.max(8, Math.min(window.innerWidth - width - 8, of.left + of.width / 2 - Math.min(width / 2, 140)))}px`;
  });
  return (
    <div ref={box} className="hd-tip hd-dates-tip" role="presentation">
      {children}
    </div>
  );
}

const place = ({ first, many }: Days, from: string, to: string | null) => {
  const a = daysBetween(first, from) / many,
    b = to === null ? 1 : (daysBetween(first, to) + 1) / many;
  return b > a && b > 0 && a < 1 ? { at: inside(a), size: inside(b) - inside(a), before: a < 0, after: b > 1 } : null;
};
/** A stretch of days in a row of `DateRows`, from its first to its last day. `to={null}`: nobody knows its end, so it fades and has no far edge. `thin`: the line that something runs along, under the stretch that has a meaning. */
export function DateSpan({
  from,
  to,
  tone = "neutral",
  thin,
  children,
  mark,
  label,
}: Marked & {
  from: string;
  to: string | null;
  tone?: Tone;
  thin?: boolean;
  /** A word behind its end: “6 days late”. Inside it where nothing is left beside it, and out of the way of a `DateDot`; where the row has no place left for it, above its beginning. */ children?: ReactNode;
}) {
  const it = place(useContext(DaysContext), from, to);
  if (!it) return null;
  return (
    <span
      className={thin ? "hd-date-line" : "hd-date-span"}
      data-hue={tone}
      data-mark={mark}
      data-open={to === null || undefined}
      data-before={it.before || undefined}
      data-after={(it.after && to !== null) || undefined}
      data-near={it.at + it.size > 0.8 || undefined}
      style={over(it.at, it.size)}
    >
      {label && <span className="hd-sr">{label}</span>}
      {children && <b>{children}</b>}
    </span>
  );
}
/** Something that comes on a day, such as a delivery. Several that would lie on each other are one, with their number. */
export function DateDot({
  day,
  tone = "info",
  n = 1,
  mark = day,
  label,
}: Marked & { day: string; tone?: Tone; n?: number }) {
  const { first, many } = useContext(DaysContext),
    at = (daysBetween(first, day) + 0.5) / many;
  if (at < 0 || at >= 1) return null;
  return (
    <button
      type="button"
      className="hd-date-dot"
      data-hue={tone}
      data-mark={mark}
      data-stop
      tabIndex={-1}
      aria-label={label}
      style={{ insetInlineStart: percent(at) }}
    >
      {n > 1 && <span>{n}</span>}
    </button>
  );
}
/** The day on which something begins: a small diamond, the same in every row. */
export function DateStart({ day }: { day: string }) {
  const { first, many } = useContext(DaysContext),
    at = daysBetween(first, day) / many;
  return at < 0 || at >= 1 ? null : (
    <i className="hd-date-start" style={{ insetInlineStart: percent(at) }} aria-hidden />
  );
}
/** A square of the map. `level`: enough, just enough, and three steps of how much is missing; `dip`: below zero for some days, and right again at the end; `unknown`: hatched, never 0. */
export type DateLevel = "enough" | "tight" | "less1" | "less2" | "less3" | "dip" | "unknown" | "none";
/** The squares of a row, one for each period in sight, in their order. The colour has a figure in it, so that it is never alone. */
export function DateSquares({
  items,
}: {
  items: { level: DateLevel; /** What stands in it. */ says?: ReactNode; label: string }[];
}) {
  const { cells } = useContext(DaysContext);
  return cells.map((c, i) => {
    const it = items[i];
    return (
      it && (
        <span
          key={c.key}
          role="gridcell"
          className="hd-date-square"
          data-month={(i > 0 && c.key.endsWith("-01")) || undefined}
          style={over(c.at, c.size)}
        >
          <button
            type="button"
            data-level={it.level}
            data-mark={c.key}
            data-stop
            tabIndex={-1}
            aria-label={`${c.label}: ${it.label}`}
          >
            {it.says}
          </button>
        </span>
      )
    );
  });
}
/** What the colours of the squares say, from enough to most of it missing. */
export function DateLevels({ words }: { words: Partial<Record<DateLevel, string>> }) {
  return (
    <ul className="hd-legend hd-date-levels">
      {(Object.keys(words) as DateLevel[]).map((l) => (
        <li key={l}>
          <i data-level={l} aria-hidden />
          {words[l]}
        </li>
      ))}
    </ul>
  );
}
