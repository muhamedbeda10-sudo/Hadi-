import { type ReactNode, useId, useState } from "react";
import { cx, useWidth } from "../foundation/hooks";
import { type Tone, useHadi } from "../foundation/provider";
import { Button } from "./button";

export interface Series { name: string; values: (number | null)[]; /** A state colour, or one of six neutral hues in order. */ tone?: Tone }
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
  onOpen?: (label: string, series: string) => void;
  note?: ReactNode;
}
const nice = (max: number) => { if (max <= 0) return 1; const p = 10 ** Math.floor(Math.log10(max)), n = max / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; };
/** Bars, stacked bars or lines with an axis, a value on hover and by keyboard, and the same numbers as a table. */
export function Chart({ title, labels, series, kind = "bars", unit, target, height = 220, onOpen, note }: ChartProps) {
  const { format, t, dir } = useHadi();
  const [table, setTable] = useState(false), [at, setAt] = useState<number | null>(null), id = useId(), [plot, W] = useWidth(600, table);
  const all = kind === "stacked" ? labels.map((_, i) => series.reduce((s, x) => s + Math.max(0, x.values[i] ?? 0), 0)) : series.flatMap((s) => s.values.map((v) => v ?? 0));
  const low = Math.min(0, ...all), high = Math.max(0, target?.value ?? 0, ...all), every5 = nice((high - low) / 5), floor = Math.floor(low / every5) * every5, top = Math.max(every5, Math.ceil(high / every5) * every5);
  const H = height, L = 44, B = 26, T = 8, w = W - L, y = (v: number) => T + (1 - (v - floor) / (top - floor)) * (H - B - T);
  const step = w / Math.max(1, labels.length), side = (n: number) => (dir === "rtl" ? W - n : n), mid = (i: number) => side(L + step * (i + 0.5)), every = Math.ceil(labels.length / Math.max(1, Math.floor(w / 52)));
  const ticks = Array.from({ length: Math.round((top - floor) / every5) + 1 }, (_, i) => floor + every5 * i), group = Math.min(step * 0.72, 64 * (kind === "bars" ? series.length : 1)), bar = kind === "bars" ? group / series.length : group;
  const hue = (s: Series, i: number) => s.tone ?? String(i % 6), words = (i: number) => `${labels[i]}: ${series.map((s) => `${s.name} ${format.number(s.values[i])}${unit ? ` ${unit}` : ""}`).join(t.comma)}`;
  return (
    <figure className="hd-chart hd-block" aria-labelledby={id}>
      <figcaption><strong id={id}>{title}</strong><Button variant="quiet" onClick={() => setTable(!table)}>{table ? t.showChart : t.showTable}</Button></figcaption>
      {series.length > 1 && <ul className="hd-legend">{series.map((s, i) => <li key={s.name}><i data-hue={hue(s, i)} aria-hidden />{s.name}</li>)}</ul>}
      {table ? <div className="hd-scroll" tabIndex={0} role="region" aria-label={title}><table className="hd-table hd-table-auto"><thead><tr><th scope="col" />{series.map((s) => <th key={s.name} scope="col" data-kind="number">{s.name}</th>)}</tr></thead><tbody>{labels.map((l, i) => <tr key={l}><th scope="row">{l}</th>{series.map((s) => <td key={s.name} data-kind="number">{format.number(s.values[i])}</td>)}</tr>)}</tbody></table></div> : (
        <div className="hd-plot" ref={plot} onPointerLeave={() => setAt(null)}>
          <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={title} direction="ltr">
            {ticks.map((v) => <g key={v}><line x1={side(L)} x2={side(W)} y1={y(v)} y2={y(v)} className={v === 0 ? "hd-axis" : "hd-grid"} /><text x={side(L - 8)} y={y(v) + 4} textAnchor={dir === "rtl" ? "start" : "end"}>{format.number(v)}</text></g>)}
            {kind === "line" ? series.map((s, k) => <g key={s.name} data-hue={hue(s, k)}><path className="hd-line" d={path(s.values, mid, y)} />{s.values.map((v, i) => v !== null && <circle key={i} cx={mid(i)} cy={y(v)} r={at === i ? 5 : 3} />)}</g>)
              : labels.map((_, i) => { let up = 0; return <g key={i}>{series.map((s, k) => { const v = s.values[i]; if (v === null || v === undefined || v === 0) return null; const base = kind === "stacked" ? up : 0; if (kind === "stacked") up += v; const a = y(Math.max(base, base + v)), b = y(Math.min(base, base + v)); const x = kind === "stacked" ? mid(i) - bar / 2 : mid(i) - group / 2 + bar * (dir === "rtl" ? series.length - 1 - k : k); return <rect key={s.name} data-hue={hue(s, k)} x={x + (kind === "bars" ? 1 : 0)} y={a} width={Math.max(1, bar - (kind === "bars" ? 2 : 0))} height={Math.max(1, b - a - (kind === "stacked" ? 1 : 0))} />; })}</g>; })}
            {target && <g className="hd-target"><line x1={side(L)} x2={side(W)} y1={y(target.value)} y2={y(target.value)} /><text x={side(W - 4)} y={y(target.value) - 5} textAnchor={dir === "rtl" ? "start" : "end"}>{target.label} {format.number(target.value)}</text></g>}
            {labels.map((l, i) => i % every === 0 && <text key={l} x={mid(i)} y={H - 7} textAnchor="middle">{l}</text>)}
            {labels.map((l, i) => <rect key={l} className="hd-hit" x={mid(i) - step / 2} y={0} width={step} height={H - B} tabIndex={0} role={onOpen ? "button" : "img"} aria-label={words(i)} onPointerEnter={() => setAt(i)} onFocus={() => setAt(i)} onBlur={() => setAt(null)} onClick={() => onOpen?.(l, series[0]!.name)} onKeyDown={(e) => { if (onOpen && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onOpen(l, series[0]!.name); } }} />)}
          </svg>
          {at !== null && <div className={cx("hd-tip hd-plot-tip")} aria-hidden style={{ left: `${(mid(at) / W) * 100}%` }}><b>{labels[at]}</b>{series.map((s, k) => <span key={s.name}><i data-hue={hue(s, k)} />{s.name} <b>{format.number(s.values[at])}</b> {unit}</span>)}</div>}
        </div>)}
      {note && <p className="hd-note">{note}</p>}
    </figure>
  );
}
function path(values: (number | null)[], x: (i: number) => number, y: (v: number) => number) { let d = "", pen = false; values.forEach((v, i) => { if (v === null) { pen = false; return; } d += `${pen ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`; pen = true; }); return d; }
