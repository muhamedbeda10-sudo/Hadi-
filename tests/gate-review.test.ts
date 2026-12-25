import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { PAPERS, answer, asked, batch, code, task, written } from "./gate-app";

const ROWS = "# Asks\n| No. | Asked | Date | Lands in |\n|---|---|---|---|\n";
/** An application with an open pull request 7, and a way to look at it as it stands. */
const opened = async (files: Record<string, string>, more: string[] = []) => {
  const { a, state, key, ci } = await asked(more);
  a.git("checkout", "-q", "-B", "work", "origin/main");
  const push = (some: Record<string, string> = {}) => {
    const sha = a.save(some);
    state.pr = { ...state.pr, head: { sha } };
    a.git("push", "-q", "-f", "origin", "HEAD:refs/pull/7/head");
    return sha;
  };
  state.read = [];
  push(files);
  const says = async () => {
    const { code: ends, out } = await a.run(["check", "--pr", "7"], key);
    return `${ends} ${out}`;
  };
  const review = async (...words: string[]) => (await a.run(["review", "7", "--by", "a reader", ...words], key)).out;
  return { a, state, key, ci, push, says, review };
};
const READ = ["--note", "Read whole, nothing left"],
  SMALL = [...READ, "--small", "one column"];
const page = (words: string, look = "a", sum = "a + b") =>
  `export const Page = ({ a, b }) => (\n  <p className="${look}" title="${words}">\n    ${words} <b>{${sum}}</b>\n  </p>\n);\n`;

describe.concurrent("one reading of all that goes out", () => {
  it("is said by one command, as a comment, and nothing is committed for it", async () => {
    const { a, state, push, says, review } = await opened(code(1));
    expect(await says()).toMatch(/^1[\s\S]*nobody has read it/);
    expect(await review(...READ)).toContain("it counts as large work");
    expect(await review("--small", "one column")).toContain("--note is missing");
    a.write({ "src/t1.ts": "export const t1 = 2;\n" });
    expect(await review(...SMALL)).toContain("not committed");
    a.save();
    expect(await review(...SMALL)).toContain("is not in #7: push it");
    push();
    expect(state.read).toEqual([]);
    expect(await review(...SMALL)).toContain("with 1 file of code");
    expect(a.git("status", "--porcelain")).toBe("");
    expect((state.read[0] as any).body).toContain("Read whole, nothing left");
    expect(await says()).toMatch(/^0 Every gate is closed/);
  }, 60_000);
  it("stands while nothing changes that could touch a calculation, data or a permission", async () => {
    const { a, state, push, says, review } = await opened({ ...code(1), "src/page.tsx": page("Parts") });
    await review(...SMALL);
    const read = a.git("rev-parse", "HEAD");
    const again = async (files: Record<string, string>) => {
      a.git("reset", "-q", "--hard", read);
      push(files);
      return says();
    };
    const slight: Record<string, string>[] = [
      { "docs/notes.md": "x\n", "README.md": "x\n", "docs/shots/a.png": "x" },
      { "src/look.css": "p { color: red }\n", "public/logo.webp": "x" },
      { "src/page.tsx": page("All the parts", "a wide") },
      { "src/new.test.ts": 'it("adds", () => {});\n' },
    ];
    for (const files of slight) expect([files, await again(files)]).toEqual([files, expect.stringMatching(/^0 /)]);
    const touching: Record<string, string>[] = [
      { "src/page.tsx": page("Parts", "a", "a - b") },
      { "src/page.tsx": page("Parts of 5") },
      { "src/t1.ts": "export const t1 = 2;\n" },
      { "src/logo.svg": "<svg onload='x()'/>" },
      { "src/new.test.ts": 'it.only("adds", () => {});\n' },
      { "pages/new.test.ts": 'it("adds", () => {});\n' },
      { "src/limits.json": "{}\n" },
      { "docs/system.md": PAPERS["docs/system.md"].replace("Waste is 5", "Waste is 6") },
    ];
    for (const files of touching)
      expect([files, await again(files)]).toEqual([
        files,
        expect.stringMatching(/^1[\s\S]*changed since it was read[\s\S]*may touch a calculation, data or a permission/),
      ]);
    // What changed is read alone, and that is enough.
    expect(await review("--note", "The repair alone")).toContain("Written on #7");
    expect(await says()).toMatch(/^0 /);
    // What the main version brought meanwhile was read there. One that was altered on the way in was not.
    const branch = a.git("rev-parse", "HEAD");
    a.git("checkout", "-q", "main");
    a.save(code(5));
    a.publish();
    a.git("checkout", "-q", "work");
    a.git("merge", "-q", "--no-edit", "main");
    push();
    expect(await says()).toMatch(/^0 /);
    a.write({ "src/t5.ts": "export const t5 = 6;\n" });
    a.git("commit", "-qa", "--amend", "--no-edit");
    push();
    expect(await says()).toMatch(/^1[\s\S]*src\/t5\.ts/);
    // Its commit is nowhere any more.
    a.git("checkout", "-q", "main");
    state.read = [written(answer("1".repeat(40)))];
    a.git("checkout", "-q", "work");
    expect(await says()).toContain("which is not here any more: read it again");
    expect(branch).not.toBe(read);
  }, 120_000);
  it("counts from who works here, and as it was written", async () => {
    const { a, state, says } = await opened(code(1));
    const at = a.git("rev-parse", "HEAD"),
      outside = { user: { login: "someone" }, author_association: "NONE" };
    for (const [read, why] of [
      [written(answer(at), outside), "someone does not work in this repository"],
      [written(answer(at), { updated_at: "2036-01-01T00:00:00Z" }), "it was edited"],
      [written(`> ${answer(at)}`), "nobody has read it"],
      [written(`${answer(at)}\nmore`), "nobody has read it"],
    ] as const) {
      state.read = [read];
      expect(await says()).toMatch(/^1/);
      expect(await says()).toContain(why);
    }
    state.read = [written(answer(at), { ...outside, author_association: "COLLABORATOR" })];
    expect(await says()).toMatch(/^0/);
    // Where only those who work in it may write, everybody does.
    state.read = [written(answer(at), outside)];
    state.pr = { ...state.pr, base: { ref: "main", repo: { default_branch: "main", private: true } as never } };
    expect(await says()).toMatch(/^0/);
  }, 60_000);
  it("that found harm holds until something is changed, and a repair of the look is not read again", async () => {
    const { push, says, review } = await opened({ ...code(1), "src/a.css": "p { width: 1px }\n" });
    await review(...SMALL, "--repair", "The page is -->cut<!-- on a phone @someone");
    expect(await says()).toContain("the reader found what does harm, and nothing is changed since: The page is -->cut");
    push({ "docs/notes.md": "x\n" });
    expect(await says()).toMatch(/^1/);
    push({ "src/a.css": "p { width: 100% }\n" });
    expect(await says()).toMatch(/^0[\s\S]*Not read again, looks and words alone: src\/a\.css/);
  }, 60_000);
  it("speaks of each ask of the owner that lands in it", async () => {
    const asks = (...rows: string[]) => ({
      "docs/asks.md": ROWS + rows.map((to, i) => `| A00${i + 1} | Ask | 2026-01-01 | ${to} |\n`).join(""),
    });
    const { push, says, review, state } = await opened({
      ...code(1),
      ...task("T009"),
      ...asks("#7", "#77", "later: next week, not #7", "T009"),
    });
    expect(await review(...SMALL)).toContain("does not speak of A001, A004 of docs/asks.md");
    expect(await review(...SMALL, "--asks", "all of them")).toContain('--asks is such as "A001 done');
    expect(await review(...SMALL, "--asks", "A001 done, A004 missing")).toContain("Written on #7");
    expect(await says()).toContain("the reader says that A004 of docs/asks.md is missing");
    push(code(2));
    await review("--note", "The repair alone", "--asks", "A004: done");
    expect(await says()).toMatch(/^0/);
    // One that was written into it afterwards, one that lands nowhere, and one that is gone.
    push(asks("#7", "#7", "later: next week", "T009", ""));
    expect(await says()).toContain("does not speak of A002");
    expect(await says()).toContain("A005 lands nowhere");
    expect(state.read).toHaveLength(2);
  }, 60_000);
  it("large work stands on the owner's yes to its drawing, and several releases may stand on one", async () => {
    const { a, push, says, review } = await opened({ ...code(1), ...task("T001", { state: "planned", checked: "" }) });
    expect((await a.run(["plan", "Orders", "--says", "go"])).out).toContain('"Checked by" does not say ok');
    a.save(task("T001", { state: "planned" }));
    expect((await a.run(["plan", "Orders"])).out).toContain("--says is missing");
    expect(await a.line(["plan", "Orders", "--says", "go"])).toContain("docs/line/L002.json");
    push();
    expect(await review(...READ)).toContain("Written on #7");
    expect(await says()).toMatch(/^0 Every gate is closed \(L002\)/);
    // It is on the main version now, and the next release names it.
    a.land("HEAD");
    push(code(2));
    expect(await review(...READ, "--plan", "L009")).toContain("L009.json holds no yes");
    expect(await review(...READ, "--plan", "L001")).toContain("L001.json holds no yes");
    expect(await review(...SMALL, "--plan", "L002")).toContain("not both");
    expect(await review(...READ, "--plan", "L002")).toContain("Written on #7");
    expect(await says()).toMatch(/^0/);
  }, 60_000);
  it("is not held up by a file from before that is half way", async () => {
    const { a, says, push, review } = await opened({});
    batch(a, code(1));
    push();
    expect(await says()).toMatch(/^0/);
    // It is changed after that review: the new way takes over.
    push(code(2));
    expect(await says()).toContain("nobody has read it");
    await review(...READ);
    expect(await says()).toMatch(/^0/);
  }, 60_000);
  it("takes back no yes of the owner's, whoever's name it carries", async () => {
    const { a, state, key, yes, head } = await asked();
    a.git("checkout", "-q", "b");
    // On the owner's own computer nothing marks it as Claude's.
    state.read = [written(answer(head, { note: "No fault is left" }), { performed_via_github_app: null })];
    state.comments = [{ ...yes, created_at: "2025-12-31T01:00:00Z", updated_at: "2025-12-31T01:00:00Z" }];
    expect((await a.run(["check", "--pr", "7"], key)).code).toBe(0);
  }, 60_000);
  it("is found after the merge too, where its commits are on the pull request alone", async () => {
    const { a, state, ci, review } = await opened(code(1));
    await review(...SMALL);
    const before = a.git("rev-parse", "origin/main");
    a.git("checkout", "-q", "-B", "main", "origin/main");
    a.git("merge", "-q", "--squash", "work");
    const after = a.save();
    a.publish();
    const other = join(a.root, "../fresh");
    a.git("clone", "-q", "--branch", "main", "--single-branch", join(a.root, "../hub.git"), other);
    a.git("branch", "-D", "work");
    for (const ref of a.git("for-each-ref", "--format=%(refname)", "refs/hadi").split("\n"))
      a.git("update-ref", "-d", ref);
    a.git("reflog", "expire", "--expire=now", "--all");
    a.git("gc", "-q", "--prune=now");
    expect(await ci("push", { before, after })).toMatchObject({
      code: 0,
      out: expect.not.stringContaining("past the gates"),
    });
    state.read = [];
    expect((await ci("push", { before, after })).code).toBe(1);
  }, 60_000);
});
