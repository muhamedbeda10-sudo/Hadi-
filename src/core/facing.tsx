import { ArrowLeftRight, Check } from "lucide-react";
import type { ReactNode } from "react";
import { UNKNOWN } from "../foundation/format";
import { useHadi } from "../foundation/provider";
import { IconButton } from "./button";
import { Loading } from "./show";

export interface FacingSide {
  /** Read out for both columns. */ name: string;
  /** The chooser of this side: a `Combobox` with every other one of its kind. Left out: the name alone. */ pick?: ReactNode;
  state?: ReactNode;
  under?: ReactNode;
  /** The way to its own page. */ ways?: ReactNode;
}
export interface FacingFact {
  name: string;
  /** In words, or a figure. Null: it is not known. A fact that neither of them has is left out. */
  a: ReactNode;
  b: ReactNode;
  /** The figures behind the words, where both are counted in one unit: two bars are drawn on one scale. */
  n?: [number | null, number | null];
  /** Which figure is the good one. Left out: neither, and nothing is ticked. */
  better?: "less" | "more";
}
const none = (x: ReactNode) => x === null || x === undefined || x === "" || x === UNKNOWN;

/** Two of a kind held against each other: both names on top, what comes of it in one sentence, and under it each fact with its name in the middle and a figure on both sides. The better figure is ticked where one is better. */
export function Facing({
  label,
  a,
  b,
  onSwap,
  hints,
  verdict,
  facts,
  note,
}: {
  label: string;
  a: FacingSide;
  b: FacingSide;
  onSwap?: () => void;
  /** Others that are worth holding against the first one, as small buttons with their reason. */
  hints?: ReactNode;
  /** What comes of it: “The first can start 6 days earlier, and waits for one answer less.” Null while it is read. */
  verdict: string | null;
  /** Null while they are read: the two names stay where they are. */
  facts: FacingFact[] | null;
  note?: ReactNode;
}) {
  const { t } = useHadi();
  const head = (of: FacingSide, side: "a" | "b") => (
    <div className="hd-facing-head" data-side={side}>
      {of.pick ?? <strong>{of.name}</strong>}
      {of.state && <span className="hd-facing-state">{of.state}</span>}
      {of.under && <span className="hd-note">{of.under}</span>}
      {of.ways && <span className="hd-facing-state">{of.ways}</span>}
    </div>
  );
  return (
    <section
      className="hd-facing hd-block"
      data-picks={a.pick || b.pick ? true : undefined}
      aria-label={`${label}: ${a.name}${t.comma}${b.name}`}
    >
      <div className="hd-facing-heads">
        {head(a, "a")}
        {onSwap ? <IconButton variant="quiet" label={t.swap} icon={<ArrowLeftRight />} onClick={onSwap} /> : <span />}
        {head(b, "b")}
      </div>
      {hints && <div className="hd-facing-hints">{hints}</div>}
      <p className="hd-facing-verdict" aria-live="polite">
        {verdict ?? "…"}
      </p>
      {note && <p className="hd-note">{note}</p>}
      {!facts ? (
        <Loading rows={8} />
      ) : (
        <table className="hd-facing-facts">
          <caption className="hd-sr">{`${label}: ${a.name}${t.comma}${b.name}`}</caption>
          <colgroup>
            <col />
            <col className="hd-facing-names" />
            <col />
          </colgroup>
          <thead className="hd-sr">
            <tr>
              <th scope="col">{a.name}</th>
              <td />
              <th scope="col">{b.name}</th>
            </tr>
          </thead>
          <tbody>
            {facts
              .filter((f) => !none(f.a) || !none(f.b))
              .map((f) => (
                <Fact key={f.name} of={f} />
              ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
function Fact({ of }: { of: FacingFact }) {
  const { t } = useHadi(),
    x = of.n?.[0] ?? null,
    y = of.n?.[1] ?? null,
    known = x !== null && y !== null,
    better = known && of.better && x !== y ? (x < y === (of.better === "less") ? "a" : "b") : null,
    // One scale, and only for figures on one side of zero.
    bars = known && (x !== 0 || y !== 0) && x * y >= 0,
    share = (n: number | null) => (bars ? (100 * Math.abs(n!)) / Math.max(Math.abs(x), Math.abs(y)) : 0);
  const cell = (side: "a" | "b") => {
    const said = side === "a" ? of.a : of.b;
    return (
      <td data-side={side} data-better={better === side || undefined}>
        <span className="hd-facing-value">
          {bars && (
            <span className="hd-facing-bar" aria-hidden>
              <i style={{ inlineSize: `${share(side === "a" ? x : y)}%` }} />
            </span>
          )}
          <span className="hd-facing-said">
            {none(said) ? UNKNOWN : said}
            {better === side && (
              <>
                <Check aria-hidden />
                <span className="hd-sr">
                  {t.comma}
                  {t.better}
                </span>
              </>
            )}
          </span>
        </span>
      </td>
    );
  };
  return (
    <tr>
      {cell("a")}
      <th scope="row">{of.name}</th>
      {cell("b")}
    </tr>
  );
}
