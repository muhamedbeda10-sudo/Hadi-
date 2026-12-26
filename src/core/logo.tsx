import { type AnimationEvent, type CSSProperties, type ReactNode, type Ref, useEffect, useRef, useState } from "react";
import { cx } from "../foundation/hooks";
import { useWords } from "../foundation/provider";
import { ENTRANCE } from "../words/entrance";

/** One part of a logo: its own drawing, in its own colours. */
export interface LogoPart {
  /** What is drawn, as SVG: one or more shapes with the colours of the logo. */
  draw: ReactNode;
  /** The same part for a dark ground, where the logo has another version for it. */
  dark?: ReactNode;
  /** Where the part goes when the logo comes apart: across and down, each from -1 to 1. Left out, it stays. */
  to?: readonly [across: number, down: number];
  /** Stays where it is, also in the application's own `motion`: a ground, a line under the letters. */
  stays?: boolean;
}
/** An application's own movements for its logo, each a CSS `animation` that names `@keyframes` of its own. `var(--n)` is the number of the part, from 0, so that one follows the other: `"beam-in .5s calc(var(--n) * 90ms) both"`. What is left out is Hadi's: a part without a `to` of its own rises a little. */
export interface LogoMotion {
  /** Once, when the logo is first there. It has an end, and `both` where a part is out of sight before its turn. */
  opens?: string;
  /** Standing: `infinite`, and calm. It begins and ends as the logo is. */
  lives?: string;
  /** While something is awaited, and under the pointer: `infinite`. */
  works?: string;
}
/** `lives`: calm, all the time, and stronger under the pointer. `works`: strong, while something is awaited. `still`: on paper, and beside a table. */
export type LogoMoves = "lives" | "works" | "still";
export interface LogoProps {
  /** What a screen reader says: the name of the application or the company. Empty where the name stands beside it. */
  name: string;
  /** The logo in its parts, what lies behind first. At rest they are the logo exactly as it is. */
  parts?: readonly LogoPart[];
  /** The sheet the parts are drawn on, as in the `viewBox` of the logo's file. Default: `0 0 32 32`. */
  box?: string;
  /** The logo as one picture, where its drawing cannot be had: it moves as a whole. */
  src?: string;
  /** The picture for a dark ground, where the logo has one. */
  darkSrc?: string;
  /** Its height in pixels; the width follows the drawing. */
  size?: number;
  moves?: LogoMoves;
  /** Comes into its place first, once, when it is first drawn: at the way in. */
  opens?: boolean;
  motion?: LogoMotion;
  className?: string;
}
/** The application's own logo, alive. Its shape and its colours stay as they are: only its parts leave their place for a moment and come back. Where the computer asks for less movement it stands still. */
export function Logo({
  name,
  parts,
  box = "0 0 32 32",
  src,
  darkSrc,
  size = 32,
  moves = "lives",
  opens = false,
  motion,
  className,
}: LogoProps) {
  const [coming, setComing] = useState(opens);
  // Work that begins meanwhile ends the coming: it does not come a second time after it.
  if (coming && moves !== "lives") setComing(false);
  const [, , w = 32, h = 32] = box.split(/[\s,]+/).map(Number),
    say = name ? { role: "img", "aria-label": name } : { "aria-hidden": true };
  const drawn = useRef<Element>(null),
    /** Whether every part has come into its place. True too where nothing moves, or where a page from the server came alive after it. */
    come = (e: Element | null) =>
      !!e?.getAnimations && e.getAnimations({ subtree: true }).every((a) => a.playState === "finished");
  useEffect(() => {
    if (opens && come(drawn.current)) setComing(false);
  }, [opens]);
  const own = {
      "--hd-logo-opens": motion?.opens,
      "--hd-logo-lives": motion?.lives,
      "--hd-logo-works": motion?.works,
    },
    all = {
      className: cx("hd-logo", className),
      "data-moves": coming && moves === "lives" ? "opens" : moves,
      onAnimationEnd: (e: AnimationEvent<Element>) => {
        if (coming && come(e.currentTarget)) setComing(false);
      },
      ...say,
    };
  if (!parts)
    return (
      <span
        ref={drawn as Ref<HTMLSpanElement>}
        {...all}
        style={{ blockSize: size, "--hd-logo-size": size } as CSSProperties}
      >
        <span data-part="" style={{ "--n": 0, "--x": 0, "--y": -0.6, ...own } as CSSProperties}>
          <img src={src} alt="" data-on={darkSrc ? "light" : undefined} />
          {darkSrc && <img src={darkSrc} alt="" data-on="dark" />}
        </span>
      </span>
    );
  return (
    <svg
      ref={drawn as Ref<SVGSVGElement>}
      {...all}
      viewBox={box}
      width={Math.round((size * w) / h)}
      height={size}
      style={{ "--unit": `${Math.min(w, h) / 32}px` } as CSSProperties}
    >
      {parts.map(({ draw, dark, to, stays }, i) => (
        <g
          key={i}
          data-part={!stays && (to || motion) ? "" : undefined}
          style={{ "--n": i, "--x": to?.[0] ?? 0, "--y": to?.[1] ?? (motion ? -0.6 : 0), ...own } as CSSProperties}
        >
          {dark ? (
            <>
              <g data-on="light">{draw}</g>
              <g data-on="dark">{dark}</g>
            </>
          ) : (
            draw
          )}
        </g>
      ))}
    </svg>
  );
}

/** The logo at work in the middle of the window: while the application asks who is there, or fetches what its first page needs. With `over` it lies over the first second of the application and goes by itself; what lies under it can be used already. */
export function LogoOpens({
  name,
  over,
  size = 96,
  ...logo
}: Omit<LogoProps, "moves" | "opens" | "className"> & {
  /** Over the page, for a second. Put it once, in the frame of the application. */ over?: boolean;
}) {
  const t = useWords(ENTRANCE),
    [gone, setGone] = useState(false);
  if (over && gone) return null;
  return (
    <div
      className={cx("hd-opens", over && "hd-opens-over")}
      role={over ? undefined : "status"}
      aria-hidden={over}
      onAnimationEnd={(e) => over && e.target === e.currentTarget && setGone(true)}
    >
      {!over && <span className="hd-sr">{t.opens(name)}</span>}
      <Logo {...logo} name="" size={size} moves="works" />
      <b aria-hidden>{name}</b>
    </div>
  );
}
