import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  addDays,
  brandVars,
  createFormat,
  daysBetween,
  fold,
  LOOK,
  lookCss,
  lookFaults,
  lookLeft,
  lookVars,
  parseNumber,
} from "../src";
import { contrast } from "../src/foundation/tokens.mjs";
import { INK } from "../gallery/looks";

describe("colours", () => {
  it("words reach 4.5 and shapes reach 3 on every ground, in the light and in the dark", () =>
    expect(lookFaults()).toEqual([]));
  it("an application's own look lies over Hadi's, and says which of its colours cannot be read", () => {
    expect(lookFaults(INK)).toEqual([]);
    expect(lookFaults({ light: { muted: "#cccccc" } })).toEqual(
      expect.arrayContaining([expect.stringMatching(/^light: muted on surface is 1\.\d+, needs 4\.5$/)]),
    );
    expect(lookFaults({ dark: { text: "white" } }).length).toBeGreaterThan(0);
    expect(lookVars(INK, false)).toMatchObject({ "--hd-surface": "#ffffff", "--hd-frame": "2px", "--m-low": "none" });
    expect(lookVars(INK, true)).toMatchObject({ "--hd-surface": "#151515", "--hd-radius-block": "0px" });
    expect(lookCss({ light: { bg: "#fafafa" }, shape: { frame: "2px" } })).toBe(
      '.hd-root{--hd-bg:#fafafa;--hd-frame:2px}\n@media screen{.hd-root:is([data-theme="dark"],.dark){--hd-frame:2px}}\n',
    );
  });
  it("a look says which colours it leaves to Hadi, and names the signs and the box of the assistant", () => {
    const hues = Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`hue-${n}`, "#336699"])),
      light = { ...LOOK.light, ...hues },
      { scrim: _, ...dark } = { ...LOOK.dark, ...hues },
      rest = { signs: { warm: "#336699", steel: "#8899aa" }, assistant: [] };
    expect(lookLeft({}).length).toBe(Object.keys(light).length * 2 + 3);
    expect(lookLeft(LOOK).join()).toMatch(
      /^light: hue-1,.*light: hue-5,dark: hue-1,.*signs: warm,signs: steel,assistant$/,
    );
    expect(lookLeft({ light, dark, ...rest })).toEqual(["dark: scrim"]);
    expect(lookLeft({ light, ...rest }, ["light"])).toEqual([]);
    expect(lookFaults(rest)).toEqual([]);
    expect(lookFaults({ signs: { warm: "orange" }, assistant: ["#336699", ""] })).toEqual([
      'signs warm: "orange" is not #rrggbb',
      'assistant 2: "" is not #rrggbb',
    ]);
    const own = { signs: { warm: "#336699", steel: "#8899aa" }, assistant: ["#336699", "#99ccff"] };
    for (const dark of [false, true]) {
      const vars = lookVars(own, dark);
      expect(vars["--hd-ai-colours"]).toBe("var(--hd-brand),#336699,#99ccff,var(--hd-brand)");
      // Every colour of a sign that Hadi has beside `main` and the white sheet, and no other name.
      expect(Object.keys(vars).filter((k) => k !== "--hd-ai-colours")).toEqual(
        ["warm-top", "warm-left", "warm-right", "steel-top", "steel-left", "steel-right", "ink"].map(
          (k) => `--hd-sign-${k}`,
        ),
      );
    }
    expect(lookVars({ signs: {} }, true)).toEqual({});
  });
  it("no rule of the dark holds on paper: each stands in @media screen", () => {
    const sheets = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".css"));
    let kept = 0;
    const onPaper = sheets.flatMap((f) => {
      const css = readFileSync(`src/${f}`, "utf8"),
        // What @media screen holds is taken out: its rules, one brace deep.
        rest = css.replace(/@media screen\{(?:[^{}]*\{[^{}]*\})*\}/g, (part) => (kept++, part.replace(/[^\n]/g, "")));
      return rest.split("\n").flatMap((l, n) => (l.includes('[data-theme="dark"]') ? [`${f}:${n + 1}`] : []));
    });
    expect(onPaper).toEqual([]);
    expect(kept).toBeGreaterThan(6);
  });
  it("a head that is measured by its own width is so on a screen alone: on paper it would count as no width at all", () => {
    const css = readFileSync("src/styles/core.css", "utf8").split("\n"),
      heads = css.filter((l) => /\.hd-th\b[^{]*\{[^}]*container-type/.test(l));
    expect(heads).toHaveLength(1);
    expect(heads[0]).toMatch(/^@media screen and \(pointer:coarse\)\{/);
  });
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
  it("has greys without a colour of their own in the dark, a clear step apart", () => {
    const d = LOOK.dark as Record<string, string>,
      greys = ["bg", "surface", "quiet", "border", "track", "rule", "edge", "muted", "soft", "text"];
    for (const name of greys) {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(d[name]!.slice(i, i + 2), 16)) as [number, number, number];
      expect(Math.max(r, g, b) - Math.min(r, g, b), name).toBeLessThanOrEqual(2);
    }
    const [bg, surface, quiet, border, rule] = greys.filter((n) => n !== "track").map((n) => d[n]!);
    expect(contrast(bg!, surface!)).toBeGreaterThan(1.1);
    expect(contrast(surface!, quiet!)).toBeGreaterThan(1.15);
    expect(contrast(quiet!, border!)).toBeGreaterThan(1.2);
    expect(contrast(border!, rule!)).toBeGreaterThan(1.2);
    for (const ground of [bg!, surface!, quiet!])
      for (const name of ["muted", "soft", "text"]) expect(contrast(d[name]!, ground)).toBeGreaterThan(8.5);
  });
  it("types no grey with a colour in the styles of the dark", () => {
    const styles = readdirSync("src/styles")
      .filter((f) => f.endsWith(".css"))
      .map((f) => readFileSync(`src/styles/${f}`, "utf8"))
      .join("\n");
    const dark = [...styles.matchAll(/\.hd-root\[data-theme="dark"\][^{]*\{([^}]*)\}/g)].map((m) => m[1]).join(";");
    const parts = [...dark.matchAll(/--hd-(?:sign-(?:steel|ink)|scene)[\w-]*:[^;]*?#([0-9a-f]{6})/g)].map((m) => m[1]!);
    expect(parts.length).toBeGreaterThan(5);
    for (const hex of parts) {
      const of = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
      expect(Math.max(...of) - Math.min(...of), hex).toBeLessThanOrEqual(2);
    }
  });
  it("draws the edge of a card with the line an application gives", () => {
    expect(lookVars({ dark: { border: "#334455" } }, true)["--hd-card-line"]).toBe("#334455");
    expect(lookVars({ dark: { rule: "#334455" } }, true)).not.toHaveProperty("--hd-card-line");
    expect(lookVars({ light: { border: "#ddeeff" } }, false)).not.toHaveProperty("--hd-card-line");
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
  it("takes a comma only where it parts thousands, and never guesses", () => {
    for (const [text, n] of [
      ["1,250", 1250],
      ["12,500", 12500],
      ["1,234,567.25", 1234567.25],
      ["-1,250", -1250],
      ["١٬٢٥٠", 1250],
      ["1 250", 1250],
      ["1250", 1250],
    ] as const)
      expect(parseNumber(text), text).toBe(n);
    for (const text of [
      "1,5",
      "12,50",
      "1,",
      ",5",
      "1,2500",
      "1234,567",
      "0,500",
      "1,250,5",
      "1.5,000",
      "١٢٬٥٠",
      "12 50",
    ])
      expect(parseNumber(text), text).toBeUndefined();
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
