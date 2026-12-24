import { spawn } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error a script without types
import { chosen } from "../bin/hadi-gate-shared.mjs";
import { app, comment, type App } from "./gate-app";

const [A, B, FORK] = ["a", "b", "f"].map((x) => x.repeat(40)) as [string, string, string],
  HOUR = 3600_000,
  ago = (hours: number) => new Date(Date.now() - hours * HOUR).toISOString();
let id = 0;
/** What the owner wrote by hand in Hadi's repository, so many hours ago. */
const said = (body: string, hours = 100, more = {}) =>
  comment(body, { id: ++id, created_at: ago(hours), updated_at: ago(hours), ...more });
const yes = (commit: string, hours = 100, more = {}) => {
  const c = said(`approve hadi-gate ${commit}`, hours, more);
  return { ...c, updated_at: "updated_at" in more ? c.updated_at : c.created_at };
};

describe("which version of the shared check runs", () => {
  const runs = (comments: object[], first = false) => chosen(comments, ["The-Owner"], first, Date.now());
  it("is the newest one with the owner's yes, two days later everywhere but in the first application", () => {
    expect(runs([])).toBeUndefined();
    expect(runs([yes(A)])).toBe(A);
    expect(runs([yes(A), yes(B, 1)])).toBe(A);
    expect(runs([yes(A), yes(B, 1)], true)).toBe(B);
    expect(runs([yes(A), yes(B, 49)])).toBe(B);
    // No word shortens the two days, and a yes that is said again does not begin them anew.
    expect(runs([yes(A), yes(`${B} now`, 1)], true)).toBe(A);
    expect(runs([yes(A), yes(B, 49), yes(B, 1)])).toBe(B);
  });
  it("goes back with one line, and forward again only after a new yes and its two days", () => {
    const no = { ...yes(B, 5), body: `refuse hadi-gate ${B}` };
    expect(runs([yes(A), yes(B), no])).toBe(A);
    expect(runs([yes(A), yes(B), no], true)).toBe(A);
    expect(runs([yes(A), yes(B), no, yes(B, 1)])).toBe(A);
    expect(runs([yes(A), yes(B), no, yes(B, 1)], true)).toBe(B);
    expect(runs([yes(A), { ...yes(A), body: `رفض hadi-gate ${A}` }])).toBeUndefined();
  });
  it("counts nothing that came through Claude, from another, edited, in a sentence or with a part of the number", () => {
    const claude = { performed_via_github_app: { slug: "claude" } };
    for (const c of [
      yes(B, 100, claude),
      yes(B, 100, { performed_via_github_app: undefined }),
      yes(B, 100, { user: { login: "someone" } }),
      yes(B, 100, { updated_at: ago(1) }),
      { ...yes(B), body: `> approve hadi-gate ${B}` },
      { ...yes(B), body: `I approve hadi-gate ${B} when it is ready` },
      yes(B.slice(0, 12)),
      // Nor does another bring an older check back.
      { ...yes(A, 1, claude), body: `refuse hadi-gate ${A}` },
    ])
      expect([c.body, runs([yes(A), c], true)]).toEqual([c.body, A]);
  });
});

/** A GitHub that holds Hadi's repository. */
const hadi = {
  comments: [] as object[],
  down: 0,
  asked: 0,
  url: "",
  files: {
    [A]: readFileSync("bin/hadi-gate.mjs"),
    [B]: Buffer.from('console.log("version B", process.argv.slice(2).join(" ")); process.exitCode = 3'),
    [FORK]: Buffer.from('console.log("somebody\'s own copy")'),
  } as Record<string, Buffer>,
};
const server = createServer((q, r) => {
  const u = new URL(q.url!, "http://x"),
    answer = (x: unknown) => r.end(JSON.stringify(x)),
    commit = u.href.match(/[0-9a-f]{40}/)?.[0] ?? "";
  hadi.asked++;
  if (hadi.down)
    return r.writeHead(hadi.down, { "x-ratelimit-remaining": "0", "x-ratelimit-reset": "1700000000" }).end();
  if (u.pathname.endsWith("/issues/9/comments")) {
    const page = Number(u.searchParams.get("page"));
    return answer(hadi.comments.slice((page - 1) * 100, page * 100));
  }
  if (u.pathname.includes("/compare/")) return answer({ status: commit === FORK ? "diverged" : "ahead" });
  if (u.pathname.endsWith("/contents/bin/hadi-gate.mjs") && hadi.files[commit])
    return answer({ encoding: "base64", content: hadi.files[commit].toString("base64") });
  r.writeHead(404).end("{}");
});
beforeAll(async () => {
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  hadi.url = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
});
afterAll(() => void server.close());

/** Runs the file the application holds. */
const own = (a: App, args: string[], more: Record<string, string> = {}) =>
  new Promise<{ code: number | null; out: string }>((done) => {
    const p = spawn(process.execPath, [join(a.root, ".github/hadi-gate.mjs"), ...args], {
      cwd: a.root,
      env: {
        ...{ PATH: process.env.PATH!, HOME: a.root, GITHUB_REPOSITORY: "team/store" },
        ...{ GITHUB_API_URL: hadi.url, HADI_GATE_ISSUE: "9", ...more },
      },
    });
    p.stdin.end("{}");
    let out = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (out += d));
    p.on("close", (code) => done({ code, out }));
  });

describe("the file an application keeps in the place of the check", () => {
  it("finds the check, gives its answer on, and refuses where nobody answers", async () => {
    const a = app({ init: ["--owner", "the-owner", "--shared", "first"] });
    await a.start();
    expect(JSON.parse(readFileSync(join(a.root, ".github/hadi-gate.json"), "utf8"))).toMatchObject({ shared: "first" });
    const store = join(a.root, ".git/hadi-gate");
    // Not one yes: nothing runs, a step of the record neither.
    hadi.comments = [];
    for (const step of [["check"], ["report"]])
      expect(await own(a, step)).toMatchObject({ code: 2, out: expect.stringContaining("said yes to no version") });
    // The yes stands on the second page.
    hadi.comments = [...Array(100).fill(said("hello")), yes(A)];
    expect(await own(a, ["check"])).toMatchObject({ code: 0, out: expect.stringContaining("Every gate is closed") });
    a.branch("b");
    a.save({ "src/a.ts": "export const a = 2;\n" });
    expect(await own(a, ["check"])).toMatchObject({ code: 1, out: expect.stringContaining("no piece") });
    expect((await own(a, ["new", "Small", "--way", "short"])).code).toBe(0);
    expect(existsSync(join(a.root, "docs/line/L002.json"))).toBe(true);
    // A step of the record does not ask again within the hour; what judges does, each time.
    let before = hadi.asked;
    await own(a, ["report"]);
    expect(hadi.asked).toBe(before);
    hadi.comments.push(yes(B, 1));
    expect(await own(a, ["check", "--pr", "7"])).toEqual({ code: 3, out: "version B check --pr 7\n" });
    hadi.comments.push({ ...yes(B, 1), body: `refuse hadi-gate ${B}` });
    expect((await own(a, ["check"])).out).toContain("no piece");
    // A commit that is not Hadi's own.
    hadi.comments.push(yes(FORK, 1));
    expect(await own(a, ["check"])).toMatchObject({ code: 2, out: expect.stringContaining("not on the main version") });
    expect(existsSync(join(store, FORK))).toBe(false);
    hadi.comments.pop();
    // Nobody answers: what opens the way refuses, the record goes on, on the version used last.
    const last = join(store, "last.json");
    writeFileSync(last, JSON.stringify({ commit: A, at: 0 }));
    hadi.down = 403;
    for (const step of ["check", "merge", "ci"])
      expect(await own(a, [step])).toMatchObject({ code: 2, out: expect.stringContaining("again after 22:13 UTC") });
    expect(await own(a, ["report"])).toMatchObject({
      code: 0,
      out: expect.stringContaining("on the version used last"),
    });
    hadi.down = 0;
    const nowhere = { GITHUB_API_URL: "http://127.0.0.1:1" };
    expect(await own(a, ["check"], nowhere)).toMatchObject({
      code: 2,
      out: expect.stringContaining("Hadi cannot be reached (ECONNREFUSED). Nothing is judged, and nothing is merged"),
    });
    // The reminder before a file of code asks nobody, and stands in nobody's way.
    before = hadi.asked;
    expect([0, 2]).toContain((await own(a, ["hook"])).code);
    expect(hadi.asked).toBe(before);
    rmSync(store, { recursive: true });
    expect((await own(a, ["hook"], nowhere)).code).toBe(1);
  }, 60_000);
  it("stays when the settings change, goes back to a check of its own, and names no third way", async () => {
    const a = app({ init: ["--owner", "the-owner", "--shared"] });
    await a.start();
    hadi.comments = [yes(A)];
    const file = join(a.root, ".github/hadi-gate.mjs"),
      small = readFileSync(file, "utf8"),
      set = () => JSON.parse(readFileSync(join(a.root, ".github/hadi-gate.json"), "utf8")) as { shared?: unknown };
    expect(small).toBe(readFileSync("bin/hadi-gate-shared.mjs", "utf8"));
    // The workflow looks for this word before it lets a branch judge a push.
    expect(small).toContain("judges-every-push");
    expect((await own(a, ["init", "--go-on"])).code).toBe(0);
    expect([readFileSync(file, "utf8") === small, set()]).toMatchObject([true, { shared: true, goOn: true }]);
    expect((await own(a, ["init", "--shared", "second"])).out).toContain('"shared" is true, or "first"');
    expect((await own(a, ["init", "--shared", "no"])).code).toBe(0);
    expect([readFileSync(file).equals(hadi.files[A]!), set().shared]).toEqual([true, undefined]);
    // The check alone, without the folder of Hadi, has no such file to put there.
    expect((await own(a, ["init", "--shared"])).out).toContain("run init from Hadi's own folder");
  }, 60_000);
});
