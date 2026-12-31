import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
describe("scripts", () => {
  it("no script takes a file's place from the path of an address: a space in it becomes %20, and Windows gets /C:/", () => {
    const bad = readdirSync(join(root, "scripts")).filter(
      (f) =>
        f.endsWith(".mjs") &&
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
    // S01 is measured in part, and stands in both.
    expect(new Set(rows(page.join(""))).size).toBe(24);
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
      // A bundler shares out files, never parts of one: with all of it in one file a page with a button carries what any other page uses.
      const reaches = (file: string, met = new Set<string>()) => {
        if (met.has(file)) return met;
        met.add(file);
        for (const [, to] of readFileSync(join(home, "dist", file), "utf8").matchAll(
          /^(?:import|export)[^;]*"\.\/(.*)";$/gm,
        ))
          reaches(file.includes("/") ? `parts/${to}` : to!, met);
        return met;
      };
      const button = reaches("parts/core-button.js"),
        table = reaches("parts/core-table.js"),
        all = reaches("index.js");
      expect(all.size).toBeGreaterThan(40);
      expect([...button].filter((f) => /words-|table|nav|chart|assistant|story|walk/.test(f))).toEqual([]);
      expect([...table].filter((f) => /words-|story|walk|assistant|dates|wall|river|chart/.test(f))).toEqual([]);
      expect(readFileSync(join(home, "dist/index.js"), "utf8")).not.toMatch(/^(function|const) /m);
      // Nor does one kind of page carry the others: a plain page has no table, a table no wizard and no sign-in.
      const page = reaches("parts/templates-page.js"),
        data = reaches("parts/templates-data.js");
      expect([...page].filter((f) => /table|flow|field|sign-in/.test(f))).toEqual([]);
      expect([...data].filter((f) => /flow|sign-in|import/.test(f))).toEqual([]);
      expect(readFileSync(join(home, "dist/templates.js"), "utf8")).not.toMatch(/^(function|const) /m);
      // What draws a scene comes with a scene alone.
      expect([...all].filter((f) => /scene/.test(f))).toEqual([]);
      for (const f of ["scene.js", "scenes/racks.js", "scenes/transformers.js", "types/scene/index.d.ts"])
        expect(existsSync(join(home, "dist", f)), f).toBe(true);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  }, 120_000);
});
