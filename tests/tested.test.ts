import { execFile, execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

const clean: (() => void)[] = [];
afterEach(() => {
  for (const c of clean.splice(0)) c();
});

/** A real repository with a change on a branch, and a GitHub that answers from it. */
async function merged(
  how: "merge" | "squash",
  {
    moved = false,
    takenIn = false,
    extra = false,
    checks = ["tests (a, 22):success"],
    events = [] as string[],
    env = {},
    broken = false,
  } = {},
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
            ? events.map((event) => ({ event }))
            : path === `commits/${head}/check-runs`
              ? {
                  total_count: checks.length,
                  check_runs: checks.map((c) => {
                    const [name, conclusion, slug = "github-actions"] = c.split(":");
                    return { name, conclusion, app: { slug } };
                  }),
                }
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
  it.each([
    [["tests (a, 22):failure"], "did not pass"],
    [["tests (a, 22):skipped"], "did not pass"],
    [["tests (a, 22):null"], "did not pass"],
    [["tests (a, 22):success", "tests (a, 22):failure"], "did not pass"],
    [["lint:success"], "never ran"],
    [["tests (a, 22):success:another-app"], "never ran"],
    [[], "never ran"],
  ])("runs everything when the checks were %j", async (checks, why) => {
    const said = await merged("merge", { checks });
    expect(said).toMatch(/^passed=no/);
    expect(said).toContain(why);
  });
  it.each(["base_ref_changed", "automatic_base_change_succeeded"])(
    "runs everything when the pull request was made against another branch: %s",
    async (event) => {
      expect(await merged("merge", { events: ["labeled", event] })).toMatch(/^passed=no .*another branch/);
      expect(await merged("squash", { events: ["labeled"] })).toMatch(/^passed=yes/);
    },
  );
  it("runs everything by hand, for another event, and when GitHub does not answer", async () => {
    expect(await merged("merge", { env: { GITHUB_RUN_ATTEMPT: "2" } })).toMatch(/^passed=no/);
    expect(await merged("merge", { env: { GITHUB_EVENT_NAME: "workflow_dispatch" } })).toMatch(/^passed=no/);
    expect(await merged("merge", { broken: true })).toMatch(/^passed=no .*answered 500/);
  });
});
