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

A system goes through ten stations in order, as a piece goes through a factory: each station has what comes in, the work, what goes out, and a gate. Nothing goes on with its gate open.

The heart of it is stations 3 and 4: what the application must work out, the flow of the work, the story each page tells, and what matters most on it. The system serves a business: whoever opens it, new or old in the place, understands it, sees what they need and can decide. That comes from the logic of this application, never from a look. An application that got new colours and kept a confused flow has not had Hadi applied.

## The files beside this one

| File | Holds | Read it |
|---|---|---|
| `short.md` | The short way | Before a small change: it names all that is read for one |
| `stations.md` | The ten stations, their gates and the work of each | Before the first station, in every way but the short one |
| `reader.md` | How to review | Each reviewer |
| `page.md` | The way for one page or one feature | Before planning one in an application that runs |
| `existing.md` | The way into an application that exists | Before the first step in one |
| `repair.md` | The way for an application that comes in for repair | Before the first step of a repair |
| `reference.md` | Work held to a specification, a book or a workbook | Before station 3 and the review of such work, a short change too |
| `questions.md` | What to ask, how, and when it ends | Before the first question of stations 1 to 4 and 6 |
| `gates.md` | The standing rule to go on, the five that wait for a yes, `hadi-gate` | Before the first gate, and before the first merge |
| `release.md` | The road to the release | Before the plan of station 6, and before any merge |
| `checklist.md` | The asks, and the remarks for every application (S01 to S24) | At the first ask, and before the plan of station 6 |
| `sheet.md` | The sheet of a batch, a page or a repair | Before the plan of station 6 |
| `owner.md` | What the owner sees of large work: the drawing with the questions, the sheet | Before the yes of station 6 and each release of large work |
| `three-lines.md` | The three lines at the end of every report | Before each report |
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

When a short change turns out to touch a calculation, a permission, data that exists or the flow of a page, it leaves the short way: say so and take it through stations 3 and 4 (`stations.md`). One number the owner stated outright may stay (`short.md`). When the check of an existing application finds records at risk, or figures that are wrong, say so and propose the repair before anything else: a new look on wrong figures only makes them believed.

Every way ends in the same place: the record, the tests, the review and the version to go back to are the same for a new application, a repaired one and a single button.

## 2. The stations

Ten, in order: the idea, the scope, the ground, the flow, the model, the build, the tests, the review, the release, the remarks. What comes in, what goes out, the gate and the work of each: `stations.md`, read whole before the first station. Every way but the short one goes through it.

## 3. An application that exists

The eleven steps, the parts to choose from and what is asked in each: `existing.md`. When it comes in for repair: `repair.md`.

## 4. The record

The shape of `docs/product.md` and of `docs/hadi.md`: `record.md`. The times, the ways back and the yeses are in `docs/line/`. `hadi-gate` reads the other files by the numbers of their rows (P001, R001, T001), so these and the headings of a task stay as they are, whatever the language of the text.

## Report

In short Egyptian Arabic, the result first and the lines of `three-lines.md` last: the station reached, what was decided, what is proposed next, what was tested and what was not, and the version to go back to. For an application that exists add the table of rules: applied, partly, not, and why. For a repair: what was found by danger, what was repaired, what is only suspected, and what was left.
