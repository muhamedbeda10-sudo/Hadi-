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
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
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

const pause = (seconds) =>
  new Promise((done) => setTimeout(done, Number(process.env.HADI_GATE_PAUSE ?? 1000) * seconds));
/** One failed answer is not silence: a question is asked three times before it counts as none. */
async function get(url, options, tries = 3) {
  let answer, why;
  try {
    const r = await fetch(url, { ...options, signal: AbortSignal.timeout(20_000) });
    // Read to its end here: an answer that breaks off midway is none.
    answer = { ok: r.ok, status: r.status, headers: r.headers, text: await r.text() };
    if (answer.status !== 429 && answer.status < 500) return answer;
  } catch (e) {
    why = `${new URL(url).host} cannot be reached (${e.cause?.code ?? e.name})`;
  }
  if (tries === 1) return answer ?? refuse(why);
  await pause(8 / tries);
  return get(url, options, tries - 1);
}
/** What a program of this computer writes, or a refusal in its own words. */
function told(program, args) {
  try {
    return execFileSync(program, args, {
      ...{ encoding: "utf8", maxBuffer: 2 ** 28, timeout: 60_000, stdio: ["ignore", "pipe", "pipe"] },
      // Nobody sits there to be asked for a password.
      env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
    });
  } catch (e) {
    return refuse(`${program} gave no answer: ${(e.stderr || e.message).trim().split("\n")[0].slice(0, 200)}`);
  }
}
/** Hadi's repository, or the application's own. `body` is what is written there. */
async function ask(path, body) {
  // Outside GitHub Actions `gh` asks: it knows how one is signed in there, and the way out through a proxy.
  if (!onGitHub()) return JSON.parse(told("gh", ["api", `repos/${path}`]));
  const token = process.env.GITHUB_TOKEN,
    of = (key) =>
      get(`${process.env.GITHUB_API_URL || "https://api.github.com"}/repos/${path}`, {
        headers: {
          accept: "application/vnd.github+json",
          "user-agent": "hadi-gate",
          ...(key && { authorization: `Bearer ${key}` }),
        },
        ...(body && { method: "POST", body: JSON.stringify(body) }),
      });
  let answer = await of(token);
  // Hadi is public: where the key of the application is not taken for it, it is asked without one.
  if (token && [401, 403, 404].includes(answer.status) && path.startsWith(HADI)) answer = await of();
  if (answer.ok) return JSON.parse(answer.text || "null");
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
/**
 * What an issue of Hadi's repository says about a version, or null. A yes has one form. Whatever else the owner wrote about
 * the check with the first letters of a commit is a no to it. A yes that only missed its form is neither.
 */
const said = (title) => {
  // Marks of direction are not seen by who writes them.
  const t = (title ?? "")
      .replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, "")
      .replace(/\s+/g, " ")
      .trim(),
    yes = t.match(/^(?:approve|موافق) hadi-gate ([0-9a-f]{40})$/i)?.[1];
  if (yes) return { yes: true, commits: [yes.toLowerCase()] };
  if (!/hadi-gate/i.test(t)) return null;
  // The version it is to go back to is not one that is refused.
  const no = [
      ...t
        .replace(/(?:back to|[اأإن]رجع (?:ل|لـ|[اإ]لى)) ?(?:hadi-gate )?[0-9a-f]{7,40}/gi, "")
        .matchAll(/(?<![0-9a-z])[0-9a-f]{7,40}(?![0-9a-z])/gi),
    ].map(([c]) => c.toLowerCase()),
    nearly = /^[^\p{L}\d]*(?:approve|موافق)[\s:]+hadi-gate[\s:#]+[0-9a-f]+[^\p{L}\d]*$/iu.test(t);
  if (no.length && !nearly) return { yes: false, commits: no };
  console.error(
    `Note: "${t.slice(0, 80)}" in Hadi's repository ${nearly ? "is no yes: open the link again" : "takes nothing back: it names no commit"}.`,
  );
  return null;
};
/**
 * The version that runs here: the newest press of the owner's that was not taken back, two days old where this is not the
 * first application. `issues` come newest first. One counts that the owner made, through no application, and by the title it
 * was made with, which `madeWith` tells: whoever changes a title later neither gives a yes nor takes a no away.
 */
export async function chosen(issues, owners, first, now, madeWith) {
  const mine = owners.map((o) => o.toLowerCase()),
    refused = [];
  let soon;
  for (const i of issues) {
    if (i.pull_request || !mine.includes(i.user?.login?.toLowerCase())) continue;
    if (i.performed_via_github_app !== null || !i.created_at) continue;
    const it = said(await madeWith(i));
    if (!it) continue;
    if (!it.yes) refused.push(...it.commits);
    else if (!refused.some((r) => it.commits[0].startsWith(r))) {
      const from = Date.parse(i.created_at) + (first ? 0 : WAIT);
      if (now >= from) return { commit: it.commits[0], issue: i.number };
      soon = `${it.commits[0].slice(0, 7)} has the owner's yes and runs here from ${new Date(from).toISOString().slice(0, 16).replace("T", " ")} UTC on`;
    }
  }
  return { soon };
}
/** Another step may have come first with the same: then that one stays. */
function settle(part, place) {
  try {
    renameSync(part, place);
  } catch (e) {
    if (!existsSync(place)) throw e;
    rmSync(part, { recursive: true, force: true });
  }
}
/** Hadi's main version, kept in the folder of git: its commits, and a file of one when it is asked for. */
const copyOf = (store) => join(store, "hadi.git");
/** Brings it to today. Hadi is public: whatever key this place has for the application is not sent along. */
async function renew(store, tries = 3) {
  const copy = copyOf(store),
    part = `${copy}.${process.pid}`,
    open = ["-c", "http.https://github.com/.extraheader="],
    from = `${process.env.HADI_GATE_GIT || "https://github.com"}/${HADI}.git`;
  try {
    if (existsSync(copy)) told("git", [...open, "-C", copy, "fetch", "-q", "origin", "+main:main"]);
    else {
      mkdirSync(store, { recursive: true });
      const only = ["--bare", "--filter=blob:none", "--single-branch", "--branch", "main"];
      told("git", [...open, "clone", "-q", ...only, from, part]);
      settle(part, copy);
    }
  } catch (e) {
    rmSync(part, { recursive: true, force: true });
    if (!onGitHub() || tries === 1) throw e;
    await pause(8 / tries);
    await renew(store, tries - 1);
  }
}
/**
 * Whether a commit is on Hadi's main version. Anyone's own copy of the repository answers under the same address, so no
 * commit runs before this was asked.
 */
async function onMain(store, commit) {
  const holds = () => {
    try {
      execFileSync("git", ["-C", copyOf(store), "merge-base", "--is-ancestor", commit, "main"], { stdio: "ignore" });
      return true;
    } catch {
      return false;
    }
  };
  if (existsSync(copyOf(store)) && holds()) return true;
  await renew(store);
  return holds();
}
async function approved({ owners, shared }, store) {
  const issues = [];
  for (const owner of owners)
    try {
      issues.push(...(await pages(`${HADI}/issues?creator=${encodeURIComponent(owner)}&state=all`)));
    } catch (e) {
      // GitHub knows nobody of this name: nothing is theirs. Any other fault is no answer, and a no may stand there.
      if (!(e instanceof Refusal) || !/ 422\b/.test(e.message)) throw e;
      console.error(`Note: GitHub knows no "${owner}", named in ${CONFIG}.`);
    }
  issues.sort((a, b) => b.number - a.number);
  const { commit, issue, soon } = await chosen(issues, owners, shared.first === true, Date.now(), async (i) => {
    // Nothing happened to it since it was made.
    if (i.updated_at === i.created_at) return i.title;
    const events = await pages(`${HADI}/issues/${i.number}/events`);
    return events.some((e) => e.event === "transferred")
      ? null
      : (events.find((e) => e.event === "renamed")?.rename?.from ?? i.title);
  });
  if (!commit) refuse(soon ?? "the owner said yes to no version of the check yet", None);
  if (!(await onMain(store, commit)))
    refuse(
      `the yes in issue #${issue} of Hadi names ${commit}, which is not on the main version of Hadi. The version before it runs again after an issue there with the title "refuse hadi-gate ${commit}"`,
      None,
    );
  return commit;
}
const repository = (root) => {
  let from = "";
  try {
    from = told("git", ["-C", root, "remote", "get-url", "origin"]);
  } catch {
    // It is told below.
  }
  return (
    from.trim().match(/([^/:]+\/[^/:]+?)(?:\.git)?\/?$/)?.[1] ??
    refuse("the repository of the application is not known: set GITHUB_REPOSITORY")
  );
};
/** The version GitHub's run judged by the last time in this application, or the one it was set up with. */
async function reported(root, { shared }, store) {
  const repo = process.env.GITHUB_REPOSITORY || repository(root);
  const found = [];
  for (const pr of await ask(`${repo}/pulls?state=all&sort=updated&direction=desc&per_page=5`))
    for (const s of await ask(`${repo}/commits/${pr.head.sha}/statuses?per_page=100`)) {
      const commit =
        s.context === RESULT && s.creator?.login === "github-actions[bot]" && s.target_url?.match(NAMES)?.[1];
      if (commit) found.push({ commit, at: s.created_at ?? "" });
    }
  found.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
  // Whoever may push a workflow to the application can write such a result: it never leads outside Hadi's main version.
  for (const { commit } of found) if (await onMain(store, commit)) return commit;
  return shared.from;
}
/** The check of that commit, kept in the folder of git, where no commit of the application carries it along. */
async function fetched(store, commit) {
  const folder = join(store, commit),
    file = join(folder, "hadi-gate.mjs"),
    part = `${file}.${process.pid}`;
  if (existsSync(file)) return file;
  if (!(await onMain(store, commit))) refuse(`${commit} is not on the main version of Hadi`);
  const text = told("git", [
    "-c",
    "http.https://github.com/.extraheader=",
    "-C",
    copyOf(store),
    "show",
    `${commit}:${FILE}`,
  ]);
  if (!text.startsWith("#!/usr/bin/env node")) refuse(`what came for ${commit} is not the check`);
  mkdirSync(folder, { recursive: true });
  // Two steps at the same time: neither reads half a file.
  writeFileSync(part, text);
  settle(part, file);
  return file;
}
async function find(root, command) {
  const store = join(resolve(root, told("git", ["-C", root, "rev-parse", "--git-common-dir"]).trim()), "hadi-gate"),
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
  if (command === "hook") {
    // Before each file somebody writes: where Hadi does not answer, that is not waited for each time.
    const tried = join(store, "tried");
    if (existsSync(tried) && Date.now() - statSync(tried).mtimeMs < HOUR / 6)
      refuse("Hadi gave no answer a moment ago");
    mkdirSync(store, { recursive: true });
    writeFileSync(tried, "");
  }
  let commit;
  try {
    commit = await approved(config, store);
  } catch (e) {
    if (!(e instanceof Refusal) || onGitHub() || (e instanceof None && !writes)) throw e;
    try {
      commit = e instanceof None ? config.shared.from : await reported(root, config, store);
    } catch (silent) {
      if (!(silent instanceof Refusal) || !writes) throw silent;
      commit = known?.commit ?? config.shared.from;
    }
    console.error(
      `Note: which version runs here is not known from Hadi (${e.message}). This runs on ${commit.slice(0, 7)}.`,
    );
  }
  let found;
  try {
    found = await run(commit);
  } catch (e) {
    if (!(e instanceof Refusal) || !writes || !known) throw e;
    console.error(`Note: ${e.message}. This runs on the version used last, ${known.commit.slice(0, 7)}.`);
    return run(known.commit);
  }
  writeFileSync(last, JSON.stringify({ commit, at: Date.now() }));
  return found;
}

/**
 * Nothing could be judged: a green result from before must not stand for it. It is written where the check itself would have
 * written its result, and for nobody else: anyone may open an issue in a public repository.
 */
async function closed(root, why, judged) {
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${why}\n`);
  const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, "utf8")),
    config = JSON.parse(readFileSync(join(root, CONFIG), "utf8")),
    repo = process.env.GITHUB_REPOSITORY,
    issue = process.env.GITHUB_EVENT_NAME === "issues" && event.issue,
    owners = config.owners.map((o) => o.toLowerCase()),
    named = (title) =>
      /L\d+-D\d+/i.test(title ?? "") ? [...title.matchAll(/#[^\p{L}\d]*(\d{1,9})(?!\d)/gu)].map(([, n]) => n) : [],
    about = issue
      ? owners.includes(issue.user?.login?.toLowerCase())
        ? [...named(event.changes?.title?.from), ...named(issue.title)]
        : []
      : [event.pull_request?.number ?? event.issue?.number].filter(Boolean),
    decides =
      issue &&
      [event.changes?.title?.from, issue.title].some(
        (t) => /L\d+-D\d+/i.test(t ?? "") && !/^(?:approve|موافق)(?: L\d+-D\d+-[0-9a-f]{6})+ for #\d+$/i.test(t.trim()),
      );
  // A no that names a decision may be about any that is open.
  if (decides && !issue.performed_via_github_app && owners.includes(issue.user?.login?.toLowerCase()))
    about.push(...(await pages(`${repo}/pulls?state=open`)).map((pr) => pr.number));
  // A pull request that got its result before the check broke off on the next one keeps it.
  for (const n of new Set(about.map(String)))
    try {
      if (judged.includes(n)) continue;
      const pr = await ask(`${repo}/pulls/${n}`);
      if (pr.state !== "open" || pr.base.ref !== (config.main ?? pr.base.repo.default_branch)) continue;
      await ask(`${repo}/statuses/${pr.head.sha}`, {
        ...{ state: "error", context: RESULT, description: why.slice(0, 140) },
        target_url: `${process.env.GITHUB_SERVER_URL ?? "https://github.com"}/${repo}/actions/runs/${process.env.GITHUB_RUN_ID ?? ""}`,
      });
    } catch (e) {
      console.error(`The result of #${n} could not be written: ${e.message}`);
    }
}

if (
  (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) ||
  /hadi-gate(-shared)?(\.mjs)?$/.test(process.argv[1] ?? "")
) {
  const args = process.argv.slice(2);
  let root;
  const shut = async (why, judged = []) => {
    if (onGitHub() && args[0] === "ci" && root)
      await closed(root, why, judged).catch((e) => console.error(`The result could not be written: ${e.message}`));
  };
  try {
    root = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
    const { commit, file } = await find(root, args[0]),
      done = `${file}.${process.pid}.judged`;
    process.exitCode =
      spawnSync(process.execPath, [file, ...args], {
        stdio: "inherit",
        env: { ...process.env, HADI_GATE_VERSION: commit, HADI_GATE_JUDGED: done },
      }).status ?? (args[0] === "hook" ? 1 : 2);
    // After a push 1 is its judgement. Else it ends with 0 when it wrote one, and with anything else it broke off.
    const judged = existsSync(done) ? readFileSync(done, "utf8").split("\n") : [];
    rmSync(done, { force: true });
    if (process.exitCode > (process.env.GITHUB_EVENT_NAME === "push" ? 1 : 0))
      await shut("The check itself failed: see its page", judged);
  } catch (e) {
    const why = `hadi-gate refuses: ${e.message}. Nothing is judged, and nothing is merged.`;
    console.error(e instanceof Refusal ? why : e);
    await shut(why);
    // The reminder before the first file of code never stands in the way because nobody answers.
    process.exitCode = args[0] === "hook" ? 1 : 2;
  }
}
