import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
describe("scripts", () => {
  it("no script takes a file's place from the path of an address: a space in it becomes %20, and Windows gets /C:/", () => {
    const bad = readdirSync(join(root, "scripts")).filter((f) =>
      /import\.meta\.url\s*\)\s*\.pathname/.test(readFileSync(join(root, "scripts", f), "utf8")),
    );
    expect(bad).toEqual([]);
  });
  it("the remarks a program measures and those left to the reader are the same in its page and in the program", () => {
    const page = readFileSync(join(root, "skills/hadi/checklist.md"), "utf8").split("## The one who looks");
    const program = readFileSync(join(root, "bin/hadi-measure.mjs"), "utf8");
    const rows = (text: string) => [...text.matchAll(/^\| (S\d\d) \|/gm)].map((m) => m[1]);
    expect(rows(page[0]!)).toEqual([...program.matchAll(/^ {2}(S\d\d): "/gm)].map((m) => m[1]));
    expect(rows(page[1]!)).toEqual(program.match(/const LEFT = "(.*)"/)![1]!.split(" "));
    expect(rows(page.join("")).length).toBe(24);
  });
  it("the package is built in a folder with a space in its name", () => {
    const home = mkdtempSync(join(tmpdir(), "hadi with a space "));
    try {
      for (const f of ["scripts", "src", "package.json", "tsconfig.json", "tsconfig.build.json"])
        cpSync(join(root, f), join(home, f), { recursive: true });
      symlinkSync(join(root, "node_modules"), join(home, "node_modules"), "junction");
      execFileSync(process.execPath, [join(home, "scripts/build.mjs")], { cwd: home, stdio: "pipe" });
      for (const f of ["index.js", "styles.css", "styles.scoped.css", "fonts.css", "types/index.d.ts"])
        expect(existsSync(join(home, "dist", f)), f).toBe(true);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  }, 120_000);
});
