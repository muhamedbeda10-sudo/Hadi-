#!/usr/bin/env node
// The gates of a change, kept by a program: it does not go out before one reader who did not build it has read it, nor
// without the owner's yes where one is needed. The whole of it: "The gates, checked" in docs/integration.md.
//   init --owner <GitHub name>            puts the check into an application (.github/), with whose yes counts
//        --reader <role>                  the one role of the database that may read new tables without a yes for each
//   review 12 --by "…" --note "…"         the reader's answer on pull request 12, about the commit that is here
//        --asks "A001 done, A002 missing" each ask of the owner's that lands in it
//        --small "<why>" | --plan L002    why it needs no drawing, or the plan the owner said yes to
//        --repair "<what>"                what does harm: it holds the change until its repair is read
//   plan "<name>" --says "…"              the owner's yes to the drawing of large work, in their words
//   decide <kind> "<what>"                delete, noway, permission, rule: waits for the owner's own comment; cost, calculation: or for agree
//   agree <decision> --says "…"           the owner's yes in the conversation, in their words: for cost and calculation only
//   withdraw <decision> --why "…"         takes back a decision that was refused or badly worded
//   renumber L002                         another number for a file of docs/line, when two branches took the same one
//   back <version>                        the code as it was in that version, the papers as they are now
//   check [--pr 12] [--base origin/main]  what is missing before a merge
//   merge <pull request>                  merges only when every check of that very version is green
//        --unchecked "…"                  a change that goes back, without waiting for checks that did not run
//   report                                from the pull requests: the times of each, and faults in the first month
// plan and the decisions stand in one file of docs/line, made by the first of them. It is the one this branch added or went
// on with, or the one named with --piece L002. A change that needs none of them has no file.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  appendFileSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const LINE = "docs/line",
  ROAD = "docs/release.md",
  ASKS = "docs/asks.md",
  CONFIG = ".github/hadi-gate.json",
  SELF = ".github/hadi-gate.mjs",
  FLOW = ".github/workflows/hadi-gate.yml",
  GUARD = [CONFIG, SELF, FLOW];
/** What waits for a yes whatever the standing rule says. */
const KINDS = {
  delete: "deleting data",
  noway: "a step with no way back",
  permission: "permissions",
  cost: "a new cost",
  calculation: "a change to a calculation",
  rule: "a change to a rule",
};
/** What a yes from the conversation opens too. It can be taken back, or is paid by the owner's own hand. */
const CHAT = ["cost", "calculation"];
/** The ways of the files from before, and what each needed: a yes to its plan, or none. */
const WAYS = { new: true, existing: true, page: true, repair: false, short: false };
const MINUTE = 6e4,
  DAY = 864e5;
const MONTH = 30 * DAY;
const PIECE = /^L\d{3,}$/,
  TASK = /^T\d{3,}$/;
/** The piece a file of the line is about. */
const idOf = (path) => path.match(/(?:^|\/)(L\d{3,})\.json$/)?.[1];

class Stop extends Error {}
const stop = (say) => {
  throw new Stop(say);
};
const hash = (text, size = 6) => createHash("sha256").update(text).digest("hex").slice(0, size);
const tidy = (text) =>
  String(text ?? "")
    .trim()
    .replace(/\s+/g, " ");
/**
 * Reads a file of docs/line from its first line: the yes to the plan and the decisions. Until 25 December 2026 every step of a
 * piece stood there too. Such a file stays as it is: its yes to the plan counts, and its review for the code it was given to.
 */
export function replay(piece) {
  const s = { agreed: false, station: null, byRule: 0, decisions: [], mark: null, whole: false, reviews: 0 },
    // Stations of the plan that were gone back to and not closed again.
    again = new Set();
  if (!PIECE.test(piece.piece ?? "")) stop("its number is not like L001");
  if (!Object.hasOwn(WAYS, piece.way)) stop(`its way is not one of ${Object.keys(WAYS).join(", ")}`);
  if (!Array.isArray(piece.log)) stop("it has no log");
  if (typeof piece.name !== "string" || !piece.name.trim()) stop("it has no name");
  let last = time(piece.opened, "opened");
  const why = (e, key) => (typeof e[key] === "string" && e[key].trim() ? e[key] : stop(`"${key}" is empty`));
  const steps = {
    decide: (e) => {
      if (!Object.hasOwn(KINDS, e.kind)) stop(`the kind is one of ${Object.keys(KINDS).join(", ")}`);
      if (e.id !== `${piece.piece}-D${s.decisions.length + 1}`) stop("the numbers of its decisions do not follow");
      s.decisions.push({ id: e.id, kind: e.kind, what: why(e, "what") });
    },
    withdraw: (e) => {
      known(e).withdrawn = !!why(e, "why");
    },
    agree: (e) => {
      const d = known(e);
      if (!CHAT.includes(d.kind))
        stop(`${KINDS[d.kind]} needs the owner's own comment on GitHub: a yes from the conversation does not open it`);
      Object.assign(d, { says: why(e, "says"), agreed: e.at });
    },
    // The steps from before. The yes to a plan is still written as one, so that the version before reads it too.
    start: (e) => {
      s.station = e.station;
      if (e.station < 6 && s.agreed) again.add(e.station);
      // What was reviewed before the way back is reviewed again.
      if (e.station < 9) s.mark = null;
    },
    yes: (e) => {
      if (e.by !== "owner" && e.by !== "rule") stop('"by" is owner or rule');
      why(e, "says");
      if (e.by === "rule" && e.station === 6 && e.sheet >= 3 && piece.way !== "short")
        stop("the plan of large work gets the owner's own yes, also where a standing rule says to go on");
      if (e.by === "rule") s.byRule++;
      if (e.station === 6) s.agreed = true;
      again.delete(e.station);
    },
    task: (e) => reviewed(e, false),
    pass: (e) => {
      s.station = null;
      if (e.station === 8) reviewed(e, true);
    },
    ask: () => {},
    skip: (e) => {
      again.delete(e.station);
    },
  };
  const known = (e) => s.decisions.find((x) => x.id === e.id && !x.withdrawn) ?? stop(`there is no decision ${e.id}`),
    reviewed = (e, whole) => {
      Object.assign(s, { mark: why(e, "mark"), whole });
      s.reviews++;
    };
  piece.log.forEach((e, i) => {
    try {
      const t = time(e.at, "at");
      if (t < last) stop("its time is before the one above it");
      last = t;
      if (!Object.hasOwn(steps, e.do)) stop(`"${e.do}" is no step`);
      steps[e.do](e);
    } catch (error) {
      if (!(error instanceof Stop)) throw error;
      stop(`line ${i + 1} of its log: ${error.message}`);
    }
  });
  s.planned = s.agreed && !again.size;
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
/** Many files of git by one process: the text of each name such as `main:docs/a.md`, or null. */
function texts(root, names) {
  if (!names.length) return [];
  const all = git(root, ["cat-file", "--batch"], { input: Buffer.from(`${names.join("\n")}\n`), encoding: "buffer" });
  let at = 0;
  return names.map(() => {
    const end = all.indexOf(10, at),
      [, kind, size] = all.toString("utf8", at, end).match(/ (blob|tree|commit|tag) (\d+)$/) ?? [];
    at = end + 1;
    if (!size) return null;
    const text = kind === "blob" ? all.toString("utf8", at, at + Number(size)) : null;
    at += Number(size) + 1;
    return text;
  });
}
/** The papers of a version, by path. */
function papers(root, ref) {
  const found = git(root, ["ls-tree", "-r", "-z", ref, "--", "docs"])
    .split("\0")
    .map((l) => l.match(/^\d+ blob ([0-9a-f]+)\t(.+\.(?:md|json))$/s))
    .filter(Boolean);
  // Versions that lie close share nearly all of their papers.
  const fresh = [...new Set(found.map((f) => f[1]))].filter((b) => !blobs.has(b));
  texts(root, fresh).forEach((text, i) => blobs.set(fresh[i], text));
  return new Map(found.map((f) => [f[2], blobs.get(f[1])]));
}
const blobs = new Map();
/** The code is all but the papers: `docs/`, the .md files, and what the settings of the main version name. A change cannot name its own. */
const CODE = [".", ":(exclude)docs", ":(exclude,glob)**/*.md"];
const codeOf = (root, base) => {
  const { papers = [] } = saved(read(root, base, CONFIG));
  return [...CODE, ...papers.map((p) => `:(exclude,glob)${p}`)];
};
/** A difference that reads the same on every computer, whatever is set there. */
const diff = (root, base, head, paths, args, more) =>
  git(
    root,
    [
      ...["core.quotePath=true", "diff.interHunkContext=0", "diff.suppressBlankEmpty=false"].flatMap((c) => ["-c", c]),
      "diff",
      ...["--no-renames", "--no-ext-diff", "--no-textconv", "--no-color", "--no-relative", "--ignore-submodules=none"],
      ...["--diff-algorithm=myers", "--indent-heuristic", "--src-prefix=a/", "--dst-prefix=b/", "-O/dev/null", "-a"],
      ...args,
      `${base}...${head}`,
      "--",
      ...paths,
    ],
    more,
  );
const changed = (root, base, head, paths = ["."]) =>
  diff(root, base, head, paths, ["--name-only", "-z"]).split("\0").filter(Boolean);
/** A mark of the change to the code: the lines and those beside them, without their numbers, so that a newer main version leaves it as it is. */
export const codeMark = (root, base, head) =>
  hash(
    diff(root, base, head, codeOf(root, base), ["-U3"], { encoding: "latin1" })
      .split("\n")
      .filter((l) => !/^(?:@@|index )/.test(l))
      .join("\n"),
    12,
  );
/** The lines a change puts into a file. */
const added = (root, base, head, path) =>
  diff(root, base, head, [`:(literal)${path}`], ["-U0"])
    .split("\n")
    .filter((l) => l.startsWith("+") && !l.startsWith("+++"))
    .map((l) => l.slice(1));

// ---------------------------------------------------------------- the check

const pieces = (docs) => {
  const all = {};
  for (const [path, text] of docs) {
    const id = path.startsWith(`${LINE}/`) && idOf(path);
    if (!id) continue;
    const p = (all[id] = { id, path });
    try {
      p.data = JSON.parse(text);
      p.state = replay(p.data);
      if (p.data.piece !== id) stop("its number is not the name of its file");
    } catch (e) {
      p.fault = e instanceof Stop ? e.message : "it cannot be read";
      delete p.state;
    }
  }
  return all;
};
/** The cells of one line of a table. */
const cellsOf = (line) =>
  line
    .trim()
    .replace(/^\||\|$/g, "")
    .split(/(?<!\\)\|/)
    .map(tidy);
/** The rows of the tables that start with a number such as R003, by that number. */
const rows = (text, letter) => {
  const all = new Map();
  for (const l of (text ?? "").split("\n")) {
    if (!new RegExp(`^\\s*\\|\\s*${letter}\\d+\\s*\\|`).test(l)) continue;
    const cells = cellsOf(l);
    all.set(cells[0], [...(all.get(cells[0]) ?? []), cells]);
  }
  return all;
};
const YES =
    "agreed|approved|accepted|confirmed|متفق|[اإ]تفق(?:نا|وا)?|موافق|وافق(?:وا|نا)?|معتمد|[اإ]عتمد(?:ه|ها|وه|وها|ناه|ناها)?|الاعتماد|أقر(?:ه|ها|وه)?",
  PAST = "replaced|dropped|مستبدل|اتبدل|ملغي",
  /** Not agreed, in the words of the guide and in those people write. */
  OPEN = String.raw`proposed|undecided|rejected|tbd|to\s+be\s+(?:agreed|approved|decided|confirmed)|not\s+(?:yet\s+)?(?:agreed|approved|accepted|decided|confirmed)|مقترح|مرفوض|(?:لسه|لسة)\s+(?:ما\s*\S+|مش\s+\S+|م\S+ش(?!\p{L}))|(?:غير|مش)\s+(?:متفق|موافق|معتمد)|لم\s+\S+(?:\s+(?:الاتفاق|الاعتماد))?`,
  begins = (words, end = "") => new RegExp(`^(?:${words})${end}`, "iu"),
  GONE = begins(PAST),
  STANDS = begins(`${YES}|${PAST}`),
  ASSUMED = begins("assumed|مفترض|افتراض(?!ي)"),
  NOT_YET = begins(OPEN),
  /** Such a word and nothing beside it but a day, a number or the batch it waits for. */
  BARE = begins(OPEN, String.raw`(?:[\s\d.,،:;()/\-]|yet|batch|for|until|بعد|عليها|عليه|الدفعة|دفعة)*$`),
  /** The yes stands later in the cell: "proposed on Monday, agreed on Friday". Not "to be agreed", nor "never agreed". */
  AGREED = new RegExp(
    String.raw`(?<!\p{L}|\bnot\s+(?:yet\s+)?|\bnever\s+|\bbe\s+|(?:غير|مش|ما|لم)\s+(?:\S+\s+)?)و?(?:${YES})(?!\p{L})`,
    "iu",
  ),
  /** Beside "assumed" anything may stand, but not what sounds as if somebody said yes. */
  SAID = /(?<!\p{L})(?:yes|ok|okay|said|says|owner|قال|قالت|تمام|أيوه|ايوه|المالك)(?!\p{L})/iu;
/** The state stands last in a row and begins with its word: "assumed", "proposed", "not agreed yet", "agreed, 2026-01-02". */
const assumed = (cells) => ASSUMED.test(cells.at(-1)) || (NOT_YET.test(cells.at(-1)) && !AGREED.test(cells.at(-1)));
/**
 * Whether a rule may be written anew without a yes. Stricter than what may be built on: any word that is not known here
 * counts as agreed. That asks for a yes too many, and never for one too few.
 */
const free = (cells) =>
  BARE.test(cells.at(-1)) || (ASSUMED.test(cells.at(-1)) && !AGREED.test(cells.at(-1)) && !SAID.test(cells.at(-1)));
const gone = (cells) => assumed(cells) || GONE.test(cells.at(-1));
const rules = (docs) =>
  rows([...docs].flatMap(([f, text]) => (/^docs\/system(\.md|\/.+\.md)$/.test(f) ? [text] : [])).join("\n"), "R");

/** The tasks that have a file, by number: what stands in its head, and its parts by their names. */
const tasks = (docs) => {
  const all = new Map();
  for (const [file, text] of docs) {
    const no = file.match(/^docs\/tasks\/(T\d{3,})(?:-[^/]*)?\.md$/)?.[1];
    if (!no) continue;
    const [top, ...parts] = (text ?? "").split(/^## /m);
    // The heading is the name and nothing longer, "Tests" is not "Test"; a word may follow on its line after a sign.
    const heads = new Map(
      parts.map((p) => {
        const [, name, rest] = p.match(/^([^\n:(–—-]*)([\s\S]*)$/);
        return [name.trim(), rest.replace(/^[:–—-]/, "").trim()];
      }),
    );
    all.set(no, {
      ...{ file, text, top, twin: all.get(no)?.file, done: /^State:\s*done\b/im.test(top) },
      part: (name) => heads.get(name) ?? "",
    });
  }
  return all;
};
/** Why a task cannot be built and checked as it is written. It is asked before the yes to the plan. */
const unfit = (t) => [
  ...(t.twin ? [`${t.twin} and ${t.file} have one number: give one of them the next free one`] : []),
  ...["Done when", "Test"].filter((name) => !t.part(name)).map((name) => `${t.file}: "${name}" is empty`),
  ...(/^(?:ok|سليم|تمام)(?![\p{L}\d])/iu.test(t.part("Checked by"))
    ? []
    : [`${t.file}: "Checked by" does not say ok: someone who did not write the task reads it before the yes`]),
];
/** The tasks this change brings or closes that stand on a rule nobody agreed to. */
function groundless(before, after) {
  const known = rules(after),
    old = tasks(before);
  return [...tasks(after)].flatMap(([no, t]) => {
    if (!t.done || old.get(no)?.text === t.text) return [];
    return [...new Set(t.top.match(/\bR\d{3,}\b/g))].flatMap((r) => {
      const row = known.get(r);
      if (!row) return [`${t.file} stands on ${r}, which is written nowhere`];
      return row.some(assumed)
        ? [
            `${t.file} stands on ${r}, which is only assumed or proposed ("${row.find(assumed).at(-1)}"). Ask for the yes, and let its state begin with "agreed"`,
          ]
        : [];
    });
  });
}
// ---------------------------------------------------------------- the reader's answer

/** Signs that turn the direction of the text, which nobody sees. */
const MARKS = /[\u200e\u200f\u061c\u202a-\u202e\u2066-\u2069]/g;
/** A line as it was printed, without what a comment dresses it in. */
const bare = (line) => tidy(line.replace(/^[\s>*•-]+|`/g, ""));

const HEADING = "**Read by someone who did not build it:**",
  /** What the program reads stands at the end, where nobody sees it. */
  ANSWER = /<!-- hadi-review (\{.*\}) -->\s*$/;
/** A reader who takes a harm back says why: it was none. */
const NONE = /^none:\s*\S/i;
/** The comment of an answer: for people first, and the same for the program. A name after an @ calls nobody. */
export const told = ({ commit, by, note, asks, small, plan, repair }) => {
  const calm = (t) => t.replace(/@(?=\w)/g, "@\u200b").replaceAll("<", "&lt;"),
    data = JSON.stringify({ commit, by, asks, small, plan, repair }).replace(
      /[<>-]/g,
      (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`,
    );
  return [
    `${HEADING} ${calm(by)}, at ${commit.slice(0, 7)}`,
    calm(note),
    ...(repair ? [`${NONE.test(repair) ? "The harm found before" : "To be repaired first"}: ${calm(repair)}`] : []),
    ...(Object.keys(asks).length
      ? [
          Object.entries(asks)
            .map(([no, state]) => `- ${no}: ${state}`)
            .join("\n"),
        ]
      : []),
    ...(small ? [`Without a drawing: ${calm(small)}`] : []),
    ...(plan ? [`Its plan: ${plan}`] : []),
    `<!-- hadi-review ${data} -->`,
  ].join("\n\n");
};
/**
 * The answers among the comments of a pull request, the oldest first. One that was edited, or from outside, is none. The harm
 * that an edited one still names holds all the same: it stands in `all`.
 */
export function answered(comments, { owners, inside }) {
  const all = [],
    notes = [];
  for (const c of comments) {
    const data = c.body?.startsWith(HEADING) && quiet(() => JSON.parse(c.body.match(ANSWER)[1]));
    if (!data) continue;
    const from = c.user?.login ?? "nobody",
      theirs =
        inside ||
        ["OWNER", "MEMBER", "COLLABORATOR"].includes(c.author_association) ||
        owners.some((o) => o.toLowerCase() === from.toLowerCase());
    if (!theirs) notes.push(`An answer of a reader does not count: ${from} does not work in this repository`);
    else {
      const edited = c.created_at !== c.updated_at;
      if (edited) notes.push("An answer of a reader does not count: it was edited. It is given again, as a new one");
      if (edited && (!data.repair || NONE.test(data.repair))) continue;
      if (/^[0-9a-f]{40,64}$/.test(data.commit ?? "") && data.by)
        all.push({ ...data, asks: data.asks ?? {}, at: c.created_at, comment: c, edited });
    }
  }
  all.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
  return { all, found: all.filter((r) => !r.edited), notes };
}

/** Looks and nothing else: no figure is reckoned there, nothing is saved, nobody is let in. What a page says stands beside what it reckons, so a page is no such file. */
const LOOKS = /\.(?:css|scss|sass|less|png|jpe?g|webp|gif|avif|ico|woff2?|ttf|otf)$/i;
/** What a change does to each file, without the numbers of the lines, so that a newer main version leaves it as it is. */
function parts(root, base, head) {
  const all = new Map();
  // The rules are a paper, and decide what is right all the same.
  for (const paths of [codeOf(root, base), ["docs/system.md", "docs/system"]]) {
    const files = changed(root, base, head, paths),
      text = diff(root, base, head, paths, ["-U3"], { encoding: "latin1" }).split(/^(?=diff --git )/m);
    if (files.length !== text.filter(Boolean).length) stop("the change cannot be divided into its files");
    files.forEach((f, i) =>
      all.set(
        f,
        text[i]
          .split("\n")
          .filter((l) => !/^(?:@@|index )/.test(l))
          .join("\n"),
      ),
    );
  }
  return all;
}
const some = (files, n = 5) => `${files.slice(0, n).join(", ")}${files.length > n ? ", …" : ""}`;

/** The files a change does something else to than it did at the commit that was read. */
function since(root, base, was, is) {
  const [then, now] = [was, is].map((c) => parts(root, base, c));
  return [...new Set([...then.keys(), ...now.keys()])].filter((f) => then.get(f) !== now.get(f));
}
const held = (root, commit) => exists(root, `${commit}^{commit}`);
/**
 * The harms readers found that are still open. A newer answer closes those whose code is not the same any more, unless it is
 * about a commit from before the harm. "none:" takes back the last one, and no other.
 */
function harms(root, base, answers) {
  let open = [];
  const stays = (h, r) =>
    held(root, h.commit) &&
    held(root, r.commit) &&
    (quiet(() => git(root, ["merge-base", "--is-ancestor", r.commit, h.commit])) !== null ||
      !since(root, base, h.commit, r.commit).length);
  for (const r of answers)
    if (!r.repair) open = open.filter((h) => stays(h, r));
    else if (NONE.test(r.repair)) open.pop();
    else open.push(r);
  return open.map((h) => h.repair);
}
/** Why the answers do not stand for the change as it is now. */
function outrun(root, base, head, { all, found }) {
  const last = found.at(-1),
    at = last.commit.slice(0, 7),
    open = harms(root, base, all),
    faults = open.length
      ? [
          `the reader found what does harm: ${open.join("; and: ")}. Once it is repaired, that alone is read, and said with review <pull request> --by "…" --note "…"`,
        ]
      : [];
  if (!held(root, last.commit))
    return { faults: [...faults, `it was read at ${at}, which is not here any more: read it again`], notes: [] };
  const files = since(root, base, last.commit, head),
    touching = files.filter((f) => !LOOKS.test(f));
  if (touching.length)
    faults.push(
      `changed since it was read at ${at}, and it may touch a calculation, data or a permission: ${some(touching)}. What changed is read once more, that alone, and said with review`,
    );
  return {
    faults,
    notes:
      files.length > touching.length
        ? [`Not read again, looks alone: ${some(files.filter((f) => LOOKS.test(f)))}`]
        : [],
  };
}

const PUT_OFF = /^(?:not needed|later|refused):\s*\S.{4,}/i;
/**
 * The asks of the owner by number: those that land in this change, in one of these pull requests, a file of docs/line, or a task
 * it closes, and those that were put off.
 */
function landed(docs, ids, prs) {
  const own = new Set(ids),
    asks = [...rows(docs.get(ASKS), "A")],
    later = ([, , , to = ""]) => PUT_OFF.test(to),
    comes = ([, , , to = ""]) =>
      [...to.matchAll(/#(\d+)/g)].some(([, n]) => prs.includes(Number(n))) ||
      (to.match(/\b[LT]\d{3,}\b/g) ?? []).some((id) => own.has(id));
  return {
    due: asks.filter(([, all]) => all.some((row) => !later(row) && comes(row))).map(([no]) => no),
    later: asks.filter(([, all]) => all.every(later)).map(([no]) => no),
  };
}
/** What the answers together leave out: an ask nobody spoke of, and whether the change had to have a drawing. */
function unsaid(found, { asks, planned, small, line }) {
  const faults = [],
    said = Object.assign({}, ...found.map((r) => r.asks)),
    silent = asks.due.filter((no) => !said[no]),
    // Also when its row lands elsewhere now, or is gone.
    missing = Object.keys(said).filter((no) => said[no] === "missing" && !asks.later.includes(no)),
    plan = found.findLast((r) => r.plan)?.plan;
  if (silent.length)
    faults.push(
      `the reader does not speak of ${silent.join(", ")} of ${ASKS}: review … --asks "${silent.map((no) => `${no} done`).join(", ")}", or missing`,
    );
  if (missing.length)
    faults.push(
      `the reader says that ${missing.join(", ")} of ${ASKS} is missing: build it, or say in its row "later: why". Another answer says when it is done`,
    );
  if (plan && !line[plan]?.state?.planned)
    faults.push(`its plan is said to be ${plan}, and ${LINE}/${plan}.json holds no yes of the owner's to a plan`);
  if (!plan && !planned && !small && !found.some((r) => r.small))
    faults.push(
      'it counts as large work, and no yes to its drawing is there: plan "…" --says "…", or the reader says --plan L002, or why it needs none, --small "…"',
    );
  return faults;
}
/** SQL without its notes; a sign of a note inside quotes is none. A name in quotes needs no space beside it: it gets one. */
const unnoted = (text) =>
  text
    .replaceAll("\0", "")
    .replace(/('(?:[^']|'')*'|"[^"]*")|--[^\n\r]*|\/\*[\s\S]*?\*\//g, (_, kept, at, all) =>
      kept?.[0] === '"'
        ? `${/\w/.test(all[at - 1] ?? "") ? " " : ""}${kept}${/\w/.test(all[at + kept.length] ?? "") ? " " : ""}`
        : (kept ?? " "),
    );
/** What an SQL text deletes or allows, each in the words the decision must hold. */
export function sql(text) {
  const bare = unnoted(text);
  const found = [],
    say = (kind, words) => found.push({ kind, words: plainWords(words) });
  const NAMES = String.raw`((?:only\s+)?[^\s,(]+(?:\s*,\s*[^\s,(]+)*)`;
  for (const part of bare.split(";")) {
    const table = part.match(/\balter\s+table\s+(?:if\s+exists\s+)?(?:only\s+)?([^\s(]+)/i)?.[1];
    if (table) {
      // The word column may be left out.
      for (const [, column, name] of part.matchAll(/\bdrop\s+(column\s+)?(?:if\s+exists\s+)?([^\s,(]+)/gi))
        if (
          column ||
          !/^(?:constraint|default|not|identity|expression|index|key|primary|foreign|check|trigger|rule)$/i.test(name)
        )
          say("delete", `drop column ${table}.${name}`);
    } else
      for (const [, kind, names] of part.matchAll(
        new RegExp(
          String.raw`\bdrop\s+(materialized\s+view|foreign\s+table|owned\s+by|\w+)\s+(?:if\s+exists\s+)?${NAMES}`,
          "gi",
        ),
      ))
        if (/^(?:policy|role|user|group)$/i.test(kind)) say("permission", `drop ${kind} ${names}`);
        else if (
          !/^(?:index|constraint|trigger|function|procedure|view|rule)$/i.test(kind) ||
          /\bcascade\b/i.test(part)
        )
          say("delete", `drop ${kind} ${names}`);
    for (const [, what, names] of part.matchAll(
      new RegExp(String.raw`\b(truncate(?:\s+table)?|delete\s+from)\s+${NAMES}`, "gi"),
    ))
      say("delete", `${what} ${names}`);
    for (const [words] of part.matchAll(
      /\b(?:(?:create|alter)\s+(?:policy|role|user|group)\s+(?:"[^"]*"|\S+)|security\s+definer|owner\s+to\s+\S+|grant\s[^;]+?\sto\s+\S+|revoke\s[^;]+?\sfrom\s+\S+)/gi,
    ))
      say("permission", words);
    const level = part.match(/\b(?:enable|disable|(?:no\s+)?force)\s+row\s+level\s+security\b/i)?.[0];
    if (level) say("permission", `${level} ${table ?? ""}`);
  }
  return found;
}
/**
 * The statements of an SQL text without their notes: `raw` as written, `words` with '' for a string and $$ for a body between
 * dollars. Null where databases may read the text in more than one way.
 */
function statements(text) {
  if (/\0|\r(?!\n)|\/\*!|^[ \t]*\\|^[ \t]*delimiter\b/im.test(text)) return null;
  const all = [];
  let raw = "",
    words = "";
  const end = () => {
    if (words.trim()) all.push({ raw: tidy(raw), words: tidy(words) });
    raw = words = "";
  };
  for (const [t] of text
    .replace(/^\uFEFF/, "")
    .matchAll(/'(?:[^']|'')*'|"[^"]*"|--[^\n]*|\/\*[\s\S]*?\*\/|\$(\w*)\$[\s\S]*?\$\1\$|\/\*|[^;'"#`\\$/-]+|[\s\S]/g)) {
    // Left open, a note in a note, or a sign that means one thing here and another there.
    if (/^(?:['"#`\\$]|\/\*)$/.test(t) || (t.startsWith("/*") && t.slice(2).includes("/*"))) return null;
    if (t[0] === "'" && /(?<!\\)(?:\\\\)*\\'/.test(t)) return null;
    if (t[0] === '"' && (t.includes("\\") || /u&$/i.test(words))) return null;
    if (t[0] === "$" && /[\w$\u0080-\uffff]$/.test(words)) return null;
    // Not a note everywhere without a space behind it, but for the line one tool writes between statements.
    if (/^--[^\s-]/.test(t) && !/^--> statement-breakpoint\r?$/.test(t)) return null;
    // A space that is none to a database.
    if (!/^['"$/-]/.test(t) && /[^\S \t\r\n\f\v]/.test(t)) return null;
    const note = /^(?:--|\/\*)/.test(t);
    if (t === ";") end();
    else {
      raw += note ? " " : t;
      words += note ? " " : t[0] === "'" ? "''" : t[0] === "$" ? "$$" : t;
    }
  }
  end();
  return all;
}
const NAME = String.raw`(?:"[a-z_][\w$]*"|[a-z_][\w$]*)`,
  TABLE = String.raw`${NAME}(?:\.${NAME})?`,
  /** A pattern for a whole statement: T is the name of a table, N any name. */
  whole = (...lines) => new RegExp(`^(?:${lines.join("|").replaceAll("<T>", TABLE).replaceAll("<N>", NAME)})$`, "i"),
  MAKES = whole(String.raw`create table (<T>) ?(\(.*)`),
  /** What may stand behind the columns. */
  ENDS = whole(
    String.raw`(?: ?(?:partition by (?:range|list|hash) ?\([^()]*\)|with ?\([^()]*\)|tablespace <N>|engine ?= ?innodb|(?:default )?(?:charset|character set)(?: ?= ?| )\w+|collate(?: ?= ?| )\w+))*`,
  ),
  READS = whole("grant select on (?:table )?(<T>(?: ?, ?<T>)*) to (<N>)"),
  /** A name as the database takes it: without quotes in small letters. */
  taken = (name) =>
    name
      .split(".")
      .map((n) => (n[0] === '"' ? n.slice(1, -1) : n.toLowerCase()))
      .join("."),
  last = (name) => name.split(".").at(-1).toLowerCase();
/** The parts between the commas that stand in no bracket, and what comes after a bracket that was open before. */
function columns(text) {
  const all = [""];
  let depth = 0,
    at = 0;
  for (; at < text.length; at++) {
    const c = text[at];
    depth += { "(": 1, "[": 1, ")": -1, "]": -1 }[c] ?? 0;
    if (depth < 0) break;
    if (c === "," && !depth) all.push("");
    else all[all.length - 1] += c;
  }
  return { all, open: depth > 0, after: text.slice(at + 1), closed: depth < 0 };
}
/** What fills a column by itself calls nothing but these, which look into no table. */
const PLAIN =
    /^(?:now|gen_random_uuid|uuid_generate_v[1-5]|uuid|nextval|current_timestamp|identity|timezone|coalesce|greatest|least|round|lower|upper|length|concat|concat_ws|to_char|extract|date_trunc|to_tsvector|setweight|numeric|decimal|varchar|varying|character|char|bit|time|timestamp|timestamptz)$/i,
  plainFill = (column) => {
    const fill =
      column
        .replace(/"[^"]*"/g, "x")
        .match(/\b(?:default|as)\b(.*)$/i)?.[1]
        .split(/(?<!\. ?)\b(?:check|references)\b/i)[0] ?? "";
    return [...fill.matchAll(/([^\s()[\],+*/<>=~!@#%^&|?:-]{1,99}) ?\(/g)].every(([, name]) => PLAIN.test(name));
  };
/** The table a statement makes and that is empty then: columns in brackets, and nothing taken from another table. */
function made(words) {
  const [, name, rest] = words.match(MAKES) ?? [];
  if (!name) return null;
  const { all, after, closed } = columns(rest.slice(1).replace(/"[^"]*"/g, "x"));
  return closed && ENDS.test(after) && !/\bselect\b|^\( ?(?:table|values|with)\b/i.test(rest) && all.every(plainFill)
    ? taken(name)
    : null;
}
/** What may be done with a new table, or beside it, and leaves it the same table with no rows of another one in it. */
const HARMLESS = whole(
    // Some databases take a second statement without a sign between the two.
    String.raw`(?:create (?:unique )?index|(?:create|alter) sequence|drop trigger) (?!.*\b(?:insert|into|select|merge|update)\b).*`,
    "(?:grant|revoke) (?:(?! to | from ).)+ (?:to|from) (?:group )?<N>(?: ?, ?<N>)*(?: with grant option| cascade)?",
    "comment on .*",
    "(?:create|alter|drop) policy .*",
    String.raw`create (?:or replace )?trigger <N> before update (?:of [^()]+ )?on <T> for each row execute (?:function|procedure) <T> ?\( ?(?:<N>|'')? ?\)`,
    // Values that are written there, and none that is looked up.
    String.raw`insert into <T> ?(?:\([^()]*\) ?)?values(?:[\s\d.,()+-]|(?:\b(?:date|timestamp|timestamptz) )?''|::\w+|\b(?:null|true|false|default|current_timestamp|current_date)\b|\b(?:now|gen_random_uuid)\(\))+(?:on conflict (?:\([^()]*\) )?do nothing)?`,
  ),
  CHANGES = whole(
    "alter table (?:if exists )?(?:only )?<T> (?:add|alter|drop|validate|owner|enable|disable|force|no force) (.*)",
  ),
  MOVES = /\b(?:rename|inherit|attach|exchange|switch|union|import|select|insert|merge|into|using(?! index)|like)\b/i;
const harmless = (words) => {
  const change = words.match(CHANGES)?.[1],
    parts = columns(change ?? "");
  return change === undefined
    ? HARMLESS.test(words) || made(words) !== null
    : !MOVES.test(change) && !parts.open && !parts.closed && parts.all.every(plainFill);
};
/** What says by its first words what it does. Of all else it is not known which tables it touches. */
const CLEAR = whole(
    "(?:create(?! (?:operator|cast|domain|aggregate|conversion)\\b)|drop|comment|grant|revoke|insert|update|delete|truncate|analyze|alter(?! (?:domain|role|user|database|schema|system)\\b)) .*",
    "(?:begin|start|commit|end)(?: transaction| work)?",
    "set (?:local |session )?(?:lock_timeout|statement_timeout|idle_in_transaction_session_timeout) .*",
  ),
  /** Words that are put together while it runs, or that take back what was done. */
  BUILT =
    /\bexec(?:ute)?\b(?! (?:function|procedure|on)\b)|\bsp_\w+|\b(?:rollback|abort)\b|\bsetval\b|_to_xml|\bts_(?:stat|rewrite)\b|\bspi_|\bu&["\']/i,
  /** In the body of a function or a block: nothing that looks up, calls or moves, and no name behind a sign. */
  READING =
    /\b(?:select|from|table|into|update|join|merge|copy|perform|call|rename|schema|domain|cast|operator|aggregate|set_config)\b|\\/i,
  BODY = /^(?:do|create (?:or replace )?(?:function|procedure))\b/i,
  /** A function that takes the name of one that is trusted above. */
  poses = (words) =>
    PLAIN.test(
      words.match(/^create (?:or replace )?(?:function|procedure) ([^(]*?) ?\(/i)?.[1].replace(/.*\.|["\s]/g, "") ?? "",
    ),
  clear = ({ raw, words }) =>
    !BUILT.test(raw) &&
    !poses(words) &&
    (BODY.test(words)
      ? !READING.test(raw.replace(/\balter table\b/gi, "")) && (!/^do\b/i.test(words) || !/search_path/i.test(raw))
      : CLEAR.test(words)),
  /** Changes rows that are there, which a key of another table may follow. */
  UPDATES = /^(?!create|alter|drop|comment|grant|revoke).*\bupdate\b/i,
  VIEW = new RegExp(`^create (?:or replace )?(?:materialized )?view (${TABLE}) (?!.*\\b(?:into|insert|merge)\\b)`, "i");
/** Every name that stood for a table or a view in SQL that was there, however it was quoted. */
const PART = String.raw`(?:"[^"]*"|\x60[^\x60]*\x60|\[[^\]]*\]|[\w$\u0080-\uffff]+)`,
  STOOD = new RegExp(
    String.raw`\b(?:table|view|exists|only|to|rename|as|into|from|join|update|on|references)\b(?=\s*(?:${PART}\s*\.\s*)*(${PART}))`,
    "gi",
  ),
  names = (text) => [...unnoted(text).matchAll(STOOD)].map((m) => m[1].replace(/["`[\]]/g, "").toLowerCase());
/**
 * What the SQL of a change deletes and allows, by file, but for the new tables it opens for reading to the one role the owner
 * named. `fresh` holds the files the change brings, `edited` what it adds to others, `known` the names that were there.
 * A grant passes only when every statement of the change is known to leave its tables as they were made: whatever else
 * there is waits for the owner, and `why` says for what.
 */
export function opens(fresh, edited, known, role) {
  const read = [...fresh, ...edited].map(([file, text]) => ({ file, all: statements(text) })),
    unread = read.find((r) => !r.all)?.file,
    all = read.flatMap(({ file, all }) => (all ?? []).map((s) => ({ ...s, file }))),
    dark = all.find((s) => !clear(s)),
    say = ({ file, words }) => `"${words.slice(0, 60)}" in ${file}`,
    found = new Map(),
    opened = [];
  const doubt = (table, tables) => {
    if (unread) return `${unread} can be read in more than one way`;
    if (dark) return `it is not certain what ${say(dark)} does`;
    if (known.has(last(table))) return `the name ${table} was there before`;
    // Longer names are cut by the database, and two of them may be one.
    if (last(table).length > 60) return `the name ${table} is too long`;
    if (!tables.has(table))
      return `no plain "create table ${table} (…)" stands above it in the file, or a function that is not known fills one of its columns`;
    const name = new RegExp(`(?<![\\w$])${last(table).replaceAll("$", "\\$")}(?![\\w$])`, "i"),
      follows = all.some((s) => UPDATES.test(s.raw)),
      other = all.find(({ raw, words }) => {
        if (!name.test(raw)) return false;
        const view = words.match(VIEW)?.[1];
        return view
          ? last(taken(view)) === last(table)
          : !harmless(words) || (follows && /\bon update cascade\b/i.test(words));
      });
    return other ? `${say(other)} may put something else behind the name ${table}` : "";
  };
  for (const [file, text] of fresh) {
    const finds = sql(text),
      tables = new Set();
    for (const { words } of read.find((r) => r.file === file).all ?? []) {
      tables.add(made(words));
      const [, list, to] = words.match(READS) ?? [];
      if (!list || taken(to) !== role) continue;
      const wanted = list.split(",").map((n) => taken(n.trim())),
        find = finds.find((f) => f.words === plainWords(words) && !f.why);
      if (!find) continue;
      find.why = wanted.map((t) => doubt(t, tables)).find(Boolean);
      if (find.why) continue;
      finds.splice(finds.indexOf(find), 1);
      opened.push(...wanted.map((table) => ({ file, table })));
    }
    found.set(file, finds);
  }
  for (const [file, text] of edited)
    found.set(
      file,
      sql(text).map((f) => ({ ...f, why: "it stands in a file that was there before" })),
    );
  const asked = new RegExp(`^grant select on .* to ${role.replaceAll("$", "\\$")}$`);
  for (const f of [...found.values()].flat())
    if (!asked.test(f.words)) delete f.why;
    else if (unread) f.why ??= doubt();
  return { found, opened };
}
const plainWords = (text) => tidy(text.replace(/["`]/g, "")).toLowerCase();

const rowText = (all) => all.map((c) => c.slice(1, 3).join(", ")).join("; ");
const stateOf = (all) =>
  all
    .map((c) =>
      c
        .at(-1)
        .split(/[\s,،]/)[0]
        .toLowerCase(),
    )
    .join(" ");
/** The figures of a text in one notation and order: no numbers of rules, no days. */
const figures = (text) =>
  text
    .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
    .replace(/٫/g, ".")
    .replace(/\b[A-Z]\d{3,}\b|\b\d{4}-\d\d(?:-\d\d)?\b|(?<=\d)[,٬](?=\d{3})/g, "")
    .match(/\d+(?:\.\d+)?/g)
    ?.map(Number)
    .sort((a, b) => a - b)
    .join(" ") ?? "";
/** A calculation shows in its figures: a rule that has none, or whose figures stay, is another kind of rule. */
const figuresChanged = (was, is) => !!figures(was) && !!figures(is) && figures(was) !== figures(is);
/** The kinds of decision that cover what the check found. */
const covers = ({ kind, figures }) =>
  kind !== "rule" ? [kind] : ["rule", "permission", ...(figures ? ["calculation"] : [])];

/** An SQL file, but for one that says how to go back: that takes things away by nature. */
const forward = (f) => /\.sql$/i.test(f) && !/(?:\.|(?:^|\/))down\.sql$/i.test(f);
/** What the SQL of a change does, with the new tables the role may read: by the files as they are and all SQL that was there. */
function readable(root, from, base, head, files, role) {
  // By the number of the text and not by path: a path may hold a line break.
  const there = (ref) =>
      new Map(
        git(root, ["ls-tree", "-r", "-z", ref])
          .split("\0")
          .map((l) => l.match(/^\d+ blob ([0-9a-f]+)\t(.+\.sql)$/is))
          .filter(Boolean)
          .map((f) => [f[2], f[1]]),
      ),
    [old, main, now] = [from, base, head].map(there),
    known = new Set(texts(root, [...new Set([...old.values(), ...main.values()])]).flatMap(names)),
    here = files.filter((f) => now.has(f)),
    fresh = here.filter((f) => !old.has(f)),
    text = texts(
      root,
      fresh.map((f) => now.get(f)),
    );
  return opens(
    new Map(fresh.map((f, i) => [f, text[i]])),
    new Map(here.filter((f) => old.has(f)).map((f) => [f, added(root, from, head, f).join("\n")])),
    known,
    role,
  );
}

/** What of the five kinds a change shows by itself, each with the words its decision must hold. The rest is told by who makes it. */
function seen(root, base, head, was, is, { reader, main = base } = {}) {
  const found = [];
  const say = (kind, where, words, more) => found.push({ kind, where, words: plainWords(words), ...more });
  const installed = read(root, base, CONFIG) !== null,
    files = changed(root, base, head),
    reading = reader ? readable(root, base, main, head, files.filter(forward), reader) : null;
  for (const { file, table } of reading?.opened ?? [])
    found.push({ opened: table, where: `${file}: the new table ${table}` });
  for (const f of files) {
    if (GUARD.includes(f)) installed && say("permission", `${f}: the check itself is changed`, "hadi-gate");
    else if (
      f.startsWith(".github/workflows/") &&
      added(root, base, head, f).some((l) => /write-all|(?:statuses|checks)["']?\s*:\s*["']?write|hadi-gate/.test(l))
    )
      say("permission", `${f}: it could write the result of a check`, f);
    if (forward(f))
      for (const { kind, words, why } of reading?.found.get(f) ?? sql(added(root, base, head, f).join("\n")))
        say(kind, `${f}: ${words}${why ? ` (not opened to ${reader} by itself: ${why})` : ""}`, words, { file: f });
  }
  // Of a rule that was agreed the words count and the first word of its state, not its date.
  const reads = (all) =>
    JSON.stringify((all ?? []).map((c) => [...c.slice(0, -1), c.at(-1).split(/[\s,،]/)[0], free(c)]));
  const now = rules(is);
  for (const [no, old] of rules(was)) {
    if (old.every(free) || reads(now.get(no)) === reads(old)) continue;
    const then = now.get(no);
    const stood = old.every((c) => STANDS.test(c.at(-1)))
      ? "was agreed"
      : `counts as agreed, since its state "${old.map((c) => c.at(-1)).join(", ")}" is not one of assumed, proposed and not agreed, with a day at most,`;
    say("rule", `${no} ${stood} and ${then ? "reads differently" : "is gone from docs/system.md"}`, no, {
      no,
      figures: !!then && stateOf(then) === stateOf(old) && figuresChanged(rowText(old), rowText(then)),
      change: `${no} said "${rowText(old)}" and says "${then ? rowText(then) : "nothing"}"`,
    });
  }
  return found;
}
/** More files of code than a small change has. */
const LARGE = 20;
/**
 * The earlier main version whose files `head` brings back unchanged, or null. A version that main went back from does not
 * count: it was broken, and takes the whole road again.
 */
function earlier(root, base, head, paths) {
  const raw = (...args) =>
    git(root, ["-c", "log.showRoot=true", ...args, "--raw", "--no-abbrev", "--no-renames", "--", ...paths]);
  /** What each file is on both sides of a change. */
  const files = (text) =>
    [...text.matchAll(/^:(\d+) (\d+) (\w+) (\w+) \w+\t(.*)$/gm)].map(([, m, n, was, is, f]) => [
      f,
      `${m} ${was}`,
      `${n} ${is}`,
    ]);
  const change = files(raw("diff", "--no-ext-diff", base, head));
  if (!change.length) return null;
  /** A version is the sum of the files that differ in it from the one of now. */
  const print = (f, is) => BigInt(`0x${hash(`${f}\0${is}`, 32)}`),
    now = new Map(),
    then = new Map(),
    past = [],
    last = new Map();
  let sum = 0n;
  // From the newest back.
  for (const block of raw("log", "--first-parent", "-m", "-n", "500", "--format=%x01%h", base).split("\x01").slice(1)) {
    last.set(sum, past.length);
    past.push([block.split("\n", 1)[0], sum]);
    for (const [f, was, is] of files(block)) {
      if (!now.has(f)) now.set(f, is);
      for (const x of [then.get(f) ?? is, was]) if (x !== now.get(f)) sum ^= print(f, x);
      then.set(f, was);
    }
  }
  const wanted = change.reduce((all, [f, , is]) => all ^ print(f, is), 0n);
  for (let at = 0; at < past.length; at++) {
    // It came with that change, and stood until the one after it.
    if (past[at][1] === wanted) {
      const until = `${past[at - 1][0]}^1`,
        same = quiet(() => git(root, ["diff", "--quiet", "--no-ext-diff", until, head, "--", ...paths])) !== null;
      return same ? { at: past[at][0].slice(0, 7), until } : null;
    }
    // The same once more further back: what lies between was left.
    at = last.get(past[at][1]);
  }
  return null;
}
/** Whether a change goes back, to where, and whether with all its papers. The gates themselves stay as they are now. */
function goesBack(root, base, head, paths) {
  const rest = GUARD.map((f) => `:(exclude)${f}`);
  // A branch that is only behind goes nowhere: what its merge gives is neither the one version nor the other.
  if (quiet(() => git(root, ["merge-base", "--is-ancestor", base, head])) === null) return null;
  if (changed(root, base, head).some((f) => GUARD.includes(f))) return null;
  const back = earlier(root, base, head, [...paths, ...rest]);
  if (!back) return null;
  // Papers of the application beside docs/ may be read while it runs: they stay as they are, or go back too.
  const other = changed(root, base, head, [...rest, ":(exclude)docs/", "."]),
    code = new Set(changed(root, base, head, paths)),
    beside = other.filter(
      (f) =>
        !code.has(f) &&
        quiet(() => git(root, ["diff", "--quiet", "--no-ext-diff", back.until, head, "--", f])) === null,
    );
  return { ...back, beside, whole: !!earlier(root, base, head, [".", ...rest]) };
}
/** The commands and the check leave the papers where they are; the button of GitHub takes the record back too. */
const wentBack = (root, base, head, { at }) => [
  `the code goes back to ${at}, which was the main version before. The data does not go back with it`,
  ...(changed(root, base, head, [LINE, ASKS]).length
    ? [
        `the record of what is taken back goes with it. Bring it in again afterwards, so that its fault can be counted: git checkout ${git(root, ["rev-parse", "--short", base]).trim()} -- docs`,
      ]
    : []),
  // What stood in that version is not judged again, and is said: the data may not be what it was then.
  ...seen(root, base, head, new Map(), new Map()).map(({ where }) => `${where}. It stood so in that version`),
];
/** The logs that the main version had once and has no more, as they were then. */
const dropped = (root, base) =>
  git(root, ["log", "--first-parent", "-m", "--diff-filter=D", "--name-only", "--format=%x01%H", base, "--", LINE])
    .split("\x01")
    .slice(1)
    .flatMap((block) => {
      const [gone, ...files] = block.split("\n").filter(Boolean);
      return Object.values(pieces(new Map(files.map((f) => [f, read(root, `${gone}^1`, f) ?? ""]))));
    });
/**
 * What a change holds, and every reason to refuse it that stands in its files. `config` is the one of the main version, never
 * the one of the change. `wrong` holds what more work does not close by itself, `open` the rest. Whether somebody read it
 * stands on GitHub: `judge` asks there.
 */
function check(root, base, head, config) {
  const from = git(root, ["merge-base", base, head]).trim();
  const before = papers(root, from),
    after = papers(root, head);
  const paths = codeOf(root, base),
    back = goesBack(root, base, head, paths);
  // All of it is as it was once: nothing is judged that stood there before, and no log is missed.
  const notes = back ? wentBack(root, base, head, back) : [];
  if (back?.whole) return { wrong: [], open: [], notes, decisions: [], code: 0, moved: [], back };
  const wrong = [],
    faults = [],
    was = pieces(before),
    is = pieces(after),
    touched = changed(root, base, head, paths),
    code = back ? [] : touched,
    decisions = [],
    withdrawn = [],
    moved = [];
  // A review from before is for one time. What the main version knows of a piece, or once knew under whatever number, was used there.
  const current = pieces(papers(root, base)),
    fresh = Object.values(is).filter((p) => p.state && !was[p.id]),
    gone = fresh.length ? dropped(root, base) : [],
    used = {};
  for (const p of Object.values(is).filter((p) => p.state)) {
    const same = (q) => q?.state && q.data.opened === p.data.opened,
      old = gone.find(same);
    used[p.id] = (Object.values(current).find(same) ?? old ?? was[p.id])?.state;
    if (!old || was[p.id]) continue;
    if (old.id === p.id) was[p.id] = old;
    else
      wrong.push(
        `${p.path} is ${old.id}, which the main version had: bring it in again under that number and go on with it`,
      );
  }
  // Going back takes away what came after that version, and nothing older.
  const then = back ? papers(root, back.until) : null,
    excused = (path) => then && (after.get(path) ?? null) === (then.get(path) ?? null);
  for (const p of Object.values(was))
    if (!is[p.id] && p.state && !excused(p.path)) wrong.push(`${p.path} was taken away: the log of a piece stays`);
  // What was asked is not made to vanish, and what is asked anew lands somewhere.
  const asks = (docs) => rows(docs?.get(ASKS), "A"),
    [asked, stood, older] = [after, before, then].map(asks),
    lost = [...stood.keys()].filter((no) => !asked.has(no) && (!then || older.has(no)));
  if (lost.length) wrong.push(`${ASKS}: ${lost.join(", ")} was taken away. A row stays, and says why it is not needed`);
  const loose = [...asked].filter(([no, all]) => !stood.has(no) && all.some((c) => /^[-–—]?$/.test(c[3] ?? "")));
  if (code.length && loose.length)
    faults.push(
      `${ASKS}: ${loose.map(([no]) => no).join(", ")} lands nowhere: write the pull request it is built in, such as #12, or "later: why"`,
    );
  for (const p of Object.values(is)) {
    const old = was[p.id];
    if (p.fault) {
      wrong.push(`${p.path}: ${p.fault}`);
      continue;
    }
    if (old?.state) {
      const steps = old.data.log.length;
      if (JSON.stringify({ ...p.data, log: p.data.log.slice(0, steps) }) !== JSON.stringify(old.data)) {
        if (!excused(p.path)) wrong.push(`${p.path}: what was written before is changed. A log is only added to`);
        continue;
      }
      if (p.data.log.length === steps) continue;
    }
    if (p.state.last > Date.now() + 5 * MINUTE) wrong.push(`${p.path}: a time in it has not come yet`);
    moved.push(p.id);
    for (const d of p.state.decisions.slice(old?.state?.decisions.length ?? 0))
      if (d.withdrawn) withdrawn.push(d.id);
      else decisions.push(d);
    if (p.state.byRule > (old?.state?.byRule ?? 0) && !config.goOn)
      wrong.push(`${p.id}: a gate was passed by the standing rule, and ${CONFIG} does not say that the owner has one`);
  }
  const mark = code.length ? codeMark(root, base, head) : null,
    planned = moved.filter((id) => is[id].state.planned),
    // A file that holds decisions alone says nothing of how large the work is.
    small = moved.filter((id) => !WAYS[is[id].data.way] && is[id].data.log.some((e) => !Object.hasOwn(STEPS, e.do))),
    // Reviewed the way it was done until 25 December 2026, for this very code. The review of one task never sent it out to people.
    reviewed = [...planned, ...small].find((id) => {
      const s = is[id].state;
      return mark && s.mark === mark && s.reviews > (used[id]?.reviews ?? 0) && (s.whole || !releases(config));
    });
  // It would go back, had the main version not gone on with papers: that is one step away, and people may be waiting.
  const behind =
    code.length &&
    !reviewed &&
    from !== git(root, ["rev-parse", base]).trim() &&
    !changed(root, from, base, paths).length
      ? goesBack(root, from, head, paths)
      : null;
  if (code.length) faults.push(...groundless(before, after));
  // What was repaired or taken back on the live branch alone would be mixed in here with nobody having tried it so.
  const ahead = config.main ? changed(root, head, base, paths) : [];
  if (ahead.length)
    faults.push(
      `${config.main} holds changes to the code that are not here (${some(ahead, 3)}): merge it in first, and try what comes of it`,
    );
  // One yes covers the whole change to the check, so what it switches is said each time.
  const [had, has] = [from, head].map((ref) => quiet(() => saved(read(root, ref, CONFIG)), {}));
  for (const key of new Set([...Object.keys(had), ...Object.keys(has)])) {
    const [a, b] = [had, has].map((c) => JSON.stringify(c[key]) ?? "not said");
    if (Object.keys(had).length && a !== b) notes.push(`${CONFIG}: "${key}" was ${a} and is ${b}`);
  }
  if (releases(config) && !config.checks && !has.checks) notes.push(`"merge" refuses until it is said ${CHECKS}`);
  // What stood there before was agreed then. A file that is no code was not compared.
  const undone = new Set(back ? touched : []),
    there = then && rules(then),
    stands = rules(after);
  const opened = [];
  for (const f of seen(root, from, head, before, after, { reader: config.reader, main: base })) {
    if (f.opened) {
      opened.push(f.opened);
      notes.push(
        `${f.where} is opened for reading to ${config.reader}, by the owner's standing yes in ${CONFIG}. Name it to the owner with the release`,
      );
      continue;
    }
    if (undone.has(f.file)) continue;
    if (there && f.no && JSON.stringify(stands.get(f.no)) === JSON.stringify(there.get(f.no))) continue;
    const by = decisions.find((d) => covers(f).includes(d.kind) && ` ${plainWords(d.what)} `.match(bounded(f.words)));
    if (by?.kind === "calculation") notes.push(`${f.change}: ${by.id} calls it a calculation`);
    if (by) continue;
    const others = covers(f).slice(1);
    faults.push(
      `${f.where}. This is ${KINDS[f.kind]}: say decide ${f.kind} "…"${others.length ? ` (or ${others.join(", ")}, whichever it is)` : ""} with the words "${f.words}" in it, and ask for the owner's yes`,
    );
  }
  if (code.length > LARGE && !planned.length)
    notes.push(
      `${code.length} files of code are changed. Large work has a drawing with the owner's yes: say why this one had none`,
    );
  // Tasks that this change closes are named by an ask too.
  const old = tasks(before),
    closes = [...tasks(after)].filter(([no, t]) => t.done && old.get(no)?.text !== t.text).map(([no]) => no);
  return {
    wrong: [...new Set(wrong)],
    open: [...new Set(faults)],
    ...{
      notes,
      decisions,
      withdrawn,
      code: code.length,
      moved,
      back,
      opened,
      reviewed,
      planned,
      small,
      behind,
      line: is,
    },
    asks: (prs) => landed(after, [...moved, ...closes], prs),
  };
}
/** The words as they are and not as a part of longer ones: "drop table part" is not in "drop table parts". */
const bounded = (words) => new RegExp(`(?<![\\w.-])${words.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-]|\\.\\w)`);

// ---------------------------------------------------------------- the owner's yes

const NO =
  /^[^\p{L}\d]*(?:رفض|مرفوض|[أا]رفض|لا|مش موافق|غير موافق|refuse|refused|reject|rejected|no|not)(?![\p{L}\d])/iu;
/** A yes that missed its form, with nothing beside the decisions: it opens nothing, and is no no. */
const NEARLY =
  /^[^\p{L}\d]*(?:موافق[ةه]?|approved?|yes)(?:[\s:,.#`*]+(?:L\d+-D\d+(?:-[0-9a-f]{1,6})?|for|and|و|\d+))+[\s,.!`*👍🙏✅❤]*$/iu;
/** A no to the decisions it names and to nothing else. */
const REFUSED =
  /^[^\p{L}\d]*(?:رفض|مرفوض|[أا]رفض|لا|refused?|reject(?:ed)?|no)(?:[\s:,.`*]+(?:L\d+-D\d+(?:-[0-9a-f]{1,6})?|and|و))+(?: for #\d+)?[\s,.!`*]*$/iu;
/** What takes nothing back: thanks and a yes to the plan, the words of another that are quoted, what a mail program adds. */
const THANKS =
    /^(?:(?:موافق[ةه]?|تمام|شكرا|جزيلا|تسلم|[اإ]يدك|ماشي|على|الخط[ةه]|yes|ok|okay|approved?|agreed|thanks|thank|you|great|done|go|ahead|to|the|plan)(?![\p{L}\d])|[\s.,،!'"*_`-]|[👍👌👏🙏✅❤🌹🎉💯]|\p{Emoji_Modifier}|[:;]-?\))*$/iu,
  ADDED =
    /^\s*(?:>(?!\s*\d)|on .{1,200} wrote:\s*$|(?:sent from my|(?:مرسل|[أا]رسلت) من(?: جهاز)?(?: الـ?)?) ?(?:iphone|ipad|phone|android|galaxy|samsung)\.?\s*$|(?:get|sent from) outlook for (?:ios|android)(?:<\S*>)?\s*$)/iu;
const kind = (line) => ADDED.test(line) || THANKS.test(line.replace(/[\u064b-\u0652\ufe0f]/g, ""));
const DECISION = /L\d+-D\d+/gi;
/**
 * The decisions the owner said yes to. Claude's work on GitHub carries the owner's name too, with the application it came
 * through beside it, so a comment counts only when it was written by hand. One that was edited does not count: others may edit it.
 * `withdrawn` are the numbers this change took back: a no to one of them is no word about the others.
 */
export function yeses(comments, decisions, owners, withdrawn = []) {
  const mine = owners.map((o) => o.toLowerCase()),
    // True for a yes. For a no, where it was written, and its words.
    answers = new Map(),
    notes = [],
    lines = (c) => (c.body ?? "").replace(MARKS, "").split("\n");
  // The last no that names no decision of now, and the last words by hand, for the yeses from the conversation.
  let refused = null,
    spoke = null;
  // An issue is dated by its title. A comment that was rewritten says it since then.
  const time = (c) => (c.issue ? c.created_at : (c.submitted_at ?? c.updated_at ?? c.created_at)) ?? "",
    given = (line) =>
      line
        .trim()
        .match(/^(?:موافق|موافقة|approve|approved|yes)[\s:]+(L\d+-D\d+(?:-[0-9a-f]{6})?)[.\s]*$/i)?.[1]
        .toLowerCase(),
    idsOf = (line) => (line.match(DECISION) ?? []).map((id) => id.toUpperCase());
  // Its own printed lines may be copied along with the yes under them.
  const printed = new Set([WAITS, ...decisions.map((d) => asking(d).split("\n")[0])].map(bare));
  /**
   * What a line of the owner's takes back: the decisions it names alone, "all" of them, or "none" that was opened by hand. A yes
   * has one form. A no has any, and so has a condition, and no list of words holds them all. So whatever the owner writes by
   * hand beside a yes or after it holds back every yes until a new one, except thanks, and a plain no to what it names.
   */
  const against = (c, line) => {
    if (c.state === "CHANGES_REQUESTED") return "all";
    if (given(line) || printed.has(bare(line))) return null;
    const ids = idsOf(line),
      no = NO.test(line);
    // Through an application it is Claude's work, which speaks of decisions too: a clear no counts all the same.
    if (c.performed_via_github_app) return no ? (ids.length ? ids : "none") : null;
    if (NEARLY.test(line)) return null;
    if (
      ids.length &&
      REFUSED.test(line) &&
      ids.every((id) => withdrawn.includes(id) || decisions.some((d) => d.id === id))
    )
      return ids;
    if (!ids.length && kind(line)) return null;
    // GitHub does not say of a review how it was written: a long one that names no decision is Claude's.
    if (c.performed_via_github_app === null || ids.length || c.body.trim().length <= 60) return "all";
    return no ? "none" : null;
  };
  // Comments come in their order. Beside an issue of the same second nothing says which was first: the no counts.
  const last = (c) => lines(c).some((l) => against(c, l));
  for (const c of [...comments].sort((a, b) =>
    time(a) < time(b) ? -1 : time(a) > time(b) ? 1 : a.issue || b.issue ? last(a) - last(b) : 0,
  )) {
    const owner = mine.includes(c.user?.login?.toLowerCase()),
      // What stands above a yes is about it as well.
      [yes, rest] = [lines(c).filter(given), lines(c).filter((l) => !given(l))];
    for (const raw of [...yes, ...rest]) {
      const code = given(raw);
      if (code) {
        const d = decisions.find((x) => token(x).toLowerCase() === code);
        if (!d) continue;
        const bad = !owner
          ? `it is from ${c.user?.login}, who is not named in ${CONFIG}`
          : c.performed_via_github_app !== null
            ? `it came through the application "${c.performed_via_github_app?.slug ?? "unknown"}" and not from the owner's hand`
            : c.created_at !== c.updated_at
              ? "it was edited: the yes is given again, as a new one"
              : null;
        if (bad) notes.push(`A yes to ${d.id} does not count: ${bad}`);
        else answers.set(d.id, true);
        continue;
      }
      const about = owner ? against(c, raw) : null;
      if (!about) continue;
      // An answer from an issue says so: its title may have been meant for something else.
      const said = `${c.issue ? ` in issue #${c.issue}` : ""}: "${tidy(raw).slice(0, 80)}"`,
        ids = idsOf(raw);
      if (about === "all") {
        spoke = { at: time(c), said };
        for (const [id, was] of answers) if (was === true) answers.set(id, said);
      }
      // It names none, or one that was withdrawn or renumbered since.
      if (ids.length ? ids.some((id) => !decisions.some((d) => d.id === id)) : NO.test(raw)) refused = said;
      for (const d of decisions) if (ids.includes(d.id)) answers.set(d.id, said);
      for (const id of withdrawn)
        if (ids.includes(id))
          notes.push(
            `The owner refused ${id}, and it was withdrawn. The reader looks that what it was for is out of this change`,
          );
    }
  }
  for (const d of decisions) {
    if (!d.says || answers.has(d.id)) continue;
    const held = refused ?? (spoke && d.agreed && spoke.at > d.agreed ? spoke.said : null);
    if (held !== null) {
      notes.push(
        `${d.id} waits for the owner's own yes on the pull request: this stands under the owner's name, about no decision of now${held}`,
      );
      continue;
    }
    answers.set(d.id, true);
    notes.push(
      `${d.id} (${KINDS[d.kind]}: ${d.what}) stands on a yes from the conversation, as Claude wrote it down: "${d.says}". The check cannot know that the owner said it. If it was not said, the owner answers on the pull request: refuse ${token(d)}`,
    );
  }
  for (const [id, yes] of answers)
    if (yes !== true)
      notes.push(
        `${id} waits for a new yes: the owner wrote beside the one before, after it or about it, and it is no yes${yes}`,
      );
  return { waiting: decisions.filter((d) => answers.get(d.id) !== true), notes };
}

// ---------------------------------------------------------------- GitHub

async function api(root, method, path, body) {
  // Outside GitHub Actions `gh` asks: it knows how one is signed in there, and the way out through a proxy.
  if (!process.env.GITHUB_ACTIONS) {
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
    headers: {
      authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      accept: "application/vnd.github+json",
      "user-agent": "hadi-gate",
    },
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
  const m = Math.round(ms / MINUTE);
  if (m < 60) return `${m}m`;
  if (m < 48 * 60) return `${Math.floor(m / 60)}h ${m % 60}m`;
  return `${Math.floor(m / 1440)}d ${Math.floor((m % 1440) / 60)}h`;
};
const middle = (all) => {
  const a = [...all].sort((x, y) => x - y),
    h = a.length >> 1;
  return a.length % 2 ? a[h] : (a[h - 1] + a[h]) / 2;
};
/** The times GitHub wrote down for each change, the newest first. Nobody writes one by hand. */
export function report(changes, clock = Date.now()) {
  if (!changes.length) return "No pull request was merged yet.";
  const at = (t) => (t ? Date.parse(t) : NaN),
    out = (c) => at(c.merged),
    say = (ms) => (Number.isFinite(ms) ? span(Math.max(0, ms)) : "not known"),
    repairs = changes.flatMap((c) =>
      [...(c.body ?? "").matchAll(/\brepairs\s+#(\d+)/gi)].map(([, n]) => [Number(n), at(c.opened)]),
    ),
    times = [
      ["From the first commit to the merge", (c) => out(c) - at(c.first)],
      ["Until a reader's last answer", (c) => at(c.read) - at(c.first)],
      ["From that answer to the merge", (c) => out(c) - at(c.read)],
      ["Its own checks, the last time", (c) => at(c.ended) - at(c.began)],
    ];
  const lines = [
    `| Change | Merged | ${times.map(([name]) => name).join(" | ")} | Faults in its first 30 days |`,
    `|---|---|${times.map(() => "---|").join("")}---|`,
    ...changes.map((c) => {
      const n = repairs.filter(([of, t]) => of === c.number && t >= out(c) && t < out(c) + MONTH).length;
      return `| #${c.number} ${tidy(c.title).replaceAll("|", "/")} | ${c.merged.slice(0, 10)} | ${times.map(([, of]) => say(of(c))).join(" | ")} | ${
        clock < out(c) + MONTH ? `${n} so far, day ${Math.max(1, Math.ceil((clock - out(c)) / DAY))} of 30` : n
      } |`;
    }),
    `| Middle of ${changes.length} | | ${times
      .map(([, of]) => changes.map(of).filter(Number.isFinite))
      .map((all) => (all.length ? span(Math.max(0, middle(all))) : "not known"))
      .join(" | ")} | |`,
    "",
    'The times are of the clock, nights included. A repair counts when its pull request says "Repairs #12".',
  ];
  return lines.join("\n");
}
/** The last changes that reached the main version, as GitHub knows them. */
async function changes(root, config, count = 20) {
  const at = `/repos/${repo(root)}`,
    live = config.main ?? joined(root).replace(/^origin\//, ""),
    closed = await api(root, "GET", `${at}/pulls?state=closed&base=${live}&sort=updated&direction=desc&per_page=100`),
    last = closed
      .filter((p) => p.merged_at)
      .sort((a, b) => (a.merged_at < b.merged_at ? 1 : -1))
      .slice(0, count),
    all = [];
  for (const p of last) {
    const [first] = await api(root, "GET", `${at}/pulls/${p.number}/commits?per_page=1`),
      { found } = answered(await pages(root, `${at}/issues/${p.number}/comments`), {
        ...{ owners: config.owners, inside: p.base.repo.private },
      }),
      runs = (await pages(root, `${at}/commits/${sha(p.head.sha)}/check-runs`, (x) => x.check_runs)).filter(
        (r) => r.name !== RUN && r.completed_at && r.conclusion !== "skipped",
      );
    all.push({
      ...{ number: p.number, title: p.title, body: p.body, opened: p.created_at, merged: p.merged_at },
      ...{ first: first?.commit.author.date, read: found.at(-1)?.at },
      began: runs.map((r) => r.started_at).sort()[0],
      ended: runs
        .map((r) => r.completed_at)
        .sort()
        .at(-1),
    });
  }
  return all;
}
// ---------------------------------------------------------------- the commands

/** The workflow looks for this word: a check from before 0.12.0 takes every push for one to the main version. */
const PUSHES = "judges-every-push";
const FLOW_TEXT = (
  event,
  is,
) => `# Written by hadi-gate init. Hadi's gates, judged by the copy of the check on the main version:
# a change cannot judge itself, and nothing of it is run, only read.
name: hadi-gate
on:
  ${event}: { types: [opened, reopened, synchronize, edited, ready_for_review] }
  issue_comment: { types: [created, edited, deleted] }
  # The owner's yes by the ready link: a new issue that says it in its title.
  issues: { types: [opened, edited, deleted, transferred] }
  push: { branches: ["**"] }
concurrency: { group: "hadi-gate-\${{ github.event.pull_request.number || github.event.issue.number || (github.ref_name == ${is} && github.sha) || github.ref }}\${{ github.event_name == 'issues' && github.run_id || '' }}", cancel-in-progress: true }
permissions: { contents: read, issues: read, pull-requests: read, statuses: write }
jobs:
  gate:
    if: "(github.event_name != 'issue_comment' || github.event.issue.pull_request) && (github.event_name != 'issues' || contains(github.event.issue.title, '-D') || contains(github.event.changes.title.from, '-D'))"
    runs-on: ubuntu-latest
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@v4
        with: { ref: "\${{ ${is} }}", fetch-depth: 0 }
      - if: github.event_name != 'push' || github.ref_name == ${is}
        # The request that brings the check in runs this too, with --public or --main, before the main version ever held it.
        run: |
          had="$(git log -1 --full-history --format=%h -- ${SELF})" || exit 1
          if [ "$GITHUB_EVENT_NAME" != push ] && [ -z "$had" ]; then
            echo "The main version has no gates yet: they work from the merge of the change that brings them in."
          else
            node ${SELF} ci
          fi
        env: { GITHUB_TOKEN: "\${{ github.token }}" }
      # The branch that brings the check in, or renews it, is looked at once the main version knows how.
      - if: github.event_name == 'push' && github.ref_name != ${is}
        run: "! grep -qs ${PUSHES} ${SELF} || node ${SELF} ci"
        env: { GITHUB_TOKEN: "\${{ github.token }}" }
`;
const exists = (root, ref) => quiet(() => git(root, ["rev-parse", "--verify", "-q", ref])) !== null;
/** Asked once: no step moves a branch between two questions. */
const kept = (find) => {
  const known = new Map();
  return (root) => known.get(root) ?? known.set(root, find(root)).get(root);
};
/** Where work is joined: the default branch. It is the main version too, unless the settings name another one that is live. */
const joined = kept(
  (root) =>
    quiet(() => git(root, ["symbolic-ref", "--short", "refs/remotes/origin/HEAD"]).trim()) ??
    ["origin/main", "origin/master", "main", "master"].find((b) => exists(root, b)) ??
    stop("the main version is not known: say it with --base"),
);
/** What is judged against, by the settings in use: a change that names another main version is reviewed as it is judged. */
const main = kept((root) => {
  const live = saved(read(root, joined(root), CONFIG) ?? here(root, CONFIG)).main;
  return live
    ? ([`origin/${live}`, live].find((b) => exists(root, b)) ??
        stop(`${CONFIG} says that ${live} is the main version, and it is not here: fetch it`))
    : joined(root);
});
const parsed = (text, name) => quiet(() => JSON.parse(text)) ?? stop(`${name} cannot be read`);
const settings = (text) => {
  const c = parsed(text ?? stop(`${CONFIG} is not there: run init`), CONFIG);
  if (!Array.isArray(c.owners) || !c.owners.length || c.owners.some((o) => typeof o !== "string"))
    stop(`${CONFIG} names no owner`);
  if (c.main !== undefined && !BRANCH.test(c.main)) stop(`${CONFIG}: "main" is the name of a branch`);
  if (c.papers !== undefined && !(Array.isArray(c.papers) && c.papers.every((p) => PAPER.test(p))))
    stop(`${CONFIG}: "papers" are files such as decisions/log.csv or decisions/*.csv: a folder or a name first`);
  if (c.checks !== undefined && !(Array.isArray(c.checks) && c.checks.every((n) => typeof n === "string" && n.trim())))
    stop(`${CONFIG}: "checks" are names of checks as GitHub shows them`);
  if (c.checks?.some((n) => [RUN, RESULT].includes(n)))
    stop(`${CONFIG}: "checks" names the gates themselves. Name the application's own: its tests, its build`);
  if (
    c.shared !== undefined &&
    !(/^[0-9a-f]{40}$/.test(c.shared?.from ?? "") && [undefined, true].includes(c.shared.first))
  )
    stop(
      `${CONFIG}: "shared" holds "from", the commit of Hadi it began with, and "first": true in the one application that takes a new version first`,
    );
  if (c.reader !== undefined && !(typeof c.reader === "string" && /^[a-z_][a-z0-9_$]*$/.test(c.reader)))
    stop(`${CONFIG}: "reader" is the name of one role of the database, in small letters`);
  if (EVERYONE.test(c.reader ?? ""))
    stop(
      `${CONFIG}: "reader" is ${c.reader}, which stands for everyone, or may do more than read. Name one role that only reads`,
    );
  return c;
};
const EVERYONE =
  /^(?:pg_.*|public|anon|authenticated|service_role|postgres|root|admin|current_user|current_role|session_user|none)$/i;
/** The run of this check in the workflow, and the result it writes. */
const [RUN, RESULT] = ["gate", "hadi-gate"],
  CHECKS =
    'which checks must have run on the version that is merged, init --checks "tests, build" by the name of the job alone, or --checks no where the application has none';
/** The settings in use here. A change that takes the check out has none: it goes by those of the main version to its end. */
const own = (root) => settings(here(root, CONFIG) ?? read(root, main(root), CONFIG));
/** The settings, or none where there is no file yet. */
const saved = (text) => (text === null ? {} : settings(text));
const BRANCH = /^(?!.*\.\.)\w[\w./-]*$/,
  /** It begins with a folder or a name, so that none takes files of every folder, nor the gates. The owner's yes to it is the rest. */
  PAPER = /^(?!.*\.\.)[\p{L}\d_][\p{L}\d_./ *-]*\.\w+$/u;
/** Each merge into the main version goes straight to the people who use it. */
const releases = (config) => !!(config.main || config.mergeReleases);
/** A file of the working folder, or null. */
const here = (root, path) => quiet(() => readFileSync(join(root, path), "utf8"));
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
  init: "owner go-on merge-releases public main papers checks reader shared",
  review: "by note asks small plan repair",
  plan: "says piece",
  decide: "piece",
  agree: "says",
  withdraw: "why",
  renumber: "",
  back: "",
  check: "base pr",
  merge: "unchecked",
  report: "",
  ci: "",
  hook: "",
};
/** An option as it was given; without `otherwise` it has to be there. */
const need = (options, name, otherwise) => {
  const v = typeof options[name] === "string" && tidy(options[name]);
  if (v) return v;
  return options[name] === undefined && otherwise !== undefined ? otherwise : stop(`--${name} is missing`);
};

/** The commit of Hadi that stands in this folder, or null: in a package, or as the one file in an application, it is not known. */
const ours = (folder) =>
  quiet(() => {
    git(folder, ["ls-files", "--error-unmatch", "hadi-gate-shared.mjs"]);
    return git(folder, ["rev-parse", "HEAD"]).trim();
  });
function init(root, options) {
  const text = here(root, CONFIG),
    had = text === null ? null : settings(text);
  const owners = options.owner ? need(options, "owner").split(/[\s,]+/) : had?.owners;
  if (!owners) stop("--owner is missing: the GitHub name whose yes counts");
  if (owners.some((o) => !/^[a-z\d][\w-]{0,38}$/i.test(o))) stop("--owner is a GitHub name, or several with commas");
  const on = (name, was) => (options[name] === undefined ? !!was : options[name] !== "no");
  /** An option as it was, as it is said now, or `none` after a "no". */
  const kept = (name, was, none, split = (v) => v) =>
    options[name] === undefined ? was : options[name] === "no" ? none : split(need(options, name));
  const live = kept("main", had?.main),
    named = kept("papers", had?.papers, undefined, (v) => v.split(/\s*,\s*/)),
    // "no" says that there are none: that is an answer too. A comma in the brackets of a name does not divide, nor in quotes.
    checks = kept("checks", had?.checks, [], (v) =>
      (v.match(/(?:"[^"]*"|\([^)]*\)|[^,])+/g) ?? [""]).map((c) => c.trim().replace(/^"(.*)"$/, "$1")),
    ),
    branch =
      live ?? (quiet(() => joined(root)) ?? git(root, ["branch", "--show-current"]).trim()).replace(/^origin\//, "");
  const reader = kept("reader", had?.reader),
    self = fileURLToPath(import.meta.url),
    // Kept once for all applications. "first" takes a version of the check at once, the others two days after the yes to it.
    shared =
      options.shared === undefined
        ? had?.shared
        : options.shared !== "no" && {
            ...(options.shared === "first"
              ? { first: true }
              : options.shared !== true && stop('--shared stands alone, or is "first" or "no"')),
            // From a copy of Hadi it is that commit, from the application itself the one that stood there.
            from:
              ours(dirname(self)) ??
              had?.shared?.from ??
              stop("run init from a copy of Hadi's repository: the file that finds the shared check lies there"),
          };
  const config = {
    owners,
    goOn: on("go-on", had?.goOn),
    mergeReleases: on("merge-releases", had?.mergeReleases),
    public: on("public", had?.public),
    ...(live && { main: live }),
    ...(named && { papers: named }),
    ...(checks && { checks }),
    ...(reader && { reader }),
    ...(shared && { shared }),
  };
  const all = `${JSON.stringify(config, null, 2)}\n`;
  settings(all);
  write(root, CONFIG, all);
  // Kept once for all applications, the file here only finds the check. It lies beside this one in Hadi's folder, and not
  // where the check runs from here: then the one in the application stays as it is.
  const from = shared ? join(dirname(self), "hadi-gate-shared.mjs") : self;
  if (existsSync(from) && resolve(from) !== resolve(root, SELF)) copyFileSync(from, join(root, SELF));
  write(
    root,
    FLOW,
    FLOW_TEXT(
      config.public ? "pull_request" : "pull_request_target",
      live ? `'${live}'` : "github.event.repository.default_branch",
    ),
  );
  return [
    `Written: ${GUARD.join(", ")}.`,
    `It works from the merge of this into ${branch} on. A change to one of the three afterwards is read by another like any change and waits for the owner's yes.`,
    `The refusal is a lock only when the repository's rules ask for the check "hadi-gate" from GitHub Actions. Where the plan has no such rule for a private repository, merge with "node ${SELF} merge <number>" and in no other way.`,
    ...(shared &&
    options.shared &&
    !quiet(() => git(dirname(self), ["merge-base", "--is-ancestor", shared.from, "origin/main"]) + "yes")
      ? [
          `This copy of Hadi stands at ${shared.from.slice(0, 7)}, which is not on its main version: fetch it and run init again.`,
        ]
      : []),
    ...(releases(config) && !checks ? [`Still to be said, or "merge" refuses: ${CHECKS}.`] : []),
  ].join("\n");
}

const load = (root, id) => {
  if (!PIECE.test(id)) stop("a piece is like L001");
  const path = `${LINE}/${id}.json`;
  return parsed(here(root, path) ?? stop(`${path} is not there`), path);
};
const ids = (root) =>
  existsSync(join(root, LINE)) ? readdirSync(join(root, LINE)).map(idOf).filter(Boolean).sort() : [];
/** Where a number may be taken already: the branch where work is joined, and the live one. */
const shared = (root) => [...new Set([joined, main].map((of) => quiet(() => of(root))).filter(Boolean))];
/** The next number, over what is here and what is on GitHub, as far as it was fetched. */
const next = (root) => {
  const there = shared(root).flatMap((b) => git(root, ["ls-tree", "-r", "--name-only", b, "--", LINE]).split("\n"));
  // And on every branch of GitHub that was fetched: somebody else may be at work there.
  there.push(...git(root, ["log", "--remotes", "--format=", "--name-only", "--", LINE]).split("\n"));
  const last = Math.max(0, ...[...ids(root), ...there.map(idOf).filter(Boolean)].map((id) => Number(id.slice(1))));
  return `L${String(last + 1).padStart(3, "0")}`;
};
/** The file of this change: the one named, else the one this branch added or went on with. Without one the first step makes it. */
function current(root, options) {
  if (options.piece) return load(root, need(options, "piece"));
  const base = quiet(() => git(root, ["merge-base", joined(root), "HEAD"]).trim()),
    mine = ids(root).filter((id) => {
      const path = `${LINE}/${id}.json`;
      return !base || read(root, base, path)?.trim() !== here(root, path).trim();
    });
  if (mine.length > 1) stop(`this branch went on with ${mine.join(", ")}: say which with --piece`);
  if (mine.length) return load(root, mine[0]);
  return fresh(root);
}
/** A new file. The version of the check before this one has to read it, where an application goes back to that. */
const fresh = (root) => ({
  ...{ piece: next(root), name: git(root, ["branch", "--show-current"]).trim() || "A change" },
  ...{ way: "short", opened: new Date().toISOString(), log: [] },
});
/** What of these paths is not committed yet. */
const unsaved = (root, paths) => git(root, ["status", "--porcelain", "--untracked-files=all", "--", ...paths]).trim();

const WAITS =
  "Waits for the owner's own yes. A comment on the pull request, by hand, with the second line of each. One comment may hold them all:";
const asking = (d) => `  ${d.id} (${KINDS[d.kind]}): ${tidy(d.what)}\n    موافق ${token(d)}`;

/** The papers of the working folder that the steps of a piece stand on. */
const desk = (root) => {
  const names = quiet(() => readdirSync(join(root, "docs"), { recursive: true }), []);
  return new Map(
    names
      .filter((f) => /\.(?:md|json)$/.test(f))
      .map((f) => `docs/${f.replaceAll("\\", "/")}`)
      .map((f) => [f, here(root, f) ?? ""]),
  );
};
/** The step each command writes. */
const STEPS = {
  plan: ({ root, plain, o, data }) => {
    if (unsaved(root, ["docs/tasks"])) stop("commit docs/tasks/ first: the yes is to what is saved");
    const base = quiet(() => papers(root, joined(root)), new Map()),
      old = tasks(base),
      faults = [...tasks(desk(root))].flatMap(([no, t]) => (t.done || old.get(no)?.text === t.text ? [] : unfit(t)));
    if (faults.length) stop(`the plan is not ready for the yes:\n${faults.map((f) => `- ${f}`).join("\n")}`);
    return { do: "yes", station: 6, by: "owner", what: tidy(plain[0]) || data.name, says: need(o, "says") };
  },
  decide: ({ plain, data }) => ({
    id: `${data.piece}-D${replay(data).decisions.length + 1}`,
    kind: plain[0],
    what: tidy(plain[1]) || stop('say what is decided: decide delete "…"'),
  }),
  agree: ({ plain, o }) => ({ id: plain[0], says: need(o, "says") }),
  withdraw: ({ plain, o }) => ({ id: plain[0], why: need(o, "why") }),
};
/** What was told by hand until 25 December 2026. A session that still follows the older text is not stopped by it. */
const RETIRED = {
  new: 'A small change needs no file. For large work: plan "<name>" --says "<the owner\'s yes>"',
  yes: 'For the yes to a drawing: plan "<name>" --says "<the owner\'s yes>"',
  pass: 'For the reading: review <pull request> --by "…" --note "…"',
  task: 'One reading for all that goes out: review <pull request> --by "…" --note "…"',
  start: "The times come from GitHub",
  ask: "The times come from GitHub",
  skip: "The times come from GitHub",
  checklist: "The reader names the owner's asks in the answer",
};
function renumber(root, id) {
  const data = load(root, id ?? ""),
    there = shared(root).map((b) => quiet(() => JSON.parse(read(root, b, `${LINE}/${id}.json`))));
  if (there.some((t) => t?.opened === data.opened)) stop(`${id} is on the main version already: its number stays`);
  const piece = next(root);
  data.was = [...(data.was ?? []), id];
  save(
    root,
    JSON.parse(
      JSON.stringify(data).replaceAll(`"${id}-D`, `"${piece}-D`).replace(`"piece":"${id}"`, `"piece":"${piece}"`),
    ),
  );
  rmSync(join(root, `${LINE}/${id}.json`));
  const own = new RegExp(`\\b${id}\\b`, "g");
  // What this branch wrote for the piece goes with it in the asks, not what stands there for the
  // piece that has the number on the main version.
  const linesIn = (docs) => [...docs].filter(([f]) => f === ASKS),
    theirs = new Set(shared(root).flatMap((b) => linesIn(papers(root, b)).flatMap(([, text]) => text.split("\n"))));
  for (const [path, text] of linesIn(desk(root))) {
    const mine = text.split("\n").map((l) => (theirs.has(l) ? l : l.replace(own, piece)));
    write(root, path, mine.join("\n"));
  }
  return `${id} is ${piece} now. A decision the owner said yes to has a new line, and needs that yes again.`;
}

/** Puts the code of an earlier version here. The papers stay, the record of what was broken among them. */
function takeBack(root, version) {
  const base = main(root);
  if (!version || version.startsWith("-") || !exists(root, `${version}^{commit}`))
    stop("back to which version? It is not here");
  if (git(root, ["status", "--porcelain"]).trim()) stop("commit or put away what is not saved first");
  if (quiet(() => git(root, ["merge-base", "--is-ancestor", base, "HEAD"])) === null)
    stop(`this branch is behind: begin one from ${base}, or merge it in first`);
  const paths = [...codeOf(root, base), ...GUARD.map((f) => `:(exclude)${f}`)],
    clean = earlier(root, base, version, paths);
  git(root, [...["restore", `--source=${version}`, "--staged", "--worktree", "--"], ...paths]);
  return [
    `The code is as it was in ${version}, and the papers as they are now. The data does not go back with it.`,
    clean
      ? "Commit it, then check."
      : `${base} never stood so, or it was taken back from there: the check asks for a piece and a review, as for any change. Open one before you commit it.`,
  ].join("\n");
}
const fetched = (root, ...refs) => git(root, ["fetch", "-q", "--no-tags", "origin", ...refs]);
/** A pull request and what it goes into, here under names of their own. */
const bring = (root, n, pr) =>
  fetched(root, `+refs/pull/${n}/head:refs/hadi/head`, `+refs/heads/${pr.base.ref}:refs/hadi/base`);
/** What GitHub holds about pull requests: the answers of readers, and all else that was written there. */
async function talk(root, prs, config) {
  const pulls = [],
    comments = [];
  let inside = true;
  for (const n of prs) {
    const p = await api(root, "GET", `/repos/${repo(root)}/pulls/${n}`);
    pulls.push(p);
    // In a private repository only those who work in it write.
    inside &&= !!p.base.repo.private;
    comments.push(...(await pages(root, `/repos/${repo(root)}/issues/${n}/comments`)));
  }
  const { all, found, notes } = answered(comments, { owners: config.owners, inside }),
    theirs = new Set(found.map((r) => r.comment));
  return { pulls, all, found, notes, comments: comments.filter((c) => !theirs.has(c)) };
}
/** The reader's answer. It is a comment, so no commit follows it and no test runs a second time for it. */
async function review(root, n, o) {
  const pr = await api(root, "GET", `/repos/${repo(root)}/pulls/${n}`);
  if (pr.state !== "open") stop(`#${n} is ${pr.state}`);
  bring(root, n, pr);
  const text = read(root, "refs/hadi/base", CONFIG),
    config = text === null ? own(root) : settings(text),
    commit = git(root, ["rev-parse", "HEAD"]).trim();
  if (unsaved(root, codeOf(root, "refs/hadi/base")))
    stop("the folder holds changes that are not committed: read what is on the pull request");
  if (quiet(() => git(root, ["merge-base", "--is-ancestor", commit, sha(pr.head.sha)])) === null)
    stop(`${commit.slice(0, 7)} is not in #${n}: push it, or read the branch as it is there`);
  const asks = Object.fromEntries(
      [...need(o, "asks", "").matchAll(/\b(A\d{3,})\b[\s:]*(done|missing)\b/gi)].map(([, no, state]) => [
        no.toUpperCase(),
        state.toLowerCase(),
      ]),
    ),
    small = need(o, "small", null),
    plan = need(o, "plan", null),
    repair = need(o, "repair", null);
  if (o.asks && !Object.keys(asks).length) stop('--asks is such as "A001 done, A002 missing"');
  if (small && plan) stop("--small or --plan, not both");
  const answer = {
      commit,
      by: need(o, "by"),
      note: need(o, "note"),
      asks,
      ...(small && { small }),
      ...(plan && { plan }),
      ...(repair && { repair }),
    },
    judged = check(root, "refs/hadi/base", commit, config),
    { all, found } = await talk(root, [n], config),
    // One that says an ask is missing is written all the same: it is the answer.
    lacks = unsaid([...found, answer], {
      ...judged,
      asks: judged.asks?.([n]) ?? { due: [], later: [] },
      small: judged.small?.length,
      planned: judged.planned?.length,
    }).filter((f) => !/is missing: build it/.test(f));
  const open = repair ? [] : harms(root, "refs/hadi/base", [...all, answer]);
  if (open.length)
    lacks.push(
      `a harm found before is still open, and nothing is changed since: ${open.join("; and: ")}. If the last one was none, say --repair "none: <why>"`,
    );
  if (lacks.length) stop(`the answer is not whole:\n${lacks.map((f) => `- ${f}`).join("\n")}`);
  await api(root, "POST", `/repos/${repo(root)}/issues/${n}/comments`, { body: told(answer) });
  return `Written on #${n}, about ${commit.slice(0, 7)} with ${judged.code} file${judged.code === 1 ? "" : "s"} of code.`;
}
async function run(root, argv) {
  const [command, ...rest] = argv;
  if (Object.hasOwn(RETIRED, command ?? ""))
    return `"${command}" is not needed any more, and nothing was written. ${RETIRED[command]}.`;
  if (!Object.hasOwn(KNOWN, command ?? "")) stop(`the commands are: ${Object.keys(KNOWN).join(", ")}`);
  const { plain, options } = words(rest);
  for (const o of Object.keys(options)) if (!KNOWN[command].split(" ").includes(o)) stop(`${command} has no --${o}`);
  const number = (what) => Number(String(plain[0] ?? "").replace("#", "")) || stop(`${what} which pull request?`);
  if (Object.hasOwn(STEPS, command)) {
    const about = ["agree", "withdraw"].includes(command) && plain[0]?.match(/^(L\d{3,})-D\d+$/)?.[1],
      add = (step) => data.log.push({ at: new Date().toISOString(), ...step });
    let data = about ? load(root, about) : current(root, options);
    if (command === "plan" && replay(data).station !== 6) {
      // A file from before that has other stations ahead of its plan, or behind it, gets one of its own beside it.
      if (WAYS[data.way] || data.log.some((e) => !Object.hasOwn(STEPS, e.do))) data = fresh(root);
      if (!data.log.length) data.name = tidy(plain[0]) || data.name;
      add({ do: "start", station: 6 });
    }
    add({ do: command, ...STEPS[command]({ root, plain, o: options, data }) });
    const after = replay(data);
    save(root, data);
    const path = `${LINE}/${data.piece}.json`;
    if (command === "plan")
      return `The yes to the plan stands in ${path}. Commit it. A later change of this plan says it with review … --plan ${data.piece}.`;
    if (command !== "decide") return `Written in ${path}. Commit it.`;
    const d = after.decisions.at(-1);
    return `Written in ${path}. Commit it. It waits for the owner. ${CHAT.includes(d.kind) ? `Their yes in the conversation is enough: agree ${d.id} --says "<their words>". Or on` : "On"} the pull request, written by hand on the GitHub site, a comment with the second line alone, or the ready link that "check --pr <number>" prints:\n${asking(d)}`;
  }
  if (command === "init") return init(root, options);
  if (command === "review") return review(root, number("review"), options);
  if (command === "renumber") return renumber(root, plain[0]);
  if (command === "back") return takeBack(root, plain[0]);
  if (command === "report") return report(await changes(root, own(root)));
  if (command === "check") {
    const base = need(options, "base", null) ?? main(root);
    if (!exists(root, `${base}^{commit}`)) stop(`${base} is not here: fetch it, or say another with --base`);
    const text = read(root, base, CONFIG);
    if (text === null) return NEW;
    const pr = need(options, "pr", null);
    const {
      faults,
      waiting,
      text: said,
    } = await judge(root, base, "HEAD", settings(text), pr ? [Number(pr) || stop("--pr is a number")] : null);
    process.exitCode = faults.length || waiting.length ? 1 : 0;
    return [
      said,
      ...(waiting.length && !pr ? ["Note: The owner's comments are looked at with --pr <number>."] : []),
      ...(git(root, ["status", "--porcelain"]).trim() ? ["Note: What is not committed was not looked at."] : []),
    ].join("\n");
  }
  if (command === "merge") return merge(root, number("merge"), need(options, "unchecked", null));
  // An application set up with the stop before the first file of code still calls this. There is no step to wait for any more.
  if (command === "hook") return "";
  return ci(root);
}
const NEW = "The gates are new here: they judge from the next change on.";

/** What the page of the release leaves open. An application that cannot be tried apart from its real data releases nothing by itself. */
function unready(text) {
  if (!text?.trim()) return [`${ROAD} is missing: until it is written nothing here is released by itself`];
  const open = text.split("\n").filter(
    (l, i, all) =>
      /<[^>\s][^>]*>/.test(l) ||
      /\|\s*\|\s*$/.test(l) ||
      // A question whose answer does not follow under it.
      (/^\s*-.*[:؟?]\s*$/.test(l) && !/^\s{2,}\S/.test(all[i + 1] ?? "")),
  );
  return open.length
    ? [
        `${ROAD} has ${open.length} line${open.length > 1 ? "s" : ""} with no answer: until each has one nothing here is released by itself`,
      ]
    : [];
}
/** A yes in the title of an issue: `approve L002-D1-3fa9c2 for #7`. */
const PRESSED = /^(?:approve|موافق)((?: L\d+-D\d+-[0-9a-f]{6})+) for #\d+$/i;
const plain = (title) => tidy((title ?? "").replace(MARKS, ""));
const decides = (title) => plain(title).match(DECISION) !== null;
/** The pull requests a title names beside a decision. Without a decision it is an issue like any other. */
const aboutPulls = (title) =>
  decides(title) ? [...plain(title).matchAll(/#(\d{1,9})(?!\d)/g)].map(([, n]) => Number(n)) : [];
const refused = (e, status) => e.message.includes(`answered ${status} to`) || e.message.includes(`HTTP ${status}`);
/**
 * The answers the owner gave through the ready link: it opens a new issue that is filled in, and one press makes it. It says
 * all in its title, since GitHub writes down that a title was changed and not that a text was. A yes has the one form of the
 * link. Any other title of the owner's about a decision is read as a comment with those words, from the day it got them, and
 * stays when the title is changed: others may change it. One that Claude opened is work.
 */
async function pressed(root, prs, since, decisions, owners, seen) {
  const all = new Map(),
    answers = [],
    // What is no answer at all is always said; a press that came to nothing only while something waits.
    notes = [],
    missed = [];
  for (const owner of owners)
    try {
      const of = new URLSearchParams({ creator: owner, state: "all", ...(since && { since }) });
      for (const i of await pages(root, `/repos/${repo(root)}/issues?${of}`)) all.set(i.number, i);
    } catch (e) {
      // A repository without issues holds none. Anything else is no answer, and a refusal may stand there.
      if (refused(e, 422)) notes.push(`GitHub knows no "${owner}", named in ${CONFIG}: nothing is theirs`);
      else if (!refused(e, 410)) throw e;
    }
  // GitHub's list is some seconds behind the event, and ahead of one that is judged late.
  if (seen?.gone) all.delete(seen.number);
  else if (seen) {
    const listed = all.get(seen.number);
    all.set(seen.number, listed?.updated_at > seen.updated_at ? { ...listed, was: seen.was } : seen);
  }
  // A yes is for the pull request it names. A no is for the decision it names, whatever numbers stand beside it. When that one was
  // written anew since, it is for its piece.
  const speaks = (title) => {
    const about = aboutPulls(title),
      ids = title.toUpperCase().match(DECISION) ?? [],
      here = about.some((n) => prs.includes(n));
    if (PRESSED.test(title)) return here;
    const pieceOf = (id) => id.split("-")[0];
    return decisions.some(
      (d) => ids.includes(d.id) || ((here || !about.length) && ids.some((id) => pieceOf(id) === pieceOf(d.id))),
    );
  };
  for (const i of all.values()) {
    const title = plain(i.title),
      codes = title.match(PRESSED)?.[1].trim().split(" "),
      claude = i.performed_via_github_app;
    if (i.pull_request || (!codes && claude)) continue;
    // What it said before may have been a no.
    if (!speaks(title) && i.updated_at === i.created_at && i.was === undefined) continue;
    let events;
    try {
      events = await pages(root, `/repos/${repo(root)}/issues/${i.number}/events`);
    } catch (e) {
      // Taken away since.
      if (!refused(e, 404) && !refused(e, 410)) throw e;
      continue;
    }
    const renames = events.filter((e) => e.event === "renamed"),
      moved = events.some((e) => e.event === "transferred"),
      { user, performed_via_github_app, created_at } = i,
      by = { user, performed_via_github_app, issue: i.number };
    if (codes && speaks(title)) {
      const changed = renames.length || moved || i.was !== undefined;
      answers.push({
        ...{ ...by, created_at, updated_at: changed ? null : created_at },
        body: codes.map((c) => `approve ${c}`).join("\n"),
      });
      if (!codes.some((c) => decisions.some((d) => token(d).toLowerCase() === c.toLowerCase())))
        missed.push(`Issue #${i.number} is no yes to a decision of now: open the link again, as it is printed here`);
    }
    if (claude) continue;
    const titles = [
      [renames[0]?.rename?.from ?? i.was ?? i.title, created_at],
      ...renames.map((e) => [e.rename?.to ?? i.title, e.created_at]),
      // GitHub's list of what happened to it is some seconds behind.
      ...(i.was === undefined ? [] : [[i.title, i.updated_at]]),
    ];
    for (const [words, at] of titles.map(([t, at]) => [plain(t), at ?? i.updated_at ?? created_at])) {
      if (PRESSED.test(words) || !speaks(words)) continue;
      answers.push({ ...by, created_at: at, body: words });
      if (!NO.test(words))
        notes.push(
          `Issue #${i.number} of the owner's names a decision and is no yes${NEARLY.test(words) ? " in the form of the link" : ": it counts as a no from the day it was written"}: "${words}"`,
        );
    }
  }
  return { answers, notes, missed };
}
/** The links that ask for it, so many decisions in one that its title and its address stay short enough. */
function links(root, n, waiting) {
  const at = `${process.env.GITHUB_SERVER_URL ?? "https://github.com"}/${repo(root)}`,
    some = 8;
  return Array.from({ length: Math.ceil(waiting.length / some) }, (_, i) => {
    const part = waiting.slice(i * some, (i + 1) * some),
      words = part.map((d) => `- ${d.id} (${KINDS[d.kind]}): ${tidy(d.what)}`).join("\n"),
      say = (what) =>
        `${at}/issues/new?${new URLSearchParams({
          title: `approve ${part.map(token).join(" ")} for #${n}`,
          body: `${what}\n\n${at}/pull/${n}\n\nTo take it back afterwards, write so as a comment on that pull request. A remark here changes nothing.`,
        })}`;
    // An address that is too long opens nothing.
    return say(words).length < 6000 ? say(words) : say("What it opens is written on the pull request.");
  });
}
/**
 * The whole judgement: the change, whether somebody read it, and the owner's comments on the pull requests it is in. `prs` is
 * null where there is none to ask.
 */
async function judge(root, base, head, config, prs, seen) {
  const change = check(root, base, head, config),
    { wrong, open, decisions, code, moved, back, opened = [], notes: odds, reviewed, behind } = change,
    faults = [...wrong, ...open],
    comments = [],
    // The older way of reviewing said all of it in the file.
    unread = code && !reviewed,
    { pulls, ...said } =
      (unread || decisions.length) && prs?.length
        ? await talk(root, prs, config)
        : { pulls: [], all: [], found: [], notes: [], comments: [] };
  if (behind)
    faults.unshift(
      `the code goes back to ${behind.at}, and the main version went on meanwhile: merge it in here and it passes as a going back`,
    );
  else if (unread && !prs) faults.unshift("whether somebody read it stands on the pull request: check --pr <number>");
  else if (unread) {
    const last = said.found.at(-1);
    odds.push(...said.notes);
    if (!last)
      faults.unshift(
        'nobody has read it: someone who did not build it reads the whole change once, and says so with review <pull request> --by "…" --note "…"',
      );
    else {
      // After the merge its commits are on the pull request alone.
      if (!said.all.every((r) => held(root, r.commit)))
        for (const n of prs) quiet(() => fetched(root, `+refs/pull/${n}/head:refs/hadi/read`));
      const stands = outrun(root, base, head, said);
      faults.unshift(
        ...stands.faults,
        ...unsaid(said.found, {
          ...{ asks: change.asks(prs), planned: change.planned.length, small: change.small.length, line: change.line },
        }),
      );
      odds.push(...stands.notes, `Read by ${last.by}, at ${last.commit.slice(0, 7)}`);
    }
  }
  if (decisions.length) {
    comments.push(...said.comments);
    for (const n of prs ?? [])
      for (const where of [`pulls/${n}/reviews`, `pulls/${n}/comments`])
        comments.push(...(await pages(root, `/repos/${repo(root)}/${where}`)));
  }
  let asks = false,
    asIssue = { notes: [], missed: [] };
  if (decisions.length && prs?.length) {
    // The link is for one that waits, in a repository that takes issues.
    asks = pulls.length === 1 && pulls[0].state === "open" && pulls[0].base.repo.has_issues !== false;
    // Nobody answers about a pull request before it is there.
    const since = pulls.map((p) => p.created_at).sort()[0];
    asIssue = await pressed(root, prs, since, decisions, config.owners, seen);
    comments.push(...asIssue.answers);
  }
  const { waiting, notes } = yeses(comments, decisions, config.owners, change.withdrawn);
  notes.push(...asIssue.notes, ...(waiting.length ? asIssue.missed : []), ...odds);
  const text = [
    ...(faults.length ? ["Not to be merged:", ...faults.map((f) => `- ${tidy(f)}`)] : []),
    ...(waiting.length
      ? [
          WAITS,
          ...waiting.map(asking),
          ...(asks
            ? ["Or one press of the owner's on this page, which is filled in already:", ...links(root, prs[0], waiting)]
            : []),
        ]
      : []),
    ...(!faults.length && !waiting.length
      ? [`Every gate is closed${moved.length ? ` (${moved.join(", ")})` : ""}.${code ? "" : " No code is changed."}`]
      : []),
    ...(code && releases(config)
      ? [
          ...[git(root, ["rev-parse", "--short", base]).trim()].map(
            (v) => `The version to go back to is ${v}: back ${v}.`,
          ),
          ...unready(read(root, head, ROAD)).map((n) => `Note: ${n}.`),
        ]
      : []),
    ...notes.map((n) => `Note: ${tidy(n)}.`),
    ...(!faults.length && !waiting.length && code ? [BLIND] : []),
  ].join("\n");
  return { faults, waiting, back, opened, text, asked: decisions.length > 0 || unread };
}
const BLIND =
  "What this cannot know: whether what is written is true, whether the owner really said yes to the drawing, and whether who read it is someone else than who built it.";
/** A branch on its way: red only for what is wrong already. What is still open is said, and refused before the merge. */
function underway(root, base, head, config) {
  if (quiet(() => git(root, ["merge-base", base, head])) === null)
    return "This branch has nothing in common with the main version: it is not judged.";
  const { wrong, open, notes, decisions, code, reviewed } = check(root, base, head, config),
    { waiting, notes: said } = yeses([], decisions, config.owners),
    list = (all) => all.map((f) => `- ${tidy(f)}`);
  process.exitCode = wrong.length ? 1 : 0;
  return [
    ...(wrong.length ? ["Wrong already:", ...list(wrong)] : ["Nothing is wrong so far."]),
    ...(open.length ? ["Still open before the merge:", ...list(open)] : []),
    ...(code && !reviewed ? ["Whether somebody read it is asked on the pull request."] : []),
    ...(waiting.length ? [`Waits for the owner's yes: ${waiting.map((d) => d.id).join(", ")}`] : []),
    ...[...notes, ...said].map((n) => `Note: ${tidy(n)}.`),
  ].join("\n");
}
/** Brings a pull request and what it goes into here, and judges it by the settings of the main version. */
async function judgePull(root, n, pr, seen) {
  bring(root, n, pr);
  return judge(root, "refs/hadi/base", sha(pr.head.sha), settings(read(root, "refs/hadi/base", CONFIG)), [n], seen);
}
/** The main version by the settings of the main version itself, `text`: a change that names another one is judged by the old. */
const liveOf = (text, otherwise) => saved(text).main ?? otherwise;

/**
 * Merges a pull request that GitHub's own rules would let through, were they there to ask. Into a live branch of its own
 * the commits go as they are: joined into one, the branch they come from would carry them again the next time.
 * `unchecked` is why a change that goes back does not wait for checks that did not run.
 */
async function merge(root, n, unchecked) {
  const at = `/repos/${repo(root)}`,
    pr = await api(root, "GET", `${at}/pulls/${n}`),
    head = sha(pr.head.sha);
  if (pr.state !== "open" || pr.draft) stop(`#${n} is ${pr.draft ? "a draft" : pr.state}`);
  const joined = pr.base.repo.default_branch;
  git(root, ["fetch", "-q", "--no-tags", "origin", `+refs/heads/${joined}:refs/hadi/joined`]);
  const live = liveOf(read(root, "refs/hadi/joined", CONFIG), joined);
  if (pr.base.ref !== live) stop(`#${n} goes into ${pr.base.ref}: the gates stand before ${live}`);
  git(root, ["fetch", "-q", "--no-tags", "origin", `+refs/heads/${live}:refs/hadi/base`]);
  if (read(root, "refs/hadi/base", CONFIG) === null)
    stop(`${live} has no gates yet: this first merge is judged by nobody. Look at it, and merge it on GitHub`);
  const latest = new Map();
  for (const s of await pages(root, `${at}/commits/${head}/statuses`))
    if (!latest.has(s.context)) latest.set(s.context, s);
  const gate = latest.get(RESULT),
    bad = [],
    // What did not run, or not to its end. Nobody looked, and nothing was found.
    unseen = [];
  if (!gate) unseen.push("hadi-gate has not judged this version");
  else if (gate.creator?.login !== "github-actions[bot]")
    bad.push("the result of hadi-gate was not written by GitHub Actions");
  for (const [name, s] of latest)
    if (s.state !== "success")
      // An error of the gates is a fault of the check itself, and it is judged once more here.
      (s.state === (name === RESULT ? "error" : "pending") ? unseen : bad).push(
        `${name}: ${s.state}${s.description ? `, ${s.description}` : ""}`,
      );
  const runs = await pages(root, `${at}/commits/${head}/check-runs`, (x) => x.check_runs);
  // One that was cancelled says nothing when a newer one of the same name ended well. Nor does the run of the gates
  // themselves: a comment cancels it, runs somewhere else, and writes the result that counts here.
  const replaced = (c) =>
    c.conclusion === "cancelled" &&
    (c.name === RUN ||
      runs.some((o) => o.name === c.name && o.app?.id === c.app?.id && o.id > c.id && o.conclusion === "success"));
  for (const c of runs)
    if (replaced(c)) continue;
    else if (c.status !== "completed" || !["success", "neutral", "skipped"].includes(c.conclusion))
      (c.name === RUN || c.status !== "completed" || UNENDED.includes(c.conclusion) ? unseen : bad).push(
        `${c.name}: ${c.conclusion ?? c.status}`,
      );
  // Judged once more: the main version may have moved since, and a result can be written by more than the check.
  const now = await judgePull(root, n, pr);
  if (now.faults.length || now.waiting.length) bad.push(now.text);
  unseen.push(...absent(root, [...runs, ...[...latest].map(([name, s]) => ({ name, conclusion: s.state }))], now.back));
  const back = now.back && !now.back.beside.length;
  if (unchecked && !back)
    bad.push(
      now.back
        ? `--unchecked is for going back alone, and ${now.back.beside.join(", ")} changes beside it`
        : "--unchecked is for a change that goes back to an earlier main version, and for no other",
    );
  if (bad.length || (unseen.length && !unchecked))
    stop(
      [
        `#${n} is not merged:`,
        ...[...bad, ...unseen].map((b) => `- ${b}`),
        ...(back && !bad.length
          ? [
              `It goes back to ${now.back.at}, which ran before. When people are held up, do not wait for these checks: merge ${n} --unchecked "<what is broken>"`,
            ]
          : []),
      ].join("\n"),
    );
  const done = await api(root, "PUT", `${at}/pulls/${n}/merge`, {
    sha: head,
    merge_method: pr.base.ref === joined ? "squash" : "merge",
    ...(unchecked &&
      unseen.length && { commit_message: `Gone back without waiting for the checks: ${tidy(unchecked)}` }),
  });
  if (!done?.merged) stop(`#${n} is not merged: ${done?.message ?? "no answer"}`);
  const without = unchecked
    ? unseen
    : now.back || runs.some((c) => c.name !== RUN) || latest.size > 1
      ? []
      : [
          `none of the application's own checks ran on it${reading(root, "refs/hadi/base", head) ? ", which changes words for people alone" : ""}`,
        ];
  return [
    `#${n} is merged: ${done.sha}`,
    ...(now.opened.length
      ? [
          `Name these to the owner with the release, ${settings(read(root, "refs/hadi/base", CONFIG)).reader} may read them now: ${now.opened.join(", ")}`,
        ]
      : []),
    ...without.map((u) => `Note: merged without this: ${u}.`),
  ].join("\n");
}
/** How a run ends that found nothing, since it did not come to its end. */
const UNENDED = ["cancelled", "timed_out", "startup_failure", "stale"];
/**
 * Whether a change holds words for people and nothing else, so that tests may pass over it. Narrower than what passes without
 * a piece: a .md in a folder of the code may be read by the application, and a list of `--papers` is data.
 */
const WORDS =
  /^(?:[^/]+\.md|(?:docs|\.github|\.claude)\/(?:.+\/)?[^/]+\.md|docs\/line\/L\d+\.json|docs\/(?:.+\/)?[^/]+\.(?:png|jpe?g|webp|gif))$/;
function reading(root, base, head) {
  const files = changed(root, base, head);
  return files.length > 0 && files.every((f) => WORDS.test(f));
}
/** What must have run on the version that is merged and did not: one that never ran is not there to be red. */
function absent(root, ended, back) {
  // The main version of now says which, unless this change says it anew: that has the owner's yes, or was refused.
  const config = settings(read(root, "refs/hadi/base", CONFIG)),
    said = (ref) => quiet(() => settings(read(root, ref, CONFIG)).checks),
    brought = said("refs/hadi/head"),
    before = said(git(root, ["merge-base", "refs/hadi/base", "refs/hadi/head"]).trim()),
    must = brought && String(brought) !== String(before) ? brought : config.checks,
    names = [...new Set(ended.map((c) => c.name))].filter((name) => ![RUN, RESULT].includes(name)),
    lacks = (must ?? []).flatMap((name) => {
      const of = ended.filter((c) => c.name === name);
      if (!of.length) return [`${name}: it never ran on this version`];
      return of.every((c) => ["skipped", "neutral"].includes(c.conclusion))
        ? [`${name}: it was ${of[0].conclusion} on this version, so it looked at nothing`]
        : [];
    });
  const words = reading(root, "refs/hadi/base", "refs/hadi/head");
  if (words) lacks.length = 0;
  if (!must && releases(config)) lacks.push(`it is not said ${CHECKS}`);
  else if (
    !must &&
    !words &&
    !back &&
    !names.some((name) => ended.some((c) => c.name === name && c.conclusion === "success"))
  )
    lacks.push(
      `none of the application's own checks passed on this version. Where it has none, that is said: init --checks no`,
    );
  if (lacks.length) lacks[0] += `. Of the application's own ran: ${names.join(", ") || "none"}`;
  return lacks;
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
    const { before, after, ref } = event,
      name = ref?.replace("refs/heads/", ""),
      // The main version as it was before this push says whether it is the main version, and else the one checked out here.
      own = quiet(() => liveOf(read(root, before, CONFIG), event.repository?.default_branch)),
      branch = own === name ? own : liveOf(here(root, CONFIG), event.repository?.default_branch);
    if (/^0+$/.test(after)) return "The branch was taken away.";
    if (branch && ref !== `refs/heads/${branch}`) {
      const base = `origin/${branch}`,
        text = read(root, base, CONFIG);
      if (text === null) return NEW;
      if (read(root, sha(after), CONFIG) === null)
        return "This branch is older than the gates: it is judged before its merge.";
      return out(underway(root, base, after, settings(text)));
    }
    if (/^0+$/.test(before)) return NEW;
    if (quiet(() => git(root, ["merge-base", "--is-ancestor", sha(before), sha(after)])) === null) {
      process.exitCode = 1;
      return out(
        "The history of the main version was written over: what went in cannot be judged. Look at it by hand.",
      );
    }
    const old = read(root, before, CONFIG);
    if (old === null) return NEW;
    const config = settings(old),
      prs = (await api(root, "GET", `${at}/commits/${after}/pulls`)).map((pr) => pr.number);
    const { faults, waiting, text } = await judge(root, before, after, config, prs);
    const past = faults.length || waiting.length;
    process.exitCode = past ? 1 : 0;
    return out(`${past ? "This reached the main version past the gates.\n\n" : ""}${text}`);
  }
  const issue = process.env.GITHUB_EVENT_NAME === "issues" ? event.issue : undefined;
  if (issue) {
    // Anybody may open an issue in a public repository: only the owner's is looked at, and a wrong one is no failure.
    const owners = quiet(() => own(root).owners);
    if (owners && !owners.some((o) => o.toLowerCase() === issue.user?.login?.toLowerCase()))
      return "This issue is not the owner's.";
    if (event.action === "edited" && !event.changes?.title) return "The title of this issue is as it was.";
  }
  if (!issue) return out(await result(root, Number(event.pull_request?.number ?? event.issue?.number)));
  const seen = {
      ...issue,
      gone: ["deleted", "transferred"].includes(event.action),
      // Known here before GitHub's list of what happened to the issue holds it.
      was: event.changes?.title?.from,
    },
    // A title that names another one now has left the one it named before.
    titles = [event.changes?.title?.from, issue.title],
    about = new Set(titles.flatMap(aboutPulls)),
    // A no may name the decision alone, or other numbers beside it: each that is open is asked whether it is the one.
    no = (title) => decides(title) && !PRESSED.test(plain(title)),
    said = [];
  if (titles.some(no) && !issue.performed_via_github_app)
    for (const pr of await pages(root, `${at}/pulls?state=open`)) about.add(pr.number);
  let fault;
  for (const n of about)
    try {
      said.push(await result(root, n, seen));
    } catch (e) {
      // The others are judged all the same.
      fault = e;
    }
  if (fault) throw fault;
  return out(said.join("\n\n") || "This issue is about no decision.");
}
const pause = () => new Promise((done) => setTimeout(done, Number(process.env.HADI_GATE_PAUSE ?? 3000)));
/** Judges a pull request and writes the result on its version. `seen` is the issue that asked for it, when one did. */
async function result(root, n, seen) {
  if (!n) stop("the event names no pull request");
  const at = `/repos/${repo(root)}`;
  let pr;
  try {
    pr = await api(root, "GET", `${at}/pulls/${n}`);
  } catch (e) {
    if (!seen || !refused(e, 404)) throw e;
    return `This issue names #${n}, and that is no pull request.`;
  }
  if (pr.state !== "open") return `#${n} is ${pr.state}.`;
  // The result belongs to a version, not to a pull request: one that goes elsewhere must not open the way into the main version.
  // Settings that cannot be read are told by the judgement.
  if (pr.base.ref !== quiet(() => liveOf(here(root, CONFIG), pr.base.repo.default_branch), pr.base.ref))
    return `#${n} goes into ${pr.base.ref}: it is judged when it goes into the main version.`;
  const mark = (state, description) =>
    api(root, "POST", `${at}/statuses/${sha(pr.head.sha)}`, {
      state,
      context: RESULT,
      description: tidy(description).slice(0, 140),
      target_url: `${process.env.GITHUB_SERVER_URL ?? "https://github.com"}/${repo(root)}/actions/runs/${process.env.GITHUB_RUN_ID ?? ""}${
        // Which version of the shared check judged: a session that cannot ask Hadi's repository reads it here.
        process.env.HADI_GATE_VERSION ? `#hadi-gate=${process.env.HADI_GATE_VERSION}` : ""
      }`,
    });
  // The file that found the shared check asks which results stand, when this breaks off on another pull request.
  const judged = () => process.env.HADI_GATE_JUDGED && appendFileSync(process.env.HADI_GATE_JUDGED, `${n}\n`);
  try {
    // Two answers may be judged at the same time, and the older run may write last. So each looks again after it wrote.
    let was,
      text = "";
    for (let i = 0; i < 4; i++) {
      // GitHub shows an answer some seconds late. A second look that fails is taken once more before it is a fault.
      if (i) await pause();
      const look = () => judgePull(root, n, pr, seen),
        now = await (i ? look().catch(() => pause().then(look)) : look()),
        { faults, waiting } = now,
        is = faults.length
          ? ["failure", `${faults.length} to put right: ${faults[0]}`]
          : waiting.length
            ? ["pending", `Waits for the owner's yes: ${waiting.map((d) => d.id).join(", ")}`]
            : ["success", "Every gate is closed"];
      text = now.text;
      if (was === String(is)) break;
      await mark(...is);
      was = String(is);
      if (!now.asked) break;
    }
    judged();
    return text;
  } catch (e) {
    await mark("error", "The check itself failed: see its page");
    judged();
    throw e;
  }
}

if (
  (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) ||
  /hadi-gate(\.mjs)?$/.test(process.argv[1] ?? "")
) {
  try {
    const root = git(process.cwd(), ["rev-parse", "--show-toplevel"]).trim(),
      said = await run(root, process.argv.slice(2));
    if (said) console.log(said);
  } catch (e) {
    console.error(e instanceof Stop ? e.message : e);
    // A 2 from the hook keeps a file from being written: only a refusal does that, never a fault of the hook itself.
    process.exitCode = process.argv[2] === "hook" && !(e instanceof Stop) ? 1 : 2;
  }
}
