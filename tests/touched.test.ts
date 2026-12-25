import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
// @ts-expect-error a program without types
import { touched } from "../bin/hadi-touched.mjs";

const lists = {
  nothing: ["*.md", "docs/"],
  pages: ["client/", "shared/"],
  server: ["server/", "shared/", "docs/calls.md"],
};
const clean: (() => void)[] = [];
afterEach(() => clean.splice(0).forEach((f) => f()));

/** A pull request on a repository of its own, asked as GitHub asks. */
function asked(
  change: (git: (...a: string[]) => string, put: (path: string) => void) => void,
  { event = "pull_request", draft = true as unknown, joined = true, json = JSON.stringify(lists) } = {},
) {
  const root = mkdtempSync(join(tmpdir(), "touched-"));
  clean.push(() => rmSync(root, { recursive: true, force: true }));
  const git = (...a: string[]) =>
    execFileSync("git", ["-c", "user.name=a", "-c", "user.email=a@b.c", "-c", "commit.gpgsign=false", ...a], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
  const put = (path: string) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), `${path} ${Math.random()}`);
  };
  git("init", "-q", "-b", "main");
  for (const f of ["client/a.ts", "server/a.ts", "shared/a.ts", "README.md"]) put(f);
  mkdirSync(join(root, ".github"));
  writeFileSync(join(root, ".github/hadi-touched.json"), json);
  git("add", "-A");
  git("commit", "-qm", "one");
  git("checkout", "-qb", "change");
  change(git, put);
  git("add", "-A");
  git("commit", "-qm", "two");
  // The main version moved on meanwhile: that is not of this change.
  git("checkout", "-q", "main");
  put("other/later.ts");
  git("add", "-A");
  git("commit", "-qm", "later");
  if (joined) git("merge", "-q", "--no-ff", "-m", "joined", "change");
  writeFileSync(join(root, "event.json"), JSON.stringify(event === "pull_request" ? { pull_request: { draft } } : {}));
  writeFileSync(join(root, "out"), "");
  const said = execFileSync(process.execPath, [join(process.cwd(), "bin/hadi-touched.mjs")], {
    cwd: root,
    encoding: "utf8",
    env: {
      ...process.env,
      GITHUB_EVENT_NAME: event,
      GITHUB_EVENT_PATH: join(root, "event.json"),
      GITHUB_OUTPUT: join(root, "out"),
    },
  });
  return `${readFileSync(join(root, "out"), "utf8").trim().replace("\n", " ")} ${said}`;
}

describe("a draft runs only the checks of what it touched", () => {
  it("one group, both, or none", () => {
    expect(asked((_, put) => put("client/b.ts"))).toMatch(/^pages=yes server=no /);
    expect(asked((_, put) => put("shared/a.ts"))).toMatch(/^pages=yes server=yes ::notice/);
    expect(asked((_, put) => put("docs/new.md"))).toMatch(/^pages=no server=no /);
    expect(asked((_, put) => put("docs/calls.md"))).toMatch(/^pages=no server=yes /);
  });
  it("a file that moved counts in both places, one that was taken away in its own, and a name in Arabic is a name", () => {
    expect(asked((git) => void git("mv", "server/a.ts", "client/moved.ts"))).toMatch(/^pages=yes server=yes ::notice/);
    expect(asked((git) => void git("rm", "-q", "server/a.ts"))).toMatch(/^pages=no server=yes /);
    expect(asked((_, put) => put("client/صفحة جديدة.ts"))).toMatch(/^pages=yes server=no /);
  });
  it("everything for a file that stands in no list, and for a name that only begins alike", () => {
    expect(asked((_, put) => put("package.json"))).toMatch(/^pages=yes server=yes Everything runs: package.json/);
    expect(asked((_, put) => put("client-old/a.ts"))).toMatch(/Everything runs: client-old/);
    expect(asked((_, put) => put(".github/workflows/checks.yml"))).toMatch(/Everything runs/);
  });
});

describe("the full round", () => {
  it("when the pull request is ready, on the main version, by hand, and when it is not known", () => {
    const pages = (_: unknown, put: (p: string) => void) => put("client/b.ts");
    expect(asked(pages, { draft: false })).toMatch(/^pages=yes server=yes Everything runs: the pull request is ready/);
    expect(asked(pages, { draft: null })).toMatch(/^pages=yes server=yes Everything runs/);
    for (const event of ["push", "workflow_dispatch"])
      expect(asked(pages, { event })).toMatch(/^pages=yes server=yes Everything runs/);
    expect(asked(pages, { joined: false })).toMatch(/^pages=yes server=yes Everything runs/);
    expect(() => touched([], lists)).toThrow("no file");
  });
  it("a list that is broken is said, and nothing ends green", () => {
    for (const json of ["{", "{}", '{"nothing":["*.md"]}', '{"pages":"client/"}', '{"pages":[""]}'])
      expect(() => asked((_, put) => put("client/b.ts"), { json })).toThrow();
  });
});
