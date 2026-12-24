#!/usr/bin/env node
// Hadi: the gates of an application, kept once for all of them. This file holds no gate. It asks which version of the check
// the owner said yes to, gets that very commit from Hadi, and runs it. It judges-every-push, as the check itself does.
//
//   node <hadi>/bin/hadi-gate.mjs init --shared          once, in the application: it puts this file in the place of the check
//   node .github/hadi-gate.mjs <what the check knows>    from then on, as before
//
// The yes is a comment in Hadi's repository, on the one issue below: `approve hadi-gate <the whole commit>`. `refuse` with the
// same commit takes it back everywhere, and the version before it runs again. An application marked "first" takes a version at
// once, the others two days later, and no word shortens that. Where nobody can be asked, nothing is judged and nothing merged.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const HADI = "muhamedbeda10-sudo/Hadi-",
  CONFIG = ".github/hadi-gate.json",
  // The issue of Hadi's repository that holds the yeses. A test names its own.
  VERSIONS = Number(process.env.HADI_GATE_ISSUE) || 0,
  WAIT = 48 * 3600_000,
  HOUR = 3600_000,
  /** What opens the way to people. For these the owner's word is asked for anew each time. */
  JUDGES = ["check", "merge", "ci"];

class Refusal extends Error {}
const refuse = (why) => {
  throw new Refusal(why);
};

async function ask(path) {
  const token = process.env.GITHUB_TOKEN;
  let answer;
  try {
    answer = await fetch(`${process.env.GITHUB_API_URL || "https://api.github.com"}/repos/${HADI}/${path}`, {
      headers: {
        accept: "application/vnd.github+json",
        "user-agent": "hadi-gate",
        ...(token && { authorization: `Bearer ${token}` }),
      },
      signal: AbortSignal.timeout(20_000),
    });
    if (answer.ok) return await answer.json();
  } catch (e) {
    refuse(`Hadi cannot be reached (${e.cause?.code ?? e.name})`);
  }
  const again = Number(answer.headers.get("x-ratelimit-reset"));
  refuse(
    `GitHub answered ${answer.status} for ${path}${
      answer.headers.get("x-ratelimit-remaining") === "0" && again
        ? `: too many questions for now, again after ${new Date(again * 1000).toISOString().slice(11, 16)} UTC`
        : ""
    }`,
  );
}
/** The version that runs here: the newest the owner said yes to and did not take back, two days old where this is not the first. */
export function chosen(comments, owners, first, now) {
  const mine = owners.map((o) => o.toLowerCase());
  let given = [];
  for (const c of [...comments].sort((a, b) => a.id - b.id)) {
    // By the owner, through no application, and as it was first written. The same for a refusal: it brings an older check back.
    if (!mine.includes(c.user?.login?.toLowerCase())) continue;
    if (c.performed_via_github_app !== null || !c.created_at || c.created_at !== c.updated_at) continue;
    for (const line of (c.body ?? "").split("\n")) {
      const said = line.trim().match(/^(?:(approve|موافق)|refuse|رفض) hadi-gate ([0-9a-f]{40})$/i);
      if (!said) continue;
      const commit = said[2].toLowerCase(),
        had = given.find((g) => g.commit === commit);
      if (!said[1]) given = given.filter((g) => g !== had);
      // Said twice it is one yes, from the first time on.
      else if (!had) given.push({ commit, at: Date.parse(c.created_at) });
    }
  }
  return given.filter((g) => first || now - g.at >= WAIT).at(-1)?.commit;
}
async function approved({ owners, shared }) {
  if (!VERSIONS) refuse("the issue that holds the owner's yeses is not known");
  const comments = [];
  for (let page = 1, some; !some || some.length === 100; page++)
    comments.push(...(some = await ask(`issues/${VERSIONS}/comments?per_page=100&page=${page}`)));
  return (
    chosen(comments, owners, shared === "first", Date.now()) ??
    refuse("the owner said yes to no version of the check for this application yet")
  );
}
/** The check of that commit, kept in the folder of git, where no commit of the application carries it along. */
async function fetched(store, commit) {
  const folder = join(store, commit),
    file = join(folder, "hadi-gate.mjs");
  if (existsSync(file)) return file;
  // Anyone's own copy of the repository answers under the same address: the commit has to be on Hadi's main version.
  const { status } = await ask(`compare/${commit}...main?per_page=1`);
  if (!["ahead", "identical"].includes(status)) refuse(`${commit} is not on the main version of Hadi`);
  const { content, encoding } = await ask(`contents/bin/hadi-gate.mjs?ref=${commit}`);
  if (encoding !== "base64" || !content) refuse(`the check of ${commit} did not come whole`);
  mkdirSync(folder, { recursive: true });
  // Two steps at the same time: neither reads half a file.
  writeFileSync(`${file}.${process.pid}`, Buffer.from(content, "base64"));
  renameSync(`${file}.${process.pid}`, file);
  return file;
}
async function find(root, command) {
  const store = join(
      resolve(root, execFileSync("git", ["rev-parse", "--git-common-dir"], { cwd: root, encoding: "utf8" }).trim()),
      "hadi-gate",
    ),
    last = join(store, "last.json");
  let config, known;
  try {
    config = JSON.parse(readFileSync(join(root, CONFIG), "utf8"));
  } catch {
    refuse(`${CONFIG} cannot be read`);
  }
  if (!Array.isArray(config.owners) || !config.owners.length) refuse(`${CONFIG} names no owner`);
  try {
    known = JSON.parse(readFileSync(last, "utf8"));
    if (!existsSync(join(store, known.commit, "hadi-gate.mjs"))) known = undefined;
  } catch {
    // None was run here yet.
  }
  // What only writes the record opens nothing: it runs on the version of the last hour, and on the last one when nobody answers.
  const writes = known && !JUDGES.includes(command);
  if (writes && (command === "hook" || Date.now() - known.at < HOUR)) return fetched(store, known.commit);
  try {
    const commit = await approved(config),
      file = await fetched(store, commit);
    writeFileSync(last, JSON.stringify({ commit, at: Date.now() }));
    return file;
  } catch (e) {
    if (!writes || !(e instanceof Refusal)) throw e;
    console.error(`Note: ${e.message}. This step runs on the version used last, ${known.commit.slice(0, 7)}.`);
    return fetched(store, known.commit);
  }
}

if (
  (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) ||
  /hadi-gate(-shared)?(\.mjs)?$/.test(process.argv[1] ?? "")
) {
  const args = process.argv.slice(2);
  try {
    const root = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim(),
      file = await find(root, args[0]);
    process.exitCode = spawnSync(process.execPath, [file, ...args], { stdio: "inherit" }).status ?? 2;
  } catch (e) {
    console.error(
      e instanceof Refusal ? `hadi-gate refuses: ${e.message}. Nothing is judged, and nothing is merged.` : e,
    );
    // The reminder before the first file of code never stands in the way because nobody answers.
    process.exitCode = args[0] === "hook" ? 1 : 2;
  }
}
