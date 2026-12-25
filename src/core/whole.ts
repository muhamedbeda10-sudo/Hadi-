import { type RefObject, useLayoutEffect, useRef } from "react";

// What stays in reach round a table that fills the window: side panels, messages, and what opens from a button.
const OVER = ".hd-panel,.hd-portal,.hd-toasts",
  quiet = new Set<HTMLElement>();
const hush = (el: Element) => {
  if (!(el instanceof HTMLElement) || el.inert || el.matches(OVER)) return;
  if (el.querySelector(OVER)) return [...el.children].forEach(hush);
  el.inert = true;
  quiet.add(el);
};
/** A side panel that opens while a table fills the window, in a place that was put out of reach with the rest of the page: that place comes back, for the panel alone. */
export const showOver = (panel: HTMLElement | null) => {
  for (let el = panel?.parentElement; el; el = el.parentElement)
    if (quiet.delete(el)) {
      el.inert = false;
      [...el.children].forEach(hush);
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
    const page = document.documentElement;
    if (!on || !ref.current) return;
    const was = page.style.overflow;
    page.style.overflow = "hidden";
    for (let el: HTMLElement = ref.current; el !== document.body && el.parentElement; el = el.parentElement)
      for (const beside of el.parentElement.children) if (beside !== el) hush(beside);
    let open = false;
    // Looked at before anything takes the key: what it closes may be gone by the time the key arrives here.
    const before = (e: KeyboardEvent) => {
        if (e.key === "Escape") open = !!document.querySelector(".hd-dialog,.hd-drawer,.hd-float,.hd-panel");
      },
      after = (e: KeyboardEvent) => {
        if (e.key === "Escape" && !open && !e.defaultPrevented && !e.isComposing) leave.current();
      };
    window.addEventListener("keydown", before, true);
    window.addEventListener("keydown", after);
    return () => {
      page.style.overflow = was;
      for (const el of quiet) el.inert = false;
      quiet.clear();
      window.removeEventListener("keydown", before, true);
      window.removeEventListener("keydown", after);
    };
  }, [on, ref]);
}
