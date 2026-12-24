#!/usr/bin/env node
// The first step of every job in an application: what is new in Hadi for it. Run it from a fresh copy of the Hadi repository.
//   node <the Hadi folder>/bin/hadi-news.mjs <the application's folder>
// Nothing new is one line. It changes nothing, and never asks to renew hadi-gate.
import { existsSync, readdirSync, readFileSync, realpathSync } from "node:fs";
import { basename, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PASSED = new Set(["node_modules", "vendor", "dist", "build", "out"]);
const NUMBER = /(\d+)\.(\d+)\.(\d+)/;
const parts = (v) => v.match(NUMBER).slice(1).map(Number);
export const older = (a, b) => {
  const [x, y] = [parts(a), parts(b)];
  const at = x.findIndex((n, i) => n !== y[i]);
  return at >= 0 && x[at] < y[at];
};

/** Every package.json of the application that takes hadi-ui, and the version it takes. */
export function taken(root, depth = 3) {
  const found = [];
  const walk = (dir, left) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) {
        if (left && !PASSED.has(e.name) && !e.name.startsWith(".")) walk(join(dir, e.name), left - 1);
      } else if (e.name === "package.json") {
        const file = relative(root, join(dir, e.name));
        let pack;
        try {
          pack = JSON.parse(readFileSync(join(dir, e.name), "utf8"));
        } catch {
          throw new Error(`${file} cannot be read`);
        }
        const wanted = pack.dependencies?.["hadi-ui"] ?? pack.devDependencies?.["hadi-ui"];
        if (wanted) found.push({ file, version: String(wanted).match(NUMBER)?.[0] ?? null, wanted });
      }
    }
  };
  walk(root, depth);
  return found;
}

/** The versions of CHANGELOG.md, the newest first, each with what is urgent in it and how to move over to it. */
export function versions(changelog) {
  return changelog
    .split(/^(?=## )/m)
    .filter((part) => /^## \d+\.\d+\.\d+/.test(part))
    .map((part) => {
      // The paragraph that begins with this heading, and the lists and code that follow it at once.
      const told = (heading) => {
        const blocks = part.trim().split(/\n{2,}/);
        const at = blocks.findIndex((b) => new RegExp(`^\\*\\*${heading}`, "i").test(b));
        if (at < 0) return "";
        const after = blocks.slice(at + 1);
        const end = after.findIndex((b) => !/^(- |```)/.test(b));
        return [blocks[at].replace(/^\*\*[^*]*\*\*\s*/, ""), ...(end < 0 ? after : after.slice(0, end))]
          .join("\n\n")
          .trim();
      };
      return {
        version: part.match(NUMBER)[0],
        urgent: told("Urgent:"),
        move: told("(How to move over|Changed, and how to move over)"),
      };
    });
}

const read = (file) => (existsSync(file) ? readFileSync(file, "utf8") : "");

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
  const last = read(join(app, "docs/hadi.md")).match(/^Faults looked at: H(\d{3})\b/m)?.[1] ?? "000";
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

export const news = (app, hadi) => [library(app, hadi), faults(app, hadi)].filter(Boolean).join("\n\n");

function library(app, hadi) {
  const newest = JSON.parse(readFileSync(join(hadi, "package.json"), "utf8")).version;
  const has = taken(app);
  if (!has.length) return `No hadi-ui in this application: nothing to take. Go on with the job.`;
  const unknown = has.filter((h) => !h.version);
  if (unknown.length)
    return `${unknown.map((h) => `${h.file} takes hadi-ui from "${h.wanted}"`).join(", ")}: no version to compare with ${newest}, the newest. Look at it by hand.`;
  const oldest = has.reduce((a, b) => (older(b.version, a.version) ? b : a));
  if (older(newest, oldest.version))
    return `This copy of Hadi (${newest}) is older than the application's (${oldest.version}): fetch it again.`;
  if (!older(oldest.version, newest)) return `hadi-ui ${newest} is the newest, and it is here. Go on with the job.`;

  // What the application wrote down about a version it has not taken yet is not told again.
  const seen = read(join(app, "docs/hadi.md")).match(/^Newest seen: (\d+\.\d+\.\d+)\b.*/m);
  if (seen && !older(seen[1], newest))
    return `hadi-ui ${oldest.version} is here and ${newest} is the newest. Decided about it in docs/hadi.md: "${seen[0]}" Go on with the job.`;
  const between = versions(readFileSync(join(hadi, "CHANGELOG.md"), "utf8")).filter((v) =>
    older(oldest.version, v.version),
  );
  const urgent = between.filter((v) => v.urgent);
  const far = parts(oldest.version).slice(0, 2).join() !== parts(newest).slice(0, 2).join();
  const here = has.map((h) => `${h.version} in ${h.file}`).join(", ");
  const pack = join(hadi, "packed", `hadi-ui-${newest}.tgz`);
  return [
    `${urgent.length ? "URGENT. " : ""}hadi-ui ${newest} is the newest, and this application has ${here}.`,
    ...urgent.map((v) => `\nUrgent, ${v.version}: ${v.urgent}`),
    `\n${
      urgent.length
        ? "It goes out before the job, as a change of its own."
        : "It goes out as a change of its own after the job that was asked, or beside it."
    } The file: ${pack}${existsSync(pack) ? "" : " (not in this copy)"}. Its tests and its trial are this application's own.`,
    far
      ? `From ${oldest.version} props and pages may change. Where a page that people know looks different, it is a piece with a plan and not a small change${
          urgent.length ? "; what is urgent goes out before it by itself" : ""
        }.`
      : "",
    `When it does not go out today, write one line at the top of docs/hadi.md, and it is not told again: "Newest seen: ${newest}. <what was done, and when the rest comes>."`,
    `\nHow to move over, the oldest first:`,
    ...between
      .filter((v) => v.move && !/^nothing to do\.$/i.test(v.move))
      .reverse()
      .map((v) => `\n${v.version}: ${v.move}`),
    existsSync(join(app, ".github/hadi-gate.mjs"))
      ? `\nhadi-gate stays as it is here: it is renewed only when the owner says so.`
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
  try {
    console.log(news(resolve(app), resolve(fileURLToPath(import.meta.url), "../..")));
  } catch (e) {
    console.error(`${e.message}. Look at the top of CHANGELOG.md by hand.`);
    process.exit(2);
  }
}
