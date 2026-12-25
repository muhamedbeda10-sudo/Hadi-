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
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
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
      encoding: "utf8",
      maxBuffer: 2 ** 28,
      timeout: 120_000,
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch (e) {
    return refuse(`${program} gave no answer: ${(e.stderr || e.message).trim().split("\n")[0].slice(0, 200)}`);
  }
}
/** Hadi's repository, or the application's own. `form` is "raw" for a file as it is, `body` is what is written there. */
async function ask(path, { form = "json", body } = {}) {
  // Outside GitHub Actions `gh` asks: it knows how one is signed in there, and the way out through a proxy.
  if (!onGitHub()) return JSON.parse(told("gh", ["api", `repos/${path}`]));
  const token = process.env.GITHUB_TOKEN,
    of = (key) =>
      get(`${process.env.GITHUB_API_URL || "https://api.github.com"}/repos/${path}`, {
        headers: {
          accept: `application/vnd.github.${form === "raw" ? "raw+json" : "v3+json"}`,
          "user-agent": "hadi-gate",
          ...(key && { authorization: `Bearer ${key}` }),
        },
        ...(body && { method: "POST", body: JSON.stringify(body) }),
      });
  let answer = await of(token);
  // Hadi is public: where the key of the application is not taken for it, it is asked without one.
  if (token && [401, 403, 404].includes(answer.status) && path.startsWith(HADI)) answer = await of();
  if (answer.ok) return form === "raw" ? answer.text : JSON.parse(answer.text || "null");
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
 * What an issue of Hadi's repository says about a version, or null. A yes has one form. A no is understood with more words
 * after it, and by the first letters of the commit.
 */
const said = (title) => {
  const t = title?.trim() ?? "",
    yes = t.match(/^(?:approve|موافق) hadi-gate ([0-9a-f]{40})$/i)?.[1],
    no = t.match(/^(?:refuse|رفض) hadi-gate ([0-9a-f]{7,40})(?![0-9a-z])/i)?.[1];
  if (/^(?:refuse|رفض)\s+hadi-gate/i.test(t) && !no)
    console.error(`Note: "${t.slice(0, 80)}" in Hadi's repository takes nothing back: it names no commit.`);
  return yes || no ? { yes: Boolean(yes), commit: (yes ?? no).toLowerCase() } : null;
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
    if (!it.yes) refused.push(it.commit);
    else if (!refused.some((r) => it.commit.startsWith(r))) {
      const from = Date.parse(i.created_at) + (first ? 0 : WAIT);
      if (now >= from) return { commit: it.commit, issue: i.number };
      soon = `${it.commit.slice(0, 7)} has the owner's yes and runs here from ${new Date(from).toISOString().slice(0, 16).replace("T", " ")} UTC on`;
    }
  }
  return { soon };
}
/** Hadi's main version kept beside the check, for a session: its commits, and a file of one when it is asked for. */
const copyOf = (store) => join(store, "hadi.git");
/**
 * Whether a commit is on Hadi's main version. Anyone's own copy of the repository answers under the same address, so no
 * commit runs before this was asked.
 */
async function onMain(store, commit) {
  if (onGitHub()) {
    const { status } = await ask(`${HADI}/compare/${commit}...main?per_page=1`).catch((e) => {
      if (/ 404\b/.test(e.message)) return {};
      throw e;
    });
    return ["ahead", "identical"].includes(status);
  }
  const copy = copyOf(store),
    holds = () => {
      try {
        execFileSync("git", ["-C", copy, "merge-base", "--is-ancestor", commit, "main"], { stdio: "ignore" });
        return true;
      } catch {
        return false;
      }
    };
  if (existsSync(copy)) {
    if (holds()) return true;
    told("git", ["-C", copy, "fetch", "-q", "origin", "+main:main"]);
    return holds();
  }
  const part = `${copy}.${process.pid}`,
    from = `${process.env.HADI_GATE_GIT || "https://github.com"}/${HADI}.git`;
  mkdirSync(store, { recursive: true });
  told("git", ["clone", "-q", "--bare", "--filter=blob:none", "--single-branch", "--branch", "main", from, part]);
  try {
    renameSync(part, copy);
  } catch (e) {
    // Another step came first with the same copy.
    if (!existsSync(copy)) throw e;
    rmSync(part, { recursive: true, force: true });
  }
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
    from = execFileSync("git", ["remote", "get-url", "origin"], { cwd: root, encoding: "utf8", stdio: "pipe" });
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
    file = join(folder, "hadi-gate.mjs");
  if (existsSync(file)) return file;
  let text;
  if (onGitHub())
    try {
      text = await ask(`${HADI}/contents/${FILE}?ref=${commit}`, { form: "raw" });
    } catch (e) {
      if (!(e instanceof Refusal)) throw e;
      const from = `${process.env.HADI_GATE_FILES || "https://raw.githubusercontent.com"}/${HADI}/${commit}/${FILE}`,
        answer = await get(from, { headers: { "user-agent": "hadi-gate" } });
      text = answer.ok ? answer.text : refuse(`the check of ${commit} did not come (${answer.status})`);
    }
  else if (await onMain(store, commit)) text = told("git", ["-C", copyOf(store), "show", `${commit}:${FILE}`]);
  else refuse(`${commit} is not on the main version of Hadi`);
  if (!text.startsWith("#!/usr/bin/env node")) refuse(`what came for ${commit} is not the check`);
  mkdirSync(folder, { recursive: true });
  // Two steps at the same time: neither reads half a file.
  writeFileSync(`${file}.${process.pid}`, text);
  try {
    renameSync(`${file}.${process.pid}`, file);
  } catch (e) {
    // On Windows the step that came first may hold it open. It is the same commit.
    if (!existsSync(file)) throw e;
  }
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
      : [event.pull_request?.number ?? event.issue?.number].filter(Boolean);
  // A pull request that got its result before the check broke off on the next one keeps it.
  for (const n of new Set(about.map(String)))
    try {
      if (judged.includes(n)) continue;
      const pr = await ask(`${repo}/pulls/${n}`);
      if (pr.state !== "open" || pr.base.ref !== (config.main ?? pr.base.repo.default_branch)) continue;
      await ask(`${repo}/statuses/${pr.head.sha}`, {
        body: {
          ...{ state: "error", context: RESULT, description: why.slice(0, 140) },
          target_url: `${process.env.GITHUB_SERVER_URL ?? "https://github.com"}/${repo}/actions/runs/${process.env.GITHUB_RUN_ID ?? ""}`,
        },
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
    // 0 and 1 are its judgements. With anything else it broke off, perhaps before it wrote.
    const judged = existsSync(done) ? readFileSync(done, "utf8").split("\n") : [];
    rmSync(done, { force: true });
    if (process.exitCode > 1) await shut("The check itself failed: see its page", judged);
  } catch (e) {
    const why = `hadi-gate refuses: ${e.message}. Nothing is judged, and nothing is merged.`;
    console.error(e instanceof Refusal ? why : e);
    await shut(why);
    // The reminder before the first file of code never stands in the way because nobody answers.
    process.exitCode = args[0] === "hook" ? 1 : 2;
  }
}
