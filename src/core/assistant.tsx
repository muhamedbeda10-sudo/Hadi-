import {
  ArrowDown,
  ArrowUp,
  Camera,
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
import { cx, useKeys, useMedia } from "../foundation/hooks";
import { goesWith, movedUnder } from "../foundation/press";
import { Link, useHadi, useWords } from "../foundation/provider";
import { useReadsAnywhere } from "../foundation/wheel";
import { TALK } from "../words/talk";
import { Button, IconButton } from "./button";

import { Segmented } from "./nav";
import { FilePicture } from "./picked";
import { RichText } from "./rich";
import { type AnswerParts, plainAnswer, Said } from "./said";
import { Badge, Notice } from "./show";
import { type Talk, Talks } from "./talks";
import { type Paper, Viewer } from "./work";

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
  /** Pictures sent with a question, small under its words. One that is pressed opens larger. */ pictures?: Paper[];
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
  /** Closes the panel. Without it the assistant stands alone: it is the whole page, with no button to close it and nothing behind it, as in an application installed on a phone. */
  onClose?: () => void;
  /** It stands in the page, as a part of it between others, such as on a page of planning where the conversation is the work. It has a height of its own, 640px or less in a low window, and its words scroll in it; `"fill"` takes the height that is left in its parent, which must have one, as `fill` of `DataTable`. It takes no focus when the page opens, Escape closes nothing, and it prints with the page. No button to close it unless `onClose` is given; with `onFull` it goes over the whole window and comes back to its place. The panel of `AppShell` may stand beside it: give each its own `name`. */
  inPage?: boolean | "fill";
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
  /** Why it cannot answer now, such as the month's limit. The box is closed and the page goes on without it. */
  blocked?: ReactNode;
  /** There is no connection: a line over the box says so. What was typed and picked stays, and more can be written; only sending waits. `true` for the usual words, or your own; `false` while there is one, so that a screen reader hears the line when it comes. */
  offline?: ReactNode;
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
  /** A button that takes a photo, on a touch screen. The photo goes with the question, as a file does. */
  camera?: boolean;
  /** Pictures that were picked stand in the box as small pictures in place of their names. Default: as `camera`. Those of a sent question are `pictures` of its `Turn`. */
  pictures?: boolean;
  /** On a phone or a tablet it ends where the keyboard begins, so that its head and its box both stay in view. Always so without `onClose`. */
  aboveKeys?: boolean;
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

/** A picture of a sent question. One the browser cannot draw, as a HEIC is in most, stands there by its name. */
function Sent({ picture, onOpen }: { picture: Paper; onOpen: () => void }) {
  // Of this address: the next one, from the server, is tried anew.
  const [lost, setLost] = useState<string>();
  return lost === picture.url ? (
    <span className="hd-chip">
      <FileText aria-hidden />
      <bdi className="hd-clip">{picture.name}</bdi>
    </span>
  ) : (
    <button type="button" className="hd-shot" onClick={onOpen}>
      <img src={picture.url} alt={picture.name} onError={() => setLost(picture.url)} />
    </button>
  );
}

/** The assistant beside the page: the conversation, what it can see, and the box to ask in. The page stays in use. Give it to `AppShell` as `panel`. Without `onClose` it is a page of its own, and with `inPage` a part of a page. */
export function Assistant({
  name,
  turns,
  onSend,
  onClose,
  inPage = false,
  busy = false,
  onStop,
  about,
  suggestions = [],
  blocked,
  offline,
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
  camera = false,
  pictures = camera,
  aboveKeys = false,
  note,
  tools,
  extra,
}: AssistantProps) {
  const t = useWords(TALK);
  const alone = !onClose && !inPage,
    Panel = alone ? "main" : inPage ? "section" : "aside";
  const touch = useMedia("(pointer: coarse)"),
    small = useMedia("(max-width: 640px)"),
    wide = useMedia("(min-width: 900px) and (min-height: 501px)"),
    // On its side a phone is wide too, and has no height to spare for a list beside the words.
    full = alone ? wide : wantsFull && !!onFull && !small,
    // A part of the page, but while it lies over the whole window.
    here = !!inPage && !full,
    keys = alone || (aboveKeys && !here);
  const [text, setText] = useState(""),
    [files, setFiles] = useState<File[]>([]),
    [past, setPast] = useState(false),
    [away, setAway] = useState(false),
    [large, setLarge] = useState<{ of: Paper[]; at: string } | null>(null);
  const ask = useRef<HTMLTextAreaElement>(null),
    panel = useRef<HTMLElement>(null),
    list = useRef<HTMLDivElement>(null),
    picker = useRef<HTMLInputElement>(null),
    withIt = useRef<HTMLDivElement>(null),
    shutter = useRef<HTMLInputElement>(null),
    close = useRef(onClose),
    reading = useRef(away);
  useEffect(() => {
    close.current = onClose;
    reading.current = away;
  });
  const [wasFull, setWasFull] = useState(full),
    [left, setLeft] = useState(0);
  // Read while drawing, when it still stands in the page.
  if (full !== wasFull) {
    setWasFull(full);
    setLeft((full && inPage && panel.current?.offsetHeight) || 0);
  }
  useKeys(keys, panel, Panel);
  // The conversations in a room of their own are read there, and so are those that stand in the place of the words.
  useReadsAnywhere(
    panel,
    // In the page the wheel is the page's, but over the words.
    (from) =>
      here
        ? null
        : from.closest(".hd-assistant-side") || list.current?.hidden
          ? (panel.current?.querySelector<HTMLElement>(".hd-talks") ?? null)
          : list.current,
    Panel,
  );
  // The focus goes to the box, and back to where it was. A page that opens on a phone keeps its keyboard down, and a part of a page leaves the focus alone.
  const stood = useRef(here);
  useEffect(() => {
    if (stood.current) return;
    const before = document.activeElement as HTMLElement | null;
    if (close.current || !window.matchMedia?.("(pointer: coarse)")?.matches)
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
    for (
      let one = full && !alone ? panel.current : null;
      one && !one.classList.contains("hd-root");
      one = one.parentElement
    )
      for (const other of one.parentElement?.children ?? [])
        if (other !== one && other instanceof HTMLElement && !other.inert && !other.matches(".hd-portal,.hd-toasts")) {
          other.inert = true;
          off.push(other);
        }
    return () => {
      for (const other of off) other.inert = false;
    };
  }, [full, alone]);
  // New words are followed only while the end is in view: a person reading further up is left there.
  const last = turns.at(-1);
  useEffect(() => {
    const el = list.current;
    if (el && !reading.current) el.scrollTop = el.scrollHeight;
  }, [turns.length, last?.text, last?.steps?.length, last?.state, past]);
  // The keyboard or a taller box takes room from the words: who was at their end stays there.
  useEffect(() => {
    const el = list.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const see = new ResizeObserver(() => {
      if (!reading.current) el.scrollTop = el.scrollHeight;
    });
    see.observe(el);
    return () => see.disconnect();
  }, [Panel]);
  useEffect(() => {
    const el = ask.current;
    if (!el) return;
    el.style.blockSize = "auto";
    el.style.blockSize = `${Math.min(el.scrollHeight + 2, 180)}px`;
  }, [text, blocked, Panel]);
  // What was just picked is in view, where the row is longer than the box.
  const had = useRef(0);
  useEffect(() => {
    const more = files.length > had.current;
    had.current = files.length;
    if (more) withIt.current?.lastElementChild?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, [files.length]);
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
    if (busy || blocked || offline || (!text.trim() && !files.length)) return;
    onSend(text.trim(), files);
    setText("");
    place.current = null;
    setFiles([]);
    setAway(false);
    setPast(false);
  };
  const take = (picked: FileList | null) => {
      // Read now: the list is empty as soon as the field is.
      const more = Array.from(picked ?? []);
      setFiles((now) => [...now, ...more]);
    },
    drop = (gone: File) =>
      goesWith(() => {
        setFiles((now) => now.filter((f) => f !== gone));
      });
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
    // On its own on a phone the box would bring the keyboard over the words that were chosen.
    ((alone || here) && touch ? list : ask).current?.focus();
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
        movedUnder();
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
            onClick={goesWith(() => {
              setText(s);
              place.current = null;
              ask.current?.focus();
            })}
          >
            {s}
          </button>
        </li>
      ))}
    </ul>
  );
  const Name = alone ? "h1" : "h2";
  return (
    <>
      {/* Its place in the page stays while it lies over the window: the page is found again where it was left. */}
      {left > 0 && (
        <div
          aria-hidden
          className="hd-assistant-place"
          style={{ blockSize: left, flex: inPage === "fill" ? "1 1 auto" : undefined }}
        />
      )}
      <Panel
        className="hd-assistant"
        data-full={full || undefined}
        data-alone={alone || undefined}
        data-inpage={here ? (inPage === "fill" ? "fill" : true) : undefined}
        data-part={inPage || undefined}
        data-keys={keys || undefined}
        aria-label={calledSo}
        ref={panel}
        onKeyDown={(e) => {
          if (e.key !== "Escape" || e.defaultPrevented || ((alone || here) && !inside)) return;
          // It is taken here: a side panel under it stays open.
          e.preventDefault();
          if (full) onFull!(false);
          else if (inside) toTalk();
          else close.current?.();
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
            <Name className="hd-title-2 hd-grow hd-clip" dir="auto" title={title}>
              {inside ? t.yourTalks : title}
            </Name>
            {talks && !full && !inside && (
              <Button
                className="hd-assistant-talks"
                variant="quiet"
                icon={<MessagesSquare />}
                onClick={() => {
                  movedUnder();
                  flushSync(() => setPast(true));
                  // The button is gone with the conversation: the focus goes to the list that took its place.
                  (panel.current?.querySelector<HTMLElement>(".hd-talks-find input") ?? panel.current)?.focus();
                }}
              >
                {t.talks}
              </Button>
            )}
            {onNew && !(full && talks) && <IconButton label={t.newTalk} icon={<SquarePen />} onClick={fresh} />}
            {onFull && !small && !alone && (
              <IconButton
                label={full ? t.besidePage : t.wholeWindow}
                icon={full ? <Minimize2 /> : <Maximize2 />}
                onClick={() => onFull(!full)}
              />
            )}
            {(inside || onClose) && (
              <IconButton
                label={inside ? t.backToTalk : t.close}
                icon={<X />}
                onClick={inside ? goesWith(toTalk) : onClose}
              />
            )}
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
                  {!!x.pictures?.length && (
                    <span className="hd-shots">
                      {x.pictures.map((p) => (
                        <Sent key={p.id} picture={p} onOpen={() => setLarge({ of: x.pictures!, at: p.id })} />
                      ))}
                    </span>
                  )}
                </div>
              ) : (
                <Answer
                  key={x.id}
                  turn={x}
                  onRetry={busy || offline ? undefined : onRetry}
                  onRate={onRate}
                  onShare={onShare}
                  extra={extra}
                />
              ),
            )}
            {turns.length > 0 && chips}
            {next.length > 0 && last?.from === "assistant" && !busy && !blocked && !offline && (
              <ul className="hd-asks" aria-label={t.askNext}>
                {next.map((q) => (
                  <li key={q}>
                    <button
                      type="button"
                      dir="auto"
                      onClick={goesWith(() => {
                        onSend(q, []);
                        setAway(false);
                      })}
                    >
                      {q}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="hd-assistant-foot" hidden={inside}>
            {away && !inside && (
              <IconButton
                className="hd-assistant-down"
                variant="plain"
                label={t.latest}
                icon={<ArrowDown />}
                onClick={() => {
                  const el = list.current;
                  if (el) el.scrollTop = el.scrollHeight;
                  setAway(false);
                }}
              />
            )}
            {offline !== undefined && !blocked && (
              <div className="hd-assistant-line" role="status">
                {offline && <Notice tone="warning">{offline === true ? t.waitsForLine : offline}</Notice>}
              </div>
            )}
            {blocked ? (
              <Notice tone="warning">{blocked}</Notice>
            ) : (
              <div className="hd-askbox">
                {(about || files.length > 0) && (
                  <div className="hd-row hd-askbox-with" ref={withIt}>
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
                    {files.map((f, i) => {
                      // A phone calls every photo the same: from the second one on they have a number.
                      const nth = files.slice(0, i + 1).filter((x) => x.name === f.name).length;
                      const out = (
                        <button
                          type="button"
                          aria-label={`${t.remove}: ${f.name}${nth > 1 ? ` (${nth})` : ""}`}
                          onClick={drop(f)}
                        >
                          <X />
                        </button>
                      );
                      const byName = (
                        <span key={i} className="hd-chip">
                          <FileText aria-hidden />
                          <bdi className="hd-clip">{f.name}</bdi>
                          {out}
                        </span>
                      );
                      return pictures && f.type.startsWith("image/") ? (
                        <FilePicture key={i} file={f} instead={byName}>
                          {(img) => (
                            <span className="hd-shot">
                              {img}
                              {out}
                            </span>
                          )}
                        </FilePicture>
                      ) : (
                        byName
                      );
                    })}
                  </div>
                )}
                <textarea
                  ref={ask}
                  rows={1}
                  // An empty box has no words to take its side from: then it is the side of the page.
                  dir={text ? "auto" : undefined}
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
                          take(e.target.files);
                          e.target.value = "";
                        }}
                      />
                    </>
                  )}
                  {camera && touch && (
                    <>
                      <IconButton label={t.takePhoto} icon={<Camera />} onClick={() => shutter.current?.click()} />
                      <input
                        ref={shutter}
                        type="file"
                        hidden
                        accept="image/*"
                        capture="environment"
                        aria-label={t.takePhoto}
                        onChange={(e) => {
                          take(e.target.files);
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
                      disabled={busy || !!offline || (!text.trim() && !files.length)}
                      // "Stop" takes its place: the second press of a double one would end the answer.
                      onClick={goesWith(send)}
                    />
                  )}
                </div>
              </div>
            )}
            {note !== false && <p className="hd-note">{note ?? t.canBeWrong}</p>}
          </div>
        </div>
        {large && (
          <Viewer
            papers={large.of.map((p) => ({ ...p, kind: "image" }))}
            at={large.at}
            onAt={(at) => setLarge({ ...large, at })}
            onClose={() => setLarge(null)}
          />
        )}
      </Panel>
    </>
  );
}

export interface ProposedChange {
  field: string;
  before?: ReactNode;
  after: ReactNode;
}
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
          <Button variant="main" busy={state === "busy"} onClick={goesWith(onApply)}>
            {applyLabel}
          </Button>
          {onEdit && (
            <Button disabled={state === "busy"} onClick={onEdit}>
              {t.editFirst}
            </Button>
          )}
          <Button variant="quiet" disabled={state === "busy"} onClick={goesWith(onDiscard)}>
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
      <Button onClick={goesWith(onTake)}>{t.take}</Button>
      <IconButton label={t.leave} icon={<X />} onClick={goesWith(onLeave)} />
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
