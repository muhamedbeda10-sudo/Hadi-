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

4. **The page,** where one changed, on a desk and a phone with touch on, light and dark. What a program can measure is in the report of `hadi-measure` that you are given (`checklist.md`), or run it: its faults need no second measure, and a line it calls clean is still looked at. The person's own remarks first, one by one. Then the lines of S01 to S24 the page can touch: rows in sight, nothing cut or sideways, one form for dates, units and what is not known, a figure that explains itself, the words of the floor, 44 px on a phone, a question before what cannot be undone. What each asks exactly: `checklist.md`, "What is looked at while it runs".
5. **The tests.** Did one that was there become weaker? Break each new rule in your copy: does a test fail? The whole suite is not run again when it passed on this very version, on the repository or by the builder: look at how many ran and how many were skipped.
6. **What nobody will say by itself:** a rule in the papers that is no longer true, a permission that became wider, a key or a name that leaks, something that grows without a limit, one layer or part that writes what belongs to another.

## The answer

First the verdict: `may be released`, or `must change`. Then one table, the dearest first:

| No. | Stops or list | Where | What I did and what I saw | What was right instead |
|---|---|---|---|---|

- **Stops:** an ask that is missing or misunderstood, a page or a task that no longer works, whoever asked for it or not, data lost or doubled, a wrong figure, someone who may do what they may not, no way back, and a remark of the person or a line of S01 to S24 that this change broke, or that is broken on a page it built. `release.md` has the whole list. What stood wrong before the change, and what is only better otherwise, is for the list.
- Each line was seen happening, or says "only read".
- After it one line for each ask, by its number, with what you did and saw, `done` or `missing`, and its picture where a page changed; and one for what you could not see. For a small change this is the sheet the release stands on.
- Nothing found is an answer too: then say what you tried.

**A second reading** is of what was repaired and what it touches, by the numbers of the first. A repair is where the next fault comes from: try that hardest, and look for the brothers of each fault that was found. A third is needed only when the second found something that stops.

## A whole piece

- **The sheet,** `docs/checks/L….md`, has a column of yours, and every row of it is filled: asks, features, rules, connected places, old functions, drawings, pictures and all of S01 to S24, not only those you think were touched. A proof that opens in every box, in a commit of your own (`sheet.md`). Besides your answer you write only this and the two below.
- **Read as a whole,** for what falls between the tasks: station 8 of `stations.md`. The verdict also goes under "Review" of each task.
- **Held to a reference:** "The review" in `reference.md`. You write what you worked out in your column of its table.

## Who reads

- **One reader for a small change,** and for one page (`page.md`). For a batch, or a repair larger than a small change, two at once, each reading all of it, and neither knows what the other found. One of them fills the sheet, after both lists are in, and a "must change" of either holds. In a trial with 19 planted faults one reader found 17 or 19 of them, and three with a subject each found 18 between them. Two whole ones found all 19, in two thirds of the time of the three.
- **The first piece of a large application** has several at once, each with a subject: code, safety, use, look, and one for all of it. There nearly every one of them found something that no other did, so none is left out.
- **One repair of all the lists together,** then the second reading by one of them. In that trial the repair put all 19 right and brought two small faults in, which the second reading found.
- **Which model** (tried once, on one small change with 14 faults in it): the strongest and the middle one found all of them. The lightest missed a file with two columns exchanged, and took longer. So a middle one is enough for a small change, the strongest reads calculations, stock, money, permissions and whole pieces, and the lightest does not review.
