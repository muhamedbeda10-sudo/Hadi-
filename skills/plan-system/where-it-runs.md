# Where it runs, and the way in

Part 8 of `plan-system`. Read for a new application, and when the host, a key, the copies, the automatic checks or the `README.md` are made or changed.

- **A place to try,** apart from the real one, from the first day, with its own data (`release.md` of `hadi`). Where there is none yet, making it is the first task, and until then `trial.md` of `hadi` says what may be done.
- **The host:** those that fit in one small table: price a month, what it does for us, what we look after ourselves, near the people who use it. The smallest size that runs, grown by a measure. What the application is built from stands in the repository. Its settings as a table: the setting, its value or who holds it, why.
- **Changes to the database** run before the new code, and if they fail the release stops.
- **The program answers two questions about itself:** is it up, and is it ready (the database answers and is at the right version). The release waits for the second. One that failed or hangs: read its own log before changing anything.
- **Copies:** how often, where, and the day one was last brought back.
- **The key of the host** reaches one project and no other, and ends after 30 days; the place for trying has a key of its own, so that the key used all day cannot touch the real data. Each is one connection, under a name that says which project, and whether it is the real place or the trial. The person makes each key and puts it into the tool; it is never written in a conversation, a file or the repository. Say before it is made what it can reach. Where the host has none narrower than the whole account, say so and show the ways, never take the wide one in silence.
- **Deleting is a step by itself.** Whatever the key allows, nothing at the host is deleted (a database, a copy, a disk, a service, a project) as part of other work. Name the thing, where it is, what is lost with it and which copy was brought back and opened: `gates.md` of `hadi`, and somebody who does not do it looks at all of that just before it.
- **The main version is protected:** nothing reaches it except through a branch whose checks are green, and its history is not rewritten. **The repository of an application is never made public to get this.** How an application gets it: "The lock" below.
- **The automatic checks** run on every branch, in four kinds: how it is written; the rules, each with its worked example; the store against a real database, thrown away afterwards; the whole application started from nothing, asked if it is ready.

## The lock

Looked at once in each application, at the start of its next piece of work, and written in `docs/release.md`. `gh api repos/<owner>/<name>/rules/branches/<main version>` shows the checks a merge must pass; a protection of the older kind shows with `gh api repos/<owner>/<name>/branches/<main version>`.

- **GitHub refuses already:** write by which checks. Nothing else.
- **It does not, and it can:** the tests and the build are made required on the main version, by the names of the jobs that run on every pull request that is ready. A job that sometimes does not start is not among them: the merge would wait for it for ever. It changes a protection, so it is one line among the questions at the start of that work, asked once; the answer is all the owner gives, and nothing is written on GitHub for it. Claude sets it, with nothing opened wider for that. Where its tools may not, the place and the exact values are handed over with whatever else needs the owner's hand, and the work does not wait for it. Before it is set, see that the version before can be deployed again without a merge (`back.md` of `hadi`).
- **It cannot:** for a private repository on the free plan GitHub answers "Upgrade to GitHub Pro or make this repository public" (looked up on 26 December 2026: rulesets and protected branches are for public repositories there, and for private ones from Pro and Team on). Then the last look before the merge stands in its place (`small.md` of `hadi`, step 5), as a rule in the application's `CLAUDE.md`: it holds by habit and not by a lock. The repository is not made public and no plan is bought for it; the paid plan is a cost, and only for an owner who asked for the lock. One line in `docs/release.md`, and it is not asked about.

## The way in

The application's `README.md`, so that a new person or conversation has it running in ten minutes, tried from an empty folder: what it is, the versions, one command each to start it, to test it and to bring the database up to date, the names of the settings and where each value comes from, and which file to read for what. An account for each kind of person and made-up rows that look like a real week, made by a script, in the place for trying only; in a public repository only where the accounts are kept.
