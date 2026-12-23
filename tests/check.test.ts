import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

const homes: string[] = [];
afterEach(() => {
  for (const h of homes.splice(0)) rmSync(h, { recursive: true, force: true });
});
/** An application in a folder of its own, and hadi-check run on it as a person runs it. */
const app = (files: Record<string, string>) => {
  const root = mkdtempSync(join(tmpdir(), "hadi check "));
  homes.push(root);
  const write = (more: Record<string, string>) => {
    for (const [f, text] of Object.entries(more)) {
      mkdirSync(dirname(join(root, f)), { recursive: true });
      writeFileSync(join(root, f), text);
    }
  };
  write(files);
  const run = (...args: string[]) => {
    const r = spawnSync(process.execPath, [join(process.cwd(), "bin/hadi-check.mjs"), root, ...args], {
      encoding: "utf8",
      env: { ...process.env, GITHUB_ACTIONS: "" },
    });
    return { code: r.status, out: r.stdout + r.stderr };
  };
  return { root, write, run, book: () => JSON.parse(readFileSync(join(root, ".hadi-check.json"), "utf8")) };
};
const RED = ".a { color: #ff0000; }",
  BLUE = ".b { color: #0000ff; }",
  FINE = ".c { color: var(--hd-text); }";

describe("hadi-check, run on an application", () => {
  it("passes what was accepted, wherever its line moves to, and fails for what is new", () => {
    const a = app({ "src/a.css": `${RED}\n` });
    expect(a.run().code).toBe(1);
    expect(a.run("--warn").code).toBe(0);
    expect(a.run("--save").code).toBe(0);
    expect(a.run()).toMatchObject({ code: 0 });
    a.write({ "src/a.css": `${FINE}\n\n${FINE}\n  ${RED.replace("color: ", "color:   ")}\n` });
    expect(a.run().code).toBe(0);
    a.write({ "src/a.css": `${RED}\n${BLUE}\n` });
    const r = a.run();
    expect(r.code).toBe(1);
    expect(r.out).toContain("src/a.css:2");
    expect(r.out).not.toContain("src/a.css:1 ");
  });
  it("tells a new one that comes in the place of an accepted one", () => {
    const a = app({ "src/a.css": `${RED}\n` });
    a.run("--save");
    a.write({ "src/a.css": `${BLUE}\n` });
    const r = a.run();
    expect(r.code).toBe(1);
    expect(r.out).toContain("#0000ff");
    // It does not advise to accept the new one with it.
    expect(r.out).not.toContain("--save");
    a.write({ "src/a.css": `${FINE}\n` });
    expect(a.run()).toMatchObject({ code: 0, out: expect.stringContaining("1 accepted before is gone") });
  });
  it("knows a line of a stylesheet by its selector too", () => {
    const rule = (name: string) => `${name} {\n  outline: none;\n}\n`;
    const a = app({ "src/a.css": rule(".a") });
    a.run("--save");
    a.write({ "src/a.css": `${FINE}\n${rule(".a")}` });
    expect(a.run().code).toBe(0);
    a.write({ "src/a.css": rule(".b") });
    expect(a.run().code).toBe(1);
  });
  it("counts the same line twice as two", () => {
    const a = app({ "src/a.css": `${RED}\n` });
    a.run("--save");
    a.write({ "src/a.css": `${RED}\n${RED}\n` });
    expect(a.run().code).toBe(1);
    a.run("--save");
    expect(a.run().code).toBe(0);
  });
  it("reads a file of numbers that an older version kept, and says how to go on", () => {
    const a = app({
      "src/a.css": `${RED}\n`,
      ".hadi-check.json": JSON.stringify({ skip: ["old"], accepted: { colour: { "src/a.css": 1 } } }),
    });
    const r = a.run();
    expect(r.code).toBe(0);
    expect(r.out).toContain("--save");
    a.write({ "src/a.css": `${RED}\n${BLUE}\n` });
    expect(a.run().code).toBe(1);
    a.write({ "src/a.css": `${RED}\n` });
    a.run("--save");
    expect(a.book()).toEqual({
      skip: ["old"],
      known: { colour: { "src/a.css": [expect.stringMatching(/^\w{10}$/)] } },
    });
    expect(a.run().out).not.toContain("--save");
  });
  it("stops at a book it cannot read, and changes nothing without --save", () => {
    const a = app({ "src/a.css": `${FINE}\n`, ".hadi-check.json": "{" });
    expect(a.run().code).toBe(2);
    const b = app({ "src/a.css": `${RED}\n` });
    b.run();
    expect(() => b.book()).toThrow();
  });
});
