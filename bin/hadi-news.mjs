#!/usr/bin/env node
// The first step of every job in an application: what is new in Hadi for it. Run it from a fresh copy of the Hadi repository.
//   node <the Hadi folder>/bin/hadi-news.mjs <the application's folder>
// Nothing new is one line. It changes nothing, and never asks to renew hadi-gate.
import { existsSync, readdirSync, readFileSync, realpathSync } from "node:fs";
import { basename, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const PASSED = new Set(["node_modules", "vendor", "dist", "build", "out"]);
const NUMBER = /(\d+)\.(\d+)\.(\d+)/;
export const older = (a, b) => a.localeCompare(b, "en", { numeric: true }) < 0;

/** The text of a file with its line ends made plain, or nothing. */
const read = (file) =>
  existsSync(file)
    ? readFileSync(file, "utf8")
        .replace(/^\uFEFF/, "")
        .replace(/\r\n/g, "\n")
    : "";
/** What stands behind a name at the start of a line of the application's record, however it is dressed: a point of a list, bold. */
const noted = (app, name) => {
  const line = read(join(app, "docs/hadi.md"))
    .split("\n")
    .map((l) => l.replace(/^\s*(?:[-*] )?|\*\*|`/g, ""))
    .find((l) => l.startsWith(`${name}:`));
  return line ? line.slice(name.length + 1).trim() : "";
};

/** Every package.json of the application that takes hadi-ui, and the version it takes; and those that cannot be read. */
export function taken(root, depth = 3) {
  const found = [],
    broken = [];
  const walk = (dir, left) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) {
        if (left && !PASSED.has(e.name) && !e.name.startsWith(".")) walk(join(dir, e.name), left - 1);
      } else if (e.name === "package.json") {
        const file = relative(root, join(dir, e.name));
        let pack;
        try {
          pack = JSON.parse(read(join(dir, e.name))) ?? {};
        } catch {
          // It may be there for a test: it is named, and the rest goes on.
          broken.push(file);
          continue;
        }
        const all = {
          ...pack.peerDependencies,
          ...pack.optionalDependencies,
          ...pack.devDependencies,
          ...pack.dependencies,
        };
        // An older one beside it under another name, such as "hadi-old", counts too: its pages have the faults of its version.
        for (const [name, wanted] of Object.entries(all).map(([n, w]) => [n, String(w)])) {
          if (name !== "hadi-ui" && !/\bhadi-(?:ui|old)[-@]\d+\.\d+\.\d+/.test(wanted)) continue;
          found.push({ file, version: wanted.match(NUMBER)?.[0] ?? null, wanted });
        }
      }
    }
  };
  walk(root, depth);
  return { found, broken };
}

/** The versions of CHANGELOG.md, the newest first, each with what is urgent in it and how to move over to it. */
export function versions(changelog) {
  return changelog
    .split(/^(?=## )/m)
    .filter((part) => /^## \d+\.\d+\.\d+/.test(part))
    .map((part) => {
      // Each paragraph that begins with this heading, and the lists and code that follow it at once. A version in parts has one for each part, under the part's name.
      const told = (heading) => {
        const blocks = part.trim().split(/\n{2,}/);
        const found = [];
        let under = "";
        for (const [at, block] of blocks.entries()) {
          if (/^### /.test(block)) under = block.split("\n")[0].slice(4);
          if (!new RegExp(`^\\*\\*${heading}`, "i").test(block)) continue;
          const after = blocks.slice(at + 1);
          const end = after.findIndex((b) => !/^(- |\d+\. |```)/.test(b));
          const text = [block.replace(/^\*\*[^*]*\*\*\s*/, ""), ...(end < 0 ? after : after.slice(0, end))]
            .join("\n\n")
            .trim();
          if (text) found.push({ under, text });
        }
        // Where another part has steps, one with nothing to do says nothing.
        const some = found.filter((f) => !/^nothing to do\.$/i.test(f.text));
        const all = some.length ? some : found.slice(0, 1);
        return all.map((f) => (all.length > 1 && f.under ? `${f.under}: ${f.text}` : f.text)).join("\n\n");
      };
      return {
        version: part.match(NUMBER)[0],
        urgent: told("Urgent:"),
        move: told("(How to move over|Changed, and how to move over)"),
      };
    });
}

/** The faults that other applications had and this one has not been looked at for: rows of skills/hadi/faults.md after the last one its record names. */
export function faults(app, hadi) {
  const table = read(join(hadi, "skills/hadi/faults.md"))
    .split("\n")
    .filter((l) => l.startsWith("|"))
    .map((l) =>
      l
        .slice(1, l.lastIndexOf("|"))
        .split(/(?<!\\)\|/)
        .map((c) => c.trim()),
    );
  const heads = table.find((r) => r[0] === "No.") ?? [];
  const last = noted(app, "Faults looked at").match(/^H(\d{3})\b/)?.[1] ?? "000";
  const rows = table.filter((r) => /^H\d{3}$/.test(r[0]) && r[0].slice(1) > last);
  if (!rows.length) return "";
  return [
    `Faults that another application had. Look for each here once, with the job, and write "Faults looked at: ${rows
      .map((r) => r[0])
      .sort()
      .at(-1)}" at the top of docs/hadi.md. One that is here is told with the result and becomes a change of its own.`,
    ...rows.map(
      (r) =>
        `\n${r[0]}. ${r
          .slice(1)
          .map((c, i) => `${heads[i + 1]}: ${c}`)
          .join(" ")}`,
    ),
  ].join("\n");
}

export function news(app, hadi) {
  const { found, broken } = taken(app);
  const unknown = found.filter((h) => !h.version);
  // "Go on" is said only when all of it was read.
  const whole = !unknown.length && !broken.length;
  const said = library(app, hadi, found);
  return [
    whole ? said : said.replace(/ Go on with the job\.$/, ""),
    unknown.length &&
      `No version to compare in ${unknown.map((h) => `${h.file} ("${h.wanted}")`).join(", ")}: look at it by hand.`,
    broken.length && `Cannot be read: ${broken.join(", ")}. If it is part of the application, look at it by hand.`,
    faults(app, hadi),
  ]
    .filter(Boolean)
    .join("\n\n");
}

function library(app, hadi, found) {
  const newest = JSON.parse(read(join(hadi, "package.json"))).version;
  if (!found.length) return "No hadi-ui in this application: nothing to take. Go on with the job.";
  const has = found.filter((h) => h.version);
  if (!has.length) return `hadi-ui ${newest} is the newest.`;
  const oldest = has.reduce((a, b) => (older(b.version, a.version) ? b : a));
  if (older(newest, oldest.version))
    return `This copy of Hadi (${newest}) is older than the application's (${oldest.version}): fetch it again.`;
  if (!older(oldest.version, newest)) return `hadi-ui ${newest} is the newest, and it is here. Go on with the job.`;

  const all = versions(read(join(hadi, "CHANGELOG.md")));
  if (all[0]?.version !== newest) throw new Error(`CHANGELOG.md does not begin with ${newest}`);
  const between = all.filter((v) => older(oldest.version, v.version));
  // What the application wrote down about a version it has not taken yet is not told again. What is urgent stays in sight.
  const said = noted(app, "Newest seen");
  const seen = said.match(NUMBER)?.[0];
  const before = seen ? between.filter((v) => v.urgent && !older(seen, v.version)).map((v) => v.version) : [];
  const told = seen
    ? `Its docs/hadi.md says: "${said}"${
        before.length
          ? ` Urgent among what it was told: ${before.join(", ")}. If that is not taken care of there, it goes before the job.`
          : ""
      }`
    : "";
  if (seen && !older(seen, newest))
    return `hadi-ui ${newest} is the newest, and this application has ${oldest.version}. ${told} Go on with the job.`;
  const fresh = seen ? between.filter((v) => older(seen, v.version)) : between;
  const urgent = fresh.filter((v) => v.urgent);
  const moves = fresh.filter((v) => v.move && !/^nothing to do\.$/i.test(v.move)).reverse();
  const far = oldest.version.split(".", 2).join() !== newest.split(".", 2).join();
  const here = has.map((h) => `${h.version} in ${h.file}`).join(", ");
  const pack = join(hadi, "packed", `hadi-ui-${newest}.tgz`);
  return [
    `${urgent.length ? "URGENT. " : ""}hadi-ui ${newest} is the newest, and this application has ${here}.`,
    told,
    ...urgent.map((v) => `\nUrgent, ${v.version}: ${v.urgent}`),
    `\nThe file: ${pack}${existsSync(pack) ? "" : " (not in this copy)"}. It is a change of its own, with this application's own tests and trial${
      urgent.length ? ", and goes out before the job." : ", after the job that was asked or beside it."
    }`,
    far
      ? `From ${oldest.version} props and pages may change. Every page it changes is tried. Where one would be divided anew, taking the file is a piece of its own with a plan, for later${
          urgent.length ? ": then only what is said above for until then goes out before the job" : ""
        }.`
      : "",
    urgent.length
      ? "Urgent means that it lost data, showed a wrong figure or let in who may not: it does not wait for the piece that is under way, nor for the job."
      : "",
    `When it does not go out today, write one line at the top of docs/hadi.md, and it is not told again: "Newest seen: ${newest}. <what was done, and when the rest comes>."`,
    moves.length &&
      `\nHow to move over, the oldest first${seen ? ` (up to ${seen} it was told before: CHANGELOG.md has it)` : ""}:`,
    ...moves.map((v) => `\n${v.version}: ${v.move}`),
    existsSync(join(app, ".github/hadi-gate.mjs"))
      ? `\nhadi-gate stays as it is here: go by skills/hadi/old-check.md until the owner has it switched off.`
      : "",
  ]
    .filter(Boolean)
    .join("\n");
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const app = process.argv[2];
  if (!app || !existsSync(app)) {
    console.error(`${basename(process.argv[1])} <the application's folder>`);
    process.exit(2);
  }
  const hadi = resolve(fileURLToPath(import.meta.url), "../..");
  if (hadi.split(sep).includes("node_modules")) {
    console.error("This is the copy the application has. Run it from the repository of Hadi, fetched now.");
    process.exit(2);
  }
  try {
    console.log(news(resolve(app), hadi));
  } catch (e) {
    console.error(`${e.message}. Look at the top of CHANGELOG.md by hand.`);
    process.exit(2);
  }
}
