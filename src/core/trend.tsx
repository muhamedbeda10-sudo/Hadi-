import type { CSSProperties, ReactNode } from "react";
import { useHadi } from "../foundation/provider";
import { type Hue, hueOf } from "./hue";

/** The way a figure went, as a small line in a cell or beside the figure. No axis: the figure itself stands next to it, and a chart says the rest. */
export function Spark({
  values,
  label,
  limit,
}: {
  /** The oldest first. Null is a gap. */
  values: (number | null)[];
  /** What it shows, for a reader: "Scrap, last 8 weeks". */
  label: string;
  /** A plan or a limit, drawn as a dashed line. */
  limit?: number;
}) {
  const { format, t } = useHadi();
  const known = values.filter((v): v is number => v !== null);
  if (!known.length) return <span className="hd-muted">—</span>;
  const all = limit === undefined ? known : [...known, limit],
    min = Math.min(...all),
    span = Math.max(...all) - min || 1;
  const x = (i: number) => 3 + (i / Math.max(1, values.length - 1)) * 90,
    y = (v: number) => (known.length > 1 || limit !== undefined ? 21 - ((v - min) / span) * 18 : 12);
  let line = "",
    gap = true;
  values.forEach((v, i) => {
    if (v === null) gap = true;
    else {
      line += `${gap ? "M" : "L"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`;
      gap = false;
    }
  });
  const last = values.findLastIndex((v) => v !== null);
  return (
    <svg
      className="hd-spark"
      viewBox="0 0 96 24"
      role="img"
      aria-label={
        known.length > 1
          ? `${label}: ${t.from} ${format.number(known[0])} ${t.to} ${format.number(known.at(-1))}`
          : `${label}: ${format.number(known[0])}`
      }
    >
      {limit !== undefined && <line x1="0" x2="96" y1={y(limit)} y2={y(limit)} />}
      <path d={line} />
      {/* A day with nothing known on either side has no line: it is a dot. */}
      {values.map(
        (v, i) =>
          v !== null &&
          i !== last &&
          (values[i - 1] ?? null) === null &&
          (values[i + 1] ?? null) === null && <circle key={i} cx={x(i)} cy={y(v)} r="1.5" />,
      )}
      <circle cx={x(last)} cy={y(values[last]!)} r="2.5" />
    </svg>
  );
}

/** So many of each, one mark for each: people who came, were absent or are on leave, orders that are late. For counts a person can take in, up to about forty; the figure stands beside it. What is in the colour of danger stands on its corner, so that it is told apart without the colour too. */
export function Tally({
  items,
  label,
  shape = "dot",
  figure,
}: {
  /** `hue` as in a table. `hollow` for who is not counted among the others, such as people on leave: a ring. */
  items: { label: string; count: number; hue?: Hue; hollow?: boolean }[];
  /** What is counted, for a reader: "Welding, who came". */
  label: string;
  /** `bar` is a short upright one, for things. */
  shape?: "dot" | "bar";
  /** The figure before the marks, such as how many came. */
  figure?: ReactNode;
}) {
  const { format, t } = useHadi();
  const known = items.map((i) => ({ ...i, count: Math.max(0, Math.floor(i.count) || 0) })).filter((i) => i.count);
  const all = known.reduce((n, i) => n + i.count, 0);
  if (!all) return figure === undefined ? <span className="hd-muted">—</span> : <span>{figure}</span>;
  const says = `${label}: ${known.map((i) => `${i.label} ${format.number(i.count)}`).join(t.comma)}`;
  // More than anybody counts, or a mistake in the data: in words.
  if (all > 120) return <span>{known.map((i) => `${i.label} ${format.number(i.count)}`).join(t.comma)}</span>;
  const marks = (
    <span className="hd-tally" role="img" aria-label={says} title={says} data-shape={shape}>
      {known.flatMap((i, k) =>
        Array.from({ length: i.count }, (_, j) => (
          <i key={`${k}.${j}`} data-hue={hueOf(i.hue)} data-hollow={i.hollow || undefined} />
        )),
      )}
    </span>
  );
  return figure === undefined ? (
    marks
  ) : (
    <span className="hd-tallied">
      <span>{figure}</span>
      {marks}
    </span>
  );
}

/** When or where it happens most: two sorts of thing against each other, darker where there is more, each cell with its figure. Stops by machine and hour, scrap by line and day. */
export function Heat({
  title,
  rows,
  columns,
  values,
  unit,
  tone = "warning",
  onOpen,
}: {
  /** The finding, as in `Chart`: "Night shift stops most between 2 and 4". */
  title: ReactNode;
  rows: string[];
  columns: string[];
  /** A row of figures for each row. Null is not known. */
  values: (number | null)[][];
  unit?: string;
  tone?: "warning" | "danger" | "info" | "success";
  onOpen?: (row: number, column: number) => void;
}) {
  const { format } = useHadi();
  const top = Math.max(1e-9, ...values.flat().map((v) => v ?? 0));
  return (
    <figure className="hd-heat" data-tone={tone}>
      <figcaption>
        <b>{title}</b>
        {unit && <span className="hd-note"> {unit}</span>}
      </figcaption>
      <div
        className="hd-scroll"
        tabIndex={0}
        role="region"
        aria-label={typeof title === "string" ? title : (unit ?? "")}
      >
        <table>
          <thead>
            <tr>
              <td />
              {columns.map((c) => (
                <th key={c} scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r}>
                <th scope="row">{r}</th>
                {columns.map((c, j) => {
                  const v = values[i]?.[j] ?? null,
                    share = v === null ? 0 : Math.max(0, v / top);
                  return (
                    <td
                      key={c}
                      style={{ "--share": `${Math.round(share * 62)}%` } as CSSProperties}
                      data-none={v === null || undefined}
                    >
                      {onOpen && v !== null ? (
                        <button
                          type="button"
                          aria-label={`${r}, ${c}: ${format.number(v)}`}
                          onClick={() => onOpen(i, j)}
                        >
                          {format.number(v)}
                        </button>
                      ) : (
                        format.number(v)
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}

/** What took one figure to the next: from last month to this one, from the plan to the actual, each cause as a step up or down. */
export function Bridge({
  title,
  from,
  steps,
  to,
  unit,
  better = "more",
}: {
  /** The finding: "Stops took 38 of the 52 lost units". */
  title: ReactNode;
  from: { label: string; value: number };
  /** Each cause with its sign. Together they are the whole of the difference: the rest is written as its own step. */
  steps: { label: string; value: number }[];
  to: { label: string; value: number };
  unit?: string;
  better?: "more" | "less";
}) {
  const { format, t } = useHadi();
  const round = (n: number) => Math.round(n * 1e6) / 1e6;
  const rest = round(to.value - from.value - steps.reduce((s, x) => s + x.value, 0));
  const all = rest === 0 ? steps : [...steps, { label: t.otherCauses, value: rest }];
  let at = from.value;
  const lines = all.map((s) => {
    const was = at;
    at = round(at + s.value);
    return { ...s, low: Math.min(was, at), high: Math.max(was, at) };
  });
  const min = Math.min(0, ...lines.map((l) => l.low), from.value, to.value),
    span = Math.max(from.value, to.value, ...lines.map((l) => l.high)) - min || 1;
  const pos = (low: number, high: number) => ({
    insetInlineStart: `${((low - min) / span) * 100}%`,
    inlineSize: `${Math.max(0.5, ((high - low) / span) * 100)}%`,
  });
  const whole = (x: { label: string; value: number }) => (
    <li data-whole>
      <span>{x.label}</span>
      <span className="hd-bridge-bar" aria-hidden>
        <i data-hue="ink" style={pos(Math.min(0, x.value), Math.max(0, x.value))} />
      </span>
      <b>{format.number(x.value)}</b>
    </li>
  );
  return (
    <figure className="hd-bridge">
      <figcaption>
        <b>{title}</b>
        {unit && <span className="hd-note"> {unit}</span>}
      </figcaption>
      <ul>
        {whole(from)}
        {lines.map((l) => {
          const good = l.value > 0 === (better === "more");
          return (
            <li key={l.label}>
              <span>{l.label}</span>
              <span className="hd-bridge-bar" aria-hidden>
                <i data-hue={l.value === 0 ? "ink" : good ? "success" : "danger"} style={pos(l.low, l.high)} />
              </span>
              <b data-tone={l.value === 0 ? undefined : good ? "success" : "danger"}>
                <bdi dir="ltr">
                  {l.value > 0 ? "+" : l.value < 0 ? "−" : ""}
                  {format.number(Math.abs(l.value))}
                </bdi>
              </b>
            </li>
          );
        })}
        {whole(to)}
      </ul>
    </figure>
  );
}
