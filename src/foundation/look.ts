import { contrast, LOOK, SHARED, TONES } from "./tokens.mjs";

type Tone = "success" | "info" | "warning" | "danger" | "unknown";
/** The names of the colours a look may set. */
export type ColourName =
  | "bg"
  | "surface"
  | "quiet"
  | "text"
  | "soft"
  | "muted"
  | "border"
  | "track"
  | "edge"
  | "rule"
  | "action"
  | "on-action"
  | "brand"
  | "on-brand"
  | "brand-tint"
  | "link"
  | "scrim"
  | `hue-${1 | 2 | 3 | 4 | 5}`
  | Tone
  | `${Tone}-tint`
  | `${Tone}-fill`;

/** The style of one application, laid over Hadi's own. What is left out stays as Hadi has it. */
export interface AppLook {
  /** Colours in the light, as #rrggbb. */
  light?: Partial<Record<ColourName, string>>;
  /** Colours in the dark. Left out, the dark theme keeps Hadi's colours. */
  dark?: Partial<Record<ColourName, string>>;
  /** Corners, the width of the lines around things, the space beside the page. */
  shape?: Partial<
    Record<"radius-control" | "radius-block" | "radius-badge" | "radius-dialog" | "frame" | "gutter", string>
  >;
  /** Shadows as CSS: under a control, under a block, under what floats. `none` for a flat look. */
  shadow?: Partial<Record<"low" | "card" | "high", string>>;
  /** CSS font lists. */
  font?: { latin?: string; arabic?: string };
}

/** CSS variables of a look, in the light or in the dark. */
export function lookVars(look: AppLook, dark: boolean): Record<string, string> {
  const out: Record<string, string> = {},
    put = (prefix: string, part: Record<string, string | undefined> = {}) => {
      for (const [k, v] of Object.entries(part)) if (v !== undefined) out[prefix + k] = v;
    };
  put("--hd-", dark ? look.dark : look.light);
  put("--hd-", look.shape);
  put("--m-", look.shadow);
  put("--hd-font-", look.font);
  return out;
}

/** The look as a stylesheet, for an application that puts `hd-root` on its page and has no provider. It goes after Hadi's own. */
export function lookCss(look: AppLook): string {
  const vars = (dark: boolean) =>
    Object.entries(lookVars(look, dark))
      .map(([k, v]) => `${k}:${v}`)
      .join(";");
  return `.hd-root{${vars(false)}}\n.hd-root[data-theme="dark"]{${vars(true)}}\n`;
}

/** The colours of a look that cannot be read on each other, with what they reach and what they need. Empty when all can. */
export function lookFaults(look: AppLook = {}): string[] {
  const low: string[] = [];
  for (const side of ["light", "dark"] as const) {
    const c: Record<string, string> = { ...SHARED, ...LOOK[side], ...look[side] };
    const need = (a: string, b: string, n: number) => {
      const v = contrast(c[a]!, c[b]!);
      // A colour that is not #rrggbb gives no number, and is told too.
      if (!(v >= n)) low.push(`${side}: ${a} on ${b} is ${v.toFixed(2)}, needs ${n}`);
    };
    for (const ground of ["surface", "bg", "quiet"]) {
      for (const word of ["text", "soft", "muted", "link", ...TONES]) need(word, ground, 4.5);
      for (const shape of ["edge", "brand"]) need(shape, ground, 3);
    }
    for (const t of TONES) {
      need(t, `${t}-tint`, 4.5);
      need(`${t}-fill`, "surface", 3);
    }
    for (let i = 1; i <= 5; i++) need(`hue-${i}`, "surface", 3);
    need("on-action", "action", 4.5);
    need("on-brand", "brand", 4.5);
    need("text", "brand-tint", 4.5);
    need("soft", "track", 4.5);
  }
  return low;
}
