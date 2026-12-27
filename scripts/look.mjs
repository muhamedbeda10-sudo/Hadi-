// Opens the built gallery in a real browser and looks for layout, contrast and accessibility faults.
// npm run gallery:build && npm run test:look [-- --only=table --shots --quick]
// Uses Chrome, or the browser in the CHROMIUM variable.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { axe, axeSource, base, browser, done, faults, out } from "./browser.mjs";

const args = Object.fromEntries(
  process.argv
    .slice(2)
    .map((a) => a.replace(/^--/, "").split("="))
    .map(([k, v]) => [k, v ?? true]),
);
const pages = [
  "foundation",
  "buttons",
  "form",
  "show",
  "navigation",
  "overlays",
  "table",
  "chart",
  "assistant",
  "entry",
  "flow",
  "records",
  "trend",
  "materials",
  "production",
  "scheduling",
  "nesting",
  "quality",
  "maintenance",
  "procurement",
  "templates",
  "signs",
  "explains",
  "tiles",
  "help",
  "entrance",
  "drawings",
  "timeline",
  "own",
  "wall",
  "demo/works/orders",
  "demo/planning/signin",
  "demo/planning/today",
  "demo/planning/materials",
  "demo/planning/schedule",
  "demo/planning/ask",
  "demo/quality/signin",
  "demo/quality/overview",
  "demo/quality/inspection",
  "demo/quality/report",
  "demo/business/summary",
  "demo/business/approvals",
  "demo/business/settings",
].filter(
  (p) =>
    !args.only ||
    String(args.only)
      .split(",")
      .some((o) => p.includes(o)),
);
const sizes = { phone: [390, 844], tablet: [820, 1180], laptop: [1366, 768], wide: [1920, 1080] };
const looks = [
  ["light"],
  ["dark"],
  ...(args.quick
    ? []
    : [
        ["light", "compact"],
        ["dark", "compact"],
      ]),
];
const use = args.sizes ? String(args.sizes).split(",") : Object.keys(sizes);
if (!args.quick) looks.push(["dark", "board"]);
const langs = args.lang ? [args.lang] : ["en", "ar"];
let views = 0;
const found = new Map();
const note = (what, where) => found.set(what, [...(found.get(what) ?? []), where]);
/** Each size and language is a window of its own, and four of them work side by side. */
const jobs = use.flatMap((size) => langs.flatMap((lang) => looks.map((look) => [size, lang, look])));
const work = async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const [size, lang, [theme, density]] = job;
    if (density === "board" && size !== "wide") continue;
    const [width, height] = sizes[size],
      touch = size === "phone" || size === "tablet";
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: touch,
      isMobile: touch,
      reducedMotion: "reduce",
    });
    await context.addInitScript(axeSource);
    for (const p of pages) {
      const page = await context.newPage(),
        where = `${p} ${theme} ${density ? `${density} ` : ""}${lang} ${size}`;
      page.on("pageerror", (e) => note(`error: ${e.message.slice(0, 160)}`, where));
      page.on("console", (m) => {
        if (m.type() === "error") note(`console: ${m.text().slice(0, 160)}`, where);
      });
      await page.goto(
        `${base}?bare&theme=${theme}&lang=${lang}${density ? `&density=${density}` : ""}${args.look ? `&look=${args.look}` : ""}#/${p}`,
      );
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(60);
      for (const f of await page.evaluate(faults)) note(f, where);
      const broken = await page.evaluate(axe);
      for (const a of broken) note(a, where);
      if (args.shots)
        await page.screenshot({
          path: join(out, `${where.replace(/[ /]/g, "-")}.png`),
          fullPage: !p.startsWith("demo/planning/materials") && !p.includes("approvals"),
        });
      views++;
      await page.close();
    }
    await context.close();
  }
};
await Promise.all([1, 2, 3, 4].map(work));
await done();
const report = [...found]
  .sort((a, b) => b[1].length - a[1].length)
  .map(([w, at]) => `${at.length}x ${w}\n     ${at.slice(0, 2).join("; ")}`);
writeFileSync(join(out, "report.txt"), report.join("\n"));
console.log(`${views} views, ${found.size} different faults`);
console.log(report.slice(0, Number(args.max ?? 60)).join("\n"));
process.exitCode = found.size ? 1 : 0;
