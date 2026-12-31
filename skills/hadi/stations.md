# Large work: the stations inside the five steps

Part of the skill `hadi`: read `SKILL.md` first. Not for a plan that came ready from the main chat ("A plan that comes ready" there). The order of the thinking; nobody writes down when a station begins or ends.

| Step | Station | Goes out | It is closed when |
|---|---|---|---|
| 2 Understood | 1 The idea | The problem, who has it, the working day, how success is measured | It is written in the words of who has the pain |
| | 2 The scope | `docs/product.md`: in now, later, not at all, each feature with its "done when", and the first piece that is useful by itself | Each line can be seen true or false |
| | 3 The ground | Things and their states, every figure and rule with a worked example, who may do what, where data comes from, the first drawing of the data | Each rule was walked with real numbers |
| | 4 The flow | `docs/design.md`: how the work is divided, the pages, the story of each, what is left out, the shape and the style | Two or three ways were drawn, and one is recommended |
| | 5 The model | The main pages in that style, on a desk and a phone | Every page and view has its picture |
| | 6 The build, its plan | The plan of the system, the list of tasks | Someone who wrote neither read both. **Then the card, and the owner's yes** |
| 3 Built, tried | 6 The build, 7 The tests | Small releases, each whole from entry to result; the trial, the pictures and the measures | No failure that the release made |
| 4 Read by another | 8 The review | One answer for the whole release | No harm and no fault left open (`reader.md`) |
| 5 Released | 9 The release, 10 The remarks | In use, with a version to go back to; the next list | It runs; each remark has an answer |

Steps 3 to 5 are walked for each release.

**Stations 1 to 5 stop for nobody.** Each is worked out to its end, with what you assumed marked so. The owner is asked once, when all is ready, with the card of `owner.md`. What the answer changes is worked back into its station.

**Nothing is built on what you only assumed when it is a rule, a figure, a permission or a cost, before the card has its yes.** In a new application they all are, so each stands on that card as a line of its own, with its example. The yes to the card agrees to them. A permission, a cost and a change to what is in use already, a first limit on it too, are of the five: `gates.md` says what has to be there before each. What the agreed plan turns out to need after the card goes by that page too.

## How to think

1. **From the work to the code, never back.** What is it for and who has the pain; how the work goes; what the system must hold for that; the technical choices; the code last. A step with no answer in the one before it goes back to get it.
2. **Think of the worst day first,** then of the day when all goes well. Say what one mistake costs, times everyone it reaches: that decides how much protection a record gets.
3. **Walk one real case through** from the first hand to the last: what moves, what is written, where it can stop.
4. **Bring your own proposals,** the best first, each with its reason and what it saves. "What do you want?" is not a question to ask. Where nothing should change, say so. In plain words: a yes to what was not understood is no yes.
5. **Take what the owner says as it comes:** a voice note, a mixed language, a picture with an arrow. Write it in the files clean and in one language.

Most of the effort goes to stations 3 and 4: an hour there saves days of building.

## One page, one feature

In an application whose `docs/hadi.md`, product page and rules are there; what else is missing (the design, the tasks) is begun with this one. A calculation in use or a permission that changes with it, and records that exist and are corrected, are a change of their own, by `gates.md`.

1. **One task** in `docs/tasks/README.md`, in the shape of `build-line`, with the table of `questions.md` answered in it. The feature gets its line in `docs/product.md`, a new rule its line in `docs/system.md`. Held to a specification or a workbook: `reference.md` first.
2. **One picture** of the page and of each view of it, with rows that look like the real ones, beside how it is today.
3. **Someone who wrote none of it** reads the task and the picture before the yes.
4. **One yes,** to the task and the picture together (`owner.md`), and to each of the five that stands on them as a line. Then it is built, tried, read and released as a small change is, in a new conversation on Sonnet or Opus ("Which model" in `SKILL.md`), without a second yes to the same thing.

## 1. The idea

A new application starts as a folder under version control that holds only `docs/`. In the head of `docs/product.md`, five lines: the problem in the person's words, who has it, what it costs today, what "solved" looks like as a figure, what is not known yet. In `docs/hadi.md` the working day, for each kind of person: when they open it, where they stand (a desk, the floor, a phone, gloves on) and what has just happened; what they look for first and do next; what they do outside it today (a paper, a call, an Excel file); the three tasks they do most often. Ask whether an application is the answer at all: a better paper or a report may be.

## 2. The scope

In now, later, not at all, each line with its reason, and the one thing the application must get right. The first piece runs from entry to result for one real case, its refusals and a repeated press included: what loses or doubles a record is never "later".

One line for each feature in `docs/product.md` (`record.md`), with a number that never changes: what a person can do, for whom, the rules it stands on, and **"done when"**, which anyone can see true or false, the refusals too. A wish from someone else goes in with whose it is, by role.

## 3. The ground

- **A reference** is taken line by line first: `reference.md`.
- **The real thing and the book.** The steel is in the store; the application is the book that says how much, and whose. Which book is the official one, and how are the two compared?
- **The few operations** that all the work is a form of (received, issued, returned): what moves in reality, what moves in the book, who starts it.
- **The things** and their states, in the words of the floor, and who moves them on. Two kinds that do the same are one, until a real rule treats them differently.
- **Every figure and rule:** what it counts, how it is worked out, its unit, a worked example from real numbers, the edge cases (zero, missing, a day not over, a return). One function for each, with tests from those examples. Each rule has its number in part 1 of `docs/system.md`, with what the person is told when it refuses.
- **Who may see and do what,** kept on the server.
- **The data:** where each thing comes from, how late, who is right when two sources differ, what happens when two people change one record, what is kept for ever.

**A calculation or a rule that should change** is never slipped in with the look. One the owner asked for is done, one that is your own idea stands on the card as a proposal. For each: what is wrong and how you know; the old and the new result side by side on real rows, and how many change; every page, export, message and earlier report that uses it; what happens to what was recorded. Each by `gates.md`, and in a release of its own, so that it can go back without the rest.

## 4. The flow

`plan-app`, whole; for pages that exist `arrange-screens`. A page of another application is an example of the thinking, never the layout to repeat. What goes on the card, or stands behind it:

- how the work is divided on each main page, and the other ways that were tried, at least one that the owner did not think of;
- the pages in the order of the day, the story of each beside what it says today, what it leaves out and where that went, what was joined, split or taken away;
- the three common tasks: presses before, presses after;
- at least two proposals nobody asked for, that come from what you saw in the work;
- for a new application its shape and its style, two or three of each, drawn with its own pages, one recommended; for one that exists what `existing.md` has;
- **the list of functions:** every button, filter, export, print and shortcut, and where each one went. One that should go is a line of the card.

## 5. The model

The recommended shape and style, the longest names, a bad day and not a tidy one, each view, before beside after where the page exists. Before there are real rows, say that they are made up. Say whether it is thrown away or becomes the first pages.

## 6. The build

The plan of the system with `plan-system`, then the tasks with `build-line`, which runs by itself. Small releases, each useful by itself, the riskiest or most used first; old and new may live side by side. Changes to the database only add, until the old way is no longer used. What the library has no shape for goes to Hadi, not into one application.

## 7. The tests

The worked examples of station 3, as tests. The common tasks from opening to saving, in the browser, on a desk and a phone, with what goes wrong as steps in them ("The tests" in `build-line`). The list of functions, one by one. The pages measured (`checklist.md`). `npx --no -- hadi-check` in the application's own checks, after `--save` once, so that only new faults are told. The full round: `tests-run.md`.

## 8. The review

Once, by `reader.md`, its parts side by side ("Divided" there), by people who built none of it. No task was reviewed by itself, so what falls between the tasks is looked for here. What is wrong is repaired and read again until nothing is open; what could only be nicer goes into the list, each line with what it does to the work, and is where you stop.

## 9. The release

`release.md`, from the first release on. **The first day of a new application,** or of a part that replaces a paper: the opening figures are counted and agreed, the lists are brought in and checked, one person on each shift can use it, and the old way runs beside it, compared each day, until a day that was named and on which the two agree.

## 10. The remarks

`ReportProblem` in the top bar sends a remark with a picture; the application keeps them. Sort each: a fault (`fault.md` of `build-line`), a wish, a rule for every application, which is proposed for Hadi. Answer who sent it. Each fault, and each correction from the person, leaves behind one thing that would have caught it. Look again at the figure of station 1: did it move? And look on GitHub where the time went, and say one thing to change.

**The regular look,** once a quarter, or as agreed: versions whose support is ending, a copy brought back and opened, copies of deleted data past their last day (`gates.md`), differences with the count or the other system, what failed and what was slow, keys about to end, people who left and still have an account, pages nobody opens. It ends in a short list, by danger, or in "nothing to do".
