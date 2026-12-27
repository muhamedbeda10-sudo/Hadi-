import { UNKNOWN } from "../foundation/format";
import { useHadi } from "../foundation/provider";

export interface BeforeAfterProps {
  /** What was changed: "Days to deliver". */
  label: string;
  /** Null: not known, which is not 0. */
  before: number | null;
  after: number | null;
  unit?: string;
  /** Which way is better. Left out, the difference says neither good nor bad. */
  better?: "more" | "less";
  /** What the two bars are called. Default: "Before" and "After". */
  names?: [before: string, after: string];
}
/** One figure at two moments, or in two plans: a bar for each on the same scale, and the difference in words. */
export function BeforeAfter({ label, before, after, unit, better, names }: BeforeAfterProps) {
  const { t, format } = useHadi(),
    most = Math.max(before ?? 0, after ?? 0),
    by = before === null || after === null ? null : after - before,
    tone = !by || !better ? undefined : by > 0 === (better === "more") ? "success" : "danger";
  const line = (name: string, value: number | null, now: boolean) => (
    <div data-now={now || undefined}>
      <dt>{name}</dt>
      <dd>
        <span className="hd-change-track" aria-hidden>
          {value !== null && value > 0 && <i style={{ inlineSize: `${(value / most) * 100}%` }} />}
        </span>
        <b>{value === null ? UNKNOWN : format.number(value)}</b>
      </dd>
    </div>
  );
  return (
    <figure className="hd-change">
      <figcaption>
        <strong>{label}</strong>
        {unit && <small>{unit}</small>}
        {by !== null && (
          <b className="hd-change-by" data-tone={tone}>
            {by === 0 ? t.noChange : `${by > 0 ? "+" : "−"}${format.number(Math.abs(by))}`}
          </b>
        )}
      </figcaption>
      <dl>
        {line(names?.[0] ?? t.before, before, false)}
        {line(names?.[1] ?? t.after, after, true)}
      </dl>
    </figure>
  );
}
