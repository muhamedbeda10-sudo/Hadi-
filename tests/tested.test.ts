import { execFile, execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
// @ts-expect-error a script without types
import { passed } from "../bin/hadi-tested.mjs";

const clean: (() => void)[] = [];
afterEach(() => {
  for (const c of clean.splice(0)) c();
});

/** Checks as GitHub keeps them, from "name:result:who ran it". */
const runs = (checks: string[]) =>
  checks.map((c) => {
    const [name, conclusion, slug = "github-actions"] = c.split(":");
    return { name, conclusion, app: { slug } };
  });
/** A real repository with a change on a branch, and a GitHub that answers from it. */
async function merged(
  how: "merge" | "squash",
  { moved = false, takenIn = false, extra = false, env = {}, broken = false } = {},
) {
  const root = mkdtempSync(join(tmpdir(), "hadi tested "));
  clean.push(() => rmSync(root, { recursive: true, force: true }));
  const git = (...a: string[]) =>
    execFileSync("git", ["-c", "user.name=a", "-c", "user.email=a@example.com", ...a], {
      cwd: root,
      encoding: "utf8",
    }).trim();
  const save = (f: string, text = f) => {
    writeFileSync(join(root, f), text);
    git("add", ".");
    git("commit", "-qm", f);
  };
  git("init", "-qb", "main");
  save("first");
  git("checkout", "-qb", "change");
  save("change");
  git("checkout", "-q", "main");
  if (moved || takenIn) save("other");
  if (takenIn) {
    git("checkout", "-q", "change");
    git("merge", "-q", "--no-edit", "main");
    git("checkout", "-q", "main");
  }
  const head = git("rev-parse", "change");
  if (how === "merge") git("merge", "-q", "--no-ff", "--no-commit", "change");
  else git("merge", "-q", "--squash", "change");
  if (extra) {
    writeFileSync(join(root, "slipped in"), "x");
    git("add", ".");
  }
  git("commit", "-qm", "merged");
  const sha = git("rev-parse", "HEAD");

  const server = createServer((q, r) => {
    const path = q.url!.replace("/repos/team/store/", "").split("?")[0]!;
    const commit = path.match(/^git\/commits\/(\w+)$/)?.[1];
    const pair = path.match(/^compare\/(\w+)\.\.\.(\w+)$/);
    const body = commit
      ? {
          tree: { sha: git("rev-parse", `${commit}^{tree}`) },
          parents: git("log", "-1", "--format=%P", commit)
            .split(" ")
            .filter(Boolean)
            .map((p) => ({ sha: p })),
        }
      : pair
        ? { behind_by: Number(git("rev-list", "--count", `${pair[2]}..${pair[1]}`)) }
        : path === `commits/${sha}/pulls`
          ? [{ number: 7, merge_commit_sha: sha, head: { sha: head } }]
          : path === "issues/7/events"
            ? []
            : path === `commits/${head}/check-runs`
              ? { total_count: 1, check_runs: runs(["tests (a, 22):success"]) }
              : null;
    r.statusCode = broken ? 500 : body ? 200 : 404;
    r.end(JSON.stringify(body));
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  clean.push(() => server.close());
  const file = join(root, "..", `${sha}.out`);
  writeFileSync(file, "");
  clean.push(() => rmSync(file, { force: true }));
  const said = await new Promise<string>((done, fail) =>
    execFile(
      process.execPath,
      [join(process.cwd(), "bin/hadi-tested.mjs"), "tests (a, 22)"],
      {
        env: {
          ...process.env,
          GH_TOKEN: "t",
          GITHUB_API_URL: `http://127.0.0.1:${(server.address() as { port: number }).port}`,
          GITHUB_REPOSITORY: "team/store",
          GITHUB_EVENT_NAME: "push",
          GITHUB_RUN_ATTEMPT: "1",
          GITHUB_SHA: sha,
          GITHUB_OUTPUT: file,
          ...env,
        },
      },
      (e, out) => (e ? fail(e) : done(out)),
    ),
  );
  return `${readFileSync(file, "utf8").trim()} ${said}`;
}

describe("the same files are not tested twice after a merge", () => {
  it.each(["merge", "squash"] as const)("says so for a %s that changed nothing", async (how) => {
    expect(await merged(how)).toMatch(/^passed=yes .*the same files passed/);
    expect(await merged(how, { takenIn: true })).toMatch(/^passed=yes/);
  });
  it.each(["merge", "squash"] as const)("runs everything after a %s of what was not tested", async (how) => {
    expect(await merged(how, { moved: true })).toMatch(/^passed=no .*had moved on/);
    expect(await merged(how, { extra: true })).toMatch(/^passed=no .*changed files/);
  });
  /** The same answers without a repository: a pull request whose files went in as they were. */
  const told = (checks: string[], events: string[] = [], more = 0) =>
    passed(
      async (path: string) =>
        path === "git/commits/merged"
          ? { tree: { sha: "files" }, parents: [{ sha: "before" }, { sha: "head" }] }
          : path === "git/commits/head"
            ? { tree: { sha: "files" } }
            : path === "commits/merged/pulls"
              ? [{ number: 7, merge_commit_sha: "merged", head: { sha: "head" } }]
              : path.startsWith("issues/7/events")
                ? events.map((event) => ({ event }))
                : path.startsWith("compare/before...head")
                  ? { behind_by: 0 }
                  : { total_count: checks.length + more, check_runs: runs(checks) },
      "merged",
      ["tests (a, 22)"],
    );
  it.each([
    [["tests (a, 22):failure"], "did not pass"],
    [["tests (a, 22):skipped"], "did not pass"],
    [["tests (a, 22):null"], "did not pass"],
    [["tests (a, 22):cancelled", "tests (a, 22):skipped"], "did not pass"],
    [["tests (a, 22):success", "tests (a, 22):null"], "did not pass"],
    [["tests (a, 22):skipped", "tests (a, 22):success", "tests (a, 22):failure"], "did not pass"],
    [["tests (a, 22):success", "tests (a, 22):failure"], "did not pass"],
    [["lint:success"], "never ran"],
    [["tests (a, 22):success:another-app"], "never ran"],
    [[], "never ran"],
  ])("runs everything when the checks were %j", async (checks, why) => {
    await expect(told(checks)).rejects.toThrow(why);
  });
  it("runs everything when the pull request was first made against another branch, or not all could be read", async () => {
    const green = ["tests (a, 22):success"];
    expect(await told(green, ["labeled"])).toContain("the same files passed");
    // Left out while it was a draft, broken off by a newer run, then passed on the same commit.
    expect(await told(["tests (a, 22):skipped", "tests (a, 22):cancelled", ...green])).toContain(
      "the same files passed",
    );
    for (const event of ["base_ref_changed", "automatic_base_change_succeeded"])
      await expect(told(green, ["labeled", event])).rejects.toThrow("another branch");
    await expect(told(green, Array(100).fill("labeled"))).rejects.toThrow("too many events");
    await expect(told(green, [], 1)).rejects.toThrow("too many checks");
  });
  it("runs everything by hand, for another event, and when GitHub does not answer", async () => {
    expect(await merged("merge", { env: { GITHUB_RUN_ATTEMPT: "2" } })).toMatch(/^passed=no/);
    expect(await merged("merge", { broken: true })).toMatch(/^passed=no .*answered 500/);
  });
});
