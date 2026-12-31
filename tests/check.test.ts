import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
// @ts-expect-error a script without types
import { COLOURS, look, ownColours, PIECES, pieces, saidOfColours } from "../bin/hadi-check.mjs";
import { LOOK as LOOK_OF_HADI, SHARED } from "../src/foundation/tokens.mjs";

const HUES = Object.keys(SHARED).filter((n) => n.startsWith("hue-"));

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

describe("hadi-check, the application's own colours", () => {
  const PKG = { "package.json": '{"dependencies":{"hadi-ui":"1.0.0"}}' },
    LOOK = 'import type { AppLook } from "hadi-ui";\nexport const look: AppLook = {\n  light: { bg: "#f3f6f9" },\n};\n',
    says = (line: string) => ({ "docs/hadi.md": `# Hadi in Plant\n${line}\nOpen releases: .\n` });
  it("fails for an old look where nothing is said, and where they are said to be Hadi's; --save accepts none", () => {
    const a = app({ ...PKG, "lib/look.ts": LOOK });
    expect(a.run()).toMatchObject({ code: 1 });
    expect(a.run().out).toContain("lib/look.ts:3");
    a.run("--save");
    expect(a.run().code).toBe(1);
    expect(a.run("--warn").code).toBe(0);
    a.write(says("Colours: Hadi's."));
    expect(a.run()).toMatchObject({ code: 1, out: expect.stringContaining("says they are Hadi's") });
    a.write({ "lib/look.ts": LOOK.replace('bg: "#f3f6f9"', "") });
    expect(a.run().code).toBe(0);
    expect(a.run().out).not.toContain("Colours");
  });
  it("lets them stand by the owner's word of that day or later, and not by an older one or none", () => {
    const a = app({ ...PKG, "lib/look.ts": LOOK, ...says("Colours: its own, the owner's word of 2026-12-31.") });
    expect(a.run().code).toBe(0);
    a.write(says("**Colours:** its own, the owner's word of 2 January 2027."));
    expect(a.run().code).toBe(0);
    a.write(says("`Colours: its own, the owner's word of January 2, 2027.`"));
    expect(a.run().code).toBe(0);
    for (const old of ["its own, the owner's word of 2026-12-26.", "its own."]) {
      a.write(says(`Colours: ${old}`));
      expect(a.run().code).toBe(1);
    }
    a.write(says("Colours: on the way to Hadi's, the charts are left."));
    expect(a.run()).toMatchObject({ code: 0, out: expect.stringContaining("on the way to Hadi's: 1 line") });
  });
  it("says so where the words are missing or late, and fails for neither", () => {
    const a = app(PKG);
    expect(a.run()).toMatchObject({ code: 0, out: expect.stringContaining("write `Colours: Hadi's.`") });
    a.write(says("Colours: its own, the owner's word of 2027-01-02."));
    expect(a.run()).toMatchObject({ code: 0, out: expect.stringContaining("though docs/hadi.md says otherwise") });
    expect(app({ "src/a.css": FINE }).run().out).not.toContain("Colours");
  });
  it("finds a brand, a token written anew, a look under a name of its own, and what stands under another name", () => {
    const { root } = app({
      "app/a.tsx": '<HadiProvider fullPage\n  brand={{ color: "#123456" }}>',
      "app/b.css":
        ".hd-root{--hd-bg:#fff}\n.x{--hd-surface:var(--hd-quiet);--hd-fs-note:14px}\n.y{--hd-text:var(--ink)}\n",
      "app/c.tsx": '<div style={{ "--hd-action": "teal" }} />;\nconst labels = { light: "Light", dark: "Dark" };',
      "lib/style.ts": "const day = {};\nexport const mine = {\n  dark: day,\n  shape: { frame: '2px' },\n};",
      "app/d.tsx": "<HadiProvider look={mine} theme={x}>",
      "lib/e.ts": 'export const own: AppLook = { signs: { warm: "#c98a52" }, assistant: [] };',
      "lib/f.ts":
        'export const f: AppLook = { shape: { frame: "2px" }, light, dark };\nconst weight = { light: 300, dark: 700 };',
      "lib/g.ts":
        'root.style.setProperty("--hd-brand", "#123456");\nconst s = { ["--hd-bg" as string]: "#fff" };\nconst ink = "var(--hd-text, #111111)", pen = token("--hd-brand", "#1a8150");',
      "lib/other.ts": 'export const map = { light: { bg: "#fff" } };',
    });
    expect(
      ownColours(root)
        .map((f: { file: string; line: number }) => `${f.file}:${f.line}`)
        .sort(),
    ).toEqual([
      "app/a.tsx:1",
      "app/b.css:1",
      "app/b.css:3",
      "app/c.tsx:1",
      "lib/e.ts:1",
      "lib/f.ts:1",
      "lib/g.ts:1",
      "lib/g.ts:2",
      "lib/style.ts:3",
    ]);
  });
  it("leaves a colour alone that tells products apart, where its line says so, and a look of corners", () => {
    const { root } = app({
      "lib/look.ts":
        'export const look: AppLook = {\n  light: {\n    "hue-1": "#2a78d6", // hadi-ok: the tank\n    "hue-2": "#c2541f",\n  },\n  shape: { "radius-block": "6px" },\n};',
    });
    expect(ownColours(root)).toMatchObject([{ line: 4 }]);
  });
  it("looks for docs/hadi.md above the application, up to its repository", () => {
    const a = app({ ...says("Colours: Hadi's."), "web/lib/look.ts": LOOK, ".git/HEAD": "" });
    expect(saidOfColours(join(a.root, "web"))).toBe("hadi");
  });
  it("knows every colour of the library by name", () => {
    expect([...COLOURS].sort()).toEqual([...Object.keys(LOOK_OF_HADI.light), ...HUES].sort());
  });
});

describe("hadi-check, the page's name", () => {
  it("finds it written on the page where the menu shows it, and leaves a record's and a page outside the menu", () => {
    const a = app({
      "menu.tsx":
        'export const PAGES = [{ href: "/nest", label: "Nest", sign: <Sign name="sheet" /> }, { href: "/new", label: t("nav.new"), icon: <Plus /> }];\nconst path = [{ label: "Suppliers", href: "/suppliers" }];\nconst fields = [{ label: "Colour" }];',
      "app/nest.tsx": '<PageHead named title="Nest" sub="Any parts" />',
      "app/new.tsx": '<PageHead\n  named\n  title={t("nav.new")} />',
      "app/own.tsx": '<h1 className="x">\n  Nest\n</h1>',
      "app/right.tsx":
        '<><PageHead title="Nest" /><PageHead named title={order.number} /><PageHead named title={name ?? "Nest"} /><PageHead named title="Colour" /><PageHead named title="Suppliers" /><PageHead title="Nest" sub="not named yet" /><PageHead named={false} title="Nest" /></>',
      "app/why.tsx": '// hadi-ok: this one is printed\n<PageHead named title="Nest" />',
    });
    const found = look(a.root).filter((f: { rule: string }) => f.rule === "name");
    expect(found.map((f: { file: string; line: number }) => `${f.file}:${f.line}`).sort()).toEqual([
      "app/nest.tsx:1",
      "app/new.tsx:1",
      "app/own.tsx:1",
    ]);
    a.run("--save");
    expect(a.run().code).toBe(0);
  });
});
