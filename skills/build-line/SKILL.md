---
name: "build-line"
description: "Build an agreed plan as small releases on a line: plan, build, try, one reading, release, then the next by itself. Use for ابدأ التنفيذ, قسم الشغل, كمل لوحدك, نفذ المهام, اعرف سبب العطل, or carrying on work from an earlier conversation."
---

# The line

Cut into small releases, each useful by itself, an agreed plan can run from the first to the last without anyone standing over it. This is steps 3 to 5 of the `hadi` skill for large work. It needs the features agreed in `docs/product.md`, the pages in `docs/design.md`, the rules and decisions in `docs/system.md`, or a plan that came ready, which is written there first (end of part 1).

A **release** is the smallest thing people can use by itself, one page or a part of one: one branch, one draft pull request, one reading. It goes out as soon as it is ready, and the next never waits in it. A **task** is one problem inside it. The small asks that come meanwhile go out beside it: `together.md` of `hadi`.

## 1. Cut the work

- One task, one problem, one part of the system where possible. Look first whether the same problem was planned or solved.
- Order by what depends on what: the data, the rules, the screens. The riskiest first among equals. The core first (the good path, the refusals, the protections of `docs/system.md`); reports and comforts after.
- **The first task of a new application is a thin whole:** one page that reads one row, the database, the automatic checks, in the folders of `docs/system.md`, and its release to the place for trying.
- **A new setting, key or address** is the first task of the release that needs it ("The settings of the release" in `release.md`).

The plan is one page, `docs/tasks/README.md`: the list, and under it a few lines for each task that is not done yet. Numbers are never used twice. A task that is done keeps its row and loses its lines. An application that has a file for each task keeps those, and writes its next plan so.

```md
Planned by: Fable. Read by: Opus, <which conversation>.

| No. | Task | Release | State | After | Feature, rules |
|---|---|---|---|---|---|
| T006 | Issue a part to the line | 2 | ready | T002, T004 | P004, R003, R007 |

## T006 · Issue a part to the line
How: what changes in the data, the rules, the action and the screen; for a call from outside its address, each refusal and who may.
Done when:
- A fourth open issue is refused, and the person is told why. Tests: `three pass, a fourth is refused`, and in the browser `refused issue`.
Question: none. (Or: the question, the recommended answer, the answer and its date.)
```

Where Fable could not be had, its first line says so ("Which model" in `SKILL.md` of `hadi`). Under the list a line for each release names the model that builds it, and why, by the table there: `Release 2: Opus, a limit changes. Release 3: Sonnet at high effort, a page whose plan is ready.`

"Done when" can be seen true or false by anyone, the refusals too, and each of its lines names the test that shows it, or what is tried by hand and why no test can. Go through the table in `reader.md` of `hadi` before writing it: what is not thought of here is found by the reader, a round later. Together the tasks of a feature cover every line of its "done when" in `docs/product.md`.

**Ask before the first task, not in the middle of the third.** Go through every task by `questions.md` of `hadi`. Then a reader who wrote none of it reads the plan of the system and the list together: does each line of the product page, each rule and each row of the reference land in a task; does each rule the person gave stand in the files, and does no file say the opposite; what has no task: an ask, a place the thing appears in, a function of something that is built again, what hung on something that is switched off, a view without its picture? What they find is put right first. Then one card (`owner.md` of `hadi`). It gets **one yes for the plan and the list together,** and for each of the five that stands on the card as a line (`gates.md` of `hadi`). The plan is committed by itself, before any code, with who wrote it and who read it in its first line. After the yes it is merged into the main version by itself, papers only, so that every release starts from a main version that holds it:

- **What is agreed and not built yet says so,** in its line in `docs/hadi.md` ("Decisions"), `docs/system.md`, `docs/product.md` and `docs/design.md`: `agreed, not in use before release 2`. The line it will replace stays in force until then, and the release that builds it changes both; the two side by side are no contradiction. Until that release no repair brings the application to the new line, and no reader misses it.
- **It is a pull request of its own,** with nothing in it but papers and the yes under "Decisions". Its proof is the four lines of `small.md` of `hadi`: for the tests what GitHub ran on it, or `papers only` where nothing runs, for the reader the one who read the plan, for the asks `none done yet: the plan of A001 to A004`, and for what was agreed before `nothing in use changes; new to people: nothing`. Finish lines and the trial belong to the releases. Where a merge deploys, it takes its turn like a release, in a quiet hour if that stops the application for a moment.

**Taking down a plan that came ready** ("A plan that comes ready" in `SKILL.md` of `hadi`). It has its yes, so there is no card and no reading before the first task. The conversation that builds its first release does this first, on Opus:

- The first line of the list: `Planned by: the main chat, on <model>, came <day, time>, allowed by the owner. Cut into tasks by: Opus.` In a list that exists it names its own tasks (`T006 to T012`), and the numbers of releases and tasks go on from the last.
- Each part of the plan keeps its number, or gets one, and lands in a task with its "Done when" and its tests; one part may be several tasks. Its features go to `docs/product.md`, its pages to `docs/design.md`, its rules to `docs/system.md`, the asks to `docs/asks.md`, the yes under "Decisions", each with the mark of what is not in use yet. Something done once, such as a delete, is a task and an ask, and no feature. A file that is missing is begun with what the plan holds. The row of an ask says `later: release 3, T004` until its pull request is there. Then go through the tasks by `questions.md` of `hadi`.
- **Nothing is dropped, added or made better on the way.** A part that fits no task, a rule that is open and what the code contradicts go back to the main chat. In a public repository it is written in neutral words, with no real name or figure, and the task of each conversation carries the rest.
- **It is the first commit of the first release and goes out with it.** Its reader has the plan as it came and holds the list against it, part by part. The next releases start when it is in the main version. Where that release is held up, these papers go out alone, as those of a plan made here, once a reader has held them against the plan.

## 2. The states

Planned; **waiting** (a question, or a task before it, is open); **ready** (no open question, the tasks before it are done, every rule and decision it uses is agreed, or asked for by the owner in their own words, or needed by the agreed plan and settled by `gates.md`, marked "assumed": a change to one that is in use stands in a release of its own, and a task of a later release that needs it waits until it is merged); working, one at a time in each conversation; **done** (seen running by its "Done when", its own checks green, committed). Only a ready task is started.

**Who plans does not build.** The plan is written on Fable and a release is built on Opus, or on Sonnet where the list says so ("Which model" in `SKILL.md` of `hadi`), in a new conversation, which opens this page whole, then the list and the first task, and starts from the files alone. **The plan reaches it through the repository and nothing else:** its task names the commit of the main version that holds the plan, the release, and the model (a plan that came ready apart: the task of its first release holds the plan itself, and each later one carries it too, for the reader). That commit shows where the plan came in; the release starts from the main version as it is now. A release of Opus's kind is never built on Sonnet: where Opus cannot be had, or nobody answers, it waits, and stands first in each answer. What the builder cannot find in the files goes back as a question to who planned (the main chat, for a plan that came from there), and not to the owner. With no answer the same day it is decided by "The line runs by itself" below and marked "assumed" (never a rule, a figure, a permission, a cost or which rows are deleted, that a plan which came ready leaves open: that part waits, "A plan that comes ready" in `SKILL.md` of `hadi`); what only the owner can say leaves that task waiting and stands in the report.

## 3. One release through the line

1. **Refresh** each task: the rules it names and the code as it is now. Correct the task first when something near it moved since it was written.
2. **Build** from the bottom up: the database, the store, the rules, the action, the screen. Each rule gets a test from its worked example with the exact result, the refusal too. A change that makes a rule or decision untrue changes `docs/system.md` with it.
3. **Prove.** The checks of what was touched, then do the task as each kind of person. No test is skipped or loosened to get through. Commit, and begin the next. Nobody reviews a task by itself.
4. **When the last task is in,** try the whole release on the temporary version (`release.md`), and measure its pages (`checklist.md`).
5. **The whole release is read once,** its parts side by side ("Divided" in `reader.md`), by people who built none of it. Mark the pull request ready at the same moment, so that the full round of the checks runs beside it (`tests-run.md`). While another release is ahead of it, it stays a draft: it is read, and the full round runs on the version that joins what waits ("No queue of finished work" in `together.md` of `hadi`). Wait for all of them, then repair what is faulty, and that alone is read again, until nothing is open ("Until it is right" in `small.md` of `hadi`). A task that a repair did not put right is taken out with what hangs on it where the rest is of use without it, and goes on by itself. What the reader calls later does not hold the release; an open row of the reference is no such remark.
6. **Finish.** The full round is green on the version as it is after the repair, and each of the five in it has what `gates.md` wants before it: release it by `release.md`, mark the tasks done, and start the next release from the fresh main version.

### Releases side by side

- **At the same time** only what touches other files, tables and rules. Write down for each what it touches before starting, and compare. What two need (the menu, a shared function, a change to one table) goes out first, as a small release of its own. In doubt, one after the other. Two or three to begin with. None starts from the branch of another: "Nothing is built on what is not out yet" in `together.md` of `hadi`.
- **Each has its own** branch, conversation, version to try and reader. The numbers of asks, rules and tasks are given out before they separate, and where two wrote in one paper the rows of both stay. Small tasks go to one builder, one after the other: in a trial three took as long, at over four times the use.
- **One release at a time adds a change to the database,** and the next takes the fresh main version before it adds its own.
- **They go out one after the other, and those that are finished and wait go out as one** ("No queue of finished work" in `together.md` of `hadi`): up to three large ones, with one full round, and one that fails is taken out alone. What goes alone is named there. Each takes in the main version when its turn has come. What is read again: "After the answer" in `reader.md`.

**What is never cut to be faster:** the trial of the very version that goes out, the reader who did not build it (what `small.md` of `hadi` names under "Without a reader", apart), the full round of the checks, the way back, and what `gates.md` wants before each of the five. Where each merge goes straight to the people who use it, half a page waits on its branch or behind a switch.

## 4. The line runs by itself

After the plan is agreed, go from task to task without asking. No picture is sent and nothing is asked until the work is finished ("Asked once, at the start" in `gates.md` of `hadi`). A page or a look that was not on the card, or in the plan that came ready, is not built: it is a line in the report, with your recommendation. A task whose answer never came stays waiting, and the report names it with its question. One of the five that the plan turns out to need goes by `gates.md`, without a question. All else is yours, marked "assumed" in the text of the pull request and said in the report. A remark from the person is taken in without stopping: into the task at hand, or as a new line in the list; a new page they ask for gets its own card.

A task is gone round until its "Done when" passes, and what fails again and again goes by "Until it is right" in `small.md` of `hadi`: only what still stands after that is left, and told in one line with what was tried and what you recommend. Stop only when nothing is ready. The state is always in the files, so that a new conversation carries on from the list.

## 5. The tests

**What must be seen is written before anything is seen,** as tests, together with the list of tasks. Every main task is a browser test from opening to saving, each step with what must be seen, and with it what goes wrong: a wrong value, no permission, pressed twice, two people at once, the other system silent, and that the balance after is what the sum says. Every numbered case of a file the owner gave is a test under its number. They make their own rows on every run.

`docs/tests.md` holds only what they cannot: the accounts and tools they need (in a public repository only the kinds, and where the rest is kept), and the few steps that somebody walks by hand, such as a printer or a scanner, each with what must be seen.

**Did the tests of the database run?** Many leave themselves out where no database is there, and the run is green all the same. Look at how many ran and how many were skipped, on GitHub too. Skipped is not passed. Nothing of it is run in the real place.

**Which checks run, and when:** `tests-run.md`. **A fault,** and what the line learns from it: `fault.md`.

## Report

In short Egyptian Arabic, drawn as "Drawn, as far as it can be" in `small.md` of `hadi` has it: releases out and tasks done out of all, what was left as remarks, what was not run, what waits for an answer with your recommendation, and what the line learned. One report for the whole work: whoever finishes the last release that does not wait gathers it from `docs/asks.md`, the list of tasks and the text of every pull request of this work: each ask, also one taken out or put off and why, what waits and its question, what was proposed and not built (written in the text of the pull request when it turns up), what looks different, what was assumed, what was not tried, and each of the five with how to go back.
