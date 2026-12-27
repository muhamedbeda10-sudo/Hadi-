import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
// @ts-expect-error a script without types
import { look, PIECES, pieces } from "../bin/hadi-check.mjs";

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
  it("leaves out another application beside this one, once or for good", () => {
    const a = app({ "src/a.css": `${FINE}\n`, "apps/other/src/b.css": `${RED}\n` });
    expect(a.run().code).toBe(1);
    expect(a.run("--skip", "./apps/other/").code).toBe(0);
    expect(a.run("--skip=apps/oth").code).toBe(1);
    expect(a.run("--skip").code).toBe(2);
    a.run("--save", "--skip", "apps/other");
    expect(a.book()).toEqual({ skip: ["apps/other"], known: {} });
    expect(a.run().code).toBe(0);
  });
  it("stops at a book it cannot read, and changes nothing without --save", () => {
    const a = app({ "src/a.css": `${FINE}\n`, ".hadi-check.json": "{" });
    expect(a.run().code).toBe(2);
    const b = app({ "src/a.css": `${RED}\n` });
    b.run();
    expect(() => b.book()).toThrow();
  });
});

describe("what hadi-check finds", () => {
  it("finds what leaves the rules, and where", () => {
    const { root } = app({
      "src/a.css": ".a { color: #123456; }\n.b { margin-left: 4px; }\n.c { outline: none; }\n",
      "src/a.tsx":
        'const A = () => <table><tr /></table>;\nconst b = () => confirm("Sure?");\n<AppShell nav="top" />\n',
      "package.json": '{"dependencies":{"antd":"5"}}',
    });
    expect(
      look(root)
        .map((f: { rule: string; file: string; line: number }) => `${f.rule} ${f.file}:${f.line}`)
        .sort(),
    ).toEqual([
      "colour src/a.css:1",
      "focus src/a.css:3",
      "kit package.json:1",
      "side src/a.css:2",
      "table src/a.tsx:1",
      "window src/a.tsx:2",
    ]);
  });
  it("a sign of a comment inside quotes hides nothing, and what follows a comment is read", () => {
    const { root } = app({
      "src/a.tsx": '<input accept="image/*" />\n<table />\n/* one\n<table />\ntwo */ <select />\n{/* <table /> */}\n',
    });
    expect(look(root).map((f: { rule: string; line: number }) => `${f.rule}:${f.line}`)).toEqual([
      "table:2",
      "field:5",
    ]);
  });
  it("leaves alone what is right, and a line that says why", () => {
    const { root } = app({
      "src/a.css":
        ".a { color: var(--hd-ink); margin-inline-start: 4px; }\n/* hadi-ok: the colours of a customer's logo */\n.b { color: #123456; }\n",
      "src/a.tsx": 'const ask = useConfirm();\nconst ok = await ask({ title: "Sure?" });\n<a href="#abc">Go</a>\n',
      "tests/x.css": ".a { color: #123456; }\n",
    });
    expect(look(root)).toEqual([]);
  });
});

describe("hadi-check --pieces", () => {
  const of = (root: string) =>
    Object.fromEntries(
      (pieces(root) as { name: string; has: string[]; not: string[] }[]).map((p) => [p.name, p] as const),
    );
  it("says what the application has from the library, in part or not at all, and never fails", () => {
    const a = app({
      "src/page.tsx": `import { AppShell, Beside, Facing, SidePanel as Panel } from "hadi-ui";
        export const Page = () => (
          <AppShell items={[{ a: 1 }]} onSearch={() => find()} top="corner">
            <Beside panel={<Panel steps={{ keys }} title="Order" />}><Facing /></Beside>
          </AppShell>
        );`,
    });
    const r = a.run("--pieces");
    expect(r.code).toBe(0);
    expect(r.out).toContain("One first line: in part, without DataStamp");
    expect(r.out).toContain("The row beside its list: in part, without name on Beside, Sums");
    expect(r.out).toContain("Two side by side: there");
    expect(r.out).toContain("The large screen: not there");
    expect(r.out).toContain(`1 there, 2 in part, ${PIECES.length - 3} not there`);
  });
  it("does not take the application's own component for the library's, nor a note", () => {
    const a = app({
      "src/a.tsx": `import { Wall } from "./wall";
        // import { Facing } from "hadi-ui"
        /* import { LinkMap } from "hadi-ui"; */
        export const A = () => <Wall />;`,
      "src/b.tsx": `import { SidePanel } from "hadi-ui";
        export const B = () => <SidePanel title="a"><Wizard steps={["one"]} /></SidePanel>;`,
    });
    const all = of(a.root);
    expect(all["The large screen"]!.has).toEqual([]);
    expect(all["Two side by side"]!.has).toEqual([]);
    expect(all["Who holds what"]!.has).toEqual([]);
    expect(all["The row beside its list"]!.has).toEqual(["SidePanel"]);
  });
  it("finds what is taken by one name for all, or handed on", () => {
    const a = app({
      "src/a.tsx": `import * as H from "hadi-ui";
        export const A = () => <H.Beside name="orders"><H.Brief /></H.Beside>;`,
      "src/ui.ts": `export { Chart, useNearer } from "hadi-ui";`,
    });
    const all = of(a.root);
    expect(all["What to know first"]!.not).toEqual([]);
    expect(all["Drawings that answer"]!.not).toEqual([]);
    expect(all["The row beside its list"]!.has).toEqual(["Beside.name"]);
  });
  it("follows a file that hands the whole library on, and what is fetched when it is needed", () => {
    const a = app({
      "src/ui/index.ts": `export * from "hadi-ui";`,
      "src/a.tsx": `import { Brief, Sums } from "@/ui";
        import { Facing } from "./other";
        const Big = lazy(() => import("hadi-ui").then((m) => ({ default: m.Wall })));
        export const A = () => <><Brief title="}" name="a" /><Facing /></>;`,
    });
    const all = of(a.root);
    expect(all["What to know first"]!.not).toEqual([]);
    expect(all["The large screen"]!.not).toEqual([]);
    expect(all["Two side by side"]!.has).toEqual([]);
    // Fetched and never used.
    expect(all["The row beside its list"]!.has).toEqual([]);
  });
  it("tells the corner from the bar, and the word of a column from another of the same name", () => {
    const with_ = (top: string, more: string) =>
      of(
        app({
          "src/a.tsx": `import { AppShell, DataStamp, Explains } from "hadi-ui";
            const talk = { about: "Orders" };
            ${more}
            export const A = () => <AppShell brand="a } b" start={<b>Today's</b>} top=${top}><DataStamp /><Explains /></AppShell>;`,
        }).root,
      );
    const bar = with_('"bar"', ""),
      corner = with_('{"corner"}', `const columns = [{ id: "n", header: "Name", about }];`);
    expect(bar["One first line"]!.not).toEqual(["AppShell.top"]);
    expect(corner["One first line"]!.not).toEqual([]);
    expect(bar["A card that explains whatever the hand rests on"]!.not).toEqual(["about"]);
    expect(corner["A card that explains whatever the hand rests on"]!.not).toEqual([]);
  });
});
