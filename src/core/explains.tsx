import { FileText, MousePointerClick } from "lucide-react";
import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { daysBetween } from "../foundation/format";
import { useHadi } from "../foundation/provider";
import { askMark, askTable, explain, type Meaning } from "./meaning";
import { Badge } from "./show";

/** A hand that rests so long wants to know. Where a card was open a moment ago the next comes sooner; a head is passed more often than asked. In milliseconds. */
const REST = 420,
  NEXT = 130,
  LEAVE = 180,
  MOVED = 5,
  GAP = 8;
const TYPES = "input,textarea,select,[contenteditable='true']";
/** What has a card or a hint of its own: there this one stays closed. */
const OWN = `[data-state]:not(tr,table,[role=tab],.hd-dialog,.hd-drawer),.hd-plot,.hd-grip,[role=separator],[data-explains-off],${TYPES}`;
/** What stands over the page. */
const OVER = ".hd-dialog,.hd-drawer,.hd-float,.hd-lit,.hd-ring-over,[role=menu],[role=listbox]";
/** What a press does something with. */
const PRESSED = "a,button,input,label,summary,[role=button],[role=tab],[role=menuitem]";

interface Subject {
  /** The same one is not opened twice. */
  el: HTMLElement | SVGElement;
  /** What must stay in sight: the row, or the thing itself. */
  row: HTMLElement | SVGElement;
  what: Meaning;
}
const textOf = (el: Element) => (el.textContent ?? "").replace(/\s+/g, " ").trim();
/** The words that are drawn, without those only a screen reader has. */
const drawnIn = (el: Element): string[] => {
  if (el.matches(".hd-sr,[hidden],[aria-hidden=true],svg")) return [];
  const own = [...el.childNodes]
    .map((n) => (n instanceof Text ? n.data : ""))
    .join("")
    .replace(/\s+/g, " ")
    .trim();
  return [own, ...[...el.children].flatMap(drawnIn)].filter(Boolean);
};
/** The words of a tab or a choice, without those that say what waits there. */
const namedBy = (e: Element) => {
  const waits = [...e.querySelectorAll("[data-waits]")].map(textOf);
  return drawnIn(e)
    .filter((w) => !waits.includes(w))
    .join(" ");
};
type Words = Record<string, Meaning>;
type Find = (el: Element) => Meaning | null | undefined;

/** From the inside out: what was marked, a cell with its column, a state, a word the application explains. */
export function subjectOf(from: Element | null, words: Words, find?: Find): Subject | null {
  let state: Subject | null = null;
  const known = (name: string) => (Object.hasOwn(words, name) ? { title: name, ...words[name] } : null);
  for (let e: Element | null = from; e && !e.classList.contains("hd-root"); e = e.parentElement) {
    if (!(e instanceof HTMLElement || e instanceof SVGElement)) continue;
    if (e.matches(OWN)) return null;
    const row = e.closest<HTMLElement>("tr,li") ?? e,
      own = askMark(e) ?? find?.(e);
    if (own) return { el: e, row, what: own };
    const about = e.dataset.about && known(e.dataset.about);
    if (about) return { el: e, row, what: about };
    if (!state && e.matches(".hd-status,.hd-badge")) {
      const what = known(textOf(e));
      if (what) state = { el: e, row, what };
    }
    if (e.matches("[role=tab],.hd-tabs>a,.hd-segmented>*,.hd-legend li,.hd-parts li")) {
      const [, name = "", count] = /^(.*?)\s*([\d.,٠-٩]+)?$/.exec(namedBy(e)) ?? [],
        what = known(name);
      if (what) return { el: e, row: e, what: { ...what, value: what.value ?? (count ? { text: count } : undefined) } };
      if (state) return state;
    }
    const column = e.dataset.column;
    if (column) {
      const what = ofCell(e as HTMLElement, column);
      return what ? { el: e, row, what } : state;
    }
    if (e.matches("dt,dd")) {
      const pair = e.parentElement!,
        name = e.matches("dt") ? e : pair.querySelector("dt"),
        what = name && known(textOf(name));
      if (what && !pair.dataset.column)
        return { el: pair.matches("dl") ? e : pair, row: pair.matches("dl") ? e : pair, what };
    }
  }
  return state;
}
function ofCell(e: HTMLElement, column: string): Meaning | null {
  const line = e.closest<HTMLElement>("[data-key]"),
    row = line?.dataset.key ?? null,
    what = askTable(e, column, row);
  if (!what) return null;
  if (!line) return what;
  // The table says what its column means: of which row, and how much, is read where it stands.
  const first = line.querySelector<HTMLElement>("th[data-column],.hd-card-head [data-column]"),
    [text = "", unit] = drawnIn(e.querySelector("dd") ?? e),
    figure = !!e.dataset.kind && !!text && text.length < 16;
  return {
    ...what,
    of: what.of ?? (first && first !== e ? drawnIn(first).join(" ") : undefined),
    value: what.value ?? (figure ? { text, unit: unit && unit.length < 16 ? unit : undefined } : undefined),
  };
}

export interface ExplainsProps {
  /** One short line for a word that somebody new cannot guess, by the word as it is drawn: a tab, a choice, a name beside its value. It says the same wherever the word stands, over every row too. */
  words?: Record<string, Meaning>;
  /** For what the library cannot know, such as a link to an order: gets each element from the inside out until it answers. Keep it the same function from one drawing to the next. */
  find?: (el: Element) => Meaning | null | undefined;
}
/** One card for the whole application, once inside `HadiProvider`: a mouse that rests, a finger that taps what does nothing else, or "?" on what has the focus opens it. It says what is not in sight about the figure, the state or the name there, beside it and never over it; with nothing new to say it stays closed. A column says it with `about`, one thing with `explain`, the application's words with `words`. */
export function Explains({ words = {}, find }: ExplainsProps) {
  const { portal, dir } = useHadi();
  const [on, setOn] = useState<(Subject & { keys: boolean; nth: number }) | null>(null);
  const card = useRef<HTMLDivElement>(null),
    now = useRef({ on, words, find }),
    /** Puts the card where it belongs again. False: what it speaks of is no longer in sight. */
    placed = useRef<(() => boolean) | null>(null);
  useLayoutEffect(() => {
    now.current = { on, words, find };
  });
  const show = useCallback(
    (next: Subject | null, keys = false) =>
      setOn((was) =>
        next && was?.el === next.el && (was.keys || !keys) && was.el.isConnected
          ? was
          : next && { ...next, keys, nth: (was?.nth ?? 0) + 1 },
      ),
    [],
  );

  useEffect(() => {
    let rest: ReturnType<typeof setTimeout> | undefined,
      shut: ReturnType<typeof setTimeout> | undefined,
      last = { x: 0, y: 0 },
      was = 0,
      /** The touch that shuts the card does nothing else: what lies there was covered, or not meant. */
      shuts = false;
    const open = () => !!now.current.on,
      byKeys = () => !!now.current.on?.keys;
    const covered = (el: Element | null) => [...document.querySelectorAll(OVER)].some((o) => !el || !o.contains(el));
    const lookAt = (el: Element | null) =>
      !el || covered(el) ? null : subjectOf(el, now.current.words, now.current.find);
    const still = () => {
      clearTimeout(rest);
      clearTimeout(shut);
    };
    const leave = () => {
      still();
      if (open())
        shut = setTimeout(() => {
          was = Date.now();
          show(null);
        }, LEAVE);
    };
    const close = () => {
      still();
      if (open()) show(null);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.buttons) return;
      if (Math.hypot(e.clientX - last.x, e.clientY - last.y) < MOVED) return;
      last = { x: e.clientX, y: e.clientY };
      const el = e.target instanceof Element ? e.target : null,
        soon = open() || Date.now() - was < 300;
      leave();
      // What lies there is looked up when the hand rests, not at every step on the way.
      rest = setTimeout(
        () => {
          const found = el?.isConnected ? lookAt(el) : null;
          if (!found) return;
          clearTimeout(shut);
          show(found);
        },
        soon ? NEXT : el?.closest("thead") ? REST * 1.6 : REST,
      );
    };
    const down = (e: PointerEvent) => {
      shuts = e.pointerType === "touch" && open();
      close();
    };
    const through = (e: MouseEvent) => {
      if (!shuts || !(e.target instanceof Element) || !e.target.closest(PRESSED)) return;
      shuts = false;
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    const tap = (e: MouseEvent) => {
      if ((e as PointerEvent).pointerType !== "touch" || !(e.target instanceof Element)) return;
      if (e.target.closest(PRESSED) || e.defaultPrevented || shuts) return;
      show(lookAt(e.target));
    };
    const along = (e: FocusEvent) => {
      if (byKeys() && e.target instanceof Element) show(lookAt(e.target), true);
    };
    const key = (e: KeyboardEvent) => {
      shuts = false;
      const at = document.activeElement;
      if (["?", "؟"].includes(e.key) && !e.ctrlKey && !e.altKey && !e.metaKey && !at?.matches(TYPES)) {
        // A row that opens has its button in the first cell: the focus is on what is asked about.
        const found = lookAt(at);
        if (!found) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        return show(found, true);
      }
      if (!open() || ["Control", "Shift", "Alt", "Meta"].includes(e.key)) return;
      if (e.key === "Escape" && !covered(now.current.on!.el)) {
        // Only the card shuts, and not the panel under it too.
        e.preventDefault();
        e.stopImmediatePropagation();
      }
      // Whoever goes on by keys takes the card along; any other key begins something else.
      if (!byKeys() || !/^(Arrow|Page|Home|End|Tab)/.test(e.key)) close();
    };
    const scrolled = (e: Event) => {
      if (!open() || (e.target instanceof Node && card.current?.contains(e.target))) return;
      if (!byKeys() || !placed.current?.()) close();
    };
    const gone = new AbortController(),
      { signal } = gone,
      first = { capture: true, signal };
    window.addEventListener("pointermove", move, first);
    window.addEventListener("pointerdown", down, first);
    window.addEventListener("click", through, first);
    window.addEventListener("click", tap, { signal });
    window.addEventListener("focusin", along, { signal });
    window.addEventListener("keydown", key, first);
    window.addEventListener("scroll", scrolled, first);
    // Another page: what the card spoke of is gone.
    window.addEventListener("popstate", close, { signal });
    window.addEventListener("wheel", close, { ...first, passive: true });
    document.documentElement.addEventListener("pointerleave", leave, { signal });
    return () => {
      still();
      gone.abort();
    };
  }, [show]);

  // Under the row or over it, and never on it: what is read stays in sight.
  useLayoutEffect(() => {
    const box = card.current;
    if (!on || !box) return;
    const main = document.getElementById("hd-main");
    const inSight = () => {
      const of = on.el.getBoundingClientRect(),
        x = of.left + of.width / 2,
        y = of.top + of.height / 2,
        frame = (on.el.closest(".hd-scroll,.hd-panel-body") ?? main)?.getBoundingClientRect();
      return (
        on.el.isConnected &&
        y >= Math.max(0, frame?.top ?? 0) &&
        y <= Math.min(innerHeight, frame?.bottom ?? innerHeight) &&
        x >= 0 &&
        x <= innerWidth
      );
    };
    const place = () => {
      if (!on.el.isConnected) return;
      const of = on.el.getBoundingClientRect(),
        row = on.row.getBoundingClientRect(),
        own = box.getBoundingClientRect(),
        // A high block is not a row.
        line = row.height > 120 ? of : row,
        need = own.height + 2 * GAP,
        side = innerHeight - line.bottom >= need ? "under" : line.top >= need ? "over" : "beside",
        top =
          side === "under"
            ? line.bottom + GAP
            : side === "over"
              ? line.top - GAP - own.height
              : Math.min(of.top - 40, innerHeight - own.height - GAP),
        rtl = dir === "rtl",
        half = Math.min(of.width, 160) / 2,
        middle = rtl ? of.right - half : of.left + half,
        room = main?.getBoundingClientRect(),
        // Beside the menu and not on it, where the page has the room.
        fits = !!room && room.width >= own.width + 2 * GAP,
        least = (fits ? Math.max(0, room.left) : 0) + GAP,
        most = (fits ? Math.min(innerWidth, room.right) : innerWidth) - own.width - GAP,
        wanted =
          side !== "beside"
            ? middle - own.width / 2
            : of.right + GAP <= most
              ? of.right + GAP
              : of.left - GAP - own.width,
        x = Math.max(GAP, Math.min(Math.max(least, wanted), Math.max(GAP, most)));
      box.style.top = `${Math.max(GAP, Math.min(top, innerHeight - own.height - GAP))}px`;
      box.style.left = `${x}px`;
      box.dataset.side = side;
      box.style.setProperty("--at", `${Math.min(own.width - 18, Math.max(18, middle - x))}px`);
    };
    place();
    placed.current = () => {
      const stays = inSight();
      if (stays) place();
      return stays;
    };
    const watch = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(place);
    watch?.observe(box);
    // The browser's own hint of the same thing would come over the card.
    const hints = [...on.el.querySelectorAll("[title]")].map((e) => [e, e.getAttribute("title")!] as const);
    for (let e: Element | null = on.el; e && e !== on.row.parentElement; e = e.parentElement)
      if (e.hasAttribute("title")) hints.push([e, e.getAttribute("title")!]);
    for (const [e] of hints) e.removeAttribute("title");
    on.el.toggleAttribute("data-explained", true);
    return () => {
      watch?.disconnect();
      placed.current = null;
      for (const [e, says] of hints) if (!e.hasAttribute("title")) e.setAttribute("title", says);
      on.el.removeAttribute("data-explained");
    };
  }, [on, dir]);

  if (!portal) return null;
  const drawn = on && (
    <div className="hd-meaning" ref={card} role={on.keys ? undefined : "tooltip"}>
      {/* From one card straight to the next: what a `body` fetched for the last one does not stay under the new name. */}
      <MeaningCard key={on.nth} of={on.what} />
    </div>
  );
  // Whoever asks by the keyboard hears it: the region is there before the words come.
  return createPortal(
    <>
      <div role="status" className="hd-meaning-said">
        {on?.keys && drawn}
      </div>
      {!on?.keys && drawn}
    </>,
    portal,
  );
}

/** Gives a card of `Explains` to whatever stands in it, outside a table too: a figure, a name, a link. `of` is asked when somebody rests on it, and null opens nothing. */
export function About({ of, children }: { of: Meaning | (() => Meaning | null); children: ReactNode }) {
  return (
    <span className="hd-about" ref={explain(() => (typeof of === "function" ? of() : of))}>
      {children}
    </span>
  );
}

/** What the card of `Explains` draws, for a place of its own such as a page of help. */
export function MeaningCard({ of: m }: { of: Meaning }) {
  return (
    <>
      <div className="hd-meaning-head">
        {m.sign ? (
          <span className="hd-meaning-sign">{m.sign}</span>
        ) : (
          m.tone && (
            <span className="hd-meaning-tone" data-tone={m.tone} aria-hidden>
              <i />
            </span>
          )
        )}
        <span className="hd-meaning-name">
          <strong>{m.title}</strong>
          {m.of && <small>{m.of}</small>}
        </span>
        {m.value && (
          <span className="hd-meaning-value">
            <b data-tone={m.value.tone}>
              <bdi>{m.value.text}</bdi>
            </b>
            {m.value.unit && <small>{m.value.unit}</small>}
          </span>
        )}
      </div>
      {!!m.states?.length && (
        <p className="hd-meaning-states">
          {m.states.map((s) => (
            <Badge key={s.label} tone={s.tone}>
              {s.label}
            </Badge>
          ))}
        </p>
      )}
      {m.counts && <p>{m.counts}</p>}
      {m.scale && <Scale {...m.scale} />}
      {m.stages && <Stages {...m.stages} />}
      {m.lines && <SumBars of={m.lines} />}
      {m.shares?.map((s, i) => (
        <Shares key={i} {...s} />
      ))}
      {m.course && <Course {...m.course} />}
      {m.days && m.days.length > 1 && <Days of={m.days} />}
      {!!m.facts?.length && (
        <dl className="hd-meaning-facts">
          {m.facts.map((f, i) => (
            <div key={i} data-tone={f.tone}>
              <dt>
                {f.label}
                {f.of && <small>{f.of}</small>}
              </dt>
              <dd>
                {f.value}
                {f.by && <small>{f.by}</small>}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {m.body}
      {m.rule && <p className="hd-muted">{m.rule}</p>}
      {(m.source || m.press) && (
        <div className="hd-meaning-foot">
          {m.source && (
            <span>
              <FileText aria-hidden />
              <span>{m.source}</span>
            </span>
          )}
          {m.press && (
            <span>
              <MousePointerClick aria-hidden />
              <span>{m.press}</span>
            </span>
          )}
        </div>
      )}
    </>
  );
}

/** A sum as steps: each bar begins where the one before it ended, and the last one stands on zero. */
function SumBars({ of }: { of: NonNullable<Meaning["lines"]> }) {
  const { format } = useHadi(),
    last = of.length - 1,
    made = of.slice(0, -1).reduce((sum, s) => sum + s.amount, 0);
  // What rounding the lines for the eye leaves over, and never more than a two hundredth of the largest.
  const slack = Math.min(0.05, Math.max(...of.map((s) => Math.abs(s.amount))) / 200) + Math.abs(made) * 1e-9;
  // Lines that do not make their total would explain it wrongly: then the figure stands alone.
  if (last < 1 || Math.abs(made - of[last]!.amount) > slack) return null;
  const bars = of.map((s, i) => {
    const from = i === last ? 0 : of.slice(0, i).reduce((sum, b) => sum + b.amount, 0);
    return { ...s, low: Math.min(from, from + s.amount), high: Math.max(from, from + s.amount) };
  });
  const low = Math.min(0, ...bars.map((b) => b.low)),
    wide = Math.max(0, ...bars.map((b) => b.high)) - low || 1,
    share = (v: number) => `${((v - low) / wide) * 100}%`;
  return (
    <ul className="hd-meaning-sum">
      {bars.map((b, i) => (
        <li key={i} data-total={i === last || undefined}>
          <span>{b.label}</span>
          <span className="hd-meaning-track" style={{ "--zero": share(0) } as CSSProperties} aria-hidden>
            <i
              data-tone={b.tone ?? (i === last ? "main" : b.amount < 0 ? "warning" : "success")}
              style={{ insetInlineStart: share(b.low), inlineSize: `${((b.high - b.low) / wide) * 100}%` }}
            />
          </span>
          <b>
            <bdi dir="ltr">
              {b.amount < 0 ? "− " : i > 0 && i < last && b.amount > 0 ? "+ " : ""}
              {format.number(Math.abs(b.amount))}
            </bdi>
          </b>
        </li>
      ))}
    </ul>
  );
}
/** One bar of parts, and under it what each colour is. */
function Shares({ label, of }: NonNullable<Meaning["shares"]>[number]) {
  const { format } = useHadi(),
    some = of.filter((s) => s.amount > 0);
  return (
    <div className="hd-meaning-shares">
      {label && <small>{label}</small>}
      {some.length > 0 && (
        <span className="hd-meaning-bar" aria-hidden>
          {some.map((s) => (
            <i key={s.label} data-tone={s.tone ?? "rest"} style={{ flexGrow: s.amount }} />
          ))}
        </span>
      )}
      <ul>
        {of.map((s) => (
          <li key={s.label}>
            <i data-tone={s.tone ?? "rest"} aria-hidden />
            <span>{s.label}</span>
            <b>{format.number(s.amount)}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
const W = 312,
  SIDE = 16;
function Course({ label, names, values, at, tone = "neutral", held, bars }: NonNullable<Meaning["course"]>) {
  const { format, dir, t } = useHadi(),
    id = useId(),
    known = values.filter((v): v is number => v !== null),
    // Over bars there is room for the figure of the highest one: on the bar itself it could not be read.
    HEAD = bars ? 24 : 14;
  if (known.length < (bars ? 1 : 2)) return null;
  const low = Math.min(0, held?.value ?? 0, ...known),
    high = Math.max(0, held?.value ?? 0, ...known),
    // Under the days a figure below zero has its room; bars that all stand use it for themselves.
    H = HEAD + 92,
    FOOT = bars && low === 0 ? 20 : 40,
    turn = (x: number) => (dir === "rtl" ? W - x : x),
    x = (i: number) => turn(SIDE + (i * (W - 2 * SIDE)) / Math.max(1, values.length - 1)),
    y = (v: number) => HEAD + ((high - v) / (high - low || 1)) * (H - HEAD - FOOT);
  // What is not known is a gap in the line, and never 0.
  const runs = values
    .reduce<number[][]>((all, v, i) => (v === null ? [...all, []] : [...all.slice(0, -1), [...all.at(-1)!, i]]), [[]])
    .filter((r) => r.length);
  const path = (r: number[]) => r.map((i, k) => `${k ? "L" : "M"}${x(i)} ${y(values[i]!)}`).join(""),
    // Of a balance the lowest says most. Of what is made each day the least is mostly today, not yet over: there it is the last one known.
    mark = at ?? (bars ? values.findLastIndex((v) => v !== null) : values.indexOf(Math.min(...known))),
    here = values[mark],
    // A figure stands over its own bar, also over the last one: only its half width keeps it from the edge.
    room = bars ? format.number(here ?? 0).length * 3.5 : 30,
    every = Math.ceil(values.length / 6),
    wide = Math.min(22, ((W - 2 * SIDE) / Math.max(1, values.length - 1)) * 0.62);
  return (
    <figure className="hd-meaning-course">
      <figcaption>
        {label}
        {held && (
          <span>
            <i aria-hidden />
            {held.label}
          </span>
        )}
      </figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`${label}: ${names.map((m, i) => `${m} ${format.number(values[i] ?? null)}`).join(t.comma)}`}
      >
        <defs>
          <clipPath id={`${id}o`}>
            <rect width={W} height={y(0)} />
          </clipPath>
          <clipPath id={`${id}u`}>
            <rect y={y(0)} width={W} height={H - y(0)} />
          </clipPath>
        </defs>
        {bars &&
          values.map(
            (v, i) =>
              v !== null && (
                <rect
                  key={i}
                  className="hd-meaning-bars"
                  data-tone={v < 0 ? "danger" : tone}
                  data-here={i === mark || undefined}
                  x={x(i) - wide / 2}
                  width={wide}
                  y={Math.min(y(0), y(v))}
                  height={Math.max(v ? 1.5 : 0, Math.abs(y(v) - y(0)))}
                  rx={2}
                />
              ),
          )}
        {!bars &&
          (["o", "u"] as const).map((side) => (
            <g key={side} clipPath={`url(#${id}${side})`} data-tone={side === "o" ? tone : "danger"}>
              {runs.map((r) => (
                <path key={r[0]} className="hd-area" d={`${path(r)}L${x(r.at(-1)!)} ${y(0)}L${x(r[0]!)} ${y(0)}Z`} />
              ))}
              {runs.map((r) => (
                // One that stands alone between two that are not known is a dot.
                <path key={r[0]} className="hd-stroke" d={r.length > 1 ? path(r) : `${path(r)}h.01`} />
              ))}
            </g>
          ))}
        <line x1={0} x2={W} y1={y(0)} y2={y(0)} />
        {held && <line data-held x1={0} x2={W} y1={y(held.value)} y2={y(held.value)} />}
        {here !== null && here !== undefined && (
          <>
            {!bars && <circle cx={x(mark)} cy={y(here)} r={4.5} data-tone={here < 0 ? "danger" : tone} />}
            <text
              data-here
              x={Math.min(W - room, Math.max(room, x(mark)))}
              y={y(here) - 9 < 11 || (here < 0 && y(here) - y(0) < 22) ? y(here) + 17 : y(here) - 9}
              textAnchor="middle"
            >
              {format.number(here)}
            </text>
          </>
        )}
        {names.map(
          (m, i) =>
            (i === mark || (i % every === 0 && Math.abs(i - mark) >= every)) && (
              <text key={i} x={x(i)} y={H - 4} textAnchor="middle" data-here={i === mark || undefined}>
                {m}
              </text>
            ),
        )}
      </svg>
    </figure>
  );
}
/** The stages as a chain: those behind it filled, the one it stands in marked, and in words which one that is. */
function Stages({ names, at, tone = "warning" }: NonNullable<Meaning["stages"]>) {
  const { format, t } = useHadi(),
    last = names.length - 1,
    all = at > last;
  if (last < 0) return null;
  return (
    <div className="hd-meaning-stages">
      <span aria-hidden>
        {names.map((s, i) => (
          <i key={s} data-tone={i < at ? "success" : i === at ? tone : undefined} data-on={i === at || undefined} />
        ))}
      </span>
      <p>
        <b>{all ? t.done : names[Math.max(0, at)]}</b>
        <small>
          {format.number(Math.min(at, last) + 1)} {t.of} {format.number(names.length)}
        </small>
      </p>
    </div>
  );
}
function Scale({ steps, at }: NonNullable<Meaning["scale"]>) {
  return (
    <div className="hd-meaning-scale" aria-hidden>
      <ol>
        {steps.map((s, i) => (
          <li key={s.label} data-tone={s.tone} data-on={i === at || undefined}>
            <i />
          </li>
        ))}
      </ol>
      <p>
        <small>{steps[0]?.label}</small>
        <small>{steps.at(-1)?.label}</small>
      </p>
    </div>
  );
}
function Days({ of }: { of: NonNullable<Meaning["days"]> }) {
  const { format } = useHadi(),
    all = of.map((d) => d.date).sort(),
    wide = daysBetween(all[0]!, all.at(-1)!) || 1,
    at = (day: string) => (daysBetween(all[0]!, day) / wide) * 100,
    // What lies between the last two is what the card is about.
    [a, b] = [at(of.at(-2)!.date), at(of.at(-1)!.date)];
  return (
    <div className="hd-meaning-days">
      <span aria-hidden>
        <i
          className="hd-between"
          data-tone={of.at(-1)!.tone ?? "main"}
          style={{ insetInlineStart: `${Math.min(a, b)}%`, inlineSize: `${Math.abs(a - b)}%` }}
        />
        {of.map((d) => (
          <i key={d.label} data-tone={d.tone ?? "rest"} style={{ insetInlineStart: `${at(d.date)}%` }} />
        ))}
      </span>
      <ul>
        {of.map((d) => (
          <li key={d.label}>
            <i data-tone={d.tone ?? "rest"} aria-hidden />
            <span>{d.label}</span>
            <b>
              {format.date(d.date)}
              {d.note && <small>{d.note}</small>}
            </b>
          </li>
        ))}
      </ul>
    </div>
  );
}
