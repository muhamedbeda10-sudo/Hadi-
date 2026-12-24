---
name: "build-line"
description: "Build an agreed plan as small tasks on a line: plan, refresh, build, review, finish, then the next by itself. Use for ابدأ التنفيذ, قسم الشغل, كمل لوحدك, نفذ المهام, اعرف سبب العطل, or carrying on work from an earlier conversation."
---

# The line

Give a whole plan to be built at once and the details are guessed. Cut into small tasks, each with its own end, it can run from the first to the last without anyone standing over it. This skill is stations 6 to 9 of the `hadi` skill for one batch. It needs what came before: the features agreed in `docs/product.md`, the pages in `docs/design.md`, the rules and decisions in `docs/system.md`.

A **batch** is what people receive: one to three pages that are useful together. A **task** is one problem inside it.

A single clear change goes by the short way of `hadi` and needs no task file. Write one when the work takes more than one sitting, or when another conversation will carry it on.

## 1. Cut the batch

- One task, one problem, one part of the system where possible. When a task grows a second problem, cut it in two.
- Before writing a task look in the list: if the same problem was planned or solved, say what is different.
- Order by what depends on what: the data, then the rules, then the screens. The riskiest first among equals.
- **The first task of a new application is a thin whole:** one page that reads one row, the database, the automatic checks, in the folders of `docs/system.md`, and its release to the place for trying. Everything after it grows on something that runs, and the settings of the server come one at a time instead of all on the last day.
- **A batch that brings a new setting, key or address** has the look at them as its first task (`release.md` of `hadi`).
- The core first: the good path, the refusals, and the protections of `docs/system.md`. Reports and comforts come after.

Each task is a file, `docs/tasks/T001-short-name.md`, and a line in `docs/tasks/README.md`: number, name, state, what it waits for. Numbers are never used twice. Whoever opens the list knows where the work stands.

```md
# T006 · Issue a part to the line
State: ready. After: T002, T004. Feature: P004. Rules: R003, R007. Batch: 2.

## What
## Why now
## How
Data, rules, action, screen: what changes in each. A change to the tables changes the drawing in `docs/system.md`.
## Calls
Only when something outside calls it: the address, what is sent, what comes back, each refusal, who may.
## Done when
- A fourth open issue is refused, and the person is told why.
## Test
- The rule at its edge: the test `three pass, a fourth is refused`. The words the person sees: row 4 of `docs/tests.md`.
## Checked by
ok: a conversation that did not write it, date. (Or: must change, and what.)
## Questions
None. (Or: the question, the recommended answer, the answer and its date.)
## Built
What was made, what differs from the plan and why, what was run.
## Review
What was found, what was done about it.
```

"Done when" is written so that anyone can see it true or false, the refusals too. Before writing it go through the table in `reader.md` of `hadi` (limits, twice, nobody, old rows, every place it appears): what is not thought of here is found by the review, a round later. "Test" says for each of its lines what shows it: the name of a test, or the row of `docs/tests.md` that someone walks. "Checked by" says who read the task before the yes and did not write it, with "ok" first; empty, "nobody" and "must change" are no check. Together the tasks of a feature cover every line of its "done when" in `docs/product.md`: check it both ways.

**Ask before the first task, not in the middle of the third.** Write the plan of every task in the batch, go through each by `questions.md` of the `hadi` skill (who, how much, not as usual, refused, afterwards), and gather what is open, each with your recommended answer. Nothing goes to the person yet. Then a reader who wrote none of it reads the plan of the system and the list together: does each line of the product page land in a task, does each rule, does each row of the reference land where it says, does each rule the person gave stand in the files and does no file say the opposite, can each "Done when" be seen true or false, what is missing. What they find is put right first. Then the checklist (`checklist.md` of `hadi`) gets its rows and its column "In the plan": every ask of the person has a row, every connected place a task or a reason, and every page and view of the batch a picture by its name. Then one message in the form of `owner.md` of `hadi`: the drawing, the plan with the list, what is hard to undo or costs money at the top, and the questions. Its answers go into the tasks, and into `docs/system.md` when they are rules. It gets **one yes for the plan and the list together,** which opens none of the five that wait: each of those is asked about by itself. Save the plans by themselves, before any code. The sheet before the release and the three lines after it: `owner.md` too. Where the application has `hadi-gate` the plans are committed first and `yes 6` is said to them: it is refused while there are none, or while one has no "Done when", no "Test", no "Checked by" that says ok, or no feature, or while a feature of the product page is in no task and was not put off.

## 2. The states

| State | Means |
|---|---|
| Planned | Written |
| Waiting | A question, or a task before it, is open |
| Ready | No open question, the tasks before it are done, and every rule and decision it uses is agreed |
| Working | Being built now. One at a time in each conversation |
| Done | It was seen running by its "Done when", the checks are green, it is good to 80 or 90 percent, what is left stands in the list, and it is merged |

Only a ready task is started.

**Who plans does not build.** A batch is built in a new conversation. It opens this page whole before anything else, then the list and the first task, and starts from the files alone. What it cannot find there is missing from the plan, and goes back as a question.

## 3. One task through the line

1. **Refresh.** Read the task, the rules it names, and the code as it is now. If the plan is older than the last change near it, or tasks were done out of their order, look for what moved: the code, a rule, a task before it. Correct the task before building. Skip only when it was written just now.
2. **Build** from the bottom up: the database, the store, the rules, the action, the screen. Each rule gets a test from its worked example with the exact result, the refusal too. Where the work is held to a reference, its row is filled (`reference.md` of `hadi`). A change that makes a rule or decision untrue changes `docs/system.md` with it.
3. **Prove.** The application's own checks, then run it and do the task as each kind of person. Passing tests are not the same as working. No test is skipped or loosened to get through.
4. **Review** with fresh eyes, by `reader.md` of `hadi`, even when every test passed: who builds looks at making it run, who reviews looks at how it breaks. The reader gets the person's request, the task and the version of the code, with the person's earlier remarks on the same thing, the functions of the old program and the reference where there is one, and never the builder's explanation. A figure is worked out again from the reference, or from the rule and its example, before the code is read. They write their own verdict under "Review", with who they are. **Where a calculation, saved data, permissions or an import is touched the builder does not sign "Review".** Nor where the merge goes straight to the people. In other tasks the builder may, and says so; someone who built none of it reviews the batch before it is released. Check too that no layer was jumped, no part writes another's tables, and names say what things are. Repair what matters. **80 to 90 percent is good to go:** when the work was seen running and the checks are green, remarks that are left do not hold the task; an open row of the reference is no such remark. Each becomes a line in the list with what it does to the work, and the person sees them when the batch is handed over.
5. **Finish.** One branch for each task, one clear change. Wait for the automatic checks on the repository to be green; when one is red read why, repair and send again. Then merge by the person's standing rule (where the merge is the release, by the road in `release.md` of `hadi`) and take the branch away. Where the application has `hadi-gate` (`gates.md` of `hadi`): commit the code, write the task done with its "Built" and "Review", say `task T006`, commit that, and merge with `merge <number>`. When the code changes after that, review it and say `task T006` again. Each task is told by itself when it is done, with the change that is its own: two tasks told with one change are refused, and so is `pass 6` while a task of the batch was not told. A repair or a page is merged after `pass 8`, with all its tasks together. When the last task of the batch is in, `pass 6`, then stations 7 and 8 for the batch as a whole; the next batch does not pass before that. Mark the task done, bring the list up to date, and start the next from the fresh main version.

### Parts side by side

Parts that do not hang together do not wait for each other: not for the build of the other, not for its review, not for an answer it needs. Building one goes on while the other is released.

- **What may run at the same time:** parts that touch other files, other tables and other rules, and of which none waits for the other. Write down for each what it touches **before** starting, and compare. What two of them need (the menu, the words, a shared function, a change to one table) is done first, as a small part of its own, and merged. When in doubt, one after the other: a clash costs more than the wait.
- **Each part is a piece of its own,** with its branch, its conversation, its version to try and its reviewer who did not build it. Where the application has `hadi-gate`: `new` for each from the same plan, `git fetch` before and a push at once after, since they take numbers side by side. A part is merged once, whole, after `pass 8`: one that was merged in pieces and is not closed holds up all the others. Tasks inside one batch may be built side by side too, but they are told one by one, each with its own change, and `task` is said only after the branch took in the one told before. For small tasks several builders do not pay: in a trial five of them took three builders as long as one, with over four times the use. They go to one builder, one after the other. Large ones were not measured. The papers that all of them write in (`docs/tests.md`, `docs/reference.md`, the lists) may clash: keep the rows of both sides. So that no two rows carry one number, the numbers of asks, rules and tasks are given out before the parts separate, and later ones by the conversation that coordinates.
- **Changes to the database have one order.** One part at a time adds one, and the next takes the fresh main version before it adds its own. Only that change waits: the rest of the part is built meanwhile.
- **Review does not wait for the end.** It starts on a part as soon as that part was tried, while the next is being built. The automatic checks and the trial of the same version may run at the same time.
- **Each part that is ready is released by itself,** and does not wait for the others. The releases go one after the other (`release.md` of `hadi`): each first takes in the main version as it is by then, and **what comes out of that is the version that goes out**. So the checks run on it, and Claude tries on it what the person asked for and every page and figure the other part could reach. Where the other part changed something this one uses, its reviewer looks at both together before the release: `start 8 --piece L003 --why "…"`, then `pass 8 --piece L003 --note "…"`, L003 being the one reviewed last. A part whose trial is still to come takes in the main version first and is tried once.
- **No more parts than can be reviewed.** Two or three to begin with (advice, not measured). Parts that wait for a reviewer are not faster.

**What is never cut to be faster:** the trial of the very version that goes out, the reviewer who did not build it, the checks, and the five that wait for a yes. A small change is faster by the short way of `hadi`, which has all of them.

Where each merge goes straight to the people who use it, a task that is not useful by itself stays behind a switch, or the batch has a branch of its own that is merged once. Nobody meets half a page.

## 4. The line runs by itself

After the list is agreed, go from one task to the next without asking. When the work meets something the answers do not cover, and it touches what people see, a rule or the data, write it as a question on that task with your recommendation, mark the task waiting, tell the person, and take the next ready one. A small thing that can be undone is yours, marked "assumed" under "Built".

A remark from the person while it runs is taken in without stopping: into the task at hand when it is about that, otherwise as a new line in the list. Say which.

Stop and ask only when:

- the work shows that an agreed rule, calculation or permission must change;
- the step deletes data, has no way back, costs money, or reaches outside the plan;
- the same check failed three times and the cause is not known;
- nothing is ready.

When stopping say what was found, what you recommend, and what goes on meanwhile. The state is always in the files, never only in the conversation, so that a new one carries on from the list.

## 5. The test sheet

For each batch write `docs/tests.md` **together with the list of tasks, before the yes:** what must be seen is written before anything is seen. Every numbered case of a file the owner gave is a row, with its number; a case that is left out says why. It starts with what is needed: the address, an account for each kind of person (in a public repository only the kinds, and where the rest is kept), the tools, the rows it uses, made new on every run. Then every main task as steps, each with what must be seen; a step that waits says for how long at most. Put in what goes wrong as well as what goes right: a wrong value, no permission, pressed twice, two people at once, the other system silent, and that the balance after is what the sum says. Run all of it yourself on the place for trying, and write what was seen beside what was expected, with the date and the version. **Did the tests of the database run?** Many are left out by themselves where no database is there, and the run is green all the same. Look at how many ran and how many were skipped, on the repository's own checks too, and write both numbers. Skipped is not passed. The person may walk the same sheet by hand. Nothing of it is run in the real place.

**When tests run.** Nothing is left out; the same thing is not done twice.

- While building, the tests of what was touched. The whole once, on the version that is handed over. After a failure only what failed, then the whole once.
- **All that the repository runs can be run here,** the browser tests too, and is run before the push. A browser test that ran only there once cost a new application six red runs, one after the other.
- What passed on a version stands for that very version: the reader and the release look at the result and do not run it again. A new commit, also one that only joins the main version, is a new version; the one exception is the merge below.
- On GitHub the workflow may be built so that a run which finds that its very commit passed already on a push, with no other run of it that failed or still goes on, ends green by itself and says so. It does not end "skipped": `merge` takes that for a check that never ran. A pull request tests a joined version and always runs, and so does a run started again by hand. When the question fails, everything runs.
- **After a merge the same files are not tested again.** `bin/hadi-tested.mjs` is copied into the application's `.github/`. In each job that tests the main version it is the first step after the checkout, with an `id`: `node .github/hadi-tested.mjs "<check>" "<another check>"`, each name as GitHub shows it, with `GH_TOKEN` and leave to read contents, checks and pull requests. Every later step has `if: steps.<id>.outputs.passed != 'yes'`, so the job ends green and is not skipped. It says yes only when the pull request held all of the main version, the merge changed no file of it, and each named check passed there. Everything runs when the main version had moved on, the pull request was first made against another branch, a run was started by hand, or no answer came.
  - The job has to do the same on a pull request as on the main version. The version that goes out is still built there, with the real place's settings.
  - Take the main version in before the review: then what was read and tried is what goes out, and nothing runs twice.
  - It was tried against a stand-in, not yet in a workflow on GitHub. At the first merge see that the tests ran on the pull request, and that the files are the same: `git diff --quiet <merge> <head of the pull request>`.
- Checks that do not need each other run at the same time.

## 6. A fault

1. **Take the symptom, not the diagnosis:** what was seen, by whom, when, a picture, the message as it is. "Stock is sometimes under zero" is enough; a guess at the cause leads the search astray.
2. **Make it happen again.** Then look for the cause, and say how you know.
3. **Say what it touched:** which records are wrong already. Repairing them is a step of its own, with a yes.
4. **Repair the cause.** Where the application has `hadi-gate`, open the piece with `--fault` and the piece it came with, and `--seen` with the day: that is how the faults after a release are counted. When there is more than one real way, show them with what each costs, and recommend one. If the floor is stopped, go back to the version before first (`release.md` of `hadi`), and a quick repair may follow; write the task for the real one at once.
5. **A test that failed before and passes now.** Then try the case itself: a test can be wrong too.
6. **Learn,** as below.

## 7. The line learns

After each fault, each finding of a review that could come back, and each correction from the person, ask: what would have caught this?

| It belongs to | It becomes |
|---|---|
| This piece of code | A test |
| A pattern that a program can see | An automatic check. Plant the fault once and see the check catch it, then take the fault out |
| This application | A rule in `docs/system.md`, or a line in the application's `CLAUDE.md` |
| A way of working that is told again and again here | A skill of the application's own, below |
| Every application | A line under "For Hadi itself" in `docs/hadi.md`, brought to Hadi with the next release. A fault the others may have too becomes a row of `faults.md` there, and each looks for it once |

One line each. A rule that never caught anything for a long time is proposed for removal, so that the list stays read.

**A skill of the application's own.** When the same explanation is given a third time (how a report is added here, how a file of a supplier is read), write it once: `.claude/skills/<name>/SKILL.md` in the application, so that everyone who works on it has it. It holds a name, one line that says when to use it (that line decides whether it is found), the strict rules, the steps in order, the template of what comes out, and what done and not done look like. Look first whether one exists: it is made better rather than doubled. What serves every application belongs to Hadi. A skill is never finished: what a task taught goes into it before the next one starts.

## Report

In short Egyptian Arabic: tasks done out of all, what was left in them as remarks, what was run and what it showed, what was not run, what waits for an answer with your recommendation, and what the line learned.
