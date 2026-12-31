import { type KeyboardEvent, type ReactNode, useContext, useId, useMemo, useRef, useState } from "react";
import type { Noun } from "../foundation/format";
import { useRoom } from "../foundation/hooks";
import { type Tone, useHadi } from "../foundation/provider";
import { Button } from "./button";
import { Side } from "./side";

export type RowId = string | number;
export interface FlowNode {
  id: string;
  /** From 0. */ column: number;
  name: string;
  /** What has to happen there, in a few words. Drawn in the last column, where there is room. */ under?: string;
  /** For the middle columns: where it stands is a state. */ tone?: Tone;
}
export interface FlowLink {
  from: string;
  to: string;
  /** The things that go along it, by their keys. Every figure and every width comes from them, so that the same order is the same in all columns. */
  rows: RowId[];
  tone?: Tone;
}
export interface FlowChartProps {
  /** Says the finding, not the topic. */
  title: string;
  /** The question of each column: “When they start”, “Where they stand”, “Who they wait for”. */
  columns: string[];
  nodes: FlowNode[];
  links: FlowLink[];
  /** What is counted. */
  noun: Noun;
  open?: string | null;
  /** Opens the rows behind a node. */
  onOpen: (id: string, rows: RowId[]) => void;
  /** Some of the things in another light: those that one answer would free. They lie green in every ribbon. */
  marked?: { rows: RowId[]; name: string };
  note?: ReactNode;
  height?: number;
}
/** The width of a node, the least room of its words, what stands between two, and the head over them. */
const BAR = 10,
  ROOM = 20,
  GAP = 7,
  HEAD = 30,
  /** What the words of the first and of the last column take. */ START = 176,
  END = 236,
  /** With less room the names do not stand beside each other: then it is a table. */ LEAST = 720;
interface Put extends FlowNode {
  rows: Set<RowId>;
  x: number;
  y: number;
  h: number;
  mid: number;
}
interface Drawn extends FlowLink {
  a: Put;
  b: Put;
  h: number;
  y0: number;
  y1: number;
}
const among = (of: ReadonlySet<RowId>, rows: Iterable<RowId>) => {
  let n = 0;
  for (const r of rows) if (of.has(r)) n++;
  return n;
};
/** After a whole word where one ends in it. */
const cut = (words: string, most: number) => {
  if (words.length <= most) return words;
  const part = words.slice(0, Math.max(1, most - 1)),
    end = words[part.length] === " " ? part.length : part.lastIndexOf(" ");
  return `${part.slice(0, end > 0 ? end : undefined).trimEnd()}…`;
};

/** Every thing has one height in all columns, so what flows keeps its thickness. */
function place(nodes: FlowNode[], links: FlowLink[], rowsOf: Map<string, Set<RowId>>, w: number, h: number) {
  const many = Math.max(...nodes.map((n) => n.column)) + 1,
    columns = Array.from({ length: many }, (_, c) => nodes.filter((n) => n.column === c)),
    free = h - HEAD - 4,
    size = (n: FlowNode) => rowsOf.get(n.id)!.size,
    slot = (n: FlowNode, scale: number) => Math.max(size(n) * scale, ROOM),
    tall = (scale: number) => Math.max(...columns.map((c) => c.reduce((sum, n) => sum + slot(n, scale) + GAP, -GAP)));
  // The least room of a name takes from the others, so the scale is looked for.
  let scale = 0,
    high = free / Math.max(1, ...columns.map((c) => c.reduce((sum, n) => sum + size(n), 0)));
  for (let i = 0; i < 30; i++) {
    const mid = (scale + high) / 2;
    if (tall(mid) > free) high = mid;
    else scale = mid;
  }
  const put = new Map<string, Put>();
  columns.forEach((c, column) => {
    const x =
        column === 0
          ? START
          : column === many - 1
            ? w - END - BAR
            : START + ((w - START - END) * column * 0.88) / (many - 1),
      used = c.reduce((sum, n) => sum + slot(n, scale), 0),
      gap = c.length > 1 ? Math.max(0, Math.min(40, (free - used) / (c.length - 1))) : 0;
    let y = HEAD;
    for (const n of c) {
      const room = slot(n, scale),
        its = Math.max(2, size(n) * scale);
      put.set(n.id, { ...n, rows: rowsOf.get(n.id)!, x, y: y + (room - its) / 2, h: its, mid: y + room / 2 });
      y += room + gap;
    }
  });
  const turn = new Map(nodes.map((n, i) => [n.id, i])),
    out = new Map<string, number>(),
    into = new Map<string, number>(),
    /** Where the next ribbon begins at a node. */
    next = (of: Map<string, number>, n: Put, its: number) => {
      const taken = of.get(n.id) ?? 0;
      of.set(n.id, taken + its);
      return n.y + taken;
    },
    by = (one: "from" | "to", two: "from" | "to") => (r: FlowLink, s: FlowLink) =>
      turn.get(r[one])! - turn.get(s[one])! || turn.get(r[two])! - turn.get(s[two])!;
  const ribbons = links
    .filter((r) => r.rows.length && put.has(r.from) && put.has(r.to))
    .sort(by("from", "to"))
    .map((r): Drawn => {
      const a = put.get(r.from)!,
        b = put.get(r.to)!,
        its = Math.max(1, r.rows.length * scale);
      return { ...r, a, b, h: its, y0: next(out, a, its), y1: 0 };
    });
  for (const r of [...ribbons].sort(by("to", "from"))) r.y1 = next(into, r.b, r.h);
  return { put: [...put.values()], ribbons, many };
}
const band = (x0: number, y0: number, x1: number, y1: number, h: number) => {
  const m = (x0 + x1) / 2;
  return `M${x0} ${y0}C${m} ${y0} ${m} ${y1} ${x1} ${y1}V${y1 + h}C${m} ${y1 + h} ${m} ${y0 + h} ${x0} ${y0 + h}Z`;
};

/** Where things stand and whom they wait for: two to four columns of names, and between them a ribbon as thick as what goes along it. Pointing at a name lights its own things in every column, a press opens them. With little room it is a table. */
export function FlowChart(props: FlowChartProps) {
  const { title, columns, nodes: given, links, noun, open, onOpen, marked, note, height = 520 } = props,
    { format, t, dir } = useHadi(),
    rtl = dir === "rtl",
    id = useId(),
    box = useRef<HTMLDivElement>(null),
    room = useRoom(box, { w: 1000, h: height }),
    { inside } = useContext(Side),
    [asTable, setTable] = useState(false),
    [over, setOver] = useState<string | null>(null),
    tight = room.w < LEAST,
    table = asTable || tight;
  const rowsOf = useMemo(() => {
      const of = new Map(given.map((n) => [n.id, new Set<RowId>()]));
      for (const l of links) for (const end of [l.from, l.to]) for (const r of l.rows) of.get(end)?.add(r);
      return of;
    }, [given, links]),
    nodes = useMemo(() => given.filter((n) => rowsOf.get(n.id)!.size), [given, rowsOf]);
  // Never lower than its names one under the other, or the last ones would be cut off.
  const most = Math.max(1, ...columns.map((_, c) => nodes.filter((n) => n.column === c).length)),
    w = room.w,
    h = Math.max(height, HEAD + 4 + most * (ROOM + GAP));
  const { put, ribbons, many } = useMemo(
    () => (nodes.length ? place(nodes, links, rowsOf, w, h) : { put: [], ribbons: [], many: 0 }),
    [nodes, links, rowsOf, w, h],
  );
  const at = put.find((n) => n.id === (over ?? open)),
    light = useMemo(() => new Set(marked?.rows), [marked]),
    side = (x: number, its = 0) => (rtl ? w - x - its : x);
  const press = (e: KeyboardEvent, n: Put) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    onOpen(n.id, [...n.rows]);
  };
  const shape = (r: Drawn, share: number) => {
    const its = Math.max(1, r.h * share);
    return band(side(r.a.x + BAR), r.y0, side(r.b.x), r.y1, its);
  };
  return (
    <figure className="hd-river hd-block" aria-labelledby={id}>
      <figcaption>
        <strong id={id}>{title}</strong>
        {!tight && !inside && (
          <Button variant="quiet" onClick={() => setTable(!asTable)}>
            {table ? t.showChart : t.showTable}
          </Button>
        )}
      </figcaption>
      <div ref={box} className="hd-river-room">
        {!nodes.length ? (
          <p className="hd-empty">{t.nothing}</p>
        ) : table ? (
          <Matrix {...{ nodes, rowsOf, columns, noun, onOpen, title }} marked={marked && { ...marked, light }} />
        ) : (
          <svg
            width={w}
            height={h}
            viewBox={`0 0 ${w} ${h}`}
            role="group"
            aria-label={title}
            direction={dir}
            onPointerLeave={() => setOver(null)}
          >
            {columns.map((name, c) => {
              const n = put.find((p) => p.column === c);
              return (
                n && (
                  <text key={name} className="hd-river-says" x={side(c ? n.x : 0)} y={12} textAnchor="start">
                    {name}
                  </text>
                )
              );
            })}
            <g className="hd-ribbons" data-at={at ? "" : undefined}>
              {ribbons.map((r) => {
                const mine = at ? among(at.rows, r.rows) / r.rows.length : 0,
                  lit = light.size ? among(light, r.rows) / r.rows.length : 0;
                return (
                  <g
                    key={`${r.from}>${r.to}`}
                    data-hue={r.tone ?? r.b.tone ?? r.a.tone ?? "neutral"}
                    onPointerEnter={() => setOver(r.b.column === many - 1 ? r.to : r.from)}
                  >
                    <path d={shape(r, 1)} />
                    {mine > 0 && <path d={shape(r, mine)} data-lit />}
                    {lit > 0 && <path d={shape(r, lit)} data-marked />}
                  </g>
                );
              })}
            </g>
            {put.map((n) => {
              const count = n.rows.size,
                lit = light.size ? among(light, n.rows) / count : 0,
                first = n.column === 0,
                ends = n.column === many - 1,
                two = ends && n.under && n.h > 34,
                next = put.find((p) => p.column === n.column + 1)?.x ?? w,
                width = first ? START + BAR : ends ? END + BAR : Math.min(250, next - n.x - 12),
                name = cut(n.name, Math.floor((width - (first ? 52 : 56)) / 6.6)),
                number = (
                  <tspan key="n" className="hd-river-n">
                    {format.number(count)}
                  </tspan>
                );
              return (
                <g
                  key={n.id}
                  className="hd-node"
                  data-hue={n.tone ?? "neutral"}
                  data-open={open === n.id || undefined}
                  data-between={(!first && !ends) || undefined}
                  data-dim={(at && !among(at.rows, n.rows)) || undefined}
                  role="button"
                  tabIndex={0}
                  aria-label={[
                    first ? `${n.name} ${format.number(count)}` : `${format.number(count)} ${n.name}`,
                    n.under,
                  ]
                    .filter(Boolean)
                    .join(". ")}
                  aria-pressed={open === n.id}
                  onPointerEnter={() => setOver(n.id)}
                  onFocus={() => setOver(n.id)}
                  onBlur={() => setOver(null)}
                  onClick={() => onOpen(n.id, [...n.rows])}
                  onKeyDown={(e) => press(e, n)}
                >
                  <title>{[`${n.name}: ${format.count(count, noun)}`, n.under].filter(Boolean).join(". ")}</title>
                  <rect
                    className="hd-node-hit"
                    x={side(first ? 0 : n.x - 4, width)}
                    y={n.mid - Math.max(ROOM, n.h) / 2}
                    width={width}
                    height={Math.max(ROOM, n.h)}
                    rx={6}
                  />
                  <rect className="hd-node-bar" x={side(n.x, BAR)} y={n.y} width={BAR} height={n.h} rx={2} />
                  {lit > 0 && !first && (
                    <rect
                      className="hd-node-bar"
                      data-marked
                      x={side(n.x, BAR)}
                      y={n.y}
                      width={BAR}
                      height={Math.max(1, n.h * lit)}
                      rx={2}
                    />
                  )}
                  <text
                    x={side(first ? n.x - 10 : n.x + BAR + 9)}
                    y={n.mid - (two ? 8 : 0)}
                    textAnchor={first ? "end" : "start"}
                    dominantBaseline="central"
                    data-halo={(!first && !ends) || undefined}
                  >
                    {first ? [name, "  ", number] : [number, "  ", name]}
                  </text>
                  {/* Without it a reader would run the two together. */ " "}
                  {two && (
                    <text
                      x={side(n.x + BAR + 9)}
                      y={n.mid + 9}
                      textAnchor="start"
                      dominantBaseline="central"
                      className="hd-river-says"
                    >
                      {cut(n.under!, 34)}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        )}
      </div>
      {marked && marked.rows.length > 0 && !table && (
        <ul className="hd-legend">
          <li>
            <i data-hue="success" aria-hidden />
            {marked.name}
          </li>
        </ul>
      )}
      {note && <p className="hd-note">{note}</p>}
    </figure>
  );
}

/** The same figures as a table: each name of the other columns, by the names of the middle one. */
function Matrix({
  nodes,
  rowsOf,
  columns,
  noun,
  onOpen,
  title,
  marked,
}: Pick<FlowChartProps, "nodes" | "columns" | "noun" | "onOpen" | "title"> & {
  rowsOf: Map<string, Set<RowId>>;
  marked?: { name: string; light: ReadonlySet<RowId> };
}) {
  const { format, t } = useHadi(),
    base = Math.floor(columns.length / 2),
    across = nodes.filter((n) => n.column === base),
    others = columns.map((name, c) => ({ name, c })).filter(({ c }) => c !== base),
    rows = (n: FlowNode) => rowsOf.get(n.id)!;
  return (
    <div className="hd-scroll" tabIndex={0} role="region" aria-label={title}>
      <table className="hd-table hd-table-auto">
        <thead>
          <tr>
            <th scope="col">
              <span className="hd-sr">{columns[base]}</span>
            </th>
            {across.map((n) => (
              <th key={n.id} scope="col" data-kind="number">
                {n.name}
              </th>
            ))}
            {marked && marked.light.size > 0 && (
              <th scope="col" data-kind="number">
                {marked.name}
              </th>
            )}
            <th scope="col" data-kind="number">
              {t.total}
            </th>
          </tr>
        </thead>
        {others.map(({ name, c }) => (
          <tbody key={c}>
            <tr className="hd-group">
              <th scope="rowgroup" colSpan={across.length + 2 + (marked?.light.size ? 1 : 0)}>
                {name}
              </th>
            </tr>
            {nodes
              .filter((n) => n.column === c)
              .map((n) => (
                <tr key={n.id}>
                  <th scope="row">
                    <button type="button" className="hd-open" onClick={() => onOpen(n.id, [...rows(n)])}>
                      {n.name}
                      <span className="hd-sr"> {format.count(rows(n).size, noun)}</span>
                    </button>
                  </th>
                  {across.map((b) => (
                    <td key={b.id} data-kind="number">
                      {format.number(among(rows(n), rows(b)))}
                    </td>
                  ))}
                  {marked && marked.light.size > 0 && (
                    <td data-kind="number">{format.number(among(marked.light, rows(n)))}</td>
                  )}
                  <td data-kind="number">
                    <b>{format.number(rows(n).size)}</b>
                  </td>
                </tr>
              ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}
