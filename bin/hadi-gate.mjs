#!/usr/bin/env node
// The gates of the line, kept by a program: a change to the code does not pass while its record is short or a gate is open.
// It keeps the times by itself, so the line can be measured. The whole of it: "The gates, checked" in docs/integration.md.
//   init --owner <GitHub name>            puts the check into an application (.github/), with whose yes counts
//   new "<name>" --way new|existing|repair|short [--from L001] [--fault L002|none [--seen 2026-01-31]]
//   start <station> [--why "…"]           the clock starts; a station that was passed is a return, and says why
//   ask <station>                         the findings were shown, the owner is waited for
//   yes <station> --by owner|rule --says "…"   the yes of stations 1 to 5, and of the plan in 6
//   skip <station> --why "…"              a part the owner did not choose
//   task T006                             one task of a batch is built and reviewed, and may be merged
//   pass <station> --note "…" [--back "…"]     stations 6 to 10; 9 names the version to go back to
//   decide <kind> "<what>"                delete, noway, permission, cost, rule: waits for the owner's own comment
//   check [--base origin/main] [--pr 12]  what is missing before a merge
//   merge <pull request>                  merges only when every check of that very version is green
//   report                                time in each station, returns, faults in the first month after release
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const LINE = "docs/line",
  CONFIG = ".github/hadi-gate.json",
  SELF = ".github/hadi-gate.mjs",
  FLOW = ".github/workflows/hadi-gate.yml",
  GUARD = [CONFIG, SELF, FLOW];
export const STATIONS =
  ", the idea, the scope, the ground, the flow, the model, the build, the tests, the review, the release, the remarks".split(
    ", ",
  );
/** What waits for a yes whatever the standing rule says. */
const KINDS = {
  delete: "deleting data",
  noway: "a step with no way back",
  permission: "permissions",
  cost: "a new cost",
  rule: "a change to a calculation or a rule",
};
/** The stations each way must pass before its change may be merged. */
const WAYS = { new: [1, 2, 3, 4, 5, 6, 7, 8], existing: [1, 2, 3, 4, 5, 6, 7, 8], repair: [6, 7, 8], short: [6, 7, 8] };
const DAY = 864e5;
const MONTH = 30 * DAY;
const PIECE = /^L\d{3,}$/;

class Stop extends Error {}
const stop = (say) => {
  throw new Stop(say);
};
const hash = (text, size = 6) => createHash("sha256").update(text).digest("hex").slice(0, size);
const named = (n) => `station ${n} (${STATIONS[n]})`;

// ---------------------------------------------------------------- the clock

/** Reads the log of a piece from its first line and says where it stands. A step that could not have happened stops it. */
export function replay(piece) {
  const s = {
    stack: [],
    closed: {},
    agreed: null,
    returns: [],
    tasks: [],
    decisions: [],
    byRule: [],
    work: {},
    wait: {},
    waiting: false,
    released: null,
  };
  if (!PIECE.test(piece.piece ?? "")) stop("its number is not like L001");
  if (!WAYS[piece.way]) stop(`its way is not one of ${Object.keys(WAYS).join(", ")}`);
  if (!Array.isArray(piece.log)) stop("it has no log");
  const now = () => s.stack.at(-1);
  let last = time(piece.opened, "opened");
  const spend = (t) => {
    if (now()) {
      const to = s.waiting ? s.wait : s.work;
      to[now()] = (to[now()] ?? 0) + t - last;
    }
    last = t;
  };
  const close = (n, how) => {
    if (now() !== n) stop(`${named(n)} is not the open one`);
    s.closed[n] = how;
    s.stack.pop();
    s.waiting = false;
  };
  const why = (e, key) => (typeof e[key] === "string" && e[key].trim() ? e[key] : stop(`"${key}" is empty`));
  piece.log.forEach((e, i) => {
    try {
      const n = e.station,
        t = time(e.at, "at");
      if (t < last) stop("its time is before the one above it");
      if (["start", "ask", "yes", "skip", "pass"].includes(e.do) && !(Number.isInteger(n) && n >= 1 && n <= 10))
        stop("the station is a number from 1 to 10");
      spend(t);
      if (e.do === "start") {
        if (s.stack.includes(n)) stop(`${named(n)} is open already`);
        const back = s.closed[n] || (now() && n < now());
        if (back) {
          why(e, "why");
          s.returns.push({ to: n, at: t, why: e.why });
          // What was tested and reviewed before the way back is tested and reviewed again.
          for (const m of [7, 8, 9]) if (m > n) delete s.closed[m];
          s.stack = s.stack.filter((m) => m < 7 || m < n);
          delete s.closed[n];
        } else {
          if (now()) stop(`${named(now())} is open`);
          const open = WAYS[piece.way].find((m) => m < n && (m > 5 || !piece.from) && !s.closed[m]);
          if (open) stop(`${named(open)} comes before it`);
          if (n > 8 && !s.closed[8]) stop(`${named(8)} comes before it`);
        }
        s.stack.push(n);
        s.waiting = false;
      } else if (e.do === "ask") {
        if (now() !== n) stop(`${named(n)} is not the open one`);
        s.waiting = true;
      } else if (e.do === "yes") {
        if (n > 6) stop(`${named(n)} is closed with "pass"`);
        if (e.by !== "owner" && e.by !== "rule") stop('"by" is owner or rule');
        why(e, "says");
        if (e.by === "rule") s.byRule.push(n);
        if (n < 6) close(n, e.by);
        else {
          if (now() !== 6) stop(`${named(6)} is not the open one`);
          s.agreed = e.by;
          s.waiting = false;
        }
      } else if (e.do === "skip") {
        if (n > 5) stop(`${named(n)} is never left out`);
        if (piece.way === "new") stop("a new application leaves no station out");
        if (now() || s.closed[n]) stop(`${named(n)} cannot be left out now`);
        why(e, "why");
        s.closed[n] = "skipped";
      } else if (e.do === "task") {
        if (!/^T\d{3,}$/.test(e.task ?? "")) stop("a task is like T006");
        if (now() !== 6 || !s.agreed) stop("a task is done inside station 6, after the yes to its plan");
        if (s.tasks.some((k) => k.task === e.task)) stop(`${e.task} is done already`);
        s.tasks.push({ task: e.task, mark: why(e, "mark"), at: t });
      } else if (e.do === "pass") {
        if (n < 6) stop(`${named(n)} is closed with "yes"`);
        why(e, "note");
        if (n === 6 && piece.way !== "short" && !s.agreed) stop("the plan of station 6 has no yes");
        if (n === 8) why(e, "mark");
        if (n === 9) {
          why(e, "back");
          s.released ??= t;
        }
        close(n, e.mark ?? "passed");
      } else if (e.do === "decide") {
        if (!KINDS[e.kind]) stop(`the kind is one of ${Object.keys(KINDS).join(", ")}`);
        if (e.id !== `${piece.piece}-D${s.decisions.length + 1}`) stop("the numbers of its decisions do not follow");
        s.decisions.push({ id: e.id, kind: e.kind, what: why(e, "what") });
      } else stop(`"${e.do}" is no step`);
    } catch (error) {
      if (!(error instanceof Stop)) throw error;
      stop(`line ${i + 1} of its log: ${error.message}`);
    }
  });
  s.open = now() ?? null;
  s.last = last;
  return s;
}
const time = (text, name) => {
  const t = typeof text === "string" && /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(text) ? Date.parse(text) : NaN;
  return Number.isNaN(t) ? stop(`"${name}" is no time`) : t;
};
/** What the owner writes to say yes: it carries a mark of the words, so that a decision that changes afterwards needs a new yes. */
export const token = (d) => `${d.id}-${hash(`${d.id} ${d.kind} ${d.what}`)}`;

// ---------------------------------------------------------------- git

const git = (root, args, more = {}) =>
  execFileSync("git", ["-C", root, ...args], {
    encoding: "utf8",
    maxBuffer: 2 ** 29,
    stdio: ["pipe", "pipe", "pipe"],
    ...more,
  });
const quiet = (f, otherwise = null) => {
  try {
    return f();
  } catch {
    return otherwise;
  }
};
const read = (root, ref, path) => quiet(() => git(root, ["show", `${ref}:${path}`]));
const list = (root, ref, dir) =>
  git(root, ["ls-tree", "-r", "--name-only", "-z", ref, "--", dir]).split("\0").filter(Boolean);
/** The code is all but the papers: `docs/` and the .md files. */
const CODE = [".", ":(exclude)docs", ":(exclude,glob)**/*.md"];
const PLAIN = ["--no-renames", "--no-ext-diff", "--no-textconv", "--no-color"];
const changed = (root, base, head, paths = ["."]) =>
  git(root, ["diff", "--name-only", "-z", ...PLAIN, `${base}...${head}`, "--", ...paths])
    .split("\0")
    .filter(Boolean);
/** A mark of the change to the code: the lines taken and the lines put, not where they stand, so that a newer main version leaves it as it is. */
export const codeMark = (root, base, head) => {
  const text = git(
    root,
    [
      "diff",
      "-U0",
      "-a",
      "--diff-algorithm=myers",
      "--src-prefix=a/",
      "--dst-prefix=b/",
      ...PLAIN,
      `${base}...${head}`,
      "--",
      ...CODE,
    ],
    { encoding: "latin1" },
  );
  return hash(text.replace(/^(?:@@|index )[^\n]*\n/gm, ""), 12);
};
/** The lines a change puts into a file. */
const added = (root, base, head, path) =>
  git(root, ["diff", "-U0", "-a", ...PLAIN, `${base}...${head}`, "--", `:(literal)${path}`])
    .split("\n")
    .filter((l) => l.startsWith("+") && !l.startsWith("+++"))
    .map((l) => l.slice(1));

// ---------------------------------------------------------------- the check

const pieces = (root, ref) => {
  const all = {};
  for (const path of list(root, ref, LINE)) {
    const id = path.match(/^docs\/line\/(L\d{3,})\.json$/)?.[1];
    if (!id) continue;
    const p = (all[id] = { id, path });
    try {
      p.data = JSON.parse(read(root, ref, path));
      p.state = replay(p.data);
      if (p.data.piece !== id) stop("its number is not the name of its file");
    } catch (e) {
      p.fault = e instanceof Stop ? e.message : "it cannot be read";
      delete p.state;
    }
  }
  return all;
};
/** The rows of a table that start with a number such as R003, by that number. */
const rows = (text, letter) =>
  new Map(
    (text ?? "")
      .split("\n")
      .filter((l) => new RegExp(`^\\s*\\|\\s*${letter}\\d+\\s*\\|`).test(l))
      .map((l) =>
        l
          .trim()
          .replace(/^\||\|$/g, "")
          .split(/(?<!\\)\|/)
          .map((c) => c.trim().replace(/\s+/g, " ")),
      )
      .map((cells) => [cells[0], cells]),
  );
const ASSUMED = /assumed|مفترض|افتراض/i;
const rules = (root, ref) =>
  rows(
    list(root, ref, "docs")
      .filter((f) => /^docs\/system(\.md|\/.+\.md)$/.test(f))
      .map((f) => read(root, ref, f))
      .join("\n"),
    "R",
  );
/** What of the five kinds a change shows by itself. The rest is told by who makes it. */
function seen(root, base, head) {
  const found = [];
  const say = (kind, where) => found.push({ kind, where });
  for (const f of changed(root, base, head)) {
    if (GUARD.includes(f) && read(root, base, CONFIG) !== null) say("permission", `${f}: the check itself is changed`);
    else if (
      f.startsWith(".github/workflows/") &&
      added(root, base, head, f).some((l) => /write-all|(?:statuses|checks)["']?\s*:\s*["']?write|hadi-gate/.test(l))
    )
      say("permission", `${f}: it could write the result of a check`);
    // A file that says how to go back takes things away by nature.
    if (!/\.sql$/i.test(f) || /(^|[./_-])down\.sql$/i.test(f)) continue;
    const sql = added(root, base, head, f)
      .map((l) => l.replace(/--.*/, ""))
      .join("\n");
    const gone = sql.match(/\b(?:drop\s+(?:table|column|schema|database)|truncate|delete\s+from)\b/i);
    if (gone) say("delete", `${f}: ${gone[0].replace(/\s+/g, " ")}`);
    const right = sql.match(
      /\b(?:(?:create|alter|drop)\s+(?:policy|role|user)|(?:enable|disable)\s+row\s+level|security\s+definer|grant\s[^;]+\sto|revoke\s[^;]+\sfrom)\b/i,
    );
    if (right) say("permission", `${f}: ${right[0].replace(/\s+/g, " ").slice(0, 60)}`);
  }
  const now = rules(root, head);
  for (const [no, was] of rules(root, base)) {
    if (ASSUMED.test(was.at(-1))) continue;
    const is = now.get(no);
    if (!is) say("rule", `${no} was agreed and is gone from docs/system.md`);
    else if (is.slice(0, -1).join("|") !== was.slice(0, -1).join("|"))
      say("rule", `${no} was agreed and reads differently`);
  }
  return found;
}
/** What the record of a piece lacks, by the stations it has passed. */
function record(root, head, p, way) {
  const faults = [],
    text = (f) => read(root, head, f)?.trim() ?? "",
    done = (n) => p.closed[n] && p.closed[n] !== "skipped";
  const needs = (f, why) => {
    if (!text(f)) faults.push(`${f} is missing or empty: ${why}`);
  };
  needs("docs/hadi.md", "the record of the application");
  const features = rows(text("docs/product.md"), "P");
  if (done(2)) {
    if (!features.size) faults.push("docs/product.md has no feature with a number such as P001");
    for (const [no, cells] of features) if (!cells[4]) faults.push(`docs/product.md: ${no} has no "done when"`);
  }
  const known = rules(root, head);
  if (done(3) && !known.size) faults.push("docs/system.md has no rule with a number such as R001");
  if (done(4)) needs("docs/design.md", "the pages and their stories");
  if (p.closed[7] && way !== "short") needs("docs/tests.md", "what was run and what was seen");
  for (const { task } of p.tasks) {
    const file = list(root, head, "docs/tasks").find((f) => new RegExp(`^docs/tasks/${task}(-[^/]*)?\\.md$`).test(f));
    if (!file) {
      faults.push(`docs/tasks/${task}-….md is missing`);
      continue;
    }
    const t = text(file),
      part = (name) =>
        t
          .split(/^## /m)
          .find((s) => s.startsWith(name))
          ?.slice(name.length)
          .trim();
    if (!/^State:\s*done\b/im.test(t)) faults.push(`${file}: its state is not "done"`);
    for (const name of ["Built", "Review"]) if (!part(name)) faults.push(`${file}: "${name}" is empty`);
    const top = t.split(/^## /m)[0];
    for (const [no] of top.matchAll(/\b[RP]\d{3,}\b/g)) {
      const row = (no[0] === "R" ? known : features).get(no);
      if (!row) faults.push(`${file} stands on ${no}, which is written nowhere`);
      else if (ASSUMED.test(row.at(-1))) faults.push(`${file} stands on ${no}, which is only assumed`);
    }
  }
  return faults;
}
/** What keeps a piece from letting this change to the code through. */
function hold(all, id, was, mark) {
  const { data, state: s } = all[id],
    up = data.from && all[data.from];
  if (data.from && !up?.state) return [`it comes from ${data.from}, which is not there or cannot be read`];
  const faults = [];
  for (const n of WAYS[data.way].filter((m) => m < 6))
    if (!s.closed[n] && !up?.state.closed[n]) faults.push(`${named(n)} is open`);
  if (up) for (const n of up.state.stack) if (n < 6) faults.push(`${named(n)} of ${data.from} is open again`);
  for (const n of s.stack) if (n < 6) faults.push(`${named(n)} is open again`);
  if (data.way !== "short" && !s.agreed) faults.push("the plan of station 6 has no yes");
  if (faults.length) return [...new Set(faults)];
  const task = s.tasks.length > (was?.tasks.length ?? 0) && s.tasks.at(-1);
  if (s.closed[8] ? s.closed[8] === mark : task && task.mark === mark) return [];
  if (s.closed[8] || task) return ["the code was changed after its review: review it again, then run the step again"];
  return [6, 7, 8].filter((n) => !s.closed[n]).map((n) => `${named(n)} is open`);
}
/** Every reason why `head` may not go into `base`. `config` is the one of the main version, never the one of the change. */
export function check(root, base, head, config, clock = Date.now()) {
  const from = git(root, ["merge-base", base, head]).trim();
  const faults = [],
    was = pieces(root, from),
    is = pieces(root, head),
    code = changed(root, base, head, CODE),
    decisions = [],
    moved = [];
  for (const p of Object.values(was))
    if (!is[p.id] && p.state) faults.push(`${p.path} was taken away: the log of a piece stays`);
  for (const p of Object.values(is)) {
    const old = was[p.id];
    if (p.fault) {
      faults.push(`${p.path}: ${p.fault}`);
      continue;
    }
    const { log, ...head_ } = p.data;
    if (old?.state) {
      const { log: oldLog, ...oldHead } = old.data;
      const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
      if (!same(head_, oldHead) || !same(log.slice(0, oldLog.length), oldLog)) {
        faults.push(`${p.path}: what was written before is changed. A log is only added to`);
        continue;
      }
      if (log.length === oldLog.length) continue;
    }
    if (p.state.last > clock + 5 * 6e4) faults.push(`${p.path}: a time in it has not come yet`);
    moved.push(p.id);
    decisions.push(...p.state.decisions.slice(old?.state?.decisions.length ?? 0));
    const before = old?.state?.byRule.length ?? 0;
    if (p.state.byRule.length > before && !config.goOn)
      faults.push(`${p.id}: a gate was passed by the standing rule, and ${CONFIG} does not say that the owner has one`);
  }
  let through;
  if (code.length) {
    const mark = codeMark(root, base, head),
      held = moved.map((id) => [id, hold(is, id, was[id]?.state, mark)]);
    through = held.find(([, why]) => !why.length)?.[0];
    if (!moved.length)
      faults.push(
        `${code.length} files of code are changed and no piece in ${LINE}/ says so: open one, or go on with the one it belongs to`,
      );
    else if (!through) for (const [id, why] of held) faults.push(...why.map((w) => `${id}: ${w}`));
    else {
      const p = is[through];
      // The tasks of a batch are merged one by one; the batch as a whole is still tested and reviewed before the next one starts.
      if (p.data.way === "new" || p.data.way === "existing")
        for (const q of Object.values(is))
          if (q.id !== through && q.state?.tasks.length && !q.state.closed[8])
            faults.push(`${q.id} has tasks in use and was not tested and reviewed as a whole: finish it first`);
    }
  }
  for (const id of moved) {
    const { data, state } = is[id];
    if (id !== through && !(state.closed[8] && !was[id]?.state?.closed[8])) continue;
    const closed = { ...is[data.from]?.state?.closed, ...state.closed };
    faults.push(...record(root, head, { ...state, closed }, data.way).map((f) => `${id}: ${f}`));
  }
  for (const { kind, where } of seen(root, from, head))
    if (!decisions.some((d) => d.kind === kind))
      faults.push(`${where}. This is ${KINDS[kind]}: write it with "decide ${kind}" and ask for the owner's yes`);
  return { faults: [...new Set(faults)], decisions, code: code.length, moved };
}

// ---------------------------------------------------------------- the owner's yes

const MARKS = /[\u200e\u200f\u061c\u202a-\u202e\u2066-\u2069]/g;
/**
 * The decisions the owner said yes to. Claude's work on GitHub carries the owner's name too, with the application it came
 * through beside it, so a comment counts only when it was written by hand. One that was edited does not count: others may edit it.
 */
export function yeses(comments, decisions, owners) {
  const mine = owners.map((o) => o.toLowerCase()),
    answers = new Map(),
    notes = [];
  for (const c of comments) {
    for (const raw of (c.body ?? "").replace(MARKS, "").split("\n")) {
      const [, word, code] =
        raw
          .trim()
          .match(/^(موافق|موافقة|approve|approved|yes|رفض|مرفوض|refuse|no)[\s:]+(L\d+-D\d+-[0-9a-f]{6})[.\s]*$/i) ?? [];
      const d = code && decisions.find((x) => token(x).toLowerCase() === code.toLowerCase());
      if (!d) continue;
      if (/^(رفض|مرفوض|refuse|no)$/i.test(word)) {
        if (mine.includes(c.user?.login?.toLowerCase())) answers.set(d.id, false);
        continue;
      }
      const bad = !mine.includes(c.user?.login?.toLowerCase())
        ? `it is from ${c.user?.login}, who is not named in ${CONFIG}`
        : c.performed_via_github_app !== null
          ? `it came through the application "${c.performed_via_github_app?.slug ?? "unknown"}" and not from the owner's hand`
          : c.created_at !== c.updated_at
            ? "it was edited: the yes is written again as a new comment"
            : null;
      if (bad) notes.push(`A yes to ${d.id} does not count: ${bad}`);
      else answers.set(d.id, true);
    }
  }
  for (const [id, yes] of answers) if (!yes) notes.push(`The owner said no to ${id}`);
  return { waiting: decisions.filter((d) => answers.get(d.id) !== true), notes };
}

// ---------------------------------------------------------------- GitHub

async function api(root, method, path, body) {
  const key = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (!key) {
    const args = ["api", "-X", method, path.slice(1), ...(body ? ["--input", "-"] : [])];
    try {
      return JSON.parse(
        execFileSync("gh", args, {
          cwd: root,
          encoding: "utf8",
          input: body && JSON.stringify(body),
          maxBuffer: 2 ** 28,
          stdio: ["pipe", "pipe", "pipe"],
        }) || "null",
      );
    } catch (e) {
      stop(`GitHub did not answer ${method} ${path}: ${(e.stderr || e.message).trim().split("\n")[0]}`);
    }
  }
  const r = await fetch(`${process.env.GITHUB_API_URL || "https://api.github.com"}${path}`, {
    method,
    headers: { authorization: `Bearer ${key}`, accept: "application/vnd.github+json", "user-agent": "hadi-gate" },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
  });
  if (!r.ok) stop(`GitHub answered ${r.status} to ${method} ${path}`);
  return r.status === 204 ? null : r.json();
}
async function pages(root, path, pick = (x) => x) {
  const all = [];
  for (let page = 1; ; page++) {
    const some = pick(await api(root, "GET", `${path}${path.includes("?") ? "&" : "?"}per_page=100&page=${page}`));
    all.push(...some);
    if (some.length < 100) return all;
  }
}
const repo = (root) => {
  const name =
    process.env.GITHUB_REPOSITORY ||
    quiet(() => git(root, ["remote", "get-url", "origin"]).trim())?.match(/([^/:]+\/[^/]+?)(?:\.git)?\/?$/)?.[1];
  return name && /^[\w.-]+\/[\w.-]+$/.test(name)
    ? name
    : stop("the repository on GitHub is not known: set GITHUB_REPOSITORY");
};
const sha = (text) => (/^[0-9a-f]{40,64}$/.test(text ?? "") ? text : stop("GitHub gave no version"));

// ---------------------------------------------------------------- the measure

const span = (ms) => {
  const m = Math.round(ms / 6e4);
  if (m < 60) return `${m}m`;
  if (m < 48 * 60) return `${Math.floor(m / 60)}h ${m % 60}m`;
  return `${Math.floor(m / 1440)}d ${Math.floor((m % 1440) / 60)}h`;
};
const middle = (all) => {
  const a = [...all].sort((x, y) => x - y),
    h = a.length >> 1;
  return a.length % 2 ? a[h] : (a[h - 1] + a[h]) / 2;
};
/** When a piece reached people: station 9, or for an application where each merge goes straight out, the merge that held its review. */
const release = (root, ref, p, config) => {
  if (p.state.released || !config.mergeReleases || !p.state.closed[8]) return p.state.released;
  const merges = quiet(
    () => git(root, ["log", "--first-parent", "--reverse", "--format=%H %ct", ref, "--", p.path]),
    "",
  ).trim();
  for (const line of merges.split("\n").filter(Boolean)) {
    const [at, s] = line.split(" ");
    const then = quiet(() => replay(JSON.parse(read(root, at, p.path))));
    if (then?.closed[8]) return Number(s) * 1000;
  }
  return null;
};
export function report(root, ref, config, clock = Date.now()) {
  const all = Object.values(pieces(root, ref)).filter((p) => p.state);
  if (!all.length) return "Nothing has gone through the line yet.";
  const faults = all
    .filter((p) => p.data.fault)
    .map((p) => ({
      of: p.data.fault,
      // A day alone is taken to its end, so that a fault of the day of the release counts.
      at: p.data.seen ? Date.parse(p.data.seen) + DAY - 1 : Date.parse(p.data.opened),
    }));
  const lines = [
    "| Piece | Way | Time in each station (waiting for the owner) | Returns | Released | Faults in its first 30 days |",
    "|---|---|---|---|---|---|",
  ];
  for (const p of all) {
    const { work, wait, returns } = p.state,
      out = release(root, ref, p, config);
    const times = STATIONS.map((_, n) => n)
      .filter((n) => n in work || n in wait)
      .map((n) => `${n}: ${span(work[n] ?? 0)}${wait[n] ? ` (+${span(wait[n])})` : ""}`);
    const n = out && faults.filter((f) => f.of === p.id && f.at >= out && f.at < out + MONTH).length;
    lines.push(
      `| ${p.id} ${p.data.name.replaceAll("|", "/")} | ${p.data.way} | ${times.join(", ") || "not started"} | ${
        returns.length ? `${returns.length} (to ${returns.map((r) => r.to).join(", ")})` : 0
      } | ${out ? new Date(out).toISOString().slice(0, 10) : "not yet"} | ${
        !out ? "" : clock < out + MONTH ? `${n} so far, day ${Math.max(1, Math.ceil((clock - out) / DAY))} of 30` : n
      } |`,
    );
  }
  lines.push("", "| Station | Pieces | Middle time | Middle wait | Returns to it |", "|---|---|---|---|---|");
  for (let n = 1; n <= 10; n++) {
    const in_ = all.filter((p) => n in p.state.work || n in p.state.wait);
    if (!in_.length) continue;
    const mid = (of) => span(middle(in_.map((p) => p.state[of][n] ?? 0)));
    const back = all.reduce((sum, p) => sum + p.state.returns.filter((r) => r.to === n).length, 0);
    lines.push(`| ${n} ${STATIONS[n]} | ${in_.length} | ${mid("work")} | ${mid("wait")} | ${back} |`);
  }
  const loose = faults.filter((f) => f.of === "none").length;
  if (loose) lines.push("", `Faults that belong to no piece of the line: ${loose}.`);
  lines.push("", "The times are of the clock, nights included, from the start of a station to its end.");
  return lines.join("\n");
}

// ---------------------------------------------------------------- the commands

const FLOW_TEXT = (
  branch,
  event,
) => `# Written by hadi-gate init. Hadi's gates, judged by the copy of the check on the main version:
# a change cannot judge itself, and nothing of it is run, only read.
name: hadi-gate
on:
  ${event}: { types: [opened, reopened, synchronize, edited, ready_for_review] }
  issue_comment: { types: [created, edited, deleted] }
  push: { branches: [${JSON.stringify(branch)}] }
permissions: { contents: read, issues: read, pull-requests: read, statuses: write }
jobs:
  gate:
    if: github.event_name != 'issue_comment' || github.event.issue.pull_request
    runs-on: ubuntu-latest
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@v4
        with: { ref: "\${{ github.event.repository.default_branch }}", fetch-depth: 0 }
      - run: node ${SELF} ci
        env: { GITHUB_TOKEN: "\${{ github.token }}" }
`;
const main = (root) =>
  quiet(() => git(root, ["symbolic-ref", "--short", "refs/remotes/origin/HEAD"]).trim()) ??
  ["origin/main", "origin/master", "main", "master"].find(
    (b) => quiet(() => git(root, ["rev-parse", "--verify", "-q", b])) !== null,
  ) ??
  stop("the main version is not known: say it with --base");
const settings = (text) => {
  let c;
  try {
    c = JSON.parse(text);
  } catch {
    stop(`${CONFIG} cannot be read`);
  }
  if (!Array.isArray(c.owners) || !c.owners.length || c.owners.some((o) => typeof o !== "string"))
    stop(`${CONFIG} names no owner`);
  return c;
};
const write = (root, path, text) => {
  mkdirSync(resolve(root, path, ".."), { recursive: true });
  writeFileSync(join(root, path), text);
};
const save = (root, data) => write(root, `${LINE}/${data.piece}.json`, `${JSON.stringify(data, null, 2)}\n`);

/** Words of the command, and its options. */
function words(argv) {
  const plain = [],
    options = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith("--")) plain.push(argv[i]);
    else {
      const [, name, value] = argv[i].match(/^--([\w-]+)(?:=(.*))?$/s) ?? stop(`${argv[i]} is no option`);
      const next = argv[i + 1];
      options[name] = value ?? (next !== undefined && !next.startsWith("--") ? argv[++i] : true);
    }
  }
  return { plain, options };
}
const KNOWN = {
  init: "owner go-on merge-releases public",
  new: "way from fault seen",
  start: "why piece",
  ask: "piece",
  yes: "by says piece",
  skip: "why piece",
  task: "piece base",
  pass: "note back piece base",
  decide: "piece",
  check: "base head pr",
  merge: "method",
  report: "",
  ci: "",
};
const need = (options, name) => {
  const v = options[name];
  return typeof v === "string" && v.trim() ? v.trim().replace(/\s+/g, " ") : stop(`--${name} is missing`);
};

function init(root, options) {
  const had = existsSync(join(root, CONFIG)) ? settings(readFileSync(join(root, CONFIG), "utf8")) : null;
  const owners = options.owner
    ? need(options, "owner").split(/[\s,]+/)
    : (had?.owners ?? stop("--owner is missing: the GitHub name whose yes counts"));
  if (owners.some((o) => !/^[a-z\d](?:[a-z\d-]{0,38})$/i.test(o)))
    stop("--owner is a GitHub name, or several with commas");
  const on = (name, was) => (options[name] === undefined ? !!was : options[name] !== "no");
  const config = {
    owners,
    goOn: on("go-on", had?.goOn),
    mergeReleases: on("merge-releases", had?.mergeReleases),
    public: on("public", had?.public),
  };
  write(root, CONFIG, `${JSON.stringify(config, null, 2)}\n`);
  const self = fileURLToPath(import.meta.url);
  if (resolve(self) !== resolve(root, SELF)) copyFileSync(self, join(root, SELF));
  const branch = main(root).replace(/^origin\//, "");
  write(root, FLOW, FLOW_TEXT(branch, config.public ? "pull_request" : "pull_request_target"));
  mkdirSync(join(root, LINE), { recursive: true });
  return [
    `Written: ${GUARD.join(", ")}.`,
    `It works from the merge of this into ${branch} on. A change to one of the three afterwards is a permission: it waits for the owner's yes.`,
    `The refusal is a lock only when the repository's rules ask for the check "hadi-gate" from GitHub Actions. Where the plan has no such rule for a private repository, merge with "node ${SELF} merge <number>" and in no other way.`,
  ].join("\n");
}

const pieceFiles = (root) =>
  existsSync(join(root, LINE))
    ? readdirSync(join(root, LINE))
        .filter((f) => /^L\d{3,}\.json$/.test(f))
        .sort()
    : [];
const load = (root, id) => {
  if (!PIECE.test(id)) stop("a piece is like L001");
  const text =
    quiet(() => readFileSync(join(root, LINE, `${id}.json`), "utf8")) ?? stop(`${LINE}/${id}.json is not there`);
  try {
    return JSON.parse(text);
  } catch {
    return stop(`${LINE}/${id}.json cannot be read`);
  }
};
/** The piece at hand: the one named, else the only one that is not finished. */
function current(root, options) {
  if (options.piece) return load(root, need(options, "piece"));
  const open = pieceFiles(root)
    .map((f) => load(root, f.slice(0, -5)))
    .filter((d) => {
      const s = replay(d);
      // Stations 1 to 5 alone are a piece too: the plan that the batches come from.
      const plan = WAYS[d.way][0] === 1 && [1, 2, 3, 4, 5].every((n) => s.closed[n]) && !s.work[6];
      return s.open || !(s.closed[8] || plan);
    });
  if (open.length === 1) return open[0];
  return stop(
    open.length
      ? `more than one piece is open (${open.map((d) => d.piece).join(", ")}): say which with --piece`
      : "no piece is open: name one with --piece, or open one with new",
  );
}
const marked = (root, options) => {
  const dirty = git(root, ["status", "--porcelain", "--untracked-files=all", "--", ...CODE]).trim();
  if (dirty)
    stop(
      `commit the code first, so that the review is of what is merged:\n${dirty.split("\n").slice(0, 8).join("\n")}`,
    );
  const base = options.base ? need(options, "base") : main(root);
  return codeMark(root, base, "HEAD");
};
const where = (data) => {
  const s = replay(data);
  const at = s.open ? `${named(s.open)} is open${s.waiting ? ", the owner is waited for" : ""}` : "no station is open";
  return `${data.piece} ${data.name}: ${at}. Passed: ${Object.keys(s.closed).join(", ") || "none"}.`;
};
const asking = (d) => `  ${d.id} (${KINDS[d.kind]}): ${d.what}\n    موافق ${token(d)}`;

const STEPS = {
  start: (_, n, o) => ({ do: "start", station: n, ...(o.why && { why: need(o, "why") }) }),
  ask: (_, n) => ({ do: "ask", station: n }),
  yes: (_, n, o) => ({ do: "yes", station: n, by: need(o, "by"), says: need(o, "says") }),
  skip: (_, n, o) => ({ do: "skip", station: n, why: need(o, "why") }),
  pass: (root, n, o) => ({
    do: "pass",
    station: n,
    note: need(o, "note"),
    ...(n === 8 && { mark: marked(root, o) }),
    ...(n === 9 && { back: need(o, "back") }),
  }),
};

async function run(root, argv) {
  const [command, ...rest] = argv,
    { plain, options } = words(rest);
  if (!Object.hasOwn(KNOWN, command ?? "")) stop(`the commands are: ${Object.keys(KNOWN).join(", ")}`);
  for (const o of Object.keys(options)) if (!KNOWN[command].split(" ").includes(o)) stop(`${command} has no --${o}`);
  const at = new Date().toISOString();
  if (command === "init") return init(root, options);
  if (command === "new") {
    const name = (plain[0] ?? "").trim().replace(/\s+/g, " ") || stop("the piece has no name"),
      way = need(options, "way");
    if (!WAYS[way]) stop(`--way is one of ${Object.keys(WAYS).join(", ")}`);
    if (way === "repair" && !options.fault) stop("--fault is missing: the piece the fault came with, or none");
    const from = options.from && need(options, "from"),
      fault = options.fault && need(options, "fault");
    for (const id of [from, fault]) if (id && id !== "none") load(root, id);
    if (from === "none") stop("--from names a piece");
    if (options.seen && Number.isNaN(Date.parse(need(options, "seen")))) stop("--seen is a day such as 2026-01-31");
    const numbers = [
      ...pieceFiles(root),
      ...quiet(() => list(root, main(root), LINE), []).map((f) => f.split("/").at(-1)),
    ].map((f) => Number(f.match(/^L(\d+)\.json$/)?.[1] ?? 0));
    const piece = `L${String(Math.max(0, ...numbers) + 1).padStart(3, "0")}`;
    save(root, {
      piece,
      name,
      way,
      ...(from && { from }),
      ...(fault && { fault }),
      ...(options.seen && { seen: new Date(need(options, "seen")).toISOString().slice(0, 10) }),
      opened: at,
      log: [],
    });
    return `${piece} ${name} is open in ${LINE}/${piece}.json.`;
  }
  if (STEPS[command] || command === "task" || command === "decide") {
    const data = current(root, options);
    let step;
    if (command === "task") step = { do: "task", task: plain[0], mark: marked(root, options) };
    else if (command === "decide") {
      const what = (plain[1] ?? "").trim().replace(/\s+/g, " ") || stop('say what is decided: decide delete "…"');
      step = { do: "decide", id: `${data.piece}-D${replay(data).decisions.length + 1}`, kind: plain[0], what };
    } else step = STEPS[command](root, Number(plain[0]), options);
    data.log.push({ at, ...step });
    const after = replay(data);
    if (command === "yes" && step.by === "rule") {
      const config = settings(
        quiet(() => readFileSync(join(root, CONFIG), "utf8")) ?? stop(`${CONFIG} is not there: run init`),
      );
      if (!config.goOn) stop(`${CONFIG} does not say that the owner has a standing rule to go on`);
    }
    save(root, data);
    if (command !== "decide") return where(data);
    return `It waits for the owner. On the pull request, written by hand in the browser or the app of GitHub, a comment with this line alone:\n${asking(after.decisions.at(-1))}`;
  }
  if (command === "report") {
    const c = quiet(() => settings(readFileSync(join(root, CONFIG), "utf8")), {});
    return report(root, "HEAD", c);
  }
  if (command === "check") {
    const base = options.base ? need(options, "base") : main(root),
      head = options.head ? need(options, "head") : "HEAD";
    const config = settings(
      read(root, base, CONFIG) ?? read(root, head, CONFIG) ?? stop(`${CONFIG} is not there: run init`),
    );
    const found = check(root, base, head, config);
    let waiting = found.decisions,
      notes = [];
    if (options.pr) {
      const n = Number(need(options, "pr")) || stop("--pr is a number");
      ({ waiting, notes } = yeses(
        await pages(root, `/repos/${repo(root)}/issues/${n}/comments`),
        found.decisions,
        config.owners,
      ));
    }
    if (git(root, ["status", "--porcelain", "--", "."]).trim()) notes.push("What is not committed was not looked at.");
    process.exitCode = found.faults.length || (options.pr && waiting.length) ? 1 : 0;
    return told(found, waiting, notes);
  }
  if (command === "merge") return merge(root, Number(plain[0]) || stop("merge which pull request?"), options);
  return ci(root);
}
const told = ({ faults, code, moved }, waiting, notes = []) =>
  [
    ...(faults.length ? ["Not to be merged:", ...faults.map((f) => `- ${f}`)] : []),
    ...(waiting.length
      ? [
          "Waits for the owner's own yes. A comment on the pull request, by hand, with the line alone, one for each:",
          ...waiting.map(asking),
        ]
      : []),
    ...notes.map((n) => `Note: ${n}`),
    ...(!faults.length && !waiting.length
      ? [`Every gate is closed${moved.length ? ` (${moved.join(", ")})` : ""}.${code ? "" : " No code is changed."}`]
      : []),
  ].join("\n");

/** Merges a pull request that GitHub's own rules would let through, were they there to ask. */
async function merge(root, n, options) {
  const at = `/repos/${repo(root)}`,
    method = options.method ? need(options, "method") : "squash";
  const pr = await api(root, "GET", `${at}/pulls/${n}`),
    head = sha(pr.head.sha);
  if (pr.state !== "open" || pr.draft) stop(`#${n} is ${pr.draft ? "a draft" : pr.state}`);
  const latest = new Map();
  for (const s of await pages(root, `${at}/commits/${head}/statuses`))
    if (!latest.has(s.context)) latest.set(s.context, s);
  const gate = latest.get("hadi-gate"),
    bad = [];
  if (!gate) bad.push("hadi-gate has not judged this version");
  else if (gate.creator?.login !== "github-actions[bot]")
    bad.push("the result of hadi-gate was not written by GitHub Actions");
  for (const [name, s] of latest)
    if (s.state !== "success") bad.push(`${name}: ${s.state}${s.description ? `, ${s.description}` : ""}`);
  for (const r of await pages(root, `${at}/commits/${head}/check-runs`, (x) => x.check_runs))
    if (r.status !== "completed" || !["success", "neutral", "skipped"].includes(r.conclusion))
      bad.push(`${r.name}: ${r.conclusion ?? r.status}`);
  if (bad.length) stop(`#${n} is not merged:\n${bad.map((b) => `- ${b}`).join("\n")}`);
  const done = await api(root, "PUT", `${at}/pulls/${n}/merge`, { sha: head, merge_method: method });
  return done?.merged ? `#${n} is merged: ${done.sha}` : stop(`#${n} is not merged: ${done?.message ?? "no answer"}`);
}

/** In GitHub Actions: judges a pull request and writes the result on its version, or looks at what reached the main version. */
async function ci(root) {
  const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH ?? stop("this runs in GitHub Actions"), "utf8")),
    at = `/repos/${repo(root)}`,
    out = (text) => {
      if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${text}\n`);
      return text;
    };
  if (process.env.GITHUB_EVENT_NAME === "push") {
    const base = event.before,
      head = sha(event.after),
      old = quiet(() => read(root, sha(base), CONFIG));
    if (!old) return "The gates are new here: nothing to judge yet.";
    const config = settings(old),
      found = check(root, base, head, config);
    const comments = [];
    if (found.decisions.length)
      for (const pr of await api(root, "GET", `${at}/commits/${head}/pulls`))
        comments.push(...(await pages(root, `${at}/issues/${pr.number}/comments`)));
    const { waiting, notes } = yeses(comments, found.decisions, config.owners);
    const past = found.faults.length || waiting.length;
    process.exitCode = past ? 1 : 0;
    return out(
      `${past ? "This reached the main version past the gates.\n\n" : ""}${told(found, waiting, notes)}\n\n${report(root, head, config)}`,
    );
  }
  const n = Number(event.pull_request?.number ?? event.issue?.number) || stop("the event names no pull request");
  const pr = await api(root, "GET", `${at}/pulls/${n}`);
  if (pr.state !== "open") return `#${n} is ${pr.state}.`;
  const head = sha(pr.head.sha);
  const mark = (state, description) =>
    api(root, "POST", `${at}/statuses/${head}`, {
      state,
      context: "hadi-gate",
      description: description.replace(/\s+/g, " ").slice(0, 140),
      target_url: `${process.env.GITHUB_SERVER_URL ?? "https://github.com"}/${repo(root)}/actions/runs/${process.env.GITHUB_RUN_ID ?? ""}`,
    });
  try {
    const config = settings(read(root, "HEAD", CONFIG) ?? stop(`${CONFIG} is not on the main version`));
    git(root, [
      "fetch",
      "-q",
      "--no-tags",
      "origin",
      `+refs/pull/${n}/head:refs/hadi/head`,
      `+refs/heads/${pr.base.ref}:refs/hadi/base`,
    ]);
    const found = check(root, "refs/hadi/base", head, config);
    const { waiting, notes } = yeses(
      found.decisions.length ? await pages(root, `${at}/issues/${n}/comments`) : [],
      found.decisions,
      config.owners,
    );
    const text = out(told(found, waiting, notes));
    if (found.faults.length) await mark("failure", `${found.faults.length} to put right: ${found.faults[0]}`);
    else if (waiting.length) await mark("pending", `Waits for the owner's yes: ${waiting.map((d) => d.id).join(", ")}`);
    else await mark("success", "Every gate is closed");
    return text;
  } catch (e) {
    await mark("error", "The check itself failed: see its page");
    throw e;
  }
}

if (
  (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) ||
  /hadi-gate(\.mjs)?$/.test(process.argv[1] ?? "")
) {
  try {
    const root = git(process.cwd(), ["rev-parse", "--show-toplevel"]).trim();
    console.log(await run(root, process.argv.slice(2)));
  } catch (e) {
    console.error(e instanceof Stop ? e.message : e);
    process.exitCode = 2;
  }
}
