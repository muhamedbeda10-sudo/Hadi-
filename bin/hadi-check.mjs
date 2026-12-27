#!/usr/bin/env node
// Looks through an application for what leaves Hadi's rules: colours of its own, left and right, browser windows, a second kit.
//   npx --no -- hadi-check            fails when there is more of it than was accepted, and says where
//   npx --no -- hadi-check --warn     the same, without failing
//   npx --no -- hadi-check --all      lists the accepted ones too
//   npx --no -- hadi-check --save     accepts what is there now (.hadi-check.json), so that only new ones are told
//   npx --no -- hadi-check --pieces   says which pieces of the library the application has, by the list "What every application takes" of the guide
//   … --skip apps/other               leaves out a folder, such as another application in the same repository; with --save for good
// A line that has to be so carries its reason: hadi-ok: the colours of the customer's logo
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";

const STYLE = /\.(css|scss|less)$/,
  CODE = /\.(tsx|jsx|vue|svelte|html)$/,
  ANY = /\.(css|scss|less|tsx|jsx|ts|js|mjs|vue|svelte|html)$/;
const HEX = String.raw`#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])`;
export const RULES = [
  {
    id: "colour",
    say: "a colour of its own: use a --hd-* token, so that the dark theme and a change in Hadi reach it",
    in: (f) => STYLE.test(f) || CODE.test(f),
    find: (line, file) =>
      STYLE.test(file)
        ? !/--hd-brand/.test(line) && new RegExp(`:[^;{]*(?:${HEX}|\\b(?:rgba?|hsla?|oklch)\\()`).test(line)
        : new RegExp(
            `["'\`][^"'\`]*(?:\\[|: ?)${HEX}|(?:color|fill|stroke|background|Color)\\w*[=:]\\s*\\{?["'\`](?:${HEX}|(?:rgba?|hsla?|oklch)\\()`,
          ).test(line),
  },
  {
    id: "side",
    say: "left or right: write start and end, so that Arabic and English both stand right",
    in: (f) => STYLE.test(f) || CODE.test(f),
    find: (line, file) =>
      STYLE.test(file)
        ? !/\[dir=/.test(line) &&
          /(?:^|[{;\s])(?:(?:margin|padding|border)-(?:left|right)[\w-]*|left|right|text-align\s*:\s*(?:left|right)|float)\s*[:;}]/.test(
            line,
          )
        : /class(?:Name)?=.*["'\s`:](?:-?(?:ml|mr|pl|pr|left|right)-(?:\d|\[|px|auto)|text-(?:left|right)\b|(?:border|rounded)-(?:l|r)\b)/.test(
            line,
          ),
  },
  {
    id: "window",
    say: "a window of the browser: use Dialog, useConfirm or useToast",
    in: (f) => /\.(tsx|jsx|ts|js|mjs|vue|svelte)$/.test(f),
    find: (line) =>
      /(?:\bwindow\.|(?<![\w.$]))(?:alert|confirm|prompt)\((?!\s*\{)/.test(line) && !/function\s/.test(line),
  },
  {
    id: "focus",
    say: "the focus ring is taken away: people who use the keyboard lose their place",
    in: (f) => STYLE.test(f) || CODE.test(f),
    find: (line) => /outline\s*:\s*(?:none|0)\b/.test(line) || /["'\s`]outline-none\b(?!.*(?:focus|ring))/.test(line),
  },
  {
    id: "table",
    say: "a table drawn by hand: use DataTable, or TreeTable and Zoomable where it does not fit",
    in: (f) => CODE.test(f) && !/\.html$/.test(f),
    find: (line) => /<table(?=[\s>])/.test(line) && !/hd-table/.test(line),
  },
  {
    id: "field",
    say: "a plain field of the browser: use Select, DateField or DateRange",
    in: (f) => CODE.test(f) && !/\.html$/.test(f),
    find: (line) =>
      /<select(?=[\s>])|<input[^>]*type=["'](?:date|datetime-local)["']/.test(line) && !/hd-input/.test(line),
  },
];
/** The pieces every application takes, in the order of the guide's list: what each is made of. "A.b" is `b` given to `A`. */
export const PIECES = [
  ["Signs of its own things", ["Sign"]],
  ["One first line", ["DataStamp", "AppShell.top"]],
  ["States as a sign and a word", ["Status", "Badge"]],
  ["A card that explains whatever the hand rests on", ["Explains", "about"]],
  ["The row beside its list", ["SidePanel", "Beside.name", "SidePanel.steps", "Sums"]],
  ["The bell, with what was given to this person", ["Notifications.tasks"]],
  ["The story of each page", ["StoryButton", "Story", "Tour"]],
  ["What to know first", ["Brief"]],
  ["The assistant whole", ["Assistant", "readAnswer", "WalkBar", "WalkCard"]],
  ["The actions where the hand is", ["ActionRing", "RingButton"]],
  ["Rounds", ["StepBar"]],
  ["Drawings that answer", ["Chart", "useNearer"]],
  ["Who holds what", ["FlowChart", "LinkMap"]],
  ["Time as rows", ["DateRows"]],
  ["Two side by side", ["Facing"]],
  ["A page of one's own", ["OwnDashboard"]],
  ["The large screen", ["Wall"]],
  ["Larger words", ["SizeDialog"]],
  ["What changed, and what somebody follows", ["Was", "Follow"]],
  ["The application's own logo, alive", ["Logo"]],
  ["What the factory makes, behind the way in", ["Entrance"]],
  ["What came out since the person was last here", ["WhatsNew", "useNews"]],
];
/** Of each piece which parts the application has and which not. A name counts only when it is taken from the library: an application may have a `Wall` of its own. It reads the code: whether a piece is used well is seen on the pages. */
export function pieces(root, skip = []) {
  const all = files(root, root, skip)
      .filter((f) => /\.(tsx|jsx|ts|js|mjs)$/.test(f))
      .map((f) => {
        let note = false;
        const text = readFileSync(join(root, f), "utf8")
          .split("\n")
          .map((line) => {
            let bare;
            [bare, note] = code(line, note);
            return /^\s*\/\//.test(bare) ? "" : bare;
          })
          .join("\n");
        return { file: f.replaceAll("\\", "/"), text };
      }),
    /** By its name in the library: what the application calls it. */
    taken = new Map(),
    take = (name, as = name) => taken.set(name, (taken.get(name) ?? new Set()).add(as)),
    from = String.raw`from\s*["']([^"']+)["']`,
    /** The last part of an address: `./ui/index.ts` and `@/ui` are one door. */
    door = (path) =>
      path
        .replace(/\.\w+$/, "")
        .replace(/\/index$/, "")
        .split("/")
        .at(-1),
    /** Files of the application that hand on the whole library. */
    doors = new Set(
      all.filter(({ text }) => /\bexport\s*\*\s*from\s*["']hadi-ui["']/.test(text)).map(({ file }) => door(`/${file}`)),
    ),
    ours = (path) => /^hadi-ui(\/|$)/.test(path) || (/^[.@~#]/.test(path) && doors.has(door(path)));
  for (const { text } of all) {
    const rest = text.replace(/\bimport\b[^;"'()]*from\s*["'][^"']+["']/g, "");
    for (const [, what, names, path] of text.matchAll(
      new RegExp(String.raw`\b(import|export)\s*(?:\w+\s*,\s*)?\{([^}]*)\}\s*${from}`, "g"),
    ))
      if (ours(path))
        for (const one of names.split(",")) {
          const [, name, as = name] = /^\s*(\w+)(?:\s+as\s+(\w+))?\s*$/.exec(one) ?? [];
          // One that is fetched and never used is not there; one that is handed on is used by whoever takes it.
          if (name && (what === "export" || new RegExp(`(?<![\\w$])${as}(?![\\w$])`).test(rest))) take(name, as);
        }
    for (const [, as, path] of text.matchAll(new RegExp(String.raw`\bimport\s*\*\s*as\s+(\w+)\s+${from}`, "g")))
      if (ours(path))
        for (const [, name] of text.matchAll(new RegExp(`(?<![\\w$.])${as}\\.(\\w+)`, "g")))
          take(name, `${as}.${name}`);
    // Fetched only when it is needed: `lazy(() => import("hadi-ui").then((m) => ({ default: m.Wall })))`.
    if (/\bimport\(\s*["']hadi-ui(?:\/[^"']*)?["']\s*\)/.test(text))
      for (const [, name] of text.matchAll(/\b\w+\.([A-Z]\w+)/g)) take(name);
  }
  const there = (part) => {
    if (part === "about")
      return (
        taken.has("Explains") &&
        (taken.has("explain") ||
          all.some(({ text }) => /\bheader:/.test(text) && /(?<![\w$.])about\s*[:,(}]/.test(text)))
      );
    const [name, prop] = part.split("."),
      own = [...(taken.get(name) ?? [])];
    if (!prop) return !!own.length;
    return own.some((as) =>
      all.some(({ text }) =>
        text
          .split(new RegExp(`<${as.replace(".", "\\.")}(?=\\s)`))
          .slice(1)
          .some((rest) => new RegExp(`\\b${prop}=${prop === "top" ? `(?!"bar")` : ""}`).test(head(rest))),
      ),
    );
  };
  return PIECES.map(([name, parts]) => ({
    name,
    has: parts.filter(there),
    not: parts.filter((p) => !there(p)),
  }));
}
/** The props of a tag, from after its name to its end, without what stands inside braces. */
const head = (text) => {
  let deep = 0,
    quote = "",
    out = "";
  for (const [i, c] of [...text].entries()) {
    if (quote) quote = c === quote ? "" : quote;
    // The mark in "today's" is no quote.
    else if (/["'`]/.test(c) && !(c === "'" && /\w/.test(text[i - 1] ?? ""))) quote = c;
    else if (c === "{") deep++;
    else if (c === "}") deep--;
    else if (!deep && c === ">") break;
    if (!deep && c !== "}") out += c;
  }
  return out;
};
const KITS =
  /^(@mui\/|@material-ui\/|antd$|@chakra-ui\/|@mantine\/|bootstrap$|react-bootstrap$|semantic-ui|primereact$|@fluentui\/|react-icons$|@heroicons\/|@fortawesome\/|@tabler\/icons|ag-grid|react-data-grid$)/;
const SKIP = new Set([
  "node_modules",
  "dist",
  "build",
  "out",
  "coverage",
  "vendor",
  "public",
  "generated",
  "__tests__",
  "tests",
  "test",
  "e2e",
]);

const files = (dir, root, skip) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name),
      r = relative(root, p).replaceAll("\\", "/");
    if (e.name.startsWith(".") || SKIP.has(e.name) || skip.some((s) => r === s || r.startsWith(`${s}/`))) return [];
    if (e.isDirectory()) return files(p, root, skip);
    return e.isFile() && ANY.test(e.name) && !/\.(test|spec|stories|min|d)\.\w+$/.test(e.name) ? [r] : [];
  });
/** The line without its comments, and whether a comment goes on after it. A sign inside quotes, such as accept="image/*", opens none. */
const code = (line, inside) => {
  let out = "",
    quote = "";
  for (let i = 0; i < line.length; i++) {
    const two = line.slice(i, i + 2);
    if (inside) {
      if (two === "*/") ((inside = false), i++);
    } else if (quote) {
      out += line[i];
      if (line[i] === "\\") out += line[++i] ?? "";
      else if (line[i] === quote) quote = "";
    } else if (two === "/*") ((inside = true), i++);
    else {
      // The mark in "don't" is no quote.
      if (/["'`]/.test(line[i]) && !(line[i] === "'" && /\w/.test(line[i - 1] ?? ""))) quote = line[i];
      out += line[i];
    }
  }
  return [out, inside];
};
/** What tells one finding from another: its words, and in a stylesheet the selector over it. Not its number, so that it may move or be indented again. */
const mark = (text, under = "") =>
  createHash("sha256").update(`${under} ${text}`.replace(/\s+/g, " ").trim()).digest("hex").slice(0, 10);
/** All that leaves the rules: `{rule, file, line, text, mark, say}`. */
export function look(root, skip = []) {
  const found = [];
  for (const file of files(root, root, skip)) {
    const lines = readFileSync(join(root, file), "utf8").split("\n");
    let note = false,
      under = "";
    lines.forEach((line, i) => {
      let bare;
      [bare, note] = code(line, note);
      if (STYLE.test(file) && bare.includes("{")) under = bare.slice(0, bare.lastIndexOf("{"));
      if (!bare.trim() || /^\s*\/\//.test(bare)) return;
      if (/hadi-ok:\s*\S/.test(line) || /hadi-ok:\s*\S/.test(lines[i - 1] ?? "")) return;
      for (const r of RULES)
        if (r.in(file) && r.find(bare, file))
          found.push({
            rule: r.id,
            file,
            line: i + 1,
            text: line.trim().slice(0, 110),
            mark: mark(line, under),
            say: r.say,
          });
    });
  }
  const pkg = join(root, "package.json");
  if (existsSync(pkg)) {
    const p = JSON.parse(readFileSync(pkg, "utf8"));
    for (const d of Object.keys({ ...p.dependencies, ...p.devDependencies }))
      if (KITS.test(d))
        found.push({
          rule: "kit",
          file: "package.json",
          line: 1,
          text: d,
          mark: mark(d),
          say: "a second kit beside Hadi: the look splits in two",
        });
  }
  return found;
}
/** The findings by rule and file. */
const book = (found, as = (f) => f) => {
  const n = {};
  for (const f of found) ((n[f.rule] ??= {})[f.file] ??= []).push(as(f));
  return n;
};
/** The findings of one file whose mark was not accepted. A mark accepted once passes one of them. */
const unknown = (own, accepted = []) => {
  const left = [...accepted];
  return own.filter((f) => {
    const i = left.indexOf(f.mark);
    if (i >= 0) left.splice(i, 1);
    return i < 0;
  });
};

if (
  (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) ||
  /hadi-check(\.mjs)?$/.test(process.argv[1] ?? "")
) {
  const args = process.argv.slice(2),
    skipped = [];
  for (let i = args.length - 1; i >= 0; i--) {
    if (args[i] !== "--skip" && !args[i].startsWith("--skip=")) continue;
    const [folder] = args[i] === "--skip" ? args.splice(i, 2).slice(1) : [args.splice(i, 1)[0].slice(7)];
    if (!folder || folder.startsWith("--")) {
      console.error("--skip names a folder, such as --skip apps/other");
      process.exit(2);
    }
    skipped.push(folder.replaceAll("\\", "/").replace(/^\.\/|\/+$/g, ""));
  }
  const root = args.find((a) => !a.startsWith("--")) ?? process.cwd(),
    file = join(root, ".hadi-check.json");
  let kept = {};
  try {
    if (existsSync(file)) kept = JSON.parse(readFileSync(file, "utf8"));
  } catch {
    console.error(".hadi-check.json cannot be read: put it right or run hadi-check --save");
    process.exit(2);
  }
  const skip = [...new Set([...(kept.skip ?? []), ...skipped])],
    found = look(root, skip),
    now = book(found);
  if (args.includes("--pieces")) {
    const all = pieces(root, skip),
      said = (part) => (part === "about" ? "about on the columns" : part.replace(/^(\w+)\.(\w+)$/, "$2 on $1"));
    all.forEach(({ name, has, not }, i) =>
      console.log(
        `${String(i + 1).padStart(2)}. ${name}: ${!not.length ? "there" : !has.length ? "not there" : `in part, without ${not.map(said).join(", ")}`}`,
      ),
    );
    const whole = all.filter((p) => !p.not.length).length,
      none = all.filter((p) => !p.has.length).length;
    console.log(
      `\n${whole} there, ${all.length - whole - none} in part, ${none} not there. One that does not fit has its reason in docs/hadi.md.`,
    );
    process.exit(0);
  }
  if (args.includes("--save")) {
    const known = book(found, (f) => f.mark);
    for (const inFiles of Object.values(known)) for (const marks of Object.values(inFiles)) marks.sort();
    writeFileSync(file, `${JSON.stringify({ skip, known }, null, 2)}\n`);
    console.log(`Accepted ${found.length} from before. From now on only new ones are told.`);
    process.exit(0);
  }
  // `accepted` holds the numbers of a version before 0.10.2. The marks have a name of their own, so that an older copy tells all of them and passes none by mistake.
  const accepted = kept.known ?? kept.accepted ?? {},
    tell = (f) => console.log(`  ${f.file}:${f.line}  ${f.text}`);
  if (args.includes("--all")) {
    for (const [rule, inFiles] of Object.entries(now)) {
      const own = Object.values(inFiles).flat();
      console.log(`\n${rule} (${own.length}): ${own[0].say}`);
      own.forEach(tell);
    }
    console.log("");
  }
  // A number cannot tell a new one in the place of an old one: then the count alone decides, and all of the file are shown.
  const before = Object.values(accepted).flatMap((inFiles) => Object.values(inFiles)),
    old = typeof before[0] === "number",
    size = (was = 0) => was.length ?? was;
  let extra = 0;
  for (const [rule, inFiles] of Object.entries(now))
    for (const [f, own] of Object.entries(inFiles)) {
      const was = accepted[rule]?.[f],
        fresh = !old ? unknown(own, was) : own.length > size(was) ? own : [];
      if (!fresh.length) continue;
      const more = old ? own.length - size(was) : fresh.length;
      extra += more;
      console.log(
        `\n${rule}: ${more} new in ${f}${size(was) ? ` (${size(was)} accepted before)` : ""}. ${fresh[0].say}`,
      );
      fresh.slice(0, 12).forEach(tell);
      if (fresh.length > 12) console.log(`  and ${fresh.length - 12} more`);
      if (process.env.GITHUB_ACTIONS)
        console.log(`::warning file=${f},line=${fresh.at(-1).line}::Hadi, ${rule}: ${fresh[0].say}`);
    }
  const less = before.reduce((sum, was) => sum + size(was), 0) + extra - found.length;
  console.log(
    extra
      ? `\n${extra} new, ${found.length} in all.`
      : `Nothing new leaves Hadi's rules. ${found.length ? `${found.length} accepted from before.` : ""}`.trim(),
  );
  if (less && !extra)
    console.log(`${less} accepted before ${less === 1 ? "is" : "are"} gone: run hadi-check --save to keep it so.`);
  if (old && !extra)
    console.log(
      "What was accepted is kept as numbers, by an older version: a new one in the place of an old one is not seen. Run hadi-check --save once.",
    );
  if (extra && !args.includes("--warn")) process.exitCode = 1;
}
