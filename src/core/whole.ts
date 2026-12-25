import { type RefObject, useLayoutEffect, useRef } from "react";

// What stays in reach round a table that fills the window: side panels, messages, and what opens from a button.
const OVER = ".hd-panel,.hd-portal,.hd-toasts",
  WINDOWS = ".hd-dialog,.hd-drawer,.hd-float,.hd-panel";
/** The tables that fill the window, the one on top last, each with what it put out of reach: one may stand open under a row of another. */
const stack: Set<HTMLElement>[] = [];
let scrolled = "";
const hush = (el: Element, quiet: Set<HTMLElement>) => {
  // An empty element may be the place an application draws its own windows in.
  if (!(el instanceof HTMLElement) || el.inert || !el.hasChildNodes() || el.matches(OVER)) return;
  if (el.querySelector(OVER)) {
    for (const inside of el.children) hush(inside, quiet);
    return;
  }
  el.inert = true;
  quiet.add(el);
};
/** A side panel that opens while a table fills the window, in a place that was put out of reach with the rest of the page: that place comes back, for the panel alone. */
export const showOver = (panel: HTMLElement | null) => {
  for (let el = panel?.parentElement; el; el = el.parentElement)
    for (const quiet of stack)
      if (quiet.delete(el)) {
        el.inert = false;
        for (const inside of el.children) hush(inside, quiet);
      }
};

/** The first of some elements that can be seen: not scrolled away, and not under a bar that stays in place. */
export const firstInSight = (all: Element[]) =>
  all.find((el) => {
    const r = el.getBoundingClientRect(),
      y = (r.top + r.bottom) / 2,
      x = (Math.max(0, r.left) + Math.min(innerWidth, r.right)) / 2;
    return y > 0 && y < innerHeight && el.contains(document.elementFromPoint?.(x, y) ?? null);
  }) ?? null;

/** While `on`, the page under a table that fills the window neither scrolls nor takes the focus, and Escape calls `onLeave`, after whatever is open over the table has taken it. */
export function useWhole(ref: RefObject<HTMLElement | null>, on: boolean, onLeave: () => void) {
  const leave = useRef(onLeave);
  useLayoutEffect(() => {
    leave.current = onLeave;
  });
  useLayoutEffect(() => {
    const page = document.documentElement,
      table = ref.current,
      quiet = new Set<HTMLElement>();
    if (!on || !table) return;
    if (!stack.length) {
      scrolled = page.style.overflow;
      page.style.overflow = "hidden";
    }
    stack.push(quiet);
    for (let el: HTMLElement = table; el !== document.body && el.parentElement; el = el.parentElement)
      for (const beside of el.parentElement.children) if (beside !== el) hush(beside, quiet);
    let open = false;
    // Looked at before anything takes the key: what it closes may be gone by the time the key arrives here.
    const before = (e: KeyboardEvent) => {
        if (e.key !== "Escape") return;
        const windows = [...document.querySelectorAll(WINDOWS)];
        open = stack.at(-1) !== quiet || windows.some((w) => !w.contains(table));
        // A table in a dialog or a panel: that one would take the key first, and close with the table in it.
        if (open || e.isComposing || !windows.length) return;
        e.preventDefault();
        e.stopPropagation();
        leave.current();
      },
      after = (e: KeyboardEvent) => {
        if (e.key === "Escape" && !open && !e.defaultPrevented && !e.isComposing) leave.current();
      };
    window.addEventListener("keydown", before, true);
    window.addEventListener("keydown", after);
    return () => {
      stack.splice(stack.indexOf(quiet), 1);
      if (!stack.length) page.style.overflow = scrolled;
      for (const el of quiet) el.inert = false;
      window.removeEventListener("keydown", before, true);
      window.removeEventListener("keydown", after);
    };
  }, [on, ref]);
}
