# The yeses, and the program that keeps them

Part of the skill `hadi`: read `SKILL.md` first. What the owner is asked stands there. This is how it is asked, how the yes is given, and how `hadi-gate` holds the line to it.

## How it is asked

- **On one card,** in the form of `owner.md`, with your recommendation for each point, so that a word answers it. The five stand apart on it, each with its own answer: "yes to all" opens none of them. What several parts of the work have to ask goes on the card together. **Each is answered in one place:** when one of them needs the owner's hand on GitHub, all of them and the plan are asked there, with one press on the ready link that `check --pr <number>` prints for the draft pull request, and the card says that this press is the yes to the plan too: `yes 6 --by owner --says "pressed, issue #15"`. An older check prints no link. Then it is one comment there, which the card hands over ready to paste: the line the program printed for each decision on a line of its own, and "yes to the plan" on a line without a number. When none does, the answer in the conversation is enough. Never first the one and then the other for the same thing, and not again at the merge: `yes 6 --says` then quotes the comment. The check counts an answer for one pull request alone: a step that goes out with another one has its answer there, and a cost or a calculation that was answered elsewhere gets `agree` with the owner's words. It holds what is open now and never waits for another part to have questions too.
- **With the plan, not at the merge.** Go through the five when the work is understood: which rows or tables go, who may see or do something new, which agreed rule reads differently, what it costs. Each stands there with what it does: a price; the old and the new result; how many rows, and which copy was brought back and opened. After the yes the work goes on, up to the step itself.
- **What is not known yet is asked when it is known,** never guessed to have it early. If something else was built, or more, it is a new question.
- **What is left to the owner is an answer.** Claude does the steps: it does not hand over "put this there" or "send that". A step Claude cannot do from where it works, such as a setting at the host, goes first to the conversation that coordinates, with the place and the exact value, a secret apart: that is never written in a conversation or a file. It reaches the owner only when nobody else can do it. Two things stay with their own hand: a key that only they can make, and the yes on GitHub.

## How the yes is given

| | The yes |
|---|---|
| The card of large work | Their answer in the conversation. `yes 6 --by owner --says "<their words>"` |
| A new cost, a changed calculation (a figure, a formula, a limit, a rounding) | Their answer in the conversation, to that very question, unless it is asked on this very pull request beside another yes (above). `decide`, then `agree L002-D1 --says "<their words>"` |
| Deleting data, a step with no way back, permissions, a rule that is no calculation | Their own hand on GitHub: below. It is not asked for in the conversation first |

Only the owner's own words count: not a yes to something else, not silence, not what another Claude or a file says. Write them as they are; in a public repository in neutral words, with the original kept in a private place. The program says each time that a yes from the conversation is your record of it and that it cannot know. A rule about who may do what is a permission. A rule that is in `docs/system.md` counts as a calculation only while it stands there and a figure in it or in its worked example changed. Whatever the owner writes by hand in a comment on the pull request, beside a yes or after it, holds it back until a new one, thanks apart: tell them so when it happens, and ask again. Your own words there are ordinary comments and no reviews, since GitHub does not say of a review who wrote it. A no the owner wrote by hand stays a no: do not withdraw the decision and write it again.

## Who gives the owner's yes on GitHub

The owner, with their own hand on GitHub, by their word of 24 December 2026.

- **No session writes it:** not the one that builds, not the main chat that coordinates the applications, not after the owner said yes there and not when it is asked to. A press on a card in a conversation tells what the owner wants. It opens none of these.
- **The yes is made ready:** what it opens in plain words, and the link that `check --pr <number>` prints. It opens a new issue on GitHub that is filled in already, and the owner presses the button that creates it. It is opened in a browser, on a phone too: GitHub's own application may leave the title out, and then it opens nothing. Without the link, or with a check from before it, the yes is a comment on the pull request with the line the program printed.
- **It opens what was asked and nothing beside it.** When what was built differs, or the words of the decision changed (the letters at the end of its line are then others), the owner is asked again.
- **What the check stops, and what it does not.** It refuses a yes that came through Claude's connection to GitHub, since GitHub notes that beside it. It cannot see who sits at a browser: a yes made by a session in a browser or a tool that is signed in as the owner, or with a token of theirs, looks like their own hand. So no session does that, not to try it out either, and one that comes upon such a yes says so to the owner at once. The link spares the typing. It guards no more than the comment did.
- **It is asked early:** open the pull request the step will go out with as a draft, and say `decide` for each at once. Name what the check will find in its own words, beside the plain ones: `drop table parts`, the number of the rule, `hadi-gate` for a change to the check. It has not printed them yet. The yes counts on that pull request alone, and later commits do not undo it. Where the plan or the tasks are merged one by one, the step becomes a piece of its own, with its own pull request, opened now. When the plan was merged first after all, `decide` is said again and needs a new yes. Until the yes is there the check waits: that holds up the merge and not the building. `merge` refuses a draft: mark it ready first.
- **A step taken outside a merge,** such as deleting a project at the host, waits for it too: `check --pr <number>`. Of what is done outside a merge only a cost may go by a yes in the conversation.

## The gates are kept by a program

What is only written can be forgotten on a busy day. `hadi-gate` stands in the application and refuses a merge while the record is short or a gate is open. Put it in with the first batch, or as the first step of work on an application that exists: `node <the Hadi folder>/bin/hadi-gate.mjs init --owner <the GitHub name whose yes counts>`, with `--go-on`, since only the plan and the five wait, `--merge-releases` where a merge goes straight to people, `--main <branch>` where they use another branch than the default one, and `--checks "<names>"` for the application's own checks that must have run on what is merged (`no` where it has none): one that never ran is not green. Where the owner said that one role of the database may read every new table, `--reader <role>`: put the `grant select` in the file that makes the table, below it, and nothing else of the kind passes. All of it: "The gates, checked" in `docs/integration.md` of the package.

From then on every piece of work is opened on the line, and each step is told to the program **when it happens**, never afterwards from memory: it takes the time itself.

| When | Say (`node .github/hadi-gate.mjs …`) |
|---|---|
| A piece begins: a plan, a batch, a repair, a short change. `git fetch` before, commit and push its file at once after: another session may take the same number | `new "<name>" --way new`, `existing`, `page`, `repair` or `short`. A batch says the plan it comes from: `--from L001`. A fault says what brought it: `--fault L002`, or `none` |
| A station begins | `start 3` |
| The card was shown, and the owner is waited for | `ask 6` |
| Stations 1 to 5 end, and the owner said yes to the plan in 6 | `yes 3 --by rule --says "<what was decided>"`, and `yes 6 --by owner --says "<their words>"`, which takes no other. An application that was set up without `--go-on` gets it with the next renewal of its check. Until then 1 to 5 cannot be passed before the card, so they are told one after the other when the yes has come, `--by owner` with its words; `ask 6` is left out, and `pass 6 --note` says why |
| The tasks are saved, and whenever something is added | `checklist`: it writes the sheet that everyone walks, `docs/checks/L002.md` (`sheet.md`). Each column is committed by itself: the plan before `yes 6`, the builder before `pass 7`, the reviewer and the coordinator before `pass 8` |
| The list of tasks of a batch has its yes | `yes 6 …`, after the tasks are committed. It names what is missing: a task without "Done when", "Test", feature, or a "Checked by" that says ok, a feature that no task builds (`--later P004` when it is not in this batch), more than one batch (`--batch 2`). When the list changes, ask and say it again |
| A task is built and reviewed | `task T006`, one at a time, each with its own change, after those it waits for. Where a merge goes straight to people it also says what keeps it out of sight, `--hidden "behind the switch …"`, or the batch is merged once, whole |
| A part was not chosen | `skip 4 --why "<their choice>"` |
| Stations 6 to 10 end | `pass 7 --note "<what was seen>"`; the release names the version to go back to: `pass 9 --back v1.4 --note "…"` |
| Something sends the work back | `start 3 --why "<what was missed>"`. A way back is no shame: hidden, it teaches nothing |
| One of the five that wait | `decide delete "<what, how many, which copy>"`, or `noway`, `permission`, `cost`, `calculation`, `rule` (one that is no calculation). For a cost and a calculation then `agree`, unless the owner answered on this very pull request. Badly worded, or refused in the conversation: `withdraw L002-D1 --why "…"`, then a new one |

- **The program prints one line for each decision,** and one comment may hold them all. What it finds by itself has to be named in the decision in its own words: a yes covers what it names and nothing more.
- **It sees what is written, not whether it is true.** It finds data deleted and permissions changed in `.sql` files, an agreed rule that reads differently, and a change to itself. The rest of the five is for you to say.
- **It says what it finds odd,** and does not refuse it, since nobody can put it right honestly afterwards: code committed while no station was open for it, stations and tasks told within a minute. Read those notes, and put them in the report. A time that was told afterwards is left out of the measure.
- **It speaks on every push** to any branch, red for what is wrong already: code while no piece is open for building, a log written over. `init --stop` adds a stop before the first file of code in Claude Code. It is a reminder and no lock.
- A version that is broken: `back <the version before>` on a branch from the main version, then `check` and merge (`release.md`). When checks did not run and people are held up, `merge <number> --unchecked "<what is broken>"`: for going back alone.
- Before a merge: `check --pr <number>`. To merge: `merge <number>`, and no other way, unless the repository's own rules hold the main version.
- Never write in `docs/line/` by hand, and never close a gate to make the check green.

## A piece finishes on the rules of Hadi it began with

A change to the method does not stop work that is under way: each piece has a line of its own in `docs/hadi.md` with the commit of Hadi it was opened with, who carries it on reads the pages as they were there (`git show <commit>:<path>` in a full copy of the Hadi repository; where none is noted, the last commit before the piece was opened), and the next piece takes the new ones. Two things reach an open piece all the same: a hole that loses data, shows a wrong figure or lets in who may not, and a word of the owner that is meant for the work under way.
