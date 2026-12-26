import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";
import { type RefObject, useEffect, useState } from "react";
import { useEvent } from "../foundation/hooks";
import { useHadi, useWords } from "../foundation/provider";
import { NEARER } from "../words/nearer";
import { IconButton } from "./button";
import { beside, type Cut, into, pathOf, type Sight, sightOf, spanOf, written } from "./sight";

export interface Nearer {
  whole: Sight;
  now: Sight;
  path: Sight[];
  /** Whether there is a finer cut. */ deeper: boolean;
  /** Into a month, given by its first day. */ into: (month: string) => void;
  /** One step back, or to a step of the path. */ out: (to?: Sight) => void;
  aside: (way: -1 | 1) => void;
  /** Which way the last step went, for the movement of the drawing. */ turned: "in" | "out" | "aside" | null;
}
/** Into the time of a chart and out again, step by step: months, half months, weeks, days. The application gives the figures of `now`; `Chart` and `DateRows` hear the wheel and the fingers, and show where one stands. `kept`: where the place is held, such as the address of the page. */
export function useNearer(
  whole: Sight,
  { kept, cuts }: { kept?: { said: string; say: (sight: string | null) => void }; cuts?: readonly Cut[] } = {},
): Nearer {
  const of = written(whole),
    [own, setOwn] = useState({ of, said: "" }),
    [turned, setTurned] = useState<Nearer["turned"]>(null),
    now = sightOf(kept ? kept.said : own.of === of ? own.said : "", whole, cuts),
    path = pathOf(whole, now, cuts);
  const go = (to: Sight | null, way: Nearer["turned"]) => {
    if (!to) return;
    setTurned(way);
    const said = to === whole ? "" : written(to);
    if (kept) kept.say(said || null);
    else setOwn({ of, said });
  };
  return {
    whole,
    now,
    path,
    turned,
    deeper: into(now, now.first, cuts) !== null,
    into: (month) => go(into(now, month, cuts), "in"),
    out: (to) => go(to ?? path.at(-2) ?? null, "out"),
    aside: (way) => go(beside(whole, now, way), "aside"),
  };
}

/** The first notch of a wheel is a step, and it is small on a Mac or on a sharp screen; one long turn goes on by further ones. */
const NOTCH = 16,
  FAR = 260,
  /** Between two steps, and after the last turn until a new one counts as new. */
  REST = 320,
  PAUSE = 260;
/**
 * Listens on a drawing. A page that is being scrolled is never caught: the wheel is heard only after the pointer was
 * moved over the drawing since the page last moved, and where there is no further step the page goes on.
 * `monthAt`: the month under a place of the window; null asks for the one that the keyboard stands on.
 * `again`: changes when the element of `box` is another one. `over`: a part of it, where the rest is a list that the plain wheel moves.
 */
export function useTurns(
  box: RefObject<Element | null>,
  near: Nearer | undefined,
  monthAt: (x: number | null) => string | undefined,
  { busy = false, again, over }: { busy?: boolean; again?: unknown; over?: string } = {},
) {
  const step = useEvent((way: "in" | "out", x: number | null) => {
      if (!near || busy) return;
      // Asked on the way out too: what one stood on stays in sight, and keeps the focus.
      const month = monthAt(x);
      if (way === "out") near.out();
      else if (month) near.into(month);
    }),
    can = useEvent((way: "in" | "out") => !!near && (way === "in" ? near.deeper : near.path.length > 1)),
    listens = !!near;
  useEffect(() => {
    const at = box.current;
    if (!at || !listens) return;
    let moved = false,
      sum = 0,
      wants = NOTCH,
      last = -Infinity,
      since = -Infinity,
      x = NaN,
      y = NaN,
      apart = 0;
    const off = new AbortController(),
      hear = { signal: off.signal },
      still = { ...hear, passive: false };
    const move = (e: Event) => {
      const p = e as PointerEvent;
      // A browser says that the pointer moved also when the page moved under it: then it stands where it stood.
      if (p.pointerType !== "touch" && (p.screenX !== x || p.screenY !== y)) moved = moved || !Number.isNaN(x);
      x = p.screenX;
      y = p.screenY;
    };
    const wheel = (e: Event) => {
      const w = e as WheelEvent;
      if (over && !w.ctrlKey && !(w.target as Element).closest(over)) return;
      if (w.shiftKey || Math.abs(w.deltaX) > Math.abs(w.deltaY) || !w.deltaY || !w.cancelable) return;
      if (!moved && !w.ctrlKey) return;
      const way = w.deltaY < 0 ? "in" : "out",
        now = performance.now(),
        goesOn = now - last < PAUSE;
      if (!goesOn) {
        sum = 0;
        wants = NOTCH;
      }
      // What is left of the turn that brought the last step does not move the page.
      if (!can(way) && !goesOn) return;
      w.preventDefault();
      last = now;
      if (Math.sign(sum) !== Math.sign(w.deltaY)) {
        sum = 0;
        wants = NOTCH;
      }
      sum += w.deltaY * (w.deltaMode ? 16 : 1);
      if (Math.abs(sum) < wants || now - since < REST || !can(way)) return;
      sum = 0;
      wants = FAR;
      since = now;
      step(way, w.clientX);
    };
    const wide = (t: TouchList) => Math.hypot(t[0]!.clientX - t[1]!.clientX, t[0]!.clientY - t[1]!.clientY);
    const touch = (e: Event) => {
      const t = (e as TouchEvent).touches;
      if (t.length !== 2) return void (apart = 0);
      if (e.cancelable) e.preventDefault();
      const now = wide(t);
      if (!apart) return void (apart = now);
      const way = now > apart * 1.35 ? "in" : now < apart / 1.35 ? "out" : null;
      if (!way) return;
      apart = now;
      step(way, (t[0]!.clientX + t[1]!.clientX) / 2);
    };
    const key = (e: Event) => {
      const k = e as KeyboardEvent;
      if (k.ctrlKey || k.metaKey || k.altKey) return;
      const way = k.key === "+" || k.key === "=" ? "in" : k.key === "-" || k.key === "−" ? "out" : null;
      if (!way) return;
      k.preventDefault();
      step(way, null);
    };
    const scrolled = (e: Event) => {
      if (e.target !== at && !at.contains(e.target as Node)) moved = false;
    };
    at.addEventListener("pointermove", move, hear);
    at.addEventListener("wheel", wheel, still);
    at.addEventListener("touchstart", touch, still);
    at.addEventListener("touchmove", touch, still);
    at.addEventListener("touchend", touch, hear);
    at.addEventListener("keydown", key, hear);
    window.addEventListener("scroll", scrolled, { ...hear, capture: true });
    return () => off.abort();
  }, [box, listens, again, over, can, step]);
}

/** Where one stands in the time of a chart: each step before it one press away, the time beside it, and the way in and out for whoever has no wheel. `month`: the one that the button goes into. */
export function TimeSteps({ near, month }: { near: Nearer; month?: () => string }) {
  const { format, dir } = useHadi(),
    t = useWords(NEARER),
    { whole, now, path } = near,
    inside = path.length > 1,
    middle = () => pathOf(whole, now).at(-1)!.first;
  const [Back, On] = dir === "rtl" ? [ChevronRight, ChevronLeft] : [ChevronLeft, ChevronRight];
  return (
    <div className="hd-where" role="group" aria-label={t.timeSight}>
      <ol>
        {path.map((s, i) => (
          <li key={i ? s.cut : "whole"}>
            <button
              type="button"
              aria-current={i === path.length - 1 ? "true" : undefined}
              onClick={() => i < path.length - 1 && near.out(s)}
            >
              {i ? t.timeCuts[s.cut] : t.timeWhole(s.months)}
            </button>
          </li>
        ))}
      </ol>
      <span className="hd-where-ways">
        <IconButton
          label={t.timeBefore}
          icon={<Back />}
          disabled={!beside(whole, now, -1)}
          onClick={() => near.aside(-1)}
        />
        <b>{spanOf(now, format)}</b>
        <IconButton label={t.timeAfter} icon={<On />} disabled={!beside(whole, now, 1)} onClick={() => near.aside(1)} />
        <IconButton label={t.timeOut} icon={<ZoomOut />} disabled={!inside} onClick={() => near.out()} />
        <IconButton
          label={t.timeIn}
          icon={<ZoomIn />}
          disabled={!near.deeper}
          onClick={() => near.into((month ?? middle)())}
        />
      </span>
      <span className="hd-sr" aria-live="polite">
        {inside && `${spanOf(now, format)}${t.comma}${t.timeCuts[now.cut]}`}
      </span>
    </div>
  );
}
