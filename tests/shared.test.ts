import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error a script without types
import { chosen } from "../bin/hadi-gate-shared.mjs";
import { app, type App } from "./gate-app";

/** Hadi's repository as git gives it: this version and three after it on the main version, and one on somebody's own copy. */
const store = mkdtempSync(join(tmpdir(), "hadi store ")),
  repo = join(store, "muhamedbeda10-sudo/Hadi-.git"),
  FILES = {
    A: readFileSync("bin/hadi-gate.mjs", "utf8"),
    B: '#!/usr/bin/env node\nconsole.log("version B", process.argv.slice(2).join(" ")); process.exitCode = 3',
    // It wrote the result of #7, and broke off on the next one.
    BROKEN:
      '#!/usr/bin/env node\n(await import("node:fs")).writeFileSync(process.env.HADI_GATE_JUDGED, "7\\n"); process.exitCode = 2',
    UNABLE: '#!/usr/bin/env node\nimport { nothing } from "node:fs";\nnothing();',
    FORK: '#!/usr/bin/env node\nconsole.log("somebody\'s own copy")',
  };
// One made here: the checkout of the tests may hold its last commit alone.
const folder = join(store, "copy");
cpSync("bin", join(folder, "bin"), { recursive: true });
const git = (...args: string[]) =>
  execFileSync("git", ["-c", "user.name=a", "-c", "user.email=a@example.com", "-c", "commit.gpgsign=false", ...args], {
    ...{ cwd: folder, encoding: "utf8", stdio: "pipe" },
  }).trim();
git("init", "-q", "-b", "main");
git("add", "-A");
git("commit", "-qm", "Hadi");
const HEAD = git("rev-parse", "HEAD");
git("clone", "-q", "--bare", folder, repo);
git("-C", repo, "config", "uploadpack.allowFilter", "true");
const inHadi = (args: string[], input = "") =>
    execFileSync("git", ["-C", repo, "-c", "user.name=a", "-c", "user.email=a@example.com", ...args], {
      ...{ encoding: "utf8", input, stdio: "pipe" },
    }).trim(),
  /** A commit after another, with this check in it. */
  commit = (parent: string, text: string) => {
    const blob = inHadi(["hash-object", "-w", "--stdin"], text),
      bin = inHadi(["mktree"], `100644 blob ${blob}\thadi-gate.mjs\n`);
    return inHadi(["commit-tree", inHadi(["mktree"], `040000 tree ${bin}\tbin\n`), "-p", parent, "-m", "x"]);
  };
const A = commit("HEAD", FILES.A),
  B = commit(A, FILES.B),
  UNABLE = commit(B, FILES.UNABLE),
  BROKEN = commit(UNABLE, FILES.BROKEN),
  FORK = commit(A, FILES.FORK);
inHadi(["update-ref", "refs/heads/main", BROKEN]);
inHadi(["update-ref", "refs/heads/fork", FORK]);
afterAll(() => rmSync(store, { recursive: true, force: true }));

const HOUR = 3600_000,
  ago = (hours: number) => new Date(Date.now() - hours * HOUR).toISOString();
let number = 0;
/** What the owner opened by hand in Hadi's repository, so many hours ago. */
const said = (title: string, hours = 100, more = {}) => ({
  ...{ user: { login: "the-owner" }, performed_via_github_app: null, number: ++number, title },
  ...{ created_at: ago(hours), updated_at: "since", events: [] as object[], ...more },
});
const yes = (commit: string, hours = 100, more = {}) => said(`approve hadi-gate ${commit}`, hours, more),
  no = (commit: string, hours = 100, more = {}) => said(`refuse hadi-gate ${commit}`, hours, more);

const renamed = (from: string) => ({ events: [{ event: "renamed", rename: { from, to: "x" } }] });

describe("which version of the shared check runs", () => {
  /** The issues as the owner made them, one after the other. */
  const runs = async (issues: ReturnType<typeof said>[], first = false) => {
    const list = [...issues].sort((a, b) => b.number - a.number),
      madeWith = (i: any) => i.events[0]?.rename.from ?? i.title;
    const { commit, soon } = await chosen(list, ["The-Owner"], first, Date.now(), madeWith);
    return commit ?? soon;
  };
  it("is the newest one with the owner's yes, two days later everywhere but in the first application", async () => {
    expect(await runs([])).toBeUndefined();
    expect(await runs([yes(A)])).toBe(A);
    expect(await runs([yes(A), yes(B, 1)])).toBe(A);
    expect(await runs([yes(A), yes(B, 1)], true)).toBe(B);
    expect(await runs([yes(A), yes(B, 49)])).toBe(B);
    // Not one that is old enough: it is said when it comes.
    expect(await runs([yes(B, 47)])).toMatch(/^[0-9a-f]{7} has the owner's yes and runs here from 20\d\d-.* UTC on$/);
    // No word shortens the two days, and a yes that is said again does not begin them anew.
    expect(await runs([yes(A), yes(`${B} now`, 1)], true)).toBe(A);
    expect(await runs([yes(A), yes(B, 49), yes(B, 1)])).toBe(B);
  });
  it("goes back with one press, and forward again only after a new yes and its two days", async () => {
    const given = [yes(A), yes(B), no(B, 5)];
    expect(await runs(given)).toBe(A);
    expect(await runs(given, true)).toBe(A);
    const again = [...given, yes(B, 1)];
    expect(await runs(again)).toBe(A);
    expect(await runs(again, true)).toBe(B);
    expect(await runs([yes(A), said(`رفض hadi-gate ${A}`)])).toBeUndefined();
    // A no is understood by the first letters, a yes is not.
    for (const words of [B.slice(0, 7), `${B}.`, `${B} it judges wrongly`])
      expect(await runs([yes(A), yes(B), no(words, 5)])).toBe(A);
    expect(await runs([yes(A), yes(B), no("the last one", 5)])).toBe(B);
    for (const words of [
      ...["refused hadi-gate X", "reject hadi-gate X", "no hadi-gate X", "لا hadi-gate X", "مش موافق hadi-gate X"],
      ...["stop hadi-gate X", "refuse approve hadi-gate X", "\u200fرفض hadi-gate X", "refuse  hadi-gate  X"],
      ...["refuse hadi-gate: X", "refuse hadi-gate #X", "refuse hadi-gate commit X", "approve hadi-gate X no more"],
    ])
      expect([words, await runs([yes(A), yes(B), said(words.replace("X", B), 5)])]).toEqual([words, A]);
    expect(await runs([yes(A), yes(B), said(`refuse hadi-gate ${B} and the one of 20261224`, 5)])).toBe(A);
    expect(await runs([yes(A), yes(B), said(`refuse hadi-gate ${A} and ${B}`, 5)])).toBeUndefined();
    for (const words of [
      ...[`refuse hadi-gate ${B}, go back to ${A}`, `go back to ${A}, refuse hadi-gate ${B}`],
      ...[
        `Go back to the version before hadi-gate ${B}`,
        `hadi-gate ارجع عن ${B}`,
        `refuse hadi-gate ${B}, rollback to ${A}`,
      ],
    ])
      expect([words, await runs([yes(A), yes(B), said(words, 5)])]).toEqual([words, A]);
    // A yes that missed its form, and an issue about something else, take nothing back.
    for (const words of [`approve hadi-gate ${B.slice(0, 9)}`, `approve hadi-gate: ${B}.`, `Colour of ${B}`])
      expect([words, await runs([yes(A), yes(B), said(words, 5)])]).toEqual([words, B]);
  });
  it("counts nothing that came through Claude, from another, in a sentence or with a part of the number", async () => {
    const claude = { performed_via_github_app: { slug: "claude" } };
    for (const i of [
      yes(B, 100, claude),
      yes(B, 100, { performed_via_github_app: undefined }),
      yes(B, 100, { user: { login: "someone" } }),
      yes(B, 100, { pull_request: {} }),
      said(`I approve hadi-gate ${B}`),
      said(`approve hadi-gate ${B} when it is ready`),
      yes(B.slice(0, 12)),
      // Nor does another bring an older check back.
      no(A, 1, claude),
    ])
      expect([i.title, await runs([{ ...yes(A), number: 0 }, i], true)]).toEqual([i.title, A]);
  });
  it("goes by the title an issue was made with: who changes it gives no yes and takes no answer away", async () => {
    expect(await runs([yes(A), yes(B, 100, renamed("Hello"))])).toBe(A);
    expect(await runs([yes(A), said("Hello", 100, renamed(`approve hadi-gate ${B}`))])).toBe(B);
    expect(await runs([yes(A), yes(B), said("Hello", 5, renamed(`refuse hadi-gate ${B}`))])).toBe(A);
    expect(await runs([yes(A), no(A, 5, renamed("Hello"))])).toBe(A);
  });
});

/** A GitHub that holds Hadi's repository. */
const hadi = {
  issues: [] as ReturnType<typeof said>[],
  // The application's own repository: what GitHub's run wrote on its pull requests.
  statuses: [] as object[],
  down: 0,
  // Only Hadi's repository is closed, as in a session that has the application's alone.
  closed: false,
  keyRefused: false,
  // So many answers fail before one comes.
  fails: 0,
  written: [] as { state: string; description: string; at: string }[],
  asked: 0,
  url: "",
};
const server = createServer((q, r) => {
  const u = new URL(q.url!, "http://x"),
    answer = (x: unknown) => r.end(JSON.stringify(x));
  hadi.asked++;
  if (hadi.fails) return (hadi.fails--, r.writeHead(502).end());
  if (hadi.down)
    return r.writeHead(hadi.down, { "x-ratelimit-remaining": "0", "x-ratelimit-reset": "1700000000" }).end();
  if (u.pathname.startsWith("/repos/team/store/")) {
    const pull = u.pathname.match(/\/pulls\/(\d)$/)?.[1];
    if (pull && pull !== "3")
      return answer({
        ...{ state: "open", head: { sha: `c${pull}` } },
        base: { ref: pull === "8" ? "dev" : "main", repo: { default_branch: "main" } },
      });
    if (q.method === "POST") {
      let body = "";
      q.on("data", (d) => (body += d));
      return q.on("end", () => {
        hadi.written.push({ ...JSON.parse(body), at: u.pathname.split("/").at(-1) });
        answer({});
      });
    }
    if (u.pathname.endsWith("/pulls")) return answer([{ head: { sha: "c0" } }, { head: { sha: "c1" } }]);
    if (u.pathname.endsWith("/commits/c1/statuses")) return answer(hadi.statuses);
    if (u.pathname.endsWith("/statuses")) return answer([]);
  }
  if (hadi.closed || (hadi.keyRefused && q.headers.authorization)) return r.writeHead(403).end("{}");
  if (u.pathname.endsWith("/issues")) {
    const page = Number(u.searchParams.get("page")),
      by = hadi.issues.filter((i) => i.user.login === u.searchParams.get("creator"));
    return answer(by.slice((page - 1) * 100, page * 100).map(({ events: _, ...i }) => i));
  }
  const events = u.pathname.match(/\/issues\/(\d+)\/events$/)?.[1];
  if (events) return answer(hadi.issues.find((i) => i.number === Number(events))!.events);
  r.writeHead(404).end("{}");
});
beforeAll(async () => {
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  hadi.url = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
});
afterAll(() => void server.close());

/** Runs the file the application holds. */
const own = (a: App, args: string[], more: Record<string, string> = {}) => {
  // Outside GitHub Actions `gh` asks. This one asks the stand-in.
  const bin = join(a.root, "../bin");
  mkdirSync(bin, { recursive: true });
  writeFileSync(join(bin, "gh"), '#!/bin/sh\nexec curl -fsS "$GITHUB_API_URL/$2"\n', { mode: 0o755 });
  const env = {
    ...{ PATH: `${bin}:${process.env.PATH}`, GITHUB_API_URL: hadi.url },
    ...{ HADI_GATE_GIT: `file://${store}`, HADI_GATE_PAUSE: "0", GIT_ALLOW_PROTOCOL: "file:http", ...more },
  };
  return a.run(args, env, "{}", join(a.root, ".github/hadi-gate.mjs"));
};

describe("the file an application keeps in the place of the check", () => {
  const settings = (a: App) => JSON.parse(readFileSync(join(a.root, ".github/hadi-gate.json"), "utf8")) as object,
    RUN = { GITHUB_ACTIONS: "true", GITHUB_TOKEN: "t" };
  it("on GitHub finds the check by the owner's press, gives its answer on, and refuses where nobody answers", async () => {
    const a = app({ init: ["--owner", "the-owner", "--shared", "first"], hadi: join(folder, "bin/hadi-gate.mjs") });
    await a.start();
    expect(settings(a)).toMatchObject({ shared: { first: true, from: HEAD } });
    const store = join(a.root, ".git/hadi-gate");
    hadi.issues = [];
    expect(await own(a, ["check"], RUN)).toMatchObject({ code: 2, out: expect.stringContaining("yes to no version") });
    // The yes stands on the second page, and the key of the application is not taken for Hadi's repository.
    hadi.issues = [...Array.from({ length: 100 }, () => said("hello")), yes(A)];
    hadi.keyRefused = true;
    expect(await own(a, ["check"], RUN)).toMatchObject({
      code: 0,
      out: expect.stringContaining("Every gate is closed"),
    });
    hadi.keyRefused = false;
    a.branch("b");
    a.save({ "src/a.ts": "export const a = 2;\n" });
    expect(await own(a, ["check"], RUN)).toMatchObject({
      code: 1,
      out: expect.stringContaining("whether somebody read it"),
    });
    // One that was renamed into a yes is none.
    hadi.issues.push(yes(B, 1, renamed("Hello")));
    expect((await own(a, ["check"], RUN)).out).toContain("whether somebody read it");
    hadi.issues.push(yes(B, 1));
    expect(await own(a, ["check", "--pr", "7"], RUN)).toEqual({ code: 3, out: "version B check --pr 7\n" });
    // The version before runs again from the next question on.
    hadi.issues.push(no(B, 1));
    expect((await own(a, ["check"], RUN)).out).toContain("whether somebody read it");
    // The check that was found breaks off before it wrote.
    hadi.issues.push(yes(BROKEN, 1));
    const event = join(a.root, "../event.json"),
      ci = async (name: string, what: object) => {
        hadi.written = [];
        writeFileSync(event, JSON.stringify(what));
        const { code } = await own(a, ["ci"], { ...RUN, GITHUB_EVENT_NAME: name, GITHUB_EVENT_PATH: event });
        return [code, ...hadi.written.map((w) => `${w.at} ${w.state}`)];
      };
    const user = { login: "the-owner" };
    expect(await ci("issues", { issue: { user, title: "no L001-D1 for #6, #7" } })).toEqual([2, "c6 error"]);
    hadi.issues.pop();
    // It cannot even start, as on another Node: that is no judgement, except after a push, which has no result to write.
    hadi.issues.push(yes(UNABLE, 1));
    expect(await ci("issue_comment", { issue: { number: 7 } })).toEqual([1, "c7 error"]);
    expect(await ci("push", { after: A })).toEqual([1]);
    hadi.issues.pop();
    // A commit that is not Hadi's own.
    hadi.issues.push(yes(FORK, 1));
    expect(await own(a, ["check"], RUN)).toMatchObject({
      code: 2,
      out: expect.stringContaining("not on the main version"),
    });
    expect(existsSync(join(store, FORK))).toBe(false);
    hadi.issues.pop();
    // One answer that fails is not silence.
    hadi.fails = 2;
    expect((await own(a, ["check"], RUN)).out).toContain("whether somebody read it");
    expect(hadi.fails).toBe(0);
    hadi.closed = true;
    hadi.statuses = [report(B)];
    // A green result from before does not stand for what was not judged, and a stranger's issue writes nothing.
    expect(await ci("pull_request_target", { pull_request: { number: 7 } })).toEqual([2, "c7 error"]);
    expect(hadi.written[0]!.description).toContain("answered 403");
    expect(await ci("pull_request_target", { pull_request: { number: 8 } })).toEqual([2]);
    expect(await ci("issues", { issue: { user, title: "no L001-D1 for #3 and #7" } })).toEqual([2, "c7 error"]);
    expect(await ci("issues", { issue: { user, title: "Colour is wrong since #7" } })).toEqual([2]);
    expect(await ci("issues", { issue: { user: { login: "x" }, title: "no L001-D1 for #7" } })).toEqual([2]);
    for (const step of ["check", "merge", "ci"])
      expect(await own(a, [step], RUN)).toMatchObject({ code: 2, out: expect.stringContaining("answered 403") });
    hadi.closed = false;
    hadi.down = 403;
    expect((await own(a, ["check"], RUN)).out).toContain("again after 22:13 UTC");
    hadi.down = 0;
  }, 60_000);
  /** What GitHub's run writes beside its result. */
  const report = (commit: string, more = {}) => ({
    ...{ context: "hadi-gate", creator: { login: "github-actions[bot]" }, created_at: ago(1) },
    ...{ target_url: `https://github.com/team/store/actions/runs/5#hadi-gate=${commit}`, ...more },
  });
  it("in a session without Hadi's repository runs what GitHub's run judged by last", async () => {
    const a = app({ init: ["--owner", "the-owner", "--shared"], hadi: join(folder, "bin/hadi-gate.mjs") });
    await a.start();
    a.branch("b");
    const last = join(a.root, ".git/hadi-gate/last.json"),
      ran = () => (JSON.parse(readFileSync(last, "utf8")) as { commit: string }).commit;
    // It reaches Hadi, and there is no yes: only the record goes on.
    hadi.issues = [];
    expect((await own(a, ["start", "6"])).code).toBe(0);
    expect(await own(a, ["check"])).toMatchObject({ code: 2, out: expect.stringContaining("yes to no version") });
    rmSync(join(a.root, ".git/hadi-gate"), { recursive: true });
    hadi.issues = [yes(B)];
    hadi.closed = true;
    hadi.statuses = [];
    // Before the first result: the version it was set up with.
    expect((await own(a, ["decide", "cost", "A server"])).code).toBe(0);
    expect(ran()).toBe(HEAD);
    // A step of the record does not ask again within the hour; what judges does, each time.
    let before = hadi.asked;
    await own(a, ["start", "6"]);
    expect(hadi.asked).toBe(before);
    hadi.statuses = [
      report(FORK, { creator: { login: "the-owner" } }),
      report(FORK, { context: "tests" }),
      // Written by a workflow that somebody added: it leads nowhere outside Hadi's main version.
      report(FORK, { created_at: ago(0) }),
      report(A, { created_at: ago(5) }),
      report(B),
    ];
    expect(await own(a, ["check"])).toMatchObject({ code: 3, out: expect.stringContaining("version B check") });
    // Nobody answers: what looks at a change refuses, the record goes on, on the version used last.
    writeFileSync(last, JSON.stringify({ commit: HEAD, at: 0 }));
    hadi.down = 502;
    for (const step of ["check", "merge"])
      expect(await own(a, [step])).toMatchObject({ code: 2, out: expect.stringContaining("nothing is merged") });
    expect(await own(a, ["start", "6"])).toMatchObject({
      code: 0,
      out: expect.stringContaining("is not known from Hadi"),
    });
    hadi.down = 0;
    // Hadi's commits do not come: the record goes on with the version that is here.
    rmSync(join(a.root, ".git/hadi-gate", B), { recursive: true });
    rmSync(join(a.root, ".git/hadi-gate/hadi.git"), { recursive: true });
    writeFileSync(last, JSON.stringify({ commit: HEAD, at: 0 }));
    expect(await own(a, ["start", "6"], { HADI_GATE_GIT: "http://127.0.0.1:9" })).toMatchObject({
      code: 0,
      out: expect.stringContaining("is not known from Hadi"),
    });
    a.git("remote", "remove", "origin");
    expect((await own(a, ["check"], { GITHUB_REPOSITORY: "" })).out).toContain("set GITHUB_REPOSITORY");
    a.git("remote", "add", "origin", "https://github.com/team/store.git");
    // The reminder before a file of code asks nobody, and stands in nobody's way.
    before = hadi.asked;
    expect([0, 2]).toContain((await own(a, ["hook"])).code);
    expect(hadi.asked).toBe(before);
    rmSync(join(a.root, ".git/hadi-gate"), { recursive: true });
    expect((await own(a, ["hook"], { HADI_GATE_GIT: "http://127.0.0.1:9" })).code).toBe(1);
    // Nor does it wait for one who gave no answer a moment ago.
    before = hadi.asked;
    expect(await own(a, ["hook"])).toMatchObject({ code: 1, out: expect.stringContaining("a moment ago") });
    expect(hadi.asked).toBe(before);
    hadi.closed = false;
  }, 60_000);
  it("stays when the settings change, goes back to a check of its own, and names no third way", async () => {
    const a = app({ init: ["--owner", "the-owner", "--shared"], hadi: join(folder, "bin/hadi-gate.mjs") });
    await a.start();
    hadi.issues = [yes(A)];
    const file = join(a.root, ".github/hadi-gate.mjs"),
      small = readFileSync(file, "utf8");
    expect(small).toBe(readFileSync("bin/hadi-gate-shared.mjs", "utf8"));
    // The workflow looks for this word before it lets a branch judge a push.
    expect(small).toContain("judges-every-push");
    expect((await own(a, ["init", "--go-on"])).code).toBe(0);
    expect(readFileSync(file, "utf8")).toBe(small);
    expect(settings(a)).toMatchObject({ shared: { from: HEAD }, goOn: true });
    expect((await own(a, ["init", "--shared", "first"])).code).toBe(0);
    expect(settings(a)).toMatchObject({ shared: { first: true, from: HEAD } });
    expect((await own(a, ["init", "--shared", "second"])).out).toContain("stands alone");
    expect((await own(a, ["init", "--shared", "no"])).code).toBe(0);
    expect(readFileSync(file, "utf8")).toBe(FILES.A);
    expect(settings(a)).not.toHaveProperty("shared");
    // The check alone, without the folder of Hadi, does not know which version it is.
    expect((await own(a, ["init", "--shared"])).out).toContain("from a copy of Hadi's repository");
  }, 60_000);
});
