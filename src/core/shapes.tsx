import type { ReactNode } from "react";
import type { Noun } from "../foundation/format";
import { Link, type Tone, useHadi } from "../foundation/provider";

export interface Share {
  label: string;
  /** Null when it is not known: a dash, never 0. */ value: number | null;
  /** Where the part is a state. Else it has a hue of its own. */ tone?: Tone;
  href?: string;
  onOpen?: () => void;
}
function Way({ of, children }: { of: Share; children: ReactNode }) {
  if (of.href)
    return (
      <Link className="hd-share-way" href={of.href}>
        {children}
      </Link>
    );
  return of.onOpen ? (
    <button type="button" className="hd-share-way" onClick={of.onOpen}>
      {children}
    </button>
  ) : (
    <span className="hd-share-way">{children}</span>
  );
}

/** Bars that lie, longest first or in the order given: for long names, or for more things than stand beside each other. It moves inside its own room. */
export function LyingBars({ label, items, unit }: { label: string; items: Share[]; unit?: string }) {
  const { format } = useHadi(),
    most = Math.max(...items.map((i) => Math.abs(i.value ?? 0))) || 1;
  return (
    <ol className="hd-lying" aria-label={label} tabIndex={0}>
      {items.map((i, at) => (
        <li key={`${i.label} ${at}`}>
          <Way of={i}>
            <span title={i.label}>{i.label}</span>
            <span className="hd-lying-track" aria-hidden>
              <i
                data-hue={i.tone ?? ((i.value ?? 0) < 0 ? "danger" : "0")}
                data-none={!Number(i.value) || undefined}
                style={{ inlineSize: `${(100 * Math.abs(i.value ?? 0)) / most}%` }}
              />
            </span>
            <b>
              {format.number(i.value)}
              {unit && i.value !== null && ` ${unit}`}
            </b>
          </Way>
        </li>
      ))}
    </ol>
  );
}

/** So many parts have a hue of their own. What is left stands together. */
const APART = 5,
  OUT = 50,
  IN = 35;
const at = (turn: number, r: number) =>
  `${(50 + r * Math.sin(turn * 2 * Math.PI)).toFixed(3)} ${(50 - r * Math.cos(turn * 2 * Math.PI)).toFixed(3)}`;

/** The parts of a whole as a ring, the largest first, with the whole in the middle and each part in words beside it. For two to six parts: more of them are better as `LyingBars`. */
export function RingChart({
  label,
  items,
  noun,
}: {
  label: string;
  items: Share[];
  /** What is counted. */ noun?: Noun;
}) {
  const { format, t } = useHadi(),
    /** With a part that is not known, or one under zero, there is no whole to take shares of: the parts stand in words, and nothing is drawn. */
    whole = items.every((i) => i.value !== null && i.value >= 0),
    known = whole
      ? items.filter((i) => i.value! > 0).sort((a, b) => b.value! - a.value!)
      : [...items].sort((a, b) => (b.value ?? -Infinity) - (a.value ?? -Infinity)),
    named = known.some((i) => i.tone),
    apart = whole && known.length > APART + 1 && !named ? known.slice(0, APART) : known,
    rest = known.slice(apart.length).reduce((n, i) => n + i.value!, 0),
    all: Share[] = rest ? [...apart, { label: t.others, value: rest }] : apart,
    sum = whole ? all.reduce((n, i) => n + i.value!, 0) : null,
    hue = (i: Share, k: number) => i.tone ?? (rest && k === all.length - 1 ? "neutral" : String(k % 6));
  let turn = 0;
  const words = typeof noun === "string" || !noun ? noun : format.count(sum ?? 0, noun).replace(/^\S+\s/, "");
  return (
    <div className="hd-ringchart" role="group" aria-label={label} tabIndex={0}>
      <svg viewBox="-1 -1 102 102" aria-hidden>
        {!whole && (
          <circle
            data-hue="neutral"
            className="hd-ringchart-all"
            cx={50}
            cy={50}
            r={(OUT + IN) / 2}
            strokeWidth={OUT - IN}
            opacity={0.3}
          />
        )}
        {(sum === null ? [] : all).map((i, k) => {
          const a = turn,
            b = (turn += i.value! / sum!);
          // One part alone is a whole ring, and an arc cannot end where it begins.
          if (b - a > 0.9999)
            return (
              <circle
                key={k}
                data-hue={hue(i, k)}
                className="hd-ringchart-all"
                cx={50}
                cy={50}
                r={(OUT + IN) / 2}
                strokeWidth={OUT - IN}
              />
            );
          const far = b - a > 0.5 ? 1 : 0;
          return (
            <path
              key={k}
              data-hue={hue(i, k)}
              d={`M${at(a, OUT)}A${OUT} ${OUT} 0 ${far} 1 ${at(b, OUT)}L${at(b, IN)}A${IN} ${IN} 0 ${far} 0 ${at(a, IN)}Z`}
            >
              <title>{`${i.label}: ${format.number(i.value)}`}</title>
            </path>
          );
        })}
        <text x={50} y={words ? 50 : 55}>
          {format.number(sum)}
        </text>
        {words && (
          <text x={50} y={62} className="hd-ringchart-noun">
            {words}
          </text>
        )}
      </svg>
      <ul>
        {all.map((i, k) => (
          <li key={k}>
            <Way of={i}>
              <i data-hue={hue(i, k)} aria-hidden />
              <span title={i.label}>{i.label}</span>
              <b>{format.number(i.value)}</b>
              {sum !== null && <small>{format.percent(Math.round((100 * i.value!) / sum) / 100)}</small>}
            </Way>
          </li>
        ))}
      </ul>
    </div>
  );
}
