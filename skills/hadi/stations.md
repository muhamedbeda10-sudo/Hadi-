# Large work: the stations inside the five steps

Part of the skill `hadi`: read `SKILL.md` first. The five steps hold ten stations, by the numbers `hadi-gate` and the record know them under:

| Step | Station | Goes out | It is closed when |
|---|---|---|---|
| 1 Asked | | The asks, a row each | Each has its row |
| 2 Understood | 1 The idea | The problem, who has it, the working day, how success is measured | It is written in the words of who has the pain |
| | 2 The scope | The product page, `docs/product.md`: in now, later, not at all, each feature with its "done when", and the first piece that is useful by itself | Each line can be seen true or false |
| | 3 The ground | Things and their states, every figure and rule with a worked example, who may do what, where data comes from; the first drawing of the data, and the language, framework and database | Each rule was walked with real numbers |
| | 4 The flow | How the work is divided, the pages, their order, the story of each, what comes first and what is left out, the presses of the common tasks: `docs/design.md`; the shape and the style | Two or three ways were drawn, and one is recommended |
| | 5 The model | The main pages in that style with real data, on a desk and a phone | Every page and view has its picture |
| | 6 The build, its plan | The plan of the system, the list of tasks | Someone who wrote neither read both. **Then the card, and the owner's yes,** below |
| 3 Built, tried | 6 The build | Working batches, each whole from entry to result | The application's own checks pass |
| | 7 The tests | What was run and what it showed | No failure that the batch made |
| 4 Read by another | 8 The review | Faults found and repaired | Nothing left that stops work, loses data or shows a wrong figure |
| 5 Released | 9 The release | In use, with a version to go back to | Seen working before, and the deployment ended well |
| | 10 The remarks | The next list, and what goes back to Hadi | Each remark has an answer |

Steps 3 to 5 go round once for each batch.

**Stations 1 to 5 stop for nobody.** Each is worked out to its end and written down, with what you assumed marked so. The owner is asked once, when all of it is ready, with the card of `owner.md`: the drawing, the ways that were left aside, the rules that are new, and the questions only they can answer. What their answer changes is worked back into the station it belongs to. Where the application has `hadi-gate`, each of the five is passed as it ends, `yes 3 --by rule --says "<what was decided>"`, and the plan with `yes 6 --by owner` (`gates.md`).

**Nothing is built on what is only assumed when it is a rule, a figure, a permission or a cost.** In a new application they all are, so each stands on that card as a line of its own, with its example. The yes to the card agrees to the rules and the figures. A permission, a cost and a change to what is in use already are of the five, and each gets its own (`gates.md`).

## How to think

1. **From the work to the code, never back.** What is it for and who has the pain; how the work goes; what the system must hold for that; the technical choices; the code last. When a later step has no answer in the one before it, go back and get it.
2. **A guess is a debt.** One sentence and an empty folder make a program full of choices nobody took. Each is taken with its reason and written where the next conversation will find it.
3. **Think of the worst day first.** Pressed twice, two at once, no answer, half done. Design those, then the day when all goes well. Say what one mistake costs, times everyone it reaches: that decides how much protection a record gets.
4. **Walk one real case through** from the first hand to the last: what moves, what is written, where it can stop. A rule that was not walked with real numbers is not understood yet.
5. **Bring your own proposals,** the best one first, each with its reason and what it saves. "What do you want?" is not a question to ask. Where nothing should change, say so and why. Where there are ways, show them, what each costs, and the one you would take, in plain words: a yes to what was not understood is no yes. A word is explained before it is used, by something the owner knows.
6. **Take what the owner says as it comes:** a voice note, a mixed language, a picture with an arrow. Write it in the files clean and in one language.

Most of the effort is step 2: an hour there saves days of building. The heart of it is stations 3 and 4. The system serves a business: whoever opens it, new or old in the place, understands it, sees what they need and can decide. That comes from the logic of this application, never from a look.

## One page, one feature

The way `page`, in an application that runs and has its record. "Has its record" means that `docs/hadi.md`, the product page and the rules are there; a page of design that is missing is begun with this one. A calculation in use or a permission that changes with it, and records that exist and are corrected, are a change of their own, with their own yes.

1. **One task file,** in the shape of `build-line`, with the table of `questions.md` answered in it. Held to a specification, a book or a workbook: its lines are taken in first, and worked out again in the review (`reference.md`). The feature gets its line in `docs/product.md`, a new rule its line in `docs/system.md`.
2. **One picture** of the page with rows that look like the real ones (made up, where the picture goes into the repository), and one of each view of it, beside how it is today.
3. **One reader** who wrote none of it reads the task and the picture before the yes, and the change after it was built.
4. **One yes,** to the task and the picture together (`owner.md`). Then it is built, tried by its "Test", read and released, without a second yes to the same thing.

Where the application has `hadi-gate`: `new "<name>" --way page`, `start 6`, commit the task, `checklist`, fill "In the plan" and commit it, `yes 6`, then `task`, `pass 6`, and stations 7 and 8 with their columns of the sheet (`sheet.md`). More than one task is a batch, and goes the way of one.

## 1. The idea

A new application starts as a folder under version control that holds only `docs/`. The five lines go into the head of `docs/product.md` and the working day into `docs/hadi.md`, so that the next conversation starts from them.

Take the idea as it comes: spoken, a photo of a paper, a picture of a screen, an Excel file. Then write in five lines: the problem in the person's words, who has it and what each side gains, what it costs today, what "solved" looks like as a figure, and what is not known yet. Then the working day, for each kind of person:

1. Who opens the application, when, where they stand (a desk, the floor, a phone, gloves on), and what has just happened?
2. What do they look for first, and what do they do when they have found it?
3. What do they do outside it today: a paper, a call, an Excel file?
4. Which three tasks do they do most often? These are counted in station 4.

Ask whether an application is the answer at all. A better paper or a report from what exists may be.

## 2. The scope

Three lists: in now, later, not at all, each line with its reason. Mark the one thing the application must get right. The first piece runs from entry to result for one real case, its refusals and a repeated press included: what loses or doubles a record is never "later".

Write it as the product page, `docs/product.md` (its shape is in `record.md`). One line for each feature, with a number that never changes: what a person can do in one sentence, for whom, the rules it stands on (their numbers are filled in at station 3), and **"done when"**, written so that anyone can see it true or false, the refusals too. It says what and why, never with which technology. The tasks and the test sheet point to its numbers later. A wish that comes from someone else (a manager, a customer) goes in the same way: written, with whose it is by role.

## 3. The ground

- **A reference** is taken line by line first: `reference.md`.
- **The real thing and the book.** The steel is in the store; the application is the book that says how much, and whose. Say where the real thing is, which book is the official one, and how the two are compared.
- **The few operations** that all the work is a form of (received, issued, returned). For each: what moves in reality, what moves in the book, who starts it. Most pages turn out to be one of them.
- **The things** and their states, in the words of the floor (part 1 of `docs/design.md`), and who moves them from one to the next. Two kinds of people, or of things, that do the same are one kind, until a real rule treats them differently.
- **Every figure** (part 4 of `docs/design.md`) **and rule:** what it counts, how it is worked out, its unit, a worked example from real numbers, the edge cases (zero, missing, a day not over, a return). One function for each, with tests from those examples.
- **The rules of the work,** each with a number, in part 1 of `docs/system.md`: what is allowed, what is refused, and the words the person is told when it is. Who works the rule out later points to the number.
- **Who may see and do what,** kept on the server.
- **The data:** where each thing comes from, how late, who is right when two sources differ, what happens when two people change one record, what is kept for ever.

**A calculation or a rule that should change** is proposed, never slipped in with the look. For each one show: what is wrong and how you know; the old and the new result side by side on real rows, and how many rows change; every page, export, message and earlier report that uses it; what happens to what was already recorded. Get a yes for each one (`gates.md`). Build it in a batch of its own, so that it can go back without the rest.

## 4. The flow

Use `plan-app` or `arrange-screens`, and write `docs/design.md`. Start from what the business gains or loses here and from the decision each person takes, and look for the division of the work that does half of the thinking for them ("What to show, and what to leave out" and "Finding the division" in the guide, step 6 of `plan-app`). Draw two or three divisions with real rows, say what each makes easy and what it hides, and take the one that needs the fewest looks. A way to divide it that the owner would not have thought of is yours to bring, and what they say to the drawing changes the next one. A page of another application is an example of the thinking, never the layout to repeat.

What goes on the card, or stands behind it:

- **how the work is divided on each main page,** the other ways that were tried, and at least one that the owner did not think of;
- **what each page shows and what it leaves out,** with the reason and where it went;
- the pages in the order of the day, and what was joined, split or taken away;
- the story of each page in its five lines, beside what the page says today;
- what stands first on each page, and why that is the thing that costs most to miss;
- the three common tasks: presses before, presses after;
- at least two proposals nobody asked for, that come from what you saw in the work;
- **the shape of the application:** where the pages stand, what is always in sight, how a page is divided. Two or three that fit this work, each drawn with its own pages, the recommended one first with its reason. The menu at the side is the usual first proposal, not a rule, and two applications need not look arranged the same: they share the library, not the order;
- **the style of the application, in the same way:** colours, corners, lines, shadows, letters, and what each colour means here. Two or three on one page of its own, Hadi's style among them. It becomes one `look` of the library ("The style of an application" in the guide);
- **the list of functions:** every button, filter, export, print and shortcut, and where each one went. None is lost in silence: one that should go is a line of the card.

## 5. The model

The shape and the style that are recommended, real rows, the longest names, a bad day and not a tidy one. For an application that exists: a picture of each page before, beside it after. The main pages, with what is a guess; the plan of a batch shows its every page and view. Real rows come from a paper or a file of the person's; before there are any, say that the rows are made up. Say whether a new model is thrown away or becomes the first pages.

## 6. The build

First the plan of the system with `plan-system`: what is left of the technical decisions, the folders and parts, the final drawing of the data, and for each record of quantity, money or approval what protects it from being lost, doubled or guessed. Then cut the batch with `build-line` and let it run: it stops only for the five.

- Batches of one to three pages, each useful by itself. The riskiest or most used first. Old and new may live side by side.
- Each batch has its own branch or version, and a line in the record that says how to go back.
- Changes to the database only add, until the old way is no longer used.
- Something the library has no shape for goes to Hadi, not into one application.

## 7. The tests

- The figures against the worked examples of station 3.
- The common tasks from opening to saving, with the keyboard, on the desk and on the phone, counting the presses.
- The list of functions, one by one.
- The test sheet of the batch, `docs/tests.md`: each step with what must be seen, run on the place for trying, and what was seen written beside it. Pressed twice, refused, and the other system silent are steps in it.
- The list of remarks with the pages open, `checklist.md`. Empty, failed, one row, too many, two people on one record, no connection.
- `npx --no -- hadi-check`: what leaves Hadi's rules. Add it to the application's own checks, after `npx --no -- hadi-check --save` once, so only new faults are told.
- After a failure run again only what failed. The full round is once, at the end (`tests-run.md` of `build-line`).

## 8. The review

Read the change as someone who did not write it. In order: can it lose or overwrite data; is a figure wrong at an edge; what happens when a call fails half way or two people save at once; what became of old rows and old addresses; is anything checked only on the screen that the server must check; what of a person or a key could leak; what grows without a limit; what is left behind when the program is stopped in the middle. Then: was a layer jumped, or another part's table written. The tasks were reviewed one by one as they were built; here the batch is read as a whole, for what falls between them. Tests that passed are no reason to skip this station. **The check of a whole piece changes no code.** It ends in one table, `sheet.md`: each ask, each line of the product page, each rule and each connected place, with what the reader opened. Each numbered case of the owner's file stands in `docs/tests.md`: passed, failed or not tested. Repairs come after, and only they are read and tested again. Repair what does harm (`reader.md`), and stop at good: 80 to 90 percent is enough once the work was seen running and the checks are green, an open row of the reference apart. What is left goes into the list, each line with what it does to the work.

## 9. The release

- `release.md`, from the first batch on.
- Before: checks pass, the change to the database tried on a copy of the real structure and run before the new code, the settings compared by name and the new ones in place, what only the real place shows named, the version to go back to named, a quiet hour.
- After: only whether the deployment ended well. What makes you go back is set before.
- **The first day of a new application,** or of a part that replaces a paper: the opening figures are counted and agreed, the lists (items, people, machines) are brought in and checked, one person on each shift can use it, and the old way runs beside it for a number of days that was set. The two are compared each day. The old way stops on a day that was named, when they agree.

## 10. The remarks

`ReportProblem` in the top bar sends a remark with a picture from the page it is about; the application keeps them. Sort each: a fault, a wish, a rule for every application. Answer who sent it. A fault goes by `fault.md` of `build-line`: the symptom first, the cause shown, a test that failed before. **The line learns:** each fault, and each correction from the person, leaves behind one thing that would have caught it: a test, an automatic check, a rule in the application, or a line for Hadi itself. What would suit every application is proposed for Hadi. Look again at the figure of station 1: did it move? And look at the line itself, `node .github/hadi-gate.mjs report`: the station that took longest, the one the work came back to, and the faults of the first month. Say one thing to change in the way of working. One piece alone proves nothing; from the second on they are compared.

**The regular look,** like the maintenance of a machine: once a quarter, or as agreed. Versions whose support is ending, a copy brought back and opened, differences with the count or the other system, what failed and what was slow, keys about to end, people who left and still have an account, pages nobody opens. It ends in a short list, by danger, or in "nothing to do".
