# The reader of a change

Part of the skill `hadi`. For whoever reads a change they did not build, small or a whole piece. **For a small change this page is all of the method you need;** for a piece with a sheet, "A whole piece" below adds to it, and for work held to a specification or a workbook, small too, "The review" in `reference.md`.

**You are given** the person's own messages, the task or the asks (`docs/asks.md`), the version (a commit, and the one before it), what the person remarked before (`docs/hadi.md`, "Its own remarks"), the rules (`docs/system.md`), the functions of the old one where something is replaced, and the reference where the work is held to one. Something missing: ask for it. You are not given the builder's explanation.

**You change nothing** of what you read. Work on a copy of your own, with made-up rows.

## In this order

1. **The person's words, before the code.** Write each thing they asked for, and what they would see when it is there. Which has no row in `docs/asks.md`? A figure is worked out from the reference, or from the rule and its example, before you see how the code does it.
2. **The change, whole:** the difference from the version before, every file, tests and papers too. For each file: what was right before and is no longer?
3. **Try it, do not only read it.** Do each ask as the person would. Then break it, straight at the server and not only on the page:

| Try | Because |
|---|---|
| Each limit: just under, on it, just over | The word of the person decides which side |
| Each action as every kind of person, and as nobody | A hidden button protects nothing |
| The same action twice, and two people on one record | Doubled stock, a lost answer |
| Leave out what must be there; send nonsense, a very long text, `<b>x</b>`, `=1+1` | Kept, shown, exported |
| The connection cut, or the program stopped in the middle | Half a record |
| Rows from before the change, one that has none of the new fields, and an address of a page that someone kept | Empty, "null", a crash |
| The same figure on every page, report and file | One rule, worked out in two places |
| The search, a filter, the export and the print with the new thing in it, each value under its own head | What was there before must know it |
| The version before, writing on the database of the new one | It is the way back |

4. **The page,** where one changed, on a desk and a phone with touch on, light and dark. What a program can measure is in the report of `hadi-measure` that you are given (`checklist.md`), or run it: its faults need no second measure, and a line it calls clean is still looked at. The person's own remarks first, one by one. Then the lines of S01 to S24 the page can touch: rows in sight, nothing cut or sideways, one form for dates, units and what is not known, a figure that explains itself, the words of the floor, 44 px on a phone, a question before what cannot be undone. What each asks exactly: `checklist.md`.
5. **The tests.** Did one that was there become weaker? Break each new rule in your copy: does a test fail? The whole suite is not yours to run: it runs once, after you. Look at which tests ran for this change, how many, and how many were skipped.
6. **What nobody will say by itself:** a rule in the papers that is no longer true, a permission that became wider, a key or a name that leaks, something that grows without a limit, one layer or part that writes what belongs to another.

## The answer

First the verdict: `may be released`, or `must change`. Then one table, the dearest first:

| No. | Harm or later | Where | What I did and what I saw | What was right instead |
|---|---|---|---|---|

- **Harm** holds the release. Go through the seven first: a line that meets one of them does harm, though it is small or has a way round. Say which:
  1. something the person asked for is missing, misunderstood or without proof (a test that passes without the rule proves nothing), or a row of the reference that belongs to this piece is open;
  2. data is lost, doubled, or changed without anyone wanting it;
  3. a figure or a state ("done", "late") is wrong, or cannot be read;
  4. somebody sees or does what they may not, or one of the five has no yes;
  5. a task that worked before, or that this change is about, cannot be brought to its end, or ends with another result than before that nobody asked for: a search that no longer finds a code, an old record that does not open;
  6. there is no way back, the end of the release cannot be seen, or this one keeps the next from going out; or a check that was there before is weaker;
  7. a remark of the person, or a line of S01 to S24, that this change broke, or that is broken on a page it built.
- **Later:** all the rest is harmless, however much of it there is: what could be nicer, one more press outside the main tasks, a case that only a script brings about and that touches no data and no permission, a new test that could be sharper, and what stood wrong before the change. It is not repaired now and holds nothing up. Whoever builds writes it in `docs/asks.md`, `| A031 | Reader: a second press on Fit does nothing | 2026-01-02 | later: harmless, L012 |`, and the report says how many there are and the dearest one. Whoever changes that page next looks at its rows first. What stood wrong before and does one of the seven is no later: it is told at once and becomes a piece of its own.
- **In doubt:** where a calculation, saved data or a permission is touched it is harm, everywhere else later.
- Each line was seen happening, or says "only read".
- After it one line for each ask, by its number, with what you did and saw, `done` or `missing`, and its picture where a page changed; and one for what you could not see. For a small change this is the sheet the release stands on.
- Nothing found is an answer too: then say what you tried.

## One full reading, then only the repair

1. **One full reading, to its end.** Do not stop at the first fault: what you do not say now costs a round of its own.
2. **One repair** of all that does harm, in one go.
3. **You read that repair and nothing else:** the difference since your reading, and each point you had named, tried again. A repair is where the next fault comes from: try that hardest, and look for the brothers of each fault that was found. **Where it touches a calculation, saved data or a permission** also try each place that uses the same thing, and rows from before. What you see now and what is harmless goes to the list.
4. Harm in the repair is repaired and read in the same way. **When the second repair brings harm too, no further reading helps:** the way it was solved is wrong. Go back to step 2 of the change, with the cause.

- **Nobody reads the whole again** because time has passed or to be safe. Another full reading is for another thing: a new ask, or another way of solving it.
- **The main version was taken in after the reading:** lay its files beside those of this change, `git diff --name-only <base> <main>` and the same for the change. No file stands in both, and nothing that one of them changes (a table, a rule, a permission, a shared part, a style) is used by the other: nothing is read again, and the full round of the checks answers for it. Otherwise that file is read and its page opened. What was found is the note.
- **What it costs is known.** Of 40 pieces looked at, one had five full readings in 66 minutes; the second found nothing that does harm, and the piece could have gone out 41 minutes earlier. The fourth found a figure that lost three pixels under one kind of scroll bar: such a thing is now met later, and repaired when it is seen.

## A whole piece

- **The sheet,** `docs/checks/L….md`, has a column of yours, and every row of it is filled: asks, features, rules, connected places, old functions, drawings, pictures and all of S01 to S24, not only those you think were touched. A proof that opens in every box, in a commit of your own (`sheet.md`). Besides your answer you write only this and the two below.
- **Read as a whole,** for what falls between the tasks: station 8 of `stations.md`. The verdict also goes under "Review" of each task.
- **Held to a reference:** "The review" in `reference.md`. You write what you worked out in your column of its table.

## Who reads

- **One reader for a small change,** one number or one rule, and for one page. For a batch, or a repair larger than a small change, two at once, each reading all of it, and neither knows what the other found. One of them fills the sheet, after both lists are in, and a "must change" of either holds. In a trial with 19 planted faults one reader found 17 or 19 of them, and three with a subject each found 18 between them. Two whole ones found all 19, in two thirds of the time of the three.
- **The first piece of a large application** has several at once, each with a subject: code, safety, use, look, and one for all of it. There nearly every one of them found something that no other did, so none is left out.
- **One repair of all the lists together,** then the second reading by one of them. In that trial the repair put all 19 right and brought two small faults in, which the second reading found.
- **Which model** (tried once, on one small change with 14 faults in it): the strongest and the middle one found all of them. The lightest missed a file with two columns exchanged, and took longer. So a middle one is enough for a small change, the strongest reads calculations, stock, money, permissions and whole pieces, and the lightest does not review.
