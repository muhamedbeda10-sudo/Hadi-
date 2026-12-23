import { type ReactNode, useState } from "react";
import { Button } from "../core/button";
import { Field, Textarea } from "../core/field";
import { type Crumb, PageHead } from "../core/nav";
import { Beside, SidePanel } from "../core/overlay";
import { type Change, Facts, History, Section, type Step, Steps } from "../core/show";
import type { Noun } from "../foundation/format";
import { cx, useMedia } from "../foundation/hooks";
import { useHadi } from "../foundation/provider";

/** The page's ground and margins. Every template stands in it. */
export function Page({
  children,
  fill,
}: {
  children: ReactNode;
  /** One table or board fills the window. */ fill?: boolean;
}) {
  return <div className={cx(fill ? "hd-fillpage" : "hd-page")}>{children}</div>;
}

/** The day's work: steps in order, then what is stuck, then the state of the floor. */
export function OperationalDashboard({
  title,
  sub,
  actions,
  steps,
  stepsLabel,
  figures,
  main,
  side,
}: {
  title: string;
  sub?: ReactNode;
  actions?: ReactNode;
  steps?: Step[];
  stepsLabel?: string;
  figures?: ReactNode;
  main: ReactNode;
  side?: ReactNode;
}) {
  return (
    <Page>
      <PageHead title={title} sub={sub} actions={actions} />
      {steps && <Steps steps={steps} label={stepsLabel ?? title} />}
      {figures}
      <div className={cx("hd-two", !side && "hd-one")}>
        <div className="hd-stack">{main}</div>
        {side && <div className="hd-stack">{side}</div>}
      </div>
    </Page>
  );
}
/** For a manager: one finding in words, a few figures, the charts behind them, and the risks. */
export function ManagementDashboard({
  title,
  sub,
  actions,
  finding,
  figures,
  charts,
  risks,
}: {
  title: string;
  sub?: ReactNode;
  actions?: ReactNode;
  /** The one thing to know, as a sentence. */ finding?: ReactNode;
  figures: ReactNode;
  charts: ReactNode;
  risks?: ReactNode;
}) {
  return (
    <Page>
      <PageHead title={title} sub={sub} actions={actions} />
      {finding && <p className="hd-finding">{finding}</p>}
      {figures}
      <div className="hd-cols">{charts}</div>
      {risks}
    </Page>
  );
}
/** A list that fills the window: one strip, one toolbar, the table, and the details beside it. */
export function DataPage({
  title,
  strip,
  table,
  panel,
}: {
  /** Heard by a screen reader; the menu and the tabs already show it. */ title: string;
  /** Tabs or counts that filter. */ strip?: ReactNode;
  /** A `DataTable` with `fill`. */ table: ReactNode;
  panel?: ReactNode;
}) {
  return (
    <Page fill>
      <h1 className="hd-sr">{title}</h1>
      {strip}
      <Beside panel={panel}>{table}</Beside>
    </Page>
  );
}
/** Planning: the schedule, the load, what does not fit, and a draft that is saved or dropped as one. */
export function PlanningWorkspace({
  title,
  actions,
  schedule,
  load,
  problems,
  changes = 0,
  words,
  onSave,
  onDrop,
}: {
  title: string;
  actions?: ReactNode;
  schedule: ReactNode;
  load?: ReactNode;
  problems?: ReactNode;
  /** Moves not saved yet. */ changes?: number;
  words: { changed: (n: number) => string; save: string; drop: string };
  onSave?: () => void;
  onDrop?: () => void;
}) {
  return (
    <Page>
      <PageHead title={title} actions={actions} />
      {problems}
      {schedule}
      {load}
      {changes > 0 && (
        <div className="hd-savebar" role="region" aria-label={words.changed(changes)}>
          <strong className="hd-grow">{words.changed(changes)}</strong>
          <Button onClick={onDrop}>{words.drop}</Button>
          <Button variant="main" onClick={onSave}>
            {words.save}
          </Button>
        </div>
      )}
    </Page>
  );
}
/** One record with its own address: what it is, how far it is, its parts, and what happened to it. */
export function RecordPage({
  title,
  sub,
  path,
  actions,
  notice,
  facts,
  children,
  history,
  historyTitle,
}: {
  title: string;
  sub?: ReactNode;
  path?: Crumb[];
  actions?: ReactNode;
  notice?: ReactNode;
  facts: { label: string; value: ReactNode }[];
  children: ReactNode;
  history?: Change[];
  historyTitle?: string;
}) {
  return (
    <Page>
      <PageHead named title={title} sub={sub} path={path} actions={actions} />
      {notice}
      <Facts items={facts} />
      {children}
      {history && (
        <Section title={historyTitle ?? ""}>
          <History changes={history} label={historyTitle ?? title} />
        </Section>
      )}
    </Page>
  );
}
/** A question, the answer in words, the charts that show it, and the rows behind it. */
export function AnalyticsPage({
  title,
  filters,
  finding,
  charts,
  table,
}: {
  title: string;
  filters?: ReactNode;
  finding?: ReactNode;
  charts: ReactNode;
  table?: ReactNode;
}) {
  return (
    <Page>
      <PageHead title={title} />
      {filters && <div className="hd-row">{filters}</div>}
      {finding && <p className="hd-finding">{finding}</p>}
      <div className="hd-cols">{charts}</div>
      {table}
    </Page>
  );
}
/** Settings in named groups with a list of them at the side. */
export function SettingsPage({
  title,
  groups,
  save,
}: {
  title: string;
  groups: { id: string; title: string; note?: ReactNode; body: ReactNode }[];
  save?: ReactNode;
}) {
  return (
    <Page>
      <PageHead title={title} />
      <div className="hd-settings">
        <nav aria-label={title}>
          {groups.map((g) => (
            <a
              key={g.id}
              href={`#${g.id}`}
              onClick={(e) => {
                const el = document.getElementById(g.id);
                if (el) {
                  e.preventDefault();
                  el.scrollIntoView({ block: "start" });
                  el.focus({ preventScroll: true });
                }
              }}
            >
              {g.title}
            </a>
          ))}
        </nav>
        <div className="hd-stack">
          {groups.map((g) => (
            <div key={g.id} id={g.id} tabIndex={-1} className="hd-settings-group">
              <Section title={g.title} note={g.note}>
                {g.body}
              </Section>
            </div>
          ))}
          {save}
        </div>
      </div>
    </Page>
  );
}
/** Requests waiting for a decision: the queue, the one that is open, and the answer. A refusal needs a reason. */
export function ApprovalPage<T extends { id: string }>({
  title,
  queue,
  line,
  detail,
  words,
  onDecide,
  empty,
  noun,
}: {
  /** Heard by a screen reader; the menu already shows it. */
  title: string;
  /** What waits in the queue, for its count: "requests". */
  noun?: Noun;
  queue: T[];
  line: (r: T) => ReactNode;
  detail: (r: T) => ReactNode;
  words: { approve: string; refuse: string; reason: string; needReason: string };
  onDecide: (r: T, yes: boolean, reason: string) => void;
  empty: ReactNode;
}) {
  const { t, format } = useHadi(),
    small = useMedia("(max-width: 900px)"),
    [open, setOpen] = useState<string | null>(small ? null : (queue[0]?.id ?? null)),
    [touched, setTouched] = useState(false),
    [reason, setReason] = useState(""),
    [wrong, setWrong] = useState(false);
  const now = queue.find((q) => q.id === open);
  const pick = (id: string | null) => {
    setTouched(true);
    setOpen(id);
    setReason("");
    setWrong(false);
  };
  const decide = (yes: boolean) => {
    if (!now) return;
    if (!yes && !reason.trim()) return setWrong(true);
    const i = queue.indexOf(now);
    onDecide(now, yes, reason.trim());
    pick(queue[i + 1]?.id ?? queue[i - 1]?.id ?? null);
  };
  return (
    <Page fill>
      <h1 className="hd-sr">{title}</h1>
      <div className="hd-approve-head">
        <b>{format.count(queue.length, noun ?? t.rows)}</b>
      </div>
      {queue.length === 0 ? (
        <div className="hd-approve-empty">{empty}</div>
      ) : (
        <Beside
          panel={
            now && (
              <SidePanel
                quiet={!touched}
                panelKey={now.id}
                title={now.id}
                onClose={() => pick(null)}
                actions={
                  <>
                    <Button onClick={() => decide(false)}>{words.refuse}</Button>
                    <Button variant="main" onClick={() => decide(true)}>
                      {words.approve}
                    </Button>
                  </>
                }
              >
                {detail(now)}
                <Field label={words.reason} error={wrong && !reason.trim() ? words.needReason : undefined}>
                  <Textarea value={reason} onChange={(e) => setReason(e.target.value)} />
                </Field>
              </SidePanel>
            )
          }
        >
          <ul className="hd-queue">
            {queue.map((q) => (
              <li key={q.id}>
                <button type="button" aria-current={q.id === open || undefined} onClick={() => pick(q.id)}>
                  {line(q)}
                </button>
              </li>
            ))}
          </ul>
        </Beside>
      )}
    </Page>
  );
}
/** An inspection on a tablet or phone: what is inspected, the checks, the evidence, and the result at the foot. */
export function InspectionWorkspace({
  title,
  sub,
  facts,
  checks,
  evidence,
  summary,
  actions,
}: {
  title: string;
  sub?: ReactNode;
  facts: { label: string; value: ReactNode }[];
  checks: ReactNode;
  evidence?: ReactNode;
  /** How many checks are left or failed. */ summary: ReactNode;
  actions: ReactNode;
}) {
  return (
    <Page>
      <PageHead named title={title} sub={sub} />
      <Facts items={facts} />
      {checks}
      {evidence}
      <div className="hd-savebar">
        <div className="hd-grow">{summary}</div>
        {actions}
      </div>
    </Page>
  );
}
