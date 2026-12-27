---
name: "fast"
description: "Hadi, fast: one page for a change in an application, with every check at the same moment. On trial; used only where docs/hadi.md of the application says so."
---

# Hadi, fast

**On trial** from 27 December 2026, by the owner's word, for ten changes in one application. There it takes the place of `small.md`. It holds only where `docs/hadi.md` of the application says "Way: fast"; everywhere else nothing changes. The application's own `CLAUDE.md` stands above it.

Read this page alone, unless a line sends you on.

## Dangerous

A change is dangerous when **the ask or a changed file** touches one of these: a calculation or a rule (a due date, a limit, a rounding, what is counted or refused), a permission or a sign-in, a delete, the database's structure or saved records, a step with no way back, a cost. Look at both; file names alone once hid a changed rule. In doubt it is dangerous. For it, open `../hadi/gates.md` before the first line of code and do what its table wants. Only that part takes the longer way, and it goes out alone.

A new page, or one divided anew, is large: `../hadi/SKILL.md`, with its drawing and one yes.

## 1. Ask

- Open the draft pull request **now**, before any code: its time is the start of the measure. Put the row in `docs/asks.md`.
- For each ask one line: `A001 done when: … Seen by: <the test>`. In the owner's words, with what is refused.
- What only the owner can say is asked once, now, on a card with a recommended answer. After that nothing is asked.

## 2. Build

- One ask, one commit, as small as is useful by itself. Asks that touch other files are built side by side.
- A fault: first a test that fails, then the repair, then its brothers.
- Everywhere it appears: other pages, search, export, print, permissions at the server, history, alerts.
- The worst day: pressed twice, two at once, no answer, empty, very long, someone who may not, old rows.
- Built again or moved: first list what the old one did, then tick each line.
- **One command before every push,** the basic tests the server would run. The application's `docs/hadi.md` names it. Red here is never pushed.
- Try each ask once on the temporary version, never on the real data (`../hadi/trial.md` when there is none yet).

## 3. Check: all at the same moment

Mark the pull request ready, and start these together. Nobody waits for another.

| Who | Looks at | When |
|---|---|---|
| The server | Every test, on the version that goes out | Always |
| The pictures | `hadi-measure` on each page that changed, and before beside after | A page changed |
| One reader who built none of it | Opens the temporary version in a browser and does the task to its end, then tries to break it (`../hadi/reader.md`, parts 1 to 5). A changed page: light and dark, desk and phone. An answer from the code alone is no review | Always, but for words, a colour, a place or a size ("Without a reader" in `../hadi/small.md`) |
| One specialist | The dangerous part alone: the example worked out by hand, one who may and one who may not, the copy brought back | Dangerous only |

They get the owner's words, the finish lines, the commit and the way to run it. Never the builder's explanation.

## 4. Repair: once, together

Wait for all of them, then repair everything in one go. Nothing goes out with a known fault.

- **Ordinary:** each fault gets a test that failed before the repair. The test closes it, and nobody reads it again.
- **Dangerous, or no test can show it:** who found it looks again, at that alone.
- The full round runs once more, on the version that goes out. The pictures of the pages the repair touched are looked at once more.
- Not right after two repairs: it leaves this release and is solved another way. The rest goes.

## 5. Release

It goes out by itself when: each finish line passes; the full round is green on this very version and none was skipped; the readers are done and each fault is closed as above; the trial stood apart from the real data; the version to go back to is written. What the application keeps for the owner's yes has it.

The text of the pull request ends with `Repairs: #12` when this change mends something an earlier release broke, or `Repairs: none`.

Then a short report in Egyptian Arabic: what works, what looks different and where, what was not tried or was assumed, the version to go back to.

## Which skill, and where a design comes from

An ordinary change opens this page and at most one more.

| The work has | Open |
|---|---|
| A new page | `plan-app` |
| Crowding, order | `arrange-screens` |
| A new look | `hadi-look` |
| A chart | `dataviz` |
| A new table, a link to another system | `plan-system` |
| A slow page, a very long list | `react-performance` |
| For the specialist: a sign-in, a permission, a file, an outside address | `security-review` |
| For the specialist: a calculation, stock, money | `code-review` |

A skill that is missing stops nothing: do its part by hand and say so.

A design comes from, in this order: the page as it is, with the application's own logo and colours; the library `hadi-ui`, its components and templates (`docs/components.md`, `docs/templates.md`); for a kind of page nobody has drawn yet, how known applications arrange it, for the order alone, drawn with the library.

## These rules stay still

This page changes at most once a week, and never during the trial. A new rule comes in as a test where that can be. The page stays under 1,000 words.

## The measure

`node <hadi>/bin/hadi-pace.mjs <owner/repository> --since 2026-12-27` reads the times from GitHub. The way is kept if ten changes have a median of 15 minutes or less from the first commit to the merge, and no more had to be mended afterwards than before.
