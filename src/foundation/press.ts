/** All that lies over the page or takes a part of it for a while. A press in one of them can take it away, and then something else lies under the finger. */
const OVER =
  ".hd-dialog,.hd-drawer,.hd-scrim,.hd-float,.hd-panel,.hd-assistant:not([data-inpage]),.hd-toast,.hd-savebar,.hd-bulk";
/** How long after a press, and how far from it, the next one still belongs to it, and how long a row of them does. */
const SOON = 500,
  ROW = 1000,
  NEAR = 30,
  /** How long what came to stand under the hand is not read yet, and how long a busy page is waited for. */
  UNSEEN = 350,
  BUSY = 3000,
  /** Less than the height of the lowest row: two presses on two rows are no double press of the first. */
  SPOT = 16;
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

interface Moved {
  until: number;
  stays: boolean;
}
interface Click {
  at: number;
  x: number;
  y: number;
  on: Element | null;
}
interface Press {
  first: number;
  at: number;
  x: number;
  y: number;
  over: Element | null;
  on: Element | null;
  /** What it fell on and all round it: the first press may draw the row anew. */ path: Element[];
  /** The browser told a double press already. */ told?: boolean;
  /** Until when what came or went by this press is too new to have been seen: see `movedUnder`. */ moved?: Moved;
}
let users = 0,
  last: Press | null = null,
  held = false,
  /** What the first press fell on, while a panel took its place, where the second began, and the press made for the row here. */
  row: { path: Element[]; x: number; y: number } | null = null,
  own: Event | null = null,
  /** The last click let through, and the last one by which a row came or went. On glass a busy page hears both presses of a double one before the first click, and the click alone tells what it did. */
  click: Click | null = null,
  went: (Click & { moved: Moved }) | null = null;

/** For a press by which a row comes or goes in a window that stays, as the question before typed words are thrown away: all else in it moves, and lies under a second press unread. A page too busy to draw it is waited for. `stays`: the button itself may go on being pressed, as "Next" in a row of steps. */
export const movedUnder = (stays = false) => {
  if (!last) return;
  // By one press two things may move, a step and the tabs of its page: the stricter word holds for both.
  const strict = !!last.moved && !last.moved.stays && performance.now() < last.moved.until,
    moved: Moved = { until: Number.POSITIVE_INFINITY, stays: stays && !strict };
  last.moved = moved;
  if (click) went = { ...click, moved };
  // A step after the frame, so that it is on the screen.
  requestAnimationFrame(() => setTimeout(() => (moved.until = performance.now() + UNSEEN)));
};
/** For a button that takes its own row away, after which the next one comes under the hand: a double press answers, or deletes, one. */
export const goesWith = (act: () => void) => () => {
  movedUnder();
  act();
};
/** What lay under the first press is not what lies there now. */
const changed = (was: Press, now: Element | null, on: EventTarget | null) => {
  if (was.moved) return !(was.moved.stays && was.on?.isConnected && on instanceof Node && was.on.contains(on));
  // A second question takes the window of the first, with buttons of its own.
  if (was.over?.matches('[role="alertdialog"]') && !was.on?.isConnected) return true;
  return !same(was.over, now) && !same(was.over, over(document.elementFromPoint?.(was.x, was.y)));
};

/** The second press of a double one belongs to the window the first was made in. When that window is gone, or another came over it, the second press does nothing: it would fall on what lies there now, unread. */
const hear = (e: Event) => {
  if (e === own) return;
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
      ((at - last.at < SOON && at - last.first < ROW) ||
        (!!last.moved && at < last.moved.until && at - last.first < BUSY)) &&
      Math.hypot(x - last.x, y - last.y) < NEAR &&
      // Without a place it is a press made by a program, a test for one.
      (x > 0 || y > 0) &&
      changed(last, here, target);
    // A panel is a part of the page and leaves the row it was opened from to be used. A window that asks something first does not.
    row =
      held &&
      !last!.over &&
      !last!.told &&
      last!.at === last!.first &&
      here?.matches(".hd-panel") &&
      Math.hypot(x - last!.x, y - last!.y) < SPOT
        ? { path: last!.path, x, y }
        : null;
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
          path: e.composedPath().filter((el): el is Element => el instanceof Element),
        };
  }
  // Enter, a reader for the blind and `click()` have no press behind them.
  if (e.type === "click" && (e as MouseEvent).detail === 0) return;
  if ((e.type === "click" || e.type === "mousedown") && !held) {
    const { clientX: x, clientY: y, timeStamp: at, target } = e as MouseEvent;
    if (
      went &&
      at > went.at &&
      (at - went.at < SOON || (at < went.moved.until && at - went.at < BUSY)) &&
      Math.hypot(x - went.x, y - went.y) < NEAR &&
      (x > 0 || y > 0) &&
      !(went.moved.stays && went.on?.isConnected && went.on.contains(target as Node))
    )
      held = true;
    else if (e.type === "click") {
      // Pressed elsewhere since: what comes next is no part of that press.
      went = null;
      click = { at, x, y, on: target instanceof Element ? (target.closest("button") ?? target) : null };
    }
  }
  // The window went while the finger was still down.
  const slipped = e.type === "click" && !!last?.over && !last.over.isConnected && over(e.target) !== last.over;
  if (held || slipped) {
    if (e.cancelable) e.preventDefault();
    e.stopImmediatePropagation();
  }
  // A row can have a double press of its own. The panel that the first press opened has nothing of the second, and the row still has it. On glass the click does not come: what was held back is the touch before it.
  if ((e.type === "click" || e.type === "touchend") && row) {
    const { clientX = 0, clientY = 0 } =
        e.type === "click" ? (e as MouseEvent) : ((e as TouchEvent).changedTouches[0] ?? {}),
      to = row.path.find((el) => el.isConnected),
      // A finger that moved on was scrolling.
      stayed = Math.hypot(clientX - row.x, clientY - row.y) < 10;
    row = null;
    if (to && stayed) {
      own = new MouseEvent("dblclick", {
        bubbles: true,
        cancelable: true,
        composed: true,
        detail: 2,
        clientX,
        clientY,
        view: window,
      });
      to.dispatchEvent(own);
      own = null;
    }
  }
  if (e.type === "dblclick" && !held && last) last.told = true;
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
    last = row = click = went = null;
    held = false;
  };
};
