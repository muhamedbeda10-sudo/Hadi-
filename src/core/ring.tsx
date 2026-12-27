import { ChevronRight } from "lucide-react";
import {
  type KeyboardEvent,
  type MouseEvent as Press,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { useEvent } from "../foundation/hooks";
import { useHadi } from "../foundation/provider";
import { IconButton } from "./button";
import { isShut } from "./whole";

export interface RingItem {
  id: string;
  label: string;
  icon: ReactNode;
  /** One sentence: what a press does, said before it is pressed. */ says: string;
  /** Why it cannot be pressed now. It keeps its place, so that a hand that knows the way does not press another. */
  off?: string;
  /** Opens a second ring in the place of this one. */ items?: RingItem[];
  run?: () => void;
}
/** What the ring is about, and what stands in it: up to nine, always in the same places. */
export interface RingOf {
  /** "Order". */ kind: string;
  /** "1042", or the name of the page. */ name: string;
  /** "Ready". */ state?: ReactNode;
  items: RingItem[];
  /** The row or card it was found in: it is marked while the ring is open. */ mark?: Element | null;
}
export interface ActionRingProps {
  /** What is under the pointer, or has the focus. It is asked again while the ring is open, so an action that waits for a figure comes on by itself. With nothing of its own there it gives the ring of the page; with no `items` nothing opens, and the press is the browser's. */
  find: (at: Element | null) => RingOf;
  /** On these a finger that rests opens it. Elsewhere the finger is the browser's, which marks words and asks about links. Default: rows and cards. */
  holds?: string;
}
interface Point {
  x: number;
  y: number;
}
interface Opened {
  at: Point;
  el: Element | null;
  /** What had the focus: it gets it back. */ from: Element | null;
  /** By a press that is still held: drag towards an action and let go. */ held: boolean;
  /** By the keyboard: the first one is on, and the numbers show. */ keys: boolean;
  /** An ordinary list in place of the ring. */ list: boolean;
}

/** The ring, its hole, and where the words stand: from the middle, in pixels. */
const OUT = 166,
  IN = 58,
  MID = 113,
  /** Room for the sentence under it, and how far a press may move and still be one at one place. */
  SAYS = 54,
  STILL = 14,
  MIDDLE = -1,
  OUTSIDE = -2,
  /** A finger that stays so long, and moves no further than that, asks for the ring: else it scrolls. */
  LONG = 450,
  DRIFT = 10,
  EDGE = 8;
/** While one of these stands over the page, the ring stays closed. */
const OVER =
    "[role=alertdialog],[role=menu],.hd-ring-over,.hd-lit,.hd-listen,:is(.hd-dialog,.hd-drawer,.hd-float)[role=dialog]",
  TYPES = "input,select,textarea,[contenteditable]",
  /** Here the wheel stays the browser's: a new tab, or what a system pastes with it. */
  WHEELS = `a[href],:is(${TYPES})`,
  ROW = "#hd-main :is(tr,li,[data-key]),.hd-panel";

/** One piece of the ring, `gap` apart from the next on both edges alike. */
function piece(i: number, n: number, gap = 3): string {
  const step = (2 * Math.PI) / n,
    at = (r: number, side: number) => {
      const a = i * step - Math.PI / 2 + side * (step / 2 - gap / 2 / r);
      return `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
    },
    big = step > Math.PI ? 1 : 0;
  return `M${at(IN, -1)} L${at(OUT, -1)} A${OUT} ${OUT} 0 ${big} 1 ${at(OUT, 1)} L${at(IN, 1)} A${IN} ${IN} 0 ${big} 0 ${at(IN, -1)}Z`;
}
/** Which of `n` pieces lies in the direction of a point that is `dx`, `dy` from the middle. */
export function towards(dx: number, dy: number, n: number): number {
  const turn = (Math.atan2(dy, dx) + Math.PI / 2 + 2 * Math.PI) % (2 * Math.PI);
  return Math.round(turn / ((2 * Math.PI) / n)) % n;
}
/** Another shortcut of the application or the browser, such as Ctrl and K: it goes on, and what stands over the page makes room. */
const isShortcut = (e: Pick<globalThis.KeyboardEvent, "key" | "ctrlKey" | "metaKey">) =>
  (e.ctrlKey || e.metaKey) && e.key.length === 1;

/** What the ring and its list have in common: entries that hold others, which take their place. */
function useLevels(first: RingItem[], from: Element | null, onClose: () => void) {
  /** Which entries led to those that are seen, by their id: what stands on them can change meanwhile. */
  const [path, setPath] = useState<string[]>([]);
  const levels = path.reduce<RingItem[][]>(
    (all, id) => [...all, all.at(-1)!.find((i) => i.id === id)?.items ?? []],
    [first],
  );
  /** The focus goes back before anything runs: a panel or a question that opens then returns it there too. */
  const close = () => {
    onClose();
    if (from instanceof HTMLElement && from.isConnected) from.focus({ preventScroll: true });
  };
  return {
    items: levels.at(-1)!,
    /** The entry they stand in. */
    inside: levels.at(-2)?.find((i) => i.id === path.at(-1)),
    level: path.join(" "),
    close,
    /** To the entry they stood in: its place. None: that was the first level, and all is closed. */
    back: (): number | null => {
      if (!path.length) {
        close();
        return null;
      }
      setPath(path.slice(0, -1));
      return levels.at(-2)!.findIndex((i) => i.id === path.at(-1));
    },
    /** Whether others came in its place. */
    pick: (item: RingItem | undefined): boolean => {
      if (!item || item.off) return false;
      if (item.items) {
        setPath([...path, item.id]);
        return true;
      }
      close();
      item.run?.();
      return false;
    },
  };
}
interface Shown {
  of: RingOf;
  how: Opened;
  onClose: () => void;
}

const windowNow = () => ({ w: innerWidth, h: innerHeight });
function Round({ of, how: { at, from, held, keys }, onClose }: Shown) {
  const { t } = useHadi(),
    { items, inside, level, close, ...go } = useLevels(of.items, from, onClose);
  const [on, setOn] = useState(keys ? 0 : MIDDLE),
    [numbers, setNumbers] = useState(keys),
    [moved, setMoved] = useState(false),
    [size, setSize] = useState(windowNow),
    box = useRef<HTMLDivElement>(null),
    holding = useRef(held);
  // Whole in sight, with its sentence: near an edge the ring moves in and the pointer stays.
  const scale = Math.max(0.5, Math.min(1, (size.w - 16) / (2 * OUT), (size.h - 16 - SAYS) / (2 * OUT))),
    r = OUT * scale,
    x = Math.min(Math.max(at.x, r + 8), size.w - r - 8),
    y = Math.min(Math.max(at.y, r + 8), size.h - r - 8 - SAYS);
  const back = () => {
      const was = go.back();
      if (was !== null) setOn(numbers ? was : MIDDLE);
    },
    pick = (i: number) => {
      if (go.pick(items[i])) setOn(numbers ? 0 : MIDDLE);
    };
  /** `far`: how far away it is does not matter, as while the press is held. */
  const over = (e: Pick<MouseEvent, "clientX" | "clientY">, far: boolean) => {
    const dx = (e.clientX - x) / scale,
      dy = (e.clientY - y) / scale,
      away = Math.hypot(dx, dy);
    if (away < IN) return MIDDLE;
    return !far && away > OUT + 28 ? OUTSIDE : towards(dx, dy, items.length);
  };
  // Others in their place are another menu: the keys go on in that one.
  useLayoutEffect(() => box.current?.focus({ preventScroll: true }), [level]);
  useEffect(() => {
    if (numbers)
      (box.current?.querySelectorAll<HTMLElement>("[role=menuitem]")[on] ?? box.current)?.focus({
        preventScroll: true,
      });
  }, [on, numbers, level]);

  const move = useEvent((e: PointerEvent) => {
    if (!moved && Math.hypot(e.clientX - at.x, e.clientY - at.y) < STILL) return;
    setMoved(true);
    setOn(Math.max(MIDDLE, over(e, holding.current)));
  });
  const letGo = useEvent((e: PointerEvent) => {
    if (!holding.current) return;
    holding.current = false;
    // Pressed and let go at one place: the ring stays, and waits for a second press.
    if (moved) pick(over(e, true));
  });
  useEffect(() => {
    const resized = () => setSize(windowNow()),
      moves = (e: PointerEvent) => move(e),
      ends = (e: PointerEvent) => letGo(e),
      /** The system took the finger away: nothing was chosen. */
      lost = () => {
        holding.current = false;
      },
      stays = (e: Event) => e.preventDefault(); // the page under it is not moved
    addEventListener("resize", resized);
    addEventListener("pointermove", moves);
    addEventListener("pointerup", ends);
    addEventListener("pointercancel", lost);
    addEventListener("touchmove", stays, { passive: false });
    addEventListener("wheel", stays, { passive: false });
    return () => {
      removeEventListener("resize", resized);
      removeEventListener("pointermove", moves);
      removeEventListener("pointerup", ends);
      removeEventListener("pointercancel", lost);
      removeEventListener("touchmove", stays);
      removeEventListener("wheel", stays);
    };
  }, [move, letGo]);

  const typed = (e: KeyboardEvent) => {
    const n = items.length,
      step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key],
      digit = Number(/^(?:Digit|Numpad)([1-9])$/.exec(e.code)?.[1] ?? 0),
      plain = !e.ctrlKey && !e.altKey && !e.metaKey;
    if (step) setOn(on < 0 ? 0 : (on + step + n) % n);
    else if (e.key === "Home") setOn(0);
    else if (e.key === "End") setOn(n - 1);
    else if (digit && plain) {
      if (digit > n) return e.preventDefault();
      setOn(digit - 1);
      pick(digit - 1);
    } else if (e.key === "Enter" || e.key === " ") pick(on);
    else if (e.key === "Escape" || e.key === "Backspace") back();
    else if (e.ctrlKey && e.code === "Period") close();
    else if (e.key !== "Tab") {
      // Tab goes nowhere: what is behind the ring is out of reach.
      if (isShortcut(e)) close();
      return;
    }
    setNumbers(true);
    e.preventDefault();
    e.stopPropagation();
  };
  const pressed = (e: Press) => {
    if (e.detail === 0) return; // from a screen reader or the keyboard: the button itself answers
    const i = over(e, false);
    if (i === OUTSIDE) close();
    else if (i === MIDDLE) back();
    else pick(i);
  };
  const item = items[on],
    wide = 2 * OUT + 28,
    says = Math.min(Math.max(x, 158), Math.max(158, size.w - 158));
  return (
    <div
      className="hd-ring-over"
      onClick={pressed}
      onKeyDown={typed}
      onContextMenu={(e) => {
        e.preventDefault();
        back();
      }}
      onMouseDown={(e) => e.preventDefault()}
    >
      <div className="hd-ring" key={level} style={{ left: x, top: y, transform: `scale(${scale})` }}>
        <svg viewBox={`${-wide / 2} ${-wide / 2} ${wide} ${wide}`} width={wide} height={wide} aria-hidden>
          <circle r={OUT + 5} className="hd-ring-ground" />
          {items.map((it, i) => (
            <path
              key={it.id}
              d={piece(i, items.length)}
              data-on={i === on || undefined}
              data-off={!!it.off || undefined}
            />
          ))}
          <circle r={IN - 5} className="hd-ring-middle" />
        </svg>
        <div role="menu" tabIndex={-1} ref={box} aria-label={inside ? inside.label : `${of.kind} ${of.name}`}>
          {items.map((it, i) => {
            const a = (i / items.length) * 2 * Math.PI - Math.PI / 2;
            return (
              <button
                key={it.id}
                type="button"
                role="menuitem"
                tabIndex={-1}
                aria-disabled={!!it.off || undefined}
                aria-haspopup={it.items ? "menu" : undefined}
                aria-label={`${it.label}. ${it.off ?? it.says}`}
                data-on={i === on || undefined}
                onFocus={() => setOn(i)}
                style={{ left: MID * Math.cos(a), top: MID * Math.sin(a) }}
                onClick={(e) => {
                  if (e.detail === 0) pick(i);
                }}
              >
                <span>
                  {it.icon}
                  {numbers && i < 9 && <b data-n={i + 1} />}
                </span>
                <span>{it.label}</span>
              </button>
            );
          })}
        </div>
        <div className="hd-ring-about" aria-hidden>
          {inside ? (
            <>
              <strong>{inside.label}</strong>
              <small>{t.back}</small>
            </>
          ) : (
            <>
              <small>{of.kind}</small>
              <strong>
                <bdi>{of.name}</bdi>
              </strong>
              {of.state && <small>{of.state}</small>}
            </>
          )}
        </div>
      </div>
      {/* Whoever hears the page has it with each piece already. */}
      <p aria-hidden className="hd-ring-says" style={{ left: says, top: y + r + 14 }}>
        {item
          ? (item.off ?? item.says)
          : numbers
            ? t.ringHint.keys
            : matchMedia("(pointer: coarse)").matches
              ? t.ringHint.touch
              : t.ringHint.mouse}
      </p>
    </div>
  );
}

/** The same actions as an ordinary list: for the menu key on a row, for the button on a phone, and for whoever hears the page. */
function AsList({ of, how: { at, from }, onClose }: Shown) {
  const { items, inside, level, close, ...go } = useLevels(of.items, from, onClose),
    { dir } = useHadi(),
    [on, setOn] = useState(0),
    box = useRef<HTMLDivElement>(null);
  // Whole in sight: near an edge it moves in.
  useLayoutEffect(() => {
    const list = box.current!,
      place = () => {
        const x = dir === "rtl" ? at.x - list.offsetWidth : at.x;
        list.style.left = `${Math.max(EDGE, Math.min(x, innerWidth - list.offsetWidth - EDGE))}px`;
        list.style.top = `${Math.max(EDGE, Math.min(at.y, innerHeight - list.offsetHeight - EDGE))}px`;
      };
    place();
    addEventListener("resize", place);
    return () => removeEventListener("resize", place);
  }, [at, level, dir]);
  useEffect(() => {
    box.current!.querySelectorAll<HTMLElement>("[role=menuitem]")[on]?.focus();
  }, [on, level]);
  const back = () => {
      const was = go.back();
      if (was !== null) setOn(was);
    },
    pick = (item: RingItem | undefined) => {
      if (go.pick(item)) setOn(0);
    };
  const typed = (e: KeyboardEvent) => {
    const n = items.length,
      letter = e.key.length === 1 && e.key !== " " && !e.ctrlKey && !e.altKey && !e.metaKey ? e.key.toLowerCase() : "",
      step = { ArrowDown: 1, ArrowUp: -1 }[e.key],
      into = dir === "rtl" ? "ArrowLeft" : "ArrowRight",
      out = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
    if (step) setOn((on + step + n) % n);
    else if (e.key === "Home") setOn(0);
    else if (e.key === "End") setOn(n - 1);
    else if (e.key === "Enter" || e.key === " ") pick(items[on]);
    else if (e.key === into) {
      if (items[on]?.items) pick(items[on]);
    } else if (e.key === out) {
      if (inside) back();
    } else if (e.key === "Escape") back();
    else if (letter) {
      const next = items.findIndex((_, i) => items[(on + 1 + i) % n]!.label.toLowerCase().startsWith(letter));
      if (next >= 0) setOn((on + 1 + next) % n);
    } else if (e.key !== "Tab") {
      if (isShortcut(e)) close();
      return;
    }
    e.preventDefault();
    e.stopPropagation();
  };
  return (
    <div
      className="hd-ring-over"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        close();
      }}
      onKeyDown={typed}
    >
      <div
        className="hd-float hd-menu hd-ring-list"
        role="menu"
        ref={box}
        aria-label={inside ? inside.label : `${of.kind} ${of.name}`}
        key={level}
      >
        <p aria-hidden>
          {inside ? (
            inside.label
          ) : (
            <>
              {of.kind}{" "}
              <strong>
                <bdi>{of.name}</bdi>
              </strong>
            </>
          )}
        </p>
        <div className="hd-menu-line" role="separator" />
        {items.map((it, i) => (
          <div
            key={it.id}
            role="menuitem"
            tabIndex={-1}
            className="hd-menu-item"
            aria-disabled={!!it.off || undefined}
            aria-haspopup={it.items ? "menu" : undefined}
            aria-label={it.off && `${it.label}. ${it.off}`}
            data-highlighted={i === on ? "" : undefined}
            data-disabled={it.off ? "" : undefined}
            title={it.off}
            onFocus={() => setOn(i)}
            onPointerMove={() => setOn(i)}
            onClick={() => pick(it)}
          >
            {it.icon}
            <span className="hd-grow">{it.label}</span>
            {it.items && <ChevronRight aria-hidden />}
          </div>
        ))}
      </div>
    </div>
  );
}

type How = Pick<Opened, "at" | "el"> & Partial<Opened>;
/** Something stands over the page. A window of the application's own that leaves the page to be used, as a panel at its side does, is no reason, however wide it is. */
const busy = () =>
  !!document.querySelector(OVER) ||
  (!!document.querySelector("[role=dialog],dialog[open]") &&
    isShut(document.querySelector("#hd-main") ?? document.body, [0.05, 0.5, 0.95]));
/** The ways into the ring: the wheel of the mouse, Ctrl and ".", a long press; and the menu key into the same as a list. `onOpen` says whether it opened: where nothing stands in it, the press stays the browser's. */
function useOpening(holds: string, onOpen: (how: How) => boolean): void {
  const open = useEvent(onOpen),
    held = useEvent((el: Element) => !!el.closest(holds) && !el.closest("a[href]"));
  useEffect(() => {
    /** Where the pointer is, and whether the hand or the keys were used last. */
    const last = { x: innerWidth / 2, y: innerHeight / 2, keys: false };
    let timer: ReturnType<typeof setTimeout> | undefined,
      finger: Point | null = null,
      took = false,
      /** The press of the wheel that is on opened the ring. */
      wheel = false;
    const on = (e: Event) => (e.target instanceof Element ? e.target : null);
    const down = (e: PointerEvent) => {
      const el = on(e);
      Object.assign(last, { x: e.clientX, y: e.clientY, keys: false });
      if (e.pointerType === "touch") {
        clearTimeout(timer);
        took = false;
        finger = null;
        if (!e.isPrimary || busy() || !el?.closest("#hd-main") || el.closest(TYPES) || !held(el)) return;
        const at = (finger = { x: e.clientX, y: e.clientY });
        timer = setTimeout(() => {
          if (busy() || !open({ at, el, held: true })) return;
          took = true;
          if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(12); // else the browser refuses, and says so
        }, LONG);
        return;
      }
      wheel =
        e.button === 1 &&
        !busy() &&
        !el?.closest(WHEELS) &&
        open({ at: { x: e.clientX, y: e.clientY }, el, held: true });
    };
    /** Without this the browser begins to scroll by itself. */
    const mouse = (e: MouseEvent) => {
      if (e.button === 1 && wheel) e.preventDefault();
    };
    const move = (e: PointerEvent) => {
      Object.assign(last, { x: e.clientX, y: e.clientY, keys: false });
      if (finger && Math.hypot(e.clientX - finger.x, e.clientY - finger.y) > DRIFT) clearTimeout(timer);
    };
    const stop = () => clearTimeout(timer);
    /** The finger that opened the ring must not press the row under it as well. */
    const end = (e: TouchEvent) => {
      stop();
      if (took) e.preventDefault();
      took = false;
    };
    /** The browser's own menu, which a long press asks for too, and the menu key a moment after ours has opened. */
    const menu = (e: MouseEvent) => {
      if (!took && (e.button === 2 || !document.querySelector(".hd-ring-list"))) return;
      e.preventDefault();
      e.stopPropagation(); // or it would shut what has just opened
    };
    const key = (e: globalThis.KeyboardEvent) => {
      const at = document.activeElement;
      if (e.ctrlKey && !e.altKey && !e.shiftKey && !e.metaKey && e.code === "Period") {
        if (busy()) return;
        const row = last.keys ? at?.closest(ROW) : null,
          b = row && at!.getBoundingClientRect(),
          opened = b
            ? open({ at: { x: b.left + Math.min(b.width, 80), y: b.top + b.height / 2 }, el: at, keys: true })
            : open({
                at: { x: last.x, y: last.y },
                el: document.elementFromPoint?.(last.x, last.y) ?? null,
                keys: true,
              });
        if (opened) e.preventDefault();
      } else if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) {
        if (busy() || !at?.closest(ROW) || at.matches(TYPES)) return;
        const b = at.getBoundingClientRect();
        if (open({ at: { x: b.left + 12, y: b.bottom }, el: at, keys: true, list: true })) e.preventDefault();
      } else if (!["Control", "Shift", "Alt", "Meta"].includes(e.key)) last.keys = true;
    };
    const how = { capture: true };
    addEventListener("pointerdown", down, how);
    addEventListener("mousedown", mouse, how);
    addEventListener("pointermove", move, how);
    addEventListener("pointercancel", stop, how);
    addEventListener("pointerup", stop, how);
    addEventListener("touchend", end, { capture: true, passive: false });
    addEventListener("contextmenu", menu, how);
    addEventListener("keydown", key, how);
    return () => {
      stop();
      removeEventListener("pointerdown", down, how);
      removeEventListener("mousedown", mouse, how);
      removeEventListener("pointermove", move, how);
      removeEventListener("pointercancel", stop, how);
      removeEventListener("pointerup", stop, how);
      removeEventListener("touchend", end, how);
      removeEventListener("contextmenu", menu, how);
      removeEventListener("keydown", key, how);
    };
  }, [open, held]);
}

/** Opens the ring that stands in the page, for `RingButton`. */
let opener: ((how: How) => void) | null = null;
/** A round menu of the actions people take most, where their hand already is: the wheel of the mouse, Ctrl and ".", or a finger that rests on a row. One of it stands in the application, inside `HadiProvider`. It opens nothing that has no other way, and gives nobody more than their rights. */
export function ActionRing({ find, holds = "tr,li,[data-key]" }: ActionRingProps) {
  const { portal } = useHadi(),
    [how, setHow] = useState<Opened | null>(null);
  const open = (now: How) => {
    if (!portal || !find(now.el).items.length) return false;
    setHow({ from: document.activeElement, held: false, keys: false, list: false, ...now });
    return true;
  };
  useOpening(holds, open);
  const press = useEvent(open);
  useEffect(() => {
    const mine = (now: How) => void press(now);
    opener = mine;
    return () => {
      if (opener === mine) opener = null;
    };
  }, [press]);
  const of = how && find(how.el),
    mark = of?.mark;
  useEffect(() => {
    mark?.setAttribute("data-ring", "");
    return () => mark?.removeAttribute("data-ring");
  }, [mark]);
  // What was in it is gone: it is closed, and does not come back by itself on a page where there is something again.
  const empty = !!how && !of?.items.length;
  useEffect(() => {
    if (empty) setHow(null);
  }, [empty]);
  if (!how || !of?.items.length || !portal) return null;
  const shown = { of, how, onClose: () => setHow(null) };
  return createPortal(how.list ? <AsList {...shown} /> : <Round {...shown} />, portal);
}

/** Eight pieces round a middle: the ring itself. */
export const RingIcon = () => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" aria-hidden>
    <circle cx="12" cy="12" r="8.2" strokeWidth="4.4" strokeDasharray="4.84 1.6" />
    <circle cx="12" cy="12" r="1.9" fill="currentColor" stroke="none" />
  </svg>
);
/** The button of the ring, for whoever does not know the wheel and the keys: in the menu's foot at a desk, in the bar of a phone. There it opens the list. It is about the open side panel, else about the page. */
export function RingButton({ label }: { label?: string }) {
  const { t, dir } = useHadi();
  return (
    <IconButton
      label={label ?? t.ring}
      icon={<RingIcon />}
      aria-haspopup="menu"
      onClick={(e) => {
        const from = e.currentTarget,
          b = from.getBoundingClientRect(),
          small = matchMedia("(max-width: 1023.98px)").matches;
        const show = (from?: Element) =>
          opener?.({
            at: {
              x: small ? (dir === "rtl" ? b.right : b.left) : dir === "rtl" ? b.left - 180 : b.right + 180,
              y: small ? b.bottom + 4 : b.top,
            },
            el: document.querySelector(".hd-panel"),
            keys: !small && e.detail === 0,
            list: small,
            ...(from && { from }),
          });
        if (!from.closest(".hd-drawer")) return show(from);
        // The drawer of a small screen lets nothing outside it be pressed, so it goes first and the list takes its place.
        from.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        let left = 60;
        const wait = () => {
          if (from.isConnected && left--) requestAnimationFrame(wait);
          else show();
        };
        wait();
      }}
    />
  );
}
