import { ChevronLeft, ChevronRight, Maximize2, Pause, Play, SlidersHorizontal, X } from "lucide-react";
import { type CSSProperties, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { useEvent, useRoom, useStored } from "../foundation/hooks";
import { HadiProvider, type Tone, useHadi, useWords } from "../foundation/provider";
import { WALL } from "../words/wall";
import { Button, IconButton } from "./button";
import { Segmented } from "./nav";

export interface WallPage {
  id: string;
  label: string;
  /** What it shows, for whoever chooses the pages of this screen. */ means?: string;
  /** Drawn only while it is shown. Read from across a room: one figure, or seven rows at most. */
  show: () => ReactNode;
}
export interface WallProps {
  /** Where the choices of this screen are kept: in this browser alone, because the television and the desk of one person want different things. */
  name: string;
  pages: WallPage[];
  /** The mark of the application. */
  logo?: ReactNode;
  /** Of what and of when the figures are: the months, the plant, the hour of the data. `tone` where the data is old. */
  facts?: { says: ReactNode; tone?: Tone }[];
  onLeave: () => void;
  /** Seconds for each page at first. */
  every?: 10 | 20 | 30 | 60;
}
interface Chosen {
  off: string[];
  every: number;
  theme: "dark" | "light";
}
const EVERY = [10, 20, 30, 60];
/** The page is drawn for this many points and made larger or smaller as a whole, so that it reads the same on every television. */
const WIDE = 1920,
  HIGH = 1080,
  /** After so long without a move of the mouse the buttons go. */ REST = 3500;

/** The large screen: a television in the plant, or a meeting. The same figures as in the application, a few on each page, and the pages turn by themselves. It holds the screen awake, its buttons come when somebody moves the mouse, and Escape leaves. Give it a page of its own, without the menu. */
export function Wall(props: WallProps) {
  const { locale, dir, link, look, brand, own, digits } = useHadi(),
    [kept, keep] = useStored<Partial<Chosen> | null>(`wall.${props.name}`, null),
    ids = props.pages.map((p) => p.id),
    // What was kept by another version may not fit any more.
    now: Chosen = {
      off: ids.filter((p) => Array.isArray(kept?.off) && kept.off.includes(p)),
      every: EVERY.includes(kept?.every ?? 0) ? kept!.every! : (props.every ?? 20),
      theme: kept?.theme === "light" ? "light" : "dark",
    };
  if (now.off.length >= ids.length) now.off = [];
  return (
    <HadiProvider {...{ locale, dir, link, look, brand, digits }} strings={own} density="board" theme={now.theme}>
      <Screen {...props} now={now} onChoose={(next) => keep({ ...now, ...next })} />
    </HadiProvider>
  );
}
function Screen({
  pages: all,
  logo,
  facts = [],
  onLeave,
  now,
  onChoose,
}: WallProps & { now: Chosen; onChoose: (next: Partial<Chosen>) => void }) {
  const { dir } = useHadi(),
    t = useWords(WALL),
    box = useRef<HTMLDivElement>(null),
    { w, h } = useRoom(box, { w: WIDE, h: HIGH }),
    narrow = w < 960,
    scale = narrow ? 0.62 : Math.min(w / WIDE, h / HIGH),
    pages = all.filter((p) => !now.off.includes(p.id)),
    [turn, setTurn] = useState({ page: pages[0]?.id, n: 0 }),
    at = Math.max(
      0,
      pages.findIndex((p) => p.id === turn.page),
    ),
    page = pages[at],
    [stands, setStands] = useState(false),
    [setsUp, setSetsUp] = useState(false),
    holds = stands || setsUp || pages.length < 2;
  const step = (by: number) =>
      setTurn(({ n }) => ({ page: pages[(at + by + pages.length) % pages.length]?.id, n: n + 1 })),
    next = useEvent(() => step(1));
  useEffect(() => {
    if (holds) return;
    const timer = setTimeout(next, now.every * 1000);
    return () => clearTimeout(timer);
  }, [turn, holds, now.every, next]);

  const left = useRef(false);
  const leave = () => {
    if (left.current) return; // the end of the full screen says it once more
    left.current = true;
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    onLeave();
  };
  /** Escape: first the settings, then the screen. */
  const ends = useEvent(() => (setsUp ? setSetsUp(false) : leave()));
  useWholeEnds(ends);
  useAwake();
  const [seen, wake] = useResting(box, setsUp);
  const key = useEvent((e: KeyboardEvent) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const on = e.target as HTMLElement;
    if (e.key === "Escape") {
      e.preventDefault();
      return ends();
    }
    if (on.closest?.("input,[role=radiogroup]") || (e.key === " " && on.closest?.("button"))) return;
    const way = dir === "rtl" ? -1 : 1,
      does = {
        ArrowRight: () => step(way),
        PageDown: () => step(1),
        ArrowLeft: () => step(-way),
        PageUp: () => step(-1),
        " ": () => setStands((s) => !s),
      }[e.key];
    if (!does) return;
    e.preventDefault();
    does();
  });
  useEffect(() => {
    // Before anything else hears it: the words of a button that is pointed at would take the first Escape for themselves.
    document.addEventListener("keydown", key, true);
    return () => document.removeEventListener("keydown", key, true);
  }, [key]);
  const [Back, On] = dir === "rtl" ? [ChevronRight, ChevronLeft] : [ChevronLeft, ChevronRight];
  return (
    <div
      ref={box}
      className="hd-wall"
      data-rests={!seen || undefined}
      data-narrow={narrow || undefined}
      onPointerMove={wake}
      onPointerDown={wake}
      onFocus={wake}
      onBlur={wake}
    >
      <div
        className="hd-wall-page"
        style={{ zoom: scale, inlineSize: w / scale, blockSize: narrow ? undefined : h / scale }}
      >
        <header>
          {logo && <span className="hd-wall-logo">{logo}</span>}
          <h1 aria-live={stands ? "polite" : "off"}>{page?.label}</h1>
          <p>
            {facts.map((f, i) => (
              <span key={i} data-tone={f.tone}>
                {f.says}
              </span>
            ))}
            <Clock />
          </p>
          <div className="hd-wall-bar" role="toolbar" aria-label={t.wallBar}>
            <IconButton label={t.previous} icon={<Back />} onClick={() => step(-1)} />
            <Button icon={stands ? <Play /> : <Pause />} onClick={() => setStands(!stands)}>
              {stands ? t.wallGo : t.wallPause}
            </Button>
            <IconButton label={t.next} icon={<On />} onClick={() => step(1)} />
            <Button icon={<SlidersHorizontal />} aria-expanded={setsUp} onClick={() => setSetsUp(!setsUp)}>
              {t.wallSet}
            </Button>
            <Whole />
            <Button icon={<X />} onClick={leave}>
              {t.wallLeave}
            </Button>
          </div>
        </header>
        <main className="hd-wall-body" key={`${page?.id} ${turn.n}`}>
          {page?.show()}
        </main>
        <footer>
          <ol style={{ "--every": `${now.every}s` } as CSSProperties} data-stands={holds || undefined}>
            {pages.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  aria-current={p === page || undefined}
                  onClick={() => setTurn(({ n }) => ({ page: p.id, n: n + 1 }))}
                >
                  <span>
                    <i key={p === page ? `${turn.n} ${holds}` : ""} />
                  </span>
                  {p.label}
                </button>
              </li>
            ))}
          </ol>
        </footer>
        {setsUp && <SetUp {...{ all, now, onChoose }} onClose={() => setSetsUp(false)} />}
      </div>
    </div>
  );
}
/** Escape leads back: from the whole screen the browser takes the key itself, and says only that it is over. */
function useWholeEnds(leave: () => void) {
  useEffect(() => {
    let was = !!document.fullscreenElement;
    const turned = () => {
      if (was && !document.fullscreenElement) leave();
      was = !!document.fullscreenElement;
    };
    document.addEventListener("fullscreenchange", turned);
    return () => document.removeEventListener("fullscreenchange", turned);
  }, [leave]);
}
/** A television that nobody touches would go dark. Not every browser can keep it on, and one that cannot goes on as it does. */
function useAwake() {
  useEffect(() => {
    let lock: { release: () => Promise<void> } | undefined,
      gone = false;
    const ask = () => {
      if (document.visibilityState !== "visible" || !("wakeLock" in navigator)) return;
      navigator.wakeLock.request("screen").then(
        (l) => {
          if (gone) void l.release();
          else lock = l;
        },
        () => undefined,
      );
    };
    ask();
    document.addEventListener("visibilitychange", ask);
    return () => {
      gone = true;
      document.removeEventListener("visibilitychange", ask);
      void lock?.release().catch(() => undefined);
    };
  }, []);
}
/** Whether somebody is at it: then the buttons are there. */
function useResting(box: { current: HTMLElement | null }, stays: boolean): [boolean, () => void] {
  const [seen, setSeen] = useState(true),
    [moved, setMoved] = useState(0),
    last = useRef(0);
  useEffect(() => {
    if (!seen || stays) return;
    const timer = setTimeout(() => {
      // Whoever goes through the buttons with the keyboard keeps them.
      if (!box.current?.querySelector(".hd-wall-bar :focus-visible")) setSeen(false);
    }, REST);
    return () => clearTimeout(timer);
  }, [seen, moved, stays, box]);
  return [
    seen,
    () => {
      setSeen(true);
      if (Date.now() - last.current > 500) setMoved((last.current = Date.now()));
    },
  ];
}
function Clock() {
  const { format } = useHadi(),
    [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 5000);
    return () => clearInterval(timer);
  }, []);
  return <time>{format.time(now)}</time>;
}
/** The whole screen, out of a press alone: a browser gives it for nothing else. One that refuses shows the page in its window. */
function Whole() {
  const t = useWords(WALL),
    [on, setOn] = useState(() => !!document.fullscreenElement);
  useEffect(() => {
    const turned = () => setOn(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", turned);
    return () => document.removeEventListener("fullscreenchange", turned);
  }, []);
  return on || !document.fullscreenEnabled ? null : (
    <Button
      icon={<Maximize2 />}
      onClick={() => void document.documentElement.requestFullscreen().catch(() => undefined)}
    >
      {t.wallWhole}
    </Button>
  );
}
function SetUp({
  all,
  now,
  onChoose,
  onClose,
}: {
  all: WallPage[];
  now: Chosen;
  onChoose: (next: Partial<Chosen>) => void;
  onClose: () => void;
}) {
  const t = useWords(WALL),
    id = useId(),
    alone = all.length - now.off.length === 1;
  return (
    <section className="hd-wall-set" aria-labelledby={id}>
      <header>
        <h2 id={id}>{t.wallSet}</h2>
        <IconButton label={t.close} icon={<X />} onClick={onClose} />
      </header>
      <fieldset>
        <legend>{t.wallPages}</legend>
        {all.map((p) => {
          const on = !now.off.includes(p.id);
          return (
            <label key={p.id}>
              <input
                type="checkbox"
                checked={on}
                disabled={on && alone}
                onChange={() => onChoose({ off: on ? [...now.off, p.id] : now.off.filter((x) => x !== p.id) })}
              />
              <span>
                <b>{p.label}</b>
                <small>{on && alone ? t.wallLast : p.means}</small>
              </span>
            </label>
          );
        })}
      </fieldset>
      <p>{t.wallEvery}</p>
      <Segmented
        label={t.wallEvery}
        value={String(now.every)}
        onChange={(v) => onChoose({ every: Number(v) })}
        options={EVERY.map((s) => ({ value: String(s), label: String(s) }))}
      />
      <p>{t.wallTheme}</p>
      <Segmented
        label={t.wallTheme}
        value={now.theme}
        onChange={(v) => onChoose({ theme: v as Chosen["theme"] })}
        options={[
          { value: "dark", label: t.wallDark },
          { value: "light", label: t.wallLight },
        ]}
      />
    </section>
  );
}

/** The first page of a large screen: the one figure that matters, what it is against, and up to five others beside it. */
export function WallStand({
  main,
  others,
}: {
  main: {
    name: string;
    tone?: Tone;
    figure: ReactNode;
    /** “of 212 orders”. */ of?: ReactNode;
    /** Against last time, in words: “12 more than on 18 Dec”. */ than?: { says: string; tone?: Tone };
    /** A chart of how it came there. */ children?: ReactNode;
  };
  others: { name: string; figure: ReactNode; says?: string; tone?: Tone }[];
}) {
  return (
    <div className="hd-wall-stand">
      <section>
        <h2 data-hue={main.tone ?? "neutral"}>
          <i aria-hidden />
          {main.name}
        </h2>
        <p className="hd-wall-hero">
          <strong>{main.figure}</strong> {main.of && <span>{main.of}</span>}
        </p>
        {main.than && (
          <p className="hd-wall-than" data-tone={main.than.tone}>
            {main.than.says}
          </p>
        )}
        {main.children}
      </section>
      <ul>
        {others.map((o) => (
          <li key={o.name} data-hue={o.tone ?? "neutral"}>
            <strong>{o.figure}</strong>
            <div>
              <h2>
                <i aria-hidden />
                {o.name}
              </h2>
              {o.says && <p>{o.says}</p>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
export interface WallRow {
  key: string;
  name: string;
  sub?: string;
  /** What to do, or its state: a `Badge`. */ state?: ReactNode;
  /** The figure they stand in order of. It has a bar behind it. */ figure: number;
  /** Two more facts at most. */ more?: ReactNode[];
}
/** The worst ones on a large screen: seven rows at most, the figure they stand in order of as a bar, and how many more there are. */
export function WallRows({
  heads,
  rows,
  tone = "warning",
  left,
  empty,
}: {
  /** The name of the first column, of the state, of the figure, then of each fact in `more`. */
  heads: { name: string; state?: string; figure: string; more?: string[] };
  rows: WallRow[];
  tone?: Tone;
  /** “and 14 more materials”. */ left?: string;
  /** What is said when there is none: that is good news. */ empty: string;
}) {
  const { format } = useHadi(),
    here = rows.slice(0, 7),
    most = Math.max(1, ...here.map((r) => r.figure));
  if (!here.length) return <p className="hd-wall-none">{empty}</p>;
  return (
    <div className="hd-wall-list">
      <table>
        <thead>
          <tr>
            <th scope="col">{heads.name}</th>
            {heads.state && <th scope="col">{heads.state}</th>}
            <th scope="col">{heads.figure}</th>
            {heads.more?.map((m) => (
              <th key={m} scope="col" data-kind="number">
                {m}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {here.map((r) => (
            <tr key={r.key}>
              <th scope="row">
                <b>{r.name}</b>
                {r.sub && <small>{r.sub}</small>}
              </th>
              {heads.state && <td>{r.state}</td>}
              <td data-head={heads.figure}>
                <span className="hd-wall-meter" data-hue={tone}>
                  <span aria-hidden>
                    <i style={{ inlineSize: `${(100 * r.figure) / most}%` }} />
                  </span>
                  <b>{format.number(r.figure)}</b>
                </span>
              </td>
              {heads.more?.map((m, i) => (
                <td key={m} data-kind="number" data-head={m}>
                  {r.more?.[i]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {left && <p>{left}</p>}
    </div>
  );
}
