# The sheet

Part of the skill `hadi`: read `SKILL.md` first. One sheet for each batch, page or repair, that whoever builds, reviews or coordinates walks line by line, so that nothing is lost between them. A small change has none.

## The asks of large work

Each is a row in `docs/asks.md`, as in small work ("Asked" in `SKILL.md`).

- **Where it lands:** a feature (P), a task (T) or the piece (L). One that lands in a plan (stations 1 to 5) is a line in each of its batches. One that lands nowhere stops the plan of any piece. One that the agreed plan gives to a later batch does not hold this one.
- **Before the card is shown,** two readings that no program can do for you. The conversation once from its beginning: which ask has no row? Then the application's files: does each rule the owner gave stand in them, and does any file still say the opposite? Its instructions (`CLAUDE.md`), `docs/system.md`, `docs/design.md` and the older plans. The newest word of the owner counts, and the file that says otherwise is corrected now.
- **Before the release** each ask is tried from the owner's own words, and its proof is its row in the sheet. Where the merge of one task goes straight to the people, the batch is merged once, whole, after its review, or the task stays behind a switch and says so: `task T006 --hidden "behind the switch new-issue"`.
- **Whoever speaks with the owner** looks at the asks once more before saying that something is finished: does each have its row, and does its proof show what was asked, not only something near it?

## Its rows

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
- **What is looked at while it runs (S01 to S24):** a row for each line of the list in `checklist.md`, unless the row of pictures says that no page changes.
- **The pictures (D3):** the plan names every page **and every view** the piece builds or changes, each with a picture of its own, before the yes: `Orders, by station \`docs/shots/orders.png\`; Orders, late ones \`docs/shots/late.png\``. A tab, a dialog and what the phone shows differently are views. "Before and after" names nothing. Names are divided by `;`, and each is used once. The builder puts a new picture of each as it became, under the same names, taken from the temporary version. When a view leaves the plan after the yes, show it and say `yes 6` again. A picture is an image, a PDF or a drawn page (`.html`) in the repository. A piece that changes no page says `not needed: why`. The reader of the plan compares the names with the tasks, one by one: a view that nobody named is what a program cannot see.
- What the stations, the tasks and the test sheet already hold is not written here again. The sheet points to it.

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

**What the reviewer is given:** `reader.md`, the request, the task and the version, and also what the person remarked before on the same thing, the functions of the old program where there is one, and the reference where the work is held to one: they work its results out from there, not from the code (`reference.md`). Never the builder's explanation. In a trial with planted faults it was these remarks and functions that made readers find them, not a longer list.

## What the program refuses

`yes 6`, `pass 7`, `pass 8` and the check before a merge refuse a missing row, an empty box of that stage, a proof that does not open, an ask that lands nowhere, and a column that was committed together with what it is about or before it. A plan that had its yes before there were checklists goes on without one, and what was reviewed and merged is not judged again.

A row that was merged, of an ask or of a sheet, is not taken away: it stays and says `refused: why` or `not needed: why`.

A page or view in D3 without a picture of its own, or that the plan showed and the builder does not, is refused too. So are C10 and C11 while they name no row (E) and do not say why they are not needed, or name one that is not in the sheet. A row of your own that is not needed waits for `told: …` in the last column.

A remark (S01 to S24) without its answer from the builder (S10 apart) and from the reviewer is refused, and so is one that says neither what was measured nor which picture shows it. An ask that only a line of code answers is refused, and in a short change one that the notes of `pass 7` and `pass 8` do not answer under its number. Work whose plan got its yes from an older check is not held to these; the check says so, and you walk the list all the same.

It cannot see an ask that was never written down, a view that was never named, whether a proof shows what the line says, or whether two columns were filled by two different hands: it sees only separate commits. Those are yours.
