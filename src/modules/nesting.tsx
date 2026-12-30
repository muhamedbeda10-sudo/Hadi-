import { type ReactNode, useMemo, useState } from "react";
import { bestOf } from "../core/best";
import { Badge, Figure, Figures } from "../core/show";
import { DataTable } from "../core/table";
import { useWidth } from "../foundation/hooks";
import { useHadi } from "../foundation/provider";
import type { Noun } from "../foundation/format";
import { type TableRest, useWords } from "./shared";

/** Millimetres from the sheet's first corner. Give `points` for a part that is not a rectangle. */
export interface NestedPart {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  points?: [number, number][];
  order?: string;
}
export interface Sheet {
  id: string;
  width: number;
  height: number;
  parts: NestedPart[];
  material?: string;
  quantity?: number;
}
const area = (p: NestedPart) =>
  p.points
    ? Math.abs(
        p.points.reduce((s, [x, y], i, a) => {
          const [u, v] = a[(i + 1) % a.length]!;
          return s + x * v - u * y;
        }, 0),
      ) / 2
    : p.width * p.height;
/** Share of the sheet that becomes parts, 0 to 1. Geometry only: kerf and clamps are the optimiser's work. */
export const used = (s: Sheet) =>
  s.width * s.height ? s.parts.reduce((n, p) => n + area(p), 0) / (s.width * s.height) : 0;
/** Parts that leave the sheet or lie over each other's box. An optimiser should give none. */
export function faults(s: Sheet): string[] {
  const out = new Set<string>();
  s.parts.forEach((a, i) => {
    if (a.x < 0 || a.y < 0 || a.x + a.width > s.width || a.y + a.height > s.height) out.add(a.id);
    s.parts.slice(i + 1).forEach((b) => {
      if (
        !a.points &&
        !b.points &&
        a.x < b.x + b.width &&
        b.x < a.x + a.width &&
        a.y < b.y + b.height &&
        b.y < a.y + a.height
      ) {
        out.add(a.id);
        out.add(b.id);
      }
    });
  });
  return [...out];
}

const W = {
  en: {
    sheet: "Sheet",
    used: "used",
    parts: "parts",
    scrap: "Scrap",
    result: "Result",
    sheets: "sheets",
    count: "Sheets",
    utilisation: "Used",
    weight: "Scrap, kg",
    cut: "Cut, m",
    time: "Time, min",
    best: "Best",
    results: "results",
    counted: { one: "result", other: "results" } as Noun,
    wrong: "outside the sheet or overlapping",
    mm: "mm",
  },
  ar: {
    sheet: "لوح",
    used: "مستخدم",
    parts: "قطعة",
    scrap: "الهالك",
    result: "النتيجة",
    sheets: "ألواح",
    count: "الألواح",
    utilisation: "الاستغلال",
    weight: "الهالك كجم",
    cut: "القص بالمتر",
    time: "الوقت بالدقيقة",
    best: "الأفضل",
    results: "نتيجة",
    counted: { one: "نتيجة", few: "نتائج", many: "نتيجة", other: "نتيجة" },
    wrong: "خارج اللوح أو متداخلة",
    mm: "مم",
  },
};
/** The middle of a part, and whether its name fits there at 13 pixels. */
const place = (p: NestedPart) =>
  (p.points
    ? [0, 1].map((k) => p.points!.reduce((n, q) => n + q[k]!, 0) / p.points!.length)
    : [p.x + p.width / 2, p.y + p.height / 2]) as [number, number];
const fits = (p: NestedPart, px: number) => {
  const part = p.points ? 0.45 : 0.92;
  return p.width * part > p.name.length * 8 * px && p.height * part > 16 * px;
};
/** A sheet to scale with its parts. Same part, same colour; a wrong place is marked. The drawing never mirrors. */
export function SheetLayout({
  sheet,
  onOpen,
  showNames = true,
}: {
  sheet: Sheet;
  onOpen?: (p: NestedPart) => void;
  showNames?: boolean;
}) {
  const w = useWords(W),
    { format, t } = useHadi(),
    [at, setAt] = useState<NestedPart | null>(null);
  const names = [...new Set(sheet.parts.map((p) => p.name))],
    bad = new Set(faults(sheet)),
    [box, wide] = useWidth(700),
    unit = Math.max(sheet.width, sheet.height) / 100,
    px = (sheet.width + unit) / wide;
  return (
    <figure className="hd-sheet">
      <figcaption className="hd-row">
        <b>
          {w.sheet} {sheet.id}
        </b>
        <span className="hd-muted">
          <bdi>
            {format.number(sheet.width)} × {format.number(sheet.height)} {w.mm}
          </bdi>
          {sheet.material && (
            <>
              {t.comma}
              <bdi>{sheet.material}</bdi>
            </>
          )}
          {sheet.quantity && sheet.quantity > 1 ? (
            <>
              {t.comma}
              {format.number(sheet.quantity)} {w.sheets}
            </>
          ) : null}
        </span>
        <span className="hd-end">
          <b>{format.percent(used(sheet))}</b> {w.used}
        </span>
      </figcaption>
      <div ref={box}>
        <svg
          viewBox={`${-unit / 2} ${-unit / 2} ${sheet.width + unit} ${sheet.height + unit}`}
          direction="ltr"
          role="group"
          aria-label={`${w.sheet} ${sheet.id}: ${sheet.parts.length} ${w.parts}`}
        >
          <defs>
            <pattern
              id={`scrap-${sheet.id}`}
              width={unit * 2}
              height={unit * 2}
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <line y2={unit * 2} className="hd-sheet-hatch" />
            </pattern>
          </defs>
          <rect width={sheet.width} height={sheet.height} fill={`url(#scrap-${sheet.id})`} className="hd-sheet-edge" />
          {sheet.parts.map((p) => (
            <g
              key={p.id}
              data-hue={bad.has(p.id) ? "danger" : String(names.indexOf(p.name) % 6)}
              className="hd-sheet-part"
              tabIndex={0}
              role={onOpen ? "button" : "img"}
              aria-label={`${p.name}${t.comma}${format.number(p.width)} × ${format.number(p.height)} ${w.mm}${p.order ? `${t.comma}${p.order}` : ""}${bad.has(p.id) ? `${t.comma}${w.wrong}` : ""}`}
              onClick={() => onOpen?.(p)}
              onKeyDown={(e) => {
                if (onOpen && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  onOpen(p);
                }
              }}
              onPointerEnter={() => setAt(p)}
              onPointerLeave={() => setAt(null)}
              onFocus={() => setAt(p)}
              onBlur={() => setAt(null)}
            >
              {p.points ? (
                <polygon points={p.points.map((q) => q.join(",")).join(" ")} />
              ) : (
                <rect x={p.x} y={p.y} width={p.width} height={p.height} />
              )}
              {showNames && fits(p, px) && (
                <text x={place(p)[0]} y={place(p)[1]} fontSize={13 * px} textAnchor="middle" dominantBaseline="central">
                  {p.name}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>
      <p className="hd-note" aria-hidden>
        {at
          ? `${at.name}${t.comma}${format.number(at.width)} × ${format.number(at.height)} ${w.mm}${at.order ? `${t.comma}${at.order}` : ""}`
          : `${format.number(sheet.parts.length)} ${w.parts}`}
      </p>
    </figure>
  );
}
export interface Bar {
  id: string;
  length: number;
  cuts: { name: string; length: number }[];
  quantity?: number;
}
/** Cuts along bars, pipes or coils. What is left at the end is scrap. */
export function CuttingPattern({ bars, label }: { bars: Bar[]; label: string }) {
  const w = useWords(W),
    { format, t } = useHadi(),
    top = Math.max(...bars.map((b) => b.length)),
    names = [...new Set(bars.flatMap((b) => b.cuts.map((c) => c.name)))];
  return (
    <ul className="hd-cuts" aria-label={label}>
      {bars.map((b) => {
        const left = b.length - b.cuts.reduce((s, c) => s + c.length, 0);
        return (
          <li key={b.id}>
            <div className="hd-row">
              <b>{b.id}</b>
              {b.quantity && b.quantity > 1 && <span>× {b.quantity}</span>}
              <span className="hd-end hd-muted">
                {w.scrap} {format.number(left)} {w.mm}
              </span>
            </div>
            <div
              className="hd-cutbar"
              dir="ltr"
              style={{ inlineSize: `${(b.length / top) * 100}%` }}
              role="img"
              aria-label={`${b.cuts.map((c) => `${c.name} ${format.number(c.length)}`).join(t.comma)}; ${w.scrap} ${format.number(left)} ${w.mm}`}
            >
              {b.cuts.map((c, i) => (
                <i key={i} data-hue={String(names.indexOf(c.name) % 6)} style={{ flexGrow: c.length }}>
                  <span className="hd-clip">{c.name}</span>
                </i>
              ))}
              {left > 0 && <i className="hd-cut-left" style={{ flexGrow: left }} />}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
export interface NestResult {
  id: string;
  name: string;
  sheets: number;
  used: number;
  scrapWeight?: number;
  cutMetres?: number;
  minutes?: number;
}
/** Results side by side. The best use of material is named; the choice stays with the planner. */
export function NestCompare({
  results,
  onChoose,
  ...rest
}: { results: NestResult[]; onChoose?: (r: NestResult) => ReactNode } & TableRest<NestResult>) {
  const w = useWords(W),
    { format } = useHadi(),
    best = useMemo(() => bestOf(results, (r) => r.used, "more"), [results]);
  return (
    <DataTable
      label={w.results}
      noun={w.counted}
      {...rest}
      rows={results}
      rowKey={(r) => r.id}
      columns={[
        {
          id: "name",
          header: w.result,
          value: (r) => r.name,
          width: 200,
          pinned: true,
          cell: (r) => (
            <span className="hd-row">
              {r.name}
              {best.has(r) && <Badge tone="success">{w.best}</Badge>}
            </span>
          ),
        },
        {
          id: "used",
          header: w.utilisation,
          value: (r) => r.used,
          kind: "number",
          filterable: false,
          cell: (r) => format.percent(r.used),
        },
        { id: "sheets", header: w.count, value: (r) => r.sheets, kind: "number" },
        { id: "scrap", header: w.weight, value: (r) => r.scrapWeight, kind: "number" },
        { id: "cut", header: w.cut, value: (r) => r.cutMetres, kind: "number" },
        { id: "time", header: w.time, value: (r) => r.minutes, kind: "number", width: 130 },
        ...(onChoose
          ? [
              {
                id: "go",
                header: "",
                value: () => null,
                cell: onChoose,
                sortable: false,
                filterable: false,
                width: 130,
              },
            ]
          : []),
      ]}
    />
  );
}
/** The totals of one result: use, sheets, scrap, cut and time. */
export function NestFigures({ result, onScrap }: { result: NestResult; onScrap?: () => void }) {
  const w = useWords(W),
    { format } = useHadi();
  return (
    <Figures label={result.name}>
      <Figure value={format.percent(result.used)} label={w.utilisation} />
      <Figure value={format.number(result.sheets)} label={w.count} />
      {result.scrapWeight !== undefined && (
        <Figure value={format.number(result.scrapWeight)} label={w.weight} onOpen={onScrap} />
      )}
      {result.cutMetres !== undefined && <Figure value={format.number(result.cutMetres)} label={w.cut} />}
      {result.minutes !== undefined && <Figure value={format.number(result.minutes)} label={w.time} />}
    </Figures>
  );
}
