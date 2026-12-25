#!/usr/bin/env node
// The first step after the checkout of the checks on a pull request: which of them does this change need?
// Copy it into the application, beside its workflows ("Which checks run, and when" in the skill build-line).
//   node .github/hadi-touched.mjs
// While the pull request is a draft each group of checks in .github/hadi-touched.json runs when a file of its own was touched:
//   { "nothing": ["*.md", "docs/"], "pages": ["client/", "shared/"], "server": ["server/", "shared/"] }
// "client/" is a folder, "*.md" an ending, all else one file. A file that stands in no list, and whatever is not certain, runs every group.
// On a pull request that is ready, on the main version and by hand everything runs: that is the one full round.
// It writes <group>=yes or no to $GITHUB_OUTPUT. It only reads files, and needs no token; the checkout needs fetch-depth: 2.
import { execFileSync } from "node:child_process";
import { appendFileSync, readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

const lies = (file, at) =>
  at.endsWith("/") ? file.startsWith(at) : at.startsWith("*.") ? file.endsWith(at.slice(1)) : file === at;

/** The groups these files need, or an error that says why all of them do. */
export function touched(files, { nothing = [], ...groups }) {
  if (!files.length) throw new Error("no file was found in the change");
  const need = new Set();
  for (const file of files) {
    const own = Object.keys(groups).filter((g) => groups[g].some((at) => lies(file, at)));
    if (!own.length && !nothing.some((at) => lies(file, at))) throw new Error(`${file} stands in no list`);
    for (const g of own) need.add(g);
  }
  return need;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const env = process.env;
  // A list that cannot be read is a mistake to be put right, and no reason to guess the names of the groups.
  const lists = JSON.parse(readFileSync(".github/hadi-touched.json", "utf8"));
  const groups = Object.keys(lists).filter((g) => g !== "nothing");
  if (
    !groups.length ||
    Object.values(lists).some((l) => !Array.isArray(l) || l.some((at) => typeof at !== "string" || !at))
  )
    throw new Error(".github/hadi-touched.json: a list of files for each group of checks");
  let need = new Set(groups),
    why;
  try {
    const { pull_request: pull } =
      env.GITHUB_EVENT_NAME === "pull_request" ? JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, "utf8")) : {};
    if (!pull) why = "this is no pull request";
    else if (pull.draft !== true) why = "the pull request is ready";
    else {
      // GitHub checks a pull request joined to the main version: the first parent is that version. Both names of a moved file count.
      if (execFileSync("git", ["log", "-1", "--format=%P"], { encoding: "utf8" }).trim().split(" ").length !== 2)
        throw new Error("the checkout is not the joined version");
      const files = execFileSync("git", ["diff", "--name-only", "--no-renames", "-z", "HEAD^1", "HEAD"], {
        encoding: "utf8",
        maxBuffer: 1 << 28,
      })
        .split("\0")
        .filter(Boolean);
      need = touched(files, lists);
    }
  } catch (e) {
    why = e.message.split("\n")[0];
  }
  const left = groups.filter((g) => !need.has(g));
  console.log(
    why
      ? `Everything runs: ${why}`
      : `::notice::Only what was touched: ${[...need].join(", ") || "no check"}. Left for the full round: ${left.join(", ") || "none"}`,
  );
  if (env.GITHUB_OUTPUT)
    appendFileSync(env.GITHUB_OUTPUT, groups.map((g) => `${g}=${need.has(g) ? "yes" : "no"}\n`).join(""));
}
