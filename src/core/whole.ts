import { type RefObject, useLayoutEffect, useRef } from "react";

// What stays in reach round a table that fills the window: side panels, messages, and what opens from a button.
const OVER = ".hd-panel,.hd-edge,.hd-portal,.hd-toasts",
  WINDOWS = ".hd-dialog,.hd-drawer,.hd-float,.hd-panel";
/** The tables that fill the window, each with what it put out of reach: one may stand open under a row of another. */
const stack: { table: HTMLElement; quiet: Set<HTMLElement> }[] = [];
let scrolled = "";
/** An element an application may draw its own windows in later. */
const isPlace = (el: HTMLElement) => !el.hasChildNodes() && el.tabIndex < 0 && el.matches("div,section,aside");
/** Escape has something to do in a field first: a cell that is being changed, a search with words in it. */
const inUse = (el: EventTarget | null) =>
  el instanceof HTMLElement &&
  !!(el.closest(".hd-editcell[data-open]") || (el.closest(".hd-search") && (el as HTMLInputElement).value));
const hush = (el: Element, quiet: Set<HTMLElement>) => {
  if (!(el instanceof HTMLElement) || el.inert || isPlace(el) || el.matches(OVER)) return;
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
    for (const { quiet } of stack)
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

/** Whether `el` stands in `w`, also from inside a shadow root. */
const within = (el: Element, w: Element) => {
  for (let at: Element | null = el; at; at = at.parentElement ?? (at.getRootNode() as ShadowRoot).host ?? null)
    if (at === w) return true;
  return false;
};
/** Drawn where a hand could reach it: not a closed menu that waits beside the screen, transparent or folded to nothing. */
const inReach = (w: Element) =>
  (w.checkVisibility?.({ visibilityProperty: true, opacityProperty: true }) ?? true) &&
  (!document.elementFromPoint ||
    [w, ...[...w.querySelectorAll("*")].slice(0, 200)].some((el) => {
      const r = el.getBoundingClientRect(),
        [left, right] = [Math.max(0, r.left), Math.min(innerWidth, r.right)],
        [top, bottom] = [Math.max(0, r.top), Math.min(innerHeight, r.bottom)];
      // A part of it is enough: something may stand before its middle.
      return (
        right > left &&
        bottom > top &&
        [0.5, 0.05, 0.95].some((x) =>
          [0.5, 0.05, 0.95].some((y) =>
            w.contains(document.elementFromPoint(left + (right - left) * x, top + (bottom - top) * y)),
          ),
        )
      );
    }));
/** Opened with `showModal()`: the rest of the page is out of reach, wherever the focus is. */
const isModal = (d: Element) => {
  try {
    return d.matches(":modal");
  } catch {
    return false; // An older browser does not know the word.
  }
};
/** What is hit there lies over `el`: something else, or a picture that is drawn inside it and fixed over the window. */
const isOver = (at: Element | null, el: Element) => {
  if (!at || within(el, at)) return false;
  for (let up: Element | null = at; up && up !== el; up = up.parentElement)
    if (getComputedStyle(up).position === "fixed") return true;
  return !el.contains(at);
};
/** A window or a picture of the application's own keeps the hand from `el`: it is modal, it put the page out of reach, or it covers all of `el`, looked at along its middle or along the lines given in `across`, from 0 to 1. */
export const isShut = (el: Element, across = [0.5]) => {
  if (
    el.closest('[inert],[aria-hidden="true"]') ||
    [...document.querySelectorAll("dialog[open]")].some((d) => !within(el, d) && isModal(d)) ||
    [...document.querySelectorAll('[aria-modal="true"]')].some((w) => !within(el, w) && inReach(w))
  )
    return true;
  const r = el.getBoundingClientRect(),
    top = Math.max(0, r.top),
    high = Math.min(innerHeight, r.bottom) - top,
    left = Math.max(0, r.left),
    wide = Math.min(innerWidth, r.right) - left;
  return (
    // Of one that is scrolled away a strip may be left, under a bar that stays.
    high > Math.min(innerHeight, r.height) / 3 &&
    across.every((x) =>
      [0.1, 0.5, 0.9].every((y) => isOver(document.elementFromPoint?.(left + wide * x, top + high * y) ?? null, el)),
    )
  );
};
/** Taken off the page by a style, its own or of what it stands in, and kept there. */
export const isHidden = (el: Element | null) => {
  if (!el) return true;
  for (let up: Element | null = el; up; up = up.parentElement) if (getComputedStyle(up).display === "none") return true;
  return getComputedStyle(el).visibility === "hidden";
};
/** Escape is meant for something else than `el`: what keeps the hand from it, or a window of the application's own that has the focus (`role="dialog"`, `<dialog>`). */
export const liesOver = (el: Element | null) => {
  if (!el) return false;
  const own = document.activeElement?.closest("[role=dialog],[role=alertdialog],[popover],dialog");
  return (!!own && !within(el, own) && inReach(own)) || isShut(el);
};

/** While `on`, the page under a table that fills the window neither scrolls nor takes the focus, and Escape calls `onLeave`, after whatever is open over the table has taken it. */
export function useWhole(ref: RefObject<HTMLElement | null>, on: boolean, onLeave: () => void) {
  const leave = useRef(onLeave);
  useLayoutEffect(() => {
    leave.current = onLeave;
  });
  useLayoutEffect(() => {
    const page = document.documentElement,
      table = ref.current,
      quiet = new Set<HTMLElement>(),
      inside = table?.closest(".hd-dialog,.hd-drawer,.hd-panel");
    if (!on || !table) return;
    if (!stack.length) {
      scrolled = page.style.overflow;
      page.style.overflow = "hidden";
    }
    const mine = { table, quiet };
    stack.push(mine);
    for (let el: HTMLElement = table; el !== document.body && el.parentElement; el = el.parentElement)
      for (const beside of el.parentElement.children) if (beside !== el) hush(beside, quiet);
    let open = false;
    // Looked at before anything takes the key: what it closes may be gone by the time the key arrives here.
    const before = (e: KeyboardEvent) => {
        if (e.key !== "Escape") return;
        // Another table has just taken it.
        if ((open = e.defaultPrevented)) return;
        // What stands over the table: all that is open, but what lies under the window the table is in.
        const over = [...document.querySelectorAll(WINDOWS)].some(
          (w) =>
            !w.contains(table) &&
            (!inside || inside.contains(w) || inside.compareDocumentPosition(w) & Node.DOCUMENT_POSITION_FOLLOWING),
        );
        open = over || liesOver(table) || stack.some((other) => other !== mine && table.contains(other.table));
        // The window the table is in would take the key before anything in it does, and close with the table.
        if (open || e.isComposing || !inside) return;
        e.preventDefault();
        if (inUse(e.target)) return;
        e.stopPropagation();
        leave.current();
      },
      after = (e: KeyboardEvent) => {
        if (e.key === "Escape" && !open && !e.defaultPrevented && !e.isComposing) leave.current();
      };
    window.addEventListener("keydown", before, true);
    window.addEventListener("keydown", after);
    return () => {
      stack.splice(stack.indexOf(mine), 1);
      if (!stack.length) page.style.overflow = scrolled;
      for (const el of quiet) el.inert = false;
      window.removeEventListener("keydown", before, true);
      window.removeEventListener("keydown", after);
    };
  }, [on, ref]);
}
