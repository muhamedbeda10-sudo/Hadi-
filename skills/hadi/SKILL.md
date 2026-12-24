---
name: "hadi"
description: "The whole way of building or repairing a system with Hadi, from the seed of an idea to code review, release and remarks. Use for طبق هادي, ابدأ مشروع, تطبيق جديد, عدّل التطبيق, صلح التطبيق, a new app, or work on an existing one."
---

# Hadi: a methodology, from the idea to the running system

Hadi is a methodology for building systems and for repairing them. It is one line that makes different products to one quality:

| | | |
|---|---|---|
| **The process** | The same for every application | The stations, the questions, the person's yes, the tests, the review |
| **The product** | Different in each | The pages, the flow, the calculations, the shape and the style, chosen with the person from this application's work |
| **The tools** | Shared | The library of components, the skills, the check. An application takes what it needs, and what is missing is added for all |

A system goes through the stations below in order, as a piece goes through a factory: each station has what comes in, the work, what goes out, and a gate. Nothing goes on with its gate open.

The heart of it is stations 3 and 4: what the application must work out, the flow of the work, the story each page tells, and what matters most on it. The system serves a business: whoever opens it, new or old in the place, understands it, sees what they need and can decide. That comes from the logic of this application, never from a look. An application that got new colours and kept a confused flow has not had Hadi applied.

## The files beside this one

| File | Holds | Read it |
|---|---|---|
| `short.md` | The short way | Before a small change |
| `reader.md` | How to review | Each reviewer |
| `page.md` | The way for one page or one feature | Before planning one in an application that runs |
| `existing.md` | The way into an application that exists | Before the first step in one |
| `repair.md` | The way for an application that comes in for repair | Before the first step of a repair |
| `reference.md` | Work held to a specification, a book or a workbook | Before station 3 and the review of such work, a short change too |
| `questions.md` | What to ask, how, and when it ends | Before the first question of stations 1 to 4 and 6 |
| `gates.md` | The standing rule to go on, the five that wait for a yes, `hadi-gate` | Before the first gate, and before the first merge |
| `release.md` | The road to the release | Before the plan of station 6, and before any merge |
| `checklist.md` | The asks, the sheet, the remarks for every application | At the first ask, and before the plan of station 6 |
| `owner.md` | What the owner sees: the drawing with the questions, the sheet, the three lines | Before the yes of station 6, each release and each report |
| `faults.md` | Faults other applications had | When `bin/hadi-news.mjs` shows them |
| `skills.md` | Which skill serves which station | At the start of a station |
| `record.md` | The shape of `docs/product.md` and `docs/hadi.md` | Before writing one of them for the first time |

Each is read whole at the moment it is needed: open it then, and do not go by memory.

They stand in the folder of this skill, in the repository `muhamedbeda10-sudo/Hadi-` on GitHub, which is the only copy of Hadi. When it cannot be reached they are in `node_modules/hadi-ui/skills/hadi/` of an application that has the package from 0.10.1 on: say which version was read. A repair does not start before `repair.md` was read: when it cannot be reached, say so and ask for it.

## The way of thinking

The stations are the order. This is how to think inside each one.

1. **From the work to the code, never back.** What is it for and who has the pain; how the work goes; what the system must hold for that; the technical choices; the code last. When a later step has no answer in the one before it, go back and get it.
2. **A guess is a debt.** One sentence and an empty folder make a program full of choices nobody took. What is not known is asked, and the answer is written where the next conversation will find it.
3. **Think of the worst day first.** Pressed twice, two at once, no answer, half done. Design those, then the day when all goes well. Say what one mistake costs, times everyone it reaches: that decides how much protection a record gets.
4. **Walk one real case through** from the first hand to the last: what moves, what is written, where it can stop. A rule that was not walked with real numbers is not understood yet.
5. **Ways before a repair.** Show the ways there are, what each costs, and the one you would take. The person decides, and can only decide what was explained in plain words.
6. **Look at the thing itself.** The screen, the message, the row, the paper. Working means it was seen working, not that the tests passed.
7. **Leave the line better.** What went wrong once becomes a rule, a check or a test.

## Who does what

| | The person | Claude |
|---|---|---|
| What is built, for whom, why | Decides | Asks, proposes |
| The technical choices | Decides, and owns them | Shows the ways, recommends, explains |
| Building | May leave it alone | All of it |
| Seeing that it works | Tries it as its user would | Runs the checks and the test sheet, and shows what was seen |

- **Most of the effort is stations 1 to 4.** An hour there saves days in station 6. Be slow in the questions and fast in the building.
- **The person speaks as they like:** a voice note, a mixed language, a picture with an arrow. Take it all, and write it in the files clean and in one language.
- **Explain a word before asking about it,** by something they already know. A yes to what was not understood is no yes.
- **A yes is given with open eyes.** At a gate point first at what you added or assumed, then at the rest. Go through what they said, line by line, and see that each point stands in the files.
- **The strongest model plans and reviews** (small change: `reader.md`); a lighter one builds a well written task. More effort for calculations, stock and money. Better facts help a weak result more than a bigger model.
- **A new conversation for each batch,** and one for planning. It starts from the files. What stands only in a conversation is lost with it. Near the limit of use, finish the task at hand and write where the work stands.
- **Nothing is changed outside version control.** Before the first change in an application see that its present state is saved and can be brought back.

## Rules at every station

- **First what is new in Hadi:** `bin/hadi-news.mjs`, as its `CLAUDE.md` says.
- **Understand, then propose.** At each station bring your own proposals for this application, the best one first, each with its reason and what it saves. "What do you want?" alone is not a question to ask. Where nothing should change, say so and why.
- **Look up facts, ask for decisions.** Read the code, the data, the papers and the record first, so that no question is about something they tell. Then ask about every detail that is left, small ones too: see `questions.md`.
- **One record,** `docs/hadi.md` in the application. Read it before anything else, and never ask again what it holds. Write each decision there when it is taken, what was refused too. It points to the files that hold the rest: `docs/product.md` (what is built, for whom, and when it counts as right), `docs/design.md` (the pages), `docs/system.md` (the rules and what stands behind the pages), `docs/tasks/README.md` (the work and where it stands). A thing is written in one of them only, and work that changes it changes the file.
- **What you assumed is marked "assumed".** A rule, a calculation, a permission or a cost that is only assumed is never built on.
- **Ask before building, not during it.** Once the questions of the plan are closed, go on without stopping. A small choice met on the way that no answer covers, and that can be undone, is yours: make it, mark it "assumed", and say so at the end.
- **A standing rule to go on without waiting** turns the gates into decisions that are shown, the plan of large work and five things excepted: deleting data, a step with no way back, permissions, a new cost, and a change to a calculation or a rule: see `gates.md`.
- **Never in silence:** a change to a calculation or a rule, to permissions, to data that exists, to the addresses people use, or the loss of a function. Never at all without a clear yes: deleting data, a step with no way back, a new cost.
- **Say only what was seen.** What was not run is written as not run.

## 1. Choose the way

| The request | The way |
|---|---|
| A new application or a new module | **New:** all stations, 1 to 10. To build an old one again, take the way of repair first: what it does today must be known |
| "طبق هادي", or work on an application that exists | **Existing:** the check in `existing.md`, then the stations for the parts chosen |
| An application with faults, wrong records, or code nobody dares to touch: صلح التطبيق, راجع التطبيق ده, مشاكل كتير | **Repair:** `repair.md`, then stations 6 to 9 for each repair |
| One page or one feature in an application that runs and has its record | **Page:** `page.md` |
| A column, a button, a wording, a fault: one clear thing | **Short:** `short.md` |

When a short change turns out to touch a calculation, a permission, data that exists or the flow of a page, it leaves the short way: say so and take it through stations 3 and 4. One number the owner stated outright may stay (`short.md`). When the check of an existing application finds records at risk, or figures that are wrong, say so and propose the repair before anything else: a new look on wrong figures only makes them believed.

Every way ends in the same place: the record, the tests, the review and the version to go back to are the same for a new application, a repaired one and a single button.

## 2. The stations

| | Station | Comes in | Goes out | The gate |
|---|---|---|---|---|
| 1 | The idea | A wish, a pain, a paper | The problem, who has it, the working day, how success is measured | The person says "yes, that is the problem" |
| 2 | The scope | Station 1 | The product page, `docs/product.md`: in now, later, not at all, each feature with its "done when", and the first piece that is useful by itself | **The person agrees** to the page |
| 3 | The ground | Papers, files, the database | Things and their states, every figure and rule with a worked example, who may do what, where data comes from; the first drawing of the data, and the language, framework and database it will be built with | **Each rule agreed** on real numbers, and the technology agreed |
| 4 | The flow | Stations 1 to 3 | How the work is divided, the pages, their order, the story of each, what comes first and what is left out, the presses of the common tasks: `docs/design.md`; the shape and the style of the application | **The person agrees**, seeing before and after, and **chooses the shape and the style** from two or three of each |
| 5 | The model | Station 4 | The main pages in the chosen style with real data, on a desk and a phone | **The person agrees** |
| 6 | The build | Station 5 | The plan of the system, the list of tasks, then working batches, each whole from entry to result | **The person agrees** once to the plan and the list of tasks together, after someone who wrote neither read both; what is hard to undo or costs money stands on top, and each of the five that wait has its own yes. Then for each batch: the application's own checks pass |
| 7 | The tests | A batch | What was run and what it showed | No failure that the batch made |
| 8 | The review | A tested batch | Faults found and repaired | Nothing left that stops work or loses data |
| 9 | The release | A reviewed batch | In use, with a version to go back to | Seen working before, and the deployment ended well |
| 10 | The remarks | People using it | The next list, and what goes back to Hadi | Each remark has an answer |

Stations 6 to 9 go round once for each batch. At a gate in bold the questions of the station are closed first; then show one page of findings and ask for the yes. Do what does not depend on an answer while you wait.

### The gates, and the program that keeps them

`gates.md`: what a gate becomes where the owner's standing rule is to go on without waiting, the five things that wait for a clear yes all the same, and `hadi-gate`, which refuses a merge while the record is short or a gate is open. Each step is told to it when it happens, never from memory. Never write in `docs/line/` by hand, and never write the owner's comment on GitHub yourself, not even when asked.

### 1. The idea

A new application starts as a folder under version control that holds only `docs/`. The five lines go into the head of `docs/product.md` and the working day into `docs/hadi.md`, so that the next conversation starts from them.

Take the idea as it comes: spoken, a photo of a paper, a picture of a screen, an Excel file. Then write in five lines: the problem in the person's words, who has it and what each side gains, what it costs today, what "solved" looks like as a figure, and what is not known yet. Then the working day, for each kind of person:

1. Who opens the application, when, where they stand (a desk, the floor, a phone, gloves on), and what has just happened?
2. What do they look for first, and what do they do when they have found it?
3. What do they do outside it today: a paper, a call, an Excel file?
4. Which three tasks do they do most often? These are counted in station 4.

Ask whether an application is the answer at all. A better paper or a report from what exists may be.

### 2. The scope

Three lists: in now, later, not at all, each line with its reason. Mark the one thing the application must get right. The first piece runs from entry to result for one real case, its refusals and a repeated press included: what loses or doubles a record is never "later".

Write it as the product page, `docs/product.md` (its shape is in `record.md`). One line for each feature, with a number that never changes: what a person can do in one sentence, for whom, the rules it stands on (their numbers are filled in at station 3), and **"done when"**, written so that anyone can see it true or false, the refusals too. It says what and why, never with which technology. The person agrees to this page before anything else is designed, and later the tasks and the test sheet point to its numbers. A wish that comes from someone else (a manager, a customer) goes in the same way: written, with whose it is by role, and agreed.

### 3. The ground

- **A reference** is taken line by line first: `reference.md`.
- **The real thing and the book.** The steel is in the store; the application is the book that says how much, and whose. Say where the real thing is, which book is the official one, and how the two are compared.
- **The few operations** that all the work is a form of (received, issued, returned). For each: what moves in reality, what moves in the book, who starts it. Most pages turn out to be one of them.
- **The things** and their states, in the words of the floor (part 1 of `docs/design.md`), and who moves them from one to the next. Two kinds of people, or of things, that do the same are one kind, until a real rule treats them differently.
- **Every figure** (part 4 of `docs/design.md`) **and rule:** what it counts, how it is worked out, its unit, a worked example from real numbers, the edge cases (zero, missing, a day not over, a return). One function for each, with tests from those examples.
- **The rules of the work,** each with a number, in part 1 of `docs/system.md`: what is allowed, what is refused, and the words the person is told when it is. Who works the rule out later points to the number.
- **Who may see and do what,** kept on the server.
- **The data:** where each thing comes from, how late, who is right when two sources differ, what happens when two people change one record, what is kept for ever.

**A calculation or a rule that should change** is proposed, never slipped in with the look. For each one show: what is wrong and how you know; the old and the new result side by side on real rows, and how many rows change; every page, export, message and earlier report that uses it; what happens to what was already recorded. Get a yes for each one. Build it in a batch of its own, so that it can go back without the rest.

### 4. The flow

Use `plan-app` or `arrange-screens`, and write `docs/design.md`. Start from what the business gains or loses here and from the decision each person takes, and look for the division of the work that does half of the thinking for them ("What to show, and what to leave out" and "Finding the division" in the guide, step 6 of `plan-app`). It is found by talking: show two or three divisions drawn with real rows, what each makes easy and what it hides, and let the answer change the next one. The person tells the work; a way to divide it that they would not have thought of is yours to bring. A page of another application is an example of the thinking, never the layout to repeat.

Bring to the person:

- **how the work is divided on each main page,** the other ways that were tried, and at least one that the person did not think of;
- **what each page shows and what it leaves out,** with the reason and where it went;
- the pages in the order of the day, and what was joined, split or taken away;
- the story of each page in its five lines, beside what the page says today;
- what stands first on each page, and why that is the thing that costs most to miss;
- the three common tasks: presses before, presses after;
- at least two proposals nobody asked for, that come from what you saw in the work;
- **the shape of the application, chosen together:** where the pages stand, what is always in sight, how a page is divided. Two or three that fit this work, each drawn with its own pages, the recommended one first with its reason. The menu at the side is the usual first proposal, not a rule, and two applications need not look arranged the same: they share the library, not the order;
- **the style of the application, chosen in the same way:** colours, corners, lines, shadows, letters, and what each colour means here. Two or three on one page of its own, Hadi's style among them. It becomes one `look` of the library ("The style of an application" in the guide);
- **the list of functions:** every button, filter, export, print and shortcut, and where each one went. None is lost without a yes.

### 5. The model

The shape and the style that were chosen, real rows, the longest names, a bad day and not a tidy one. For an application that exists: a picture of each page before, beside it after. Show the main pages and say what is a guess; the plan of a batch shows its every page and view. Real rows come from a paper or a file of the person's; before there are any, say that the rows are made up. Say whether a new model is thrown away or becomes the first pages.

### 6. The build

First the plan of the system with `plan-system`: what is left of the technical decisions, the folders and parts, the final drawing of the data, and for each record of quantity, money or approval what protects it from being lost, doubled or guessed. Then cut the batch with `build-line` and let it run: it stops only for what needs the person.

- Batches of one to three pages, each useful by itself. The riskiest or most used first. Old and new may live side by side.
- Each batch has its own branch or version, and a line in the record that says how to go back.
- Changes to the database only add, until the old way is no longer used.
- Something the library has no shape for goes to Hadi, not into one application.

### 7. The tests

- The figures against the worked examples of station 3.
- The common tasks from opening to saving, with the keyboard, on the desk and on the phone, counting the presses.
- The list of functions, one by one.
- The test sheet of the batch, `docs/tests.md`: each step with what must be seen, run on the place for trying, and what was seen written beside it. Pressed twice, refused, and the other system silent are steps in it.
- The list of remarks with the pages open, `checklist.md`. Empty, failed, one row, too many, two people on one record, no connection.
- `npx --no -- hadi-check`: what leaves Hadi's rules. Add it to the application's own checks, after `npx --no -- hadi-check --save` once, so only new faults are told.
- After a failure run again only what failed, then the whole once at the end.

### 8. The review

Read the change as someone who did not write it. In order: can it lose or overwrite data; is a figure wrong at an edge; what happens when a call fails half way or two people save at once; what became of old rows and old addresses; is anything checked only on the screen that the server must check; what of a person or a key could leak; what grows without a limit; what is left behind when the program is stopped in the middle. Then: was a layer jumped, or another part's table written. The tasks were reviewed one by one as they were built; here the batch is read as a whole, for what falls between them. Tests that passed are no reason to skip this station. **The check of a whole piece changes no code.** It ends in one table, `checklist.md`: each ask, each line of the product page, each rule and each connected place, with what the reader opened. Each numbered case of the owner's file stands in `docs/tests.md`: passed, failed or not tested. Repairs come after, and what they touched is checked and tested again. Repair what matters, and stop at good: 80 to 90 percent is enough once the work was seen running and the checks are green, an open row of the reference apart. What is left goes into the list, each line with what it does to the work.

### 9. The release

- **The road, `release.md`:** Claude tries a temporary version, apart from the real data from the first batch; a reviewer who did not build it; the release.
- Before: checks pass, the change to the database tried on a copy of the real structure and run before the new code, the settings compared by name and the new ones in place, what only the real place shows named, the version to go back to named, a quiet hour.
- After: only whether the deployment ended well. What makes you go back is set before.
- **The first day of a new application,** or of a part that replaces a paper: the opening figures are counted and agreed, the lists (items, people, machines) are brought in and checked, one person on each shift can use it, and the old way runs beside it for a number of days that was set. The two are compared each day. The old way stops on a day that was named, when they agree.
- Follow the person's standing rule on merging and releasing. Where they have none, ask before it reaches people.

### 10. The remarks

`ReportProblem` in the top bar sends a remark with a picture from the page it is about; the application keeps them. Sort each: a fault, a wish, a rule for every application. Answer who sent it. A fault goes by the part "A fault" of `build-line`: the symptom first, the cause shown, a test that failed before. **The line learns:** each fault, and each correction from the person, leaves behind one thing that would have caught it: a test, an automatic check, a rule in the application, or a line for Hadi itself. What would suit every application is proposed for Hadi. Look again at the figure of station 1: did it move? And look at the line itself, `node .github/hadi-gate.mjs report`: the station that took longest, the one the work came back to, and the faults of the first month. Say one thing to change in the way of working. One piece alone proves nothing; from the second on they are compared.

**The regular look,** like the maintenance of a machine: once a quarter, or as agreed. Versions whose support is ending, a copy brought back and opened, differences with the count or the other system, what failed and what was slow, keys about to end, people who left and still have an account, pages nobody opens. It ends in a short list, by danger, or in "nothing to do".

## 3. An application that exists

The eleven steps, the parts to choose from and what is asked in each: `existing.md`. When it comes in for repair: `repair.md`.

## 4. The record

The shape of `docs/product.md` and of `docs/hadi.md`: `record.md`. The times, the ways back and the yeses are in `docs/line/`. `hadi-gate` reads the other files by the numbers of their rows (P001, R001, T001), so these and the headings of a task stay as they are, whatever the language of the text.

## Report

In short Egyptian Arabic, the result first and the three lines of `owner.md` last: the station reached, what was decided, what is proposed next, what was tested and what was not, and the version to go back to. For an application that exists add the table of rules: applied, partly, not, and why. For a repair: what was found by danger, what was repaired, what is only suspected, and what was left.
