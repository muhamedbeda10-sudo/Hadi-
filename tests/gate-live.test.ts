import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { REVIEWED, SHORT, app, batch, cells, ci, fill, planned, task, type App } from "./gate-app";

const code = (n: number) => ({ [`src/t${n}.ts`]: `export const t${n} = ${n};\n` });
const MAIN = ["--owner", "the-owner", "--main", "live"];
/** An application whose work is joined on `main`, the default branch, by plain commits, and goes out from `live`. */
const twoBranches = async (more: string[] = []) => {
  const a = app({ init: [...MAIN, ...more] });
  await a.start();
  a.git("branch", "-q", "-f", "live");
  a.git("push", "-q", "origin", "live");
  a.git("fetch", "-q");
  return a;
};
/** What was joined goes out, with its commits. */
const release = (a: App) => {
  a.publish();
  a.git("checkout", "-q", "live");
  a.git("merge", "-q", "--no-ff", "--no-edit", "main");
  a.git("push", "-q", "origin", "live");
  a.git("checkout", "-q", "main");
  a.git("fetch", "-q");
};
const EVENT = { repository: { default_branch: "main" } };

describe.concurrent("a live branch of its own", () => {
  it("gets pieces that were joined by plain commits, one after the other, release after release", async () => {
    const a = await twoBranches();
    await batch(a, code(1));
    await a.passes();
    expect((await a.run(["check"])).out).toMatch(/The version to go back to is [0-9a-f]{7}/);
    // A second one before the release: its review covers all that goes out.
    await batch(a, code(2), "T002", "L003");
    await a.passes();
    release(a);
    expect((await a.run(["check"])).out).toContain("No code is changed");
    await batch(a, code(3), "T003", "L004");
    await a.passes();
  }, 90_000);
  it("refuses code nobody reviewed, and a piece that is not finished though a later review covers its code", async () => {
    const a = await twoBranches();
    await batch(a, code(1));
    a.save(code(9));
    await a.refused("the code was changed after its review");
    a.git("reset", "-q", "--hard", "HEAD~1");
    // T002 is built and told, its batch neither tested nor reviewed; a short change after it is.
    await planned(a, task("T002", { state: "planned" }), "L003");
    a.save({ ...code(2), ...task("T002") });
    await a.line(["task", "T002", "--piece", "L003"]);
    a.save();
    await a.line(["new", "Small", "--way", "short"], ["start", "6", "--piece", "L004"]);
    a.save(code(4));
    await a.line(...[...SHORT.slice(1), REVIEWED].map((x) => [...x, "--piece", "L004"]));
    a.save();
    await a.refused("L003 is not finished: what goes to live was tested and reviewed as a whole");
  }, 90_000);
  it("judges what goes into it, and shows what stands on the way there without turning red", async () => {
    const a = await twoBranches();
    const before = a.git("rev-parse", "HEAD");
    await planned(a, task("T001", { state: "planned" }));
    const after = a.save(code(1));
    a.publish();
    const push = (name: string, from: string, to: string) => {
      a.git("checkout", "-q", "live");
      return ci(a, "push", { ref: `refs/heads/${name}`, before: from, after: to, ...EVENT });
    };
    const way = await push("main", before, after);
    expect(way.out).toContain("Still open before the merge");
    expect(way.code).toBe(0);
    // A push that names another main version is still a push to the one it was.
    a.save({ ".github/hadi-gate.json": '{ "owners": ["the-owner"], "main": "other" }\n' });
    const own = await push("live", before, a.git("rev-parse", "HEAD"));
    expect(own.out).toContain("fetch failed");
  }, 90_000);
  it("goes back to what it was, with the papers or without them", async () => {
    const a = await twoBranches();
    await batch(a, { ...code(1), "db/1.sql": "create table parts ();\n" });
    release(a);
    await batch(a, { ...code(2), "db/1.sql": "" }, "T002", "L003");
    release(a);
    const [was, now] = [a.git("rev-parse", "origin/live~1"), a.git("rev-parse", "origin/live")];
    a.git("checkout", "-q", "-B", "back", "origin/live");
    a.git("revert", "-m", "1", "--no-edit", now);
    let r = await a.run(["check"]);
    expect(r.out).toContain(`the code goes back to ${was.slice(0, 7)}`);
    expect(r.code).toBe(0);
    // The code alone, the log stays.
    a.git("reset", "-q", "--hard", "origin/live");
    a.git("checkout", "-q", was, "--", "src", "db");
    a.git("rm", "-q", "src/t2.ts");
    a.save();
    r = await a.run(["check"]);
    expect(r.out).toContain("the code goes back to");
    expect(r.code).toBe(0);
    // Half a way back is a change like any other, and so is one that takes the gates along.
    a.save(code(7));
    await a.refused("no piece");
    a.git("reset", "-q", "--hard", "HEAD~1");
    a.git("rm", "-q", ".github/hadi-gate.json");
    a.save();
    await a.refused("the check itself is changed");
  }, 90_000);
  it("wants each page opened, and lets another line say that it was not seen", async () => {
    const a = await twoBranches();
    await planned(a, task("T001", { state: "planned" }));
    a.save({ ...code(1), ...task("T001") });
    await a.line(["task", "T001"], ...SHORT.slice(1, 3));
    cells(a, 3, "not seen: no phone at hand", "L002", (no) => no === "C1");
    fill(a, 3, '`docs/tests.md` "Issue: seen"');
    expect((await a.run(SHORT[3]!)).out).toContain('C1, "Builder\'s proof": a page that goes out by itself is opened');
    cells(a, 3, '`docs/tests.md` "Issue: seen"', "L002", (no) => no === "C1");
    cells(a, 3, "not seen: nobody was there at night", "L002", (no) => no === "C3");
    a.save();
    // With no answer in the page of the release, or with some.
    const road = async (text?: string) => {
      if (text) a.save({ "docs/release.md": text });
      return (await a.run(["check"])).out;
    };
    await a.line(SHORT[3]!);
    a.save();
    expect(await road()).toContain("docs/release.md is missing");
    expect(await road("# Release\n- Where: <the host>\n- Who:\n| A | |\n|---|---|\n| B | yes |\n")).toContain(
      "docs/release.md has 3 lines with no answer",
    );
    expect(await road("# Release\n- Where: here\n| A | B |\n|---|---|\n| B | yes |\n")).not.toContain(
      "docs/release.md",
    );
  }, 90_000);
});

describe.concurrent("the settings", () => {
  it("name the live branch in the workflow, and leave it as it was without one", async () => {
    const a = app({ plan: false });
    await a.start();
    const flow = () => readFileSync(join(a.root, ".github/workflows/hadi-gate.yml"), "utf8");
    expect(flow()).not.toContain("live");
    expect(flow().match(/repository\.default_branch/g)).toHaveLength(4);
    await a.line(["init", "--main", "live"]);
    expect(flow()).toContain("ref: \"${{ 'live' }}\"");
    expect(flow()).toContain("github.ref_name == 'live'");
    expect(flow()).not.toContain("default_branch");
    await a.line(["init"]);
    expect(flow()).toContain("'live'");
    await a.line(["init", "--main", "no"]);
    expect(flow()).toContain("default_branch");
    expect((await a.run(["init", "--main", "a'b"])).out).toContain("the name of a branch");
  }, 60_000);
  it("say which files are papers, on the main version and not in the change", async () => {
    const a = app({ plan: false });
    await a.start();
    a.branch("b");
    const log = { "decisions/log.csv": "1,ok\n" };
    a.save(log);
    await a.refused("no piece");
    await a.line(["init", "--papers", "decisions/*.csv, notes/**/*.txt"]);
    a.save();
    await a.refused("no piece", "the check itself is changed");
    a.git("push", "-q", "origin", "HEAD:main");
    a.git("fetch", "-q");
    a.save({ "decisions/log.csv": "1,ok\n2,no\n", "notes/a/b.txt": "x\n" });
    await a.passes();
    a.save({ "decisions/deep/x.csv": "1\n" });
    await a.refused("no piece");
    for (const wide of ["*.csv", "**/*.ts", ".github/x.yml", "../a.csv", "src/*", ":(top)a.csv"])
      expect((await a.run(["init", "--papers", wide])).out).toContain('"papers" are files such as');
    const hook = (path: string) =>
      a.run(["hook"], {}, JSON.stringify({ tool_input: { file_path: join(a.root, path) } }));
    expect((await hook("decisions/new.csv")).code).toBe(0);
    expect((await hook("notes/new.txt")).code).toBe(0);
    expect((await hook("decisions/deep/new.csv")).code).toBe(2);
  }, 60_000);
});
