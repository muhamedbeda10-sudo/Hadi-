import { contrast } from "./tokens.mjs";

/** An application's own identity. One object, no component changes. */
export interface Brand {
  /** Main colour as #rrggbb. Shades that pass contrast are worked out from it. */
  color: string;
  /** Use the colour for the main button too. Default: yes, as the look's own colour is. */
  colorButtons?: boolean;
  /** CSS font list for Latin text. The Arabic face stays. */
  font?: string;
  /** CSS font list for Arabic text. */
  arabicFont?: string;
}

const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
const parse = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
const hex = (c: number[]) => `#${c.map((n) => clamp(n).toString(16).padStart(2, "0")).join("")}`;
const mix = (a: string, b: string, t: number) => {
  const x = parse(a),
    y = parse(b);
  return hex(x.map((n, i) => n + (y[i]! - n) * t));
};

/** The nearest shade of `color` that reaches `ratio` on every ground. */
function readable(color: string, grounds: string[], ratio: number, toward: string): string {
  for (let t = 0; t <= 1; t += 0.04) {
    const c = mix(color, toward, t);
    if (grounds.every((g) => contrast(c, g) >= ratio)) return c;
  }
  return toward;
}

/** CSS variables of a brand on the look's colours, light or dark. */
export function brandVars(brand: Brand, base: Record<string, string>, dark: boolean): Record<string, string> {
  if (!/^#[0-9a-f]{6}$/i.test(brand.color)) throw new Error(`Brand colour must be #rrggbb, got "${brand.color}"`);
  const surface = base.surface!,
    toward = dark ? "#ffffff" : "#000000";
  const tint = mix(surface, brand.color, dark ? 0.22 : 0.1);
  const main = readable(brand.color, [surface, base.bg!, tint], 3, toward);
  const on = contrast("#ffffff", main) >= 4.5 ? "#ffffff" : contrast("#0b0f0d", main) >= 4.5 ? "#0b0f0d" : null;
  const fill = on ? main : readable(main, ["#ffffff"], 4.5, "#000000");
  const ink = on ?? "#ffffff";
  const out: Record<string, string> = {
    "--hd-brand": fill,
    "--hd-on-brand": ink,
    "--hd-brand-tint": tint,
    "--hd-link": readable(brand.color, [surface, base.bg!, base.quiet!, tint], 4.5, toward),
  };
  if (brand.colorButtons ?? base.action === base.brand) {
    out["--hd-action"] = fill;
    out["--hd-on-action"] = ink;
  }
  if (brand.font) out["--hd-font-latin"] = brand.font;
  if (brand.arabicFont) out["--hd-font-arabic"] = brand.arabicFont;
  return out;
}
