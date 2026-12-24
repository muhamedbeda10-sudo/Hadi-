# The checklist

Part of the skill `hadi`: read `SKILL.md` first. One sheet for each batch, page or repair, that whoever builds, reviews or coordinates walks line by line, so that nothing is lost between them. A short change has no sheet, but its asks are proved too.

## What the person asked for

`docs/asks.md` holds every ask of the person, one row each, written the moment it is said. A message with three asks is three rows. A remark, a correction and a "by the way" are asks too.

```md
# Asks
| No. | Asked | Date | Lands in |
|---|---|---|---|
| A001 | Refuse a fourth open issue | 2026-01-02 | P004 |
| A002 | Print the slip in two copies | 2026-01-02 | later: with the reports |
```

"Lands in" names what carries it: a feature (P), a task (T) or a piece of work (L). Otherwise `later: why`, `refused: why` or `not needed: why`. An ask that lands in a plan (stations 1 to 5) is a line in each of its batches. One that lands in a short change is proved in one line under its number, where the reviewer reads it: "Before the release", below. An ask that lands nowhere stops the plan of any piece. **In a public repository** the file stands there too, since `hadi-gate` reads it nowhere else, and holds only what anyone may read: the ask in neutral words, with no name of a person, a customer or the company, no item code, no real figure and no quotation. The person's own words, and what cannot be said so, stay in a private place of the project (its conversation, its memory) under the same number: `A004: a change to who may see a page; the words are kept privately`. The same holds for all that the line keeps in the repository: `--says`, `--note`, `told:`, decisions, the papers in `docs/`, the text of a pull request, and pictures, which show invented data. What was committed once stays readable in the history.

**Before the release,** in large and small work alike, the asks come first of all that is tried:

- **From the person's own words,** as they said them, and not from the plan made of them. For each: is it there, is it what they meant, does it work? Each is tried on the temporary version, and answered with what was done and seen, and a picture or a measure. "Done" is no answer.
- **The reviewer gets the person's whole messages,** not only the rows, and reads them before the change. First they say which ask has no row, then for each ask what they saw themselves.
- **One that is missing, was misunderstood or has no proof stops the release.** Two ways to understand it: ask. An ask that the agreed plan gives to a later batch does not hold this one. Only the person puts an ask off or takes it back: a `later` or `refused` of your own is asked about before the release. The row then says so with its date.
- **Where the line stands:** in a batch, a page or a repair the ask's row in the sheet. Where the merge of one task goes straight to the people, the batch is merged once, whole, after its review, or the task stays behind a switch and says so: `task T006 --hidden "behind the switch new-issue"`. In a short change no new file: one line for each ask, `A012: pressed Save twice, one row was written`, by the builder in `pass 7 --note` and by the reviewer in `pass 8 --note`, both kept in `docs/line/`. Without `hadi-gate`, in the text of the pull request. The picture stands in the pull request, or in `docs/shots/`. When nobody asked, as with a fault Claude found itself, the line says what was wrong and that it no longer happens.

**Before a plan is shown,** two readings that no program can do for you:

- The conversation once from its beginning: which ask has no row?
- The application's files: does each rule the person gave stand in them, and does any file still say the opposite? Its instructions (`CLAUDE.md`), `docs/system.md`, `docs/design.md` and the older plans. The newest word of the person counts, and the file that says otherwise is corrected now.

## The sheet

`docs/checks/L002.md`, written by `node .github/hadi-gate.mjs checklist` after `start 6`, when the tasks are saved. It puts in the rows itself: each ask that lands in this piece, each feature and each rule of its tasks, the nine connected places, what is old or switched off, the two drawings, and the pictures. When something is added later, say `checklist` again: it adds the rows and leaves the rest as it is. A row of your own is E001 and on.

| No. | Line | In the plan | Builder's proof | Reviewer opened | Coordinator |
|---|---|---|---|---|---|
| A001 | Refuse a fourth open issue | T006 | `docs/shots/fourth-refused.png` | `docs/tests.md` "row 4: refused, seen" | told: shown, agreed |
| C5 | Reports, print and export | not needed: nothing of it is printed | | | |
| C8 | Alerts and automatic steps | T007 | `src/alerts.ts:40` | not seen: no phone was at hand | told: tries it tomorrow |

- **Connected places (C1 to C9):** pages; data; work in the background and links; search and filters; reports, print and export; permissions; history; alerts; figures. Each is looked at, also when the answer is that nothing changes there.
- **Something old is built again (C10):** each function it had, and each correction the person ever made to it, is a row of its own (E): the task that keeps or changes it, or `not needed: gone, and why`. What goes is told to the person. "In the plan" of C10 names each of those rows, not only the first and the last. Get the functions from the old program itself, and the corrections from the old conversations and files.
- **Something is switched off (C11):** a job, a page, a service, an account. Each thing that hung on it is a row (E): a report it filled, a message it sent, a check it made. Its "In the plan" is the task that moves it, or `not needed: who or what does it from then on`.
- **The two drawings (D1, D2):** the parts and the tables, as they are after this piece, in the page the person reads (`docs/system.md` or what it points to).
- **What is looked at while it runs (S01 to S24):** a row for each line of the list below, unless the row of pictures says that no page changes.
- **The pictures (D3):** the plan names every page **and every view** the piece builds or changes, each with a picture of its own, before the yes: `Orders, by station \`docs/shots/orders.png\`; Orders, late ones \`docs/shots/late.png\``. A tab, a dialog and what the phone shows differently are views. "Before and after" names nothing. Names are divided by `;`, and each is used once. The builder puts a new picture of each as it became, under the same names, taken from the temporary version. When a view leaves the plan after the yes, show it and say `yes 6` again. A picture is an image, a PDF or a drawn page (`.html`) in the repository. A piece that changes no page says `not needed: why`. The reader of the plan compares the names with the tasks, one by one: a view that nobody named is what a program cannot see.
- What the stations, the tasks and the test sheet already hold is not written here again. The sheet points to it.

## What is looked at while it runs

The owner's remarks that hold for every application, in one list. Claude walks it with the application open, line by line, in two places:

- **On the temporary version, before the release** (`release.md`): every page the change touched and those that use the same thing. The first time an application takes this list, all of its pages.
- **On the running version, after it:** the same pages, by looking only, through the application's own pages. The real rows show what made-up ones hide, so S03, S04, S06, S13 and S20 are looked at again. Nothing is written there and no trial record is made. It is answered in the report with words or a measure: a picture with real rows is never saved in the repository.

| No. | What must be seen | How |
|---|---|---|
| | **The space** | |
| S01 | No line above the work is spent on the name of the page (the menu says it; a record keeps its own) or on the search alone. One bar, what needs a look, and the few figures or steps that were agreed | By eye, and by the count of S03 |
| S02 | The table runs to the foot of the window, its head and its total stay in sight, and no blank area stands under a short block beside a long one | Measured |
| S03 | Enough rows in view: 7 at 1280×720 and 13 at 1890×930, where the page has no figure of its own agreed | Measured |
| S04 | The page never scrolls sideways, at any width. A daily table does not either at 1280, with its columns as they start | Measured |
| S05 | Columns are made wider and narrower by hand as in Excel, the table larger and smaller, and both are kept for the next visit | Tried |
| S06 | Nothing is cut, covered or doubled: words, the ring of the focus, a second scroll bar. A code, a date and a figure keep to one line | Measured, then by eye |
| S07 | Nothing moves by itself when counts or rows arrive late | Measured |
| S08 | No frame in a frame, no card around one sentence, no column that is empty or says the same in every row | By eye |
| | **What matters** | |
| S09 | The page tells its story: its headings and figures, read from the top, are sentences a supervisor would say. What costs most to miss stands first | By eye: write the sentences down |
| S10 | In five seconds, someone who did not build it says what needs doing now | By eye, the reviewer |
| S11 | What changes no decision is not in sight, and it is said where it went | By eye |
| S12 | A row that needs something says why in words, and its answer is a button in that row | By eye |
| S13 | Each figure says what it counts, what it is held to and how it was worked out when the mouse rests on it. The same figure is the same number on every page | Tried, and compared between pages |
| S14 | On a desk, details open beside the work and do not cover it | Tried |
| | **One form for one thing** | |
| S15 | An empty cell, a date, a unit, a choice of the same kind: one form on every page. Not known is a dash, never 0 | `hadi-check` for tables and fields, then by eye |
| S16 | No abbreviation or code that needs explaining, one word for one thing, the words of the floor | By eye |
| S17 | The bar of each page has one order: views, what narrows the rows, actions at the far end. No ragged third line | By eye |
| S18 | Colours come from the application's own style, one meaning each, and a state has its sign and its word too | `hadi-check`, then by eye |
| | **The work itself** | |
| S19 | The main task runs from its beginning to its end without leaving the application, nothing is typed twice, and it takes no more presses than before | Tried, counted |
| S20 | The records and figures make sense: nothing doubled, impossible, missing or different between two pages. What is odd is told, never corrected in silence | Tried, with questions to the database |
| S21 | Going back returns to the same place, with the same filters and the same row | Tried |
| S22 | An action on many rows says how many before it runs, and one that cannot be undone asks | Tried |
| | **Everywhere** | |
| S23 | On a phone (390): what needs a look first, then the rows, controls of 44px, the page not sideways | Measured, then by eye |
| S24 | Light and dark, each language, the longest real words: all of it can be read | Measured, then by eye |

**Where two pull against each other:**

- **Many columns, and no sideways scrolling (S04).** Being able to read comes first: letters are never made smaller to fit. The columns the daily decision needs stand in sight, words may take two lines, and what only explains goes beside the row or behind one press. A table that must compare many columns, such as a plan over days, scrolls inside its own frame with its first column in place, and the page still does not.
- **Use the whole screen, and keep it calm.** The space goes to the work. The gaps between groups stay, and an empty corner is not filled for its own sake.
- **This list, and what was agreed for an application.** Its shape, its style and its own figures stand, when they are written in `docs/design.md` or `docs/hadi.md`. The line then names the file and its words.
- **Two remarks that differ:** the later one holds, and the list is corrected.

**How a line is answered.** With what was seen and a picture or a measure: S03, "8 rows at 1280×720", `docs/shots/orders.png`. Never "fine". Otherwise `not needed: why`. In a batch, a page or a repair they are rows of its sheet. "In the plan" stays empty there, or says `not needed: why`. The builder and the reviewer each answer with a picture, a place that opens, or a measure in words with its number. S10 is the reviewer's: the builder may leave it empty. For a short change only the lines its page can touch are walked, and they are answered in the report. Measured means a number read in the browser and not a guess from the picture.

**What is found.** What the change broke or made worse, and everything on a page it built or arranged anew, is repaired before the release. What stood wrong before is not mixed into the change: it becomes the next piece of work, by danger, so that an urgent repair is not held up by an old page. A wrong record or figure is told at once. What needs another division of a page or a changed calculation is a proposal to the owner.

**The list changes when the owner says so,** at any time: a line is added, changed or taken out. For every application it is changed here, with the same line in `hadi-gate`, and reaches each with the release of Hadi that it takes. For one application it stands under "Its own remarks" in its `docs/hadi.md`, holds from that moment, and is walked with this list.

## Who fills what, and when

| Column | Who | When |
|---|---|---|
| In the plan | Who plans | Before the yes to the plan: the task that does it, or `not needed: why` |
| Builder's proof | Who builds | Before `pass 7` |
| Reviewer opened | Who reviews, and did not build | Before `pass 8`: what they opened themselves, not the builder's proof copied |
| Coordinator | Who speaks with the person | Before `pass 8`: each ask, and each line that was not seen |

**Each fills their own column only, in a commit of their own,** after the one it is about. When a proof changes, the reviewer opens that line again and writes what they opened, with the date. What the reviewer could not see is told after they wrote it, not before. Where one conversation does all, the reviewer is a separate reader that is given the request, the task and the version; what they write is saved as they wrote it.

**A box holds a proof that opens, never "done":** a file with its line (`src/issue.ts:42`), a file with its words in quotes (a `|` in them is written `\|`), or a picture in the repository. An address on the web may stand beside it and does not count, since it can change; the name of a version neither, since it is gone when the change is merged as one. A remark (S01 to S24) may also be answered with a measure in words. For an ask (A) a line of code or a test alone is not enough, since nobody opened it: a picture, or in quotes the row of `docs/tests.md` that says what was done and seen. Two other things may stand there:

- `not needed: why`. In the plan it frees the line from the builder and the reviewer. An ask still gets the coordinator's answer.
- `not seen: why`, when it could not be looked at. That is honest and no fault. It goes to the person: the coordinator tells them and writes `told: what they answered`. On an ask (A), the pages (C1), the pictures (D3) and the remarks (S01 to S24) it holds a release that would go out by itself. The check repeats these lines in its result, so put them in the report.

**What the reviewer is given:** the request, the task and the version, and also what the person remarked before on the same thing, and the functions of the old program where there is one. Never the builder's explanation. In a trial with planted faults it was these remarks and functions that made readers find them, not a longer list.

The coordinator looks at the asks once more before saying that something is finished: does each have its row, and does its proof show what was asked, not only something near it.

## What the program refuses

`yes 6`, `pass 7`, `pass 8` and the check before a merge refuse a missing row, an empty box of that stage, a proof that does not open, an ask that lands nowhere, and a column that was committed together with what it is about or before it. A plan that had its yes before there were checklists goes on without one, and what was reviewed and merged is not judged again.

A row that was merged, of an ask or of a sheet, is not taken away: it stays and says `refused: why` or `not needed: why`.

A page or view in D3 without a picture of its own, or that the plan showed and the builder does not, is refused too. So are C10 and C11 while they name no row (E) and do not say why they are not needed, or name one that is not in the sheet. A row of your own that is not needed waits for `told: …` in the last column.

A remark (S01 to S24) without its answer from the builder (S10 apart) and from the reviewer is refused, and so is one that says neither what was measured nor which picture shows it. An ask that only a line of code answers is refused, and in a short change one that the notes of `pass 7` and `pass 8` do not answer under its number. Work whose plan got its yes from an older check is not held to these; the check says so, and you walk the list all the same.

It cannot see an ask that was never written down, a view that was never named, whether a proof shows what the line says, or whether two columns were filled by two different hands: it sees only separate commits. Those are yours.
