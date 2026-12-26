import { type ReactNode, useEffect, useRef, useState } from "react";
import type { Paint, Scene, Stuff } from "../scene/engine";

export interface EntranceProps {
  /** The way in: `SignInPage`, or a page of the application's own with the same classes, such as for a first password. */
  children: ReactNode;
  /** Fetches the scene, so that no other page carries it: `() => import("hadi-ui/scenes/racks")`, or a file of the application's own that gives a `scene` as its default. */
  scene: () => Promise<{ default: Scene }>;
  /** Stands in the place of the scene where it cannot be drawn: a `Logo`. */
  logo: ReactNode;
  /** This second of the round only, standing still: for a picture, or while a scene is made. */
  moment?: number;
}
const STUFF: Stuff[] = ["main", "deep", "warm", "card", "steel", "light", "rubber"];

/** The page before the menu: what the factory makes, being made, and the way in over it. Signing in waits for nothing of the scene: it comes by itself after the form, takes the application's colours in the light and in the dark, and where it cannot be drawn the logo stands in its place. */
export function Entrance({ children, scene, logo, moment }: EntranceProps) {
  const room = useRef<HTMLDivElement>(null),
    first = useRef(scene),
    [state, setState] = useState<"comes" | "drawn" | "none">("comes");
  useEffect(() => {
    // Whoever saves their data gets the logo.
    if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) {
      setState("none");
      return;
    }
    const place = room.current!,
      canvas = document.createElement("canvas");
    let gone = false,
      stop: (() => void) | null = null;
    /** What a colour of the page comes to, as red, green and blue from 0 to 1. */
    const colour = (name: string): Paint["floor"] => {
      canvas.style.color = `color-mix(in srgb, var(--hd-scene-${name}), var(--hd-scene-${name}))`;
      const told = getComputedStyle(canvas).color,
        [r = 0.5, g = r, b = r] = (told.replace(/^color\(\S+/, "").match(/-?[\d.]+(e-?\d+)?/g) ?? []).map((v) =>
          Math.min(1, Math.max(0, told.startsWith("rgb") ? +v / 255 : +v)),
        );
      return [r, g, b];
    };
    const paint = (): Paint => ({
      floor: colour("floor"),
      line: colour("line"),
      stuff: Object.fromEntries(STUFF.map((of) => [of, colour(of)])) as Paint["stuff"],
      dark: getComputedStyle(place).getPropertyValue("--hd-scene-dark").trim() === "1",
    });
    const covered = () => {
      const form = place.nextElementSibling?.getBoundingClientRect(),
        whole = place.getBoundingClientRect();
      if (!form || !whole.width || form.top > whole.bottom - whole.height / 2) return 0;
      return form.left - whole.left > whole.right - form.right
        ? Math.max(0, whole.right - form.left) / whole.width
        : -Math.max(0, form.right - whole.left) / whole.width;
    };
    const none = () => {
      if (gone) return;
      stop?.();
      stop = null;
      canvas.remove();
      setState("none");
    };
    const begin = () =>
      first
        .current()
        .then(({ default: it }) => {
          if (gone) return;
          place.append(canvas);
          stop = it.play({ canvas, paint, covered, moment, small: matchMedia("(pointer: coarse)").matches });
          if (stop) setState("drawn");
          else none();
        })
        .catch(none);
    // The computer can take the picture back at any time: a sleep, a driver that starts again.
    canvas.addEventListener("webglcontextlost", none);
    // After the form is there and can be typed in. Safari has no word for "when nothing else is to be done".
    const idle = (window as Partial<Window>).requestIdleCallback,
      waits = idle ? idle(begin, { timeout: 1200 }) : window.setTimeout(begin, 60);
    return () => {
      gone = true;
      if (idle) cancelIdleCallback(waits);
      else clearTimeout(waits);
      canvas.removeEventListener("webglcontextlost", none);
      stop?.();
      canvas.remove();
    };
  }, [moment]);
  return (
    <div className="hd-entrance" data-scene={state}>
      <div className="hd-entrance-scene" ref={room} aria-hidden />
      {children}
      {state === "none" && (
        <div className="hd-entrance-logo" aria-hidden>
          {logo}
        </div>
      )}
    </div>
  );
}
