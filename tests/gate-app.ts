// An application in a folder of its own with hadi-gate in it, for the tests of hadi-gate.
import { execFileSync, spawn } from "node:child_process";
import { createServer, type Server } from "node:http";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterAll, expect } from "vitest";
// @ts-expect-error a script without types
import { codeMark, told } from "../bin/hadi-gate.mjs";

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
/** The file of a task, whole unless it says otherwise. */
export const task = (no: string, { state = "done", rules = "R001", checked = "ok: another conversation" } = {}) => ({
  [`docs/tasks/${no}-issue.md`]: `# ${no} · Issue\nState: ${state}. Rules: ${rules}. Batch: 1.\n\n## Done when\nA fourth is refused.\n\n## Test\na fourth is refused\n\n## Checked by\n${checked}\n`,
});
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
      write(older("L001", [1, 2, 3, 4, 5].flatMap(planning), { name: "The plan" }));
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
/** A file of docs/line as it was written until 25 December 2026, when each step stood there. */
export const older = (piece: string, steps: object[], more = {}) => {
  const at = new Date().toISOString(),
    log = steps.map((x) => ({ at, ...x }));
  return {
    [`docs/line/${piece}.json`]: `${JSON.stringify({ piece, name: "Batch", way: "new", opened: at, ...more, log }, null, 2)}\n`,
  };
};
export const planning = (station: number) => [
  { do: "start", station },
  { do: "yes", station, by: "owner", says: "yes" },
];
export const AGREED = { do: "yes", station: 6, by: "owner", says: "agreed", sheet: 3, tasks: ["T001"] };
/** Goes on with such a file, or opens it. */
export const goOn = (a: App, piece: string, steps: object[], more = {}) => {
  const file = join(a.root, `docs/line/${piece}.json`);
  if (!existsSync(file)) return a.save(older(piece, steps, more));
  const data = JSON.parse(readFileSync(file, "utf8")),
    at = new Date().toISOString();
  data.log.push(...steps.map((x) => ({ at, ...x })));
  return a.save({ [`docs/line/${piece}.json`]: `${JSON.stringify(data, null, 2)}\n` });
};
/** The review as it was written then, for the code that is here. */
export const passed = (a: App, base = "origin/main") => ({
  ...{ do: "pass", station: 8, note: "nothing left", mark: codeMark(a.root, base, "HEAD") },
});
/** Code with its plan agreed and reviewed that way, in a file that no question to GitHub is needed for. */
export const batch = (a: App, files: Record<string, string>, piece = "L002", base = "origin/main") => {
  a.save(files);
  return goOn(a, piece, [AGREED, { do: "start", station: 8 }, passed(a, base)]);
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
/** The answer of a reader, as the program writes it. */
export const answer = (commit: string, more = {}): string =>
  told({ commit, by: "a reader", note: "Read whole, nothing left", asks: {}, small: "one column", ...more });
/** A comment as Claude's work comes to GitHub. */
export const written = (body: string, more = {}) => {
  const at = new Date().toISOString();
  return {
    ...{ body, user: { login: "the-owner" }, author_association: "OWNER", created_at: at, updated_at: at },
    ...{ performed_via_github_app: { slug: "claude" }, ...more },
  };
};
/** A GitHub that holds one pull request, for the check to talk to. */
export type Hub = {
  /** What readers answered through the program. */
  read: object[];
  comments: object[];
  reviews: object[];
  pr: object;
  statuses: any[];
  runs: object[];
  merged: object[];
  issues?: any[];
  closed: object[];
  commits: object[];
  onStatus?: () => void;
};
export async function hub(state: Hub) {
  const server: Server = createServer((q, r) => {
    let body = "";
    q.on("data", (d) => (body += d));
    q.on("end", () => {
      const path = q.url!.split("?")[0]!.replace("/repos/team/store", "");
      const answer = (x: unknown) => r.end(JSON.stringify(x));
      if (q.method === "POST" && path.startsWith("/statuses/")) {
        state.statuses.unshift({ ...JSON.parse(body), creator: { login: "github-actions[bot]" } });
        state.onStatus?.();
        return answer({});
      }
      if (q.method === "PUT") return (state.merged.push(JSON.parse(body)), answer({ merged: true, sha: "abc" }));
      if (path === "/pulls/7") return answer(state.pr);
      if (path === "/issues/7/comments") {
        const page = Number(new URL(q.url!, "http://x").searchParams.get("page"));
        if (q.method === "POST") return (state.read.push(written(JSON.parse(body).body)), answer({}));
        return answer([...state.read, ...state.comments].slice((page - 1) * 100, page * 100));
      }
      if (path === "/pulls/7/commits") return answer(state.commits);
      if (path === "/pulls" && q.url!.includes("state=closed")) return answer(state.closed);
      if (path === "/issues") {
        const by = new URL(q.url!, "http://x").searchParams.get("creator");
        if (by === "nobody-now") return ((r.statusCode = 422), answer({}));
        return answer((state.issues ?? []).filter((i) => i.user.login === by));
      }
      const events = path.match(/^\/issues\/(\d+)\/events$/)?.[1];
      const fails = { "/pulls/3": 502, "/issues/13/events": 410 }[path];
      if (fails) return ((r.statusCode = fails), answer({}));
      if (events) return answer(state.issues!.find((i) => i.number === Number(events)).events);
      if (/^\/pulls\/7\/(?:reviews|comments)$/.test(path)) return answer(path.endsWith("reviews") ? state.reviews : []);
      if (path.endsWith("/pulls")) return answer([{ number: 7 }]);
      if (path.endsWith("/statuses")) return answer(state.statuses);
      if (path.endsWith("/check-runs")) return answer({ check_runs: state.runs });
      r.statusCode = 404;
      answer({});
    });
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  clean.push(() => server.close());
  return `http://127.0.0.1:${(server.address() as { port: number }).port}`;
}
/** A check as GitHub keeps it. */
export const run = (id: number, name: string, conclusion: string | null) => ({
  id,
  name,
  conclusion,
  status: conclusion ? "completed" : "in_progress",
});
/** An application with an open pull request that drops a column and says so. */
export async function asked(more: string[] = [], files: Record<string, string> = {}) {
  const a = app({ init: ["--owner", "the-owner", ...more] });
  await a.start();
  a.git("push", "-q", "origin", "main:live");
  a.branch("b");
  const told = await a.line(["decide", "delete", "drop column parts.old_code, copied on the 3rd"]);
  const head = a.save({ "db/001.sql": "alter table parts drop column old_code;\n", ...files, ...task("T001") });
  a.git("push", "-q", "origin", "HEAD:refs/pull/7/head");
  a.git("checkout", "-q", "main");
  const pr = {
    state: "open",
    draft: false,
    head: { sha: head },
    base: { ref: "main", repo: { default_branch: "main" } },
    created_at: "2025-12-31T00:00:00Z",
  };
  const state = {
    read: [written(answer(head))] as object[],
    comments: [] as object[],
    reviews: [] as object[],
    pr,
    statuses: [] as any[],
    runs: [] as object[],
    merged: [] as object[],
    closed: [] as object[],
    commits: [] as object[],
    issues: [] as any[],
    onStatus: undefined as (() => void) | undefined,
  };
  const url = await hub(state);
  const key = { GITHUB_ACTIONS: "true", GITHUB_TOKEN: "t", GITHUB_API_URL: url };
  const yes = comment(told.trim().split("\n").at(-1)!.trim());
  return { a, head, state, key, ci: (name: string, event: object) => ci(a, name, event, key), yes };
}
