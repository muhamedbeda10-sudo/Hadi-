import { AlertTriangle, CircleCheck, CircleDashed, CircleHelp, CircleX, Info } from "lucide-react";
import { type ReactNode, useState } from "react";
import { cx } from "../foundation/hooks";
import type { Value } from "../foundation/format";
import { daysBetween, isoDay } from "../foundation/format";
import { Link, type Tone, useHadi } from "../foundation/provider";
import { Button } from "./button";
import { Popover } from "./overlay";

const SIGN = { success: CircleCheck, info: Info, warning: AlertTriangle, danger: CircleX, unknown: CircleHelp, neutral: CircleDashed };
/** The state of a thing: a coloured sign beside its name. */
export function Status({ tone, children }: { tone: Tone; children: ReactNode }) { const Sign = SIGN[tone]; return <span className="hd-status" data-tone={tone}><Sign aria-hidden />{children}</span>; }
/** A thing to do, or a short label, filled. Name an action with a verb. */
export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) { return <span className="hd-badge" data-tone={tone}>{children}</span>; }

export interface FigureProps { value: ReactNode; label: ReactNode; unit?: string; tone?: Tone; /** Opens the rows behind it. */ href?: string; onOpen?: () => void; size?: "large" | "normal"; note?: ReactNode }
/** A number to read from a step away. Give it `href` or `onOpen` whenever rows stand behind it. */
export function Figure({ value, label, unit, tone, href, onOpen, size = "normal", note }: FigureProps) {
  const face = <span className={cx("hd-figure", size === "large" && "hd-figure-lg")} data-tone={tone}><bdi>{value}</bdi></span>;
  return <div className="hd-fig"><div className="hd-fig-value">{href ? <Link href={href} className="hd-open">{face}</Link> : onOpen ? <button type="button" className="hd-open" onClick={onOpen}>{face}</button> : face}{unit && <small>{unit}</small>}</div><div className="hd-muted">{label}</div>{note && <div className="hd-note">{note}</div>}</div>;
}
/** Figures side by side, parted by a line. */
export function Figures({ children, label }: { children: ReactNode; label?: string }) { return <div className="hd-figures hd-block" role="group" aria-label={label}>{children}</div>; }

export interface SumLine { label: ReactNode; value: ReactNode }
/** The lines a figure is made of. The last one is the figure. */
export function Sum({ lines }: { lines: SumLine[] }) { return <dl className="hd-sum">{lines.map((l, i) => <div key={i}><dt>{l.label}</dt><dd><bdi dir="ltr">{l.value}</bdi></dd></div>)}</dl>; }
export interface ExplainedProps { /** Name of the figure, for a screen reader. */ label: string; children: ReactNode; lines: SumLine[]; rule?: ReactNode; source?: ReactNode; updated?: string }
/** A worked-out figure that shows its sum when pressed: the lines, the rule, the source and when. */
export function Explained({ label, children, lines, rule, source, updated }: ExplainedProps) {
  const { t, format } = useHadi();
  return <Popover label={`${t.howWorkedOut}: ${label}`} trigger={<button type="button" className="hd-open"><bdi>{children}</bdi></button>}><div className="hd-explain"><strong>{label}</strong><Sum lines={lines} />{rule && <p>{rule}</p>}{(source || updated) && <p className="hd-note">{source && <>{t.source}: {source}</>}{source && updated && <br />}{updated && <>{t.updated}: {format.time(updated)}</>}</p>}</div></Popover>;
}
/** How old the data on screen is. Stands in one place, always in view. */
export function DataAge({ date, staleAfter = 3, today, action }: { date: string; /** Days after which people should stop trusting it. */ staleAfter?: number; today?: string; action?: ReactNode }) {
  const { t, format } = useHadi();
  const age = Math.max(0, daysBetween(date, today ?? isoDay(new Date())));
  return <span className="hd-age">{t.dataFrom} <b>{format.dateShort(date)}</b>{t.comma}<span data-tone={age > staleAfter ? "warning" : undefined}>{t.daysOld(age)}</span>{age > staleAfter && action && <> {action}</>}</span>;
}
/** One sentence the person needs before going on. `warning` when something is wrong with the data. */
export function Notice({ tone = "neutral", children, action }: { tone?: Tone; children: ReactNode; action?: ReactNode }) { const Sign = SIGN[tone]; return <div className="hd-notice" data-tone={tone} role={tone === "danger" ? "alert" : undefined}>{tone !== "neutral" && <Sign aria-hidden />}<span className="hd-grow">{children}</span>{action}</div>; }

export interface Part { value: number; label: string; tone?: Tone | "rest"; onOpen?: () => void }
/** One bar divided in proportion, with every number in words under it. */
export function Parts({ parts, label, legend = true }: { parts: Part[]; label: string; legend?: boolean }) {
  const { format, t } = useHadi();
  const shown = parts.filter((p) => p.value > 0);
  return <div className="hd-parts"><div className="hd-bar" role={legend ? undefined : "img"} aria-hidden={legend || undefined} aria-label={legend ? undefined : `${label}: ${shown.map((p) => `${p.label} ${format.number(p.value)}`).join(t.comma)}`}>{shown.map((p) => <i key={p.label} data-tone={p.tone ?? "neutral"} style={{ flexGrow: p.value }} />)}</div>{legend && <ul aria-label={label}>{parts.map((p) => <li key={p.label}><i data-tone={p.tone ?? "neutral"} aria-hidden />{p.onOpen ? <button type="button" className="hd-open" onClick={p.onOpen}>{format.number(p.value)} {p.label}</button> : <>{format.number(p.value)} {p.label}</>}</li>)}</ul>}</div>;
}
/** Done of a whole, as a bar with its words. */
export function Progress({ value, of, label, tone = "success", words }: { value: number; of: number; label: string; tone?: Tone; words?: ReactNode }) {
  const { format, t } = useHadi();
  const share = of > 0 ? Math.min(1, Math.max(0, value / of)) : 0;
  return <div className="hd-progress"><div className="hd-progress-words"><span>{words ?? <><b>{format.number(value)}</b> {t.of} {format.number(of)}</>}</span></div><div className="hd-track" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={of} aria-valuenow={value}><i data-tone={tone} style={{ inlineSize: `${share * 100}%` }} /></div></div>;
}

/** Quiet lines where the rows will stand. Keep old rows on screen while newer ones load. */
export function Loading({ rows = 5, label }: { rows?: number; label?: string }) { const { t } = useHadi(); return <div className="hd-loading" role="status"><span className="hd-sr">{label ?? t.loading}</span>{Array.from({ length: rows }, (_, i) => <i key={i} style={{ inlineSize: `${[72, 88, 64, 80, 58][i % 5]}%` }} aria-hidden />)}</div>; }
/** Why there is nothing, and the next step. */
export function Empty({ title, children, action }: { title?: string; children?: ReactNode; action?: ReactNode }) { const { t } = useHadi(); return <div className="hd-empty"><strong>{title ?? t.nothing}</strong>{children && <p>{children}</p>}{action}</div>; }
/** What failed, what is safe, and a way to try again. */
export function Failed({ title, children, onRetry }: { title: string; children?: ReactNode; onRetry?: () => void }) { const { t } = useHadi(); return <div className="hd-empty" role="alert"><strong>{title}</strong>{children && <p>{children}</p>}{onRetry && <Button onClick={onRetry}>{t.tryAgain}</Button>}</div>; }

export interface Step { label: string; figure: ReactNode; detail?: ReactNode; done: boolean; action?: ReactNode }
/** Work that has an order. Only the first step not done is tinted and says where to start. */
export function Steps({ steps, label }: { steps: Step[]; label: string }) {
  const { t } = useHadi();
  const first = steps.findIndex((s) => !s.done);
  return <ol className="hd-steps" aria-label={label}>{steps.map((s, i) => <li key={s.label} aria-current={i === first ? "step" : undefined}><div className="hd-step-top"><strong>{s.label}</strong>{i === first ? <span data-tone="warning">{t.startHere}</span> : s.done && <span data-tone="success">{t.done}</span>}</div><div className="hd-figure-sm">{s.figure}</div>{s.detail && <div className="hd-soft">{s.detail}</div>}{s.action}</li>)}</ol>;
}
/** A heading, a few quiet words, and one link or control at the end. */
export function Section({ title, note, end, children, level = 2 }: { title: string; note?: ReactNode; end?: ReactNode; children?: ReactNode; level?: 2 | 3 }) {
  const H = `h${level}` as "h2";
  return <section className="hd-section"><header><H>{title}</H>{note && <span className="hd-muted">{note}</span>}{end && <span className="hd-end">{end}</span>}</header>{children}</section>;
}
/** Names and values of one record. */
export function Facts({ items }: { items: { label: string; value: ReactNode }[] }) { return <dl className="hd-facts">{items.map((i) => <div key={i.label}><dt>{i.label}</dt><dd>{i.value}</dd></div>)}</dl>; }

export interface Change { id: string; who: string; when: string; what: string; field?: string; before?: Value; after?: Value; onUndo?: () => void }
/** Who changed what, when, and the value before and after. For an activity list and an audit trail. */
export function History({ changes, label }: { changes: Change[]; label: string }) {
  const { t, format } = useHadi();
  const [open, setOpen] = useState(false), shown = open ? changes : changes.slice(0, 20);
  if (!changes.length) return <Empty />;
  return <><ol className="hd-history" aria-label={label}>{shown.map((c) => <li key={c.id}><div><b>{c.who}</b> {c.what}</div>{c.field && <div className="hd-soft">{c.field}: {c.before !== undefined && <><del aria-label={`${t.before}: ${c.before ?? "—"}`}>{c.before ?? "—"}</del>{" "}</>}<ins aria-label={`${t.after}: ${c.after ?? "—"}`}>{c.after ?? "—"}</ins></div>}<div className="hd-note"><time dateTime={c.when}>{format.time(c.when)}</time>{c.onUndo && <> · <button type="button" className="hd-link" onClick={c.onUndo}>{t.undo}</button></>}</div></li>)}</ol>{changes.length > shown.length && <Button variant="quiet" onClick={() => setOpen(true)}>{t.more} ({format.number(changes.length - shown.length)})</Button>}</>;
}
