import { type RefObject, useEffect, useRef } from "react";

/** A panel that a page does not take with it, and that is whole in the window: whoever turns the wheel over it means the panel. Beside a list `Beside` says so itself. */
const stands = (el: Element) => {
  if (el.parentElement?.matches(".hd-beside")) return false;
  const { top, bottom } = el.getBoundingClientRect();
  if (top < -1 || bottom > window.innerHeight + 2) return false;
  for (let at: Element | null = el; at; at = at.parentElement) {
    const { overflowY, position } = getComputedStyle(at);
    // It goes up with what it stands in, such as a window or a frame that fills the page and scrolls by itself.
    if (at !== el && /auto|scroll/.test(overflowY) && at.scrollHeight > at.clientHeight + 1) return false;
    if (/fixed|sticky/.test(position)) return true;
  }
  return false;
};
/** The wheel anywhere over a panel reads the panel, and leaves the page: over its head, its foot, and a room that the application gives it. `read`: what is read of it, from the place under the pointer. `again`: changes when the panel is another element. */
export function useReadsAnywhere(
  panel: RefObject<HTMLElement | null>,
  read: (from: Element) => HTMLElement | null,
  again?: unknown,
) {
  const latest = useRef(read);
  useEffect(() => {
    latest.current = read;
  });
  // React would hear it too late to hold the page.
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const reads = (e: WheelEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (!(e.target instanceof Element)) return;
      const to = latest.current(e.target),
        line = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? (to?.clientHeight ?? 0) : 1;
      if (!to) return;
      const inside = to.contains(e.target);
      // Its body moves by the browser's own way, and `Beside` keeps the page there by css.
      if (inside && el.parentElement?.matches(".hd-beside")) return;
      const more = (at: Element) =>
        at.scrollHeight > at.clientHeight + 1 &&
        /auto|scroll/.test(getComputedStyle(at).overflowY) &&
        (e.deltaY < 0 ? at.scrollTop > 0 : at.scrollTop + at.clientHeight < at.scrollHeight - 1);
      // A field or a list in there that scrolls by itself has the wheel first.
      for (let at: Element | null = e.target; at && at !== el; at = at.parentElement) if (more(at)) return;
      // With nothing more to read in the panel the page stays too, but where it has to move for the rest of the panel.
      if ((inside || !more(to)) && !el.hasAttribute("data-stays") && !stands(el)) return;
      e.preventDefault();
      if (!inside) to.scrollBy({ top: e.deltaY * line, behavior: "instant" });
    };
    el.addEventListener("wheel", reads, { passive: false });
    return () => el.removeEventListener("wheel", reads);
  }, [panel, again]);
}
