// The button apart from the ring it opens: a page that loads the ring later carries the button alone.
import { useHadi } from "../foundation/provider";
import { IconButton } from "./button";

export interface Point {
  x: number;
  y: number;
}
export interface Opened {
  at: Point;
  el: Element | null;
  /** What had the focus: it gets it back. */ from: Element | null;
  /** By a press that is still held: drag towards an action and let go. */ held: boolean;
  /** By the keyboard: the first one is on, and the numbers show. */ keys: boolean;
  /** An ordinary list in place of the ring. */ list: boolean;
}
export type How = Pick<Opened, "at" | "el"> & Partial<Opened>;
/** The ring that stands in the page, once it is there. */
export const stand: { open: ((how: How) => void) | null } = { open: null };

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
          stand.open?.({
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
