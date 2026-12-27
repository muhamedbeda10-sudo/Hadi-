import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  Copy,
  FileText,
  Maximize2,
  MessagesSquare,
  Minimize2,
  Paperclip,
  RotateCcw,
  Share2,
  Sparkles,
  Square,
  SquarePen,
  ThumbsDown,
  ThumbsUp,
  X,
} from "lucide-react";
import {
  Fragment,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { cx, useMedia } from "../foundation/hooks";
import { movedUnder } from "../foundation/press";
import { Link, useHadi, useWords } from "../foundation/provider";
import { TALK } from "../words/talk";
import { Button, IconButton } from "./button";
import { Segmented } from "./nav";
import { RichText } from "./rich";
import { type AnswerParts, plainAnswer, Said } from "./said";
import { Badge, Notice } from "./show";
import { type Talk, Talks } from "./talks";

export interface Source {
  label: string;
  /** Opens the rows or the paper the answer was taken from. */ href?: string;
  onOpen?: () => void;
  /** How old it is: "today 08:10". */ note?: string;
}
export interface WorkStep {
  label: string;
  state: "running" | "done" | "failed";
  /** What it returned: "9 rows". */ note?: string;
}
export interface Turn {
  id: string;
  from: "person" | "assistant";
  /** Plain words, or the simple Markdown models write. */ text?: string;
  /** The finished answer in its parts, in place of `text`: what it comes to, its figures, a chart or a table, why, and the first step. `readAnswer` reads them out of the words of a model. */
  answer?: AnswerParts;
  /** What it rests on, before its sources: "Files of 21 Dec". With `answer` the sources are folded under it. */ basis?: string;
  /** Under the words: a chart, a table, a `Proposal`. */ body?: ReactNode;
  /** Names of the files sent with a question. */ files?: string[];
  /** What it looked at to answer. Folded once the answer is finished. */ steps?: WorkStep[];
  /** Where the answer comes from. An answer with figures always has them. */ sources?: Source[];
  /** Default: `done`. */ state?: "writing" | "done" | "stopped" | "failed";
  /** Why it failed, in words a person can act on. */ error?: ReactNode;
  when?: string;
}
export interface AssistantProps {
  /** Its name in this application. Default: "Assistant". */
  name?: string;
  turns: Turn[];
  onSend: (text: string, files: File[]) => void;
  onClose: () => void;
  /** An answer is being written: the send button stops it. */
  busy?: boolean;
  onStop?: () => void;
  /** What it can see now, such as "Orders, 9 late". */
  about?: { label: string; /** Takes it out of the question. */ onRemove?: () => void };
  /** First questions for this page, or what to ask next. A press puts the words in the box and never sends them. */
  suggestions?: string[];
  /** Two or three questions that follow from the last answer, whole as they stand. A press sends one at once. */
  next?: string[];
  /** The name of the open conversation, in place of the assistant's. */
  title?: string;
  /** Why it cannot answer now: the month's limit, no connection. The box is closed and the page goes on without it. */
  blocked?: ReactNode;
  onNew?: () => void;
  /** The conversations of this person, and those shared with them. */
  talks?: Talk[];
  onTalk?: (id: string) => void;
  /** The one that is open. */
  talk?: string;
  /** Searches them on the server. Without it their names and first words are searched here. */
  onFindTalks?: (words: string) => void;
  onPinTalk?: (talk: Talk, pinned: boolean) => void;
  onNameTalk?: (talk: Talk, title: string) => void;
  /** The person is asked before it is called. */
  onRemoveTalk?: (talk: Talk) => void;
  /** Over the whole window, with the conversations at its side. Without `onFull` there is no button for it. Never on a phone, which the panel fills already. */
  full?: boolean;
  onFull?: (full: boolean) => void;
  /** Short answers or detailed ones: a switch in the box, and the choice goes with the next question. */
  length?: "short" | "detailed";
  onLength?: (length: "short" | "detailed") => void;
  /** Opens a `ShareDialog` for an answer. */
  onShare?: (turn: Turn) => void;
  onRetry?: (turn: Turn) => void;
  onRate?: (turn: Turn, good: boolean) => void;
  /** Allows files with a question, such as "image/*,.pdf,.xlsx". */
  accept?: string;
  /** One line under the box. Default: that it can be wrong. `false` leaves it out, for a page that says so elsewhere. */
  note?: ReactNode;
  /** Buttons of the application's own beside the send button, such as a microphone. `add` puts words in the box where the cursor stands: nothing typed is lost, nothing is sent, and the focus stays where it is; `text` is what stands in it. It goes away with the box, so what listens stops when it unmounts. */
  tools?: (box: { add: (words: string) => void; text: string }) => ReactNode;
  /** Buttons of the application's own under an answer that has ended, such as "Read it aloud". Also under one that was stopped: see `turn.state`. */
  extra?: (turn: Turn) => ReactNode;
}

/** Opens the assistant from the top bar. The same sign and place in every application. */
export function AssistantButton({
  open,
  onOpen,
  busy,
  name,
}: {
  open: boolean;
  onOpen: (open: boolean) => void;
  /** An answer is being written while it is closed. */ busy?: boolean;
  name?: string;
}) {
  const { t } = useHadi(),
    label = name ?? t.assistant;
  return (
    <Button
      className="hd-assistant-open"
      aria-expanded={open}
      aria-label={busy ? `${label}: ${t.writing}` : label}
      icon={busy ? <span className="hd-spin" aria-hidden /> : <Sparkles />}
      onClick={() => onOpen(!open)}
    >
      <span>{label}</span>
    </Button>
  );
}

function Steps({ steps, writing }: { steps: WorkStep[]; writing: boolean }) {
  const { t, format } = useHadi();
  const list = (
    <ul className="hd-worksteps">
      {steps.map((s, i) => (
        <li key={i}>
          {s.state === "running" ? <span className="hd-spin" aria-hidden /> : s.state === "done" ? <Check /> : <X />}
          <span className="hd-grow">{s.label}</span>
          {(s.note || s.state === "failed") && <span className="hd-note">{s.note ?? t.failed}</span>}
        </li>
      ))}
    </ul>
  );
  if (writing) return list;
  return (
    <details className="hd-fold hd-fold-quiet">
      <summary>
        <ChevronDown aria-hidden />
        {t.howAnswered} ({format.number(steps.length)})
      </summary>
      {list}
    </details>
  );
}

const Sources = ({ of }: { of: Source[] }) => (
  <ul>
    {of.map((s, i) => (
      <li key={i}>
        {s.href ? (
          <Link href={s.href}>{s.label}</Link>
        ) : s.onOpen ? (
          <button type="button" className="hd-link" onClick={s.onOpen}>
            {s.label}
          </button>
        ) : (
          <span>{s.label}</span>
        )}
        {s.note && <span className="hd-note"> {s.note}</span>}
      </li>
    ))}
  </ul>
);

/** One answer: what it looked at, the words, what they rest on, and what to do with them. `Assistant` draws it; use it alone where one answer stands in a page. */
export function Answer({
  turn,
  onRetry,
  onRate,
  onShare,
  extra,
}: {
  turn: Turn;
  onRetry?: (turn: Turn) => void;
  onRate?: (turn: Turn, good: boolean) => void;
  onShare?: (turn: Turn) => void;
  /** Buttons of the application's own after these. */
  extra?: (turn: Turn) => ReactNode;
}) {
  const { format } = useHadi(),
    t = useWords(TALK);
  const [rated, setRated] = useState<boolean | null>(null),
    [copied, setCopied] = useState(false);
  const state = turn.state ?? "done",
    writing = state === "writing",
    parts = writing ? undefined : turn.answer,
    plain = plainAnswer(parts ?? "") || turn.text;
  const rate = (good: boolean) => {
    setRated(good);
    onRate!(turn, good);
  };
  return (
    <div className="hd-answer" aria-busy={writing || undefined}>
      {turn.steps && turn.steps.length > 0 && <Steps steps={turn.steps} writing={writing} />}
      {parts ? <Said of={parts} /> : turn.text && <RichText text={turn.text} />}
      {writing && !turn.text && !turn.steps?.some((s) => s.state === "running") && (
        <p className="hd-row hd-muted">
          <span className="hd-spin" aria-hidden /> {t.writing}
        </p>
      )}
      {turn.body}
      {state === "stopped" && <p className="hd-note">{t.stopped}</p>}
      {state === "failed" && (
        <Notice tone="danger" action={onRetry && <Button onClick={() => onRetry(turn)}>{t.tryAgain}</Button>}>
          {turn.error ?? t.answerFailed}
        </Notice>
      )}
      {!writing && !parts && !!turn.sources?.length && (
        <div className="hd-sources">
          <span className="hd-note">{t.takenFrom}</span>
          <Sources of={turn.sources} />
        </div>
      )}
      {parts &&
        (turn.sources?.length ? (
          <details className="hd-fold hd-fold-quiet hd-basis">
            <summary>
              <ChevronDown aria-hidden />
              {turn.basis ?? t.takenFrom} · {t.answerSources(turn.sources.length)}
            </summary>
            <Sources of={turn.sources} />
          </details>
        ) : (
          turn.basis && <p className="hd-note hd-basis">{turn.basis}</p>
        ))}
      {!writing && plain && (
        <div className="hd-answer-tools">
          <IconButton
            label={copied ? t.copied : t.copy}
            icon={copied ? <Check /> : <Copy />}
            onClick={() => {
              void navigator.clipboard?.writeText(plain).then(
                () => setCopied(true),
                () => {},
              );
            }}
          />
          {onRetry && state !== "failed" && (
            <IconButton label={t.answerAgain} icon={<RotateCcw />} onClick={() => onRetry(turn)} />
          )}
          {onShare && state === "done" && (
            <IconButton label={t.shareAnswer} icon={<Share2 />} onClick={() => onShare(turn)} />
          )}
          {onRate && (
            <>
              <IconButton
                label={t.goodAnswer}
                icon={<ThumbsUp />}
                aria-pressed={rated === true}
                onClick={() => rate(true)}
              />
              <IconButton
                label={t.badAnswer}
                icon={<ThumbsDown />}
                aria-pressed={rated === false}
                onClick={() => rate(false)}
              />
            </>
          )}
          {extra?.(turn)}
          {turn.when && (
            <time className="hd-note" dateTime={turn.when}>
              {format.time(turn.when)}
            </time>
          )}
        </div>
      )}
    </div>
  );
}

/** The assistant beside the page: the conversation, what it can see, and the box to ask in. The page stays in use. Give it to `AppShell` as `panel`. */
export function Assistant({
  name,
  turns,
  onSend,
  onClose,
  busy = false,
  onStop,
  about,
  suggestions = [],
  blocked,
  onNew,
  next = [],
  title: named,
  talks,
  onTalk,
  talk,
  onFindTalks,
  onPinTalk,
  onNameTalk,
  onRemoveTalk,
  full: wantsFull = false,
  onFull,
  length,
  onLength,
  onShare,
  onRetry,
  onRate,
  accept,
  note,
  tools,
  extra,
}: AssistantProps) {
  const t = useWords(TALK);
  const touch = useMedia("(pointer: coarse)"),
    small = useMedia("(max-width: 640px)"),
    full = wantsFull && !!onFull && !small;
  const [text, setText] = useState(""),
    [files, setFiles] = useState<File[]>([]),
    [past, setPast] = useState(false),
    [away, setAway] = useState(false);
  const ask = useRef<HTMLTextAreaElement>(null),
    panel = useRef<HTMLElement>(null),
    list = useRef<HTMLDivElement>(null),
    picker = useRef<HTMLInputElement>(null),
    close = useRef(onClose),
    reading = useRef(away);
  useEffect(() => {
    close.current = onClose;
    reading.current = away;
  });
  // The focus goes to the box, and back to where it was.
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    ask.current?.focus({ preventScroll: true });
    return () => {
      requestAnimationFrame(() => {
        if (before?.isConnected && (document.activeElement === document.body || !document.activeElement))
          before.focus({ preventScroll: true });
      });
    };
  }, []);
  // What lies under it cannot be reached with the keyboard either.
  useEffect(() => {
    const off: HTMLElement[] = [];
    for (let one = full ? panel.current : null; one && !one.classList.contains("hd-root"); one = one.parentElement)
      for (const other of one.parentElement?.children ?? [])
        if (other !== one && other instanceof HTMLElement && !other.inert && !other.matches(".hd-portal,.hd-toasts")) {
          other.inert = true;
          off.push(other);
        }
    return () => {
      for (const other of off) other.inert = false;
    };
  }, [full]);
  // New words are followed only while the end is in view: a person reading further up is left there.
  const last = turns.at(-1);
  useEffect(() => {
    const el = list.current;
    if (el && !reading.current) el.scrollTop = el.scrollHeight;
  }, [turns.length, last?.text, last?.steps?.length, last?.state, past]);
  useEffect(() => {
    const el = ask.current;
    if (!el) return;
    el.style.blockSize = "auto";
    el.style.blockSize = `${Math.min(el.scrollHeight + 2, 180)}px`;
  }, [text]);
  // Words from `tools`. The place is kept when the box is left: the cursor of a field without the focus is not to be trusted.
  const words = useRef(""),
    place = useRef<number | null>(null),
    moved = useRef(false);
  useLayoutEffect(() => {
    words.current = text;
    if (moved.current && ask.current === document.activeElement)
      ask.current?.setSelectionRange(place.current, place.current);
    moved.current = false;
  }, [text]);
  const add = useCallback((more: string) => {
    const now = words.current,
      el = ask.current,
      own = more.trim();
    if (!own || !el) return;
    const inside = el === document.activeElement && !moved.current ? el.selectionEnd : place.current,
      at = Math.min(inside ?? now.length, now.length),
      before = now.slice(0, at),
      after = now.slice(at),
      start = `${before}${before && !/\s$/.test(before) ? " " : ""}${own}`;
    words.current = `${start}${after && !/^\s/.test(after) ? " " : ""}${after}`;
    place.current = start.length;
    moved.current = true;
    setText(words.current);
  }, []);
  const send = () => {
    if (busy || blocked || (!text.trim() && !files.length)) return;
    onSend(text.trim(), files);
    setText("");
    place.current = null;
    setFiles([]);
    setAway(false);
    setPast(false);
  };
  const key = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // While a word is being composed Enter belongs to the keyboard, and on a touch screen it is a new line.
    if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing || touch) return;
    e.preventDefault();
    send();
  };
  const calledSo = name ?? t.assistant,
    title = named || calledSo,
    // Over the whole window the conversations stand at its side, and never in place of the words.
    inside = past && !!talks && !full;
  /** What is hidden takes no focus, so the box has to be there first. */
  const toTalk = () => {
    flushSync(() => setPast(false));
    ask.current?.focus();
  };
  const fresh = () => {
    onNew!();
    toTalk();
  };
  const chats = talks && (
    <Talks
      talks={talks}
      open={talk}
      onOpen={(x) => {
        onTalk?.(x);
        toTalk();
      }}
      onFind={onFindTalks}
      onPin={onPinTalk}
      onName={onNameTalk}
      onRemove={onRemoveTalk}
    />
  );
  const chips = suggestions.length > 0 && !busy && !blocked && (
    <ul className="hd-asks" aria-label={t.suggestions}>
      {suggestions.map((s) => (
        <li key={s}>
          <button
            type="button"
            dir="auto"
            onClick={() => {
              setText(s);
              place.current = null;
              ask.current?.focus();
            }}
          >
            {s}
          </button>
        </li>
      ))}
    </ul>
  );
  return (
    <aside
      className="hd-assistant"
      data-full={full || undefined}
      aria-label={calledSo}
      ref={panel}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || e.defaultPrevented) return;
        // It is taken here: a side panel under it stays open.
        e.preventDefault();
        if (full) onFull!(false);
        else if (inside) toTalk();
        else close.current();
      }}
    >
      {full && talks && (
        <section className="hd-assistant-side" aria-label={t.yourTalks}>
          <header className="hd-assistant-head">
            <h2 className="hd-title-2 hd-grow hd-clip">{t.yourTalks}</h2>
            {onNew && (
              <Button icon={<SquarePen />} onClick={fresh}>
                {t.newTalk}
              </Button>
            )}
          </header>
          {chats}
        </section>
      )}
      <div className="hd-assistant-main">
        <header className="hd-assistant-head">
          {!named && <Sparkles aria-hidden />}
          <h2 className="hd-title-2 hd-grow hd-clip" dir="auto" title={title}>
            {inside ? t.yourTalks : title}
          </h2>
          {talks && !full && !inside && (
            <Button
              className="hd-assistant-talks"
              variant="quiet"
              icon={<MessagesSquare />}
              onClick={() => {
                flushSync(() => setPast(true));
                // The button is gone with the conversation: the focus goes to the list that took its place.
                (panel.current?.querySelector<HTMLElement>(".hd-talks-find input") ?? panel.current)?.focus();
              }}
            >
              {t.talks}
            </Button>
          )}
          {onNew && !(full && talks) && <IconButton label={t.newTalk} icon={<SquarePen />} onClick={fresh} />}
          {onFull && !small && (
            <IconButton
              label={full ? t.besidePage : t.wholeWindow}
              icon={full ? <Minimize2 /> : <Maximize2 />}
              onClick={() => onFull(!full)}
            />
          )}
          <IconButton label={inside ? t.backToTalk : t.close} icon={<X />} onClick={inside ? toTalk : onClose} />
        </header>
        {inside && chats}
        <div
          ref={list}
          className="hd-assistant-list"
          hidden={inside}
          role="log"
          aria-label={t.conversation}
          tabIndex={0}
          onScroll={(e) => {
            const el = e.currentTarget;
            setAway(el.scrollHeight - el.scrollTop - el.clientHeight > 60);
          }}
        >
          {turns.length === 0 && (
            <div className="hd-assistant-first">
              <p>{t.askAbout}</p>
              {chips}
            </div>
          )}
          {turns.map((x) =>
            x.from === "person" ? (
              <div key={x.id} className="hd-question" dir="auto">
                {/* `bdi`: the side of the question is that of its own words, not of these. */}
                <bdi className="hd-sr">{t.you}: </bdi>
                {x.text}
                {x.files?.map((f) => (
                  <span key={f} className="hd-chip">
                    <FileText aria-hidden />
                    <bdi className="hd-clip">{f}</bdi>
                  </span>
                ))}
              </div>
            ) : (
              <Answer
                key={x.id}
                turn={x}
                onRetry={busy ? undefined : onRetry}
                onRate={onRate}
                onShare={onShare}
                extra={extra}
              />
            ),
          )}
          {turns.length > 0 && chips}
          {next.length > 0 && last?.from === "assistant" && !busy && !blocked && (
            <ul className="hd-asks" aria-label={t.askNext}>
              {next.map((q) => (
                <li key={q}>
                  <button
                    type="button"
                    dir="auto"
                    onClick={() => {
                      onSend(q, []);
                      setAway(false);
                    }}
                  >
                    {q}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {away && !inside && (
          <Button
            className="hd-assistant-down"
            icon={<ArrowDown />}
            onClick={() => {
              const el = list.current;
              if (el) el.scrollTop = el.scrollHeight;
              setAway(false);
            }}
          >
            {t.latest}
          </Button>
        )}
        <div className="hd-assistant-foot" hidden={inside}>
          {blocked ? (
            <Notice tone="warning">{blocked}</Notice>
          ) : (
            <div className="hd-askbox">
              {(about || files.length > 0) && (
                <div className="hd-row">
                  {about && (
                    <span className="hd-chip">
                      <span className="hd-clip">
                        {t.sees}: {about.label}
                      </span>
                      {about.onRemove && (
                        <button type="button" aria-label={`${t.remove}: ${about.label}`} onClick={about.onRemove}>
                          <X />
                        </button>
                      )}
                    </span>
                  )}
                  {files.map((f, i) => (
                    <span key={i} className="hd-chip">
                      <FileText aria-hidden />
                      <bdi className="hd-clip">{f.name}</bdi>
                      <button
                        type="button"
                        aria-label={`${t.remove}: ${f.name}`}
                        onClick={() => setFiles(files.filter((_, j) => j !== i))}
                      >
                        <X />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              <textarea
                ref={ask}
                rows={1}
                dir="auto"
                aria-label={t.ask}
                placeholder={t.ask}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={key}
                onBlur={(e) => {
                  place.current = e.currentTarget.selectionEnd;
                }}
              />
              <div className="hd-askbox-end">
                {length && onLength && (
                  <Segmented
                    label={t.answerLength}
                    value={length}
                    onChange={(to) => onLength(to as "short" | "detailed")}
                    options={(["short", "detailed"] as const).map((x) => ({ value: x, label: t.answerLengths[x] }))}
                  />
                )}
                {accept && (
                  <>
                    <IconButton label={t.addFile} icon={<Paperclip />} onClick={() => picker.current?.click()} />
                    <input
                      ref={picker}
                      type="file"
                      hidden
                      multiple
                      accept={accept}
                      aria-label={t.addFile}
                      onChange={(e) => {
                        setFiles([...files, ...Array.from(e.target.files ?? [])]);
                        e.target.value = "";
                      }}
                    />
                  </>
                )}
                {tools && <div className="hd-askbox-tools">{tools({ add, text })}</div>}
                {busy && onStop ? (
                  <IconButton className="hd-end" variant="main" label={t.stop} icon={<Square />} onClick={onStop} />
                ) : (
                  <IconButton
                    className="hd-end"
                    variant="main"
                    label={t.send}
                    icon={<ArrowUp />}
                    disabled={busy || (!text.trim() && !files.length)}
                    onClick={send}
                  />
                )}
              </div>
            </div>
          )}
          {note !== false && <p className="hd-note">{note ?? t.canBeWrong}</p>}
        </div>
      </div>
    </aside>
  );
}

export interface ProposedChange {
  field: string;
  before?: ReactNode;
  after: ReactNode;
}
/** The answer takes its own row away, and the next one comes under the hand: a double press answers one. */
const gone = (answer: () => void) => () => {
  movedUnder();
  answer();
};

/** What the assistant wants to do, shown before it is done: nothing changes until the person presses. It shows each field before and after, and what became of it. */
export function Proposal({
  title,
  changes,
  children,
  state = "waiting",
  applyLabel,
  onApply,
  onEdit,
  onDiscard,
  result,
}: {
  /** The act, as a sentence: "Move order 1042 to Line B". */
  title: string;
  changes?: ProposedChange[];
  children?: ReactNode;
  /** `old`: what it was based on has changed since, so it can no longer be applied. */
  state?: "waiting" | "busy" | "done" | "discarded" | "failed" | "old";
  /** Names the result: "Move the order". */
  applyLabel: string;
  onApply: () => void;
  /** Opens the ordinary form, filled in. */
  onEdit?: () => void;
  onDiscard: () => void;
  /** After it: a link to what was made, or why it failed. */
  result?: ReactNode;
}) {
  const { t } = useHadi(),
    open = state === "waiting" || state === "busy" || state === "failed";
  return (
    <section className="hd-proposal" data-state={state} aria-label={`${t.proposal}: ${title}`}>
      <div className="hd-row">
        <Sparkles aria-hidden />
        <strong className="hd-grow">{title}</strong>
        <Badge tone={state === "done" ? "success" : state === "failed" ? "danger" : open ? "warning" : "neutral"}>
          {state === "done"
            ? t.done
            : state === "discarded"
              ? t.discarded
              : state === "old"
                ? t.outOfDate
                : state === "failed"
                  ? t.failed
                  : t.notDoneYet}
        </Badge>
      </div>
      {children}
      {changes && changes.length > 0 && (
        <dl className="hd-changes">
          {changes.map((c) => (
            <div key={c.field}>
              <dt>{c.field}</dt>
              <dd>
                {c.before !== undefined && (
                  <del>
                    <span className="hd-sr">{t.before}: </span>
                    {c.before}
                  </del>
                )}
                <ins>
                  <span className="hd-sr">{t.after}: </span>
                  {c.after}
                </ins>
              </dd>
            </div>
          ))}
        </dl>
      )}
      {result && <div role="status">{result}</div>}
      {open && (
        <div className="hd-actions hd-start">
          <Button variant="main" busy={state === "busy"} onClick={gone(onApply)}>
            {applyLabel}
          </Button>
          {onEdit && (
            <Button disabled={state === "busy"} onClick={onEdit}>
              {t.editFirst}
            </Button>
          )}
          <Button variant="quiet" disabled={state === "busy"} onClick={gone(onDiscard)}>
            {t.discard}
          </Button>
        </div>
      )}
    </section>
  );
}

/** A value the assistant suggests for a field, under that field: the person takes it or leaves it, and the field stays empty until then. */
export function Suggested({
  value,
  why,
  onTake,
  onLeave,
}: {
  value: ReactNode;
  /** Where it comes from: "as in the last 12 orders of this part". */
  why?: ReactNode;
  onTake: () => void;
  onLeave: () => void;
}) {
  const { t } = useHadi();
  return (
    <div className="hd-suggested">
      <Sparkles aria-hidden />
      <span className="hd-grow">
        {t.suggested}: <b>{value}</b>
        {why && <span className="hd-note"> {why}</span>}
      </span>
      <Button onClick={gone(onTake)}>{t.take}</Button>
      <IconButton label={t.leave} icon={<X />} onClick={gone(onLeave)} />
    </div>
  );
}

/** One thing the assistant noticed in the figures of a page. A sentence, what it rests on, and where to go. At most one on a page. */
export function Insight({
  children,
  sources,
  action,
  onAsk,
  onHide,
}: {
  children: ReactNode;
  sources?: Source[];
  action?: ReactNode;
  /** Opens the assistant on this. */
  onAsk?: () => void;
  onHide?: () => void;
}) {
  const { t } = useHadi();
  return (
    <section className="hd-insight" aria-label={t.noticed}>
      <Sparkles aria-hidden />
      <div className="hd-grow">
        <p>{children}</p>
        {sources && sources.length > 0 && (
          <p className="hd-note">
            {t.takenFrom}{" "}
            {sources.map((s, i) => (
              <Fragment key={i}>
                {i > 0 && t.comma}
                {s.href ? <Link href={s.href}>{s.label}</Link> : s.label}
              </Fragment>
            ))}
          </p>
        )}
      </div>
      {action}
      {onAsk && <Button onClick={onAsk}>{t.askMore}</Button>}
      {onHide && <IconButton label={t.hideThis} icon={<X />} onClick={onHide} />}
    </section>
  );
}

/** Marks what the assistant wrote and saved: who checked it, or that nobody has yet. It stays with the words, on screen, in print and in an export. */
export function MadeByAi({ checkedBy, className }: { checkedBy?: string; className?: string }) {
  const { t } = useHadi();
  return (
    <span className={cx("hd-byai", className)}>
      <Sparkles aria-hidden />
      {checkedBy ? t.byAiChecked(checkedBy) : t.byAi}
    </span>
  );
}
