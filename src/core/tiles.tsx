import { type CSSProperties, type ReactNode, useId } from "react";
import { Link, type Tone, useHadi, useWords } from "../foundation/provider";
import { TILES } from "../words/tiles";
import { Figure, type FigureProps } from "./show";

/** Cards of different sizes at the top of a page, one for each thing that wants a decision, the most pressing first. Three beside each other where there is room, two on a narrower page, one under the other on a phone. */
export function Tiles({
  label,
  children,
}: {
  /** Names them for a screen reader: "Decide first". */ label: string;
  children: ReactNode;
}) {
  return (
    <div className="hd-tiles" role="group" aria-label={label}>
      <div>{children}</div>
    </div>
  );
}
export interface TileProps {
  /** The finding, as a sentence with its figure: "18 orders are late". */
  title: ReactNode;
  /** One quiet line under it: "The oldest 49 days". */
  note?: ReactNode;
  /** `tall` takes two rows, for the most pressing one, and `wide` two columns. Where there is no room for it, it is as the others. */
  size?: "usual" | "tall" | "wide";
  /** `Sign` of what it is about. It stands large beside `figure`, else small at the foot. */
  sign?: ReactNode;
  /** One figure to read from a step away. Only the figure takes the colour: `danger` for late, `warning` for what waits. */
  figure?: {
    value: ReactNode;
    label: ReactNode;
    tone?: Tone;
    href?: string;
    onOpen?: () => void;
    about?: FigureProps["about"];
  };
  /** One drawing: `LyingBars`, `Gauges`, `Slots`, `Spark`, `Parts`. */
  children?: ReactNode;
  /** Words at the foot: who to call, what holds it. */
  foot?: ReactNode;
  /** One button, to where it is answered. `variant="main"` for the first card alone. */
  action?: ReactNode;
  level?: 2 | 3;
}
/** One card of `Tiles`: one problem, one drawing, one button. A soft light stands at its foot, in the application's own colour. */
export function Tile({ title, note, size = "usual", sign, figure, children, foot, action, level = 2 }: TileProps) {
  const H = `h${level}` as "h2",
    id = useId(),
    ends = foot || action || (sign && !figure);
  return (
    <section className="hd-tile" data-size={size} aria-labelledby={id}>
      <header>
        <H id={id}>{title}</H>
        {note && <p>{note}</p>}
      </header>
      {figure && (
        <div className="hd-tile-figure">
          {sign}
          <Figure {...figure} size="large" />
        </div>
      )}
      {children && <div className="hd-tile-drawn">{children}</div>}
      {ends && (
        <footer>
          {!figure && sign}
          {foot && <div>{foot}</div>}
          {action}
        </footer>
      )}
    </section>
  );
}

export interface GaugeItem {
  label: string;
  /** How far it has come. Null is not known: a dash, never 0. */
  done: number | null;
  /** The whole of it. Null when there is no plan. 100 when left out, so that `done` is a share. */
  of?: number | null;
  /** The colour a line of the factory has on every page, 1 to 5. Left out: the application's own colour. */
  hue?: 1 | 2 | 3 | 4 | 5;
  /** Where how far it has come is itself a state. */
  tone?: Tone;
  sign?: ReactNode;
  /** Under the name, a line or two: "Needs 75 a day", and in a colour what it makes. */
  note?: ReactNode;
  href?: string;
}
const HALF = "M8 50A42 42 0 0 1 92 50";
/** How far up to four things have come, each as half a ring with its share in the middle. Only in a `Tile`: to compare many, or to read by how much, it is `Against`. */
export function Gauges({ label, items }: { label: string; items: GaugeItem[] }) {
  const { format, t } = useHadi();
  return (
    <ul className="hd-gauges" aria-label={label}>
      {items.map(({ label: name, done, of = 100, hue, tone, sign, note, href }) => {
        const plan = of !== null && of > 0,
          share = done === null || !plan ? null : done / of,
          // Nearly finished is not finished, and begun is not nothing: neither in the figure nor in the ring, whose round ends reach a little further.
          open = share !== null && share > 0 && share < 1,
          said = open ? Math.min(0.999, Math.max(0.001, share)) : share,
          drawn = open ? Math.min(0.94, Math.max(0.01, share)) : Math.min(1, Math.max(0, share ?? 0));
        return (
          <li key={name}>
            <div className="hd-gauge">
              <svg viewBox="0 0 100 58" aria-hidden>
                <path d={HALF} />
                {drawn > 0 && (
                  <path
                    d={HALF}
                    pathLength={100}
                    data-hue={tone ?? hue ?? "0"}
                    strokeDasharray={`${(drawn * 100).toFixed(2)} 200`}
                  />
                )}
              </svg>
              <b>{format.percent(said)}</b>
            </div>
            {sign}
            <strong>{href ? <Link href={href}>{name}</Link> : name}</strong>
            {!plan && <small>{t.noPlan}</small>}
            {note && <small>{note}</small>}
          </li>
        );
      })}
    </ul>
  );
}

/** So many beside each other that the last row is full, where that can be: 24 stand in 3 rows of 8. */
const inRow = (n: number) =>
  n <= 6 ? 6 : n > 40 ? 12 : n <= 12 && n % 6 === 0 ? 6 : ([8, 7, 9, 10, 6].find((c) => n % c === 0) ?? 8);
/** One place for each thing that should be there, and an empty one where it is missing: the papers of a day, the machines that wrote in. Up to about 60. The words of the card name what is missing. */
export function Slots({
  label,
  items,
}: {
  /** What they are: "Papers of 26 December". */
  label: string;
  items: { /** Which one: a resting mouse and a screen reader get it. */ label: string; done: boolean }[];
}) {
  const { t } = useHadi(),
    { missing } = useWords(TILES);
  return (
    <ul className="hd-slots" aria-label={label} style={{ "--in-row": inRow(items.length) } as CSSProperties}>
      {items.map((i) => (
        <li key={i.label} title={i.label} data-missing={!i.done || undefined}>
          <span className="hd-sr">
            {i.label}
            {!i.done && `${t.comma}${missing}`}
          </span>
        </li>
      ))}
    </ul>
  );
}
