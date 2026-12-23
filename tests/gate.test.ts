import { execFileSync, spawn } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
// @ts-expect-error a script without types
import { replay, report, token, yeses } from "../bin/hadi-gate.mjs";

const clean: (() => void)[] = [];
afterAll(() => {
  for (const f of clean) f();
});
/** An application is brought to its start once; the tests after it take a copy. */
const started = new Map<string, Promise<string>>();
afterAll(async () => {
  for (const kept of started.values()) rmSync(await kept, { recursive: true, force: true });
});
const TOOL = join(process.cwd(), "bin/hadi-gate.mjs");
const PAPERS = {
  "docs/hadi.md": "# Hadi in Store\n",
  "docs/product.md":
    "# Product: Store\n| No. | A person can | For whom | Rules | Done when | State |\n|---|---|---|---|---|---|\n| P001 | Issue a part | Storekeeper | R001 | A fourth open issue is refused | agreed |\n",
  "docs/system.md":
    "# System: Store\n| No. | Rule | Worked example | Told | State, date |\n|---|---|---|---|---|\n| R001 | Three open issues at most | 3 pass, 4 refused | Return one first | agreed, 2026-01-02 |\n| R002 | Waste is 5 percent | 100 gives 105 | | assumed |\n",
  "docs/design.md": "# Design sheet: Store\n",
  "docs/tests.md": "# Tests\n1. Issue: seen.\n",
};
const TASK = (more = "") =>
  `# T001 · Issue\nState: done. After: none. Feature: P001. Rules: R001${more}. Batch: 1.\n\n## What\nIssue\n\n## Built\nThe page.\n\n## Review\nNothing left.\n`;

/** An application with its main version on a "GitHub" of its own, and the gates in it. */
function app({ init = ["--owner", "the-owner"], plan = true } = {}) {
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
  const run = (args: string[], more: Record<string, string> = {}) =>
    new Promise<{ code: number | null; out: string }>((done) => {
      const p = spawn(process.execPath, [TOOL, ...args], { cwd: root, env: { ...env, ...more } });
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
    const kind = JSON.stringify([init, plan]);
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
  return { root, hub, git, write, save, run, line, publish, branch, start, env };
}
type App = ReturnType<typeof app>;
const BUILD = [
  ["start", "6"],
  ["yes", "6", "--by", "owner", "--says", "agreed"],
  ["pass", "6", "--note", "built"],
  ["start", "7"],
  ["pass", "7", "--note", "ran"],
  ["start", "8"],
];
const REVIEWED = ["pass", "8", "--note", "nothing left"];
/** A batch taken to the end of its review. */
const batch = async (a: App, code: Record<string, string>) => {
  await a.line(["new", "First batch", "--way", "new", "--from", "L001"], ...BUILD);
  a.save(code);
  await a.line(REVIEWED);
  return a.save();
};

describe.concurrent("hadi-gate, before a merge", () => {
  it("lets through a batch whose gates are closed, and papers without code", async () => {
    const a = app();
    await a.start();
    a.branch("papers");
    a.save({ "docs/hadi.md": "# Hadi in Store\nMore.\n" });
    expect(await a.run(["check"])).toMatchObject({ code: 0, out: expect.stringContaining("Every gate is closed") });
    a.git("checkout", "-q", "main");
    a.branch("batch");
    await batch(a, { "src/a.ts": "export const a = 2;\n" });
    expect(await a.run(["check"])).toMatchObject({ code: 0, out: expect.stringContaining("(L002)") });
  }, 60_000);
  it("refuses code that no piece speaks for, and a gate that is open", async () => {
    const a = app();
    await a.start();
    a.branch("b");
    a.save({ "src/a.ts": "export const a = 2;\n" });
    let r = await a.run(["check"]);
    expect(r.code).toBe(1);
    expect(r.out).toContain("no piece");
    await a.line(["new", "Batch", "--way", "new", "--from", "L001"], ["start", "6"]);
    a.save();
    r = await a.run(["check"]);
    expect(r.code).toBe(1);
    expect(r.out).toContain("the plan of station 6 has no yes");
    await a.line(["yes", "6", "--by", "owner", "--says", "agreed"]);
    a.save();
    expect((await a.run(["check"])).out).toContain("station 8 (the review) is open");
  }, 60_000);
  it("refuses a batch whose plan is not whole, or was opened again", async () => {
    const a = app({ plan: false });
    await a.start();
    a.branch("b");
    a.write(PAPERS);
    await a.line(
      ["new", "The plan", "--way", "existing"],
      ["start", "1"],
      ["yes", "1", "--by", "owner", "--says", "x"],
    );
    await a.line(["new", "Batch", "--way", "existing", "--from", "L001"]);
    for (const s of BUILD) await a.line([...s, "--piece", "L002"]);
    a.save({ "src/a.ts": "export const a = 2;\n" });
    await a.line([...REVIEWED, "--piece", "L002"]);
    a.save();
    let r = await a.run(["check"]);
    expect(r.code).toBe(1);
    expect(r.out).toContain("station 3 (the ground) is open");
    for (const n of ["2", "3", "4", "5"]) await a.line(["skip", n, "--why", "not asked for", "--piece", "L001"]);
    a.save();
    expect((await a.run(["check"])).code).toBe(0);
    await a.line(["start", "3", "--why", "a rule was missed", "--piece", "L001"]);
    a.save();
    r = await a.run(["check"]);
    expect(r.code).toBe(1);
    expect(r.out).toContain("of L001 is open again");
  }, 60_000);
  it("refuses code that was changed after its review, and not for a newer main version", async () => {
    const a = app();
    await a.start();
    a.branch("b");
    await batch(a, { "src/a.ts": "export const a = 2;\n" });
    a.git("checkout", "-q", "main");
    a.save({ "docs/other.md": "x\n", "README.md": "x\n" });
    a.publish();
    a.git("checkout", "-q", "b");
    a.git("merge", "-q", "--no-edit", "main");
    expect((await a.run(["check"])).code).toBe(0);
    a.save({ "src/b.ts": "export const b = 1;\n" });
    const r = await a.run(["check"]);
    expect(r.code).toBe(1);
    expect(r.out).toContain("changed after its review");
  }, 60_000);
  it("will not mark a review while code is not committed", async () => {
    const a = app();
    await a.start();
    a.branch("b");
    await a.line(["new", "Batch", "--way", "short"], ["start", "6"], ["pass", "6", "--note", "x"], ["start", "7"]);
    await a.line(["pass", "7", "--note", "x"], ["start", "8"]);
    a.write({ "src/b.ts": "x\n" });
    expect(await a.run(REVIEWED)).toMatchObject({ code: 2, out: expect.stringContaining("commit the code first") });
  }, 60_000);
  it("refuses a log that was written over, and a piece that was taken away", async () => {
    const a = app();
    await a.start();
    a.branch("b");
    const f = join(a.root, "docs/line/L001.json"),
      text = readFileSync(f, "utf8");
    a.save({ "docs/line/L001.json": text.replace('"says": "yes"', '"says": "of course"') });
    expect(await a.run(["check"])).toMatchObject({ code: 1, out: expect.stringContaining("only added to") });
    a.save({ "docs/line/L001.json": text.replace(/"at": "2/, '"at": "1') });
    expect((await a.run(["check"])).code).toBe(1);
    rmSync(f);
    a.save();
    expect(await a.run(["check"])).toMatchObject({ code: 1, out: expect.stringContaining("taken away") });
    a.save({ "docs/line/L001.json": "{" });
    expect(await a.run(["check"])).toMatchObject({ code: 1, out: expect.stringContaining("cannot be read") });
  }, 60_000);
  it("says what the record lacks", async () => {
    const a = app();
    await a.start();
    a.branch("b");
    await batch(a, { "src/a.ts": "export const a = 2;\n" });
    rmSync(join(a.root, "docs/tests.md"));
    a.save({ "docs/product.md": PAPERS["docs/product.md"].replace("A fourth open issue is refused", "") });
    const r = await a.run(["check"]);
    expect(r.code).toBe(1);
    expect(r.out).toContain("docs/tests.md is missing");
    expect(r.out).toContain('P001 has no "done when"');
  }, 60_000);
  it("lets the tasks of a batch through one by one, and holds the next batch until the whole was reviewed", async () => {
    const a = app();
    await a.start();
    a.branch("t1");
    await a.line(["new", "Batch", "--way", "new", "--from", "L001"], ["start", "6"]);
    await a.line(["yes", "6", "--by", "owner", "--says", "agreed"]);
    a.save({ "src/a.ts": "export const a = 2;\n", "docs/tasks/T001-issue.md": TASK(", R002") });
    await a.line(["task", "T001"]);
    a.save();
    expect(await a.run(["check"])).toMatchObject({
      code: 1,
      out: expect.stringContaining("R002, which is only assumed"),
    });
    a.save({ "docs/tasks/T001-issue.md": TASK().replace("Nothing left.", "") });
    expect(await a.run(["check"])).toMatchObject({ code: 1, out: expect.stringContaining('"Review" is empty') });
    a.save({ "docs/tasks/T001-issue.md": TASK() });
    expect((await a.run(["check"])).code).toBe(0);
    a.save({ "src/c.ts": "export const c = 1;\n" });
    expect(await a.run(["check"])).toMatchObject({ code: 1, out: expect.stringContaining("changed after its review") });
    a.git("reset", "-q", "--hard", "HEAD~1");
    a.publish();
    a.git("fetch", "-q");
    // The end of the batch brings no code, and its record is looked at all the same.
    rmSync(join(a.root, "docs/tests.md"));
    await a.line(
      ["pass", "6", "--note", "all in"],
      ["start", "7"],
      ["pass", "7", "--note", "x"],
      ["start", "8"],
      REVIEWED,
    );
    a.save();
    expect(await a.run(["check"])).toMatchObject({ code: 1, out: expect.stringContaining("docs/tests.md is missing") });
    a.git("reset", "-q", "--hard", "origin/main");
    // More code without a task of its own.
    a.save({ "src/a.ts": "export const a = 3;\n" });
    expect((await a.run(["check"])).code).toBe(1);
    a.git("reset", "-q", "--hard", "origin/main");
    await a.line(["new", "Next batch", "--way", "new", "--from", "L001"]);
    for (const s of BUILD) await a.line([...s, "--piece", "L003"]);
    a.save({ "src/b.ts": "export const b = 1;\n" });
    await a.line([...REVIEWED, "--piece", "L003"]);
    a.save();
    expect(await a.run(["check"])).toMatchObject({ code: 1, out: expect.stringContaining("L002 has tasks in use") });
  }, 60_000);
  it("takes the standing rule only where the application says there is one", async () => {
    const a = app();
    await a.start();
    a.branch("b");
    await a.line(["new", "Batch", "--way", "new", "--from", "L001"], ["start", "6"]);
    const yes = ["yes", "6", "--by", "rule", "--says", "went on"];
    expect((await a.run(yes)).code).toBe(2);
    const b = app({ init: ["--owner", "the-owner", "--go-on"] });
    await b.start();
    b.branch("b");
    await b.line(["new", "Batch", "--way", "new", "--from", "L001"], ["start", "6"], yes);
    b.save();
    expect((await b.run(["check"])).out).not.toContain("standing rule");
    // The change cannot give itself the rule: the settings of the main version count.
    a.write({ ".github/hadi-gate.json": '{ "owners": ["the-owner"], "goOn": true }\n' });
    await a.line(yes);
    a.save();
    expect((await a.run(["check"])).out).toContain("a gate was passed by the standing rule");
  }, 60_000);
});

describe("what waits for the owner's own yes", () => {
  it("sees data deleted, permissions, a rule and the check itself in the change", async () => {
    const a = app();
    await a.start();
    a.branch("b");
    a.save({
      "db/001.sql": "alter table parts\n  drop column old_code;\n-- drop table kept;\ncreate policy p on parts;\n",
      "db/002.down.sql": "drop table parts;\n",
      "docs/system.md": PAPERS["docs/system.md"].replace("Three open", "Four open").replace("5 percent", "6 percent"),
      ".github/hadi-gate.json": '{ "owners": ["another"] }\n',
      ".github/workflows/x.yml": "permissions: { statuses: write }\n",
    });
    const { code, out } = await a.run(["check"]);
    expect(code).toBe(1);
    expect(out).toContain("db/001.sql: drop column");
    expect(out).toContain("db/001.sql: create policy");
    expect(out).toContain("R001 was agreed and reads differently");
    expect(out).toContain(".github/hadi-gate.json: the check itself is changed");
    expect(out).toContain("x.yml: it could write the result");
    expect(out).not.toContain("R002");
    expect(out).not.toContain("002.down.sql");
  }, 60_000);

  const d = { id: "L002-D1", kind: "delete", what: "The column old_code" };
  const said = (more = {}) => ({
    body: `موافق ${token(d)}`,
    user: { login: "the-owner" },
    performed_via_github_app: null,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    ...more,
  });
  const open = (...comments: object[]) => yeses(comments, [d], ["The-Owner"]).waiting.length;
  it("counts only a comment the owner wrote by hand", () => {
    expect(open()).toBe(1);
    expect(open(said())).toBe(0);
    expect(open(said({ body: `\u200fموافق \u2066${token(d).toUpperCase()}\u2069\r\nthanks` }))).toBe(0);
    expect(open(said({ body: `Approve ${token(d)}` }))).toBe(0);
    expect(open(said({ user: { login: "someone" } }))).toBe(1);
    expect(open(said({ performed_via_github_app: { slug: "claude" } }))).toBe(1);
    // No word from GitHub on how it was written: it does not count.
    expect(open(said({ performed_via_github_app: undefined }))).toBe(1);
    expect(open(said({ updated_at: "2026-01-02T00:00:00Z" }))).toBe(1);
  });
  it("takes no yes from a sentence, a quote or other words of the decision", () => {
    expect(open(said({ body: "موافق" }))).toBe(1);
    expect(open(said({ body: `موافق على كله ماعدا ${token(d)}` }))).toBe(1);
    expect(open(said({ body: `مش موافق ${token(d)}` }))).toBe(1);
    expect(open(said({ body: `> موافق ${token(d)}` }))).toBe(1);
    expect(open(said({ body: `موافق ${token({ ...d, what: "The table parts" })}` }))).toBe(1);
    expect(open(said({ body: `موافق ${token({ ...d, id: "L002-D2" })}` }))).toBe(1);
  });
  it("a later no takes the yes back", () => {
    expect(open(said(), said({ body: `رفض ${token(d)}` }))).toBe(1);
    expect(open(said({ body: `رفض ${token(d)}` }), said())).toBe(0);
  });
});

/** A GitHub that holds one pull request, for the check to talk to. */
async function hub(state: { comments: object[]; pr: object; statuses: any[]; runs: object[]; merged: object[] }) {
  const server: Server = createServer((q, r) => {
    let body = "";
    q.on("data", (d) => (body += d));
    q.on("end", () => {
      const path = q.url!.split("?")[0]!.replace("/repos/team/store", "");
      const answer = (x: unknown) => r.end(JSON.stringify(x));
      if (q.method === "POST" && path.startsWith("/statuses/"))
        return (state.statuses.unshift({ ...JSON.parse(body), creator: { login: "github-actions[bot]" } }), answer({}));
      if (q.method === "PUT") return (state.merged.push(JSON.parse(body)), answer({ merged: true, sha: "abc" }));
      if (path === "/pulls/7") return answer(state.pr);
      if (path === "/issues/7/comments") {
        const page = Number(new URL(q.url!, "http://x").searchParams.get("page"));
        return answer(state.comments.slice((page - 1) * 100, page * 100));
      }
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
/** An application with an open pull request that drops a column and says so. */
async function asked() {
  const a = app();
  await a.start();
  a.branch("b");
  await a.line(["new", "Batch", "--way", "new", "--from", "L001"]);
  const told = await a.line(["decide", "delete", "The column old_code, copied on the 3rd"]);
  await a.line(...BUILD);
  a.save({ "db/001.sql": "alter table parts drop column old_code;\n" });
  await a.line(REVIEWED);
  const head = a.save();
  a.git("push", "-q", "origin", "HEAD:refs/pull/7/head");
  a.git("checkout", "-q", "main");
  const pr = { state: "open", draft: false, head: { sha: head }, base: { ref: "main" } };
  const state = { comments: [] as object[], pr, statuses: [] as any[], runs: [] as object[], merged: [] as object[] };
  const url = await hub(state);
  const key = { GITHUB_TOKEN: "t", GITHUB_API_URL: url };
  const ci = (name: string, event: object) => {
    const f = join(a.root, "../event.json");
    writeFileSync(f, JSON.stringify(event));
    return a.run(["ci"], { ...key, GITHUB_EVENT_NAME: name, GITHUB_EVENT_PATH: f });
  };
  const yes = {
    body: told.split("\n").at(-2)!.trim(),
    user: { login: "the-owner" },
    performed_via_github_app: null,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  };
  return { a, head, state, key, ci, yes };
}

describe.concurrent("on GitHub", () => {
  it("waits for the owner's comment, takes no other, then lets through and merges that version", async () => {
    const { a, head, state, key, ci, yes } = await asked();
    await ci("pull_request_target", { pull_request: { number: 7 } });
    expect(state.statuses[0]).toMatchObject({ state: "pending", context: "hadi-gate" });
    expect(state.statuses[0].description).toContain("L002-D1");
    expect(await a.run(["merge", "7"], key)).toMatchObject({ code: 2, out: expect.stringContaining("pending") });

    state.comments = [
      ...Array(100).fill({ ...yes, body: "hello" }),
      { ...yes, performed_via_github_app: { slug: "claude" } },
    ];
    const r = await ci("issue_comment", { issue: { number: 7 } });
    expect(r.out).toContain('through the application "claude"');
    expect(state.statuses[0].state).toBe("pending");

    // On the second page.
    state.comments.push(yes);
    await ci("issue_comment", { issue: { number: 7 } });
    expect(state.statuses[0].state).toBe("success");
    state.runs = [{ name: "tests", status: "in_progress", conclusion: null }];
    expect((await a.run(["merge", "7"], key)).code).toBe(2);
    state.runs = [{ name: "tests", status: "completed", conclusion: "failure" }];
    expect((await a.run(["merge", "7"], key)).out).toContain("tests: failure");
    expect(state.merged).toEqual([]);
    state.runs = [{ name: "tests", status: "completed", conclusion: "success" }];
    expect((await a.run(["merge", "7"], key)).code).toBe(0);
    expect(state.merged).toEqual([{ sha: head, merge_method: "squash" }]);
  }, 60_000);
  it("does not merge on a result that something else wrote, or on none", async () => {
    const { a, state, key } = await asked();
    expect((await a.run(["merge", "7"], key)).out).toContain("has not judged");
    state.statuses = [{ context: "hadi-gate", state: "success", creator: { login: "the-owner" } }];
    expect(await a.run(["merge", "7"], key)).toMatchObject({
      code: 2,
      out: expect.stringContaining("not written by GitHub Actions"),
    });
    expect(state.merged).toEqual([]);
  }, 60_000);
  it("tells when something reached the main version past the gates", async () => {
    const { a, head, state, ci, yes } = await asked();
    const before = a.git("rev-parse", "main");
    a.git("merge", "-q", "--squash", head);
    const after = a.save();
    const past = await ci("push", { before, after });
    expect(past.code).toBe(1);
    expect(past.out).toContain("past the gates");
    state.comments = [yes];
    const right = await ci("push", { before, after });
    expect(right.code).toBe(0);
    expect(right.out).toContain("| L002 Batch |");
  }, 60_000);
  it("the check of a change is the one of the main version, and it says when it failed itself", async () => {
    const { a, state, ci } = await asked();
    a.write({ ".github/hadi-gate.json": "{" });
    a.save();
    expect((await ci("pull_request_target", { pull_request: { number: 7 } })).code).toBe(2);
    expect(state.statuses[0].state).toBe("error");
  }, 60_000);
  it("the workflow holds what it needs and runs nothing of the change", async () => {
    const a = app({ plan: false });
    await a.start();
    const flow = () => readFileSync(join(a.root, ".github/workflows/hadi-gate.yml"), "utf8");
    expect(flow()).toContain("pull_request_target:");
    expect(flow()).toContain('branches: ["main"]');
    expect(flow()).toContain('ref: "${{ github.event.repository.default_branch }}"');
    expect(flow()).not.toContain("head");
    await a.line(["init", "--public"]);
    expect(flow()).toContain("  pull_request: ");
    // What was set stays.
    expect(JSON.parse(readFileSync(join(a.root, ".github/hadi-gate.json"), "utf8")).owners).toEqual(["the-owner"]);
  }, 60_000);
});

describe("the measure", () => {
  const at = (day: number, hour = 0) => new Date(Date.UTC(2026, 0, day, hour)).toISOString();
  const piece = {
    piece: "L001",
    name: "Issue",
    way: "short",
    opened: at(1),
    log: [
      { at: at(1), do: "start", station: 6 },
      { at: at(1, 2), do: "ask", station: 6 },
      { at: at(1, 5), do: "pass", station: 6, note: "x" },
      { at: at(1, 5), do: "start", station: 7 },
      { at: at(1, 6), do: "start", station: 6, why: "a figure was wrong" },
      { at: at(1, 7), do: "pass", station: 6, note: "x" },
      { at: at(1, 8), do: "start", station: 7 },
      { at: at(1, 9), do: "pass", station: 7, note: "x" },
      { at: at(1, 9), do: "start", station: 8 },
      { at: at(1, 10), do: "pass", station: 8, note: "x", mark: "m" },
      { at: at(1, 11), do: "start", station: 9 },
      { at: at(1, 12), do: "pass", station: 9, note: "x", back: "v1" },
    ],
  };
  const H = 36e5;
  it("counts the time of each station, the wait apart, and a return once", () => {
    const s = replay(piece);
    expect(s.work).toEqual({ 6: 3 * H, 7: 2 * H, 8: H, 9: H });
    expect(s.wait).toEqual({ 6: 3 * H });
    expect(s.returns.map((r: { to: number }) => r.to)).toEqual([6]);
    expect(s.released).toBe(Date.parse(at(1, 12)));
  });
  it("a station that was gone back from goes on afterwards", () => {
    const s = replay({
      ...piece,
      way: "new",
      log: [1, 2, 3, 4]
        .flatMap((n) => [
          { at: at(1, n), do: "start", station: n },
          ...(n < 4 ? [{ at: at(1, n + 1), do: "yes", station: n, by: "owner", says: "x" }] : []),
        ])
        .concat([
          { at: at(1, 6), do: "start", station: 2, why: "x" } as never,
          { at: at(1, 7), do: "yes", station: 2, by: "owner", says: "x" },
          { at: at(1, 9), do: "yes", station: 4, by: "owner", says: "x" },
        ]),
    });
    expect(s.work).toEqual({ 1: H, 2: 2 * H, 3: H, 4: 4 * H });
    expect(s.open).toBe(null);
  });
  it.each([
    ["a station before the one it stands on", [{ at: at(2), do: "start", station: 7 }]],
    [
      "a time that goes back",
      [
        { at: at(2), do: "start", station: 6 },
        { at: at(1), do: "pass", station: 6, note: "x" },
      ],
    ],
    [
      "a pass without a note",
      [
        { at: at(2), do: "start", station: 6 },
        { at: at(3), do: "pass", station: 6 },
      ],
    ],
    ["the review left out", [{ at: at(2), do: "skip", station: 8, why: "x" }]],
    ["a step that is none", [{ at: at(2), do: "close", station: 6 }]],
  ])("refuses %s", (_, log) => {
    expect(() => replay({ ...piece, log })).toThrow(/line \d of its log/);
  });
  it("counts the faults of the first 30 days, and says when they are not over", async () => {
    const a = app({ plan: false });
    const fault = (no: number, seen: string, of = "L001") => ({
      [`docs/line/L00${no}.json`]: JSON.stringify({
        piece: `L00${no}`,
        name: "f",
        way: "short",
        fault: of,
        seen,
        opened: at(28),
        log: [],
      }),
    });
    a.save({
      "docs/line/L001.json": JSON.stringify(piece),
      ...fault(2, "2026-01-01"),
      ...fault(3, "2026-01-20"),
      ...fault(4, "2026-02-15"),
      ...fault(5, "2026-01-20", "none"),
      ...fault(6, "2025-12-30"),
    });
    const early = report(a.root, "HEAD", {}, Date.UTC(2026, 0, 25)),
      late = report(a.root, "HEAD", {}, Date.UTC(2026, 5, 1));
    expect(early).toContain("| 2026-01-01 | 2 so far, day 24 of 30 |");
    expect(late).toContain(
      "| L001 Issue | short | 6: 3h 0m (+3h 0m), 7: 2h 0m, 8: 1h 0m, 9: 1h 0m | 1 (to 6) | 2026-01-01 | 2 |",
    );
    expect(late).toContain("belong to no piece of the line: 1");
  });
  it("takes the merge as the release where each merge goes out", async () => {
    const a = app({ plan: false });
    a.save({ "docs/line/L001.json": JSON.stringify({ ...piece, log: piece.log.slice(0, 9) }) });
    a.save({ "docs/line/L001.json": JSON.stringify({ ...piece, log: piece.log.slice(0, 10) }) });
    const today = new Date().toISOString().slice(0, 10);
    expect(report(a.root, "HEAD", {})).toContain("| not yet |");
    expect(report(a.root, "HEAD", { mergeReleases: true })).toContain(`| ${today} | 0 so far, day 1 of 30 |`);
  });
});
