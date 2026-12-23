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
