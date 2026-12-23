import { readFileSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { PAPERS, YES, app, ci, opened, closing, planned, task, type App } from "./gate-app";

const code = (n: number) => ({ [`src/t${n}.ts`]: `export const t${n} = ${n};\n` });
const PLANNED = { ...task("T001", { state: "planned" }), ...task("T002", { state: "planned", after: "T001" }) };
/** One task built, written done, and told. */
const build = async (a: App, n: number, more = {}) => {
  a.save({ ...code(n), ...task(`T00${n}`, more) });
  await a.line(["task", `T00${n}`, "--piece", "L002"]);
  a.save();
};
const begun = async () => {
  const a = app();
  await a.start();
  a.branch("b");
  return a;
};
/** The branch is pushed, and the check looks at it from the main version. */
const pushed = (a: App) => {
  a.git("push", "-q", "origin", "HEAD:refs/heads/b");
  const after = a.git("rev-parse", "HEAD");
  a.git("checkout", "-q", "main");
  return ci(a, "push", {
    ref: "refs/heads/b",
    before: "0".repeat(40),
    after,
    repository: { default_branch: "main" },
  });
};

describe.concurrent("what an independent review got past the gates", () => {
  it("A: a whole record passes", async () => {
    const a = await begun();
    await planned(a, PLANNED);
    await build(a, 1);
    await build(a, 2, { after: "T001" });
    await closing(a);
    await a.passes();
  }, 60_000);
  it("B: a piece without tasks", async () => {
    const a = await begun();
    await opened(a);
    expect(await a.run(YES)).toMatchObject({ code: 2, out: expect.stringContaining("no task") });
    // Written into the log by hand it does not pass either.
    const f = join(a.root, "docs/line/L002.json"),
      data = JSON.parse(readFileSync(f, "utf8"));
    data.log.push({ at: new Date().toISOString(), do: "yes", station: 6, by: "owner", says: "agreed" });
    a.save({ "docs/line/L002.json": JSON.stringify(data), ...code(1) });
    await closing(a);
    await a.refused("no task");
  }, 60_000);
  it("C: a task that does not say when it is done", async () => {
    const a = await begun();
    await opened(a);
    a.save(task("T001", { state: "planned", until: "" }));
    expect(await a.run(YES)).toMatchObject({ code: 2, out: expect.stringContaining('"Done when" is empty') });
    for (const checked of ["", "nobody", "must change: the limit is missing", "okay"]) {
      a.save(task("T001", { state: "planned", test: "", checked }));
      const { code, out } = await a.run(YES);
      expect(code).toBe(2);
      expect(out).toContain('"Test" is empty');
      expect(out).toContain('"Checked by" does not say ok');
    }
    const [[f, text]] = Object.entries(task("T001", { state: "planned", test: "" })) as [[string, string]];
    a.save({ [f]: text.replace("## Test\n", "## Tests\n") });
    expect((await a.run(YES)).out).toContain('"Test" is empty');
  }, 60_000);
  it("D: code first, and every step told afterwards", async () => {
    const a = await begun();
    a.save(code(1));
    await new Promise((r) => setTimeout(r, 1100));
    await planned(a, task("T001"));
    await a.line(["task", "T001"]);
    await closing(a);
    const { out } = await a.run(["check"]);
    expect(out).toContain("1 commit of code was made while no station was open for building");
    expect(out).toContain("L002: stations 6, 7, 8 show less than a minute of work");
    expect((await a.run(["report"])).out).toContain("L002 (6, 7, 8)");
  }, 60_000);
  it("E: code pushed on a branch with nothing told", async () => {
    const a = await begun();
    a.save(code(1));
    expect(await pushed(a)).toMatchObject({ code: 1, out: expect.stringContaining("is open for building") });
  }, 60_000);
  it("F: several tasks told with one mark", async () => {
    const a = await begun();
    await planned(a, PLANNED);
    a.save({ ...code(1), ...task("T001"), ...task("T002", { after: "T001" }) });
    await a.line(["task", "T001"]);
    expect(await a.run(["task", "T002"])).toMatchObject({
      code: 2,
      out: expect.stringContaining("T001 was told with this very change"),
    });
  }, 60_000);
  it("G: a task that was planned and never told", async () => {
    const a = await begun();
    await planned(a, PLANNED);
    await build(a, 1);
    expect(await a.run(["pass", "6", "--note", "built"])).toMatchObject({
      code: 2,
      out: expect.stringContaining("T002"),
    });
  }, 60_000);
});

describe.concurrent("the list of a batch", () => {
  const open = async () => {
    const a = await begun();
    await opened(a);
    return a;
  };
  it("gets its yes when it is saved, whole and covers the product page", async () => {
    const a = await open();
    a.write(task("T001", { state: "planned", feature: "", after: "T009" }));
    expect((await a.run(YES)).out).toContain("commit docs/tasks/");
    a.save({
      "docs/product.md": PAPERS["docs/product.md"].concat(
        "| P002 | Return a part | Storekeeper | R001 | The balance goes back | agreed |\n",
        "| P003 | Print | Storekeeper | | It prints | assumed |\n",
        "| P004 | Fax | Storekeeper | | It is faxed | replaced |\n",
      ),
    });
    const { code, out } = await a.run(YES);
    expect(code).toBe(2);
    expect(out).toContain("names no feature");
    expect(out).toContain("comes after T009");
    expect(out).toContain("no task names P001, P002 of");
    a.save(task("T001", { state: "planned" }));
    expect((await a.run([...YES, "--later", "P009"])).out).toContain("P009 is not in");
    expect(await a.line([...YES, "--later", "P002"])).toContain("The yes is to T001. Not in this batch: P002.");
  }, 60_000);
  it("is of one batch, and the next piece takes the next", async () => {
    const a = await open();
    a.save({ ...PLANNED, ...task("T003", { state: "planned", batch: 2 }) });
    expect((await a.run(YES)).out).toContain("more than one batch (1, 2)");
    expect(await a.line([...YES, "--batch", "1"])).toContain("The yes is to T001, T002.");
    // The yes is said again when the list changes, and stays with its batch.
    a.save(task("T004", { state: "planned" }));
    expect(await a.line(YES)).toContain("The yes is to T001, T002, T004.");
    await opened(a, "L003");
    expect(await a.line([...YES, "--piece", "L003"])).toContain("The yes is to T003.");
  }, 60_000);
  it("is told in its order, and what is written for the batch afterwards is told too", async () => {
    const a = await begun();
    await planned(a, PLANNED);
    a.save(code(2));
    expect((await a.run(["task", "T002"])).out).toContain("T002 comes after T001, which is not done");
    a.git("reset", "-q", "--hard", "HEAD~1");
    await build(a, 1);
    await build(a, 2, { after: "T001" });
    a.save(task("T003", { state: "planned" }));
    expect((await a.run(["pass", "6", "--note", "built"])).out).toContain("never told: T003.");
    await build(a, 3);
    await closing(a);
    const { code: ok, out } = await a.run(["check"]);
    expect(ok).toBe(0);
    expect(out).toContain("T003 came after the yes");
    expect(out).toContain("What this cannot know");
  }, 60_000);
});

describe.concurrent("tasks out of the straight line", () => {
  it("a task on the list of another piece is not done before it was told", async () => {
    const a = await begun();
    await planned(a, PLANNED);
    a.save(task("T003", { state: "planned", after: "T002", batch: 2 }));
    await opened(a, "L003");
    expect((await a.run([...YES, "--piece", "L003"])).out).toContain("comes after T002, which is neither done nor");
  }, 60_000);
  it("a task without code of its own says what it brought", async () => {
    const a = await begun();
    await planned(a, PLANNED);
    await build(a, 1);
    a.save(task("T002", { after: "T001" }));
    expect((await a.run(["task", "T002"])).out).toContain("--no-code");
    await a.line(["task", "T002", "--no-code", "The opening stock was loaded"]);
    await closing(a);
    const { code: ok, out } = await a.run(["check"]);
    expect([ok, out]).toEqual([0, expect.stringContaining("T002 brought no code: The opening stock was loaded.")]);
  }, 60_000);
  it("two files with one number are told", async () => {
    const a = await begun();
    await opened(a);
    a.save({ ...task("T001", { state: "planned" }), "docs/tasks/T001-return.md": "# T001\nBatch: 1.\n" });
    expect((await a.run(YES)).out).toContain("have one number");
  }, 60_000);
  it("a repair names no feature", async () => {
    const a = await begun();
    await a.line(["new", "Repair", "--way", "repair", "--fault", "none"], ["start", "6"], YES);
    a.save({ ...code(1), ...task("T001", { feature: "" }) });
    await a.line(["task", "T001"]);
    await closing(a);
    await a.passes();
  }, 60_000);
  it("a task merged by an older check is not judged anew", async () => {
    const a = await begun();
    await planned(a, PLANNED);
    await build(a, 1);
    a.save(task("T001", { until: "" }));
    await a.refused('"Done when" is empty');
    a.land("HEAD");
    await build(a, 2, { after: "T001" });
    await a.passes();
  }, 60_000);
});

describe.concurrent("one page or one feature", () => {
  it("is one checked task with one yes, and leaves the other features alone", async () => {
    const a = await begun();
    await a.line(["new", "Print", "--way", "page"], ["start", "6"]);
    a.save({
      ...PLANNED,
      "docs/product.md": PAPERS["docs/product.md"].concat("| P002 | Print | Storekeeper | | It prints | agreed |\n"),
    });
    expect((await a.run(YES)).out).toContain("is one task, and here are 2");
    a.git("rm", "-q", "docs/tasks/T002-issue.md");
    a.save();
    await a.line(YES);
    await build(a, 1);
    // One page is not merged before its tests and its review, as a task of a batch is.
    await a.refused("station 7 (the tests) is open", "station 8 (the review) is open");
    await closing(a);
    await a.passes();
  }, 60_000);
});

describe.concurrent("before the merge", () => {
  it("a branch on its way is not red for what is still open", async () => {
    const a = await begun();
    await planned(a, PLANNED);
    a.save(code(1));
    const r = await pushed(a);
    expect(r).toMatchObject({ code: 0, out: expect.stringContaining("Nothing is wrong so far") });
    expect(r.out).toContain("Still open before the merge");
    expect(r.out).not.toContain("no station was open");
    // Between two stations too.
    a.git("checkout", "-q", "b");
    await build(a, 1);
    await build(a, 2, { after: "T001" });
    await a.line(["pass", "6", "--note", "built"]);
    a.save();
    expect((await pushed(a)).code).toBe(0);
    a.git("checkout", "-q", "b");
    a.save({ "docs/line/L001.json": "{" });
    expect(await pushed(a)).toMatchObject({ code: 1, out: expect.stringContaining("cannot be read") });
  }, 60_000);
  it("the stop lets papers through, and code once a piece is open for building", async () => {
    const a = await begun();
    a.write({
      ".claude/settings.json": '{ "model": "x", "hooks": { "PreToolUse": [{ "matcher": "Bash", "hooks": [] }] } }',
    });
    await a.line(["init", "--stop"], ["init", "--stop"]);
    const set = JSON.parse(readFileSync(join(a.root, ".claude/settings.json"), "utf8"));
    expect([set.model, set.hooks.PreToolUse.length]).toEqual(["x", 2]);
    a.write({ ".gitignore": "tmp/\n" });
    const ask = (file: string) =>
      a.run(["hook"], {}, JSON.stringify({ tool_name: "Write", tool_input: { file_path: file } }));
    for (const free of ["docs/x.html", "README.md", "tmp/a.ts", "../b.ts"])
      expect(await ask(join(a.root, free))).toEqual({ code: 0, out: "" });
    expect(await ask(join(a.root, "src/new.ts"))).toMatchObject({
      code: 2,
      out: expect.stringContaining("src/new.ts is code"),
    });
    expect((await a.run(["hook"], {}, "what?")).code).toBe(1);
    await opened(a);
    expect((await ask("src/new.ts")).code).toBe(2);
    symlinkSync(a.root, `${a.root}-link`);
    expect((await ask(`${a.root}-link/src/new/b.ts`)).code).toBe(2);
    a.save(PLANNED);
    await a.line(YES);
    // The log of another piece that cannot be read stops nothing.
    a.write({ "docs/line/L001.json": "<<<<<<<" });
    expect((await ask("src/new.ts")).code).toBe(0);
  }, 60_000);
});
