import { type RefObject, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";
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
const never = () => () => {};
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
