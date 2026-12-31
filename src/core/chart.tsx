import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { difference, met } from "../foundation/format";
import { cx, useEvent, useMedia, usePrinting, useRoom } from "../foundation/hooks";
import { Link, type Tone, useHadi } from "../foundation/provider";
import { Button } from "./button";
import { type Nearer, TimeSteps, useTurns } from "./nearer";
import { Side } from "./side";
import { monthOf } from "./sight";

export interface Series {
  name: string;
  /** Null where it is not known: a gap, never 0. */
  values: (number | null)[];
  /** A state colour, or one of six neutral hues in order. */ tone?: Tone;
  /** The plan the others are held to: an empty outline behind solid bars. With `kind="bars"`. */ plan?: boolean;
  /** How this one is drawn, where it differs from the others: a line over bars. All stand on ONE axis, so only what has one unit goes together. */
  as?: "bar" | "line" | "area";
  /** What is expected and has not happened: a dashed line with open points, a pale bar with a dashed edge. It stands right after the line that it goes on, and has its colour; two lines both hold the last day that is known. */
  expected?: boolean;
  /** A colour of its own for each bar, where the labels are states. */ tones?: (Tone | undefined)[];
  /** What of it lies below zero is red: a balance that runs short. */ alarm?: boolean;
}
export interface ChartProps {
  /** Says the finding, not the topic. */
  title: string;
  labels: string[];
  series: Series[];
  kind?: "bars" | "stacked" | "line";
  unit?: string;
  /** A line across: a target or a limit. */
  target?: { value: number; label: string };
  height?: number;
  /** Opens the rows behind a point. */
  onOpen?: (label: string, series: string, at: number) => void;
  note?: ReactNode;
  /** The labels are names and no periods: none is left out, and a long one is cut. */
  names?: boolean;
  /** Writes the figure over each bar, where one series or one stack is drawn. */
  figures?: boolean;
  /** Takes the height that is left for it, and never less than `height`. */
  grow?: boolean;
  /** The drawing alone, inside a card that says the title and has the table. */
  bare?: boolean;
  /** The number of the label that stands in the frame when there is no room for all. The first one, unless said. */
  sees?: number;
  /** One goes into the time of the labels, from `useNearer`: by the wheel, two fingers, + and −, the buttons under it, and by a press where there is no `onOpen`. `days`: the first day of each label that is drawn now. `busy`: the figures of the next step are on their way. */
  time?: { near: Nearer; days: string[]; busy?: boolean };
  /** One of the labels is chosen, by a press or with the slider under the drawing: the same figures at another moment. `label` names the slider. */
  choose?: { at: number; onChange: (at: number) => void; label: string };
}
const nice = (max: number) => {
  if (max <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(max)),
    n = max / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
};
/** The least width of a label: for a finger, for a bar and for a point of a line. With more of them than fit they move in their own frame, and the axis stays. */
const FINGER = 36,
  BAR = 20,
  POINT = 12,
  /** So many letters of a name stand under its bar at least. */ LETTERS = 9,
  /** How wide a letter of its words is, about. */ LETTER = 7.5;
/** Bars, stacked bars, lines and areas on one axis, also over each other, with a value on hover and by the arrow keys, and the same numbers as a table. */
export function Chart(props: ChartProps) {
  const { title, labels, series, kind = "bars", unit, target, height = 220, onOpen, note } = props,
    { names, figures, grow, bare, sees, time, choose } = props;
  const { format, t, dir } = useHadi(),
    rtl = dir === "rtl",
    { inside } = useContext(Side),
    [asTable, setTable] = useState(false),
    table = asTable && !inside,
    [at, setAt] = useState<number | null>(null),
    /** The one that Tab comes to; the arrows go from there. */ [stop, setStop] = useState(0),
    [seen, setSeen] = useState(0),
    id = useId(),
    frame = useRef<HTMLDivElement>(null),
    svg = useRef<SVGSVGElement>(null),
    room = useRoom(frame, { w: 556, h: height }, table),
    touch = useMedia("(pointer: coarse)"),
    paper = usePrinting(true, frame);
  const planned = kind === "bars" ? series.filter((s) => s.plan) : [],
    made = series.filter((s) => !planned.includes(s)),
    as = (s: Series) => s.as ?? (kind === "line" ? "line" : "bar"),
    bars = made.filter((s) => as(s) === "bar"),
    lines = made.filter((s) => as(s) !== "bar"),
    stacked = kind === "stacked",
    sum = (i: number, way: 1 | -1) => bars.reduce((n, s) => n + Math.max(0, way * (s.values[i] ?? 0)), 0) * way;
  const all = [
    ...(stacked ? labels.flatMap((_, i) => [sum(i, 1), sum(i, -1)]) : bars.flatMap((s) => s.values.map((v) => v ?? 0))),
    ...[...planned, ...lines].flatMap((s) => s.values.map((v) => v ?? 0)),
  ];
  const low = Math.min(0, ...all),
    high = Math.max(0, target?.value ?? 0, ...all),
    every5 = nice((high - low) / 5),
    floor = Math.floor(low / every5) * every5,
    top = Math.max(every5, Math.ceil(high / every5) * every5),
    ticks = Array.from({ length: Math.round((top - floor) / every5) + 1 }, (_, i) => floor + every5 * i);
  const H = grow && !paper ? Math.max(height, room.h - (choose ? 30 : 0)) : height,
    L = Math.max(44, Math.max(...ticks.map((v) => format.number(v).length)) * LETTER + 12),
    B = 26,
    T = figures ? 22 : 8,
    y = (v: number) => T + (1 - (v - floor) / (top - floor)) * (H - B - T);
  const longest = Math.max(1, ...labels.map((l) => l.length)),
    // A chart that only shows fits its frame, however many labels it has. One that is gone into or read name by name has a least width for each, and moves sideways.
    wide = !!(time || choose || names) || sees !== undefined,
    least = !wide
      ? 0
      : Math.max(touch ? FINGER : bars.length ? BAR : POINT, names ? Math.min(longest, LETTERS) * LETTER + 10 : 0),
    W = paper ? room.w : Math.max(room.w, labels.length * least),
    moves = W > room.w,
    step = W / Math.max(1, labels.length),
    side = (n: number) => (rtl ? W - n : n),
    mid = (i: number) => side(step * (i + 0.5)),
    every = names ? 1 : Math.ceil(Math.max(52, longest * LETTER + 8) / step),
    letters = Math.max(3, Math.floor((step - 6) / LETTER)),
    short = (l: string) => (names && l.length > letters ? `${l.slice(0, letters - 1).trimEnd()}…` : l);
  const count = Math.max(1, stacked ? 1 : bars.length),
    group = Math.min(step * 0.72, 64 * count),
    inner = planned.length ? group * 0.62 : group,
    bar = inner / count;
  const held = planned.length > 0 || !!target,
    hue = (s: Series): string => {
      const i = made.indexOf(s);
      if (s.tone) return s.tone;
      // It goes on where the one before it ends, so it has its colour.
      if (s.expected && i > 0) return hue(made[i - 1]!);
      return held && i === 0 ? "ink" : String(i % 6);
    },
    hueAt = (s: Series, i: number) => s.tones?.[i] ?? (s.alarm && (s.values[i] ?? 0) < 0 ? "danger" : hue(s)),
    key = (s: Series) => ({
      "data-hue": planned.includes(s) ? "plan" : hue(s),
      "data-as": as(s),
      "data-expected": s.expected || undefined,
    }),
    /** The day that a line and what is expected after it share: what happened stands there, and is said once. */
    shared = (s: Series, i: number) => {
      const line = s.expected && as(s) !== "bar" && made[made.indexOf(s) - 1];
      return (
        !!line &&
        !line.expected &&
        s.values[i] !== null &&
        s.values[i] === line.values[i] &&
        line.values.slice(i + 1).every((v) => v === null)
      );
    },
    words = (i: number) =>
      `${labels[i]}: ${series
        .filter((s) => !shared(s, i))
        .map((s) => `${s.name} ${format.number(s.values[i])}${unit ? ` ${unit}` : ""}`)
        .join(t.comma)}`;

  const hits = () => svg.current?.querySelectorAll<SVGRectElement>(".hd-hit"),
    held0 = Math.min(stop, labels.length - 1);
  /** Without rows to open, a press goes into the month. */
  const enters = !!time?.near.deeper && !time.busy,
    pressed = !!(onOpen || choose || enters);
  const press = (i: number) => {
    if (choose) choose.onChange(i);
    else if (onOpen) onOpen(labels[i]!, series[0]!.name, i);
    else if (enters) time!.near.into(hold(i, true)!);
  };
  const go = (e: KeyboardEvent, i: number) => {
    const on = rtl ? -1 : 1,
      next = { ArrowRight: i + on, ArrowLeft: i - on, Home: 0, End: labels.length - 1 }[e.key];
    if (next !== undefined && labels[next] !== undefined) {
      e.preventDefault();
      setStop(next);
      hits()?.[next]?.focus();
    } else if (pressed && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      press(i);
    }
  };
  /** Brings a label into the middle of the frame, or as near to it as the ends allow. */
  const show = (i: number) => {
    const el = frame.current;
    if (el) el.scrollLeft = (rtl ? -1 : 1) * Math.max(0, step * (i + 0.5) - el.clientWidth / 2);
  };
  const first = useEvent(() => {
    if (sees !== undefined && moves) show(sees);
  });
  useLayoutEffect(() => first(), [first, sees, moves, table]);

  // Into the month under the pointer, and it stays there: `from` is its place, for the movement.
  const days = time?.days ?? [],
    drawn = time && `${days[0]} ${days.length}`,
    [from, setFrom] = useState(50),
    [last, setLast] = useState(drawn),
    pointed = useRef(""),
    byKey = useRef(false);
  /** Keeps what one goes into, so that it is still there after the step. */
  const hold = (i: number, keys: boolean) => {
    if (!days[i]) return undefined;
    setFrom((mid(i) / W) * 100);
    byKey.current = keys && !!svg.current?.contains(document.activeElement);
    pointed.current = days[i];
    return monthOf(days[i]);
  };
  const monthAt = (x: number | null) => {
    const left = svg.current?.getBoundingClientRect().left ?? 0,
      k = x === null ? Math.min(at ?? stop, labels.length - 1) : Math.floor((x - left) / step),
      i = x !== null && rtl ? labels.length - 1 - k : k;
    return hold(i, x === null);
  };
  useTurns(frame, time?.near, monthAt, { busy: time?.busy, again: table });
  if (last !== drawn) {
    setLast(drawn);
    setAt(null);
    setStop(0);
  }
  const settle = useEvent(() => {
    const i = Math.max(
      0,
      days.findLastIndex((d) => d <= pointed.current && monthOf(d) === monthOf(pointed.current)),
    );
    show(i);
    // What the keyboard stood on is gone with the step before.
    if (byKey.current) hits()?.[i]?.focus();
    byKey.current = false;
  });
  useLayoutEffect(() => {
    if (drawn && pointed.current) settle();
  }, [drawn, settle]);

  const spot = at !== null && labels[at] !== undefined ? at : null,
    shift = seen + (rtl ? W - room.w : 0),
    where = spot === null ? 0 : ((mid(spot) - shift) / Math.max(1, room.w)) * 100;
  return (
    <figure
      className="hd-chart hd-block"
      data-bare={bare || undefined}
      data-grow={grow || undefined}
      style={grow ? ({ "--least": `${height}px` } as CSSProperties) : undefined}
      aria-labelledby={bare ? undefined : id}
      aria-label={bare ? title : undefined}
    >
      {!bare && (
        <figcaption>
          <strong id={id}>{title}</strong>
          {!inside && (
            <Button variant="quiet" onClick={() => setTable(!table)}>
              {table ? t.showChart : t.showTable}
            </Button>
          )}
        </figcaption>
      )}
      {series.length > 1 && !bare && (
        <ul className="hd-legend">
          {series.map((s) => (
            <li key={s.name}>
              <i {...key(s)} aria-hidden />
              {s.name}
            </li>
          ))}
        </ul>
      )}
      {table ? (
        <div className="hd-scroll" tabIndex={0} role="region" aria-label={title}>
          <table className="hd-table hd-table-auto">
            <thead>
              <tr>
                <th scope="col">{unit}</th>
                {series.map((s) => (
                  <th key={s.name} scope="col" data-kind="number">
                    {s.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {labels.map((l, i) => (
                <tr key={`${l} ${i}`}>
                  <th scope="row">{l}</th>
                  {series.map((s) => (
                    <td key={s.name} data-kind="number">
                      {format.number(s.values[i])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="hd-plot" onPointerLeave={() => setAt(null)}>
          <svg className="hd-plot-axis" width={L} height={H} aria-hidden direction="ltr">
            {ticks.map((v) => (
              <text key={v} x={rtl ? 8 : L - 8} y={y(v) + 4} textAnchor={rtl ? "start" : "end"}>
                {format.number(v)}
              </text>
            ))}
          </svg>
          <div
            className="hd-plot-frame"
            ref={frame}
            data-moves={moves || undefined}
            data-time={time ? "" : undefined}
            aria-busy={time?.busy || undefined}
            onScroll={(e) => setSeen(e.currentTarget.scrollLeft)}
          >
            <svg
              key={drawn}
              ref={svg}
              width={W}
              height={H}
              viewBox={`0 0 ${W} ${H}`}
              role="group"
              aria-label={title}
              direction="ltr"
              data-turned={time?.near.turned ?? undefined}
              style={time ? ({ "--from": `${from}%` } as CSSProperties) : undefined}
            >
              {lines.some((s) => s.alarm) && (
                <defs>
                  <clipPath id={`${id}over`}>
                    <rect width={W} height={y(0)} />
                  </clipPath>
                  <clipPath id={`${id}under`}>
                    <rect y={y(0)} width={W} height={H} />
                  </clipPath>
                </defs>
              )}
              {choose && (
                <rect
                  className="hd-plot-now"
                  x={mid(choose.at) - step / 2 + 1}
                  y={0}
                  width={step - 2}
                  height={H}
                  rx={8}
                />
              )}
              {ticks.map((v) => (
                <line key={v} x1={0} x2={W} y1={y(v)} y2={y(v)} className={v === 0 ? "hd-axis" : "hd-grid"} />
              ))}
              {(bars.length > 0 || planned.length > 0) &&
                labels.map((_, i) => {
                  let up = 0,
                    down = 0;
                  return (
                    <g key={i}>
                      {planned.map((s) => {
                        const v = s.values[i];
                        return !v ? null : (
                          <rect
                            key={s.name}
                            className="hd-plan"
                            x={mid(i) - group / 2 + 1}
                            y={Math.min(y(v), y(0))}
                            width={Math.max(2, group - 2)}
                            height={Math.max(1, Math.abs(y(v) - y(0)))}
                          />
                        );
                      })}
                      {bars.map((s, k) => {
                        const v = s.values[i];
                        if (v === null || v === undefined || v === 0) return null;
                        const base = !stacked ? 0 : v > 0 ? up : down;
                        if (v > 0) up += v;
                        else down += v;
                        const a = y(Math.max(base, base + v)),
                          b = y(Math.min(base, base + v)),
                          x = stacked ? mid(i) - bar / 2 : mid(i) - inner / 2 + bar * (rtl ? bars.length - 1 - k : k);
                        return (
                          <rect
                            key={s.name}
                            data-hue={hueAt(s, i)}
                            data-expected={s.expected || undefined}
                            x={x + (stacked ? 0 : 1)}
                            y={a}
                            width={Math.max(1, bar - (stacked ? 0 : 2))}
                            height={Math.max(1, b - a - (stacked ? 1 : 0))}
                          />
                        );
                      })}
                      {figures && !lines.length && (stacked || bars.length === 1) && (
                        <text className="hd-plot-n" x={mid(i)} y={y(Math.max(0, up)) - 6} textAnchor="middle">
                          {/* Half of it would be taken for the whole: where a part is not known, or some are under zero and some over it, there is none. */}
                          {bars.some((s) => s.values[i] === null) || (up && down) ? "" : format.number(up || down)}
                        </text>
                      )}
                    </g>
                  );
                })}
              {lines.map((s) => {
                const d = path(s.values, mid, y),
                  known = s.values.flatMap((v, i) => (v === null ? [] : [i]));
                return (
                  <g key={s.name} data-hue={hue(s)} data-expected={s.expected || undefined}>
                    {as(s) === "area" && known.length === labels.length && known.length > 1 && (
                      <path className="hd-area" d={`${d}L${mid(known.at(-1)!)} ${y(0)}L${mid(0)} ${y(0)}Z`} />
                    )}
                    <path className="hd-line" d={d} clipPath={s.alarm ? `url(#${id}over)` : undefined} />
                    {s.alarm && <path className="hd-line" data-hue="danger" d={d} clipPath={`url(#${id}under)`} />}
                    {s.values.map(
                      (v, i) =>
                        v !== null &&
                        !shared(s, i) && (
                          <circle
                            key={i}
                            data-hue={hueAt(s, i)}
                            cx={mid(i)}
                            cy={y(v)}
                            r={at === i ? 5 : step < 20 ? 2 : 3}
                          />
                        ),
                    )}
                  </g>
                );
              })}
              {target && (
                <g className="hd-target">
                  <line x1={0} x2={W} y1={y(target.value)} y2={y(target.value)} />
                  <text x={side(Math.min(W, room.w) - 4)} y={y(target.value) - 5} textAnchor={rtl ? "start" : "end"}>
                    {target.label} {format.number(target.value)}
                  </text>
                </g>
              )}
              {labels.map((l, i) => {
                if (i % every !== 0) return null;
                // The first and the last one stay inside.
                const half = Math.min(step * every, short(l).length * LETTER) / 2,
                  x = Math.min(Math.max(mid(i), half), W - half);
                return (
                  <text key={i} x={x} y={H - 7} textAnchor="middle">
                    {short(l)}
                  </text>
                );
              })}
              {labels.map((l, i) => (
                <rect
                  key={i}
                  className="hd-hit"
                  x={mid(i) - step / 2}
                  y={0}
                  width={step}
                  height={H - B}
                  tabIndex={i === held0 ? 0 : -1}
                  role={pressed ? "button" : "img"}
                  aria-label={words(i)}
                  aria-pressed={choose ? choose.at === i : undefined}
                  onPointerEnter={() => setAt(i)}
                  onFocus={() => {
                    setAt(i);
                    setStop(i);
                  }}
                  onBlur={() => setAt(null)}
                  onClick={() => press(i)}
                  onKeyDown={(e) => go(e, i)}
                >
                  {names && short(l) !== l && <title>{l}</title>}
                </rect>
              ))}
            </svg>
            {choose && labels.length > 1 && (
              <input
                type="range"
                className="hd-plot-slide"
                min={0}
                max={labels.length - 1}
                step={1}
                value={choose.at}
                aria-label={choose.label}
                aria-valuetext={words(choose.at)}
                style={{ inlineSize: W - step + 18, marginInlineStart: step / 2 - 9 }}
                onChange={(e) => choose.onChange(e.target.valueAsNumber)}
              />
            )}
          </div>
          {spot !== null && (
            <div className="hd-tip-room" aria-hidden style={{ insetInlineStart: L }}>
              <div className={cx("hd-tip hd-plot-tip")} style={{ left: `${where}%`, translate: `${-where}% -30%` }}>
                <b>{labels[spot]}</b>
                {series
                  .filter((s) => !shared(s, spot))
                  .map((s) => (
                    <span key={s.name}>
                      <i {...key(s)} />
                      {s.name} <b>{format.number(s.values[spot])}</b> {unit}
                    </span>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}
      {time && !table && (
        <TimeSteps
          near={time.near}
          month={() =>
            monthOf(
              pointed.current && days.includes(pointed.current)
                ? pointed.current
                : (days[Math.floor(days.length / 2)] ?? time.near.now.first),
            )
          }
        />
      )}
      {note && <p className="hd-note">{note}</p>}
    </figure>
  );
}
function path(values: (number | null)[], x: (i: number) => number, y: (v: number) => number) {
  let d = "",
    pen = false;
  values.forEach((v, i) => {
    if (v === null) {
      pen = false;
      return;
    }
    d += `${pen ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`;
    pen = true;
  });
  return d;
}

export interface AgainstItem {
  label: string;
  /** Null when it is not known yet: a dash, never 0. */
  actual: number | null;
  /** Null when there is no plan for it. */
  plan: number | null;
  unit?: string;
  /** Which side of the plan is good. `less` for scrap, stops or cost. */
  better?: "more" | "less";
  note?: ReactNode;
  /** Opens the rows behind it. */
  onOpen?: () => void;
  href?: string;
}
export interface AgainstProps {
  /** Says the finding, not the topic. */ title: string;
  items: AgainstItem[];
  note?: ReactNode;
  /** The words of the key, when the application calls them something else. */ words?: {
    actual?: string;
    plan?: string;
  };
}
export { difference, met };
/** Actual against plan, one line for each thing: a solid bar in an empty outline, and the difference in words. Every plan is drawn to the same length, so different units can stand together. */
export function Against({ title, items, note, words }: AgainstProps) {
  const { format, t } = useHadi(),
    id = useId();
  const share = (i: AgainstItem) =>
      i.actual === null || !i.plan || i.plan < 0 ? null : Math.max(0, i.actual / i.plan),
    reach = Math.min(2, Math.max(1, ...items.map((i) => share(i) ?? 0)));
  return (
    <figure className="hd-against hd-block" aria-labelledby={id}>
      <figcaption>
        <strong id={id}>{title}</strong>
        <ul className="hd-legend">
          <li>
            <i data-hue="ink" aria-hidden />
            {words?.actual ?? t.actual}
          </li>
          <li>
            <i data-hue="plan" aria-hidden />
            {words?.plan ?? t.plan}
          </li>
        </ul>
      </figcaption>
      <ul className="hd-against-rows">
        {items.map((i) => {
          const d = difference(i.actual, i.plan),
            ok = met(i),
            s = share(i),
            face = <bdi>{i.label}</bdi>;
          return (
            <li key={i.label}>
              <div className="hd-against-words">
                <span className="hd-against-name">
                  {i.href ? (
                    <Link href={i.href} className="hd-open">
                      {face}
                    </Link>
                  ) : i.onOpen ? (
                    <button type="button" className="hd-open" onClick={i.onOpen}>
                      {face}
                    </button>
                  ) : (
                    face
                  )}
                </span>
                <span>
                  <b>{format.number(i.actual)}</b>{" "}
                  <span className="hd-muted">
                    {i.plan === null ? (
                      t.noPlan
                    ) : (
                      <>
                        {t.of} {format.number(i.plan)}
                        {i.unit ? ` ${i.unit}` : ""}
                      </>
                    )}
                  </span>
                </span>
                <b
                  className="hd-against-gap"
                  data-tone={ok === null || d === 0 ? undefined : ok ? "success" : "danger"}
                >
                  {d === null ? (
                    ""
                  ) : (
                    <bdi dir="ltr">
                      {d > 0 ? "+" : d < 0 ? "−" : ""}
                      {format.number(Math.abs(d))}
                    </bdi>
                  )}
                </b>
              </div>
              <div className="hd-against-bar" aria-hidden>
                {i.plan !== null && i.plan > 0 && <i data-hue="plan" style={{ inlineSize: `${100 / reach}%` }} />}
                {s !== null && s > 0 && (
                  <i
                    data-hue="ink"
                    data-over={s > reach || undefined}
                    style={{ inlineSize: `${(Math.min(s, reach) / reach) * 100}%` }}
                  />
                )}
              </div>
              {i.note && <div className="hd-note">{i.note}</div>}
            </li>
          );
        })}
      </ul>
      {note && <p className="hd-note">{note}</p>}
    </figure>
  );
}
