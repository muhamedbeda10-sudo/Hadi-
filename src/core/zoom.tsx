import { Maximize, Minus, Plus } from "lucide-react";
import { type CSSProperties, type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { cx, useStored } from "../foundation/hooks";
import { goesWith } from "../foundation/press";
import { useHadi } from "../foundation/provider";
import { IconButton } from "./button";

/** The sizes the buttons stop at, as in a spreadsheet. */
export const ZOOM_STEPS = [0.25, 0.33, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4];

/** A zoom that makes sense: a broken or old kept value is 1. */
export const clampZoom = (zoom: number, min: number, max: number) =>
  Math.min(max, Math.max(min, Number.isFinite(zoom) && zoom > 0 ? zoom : 1));
/** The next step up or down from where the zoom stands. */
export const nextZoom = (zoom: number, by: 1 | -1, min: number, max: number) => {
  const steps = ZOOM_STEPS.filter((s) => s >= min && s <= max);
  return by > 0 ? (steps.find((s) => s > zoom + 0.005) ?? max) : (steps.findLast((s) => s < zoom - 0.005) ?? min);
};

export interface ZoomOptions {
  /** Remembers the zoom in this browser under this name. */
  name?: string;
  min?: number;
  max?: number;
  /** `both` for a table or a picture. `x` where only the width grows, such as the days of a plan. */
  axis?: "both" | "x";
  /** Pixels at the start edge that do not grow, such as the names beside a plan. */
  fixed?: number;
  /** A place that the buttons keep where it stands while it is in sight, such as today: pixels at 100% from where the growing part begins. Else they keep the start. The wheel and the fingers keep what they point at. */
  stays?: number | null;
  /** Fitting the width may also make it larger than 100%, for a picture or a plan. */
  grow?: boolean;
  /** Set to false to switch it off. */
  on?: boolean;
}
export interface Zoom {
  zoom: number;
  min: number;
  max: number;
  /** Give it to the box that scrolls: `<div ref={zoom.box}>`. */
  box: (element: HTMLElement | null) => void;
  step: (by: 1 | -1) => void;
  reset: () => void;
  /** Makes the whole width fit the box. */
  fit: () => void;
}

/** Zoom for a box that scrolls: Ctrl and the wheel, two fingers, and the buttons of `ZoomControl`. What is under the pointer stays under it. */
export function useZoom({
  name,
  min = 0.5,
  max = 2,
  axis = "both",
  fixed = 0,
  stays,
  grow,
  on = true,
}: ZoomOptions = {}): Zoom {
  const [kept, keep] = useStored<number>(name && `zoom.${name}`, 1);
  const zoom = on ? clampZoom(kept, min, max) : 1;
  const [el, box] = useState<HTMLElement | null>(null);
  // The point that must not move: where it lies in the content at 100%, and where it shows in the box.
  const hold = useRef<{ x: number; y: number; px: number; py: number; to: number } | null>(null);
  // Where the buttons mean `stays` to stand, and how far the box was moved for it: at an end of the content it cannot stand there, and the way back leads to where it was.
  const meant = useRef<{ px: number; left: number; stays: number } | null>(null);
  const rtl = () => !!el && getComputedStyle(el).direction === "rtl";
  const change = (next: number, at?: { x: number; y: number }) => {
    const to = clampZoom(next, min, max);
    if (!on || Math.abs(to - zoom) < 0.001) return;
    if (el) {
      const r = el.getBoundingClientRect();
      // Buttons keep the start and the top in place, or what `stays`; the wheel and the fingers keep what they point at.
      const left = Math.abs(el.scrollLeft),
        was = meant.current,
        same = !at && was && was.stays === stays && Math.abs(was.left - left) < 2 ? was.px : null,
        there = stays == null ? -Infinity : (same ?? fixed + stays * zoom - left),
        kept = !at && there >= fixed && there <= el.clientWidth,
        px = at ? Math.max(fixed, rtl() ? r.right - at.x : at.x - r.left) : kept ? there : fixed,
        py = at ? at.y - r.top : 0;
      meant.current = kept ? { px, left, stays: stays! } : null;
      hold.current = { x: kept ? stays! : (left + px - fixed) / zoom, y: (el.scrollTop + py) / zoom, px, py, to };
    }
    keep(to);
  };
  // After every render until the next frame, not once: a long list gets its new height only in the render after this one.
  useLayoutEffect(() => {
    const h = hold.current;
    if (!el || !h || Math.abs(h.to - zoom) > 0.001) return;
    el.scrollLeft = Math.max(0, h.x * zoom + fixed - h.px) * (rtl() ? -1 : 1);
    if (axis === "both") el.scrollTop = Math.max(0, h.y * zoom - h.py);
    if (meant.current) meant.current.left = Math.abs(el.scrollLeft);
    requestAnimationFrame(() => {
      if (hold.current === h) hold.current = null;
    });
  });
  const now = useRef({ change, zoom });
  // With the paint, not after it: a second turn of the wheel must not work from the size before the last.
  useLayoutEffect(() => {
    now.current = { change, zoom };
  });
  useEffect(() => {
    if (!el || !on) return;
    // Not React's own handlers: those may not stop the browser from zooming the page.
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const by = Math.max(-60, Math.min(60, e.deltaY * (e.deltaMode === 1 ? 20 : 1)));
      now.current.change(now.current.zoom * Math.exp(-by * 0.0035), { x: e.clientX, y: e.clientY });
    };
    let from: { apart: number; zoom: number } | null = null;
    const apart = (t: TouchList) => Math.hypot(t[0]!.clientX - t[1]!.clientX, t[0]!.clientY - t[1]!.clientY);
    const start = (e: TouchEvent) => {
      from = e.touches.length === 2 ? { apart: apart(e.touches) || 1, zoom: now.current.zoom } : null;
    };
    const move = (e: TouchEvent) => {
      if (!from || e.touches.length !== 2) return;
      e.preventDefault();
      const [a, b] = [e.touches[0]!, e.touches[1]!];
      now.current.change((from.zoom * apart(e.touches)) / from.apart, {
        x: (a.clientX + b.clientX) / 2,
        y: (a.clientY + b.clientY) / 2,
      });
    };
    const end = () => {
      from = null;
    };
    el.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("touchstart", start, { passive: true });
    el.addEventListener("touchmove", move, { passive: false });
    el.addEventListener("touchend", end);
    el.addEventListener("touchcancel", end);
    return () => {
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("touchstart", start);
      el.removeEventListener("touchmove", move);
      el.removeEventListener("touchend", end);
      el.removeEventListener("touchcancel", end);
    };
  }, [el, on]);
  return {
    zoom,
    min,
    max,
    box,
    step: (by) => change(nextZoom(zoom, by, min, max)),
    reset: () => change(1),
    fit: () => {
      const inside = el?.firstElementChild as HTMLElement | null;
      if (!el || !inside) return;
      // Its own width, without the least width that makes it fill the box.
      const was = inside.style.minInlineSize;
      inside.style.minInlineSize = "0";
      const wide = (inside.getBoundingClientRect().width - fixed) / zoom;
      inside.style.minInlineSize = was;
      const to = Math.floor(((el.clientWidth - fixed) / wide) * 100) / 100;
      if (wide > 0) change(grow ? to : Math.min(1, to));
    },
  };
}

/** Smaller, the size now (a press puts it back to 100%), larger, and the whole width in view. The same everywhere something can be zoomed. */
export function ZoomControl({
  zoom,
  label,
  fit = true,
  className,
}: {
  /** What `useZoom` returns. */
  zoom: Zoom;
  /** What it zooms, such as "Orders". */
  label: string;
  /** Set to false where fitting the width makes no sense. */
  fit?: boolean;
  className?: string;
}) {
  const { t, format } = useHadi(),
    now = format.percent(Math.round(zoom.zoom * 100) / 100);
  return (
    <div className={cx("hd-zoom", className)} role="group" aria-label={`${t.zoom}: ${label}`}>
      <IconButton
        label={t.zoomOut}
        icon={<Minus />}
        disabled={zoom.zoom <= zoom.min + 0.001}
        onClick={() => zoom.step(-1)}
      />
      <button type="button" className="hd-zoom-now" aria-label={t.zoomNow(now)} onClick={zoom.reset}>
        <bdi>{now}</bdi>
      </button>
      <IconButton
        label={t.zoomIn}
        icon={<Plus />}
        disabled={zoom.zoom >= zoom.max - 0.001}
        onClick={() => zoom.step(1)}
      />
      {fit && <IconButton label={t.zoomFit} icon={<Maximize />} onClick={goesWith(zoom.fit)} />}
    </div>
  );
}

/** A box whose content can be made larger and smaller, and moved by dragging: a table of the application's own, a drawing, a picture, a plan of the floor. */
export function Zoomable({
  children,
  label,
  name,
  min,
  max,
  height,
  drag = true,
}: {
  children: ReactNode;
  /** Spoken name of the box. */
  label: string;
  /** Remembers the zoom in this browser under this name. */
  name?: string;
  min?: number;
  max?: number;
  /** The most the box may take, such as "60vh". */
  height?: string;
  /** Dragging with a mouse moves it. Set to false over words people select. */
  drag?: boolean;
}) {
  const zoom = useZoom({ name, min, max, grow: true }),
    { box } = zoom,
    at = useRef<HTMLDivElement | null>(null);
  const both = useCallback(
    (n: HTMLDivElement | null) => {
      at.current = n;
      box(n);
    },
    [box],
  );
  return (
    <div className="hd-zoomable">
      <div
        className="hd-scroll"
        ref={both}
        tabIndex={0}
        role="region"
        aria-label={label}
        data-drag={drag || undefined}
        style={{ maxBlockSize: height }}
        onPointerDown={(e) => {
          const el = at.current;
          if (!drag || !el || e.pointerType !== "mouse" || e.button !== 0) return;
          if ((e.target as HTMLElement).closest("button,a,input,select,textarea")) return;
          const from = { x: e.clientX, y: e.clientY, left: el.scrollLeft, top: el.scrollTop };
          const move = (m: globalThis.PointerEvent) => {
            el.scrollLeft = from.left - (m.clientX - from.x);
            el.scrollTop = from.top - (m.clientY - from.y);
          };
          const stop = () => {
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", stop);
          };
          window.addEventListener("pointermove", move);
          window.addEventListener("pointerup", stop);
        }}
      >
        <div className="hd-zoomed" style={{ zoom: zoom.zoom } as CSSProperties}>
          {children}
        </div>
      </div>
      <ZoomControl zoom={zoom} label={label} />
    </div>
  );
}
