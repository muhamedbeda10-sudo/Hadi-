import { type CSSProperties, type ReactNode, useContext, useId, useMemo, useRef, useState } from "react";
import { useRoom } from "../foundation/hooks";
import { type Tone, useHadi } from "../foundation/provider";
import { Button } from "./button";
import { Side } from "./side";

export interface MapPiece {
  id: string;
  /** From 0 at the far end to the last column, where the one thing stands that all of it is about. */
  column: number;
  /** What stands in it: a name, a line under it. No button and no link: the piece itself is pressed. */
  face: ReactNode;
  tone?: Tone;
  /** The end waits for it. */ holds?: boolean;
  /** The one way to look at first: lit the brightest. */ worst?: boolean;
  /** Its height, where it is another one than that of its column. */ high?: number;
}
export interface MapTie {
  from: string;
  to: string;
  tone?: Tone;
  /** What it goes to waits for it. */ holds?: boolean;
  /** It is on its way and in time: small dashes move along it. */ moves?: boolean;
}
export interface MapColumn {
  name: string;
  /** The least width of its pieces, in pixels. */ wide?: number;
  /** The height of its pieces. */ high?: number;
}
export interface LinkMapProps {
  /** Says the finding, not the topic. */
  title: string;
  columns: MapColumn[];
  pieces: MapPiece[];
  ties: MapTie[];
  open?: string | null;
  onOpen: (id: string) => void;
  /** What the colours in sight mean. */
  legend?: { tone: Tone; name: string }[];
  /** The same as a table, by the application: it knows which figures belong to a piece. */
  table?: ReactNode;
  /** With little room the drawing is a tree, and what is said of the open piece stands under that piece. */
  detail?: ReactNode;
  note?: ReactNode;
  height?: number;
}
interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
/** What stands between two pieces, the head over the columns, the least room between columns, and how far what is lit shines over its edge. */
const GAP = 12,
  HEAD = 30,
  ACROSS = 34,
  EDGE = 8,
  WIDE = 150,
  HIGH = 60;

/** A column is as wide as its room, and wider than it only where that is too narrow to be read. */
function place(
  columns: MapColumn[],
  pieces: MapPiece[],
  ties: MapTie[],
  room: { w: number; h: number },
  wider: number,
) {
  const least = columns.map((c) => (c.wide ?? WIDE) * wider),
    sum = least.reduce((a, b) => a + b, 0),
    w = Math.max(room.w, sum + ACROSS * (least.length - 1) + 2 * EDGE),
    // Half of what is left makes the pieces wider, half the way between them.
    more = w - sum - ACROSS * (least.length - 1) - 2 * EDGE,
    wide = least.map((one) => Math.min(one * 1.5, one + (more * 0.5 * one) / sum)),
    between = least.length > 1 ? (w - 2 * EDGE - wide.reduce((a, b) => a + b, 0)) / (least.length - 1) : 0,
    xs = wide.map((_, i) => EDGE + wide.slice(0, i).reduce((a, b) => a + b, 0) + between * i),
    high = (p: MapPiece) => (p.high ?? columns[p.column]!.high ?? HIGH) * wider,
    levels = columns.map((_, c) => pieces.filter((p) => p.column === c)),
    tall = (of: MapPiece[]) => of.reduce((a, p) => a + high(p) + GAP, -GAP),
    // The column with the most in it is laid out first; the others stand as near as they can to what they are tied to.
    main = levels.reduce((best, l, i) => (tall(l) > tall(levels[best]!) ? i : best), 0),
    h = Math.max(room.h, tall(levels[main]!) + HEAD + EDGE),
    boxes = new Map<string, Box>();
  const free = h - HEAD - EDGE - tall(levels[main]!),
    step = Math.min(34, free / (levels[main]!.length + 1));
  let y = HEAD + (free - step * (levels[main]!.length - 1)) / 2;
  for (const p of levels[main]!) {
    boxes.set(p.id, { x: xs[main]!, y, w: wide[main]!, h: high(p) });
    y += high(p) + GAP + step;
  }
  const settle = (c: number) => {
    const wants = levels[c]!.map((p) => {
      const mids = (of: MapTie[]) =>
          of.flatMap((e) => {
            const b = boxes.get(e.from === p.id ? e.to : e.from);
            return b ? [b.y + b.h / 2] : [];
          }),
        its = ties.filter((e) => e.from === p.id || e.to === p.id),
        holding = mids(its.filter((e) => e.holds)),
        all = c === columns.length - 1 && holding.length ? holding : mids(its),
        at = all.length ? all.reduce((a, b) => a + b, 0) / all.length : HEAD + (h - HEAD) / 2;
      // Of a drawing that is longer than the window the end stands where the first ones are, so that it is seen at once.
      return { p, at: c === columns.length - 1 ? Math.min(at, Math.max(room.h, 400) / 2 + HEAD) : at };
    }).sort((a, b) => a.at - b.at);
    const ys = wants.map((o) => o.at - high(o.p) / 2);
    for (let k = 0; k < ys.length; k++) ys[k] = Math.max(ys[k]!, k ? ys[k - 1]! + high(wants[k - 1]!.p) + GAP : HEAD);
    for (let k = ys.length - 1; k >= 0; k--)
      ys[k] = Math.min(ys[k]!, (k === ys.length - 1 ? h - EDGE : ys[k + 1]! - GAP) - high(wants[k]!.p));
    wants.forEach((o, k) => boxes.set(o.p.id, { x: xs[c]!, y: ys[k]!, w: wide[c]!, h: high(o.p) }));
  };
  for (let c = main + 1; c < columns.length; c++) settle(c);
  for (let c = main - 1; c >= 0; c--) settle(c);
  return { boxes, xs, wide, w, h };
}
const curve = (x0: number, y0: number, x1: number, y1: number) =>
  `C${(x0 + x1) / 2} ${y0} ${(x0 + x1) / 2} ${y1} ${x1} ${y1}`;
/** Where such a curve is at some of its way. */
const onCurve = (x0: number, y0: number, x1: number, y1: number, t: number): [number, number] => {
  const a = (1 - t) ** 3 + 3 * (1 - t) ** 2 * t,
    b = 3 * (1 - t) * t ** 2 + t ** 3;
  return [(1 - t) ** 3 * x0 + 3 * (1 - t) * t * ((x0 + x1) / 2) + t ** 3 * x1, a * y0 + b * y1];
};
const STEPS = Array.from({ length: 25 }, (_, i) => i / 24);
/** From the edge of one piece to that of the other, and past what stands between them. `at`: where on the edge it ends, from 0 to 1. */
function wayOf(a: Box, b: Box, at: number, others: Box[]): string {
  const x0 = a.x + a.w,
    y0 = a.y + a.h / 2,
    x1 = b.x,
    y1 = b.y + b.h * at,
    between = others.filter((o) => o.x > x0 && o.x + o.w < x1),
    hit = between.filter((o) =>
      STEPS.some((t) => {
        const [x, y] = onCurve(x0, y0, x1, y1, t);
        return x >= o.x - 2 && x <= o.x + o.w + 2 && y > o.y - 4 && y < o.y + o.h + 4;
      }),
    ),
    past = 7 + at * 34; // those that go past the same piece lie beside each other
  let way = `M${x0} ${y0}`,
    x = x0,
    y = y0;
  for (const o of hit.sort((p, q) => p.x - q.x).filter((o, i, all) => all.findIndex((p) => p.x === o.x) === i)) {
    // The nearest free height in this column, over a piece or under it.
    const column = between.filter((p) => p.x === o.x),
      wanted = y + ((y1 - y) * (o.x - x)) / (x1 - x),
      lane =
        column
          .flatMap((p) => [p.y - past, p.y + p.h + past])
          .filter((l) => !column.some((p) => l > p.y - 4 && l < p.y + p.h + 4))
          .sort((p, q) => Math.abs(p - wanted) - Math.abs(q - wanted))[0] ?? wanted;
    way += `${curve(x, y, o.x, lane)}H${o.x + o.w}`;
    x = o.x + o.w;
    y = lane;
  }
  return way + curve(x, y, x1, y1);
}
/** All that is joined to a piece, on both sides of it. */
function joined(id: string, ties: MapTie[]): ReadonlySet<string> {
  const walk = (one: "from" | "to", two: "from" | "to") => {
    const seen = new Set([id]);
    for (const at of seen) for (const e of ties) if (e[one] === at) seen.add(e[two]);
    return seen;
  };
  return new Set([...walk("from", "to"), ...walk("to", "from")]);
}

/** What one thing hangs on, drawn: who gives what, for which part, for the end. The pieces stand in columns with their ties between them; what holds the end is lit, the worst way brightest. Pointing at a piece lights its own way, a press opens it. With little room it is a tree, from the end down. */
export function LinkMap(props: LinkMapProps) {
  const { title, columns, pieces, ties: given, open, onOpen, legend, table, detail, note, height = 440 } = props,
    { t, wider } = useHadi(),
    id = useId(),
    box = useRef<HTMLDivElement>(null),
    room = useRoom(box, { w: 1000, h: height }),
    { inside } = useContext(Side),
    [asTable, setTable] = useState(false),
    shown = asTable && !!table,
    // Where the least widths do not fit twice over the frame they would be moved sideways: a tree is read instead.
    need = columns.reduce((n, c) => n + (c.wide ?? WIDE) * wider, 0) + ACROSS * (columns.length - 1) + 2 * EDGE,
    small = room.w < Math.min(need, 700),
    ties = useMemo(() => {
      const there = new Set(pieces.map((p) => p.id));
      return given.filter((e) => there.has(e.from) && there.has(e.to) && e.from !== e.to);
    }, [given, pieces]);
  const key = !!legend?.length && !shown && (
    <ul className="hd-legend">
      {legend.map((l) => (
        <li key={l.tone}>
          <i data-hue={l.tone} aria-hidden />
          {l.name}
        </li>
      ))}
    </ul>
  );
  return (
    <figure className="hd-map hd-block" aria-labelledby={id}>
      <figcaption>
        <strong id={id}>{title}</strong>
        {table && !inside && (
          <Button variant="quiet" onClick={() => setTable(!asTable)}>
            {asTable ? t.showChart : t.showTable}
          </Button>
        )}
      </figcaption>
      <div ref={box} className="hd-map-room">
        {!pieces.length ? (
          <p className="hd-empty">{t.nothing}</p>
        ) : shown ? (
          table
        ) : small ? (
          <Tree {...{ columns, pieces, ties, open, onOpen, detail }} />
        ) : (
          <Drawing {...{ title, columns, pieces, ties, open, onOpen, height }} width={room.w} />
        )}
      </div>
      {key}
      {note && <p className="hd-note">{note}</p>}
      {!(small && open && !shown) && detail}
    </figure>
  );
}
function Piece({
  of,
  on,
  dim,
  end,
  style,
  onOpen,
  onSeen,
}: {
  of: MapPiece;
  on: boolean;
  dim?: boolean;
  end: boolean;
  style?: CSSProperties;
  onOpen: (id: string) => void;
  onSeen?: (id: string | null) => void;
}) {
  return (
    <button
      type="button"
      className="hd-piece"
      data-hue={of.tone ?? "neutral"}
      data-end={end || undefined}
      data-holds={of.holds || undefined}
      data-worst={of.worst || undefined}
      data-dim={dim || undefined}
      aria-pressed={on}
      style={style}
      onClick={() => onOpen(of.id)}
      onPointerEnter={() => onSeen?.(of.id)}
      onPointerLeave={() => onSeen?.(null)}
      onFocus={() => onSeen?.(of.id)}
      onBlur={() => onSeen?.(null)}
    >
      {of.face}
    </button>
  );
}
type Shown = Pick<LinkMapProps, "columns" | "pieces" | "ties" | "open" | "onOpen">;
function Drawing({
  title,
  columns,
  pieces,
  ties,
  open,
  onOpen,
  height,
  width,
}: Shown & { title: string; height: number; width: number }) {
  const { dir, wider } = useHadi(),
    { boxes, xs, wide, w, h } = useMemo(
      () => place(columns, pieces, ties, { w: width, h: height }, wider),
      [columns, pieces, ties, width, height, wider],
    ),
    [over, setOver] = useState<string | null>(null),
    at = over ?? open,
    lit = useMemo(() => (at && boxes.has(at) ? joined(at, ties) : null), [at, ties, boxes]);
  /** Every line with its way. What ends at one piece spreads along its edge, in the order in which it comes; what holds the end lies on top. */
  const drawn = useMemo(() => {
    const worst = new Set(pieces.filter((p) => p.worst).map((p) => p.id)),
      into = new Map<string, { i: number; y: number }[]>(),
      ends = new Map<number, number>();
    ties.forEach((e, i) => {
      if (!into.has(e.to)) into.set(e.to, []);
      into.get(e.to)!.push({ i, y: boxes.get(e.from)!.y });
    });
    for (const of of into.values())
      of.sort((a, b) => a.y - b.y).forEach(({ i }, k) =>
        ends.set(i, of.length === 1 ? 0.5 : 0.2 + (0.6 * k) / (of.length - 1)),
      );
    return ties
      .map((e, i) => ({
        ...e,
        i,
        worst: !!e.holds && worst.has(e.from) && worst.has(e.to),
        way: wayOf(boxes.get(e.from)!, boxes.get(e.to)!, ends.get(i)!, [...boxes.values()]),
      }))
      .sort((a, b) => Number(!!a.holds) - Number(!!b.holds) || Number(a.worst) - Number(b.worst));
  }, [pieces, ties, boxes]);
  return (
    <div className="hd-map-drawn" role="group" aria-label={title} style={{ inlineSize: w, blockSize: h }}>
      {columns.map((c, i) => (
        <span key={i} className="hd-map-head" style={{ insetInlineStart: xs[i], inlineSize: wide[i] }}>
          {c.name}
        </span>
      ))}
      <svg
        width={w}
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        aria-hidden
        data-at={lit ? "" : undefined}
        style={dir === "rtl" ? { transform: "scaleX(-1)" } : undefined}
      >
        {drawn.map(({ i, from, to, tone, holds, moves, worst, way }) => (
          <g
            key={i}
            data-hue={tone ?? "neutral"}
            data-holds={holds || undefined}
            data-worst={worst || undefined}
            data-lit={(lit?.has(from) && lit.has(to)) || undefined}
          >
            {worst && <path d={way} className="hd-tie-glow" />}
            <path d={way} className="hd-tie" />
            {moves && !holds && <path d={way} className="hd-tie-moves" />}
          </g>
        ))}
      </svg>
      {pieces.map((p) => {
        const b = boxes.get(p.id)!;
        return (
          <Piece
            key={p.id}
            of={p}
            on={open === p.id}
            dim={!!lit && !lit.has(p.id)}
            end={p.column === columns.length - 1}
            onOpen={onOpen}
            onSeen={setOver}
            style={{ insetInlineStart: b.x, insetBlockStart: b.y, inlineSize: b.w, blockSize: b.h }}
          />
        );
      })}
    </div>
  );
}
/** From the end down: what it needs, and under each who gives it. What is asked for twice stands twice. */
function Tree({ columns, pieces, ties, open, onOpen, detail }: Shown & { detail?: ReactNode }) {
  const of = new Map(pieces.map((p, turn) => [p.id, { p, turn }])),
    from = new Set(ties.map((e) => e.from)),
    said = new Set<string>();
  const branch = (id: string, been: string[]): ReactNode => {
    const { p } = of.get(id)!,
      first = !said.has(id),
      // Data can tie pieces in a ring.
      below = been.includes(id)
        ? []
        : ties
            .filter((e) => e.to === id)
            .sort((a, b) => Number(!!b.holds) - Number(!!a.holds) || of.get(a.from)!.turn - of.get(b.from)!.turn);
    said.add(id);
    return (
      <li key={id} data-hue={p.tone ?? "neutral"} data-holds={p.holds || undefined}>
        <Piece of={p} on={open === id} end={p.column === columns.length - 1} onOpen={onOpen} />
        {open === id && first && detail}
        {below.length > 0 && <ul>{below.map((e) => branch(e.from, [...been, id]))}</ul>}
      </li>
    );
  };
  const roots = pieces.filter((p) => p.column === columns.length - 1 || !from.has(p.id));
  return <ul className="hd-map-tree">{roots.map((p) => branch(p.id, []))}</ul>;
}
