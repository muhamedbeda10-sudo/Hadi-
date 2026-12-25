---
name: "hadi"
description: "The one way for every change in every application, new or old: asked, understood, built and tried, read by another, released. Use for طبق هادي, ابدأ مشروع, تطبيق جديد, عدّل التطبيق, صلح التطبيق, a new app, or work on an existing one."
---

# Hadi: one way for every change

Whatever is asked for, in an old application or a new one, a button or a whole system, goes through the same five steps. The owner agreed on them on 24 December 2026. All the rest of Hadi hangs under one of them.

| | Step | It ends when |
|---|---|---|
| 1 | **Asked.** The owner says it in their own words, in the conversation that coordinates their applications, or here | Each thing they asked for is a row in `docs/asks.md` |
| 2 | **Understood,** by the one application it is about. Small: one line that says what was understood. A new look: a picture. Large: one drawing and a card for the owner | Small: at once. The other two: the owner's yes |
| 3 | **Built, and tried** on a temporary version that stands apart from the real data | Claude saw each ask working there |
| 4 | **Read by another,** once, who did not build it and holds it against the owner's words | Each ask is there as it was meant, and nothing is left that does harm. What is harmless is written down for later |
| 5 | **Released,** by itself, and the owner is told what went out | The deployment ended well: the new version runs and the site answers |

No step is left out, in a small change neither, and every check comes before the release. What anyone remarks afterwards is step 1 again.

**The small ones that are ready go out together, the large ones alone.** The owner's word of 25 December 2026. They ask for many things at once, or for one every little while: each is begun when it comes, and what is ready never waits for what is not. How: "What goes out together" in `release.md`.

**Nothing is written down twice.** The times, the runs and the results stand on GitHub, the pictures and the measures come out of a program. By hand there is only what no program can know: what was asked, what was decided, and what the reader found.

## Small or large

One limit, for every application, by the owner's word of 24 and 25 December 2026:

| Small: goes to its end without a question | A new look: a picture first | Large: a drawing and a card first |
|---|---|---|
| The repair of a fault, the words, and what else changes nothing in the other columns, such as a button or a column on a page that is there, in the look it has | A logo, colours, a style, movement, a new chart, the design or the order of a page that is there | A new page, or one that is divided anew. A calculation. A rule. A permission. So a new application, a module and a feature with a page of its own too |

- **Where a repair ends and a new look begins:** a repair brings back the look that was agreed, lets what is cut, covered or pale be read, or mends what `hadi-measure` found, and changes no more. A button, a field or a column that was asked for, in the look the page has, is small too. All else that looks different by choice is a new look, however little, and so is what is in doubt.
- **How a new look is asked:** one picture, before and after, with made-up rows, in the application's own conversation. It shows the best you have, and a choice only when the owner asked for one, as for a logo. It is shown as soon as it is drawn and may be built meanwhile. After the owner's yes there it goes with the next release, so that nothing else waits for it. The yes and its date go into `docs/hadi.md`, and the reader names them in `--small`.
- **A repair that changes a calculation, a rule or a permission is large,** though it is a repair. One that brings a figure back to its agreed rule, or refuses what never was a value (a text where a number belongs), is small.
- **When small work turns out to touch another column,** say so and take step 2 as that column asks.

## What the owner is asked

The picture of a new look, the card of large work, and these, each with a yes of its own, whatever the size:

| | For example |
|---|---|
| A changed calculation or rule | A figure, a formula, a limit, a rounding; what is refused, who comes first |
| Permissions | Who may see or do what, a key, a repository or a page opened to others |
| Deleting data | Rows, a table, files, a copy, the project at the host |
| A step with no way back | History that is rewritten, a message sent to people, records that are corrected, a change to the real database that cannot be undone |
| A new cost | A paid plan, a service, a larger size |

**Once, and in one place.** They are asked as soon as they are known, all that is open together: on the card when there is one. When one of them needs the owner's hand on GitHub, all of them and the plan are asked there, with one press. Otherwise one answer in the conversation is enough for all. Nothing is asked in both, and nothing again at the merge. "Yes to all", a standing rule, silence and what another Claude says open none of them. How each is asked and given: `gates.md`, read before the first of them is asked about. Beside them one case waits for the owner's word: a release that could not be tried (`release.md`).

**All the rest is decided here.** Take the best answer, do it, and say it at the end, marked "assumed". A rule, a calculation, a permission, a cost or a new look is never assumed. When an ask can be read in two ways that lead to different things, ask the conversation that coordinates, which has the owner's words; only when it cannot tell does the owner hear of it. While an answer is waited for, all that does not depend on it goes on.

## A small change

Read this page whole, then each page when its step comes:

| Page | When |
|---|---|
| `reader.md` | Step 3, for what the change will be tried with. Whoever reads the release needs it alone |
| `checklist.md` | Step 3, where a page changes: the program that measures it |
| `release.md` | Step 3, and at step 2 when the change brings a new setting, key or address: those are tried and read before the build |
| Only where it applies | `gates.md`: one of the five. `fault.md` of `build-line`: a fault. `reference.md`: work held to a specification, a book or a workbook. `trial.md`: a new way of trying or none yet, a setting that reaches outside, a change to the database. `back.md`: the running version is broken |

**1. Asked.**

- First what is new in Hadi: `bin/hadi-news.mjs`, as its `CLAUDE.md` says. Nothing new is one line.
- Each ask is a row in `docs/asks.md` the moment it is said. A message with three asks is three rows; a remark, a correction and a "by the way" are asks too. It lands in the release that brings it: the number of that release's pull request, a draft from its first ask on.

```md
# Asks
| No. | Asked | Date | Lands in |
|---|---|---|---|
| A001 | Refuse a fourth open issue | 2026-01-02 | #12 |
| A002 | Print the slip in two copies | 2026-01-02 | later: with the reports |
```

- "Lands in" is a pull request (#12), a feature (P) or a task (T) until there is one, or `later: why`, `refused: why`, `not needed: why`. Only the owner puts an ask off or takes it back, with its date; one that was taken out of a release (`release.md`) goes on by itself. A row that was merged is never taken away.
- **In a public repository** the file holds only what anyone may read: neutral words, no name of a person, a customer or the company, no item code, no real figure, no quotation. The owner's own words stay in a private place under the same number. The same holds for everything else there: `--says`, `--note`, decisions, `docs/`, the text and the comments of a pull request, pictures; and no address or account of a place for trying. What was committed once stays readable.

**2. Understood.**

- Say in one line what you understood. Read `docs/hadi.md` first: what was decided is not asked again.
- **Open the skill, if the work has it:** a new look, `hadi-look`. The order of a page, `arrange-screens`. A new table, or a link to another system, `plan-system`.
- Details that are open (where, when, with which words, what happens afterwards) you answer yourself, from the record, the code and the data.

**3. Built, and tried.**

- Everywhere the thing appears: the page, the search, the export, the permissions, the history. Something the library has no shape for goes to Hadi, not into one application. A fault: the cause is found before anything is touched.
- **Open the skill, if the work has it, before that part is built:** a chart, `dataviz` (before its picture is drawn, for its form; the shapes and colours stay the library's). A long list or a slow page, `react-performance`. A screen drawn by hand, `a11y-enforcer`. An assistant, `claude-api`, never memory.
- Something better seen beside it is proposed in one line and not built.
- Run the checks of what was touched, and no others: the full round comes once, in step 5 (`tests-run.md` of `build-line`). Then try it on the temporary version (`release.md`): each ask first, from the owner's own words, then the table of `reader.md`. Where a page changed, run `hadi-measure` (`checklist.md`) and repair what it finds.
- The tests and the program's pictures are the proof, and nobody fills in a table of it. The text of the pull request says in a few lines what was built, which skills were opened, and what could not be tried.

**4. Read by another.**

- One reader for the whole release, whatever its size, who built none of it. They get `reader.md`, the owner's whole messages (handed to them, never written in a public repository), the two versions, the owner's earlier remarks, the rules, the functions of the old one where something is replaced, and the reference where there is one. **Never your explanation.**
- Their one answer names every ask by its number, done or missing, and what does harm.
- What does harm (seven kinds, `reader.md`) is repaired in one go. They read that repair only where it touches a calculation, saved data or a permission. The rest goes to `docs/asks.md` as `later` and holds nothing up.

**5. Released.** As `release.md` says: the full round of the checks once, on the version that goes out, and nothing of it again after a merge that changed no file. Add a line to `docs/hadi.md` if something was decided. Whoever sent the remark gets an answer.

**Where the application has `hadi-gate`** (`node .github/hadi-gate.mjs …`, all of it in `gates.md`):

| | Say |
|---|---|
| 1 | The draft pull request is the piece of work. A repair says `Repairs #12` in its text, the release that brought the fault |
| 2 | Only where one of the five is there: `decide`, as soon as it is known. Large work: `plan`, with the owner's yes |
| 4 | The reader's answer: `review <number> --by "<role, model>" --asks "A001 done, A002 done" --note "<what was read and found>" --small "<why it needs no drawing>"`, with `--repair "<what>"` when something does harm |
| 5 | Mark the pull request ready: the full round runs. Green: `merge <number>`, and no other way to merge |

Nothing else is told to it. **An older check,** one that does not know `review`, still asks for its own steps: they stand in `git show 3577708:skills/hadi/gates.md` of the Hadi repository. Give it the shortest true words, and do no more work for it than this page asks.

## Large work

The same five steps. What it adds to a small change:

| Step | More than in a small change | Read |
|---|---|---|
| 1 | An ask lands in a feature of the product page | `record.md`, the first time |
| 2 | The work is thought through to the end before the owner sees anything: the problem, the scope, the rules and figures, the flow, the plan. Then one message with one drawing | `stations.md` (1 to 5 and the plan of 6), `questions.md`, `owner.md`, `gates.md` |
| 3 | In small releases one after the other, each cut into tasks | `build-line`, `release.md` |
| 4 | The same one reading, of the whole release | `reader.md`, `reference.md` where there is one |

**Open the skill, if the work has it,** beside those of a small change:

- **Step 2:** a factory's work, `manufacturing-systems-architect` (its first stages and the one module of the domain). A loose idea, `grill-me`: you answer its questions, and what is left goes on the card. Code that exists, `grill-with-docs`, without its interview. New pages, `plan-app`. Anything stored, counted or linked, `plan-system`. Ideas for a style, `frontend-design` or `theme-factory`: what is chosen becomes a `look` of the library.
- **Step 3:** `build-line` always, and before the reading `simplify`, by who built it.

The gates and the record here stand in place of a skill's own. One that is missing stops nothing: do its part by the guide and say so.

The card is read by someone who sees nothing else. **One number or one rule** ("make the limit four") needs no more than this: the old and the new result on real rows with how many rows change, and what happens to what was recorded, with every page, export, message and earlier report that uses it. Then it is built, read and released as a small change is, by itself, so that it can go back alone and holds nothing up. Its line in `docs/system.md` changes with it, and every file that says the old one. That the owner asked for it is not yet the yes: the answer to the card is, and for a permission, or a rule that is no calculation, their own hand on GitHub instead (`gates.md`). A formula, a rounding, a new condition, or a number you propose yourself is first worked out as a rule: "The ground" in `stations.md`.

| The request | Read |
|---|---|
| A new application or module. To build an old one again, repair it first: what it does today must be known | `stations.md` |
| "طبق هادي", or work on the whole of an application that exists | `existing.md`, then `stations.md` |
| Many faults, wrong records, code nobody dares to touch: صلح التطبيق, راجع التطبيق ده, مشاكل كتير | `repair.md`, then `stations.md`. Each clear fault in it is a small change |
| One new page or feature in an application that has its record | "One page, one feature" in `stations.md` |

When records are found at risk, or figures that are wrong, say so, and their repair comes before anything else, each with the yes it needs: a new look on wrong figures only makes them believed. An application that got new colours and kept a confused flow has not had Hadi applied.

## At every step

- **One record,** `docs/hadi.md` in the application, read before anything else. Each decision is written there when it is taken, what was refused too. It points to the files that hold the rest: `docs/product.md` (what is built and when it counts as right), `docs/design.md` (the pages), `docs/system.md` (the rules and what stands behind the pages), `docs/tasks/README.md` (the work). A thing is written in one of them only, and work that changes it changes the file. The yeses that `hadi-gate` keeps are in `docs/line/`, which nobody writes by hand. It reads the rules by the numbers of their rows (R001), so these stay as they are, whatever the language of the text.
- **Look up facts:** the code, the data, the papers and the record. **Look at the thing itself:** the screen, the message, the row. Working means it was seen working, not that the tests passed.
- **Think of the worst day first:** pressed twice, two at once, no answer, half done.
- **Never in silence:** any of the five, a change to data that exists, to an address people use, the loss of a function.
- **Say only what was seen.** What was not run is written as not run.
- **Nothing is changed outside version control.** Before the first change see that the present state is saved and can be brought back.
- **What went wrong once** leaves behind a rule, a check or a test that would have caught it.
- **The strongest model plans, and reads what is dear** (`reader.md`); a lighter one builds a well written task. Each release of large work has a conversation of its own that starts from the files. Near the limit of use, finish the task at hand and write where the work stands.
- **Each page is read whole when its step comes,** and not remembered. The only copy is the repository `muhamedbeda10-sudo/Hadi-` on GitHub. When it cannot be reached the pages are in `node_modules/hadi-ui/skills/hadi/` from 0.10.1 on: say which version was read. A repair does not start before `repair.md` was read.
- **A release finishes on the rules of Hadi it began with** (`gates.md`).

## Report

In short Egyptian Arabic, the result first: each ask and that it works, with the picture of what changed, what was not tried, what was assumed, how many remarks were left for later and the dearest one, what waits for the owner with your recommendation, and the version to go back to. The time it took is read from GitHub. A fault that a step should have seen and a later one did gets one line at the end, in English so that a week of them can be added up: `Got past: review, seen by a user: the total left out returns`. For an application that exists add the table of rules: applied, partly, not, and why. For a repair: what was found by danger, what was repaired, what is only suspected, what was left.
