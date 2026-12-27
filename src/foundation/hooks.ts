import {
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useInsertionEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { flushSync } from "react-dom";
import { movedUnder } from "./press";
import { type HadiStore, StoreContext } from "./store";

export const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(" ");

/** Whether a media query holds. False on the server. */
export function useMedia(query: string): boolean {
  const subscribe = useCallback(
    (run: () => void) => {
      const m = window.matchMedia?.(query);
      m?.addEventListener?.("change", run);
      return () => m?.removeEventListener?.("change", run);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia?.(query)?.matches ?? false,
    () => false,
  );
}

const inBrowser: HadiStore = {
  read: (key) => {
    try {
      return JSON.parse(localStorage.getItem(`hadi.${key}`) ?? "null") ?? undefined;
    } catch {
      return undefined;
    }
  },
  write: (key, value) => {
    try {
      localStorage.setItem(`hadi.${key}`, JSON.stringify(value));
    } catch {
      /* storage is blocked: kept until the page closes */
    }
  },
};
/** For a button under which the next record, step or question comes at once, so that the second press of a double one is not taken for what came: `const swap = useSwap()`, `if (swap.late(e)) return` before it acts and `swap.now(e)` when it did. A phone may count each tap as a first one, so the time counts too, and so does a page that was too busy to draw what came; the keyboard and a screen reader count no presses. */
export function useSwap() {
  const [swap] = useState(() => {
    let at = Number.NEGATIVE_INFINITY,
      drawn = true;
    return {
      now: (e: { timeStamp: number }, stays = false) => {
        at = e.timeStamp;
        drawn = false;
        movedUnder(stays);
        // A step after the frame, so that it is on the screen.
        requestAnimationFrame(() =>
          setTimeout(() => {
            drawn = true;
            // Pressed before now: nobody saw what they pressed.
            at = Math.max(at, performance.now() - 350);
          }),
        );
      },
      late: (e: { detail: number; timeStamp: number }) => {
        const after = e.timeStamp - at;
        return e.detail > 0 && after < (e.detail > 1 ? 1000 : drawn ? 350 : 3000);
      },
    };
  });
  return swap;
}
const never = () => () => {};
/** True while what the server sent is taken over, and only then: for what has to be drawn as it was sent. */
export const useDrawnByServer = () =>
  useSyncExternalStore(
    never,
    () => false,
    () => true,
  );
/** State kept under a name: in the application's `store` where `HadiProvider` has one, else in this browser. Falls back to memory where storage is blocked. */
export function useStored<T>(key: string | undefined, initial: T): [T, (next: T) => void] {
  const own = useContext(StoreContext),
    store = own ?? inBrowser;
  // The server cannot see this browser: a page it drew starts as it drew it, and turns to what is kept right after.
  const drawnByServer = useSyncExternalStore(
    never,
    () => false,
    () => !!key && !own,
  );
  const read = () => (key ? ((store.read(key) as T | undefined) ?? initial) : initial);
  const [kept, setKept] = useState(() => ({ store, key, value: read() }));
  let { value } = kept;
  // Another store is another person, or what the account sent in the meantime. Another name is another table.
  if (kept.store !== store || kept.key !== key) {
    value = read();
    setKept({ store, key, value });
  }
  const save = useCallback(
    (next: T) => {
      setKept({ store, key, value: next });
      if (key) store.write(key, next);
    },
    [key, store],
  );
  return [drawnByServer ? initial : value, save];
}

/** Runs on a key combination such as `ctrl+k` or `ctrl+shift+k`. `ctrl` is Command on a Mac. Works on an Arabic keyboard too. */
export function useShortcut(keys: string, run: () => void, on = true) {
  const latest = useRef(run);
  useEffect(() => {
    latest.current = run;
  });
  useEffect(() => {
    if (!on) return;
    const parts = keys.toLowerCase().split("+"),
      key = parts.at(-1)!,
      ctrl = parts.includes("ctrl"),
      shift = parts.includes("shift"),
      alt = parts.includes("alt");
    const listen = (e: KeyboardEvent) => {
      const typing =
        e.target instanceof HTMLElement &&
        (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName));
      if (typing && !ctrl && !alt) return;
      const hit = e.key.toLowerCase() === key || (key.length === 1 && e.code === `Key${key.toUpperCase()}`);
      if (
        hit &&
        (e.ctrlKey || e.metaKey) === ctrl &&
        e.altKey === alt &&
        (shift ? e.shiftKey : !e.shiftKey || key.length > 1)
      ) {
        e.preventDefault();
        latest.current();
      }
    };
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, [keys, on]);
}

/** Goes to the first number in here that cannot be read, and says whether there is one. The application has `null` for it, so nothing is sent before it is put right. */
export const toUnread = (root: Element | null) => {
  const box = root?.querySelector<HTMLElement>("input[data-unread]:not(:disabled)");
  box?.focus();
  return !!box;
};

/** Windows and side panels, each with where the focus goes when it closes. */
const pathOf = new WeakMap<Element, HTMLElement[]>();
/** Names where the focus goes when `el` closes, for what is opened from inside it and outlives it. */
export const keepPath = (el: Element | null, path: HTMLElement[]) => void (el && pathOf.set(el, path));
/** True while the focus is given back, so that the words of an icon do not open over the page by themselves and take the next Escape. */
export const givingBack = { now: false };
/** Gives the focus to `el`, back from what was over it. */
export const giveBack = (el: HTMLElement) => {
  givingBack.now = true;
  el.focus({ preventScroll: true });
  givingBack.now = false;
};
/** What has the focus now, and what stands round it, the nearest first. A menu or a small panel goes on with the button that opened it, a window or a side panel with what it would go back to itself. */
export const focusPath = (from?: Element) => {
  const path: HTMLElement[] = [];
  let at: Element | null = from ?? (typeof document === "undefined" ? null : document.activeElement);
  while (at && at !== document.body) {
    if (at instanceof HTMLElement && (at.tabIndex >= 0 || at.hasAttribute("tabindex"))) path.push(at);
    path.push(...(pathOf.get(at) ?? []));
    const opener: Element | null = at.classList.contains("hd-float")
      ? (document.getElementById(at.getAttribute("aria-labelledby") ?? "") ??
        document.querySelector(`[aria-controls="${at.id}"]`))
      : null;
    // Never back into the panel itself: that would go round for ever.
    at = opener && !at.contains(opener) ? opener : at.parentElement;
  }
  return path;
};
/** For a window over the page, on Radix's `Content`. When it closes the focus goes back to what had it, or, when that went with the answer (the row that was deleted), to the nearest thing round it that still stands. A press on a message leaves the window open. */
export function useOverPage(open: boolean) {
  const [was, setWas] = useState(false),
    [back] = useState(() => ({ to: [] as HTMLElement[] }));
  // Read while drawing: once the window stands, a field in it may have taken the focus.
  if (open !== was) {
    setWas(open);
    if (open) {
      const path = focusPath();
      // Nothing has it when a second question follows the first at once: it goes back to where the first one came from.
      if (path.length) back.to = path;
    }
  }
  return {
    ref: (el: HTMLDivElement | null) => keepPath(el, back.to),
    onCloseAutoFocus: (e: Event) => {
      e.preventDefault();
      const free = () => !document.activeElement || document.activeElement === document.body;
      // The application, or a window that opened next, may have given it a place already. The way back is kept then: a second question needs it.
      if (!free()) return;
      for (const el of back.to) if (free()) giveBack(el);
      back.to = [];
    },
    onInteractOutside: (e: Event) => {
      // The message itself, not its place on the page: pressed, it has left that already.
      if ((e.target as Element | null)?.closest?.(".hd-toast")) e.preventDefault();
    },
  };
}

/** Keeps the place of a bar at the foot free when the page scrolls by itself: a field reached with Tab stood behind it. */
export function useFootRoom(ref: RefObject<HTMLElement | null>, on = true) {
  useEffect(() => {
    const bar = ref.current;
    if (!on || !bar || typeof ResizeObserver === "undefined") return;
    const page = document.documentElement,
      menu = () => bar.closest(".hd-root")?.querySelector<HTMLElement>(".hd-bottom"),
      see = new ResizeObserver(() => {
        page.style.scrollPaddingBlockEnd = `${bar.offsetHeight + (menu()?.offsetHeight ?? 0) + 12}px`;
      }),
      foot = menu();
    see.observe(bar);
    if (foot) see.observe(foot);
    return () => {
      see.disconnect();
      page.style.scrollPaddingBlockEnd = "";
    };
  }, [ref, on]);
}

/** How much of the window the keyboard of a phone covers, as `--hd-keys`, for what stands on it; and as `--hd-keys-top` how far the browser has moved the window down for it. On the page, or on `at` alone; `again` changes when that is another element. */
export function useKeys(on: boolean, at?: RefObject<HTMLElement | null>, again?: unknown) {
  useEffect(() => {
    const seen = window.visualViewport,
      el = at ? at.current : document.documentElement;
    if (!on || !seen || !el) return;
    const place = () => {
      const covered = window.innerHeight - seen.height * seen.scale - seen.offsetTop,
        // Enlarged with two fingers the window moves too, and nothing has to follow it.
        moved = seen.scale > 1.01 ? 0 : seen.offsetTop;
      el.style.setProperty("--hd-keys", `${Math.max(0, Math.round(covered))}px`);
      el.style.setProperty("--hd-keys-top", `${Math.max(0, Math.round(moved))}px`);
      el.toggleAttribute("data-keys-up", covered > 80);
    };
    place();
    seen.addEventListener("resize", place);
    seen.addEventListener("scroll", place);
    return () => {
      seen.removeEventListener("resize", place);
      seen.removeEventListener("scroll", place);
      el.style.removeProperty("--hd-keys");
      el.style.removeProperty("--hd-keys-top");
      el.removeAttribute("data-keys-up");
    };
  }, [on, at, again]);
}

/** Whether it can be seen on the screen: not hidden, and not in a closed section of no height. */
const inSight = (el: HTMLElement | null) => {
  if (!el?.offsetHeight || el.checkVisibility?.({ visibilityProperty: true, checkVisibilityCSS: true }) === false)
    return false;
  for (let at: Element | null = el; at; at = at.parentElement)
    if (!at.clientHeight && getComputedStyle(at).overflowY !== "visible") return false;
  return true;
};
const KEEP = "--hd-print-size";
/** Notes on what shares the height of the window with `el` the height it has now. The css for paper alone reads it: there is no window to share there, and a drawing beside a list would go to nothing. Returns what takes the note away. */
const keepBeside = (el: HTMLElement) => {
  const noted: HTMLElement[] = [];
  for (let at = el; at.parentElement && !at.matches(".hd-root"); at = at.parentElement)
    if (getComputedStyle(at.parentElement).flexDirection.startsWith("column"))
      for (const by of at.parentElement.children)
        if (
          by !== at &&
          by instanceof HTMLElement &&
          !by.matches(".hd-table-wrap") &&
          by.offsetHeight &&
          +getComputedStyle(by).flexGrow > 0
        ) {
          by.style.setProperty(KEEP, `${by.offsetHeight}px`);
          noted.push(by);
        }
  return () => {
    for (const by of noted) {
      by.style.removeProperty(KEEP);
      if (!by.getAttribute("style")) by.removeAttribute("style");
    }
  };
};
/** True while the page is put on paper, from before the browser lays it out, for what `ref` holds if it can be seen on the screen. What the application keeps hidden stays so. */
export function usePrinting(on: boolean, ref: RefObject<HTMLElement | null>) {
  const [now, setNow] = useState(false);
  useEffect(() => {
    if (!on) return;
    let back = () => {};
    const start = () => {
        if (!inSight(ref.current)) return;
        back();
        back = keepBeside(ref.current!);
        // At once: the browser takes the page as it stands when this is done.
        flushSync(() => setNow(true));
      },
      end = () => {
        back();
        back = () => {};
        setNow(false);
      };
    window.addEventListener("beforeprint", start);
    window.addEventListener("afterprint", end);
    return () => {
      window.removeEventListener("beforeprint", start);
      window.removeEventListener("afterprint", end);
      end();
    };
  }, [on, ref]);
  return now;
}

// On a server there is no layout, and React 18 warns of one there.
const useAtOnce = typeof window === "undefined" ? useEffect : useLayoutEffect;
/** True from before the browser lays the page out for paper until that is done, for the one place that chooses the theme. */
export function usePaper() {
  const [now, setNow] = useState(false);
  // In the light too, and before the effects of what stands in the page: listeners are told in the order they came, and a table that draws every row for paper would draw them in the dark first.
  useAtOnce(() => {
    const start = () => flushSync(() => setNow(true)),
      end = () => setNow(false);
    window.addEventListener("beforeprint", start);
    window.addEventListener("afterprint", end);
    return () => {
      window.removeEventListener("beforeprint", start);
      window.removeEventListener("afterprint", end);
    };
  }, []);
  return now;
}

/** The width of an element in pixels, kept up to date, for drawings whose words must keep their size. */
export function useWidth(start: number, again?: unknown): [RefObject<HTMLDivElement | null>, number] {
  const ref = useRef<HTMLDivElement>(null),
    [width, setWidth] = useState(start);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const see = new ResizeObserver(([e]) => {
      const n = Math.round(e!.contentRect.width);
      if (n > 0) setWidth(n);
    });
    see.observe(el);
    return () => see.disconnect();
  }, [again]);
  return [ref, width];
}

/** One function for as long as the component is there, that always does what the last drawing says: for what listens on the window. Never called while drawing. */
export function useEvent<A extends unknown[], R>(does: (...a: A) => R): (...a: A) => R {
  const now = useRef(does);
  useInsertionEffect(() => {
    now.current = does;
  });
  return useCallback((...a: A) => now.current(...a), []);
}

/** The inner width and height of an element, kept up to date, for a drawing that fills its room. */
export function useRoom(
  ref: RefObject<HTMLElement | null>,
  start: { w: number; h: number },
  again?: unknown,
): { w: number; h: number } {
  const [size, setSize] = useState(start);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const [w, h] = [el.clientWidth, el.clientHeight];
      if (w) setSize((was) => (was.w === w && was.h === h ? was : { w, h }));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const see = new ResizeObserver(measure);
    see.observe(el);
    return () => see.disconnect();
  }, [ref, again]);
  return size;
}
