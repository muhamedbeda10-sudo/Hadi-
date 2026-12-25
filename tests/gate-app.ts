// An application in a folder of its own with hadi-gate in it, for the tests of hadi-gate.
import { execFileSync, spawn } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterAll, expect } from "vitest";

export const clean: (() => void)[] = [];
afterAll(() => {
  for (const f of clean) f();
});
/** An application is brought to its start once; the tests after it take a copy. */
const started = new Map<string, Promise<string>>();
afterAll(async () => {
  for (const kept of started.values()) rmSync(await kept, { recursive: true, force: true });
});
const TOOL = join(process.cwd(), "bin/hadi-gate.mjs");
export const PAPERS = {
  "docs/hadi.md": "# Hadi in Store\n",
  "docs/product.md":
    "# Product: Store\n| No. | A person can | For whom | Rules | Done when | State |\n|---|---|---|---|---|---|\n| P001 | Issue a part | Storekeeper | R001 | A fourth open issue is refused | agreed |\n",
  "docs/system.md":
    "# System: Store\n| No. | Rule | Worked example | Told | State, date |\n|---|---|---|---|---|\n| R001 | Three open issues at most | 3 pass, 4 refused | Return one first | agreed, 2026-01-02 |\n| R002 | Waste is 5 percent | 100 gives 105 | | assumed |\n",
  "docs/asks.md":
    "# Asks\n| No. | Asked | Date | Lands in |\n|---|---|---|---|\n| A001 | Issue without paper | 2026-01-01 | P001 |\n",
  "docs/design.md": "# Design sheet: Store\n",
  "docs/tests.md": "# Tests\n1. Issue: seen.\n",
};
type Task = {
  state?: string;
  after?: string;
  feature?: string;
  rules?: string;
  batch?: number;
  until?: string;
  test?: string;
  checked?: string;
  review?: string;
};
/** The file of a task, whole unless it says otherwise. */
export const task = (no: string, more: Task = {}) => {
  const t = {
    state: "done",
    after: "none",
    feature: "P001",
    rules: "R001",
    batch: 1,
    until: "- A fourth is refused.",
    test: "- a fourth is refused",
    checked: "ok: another conversation, 2026-01-02",
    review: "Nothing left.",
    ...more,
  };
  return {
    [`docs/tasks/${no}-issue.md`]: `# ${no} · Issue\nState: ${t.state}. After: ${t.after}. Feature: ${t.feature}. Rules: ${t.rules}. Batch: ${t.batch}.\n\n## What\nIssue\n\n## Done when\n${t.until}\n\n## Test\n${t.test}\n\n## Checked by\n${t.checked}\n\n## Built\nThe page.\n\n## Review\n${t.review}\n`,
  };
};
/** A file of code by its number. */
export const code = (n: number) => ({ [`src/t${n}.ts`]: `export const t${n} = ${n};\n` });
/** An application with its main version on a "GitHub" of its own, and the gates in it. */
export function app({ init = ["--owner", "the-owner"], plan = true, hadi = TOOL } = {}) {
  const home = mkdtempSync(join(tmpdir(), "hadi gate "));
  clean.push(() => rmSync(home, { recursive: true, force: true }));
  const root = join(home, "app"),
    hub = join(home, "hub.git");
  const env: Record<string, string> = {
    PATH: process.env.PATH!,
    HOME: home,
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_AUTHOR_NAME: "a",
    GIT_AUTHOR_EMAIL: "a@example.com",
    GIT_COMMITTER_NAME: "a",
    GIT_COMMITTER_EMAIL: "a@example.com",
    GITHUB_REPOSITORY: "team/store",
  };
  const git = (...args: string[]) =>
    execFileSync("git", args, { cwd: root, encoding: "utf8", env, stdio: "pipe" }).trim();
  mkdirSync(root);
  execFileSync("git", ["init", "-q", "--bare", "-b", "main", hub], { env });
  git("init", "-q", "-b", "main");
  git("remote", "add", "origin", hub);
  const write = (files: Record<string, string>) => {
    for (const [f, text] of Object.entries(files)) {
      mkdirSync(dirname(join(root, f)), { recursive: true });
      writeFileSync(join(root, f), text);
    }
  };
  const save = (files: Record<string, string> = {}) => {
    write(files);
    git("add", "-A");
    git("commit", "-qm", "change", "--allow-empty");
    return git("rev-parse", "HEAD");
  };
  const run = (args: string[], more: Record<string, string> = {}, input = "", tool = hadi) =>
    new Promise<{ code: number | null; out: string }>((done) => {
      const p = spawn(process.execPath, [tool, ...args], { cwd: root, env: { ...env, ...more } });
      p.stdin.end(input);
      let out = "";
      p.stdout.on("data", (d) => (out += d));
      p.stderr.on("data", (d) => (out += d));
      p.on("close", (code) => done({ code, out }));
    });
  /** Runs steps that must all go well. */
  const line = async (...steps: string[][]) => {
    let out = "";
    for (const s of steps) {
      const r = await run(s);
      if (r.code) throw new Error(`${s.join(" ")}: ${r.out}`);
      out = r.out;
    }
    return out;
  };
  const publish = () => git("push", "-q", "origin", "HEAD:main");
  const branch = (name: string) => git("checkout", "-q", "-b", name);
  const start = async () => {
    const kind = JSON.stringify([init, plan, hadi]);
    const kept = started.get(kind);
    if (!kept) return started.set(kind, first()).get(kind);
    cpSync(await kept, home, { recursive: true });
    git("remote", "set-url", "origin", hub);
  };
  const first = async () => {
    save({ "src/a.ts": "export const a = 1;\n" });
    publish();
    git("fetch", "-q");
    await line(["init", ...init]);
    if (plan) {
      write(PAPERS);
      await line(["new", "The plan", "--way", "new"]);
      for (const n of ["1", "2", "3", "4", "5"])
        await line(["start", n], ["ask", n], ["yes", n, "--by", "owner", "--says", "yes"]);
    }
    save();
    publish();
    const kept = mkdtempSync(join(tmpdir(), "hadi gate kept "));
    cpSync(home, kept, { recursive: true });
    return kept;
  };
  /** The check refuses, and says each of these. */
  const refused = async (...says: string[]) => {
    const { code, out } = await run(["check"]);
    for (const say of says) expect(out).toContain(say);
    expect(code).toBe(1);
  };
  const passes = async () => expect(await run(["check"])).toMatchObject({ code: 0 });
  /** Another branch reaches the main version, and this one knows of it. */
  const land = (name: string) => {
    git("push", "-q", "origin", `${name}:main`);
    git("fetch", "-q");
  };
  return { root, git, write, save, run, line, publish, branch, start, refused, passes, land };
}
export type App = ReturnType<typeof app>;
/** A comment the owner wrote by hand. */
export const comment = (body: string, more = {}) => ({
  body,
  user: { login: "the-owner" },
  performed_via_github_app: null,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
  ...more,
});
/** The steps of a short change up to its review. */
export const SHORT = [
  ["start", "6"],
  ["pass", "6", "--note", "built"],
  ["start", "7"],
  ["pass", "7", "--note", "ran"],
  ["start", "8"],
];
export const REVIEWED = ["pass", "8", "--note", "nothing left"];
export const YES = ["yes", "6", "--by", "owner", "--says", "agreed"];
/** Opens a batch and its build. */
export const opened = (a: App, piece = "L002") =>
  a.line(["new", "Batch", "--way", "new", "--from", "L001"], ["start", "6", "--piece", piece]);
/** Opens a batch with its tasks and gets the yes to them. */
export const planned = async (a: App, files: Record<string, string>, piece = "L002") => {
  await opened(a, piece);
  a.save(files);
  await sheet(a, Object.keys(files)[0]!.match(/T\d+/)![0], piece);
  await a.line([...YES, "--piece", piece]);
  return a.save();
};
/** Writes a column of the checklist in the rows chosen by their number and by what stands in the box. */
export const cells = (
  a: App,
  column: number,
  text: string,
  piece: string,
  kept: (no: string, was: string) => boolean,
) => {
  const file = join(a.root, `docs/checks/${piece}.md`);
  const rows = readFileSync(file, "utf8")
    .split("\n")
    .map((l) => {
      const all = l.split("|");
      if (/^\| [A-Z]\d+ /.test(l) && kept(all[1]!.trim(), all[column + 1]!.trim())) all[column + 1] = ` ${text} `;
      return all.join("|");
    });
  writeFileSync(file, rows.join("\n"));
};
export const row = (a: App, no: string, column: number, text: string, piece = "L002") =>
  cells(a, column, text, piece, (n) => n === no);
/** Fills a column where it is empty, in a commit of its own. */
export const fill = (a: App, column: number, text: string, piece = "L002", only = /./) => {
  cells(a, column, text, piece, (no, was) => only.test(no) && !was);
  return a.save();
};
/** The checklist of a piece as the yes to its plan asks for it. */
export const sheet = async (a: App, plan = "T001", piece = "L002") => {
  await a.line(["checklist", "--piece", piece]);
  cells(a, 2, "not needed: no page, nothing old", piece, (no, was) => /^(?:D3|C1[01])$/.test(no) && !was);
  fill(a, 2, plan, piece);
};
export const PROOF = '`docs/tests.md` "Issue: seen"';
export const SEEN = "8 rows at 1280×720";
/** The end of a batch whose tasks are all in. */
export const closing = async (a: App, piece = "L002") => {
  const say = (...steps: string[][]) => a.line(...steps.map((s) => [...s, "--piece", piece]));
  await say(...SHORT.slice(1, 3));
  fill(a, 3, PROOF, piece, /^[^S]/);
  fill(a, 3, SEEN, piece);
  await say(...SHORT.slice(3));
  fill(a, 4, PROOF, piece, /^[^S]/);
  fill(a, 4, SEEN, piece);
  fill(a, 5, "told: shown and agreed", piece, /^A/);
  await say(REVIEWED);
  return a.save();
};
/** A batch of one task taken to the end of its review. */
export const batch = async (a: App, code: Record<string, string>, no = "T001", piece = "L002") => {
  await planned(a, task(no, { state: "planned" }), piece);
  a.save({ ...code, ...task(no) });
  await a.line(["task", no, "--piece", piece]);
  return closing(a, piece);
};
/** Runs the check as GitHub Actions does on an event. */
export const ci = (a: App, name: string, event: object, more: Record<string, string> = {}) => {
  const f = join(a.root, "../event.json");
  writeFileSync(f, JSON.stringify(event));
  // No test reaches the real GitHub: nothing answers on this port, unless a stand-in is named.
  const env = {
    GITHUB_ACTIONS: "true",
    GITHUB_TOKEN: "t",
    GITHUB_API_URL: "http://127.0.0.1:1",
    GITHUB_EVENT_NAME: name,
    GITHUB_EVENT_PATH: f,
    HADI_GATE_PAUSE: "0",
  };
  return a.run(["ci"], { ...env, ...more });
};
