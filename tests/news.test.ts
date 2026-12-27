import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
// @ts-expect-error a script without types
import { older, versions } from "../bin/hadi-news.mjs";

const root = process.cwd();
const newest = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version as string;
const homes: string[] = [];
afterEach(() => {
  for (const h of homes.splice(0)) rmSync(h, { recursive: true, force: true });
});
const folder = (files: Record<string, string>) => {
  const home = mkdtempSync(join(tmpdir(), "hadi news "));
  homes.push(home);
  for (const [f, text] of Object.entries(files)) {
    mkdirSync(dirname(join(home, f)), { recursive: true });
    writeFileSync(join(home, f), text);
  }
  return home;
};
const takes = (version: string) =>
  JSON.stringify({ dependencies: { "hadi-ui": `file:vendor/hadi-ui-${version}.tgz` } });
/** A copy of Hadi with a list of changes of its own. */
const hadi = (version: string, changes: string) => {
  const home = folder({ "package.json": JSON.stringify({ version }), "CHANGELOG.md": changes });
  cpSync(join(root, "bin/hadi-news.mjs"), join(home, "bin/hadi-news.mjs"));
  return home;
};
const run = (app: string, from = root) => {
  const r = spawnSync(process.execPath, [join(from, "bin/hadi-news.mjs"), app], { encoding: "utf8" });
  return { code: r.status, out: r.stdout + r.stderr };
};
const CHANGES = `# Changes

## 0.4.0 (2026-01-04)

**Repaired.** A colour.

**How to move over:** the prop \`tone\` is \`kind\` now.

- In tables too.

**How to renew the check:** a yes of the owner.

## 0.3.1 (2026-01-03)

**Urgent:** a saved row was lost.

\`\`\`css
.until-then { color: red; }
\`\`\`

Repaired: a long tale that is not told.

**How to move over:** nothing to do.

## 0.3.0 (2026-01-02)

**Changed, and how to move over**

- \`Old\` is \`New\`.
`;

it("tells of every part of a version, under the name of the part, and not of one with nothing to do", () => {
  const [v] = versions(`## 0.5.0 (2026-01-05)

### Rules

**How to move over:** nothing to do.

### Lists

**How to move over:** the search is gone.

- In tables too.

A tale.

### Paper

**How to move over:** take the css out.
`);
  expect(v.move).toBe("Lists: the search is gone.\n\n- In tables too.\n\nPaper: take the css out.");
  expect(versions("## 0.5.1\n\n### A\n\n**How to move over:** nothing to do.\n")[0].move).toBe("nothing to do.");
});
describe("hadi-news, the first step of a job", () => {
  it("says one line when there is nothing to take", () => {
    const here = run(folder({ "package.json": takes(newest), "docs/hadi.md": "Faults looked at: H999\n" }));
    expect(here.code).toBe(0);
    expect(here.out.trim().split("\n")).toHaveLength(1);
    expect(here.out).toContain("Go on with the job");
    const none = run(folder({ "package.json": "{}", "docs/hadi.md": "Faults looked at: H999\n" }));
    expect(none.out.trim().split("\n")).toHaveLength(1);
    expect(none.out).toContain("No hadi-ui");
  });
  it("tells what is urgent first, then only how to move over, the oldest first, and nothing of the check", () => {
    const { code, out } = run(
      folder({ "client/package.json": takes("0.2.0"), ".github/hadi-gate.mjs": "" }),
      hadi("0.4.0", CHANGES),
    );
    expect(code).toBe(0);
    expect(out).toMatch(/^URGENT\. .*0\.4\.0.*0\.2\.0 in client.package\.json/);
    expect(out).toContain("Urgent, 0.3.1: a saved row was lost.");
    expect(out).toContain(".until-then");
    expect(out).toContain("before the job");
    expect(out).toContain("a piece of its own with a plan");
    expect(out).toContain('"Newest seen: 0.4.0.');
    expect(out.indexOf("`Old` is `New`")).toBeGreaterThan(0);
    expect(out.indexOf("`Old` is `New`")).toBeLessThan(out.indexOf("`tone` is `kind`"));
    expect(out).toContain("In tables too");
    for (const left of ["a long tale", "a yes of the owner", "A colour", "0.3.1: nothing to do"])
      expect(out).not.toContain(left);
    expect(out).toContain("hadi-gate stays as it is");
  });
  it("is not urgent once that version is there, and then waits for the job", () => {
    const { out } = run(folder({ "package.json": takes("0.3.1") }), hadi("0.4.0", CHANGES));
    expect(out).not.toMatch(/urgent/i);
    expect(out).toContain("after the job that was asked");
    expect(out).not.toContain("hadi-gate");
  });
  it("does not repeat what the application wrote down, until something newer is there", () => {
    const app = folder({
      "package.json": takes("0.2.0"),
      "docs/hadi.md": "# Hadi\nNewest seen: 0.3.1. The lines are in, the move is L014.\n",
    });
    const same = run(app, hadi("0.3.1", CHANGES.slice(CHANGES.indexOf("## 0.3.1"))));
    expect(same.out.trim().split("\n")).toHaveLength(1);
    expect(same.out).toContain("the move is L014");
    expect(run(app, hadi("0.4.0", CHANGES)).out).toContain("How to move over");
  });
  it("hands on the faults of other applications once, also where there is no library", () => {
    const from = hadi("0.4.0", CHANGES);
    mkdirSync(join(from, "skills/hadi"), { recursive: true });
    writeFileSync(
      join(from, "skills/hadi/faults.md"),
      "# Faults\n\n| No. | What goes wrong | How to look |\n|---|---|---|\n| H001 | Two save at once | `a \\| b` |\n| H002 | A lost answer | Press twice |\n",
    );
    const all = run(folder({ "package.json": "{}" }), from).out;
    expect(all).toContain("No hadi-ui");
    expect(all).toContain("H001. What goes wrong: Two save at once How to look: `a \\| b`");
    expect(all).toContain('"Faults looked at: H002"');
    const one = run(folder({ "package.json": "{}", "docs/hadi.md": "Faults looked at: H001\n" }), from).out;
    expect(one).not.toContain("H001.");
    expect(one).toContain("H002.");
    const none = run(folder({ "package.json": takes("0.4.0"), "docs/hadi.md": "Faults looked at: H002.\n" }), from).out;
    expect(none.trim().split("\n")).toHaveLength(1);
  });
  it("tells only what is newer than what was written down, and keeps an open urgent one in sight", () => {
    const app = folder({
      "package.json": takes("0.2.0"),
      "docs/hadi.md": "# Hadi\r\n- **Newest seen**: hadi-ui `0.3.1`. Later.\r\n",
    });
    const later = run(app, hadi("0.4.0", CHANGES)).out;
    expect(later).not.toContain("URGENT");
    expect(later).toContain("Urgent among what it was told: 0.3.1");
    expect(later).not.toContain("`Old` is `New`");
    expect(later).toContain("`tone` is `kind`");
    expect(later).toContain('"Newest seen: 0.4.0.');
    const quiet = run(app, hadi("0.3.1", CHANGES.slice(CHANGES.indexOf("## 0.3.1")))).out;
    expect(quiet).toContain("Urgent among what it was told: 0.3.1");
  });
  it("reads a copy with the line ends of Windows, and stops when the list of changes is not whole", () => {
    const from = hadi("0.4.0", CHANGES.replace(/\n/g, "\r\n"));
    const { out } = run(folder({ "package.json": "\uFEFF" + takes("0.2.0") }), from);
    expect(out).toMatch(/^URGENT/);
    expect(out).toContain(".until-then");
    expect(out).toContain("`Old` is `New`");
    const cut = run(folder({ "package.json": takes("0.2.0") }), hadi("0.5.0", CHANGES));
    expect(cut.code).toBe(2);
    expect(cut.out).toContain("does not begin with 0.5.0");
  });
  it("finds an older one beside it under another name, and one that is only for building", () => {
    const from = hadi("0.4.0", CHANGES);
    const both = { "hadi-ui": "file:vendor/hadi-ui-0.4.0.tgz", "hadi-old": "file:vendor/hadi-ui-0.2.0.tgz" };
    expect(run(folder({ "package.json": JSON.stringify({ dependencies: both }) }), from).out).toMatch(/^URGENT/);
    const dev = JSON.stringify({ devDependencies: { "hadi-ui": "0.3.1" } });
    expect(run(folder({ "a/b/c/package.json": dev }), from).out).toContain("0.3.1 in a");
  });
  it("passes over what is no part of the application, and a broken file of a test", () => {
    const { code, out } = run(
      folder({
        "package.json": takes("0.4.0"),
        "node_modules/x/package.json": takes("0.1.0"),
        "vendor/x/package.json": takes("0.1.0"),
        ".next/package.json": takes("0.1.0"),
        "tests/broken/package.json": "{",
      }),
      hadi("0.4.0", CHANGES),
    );
    expect(code).toBe(0);
    expect(out).toContain("it is here");
    expect(out).toMatch(/Cannot be read: tests.broken.package\.json/);
    expect(out).not.toContain("Go on with the job");
  });
  it("compares what has a version, and names what has none", () => {
    const { out } = run(
      folder({ "package.json": takes("0.2.0"), "a/package.json": '{"peerDependencies":{"hadi-ui":"workspace:*"}}' }),
      hadi("0.4.0", CHANGES),
    );
    expect(out).toMatch(/^URGENT/);
    expect(out).toContain('"workspace:*"');
  });
  it("is not run from the copy the application has", () => {
    const app = folder({ "package.json": takes("0.2.0"), "node_modules/hadi-ui/package.json": '{"version":"0.2.0"}' });
    cpSync(join(root, "bin/hadi-news.mjs"), join(app, "node_modules/hadi-ui/bin/hadi-news.mjs"));
    const r = run(app, join(app, "node_modules/hadi-ui"));
    expect(r.code).toBe(2);
    expect(r.out).toContain("fetched now");
  });
  it("goes by the oldest of two parts of an application, each part named", () => {
    const { out } = run(
      folder({
        "a/package.json": takes("0.4.0"),
        "b/package.json": takes("0.3.1"),
      }),
      hadi("0.4.0", CHANGES),
    );
    expect(out).toContain("0.3.1 in b");
    expect(out).toContain("`tone` is `kind`");
  });
  it("says so when it cannot tell", () => {
    expect(run(folder({ "package.json": takes("0.9.0") }), hadi("0.4.0", CHANGES)).out).toContain("fetch it again");
    const branch = folder({ "package.json": '{"dependencies":{"hadi-ui":"github:x/y#main"}}' });
    expect(run(branch).out).toContain("by hand");
    expect(run(folder({ "package.json": "{" })).out).toContain("Cannot be read: package.json");
    expect(run(join(tmpdir(), "is not there")).code).toBe(2);
  });
  it("reads the real list of changes: every version, its heading, and no renewal of the check among the moves", () => {
    const all = versions(readFileSync(join(root, "CHANGELOG.md"), "utf8")) as {
      version: string;
      urgent: string;
      move: string;
    }[];
    expect(all[0]!.version).toBe(newest);
    all.slice(1).forEach((v, i) => expect(older(v.version, all[i]!.version), v.version).toBe(true));
    expect(all.filter((v) => /hadi-gate/.test(v.move)).map((v) => v.version)).toEqual([]);
    expect(all.find((v) => v.version === "0.17.3")!.urgent).toContain("a file was deleted");
    expect(all.find((v) => v.version === "0.17.3")!.urgent).not.toContain("Repaired");
    expect(all.find((v) => v.version === "0.6.0")!.move).toContain("PageHead");
  });
});
