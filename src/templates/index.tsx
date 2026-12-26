import { type MouseEvent, type ReactNode, useRef, useState } from "react";
import { Button } from "../core/button";
import { Field, FileUpload, Textarea, TextInput } from "../core/field";
import { ColumnMatch, type MatchField, Wizard } from "../core/flow";
import { type Crumb, PageHead } from "../core/nav";
import { Beside, SidePanel } from "../core/overlay";
import { type Change, Facts, Figure, Figures, History, Notice, Section, type Step, Steps } from "../core/show";
import { DataTable } from "../core/table";
import type { Noun } from "../foundation/format";
import { cx, useFootRoom, useMedia, useSwap } from "../foundation/hooks";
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
  name,
  panelWidth,
}: {
  /** Heard by a screen reader; the menu and the tabs already show it. */ title: string;
  /** Tabs or counts that filter. */ strip?: ReactNode;
  /** A `DataTable` with `fill`. */ table: ReactNode;
  panel?: ReactNode;
  /** Gives the panel's edge a grip, and keeps under this name how wide the person made it. */ name?: string;
  /** How wide the panel is until then, in pixels. Default: 400. */ panelWidth?: number;
}) {
  return (
    <Page fill>
      <h1 className="hd-sr">{title}</h1>
      {strip}
      <Beside panel={panel} name={name} width={panelWidth}>
        {table}
      </Beside>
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
  const bar = useRef<HTMLDivElement>(null);
  useFootRoom(bar, changes > 0);
  return (
    <Page>
      <PageHead title={title} actions={actions} />
      {problems}
      {schedule}
      {load}
      {changes > 0 && (
        <div className="hd-savebar" ref={bar} role="region" aria-label={words.changed(changes)}>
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
    [wrong, setWrong] = useState(false),
    swap = useSwap(),
    // Told to the application, which may still be sending it: the page does not come back to it by itself.
    decided = useRef(new Set<string>());
  const now = queue.find((q) => q.id === open);
  const pick = (id: string | null) => {
    setTouched(true);
    setOpen(id);
    setReason("");
    setWrong(false);
  };
  const decide = (yes: boolean, e: MouseEvent) => {
    if (!now) return;
    // The next request stands under the same button at once.
    if (swap.late(e)) return;
    if (!yes && !reason.trim()) return setWrong(true);
    const i = queue.indexOf(now),
      left = (r: T) => !decided.current.has(r.id);
    decided.current.add(now.id);
    swap.now(e);
    onDecide(now, yes, reason.trim());
    pick((queue.slice(i + 1).find(left) ?? queue.slice(0, i).findLast(left))?.id ?? null);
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
                    <Button onClick={(e) => decide(false, e)}>{words.refuse}</Button>
                    <Button variant="main" onClick={(e) => decide(true, e)}>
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
  const bar = useRef<HTMLDivElement>(null);
  useFootRoom(bar);
  return (
    <Page>
      <PageHead named title={title} sub={sub} />
      <Facts items={facts} />
      {checks}
      {evidence}
      <div className="hd-savebar" ref={bar}>
        <div className="hd-grow">{summary}</div>
        {actions}
      </div>
    </Page>
  );
}
/** The way into an application: the name of it, one short form, and what is wrong in words that do not tell a stranger which half was right. */
export function SignInPage({
  brand,
  title,
  sub,
  onSignIn,
  busy,
  error,
  nameLabel,
  forgot,
  other,
  foot,
}: {
  brand?: ReactNode;
  title: string;
  sub?: ReactNode;
  onSignIn: (name: string, password: string) => void;
  busy?: boolean;
  /** Why it did not open: "The name or the password is wrong". */
  error?: ReactNode;
  /** Default: "User name". */ nameLabel?: string;
  /** A link for a forgotten password. */ forgot?: ReactNode;
  /** Another way in, such as the company's account. */ other?: ReactNode;
  foot?: ReactNode;
}) {
  const { t } = useHadi();
  const [name, setName] = useState(""),
    [word, setWord] = useState(""),
    [shown, setShown] = useState(false),
    [tried, setTried] = useState(false);
  return (
    <main className="hd-signin">
      <div className="hd-signin-box">
        {brand}
        <div>
          <h1>{title}</h1>
          {sub && <p className="hd-soft">{sub}</p>}
        </div>
        {error && !busy && <Notice tone="danger">{error}</Notice>}
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            setTried(true);
            if (name.trim() && word && !busy) onSignIn(name.trim(), word);
          }}
        >
          <Field label={nameLabel ?? t.userName} error={tried && !name.trim() ? t.required : undefined}>
            <TextInput
              dir="auto"
              autoComplete="username"
              autoCapitalize="none"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>
          <div className="hd-signin-word">
            <Field label={t.password} error={tried && !word ? t.required : undefined}>
              <TextInput
                dir="ltr"
                type={shown ? "text" : "password"}
                autoComplete="current-password"
                value={word}
                onChange={(e) => setWord(e.target.value)}
              />
            </Field>
            <Button variant="quiet" aria-pressed={shown} onClick={() => setShown(!shown)}>
              {shown ? t.hidePassword : t.showPassword}
            </Button>
          </div>
          <Button type="submit" variant="main" busy={busy}>
            {t.signIn}
          </Button>
          {forgot}
        </form>
        {other && (
          <>
            <p className="hd-signin-or">{t.or}</p>
            {other}
          </>
        )}
        {foot && <div className="hd-note">{foot}</div>}
      </div>
    </main>
  );
}

export interface RefusedRow {
  /** Its number in the file. */ row: number;
  what: string;
  /** What is wrong and how to put it right. */ why: string;
}
/** Bringing a file in: the file, which column is which, then what will happen before it happens. Rows that cannot be taken are listed with the reason, and the others are not held up by them. */
export function ImportPage({
  title,
  files,
  onFiles,
  accept = ".xlsx,.xls,.csv",
  hint,
  fields,
  columns,
  sample,
  match,
  onMatch,
  good,
  refused,
  changes,
  reading,
  busy,
  finishLabel,
  onImport,
  onCancel,
  onExportRefused,
}: {
  title: string;
  files: File[];
  onFiles: (files: File[]) => void;
  accept?: string;
  /** Under the box: where a ready file to fill in is. */ hint?: ReactNode;
  fields: MatchField[];
  /** The heads read from the file. */ columns: string[];
  sample?: Record<string, string>;
  match: Record<string, string>;
  onMatch: (match: Record<string, string>) => void;
  /** Rows that will be taken. */ good: number;
  refused: RefusedRow[];
  /** What the rows will do to what is there now: new, changed, the same. */ changes?: ReactNode;
  /** The file is being read. */ reading?: boolean;
  busy?: boolean;
  /** Names the result with its count: "Import 212 rows". */ finishLabel: string;
  onImport: () => void;
  onCancel?: () => void;
  /** Gives the refused rows back as a file, to be put right and brought in again. */ onExportRefused?: (
    rows: RefusedRow[],
  ) => void;
}) {
  const { t, format } = useHadi(),
    [at, setAt] = useState(0);
  // A choice left from an earlier file does not count.
  const found = Object.fromEntries(Object.entries(match).filter(([, column]) => columns.includes(column)));
  const missing = fields.filter((f) => f.required && !found[f.id]).map((f) => f.label);
  const go = (next: number) => {
    if (next > 1 && Object.keys(found).length < Object.keys(match).length) onMatch(found);
    setAt(next);
  };
  return (
    <Page>
      <PageHead named title={title} />
      <Wizard
        label={title}
        at={at}
        onStep={go}
        busy={busy}
        finishLabel={finishLabel}
        onFinish={onImport}
        onCancel={onCancel}
        steps={[
          {
            id: "file",
            label: t.importFile,
            stop: !files.length ? t.importNoFile : reading ? t.loading : null,
            body: <FileUpload label={title} files={files} onChange={onFiles} accept={accept} hint={hint} />,
          },
          {
            id: "columns",
            label: t.importColumns,
            stop: missing.length ? t.importNoColumn(missing.join(t.comma)) : null,
            body: (
              <ColumnMatch
                label={t.importColumns}
                fields={fields}
                columns={columns}
                sample={sample}
                value={match}
                onChange={onMatch}
              />
            ),
          },
          {
            id: "check",
            label: t.importCheck,
            stop: good === 0 ? t.importNone : null,
            body: (
              <div className="hd-stack">
                <Figures>
                  <Figure label={t.importWill} value={good} />
                  <Figure label={t.importWont} value={refused.length} tone={refused.length ? "danger" : undefined} />
                </Figures>
                {changes}
                {refused.length > 0 && (
                  <Section title={t.importWont}>
                    <DataTable
                      name="import.refused"
                      label={t.importWont}
                      rows={refused}
                      rowKey={(r) => String(r.row)}
                      onExport={onExportRefused}
                      columns={[
                        {
                          id: "row",
                          header: t.row,
                          kind: "number",
                          width: 90,
                          value: (r) => r.row,
                          cell: (r) => format.number(r.row),
                        },
                        { id: "what", header: t.value, width: 200, value: (r) => r.what },
                        { id: "why", header: t.reason, width: 360, value: (r) => r.why },
                      ]}
                    />
                  </Section>
                )}
              </div>
            ),
          },
        ]}
      />
    </Page>
  );
}
