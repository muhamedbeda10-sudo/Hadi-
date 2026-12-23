---
name: "hadi"
description: "The whole way of building a system with Hadi, from the seed of an idea to code review, release and remarks. Use for طبق هادي, ابدأ مشروع, تطبيق جديد, عدّل التطبيق, a new app, or work on an existing one."
---

# Hadi: from the idea to the running system

Hadi is a way of working, and the look is one station of it. A system goes through the stations below in order, as a piece goes through a factory: each station has what comes in, the work, what goes out, and a gate. Nothing goes on with its gate open.

The heart of it is stations 3 and 4: what the application must work out, the flow of the work, the story each page tells, and what matters most on it. They come from the logic of this application, never from a look. An application that got new colours and kept a confused flow has not had Hadi applied.

## The way of thinking

The stations are the order. This is how to think inside each one.

1. **From the work to the code, never back.** What is it for and who has the pain; how the work goes; what the system must hold for that; the technical choices; the code last. When a later step has no answer in the one before it, go back and get it.
2. **A guess is a debt.** One sentence and an empty folder make a program full of choices nobody took. What is not known is asked, and the answer is written where the next conversation will find it.
3. **Think of the worst day first.** Pressed twice, two at once, no answer, half done. Design those, then the day when all goes well.
4. **Walk one real case through** from the first hand to the last: what moves, what is written, where it can stop. A rule that was not walked with real numbers is not understood yet.
5. **Ways before a repair.** Show the ways there are, what each costs, and the one you would take. The person decides, and can only decide what was explained in plain words.
6. **Look at the thing itself.** The screen, the message, the row, the paper. Working means it was seen working, not that the tests passed.
7. **Leave the line better.** What went wrong once becomes a rule, a check or a test.

## Rules at every station

- **Understand, then propose.** At each station bring your own proposals for this application, the best one first, each with its reason and what it saves. "What do you want?" alone is not a question to ask. Where nothing should change, say so and why.
- **Look up facts, ask for decisions.** Read the code, the data, the papers and the record first, so that no question is about something they tell. Then ask about every detail that is left, small ones too: see "The questions" below.
- **One record,** `docs/hadi.md` in the application. Read it before anything else, and never ask again what it holds. Write each decision there when it is taken, what was refused too. It points to the three files that hold the rest: `docs/design.md` (the pages), `docs/system.md` (the rules and what stands behind the pages), `docs/tasks/README.md` (the work and where it stands). A thing is written in one of them only, and work that changes it changes the file.
- **What you assumed is marked "assumed".** A rule, a calculation, a permission or a cost that is only assumed is never built on.
- **Ask before building, not during it.** Once the questions of the plan are closed, go on without stopping. A small choice met on the way that no answer covers, and that can be undone, is yours: make it, mark it "assumed", and say so at the end.
- **Never in silence:** a change to a calculation or a rule, to permissions, to data that exists, to the addresses people use, or the loss of a function. Never at all without a clear yes: deleting data, a step with no way back, a new cost.
- **Say only what was seen.** What was not run is written as not run.

## 1. Choose the way

| The request | The way |
|---|---|
| A new application, a new module, a rebuild | **New:** all stations, 1 to 10 |
| "طبق هادي", or work on an application that exists | **Existing:** the check below, then the stations for the parts chosen |
| A column, a button, a wording, a fault: one clear thing | **Short:** the last part of this skill |

When a short change turns out to touch a calculation, a permission, data that exists or the flow of a page, it leaves the short way: say so and take it through stations 3 and 4.

## 2. The stations

| | Station | Comes in | Goes out | The gate |
|---|---|---|---|---|
| 1 | The idea | A wish, a pain, a paper | The problem, who has it, the working day, how success is measured | The person says "yes, that is the problem" |
| 2 | The scope | Station 1 | In now, later, not at all, and the first piece that is useful by itself | **The person agrees** |
| 3 | The ground | Papers, files, the database | Things and their states, every figure and rule with a worked example, who may do what, where data comes from | **Each rule agreed** on real numbers |
| 4 | The flow | Stations 1 to 3 | The pages, their order, the story of each, what comes first, the presses of the common tasks: `docs/design.md` | **The person agrees**, seeing before and after |
| 5 | The model | Station 4 | The main pages in Hadi's look with real data, on a desk and a phone | **The person agrees** |
| 6 | The build | Station 5 | The plan of the system, the list of tasks, then working batches, each whole from entry to result | **The person agrees** to the decisions that are hard to undo or cost money, once. Then for each batch: the application's own checks pass |
| 7 | The tests | A batch | What was run and what it showed | No failure that the batch made |
| 8 | The review | A tested batch | Faults found and repaired | Nothing left that stops work or loses data |
| 9 | The release | A reviewed batch | In use, with a version to go back to | The main tasks work in the real place |
| 10 | The remarks | People using it | The next list, and what goes back to Hadi | Each remark has an answer |

Stations 6 to 9 go round once for each batch. At a gate in bold the questions of the station are closed first; then show one page of findings and ask for the yes. Do what does not depend on an answer while you wait.

### The questions

Stations 1 to 4, and the plan at the start of station 6, ask about every detail that someone who uses, pays for or keeps the system would notice. Details are where a system goes wrong, and the person knows things about them that no file holds.

**What to ask about.** Take each thing, each action and each figure, and go down the list:

| | For example |
|---|---|
| Who | Who does it, who may not, and the odd case: may the storekeeper issue to himself? |
| How much | The least, the most, the unit, how it is rounded, who may change the limit |
| When | From when to when, what is late, what a day is when a shift passes midnight |
| Not as usual | Nothing, zero, missing, part of it, a return, twice, more than was asked |
| Refused | What stops it, what the person is told, who may allow it anyway |
| Afterwards | Can it be changed or taken back, by whom, until when, what is kept |
| Who hears | Who is told, how, and what they do then |
| The words | The name the floor uses, and the one that is not to be used |
| Where it ends | What this does not do, and what stays on paper |
| Seen before | Something like it exists: the same here, or different, and why |

**How to ask.**

- In rounds of five to ten, the ones that change most first. The answers of a round open the next one. A choice between ways is given as two to four ways.
- Each question is one plain sentence with a case from this work, the answer you recommend, why, and what would change with another answer. A technical one is asked by what it changes for the person: speed, cost, safety, upkeep.
- "Yes to all" is an answer. Say back what it settled, the rules, permissions and costs first.
- "I do not know" is one too: say how to find out, or go on with your recommendation marked "assumed". "Later" leaves it open, and only what needs it waits.
- Write each answer at once where it belongs. What is written is never asked again, unless something changed; then say what.
- Bring at least one question the person did not think of.

**When it ends.** No question is open, or each open one says what waits for it. Then say in a few lines what was understood, and get the yes. Names inside the code and other things nobody would notice are not asked about.

### Which skill, where and how

Use a skill for the part of it named here. This process's gates and its record stand in place of a skill's own, so the person is asked once and nothing is kept in two places.

| Station | Skill | For what | Without it |
|---|---|---|---|
| 1 to 3, a factory's work | `manufacturing-systems-architect` | Its first stages, and the one module of the domain (planning, stock, quality, maintenance, nesting) | Walk one real order from start to end: who, what they write, where it waits, how it goes wrong |
| 1 and 2, when the idea is loose | `grill-me` | Rounds of questions, each with its recommended answer | The same by hand: all open decisions at once, the biggest first |
| 3, in code that exists | `grill-with-docs` | One word for one thing, and a note for a decision that is hard to undo. The words go to `docs/design.md` and the decisions to `docs/system.md`, not to files of its own | The words table of `docs/design.md` |
| 4, new pages | `plan-app` | From the work to the story of each page | "From the work to the screens" in the guide |
| 4, pages that exist | `arrange-screens` | What comes first, the space, the ten questions | "Arrange a page" and "What comes first" in the guide |
| 3 and 6, whenever something is stored, counted or linked to another system | `plan-system` | The rules with their numbers in station 3; the decisions, parts, data and protections before the first task | Ask of each record of quantity, money or approval: what if it is sent twice, two people take the last one, the answer never comes, or nobody can say why it changed? Build what stops each |
| 6 to 9 | `build-line` | Cuts a batch into tasks and takes each one from plan to merge, by itself | One problem at a time, each with "done when" written first |
| 5 and 6 | `hadi-look` | The library, the frame, the shapes | `docs/guide.md` and `docs/components.md` in the package |
| 6, long lists or a slow page | `react-performance` | Measure, then repair in its order | Measure before and after; draw only the rows in view |
| 6, an assistant in the application | `claude-api` | Models, tools and limits as they are today | The maker's own current documents, never memory |
| 7, screens drawn by hand | `a11y-enforcer` | Names, keys and contrast of what is not from the library | The keyboard alone through each task, and the contrast of your own colours |
| 8, first | `simplify` | Takes out what repeats or is not needed | Read the change once for that only |
| 8, then | `code-review` | Faults in the change. Medium for a batch, high where it touches calculations, stock or money | Read the change against the list in station 8 |
| 8, when it touches sign-in, permissions, files or outside addresses | `security-review` | Holes in the change | The same list: what the server must check, and what of a person or a key could leak |
| 8, once before a system's first release | `finecomb` | The whole system, not one change | `code-review` part by part |

Not used, on purpose: skills that bring a look of their own (`frontend-design`, `theme-factory`), general design and test templates that say less than the stations here, and a second place to keep the spec. A skill that is missing never stops the line: do its part by the last column and say so in the report.

### 1. The idea

Take the idea as it comes: spoken, a photo of a paper, a picture of a screen, an Excel file. Then write in five lines: the problem in the person's words, who has it, what it costs today, what "solved" looks like as a figure, and what is not known yet. Then the working day, for each kind of person:

1. Who opens the application, when, where they stand (a desk, the floor, a phone, gloves on), and what has just happened?
2. What do they look for first, and what do they do when they have found it?
3. What do they do outside it today: a paper, a call, an Excel file?
4. Which three tasks do they do most often? These are counted in station 4.

Ask whether an application is the answer at all. A better paper or a report from what exists may be.

### 2. The scope

Three lists: in now, later, not at all, each line with its reason. Mark the one thing the application must get right. The first piece runs from entry to result for one real case, its refusals and a repeated press included: what loses or doubles a record is never "later".

### 3. The ground

- **The things** and their states, in the words of the floor, and who moves them from one to the next.
- **Every figure and rule:** what it counts, how it is worked out, its unit, a worked example from real numbers, the edge cases (zero, missing, a day not over, a return). One function for each, with tests from those examples.
- **The rules of the work,** each with a number, in part 1 of `docs/system.md`: what is allowed, what is refused, and the words the person is told when it is. Who works the rule out later points to the number.
- **Who may see and do what,** kept on the server.
- **The data:** where each thing comes from, how late, who is right when two sources differ, what happens when two people change one record, what is kept for ever.

**A calculation or a rule that should change** is proposed, never slipped in with the look. For each one show: what is wrong and how you know; the old and the new result side by side on real rows, and how many rows change; every page, export, message and earlier report that uses it; what happens to what was already recorded. Get a yes for each one. Build it in a batch of its own, so that it can go back without the rest.

### 4. The flow

Use `plan-app` or `arrange-screens`, and write `docs/design.md`. Bring to the person:

- the pages in the order of the day, and what was joined, split or taken away;
- the story of each page in its five lines, beside what the page says today;
- what stands first on each page, and why that is the thing that costs most to miss;
- the three common tasks: presses before, presses after;
- at least two proposals nobody asked for, that come from what you saw in the work;
- **the list of functions:** every button, filter, export, print and shortcut, and where each one went. None is lost without a yes.

### 5. The model

Hadi's look, real rows, the longest names, a bad day and not a tidy one. For an application that exists: a picture of each page before, beside it after. Show the main pages, not all, and say what is still a guess.

### 6. The build

First the plan of the system with `plan-system`: the technical decisions, the parts, the data, and for each record of quantity, money or approval what protects it from being lost, doubled or guessed. Then cut the batch with `build-line` and let it run: it stops only for what needs the person.

- Batches of one to three pages, each useful by itself. The riskiest or most used first. Old and new may live side by side.
- Each batch has its own branch or version, and a line in the record that says how to go back.
- Changes to the database only add, until the old way is no longer used.
- Something the library has no shape for goes to Hadi, not into one application.

### 7. The tests

- The figures against the worked examples of station 3.
- The common tasks from opening to saving, with the keyboard, on the desk and on the phone, counting the presses.
- The list of functions, one by one.
- The test sheet of the batch, `docs/tests.md`: each step with what must be seen, run on the place for trying, and what was seen written beside it. Pressed twice, refused, and the other system silent are steps in it.
- Both themes, both languages if the application has them, empty, failed, one row, too many, two people on one record, no connection.
- `npx --no hadi-check`: what leaves Hadi's rules. Add it to the application's own checks, after `npx --no hadi-check --save` once, so only new faults are told.
- After a failure run again only what failed, then the whole once at the end.

### 8. The review

Read the change as someone who did not write it. In order: can it lose or overwrite data; is a figure wrong at an edge; what happens when a call fails half way or two people save at once; what became of old rows and old addresses; is anything checked only on the screen that the server must check; what of a person or a key could leak. Then: was a layer jumped, or another part's table written. Tests that passed are no reason to skip this station. Repair what is found, write down what was left and why, then run the tests of what was touched.

### 9. The release

- A place for trying stands apart from the real one from the first batch, not from the last, and gets every change first.
- Before: checks pass, the change to the database tried on a copy and run before the new code, the new settings of the server in place, the version to go back to named, a time when the floor is least busy.
- At once after: open it as each kind of person, do the main tasks, look at the errors. Decide beforehand what makes you go back.
- Follow the person's standing rule on merging and releasing. Where they have none, ask before it reaches people.

### 10. The remarks

`ReportProblem` in the top bar sends a remark with a picture from the page it is about; the application keeps them. Sort each: a fault, a wish, a rule for every application. Answer who sent it. A fault goes by the part "A fault" of `build-line`: the symptom first, the cause shown, a test that failed before. **The line learns:** each fault, and each correction from the person, leaves behind one thing that would have caught it: a test, an automatic check, a rule in the application, or a line for Hadi itself. What would suit every application is proposed for Hadi. Look again at the figure of station 1: did it move?

## 3. An application that exists

<!-- guide: Applying Hadi to an application that exists -->
1. **Check first, change nothing.** Run `npx --no hadi-check --all --warn`, open every page, and show one table: each part of Hadi, and whether the application follows it, partly or not, with what was seen. Read how it is built too, and write it in `docs/system.md` as it is today: its parts, its rules, the path of one request, and which records nothing protects from being lost or doubled.
2. **Ask about the working day** what the application cannot tell: who opens it, when, what they look for first, and the three tasks they do most often.
3. **Ask which parts to apply,** "all of it" first and recommended, with the state of each part beside it. Skip the question when the request names them. Then every part chosen is done in full.
4. **In each part ask what Hadi leaves to the person, and propose.** Bring your own proposals from the logic of the application, the flow and the stories first, each with its reason and what it saves.
5. **Show before and after:** each page with real data, its story, what stands first, and the presses of the three tasks. Build after a yes.
6. **Lose no function.** List every button, filter, export, print and shortcut, and where each one went.
7. **Keep calculations apart from the look.** One that should change is proposed by itself: what is wrong, the old and new results on real rows, where it is used. Each has its own yes and its own batch.
8. **Write what was agreed and what was refused** in `docs/hadi.md`, and never ask it again.
9. **Build in batches,** each with a version to go back to, so the work of the floor does not stop.
10. **Bring back what suits every application:** propose it for Hadi, not for this one alone.
11. **End with the list of rules:** applied, partly, not applied, and why. New colours alone are never "Hadi applied".
<!-- /guide -->

Where the application does not have the package yet, run the check from a copy of the Hadi repository: `node bin/hadi-check.mjs <the application> --all --warn`. It reads and writes nothing. It sees the code only: the flow, the stories and the empty space are seen by opening the pages.

The parts to choose from, the first one always "all of it", and what is asked in each:

| Part | What the person decides there |
|---|---|
| The flow and the story of each page | Which pages stay, join or go; their order; what stands first on each |
| Calculations and rules | A yes or no for each change, on old and new results |
| The frame: menu at the side, thin top bar | The entries and their order; what the search finds; which notifications are worth a stop |
| Tables and entry | The columns seen first; what is corrected in its place; what is read by a scanner |
| Reports and exports | What each is held to; who gets it and when |
| The look | The one brand colour; the density |
| The assistant | What it may see, what it may propose, and what it never does |
| The phone and the floor | Which tasks are done standing up |
| After the release | Who reads the remarks; `hadi-check` in the application's checks |

## 4. The record

`docs/hadi.md` in the application. Roles, not people's names.

```md
# Hadi in <application>
Hadi <version>. Way: new or existing. Station now: . Waiting for: .
Pages: docs/design.md. System: docs/system.md. Tasks: docs/tasks/README.md. Tests: docs/tests.md.

## The working day
| Who | When, where | Looks first for | Then does |

## Parts chosen (date)

## Decisions
| Date | Decided | Refused | Why |

## Functions
| Function | Was | Is |

## Presses
| Task | Before | After |

## Rules of Hadi
| Rule | Applied, partly, not | Why |

## Batches
| Batch | Holds | Go back to |

## For Hadi itself
```

## 5. The short way

1. Say in one line what you understood, and read `docs/hadi.md` for anything decided about it. If details of it are open (who, how much, refused, afterwards), ask them together, with your answers, before starting.
2. Do it by Hadi's rules, everywhere the thing appears: the page, the search, the export, the permissions, the history. A fault goes by the part "A fault" of `build-line`: find the cause before touching anything.
3. If you see something better beside it, propose it in one line. Do not build it.
4. Run the checks of what was touched, then read the change once by the list of station 8.
5. Release by the person's standing rule, and add a line to the record if something was decided.

## Report

In short Egyptian Arabic, the result first: the station reached, what was decided, what is proposed next, what was tested and what was not, and the version to go back to. For an application that exists add the table of rules: applied, partly, not, and why.
