import { ArrowRight, BookOpen, ArrowLeft, X } from "lucide-react";
import { type ReactNode, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cx } from "../foundation/hooks";
import { Link, type Tone, useHadi, useWords } from "../foundation/provider";
import { STORY } from "../words/story";
import { Button, IconButton } from "./button";

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}
/** Beside what is lit and never over it, where there is room: under it, over it, at its end, at its start. Where there is none, such as beside a list that fills the page, at the foot of the window. Nothing lit: in the middle. `far`: along its other edge. */
export function besideOf(
  lit: Box | null,
  card: { width: number; height: number },
  room: { width: number; height: number },
  far = false,
): { left: number; top: number } {
  const GAP = 14,
    EDGE = 12,
    within = (v: number, size: number, most: number) => Math.round(Math.max(EDGE, Math.min(v, most - size - EDGE))),
    place = (left: number, top: number) => ({
      left: within(left, card.width, room.width),
      top: within(top, card.height, room.height),
    });
  if (!lit) return place((room.width - card.width) / 2, (room.height - card.height) / 2);
  const right = lit.left + lit.width,
    bottom = lit.top + lit.height,
    along = far ? right - card.width : lit.left;
  if (bottom + GAP + card.height + EDGE <= room.height) return place(along, bottom + GAP);
  if (lit.top - GAP - card.height >= EDGE) return place(along, lit.top - GAP - card.height);
  if (right + GAP + card.width + EDGE <= room.width) return place(right + GAP, lit.top);
  if (lit.left - GAP - card.width >= EDGE) return place(lit.left - GAP - card.width, lit.top);
  return place((room.width - card.width) / 2, room.height);
}
/** Where the first of these stands, as far as it is in the window. A page that was moved down is moved to it first. */
function litBox(names: string[]): Box | null {
  for (const name of names) {
    const el = [...document.querySelectorAll<HTMLElement>(name)].find(
      (e) => !e.closest(".hd-lit") && (e.checkVisibility?.() ?? true),
    );
    if (!el) continue;
    let r = el.getBoundingClientRect();
    if (r.bottom < 24 || r.top > innerHeight - 24) {
      el.scrollIntoView?.({ block: "nearest" });
      r = el.getBoundingClientRect();
    }
    const left = Math.max(4, r.left - 6),
      top = Math.max(4, r.top - 6),
      right = Math.min(innerWidth - 4, r.right + 6),
      bottom = Math.min(innerHeight - 4, r.bottom + 6);
    if (right - left > 8 && bottom - top > 8) return { left, top, width: right - left, height: bottom - top };
  }
  return null;
}
const same = (a: Box | null, b: Box | null) =>
  a === b || (!!a && !!b && a.left === b.left && a.top === b.top && a.width === b.width && a.height === b.height);
/** So long a page may take to come before the step is told without it. */
const PATIENCE = 6000;

/** A window over the whole page that darkens all of it but one place, with a card beside that place. */
function Lit({
  step,
  lit = [],
  far,
  there,
  className,
  labelledBy,
  describedBy,
  onEnd,
  onKey,
  children,
}: {
  step: string;
  lit?: string[];
  far?: boolean;
  there?: () => boolean;
  className?: string;
  labelledBy: string;
  describedBy: string;
  onEnd: () => void;
  onKey: (by: 1 | -1) => void;
  children: ReactNode;
}) {
  const { portal, dir } = useHadi();
  const [box, setBox] = useState<Box | null>(null),
    [late, setLate] = useState(""),
    [place, setPlace] = useState<{ left: number; top: number } | null>(null),
    frame = useRef<HTMLDialogElement>(null),
    card = useRef<HTMLDivElement>(null);
  const look = () => {
    if (!card.current) return;
    const now = !there || there() ? litBox(lit) : null;
    setBox((was) => (same(was, now) ? was : now));
    const { offsetWidth: width, offsetHeight: height } = card.current;
    // While the next page is on its way the card stays where it was.
    const then =
      now || !lit.length || late === step || !place
        ? besideOf(now, { width, height }, { width: innerWidth, height: innerHeight }, dir === "rtl" ? !far : far)
        : place;
    if (then.left !== place?.left || then.top !== place.top) setPlace(then);
  };
  const now = useRef({ look, onEnd, onKey });
  useLayoutEffect(() => {
    now.current = { look, onEnd, onKey };
  });
  // The page comes when it comes, and moves while its lists arrive: so it is looked at again and again.
  useEffect(() => {
    const first = requestAnimationFrame(() => now.current.look()),
      timer = setInterval(() => now.current.look(), 100),
      patience = setTimeout(() => setLate(step), PATIENCE);
    return () => {
      cancelAnimationFrame(first);
      clearInterval(timer);
      clearTimeout(patience);
    };
  }, [step]);
  useEffect(() => {
    const it = frame.current,
      back = document.activeElement;
    // Its place comes a moment after the first drawing.
    if (!it) return;
    it.showModal?.();
    it.querySelector<HTMLElement>(".hd-btn-main")?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      // The keys of the page, such as Ctrl and K, wait until it is over.
      e.stopPropagation();
      if (e.key === "Escape") {
        e.preventDefault();
        now.current.onEnd();
      } else if (!e.ctrlKey && !e.metaKey && !e.altKey && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        e.preventDefault();
        const on = (e.key === "ArrowRight") === (getComputedStyle(it).direction !== "rtl");
        now.current.onKey(on ? 1 : -1);
      }
    };
    window.addEventListener("keydown", key, true);
    return () => {
      window.removeEventListener("keydown", key, true);
      it.close?.();
      if (back instanceof HTMLElement && back.isConnected) back.focus({ preventScroll: true });
    };
  }, [portal]);
  if (!portal) return null;
  return createPortal(
    <dialog
      ref={frame}
      className="hd-lit"
      aria-modal="true"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onCancel={(e) => {
        e.preventDefault();
        onEnd();
      }}
    >
      <span className="hd-lit-light" data-on={!!box || undefined} aria-hidden style={box ?? undefined} />
      <div
        ref={card}
        className={cx("hd-lit-card", className)}
        data-placed={!!place || undefined}
        style={place ?? undefined}
      >
        {children}
      </div>
    </dialog>,
    portal,
  );
}

export interface TourStop {
  id: string;
  title: string;
  text: ReactNode;
  /** `Sign` of what it speaks of. */
  sign?: ReactNode;
  /** What is lit: css selectors, the first of them that is in sight. */
  lit?: string[];
  /** The card stands along the far edge of it: what the words speak of stands under its beginning. */
  far?: boolean;
  /** Opens the page it speaks of. */
  onShow?: () => void;
  /** That page is there. Until then nothing is lit, and the card stays where it was. */
  there?: () => boolean;
}
export interface TourProps {
  stops: TourStop[];
  /** Read to its end, or left before. The application keeps for this person that it was shown, and leads back to where they were. */
  onEnd: (whole: boolean) => void;
  /** Under the words of the last stop: where it can be seen again. */
  again?: ReactNode;
}
/** Shows a person round on their first sign-in: three to six places on the real pages, one after the other, each lit with a card beside it. */
export function Tour({ stops, onEnd, again }: TourProps) {
  const t = useWords(STORY),
    id = useId(),
    [n, setN] = useState(0),
    next = useRef<HTMLButtonElement>(null),
    stop = stops[Math.min(n, stops.length - 1)],
    last = n >= stops.length - 1;
  const turn = (by: number) => {
    if (n + by < 0) return;
    if (n + by >= stops.length) return onEnd(true);
    setN(n + by);
  };
  const show = useRef(stop?.onShow);
  useLayoutEffect(() => {
    show.current = stop?.onShow;
  });
  useEffect(() => {
    show.current?.();
    // After the window is open: before that nothing in it takes the focus.
    next.current?.focus({ preventScroll: true });
  }, [n]);
  if (!stop) return null;
  return (
    <Lit
      step={stop.id}
      lit={stop.lit}
      far={stop.far}
      there={stop.there}
      labelledBy={`${id}t`}
      describedBy={`${id}d`}
      onEnd={() => onEnd(false)}
      onKey={(by) => {
        if (by < 0 || !last) turn(by);
      }}
    >
      <div className="hd-lit-head">
        {stop.sign}
        <h2 id={`${id}t`} aria-live="polite">
          {stop.title}
        </h2>
        <span className="hd-lit-steps" role="img" aria-label={`${n + 1} ${t.of} ${stops.length}`}>
          {stops.map((s, i) => (
            <i key={s.id} data-on={i <= n || undefined} />
          ))}
        </span>
      </div>
      <div aria-live="polite">
        <p id={`${id}d`}>{stop.text}</p>
        {last && again && <p className="hd-note">{again}</p>}
      </div>
      <div className="hd-lit-foot">
        {!last && (
          <button type="button" className="hd-lit-skip" onClick={() => onEnd(false)}>
            {t.skipTour}
          </button>
        )}
        {n > 0 && (
          <Button variant="quiet" onClick={() => turn(-1)}>
            {t.back}
          </Button>
        )}
        <Button ref={next} variant="main" onClick={() => turn(1)}>
          {last ? t.done : t.next}
        </Button>
      </div>
    </Lit>
  );
}

export interface StoryPart {
  /** The finding in one sentence, with today's figure in it: "7 orders wait for one material". */
  title: string;
  text?: ReactNode;
  /** What is lit on the page: css selectors, the first of them that is in sight. None: the card stands in the middle. */
  lit?: string[];
  /** `StoryRows`, `StoryColumns`, `Parts`, or `Decisions` in the last part. */
  body?: ReactNode;
}
export interface StoryProps {
  /** Name of the page. */
  page: string;
  /** `Sign` of the page, as in the menu. */
  sign?: ReactNode;
  /** Which chapter it is, where the pages tell one story after the other. */
  chapter?: { n: number; of: number };
  /** Null while its figures are on their way. What the page is for, how it stands now, what that means, and what there is to decide. */
  parts: { question: StoryPart; now: StoryPart; meaning: StoryPart; decide: StoryPart } | null;
  /** The figures did not come. */
  failed?: { text: ReactNode; onRetry: () => void };
  /** One quiet line, such as that the story speaks of the whole list while the page is filtered. */
  note?: ReactNode;
  /** The story of the next page. The application goes there and opens it. */
  next?: { page: string; onGo: () => void };
  onClose: () => void;
}
const ORDER = ["question", "now", "meaning", "decide"] as const;
/** The story of a page, told on the page itself in four parts, each with the figures as they are now and its place lit: the question it answers, how it stands, what that means, what there is to decide. */
export function Story({ page, sign, chapter, parts, failed, note, next: after, onClose }: StoryProps) {
  const { dir } = useHadi(),
    t = useWords(STORY),
    id = useId(),
    [n, setN] = useState(0),
    go = useRef<HTMLButtonElement>(null),
    top = useRef<HTMLDivElement>(null),
    beat = ORDER[n]!,
    last = n === ORDER.length - 1,
    names = { question: t.storyQuestion, now: t.storyNow, meaning: t.storyMeaning, decide: t.storyDecide };
  const told: StoryPart =
    parts?.[beat] ??
    (failed
      ? { title: t.storyFailed, text: failed.text, body: <Button onClick={failed.onRetry}>{t.tryAgain}</Button> }
      : { title: t.loading });
  const turn = useCallback((by: number) => setN((n) => Math.max(0, Math.min(ORDER.length - 1, n + by))), []);
  useEffect(() => {
    go.current?.focus({ preventScroll: true });
    top.current?.scrollIntoView?.({ block: "nearest" });
  }, [n]);
  const On = dir === "rtl" ? ArrowLeft : ArrowRight;
  return (
    <Lit
      className="hd-story"
      step={`${beat} ${!!parts}`}
      lit={told.lit}
      labelledBy={`${id}t`}
      describedBy={`${id}d`}
      onEnd={onClose}
      onKey={turn}
    >
      <div ref={top} className="hd-story-head">
        {sign}
        <span className="hd-note hd-grow">
          <b>{page}</b>
          {chapter && (
            <>
              {t.comma}
              {t.chapter(chapter.n, chapter.of)}
            </>
          )}
        </span>
        <IconButton label={t.close} icon={<X />} tip={false} onClick={onClose} />
      </div>
      <ol className="hd-story-beats" aria-label={t.storyParts}>
        {ORDER.map((b, i) => (
          <li key={b}>
            <button
              type="button"
              aria-current={i === n ? "step" : undefined}
              data-on={i <= n || undefined}
              onClick={() => setN(i)}
            >
              {names[b]}
            </button>
          </li>
        ))}
      </ol>
      <div className="hd-story-told" aria-live="polite">
        <h2 id={`${id}t`}>{told.title}</h2>
        <div id={`${id}d`}>{told.text}</div>
        {parts && note && <p className="hd-note">{note}</p>}
      </div>
      {told.body && (
        // The ways out of the story lead to other pages, some to this one: it ends with them.
        <div
          onClick={(e) => {
            if (!e.ctrlKey && !e.metaKey && (e.target as Element).closest(".hd-decisions :is(a,button)")) onClose();
          }}
        >
          {told.body}
        </div>
      )}
      <div className="hd-lit-foot">
        {n > 0 && (
          <Button variant="quiet" className="hd-lit-skip" onClick={() => turn(-1)}>
            {t.back}
          </Button>
        )}
        {!last ? (
          <Button ref={go} variant="main" onClick={() => turn(1)}>
            {t.next}
          </Button>
        ) : after ? (
          <Button
            ref={go}
            variant="main"
            onClick={() => {
              onClose();
              after.onGo();
            }}
          >
            {t.nextStory}
            {after.page}
            <On aria-hidden />
          </Button>
        ) : (
          <Button ref={go} variant="main" onClick={onClose}>
            {t.done}
          </Button>
        )}
      </div>
    </Lit>
  );
}
/** The book that opens the story of a page. It stands in the corner of every page that has one, at one place on all of them. */
export function StoryButton({ onOpen, open }: { onOpen: () => void; open?: boolean }) {
  const t = useWords(STORY);
  return (
    <IconButton
      label={t.story}
      icon={<BookOpen />}
      aria-haspopup="dialog"
      aria-expanded={!!open}
      className="hd-story-open"
      onClick={onOpen}
    />
  );
}

export interface Decision {
  id: string;
  /** How many wait for it, or another short figure. */
  figure: ReactNode;
  /** What to do, first word a verb: "Chase the supplier". */
  says: string;
  why?: ReactNode;
  tone?: Tone;
  /** Where it is done. */
  href?: string;
  /** In place of `href`: goes to the place on this page. */
  onGo?: () => void;
}
/** What there is to decide, each with how many wait for it and the way to where it is done. The last part of a `Story`, or the head of a page. */
export function Decisions({ items, label }: { items: Decision[]; label: string }) {
  const { dir } = useHadi(),
    On = dir === "rtl" ? ArrowLeft : ArrowRight;
  return (
    <ul className="hd-decisions" aria-label={label}>
      {items.map((d) => {
        const said = (
          <>
            <b>{d.figure}</b>
            <span>
              <strong>{d.says}</strong>
              {d.why && <small>{d.why}</small>}
            </span>
            <On aria-hidden />
          </>
        );
        return (
          <li key={d.id} data-tone={d.tone ?? "neutral"}>
            {d.href ? (
              <Link href={d.href}>{said}</Link>
            ) : (
              <button type="button" onClick={d.onGo}>
                {said}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
export interface StoryRow {
  id: string;
  label: string;
  why?: string;
  value: number;
  tone?: Tone | "main" | "rest";
  /** In place of the number. */
  figure?: string;
}
/** The largest few, one under the other, each with a bar as long as its number is large. The first five: the list itself is on the page. */
export function StoryRows({ rows, most = 5 }: { rows: StoryRow[]; most?: number }) {
  const { format } = useHadi(),
    shown = rows.slice(0, most),
    top = Math.max(1e-9, ...shown.map((r) => r.value));
  return (
    <ul className="hd-story-rows">
      {shown.map((r) => (
        <li key={r.id}>
          <span>
            <span>{r.label}</span>
            {r.why && <small>{r.why}</small>}
          </span>
          <b>{r.figure ?? format.number(r.value)}</b>
          <span className="hd-story-meter" aria-hidden>
            <i data-tone={r.tone ?? "main"} style={{ inlineSize: `${(Math.max(0, r.value) / top) * 100}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}
/** Bars beside each other along the time, those under zero under the line. Where they are many, only the first, the highest and the last have words. */
export function StoryColumns({ columns, label }: { columns: StoryRow[]; label: string }) {
  const { format } = useHadi(),
    high = Math.max(0, ...columns.map((c) => c.value)),
    low = Math.min(0, ...columns.map((c) => c.value)),
    all = high - low || 1,
    few = columns.length <= 8,
    end = columns.length - 1,
    peak = columns.findIndex((c) => c.value === (high || low)),
    named = (i: number) => few || i === 0 || i === end || (i === peak && i > 3 && i < end - 3);
  return (
    <ol className="hd-story-columns" data-few={few || undefined} aria-label={label}>
      {columns.map((c, i) => (
        <li key={c.id}>
          <b data-off={!named(i) || undefined}>{c.figure ?? format.number(c.value)}</b>
          <span aria-hidden>
            <i
              data-tone={c.tone ?? (c.value < 0 ? "danger" : "main")}
              style={{
                insetBlockStart: `${((high - Math.max(0, c.value)) / all) * 100}%`,
                blockSize: `${(Math.abs(c.value) / all) * 100}%`,
              }}
            />
          </span>
          <small data-off={!named(i) || undefined}>{c.label}</small>
        </li>
      ))}
    </ol>
  );
}
