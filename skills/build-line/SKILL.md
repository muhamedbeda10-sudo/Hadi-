---
name: "build-line"
description: "Build an agreed plan as small releases on a line: plan, build, try, one reading, release, then the next by itself. Use for ابدأ التنفيذ, قسم الشغل, كمل لوحدك, نفذ المهام, اعرف سبب العطل, or carrying on work from an earlier conversation."
---

# The line

Give a whole plan to be built at once and the details are guessed. Cut into small releases, each useful by itself, it can run from the first to the last without anyone standing over it. This skill is steps 3 to 5 of the `hadi` skill for large work. It needs what came before: the features agreed in `docs/product.md`, the pages in `docs/design.md`, the rules and decisions in `docs/system.md`.

A **release** is what people receive: the smallest thing that is useful by itself, one page or a part of one. A **task** is one problem inside it. A release is one branch, one draft pull request and one reading, and goes out as soon as it is ready: the next one never waits in it. In one application two were gathered into one, and every fault in either held up both. The small asks that come meanwhile go out beside it, together: "What goes out together" in `release.md` of `hadi`.

A small change needs no task file. Write one when the work takes more than one sitting, or when another conversation will carry it on.

## 1. Cut the work

- One task, one problem, one part of the system where possible. When a task grows a second problem, cut it in two.
- Before writing a task look in the list: if the same problem was planned or solved, say what is different.
- Order by what depends on what: the data, then the rules, then the screens. The riskiest first among equals.
- **The first task of a new application is a thin whole:** one page that reads one row, the database, the automatic checks, in the folders of `docs/system.md`, and its release to the place for trying. Everything after it grows on something that runs, and the settings of the server come one at a time instead of all on the last day.
- **A new setting, key or address** is the first task of the release that needs it, tried and read before the build ("The settings of the release" in `release.md` of `hadi`).
- The core first: the good path, the refusals, and the protections of `docs/system.md`. Reports and comforts come after.

Each task is a file, `docs/tasks/T001-short-name.md`, and a line in `docs/tasks/README.md`: number, name, state, what it waits for. Numbers are never used twice. Whoever opens the list knows where the work stands.

```md
# T006 · Issue a part to the line
State: ready. After: T002, T004. Feature: P004. Rules: R003, R007. Release: 2.

## What
## Why now
## How
Data, rules, action, screen: what changes in each. A change to the tables changes the drawing in `docs/system.md`.
## Calls
Only when something outside calls it: the address, what is sent, what comes back, each refusal, who may.
## Done when
- A fourth open issue is refused, and the person is told why.
## Test
- The rule at its edge: the test `three pass, a fourth is refused`. The words the person sees: the browser test `refused issue`.
## Checked by
ok: a conversation that did not write it, date. (Or: must change, and what.)
## Questions
None. (Or: the question, the recommended answer, the answer and its date.)
## Built
Only what differs from the plan, and why.
```

"Done when" is written so that anyone can see it true or false, the refusals too. Before writing it go through the table in `reader.md` of `hadi` (limits, twice, nobody, old rows, every place it appears): what is not thought of here is found by the reader, a round later. "Test" names for each of its lines the test that shows it, or what is tried by hand and why no test can. "Checked by" says who read the task before the yes and did not write it, with "ok" first; empty, "nobody" and "must change" are no check. Together the tasks of a feature cover every line of its "done when" in `docs/product.md`: check it both ways.

**Ask before the first task, not in the middle of the third.** Write the plan of every task, go through each by `questions.md` of the `hadi` skill (who, how much, not as usual, refused, afterwards), and answer it; what only the owner knows is gathered, each with your recommended answer. Nothing goes to them yet. Then a reader who wrote none of it reads the plan of the system and the list together: does each line of the product page land in a task, does each rule, does each row of the reference land where it says, does each rule the person gave stand in the files and does no file say the opposite, can each "Done when" be seen true or false, what is missing. They also look for what no task has: an ask of the person; a place the thing appears in (the list in `reader.md`); a function of something that is built again, or what hung on something that is switched off; a view (a tab, a dialog, the phone) without its picture; the drawing of the data as it will be. What they find is put right first. Then one card in the form of `owner.md` of `hadi`: the drawing, what is hard to undo or costs money at the top, and the questions. Its answers go into the tasks, and into `docs/system.md` when they are rules. It gets **one yes for the plan and the list together,** which opens none of the five: each of those has its own. Save the plans by themselves, before any code. Where the application has `hadi-gate` the plans are committed first and `plan` is said to them (`gates.md`).

## 2. The states

| State | Means |
|---|---|
| Planned | Written |
| Waiting | A question, or a task before it, is open |
| Ready | No open question, the tasks before it are done, and every rule and decision it uses is agreed |
| Working | Being built now. One at a time in each conversation |
| Done | It was seen running by its "Done when", its own checks are green, and it is committed. What is left stands in the list |

Only a ready task is started.

**Who plans does not build.** A release is built in a new conversation. It opens this page whole before anything else, then the list and the first task, and starts from the files alone. What it cannot find there is missing from the plan, and goes back as a question.

## 3. One release through the line

1. **Refresh,** for each task. Read it, the rules it names, and the code as it is now. If the plan is older than the last change near it, or tasks were done out of their order, look for what moved: the code, a rule, a task before it. Correct the task before building. Skip only when it was written just now.
2. **Build** from the bottom up: the database, the store, the rules, the action, the screen. Each rule gets a test from its worked example with the exact result, the refusal too. Each worked example of a reference is a test too (`reference.md` of `hadi`). A change that makes a rule or decision untrue changes `docs/system.md` with it.
3. **Prove.** The checks of what was touched, then run it and do the task as each kind of person. Passing tests are not the same as working. No test is skipped or loosened to get through. Then the task is committed, and the next one begins. Nobody reviews a task by itself.
4. **When the last task of the release is in,** try the whole of it on the temporary version (`release.md` of `hadi`), and measure its pages (`checklist.md`).
5. **One reading of the whole release** by `reader.md` of `hadi`, by someone who built none of it. Then one repair of what does harm, read again only where it touches a calculation, saved data or a permission. **80 to 90 percent is good to go:** remarks that are left do not hold it; an open row of the reference is no such remark.
6. **Finish.** Mark the pull request ready, wait for the full round of the checks to be green (`tests-run.md`), and release it by `release.md`. When the round is red read why, repair, and send again. Mark the tasks done in the list, take the branch away, and start the next release from the fresh main version.

### Releases side by side

Releases that do not hang together do not wait for each other: building one goes on while the other is read or released.

- **What may run at the same time:** what touches other files, other tables and other rules. Write down for each what it touches **before** starting, and compare. What two of them need (the menu, the words, a shared function, a change to one table) goes out first, as a small release of its own. When in doubt, one after the other: a clash costs more than the wait.
- **Each has its own** branch, conversation, version to try and reader. The numbers of asks, rules and tasks are given out before they separate, and where two wrote in one paper the rows of both stay. Small tasks go to one builder, one after the other: in a trial three took as long, at over four times the use. Large ones were not measured.
- **Changes to the database have one order.** One release at a time adds one, and the next takes the fresh main version before it adds its own.
- **The releases go out one after the other** (`release.md` of `hadi`): each takes in the main version when its turn has come, and the full round runs on what comes out of that. What is read again: "After the answer" in `reader.md`.
- **No more than can be read.** Two or three to begin with (advice, not measured).

**What is never cut to be faster:** the trial of the very version that goes out, the reader who did not build it, the full round of the checks, the way back, and the five that wait for a yes.

Where each merge goes straight to the people who use it, half a page is never merged: it waits on its branch or stays behind a switch.

## 4. The line runs by itself

After the list is agreed, go from one task to the next without asking. When the work meets something the answers do not cover, and it is one of the five, or a look that was not on the card, write it as a question on that task with your recommendation, mark the task waiting, ask (`gates.md` of `hadi`), and take the next ready one. All else is yours, marked "assumed" under "Built" and said in the report.

A remark from the person while it runs is taken in without stopping: into the task at hand when it is about that, otherwise as a new line in the list. Say which.

Stop and ask only when:

- the work shows that an agreed rule, calculation or permission must change;
- the step deletes data, has no way back, costs money, or makes a page or a look that was not on the card;
- the same check failed three times and the cause is not known;
- nothing is ready.

When stopping say what was found, what you recommend, and what goes on meanwhile. The state is always in the files, never only in the conversation, so that a new one carries on from the list.

## 5. The tests

**What must be seen is written before anything is seen,** as tests, together with the list of tasks. Every main task is a browser test from opening to saving, each step with what must be seen, and with it what goes wrong: a wrong value, no permission, pressed twice, two people at once, the other system silent, and that the balance after is what the sum says. Every numbered case of a file the owner gave is a test under its number. They make their own rows on every run, and they are the proof: nobody writes down beside them what was seen.

`docs/tests.md` holds only what they cannot: what they need (an account for each kind of person, the tools; in a public repository only the kinds, and where the rest is kept), and the few steps that somebody has to walk by hand, such as a printer or a scanner, each with what must be seen.

**Did the tests of the database run?** Many are left out by themselves where no database is there, and the run is green all the same. Look at how many ran and how many were skipped, on GitHub too. Skipped is not passed. Nothing of it is run in the real place.

**Which checks run, and when:** `tests-run.md`.

## 6. A fault, and what the line learns

`fault.md`: the symptom first, the cause shown, a test that failed before; and after each fault, each finding of a review that could come back and each correction from the person, the one thing that would have caught it.

## Report

In short Egyptian Arabic: releases out and tasks done out of all, what was left as remarks, what was not run, what waits for an answer with your recommendation, and what the line learned.
