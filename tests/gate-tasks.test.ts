// @ts-expect-error a script without types
import { dead, shots } from "../bin/hadi-gate.mjs";
import { readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  PROOF,
  SEEN,
  REVIEWED,
  SHORT,
  cells,
  fill,
  sheet,
  PAPERS,
  YES,
  app,
  ci,
  opened,
  closing,
  code,
  row,
  planned,
  task,
  type App,
} from "./gate-app";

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
    await a.refused("names no task", "docs/checks/L002.md is missing");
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
    await sheet(a);
    expect(await a.line([...YES, "--later", "P002"])).toContain("The yes is to T001. Not in this batch: P002.");
  }, 60_000);
  it("is of one batch, and the next piece takes the next", async () => {
    const a = await open();
    a.save({ ...PLANNED, ...task("T003", { state: "planned", batch: 2 }) });
    expect((await a.run(YES)).out).toContain("more than one batch (1, 2)");
    await a.line(["checklist", "--batch", "1"]);
    cells(a, 2, "not needed: no page is built", "L002", (no) => /^(?:D3|C1[01])$/.test(no));
    fill(a, 2, "T001");
    expect(await a.line([...YES, "--batch", "1"])).toContain("The yes is to T001, T002.");
    // The yes is said again when the list changes, and stays with its batch.
    a.save(task("T004", { state: "planned" }));
    expect(await a.line(YES)).toContain("The yes is to T001, T002, T004.");
    await opened(a, "L003");
    await sheet(a, "T003", "L003");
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
    await a.line(["new", "Repair", "--way", "repair", "--fault", "none"], ["start", "6"]);
    await sheet(a, "The copy is renewed");
    await a.line(YES);
    a.save({ ...code(1), ...task("T001", { feature: "" }) });
    await a.line(["task", "T001"]);
    // The task brought a rule with it.
    a.save();
    await a.refused("no row for R001");
    await sheet(a);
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
    await sheet(a);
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
    await sheet(a);
    await a.line(YES);
    // The log of another piece that cannot be read stops nothing.
    a.write({ "docs/line/L001.json": "<<<<<<<" });
    expect((await ask("src/new.ts")).code).toBe(0);
  }, 60_000);
});

describe.concurrent("the checklist, with holes planted in it", () => {
  /** A batch of one task up to station 7, with its builder's column still empty. */
  const until7 = async () => {
    const a = await begun();
    await planned(a, task("T001", { state: "planned" }));
    await build(a, 1);
    await a.line(["pass", "6", "--note", "built"], ["start", "7"]);
    a.save();
    return a;
  };
  const PASS7 = ["pass", "7", "--note", "ran"],
    PASS8 = REVIEWED;

  it("the plan gets no yes while an ask has no row, lands nowhere, or a box is empty", async () => {
    const a = await begun();
    await opened(a);
    a.save(task("T001", { state: "planned" }));
    await sheet(a);
    const asks = (line: string) => a.save({ "docs/asks.md": `${PAPERS["docs/asks.md"]}${line}\n` });
    asks("| A002 | See who took it | 2026-01-02 | P001 |");
    expect((await a.run(YES)).out).toContain("no row for A002: checklist adds them");
    expect(await a.line(["checklist"])).toContain("added A002");
    a.save();
    expect((await a.run(YES)).out).toContain('A002, "In the plan": empty');
    fill(a, 2, "T009");
    expect((await a.run(YES)).out).toContain("T009 is nowhere");
    asks("| A002 | See who took it | 2026-01-02 | |");
    expect((await a.run(YES)).out).toContain("A002 lands nowhere");
    asks("| A002 | See who took it | 2026-01-02 | P077 |");
    expect((await a.run(YES)).out).toContain("A002 lands in P077, which is nowhere");
    asks("| A002 | See who took it | 2026-01-02 | P001 |\n| A002 | Another | 2026-01-02 | P001 |");
    expect((await a.run(YES)).out).toContain("has A002 more than once");
    asks("| A002 | See who took it | 2026-01-02 | later: after P001, with P077 |");
    row(a, "A002", 2, "not needed: it comes later");
    a.save();
    await a.line(YES);
  }, 60_000);
  it("a proof is something that opens, and never a word", async () => {
    const files: Record<string, string> = {
      "docs/tests.md": "# Tests\nIssue: seen,\nrefused. Given 5 and then a || b",
      "docs/line-balance.md": "one line",
      ".github/hadi-gate.json": "{}",
      "docs/shots/a.png": "",
    };
    const open = (path: string) => files[path] ?? null;
    for (const [text, why] of [
      ["done", "names nothing that opens"],
      ["https://example.com/x", "names nothing that opens"],
      ["`docs/tests.md`", "not where in it"],
      ["`src/gone.ts:1`", "src/gone.ts is not there"],
      ["[search](../../src/gone.ts)", "src/gone.ts is not there"],
      ["`docs/tests.md:99`", "has no line 99"],
      ['`docs/tests.md` "It was never seen"', "does not stand in docs/tests.md"],
      ['`docs/tests.md` "5" and "never there"', "does not stand in"],
      ["`abcdef1`", "is not there"],
      ["`docs/checks/L002.md:1`", "proves nothing about itself"],
    ])
      expect([text, dead(text!, open)]).toEqual([text, expect.stringContaining(why!)]);
    for (const text of [
      "`docs/tests.md:2`",
      '`docs/tests.md` "Issue: seen, refused"',
      "[tests](../tests.md:2)",
      "`docs/line-balance.md:1`",
      "`.github/hadi-gate.json:1`",
      "`docs/shots/a.png`",
    ])
      expect([text, dead(text, open)]).toEqual([text, null]);
    const a = await until7();
    fill(a, 3, PROOF);
    const says = async (text: string) => {
      row(a, "C4", 3, text);
      a.save();
      return a.run([...PASS7, "--piece", "L002"]);
    };
    expect((await says("")).out).toContain('C4, "Builder\'s proof": empty');
    expect((await says("done")).out).toContain('C4, "Builder\'s proof": it names nothing that opens');
    expect((await says("`src:1`")).out).toContain("src is not there");
    expect((await says("not needed: nothing is searched here")).code).toBe(0);
    a.git("checkout", "-q", ".");
    expect((await says("not seen: no phone was at hand")).code).toBe(0);
    a.git("checkout", "-q", ".");
    a.save({ "docs/more.md": "x = 1 || 2;\n" });
    expect((await says('`docs/more.md` "1 \\|\\| 2"')).code).toBe(0);
  }, 60_000);
  it("the reviewer and the coordinator fill their own column, by themselves and after what it is about", async () => {
    const a = await until7();
    fill(a, 3, PROOF);
    await a.line([...PASS7, "--piece", "L002"], ["start", "8", "--piece", "L002"]);
    a.save();
    const last = async (why: string) => expect((await a.run(PASS8)).out).toContain(why);
    await last('A001, "Reviewer opened": empty');
    // Both columns in one commit.
    row(a, "C1", 3, "`src/t1.ts:1`");
    row(a, "C1", 4, "`src/t1.ts:1`");
    a.save();
    fill(a, 4, PROOF);
    await last('C1: "Reviewer opened" was committed together with what it is about');
    row(a, "C1", 4, PROOF);
    a.save();
    await last('A001, "Coordinator": empty');
    fill(a, 5, "told: shown and agreed", "L002", /^A/);
    // The builder's proof changed after it was opened: the tests close again, and the review does not.
    await a.line(["start", "7", "--why", "a fault"]);
    row(a, "C2", 3, "`src/t1.ts:1`");
    a.save();
    await a.line([...PASS7, "--piece", "L002"], ["start", "8", "--piece", "L002"]);
    a.save();
    await last('C2: what "Reviewer opened" is about was changed after it');
    row(a, "C2", 4, "`src/t1.ts:1`");
    a.save();
    // What was not seen goes to the owner.
    row(a, "C5", 4, "not seen: no printer here");
    a.save();
    await last('C5, "Coordinator": empty');
    row(a, "C5", 5, "told: ok");
    a.save();
    // Told before the reviewer said that it was not seen.
    row(a, "A001", 4, "not seen: no phone");
    a.save();
    await last('A001: what "Coordinator" is about was changed after it');
    row(a, "A001", 5, "told: ok, tomorrow");
    a.save();
    // What the plan left out needs no reviewer.
    for (const [column, text] of [
      [2, "not needed: nothing alerts"],
      [3, ""],
      [4, ""],
    ] as const)
      row(a, "C8", column, text);
    a.save();
    await a.line(PASS8);
    a.save();
    const { code, out } = await a.run(["check"]);
    expect([code, out]).toEqual([0, expect.stringContaining("For the owner, not seen. L002, C5")]);
    // The row of a proof that is taken away afterwards.
    row(a, "C3", 3, "done");
    a.save();
    await a.refused('C3, "Builder\'s proof": it names nothing', "C3: what");
    a.git("reset", "-q", "--hard", "HEAD~1");
    // Another number keeps the hands that filled it.
    await a.line(["renumber", "L002"]);
    a.save();
    await a.passes();
    a.git("reset", "-q", "--hard", "HEAD~1");
    a.land("HEAD");
    // What was merged is not judged again when its proof has moved, and its checklist stays.
    a.save({ "docs/tests.md": "# Tests\nAnother batch.\n" });
    await a.line(["start", "9"], ["pass", "9", "--back", "v1", "--note", "out"]);
    a.save();
    await a.passes();
    a.git("rm", "-q", "docs/checks/L002.md");
    a.save({ "docs/asks.md": "# Asks\n" });
    await a.refused("A001 was taken away", "D1, D2, D3, S01");
  }, 90_000);
  it("adds what is missing and leaves the rest of the sheet as it is", async () => {
    const a = await begun();
    await opened(a);
    a.save({
      ...task("T001", { state: "planned" }),
      "docs/asks.md": `${PAPERS["docs/asks.md"]}| A002 | In the first plan | 2026-01-02 | L001 |\n`,
    });
    await sheet(a);
    const f = join(a.root, "docs/checks/L002.md"),
      text = readFileSync(f, "utf8");
    expect(text).toContain("| A002 | In the first plan |");
    writeFileSync(
      f,
      `${text.replace(/\n\| A002.*/, "")}\nA remark of the reviewer.\n\n| Seen | Where |\n|---|---|\n| x | y |\n`,
    );
    await a.line(["checklist"]);
    expect(readFileSync(f, "utf8")).toBe(
      `${text.replace(/(\| A002 \| In the first plan \|).*/, "$1  |  |  |  |")}\nA remark of the reviewer.\n\n| Seen | Where |\n|---|---|\n| x | y |\n`,
    );
    // Another number takes along what was asked for this piece.
    a.save({ "docs/asks.md": `${PAPERS["docs/asks.md"]}| A003 | For this piece | 2026-01-02 | L002 |\n` });
    await a.line(["renumber", "L002"]);
    expect(readFileSync(join(a.root, "docs/asks.md"), "utf8")).toContain("| For this piece | 2026-01-02 | L003 |");
  }, 60_000);
  it("a branch that takes the main version in is not taken for the hand that filled its boxes", async () => {
    const a = await until7();
    a.git("branch", "old");
    fill(a, 3, PROOF);
    fill(a, 4, PROOF);
    const filled = a.git("rev-parse", "HEAD").trim();
    a.git("checkout", "-q", "old");
    row(a, "C2", 2, "T001, the old rows too");
    a.save();
    a.git("checkout", "-q", "-b", "both", filled);
    row(a, "C9", 4, `${PROOF} once more`);
    a.save();
    a.git("merge", "-q", "-X", "ours", "old");
    expect((await a.run(["check"])).out).not.toContain("committed together");
  }, 60_000);
  it("the pictures name every page and view, before the yes and after the build", async () => {
    expect(
      shots(
        "Orders, by station: `docs/a.png`; **أوامر**\u200f [x](../b.png)؛ ![Late ones](../c.png); `d.png`: Print; --; A `e.png`, B `f.png`",
      ),
    ).toEqual([
      { name: "Orders, by station", files: ["docs/a.png"] },
      { name: "أوامر", files: ["../b.png"] },
      { name: "Late ones", files: ["../c.png"] },
      { name: "Print", files: ["d.png"] },
      { name: "A , B", files: ["e.png", "f.png"] },
    ]);
    const a = await begun();
    await opened(a);
    a.save({ ...task("T001", { state: "planned" }), "docs/shots/a.png": "a", "docs/shots/b.png": "b" });
    await sheet(a);
    const says = async (column: number, text: string, step: string[]) => {
      row(a, "D3", column, text);
      a.save();
      return (await a.run(step)).out;
    };
    expect(await says(2, "T001", YES)).toContain('"T001" has no picture');
    expect(await says(2, "`docs/shots/a.png`", YES)).toContain("does not say which page");
    expect(await says(2, "Orders `docs/shots/a.png`; Late ones", YES)).toContain('"Late ones" has no picture');
    expect(await says(2, "Orders `docs/shots/a.png`; Late ones `docs/shots/c.png`", YES)).toContain("is not there");
    expect(await says(2, "Orders `docs/shots/a.png`; Late ones `docs/shots/a.png`", YES)).toContain("more than one");
    expect(await says(2, "Orders `docs/shots/a.png`, Late ones `docs/shots/c.png`", YES)).toContain("more than one");
    expect(await says(2, "Orders `docs/shots/a.png`; orders `docs/shots/b.png`", YES)).toContain("there twice");
    expect(await says(2, "--", YES)).toContain("names no page");
    expect(await says(2, "Orders `docs/shots/a.png`; Late ones `docs/shots/b.png`", YES)).toContain(
      "The yes is to T001",
    );
    a.save();
    await build(a, 1);
    await a.line(["pass", "6", "--note", "built"], ["start", "7"]);
    fill(a, 3, PROOF, "L002", /^(?!D3|S)/);
    // What is looked at while it runs: a measure, a picture, or why it is not needed.
    for (const [text, why] of [
      ["fine", "neither what was measured"],
      ["looks good now", "neither what was measured"],
      ["12", "neither what was measured"],
      ["8 rows, `docs/shots/none.png`", "docs/shots/none.png is not there"],
    ] as const) {
      row(a, "S03", 3, text);
      a.save();
      expect((await a.run(PASS7)).out).toContain(`S03, "Builder's proof"`);
      expect((await a.run(PASS7)).out).toContain(why);
    }
    expect((await a.run(PASS7)).out).toContain('S24, "Builder\'s proof": empty');
    expect((await a.run(PASS7)).out).not.toContain("S10");
    // Quotes beside a picture stand in no file; beside a paper they do. A link is a picture too.
    for (const good of [
      '`docs/tests.md` "Issue: seen"',
      "![x](docs/shots/a.png)",
      '"8 rows at 1280×720", `docs/shots/b.png`',
    ]) {
      row(a, "S03", 3, good);
      a.save();
      expect((await a.run(PASS7)).out).not.toContain("S03");
    }
    // An ask that nobody opened.
    row(a, "A001", 3, "`src/t1.ts:1`");
    a.save();
    expect((await a.run(PASS7)).out).toContain('A001, "Builder\'s proof": nobody opened it');
    row(a, "A001", 3, "`src/t1.ts:1` in `docs/tests.md`");
    a.save();
    expect((await a.run(PASS7)).out).toContain('A001, "Builder\'s proof": nobody opened it');
    row(a, "A001", 3, PROOF);
    // Names in any language, with spaces.
    for (const [name, there] of [
      ["docs/shots/جديد.png", true],
      ["docs/shots/new الأوامر.png", true],
      ["docs/shots/not there.png", false],
    ] as const) {
      row(a, "S03", 3, `8 rows at 1280, \`${name}\``);
      a.save(there ? { [name]: "x" } : {});
      const { out } = await a.run(PASS7);
      if (there) expect(out).not.toContain("S03");
      else expect(out).toContain("not there.png is not there");
    }
    row(a, "S03", 3, SEEN);
    row(a, "S05", 3, "not needed: it has no table");
    fill(a, 3, SEEN, "L002", /^S(?!10)/);
    const both = "Late ones `docs/shots/b2.html`; orders `docs/shots/a2.png`";
    a.save({ "docs/shots/a2.png": "a2", "docs/shots/b2.html": "b2" });
    expect(await says(3, "Orders `docs/shots/a2.png`", PASS7)).toContain('the yes was given to "Late ones"');
    expect(await says(3, "Orders `docs/shots/a2.png`; Late ones `docs/shots/b.png`", PASS7)).toContain("of the plan");
    expect(await says(3, "not needed: as it was planned", PASS7)).toContain("the yes was given to");
    // What got the yes does not leave the plan without a word.
    row(a, "D3", 3, both);
    expect(await says(2, "Orders `docs/shots/a.png`", PASS7)).toContain(
      '"In the plan": the yes was given to "Late ones"',
    );
    expect(await says(2, "not needed: no page", PASS7)).toContain('"In the plan": the yes was given to "Orders"');
    expect(await says(2, "Orders `docs/shots/a.png`; Late ones `docs/shots/b.png`", PASS7)).toContain("Passed: 6, 7");
    await a.line(["start", "8"]);
    fill(a, 4, PROOF, "L002", /^(?!D3|S)/);
    fill(a, 5, "told: agreed", "L002", /^A/);
    row(a, "D3", 4, "Late ones `docs/shots/b2.html`");
    a.save();
    expect((await a.run(PASS8)).out).toContain('S10, "Reviewer opened": empty');
    fill(a, 4, SEEN, "L002", /^S(?!05)/);
    expect((await a.run(PASS8)).out).toContain('S05, "Reviewer opened": empty');
    row(a, "S05", 4, "not needed: no table there");
    a.save();
    expect((await a.run(PASS8)).out).toContain("Passed: 6, 7, 8");
  }, 60_000);
  it("what is old or switched off has a row for each part, and what goes is told", async () => {
    const a = await begun();
    await opened(a);
    a.save(task("T001", { state: "planned" }));
    await sheet(a);
    const says = async (text: string) => {
      row(a, "C10", 2, text);
      a.save();
      return (await a.run(YES)).out;
    };
    expect(await says("T001")).toContain('C10, "In the plan": names no row such as E001');
    expect(await says("E001, E002")).toContain("E001 has no row in the sheet");
    const f = join(a.root, "docs/checks/L002.md");
    writeFileSync(
      f,
      readFileSync(f, "utf8").replace(
        "| C1 |",
        "| E001 | Search by name | T001 | | | |\n| E002 | Print in colour | not needed: nobody used it | | | |\n| C1 |",
      ),
    );
    // A range in any words hides none that has no row.
    for (const range of ["E001 to E004", "`E001` through `E004`", "E001 وحتى E004", "E001, …, E004", "E004 and E001"])
      expect(await says(range)).toContain('C10, "In the plan": E003 has no row in the sheet');
    expect(await says("E001 (search by name) E002")).toContain("The yes is to T001");
    expect(await says("E001, E002")).toContain("The yes is to T001");
    a.save();
    await build(a, 1);
    await a.line(...SHORT.slice(1, 3));
    fill(a, 3, PROOF);
    await a.line(...SHORT.slice(3));
    fill(a, 4, PROOF);
    fill(a, 5, "told: agreed", "L002", /^A/);
    expect((await a.run(PASS8)).out).toContain('E002, "Coordinator": empty');
    fill(a, 5, "told: they agreed that it goes", "L002", /^E002/);
    // Left out while it was built: told too.
    row(a, "E001", 3, "not needed: dropped");
    a.save();
    row(a, "E001", 4, "not needed: gone too");
    a.save();
    expect((await a.run(PASS8)).out).toContain('E001, "Coordinator": empty');
    row(a, "E001", 5, "told: agreed as well");
    a.save();
    await a.line(PASS8);
  }, 60_000);
  it("a batch that got its yes before the newer lines stood there goes on as it was", async () => {
    const a = await begun(),
      f = join(a.root, "docs/checks/L002.md"),
      log = join(a.root, "docs/line/L002.json");
    const without = () => writeFileSync(f, readFileSync(f, "utf8").replace(/^\| C1[01] .*\n/gm, ""));
    await opened(a);
    a.save(task("T001", { state: "planned" }));
    await sheet(a);
    without();
    a.save();
    expect((await a.run(YES)).out).toContain("has no row for C10, C11");
    // As the version before left it: a yes without a number, and an own row that is not needed and was not told.
    await a.line(["checklist"]);
    cells(a, 2, "not needed: nothing old", "L002", (no) => /^C1[01]$/.test(no));
    a.save();
    await a.line(YES);
    without();
    writeFileSync(log, readFileSync(log, "utf8").replace(/,\s*"sheet": \d/, ""));
    writeFileSync(
      f,
      readFileSync(f, "utf8").replace(
        "| C1 |",
        "| E001 | Print in colour | not needed: nobody used it | | | |\n| C1 |",
      ),
    );
    a.save();
    const { code, out } = await a.run(["check"]);
    expect(out).not.toContain("has no row for");
    expect(out).toContain("an older check that had no C10 and C11");
    expect(code).toBe(0);
    // Said again for something else, checklist adds the newer rows too: they stay open and hold nothing.
    await a.line(["checklist"]);
    a.save();
    expect(readFileSync(f, "utf8")).toContain("| C11 |");
    await a.passes();
    row(a, "C10", 2, "not needed: nothing old");
    row(a, "C10", 4, "not needed: nothing old");
    a.save();
    await build(a, 1);
    await closing(a);
    await a.passes();
    // A row that someone wrote under the number before is their own, and counts.
    row(a, "C10", 1, "Barcode labels");
    row(a, "C10", 2, "T009");
    a.save();
    await a.refused("C10", "T009 is nowhere");
    without();
    a.save();
    // A new yes is given to all of it.
    await a.line(["start", "6", "--why", "one more", "--piece", "L002"]);
    a.save();
    expect((await a.run(YES)).out).toContain("has no row for C10, C11");
  }, 60_000);
  it("each row of the reference lands, and those of the piece are filled before it is finished", async () => {
    const a = await begun(),
      HEAD =
        "| No. | Place | Says | Lands in | In the application | Test and its result | Reviewer worked out |\n|---|---|---|---|---|---|---|\n",
      book = (...rows: string[]) => a.save({ "docs/reference.md": `# The reference\n${HEAD}${rows.join("\n")}\n` }),
      B1 = (rest: string) => `| B001 | p. 12 | Three at most | R001 ${rest}`,
      off = "| B002 | ch. 5 | The paper form | not needed: the form goes away | | | |",
      other = "| B003 | p. 14 | Counted by night | R002 | | | |",
      question = "| B004 | p. 15 | Four, or three | question 3 | | | |",
      last = async (step: string[], ...says: string[]) => {
        const { code, out } = await a.run([...step, "--piece", "L002"]);
        for (const say of says) expect(out).toContain(say);
        expect(code).toBe(2);
        return out;
      };
    await opened(a);
    a.save(task("T001", { state: "planned" }));
    await sheet(a);
    // Before the yes to the plan each row lands somewhere, those of a chapter in a file of its own too.
    a.save({ "docs/reference/02-stock.md": `${HEAD}| B005 | p. 20 | Weighed | R099 | | | |\n${B1("| | | |")}\n` });
    book(B1("| | | |"), "| B006 | p. 21 | Signed | | | | |", off);
    await last(
      YES,
      "docs/reference/02-stock.md, B005: it lands in R099, which is nowhere",
      "docs/reference.md, B006: it lands nowhere",
      "B001: it stands there more than once",
    );
    a.save({ "docs/reference/02-stock.md": `${HEAD}\n${off}\n` });
    book(B1("| | | |").replace("R001", "L001"), "| B007 | p. 9 | Signed | R001, open question | | | |");
    await last(
      YES,
      "02-stock.md: B002 stands in a table without the head",
      "B001: it lands nowhere",
      "B007: it is a question without its number",
    );
    // A list of parts is none of it, however wide, in the one file or beside it.
    a.save({
      "docs/reference/02-stock.md":
        "| Code | Part | a | b | c | d | e |\n|---|---|---|---|---|---|---|\n| B100 | Bolt | 1 | 2 | 3 | 4 | 5 |\n",
      "docs/reference.md": `${HEAD}${B1("| | | |")}\n\n| Code | Part |\n|---|---|\n| B12 | Bolt |\n`,
    });
    const parts = await a.run([...YES, "--piece", "L002"]);
    expect([parts.code, parts.out]).toEqual([
      0,
      expect.stringContaining(
        "Not taken for rows of it: docs/reference.md (B12 …); docs/reference/02-stock.md (B100 …).",
      ),
    ]);
    a.git("checkout", "-q", ".");
    a.git("rm", "-q", "docs/reference/02-stock.md");
    // Heads in bold are the same heads. Under others, in another language or nearly right, nothing would follow the rows.
    for (const [heads, why] of [
      [
        "| **No.** | **Place** | **Says** | **Lands in** | **In the application** | **Test** | **Worked out** |",
        "must close: 1, B001",
      ],
      [
        "| رقم | المكان | بيقول | رايح فين | في التطبيق | الاختبار | المراجع |",
        'B001 stands in a table without the head "Lands in"',
      ],
      [
        "| No. | Page | Words | Lands-in | Code | Test | Reviewer |",
        'B001 stands in a table without the head "Lands in"',
      ],
    ] as const) {
      a.save({ "docs/reference.md": `${heads}\n|---|---|---|---|---|---|---|\n${B1("| | | |")}\n` });
      expect((await a.run([...YES, "--piece", "L002"])).out).toContain(why);
      a.git("checkout", "-q", ".");
    }
    // However it is written: nearly the head, a sign or a dash at the number, cut off by a blank line, or without the bar before it.
    for (const [rest, said] of [
      [`${HEAD.replace("Lands in", "Land in")}| **B002** | p. 1 | New | R002 | | | |`, "**B002**"],
      [`${HEAD.replace("Lands in", "Where")}| B-002 | p. 1 | New | R002 | | | |`, "B-002"],
      ["| B-002 | p. 1 | New | R002 | | | |", "B-002"],
      ["| B001 | p. 12 | Three at most | R002 | | | |", "B001"],
      [
        "| B001.1 | p. 12 | Three at most | R001 | | | |\n| B014 (new) | p. 1 | New | R001 | | | |",
        "B001.1, B014 (new)",
      ],
      [`${HEAD.replace("Lands in", "Land in")}| 1 | p. 1 | New | R001 | | | |`, "1"],
      [`${HEAD.replace("Lands in", "Land in")}| B001 | p. 1 | New | R001 | | | |`, "B001"],
      ["B002 | p. 1 | New | R002 | | |", "B002"],
      ["| رقم | رايح فين |\n|---|---|\n| [B002](x.md) | R002 |", "[B002](x.md)"],
    ] as const) {
      book(B1("| | | |"), "", rest);
      await last(YES, `docs/reference.md: ${said} stands in a table without the head`);
    }
    // Cells that do not stand under their heads.
    book(B1("| | | |"), "| B002 | p. 1 | One | two | R002 | | | |");
    await last(YES, "the cells of B002 do not stand under their heads");
    // What names a rule of this piece in a shape of its own is told at the step, and not only by the check.
    book(B1("| | | |"), "\n| رقم | رايح فين |\n|---|---|\n| 1 | R001 |\n| 2 | R002 |");
    const loose = (await a.run([...YES, "--piece", "L002"])).out;
    expect(loose).toContain('Nothing follows it. docs/reference.md: "1 | R001" names what L002 builds');
    expect(loose).not.toContain("2 | R002");
    a.git("checkout", "-q", ".");
    // A list of places in the store and one of answers are none of it, whatever head they share with it.
    book(
      B1("| | | |"),
      "\n| Bin | Place | Holds |\n|---|---|---|\n| B12 | Hall 2 | Bolts |",
      "\n| No. | Says | The application | Answer |\n|---|---|---|---|\n| B001 | 3 | 4 | 3, see R002 |",
    );
    expect((await a.run([...YES, "--piece", "L002"])).out).toContain("(B12 …); docs/reference.md (B001 …)");
    a.git("checkout", "-q", ".");
    // So is a narrow list where the work has no reference at all.
    a.git("rm", "-q", "docs/reference.md");
    a.save({
      "docs/reference/02-stock.md": "| Code | Part | Size | Kilos |\n|---|---|---|---|\n| B100 | Bolt | 1 | 2 |\n",
    });
    expect((await a.run([...YES, "--piece", "L002"])).out).toContain("must close: 0. Hold");
    a.git("checkout", "-q", ".");
    a.git("rm", "-q", "docs/reference/02-stock.md");
    // A row that names only a piece nobody asks for it.
    const start = a.git("rev-parse", "HEAD");
    await a.line(["new", "A colour", "--way", "short"]);
    book(B1("| | | |"), "| B008 | p. 9 | Signed | L003 | | | |");
    await last(YES, "B008: nobody answers for it: L003 is finished, a plan, a short change");
    // Nor does it when that piece is finished and left the row empty.
    const short = join(a.root, "docs/line/L003.json"),
      over = JSON.parse(readFileSync(short, "utf8")) as { log: object[] },
      then = new Date().toISOString();
    for (const station of [6, 7, 8])
      over.log.push({ at: then, do: "start", station }, { at: then, do: "pass", station, note: "done", mark: "x" });
    writeFileSync(short, JSON.stringify(over, null, 2));
    a.save();
    await last(YES, "B008: nobody answers for it: L003 is finished");
    // One that is filled was done by it.
    book(B1("| | | |"), "| B008 | p. 9 | Signed | L003 | `src/a.ts:1` | 3 | 3 from the page |");
    expect((await a.run([...YES, "--piece", "L002"])).out).toContain("must close: 1, B001");
    a.git("reset", "-q", "--hard", start);
    // Another table in that folder is none of it; a number with a sign, or under other heads, would be followed by nobody.
    a.save({ "docs/reference/02-stock.md": "| Code | Part |\n|---|---|\n| B100 | Bolt |\n" });
    book(B1("| | | |").replace("B001", "**B001**"), "| B07a | p. 9 | Signed | later: next year | | | |");
    expect(await last(YES, '"**B001**", "B07a" is no number of a row')).not.toContain("B100");
    a.save({ "docs/reference.md": `${HEAD.replace("Lands in", "Where")}${B1("| | | |")}\n` });
    await last(YES, 'B001 stands in a table without the head "Lands in"');
    book(B1("| | | |"), off, other, question);
    a.write({ "docs/reference.md": `${readFileSync(join(a.root, "docs/reference.md"), "utf8")}\n` });
    await last(YES, "commit docs/checks");
    a.save();
    expect(await a.line([...YES, "--piece", "L002"])).toContain("must close: 1, B001");
    a.save();
    await build(a, 1);
    // The builder's boxes before the tests are passed.
    await a.line(...SHORT.slice(1, 3).map((s) => [...s, "--piece", "L002"]));
    fill(a, 3, PROOF, "L002", /^[^S]/);
    fill(a, 3, SEEN);
    const PASS7 = SHORT[3]!;
    const out = await last(PASS7, 'B001: "In the application": empty', 'B001: "Test and its result": empty');
    for (const no of ["B002", "B003", "B004", "Reviewer worked out"]) expect(out).not.toContain(no);
    book(B1("| yes | done | |"), off, other, question);
    await last(PASS7, "it names nothing that opens", "it does not say what came out");
    book(B1("| `src/t1.ts:900` | not seen: no time | |"), off, other, question);
    await last(PASS7, "has no line 900", 'says so under "Lands in"');
    book(B1("| `docs/system.md:3` | not run yet, waits for data | |"), off, other, question);
    await last(PASS7, "a paper is no place in the application", "it does not say what came out");
    // Neither a line of a paper beside the code, nor the name of the test or of a task, nor the number of a rule.
    for (const [place, result] of [
      ["`src/t1.ts`, `docs/system.md:3`", "`three at most, example 2`"],
      ['`docs/system.md#rules` "Three open issues"', "not run yet, waits for T004"],
    ] as const) {
      book(B1(`| ${place} | ${result} | |`).replace("R001", "R001, L001"), off, other, question);
      await last(PASS7, 'B001: "In the application"', 'B001: "Test and its result": it does not say');
    }
    for (const open of ["question 3, R001", "R001, question (3)", "R001, L001, question Q3", "R001، سؤال رقم ٣"]) {
      book(B1("| `src/t1.ts:1` | `three at most`: 3 | |").replace("R001", open), off, other, question);
      await last(PASS7, "B001: it is still a question");
    }
    // Dates and codes are no result, unless they were seen in quotes.
    book(B1("| `src/t1.ts:1` | 2026-03-14, M8 | |"), off, other, question);
    await last(PASS7, 'B001: "Test and its result": it does not say');
    // A link that leaves the repository, and a folder with a dot in its name.
    a.save({ "src/v1.page/x.ts": "export const x = 1;\n" });
    for (const place of ["[code](../../src/t1.ts:1)", "`src/v1.page:1`"]) {
      book(B1(`| ${place} | 3 | |`), off, other, question);
      const said = await last(PASS7, 'B001: "In the application"');
      expect(said).not.toMatch(/ at .*mjs:\d/);
    }
    // A piece that nobody asks does not take the row along: the plan, and one that is not there to be asked.
    book(B1("| | | |").replace("R001", "R001, L001"), off, other, question);
    await last(PASS7, 'B001: "In the application": empty');
    // A chapter that is taken in for the next piece does not hold this one.
    a.save({
      "docs/reference/03-next.md": `${HEAD}| B030 | p. 30 | New | | | | |\n| **B031** | p. 31 | New | R002 | | | |\n`,
    });
    book(B1('| `src/t1.ts:1` | "M8", "2026-03-14" | |'), off, other, question);
    a.save({ "docs/reference.md": readFileSync(join(a.root, "docs/reference.md"), "utf8").replace(/\n/g, "\r\n") });
    await a.line([...PASS7, "--piece", "L002"]);
    a.git("checkout", "-q", ".");
    // What this piece builds is held, in whatever shape the chapter brings it.
    for (const [row, why] of [
      ["| **B031** | p. 31 | New | R001 | | | |", '"**B031**" is no number of a row'],
      ["\n| B032 | p. 32 | New | R001 | | | |", "B032 stands in a table without the head"],
      ["\n| رقم | رايح فين |\n|---|---|\n| B034 | R001 |", "B034 stands in a table without the head"],
      ["| B035 | New | R001 | | | |", 'B035: it names what L002 builds, and not under "Lands in"'],
      [
        "| B033 | p. 33 | New | R002 | | | |\n| B033 | p. 33 | New | R001 | | | |",
        "B033: it stands there more than once",
      ],
    ] as const) {
      a.save({ "docs/reference/03-next.md": `${HEAD}| B030 | p. 30 | New | | | | |\n${row}\n` });
      await last(PASS7, why);
    }
    // What cannot be held for certain is told at the step: a number that is there already, and a row whose end is lost.
    a.save({
      "docs/reference/03-next.md": `${HEAD}| B036 | p. 36 | New | R-001 | | | |\n\n| رقم | رايح فين |\n|---|---|\n| B001 | R001 |\n`,
    });
    book(B1('| `src/t1.ts:1` | "M8" | |'), off, other, question);
    const heard = await a.run([...PASS7, "--piece", "L002"]);
    expect([heard.code, heard.out]).toEqual([0, expect.stringContaining('03-next.md: "B001 | R001" names what L002')]);
    expect(heard.out).toContain("B036 of the reference: nothing readable");
    a.git("checkout", "-q", ".");
    a.git("rm", "-q", "docs/reference/03-next.md");
    // In quotes too a dash, a number of ours and "not run yet" are no result.
    for (const said of [
      "not run yet",
      "It did not run",
      "not yet",
      "not run yet, waits for data",
      "to be done",
      "-",
      "R001",
      "B001, R001",
    ]) {
      book(B1(`| \`src/t1.ts:1\` | "${said}" | |`), off, other, question);
      await last(PASS7, 'B001: "Test and its result": it does not say');
    }
    // A row of the same rule that names another piece under way is that piece's; once a piece nobody asks is named, it is this one's.
    const at = a.git("rev-parse", "HEAD"),
      theirs = (piece: string) =>
        book(B1("| `src/t1.ts:1` | 3 | |"), `| B008 | p. 9 | Same rule | R001, ${piece} | | | |`, off, other, question);
    await a.line(["new", "The page", "--way", "page"]);
    await a.line(["new", "A colour", "--way", "short"]);
    theirs("L003");
    await a.line([...PASS7, "--piece", "L002"]);
    a.git("checkout", "-q", ".");
    theirs("L004");
    await last(PASS7, 'B008: "In the application": empty. If L004 filled it, take the main version in first');
    // A plan that got its yes before the check read these rows is not asked for them either.
    theirs("L003");
    const early = join(a.root, "docs/line/L003.json"),
      line3 = JSON.parse(readFileSync(early, "utf8")) as { log: object[] },
      when = new Date().toISOString();
    line3.log.push(
      { at: when, do: "start", station: 6 },
      { at: when, do: "yes", station: 6, by: "owner", says: "yes", tasks: ["T002"], sheet: 3 },
    );
    writeFileSync(early, JSON.stringify(line3, null, 2));
    a.save();
    await last(PASS7, 'B008: "In the application": empty');
    // One that turned out to be a plan of batches after this yes: it is told, and holds nobody up who was reviewed.
    const plan = JSON.parse(readFileSync(join(a.root, "docs/line/L001.json"), "utf8")) as { piece: string };
    writeFileSync(early, JSON.stringify({ ...plan, piece: "L003" }, null, 2));
    a.save();
    await a.line([...PASS7, "--piece", "L002"]);
    a.save();
    expect((await a.run(["check"])).out).toContain("B008 of the reference names L003, which builds nothing itself");
    // A log of another piece that cannot be read is a fault to put right, and does not break the check.
    const whole = readFileSync(early, "utf8");
    writeFileSync(early, `<<<<<<< ours\n${whole}`);
    a.save();
    expect((await a.run(["check"])).out).toContain("L003.json: it cannot be read");
    writeFileSync(early, whole);
    a.save();
    // Nor a piece that had no row at all when it got its yes.
    const own = join(a.root, "docs/line/L002.json"),
      none = JSON.parse(readFileSync(own, "utf8")) as { log: { rows?: string[] }[] };
    for (const step of none.log) delete step.rows;
    writeFileSync(own, JSON.stringify(none, null, 2));
    a.save();
    const told = await a.run(["check"]);
    expect(told.out).toContain("B008 of the reference names L003, which builds nothing itself");
    expect(told.out).not.toContain("B008: ");
    a.git("reset", "-q", "--hard", at);
    // What was in the plan leaves it by a new yes, in whatever way it goes.
    for (const gone of ["later: no time left", "R002"]) {
      book(B1("| | | |").replace("R001", gone), off, other, question);
      await last(PASS7, "B001 of the reference stood in the plan that got the yes");
    }
    book(off, other, question);
    await last(PASS7, "B001 of the reference stood in the plan that got the yes");
    // The words of a message are a result, also when they begin like one that is none, and so is a code.
    for (const said of ["Not done: return one first", "Later deliveries are refused", "B100"]) {
      book(B1(`| \`src/t1.ts:1\` | "${said}" | |`), off, other, question);
      await a.line([...PASS7, "--piece", "L002"]);
      a.git("checkout", "-q", ".");
    }
    // A link as it works from where the row stands, and a name beside the place.
    book(B1('| `t1()` in [the code](../src/t1.ts:1) | "Return one first" | |'), off, other, question);
    await a.line([...PASS7, "--piece", "L002"]);
    a.git("checkout", "-q", ".");
    book(B1("| `src/t1.ts:1` | `three at most`: 3 | |"), off, other, question);
    await a.line([...PASS7, "--piece", "L002"], ["start", "8", "--piece", "L002"]);
    a.save();
    fill(a, 4, '`docs/reference.md` "B001"', "L002", /^R/);
    fill(a, 4, PROOF, "L002", /^[^S]/);
    fill(a, 4, SEEN);
    fill(a, 5, "told: shown and agreed", "L002", /^A/);
    // The reviewer's box is empty: neither the step nor the check lets it through.
    await last(REVIEWED, 'B001: "Reviewer worked out": empty');
    book(B1("| `src/t1.ts:1` | `three at most`: 3 | 3 from the page |"), off, other, question);
    await a.line([...REVIEWED, "--piece", "L002"]);
    a.save();
    const { code, out: said } = await a.run(["check"]);
    expect([code, said]).toEqual([0, expect.stringContaining("still a question: B004")]);
    book(B1("| `src/t1.ts:1` | `three at most`: 3 | |"), off, other, question);
    await a.refused('B001: "Reviewer worked out": empty');
    // A plan that got its yes from an older check is not asked.
    const log = join(a.root, "docs/line/L002.json");
    writeFileSync(log, readFileSync(log, "utf8").replace(/"sheet": 4/, '"sheet": 3'));
    a.save();
    await a.passes();
    a.git("reset", "-q", "--hard", "HEAD~1");
    // Another number takes its rows along; a row moves to its chapter, and does not vanish once it is on the main version.
    book(B1("| `src/t1.ts:1` | `three at most`: 3 | 3 from the page |").replace("R001", "R001, L002"), off, question);
    await a.passes();
    await a.line(["renumber", "L002"]);
    expect(readFileSync(join(a.root, "docs/reference.md"), "utf8")).toContain("R001, L003");
    a.git("checkout", "-q", ".");
    a.git("clean", "-qfd");
    a.land("HEAD");
    book(question);
    a.save({ "docs/reference/02-stock.md": `${HEAD}${off}\n` });
    await a.refused("docs/reference: B001 was taken away");
    book(B1("| | | |").replace("R001", "R001, L002"), question);
    expect((await a.run(["check"])).out).toContain(
      "B001 of the reference had its place and result on the main version",
    );
  }, 240_000);
  it("a short change has none, and a piece from before goes on without one", async () => {
    const a = await begun();
    await a.line(["new", "Small", "--way", "short"], ["start", "6"]);
    expect((await a.run(["checklist"])).out).toContain("a short change has no checklist");
    a.save(code(1));
    await a.line(...SHORT.slice(1), PASS8);
    a.save();
    await a.passes();
    a.git("reset", "-q", "--hard", "origin/main");
    await planned(a, task("T001", { state: "planned" }));
    a.git("rm", "-q", "docs/checks/L002.md");
    a.save();
    a.land("HEAD");
    await build(a, 1);
    await a.line(...SHORT.slice(1), PASS8);
    a.save();
    await a.passes();
  }, 60_000);
});
