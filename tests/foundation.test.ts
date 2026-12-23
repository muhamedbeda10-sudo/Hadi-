import { describe, expect, it } from "vitest";
import { addDays, brandVars, createFormat, daysBetween, fold, LOOK, parseNumber, TONES } from "../src";
import { contrast, SHARED } from "../src/foundation/tokens.mjs";

describe("colours", () => {
  for (const [name, p] of [["the look", LOOK]] as const)
    for (const side of ["light", "dark"] as const) {
      const c = { ...SHARED, ...p[side] } as Record<string, string>;
      it(`${name} ${side}: words reach 4.5 and shapes reach 3 on every ground`, () => {
        const low: string[] = [],
          need = (a: string, b: string, n: number) => {
            const v = contrast(c[a]!, c[b]!);
            if (v < n) low.push(`${a} on ${b} ${v.toFixed(2)}`);
          };
        for (const ground of ["surface", "bg", "quiet"]) {
          for (const w of ["text", "soft", "muted", "link"]) need(w, ground, 4.5);
          for (const t of TONES as readonly string[]) if (c[t]) need(t, ground, 4.5);
          need("edge", ground, 3);
          need("brand", ground, 3);
        }
        for (const t of TONES as readonly string[])
          if (c[t]) {
            need(t, `${t}-tint`, 4.5);
            need(`${t}-fill`, "surface", 3);
          }
        for (let i = 1; i <= 5; i++) need(`hue-${i}`, "surface", 3);
        need("on-action", "action", 4.5);
        need("on-brand", "brand", 4.5);
        need("text", "brand-tint", 4.5);
        expect(low).toEqual([]);
      });
    }
  it("any brand colour is turned into shades that can be read", () => {
    const low: string[] = [];
    for (const color of [
      "#ffff00",
      "#000000",
      "#ffffff",
      "#ff0000",
      "#00ff00",
      "#0000ff",
      "#c2410c",
      "#7a3e9d",
      "#0f6f8a",
      "#808080",
      "#ffc0cb",
      "#123456",
    ])
      for (const [name, p] of [["the look", LOOK]] as const)
        for (const side of ["light", "dark"] as const) {
          const base = p[side] as Record<string, string>,
            v = brandVars({ color, colorButtons: true }, base, side === "dark");
          for (const [a, b, n] of [
            [v["--hd-on-brand"], v["--hd-brand"], 4.5],
            [v["--hd-link"], base.surface, 4.5],
            [v["--hd-link"], v["--hd-brand-tint"], 4.5],
            [v["--hd-brand"], base.surface, 3],
            [base.text, v["--hd-brand-tint"], 4.5],
          ] as [string, string, number][])
            if (contrast(a, b) < n) low.push(`${color} ${name} ${side}: ${a} on ${b} ${contrast(a, b).toFixed(2)}`);
        }
    expect(low).toEqual([]);
  });
  it("refuses a colour it cannot read", () =>
    expect(() => brandVars({ color: "red" }, LOOK.light as Record<string, string>, false)).toThrow(/#rrggbb/));
});
describe("numbers and dates", () => {
  it("reads what people type, in Latin and Arabic digits", () => {
    expect(parseNumber("1,250.5")).toBe(1250.5);
    expect(parseNumber("١٢٥٠٫٥")).toBe(1250.5);
    expect(parseNumber("-3")).toBe(-3);
    expect(parseNumber("")).toBeNull();
    expect(parseNumber("12kg")).toBeUndefined();
    expect(parseNumber("1.2.3")).toBeUndefined();
  });
  it("counts things in the form the language asks for", () => {
    const en = createFormat("en", "latn"),
      ar = createFormat("ar-EG", "latn"),
      order = { one: "أمر", few: "أوامر", many: "أمرًا", other: "أمر" };
    expect(en.count(1, { one: "order", other: "orders" })).toBe("1 order");
    expect(en.count(5, { one: "order", other: "orders" })).toBe("5 orders");
    expect(en.count(3, "rows")).toBe("3 rows");
    expect(ar.count(5, order)).toBe("5 أوامر");
    expect(ar.count(23, order)).toBe("23 أمرًا");
    expect(ar.count(100, order)).toBe("100 أمر");
    expect(ar.count(5000, order)).toBe("5,000 أمر");
  });
  it("what is unknown is a dash, never 0", () => {
    const f = createFormat("en", "latn");
    expect(f.number(null)).toBe("—");
    expect(f.number(0)).toBe("0");
    expect(f.percent(undefined)).toBe("—");
    expect(f.date("nonsense")).toBe("—");
    expect(f.number(1482)).toBe("1,482");
  });
  it("Arabic keeps the Gregorian calendar and can use its own digits", () => {
    expect(createFormat("ar-EG", "latn").date("2027-01-14")).toContain("2027");
    expect(createFormat("ar-EG", "arab").number(12)).toBe("١٢");
  });
  it("counts days over a clock change and a year's end", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(daysBetween("2026-03-28", "2026-03-30")).toBe(2);
    expect(addDays("2026-10-24", 2)).toBe("2026-10-26");
  });
  it("finds Arabic words however they are written", () => {
    expect(fold("إدارة")).toBe(fold("اداره"));
    expect(fold("مَوَادّ")).toBe(fold("مواد"));
  });
});
