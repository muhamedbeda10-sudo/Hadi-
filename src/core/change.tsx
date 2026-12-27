import { UNKNOWN } from "../foundation/format";
import { useHadi } from "../foundation/provider";

export interface BeforeAfterProps {
  /** What was changed: "Days to deliver". */
  label: string;
  /** Null: not known, which is not 0. Under 0 there is no bar, only the figure. */
  before: number | null;
  after: number | null;
  unit?: string;
  /** Which way is better. Left out, the difference says neither good nor bad. */
  better?: "more" | "less";
  /** What the two bars are called. Default: "Before" and "After". */
  names?: [before: string, after: string];
}
/** Not known is not 0: an empty one, or words that are no figure. */
const known = (v: unknown) => (v == null || String(v).trim() === "" || Number.isNaN(Number(v)) ? null : Number(v));
/** One figure at two moments, or in two plans: a bar for each on the same scale, and the difference in words. */
export function BeforeAfter({ label, unit, better, names, ...of }: BeforeAfterProps) {
  const { t, format } = useHadi(),
    before = known(of.before),
    after = known(of.after),
    most = Math.max(before ?? 0, after ?? 0),
    apart = before === null || after === null ? null : after - before,
    // What is told is what is written: 0.1 + 0.2 and 0.3 are the same.
    same =
      apart !== null &&
      (format.number(before) === format.number(after) || format.number(Math.abs(apart)) === format.number(0)),
    by = same ? 0 : apart,
    tone = !by || !better ? undefined : by > 0 === (better === "more") ? "success" : "danger";
  const nothing = format.number(0),
    long = (value: number) => ((same ? before! : value) / most) * 100;
  const line = (name: string, value: number | null, now: boolean) => (
    <div data-now={now || undefined}>
      <dt>{name}</dt>
      <dd>
        <span className="hd-change-track" aria-hidden>
          {value !== null && value > 0 && format.number(value) !== nothing && (
            <i style={{ inlineSize: `${long(value)}%` }} />
          )}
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
            {by === 0 ? (
              t.noChange
            ) : (
              <bdi dir="ltr">
                {by > 0 ? "+" : "−"}
                {format.number(Math.abs(by))}
              </bdi>
            )}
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
