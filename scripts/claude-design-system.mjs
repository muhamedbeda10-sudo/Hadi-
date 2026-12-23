// Writes claude-ds/project: the same system as a Claude design system. Cards are taken from the built gallery, so they are the real components.
// npm run build && npm run docs && npm run gallery:build && node scripts/claude-design-system.mjs
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ready } from "../docs/behaviour.mjs";
import { DENSITY, LOOK, SHARED } from "../src/foundation/tokens.mjs";
import { base, browser, done } from "./browser.mjs";
const home = fileURLToPath(new URL("..", import.meta.url)),
  out = `${home}claude-ds/project/`;
rmSync(`${home}claude-ds`, { recursive: true, force: true });
mkdirSync(`${out}fonts`, { recursive: true });
const put = (p, s) => {
  mkdirSync(`${out}${p}`.replace(/\/[^/]*$/, ""), { recursive: true });
  writeFileSync(`${out}${p}`, s);
};
for (const [from, to] of [
  ["archivo-latin-wdth-normal", "Archivo-Variable"],
  ["ibm-plex-sans-arabic-arabic-400-normal", "IBMPlexSansArabic-400"],
  ["ibm-plex-sans-arabic-arabic-600-normal", "IBMPlexSansArabic-600"],
  ["ibm-plex-sans-arabic-arabic-700-normal", "IBMPlexSansArabic-700"],
])
  copyFileSync(`${home}dist/fonts/${from}.woff2`, `${out}fonts/${to}.woff2`);

// tokens: five themes, one per look and light, the default first
const themes = [
  ["light", "Light", "light"],
  ["dark", "Dark", "dark"],
];
const use = {
  bg: "The page.",
  surface: "Tables, blocks, the menu, a panel.",
  quiet: "A row pointed at, a quiet block.",
  text: "Words and figures.",
  soft: "Words of second rank.",
  muted: "Labels, units, notes.",
  border: "Between rows. Never the only sign of a control.",
  track: "The ground of an empty bar, a neutral badge and an avatar.",
  edge: "Round a control, and the line under a link.",
  rule: "Under a heading or a table's head.",
  brand: "The application's own colour: the open page, the focus.",
  "on-brand": "Words on brand.",
  "brand-tint": "Behind the open page and a chosen row.",
  action: "The one main button of a page.",
  "on-action": "Words on action.",
  link: "A link pointed at.",
  scrim: "Dims the page behind a dialog.",
};
const states = {
  success: "Done, ready, enough",
  info: "Running, confirmed",
  warning: "Not confirmed, held, near a limit",
  danger: "Late, short, failed",
  unknown: "Cannot be judged yet",
};
const about = (n) =>
  use[n] ??
  Object.entries(states)
    .map(([s, w]) =>
      n === s
        ? `${w}: words and signs.`
        : n === `${s}-tint`
          ? `Behind words in ${s}.`
          : n === `${s}-fill`
            ? `${w}: shapes and charts.`
            : null,
    )
    .find(Boolean) ??
  (n.startsWith("hue-") ? "A further line or group in a chart. No state." : "");
const colours = [...Object.keys(LOOK.light), ...Object.keys(SHARED).filter((k) => k.startsWith("hue-"))];
const D = DENSITY.comfortable,
  style = (name, k, lh, w, usage, sample) => ({ name, fontSize: D[k], lineHeight: lh, fontWeight: w, usage, sample });
put(
  "tokens.json",
  JSON.stringify(
    {
      name: "Hadi Universal",
      version: 1,
      color: {
        themes: themes.map(([id, name]) => ({ id, name })),
        tokens: colours.map((name) => ({
          name,
          value: Object.fromEntries(themes.map(([id, , s]) => [id, { ...SHARED, ...LOOK[s] }[name]])),
          usage: about(name),
        })),
      },
      type: {
        fonts: [
          { family: "Archivo", file: "fonts/Archivo-Variable.woff2", weight: "100 900" },
          ...[400, 600, 700].map((w) => ({
            family: "IBM Plex Sans Arabic",
            file: `fonts/IBMPlexSansArabic-${w}.woff2`,
            weight: String(w),
          })),
        ],
        families: {
          sans: 'Archivo, "IBM Plex Sans Arabic", ui-sans-serif, system-ui, "Segoe UI", Tahoma, sans-serif',
          arabic: '"IBM Plex Sans Arabic", Archivo, "Segoe UI", Tahoma, sans-serif',
        },
        groups: [
          {
            name: "Text",
            family: "sans",
            styles: [
              style("figure", "fs-figure", "1.1", 700, "A number read from a step away.", "1,482"),
              style("title", "fs-title", "1.25", 700, "Name of a page or a record.", "Order WO-1042"),
              style("heading", "fs-heading", "1.3", 700, "Heading of a section.", "Where units wait"),
              style(
                "body",
                "fs-body",
                "1.45",
                400,
                "Sentences, buttons, forms.",
                "Three orders wait for this material",
              ),
              style("table", "fs-table", "1.45", 400, "Rows of a table.", "MAT-1042"),
              style("note", "fs-note", "1.45", 400, "Heads of columns, units, second lines.", "Data from 21 Dec"),
            ],
          },
          {
            name: "Arabic",
            family: "arabic",
            styles: [
              {
                name: "arabic-body",
                fontSize: D["fs-body"],
                lineHeight: "1.6",
                fontWeight: 400,
                usage: "Arabic sentences, with more room between lines.",
                sample: "ثلاثة أوامر تنتظر هذه المادة",
              },
            ],
          },
        ],
      },
      spacing: {
        note: "Generous between sections, tight inside one.",
        tokens: Object.entries(SHARED)
          .filter(([k]) => k.startsWith("space-"))
          .map(([name, value]) => ({
            name,
            value,
            usage:
              {
                "space-1": "Between a sign and its word.",
                "space-2": "Between neighbours.",
                "space-3": "Inside a small block.",
                "space-4": "Padding of a block.",
                "space-5": "Between groups of figures.",
                "space-6": "Between sections.",
                "space-8": "At the end of a page.",
              }[name] ?? "",
          })),
      },
      radius: {
        tokens: [
          ["radius-control", "Buttons and fields."],
          ["radius-badge", "Badges."],
          ["radius-block", "Blocks."],
          ["radius-dialog", "Dialogs."],
        ].map(([k, usage]) => ({ name: k, value: LOOK.shape[k], usage })),
      },
      size: {
        note: "Three densities. The board one is for a screen on a wall.",
        tokens: Object.entries(DENSITY).flatMap(([d, v]) =>
          [
            ["control", "Height of a button or field"],
            ["row", "Height of a table row"],
          ].map(([k, u]) => ({ name: `${k}-${d}`, value: v[k], usage: `${u}, ${d}.` })),
        ),
      },
    },
    null,
    1,
  ),
);

// The styles as they are, reading the colours of the chosen theme unless a card fixes its own look.
const css = readFileSync(`${home}dist/styles.unlayered.css`, "utf8").replaceAll(
  '"Archivo Variable", Archivo',
  "Archivo",
);
put(
  "components/bundle.css",
  `${css}
/* Colours come from the design system's theme. A block with data-fixed keeps its own look. */
.hd-root:not([data-fixed]){${colours.map((n) => `--hd-${n}:var(--${n})`).join(";")}}
.card-open :is(.hd-float,.hd-menu,.hd-dialog,.hd-toast,.hd-toasts,[data-radix-popper-content-wrapper]){position:static!important;transform:none!important;translate:none!important;margin:0!important;animation:none!important;max-block-size:none!important}
.card-open .hd-options{max-block-size:none!important}
`,
);

const card = (dir, group, height, body, root) =>
  put(
    `components/${dir}/preview.html`,
    `<!-- @dsCard group="${group}" height=${height}${/^(Module|Data)/.test(group) ? " width=960" : ""} -->
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${dir}</title><style>body{margin:0;background:var(--bg)}</style></head>
<body><div class="hd-root" data-theme="light" data-density="comfortable" dir="ltr" lang="en"${root ?? ""}><div class="hd-page" style="padding:20px"><div class="hd-section">${body}</div></div></div></body></html>
`,
  );
const alone = new Set(["MenuOpen", "Calendar", "Chooser", "DialogOpen", "ConfirmOpen", "PaletteOpen", "ExplainedOpen"]); // their guidelines stand with the component
const doc = {};
for (const f of ["components", "modules", "templates"])
  for (const part of readFileSync(`${home}docs/${f}.md`, "utf8")
    .split(/\n(?=### )/)
    .slice(1)) {
    const name = part.match(/^### (\w+)/)[1];
    doc[name] = part.split(/\n## /)[0].trim();
  }
const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, reducedMotion: "reduce" });
const visit = async (q) => {
  await page.goto("about:blank");
  await page.goto(`${base}?theme=light&${q}`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
};
const tidy = (h) =>
  h
    .replace(/ data-radix-[\w-]+="[^"]*"/g, "")
    .replace(/ (?:aria-controls|aria-describedby)="[^"]*"/g, "")
    .replace(/ tabindex="0"(?= role="region")/g, "");
const made = [];
await page.setViewportSize({ width: 1172, height: 900 }); // leaves 920 for a card
for (const [id, group] of [
  ["buttons", "Controls"],
  ["form", "Forms"],
  ["show", "Figures and states"],
  ["navigation", "Navigation"],
  ["overlays", "Windows and panels"],
  ["table", "Data"],
  ["chart", "Data"],
  ["trend", "Data"],
  ["assistant", "The assistant"],
  ["entry", "Entry on the floor and in a row"],
  ["flow", "Steps, saving and long work"],
  ["records", "People, papers and boards"],
  ["materials", `Module: materials (${ready.materials.toLowerCase()})`],
  ["production", `Module: production (${ready.production.toLowerCase()})`],
  ["procurement", `Module: procurement (${ready.procurement.toLowerCase()})`],
  ["scheduling", `Module: scheduling (${ready.scheduling.toLowerCase()})`],
  ["nesting", `Module: nesting (${ready.nesting.toLowerCase()})`],
  ["quality", `Module: quality (${ready.quality.toLowerCase()})`],
  ["maintenance", `Module: maintenance (${ready.maintenance.toLowerCase()})`],
]) {
  await visit(`lang=en#/${id}`);
  for (const it of await page.evaluate(() =>
    [...document.querySelectorAll(".hd-page>.hd-section")].map((s) => ({
      name: s.querySelector("h2").textContent,
      note: s.querySelector("header .hd-muted")?.textContent ?? "",
      html: s.querySelector(".g-item").innerHTML,
      height: Math.ceil(s.querySelector(".g-item").getBoundingClientRect().height),
    })),
  )) {
    const names = it.name.split(", ").filter((n) => /^[A-Za-z]+$/.test(n) && doc[n]);
    if (!names.length || made.includes(names[0])) continue;
    made.push(names[0]);
    card(
      names[0],
      group,
      it.height + 40,
      tidy(it.html)
        .replace(/class="g-frame g-tall"/g, 'style="display:flex;block-size:460px"')
        .replace(/class="g-frame"/g, 'style="display:flex;border:1px solid var(--hd-border);min-block-size:300px"')
        .replace(/class="g-area"/g, 'style="padding:28px;border:1px dashed var(--hd-edge);text-align:center"')
        .replace("hd-row g-gap", "hd-row"),
    );
    put(
      `components/${names[0]}/README.md`,
      `${it.note ? `${it.note}\n\n` : ""}${names.map((n) => doc[n]).join("\n\n")}\n`,
    );
  }
}
// what is seen only when open
const opened = async (dir, group, q, act, pickOne, names) => {
  await visit(q);
  await act();
  await page.waitForTimeout(150);
  const r = await page.evaluate((s) => {
    const e = document.querySelector(s),
      b = e.getBoundingClientRect();
    return { html: e.outerHTML, w: Math.ceil(b.width), h: Math.ceil(b.height) };
  }, pickOne);
  card(
    dir,
    group,
    r.h + 44,
    `<div class="card-open" style="inline-size:${r.w}px;max-inline-size:100%">${tidy(r.html)}</div>`,
  );
  if (names && !alone.has(dir)) put(`components/${dir}/README.md`, `${names.map((n) => doc[n]).join("\n\n")}\n`);
};
const press = (name) => page.getByRole("button", { name }).first().click();
await opened("MenuOpen", "Controls", "lang=en#/buttons", () => press("Actions"), ".hd-menu", ["Menu"]);
await opened("Calendar", "Forms", "lang=en#/form", () => press(/^Due date/), ".hd-calendar", [
  "DateInput",
  "DateRange",
]);
await opened(
  "Chooser",
  "Forms",
  "lang=en#/form",
  () => page.getByLabel("Lines", { exact: true }).click(),
  ".hd-chooser",
  ["MultiSelect"],
);
await opened("DialogOpen", "Windows and panels", "lang=en#/overlays", () => press("Add a work center"), ".hd-dialog", [
  "Dialog",
]);
await opened("ConfirmOpen", "Windows and panels", "lang=en#/overlays", () => press("Delete order"), ".hd-dialog", [
  "useConfirm",
]);
await opened(
  "ToastOpen",
  "Windows and panels",
  "lang=en#/overlays",
  () => press("Save and show a message"),
  ".hd-toasts",
  ["useToast"],
);
await opened("PaletteOpen", "Navigation", "lang=en#/navigation", () => press(/Open the search/), ".hd-palette", [
  "CommandPalette",
]);
await opened("ExplainedOpen", "Figures and states", "lang=en#/show", () => press("-45"), ".hd-float", ["Explained"]);

// whole pages: the templates, and the three looks
await page.setViewportSize({ width: 1280, height: 760 });
const whole = async (dir, group, q, names, look = {}) => {
  await visit(`bare&${q}`);
  const html = await page.evaluate(() => document.querySelector(".hd-root").innerHTML);
  const tall = await page.evaluate(() => Math.min(1200, document.documentElement.scrollHeight)),
    t = look.dark ? "dark" : "light",
    ar = q.includes("lang=ar"),
    d = look.density ?? "comfortable",
    root = await page.evaluate(() => document.querySelector(".hd-root").getAttribute("style") ?? "");
  put(
    `components/${dir}/preview.html`,
    `<!-- @dsCard group="${group}" height=${tall} width=1280 -->\n<!doctype html>\n<html lang="${ar ? "ar" : "en"}"><head><meta charset="utf-8"><meta name="viewport" content="width=1280"><title>${dir}</title><style>body{margin:0}</style></head>\n<body><div class="hd-root hd-full" data-fixed data-theme="${t}" data-density="${d}" dir="${ar ? "rtl" : "ltr"}" lang="${ar ? "ar-EG" : "en"}" style="${root.replace(/"/g, "&quot;")}">${tidy(html)}</div></body></html>\n`,
  );
  put(`components/${dir}/README.md`, `${names.map((n) => doc[n] ?? n).join("\n\n")}\n`);
};
for (const [dir, route, q = "", look] of [
  ["OperationalDashboard", "planning/today"],
  ["DataPage", "planning/materials", "density=compact&", { density: "compact" }],
  ["PlanningWorkspace", "planning/schedule"],
  ["AnalyticsPage", "quality/overview"],
  ["InspectionWorkspace", "quality/inspection"],
  ["RecordPage", "quality/report"],
  ["ManagementDashboard", "business/summary"],
  ["ApprovalPage", "business/approvals"],
  ["SettingsPage", "business/settings"],
  ["SignInPage", "planning/signin"],
])
  await whole(dir, "Templates", `${q}lang=en#/demo/${route}`, [dir], look);
await whole(
  "LookDark",
  "Looks",
  "theme=dark&density=compact&lang=ar#/demo/planning/today",
  ["The dark theme with the compact density, in Arabic."],
  { density: "compact", dark: true },
);
await whole("LookHadiArabic", "Looks", "density=comfortable&lang=ar#/demo/planning/today", [
  "The look in Arabic: the side, the font, the commas and the arrow keys follow the language.",
]);
await done();

put(
  "components/Cover/preview.html",
  `<!-- @dsCard height=288 -->
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Hadi Universal</title><style>
body{margin:0;background:var(--surface)}.c{position:relative;width:960px;height:288px;overflow:hidden;background:var(--surface);color:var(--text)}.c>svg{position:absolute;inset:0}
.n{position:absolute;left:var(--space-6);bottom:var(--space-6);font-family:var(--font-sans)}.n b{display:block;font-size:64px;font-weight:700;letter-spacing:-.03em;line-height:1}.n span{display:block;margin-top:12px;font-size:15px;color:var(--muted)}
.b{fill:var(--border)}.g{fill:var(--success-fill)}.w{fill:var(--warning-fill)}.d{fill:var(--danger-fill)}.i{fill:var(--info-fill)}.t{fill:var(--text)}
</style></head><body><div class="c"><svg width="960" height="288" viewBox="0 0 960 288" aria-hidden="true">${[
    [
      0,
      [
        ["g", 180],
        ["i", 90],
        ["b", 210],
      ],
    ],
    [
      48,
      [
        ["g", 120],
        ["w", 150],
        ["b", 210],
      ],
    ],
    [
      96,
      [
        ["d", 60],
        ["b", 420],
      ],
    ],
    [
      144,
      [
        ["g", 300],
        ["i", 60],
        ["b", 120],
      ],
    ],
    [
      192,
      [
        ["g", 90],
        ["w", 60],
        ["d", 90],
        ["b", 240],
      ],
    ],
    [240, [["t", 480]]],
  ]
    .map(([y, row]) => {
      let x = 480;
      return row
        .map(([c, w]) => {
          const r = `<rect class="${c}" x="${x}" y="${y}" width="${w - 4}" height="44"/>`;
          x += w;
          return r;
        })
        .join("");
    })
    .join("")}</svg>
<div class="n"><b>Hadi</b><span>One system, one look, two languages</span></div></div></body></html>
`,
);
// The rules stand in the guide alone, and the design system takes them from there.
const { version } = JSON.parse(readFileSync(`${home}package.json`, "utf8"));
const guide = readFileSync(`${home}docs/guide.md`, "utf8");
const part = (heading) => {
  const found = guide.split(/\n(?=## )/).find((p) => p.startsWith(`## ${heading}\n`));
  if (!found) throw new Error(`The guide has no part "${heading}"`);
  return found.trim();
};
const rules = [
  "The whole way",
  "Applying Hadi to an application that exists",
  "From the work to the screens",
  "The story of a page",
  "The head of a page",
  "Arrange a page",
  "What comes first",
  "Every figure explains itself",
  "Which shape for what",
  "Larger and smaller",
  "The assistant",
  "Use the space",
  "Actual against plan",
  "Menus",
  "Where things open",
  "Review before handing over",
  "Principles",
]
  .map(part)
  .join("\n\n");
put(
  "README.md",
  `Hadi Universal is one way of building a web application and one look for it. The look is calm by default and dense where the work is dense. It has one look, in the light and in the dark, and speaks English and Arabic.

The code is the package \`hadi-ui\`, version ${version}. When the application uses React, install it and use its components; do not write these classes by hand. It is not on npm yet: install it from its repository (github.com/muhamedbeda10-sudo/Hadi-, the folder \`packed\`) or from the file \`hadi-ui-${version}.tgz\`, and ask for one of them if the project has neither. Never install another package of a similar name in its place. For a drawing, a page without React or another language, use the classes in \`components/bundle.css\` as the cards do.

## One look

Soft corners, light shadows, white cards on a pale page, in the light and in the dark. Three densities: comfortable for forms and reading, compact for long tables, board for a screen on a wall (with the dark theme).

An application's own identity is one colour: change \`brand\`, \`brand-tint\` and \`link\`, never the states.

Every block sits in \`<div class="hd-root" data-theme="light" data-density="comfortable" dir="ltr" lang="en">\`.

${rules}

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

Core and templates are ready. Materials, production and purchasing are ready to show. Scheduling, nesting, quality and maintenance are experimental: no application uses them yet and their props may change. So are the parts that came with 0.7.0: the assistant, entry on the floor, steps and long work, people and papers, small charts, remarks. Modules draw what they are given; planning, nesting and stock rules belong to the application.
`,
);
const now = new Date().toISOString().slice(0, 19) + "Z";
put(
  "design-system.json",
  JSON.stringify(
    {
      v: 3,
      layout: "files",
      createdOnFiles: { v: 1, at: now },
      title: "Hadi Universal",
      namespace: "Hadi",
      libraries: [],
      sections: {},
      groups: [],
      assetGroups: {},
      blobs: {},
      docs: { sections: [] },
      lastChange: {
        by: "Beda",
        at: now,
        via: "Claude",
        note: `${version}: the whole way from idea to release, pages at the side with one thin bar on top, the assistant, larger and smaller`,
      },
    },
    null,
    1,
  ),
);
console.log(`${readdirSync(`${out}components`).length - 1} cards`);
