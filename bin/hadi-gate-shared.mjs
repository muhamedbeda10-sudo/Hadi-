#!/usr/bin/env node
// Hadi: the gates of an application, kept once for all of them. This file holds no gate. It asks which version of the check
// the owner said yes to, gets that very commit from Hadi, and runs it. It judges-every-push, as the check itself does.
//
//   node <hadi>/bin/hadi-gate.mjs init --shared          once, in the application: it puts this file in the place of the check
//   node .github/hadi-gate.mjs <what the check knows>    from then on, as before
//
// The yes is one press of the owner's in Hadi's repository, on the ready link of a version: it opens an issue with the title
// `approve hadi-gate <the whole commit>`. `refuse` with the same commit takes it back everywhere, and the version before it
// runs again. The application marked "first" takes a version at once, the others two days later, and no word shortens that.
//
// On GitHub, where the result is written that opens the merge, this is asked anew each time, and where nobody answers nothing
// is judged. A session of Claude's often reaches the application's repository and not Hadi's issues: there the version is the
// one that GitHub's run wrote beside its last result. What a session finds opens nothing by itself.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const HADI = "muhamedbeda10-sudo/Hadi-",
  CONFIG = ".github/hadi-gate.json",
  FILE = "bin/hadi-gate.mjs",
  WAIT = 48 * 3600_000,
  HOUR = 3600_000,
  /** What looks at a change before its merge. The rest writes the record. */
  JUDGES = ["check", "merge", "ci"],
  /** The result of the check on a version of the application, and how it names the commit it was judged by. */
  RESULT = "hadi-gate",
  NAMES = /#hadi-gate=([0-9a-f]{40})$/;

class Refusal extends Error {}
/** Hadi's repository answered, and there is no version to run. */
class None extends Refusal {}
const refuse = (why, Kind = Refusal) => {
  throw new Kind(why);
};
const onGitHub = () => process.env.GITHUB_ACTIONS === "true";

async function get(url, headers) {
  try {
    return await fetch(url, { headers, signal: AbortSignal.timeout(20_000) });
  } catch (e) {
    return refuse(`${new URL(url).host} cannot be reached (${e.cause?.code ?? e.name})`);
  }
}
/** What a program of this computer writes, or a refusal in its own words. */
function told(program, args) {
  try {
    return execFileSync(program, args, { encoding: "utf8", maxBuffer: 2 ** 28, stdio: ["ignore", "pipe", "pipe"] });
  } catch (e) {
    return refuse(`${program} gave no answer: ${(e.stderr || e.message).trim().split("\n")[0].slice(0, 200)}`);
  }
}
async function ask(path) {
  // Outside GitHub Actions `gh` asks: it knows how one is signed in there, and the way out through a proxy.
  if (!onGitHub()) return JSON.parse(told("gh", ["api", `repos/${path}`]));
  const token = process.env.GITHUB_TOKEN,
    of = (key) =>
      get(`${process.env.GITHUB_API_URL || "https://api.github.com"}/repos/${path}`, {
        accept: "application/vnd.github+json",
        "user-agent": "hadi-gate",
        ...(key && { authorization: `Bearer ${key}` }),
      });
  let answer = await of(token);
  // Hadi is public: where the key of the application is not taken for it, it is asked without one.
  if (token && [401, 403, 404].includes(answer.status) && path.startsWith(HADI)) answer = await of();
  if (answer.ok) return answer.json();
  const again = Number(answer.headers.get("x-ratelimit-reset"));
  return refuse(
    `GitHub answered ${answer.status} for ${path}${
      answer.headers.get("x-ratelimit-remaining") === "0" && again
        ? `: too many questions for now, again after ${new Date(again * 1000).toISOString().slice(11, 16)} UTC`
        : ""
    }`,
  );
}
async function pages(path) {
  const all = [];
  for (let page = 1, some; !some || some.length === 100; page++)
    all.push(...(some = await ask(`${path}${path.includes("?") ? "&" : "?"}per_page=100&page=${page}`)));
  return all;
}
/** What an issue of Hadi's repository says about a version, or null. */
const said = (issue) => {
  const [, yes, commit] = issue.title?.trim().match(/^(?:(approve|موافق)|refuse|رفض) hadi-gate ([0-9a-f]{40})$/i) ?? [];
  return commit ? { yes: Boolean(yes), commit: commit.toLowerCase() } : null;
};
/**
 * The version that runs here: the newest the owner said yes to and did not take back, two days old where this is not the first
 * application. An issue counts that the owner made, through no application, and whose title is the one it was made with. The
 * same for a refusal: it brings an older check back.
 */
export function chosen(issues, owners, first, now) {
  const mine = owners.map((o) => o.toLowerCase());
  let given = [];
  for (const i of [...issues].sort((a, b) => a.number - b.number)) {
    const it = said(i);
    if (!it || i.pull_request || !mine.includes(i.user?.login?.toLowerCase())) continue;
    if (i.performed_via_github_app !== null || i.changed !== false || !i.created_at) continue;
    const had = given.find((g) => g.commit === it.commit);
    if (!it.yes) given = given.filter((g) => g !== had);
    // Said twice it is one yes, from the first time on.
    else if (!had) given.push({ commit: it.commit, at: Date.parse(i.created_at) });
  }
  return given.filter((g) => first || now - g.at >= WAIT).at(-1)?.commit;
}
async function approved({ owners, shared }) {
  const issues = [];
  for (const owner of owners)
    for (const i of await pages(`${HADI}/issues?creator=${encodeURIComponent(owner)}&state=all`))
      if (said(i)) {
        const events = await pages(`${HADI}/issues/${i.number}/events`);
        issues.push({ ...i, changed: events.some((e) => ["renamed", "transferred"].includes(e.event)) });
      }
  const commit =
    chosen(issues, owners, shared.first === true, Date.now()) ??
    refuse("the owner said yes to no version of the check for this application yet", None);
  // Anyone's own copy of the repository answers under the same address: the commit has to be on Hadi's main version.
  const { status } = await ask(`${HADI}/compare/${commit}...main?per_page=1`);
  if (!["ahead", "identical"].includes(status)) refuse(`${commit} is not on the main version of Hadi`, None);
  return commit;
}
/** The version GitHub's run judged by the last time in this application, or the one it was set up with. */
async function reported(root, { shared }) {
  const repo =
    process.env.GITHUB_REPOSITORY ??
    execFileSync("git", ["remote", "get-url", "origin"], { cwd: root, encoding: "utf8" })
      .trim()
      .match(/([^/:]+\/[^/:]+?)(?:\.git)?$/)?.[1];
  const found = [];
  for (const pr of await ask(`${repo}/pulls?state=all&sort=updated&direction=desc&per_page=5`))
    for (const s of await ask(`${repo}/commits/${pr.head.sha}/statuses?per_page=100`)) {
      const commit =
        s.context === RESULT && s.creator?.login === "github-actions[bot]" && s.target_url?.match(NAMES)?.[1];
      if (commit) found.push({ commit, at: s.created_at ?? "" });
    }
  return found.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0))[0]?.commit ?? shared.from;
}
/** The check of that commit, kept in the folder of git, where no commit of the application carries it along. */
async function fetched(store, commit) {
  const folder = join(store, commit),
    file = join(folder, "hadi-gate.mjs");
  if (existsSync(file)) return file;
  const from = `${process.env.HADI_GATE_FILES || "https://raw.githubusercontent.com"}/${HADI}/${commit}/${FILE}`;
  let text;
  if (onGitHub()) {
    const answer = await get(from, { "user-agent": "hadi-gate" });
    text = answer.ok ? await answer.text() : refuse(`the check of ${commit} did not come (${answer.status})`);
  } else text = told("curl", ["-fsSL", "--max-time", "30", from]);
  if (!text.startsWith("#!/usr/bin/env node")) refuse(`what came for ${commit} is not the check`);
  mkdirSync(folder, { recursive: true });
  // Two steps at the same time: neither reads half a file.
  writeFileSync(`${file}.${process.pid}`, text);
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
  if (!/^[0-9a-f]{40}$/.test(config.shared?.from ?? "")) refuse(`${CONFIG} does not say which version it began with`);
  try {
    known = JSON.parse(readFileSync(last, "utf8"));
    if (!existsSync(join(store, known.commit, "hadi-gate.mjs"))) known = undefined;
  } catch {
    // None was run here yet.
  }
  const run = async (commit) => ({ commit, file: await fetched(store, commit) });
  // What only writes the record opens nothing: it runs on the version of the last hour, and on the last one when nobody answers.
  const writes = !JUDGES.includes(command);
  if (writes && known && (command === "hook" || Date.now() - known.at < HOUR)) return run(known.commit);
  let commit;
  try {
    commit = await approved(config);
  } catch (e) {
    if (!(e instanceof Refusal) || onGitHub() || (e instanceof None && !writes)) throw e;
    try {
      commit = e instanceof None ? config.shared.from : await reported(root, config);
    } catch (silent) {
      if (!(silent instanceof Refusal) || !writes) throw silent;
      commit = known?.commit ?? config.shared.from;
    }
    console.error(
      `Note: which version runs here is not known from Hadi (${e.message}). This runs on ${commit.slice(0, 7)}.`,
    );
  }
  const found = await run(commit);
  writeFileSync(last, JSON.stringify({ commit, at: Date.now() }));
  return found;
}

if (
  (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) ||
  /hadi-gate(-shared)?(\.mjs)?$/.test(process.argv[1] ?? "")
) {
  const args = process.argv.slice(2);
  try {
    const root = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim(),
      { commit, file } = await find(root, args[0]);
    process.exitCode =
      spawnSync(process.execPath, [file, ...args], {
        stdio: "inherit",
        env: { ...process.env, HADI_GATE_VERSION: commit },
      }).status ?? 2;
  } catch (e) {
    console.error(
      e instanceof Refusal ? `hadi-gate refuses: ${e.message}. Nothing is judged, and nothing is merged.` : e,
    );
    // The reminder before the first file of code never stands in the way because nobody answers.
    process.exitCode = args[0] === "hook" ? 1 : 2;
  }
}
