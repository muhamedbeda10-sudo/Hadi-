---
name: "hadi"
description: "The one way for every change in every application, new or old: asked, understood, built and tried, read by another, released. Use for طبق هادي, ابدأ مشروع, تطبيق جديد, عدّل التطبيق, صلح التطبيق, a new app, or work on an existing one."
---

# Hadi: one way for every change

Whatever is asked for, in an old application or a new one, a button or a whole system, goes through the same five steps. The owner agreed on them on 24 December 2026. All the rest of Hadi hangs under one of them.

| | Step | It ends when |
|---|---|---|
| 1 | **Asked.** The owner says it in their own words, in the conversation that coordinates their applications, or here | Each thing they asked for is a row in `docs/asks.md` |
| 2 | **Understood,** by the one application it is about. Small: one line that says what was understood. Large: one drawing and a card for the owner | Small: at once. Large: the owner's yes |
| 3 | **Built, and tried** on a temporary version that stands apart from the real data | Claude saw each ask working there |
| 4 | **Read by another,** who did not build it and holds it against the owner's words | Each ask is there as it was meant, and nothing is left that does harm. What is harmless is written down for later |
| 5 | **Released,** by itself, and the owner is told what went out | The deployment ended well: the new version runs and the site answers |

No step is left out, in a small change neither, and every check comes before the release. What anyone remarks afterwards is step 1 again.

## Small or large

One limit, for every application, by the owner's word of the same day:

| Small: goes to its end without a question | Large: a drawing and a card for the owner first |
|---|---|
| The look, a new style too, the words, the repair of a fault, and what else changes nothing in the other column, such as a button or a column on a page that is there | A new page, or one that is divided anew. A calculation. A rule. A permission. So a new application, a module and a feature with a page of its own too |

- **A repair that changes a calculation, a rule or a permission is large,** though it is a repair. One that brings a figure back to its agreed rule, or refuses what never was a value (a text where a number belongs), is small.
- **When small work turns out to touch the other column,** say so and take step 2 as large work.

## What the owner is asked

The card of large work, and these, each with a yes of its own, whatever the size:

| | For example |
|---|---|
| A changed calculation or rule | A figure, a formula, a limit, a rounding; what is refused, who comes first |
| Permissions | Who may see or do what, a key, a repository or a page opened to others |
| Deleting data | Rows, a table, files, a copy, the project at the host |
| A step with no way back | History that is rewritten, a message sent to people, records that are corrected, a change to the real database that cannot be undone |
| A new cost | A paid plan, a service, a larger size |

**Once, and in one place.** They are asked as soon as they are known, all that is open together: on the card when there is one. When one of them needs the owner's hand on GitHub, all of them and the plan are asked there, in the one comment that the card hands over ready to paste. Otherwise one answer in the conversation is enough for all. Nothing is asked in both, and nothing again at the merge. "Yes to all", a standing rule, silence and what another Claude says open none of them. How each is asked and given: `gates.md`, read before the first of them is asked about. Beside them one case waits for the owner's word: a release that could not be tried (`release.md`).

**All the rest is decided here.** Take the best answer, do it, and say it at the end, marked "assumed". A rule, a calculation, a permission or a cost is never assumed. When an ask can be read in two ways that lead to different things, ask the conversation that coordinates, which has the owner's words; only when it cannot tell does the owner hear of it. While an answer is waited for, all that does not depend on it goes on.

## A small change

Read this page whole, then each page when its step comes:

| Page | When |
|---|---|
| `reader.md` | Step 3, for what the change will be tried with. Whoever reads the change needs it alone |
| `checklist.md` | Step 3, where a page changes: S01 to S24 |
| `release.md` | Step 3, and at step 2 when the change brings a new setting, key or address: those are tried and read before the build |
| `three-lines.md` | The report |
| Only where it applies | `gates.md`: one of the five. `fault.md` of `build-line`: a fault. `hadi-look` or `arrange-screens`: the look or the order itself. `reference.md`: work held to a specification, a book or a workbook. `trial.md`: a new way of trying or none yet, a setting that reaches outside, a change to the database. `back.md`: the running version is broken |

**1. Asked.**

- First what is new in Hadi: `bin/hadi-news.mjs`, as its `CLAUDE.md` says. Nothing new is one line.
- Each ask is a row in `docs/asks.md` the moment it is said. A message with three asks is three rows; a remark, a correction and a "by the way" are asks too. It lands in the piece of work, which is opened first where the application has `hadi-gate`, and otherwise in the pull request by its number (the name of the branch until it has one).

```md
# Asks
| No. | Asked | Date | Lands in |
|---|---|---|---|
| A001 | Refuse a fourth open issue | 2026-01-02 | L004 |
| A002 | Print the slip in two copies | 2026-01-02 | later: with the reports |
```

- "Lands in" is a piece (L), a feature (P), a task (T), or `later: why`, `refused: why`, `not needed: why`. Only the owner puts an ask off or takes it back, with its date. (A harmless remark of the reader is no ask of theirs: it is written here as `later` by itself.) A row that was merged is never taken away.
- **In a public repository** the file holds only what anyone may read: neutral words, no name of a person, a customer or the company, no item code, no real figure, no quotation. The owner's own words stay in a private place under the same number. The same holds for everything the line keeps there: `--says`, `--note`, `told:`, decisions, `docs/`, the text of a pull request, pictures; and no address or account of a place for trying. What was committed once stays readable.

**2. Understood.**

- Say in one line what you understood. Read `docs/hadi.md` first: what was decided is not asked again.
- Details that are open (where, when, with which words, what happens afterwards) you answer yourself, from the record, the code and the data.

**3. Built, and tried.**

- Everywhere the thing appears: the page, the search, the export, the permissions, the history. Something the library has no shape for goes to Hadi, not into one application. A fault: the cause is found before anything is touched.
- Something better seen beside it is proposed in one line and not built.
- Run the checks of what was touched, and no others: the full round comes once, in step 5 (`tests-run.md` of `build-line`). Then try it on the temporary version (`release.md`): each ask first, from the owner's own words, then the table of `reader.md`, then the lines of `checklist.md` the page can touch.
- **One line of proof for each ask:** `A012: pressed Save twice, one row was written`. "Done" is no answer. When nobody asked, as with a fault Claude found itself, the line says what was wrong and that it no longer happens. Its picture stands in the pull request or in `docs/shots/`, and shows made-up rows. One with real rows or names never goes on GitHub.

**4. Read by another.**

- They get `reader.md`, the owner's whole messages (handed to them, never written in a public repository), the two versions, the owner's earlier remarks, the rules, the functions of the old one where something is replaced, and the reference where there is one. **Never your explanation.**
- They start as soon as the change is committed. One full reading. What does harm is repaired in one go, and they read that repair and nothing else. What is harmless goes to `docs/asks.md` as `later` and holds nothing up. What harm is: `reader.md`.
- An ask that is missing, was misunderstood or has no proof stops the release.

**5. Released.** As `release.md` says: the full round of the checks once, on the version that goes out, and nothing of it again after a merge that changed no file. Before you say that it is finished look at the asks once more: each has its row, and its proof shows what was asked and not something near it. Add a line to `docs/hadi.md` if something was decided. The report is the reader's line for each ask with its picture, what you assumed, and `three-lines.md`. Whoever sent the remark gets an answer.

**Where the application has `hadi-gate`** each step is told when it happens (`node .github/hadi-gate.mjs …`):

| | Say |
|---|---|
| 1 | `git fetch`, `new "<name>" --way short`, for a fault with `--fault L002` (the piece that brought it, or `none`) and `--seen` with the day. Commit its file and push at once. One thing that changes a calculation, a rule or a permission goes this way too, with its `decide` (`gates.md`) |
| 3 | Open the pull request as a draft. `start 6`. The code committed: `pass 6 --note "<what was built>"`, `start 7`. Tried: `pass 7 --note "<the line of each ask>"` |
| 4 | `start 8`. Read: `pass 8 --note "<the reader's line of each ask>"` |
| 5 | Push all of it, this log too, and mark the pull request ready: the full round runs. Green: `check --pr <number>`, `merge <number>`, and no other way to merge. `merge` refuses a draft |

Never close a gate to make the check green. What it notes as odd goes into the report.

## Large work

The same five steps. What it adds to a small change:

| Step | More than in a small change | Read |
|---|---|---|
| 1 | An ask lands in a feature of the product page | `record.md`, the first time |
| 2 | The work is thought through to the end before the owner sees anything: the problem, the scope, the rules and figures, the flow, the plan. Then one message with one drawing | `stations.md` (1 to 5 and the plan of 6), `questions.md`, `owner.md`, `gates.md`, `skills.md` for which skill serves what |
| 3 | In batches cut into tasks, each batch with a sheet | `build-line`, `sheet.md`, `release.md` |
| 4 | The batch is read as a whole | `reader.md`, `reference.md` where there is one |
| 5 | The sheet goes to the conversation that coordinates before the release | `owner.md`, `release.md` |

The card is read by someone who sees nothing else. **One number or one rule** ("make the limit four") needs no more than this: the old and the new result on real rows with how many rows change, and what happens to what was recorded, with every page, export, message and earlier report that uses it. Then it is built, read and released as a small change is, by itself, so that it can go back alone and holds nothing up. Its line in `docs/system.md` changes with it, and every file that says the old one. That the owner asked for it is not yet the yes: the answer to the card is, and for a permission, or a rule that is no calculation, their own hand on GitHub instead (`gates.md`). A formula, a rounding, a new condition, or a number you propose yourself is first worked out as a rule: "The ground" in `stations.md`.

The way, by the name `hadi-gate` knows it under:

| The request | Way | Read |
|---|---|---|
| A new application or module. To build an old one again, take the way of repair first: what it does today must be known | `new` | `stations.md` |
| "طبق هادي", or work on the whole of an application that exists | `existing` | `existing.md`, then `stations.md` |
| Many faults, wrong records, code nobody dares to touch: صلح التطبيق, راجع التطبيق ده, مشاكل كتير | `repair`, and `short` for each clear fault in it | `repair.md`, then `stations.md` |
| One new page or feature in an application that has its record | `page` | "One page, one feature" in `stations.md` |

When records are found at risk, or figures that are wrong, say so, and their repair comes before anything else, each with the yes it needs: a new look on wrong figures only makes them believed. An application that got new colours and kept a confused flow has not had Hadi applied.

## At every step

- **One record,** `docs/hadi.md` in the application, read before anything else. Each decision is written there when it is taken, what was refused too. It points to the files that hold the rest: `docs/product.md` (what is built and when it counts as right), `docs/design.md` (the pages), `docs/system.md` (the rules and what stands behind the pages), `docs/tasks/README.md` (the work). A thing is written in one of them only, and work that changes it changes the file. The times and the yeses are in `docs/line/`, which nobody writes by hand. `hadi-gate` reads the others by the numbers of their rows (P001, R001, T001), so these and the headings of a task stay as they are, whatever the language of the text.
- **Look up facts:** the code, the data, the papers and the record. **Look at the thing itself:** the screen, the message, the row. Working means it was seen working, not that the tests passed.
- **Think of the worst day first:** pressed twice, two at once, no answer, half done.
- **Never in silence:** any of the five, a change to data that exists, to an address people use, the loss of a function.
- **Say only what was seen.** What was not run is written as not run.
- **Nothing is changed outside version control.** Before the first change see that the present state is saved and can be brought back.
- **What went wrong once** leaves behind a rule, a check or a test that would have caught it.
- **The strongest model plans, and reads what is dear** (`reader.md`); a lighter one builds a well written task. Each batch has a conversation of its own that starts from the files. Near the limit of use, finish the task at hand and write where the work stands.
- **Each page is read whole when its step comes,** and not remembered. The only copy is the repository `muhamedbeda10-sudo/Hadi-` on GitHub. When it cannot be reached the pages are in `node_modules/hadi-ui/skills/hadi/` from 0.10.1 on: say which version was read. A repair does not start before `repair.md` was read.
- **A piece finishes on the rules of Hadi it began with** (`gates.md`).

## Report

In short Egyptian Arabic, the result first and the lines of `three-lines.md` last: what went out, what was tried and what was not, what was assumed, what waits for the owner with your recommendation, and the version to go back to. For an application that exists add the table of rules: applied, partly, not, and why. For a repair: what was found by danger, what was repaired, what is only suspected, what was left.
