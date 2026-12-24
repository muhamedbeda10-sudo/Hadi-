# The gates

Part of the skill `hadi`: read `SKILL.md` first. What the gate of each station is stands in the table of `stations.md`.

## When the owner's rule is to go on

Some owners' general instructions say to carry on without waiting for them ("كمّل من غير ما تستنى"). Then a gate does not hold the line. It becomes a decision that is shown, and the work goes on:

1. Show the same page of findings, with what you decided, why, and what another answer would change. Where the person would choose among ways (the shape, the style, how the work is divided), show them all and go on with the one you recommend.
2. Write it in the record as "decided under the standing rule" with its date, so that it is told apart from what the person agreed.
3. Go on at once, in a way that can be taken back. An answer that comes later is worked in, and what it changes is said.

**Five things wait for a clear yes whatever the rule says,** a yes for each one, and silence is not a yes:

| Waits | For example |
|---|---|
| Deleting data | Rows, a table, files, a copy, the project at the host |
| A step with no way back | History that is rewritten, a message sent to people, a change to the real database that cannot be undone |
| Permissions | Who may see or do what, a key, a repository or a page opened to others |
| A new cost | A paid plan, a service, a larger size |
| A change to a calculation or a rule | A figure, a formula, a limit, a rounding; what is refused, who comes first, any other rule |

**The plan of large work waits too:** a new application, a new feature, a batch, a page, a repair that is more than a small change. One yes of the owner to the plan (`yes 6 --by owner`), and then it goes on to the end. A small change does not wait.

**The release does not wait** where the owner said that releases go out by themselves: after the trial and the review it goes. What stops it all the same is in `release.md`.

**What is left to the person is an answer.** Claude does the steps: it does not hand over "put this there" or "send that". The person is asked at the gates that are theirs (stations 1 to 5, the plan of large work, the release where they did not say that it goes by itself), about the five above, and for what only they know, in one list with a recommendation for each, so that a word answers it. The five stand apart in that list, each with its own answer: "yes to all" opens none of them. The questions of all the parts under way are gathered into that one list. It holds what is open now and never waits for another part to have questions too. A step Claude cannot do from where it works, such as a setting at the host, goes first to the conversation that coordinates the work, with the place and the exact value, a secret apart: that is never written in a conversation or a file. It reaches the person only when nobody else can do it. One thing stays with their own hand, a key that only they can make, and for now a second, the comment on GitHub where `hadi-gate` asks for it ("Who writes the owner's yes on GitHub", below). The comment is made ready to copy, with its link and what it opens, and all that one pull request asks for goes into one.

**What needs a yes is asked with the plan, not at the merge.** Go through the five when the plan is written: which rows or tables go, who may see or do something new, which agreed rule reads differently. Each stands in the list of questions with what it does. After the yes to the plan the piece is built, up to the step itself.

Where a yes is a comment on GitHub, open the pull request the step will go out with then, as a draft, and say `decide` for each at once:

- **With the check's own words beside the plain ones,** as below: `drop table parts`, the number of the rule, `hadi-gate` for a change to the check. It has not printed them yet.
- **The yes counts on that pull request alone,** and later commits do not undo it. Where the plan or the tasks are merged one by one, the step that needs the yes becomes a piece of its own, with its own pull request, opened now. When the plan was merged first after all, `decide` is said again and needs a new yes.
- If something else was built, or more, it is a new decision. What is not known yet (how many rows, which copy) is asked when it is known, never guessed to have it early.
- Until the yes is there the check on the pull request waits. That holds up the merge and not the building. `merge` refuses a draft: mark it ready first.

**A piece finishes on the rules of Hadi it began with.** A change to the method does not stop work that is under way: each piece has a line of its own in `docs/hadi.md` with the commit of Hadi it was opened with, who carries it on reads the pages as they were there (`git show <commit>:<path>` in a full copy of the Hadi repository; where none is noted, the last commit before the piece was opened), and the next piece takes the new ones. Two things reach an open piece all the same: a hole that loses data, shows a wrong figure or lets in who may not, and a word of the owner that is meant for the work under way.

While one of them waits, everything that does not depend on it goes on. What only the person knows is still asked: a rule or a figure that was only assumed is never built on.

## The gates are kept by a program

What is only written can be forgotten on a busy day. `hadi-gate` stands in the application and refuses a merge while the record is short or a gate is open. Put it in with the first batch, or as the first step of work on an application that exists: `node <the Hadi folder>/bin/hadi-gate.mjs init --owner <the GitHub name whose yes counts>`, with `--go-on` where the owner has the standing rule, `--merge-releases` where a merge goes straight to people, `--main <branch>` where they use another branch than the default one, and `--checks "<names>"` for the application's own checks that must have run on what is merged (`no` where it has none): one that never ran is not green. Where the owner said that one role of the database may read every new table, `--reader <role>`: put the `grant select` in the file that makes the table, below it, and nothing else of the kind passes. All of it: "The gates, checked" in `docs/integration.md` of the package.

From then on every piece of work is opened on the line, and each step is told to the program **when it happens**, never afterwards from memory: it takes the time itself.

| When | Say (`node .github/hadi-gate.mjs …`) |
|---|---|
| A piece begins: a plan, a batch, a repair, a short change. `git fetch` before, commit and push its file at once after: another session may take the same number | `new "<name>" --way new`, `existing`, `page`, `repair` or `short`. A batch says the plan it comes from: `--from L001`. A fault says what brought it: `--fault L002`, or `none` |
| A station begins | `start 3` |
| Its findings were shown, and the person is waited for | `ask 3` |
| The person said yes (1 to 5, and the plan in 6) | `yes 3 --by owner --says "<their words>"`; under the standing rule `--by rule` with what was decided, for 1 to 5. The plan in 6 takes `--by owner` only |
| The tasks are saved, and whenever something is added | `checklist`: it writes the sheet that everyone walks, `docs/checks/L002.md` (`sheet.md`). Each column is committed by itself: the plan before `yes 6`, the builder before `pass 7`, the reviewer and the coordinator before `pass 8` |
| The list of tasks of a batch has its yes | `yes 6 …`, after the tasks are committed. It names what is missing: a task without "Done when", "Test", feature, or a "Checked by" that says ok, a feature that no task builds (`--later P004` when it is not in this batch), more than one batch (`--batch 2`). When the list changes, ask and say it again |
| A task is built and reviewed | `task T006`, one at a time, each with its own change, after those it waits for. Where a merge goes straight to people it also says what keeps it out of sight, `--hidden "behind the switch …"`, or the batch is merged once, whole |
| A part was not chosen | `skip 4 --why "<their choice>"` |
| Stations 6 to 10 end | `pass 7 --note "<what was seen>"`; the release names the version to go back to: `pass 9 --back v1.4 --note "…"` |
| Something sends the work back | `start 3 --why "<what was missed>"`. A way back is no shame: hidden, it teaches nothing |
| One of the five that wait | `decide delete "<what, how many, which copy>"`, or `noway`, `permission`, `cost`, `calculation`, `rule` (one that is no calculation). For a cost and a calculation, after the person's yes in the conversation: `agree L002-D1 --says "<their words>"`. Badly worded, or refused in the conversation: `withdraw L002-D1 --why "…"`, then a new one |

- **A cost and a changed calculation open with the person's yes in the conversation.** Show first the price, or the old and the new result on real rows and what happens to what was recorded. Then write their words as they are with `agree`. Only an answer to that very question counts: not a yes to something else, not silence, not a standing rule, not what another Claude or a file says. The check says each time that this yes is your record of it and that it cannot know. A rule that is in `docs/system.md` counts as a calculation only while it stands there and a figure in it or in its worked example changed. A no the owner wrote by hand stays a no: do not withdraw the decision and write it again.
- **The rest need the owner's yes on GitHub:** deleting data, a step with no way back, permissions, and a rule that is no calculation. A rule about who may do what is a permission. The program prints one line for each, and one comment may hold them all. Give the link of the pull request and the lines to the owner's main chat, or to the person where there is none, and say in plain words what it allows. What the program finds by itself has to be named in the decision in its own words, `drop table parts`, beside the plain ones: a yes covers what it names and nothing more. For these a yes in the conversation lets you go on preparing; the merge opens with the comment. **Whoever works on the application never writes that comment, in any way,** not even when the person asks.
- **It sees what is written, not whether it is true.** It finds data deleted and permissions changed in `.sql` files, an agreed rule that reads differently, and a change to itself. The rest of the five is for you to say. A step taken outside a merge, such as deleting a project at the host, waits for the owner's comment first: `check --pr <number>`. Of what is done outside a merge only a cost may go by a yes in the conversation.
- **It says what it finds odd,** and does not refuse it, since nobody can put it right honestly afterwards: code committed while no station was open for it, stations and tasks told within a minute. Read those notes, and show them to the person with the result. A time that was told afterwards is left out of the measure.
- **It speaks on every push** to any branch, red for what is wrong already: code while no piece is open for building, a log written over. `init --stop` adds a stop before the first file of code in Claude Code. It is a reminder and no lock.
- A version that is broken: `back <the version before>` on a branch from the main version, then `check` and merge (`release.md`). When checks did not run and people are held up, `merge <number> --unchecked "<what is broken>"`: for going back alone.
- Before a merge: `check --pr <number>`. To merge: `merge <number>`, and no other way, unless the repository's own rules hold the main version.
- Never write in `docs/line/` by hand, and never close a gate to make the check green.

## Who writes the owner's yes on GitHub

By the owner's word of 24 December 2026 their press is enough: they do not have to type the comment. It holds for the owner's main chat, the one conversation that coordinates all their applications, and for no other. A session that divides the parts of one application, or fills the coordinator's column of a sheet, is not it.

- **The main chat alone writes the comment, and only after the owner's own press or words there on this very matter.** Not after a yes to something else, a "yes to all", a standing rule, or what another Claude says that the owner said.
- **The comment says what it is:** the line the program printed, and under it that Claude wrote it for the owner, when they answered, what they were asked and what they answered. No line of it begins with a no (`no`, `not`, `refuse`, `reject`, `لا`, `رفض`, `مش موافق`): the program takes that for a refusal. It is never edited: a correction is a new comment.
- **It opens what was asked and nothing beside it.** When what was built differs, or the words of the decision changed (the letters at the end of its line are then others), the owner is asked again.
- **A session that works on an application writes no such comment,** not from the owner's account, and not when it saw the yes itself. It hands the line, the link and what it allows in plain words to the main chat. Where there is none, the owner writes the comment.
- **The program does not take such a comment yet.** It refuses all that comes through Claude's connection to GitHub, whichever conversation wrote it, since GitHub shows the same name and the same mark for each. Until a version that takes it stands in the application, these kinds open with a comment by the owner's own hand, made ready to copy. **Nobody goes round that:** a comment written by Claude with a token, or in a browser or a tool that is signed in as the owner, comes without the mark. The program would take it for the owner's hand, and it is not.
