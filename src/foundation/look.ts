import { contrast, LOOK, SHARED, TONES } from "./tokens.mjs";

const HUES = Object.keys(SHARED).filter((name) => name.startsWith("hue-"));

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
  /** The two parts of the signs with depth that do not take `brand`: the warm one and the grey one, each as one #rrggbb. Their three sides are worked out from it. */
  signs?: { warm?: string; steel?: string };
  /** The colours that run round the box of the assistant, as #rrggbb. The run begins and ends with `brand`; `[]` leaves `brand` alone. */
  assistant?: string[];
}

/** The sides of a sign from one colour, the light from the left. In the dark it is a little lighter, as Hadi's own grey is. */
const sides = (part: "warm" | "steel", colour: string | undefined, dark: boolean): Record<string, string> => {
  if (!colour) return {};
  const mixed = (n: number, other: string) => `color-mix(in oklab,${colour} ${n}%,${other})`;
  return {
    [`${part}-top`]: mixed(dark ? 42 : 52, "#fff"),
    [`${part}-left`]: dark ? mixed(94, "#fff") : colour,
    [`${part}-right`]: mixed(76, "#000"),
    // The thin lines on a sign are of the grey part.
    ...(part === "steel" && { ink: mixed(dark ? 60 : 44, "#000") }),
  };
};

/** CSS variables of a look, in the light or in the dark. */
export function lookVars(look: AppLook, dark: boolean): Record<string, string> {
  const out: Record<string, string> = {},
    put = (prefix: string, part: Record<string, string | undefined> = {}) => {
      for (const [k, v] of Object.entries(part)) if (v !== undefined) out[prefix + k] = v;
    };
  put("--hd-", dark ? look.dark : look.light);
  // The edge of a card is Hadi's stronger line in the dark. An application that gives its own line has that one there too.
  if (dark && look.dark?.border) out["--hd-card-line"] = look.dark.border;
  put("--hd-", look.shape);
  put("--m-", look.shadow);
  put("--hd-font-", look.font);
  put("--hd-sign-", sides("warm", look.signs?.warm, dark));
  put("--hd-sign-", sides("steel", look.signs?.steel, dark));
  if (look.assistant) out["--hd-ai-colours"] = ["var(--hd-brand)", ...look.assistant, "var(--hd-brand)"].join(",");
  return out;
}

/** The look as a stylesheet, for an application that puts `hd-root` on its page and has no provider. It goes after Hadi's own. The dark is by `data-theme="dark"` or by a class `dark`, as in `adopt.css`, and only on a screen: paper is light. */
export function lookCss(look: AppLook): string {
  const vars = (dark: boolean) =>
    Object.entries(lookVars(look, dark))
      .map(([k, v]) => `${k}:${v}`)
      .join(";");
  return `.hd-root{${vars(false)}}\n@media screen{.hd-root:is([data-theme="dark"],.dark){${vars(true)}}}\n`;
}

/** The colours a look does not give, so that Hadi's own are seen there: also the five hues of the drawings, the parts of the signs and the box of the assistant. For an application that keeps its own colours the list is empty, and stands in its tests; one without a dark theme asks for `["light"]`. */
export function lookLeft(look: AppLook, themes: ("light" | "dark")[] = ["light", "dark"]): string[] {
  const left = themes.flatMap((side) =>
    [...Object.keys(LOOK[side]), ...HUES]
      .filter((name) => !look[side]?.[name as ColourName])
      .map((name) => `${side}: ${name}`),
  );
  for (const part of ["warm", "steel"] as const) if (!look.signs?.[part]) left.push(`signs: ${part}`);
  if (!look.assistant) left.push("assistant");
  return left;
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
  // A browser drops a value it cannot read, and with it the whole frame of the box or the side of a sign.
  const written = (name: string, colour: string) => {
    if (!/^#[0-9a-f]{6}$/i.test(colour)) low.push(`${name}: "${colour}" is not #rrggbb`);
  };
  for (const part of ["warm", "steel"] as const)
    if (look.signs?.[part] !== undefined) written(`signs ${part}`, look.signs[part]);
  look.assistant?.forEach((colour, i) => written(`assistant ${i + 1}`, colour));
  return low;
}
