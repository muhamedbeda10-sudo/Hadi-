# What the owner sees, before and after

Part of the skill `hadi`: read `SKILL.md` first. Three short things in the application's own conversation. None is a new document and none is a new yes: each is made from what the record holds already. The owner may be reached through a conversation that coordinates. Where there is none, the drawing goes to the owner directly, and the sheet is the reviewer's and waits for nobody.

| | A small change | Large work: a new application or feature, a batch, a page, a large repair |
|---|---|---|
| Before the code | Nothing | One drawing and all the questions, with the plan |
| Before the release | The reviewer's own answer is the sheet. Nobody waits | The sheet, and a line from the conversation that coordinates |
| After it | Three lines | Three lines |

## Before the code: one drawing and the questions

This is how the yes to the plan is asked for (`ask 6`, `yes 6`; for a page its one yes). It takes the place of any other way of asking for it. After the reader of the plan is done, one message holds:

1. **One drawing of what they will see:** the page as it will be, with rows that look like the real ones, what is new marked 1, 2, 3. Each further page or view of the piece stands under it, small. Pages agreed at station 5 are shown again, not drawn anew. Where no page changes, it is the old and the new result side by side on a few rows, or the way a record goes.
2. **What will be there and what will not,** a line for each ask.
3. **All the questions in one go,** as `questions.md` has them: each one sentence, two to four answers, the recommended one first, and what another answer would change. Each of the five that wait (`gates.md`) stands apart with an answer of its own.

It has to make sense to someone who sees nothing else, since it is carried to the owner as it is. **What comes back counts as a yes only in the owner's own words:** what the conversation that coordinates says itself is news and not an approval. 

The questions of stations 1 to 4 go in rounds, since one answer opens the next. These are what is left for the plan, and they go once, together with the plan. An answer that changes a task is worked in, whoever read the plan reads that task again, and then the yes is written down. The owner is not asked again, unless the answer opened a new question or the change goes beyond it.

Meanwhile go on with what no answer changes: the place for trying, its made-up rows, reading the code that will be touched. The first code of the piece waits.

## Before the release: the sheet

One table in the conversation, written while the reviewer reads, on the temporary version:

| | Asked, in the original words | Seen in the trial | |
|---|---|---|---|
| A012 | "…" | the picture, or what was done and seen | done, missing |

- **It is the rows A of `docs/checks/L….md` with their pictures** (`checklist.md`), beside the original words, which stand only here and never in a public repository. A small change has no such file: there the reviewer's one line for each ask is the sheet (`reader.md`), with the picture where a page changed.
- **A missing point stops the release,** whoever finds it.
- **Large work waits for one line from the conversation that coordinates:** "all there", or the points that are not. It holds the sheet against the owner's words as it knows them, some said elsewhere. That line is a comparison. It opens nothing that waits for the owner, and it never takes the place of the reviewer. In the sheet's Coordinator column it is written as what it is: `told: compared by the coordinating conversation 16:10`.
- **The wait is short and never idle.** The review, its repairs, the settings, the way back and the next piece go on. When the review is done, an hour has gone by since the sheet and no line came, the reviewer's comparison counts, the release goes out, and the report says that no line came. In the Coordinator's boxes for the asks the application's own conversation then writes what is true, `told: shown in the conversation 16:10, no line came`. Never so when a point is missing, or when something waits for the owner.
- **The sheet is about the version that goes out.** After a repair the reviewer looks again at each point it touched, on the new version, and its picture and answer are replaced. A line that came before still holds for the other points; for these it is asked again only when what the owner sees became different.
- **A picture with real rows or names never goes on GitHub,** not into a pull request either, at any station. The trial has made-up rows, and pictures come from there. One with real rows is shown in the conversation only.

## After it: three lines

At the end of the report, always these three in this order and in English, so that a week of them can be added up:

```
Piece: L012 short | orders | 2026-12-24 10:05 to 11:20 UTC | 75 min
Held up: 23 min waiting for the build; 6 min waiting for a yes
Got past: review, seen in the trial: the total left out returns
```

- The number and the way, the application, from the first ask to the end of the deployment, or to the end of the work where nothing was released. `about` before a time that no record holds.
- **The times come from records and not from memory:** `docs/line/L….json`, the commits, the runs on GitHub, the messages. The clock runs on while something is waited for.
- `Held up` is each wait of five minutes or more, with what for. `Got past` is each fault that a step should have seen and a later one did: the step it got past, where it was seen, and the fault. Otherwise `none`. More than one: divided by `;`.
- A fault that shows after the release gets a line of its own when it is known: `Got past: L012, trial, seen by a user: …`.
