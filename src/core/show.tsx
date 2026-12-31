import { AlertTriangle, CircleCheck, CircleDashed, CircleHelp, CircleX, Info } from "lucide-react";
import { type CSSProperties, type ReactNode, useState } from "react";
import { cx } from "../foundation/hooks";
import type { Value } from "../foundation/format";
import { daysBetween, difference, isoDay, met } from "../foundation/format";
import { goesWith } from "../foundation/press";
import { Link, type Tone, useHadi } from "../foundation/provider";
import { Button } from "./button";
import { hueOf } from "./hue";
import { explain, type Meaning } from "./meaning";
import { Popover } from "./overlay";

const SIGN = {
  success: CircleCheck,
  info: Info,
  warning: AlertTriangle,
  danger: CircleX,
  unknown: CircleHelp,
  neutral: CircleDashed,
};
/** The state of a thing: a coloured sign beside its name. */
export function Status({ tone, children }: { tone: Tone; children: ReactNode }) {
  const Sign = SIGN[tone];
  return (
    <span className="hd-status" data-tone={tone}>
      <Sign aria-hidden />
      {children}
    </span>
  );
}
/** A thing to do, or a short label, filled. Name an action with a verb. */
export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className="hd-badge" data-tone={tone}>
      {children}
    </span>
  );
}

/** What a figure is made of, for the card that explains it. */
export interface How {
  /** What it counts, in one sentence: which rows are in and which are left out. */ counts?: ReactNode;
  /** The lines of its sum. The last one is the figure. */ lines?: SumLine[];
  /** The rule in words, such as "late = today is after the due date". */ rule?: ReactNode;
  source?: ReactNode;
  updated?: string;
}
function HowCard({ label, counts, lines, rule, source, updated }: How & { label: string }) {
  const { t, format } = useHadi();
  return (
    <div className="hd-explain">
      <strong>{label}</strong>
      {counts && <p>{counts}</p>}
      {lines && lines.length > 0 && <Sum lines={lines} />}
      {rule && <p className="hd-soft">{rule}</p>}
      {(source || updated) && (
        <p className="hd-note">
          {source && (
            <>
              {t.source}: {source}
            </>
          )}
          {source && updated && <br />}
          {updated && (
            <>
              {t.updated}: {format.time(updated)}
            </>
          )}
        </p>
      )}
    </div>
  );
}
export interface FigureProps {
  value: ReactNode;
  label: ReactNode;
  unit?: string;
  tone?: Tone;
  /** Opens the rows behind it. */ href?: string;
  onOpen?: () => void;
  size?: "large" | "normal";
  note?: ReactNode;
  /** How it is worked out. A mouse resting on the figure shows it, and so does the small button beside it, for touch and keys. */
  how?: How & { /** The figure's name in the card, when `label` is not plain words. */ label?: string };
  /** What it is judged against. The difference stands under it with its sign, green or red; the figure itself takes no colour from it. */
  against?: {
    actual: number | null;
    /** Null when there is no plan. */ plan: number | null;
    /** After the plan's figure: "planned", "target", "limit", "yesterday". */ word?: string;
    /** `less` for scrap, stops or cost. */ better?: "more" | "less";
  };
  /** For the card of `Explains`, as a column has it: what is not in sight about this figure, such as its last days. Not beside `how`, which has a card of its own. */
  about?: Meaning | (() => Meaning | null);
}
/** A number to read from a step away. Give it `href` or `onOpen` whenever rows stand behind it, `how` when people may ask where it comes from, and `against` when it is held to a plan. */
export function Figure({
  value,
  label,
  unit,
  tone,
  href,
  onOpen,
  size = "normal",
  note,
  how,
  against,
  about,
}: FigureProps) {
  const { t, format } = useHadi();
  const face = (
    <span className={cx("hd-figure", size === "large" && "hd-figure-lg")} data-tone={tone}>
      <bdi>{value}</bdi>
    </span>
  );
  const opens = (
    <span className="hd-fig-at">
      {href ? (
        <Link href={href} className="hd-open">
          {face}
        </Link>
      ) : onOpen ? (
        <button type="button" className="hd-open" onClick={onOpen}>
          {face}
        </button>
      ) : (
        face
      )}
      {unit && <small>{unit}</small>}
    </span>
  );
  const name = how?.label ?? (typeof label === "string" ? label : ""),
    gap = against ? difference(against.actual, against.plan) : null;
  const body = (button?: ReactNode) => (
    <div
      className="hd-fig"
      // Where nothing in it takes the focus, "?" would never reach its card.
      tabIndex={about && !how && !href && !onOpen ? 0 : undefined}
      ref={explain(() => (how ? null : typeof about === "function" ? about() : about))}
    >
      <div className="hd-fig-value">
        {opens}
        {button}
      </div>
      <div className="hd-muted">{label}</div>
      {against && (
        <div className="hd-fig-against">
          <span className="hd-muted">
            {against.plan === null ? (
              t.noPlan
            ) : (
              <>
                {t.of} {format.number(against.plan)}
                {against.word ? ` ${against.word}` : ""}
              </>
            )}
          </span>
          {gap !== null && gap !== 0 && (
            <b data-tone={met(against) ? "success" : "danger"}>
              <bdi dir="ltr">
                {gap > 0 ? "+" : "−"}
                {format.number(Math.abs(gap))}
              </bdi>
            </b>
          )}
        </div>
      )}
      {note && <div className="hd-note">{note}</div>}
    </div>
  );
  return how ? (
    <Popover
      hover
      label={`${t.howWorkedOut}: ${name}`}
      anchor={body}
      trigger={
        <button type="button" className="hd-how" aria-label={`${t.howWorkedOut}: ${name}`}>
          <CircleHelp aria-hidden />
        </button>
      }
    >
      <HowCard {...how} label={name} />
    </Popover>
  ) : (
    body()
  );
}
/** Figures side by side, parted by a line. */
export function Figures({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div className="hd-figures hd-block" role="group" aria-label={label}>
      {children}
    </div>
  );
}

export interface SumLine {
  label: ReactNode;
  value: ReactNode;
}
/** The lines a figure is made of. The last one is the figure. */
export function Sum({ lines }: { lines: SumLine[] }) {
  return (
    <dl className="hd-sum">
      {lines.map((l, i) => (
        <div key={i}>
          <dt>{l.label}</dt>
          <dd>
            <bdi dir="ltr">{l.value}</bdi>
          </dd>
        </div>
      ))}
    </dl>
  );
}
export interface ExplainedProps extends How {
  /** Name of the figure, in the card and for a screen reader. */ label: string;
  children: ReactNode;
}
/** A worked-out figure in a line of words; in a table it is `about` of the column. A mouse resting on it shows how it is worked out, and a press keeps the card open: what it counts, the lines of its sum, the rule, the source and when. */
export function Explained({ label, children, ...how }: ExplainedProps) {
  const { t } = useHadi();
  return (
    <Popover
      hover
      label={`${t.howWorkedOut}: ${label}`}
      trigger={
        <button type="button" className="hd-open">
          <bdi>{children}</bdi>
        </button>
      }
    >
      <HowCard {...how} label={label} />
    </Popover>
  );
}
/** How old the data on screen is. Stands in one place, always in view. */
export function DataAge({
  date,
  staleAfter = 3,
  today,
  action,
}: {
  date: string;
  /** Days after which people should stop trusting it. */ staleAfter?: number;
  today?: string;
  action?: ReactNode;
}) {
  const { t, format } = useHadi();
  const age = Math.max(0, daysBetween(date, today ?? isoDay(new Date())));
  return (
    <span className="hd-age">
      {t.dataFrom} <b>{format.dateShort(date)}</b>
      {t.comma}
      <span data-tone={age > staleAfter ? "warning" : undefined}>{t.daysOld(age)}</span>
      {age > staleAfter && action && <> {action}</>}
    </span>
  );
}
/** Which data a page shows: its day in bold, what it is under it, and in warning colours once it is old. At the start of every page's first line, or of the top bar. */
export function DataStamp({
  date,
  children,
  sign,
  staleAfter = 3,
  today,
  href,
  onOpen,
}: {
  /** Null: nothing has come in yet, and it says so. */
  date: string | null;
  /** Under the day: "Odoo files, plan 7". */ children?: ReactNode;
  /** `Sign` of the page where the data comes in. */ sign?: ReactNode;
  /** Days after which people should stop trusting it. */ staleAfter?: number;
  today?: string;
  /** Opens the page where the data comes in. */ href?: string;
  onOpen?: () => void;
}) {
  const { t, format } = useHadi(),
    age = date === null ? 0 : Math.max(0, daysBetween(date, today ?? isoDay(new Date()))),
    old = age > staleAfter;
  const said = (
    <>
      {sign}
      <span>
        <b>
          {date === null ? (
            t.dataNone
          ) : (
            <>
              <span className="hd-sr">{t.dataFrom} </span>
              {format.date(date)}
            </>
          )}
        </b>
        <small>
          {children}
          {children && old && t.comma}
          {old && t.daysOld(age)}
        </small>
      </span>
    </>
  );
  const tone = old || date === null ? "warning" : undefined;
  return href ? (
    <Link href={href} className="hd-stamp" data-tone={tone}>
      {said}
    </Link>
  ) : onOpen ? (
    <button type="button" className="hd-stamp" data-tone={tone} onClick={onOpen}>
      {said}
    </button>
  ) : (
    <div className="hd-stamp" data-tone={tone}>
      {said}
    </div>
  );
}

export interface Amount {
  /** Null is not known: it is in no sum, and the sum says how many there are. */ value: number | null;
  unit?: string;
}
/** Adds amounts up, each unit by itself: kilograms and pieces are never added. */
export function sumByUnit(amounts: Amount[]): { totals: { unit: string; value: number }[]; unknown: number } {
  const by = new Map<string, number>();
  let unknown = 0;
  for (const { value, unit = "" } of amounts)
    if (value === null) unknown++;
    else by.set(unit, (by.get(unit) ?? 0) + value);
  return {
    // The last digits are what a computer leaves of 0.1 + 0.2, and the sign of a zero goes too.
    totals: [...by].map(([unit, v]) => ({ unit, value: Math.round(v * 1e6) / 1e6 || 0 })),
    unknown,
  };
}
/** What the chosen rows make together, in the bar over the list: a name for each sum, with its unit. First in what `bulk` of `DataTable` draws. */
export function Sums({ items }: { items: { label: string; tone?: Tone; amounts: Amount[] }[] }) {
  const { t, format } = useHadi();
  return (
    <dl className="hd-sums">
      {items.map(({ label, tone, amounts }) => {
        const { totals, unknown } = sumByUnit(amounts);
        return (
          <div key={label}>
            <dt>{tone ? <Badge tone={tone}>{label}</Badge> : label}</dt>
            {totals.map((s) => (
              <dd key={s.unit}>
                <b>{format.number(s.value)}</b>
                {s.unit && ` ${s.unit}`}
              </dd>
            ))}
            {unknown > 0 && <dd className="hd-muted">{t.unknownParts(unknown)}</dd>}
            {!amounts.length && <dd className="hd-muted">{t.noneYet}</dd>}
          </div>
        );
      })}
    </dl>
  );
}
/** One sentence the person needs before going on. `warning` when something is wrong with the data. */
export function Notice({
  tone = "neutral",
  children,
  action,
}: {
  tone?: Tone;
  children: ReactNode;
  action?: ReactNode;
}) {
  const Sign = SIGN[tone];
  return (
    <div className="hd-notice" data-tone={tone} role={tone === "danger" ? "alert" : undefined}>
      {tone !== "neutral" && <Sign aria-hidden />}
      <span className="hd-grow">{children}</span>
      {action}
    </div>
  );
}

export interface Part {
  value: number;
  label: string;
  tone?: Tone | "rest";
  onOpen?: () => void;
}
/** One bar divided in proportion, with every number in words under it. */
export function Parts({ parts, label, legend = true }: { parts: Part[]; label: string; legend?: boolean }) {
  const { format, t } = useHadi();
  const shown = parts.filter((p) => p.value > 0);
  return (
    <div className="hd-parts">
      <div
        className="hd-bar"
        role={legend ? undefined : "img"}
        aria-hidden={legend || undefined}
        aria-label={
          legend ? undefined : `${label}: ${shown.map((p) => `${p.label} ${format.number(p.value)}`).join(t.comma)}`
        }
      >
        {shown.map((p) => (
          <i key={p.label} data-tone={p.tone ?? "neutral"} style={{ flexGrow: p.value }} />
        ))}
      </div>
      {legend && (
        <ul aria-label={label}>
          {parts.map((p) => (
            <li key={p.label}>
              <i data-tone={p.tone ?? "neutral"} aria-hidden />
              {p.onOpen ? (
                <button type="button" className="hd-open" onClick={p.onOpen}>
                  {format.number(p.value)} {p.label}
                </button>
              ) : (
                <>
                  {format.number(p.value)} {p.label}
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
/** Done of a whole, as a bar with its words. */
export function Progress({
  value,
  of,
  label,
  tone = "success",
  words,
}: {
  value: number;
  of: number;
  label: string;
  tone?: Tone;
  words?: ReactNode;
}) {
  const { format, t } = useHadi();
  const share = of > 0 ? Math.min(1, Math.max(0, value / of)) : 0;
  return (
    <div className="hd-progress">
      <div className="hd-progress-words">
        <span>
          {words ?? (
            <>
              <b>{format.number(value)}</b> {t.of} {format.number(of)}
            </>
          )}
        </span>
      </div>
      <div
        className="hd-track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={of}
        aria-valuenow={value}
      >
        <i data-tone={tone} style={{ inlineSize: `${share * 100}%` }} />
      </div>
    </div>
  );
}

/** Quiet lines where the rows will stand. Keep old rows on screen while newer ones load. */
export function Loading({ rows = 5, label }: { rows?: number; label?: string }) {
  const { t } = useHadi();
  return (
    <div className="hd-loading" role="status">
      <span className="hd-sr">{label ?? t.loading}</span>
      {Array.from({ length: rows }, (_, i) => (
        <i key={i} style={{ inlineSize: `${[72, 88, 64, 80, 58][i % 5]}%` }} aria-hidden />
      ))}
    </div>
  );
}
/** Why there is nothing, and the next step. */
export function Empty({ title, children, action }: { title?: string; children?: ReactNode; action?: ReactNode }) {
  const { t } = useHadi();
  return (
    <div className="hd-empty">
      <strong>{title ?? t.nothing}</strong>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}
/** What failed, what is safe, and a way to try again. */
export function Failed({ title, children, onRetry }: { title: string; children?: ReactNode; onRetry?: () => void }) {
  const { t } = useHadi();
  return (
    <div className="hd-empty" role="alert">
      <strong>{title}</strong>
      {children && <p>{children}</p>}
      {onRetry && <Button onClick={onRetry}>{t.tryAgain}</Button>}
    </div>
  );
}

export interface Step {
  label: string;
  figure: ReactNode;
  detail?: ReactNode;
  done: boolean;
  action?: ReactNode;
}
/** Work that has an order. Only the first step not done is tinted and says where to start. */
export function Steps({ steps, label }: { steps: Step[]; label: string }) {
  const { t } = useHadi();
  const first = steps.findIndex((s) => !s.done);
  return (
    <ol className="hd-steps" aria-label={label}>
      {steps.map((s, i) => (
        <li key={s.label} aria-current={i === first ? "step" : undefined}>
          <div className="hd-step-top">
            <strong>{s.label}</strong>
            {i === first ? (
              <span data-tone="warning">{t.startHere}</span>
            ) : (
              s.done && <span data-tone="success">{t.done}</span>
            )}
          </div>
          <div className="hd-figure-sm">{s.figure}</div>
          {s.detail && <div className="hd-soft">{s.detail}</div>}
          {s.action}
        </li>
      ))}
    </ol>
  );
}
/** A heading, a few quiet words, and one link or control at the end. */
export function Section({
  title,
  note,
  end,
  children,
  level = 2,
  sign,
  hue,
}: {
  title: string;
  note?: ReactNode;
  end?: ReactNode;
  children?: ReactNode;
  level?: 2 | 3;
  /** A `Sign` of what the section is about, before its title. */
  sign?: ReactNode;
  /** A coloured line above it: `main` for the colour of the application, or a number from 1 on for one of several. It tells sections apart and is never a state. */
  hue?: number | "main";
}) {
  const H = `h${level}` as "h2",
    line = hueOf(hue);
  return (
    <section
      className="hd-section"
      style={
        line
          ? ({ "--hd-section-line": `var(--hd-${line === "0" ? "brand" : `hue-${line}`})` } as CSSProperties)
          : undefined
      }
      data-lined={line ? "" : undefined}
    >
      <header>
        {sign}
        <H>{title}</H>
        {note && <span className="hd-muted">{note}</span>}
        {end && <span className="hd-end">{end}</span>}
      </header>
      {children}
    </section>
  );
}
/** Names and values of one record. */
export function Facts({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="hd-facts">
      {items.map((i) => (
        <div key={i.label}>
          <dt>{i.label}</dt>
          <dd>{i.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export interface Change {
  id: string;
  who: string;
  when: string;
  what: string;
  field?: string;
  before?: Value;
  after?: Value;
  onUndo?: () => void;
}
/** Who changed what, when, and the value before and after. For an activity list and an audit trail. */
export function History({ changes, label }: { changes: Change[]; label: string }) {
  const { t, format } = useHadi();
  const [open, setOpen] = useState(false),
    shown = open ? changes : changes.slice(0, 20);
  if (!changes.length) return <Empty />;
  return (
    <>
      <ol className="hd-history" aria-label={label}>
        {shown.map((c) => (
          <li key={c.id}>
            <div>
              <b>{c.who}</b> {c.what}
            </div>
            {c.field && (
              <div className="hd-soft">
                {c.field}:{" "}
                {c.before !== undefined && (
                  <>
                    <del aria-label={`${t.before}: ${c.before ?? "—"}`}>{c.before ?? "—"}</del>{" "}
                  </>
                )}
                <ins aria-label={`${t.after}: ${c.after ?? "—"}`}>{c.after ?? "—"}</ins>
              </div>
            )}
            <div className="hd-note">
              <time dateTime={c.when}>{format.time(c.when)}</time>
              {c.onUndo && (
                <>
                  {" "}
                  ·{" "}
                  <button type="button" className="hd-link" onClick={goesWith(c.onUndo)}>
                    {t.undo}
                  </button>
                </>
              )}
            </div>
          </li>
        ))}
      </ol>
      {changes.length > shown.length && (
        <Button variant="quiet" onClick={() => setOpen(true)}>
          {t.more} ({format.number(changes.length - shown.length)})
        </Button>
      )}
    </>
  );
}
