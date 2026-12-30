import {
  Check,
  ChevronDown,
  CloudOff,
  FlaskConical,
  Info,
  Lock,
  RefreshCw,
  SearchX,
  TriangleAlert,
  Wrench,
} from "lucide-react";
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { toUnread, useSwap } from "../foundation/hooks";
import { movedUnder } from "../foundation/press";
import { useHadi } from "../foundation/provider";
import { Button } from "./button";
import { type Option, Select } from "./field";
import { Dialog } from "./overlay";
import { Badge, Progress } from "./show";

export interface WizardStep {
  id: string;
  label: string;
  body: ReactNode;
  /** Why the person cannot go on yet, in words. Empty when they can. */ stop?: string | null;
}
/** A long entry in a few steps, one at a time. Going back never loses what was typed. For up to one screen of fields use one `Form`. */
export function Wizard({
  label,
  steps,
  at,
  onStep,
  onFinish,
  finishLabel,
  onCancel,
  busy,
}: {
  label: string;
  steps: WizardStep[];
  /** The step on screen, from 0. */
  at: number;
  onStep: (at: number) => void;
  onFinish: () => void;
  /** Names the result: "Import 212 rows". */
  finishLabel: string;
  onCancel?: () => void;
  busy?: boolean;
}) {
  const { t } = useHadi();
  const step = steps[at]!,
    last = at === steps.length - 1,
    [told, setTold] = useState(false),
    head = useRef<HTMLHeadingElement>(null),
    body = useRef<HTMLDivElement>(null),
    seen = useRef(at),
    pressed = useRef<{ event: Event; on: HTMLButtonElement | HTMLInputElement } | null>(null),
    drawn = useRef(at),
    own = useRef(false),
    swap = useSwap();
  // A button in a step that leads to the next: when a submit button stands there in its place, React makes the one out of the other while the press is still on, and the browser would send the step that nobody has read. No key on the body instead: it would empty what a step shared with the next holds.
  useLayoutEffect(() => {
    const was = pressed.current;
    pressed.current = null;
    if (was?.event.eventPhase && was.on.isConnected && was.on.type === "submit") was.event.preventDefault();
    // And the second press of a double one, whatever in the step led on, a form or an answer that was waited for too. "Next", "Back" and the names above say it for themselves.
    if (drawn.current !== at && !own.current) movedUnder();
    drawn.current = at;
    own.current = false;
  }, [at]);
  useEffect(() => {
    if (seen.current === at) return;
    seen.current = at;
    setTold(false);
    head.current?.focus({ preventScroll: false });
  }, [at]);
  // Leaving a step throws its boxes away: a number that cannot be read is put right or emptied first, going back too.
  const go = (to: number) => {
    if (toUnread(body.current)) return false;
    own.current = to < steps.length;
    if (to < steps.length) onStep(to);
    else onFinish();
    return true;
  };
  return (
    <section className="hd-wizard" aria-label={label}>
      <ol className="hd-wizard-steps">
        {steps.map((s, i) => (
          <li key={s.id} aria-current={i === at ? "step" : undefined} data-done={i < at || undefined}>
            <i aria-hidden>{i < at ? <Check /> : i + 1}</i>
            {i < at ? (
              <button type="button" className="hd-link" disabled={busy} onClick={() => go(i) && movedUnder()}>
                {s.label}
              </button>
            ) : (
              <span>{s.label}</span>
            )}
          </li>
        ))}
      </ol>
      <h2 className="hd-title-2" ref={head} tabIndex={-1}>
        {step.label}
      </h2>
      <div
        className="hd-wizard-body"
        ref={body}
        // One that sends a form of its own step may go on doing so.
        onClickCapture={(e) => {
          const on = (e.target as Element).closest<HTMLButtonElement | HTMLInputElement>("button,input");
          own.current = false;
          pressed.current = on && !(on.type === "submit" && on.form) ? { event: e.nativeEvent, on } : null;
        }}
      >
        {step.body}
      </div>
      <div className="hd-actions hd-start">
        {told && step.stop && (
          <p className="hd-error" role="alert">
            {step.stop}
          </p>
        )}
        {onCancel && (
          <Button variant="quiet" disabled={busy} onClick={onCancel}>
            {t.cancel}
          </Button>
        )}
        <span className="hd-end hd-row">
          {at > 0 && (
            <Button disabled={busy} onClick={(e) => go(at - 1) && swap.now(e, true)}>
              {t.back}
            </Button>
          )}
          <Button
            variant="main"
            busy={busy}
            onClick={(e) => {
              // "Next" becomes the last press of all under the same hand: a double one does not finish unread.
              if (last && swap.late(e)) return;
              if (step.stop) setTold(true);
              else if (go(at + 1)) swap.now(e, true);
            }}
          >
            {last ? finishLabel : t.next}
          </Button>
        </span>
      </div>
    </section>
  );
}

export interface MatchField {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
}
/** Which column of the person's file is which field of ours, with a value from the file beside it to check by. */
export function ColumnMatch({
  fields,
  columns,
  sample,
  value,
  onChange,
  label,
}: {
  label: string;
  fields: MatchField[];
  /** The heads found in the file. */
  columns: string[];
  /** The first row, by its head. */
  sample?: Record<string, string>;
  /** Field to column. */
  value: Record<string, string>;
  onChange: (value: Record<string, string>) => void;
}) {
  const { t } = useHadi();
  return (
    <div className="hd-table-wrap">
      <div className="hd-scroll" tabIndex={0} role="region" aria-label={label}>
        <table className="hd-table hd-table-auto hd-match">
          <thead>
            <tr>
              <th scope="col">{t.field}</th>
              <th scope="col">{t.columnInFile}</th>
              <th scope="col">{t.firstValue}</th>
            </tr>
          </thead>
          <tbody>
            {fields.map((f) => {
              // A choice left from an earlier file does not count.
              const col = columns.includes(value[f.id]!) ? value[f.id] : undefined;
              return (
                <tr key={f.id} data-tone={f.required && !col ? "danger" : undefined}>
                  <th scope="row">
                    {f.label}
                    <small>{f.required ? t.needed : (f.hint ?? t.optional)}</small>
                  </th>
                  <td>
                    <Select
                      aria-label={`${t.columnInFile}: ${f.label}`}
                      value={col ?? ""}
                      placeholder={t.notInFile}
                      options={columns.map((c): Option => ({ value: c, label: c }))}
                      onChange={(e) => {
                        const next = { ...value };
                        if (e.target.value) next[f.id] = e.target.value;
                        else delete next[f.id];
                        onChange(next);
                      }}
                    />
                  </td>
                  <td>
                    <bdi>{(col && sample?.[col]) || "—"}</bdi>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Two people changed one record: what each wrote, field by field, and a choice for each. Nothing is overwritten in silence. */
export function Conflict({
  open,
  who,
  when,
  fields,
  onClose,
  onKeep,
  busy,
}: {
  open: boolean;
  /** Who saved first. */
  who: string;
  when: string;
  fields: { id: string; label: string; mine: ReactNode; theirs: ReactNode }[];
  onClose: () => void;
  /** For each field, whose value stays. */
  onKeep: (choice: Record<string, "mine" | "theirs">) => void;
  busy?: boolean;
}) {
  const { t, format } = useHadi();
  const [choice, setChoice] = useState<Record<string, "mine" | "theirs">>({});
  useEffect(() => {
    if (open) setChoice({});
  }, [open]);
  const left = fields.filter((f) => !choice[f.id]).length;
  return (
    <Dialog
      open={open}
      onClose={onClose}
      wide
      title={t.changedMeanwhile}
      actions={
        <>
          <Button data-autofocus onClick={onClose}>
            {t.keep}
          </Button>
          <Button variant="main" busy={busy} disabled={left > 0} onClick={() => onKeep(choice)}>
            {t.saveChosen}
          </Button>
        </>
      }
    >
      <p>
        {t.savedFirst(who)} <time dateTime={when}>{format.time(when)}</time>
      </p>
      <div className="hd-conflict">
        {fields.map((f) => (
          <fieldset key={f.id}>
            <legend className="hd-label">{f.label}</legend>
            {(["theirs", "mine"] as const).map((side) => (
              <label key={side} className="hd-check">
                <input
                  type="radio"
                  name={`hd-conflict-${f.id}`}
                  checked={choice[f.id] === side}
                  onChange={() => setChoice({ ...choice, [f.id]: side })}
                />
                <span>
                  {f[side]}
                  <small className="hd-note">{side === "mine" ? t.yours : who}</small>
                </span>
              </label>
            ))}
          </fieldset>
        ))}
      </div>
    </Dialog>
  );
}

/** Whether what was typed is kept, in one quiet line that stays in one place: saving, saved at, not saved, or waiting for the connection. */
export function SaveState({
  state,
  when,
  waiting,
  onRetry,
}: {
  state: "saving" | "saved" | "failed" | "offline" | "changed";
  when?: string;
  /** Entries kept on this device until the connection is back. */
  waiting?: number;
  onRetry?: () => void;
}) {
  const { t, format } = useHadi();
  return (
    <span
      className="hd-savestate"
      role="status"
      data-tone={state === "failed" ? "danger" : state === "offline" ? "warning" : undefined}
    >
      {state === "saving" ? (
        <span className="hd-spin" aria-hidden />
      ) : state === "saved" ? (
        <Check aria-hidden />
      ) : state === "offline" ? (
        <CloudOff aria-hidden />
      ) : state === "failed" ? (
        <TriangleAlert aria-hidden />
      ) : null}
      <span>
        {state === "saving"
          ? t.saving
          : state === "saved"
            ? `${t.saved}${when ? ` ${format.time(when)}` : ""}`
            : state === "offline"
              ? t.waitingToSend(waiting ?? 0)
              : state === "failed"
                ? t.notSaved
                : t.notSavedYet}
      </span>
      {state === "failed" && onRetry && (
        <button type="button" className="hd-link" onClick={onRetry}>
          {t.tryAgain}
        </button>
      )}
    </span>
  );
}

const BANNER = {
  offline: ["warning", CloudOff],
  update: ["info", RefreshCw],
  works: ["warning", Wrench],
  trial: ["unknown", FlaskConical],
  notice: ["info", Info],
} as const;
/** One line over the whole application, for what touches every page: no connection, a new version, a planned stop, trial data. One at a time. Give it to `AppShell` as `banner`. */
export function Banner({
  kind,
  children,
  action,
}: {
  kind: "offline" | "update" | "works" | "trial" | "notice";
  /** Default: the usual words for no connection, a new version and trial data. */
  children?: ReactNode;
  action?: ReactNode;
}) {
  const { t } = useHadi(),
    [tone, Sign] = BANNER[kind];
  return (
    <div className="hd-banner" data-tone={tone} role="status">
      <Sign aria-hidden />
      <span>
        {children ?? { offline: t.offline, update: t.newVersion, trial: t.trialData, works: "", notice: "" }[kind]}
      </span>
      {action}
    </div>
  );
}

const STOP = { missing: SearchX, denied: Lock, failed: TriangleAlert, works: Wrench } as const;
/** A whole page that cannot be shown: not there, not allowed, failed, or closed for work. It says what happened, what is safe, and where to go. */
export function StopPage({
  kind,
  title,
  children,
  actions,
  code,
}: {
  kind: "missing" | "denied" | "failed" | "works";
  title?: string;
  children?: ReactNode;
  /** The way on, always: back to the first page, try again, whom to ask. */
  actions: ReactNode;
  /** For whoever repairs it. */
  code?: string;
}) {
  const { t } = useHadi(),
    Sign = STOP[kind],
    words = {
      missing: [t.pageMissing, t.pageMissingMore],
      denied: [t.pageDenied, t.pageDeniedMore],
      failed: [t.pageFailed, t.pageFailedMore],
      works: [t.pageWorks, t.pageWorksMore],
    }[kind];
  return (
    <div className="hd-stoppage">
      <Sign aria-hidden />
      <h1>{title ?? words[0]}</h1>
      <p className="hd-soft">{children ?? words[1]}</p>
      <div className="hd-row">{actions}</div>
      {code && (
        <p className="hd-note">
          {t.code}: <bdi>{code}</bdi>
        </p>
      )}
    </div>
  );
}

/** Work that takes long and goes on by itself: an import, a report, a plan being worked out. The page stays in use. */
export function Job({
  title,
  state,
  value,
  of,
  words,
  onCancel,
  onRetry,
  result,
}: {
  title: string;
  state: "running" | "done" | "failed" | "stopped";
  /** Leave both out when the end is not known. */ value?: number;
  of?: number;
  /** Now: "Reading sheet 3 of 5". When it failed: why. */ words?: ReactNode;
  onCancel?: () => void;
  onRetry?: () => void;
  /** After it, however it ended: a link to the file or the plan, or to the rows that failed. Give what there is: nothing where it left nothing behind. */ result?: ReactNode;
}) {
  const { t } = useHadi();
  return (
    <div className="hd-job hd-block" role="group" aria-label={title}>
      <div className="hd-row">
        {state === "running" && <span className="hd-spin" aria-hidden />}
        <strong className="hd-grow">{title}</strong>
        <span role="status">
          <Badge
            tone={
              state === "done" ? "success" : state === "failed" ? "danger" : state === "running" ? "info" : "neutral"
            }
          >
            {{ running: t.running, done: t.done, failed: t.failed, stopped: t.stopped }[state]}
          </Badge>
        </span>
        {state === "running" && onCancel && <Button onClick={onCancel}>{t.cancel}</Button>}
        {state === "failed" && onRetry && <Button onClick={onRetry}>{t.tryAgain}</Button>}
        {state !== "running" && result}
      </div>
      {state === "running" && value !== undefined && of !== undefined && (
        <Progress label={title} value={value} of={of} tone="info" />
      )}
      {words && <p className="hd-note">{words}</p>}
    </div>
  );
}

/** Something to open when it is needed, closed to begin with: older rows, notes, settings few people touch. Its head says what is inside and how many. */
export function Fold({
  title,
  count,
  children,
  open,
}: {
  title: string;
  count?: number;
  children: ReactNode;
  /** Open to begin with. */ open?: boolean;
}) {
  const { format } = useHadi();
  return (
    <details className="hd-fold" open={open}>
      <summary>
        <ChevronDown aria-hidden />
        <span>{title}</span>
        {count !== undefined && <span className="hd-muted">{format.number(count)}</span>}
      </summary>
      <div className="hd-fold-body">{children}</div>
    </details>
  );
}

export interface Shortcut {
  /** Such as "Ctrl+K". */ keys: string;
  label: string;
  group?: string;
}
/** The keys of this application, in one list. Opened by "?" and from the account's menu. */
export function Shortcuts({ open, onClose, items }: { open: boolean; onClose: () => void; items: Shortcut[] }) {
  const { t } = useHadi(),
    groups = [...new Set(items.map((i) => i.group ?? ""))];
  return (
    <Dialog open={open} onClose={onClose} title={t.shortcuts}>
      {groups.map((g) => (
        <div key={g} className="hd-keys">
          {g && <h3>{g}</h3>}
          <dl>
            {items
              .filter((i) => (i.group ?? "") === g)
              .map((i) => (
                <div key={i.keys}>
                  <dt>{i.label}</dt>
                  <dd dir="ltr">
                    {i.keys.split("+").map((k, n) => (
                      <kbd key={n}>{k}</kbd>
                    ))}
                  </dd>
                </div>
              ))}
          </dl>
        </div>
      ))}
    </Dialog>
  );
}
