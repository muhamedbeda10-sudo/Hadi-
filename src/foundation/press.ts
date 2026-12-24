/** All that lies over the page or takes a part of it for a while. A press in one of them can take it away, and then something else lies under the finger. */
const OVER = ".hd-dialog,.hd-drawer,.hd-scrim,.hd-float,.hd-panel,.hd-assistant,.hd-toast,.hd-savebar,.hd-bulk";
/** How long after a press, and how far from it, the next one still belongs to it, and how long a row of them does. */
const SOON = 500,
  ROW = 1000,
  NEAR = 30;
const EVENTS = [
  "pointerdown",
  "pointerup",
  "mousedown",
  "mouseup",
  "touchend",
  "click",
  "dblclick",
  "contextmenu",
] as const;

const over = (at: EventTarget | null | undefined) => (at instanceof Element ? at.closest(OVER) : null);
/** One panel after another, as with "next" in it, is the same place to the one who presses. */
const same = (a: Element | null, b: Element | null) =>
  a === b || (!!a && !!b && a.matches(".hd-panel") && b.matches(".hd-panel"));

interface Press {
  first: number;
  at: number;
  x: number;
  y: number;
  over: Element | null;
  on: Element | null;
}
let users = 0,
  last: Press | null = null,
  held = false;

/** What lay under the first press is not what lies there now. */
const changed = (was: Press, now: Element | null) => {
  // A second question takes the window of the first, with buttons of its own.
  if (was.over?.matches('[role="alertdialog"]') && !was.on?.isConnected) return true;
  return !same(was.over, now) && !same(was.over, over(document.elementFromPoint?.(was.x, was.y)));
};

/** The second press of a double one belongs to the window the first was made in. When that window is gone, or another came over it, the second press does nothing: it would fall on what lies there now, unread. */
const hear = (e: Event) => {
  if (e.type === "contextmenu") {
    // A right press, or a long one: the menu opens at the pointer, and its first line is wanted at once.
    last = null;
    return;
  }
  if (e.type === "pointerdown") {
    const { clientX: x, clientY: y, isPrimary, timeStamp: at, target } = e as PointerEvent;
    if (!isPrimary) return;
    const here = over(target);
    held =
      !!last &&
      at >= last.at &&
      at - last.at < SOON &&
      at - last.first < ROW &&
      Math.hypot(x - last.x, y - last.y) < NEAR &&
      // Without a place it is a press made by a program, a test for one.
      (x > 0 || y > 0) &&
      changed(last, here);
    // A third press goes on from the one before.
    last = held
      ? { ...last!, at }
      : {
          first: at,
          at,
          x,
          y,
          over: here,
          on: target instanceof Element ? (target.closest("button") ?? target) : null,
        };
  }
  // Enter, a reader for the blind and `click()` have no press behind them.
  if (e.type === "click" && (e as MouseEvent).detail === 0) return;
  // The window went while the finger was still down.
  const slipped = e.type === "click" && !!last?.over && !last.over.isConnected && over(e.target) !== last.over;
  if (held || slipped) {
    if (e.cancelable) e.preventDefault();
    e.stopImmediatePropagation();
  }
  // The time counts from the end of a press: one may be held for long.
  if (e.type === "click" && last) {
    last.at = e.timeStamp;
    if (!held) last.first = e.timeStamp;
  }
};

/** Listens as long as one application of Hadi stands on the page. */
export const guardPresses = () => {
  const how = { capture: true, passive: false };
  if (!users++) for (const name of EVENTS) window.addEventListener(name, hear, how);
  return () => {
    if (--users) return;
    for (const name of EVENTS) window.removeEventListener(name, hear, how);
    last = null;
    held = false;
  };
};
