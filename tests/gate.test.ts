import { spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error a script without types
import { opens, replay, report, sql, token, yeses } from "../bin/hadi-gate.mjs";
import {
  PAPERS,
  REVIEWED,
  SHORT,
  app,
  batch,
  clean,
  comment,
  closing,
  planned,
  task,
  YES,
  ci,
  opened,
  sheet,
} from "./gate-app";

describe.concurrent("hadi-gate, before a merge", () => {
  it("lets through a batch whose gates are closed, and papers without code", async () => {
    const a = app();
    await a.start();
    a.branch("papers");
    a.save({ "docs/hadi.md": "# Hadi in Store\nMore.\n" });
    expect(await a.run(["check"])).toMatchObject({ code: 0, out: expect.stringContaining("Every gate is closed") });
    a.git("checkout", "-q", "main");
    a.branch("batch");
    await batch(a, { "src/a.ts": "export const a = 2;\n" });
    expect(await a.run(["check"])).toMatchObject({ code: 0, out: expect.stringContaining("(L002)") });
  }, 60_000);
  it("refuses code that no piece speaks for, and a gate that is open", async () => {
    const a = app();
    await a.start();
    a.branch("b");
    a.save({ "src/a.ts": "export const a = 2;\n" });
    await a.refused("no piece");
    await opened(a);
    a.save();
    await a.refused("the plan of station 6 has no yes");
    a.save(task("T001", { state: "planned" }));
    await sheet(a);
    await a.line(YES);
    a.save();
    await a.refused("station 8 (the review) is open");
  }, 60_000);
  it("refuses a batch whose plan is not whole, or was opened again", async () => {
    const a = app({ plan: false });
    await a.start();
    a.branch("b");
    a.save(PAPERS);
    await a.line(
      ["new", "The plan", "--way", "existing"],
      ["start", "1"],
      ["yes", "1", "--by", "owner", "--says", "x"],
    );
    await batch(a, { "src/a.ts": "export const a = 2;\n" });
    await a.refused("station 3 (the ground) is open");
    for (const n of ["2", "3", "4", "5"]) await a.line(["skip", n, "--why", "not asked for", "--piece", "L001"]);
    a.save();
    await a.passes();
    await a.line(["start", "3", "--why", "a rule was missed", "--piece", "L001"]);
    a.save();
    await a.refused("of L001 is open");
  }, 60_000);
  it("refuses code that was changed after its review, and not for a newer main version", async () => {
    const a = app();
    await a.start();
    a.branch("b");
    await batch(a, { "src/a.ts": "export const a = 2;\n" });
    a.git("checkout", "-q", "main");
    a.save({ "docs/other.md": "x\n", "README.md": "x\n" });
    a.publish();
    a.git("checkout", "-q", "b");
    a.git("merge", "-q", "--no-edit", "main");
    await a.passes();
    a.save({ "src/b.ts": "export const b = 1;\n" });
    await a.refused("changed after its review");
  }, 60_000);
  it("will not mark a review while code is not committed", async () => {
    const a = app();
    await a.start();
    a.branch("b");
    await a.line(["new", "Batch", "--way", "short"], ["start", "6"], ["pass", "6", "--note", "x"], ["start", "7"]);
    await a.line(["pass", "7", "--note", "x"], ["start", "8"]);
    a.write({ "src/b.ts": "x\n" });
    expect(await a.run(REVIEWED)).toMatchObject({ code: 2, out: expect.stringContaining("commit the code first") });
  }, 60_000);
  it("refuses a log that was written over, and a piece that was taken away", async () => {
    const a = app();
    await a.start();
    a.branch("b");
    const f = join(a.root, "docs/line/L001.json"),
      text = readFileSync(f, "utf8");
    a.save({ "docs/line/L001.json": text.replace('"says": "yes"', '"says": "of course"') });
    await a.refused("only added to");
    a.save({ "docs/line/L001.json": text.replace(/"at": "2/, '"at": "1') });
    await a.refused();
    rmSync(f);
    a.save();
    await a.refused("taken away");
    a.save({ "docs/line/L001.json": "{" });
    await a.refused("cannot be read");
  }, 60_000);
  it("says what the record lacks", async () => {
    const a = app();
    await a.start();
    a.branch("b");
    await batch(a, { "src/a.ts": "export const a = 2;\n" });
    rmSync(join(a.root, "docs/tests.md"));
    a.save({ "docs/product.md": PAPERS["docs/product.md"].replace("A fourth open issue is refused", "") });
    await a.refused("docs/tests.md is missing", 'P001 has no "done when"');
  }, 60_000);
  it("lets the tasks of a batch through one by one, and holds the next batch until the whole was reviewed", async () => {
    const a = app();
    await a.start();
    a.branch("t1");
    await planned(a, task("T001", { state: "planned" }));
    a.save({ "src/a.ts": "export const a = 2;\n", ...task("T001", { rules: "R001, R002" }) });
    await a.line(["task", "T001"]);
    a.save();
    await a.refused("R002, which is only assumed");
    a.save(task("T001", { review: "" }));
    await a.refused('"Review" is empty');
    a.save(task("T001"));
    await a.passes();
    a.save({ "src/c.ts": "export const c = 1;\n" });
    await a.refused("changed after its review");
    a.git("reset", "-q", "--hard", "HEAD~1");
    a.land("HEAD");
    // The end of the batch brings no code, and its record is looked at all the same.
    await closing(a);
    rmSync(join(a.root, "docs/tests.md"));
    a.save();
    await a.refused("docs/tests.md is missing", "docs/tests.md is not there");
    a.git("reset", "-q", "--hard", "origin/main");
    // More code without a task of its own.
    a.save({ "src/a.ts": "export const a = 3;\n" });
    await a.refused();
    a.git("reset", "-q", "--hard", "origin/main");
    await batch(a, { "src/b.ts": "export const b = 1;\n" }, "T002", "L003");
    await a.refused("L002 has tasks in use");
  }, 60_000);
  it("takes the standing rule only where the application says there is one", async () => {
    const a = app();
    await a.start();
    a.branch("b");
    await opened(a);
    a.save(task("T001", { state: "planned" }));
    const yes = ["yes", "1", "--by", "rule", "--says", "went on"];
    const plan = [
      ["new", "Next plan", "--way", "existing"],
      ["start", "1", "--piece", "L003"],
      [...yes, "--piece", "L003"],
    ];
    expect((await a.run(yes)).code).toBe(2);
    const b = app({ init: ["--owner", "the-owner", "--go-on"] });
    await b.start();
    b.branch("b");
    b.save(task("T001", { state: "planned" }));
    await opened(b);
    await sheet(b);
    // The plan of large work waits for the owner all the same.
    expect((await b.run(["yes", "6", "--by", "rule", "--says", "went on"])).out).toContain("the owner's own yes");
    await b.line(...plan);
    b.save();
    expect((await b.run(["check"])).out).not.toContain("standing rule");
    // The change cannot give itself the rule: the settings of the main version count.
    a.write({ ".github/hadi-gate.json": '{ "owners": ["the-owner"], "goOn": true }\n' });
    await a.line(...plan);
    a.save();
    await a.refused("a gate was passed by the standing rule");
  }, 60_000);
});

describe.concurrent("work that did not go in a straight line", () => {
  it("a task whose code changed again is marked again", async () => {
    const a = app();
    await a.start();
    a.branch("b");
    await planned(a, task("T001", { state: "planned" }));
    a.save({ "src/a.ts": "export const a = 2;\n", ...task("T001") });
    await a.line(["task", "T001"]);
    a.save({ "src/a.ts": "export const a = 3;\n" });
    await a.refused("say task T001 once more");
    await a.line(["task", "T001"]);
    a.save();
    await a.passes();
  }, 60_000);
  it("looks at the pieces of other branches as they are on the main version", async () => {
    const a = app();
    await a.start();
    a.branch("mine");
    await batch(a, { "src/a.ts": "export const a = 2;\n" });
    await a.passes();
    a.git("checkout", "-q", "main");
    a.branch("plan");
    await a.line(["start", "3", "--why", "a rule was missed", "--piece", "L001"]);
    a.save();
    a.land("plan");
    a.git("checkout", "-q", "mine");
    await a.refused("station 3 (the ground) of L001 is open");
  }, 60_000);
  it("gives another number to a piece whose number another branch took", async () => {
    const a = app();
    await a.start();
    a.branch("one");
    await a.line(["new", "One", "--way", "short"]);
    a.save();
    a.git("checkout", "-q", "main");
    a.branch("two");
    await a.line(["new", "Two", "--way", "short"], ["decide", "cost", "A bigger server"]);
    a.save();
    a.land("one");
    await a.line(["renumber", "L002"]);
    a.save();
    a.git("merge", "-q", "--no-edit", "origin/main");
    const two = JSON.parse(readFileSync(join(a.root, "docs/line/L003.json"), "utf8"));
    expect([two.piece, two.name, two.log[0].id]).toEqual(["L003", "Two", "L003-D1"]);
    // It waits for a yes: nothing is wrong, and it does not end as if it could be merged.
    const { code, out } = await a.run(["check"]);
    expect(code).toBe(1);
    expect(out).not.toContain("Not to be merged");
    expect(out).toContain("L003-D1");
    expect(out).toContain("with --pr <number>");
    expect((await a.run(["renumber", "L002"])).out).toContain("on the main version already");
  }, 60_000);
  it("takes the next number after a piece somebody else brought to any branch of GitHub", async () => {
    const a = app();
    await a.start();
    a.branch("both");
    a.git("push", "-q", "-u", "origin", "both");
    // The other one pushes first, and this one looks before it opens its own.
    await a.line(["new", "Theirs", "--way", "short"]);
    a.save();
    a.git("push", "-q");
    a.git("reset", "-q", "--hard", "HEAD~1");
    a.git("fetch", "-q");
    expect(await a.line(["new", "Mine", "--way", "short"])).toContain("L003 Mine");
    a.save();
    // Both took the same one before either looked.
    a.git("reset", "-q", "--hard", "HEAD~1");
    a.git("update-ref", "-d", "refs/remotes/origin/both");
    expect(await a.line(["new", "Mine", "--way", "short"])).toContain("L002 Mine");
    a.save();
    a.git("fetch", "-q");
    expect(await a.line(["renumber", "L002"])).toContain("L002 is L003 now");
    a.save();
    a.git("pull", "-q", "--no-rebase", "--no-edit");
    expect(JSON.parse(readFileSync(join(a.root, "docs/line/L002.json"), "utf8")).name).toBe("Theirs");
  }, 60_000);
  it("the mark is the same whatever git is set to, and tells a line that moved or hides behind a return", async () => {
    const a = app();
    await a.start();
    a.branch("b");
    const f = (x: string, y: string) =>
      `function a() {\n  one();\n${x}}\n\n// between\n// the\n// two\n// of them\n\nfunction b() {\n  two();\n${y}}\n`;
    a.git("config", "core.quotepath", "false");
    a.git("config", "diff.noprefix", "true");
    a.git("config", "diff.interHunkContext", "9");
    await batch(a, { "src/شعار.js": "let index = 0;//\rindex = 1\n", "src/g.js": f("  if (!admin) return;\n", "") });
    for (const c of ["core.quotepath", "diff.noprefix", "diff.interHunkContext"]) a.git("config", "--unset", c);
    await a.passes();
    a.save({ "src/شعار.js": "let index = 0;//\rindex = steal()\n" });
    await a.refused("changed after its review");
    a.git("reset", "-q", "--hard", "HEAD~1");
    a.save({ "src/g.js": f("", "  if (!admin) return;\n") });
    await a.refused("changed after its review");
  }, 60_000);
  it("sets the check up in an application that has no version yet", async () => {
    const a = app();
    expect(await a.run(["init"])).toMatchObject({ code: 2, out: expect.stringContaining("--owner is missing") });
    await a.line(["init", "--owner", "the-owner,co_worker"]);
    expect((await a.run(["new", "x", "--way", "short", "--from", "L001"])).code).toBe(2);
  }, 60_000);
});

describe("what waits for the owner's own yes", () => {
  it.each([
    ["alter table orders drop price, drop constraint c;", ["drop column orders.price"]],
    ["ALTER TABLE a DROP COLUMN IF EXISTS b, ALTER c DROP NOT NULL", ["drop column a.b"]],
    ["insert into n values ('--'); drop table customers, \"Old\" cascade;", ["drop table customers, old"]],
    ["drop/**/table if exists x; -- drop table y", ["drop table x"]],
    [
      "drop materialized view m; drop type t cascade; drop index i; drop function f",
      ["drop materialized view m", "drop type t"],
    ],
    ["with x as (delete from pay returning *) select 1; truncate a, b", ["delete from pay", "truncate a, b"]],
    ["d\0r\0o\0p\0 \0t\0a\0b\0l\0e\0 \0x\0", ["drop table x"]],
    [
      "alter table t force row level security; alter table t owner to me",
      ["owner to me", "force row level security t"],
    ],
    [
      `grant select on staff to"reader";grant insert on"staff"to"reader";drop table"a";delete from"b";create role"x";revoke all on t from"y"`,
      [
        "create role x",
        "delete from b",
        "drop table a",
        "grant insert on staff to reader",
        "grant select on staff to reader",
        "revoke all on t from y",
      ],
    ],
    ["grant select on t to staff; drop role r", ["grant select on t to staff", "drop role r"]],
    ["create table t (id int); comment on table t is 'dropped'; insert into t values (1)", []],
  ])("reads %s", (text, words) => {
    expect(
      sql(text)
        .map((f: { words: string }) => f.words)
        .sort(),
    ).toEqual([...words].sort());
  });
  describe("opens a new table for reading to the one role the owner named", () => {
    const NEW = "create table rates (id int, price numeric(8, 2) default 1);\n",
      GRANT = "grant select on rates to reader;\n";
    const see = (text: string, { known = [] as string[], edited = "", second = "" } = {}) => {
      const { found, opened } = opens(
        new Map([
          ["1.sql", text],
          ["2.sql", second],
        ]),
        new Map([["old.sql", edited]]),
        new Set(known),
        "reader",
      );
      const finds = [...found.values()].flat() as { words: string; why?: string }[];
      return {
        opened: opened.map((o: { table: string }) => o.table),
        waits: finds.map((f) => f.words),
        why: finds.map((f) => f.why ?? "").join(),
      };
    };
    it.each([
      [NEW + GRANT, ["rates"]],
      [`-- CreateTable\r\n${NEW}\r\n/* read */ GRANT SELECT\n ON TABLE rates\n TO reader`, ["rates"]],
      [`create table public.a (id int);create table "B c" (id int);grant select on public.a to "reader"`, ["public.a"]],
      [`create table a (id int); create table b (id int); grant select on a, b to reader;`, ["a", "b"]],
      [`create table a (id int, t text default 'it''s; (') partition by list (id); grant select on a to reader`, ["a"]],
      [`${NEW}insert into rates values (1, 2);${GRANT}`, ["rates"]],
      [`begin;${NEW}--> statement-breakpoint\n${GRANT}commit;`, ["rates"]],
      [`-- exchange rates\n${NEW}create index i on rates (id);comment on table rates is 'it''s';${GRANT}`, ["rates"]],
      [
        `create table "rates" ("id" uuid not null default gen_random_uuid(), "at" timestamp(3) not null default current_timestamp, "exchange" text check ("exchange" ~ '^\\d+$'), constraint "k" primary key ("id"));alter table "rates" add constraint "f" foreign key ("id") references "staff"("id") on delete cascade on update cascade;${GRANT}`,
        ["rates"],
      ],
      [
        `create table rates (id int, a text default 'a'::character varying(50), b timestamptz default timezone('utc'::text, now()), c int generated always as (coalesce(id, 0)) stored);insert into rates values (1, '{}'::jsonb, date '2026-01-02', gen_random_uuid()) on conflict (id) do nothing;create view v as select * from rates;drop trigger if exists t on rates;${GRANT}`,
        ["rates"],
      ],
      [
        `create function touch() returns trigger language plpgsql set search_path = '' as $$ begin new.at := now(); return new; end $$;${NEW}${GRANT}`,
        ["rates"],
      ],
      // What is done to others does not make this one another table.
      [`${NEW}alter table staff rename column a to b;create view v as select * from staff;${GRANT}`, ["rates"]],
      [`${NEW}create trigger t before update on rates for each row execute function touch();${GRANT}`, ["rates"]],
      [
        `do $$ begin alter table staff add x int; exception when duplicate_column then null; end $$;${NEW}${GRANT}`,
        ["rates"],
      ],
    ])("opens %s", (text, tables) => {
      expect(see(text)).toEqual({ opened: tables, waits: [], why: "" });
    });
    it.each([
      // More than reading, or to more than the one role.
      `${NEW}grant insert on rates to reader;`,
      `${NEW}grant delete on rates to reader;`,
      `${NEW}grant select, update on rates to reader;`,
      `${NEW}grant all on rates to reader;`,
      `${NEW}grant select (id) on rates to reader;`,
      `${NEW}grant select on rates to reader with grant option;`,
      `${NEW}grant select on rates to reader, other;`,
      `${NEW}grant select on rates to other;`,
      `${NEW}grant select on rates to public;`,
      `${NEW}grant select on rates to "Reader";`,
      `${NEW}grant select on rates to group reader;`,
      `${NEW}grant select on all tables in schema public to reader;`,
      `${NEW}alter default privileges in schema public grant select on tables to reader;`,
      `${NEW}grant usage on schema public to reader;`,
      `${NEW}grant writer to reader;`,
      // Not surely a new table.
      GRANT,
      GRANT + NEW,
      `${NEW}grant select on rates, staff to reader;`,
      `${NEW}grant select on other.rates to reader;`,
      `create table if not exists rates (id int);${GRANT}`,
      `create temp table rates (id int);${GRANT}`,
      `create view rates as select * from staff;${GRANT}`,
      `create table rates as select * from staff;${GRANT}`,
      `create table rates (id) as select * from staff;${GRANT}`,
      `create table rates (id int) inherits (staff);${GRANT}`,
      `create table rates partition of staff default;${GRANT}`,
      `create table "Rates" (id int);${GRANT}`,
      `create table rates (select * from staff);${GRANT}`,
      `create table rates (id int) engine=merge union=(staff);${GRANT}`,
      `create table rates (id int) exec sp_rename 'staff', 'rates';${GRANT}`,
      `create table rates (id int default pay_of(1));${GRANT}`,
      `create table rates (id int, a text generated always as (pay_of(1)) stored);${GRANT}`,
      `create table rates (id int, a int[] default array[1, pay_of(1)]);${GRANT}`,
      `${NEW}alter table rates rename/**/to x;alter table staff rename/**/to rates;${GRANT}`,
      `${NEW}alter table rates rename x;alter table staff rename rates;${GRANT}`,
      `${NEW}rename table staff to rates;${GRANT}`,
      `${NEW}alter schema other rename to public;${GRANT}`,
      `${NEW}drop table rates;create view rates as select * from staff;${GRANT}`,
      `begin;${NEW}rollback;create view rates as select * from staff;${GRANT}`,
      `${NEW}create schema app create view rates as select * from staff;${GRANT}`,
      `${NEW}replace into rates select * from staff;${GRANT}`,
      `${NEW}if 1=1 insert into rates select id from staff;${GRANT}`,
      `${NEW}create index i on staff (id) insert rates select * from staff;${GRANT}`,
      `${NEW}grant insert on rates to app insert rates select id from staff;${GRANT}`,
      `${NEW}bulk insert rates from 'x';${GRANT}`,
      `${NEW}insert into rates exec p;${GRANT}`,
      `${NEW}insert into rates values (pay_of(1));${GRANT}`,
      `${NEW}insert into rates values ((table staff));${GRANT}`,
      `${NEW}update rates set id = (select max(pay) from staff);${GRANT}`,
      `${NEW}create function f() returns trigger language plpgsql as $$ begin insert into rates select pay from staff; end $$;${GRANT}`,
      `${NEW}create function f() returns void language plpgsql as $$ begin execute 'x' || 'y'; end $$;${GRANT}`,
      `${NEW}do $$ begin perform f(); end $$;${GRANT}`,
      ...[
        "domain d as int default pay_of()",
        "operator === (function = pay_of)",
        "cast (int as x) with function pay_of",
      ].map((made) => `create ${made};${NEW}${GRANT}`),
      `create function now(int) returns int language sql as 'select max(pay) from staff';${NEW}${GRANT}`,
      `create function round(a text) returns text language plpgsql as $$ begin return a; end $$;${NEW}${GRANT}`,
      `create function "public" . "lower"(a text) returns text language plpgsql as $$ begin return a; end $$;${NEW}${GRANT}`,
      `create function f() returns text language plpgsql as $$ begin return table_to_xml('staff'::regclass, true, false, ''); end $$;${NEW}${GRANT}`,
      `alter domain d set default table_to_xml('staff'::regclass, true, false, '')::text;${NEW}${GRANT}`,
      `do $$ begin create domain d as int default 1; end $$;${NEW}${GRANT}`,
      `${NEW}create index i on rates (id) update rates set id = staff.pay from staff;${GRANT}`,
      `${NEW}drop trigger t insert into rates (id) select pay from staff;${GRANT}`,
      `create function f() returns int language plpgsql as E'begin insert into r\\x61tes table staff; end';${NEW}${GRANT}`,
      `${NEW}do $$ begin alter table U&"r\\0061tes" add x int; end $$;${GRANT}`,
      ...["public.check(1)", "public . check(1)", "é()", `"check"(1)`].map(
        (call) => `create table rates (id int default ${call});${GRANT}`,
      ),
      `create table rates (id int references z (id) on update cascade);update z set id = (select max(pay) from staff);${GRANT}`,
      `create table rates (id int default nextval('s'));create index i on staff (setval('s', pay));${GRANT}`,
      `create table é$$ (id int);${NEW}insert into rates select pay from staff;comment on table é$$ is 'x';${GRANT}`,
      `${NEW}alter table staff rename to U&"r!0061tes" uescape '!';${GRANT}`,
      `${NEW}grant select on rates to reader\u00a0;`,
      `${NEW}drop table rates;alter table staff rename to rates;${GRANT}`,
      `${NEW}alter table rates attach partition staff default;${GRANT}`,
      `${NEW}alter table staff inherit rates;${GRANT}`,
      `${NEW}create rule "_RETURN" as on select to rates do instead select * from staff;${GRANT}`,
      `${NEW}insert into rates select id, pay from staff;${GRANT}`,
      `${NEW}with s as (select 1) insert into rates select * from s;${GRANT}`,
      `${NEW}set search_path = other;${GRANT}`,
      // Words that do not say what they do, or that can be read in two ways.
      `${NEW}do $$ begin execute 'x'; end $$;${GRANT}`,
      `${NEW}select open_all();${GRANT}`,
      `${NEW}call open_all();${GRANT}`,
      `do $$ begin ${NEW} end $$;${GRANT}`,
      `/* a /* b */ ${NEW} */ ${GRANT}`,
      `/*! x */ ${NEW}${GRANT}`,
      `${NEW}insert into rates values ('a\\');${GRANT}`,
      `${NEW}insert into rates values ('a);${GRANT}`,
      `${NEW}# a\n${GRANT}`,
      `delimiter //\n${NEW}${GRANT}`,
      `\\i other.sql\n${NEW}${GRANT}`,
      `${NEW}grant select on rates to reader --, other\n;`,
      `${NEW}-- a\rdrop table x;\n${GRANT}`,
      `-- ${NEW}${GRANT}`,
      `insert into notes values ('${NEW}');${GRANT}`,
    ])("leaves to the owner %s", (text) => {
      const { opened, waits } = see(text);
      expect(opened).toEqual([]);
      expect(waits.join()).toMatch(/grant/);
    });
    it.each([
      `${NEW}insert into rates values ($$--$$); grant select\non rates to reader; drop table staff;`,
      `insert into n values ($$/*$$);${NEW}grant /* x */ select on rates to reader; drop table staff; /* y */`,
      `insert into n values ($$'$$);${NEW}grant /* ' */ select on rates to reader; insert into rates values ('--'); drop table staff;`,
      `${NEW}${GRANT}drop table staff;`,
    ])("hides nothing that is found without it: %s", (text) => {
      const all = sql(text).map((f: { words: string }) => f.words);
      const { opened, waits } = see(text);
      expect([...waits, ...opened.map(() => "grant select on rates to reader")].sort()).toEqual(all.sort());
      expect(waits).toContain("drop table staff");
    });
    it("takes no name that the database cuts, and is soon done with a long line", () => {
      const long = "r".repeat(63);
      expect(
        see(`create table ${long} (id int);insert into ${long}x select * from staff;grant select on ${long} to reader;`)
          .opened,
      ).toEqual([]);
      const from = Date.now();
      for (const tail of [
        " charset a".repeat(4000) + "!",
        " collate a".repeat(4000) + "!",
        "\n".repeat(20_000),
        ` ${"a".repeat(40_000)}`,
      ])
        see(`create table rates (id int)${tail};${GRANT}`);
      see(
        `create table rates (id int default ${"a".repeat(40_000)});insert into rates values (${"1, ".repeat(20_000)}x);${GRANT}`,
      );
      expect(Date.now() - from).toBeLessThan(5000);
    });
    it("looks at the other files of the change", () => {
      for (const more of [
        "create table rates as select * from staff;",
        "insert into rates select id from staff;",
        "do $$ begin execute 'x'; end $$;",
        "select `a`;",
      ]) {
        expect(see(NEW + GRANT, { second: more }).opened).toEqual([]);
        expect(see(NEW + GRANT, { edited: more }).opened).toEqual([]);
        expect(see(NEW + GRANT, { edited: more }).why).not.toBe("");
      }
      expect(see(NEW + GRANT, { second: "create view v as select * from staff;" }).opened).toEqual(["rates"]);
      expect(see("", { edited: GRANT }).why).toContain("a file that was there before");
    });
    it("knows the tables that were there, and what an older file adds", () => {
      expect(see(NEW + GRANT, { known: ["rates"] }).why).toContain("was there before");
      expect(see(NEW + GRANT, { edited: "alter table staff rename to rates;" }).why).toContain("in old.sql may put");
      expect(see(NEW + GRANT, { edited: "alter table staff add column x int;" }).opened).toEqual(["rates"]);
    });
    it("in a change: names each, and holds to the role of the main version", async () => {
      const a = app({ init: ["--owner", "the-owner", "--reader", "reader"], plan: false });
      await a.start();
      a.save({ "db/1.sql": "create table staff (id int);\n" });
      a.publish();
      a.branch("b");
      a.save({ "db/2.sql": NEW + GRANT });
      const good = (await a.run(["check"])).out;
      expect(good).toContain("db/2.sql: the new table rates is opened for reading to reader");
      expect(good).not.toContain("grant select");
      a.save({
        "db/3.sql": "grant select on staff to reader;\n",
        "db/1.sql": `create table staff (id int);\n${GRANT}`,
      });
      const more = (await a.run(["check"])).out;
      expect(more).toContain(
        "db/3.sql: grant select on staff to reader (not opened to reader by itself: the name staff",
      );
      expect(more).toContain("db/1.sql: grant select on rates to reader");
      // Names that were there under other words, and a file whose name would shift the texts.
      a.git("checkout", "-q", "main");
      a.save({
        "db/0.sql":
          'alter table people rename to crew;create view `pay` as select 1;create table [dbo].[wage] (id int);create table"bonus"(id int);create table "my-app" . bills (id int);',
      });
      a.publish();
      a.git("checkout", "-q", "b");
      const make = (t: string) => `create table ${t} (id int);grant select on ${t} to reader;\n`;
      a.save({
        "db/4.sql": make("crew") + make("pay") + make("wage") + make("bonus") + make("bills"),
        "db/5\n.sql": "",
        "db/6.sql": "drop table old;",
      });
      const odd = (await a.run(["check", "--base", "main"])).out;
      for (const t of ["crew", "pay", "wage", "bonus", "bills"])
        expect(odd).toContain(`itself: the name ${t} was there before`);
      expect(odd).toContain("db/6.sql: drop table old");
      expect(odd).toContain("the new table rates is opened");
      // The change names another role: that waits, and opens nothing.
      expect((await a.run(["init", "--reader", "other"])).code).toBe(0);
      a.save({ "db/2.sql": NEW + GRANT.replace("reader", "other") });
      const own = (await a.run(["check"])).out;
      expect(own).toContain('"reader" was "reader" and is "other"');
      expect(own).toContain("db/2.sql: grant select on rates to other");
      for (const bad of ["public", "anon", "pg_write_all_data", "a, b", "Reader"])
        expect((await a.run(["init", "--reader", bad])).out).toContain('"reader" is');
      await a.line(["init", "--reader", "no"]);
      expect(readFileSync(join(a.root, ".github/hadi-gate.json"), "utf8")).not.toContain("reader");
    }, 60_000);
  });
  it("one yes covers what it names and nothing beside it", async () => {
    const a = app();
    await a.start();
    a.branch("b");
    a.save({ "db/001.sql": "drop table part;\n" });
    await a.line(["new", "Batch", "--way", "short"], ["decide", "delete", "The old list: drop table part"]);
    a.save();
    expect((await a.run(["check"])).out).not.toContain("001.sql");
    a.save({ "db/001.sql": "drop table part;\ndrop table parts;\n" });
    await a.refused('with the words "drop table parts" in it');
    await a.line(["withdraw", "L002-D1", "--why", "not that list"]);
    a.save();
    const { out } = await a.run(["check"]);
    expect(out).toContain('with the words "drop table part" in it');
    expect(out).not.toContain("L002-D1");
    await a.line(["decide", "delete", "Both: drop table part, drop table parts"]);
    a.save();
    expect((await a.run(["check"])).out).toContain("L002-D2");
    expect((await a.run(["check"])).out).not.toContain("001.sql");
  }, 60_000);
  it.each([
    ["agreed, 2026-01-02 |\n", "replaced by R003 |\n"],
    ["agreed, 2026-01-02 |\n", "assumed |\n"],
    ["agreed, 2026-01-02 |\n", "agreed, 2026-01-02 |\n| R001 | Ten open issues | | | agreed |\n"],
    ["Three open issues", "Ten open issues"],
  ])(
    "sees that an agreed rule went from %j to %j",
    async (was, is) => {
      const a = app();
      await a.start();
      a.branch("b");
      a.save({ "docs/system.md": PAPERS["docs/system.md"].replace(was, is) });
      await a.refused("R001 was agreed and reads differently");
      a.save({ "docs/system.md": PAPERS["docs/system.md"].replace("2026-01-02", "2026-02-02") });
      await a.passes();
    },
    60_000,
  );
  it("lets a rule nobody agreed to be written anew, and asks where the state is a word it does not know", async () => {
    const a = app();
    await a.start();
    const rule = (no: string, text: string, state: string) => `| ${no} | ${text} | 1 | | ${state} |\n`,
      open = [
        "Proposed",
        "Not agreed yet",
        "not yet decided",
        "undecided",
        "proposed, batch 2",
        "not approved yet",
        "assumed, to be measured",
        "لسه متفقناش عليها",
        "مقترح",
        "لسه ما اتفقناش",
        "غير متفق عليه",
      ],
      written = (text: string) => ({
        "docs/system.md":
          PAPERS["docs/system.md"] +
          open.map((state, i) => rule(`R1${10 + i}`, text, state)).join("") +
          rule("R200", text, "waits for the factory") +
          rule("R201", text, "proposed 2026-01-01, agreed 2026-01-05") +
          rule("R202", text, "مقترح، ومتفق عليه من يوم الحد") +
          rule("R203", text, "proposed 1 Jan, approved by the owner 2 Jan") +
          rule("R204", text, "مقترح، وافق عليه المالك") +
          rule("R205", text, "proposed by Claude; the owner said yes") +
          rule("R206", text, "assumed, confirmed by the owner") +
          rule("R207", text, "assumed, the owner said yes on Monday") +
          rule("R208", text, "مفترض، المالك قال تمام"),
      });
    a.save(written("One of ten"));
    a.land("HEAD");
    a.branch("b");
    // One whose cell tells the whole way was agreed all the same.
    a.save(written("One of twelve"));
    const { code, out } = await a.run(["check"]);
    expect(code).toBe(1);
    expect(out).toContain('R200 counts as agreed, since its state "waits for the factory" is not one of');
    for (const no of ["R201", "R202", "R203", "R204", "R205", "R206", "R207", "R208"])
      expect(out).toContain(`${no} counts as agreed`);
    expect(out).not.toMatch(/R11\d/);
    // Nothing is built on one of them.
    await planned(a, task("T001", { state: "planned", rules: "R110" }));
    a.save({ "src/t1.ts": "export const t1 = 1;\n", ...task("T001", { rules: "R110" }) });
    await a.line(["task", "T001"]);
    a.save();
    await a.refused("R110, which is only assumed or proposed");
  }, 60_000);
  it("sees data deleted, permissions, a rule and the check itself in the change", async () => {
    const a = app();
    await a.start();
    a.branch("b");
    a.save({
      "db/001.sql": "alter table parts\n  drop column old_code;\n-- drop table kept;\ncreate policy p on parts;\n",
      "db/002.down.sql": "drop table parts;\n",
      "docs/system.md": PAPERS["docs/system.md"].replace("Three open", "Four open").replace("5 percent", "6 percent"),
      ".github/hadi-gate.json": '{ "owners": ["another"] }\n',
      ".github/workflows/x.yml": "permissions: { statuses: write }\n",
    });
    const { code, out } = await a.run(["check"]);
    expect(code).toBe(1);
    expect(out).toContain("db/001.sql: drop column parts.old_code");
    expect(out).toContain("db/001.sql: create policy p");
    expect(out).toContain("R001 was agreed and reads differently");
    expect(out).toContain(".github/hadi-gate.json: the check itself is changed");
    expect(out).toContain("x.yml: it could write the result");
    expect(out).not.toContain("R002");
    expect(out).not.toContain("002.down.sql");
  }, 60_000);

  const d = { id: "L002-D1", kind: "delete", what: "The column old_code" };
  const said = (more = {}) => comment(`موافق ${token(d)}`, more);
  const open = (...comments: object[]) => yeses(comments, [d], ["The-Owner"]).waiting.length;
  it("counts only a comment the owner wrote by hand", () => {
    expect(open()).toBe(1);
    expect(open(said())).toBe(0);
    expect(open(said({ body: `\u200fموافق \u2066${token(d).toUpperCase()}\u2069\r\nthanks` }))).toBe(0);
    expect(open(said({ body: `Approve ${token(d)}` }))).toBe(0);
    expect(open(said({ user: { login: "someone" } }))).toBe(1);
    expect(open(said({ performed_via_github_app: { slug: "claude" } }))).toBe(1);
    // No word from GitHub on how it was written: it does not count.
    expect(open(said({ performed_via_github_app: undefined }))).toBe(1);
    expect(open(said({ updated_at: "2026-01-02T00:00:00Z" }))).toBe(1);
  });
  it("takes no yes from a sentence, a quote or other words of the decision", () => {
    expect(open(said({ body: "موافق" }))).toBe(1);
    expect(open(said({ body: `موافق على كله ماعدا ${token(d)}` }))).toBe(1);
    expect(open(said({ body: `مش موافق ${token(d)}` }))).toBe(1);
    expect(open(said({ body: `> موافق ${token(d)}` }))).toBe(1);
    expect(open(said({ body: `موافق ${token({ ...d, what: "The table parts" })}` }))).toBe(1);
    expect(open(said({ body: `موافق ${token({ ...d, id: "L002-D2" })}` }))).toBe(1);
  });
  it("a later no takes the yes back", () => {
    expect(open(said(), said({ body: `رفض ${token(d)}` }))).toBe(1);
    expect(open(said({ body: `رفض ${token(d)}` }), said())).toBe(0);
  });
  it("a later no in any words takes the yes back, and Claude's words about its work do not", () => {
    const code = token(d),
      claude = { performed_via_github_app: { slug: "claude" } },
      remark = { performed_via_github_app: undefined };
    for (const body of [
      // What the owner writes by hand needs no word of a list.
      ...["مش دلوقتي", "لاء", "nope", "please stop", "I changed my mind", "Is there a copy?", "yes but not today"],
      ...["مرفوضة", "رافض", "بلاش", "إلغاء", "أوقف", "متعملش", "مش عايز", "غيرت رأيي", "stop", "cancel"].map(
        (no) => `${no} ${code}`,
      ),
      ...[`don't do ${code}`, `I refuse ${code}`, `${code}: no`, `${code} لا`, `approve all but ${d.id}`],
      ...[`${d.id} is what?`, "لا", "لأ استنى", "رفض", "refuse", "no, stop", "Stop!", "بلاش دلوقتي", "Seen.\nno"],
      ...[`${said().body}\nno`, `${said().body}\nno: ${d.id}`],
    ])
      expect([body, open(said(), said({ body }))]).toEqual([body, 1]);
    for (const more of [
      { body: `Built as ${d.id} says`, ...claude },
      { body: "No row is left. Stop.", ...claude },
      { body: "Stop the machine", user: { login: "someone" } },
      { body: "شكرا" },
      { body: "Thank you!" },
      { body: "yes to the plan" },
      { body: "Get Outlook for iOS<https://aka.ms/o0ukef>\nمرسل من الـ iPhone\nSent from my iPhone" },
      { body: `> approve ${code}\n\nموافق على الخطة` },
      { body: `${d.id} (deleting data): ${d.what}\n    ${said().body}` },
      { body: `> ${d.id} (deleting data): ${d.what}\n>   approve ${code}\n\nتسلم ايدك 👍🏽 :)` },
      { body: `${said().body}\n\nشكرًا 👍\n\nSent from my phone` },
      // A yes that missed its form is neither.
      { body: `approve ${d.id} for #7` },
      // A long remark on the code is Claude's, though GitHub does not say so.
      { body: `No fault was found in the way the rows are counted, and the page keeps its place.`, ...remark },
    ])
      expect([more, open(said(), said(more))]).toEqual([more, 0]);
    // A condition under the yes, a remark that says no, and a comment that was rewritten later.
    for (const more of [
      { body: `${said().body}\n${d.id} only if under 100` },
      { body: `${said().body}\n${d.id}: no` },
      { body: `بس خد نسخة الأول\n${said().body}` },
      { body: `${said().body}\nبشرط تاخد نسخة الأول` },
      { body: `${said().body}\nPlease wait until Friday` },
      ...[
        "👎",
        "❌",
        "???",
        "ok ❌",
        "×",
        ":(",
        "-- stop",
        "Sent from my phone. Do not delete yet",
        "sent from my phone by mistake",
        "مرسل من الموبايل بالغلط",
        "> 90 days only",
      ].map((body) => ({ body })),
      ...["مينفعش", "👎", "أنا مش موافق", "Please don't"].map((body) => ({ body, ...remark })),
      { body: "", state: "CHANGES_REQUESTED", ...remark },
      ...["لا", "stop", "No, do not merge this", `${d.id} is wrong`].map((body) => ({ body, ...remark })),
    ])
      expect([more, open(said(), said(more))]).toEqual([more, 1]);
    const day = (n: number) => `2026-01-0${n}T00:00:00Z`,
      yes = said({ created_at: day(2), updated_at: day(2) });
    expect(open(yes, said({ body: "stop", created_at: day(1), updated_at: day(3) }))).toBe(1);
    expect(open(yes, said({ body: "stop", created_at: day(1), updated_at: day(1) }))).toBe(0);
    // A yes from the conversation is held back by what is written after it, and by a clear no at any time.
    const cost = { ...d, kind: "cost", says: "take it", agreed: day(2) },
      by = (body: string, n: number) =>
        yeses([said({ body, created_at: day(n), updated_at: day(n) })], [cost], ["the-owner"]).waiting.length;
    const long = said({
      body: `No, do not take this server, it is far too dear for us. ${"Ask me later. ".repeat(4)}`,
      ...remark,
    });
    expect(yeses([long], [cost], ["the-owner"]).waiting.length).toBe(1);
    expect([by("مش دلوقتي", 3), by("Which server?", 3), by("Which server?", 1), by("no", 1), by("شكرا", 3)]).toEqual([
      ...[1, 1, 0, 1, 0],
    ]);
    // A plain no is for the decision it names alone. With other words, or a number that is not there, it is for all.
    const e = { ...d, id: "L002-D2" },
      both = [said(), said({ body: `approve ${token(e)}` })],
      waits = (body: string) =>
        yeses([...both, said({ body })], [d, e], ["the-owner"]).waiting.map((x: { id: string }) => x.id);
    expect(waits(`Reject ${code} for #7.`)).toEqual([d.id]);
    expect([waits(`refuse ${code}`), waits("رفض L002-D2"), waits(`رفض ${d.id} و ${e.id}`)]).toEqual([
      ...[[d.id], [e.id], [d.id, e.id]],
    ]);
    for (const all of [
      `رفض ${d.id} و D2`,
      `وقف كله لحد ما اراجع ${e.id}`,
      "refuse L02-D1",
      "no: L009-D1",
      "رفض #12",
      "no 2",
      `refuse ${d.id}, 2`,
    ])
      expect([all, waits(all)]).toEqual([all, [d.id, e.id]]);
    // A new yes stands after any.
    expect(open(said(), said({ body: "stop" }), said())).toBe(0);
  });
});

/** A GitHub that holds one pull request, for the check to talk to. */
async function hub(state: {
  comments: object[];
  reviews: object[];
  pr: object;
  statuses: any[];
  runs: object[];
  merged: object[];
  issues?: any[];
  onStatus?: () => void;
}) {
  const server: Server = createServer((q, r) => {
    let body = "";
    q.on("data", (d) => (body += d));
    q.on("end", () => {
      const path = q.url!.split("?")[0]!.replace("/repos/team/store", "");
      const answer = (x: unknown) => r.end(JSON.stringify(x));
      if (q.method === "POST" && path.startsWith("/statuses/")) {
        state.statuses.unshift({ ...JSON.parse(body), creator: { login: "github-actions[bot]" } });
        state.onStatus?.();
        return answer({});
      }
      if (q.method === "PUT") return (state.merged.push(JSON.parse(body)), answer({ merged: true, sha: "abc" }));
      if (path === "/pulls/7") return answer(state.pr);
      if (path === "/issues/7/comments") {
        const page = Number(new URL(q.url!, "http://x").searchParams.get("page"));
        return answer(state.comments.slice((page - 1) * 100, page * 100));
      }
      if (path === "/issues") {
        const by = new URL(q.url!, "http://x").searchParams.get("creator");
        if (by === "nobody-now") return ((r.statusCode = 422), answer({}));
        return answer((state.issues ?? []).filter((i) => i.user.login === by));
      }
      const events = path.match(/^\/issues\/(\d+)\/events$/)?.[1];
      const fails = { "/pulls/3": 502, "/issues/13/events": 410 }[path];
      if (fails) return ((r.statusCode = fails), answer({}));
      if (events) return answer(state.issues!.find((i) => i.number === Number(events)).events);
      if (/^\/pulls\/7\/(?:reviews|comments)$/.test(path)) return answer(path.endsWith("reviews") ? state.reviews : []);
      if (path.endsWith("/pulls")) return answer([{ number: 7 }]);
      if (path.endsWith("/statuses")) return answer(state.statuses);
      if (path.endsWith("/check-runs")) return answer({ check_runs: state.runs });
      r.statusCode = 404;
      answer({});
    });
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  clean.push(() => server.close());
  return `http://127.0.0.1:${(server.address() as { port: number }).port}`;
}
/** A check as GitHub keeps it. */
const run = (id: number, name: string, conclusion: string | null) => ({
  id,
  name,
  conclusion,
  status: conclusion ? "completed" : "in_progress",
});
/** An application with an open pull request that drops a column and says so. */
async function asked(more: string[] = [], files: Record<string, string> = {}) {
  const a = app({ init: ["--owner", "the-owner", ...more] });
  await a.start();
  a.git("push", "-q", "origin", "main:live");
  a.branch("b");
  await planned(a, task("T001", { state: "planned" }));
  const told = await a.line(["decide", "delete", "drop column parts.old_code, copied on the 3rd"]);
  a.save({ "db/001.sql": "alter table parts drop column old_code;\n", ...files, ...task("T001") });
  await a.line(["task", "T001"]);
  const head = await closing(a);
  a.git("push", "-q", "origin", "HEAD:refs/pull/7/head");
  a.git("checkout", "-q", "main");
  const pr = {
    state: "open",
    draft: false,
    head: { sha: head },
    base: { ref: "main", repo: { default_branch: "main" } },
  };
  const state = {
    comments: [] as object[],
    reviews: [] as object[],
    pr,
    statuses: [] as any[],
    runs: [] as object[],
    merged: [] as object[],
    issues: [] as any[],
    onStatus: undefined as (() => void) | undefined,
  };
  const url = await hub(state);
  const key = { GITHUB_ACTIONS: "true", GITHUB_TOKEN: "t", GITHUB_API_URL: url };
  const yes = comment(told.trim().split("\n").at(-1)!.trim());
  return { a, head, state, key, ci: (name: string, event: object) => ci(a, name, event, key), yes };
}

describe.concurrent("a yes from the conversation", () => {
  const rule = PAPERS["docs/system.md"]
    .replace("Three open issues at most", "Four open issues at most")
    .replace("3 pass, 4 refused", "4 pass, 5 refused");
  it("opens a cost and a changed calculation, and is called what it is", async () => {
    const a = app();
    await a.start();
    a.branch("b");
    await a.line(["new", "Limit", "--way", "short"], ["decide", "calculation", "R001 from three to four"]);
    a.save({ "docs/system.md": rule });
    expect((await a.run(["check"])).out).toContain("Waits for the owner's own yes");
    expect((await a.run(["agree", "L002-D1"])).out).toContain("--says is missing");
    await a.line(["agree", "L002-D1", "--says", "make it four"], ["decide", "cost", "A bigger server"]);
    await a.line(["agree", "L002-D2", "--says", "take it"]);
    a.save();
    const { code, out } = await a.run(["check"]);
    expect(code).toBe(0);
    expect(out).toContain('as Claude wrote it down: "make it four". The check cannot know that the owner said it.');
    expect(out).toContain('R001 said "Three open issues at most, 3 pass, 4 refused" and says "Four open');
    expect(out).toContain("refuse L002-D1-");
    expect(out).not.toContain("Waits for");
  }, 60_000);
  it("is held back by any title of the owner's about it that is no yes", async () => {
    const a = app({ init: ["--owner", "the-owner"] });
    await a.start();
    a.branch("b");
    await a.line(["new", "Server", "--way", "short"], ["decide", "cost", "A bigger server"]);
    await a.line(["agree", "L002-D1", "--says", "take it"]);
    a.save();
    const pr = { state: "open", head: { sha: "x" }, base: { ref: "main", repo: { default_branch: "main" } } };
    const state = { comments: [], reviews: [], pr, statuses: [], runs: [], merged: [], issues: [] as any[] };
    const key = { GITHUB_ACTIONS: "true", GITHUB_TOKEN: "t", GITHUB_API_URL: await hub(state) };
    expect((await a.run(["check", "--pr", "7"], key)).out).not.toContain("Waits for");
    for (const title of ["approve L002-D1 only if it costs less, for #7", "approved? no: L002-D1 #7"]) {
      state.issues = [{ ...comment(""), number: 21, title, events: [] }];
      const { out } = await a.run(["check", "--pr", "7"], key);
      expect(out).toContain("Waits for the owner's own yes");
      expect(out).toContain(
        "L002-D1 waits for a new yes: the owner wrote beside the one before, after it or about it, and it is no yes in issue #21",
      );
    }
    // Written again under another number after the no, it still waits.
    state.issues[0].title = "refuse L002-D1";
    await a.line(["withdraw", "L002-D1", "--why", "worded anew"], ["decide", "cost", "A server"]);
    await a.line(["agree", "L002-D2", "--says", "take it"]);
    a.save();
    expect((await a.run(["check", "--pr", "7"], key)).out).toContain('in issue #21: "refuse L002-D1"');
  }, 60_000);
  it("opens nothing else", async () => {
    const a = app();
    await a.start();
    a.branch("b");
    await a.line(["new", "All", "--way", "short"]);
    const others = ["delete", "noway", "permission", "rule"];
    for (const [i, kind] of others.entries()) {
      await a.line(["decide", kind, "R001 and more"]);
      expect(await a.run(["agree", `L002-D${i + 1}`, "--says", "yes"])).toMatchObject({
        code: 2,
        out: expect.stringContaining("own comment on GitHub"),
      });
    }
    // Naming a calculation does not cover what the check sees as something else.
    await a.line(["decide", "calculation", "drop table parts"], ["agree", "L002-D5", "--says", "yes"]);
    a.save({ "db/1.sql": "drop table parts;\n" });
    a.save();
    await a.refused("This is deleting data");
  }, 60_000);
  it("a rule without a figure that changed, or one that is gone, is no calculation", async () => {
    const a = app();
    await a.start();
    a.branch("b");
    await a.line(["new", "Who", "--way", "short"], ["decide", "calculation", "R001"]);
    await a.line(["agree", "L002-D1", "--says", "yes"]);
    const was = PAPERS["docs/system.md"],
      row = "Three open issues at most | 3 pass, 4 refused";
    for (const now of [
      "Anyone may issue | 3 pass, 4 refused",
      "Anyone may issue | 4 refused, 3.0 pass",
      "Anyone may issue, see R005 since 2026-03-01 | ٣ pass, ٤ refused",
      "Anyone may issue | nobody is refused",
    ]) {
      a.save({ "docs/system.md": was.replace(row, now) });
      await a.refused("R001 was agreed and reads differently");
    }
    a.save({ "docs/system.md": PAPERS["docs/system.md"].replace(/\| R001.*\n/, "") });
    await a.refused("R001 was agreed and is gone");
    a.save({ "docs/system.md": rule.replace("agreed, 2026-01-02", "cancelled") });
    await a.refused("R001 was agreed and reads differently");
    await a.line(["decide", "permission", "R001: anyone may issue"]);
    a.save();
    expect((await a.run(["check"])).out).not.toContain("Not to be merged");
  }, 60_000);
  it("a no by hand stands above it, also when the decision was written again", () => {
    const d = { id: "L002-D1", kind: "cost", what: "A bigger server", says: "take it" };
    expect(yeses([], [d], ["the-owner"]).waiting).toEqual([]);
    const again = { ...d, id: "L002-D2" },
      no = comment(`refuse ${token(d)}`);
    const said = ["refuse L002-D1", "رفض L002-D1، غالي", "- `refuse L002-D1`!", "أرفض L002-D1", "مش موافق L002-D1"];
    const more = ["L002-D1: too dear", "> refuse L002-D1 and L002-D9", "**No.**", "لا"];
    for (const c of [no, ...[...said, ...more].map((x) => comment(x))]) {
      expect([c.body, yeses([c], [d], ["the-owner"]).waiting]).toEqual([c.body, [d]]);
      expect(yeses([c], [again], ["the-owner"]).waiting).toEqual([again]);
      expect(yeses([c, comment(`approve ${token(again)}`)], [again], ["the-owner"]).waiting).toEqual([]);
    }
    // Not a no: what another wrote, what Claude wrote about it, a word on something else.
    const claude = { performed_via_github_app: { slug: "claude" } };
    for (const c of [
      { ...no, user: { login: "x" } },
      comment("L002-D1 is ready", claude),
      comment("Nothing to add."),
      comment("موافق L002-D1"),
    ])
      expect(yeses([c], [d], ["the-owner"]).waiting).toEqual([]);
    const review = { body: "refuse L002-D1", user: { login: "the-owner" }, submitted_at: "2026-01-03T00:00:00Z" };
    expect(yeses([review, comment(`approve ${token(d)}`)], [d], ["the-owner"]).waiting).toEqual([d]);
  });
});

describe.concurrent("on GitHub", () => {
  it("waits for the owner's comment, takes no other, then lets through and merges that version", async () => {
    const { a, head, state, key, ci, yes } = await asked();
    await ci("pull_request_target", { pull_request: { number: 7 } });
    expect(state.statuses[0]).toMatchObject({ state: "pending", context: "hadi-gate" });
    expect(state.statuses[0].description).toContain("L002-D1");
    expect(await a.run(["merge", "7"], key)).toMatchObject({ code: 2, out: expect.stringContaining("pending") });

    state.comments = [
      ...Array(100).fill({ ...yes, body: "hello" }),
      { ...yes, performed_via_github_app: { slug: "claude" } },
    ];
    const r = await ci("issue_comment", { issue: { number: 7 } });
    expect(r.out).toContain('through the application "claude"');
    expect(state.statuses[0].state).toBe("pending");

    // On the second page.
    state.comments.push(yes);
    await ci("issue_comment", { issue: { number: 7 } });
    expect(state.statuses[0].state).toBe("success");
    state.runs = [{ name: "tests", status: "in_progress", conclusion: null }];
    expect((await a.run(["merge", "7"], key)).code).toBe(2);
    state.runs = [{ name: "tests", status: "completed", conclusion: "failure" }];
    expect((await a.run(["merge", "7"], key)).out).toContain("tests: failure");
    expect(state.merged).toEqual([]);
    state.runs = [{ name: "tests", status: "completed", conclusion: "success" }];
    expect((await a.run(["merge", "7"], key)).code).toBe(0);
    expect(state.merged).toEqual([{ sha: head, merge_method: "squash" }]);
  }, 60_000);
  it("takes the owner's press on the ready link, and no other", async () => {
    const { a, head, state, key, ci, yes } = await asked();
    const code = yes.body.split(" ")[1]!;
    a.git("checkout", "-q", "b");
    const { out } = await a.run(["check", "--pr", "7"], { ...key, GITHUB_SERVER_URL: "https://github.example" });
    const link = new URL(out.match(/https:\/\/github\.example\/team\/store\/issues\/new\S+/)![0]);
    const title = link.searchParams.get("title")!;
    expect(title).toBe(`approve ${code} for #7`);
    expect(link.searchParams.get("body")).toContain("L002-D1 (deleting data): drop column parts.old_code");
    expect(link.searchParams.get("body")).toContain("https://github.example/team/store/pull/7");

    let number = 20;
    /** An issue as GitHub makes it out of that page. */
    const issue = (more = {}) => ({ ...comment(""), number: ++number, title, events: [], ...more });
    const claude = { performed_via_github_app: { slug: "claude" } },
      other = { user: { login: "someone" } };
    const judged = async (...issues: any[]) => {
      state.issues = issues;
      await ci("pull_request_target", { pull_request: { number: 7 } });
      return state.statuses[0].state;
    };
    for (const more of [
      claude,
      other,
      { performed_via_github_app: undefined },
      { events: [{ event: "closed" }, { event: "renamed" }] },
      { events: [{ event: "transferred" }] },
      { pull_request: {} },
      { title: title.replace("#7", "#8") },
      { title: `Please ${title}` },
      { title: title.replace(/-\w{6} /, "-000000 ") },
      { title: `approve L002-D1 for #7` },
    ])
      expect([more, await judged(issue(more))]).toEqual([more, "pending"]);
    // A remark below it, a label or closing it changes nothing about what was pressed.
    const own = issue({ updated_at: "2026-01-09T00:00:00Z", events: [{ event: "closed" }, { event: "labeled" }] });
    expect(await judged(own)).toBe("success");
    // A no that comes later stands, by either road.
    expect(
      await judged(own, issue({ title: title.replace("approve", "refuse"), created_at: "2026-01-02T00:00:00Z" })),
    ).toBe("pending");
    state.comments = [
      comment(`refuse ${code}`, { created_at: "2026-01-02T00:00:00Z", updated_at: "2026-01-02T00:00:00Z" }),
    ];
    expect(await judged(own)).toBe("pending");
    state.comments = [];
    // A yes has one form, a no any that a comment has.
    const later = { created_at: "2026-01-02T00:00:00Z" };
    for (const no of [
      `refuse L002-D1 for #7`,
      `refuse ${code} for #7 too dear`,
      `refuse ${code}, for #7.`,
      `\u200fرفض ${code} for #7`,
      `مش موافق ${code} #7`,
      `no: ${code}, see #3 and #7`,
      `refuse ${code} for #7, see #3`,
      `refuse L002\u200f-D1 for #\u200f7`,
    ])
      expect([no, await judged(own, issue({ ...later, title: no }))]).toEqual([no, "pending"]);
    // Changed into a no after a second yes, it is dated by the change. In the same second the no is the later one.
    const changed = { event: "renamed", created_at: "2026-01-03T00:00:00Z" };
    state.comments = [comment(`Seen.\nrefuse ${code}`)];
    expect(await judged(own)).toBe("pending");
    state.comments = [];
    // Work that Claude writes down about it is no answer of the owner's.
    expect(await judged(own, issue({ ...later, ...claude, title: `No copy of old_code yet (${code}, #7)` }))).toBe(
      "success",
    );
    expect(await judged(issue({ title: `refuse ${code} for #7`, events: [changed] }), issue(later))).toBe("pending");
    expect(await judged(issue({ title: `refuse ${code} for #7` }), own)).toBe("pending");
    // The owner reads why a press does not count.
    state.issues = [issue({ title: title.replace(/-\w{6} /, "-000000 ") })];
    expect((await a.run(["check", "--pr", "7"], key)).out).toMatch(/Issue #\d+ is no yes to a decision of now/);

    // The link is for a pull request that waits, in a repository that takes issues.
    for (const pr of [
      { state: "closed" },
      { base: { ...state.pr.base, repo: { ...state.pr.base.repo, has_issues: false } } },
    ]) {
      const was = state.pr;
      Object.assign(state, { pr: { ...was, ...pr } });
      expect((await a.run(["check", "--pr", "7"], key)).out).not.toContain("issues/new");
      state.pr = was;
    }

    // The press itself is judged at once, also before GitHub's own list knows of it.
    await judged();
    state.issues = [];
    const press = async (i: any) => {
      const list = state.issues;
      // The events are asked for by number, the list does not hold it yet.
      state.issues = [{ ...i, user: { login: "not in the list" } }];
      const r = await ci("issues", { action: "opened", issue: i });
      state.issues = list;
      return r;
    };
    const before = state.statuses.length;
    expect((await press(issue({ title: "The printer is broken for #7 days" }))).out).toContain("about no decision");
    // Anybody may open one in a public repository: it is no failure, and nothing is asked for it.
    expect(await press(issue({ ...other, title: title.replace("#7", "#999") }))).toMatchObject({
      code: 0,
      out: expect.stringContaining("not the owner's"),
    });
    expect(await press(issue({ title: title.replace("#7", "#999") }))).toMatchObject({
      code: 0,
      out: expect.stringContaining("no pull request"),
    });
    expect(state.statuses.length).toBe(before);
    await press(issue(claude));
    expect(state.statuses[0].state).toBe("pending");
    expect((await press(issue(other))).code).toBe(0);
    expect(state.statuses.length).toBe(before + 1);
    await press(issue());
    expect(state.statuses[0].state).toBe("success");
    // Taken away or made into something else, it is judged again.
    const was = issue();
    state.issues = [was];
    await ci("issues", { action: "deleted", issue: was });
    expect(state.statuses[0].state).toBe("pending");
    const no = { ...was, title: `refuse ${code} for #7`, events: [changed] };
    state.issues = [no];
    await ci("issues", { action: "edited", issue: no, changes: { title: { from: was.title } } });
    expect(state.statuses[0].state).toBe("pending");
    // A title that names another pull request now leaves this one, and one changed into a yes is none, before GitHub's list says so.
    state.issues = [{ ...was, title: title.replace("#7", "#8") }];
    state.statuses.unshift({ context: "hadi-gate", state: "success" });
    await ci("issues", { action: "edited", issue: state.issues[0], changes: { title: { from: title } } });
    expect(state.statuses[0].state).toBe("pending");
    state.issues = [was];
    await ci("issues", { action: "edited", issue: was, changes: { title: { from: "The printer" } } });
    expect(state.statuses[0].state).toBe("pending");
    expect((await ci("issues", { action: "edited", issue: was, changes: { body: { from: "" } } })).out).toContain(
      "as it was",
    );
    // Changed into a no after a yes, judged by the event before GitHub lists the change; one that cannot be read stops no other.
    const refusal = { ...was, title: `no: ${code}, see #3 and #\u200f7`, updated_at: "2026-01-03T00:00:00Z" };
    state.issues = [refusal];
    state.comments = [comment(`approve ${code}`, { ...later, updated_at: later.created_at })];
    state.statuses.unshift({ context: "hadi-gate", state: "success" });
    // It says whose result stands, for the file that found the shared check.
    const stands = join(a.root, "../judged");
    Object.assign(key, { HADI_GATE_JUDGED: stands });
    expect(
      (await ci("issues", { action: "edited", issue: refusal, changes: { title: { from: "The printer" } } })).code,
    ).toBe(2);
    expect(readFileSync(stands, "utf8")).toBe("7\n");
    Object.assign(key, { HADI_GATE_JUDGED: "" });
    expect(state.statuses[0].state).toBe("pending");
    // The run of the opening that comes late goes by what GitHub says now.
    await ci("issues", { action: "opened", issue: was });
    expect(state.statuses[0].state).toBe("success");
    state.issues = [{ ...refusal, events: [changed] }];
    await ci("issues", { action: "opened", issue: was });
    expect(state.statuses[0].state).toBe("pending");
    // One that was taken away meanwhile is no fault. Words that are no answer are said.
    state.issues = [{ ...was, number: 13 }, issue({ title: `Stop ${code} for #7` })];
    expect(await judged(...state.issues)).toBe("success");
    state.comments = [];
    // Whatever else names it is a no, with the number of the pull request or without, and stays when the title is changed.
    state.issues = [was, issue({ ...later, title: `Is ${code} on a copy? See #7` })];
    expect(await judged(...state.issues)).toBe("pending");
    expect((await a.run(["check", "--pr", "7"], key)).out).toContain("it counts as a no from the day it was written");
    for (const no of [`Stop ${code}`, "بلاش L002-D1", `refuse ${code}, see #3`, "رفض L002-D1 زي ما قلت في #15"])
      expect([no, await judged(was, issue({ ...later, title: no }))]).toEqual([no, "pending"]);
    const said = (from: string, to: string) =>
      issue({
        ...{ ...later, title: to, updated_at: "2026-01-05T00:00:00Z" },
        events: [{ event: "renamed", created_at: "2026-01-05T00:00:00Z", rename: { from, to } }],
      });
    for (const to of ["Colours", title])
      expect([to, await judged(was, said(`refuse ${code} for #7`, to))]).toEqual([to, "pending"]);
    // It is dated by the day it was written: the yes that came after it stands.
    const again = issue({ created_at: "2026-01-03T00:00:00Z" });
    expect(await judged(said(`refuse ${code} for #7`, "Colours"), again)).toBe("success");
    // An issue about nothing of this, and a yes that missed its form, take nothing back.
    expect(
      await judged(was, said("The printer", "Colours"), issue({ ...later, title: `approve L002-D1 for #7` })),
    ).toBe("success");
    // One that names another pull request and a decision that is not here is not about this one.
    expect(await judged(was, issue({ ...later, title: "no: L002-D9 for #8" }))).toBe("success");
    // The press of a no without the number, or with another, is judged at once.
    for (const words of [`refuse ${code}`, `refuse ${code}, see #999`]) {
      const bare = issue({ ...later, title: words });
      state.issues = [was, bare];
      state.statuses.unshift({ context: "hadi-gate", state: "success" });
      await ci("issues", { action: "opened", issue: bare });
      expect([words, state.statuses[0].state]).toEqual([words, "pending"]);
    }
    // A no that comes while a yes is being judged: whoever writes last looks again.
    state.issues = [was];
    state.onStatus = () => {
      state.issues = [was, issue({ ...later, title: `refuse ${code} for #7` })];
      state.onStatus = undefined;
    };
    await ci("pull_request_target", { pull_request: { number: 7 } });
    expect(state.statuses.slice(0, 2).map((s: any) => s.state)).toEqual(["pending", "success"]);
    expect(await judged(issue())).toBe("success");
    expect((await a.run(["merge", "7"], key)).code).toBe(0);
    expect(state.merged).toEqual([{ sha: head, merge_method: "squash" }]);
  }, 300_000);
  it("takes the yes of one owner when GitHub no longer knows the name of another", async () => {
    const { a, state, key, yes } = await asked(["--owner", "the-owner,nobody-now"]);
    state.comments = [yes];
    a.git("checkout", "-q", "b");
    expect(await a.run(["check", "--pr", "7"], key)).toMatchObject({
      code: 0,
      out: expect.stringContaining('knows no "nobody-now"'),
    });
  }, 60_000);
  it("asks through gh outside GitHub Actions, also where a token is set", async () => {
    const a = app();
    a.write({
      "../bin/gh":
        '#!/bin/sh\necho "$@" > "$(dirname "$0")/asked"\necho \'{"state":"closed","head":{"sha":"1111111111111111111111111111111111111111"}}\'\n',
    });
    chmodSync(join(a.root, "../bin/gh"), 0o755);
    const r = await a.run(["merge", "7"], { PATH: `${join(a.root, "../bin")}:${process.env.PATH}`, GITHUB_TOKEN: "t" });
    expect(r.out).toContain("#7 is closed");
    expect(readFileSync(join(a.root, "../bin/asked"), "utf8")).toBe("api -X GET repos/team/store/pulls/7\n");
  }, 60_000);
  it("judges only what goes into the main version, and judges once more before it merges", async () => {
    const { a, state, key, ci, yes } = await asked();
    state.pr = { ...state.pr, base: { ref: "other", repo: { default_branch: "main" } } };
    await ci("pull_request_target", { pull_request: { number: 7 } });
    expect(state.statuses).toEqual([]);
    expect((await a.run(["merge", "7"], key)).out).toContain("goes into other");
    // A green result that a workflow of the change wrote, without the owner's yes.
    state.pr = { ...state.pr, base: { ref: "main", repo: { default_branch: "main" } } };
    state.statuses = [{ context: "hadi-gate", state: "success", creator: { login: "github-actions[bot]" } }];
    expect(await a.run(["merge", "7"], key)).toMatchObject({ code: 2, out: expect.stringContaining("L002-D1") });
    expect(state.merged).toEqual([]);
    state.comments = [yes];
    state.reviews = [{ ...yes, body: "refuse L002-D1", submitted_at: "2026-01-02T00:00:00Z" }];
    expect((await a.run(["merge", "7"], key)).out).toContain("L002-D1 waits for a new yes");
    state.reviews = [];
    expect((await a.run(["merge", "7"], key)).code).toBe(0);
  }, 60_000);
  it("passes over a run that a newer one of the same name took the place of, and over no other", async () => {
    const { a, state, key, ci, yes } = await asked();
    state.comments = [yes];
    await ci("pull_request_target", { pull_request: { number: 7 } });
    const merge = async (...runs: object[]) => ((state.runs = runs), a.run(["merge", "7"], key));
    expect((await merge(run(1, "tests", "cancelled"))).out).toContain("tests: cancelled");
    expect((await merge(run(2, "tests", "cancelled"), run(1, "tests", "success"))).code).toBe(2);
    expect((await merge(run(1, "tests", "failure"), run(2, "tests", "success"))).out).toContain("tests: failure");
    expect((await merge(run(1, "gate", "cancelled"), run(2, "gate", null))).out).toContain("gate: in_progress");
    // One that was skipped ran no test, and one of another application is not the same.
    expect((await merge(run(1, "tests", "cancelled"), run(2, "tests", "skipped"))).out).toContain("tests: cancelled");
    const other = { ...run(2, "tests", "success"), app: { id: 9 } };
    expect((await merge(run(1, "tests", "cancelled"), other)).out).toContain("tests: cancelled");
    expect(
      (await merge(run(1, "tests", "cancelled"), run(2, "tests", "success"), run(3, "gate", "cancelled"))).code,
    ).toBe(0);
  }, 60_000);
  it("merges into the live branch of the settings, with the commits as they are", async () => {
    const { a, head, state, key, ci, yes } = await asked(["--main", "live", "--checks", "tests"]);
    state.comments = [yes];
    expect((await a.run(["merge", "7"], key)).out).toContain("the gates stand before live");
    state.pr = { ...state.pr, base: { ref: "live", repo: { default_branch: "main" } } };
    // Before the live branch held the gates.
    const live = a.git("rev-parse", "origin/live");
    a.git("push", "-q", "-f", "origin", `${a.git("rev-list", "--max-parents=0", "main")}:live`);
    expect((await a.run(["merge", "7"], key)).out).toContain("live has no gates yet");
    a.git("push", "-q", "-f", "origin", `${live}:live`);
    await ci("pull_request_target", { pull_request: { number: 7 } });
    expect(state.statuses[0].state).toBe("success");
    expect((await a.run(["merge", "7"], key)).out).toContain("tests: it never ran on this version");
    state.runs = [run(1, "tests", "success")];
    expect((await a.run(["merge", "7"], key)).code).toBe(0);
    expect(state.merged).toEqual([{ sha: head, merge_method: "merge" }]);
  }, 60_000);
  it("goes back without checks that did not run only when it is said, and past none that failed", async () => {
    const { a, state, key, ci } = await asked(["--merge-releases", "--checks", "tests"]);
    // What came last on the main version is taken back as the button of GitHub does it.
    a.git("checkout", "-q", "main");
    a.save({ "src/a.ts": "export const a = 2;\n" });
    a.publish();
    a.git("fetch", "-q");
    a.branch("revert");
    a.git("revert", "--no-edit", "HEAD");
    state.pr = { ...state.pr, head: { sha: a.git("rev-parse", "HEAD") } };
    a.git("push", "-q", "-f", "origin", "HEAD:refs/pull/7/head");
    const merge = (...more: string[]) => a.run(["merge", "7", ...more], key),
      now = ["--unchecked", "the page of issues does not open"];
    // Not even the gates ran: GitHub Actions may be what is down.
    const held = await merge();
    expect(held).toMatchObject({ code: 2, out: expect.stringContaining("tests: it never ran on this version") });
    expect(held.out).toContain('merge 7 --unchecked "');
    state.runs = [run(1, "tests", "failure")];
    expect((await merge(...now)).out).toContain("tests: failure");
    expect(state.merged).toEqual([]);
    state.runs = [run(1, "tests", null)];
    const { code, out } = await merge(...now);
    expect(code).toBe(0);
    expect(out).toContain("merged without this: tests: in_progress");
    expect(out).toContain("merged without this: hadi-gate has not judged this version");
    expect(state.merged).toMatchObject([{ commit_message: expect.stringContaining("does not open") }]);
    // The gates fell over, and GitHub could not begin: nobody looked, and nothing was found.
    state.statuses = [{ context: "hadi-gate", state: "error", creator: { login: "github-actions[bot]" } }];
    state.runs = [run(1, "gate", "failure"), run(2, "tests", "startup_failure")];
    expect((await merge(...now)).code).toBe(0);
    state.statuses = [];
    // With its checks green it needs no word, and any other change has no such way.
    await ci("pull_request_target", { pull_request: { number: 7 } });
    state.runs = [run(1, "tests", "success")];
    expect((await merge()).code).toBe(0);
    state.pr = { ...state.pr, head: { sha: a.save({ "src/a.ts": "export const a = 3;\n" }) } };
    a.git("push", "-q", "-f", "origin", "HEAD:refs/pull/7/head");
    expect((await merge(...now)).out).toContain("for a change that goes back");
    expect(state.merged).toHaveLength(3);
    // More than going back, in a file the application may read.
    a.git("reset", "-q", "--hard", "HEAD~1");
    state.pr = { ...state.pr, head: { sha: a.save({ "prompts/ask.md": "Other words\n" }) } };
    a.git("push", "-q", "-f", "origin", "HEAD:refs/pull/7/head");
    expect((await merge(...now)).out).toContain("prompts/ask.md changes beside it");
    // The main version went on: the way back is one step away.
    a.git("reset", "-q", "--hard", "HEAD~1");
    a.git("checkout", "-q", "main");
    a.save({ "docs/notes.md": "A note.\n" });
    a.publish();
    state.pr = { ...state.pr, head: { sha: a.git("rev-parse", "revert") } };
    a.git("push", "-q", "-f", "origin", "revert:refs/pull/7/head");
    const late = await merge(...now);
    expect(late.out).toContain("the main version went on meanwhile: merge it in here");
    expect(late.out).not.toContain("no piece in docs/line/");
    expect(state.merged).toHaveLength(3);
  }, 60_000);
  it("is taken out by the short way, with the owner's yes, though its settings are gone", async () => {
    const a = app();
    await a.start();
    a.branch("out");
    await a.line(["new", "Without the check", "--way", "short"], ["decide", "permission", "hadi-gate is taken out"]);
    await a.line(["start", "6"]);
    for (const f of ["hadi-gate.mjs", "hadi-gate.json", "workflows/hadi-gate.yml"]) rmSync(join(a.root, ".github", f));
    a.save();
    await a.line(...SHORT.slice(1), REVIEWED);
    a.save();
    const { out } = await a.run(["check"]);
    expect(out).not.toContain("Not to be merged");
    expect(out).toContain("Waits for the owner's own yes");
    expect((await a.run(["report"])).code).toBe(0);
  }, 60_000);
  it("asks for the checks of the main version of now, unless the change itself says others", async () => {
    const { a, state, key } = await asked(["--checks", "tests"]);
    const set = (more: object) => ({
      ".github/hadi-gate.json": `${JSON.stringify({ owners: ["the-owner"], checks: ["tests"], ...more })}\n`,
    });
    const change = async (more: object) => {
      a.git("checkout", "-q", "b");
      state.pr = { ...state.pr, head: { sha: a.save(set(more)) } };
      a.git("push", "-q", "-f", "origin", "HEAD:refs/pull/7/head");
      return (await a.run(["merge", "7"], key)).out;
    };
    a.save(set({ checks: ["tests", "build"] }));
    a.publish();
    // It is behind, and changes another line of the settings.
    expect(await change({ goOn: true })).toContain("build: it never ran");
    const out = await change({ checks: ["unit"] });
    expect(out).toContain('"checks" was ["tests"] and is ["unit"]');
    expect(out).toContain("unit: it never ran");
    expect(out).not.toContain("build: it never ran");
  }, 60_000);
  it("releases nothing while it is not said which checks have to be there", async () => {
    const { a, state, key, ci, yes } = await asked(["--merge-releases"]);
    state.comments = [yes];
    await ci("pull_request_target", { pull_request: { number: 7 } });
    state.runs = [run(1, "tests", "success")];
    const { code, out } = await a.run(["merge", "7"], key);
    expect(code).toBe(2);
    expect(out).toContain("it is not said which checks");
    expect(out).toContain("Of the application's own ran: tests");
    expect(state.merged).toEqual([]);
    expect((await a.run(["init"])).out).toContain("Still to be said");
    expect((await a.run(["init", "--checks", ","])).code).toBe(2);
    expect((await a.run(["init", "--checks", "tests, gate"])).out).toContain("names the gates themselves");
    expect((await a.run(["init", "--checks", "no"])).out).not.toContain("Still to be said");
    expect(JSON.parse(readFileSync(join(a.root, ".github/hadi-gate.json"), "utf8")).checks).toEqual([]);
  }, 60_000);
  it("misses a check that never ran on the version, or looked at nothing", async () => {
    const { a, state, key, ci, yes } = await asked([
      "--checks",
      'tests (20, linux), build, host, "Lint, types and tests"',
    ]);
    state.comments = [yes];
    await ci("pull_request_target", { pull_request: { number: 7 } });
    const gate = state.statuses[0],
      merge = async (...runs: object[]) => ((state.runs = runs), a.run(["merge", "7"], key));
    const none = await merge(run(1, "gate", "success"));
    for (const name of ["tests (20, linux)", "build", "host", "Lint, types and tests"])
      expect(none.out).toContain(`${name}: it never ran`);
    const some = await merge(run(1, "tests (20, linux)", "skipped"), run(2, "build", "success"));
    expect(some.out).toContain("tests (20, linux): it was skipped");
    expect(some.out).not.toContain("build:");
    expect(state.merged).toEqual([]);
    expect(some.out).toContain("Of the application's own ran: tests (20, linux), build");
    // A host writes a status and no run.
    state.statuses = [gate, { context: "host", state: "success" }];
    expect(
      (
        await merge(
          run(1, "tests (20, linux)", "success"),
          run(2, "build", "success"),
          run(3, "Lint, types and tests", "success"),
        )
      ).code,
    ).toBe(0);
  }, 60_000);
  it("names the tables it opened when they are merged", async () => {
    const { a, state, key, ci, yes } = await asked(["--reader", "reader"], {
      "db/002.sql": "create table rates (id int);\ngrant select on rates to reader;\n",
    });
    state.comments = [yes];
    expect((await ci("pull_request_target", { pull_request: { number: 7 } })).out).toContain("the new table rates");
    state.runs = [run(1, "tests", "success")];
    const { code, out } = await a.run(["merge", "7"], key);
    expect(out).toContain("reader may read them now: rates");
    expect(code).toBe(0);
  }, 60_000);
  it("does not ask for the checks where words for people changed alone", async () => {
    const { a, state, key, ci } = await asked(["--checks", "tests", "--papers", "lists/*.csv"]);
    const merge = async (files: Record<string, string>, ...runs: object[]) => {
      a.git("checkout", "-q", "-B", "words", "origin/main");
      state.pr = { ...state.pr, head: { sha: a.save(files) } };
      a.git("push", "-q", "-f", "origin", "HEAD:refs/pull/7/head");
      state.statuses = [];
      await ci("pull_request_target", { pull_request: { number: 7 } });
      state.runs = runs;
      return a.run(["merge", "7"], key);
    };
    const words = { "README.md": "New\n", "docs/notes.md": "New\n" };
    for (const f of ["prompts/ask.md", "lists/a.csv", "docs/a.json", "docs/a.ts", "docs/a.html"])
      expect((await merge({ ...words, [f]: "1\n" })).out).toContain("tests: it never ran");
    // One that did run counts, whatever changed.
    expect((await merge(words, run(1, "tests", "failure"))).out).toContain("tests: failure");
    expect(state.merged).toEqual([]);
    const { code, out } = await merge(words);
    expect(out).toContain("which changes words for people alone");
    expect(code).toBe(0);
    expect((await merge(words, run(1, "tests", "skipped"))).code).toBe(0);
  }, 60_000);
  it("does not merge on a result that something else wrote, or on none", async () => {
    const { a, state, key } = await asked();
    expect((await a.run(["merge", "7"], key)).out).toContain("has not judged");
    state.statuses = [{ context: "hadi-gate", state: "success", creator: { login: "the-owner" } }];
    expect(await a.run(["merge", "7"], key)).toMatchObject({
      code: 2,
      out: expect.stringContaining("not written by GitHub Actions"),
    });
    expect(state.merged).toEqual([]);
  }, 60_000);
  it("tells when something reached the main version past the gates", async () => {
    const { a, head, state, ci, yes } = await asked();
    const before = a.git("rev-parse", "main");
    a.git("merge", "-q", "--squash", head);
    const after = a.save();
    const past = await ci("push", { before, after });
    expect(past.code).toBe(1);
    expect(past.out).toContain("past the gates");
    state.comments = [yes];
    const gone = await ci("push", { before: "1".repeat(40), after });
    expect(gone).toMatchObject({ code: 1, out: expect.stringContaining("written over") });
    expect((await ci("push", { before: "0".repeat(40), after })).code).toBe(0);
    const right = await ci("push", { before, after });
    expect(right.code).toBe(0);
    expect(right.out).toContain("| L002 Batch |");
  }, 60_000);
  it("the check of a change is the one of the main version, and it says when it failed itself", async () => {
    const { a, state, ci } = await asked();
    a.save({ ".github/hadi-gate.json": "{" });
    a.publish();
    expect((await ci("pull_request_target", { pull_request: { number: 7 } })).code).toBe(2);
    expect(state.statuses[0].state).toBe("error");
  }, 60_000);
  it("a change that takes the check or its settings away waits for the owner like any change to it", async () => {
    const { a, state, ci } = await asked();
    a.git("rm", "-q", ".github/hadi-gate.json", ".github/hadi-gate.mjs");
    a.save();
    state.pr.head.sha = a.git("rev-parse", "HEAD");
    a.git("push", "-q", "-f", "origin", "HEAD:refs/pull/7/head");
    const { out } = await ci("pull_request", { pull_request: { number: 7 } });
    expect(out).toContain(".github/hadi-gate.json: the check itself is changed");
    expect(out).toContain(".github/hadi-gate.mjs: the check itself is changed");
    expect(state.statuses.at(-1).state).toBe("failure");
  }, 60_000);
  it("the workflow holds what it needs and runs nothing of the change", async () => {
    const a = app({ plan: false });
    await a.start();
    const flow = () => readFileSync(join(a.root, ".github/workflows/hadi-gate.yml"), "utf8");
    expect(flow()).toContain("pull_request_target:");
    expect(flow()).toContain('branches: ["**"]');
    expect(flow()).toContain('ref: "${{ github.event.repository.default_branch }}"');
    expect(flow()).not.toMatch(/\bhead\b/);
    expect(flow()).toContain("cancel-in-progress");
    // Without quotes, " #" begins a remark and the rest of the line is gone.
    for (const line of flow().split("\n")) if (/ #/.test(line)) expect(line).toMatch(/^\s*(?:#|[\w-]+: ".*"$)/);
    const word = flow().match(/grep -qs (\S+)/)![1]!;
    expect(readFileSync(join(a.root, ".github/hadi-gate.mjs"), "utf8")).toContain(word);
    await a.line(["init", "--public"]);
    expect(flow()).toContain("  pull_request: ");
    // Before the main version holds the check, the request that brings it in has none to ask.
    const step = flow()
        .match(/run: \|\n((?: {10}.*\n)+)/)![1]!
        .replace(/^ {10}/gm, ""),
      SELF = ".github/hadi-gate.mjs",
      CONFIG = ".github/hadi-gate.json";
    const main = mkdtempSync(join(tmpdir(), "hadi flow "));
    clean.push(() => rmSync(main, { recursive: true, force: true }));
    const git = (...args: string[]) =>
      spawnSync("git", ["-c", "user.name=a", "-c", "user.email=a@b.c", ...args], { cwd: main });
    /** What the step says to an event while the main version holds these files. */
    const says = (event: string) => {
      const { status, stdout } = spawnSync("bash", ["-e", "-c", step], {
        cwd: main,
        env: { PATH: process.env.PATH, GITHUB_EVENT_NAME: event },
        encoding: "utf8",
      });
      return status ? "failed" : stdout;
    };
    const ran = (event: string, ...there: string[]) => {
      rmSync(join(main, ".github"), { recursive: true, force: true });
      mkdirSync(join(main, ".github"));
      for (const f of there) writeFileSync(join(main, f), 'console.log("judged")');
      git("add", "-A");
      git("commit", "-qm", "change", "--allow-empty");
      return says(event);
    };
    git("init", "-q");
    expect(ran("push")).toBe("failed");
    expect(ran("pull_request")).toContain("no gates yet");
    expect(ran("pull_request_target")).toContain("no gates yet");
    expect(ran("pull_request", SELF, CONFIG)).toBe("judged\n");
    // Once it was there, the main version without it is a fault.
    expect(ran("pull_request", CONFIG)).toBe("failed");
    expect(ran("pull_request")).toBe("failed");
    // A merge that took the older side hides the file from a short look at the history.
    git("checkout", "-q", "--orphan", "bare");
    git("rm", "-rqf", ".");
    git("commit", "-qm", "bare", "--allow-empty");
    git("checkout", "-qb", "held");
    expect(ran("pull_request", SELF)).toBe("judged\n");
    git("merge", "-q", "-s", "ours", "-m", "x", "bare");
    git("checkout", "-q", "bare");
    git("commit", "-qm", "on", "--allow-empty");
    git("merge", "-q", "--no-ff", "-s", "ours", "-m", "older side", "held");
    expect(git("log", "-1", "--format=%h", "--", SELF).stdout.toString()).toBe("");
    expect(says("pull_request")).toBe("failed");
    // A history that cannot be read is no empty one.
    rmSync(join(main, ".git"), { recursive: true });
    expect(says("pull_request")).toBe("failed");
    // What was set stays.
    expect(JSON.parse(readFileSync(join(a.root, ".github/hadi-gate.json"), "utf8")).owners).toEqual(["the-owner"]);
  }, 60_000);
});

describe("the measure", () => {
  const at = (day: number, hour = 0) => new Date(Date.UTC(2026, 0, day, hour)).toISOString();
  const piece = {
    piece: "L001",
    name: "Issue",
    way: "short",
    opened: at(1),
    log: [
      { at: at(1), do: "start", station: 6 },
      { at: at(1, 2), do: "ask", station: 6 },
      { at: at(1, 5), do: "pass", station: 6, note: "x" },
      { at: at(1, 5), do: "start", station: 7 },
      { at: at(1, 6), do: "start", station: 6, why: "a figure was wrong" },
      { at: at(1, 7), do: "pass", station: 6, note: "x" },
      { at: at(1, 8), do: "start", station: 7 },
      { at: at(1, 9), do: "pass", station: 7, note: "x" },
      { at: at(1, 9), do: "start", station: 8 },
      { at: at(1, 10), do: "pass", station: 8, note: "x", mark: "m" },
      { at: at(1, 11), do: "start", station: 9 },
      { at: at(1, 12), do: "pass", station: 9, note: "x", back: "v1" },
    ],
  };
  const H = 36e5;
  it("counts the time of each station, the wait apart, and a return once", () => {
    const s = replay(piece);
    expect(s.work).toEqual({ 6: 3 * H, 7: 2 * H, 8: H, 9: H });
    expect(s.wait).toEqual({ 6: 3 * H });
    expect(s.returns).toEqual([6]);
    expect(s.released).toBe(Date.parse(at(1, 12)));
  });
  it("a station that was gone back from goes on afterwards", () => {
    const s = replay({
      ...piece,
      way: "new",
      log: [1, 2, 3, 4]
        .flatMap((n) => [
          { at: at(1, n), do: "start", station: n },
          ...(n < 4 ? [{ at: at(1, n + 1), do: "yes", station: n, by: "owner", says: "x" }] : []),
        ])
        .concat([
          { at: at(1, 6), do: "start", station: 2, why: "x" } as never,
          { at: at(1, 7), do: "yes", station: 2, by: "owner", says: "x" },
          { at: at(1, 9), do: "yes", station: 4, by: "owner", says: "x" },
        ]),
    });
    expect(s.work).toEqual({ 1: H, 2: 2 * H, 3: H, 4: 4 * H });
    expect(s.open).toBe(null);
  });
  it.each([
    ["a station before the one it stands on", [{ at: at(2), do: "start", station: 7 }]],
    [
      "a time that goes back",
      [
        { at: at(2), do: "start", station: 6 },
        { at: at(1), do: "pass", station: 6, note: "x" },
      ],
    ],
    [
      "a pass without a note",
      [
        { at: at(2), do: "start", station: 6 },
        { at: at(3), do: "pass", station: 6 },
      ],
    ],
    ["the review left out", [{ at: at(2), do: "skip", station: 8, why: "x" }]],
    ["a step that is none", [{ at: at(2), do: "close", station: 6 }]],
  ])("refuses %s", (_, log) => {
    expect(() => replay({ ...piece, log })).toThrow(/line \d of its log/);
  });
  it("counts the faults of the first 30 days, and says when they are not over", async () => {
    const a = app({ plan: false });
    const fault = (no: number, seen: string, of = "L001") => ({
      [`docs/line/L00${no}.json`]: JSON.stringify({
        piece: `L00${no}`,
        name: "f",
        way: "short",
        fault: of,
        seen,
        opened: at(28),
        log: [],
      }),
    });
    a.save({
      "docs/line/L001.json": JSON.stringify(piece),
      ...fault(2, "2026-01-01"),
      ...fault(3, "2026-01-20"),
      ...fault(4, "2026-02-15"),
      ...fault(5, "2026-01-20", "none"),
      ...fault(6, "2025-12-30"),
    });
    const early = report(a.root, "HEAD", {}, Date.UTC(2026, 0, 25)),
      late = report(a.root, "HEAD", {}, Date.UTC(2026, 5, 1));
    expect(early).toContain("| 2026-01-01 | 2 so far, day 24 of 30 |");
    expect(late).toContain(
      "| L001 Issue | short | 6: 3h 0m (+3h 0m), 7: 2h 0m, 8: 1h 0m, 9: 1h 0m | 1 (to 6) | 2026-01-01 | 2 |",
    );
    expect(late).toContain("belong to no piece of the line: 1");
  });
  it("takes the merge as the release where each merge goes out", async () => {
    const a = app({ plan: false });
    a.save({ "docs/line/L001.json": JSON.stringify({ ...piece, log: piece.log.slice(0, 9) }) });
    a.save({ "docs/line/L001.json": JSON.stringify({ ...piece, log: piece.log.slice(0, 10) }) });
    const today = new Date().toISOString().slice(0, 10);
    expect(report(a.root, "HEAD", {})).toContain("| not yet |");
    expect(report(a.root, "HEAD", { mergeReleases: true })).toContain(`| ${today} | 0 so far, day 1 of 30 |`);
  });
});
