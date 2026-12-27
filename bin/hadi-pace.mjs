#!/usr/bin/env node
// How long a change takes, read from GitHub and written down by nobody. It changes nothing.
//   node bin/hadi-pace.mjs <owner/repository> [--since 2026-12-27] [--until 2027-01-10] [--only 12,15] [--json]
// For each merged pull request: from its first own commit to the merge, from its opening to the merge, how many runs of
// the checks were red, and which earlier one it mends (a line "Repairs: #12" in its text). `gh` has to be signed in.
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const minutes = (from, to) => Math.max(0, Math.round((Date.parse(to) - Date.parse(from)) / 60000));

/** The middle one; of an even number the mean of the two in the middle. Nothing: null. */
export function median(list) {
  if (!list.length) return null;
  const s = [...list].sort((a, b) => a - b),
    m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** The numbers a text names after "Repairs:", at the start of a line. "Repairs: none" names none. */
export function repairs(text) {
  const line = /^[ \t>*_-]*repairs:\**[ \t]*(.*)$/im.exec(text ?? "");
  return line ? [...line[1].matchAll(/#(\d+)/g)].map((m) => Number(m[1])) : [];
}

/**
 * prs: { number, title, body, created_at, merged_at, commits: [{ sha, date, parents }] }, reds: how many red runs a commit has.
 * A commit that an earlier merged one brought is not this one's own, and neither is one that only joins two lines.
 */
export function pace(prs, reds = {}) {
  const seen = new Set();
  const rows = prs
    .filter((p) => p.merged_at)
    .sort((a, b) => Date.parse(a.merged_at) - Date.parse(b.merged_at))
    .map((p) => {
      const own = p.commits.filter((c) => !seen.has(c.sha) && c.parents < 2);
      for (const c of p.commits) seen.add(c.sha);
      const first = own.map((c) => c.date).sort((a, b) => Date.parse(a) - Date.parse(b))[0];
      return {
        number: p.number,
        title: p.title,
        merged: p.merged_at,
        fromCommit: first ? minutes(first, p.merged_at) : null,
        fromOpening: minutes(p.created_at, p.merged_at),
        red: p.commits.reduce((n, c) => n + (reds[c.sha] ?? 0), 0),
        repairs: repairs(p.body).filter((n) => n !== p.number),
      };
    });
  const mended = new Set(rows.flatMap((r) => r.repairs));
  return {
    rows: rows.map((r) => ({ ...r, mendedLater: mended.has(r.number) })),
    count: rows.length,
    medianFromCommit: median(rows.flatMap((r) => (r.fromCommit === null ? [] : [r.fromCommit]))),
    medianFromOpening: median(rows.map((r) => r.fromOpening)),
    red: rows.reduce((n, r) => n + r.red, 0),
    mendedLater: rows.filter((r) => mended.has(r.number)).length,
  };
}

/** Every page of a list that GitHub gives in pages. */
function all(path, pick = (x) => x) {
  const out = [];
  for (let page = 1; page <= 20; page++) {
    const text = execFileSync("gh", ["api", `${path}${path.includes("?") ? "&" : "?"}per_page=100&page=${page}`], {
      encoding: "utf8",
      maxBuffer: 1 << 28,
    });
    const list = pick(JSON.parse(text));
    out.push(...list);
    if (list.length < 100) return out;
  }
  // Better no figure than one that left some out.
  throw new Error(`${path}: more than 2,000 entries. Ask for fewer days with --since and --until.`);
}

function main(args) {
  const value = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
  const repo = args[0];
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo ?? "")) {
    console.error("Which repository? node bin/hadi-pace.mjs <owner/repository> [--since YYYY-MM-DD]");
    return 2;
  }
  const since = value("--since") ?? new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10),
    until = value("--until") ?? new Date().toISOString().slice(0, 10);
  for (const day of [since, until])
    if (!/^\d{4}-\d\d-\d\d$/.test(day) || Number.isNaN(Date.parse(day))) {
      console.error(`"${day}" is not a day: YYYY-MM-DD`);
      return 2;
    }
  const only = value("--only")?.split(",").map(Number);
  const inside = (at) => at.slice(0, 10) >= since && at.slice(0, 10) <= until;
  const found = all(`repos/${repo}/pulls?state=closed&sort=updated&direction=desc`).filter(
    (p) => p.merged_at && inside(p.merged_at) && (!only || only.includes(p.number)),
  );
  const prs = found.map((p) => ({
    ...p,
    commits: all(`repos/${repo}/pulls/${p.number}/commits`).map((c) => ({
      sha: c.sha,
      date: c.commit.committer.date,
      parents: c.parents.length,
    })),
  }));
  const reds = {};
  for (const r of all(`repos/${repo}/actions/runs?status=failure&created=${since}..${until}`, (x) => x.workflow_runs))
    reds[r.head_sha] = (reds[r.head_sha] ?? 0) + 1;
  const told = pace(prs, reds);
  if (args.includes("--json")) {
    console.log(JSON.stringify(told, null, 2));
    return 0;
  }
  if (!told.count) {
    console.log(`Nothing was merged in ${repo} from ${since} to ${until}.`);
    return 0;
  }
  for (const r of told.rows)
    console.log(
      `#${r.number}  ${r.fromCommit ?? "?"} min from the first commit, ${r.fromOpening} from the opening, red runs ${r.red}` +
        `${r.repairs.length ? `, repairs ${r.repairs.map((n) => `#${n}`).join(" ")}` : ""}${r.mendedLater ? ", MENDED LATER" : ""}  ${r.title.slice(0, 60)}`,
    );
  console.log(
    `\n${told.count} changes. Median ${told.medianFromCommit ?? "?"} min from the first commit, ${told.medianFromOpening} from the opening. ` +
      `Red runs ${told.red}. Mended later ${told.mendedLater}.`,
  );
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (e) {
    console.error(String(e.stderr || e.message || e).trim());
    process.exitCode = 1;
  }
}
