// Writes claude-ds/project: the same system as a Claude design system. Cards are taken from the built gallery, so they are the real components.
// npm run build && npm run docs && npm run gallery:build && node scripts/claude-design-system.mjs
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { DENSITY, PROFILES, SHARED } from "../src/foundation/tokens.mjs";
import { base, browser, done } from "./browser.mjs";
const home = new URL("..", import.meta.url).pathname, out = `${home}claude-ds/project/`;
rmSync(`${home}claude-ds`, { recursive: true, force: true }); mkdirSync(`${out}fonts`, { recursive: true });
const put = (p, s) => { mkdirSync(`${out}${p}`.replace(/\/[^/]*$/, ""), { recursive: true }); writeFileSync(`${out}${p}`, s); };
for (const [from, to] of [["archivo-latin-wdth-normal", "Archivo-Variable"], ["inter-latin-wght-normal", "Inter-Variable"], ["ibm-plex-sans-arabic-arabic-400-normal", "IBMPlexSansArabic-400"], ["ibm-plex-sans-arabic-arabic-600-normal", "IBMPlexSansArabic-600"], ["ibm-plex-sans-arabic-arabic-700-normal", "IBMPlexSansArabic-700"]]) copyFileSync(`${home}dist/fonts/${from}.woff2`, `${out}fonts/${to}.woff2`);

// tokens: five themes, one per look and light, the default first
const themes = [["light", "Modern light", "modern", "light"], ["dark", "Modern dark", "modern", "dark"], ["classic", "Classic light", "hadi", "light"], ["classic-dark", "Classic dark", "hadi", "dark"], ["industrial", "Industrial light", "industrial", "light"], ["industrial-dark", "Industrial dark", "industrial", "dark"], ["control", "Control", "control", "dark"]];
const use = { bg: "The page.", surface: "Tables, blocks, the menu, a panel.", quiet: "A row pointed at, a quiet block.", text: "Words and figures.", soft: "Words of second rank.", muted: "Labels, units, notes.", border: "Between rows. Never the only sign of a control.", edge: "Round a control, and the line under a link.", rule: "Under a heading or a table's head.", brand: "The application's own colour: the open page, the focus.", "on-brand": "Words on brand.", "brand-tint": "Behind the open page and a chosen row.", action: "The one main button of a page.", "on-action": "Words on action.", link: "A link pointed at.", scrim: "Dims the page behind a dialog." };
const states = { success: "Done, ready, enough", info: "Running, confirmed", warning: "Not confirmed, held, near a limit", danger: "Late, short, failed", unknown: "Cannot be judged yet" };
const about = (n) => use[n] ?? Object.entries(states).map(([s, w]) => (n === s ? `${w}: words and signs.` : n === `${s}-tint` ? `Behind words in ${s}.` : n === `${s}-fill` ? `${w}: shapes and charts.` : null)).find(Boolean) ?? (n.startsWith("hue-") ? "A further line or group in a chart. No state." : "");
const colours = [...Object.keys(PROFILES.modern.light), ...Object.keys(SHARED).filter((k) => k.startsWith("hue-"))];
const D = DENSITY.comfortable, style = (name, k, lh, w, usage, sample) => ({ name, fontSize: D[k], lineHeight: lh, fontWeight: w, usage, sample });
put("tokens.json", JSON.stringify({ name: "Hadi Universal", version: 1,
  color: { themes: themes.map(([id, name]) => ({ id, name })), tokens: colours.map((name) => ({ name, value: Object.fromEntries(themes.map(([id, , p, s]) => [id, { ...SHARED, ...PROFILES[p][s] }[name]])), usage: about(name) })) },
  type: { fonts: [{ family: "Archivo", file: "fonts/Archivo-Variable.woff2", weight: "100 900" }, { family: "Inter", file: "fonts/Inter-Variable.woff2", weight: "100 900" }, ...[400, 600, 700].map((w) => ({ family: "IBM Plex Sans Arabic", file: `fonts/IBMPlexSansArabic-${w}.woff2`, weight: String(w) }))],
    families: { sans: 'Archivo, "IBM Plex Sans Arabic", ui-sans-serif, system-ui, "Segoe UI", Tahoma, sans-serif', industrial: 'Inter, "IBM Plex Sans Arabic", ui-sans-serif, system-ui, "Segoe UI", Tahoma, sans-serif', arabic: '"IBM Plex Sans Arabic", Archivo, "Segoe UI", Tahoma, sans-serif' },
    groups: [{ name: "Text", family: "sans", styles: [style("figure", "fs-figure", "1.1", 700, "A number read from a step away.", "1,482"), style("title", "fs-title", "1.25", 700, "Name of a page or a record.", "Order WO-1042"), style("heading", "fs-heading", "1.3", 700, "Heading of a section.", "Where units wait"), style("body", "fs-body", "1.45", 400, "Sentences, buttons, forms.", "Three orders wait for this material"), style("table", "fs-table", "1.45", 400, "Rows of a table.", "MAT-1042"), style("note", "fs-note", "1.45", 400, "Heads of columns, units, second lines.", "Data from 21 Dec")] }, { name: "Arabic", family: "arabic", styles: [{ name: "arabic-body", fontSize: D["fs-body"], lineHeight: "1.6", fontWeight: 400, usage: "Arabic sentences, with more room between lines.", sample: "ثلاثة أوامر تنتظر هذه المادة" }] }] },
  spacing: { note: "Generous between sections, tight inside one.", tokens: Object.entries(SHARED).filter(([k]) => k.startsWith("space-")).map(([name, value]) => ({ name, value, usage: { "space-1": "Between a sign and its word.", "space-2": "Between neighbours.", "space-3": "Inside a small block.", "space-4": "Padding of a block.", "space-5": "Between groups of figures.", "space-6": "Between sections.", "space-8": "At the end of a page." }[name] ?? "" })) },
  radius: { tokens: [["radius-control", "Buttons and fields."], ["radius-badge", "Badges."], ["radius-block", "Blocks."], ["radius-dialog", "Dialogs."]].flatMap(([k, usage]) => [{ name: k, value: PROFILES.modern.shape[k], usage }, { name: `${k}-industrial`, value: PROFILES.industrial.shape[k], usage: `The same in the industrial look.` }]) },
  size: { note: "Three densities. The board one is for a screen on a wall.", tokens: Object.entries(DENSITY).flatMap(([d, v]) => [["control", "Height of a button or field"], ["row", "Height of a table row"]].map(([k, u]) => ({ name: `${k}-${d}`, value: v[k], usage: `${u}, ${d}.` }))) } }, null, 1));

// The styles as they are, reading the colours of the chosen theme unless a card fixes its own look.
const css = readFileSync(`${home}dist/styles.unlayered.css`, "utf8").replaceAll('"Archivo Variable", Archivo', "Archivo").replaceAll('"Inter Variable", Inter', "Inter");
put("components/bundle.css", `${css}
/* Colours come from the design system's theme. A block with data-fixed keeps its own look. */
.hd-root:not([data-fixed]){${colours.map((n) => `--hd-${n}:var(--${n})`).join(";")}}
html[data-theme^="classic"] .hd-root:not([data-fixed]){--hd-radius-control:4px;--hd-radius-block:0px;--hd-radius-badge:3px;--hd-radius-dialog:0px}
html[data-theme="industrial"] .hd-root:not([data-fixed]),html[data-theme="industrial-dark"] .hd-root:not([data-fixed]),html[data-theme="control"] .hd-root:not([data-fixed]){${Object.entries(PROFILES.industrial.shape).map(([k, v]) => `--hd-${k}:${v.replace('"Inter Variable", Inter', "Inter")}`).join(";")}}
.card-open :is(.hd-float,.hd-menu,.hd-dialog,.hd-toast,.hd-toasts,[data-radix-popper-content-wrapper]){position:static!important;transform:none!important;translate:none!important;margin:0!important;animation:none!important;max-block-size:none!important}
.card-open .hd-options{max-block-size:none!important}
`);

const card = (dir, group, height, body, root) => put(`components/${dir}/preview.html`, `<!-- @dsCard group="${group}" height=${height}${/^(Module|Data)/.test(group) ? " width=960" : ""} -->
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${dir}</title><style>body{margin:0;background:var(--bg)}</style></head>
<body><div class="hd-root" data-profile="modern" data-theme="light" data-density="comfortable" dir="ltr" lang="en"${root ?? ""}><div class="hd-page" style="padding:20px"><div class="hd-section">${body}</div></div></div></body></html>
`);
const alone = new Set(["MenuOpen", "Calendar", "Chooser", "DialogOpen", "ConfirmOpen", "PaletteOpen", "ExplainedOpen"]); // their guidelines stand with the component
const doc = {}; for (const f of ["components", "modules", "templates"]) for (const part of readFileSync(`${home}docs/${f}.md`, "utf8").split(/\n(?=### )/).slice(1)) { const name = part.match(/^### (\w+)/)[1]; doc[name] = part.split(/\n## /)[0].trim(); }
const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, reducedMotion: "reduce" });
const visit = async (q) => { await page.goto("about:blank"); await page.goto(`${base}?theme=light&${q}`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(150); };
const tidy = (h) => h.replace(/ data-radix-[\w-]+="[^"]*"/g, "").replace(/ (?:aria-controls|aria-describedby)="[^"]*"/g, "").replace(/ tabindex="0"(?= role="region")/g, "");
const made = [];
await page.setViewportSize({ width: 1172, height: 900 }); // leaves 920 for a card
for (const [id, group] of [["buttons", "Controls"], ["form", "Forms"], ["show", "Figures and states"], ["navigation", "Navigation"], ["overlays", "Windows and panels"], ["table", "Data"], ["chart", "Data"], ["materials", "Module: materials"], ["production", "Module: production"], ["procurement", "Module: procurement"], ["scheduling", "Module: scheduling (experimental)"], ["nesting", "Module: nesting (experimental)"], ["quality", "Module: quality (experimental)"], ["maintenance", "Module: maintenance (experimental)"]]) {
  await visit(`lang=en#/${id}`);
  for (const it of await page.evaluate(() => [...document.querySelectorAll(".hd-page>.hd-section")].map((s) => ({ name: s.querySelector("h2").textContent, note: s.querySelector("header .hd-muted")?.textContent ?? "", html: s.querySelector(".g-item").innerHTML, height: Math.ceil(s.querySelector(".g-item").getBoundingClientRect().height) })))) {
    const names = it.name.split(", ").filter((n) => /^[A-Za-z]+$/.test(n) && doc[n]); if (!names.length || made.includes(names[0])) continue; made.push(names[0]);
    card(names[0], group, it.height + 40, tidy(it.html).replace(/class="g-frame g-tall"/g, 'style="display:flex;block-size:460px"').replace(/class="g-frame"/g, 'style="display:flex;border:1px solid var(--hd-border);min-block-size:300px"').replace(/class="g-area"/g, 'style="padding:28px;border:1px dashed var(--hd-edge);text-align:center"').replace("hd-row g-gap", "hd-row"));
    put(`components/${names[0]}/README.md`, `${it.note ? `${it.note}\n\n` : ""}${names.map((n) => doc[n]).join("\n\n")}\n`);
  }
}
// what is seen only when open
const opened = async (dir, group, q, act, pickOne, names) => { await visit(q); await act(); await page.waitForTimeout(150); const r = await page.evaluate((s) => { const e = document.querySelector(s), b = e.getBoundingClientRect(); return { html: e.outerHTML, w: Math.ceil(b.width), h: Math.ceil(b.height) }; }, pickOne); card(dir, group, r.h + 44, `<div class="card-open" style="inline-size:${r.w}px;max-inline-size:100%">${tidy(r.html)}</div>`); if (names && !alone.has(dir)) put(`components/${dir}/README.md`, `${names.map((n) => doc[n]).join("\n\n")}\n`); };
const press = (name) => page.getByRole("button", { name }).first().click();
await opened("MenuOpen", "Controls", "lang=en#/buttons", () => press("Actions"), ".hd-menu", ["Menu"]);
await opened("Calendar", "Forms", "lang=en#/form", () => press(/^Due date/), ".hd-calendar", ["DateInput", "DateRange"]);
await opened("Chooser", "Forms", "lang=en#/form", () => page.getByLabel("Lines", { exact: true }).click(), ".hd-chooser", ["MultiSelect"]);
await opened("DialogOpen", "Windows and panels", "lang=en#/overlays", () => press("Add a work center"), ".hd-dialog", ["Dialog"]);
await opened("ConfirmOpen", "Windows and panels", "lang=en#/overlays", () => press("Delete order"), ".hd-dialog", ["useConfirm"]);
await opened("ToastOpen", "Windows and panels", "lang=en#/overlays", () => press("Save and show a message"), ".hd-toasts", ["useToast"]);
await opened("PaletteOpen", "Navigation", "lang=en#/navigation", () => press(/Open the search/), ".hd-palette", ["CommandPalette"]);
await opened("ExplainedOpen", "Figures and states", "lang=en#/show", () => press("-45"), ".hd-float", ["Explained"]);

// whole pages: the templates, and the three looks
await page.setViewportSize({ width: 1280, height: 760 });
const whole = async (dir, group, q, names, look = {}) => { await visit(`bare&${q}`); const html = await page.evaluate(() => document.querySelector(".hd-root").innerHTML); const tall = await page.evaluate(() => Math.min(1200, document.documentElement.scrollHeight)), p = look.profile ?? "modern", t = p === "control" || look.dark ? "dark" : "light", ar = q.includes("lang=ar"), d = look.density ?? "comfortable", root = await page.evaluate(() => document.querySelector(".hd-root").getAttribute("style") ?? "");
  put(`components/${dir}/preview.html`, `<!-- @dsCard group="${group}" height=${tall} width=1280 -->\n<!doctype html>\n<html lang="${ar ? "ar" : "en"}"><head><meta charset="utf-8"><meta name="viewport" content="width=1280"><title>${dir}</title><style>body{margin:0}</style></head>\n<body><div class="hd-root hd-full" data-fixed data-profile="${p}" data-theme="${t}" data-density="${d}" dir="${ar ? "rtl" : "ltr"}" lang="${ar ? "ar-EG" : "en"}" style="${root.replace(/"/g, "&quot;")}">${tidy(html)}</div></body></html>\n`);
  put(`components/${dir}/README.md`, `${names.map((n) => doc[n] ?? n).join("\n\n")}\n`); };
for (const [dir, route, q = "", look] of [["OperationalDashboard", "planning/today"], ["DataPage", "planning/materials", "density=compact&", { density: "compact" }], ["PlanningWorkspace", "planning/schedule"], ["AnalyticsPage", "quality/overview"], ["InspectionWorkspace", "quality/inspection"], ["RecordPage", "quality/report"], ["ManagementDashboard", "business/summary"], ["ApprovalPage", "business/approvals"], ["SettingsPage", "business/settings"]]) await whole(dir, "Templates", `profile=modern&${q}lang=en#/demo/${route}`, [dir], look);
await whole("LookIndustrial", "Looks", "profile=industrial&density=compact&lang=en#/demo/planning/materials", ["The industrial look: soft grey ground, framed blocks, Inter. For planning and other tables full of figures. Put `data-profile=\"industrial\"` on `.hd-root`."], { profile: "industrial", density: "compact" });
await whole("LookIndustrialDark", "Looks", "profile=industrial&theme=dark&density=compact&lang=ar#/demo/planning/today", ["The industrial look in the dark, in Arabic."], { profile: "industrial", density: "compact", dark: true });
await whole("LookControl", "Looks", "profile=control&density=comfortable&lang=en#/demo/planning/today", ["The control look: always dark, strong states. On a wall use `data-density=\"board\"`."], { profile: "control" });
await whole("LookClassic", "Looks", "profile=hadi&density=comfortable&lang=en#/demo/planning/today", ["The classic look: square corners, and lines in place of cards."], { profile: "hadi" });
await whole("LookHadiArabic", "Looks", "profile=modern&density=comfortable&lang=ar#/demo/planning/today", ["The modern look in Arabic: the side, the font, the commas and the arrow keys follow the language."]);
await done();

put("components/Cover/preview.html", `<!-- @dsCard height=288 -->
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Hadi Universal</title><style>
body{margin:0;background:var(--surface)}.c{position:relative;width:960px;height:288px;overflow:hidden;background:var(--surface);color:var(--text)}.c>svg{position:absolute;inset:0}
.n{position:absolute;left:var(--space-6);bottom:var(--space-6);font-family:var(--font-sans)}.n b{display:block;font-size:64px;font-weight:700;letter-spacing:-.03em;line-height:1}.n span{display:block;margin-top:12px;font-size:15px;color:var(--muted)}
.b{fill:var(--border)}.g{fill:var(--success-fill)}.w{fill:var(--warning-fill)}.d{fill:var(--danger-fill)}.i{fill:var(--info-fill)}.t{fill:var(--text)}
</style></head><body><div class="c"><svg width="960" height="288" viewBox="0 0 960 288" aria-hidden="true">${[[0, [["g", 180], ["i", 90], ["b", 210]]], [48, [["g", 120], ["w", 150], ["b", 210]]], [96, [["d", 60], ["b", 420]]], [144, [["g", 300], ["i", 60], ["b", 120]]], [192, [["g", 90], ["w", 60], ["d", 90], ["b", 240]]], [240, [["t", 480]]]].map(([y, row]) => { let x = 480; return row.map(([c, w]) => { const r = `<rect class="${c}" x="${x}" y="${y}" width="${w - 4}" height="44"/>`; x += w; return r; }).join(""); }).join("")}</svg>
<div class="n"><b>Hadi</b><span>One system, four looks, two languages</span></div></div></body></html>
`);
put("README.md", `Hadi Universal is one design system for any web application. It is calm by default and dense where the work is dense. The same components wear four looks and speak English and Arabic.

The code is the package \`hadi-ui\`, version 0.4.0. When the application uses React, install it and use its components; do not write these classes by hand. It is not on npm yet: install it from its repository (github.com/muhamedbeda10-sudo/Hadi-, the folder \`packed\`) or from the file \`hadi-ui-0.4.0.tgz\`, and ask for one of them if the project has neither. Never install another package of a similar name in its place. For a drawing, a page without React or another language, use the classes in \`components/bundle.css\` as the cards do.

## Choose a look

- **modern** (default): any business tool, a daily routine, planning too. Soft corners, light shadows, white cards on a pale page.
- **hadi** (classic): the same with square corners, and lines in place of cards.
- **industrial**: planning and other tables full of figures. Soft grey ground, framed blocks, Inter.
- **control**: a screen on a wall. Always dark. Use the board density.

One application keeps one look. Its own identity is one colour: change \`brand\`, \`brand-tint\` and \`link\`, never the states.

Every block sits in \`<div class="hd-root" data-profile="modern" data-theme="light" data-density="comfortable" dir="ltr" lang="en">\`.

## Principles

1. One main action on a page.
2. Colour never stands alone: a sign and a word stand with it.
3. A figure opens the rows behind it. A figure people doubt shows its sum.
4. Unknown is a dash, never 0.
5. A chart's title says the finding, not the topic.
6. Undo before asking. Ask only where there is no way back.
7. The age of the data is always in sight where it is not live.

## Arrange a page

The look alone does not make a page easy. When the task is a new screen, or a screen that is hard to read, settle these before drawing. When the task is only the look, keep the order of the page and say what you would move.

1. Write in one sentence the question a person opens the page with. What answers it stands first.
2. The order down a page: what needs action now, then the work itself, then what explains it. Anything else goes to a side panel, a hover or another page.
3. Few pages, each one job of the day. Two screens that answer one question are one page. Name a page by the job, not by the table behind it.
4. Up to four figures or steps at the top. Each says what is missing and opens it, and the first one to do is marked.
5. Show the exceptions, not everything: "63 of 247 rows need a look", and the rest behind one press that says how many.
6. A row that needs something says why in words, and its answer is a button in the same row.
7. Group the work by where it is held up or by who acts next, not by number.
8. Moving or hiding never loses a function. List where each one went.

## Use the space

1. The page's main table runs to the foot of the window, and its head and total stay in sight.
2. A column beside it is 240 to 300px wide, stays in the window and scrolls on its own. It never makes the page longer than its table.
3. No frame inside a frame. A block that holds only a table keeps 14px or less around it.
4. A code, a date and a figure keep to one line. Only words wrap. A second line stands on the edge of its own column.
5. An empty or one-line block is a sentence, not a card.
6. Work tables use the compact density.
7. Look at 390, 1280, 1440 and 1920px, at the top of the page and at its foot, with the longest real data. Nothing changes height by itself, and no blank area stands under a short block beside a long one.

## Actual against plan

Every report, chart and file writes these three the same way, so nobody has to look up what a colour means. The idea comes from the IBCS standard for business reports; this is its core, not all of it.

| | Drawn as | In a table or a spreadsheet |
|---|---|---|
| Actual | a solid dark bar | the figure, bold |
| Plan, target or limit | an empty outline behind it | the figure, plain, after "of" or in the next column |
| Difference | not a bar: a figure with its sign, green or red | its own column, with the sign |

1. Green and red are kept for the difference. A line, a product or a department gets no colour of its own beside a plan.
2. Say which side is good. Less is better for scrap, stops and cost.
3. The title says what happened: "Line B made half its plan". A title that is worked out from the figures says only what they show.
4. A day or a month still running is held to the plan **up to now**, not to the whole of it, or everything looks late until the last hour.
5. Things in different units are each drawn to their own plan, and the page says so. Things in one unit share one scale that starts at 0.
6. Not known is a dash with no bar. No plan says "no plan", never 100% and never 0.
7. A bar that runs far past its plan is cut and marked, and its figure still says all of it.

\`Against\` draws one line for each thing. \`Chart\` with a series marked \`plan\` draws the same over days. Without React the classes are \`hd-against\`.

## Review before handing over

Ten questions, after Nielsen's heuristics. Ask them of each page and of each common task. Write down what fails, where, and how bad it is: **stops the work**, **slows it**, or **looks wrong**. The first kind is fixed before handing over.

1. Does the person see what is happening: loading, saved, how old the data is?
2. Are the words and the order those of the work, not those of the database?
3. Is there a way back from every step: undo, cancel, close, the back button?
4. Does one thing have one name, one place and one look on every page?
5. Is the mistake hard to make in the first place: a list in place of free typing, a warning at an unusual value?
6. Does the page show what is needed, so nothing has to be remembered from another page?
7. Is there a short way for who does this fifty times a day: keys, what was typed last, several rows at once?
8. Is anything on the page that would not be missed? Take it off.
9. Does an error say what happened and what to do, beside where it happened?
10. Can a new person do the first task without being told how?

## Where things open

- Details of a row: **beside** the list, which stays usable.
- A record people share: **its own page**.
- One decision, or a form of a few fields: **a dialog**. A dialog never opens another.
- Something small tied to a control: **a popover**.

## States

An application maps its own states to five: success, info, warning, danger, unknown. "Not confirmed" is a warning and is never drawn as a plain number.

## Arabic

- \`dir="rtl"\` and \`lang="ar-EG"\` on \`.hd-root\`. Write start and end, never left and right.
- Latin digits, the Gregorian calendar, the week from Saturday.
- Codes and measures keep their direction inside \`<bdi>\`.
- Sheet drawings are never mirrored.

## Small screens

Under 1024px the menu is a drawer or a bar at the foot. Under 900px a side panel takes the page. Under 640px one column, dialogs from the foot, and tables scroll or turn into cards. Controls are 44px high on touch.

## Words

Plain sentences in sentence case. A button names its result: "Delete order", not "OK". An error says what happened and what to do. Empty says what will stand here.

## Ready and experimental

Core, templates, materials, production and purchasing are ready. Scheduling, nesting, quality and maintenance are experimental: no application uses them yet and their props may change. Modules draw what they are given; planning, nesting and stock rules belong to the application.
`);
const now = new Date().toISOString().slice(0, 19) + "Z";
put("design-system.json", JSON.stringify({ v: 3, layout: "files", createdOnFiles: { v: 1, at: now }, title: "Hadi Universal", namespace: "Hadi", libraries: [], sections: {}, groups: [], assetGroups: {}, blobs: {}, docs: { sections: [] }, lastChange: { by: "Beda", at: now, via: "Claude", note: "Modern look as the default; four looks, seven modules, nine templates" } }, null, 1));
console.log(`${readdirSync(`${out}components`).length - 1} cards`);
