import type { Tone } from "../foundation/provider";

/** A colour for something that is one of several: a number from 1 on, `main` for the application's own, or a tone where it is a state. */
export type Hue = number | Tone | "main";
/** Without the second of the css, which is near the colour of a warning. */
const HUES = ["1", "3", "4", "5"];
/** The colour as the css knows it. 0 is none. */
export const hueOf = (hue: Hue | undefined) =>
  hue === "main" ? "0" : typeof hue === "number" ? HUES[(Math.floor(hue) - 1) % HUES.length] : hue;
