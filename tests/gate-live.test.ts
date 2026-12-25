import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { app, batch, ci, code, goOn, passed, type App } from "./gate-app";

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
    batch(a, code(1), "L002", "origin/live");
    await a.passes();
    expect((await a.run(["check"])).out).toMatch(/The version to go back to is [0-9a-f]{7}/);
    // A second one before the release: its review covers all that goes out.
    batch(a, code(2), "L003", "origin/live");
    await a.passes();
    release(a);
    expect((await a.run(["check"])).out).toContain("No code is changed");
    batch(a, code(3), "L004", "origin/live");
    await a.passes();
  }, 90_000);
  it("judges what goes into it, and shows what stands on the way there without turning red", async () => {
    const a = await twoBranches();
    const before = a.git("rev-parse", "HEAD");
    a.save({ "db/1.sql": "drop table parts;\n" });
    const after = a.save(code(1));
    a.publish();
    const push = (name: string, from: string, to: string) => {
      a.git("checkout", "-q", "live");
      return ci(a, "push", { ref: `refs/heads/${name}`, before: from, after: to, ...EVENT });
    };
    const way = await push("main", before, after);
    expect(way.out).toContain("Still open before the merge");
    expect(way.code).toBe(0);
    expect(way.out).toContain("Whether somebody read it is asked on the pull request");
    a.git("checkout", "-q", "main");
    a.save({ "docs/line/L001.json": "{" });
    a.publish();
    expect((await push("main", before, a.git("rev-parse", "main"))).code).toBe(1);
    // A push that names another main version is still a push to the one it was.
    a.save({ ".github/hadi-gate.json": '{ "owners": ["the-owner"], "main": "other" }\n' });
    const own = await push("live", before, a.git("rev-parse", "HEAD"));
    expect(own.out).toContain("fetch failed");
  }, 90_000);
  it("goes back to what it was, with the papers or without them", async () => {
    const a = await twoBranches();
    batch(a, { ...code(1), "db/1.sql": "create table parts ();\n" }, "L002", "origin/live");
    release(a);
    batch(a, { ...code(2), "db/1.sql": "" }, "L003", "origin/live");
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
    await a.refused("whether somebody read it");
    a.git("reset", "-q", "--hard", "HEAD~1");
    a.git("rm", "-q", ".github/hadi-gate.json");
    a.save();
    await a.refused("the check itself is changed");
  }, 90_000);
  it("says what the page of the release leaves open", async () => {
    const a = await twoBranches();
    a.save(code(1));
    const road = async (text?: string) => {
      if (text) a.save({ "docs/release.md": text });
      return (await a.run(["check"])).out;
    };
    expect(await road()).toContain("docs/release.md is missing");
    expect(
      await road("# Release\n- Where: <the host>\n- Who:\n- الخطوات، وكلود يقدر؟\n| A | |\n|---|---|\n| B | yes |\n"),
    ).toContain("docs/release.md has 4 lines with no answer");
    expect(await road("# Release\n- Where: here\n| A | B |\n|---|---|\n| B | yes |\n")).not.toContain(
      "docs/release.md",
    );
  }, 90_000);
});

describe.concurrent("what goes back", () => {
  /** Three versions on main, each with a file more. */
  const three = async () => {
    const a = app({ plan: false });
    await a.start();
    const at = [1, 2, 3].map((n) => a.save(code(n)));
    a.land("HEAD");
    return { a, at };
  };
  it("is a version that main had, from main as it is now, and not one it went back from", async () => {
    const { a, at } = await three();
    // Two versions at once.
    a.branch("two");
    a.git("rm", "-q", "src/t2.ts", "src/t3.ts");
    a.save();
    const { code: ok, out } = await a.run(["check"]);
    expect([ok, out]).toEqual([0, expect.stringContaining(`goes back to ${at[0]!.slice(0, 7)}`)]);
    // From a branch that is behind, the merge would give something that never ran.
    a.git("checkout", "-q", "-b", "behind", at[1]!);
    a.git("rm", "-q", "src/t2.ts");
    a.save();
    await a.refused("whether somebody read it");
    a.git("checkout", "-q", "-B", "behind", at[1]!);
    a.save({ "README.md": "x\n" });
    expect((await a.run(["check"])).out).not.toContain("goes back");
    // Main went back to the first: the second and third were broken, and do not come again by themselves.
    a.land("two");
    for (const n of [1, 2]) {
      a.git("checkout", "-q", "-B", "again", "origin/main");
      a.git("checkout", "-q", at[n]!, "--", "src");
      a.save();
      await a.refused("whether somebody read it");
    }
  }, 60_000);
  it("brings nothing along that was not there: what is no code is judged all the same", async () => {
    const { a } = await three();
    a.branch("b");
    a.git("rm", "-q", "src/t3.ts");
    a.save({ "docs/1.sql": "drop table parts;\n" });
    await a.refused('"drop table parts"');
  }, 60_000);
});

describe.concurrent("what is broken", () => {
  /** A short change that is out, and papers that came after it. */
  const out = async () => {
    const a = app({ plan: false });
    await a.start();
    a.save({ ...code(1), "docs/hadi.md": "# Hadi in Store\n" });
    a.land("HEAD");
    const good = a.git("rev-parse", "HEAD");
    a.branch("b");
    batch(a, code(2), "L001");
    a.git("checkout", "-q", "-B", "main", "origin/main");
    a.git("merge", "-q", "--squash", "b");
    a.save();
    a.save({ "docs/notes.md": "x\n" });
    a.land("HEAD");
    return { a, good };
  };
  it("is taken back by the button of GitHub too, and does not come again with its old review", async () => {
    const { a } = await out();
    const added = a.git("log", "--format=%H", "--diff-filter=A", "--", "src/t2.ts").split("\n")[0]!;
    const log = a.git("log", "--format=%H", "--diff-filter=A", "--", "docs/line/L001.json").split("\n")[0]!;
    a.branch("back");
    for (const f of ["src/t2.ts", "docs/line/L001.json"]) a.git("rm", "-q", f);
    a.save();
    const { code: ok, out: said } = await a.run(["check"]);
    expect([ok, said]).toEqual([0, expect.stringContaining("the record of what is taken back goes with it")]);
    const undo = said.match(/git checkout (\w+) -- docs/)![1]!;
    a.land("HEAD");
    // The same by the button once more, and under another number.
    a.branch("undone");
    a.git("checkout", "-q", undo, "--", "src/t2.ts", "docs/line");
    a.save();
    await a.refused("whether somebody read it");
    expect((await a.run(["renumber", "L001"])).code).toBe(0);
    a.save();
    await a.refused("L002.json is L001, which the main version had");
    a.git("checkout", "-q", "-B", "back", "origin/main");
    // The same again, with the review it had: refused.
    a.git("checkout", "-q", added, "--", "src/t2.ts");
    a.git("checkout", "-q", log, "--", "docs/line");
    a.git("checkout", "-q", undo, "--", "docs");
    a.save();
    await a.refused("whether somebody read it");
    // The papers alone come again, and the fault is counted.
    a.git("rm", "-q", "src/t2.ts");
    a.save();
    await a.passes();
    batch(a, code(2));
    await a.passes();
  }, 60_000);
  it("is taken back by one command that leaves the papers", async () => {
    const { a, good } = await out();
    a.branch("back");
    a.write({ "src/loose.ts": "x\n" });
    expect((await a.run(["back", good])).out).toContain("not saved");
    a.git("clean", "-fdq");
    expect((await a.run(["back", "v9"])).out).toContain("not here");
    await a.line(["back", good]);
    a.save();
    expect(a.git("ls-files", "src")).not.toContain("t2.ts");
    expect(a.git("ls-files", "docs")).toContain("L001.json");
    const { code: ok, out: said } = await a.run(["check"]);
    expect([ok, said]).toEqual([0, expect.stringContaining("the code goes back to")]);
    expect(said).not.toContain("the record of what");
    // What is older than that version stays as it is.
    a.save({ "docs/hadi.md": "# Hadi in Store\n", "docs/line/L001.json": "" });
    await a.refused("L001");
    a.git("reset", "-q", "--hard", "HEAD~1");
    a.land("HEAD");
    // The branch it came from still has its review, and so has one cut before.
    a.git("checkout", "-q", "b");
    await a.refused("whether somebody read it");
    goOn(a, "L001", [passed(a)]);
    await a.passes();
    a.git("checkout", "-q", "-B", "forward", "origin/main");
    expect((await a.run(["back", "b"])).out).toContain("the check asks for a piece");
    a.git("reset", "-q", "--hard");
    a.git("checkout", "-q", "-B", "behind", good);
    expect((await a.run(["back", good])).out).toContain("this branch is behind");
  }, 60_000);
  it("takes a rule back with the code that brought it, and no other rule", async () => {
    const a = app();
    await a.start();
    const good = a.git("rev-parse", "HEAD");
    const system = readFileSync(join(a.root, "docs/system.md"), "utf8");
    a.save({ ...code(2), "docs/system.md": system.replace("Three open issues at most", "Four open issues at most") });
    a.save({ "docs/notes.md": "x\n" });
    a.land("HEAD");
    a.branch("back");
    await a.line(["back", good]);
    a.save({ "docs/system.md": system });
    await a.passes();
    a.save({ "docs/system.md": system.replace("Three open", "Nine open") });
    await a.refused("R001 was agreed and reads differently");
  }, 60_000);
});

describe.concurrent("the live branch and the way to it", () => {
  it("holds a release that lacks what was done on the live branch alone", async () => {
    const a = await twoBranches();
    batch(a, code(1), "L002", "origin/live");
    release(a);
    a.git("checkout", "-q", "-B", "back", "origin/live");
    a.git("revert", "-m", "1", "--no-edit", "HEAD");
    a.git("push", "-q", "origin", "back:live");
    a.git("checkout", "-q", "main");
    a.git("fetch", "-q");
    batch(a, code(2), "L003", "origin/live");
    await a.refused("live holds changes to the code that are not here (src/t1.ts): merge it in first");
  }, 90_000);
  it("is reviewed against the main version in use when a change names another", async () => {
    const a = app({ plan: false });
    await a.start();
    a.git("push", "-q", "origin", "main:live");
    a.save(code(1));
    a.land("HEAD");
    a.branch("b");
    await a.line(["init", "--main", "live"]);
    a.save();
    goOn(a, "L001", [passed(a)], { way: "short" });
    const { out } = await a.run(["check", "--base", "origin/main"]);
    expect(out).toContain("the check itself is changed");
    expect(out).not.toContain("whether somebody read it");
    expect((await a.run(["check", "--base", "origin/nowhere"])).code).toBe(2);
  }, 60_000);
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
    await a.refused("whether somebody read it");
    await a.line(["init", "--papers", "decisions/*.csv, notes/**/*.txt"]);
    a.save();
    await a.refused("whether somebody read it", "the check itself is changed");
    a.git("push", "-q", "origin", "HEAD:main");
    a.git("fetch", "-q");
    a.save({ "decisions/log.csv": "1,ok\n2,no\n", "notes/a/b.txt": "x\n" });
    await a.passes();
    a.save({ "decisions/deep/x.csv": "1\n" });
    await a.refused("whether somebody read it");
    for (const wide of ["*.csv", "**/*.ts", ".github/x.yml", "../a.csv", "src/*", ":(top)a.csv"])
      expect((await a.run(["init", "--papers", wide])).out).toContain('"papers" are files such as');
  }, 60_000);
});
