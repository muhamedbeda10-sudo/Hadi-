# The reference

Part of the skill `hadi`: read `SKILL.md` first. For an application or a piece that has a paper to be held to: a specification, a book of rules, the instructions of a machine or a customer, a workbook that works the figures out. What it says is not retold from memory and not guessed from the code: it is taken line by line, and each line is followed until someone who did not build it has worked it out again.

## Taking it in

1. **Read it whole, from the first page to the last,** the notes, the small print, the pictures and the examples too. In a workbook the formulas, the hidden sheets and columns and the fixed numbers inside a formula, not only what the cells show. What could not be read is named to the person, with its place. A long one is read chapter by chapter: write and commit the rows of a chapter before the next is opened, and note the last page read, so that another conversation goes on from there. Then each chapter has a file of its own, `docs/reference/03-planning.md`, and `docs/reference.md` lists them with their counts.
2. **Write down which one it is:** its name, its date or version, and where it is kept.
3. **Every rule, figure, limit, state, message and example becomes a row** of `docs/reference.md`, in the order of the reference. One row says one thing. Go through it once more from the other side: does each page, sheet and heading have its rows, or a row that says why it needs none?
4. **The rule itself is written in `docs/system.md`,** with its number and its example, as always. The row points to it. What a person can do is a feature in `docs/product.md`. A rule taken as it stands there is `agreed` with the place as its source, when the person gave the reference to be followed. What you had to interpret is a question.

```md
# The reference of <application>
<Name>, version or date: . Kept in: . Read whole on: . Not readable: none.

| No. | Place | Says, in short | Lands in | In the application | Test and its result | Reviewer worked out |
|---|---|---|---|---|---|---|
| B014 | ch. 3, p. 12, example 2 | Waste is added before rounding | R007, L004 | `src/rules/need.ts:18` | `need, example 2`: 13, as in the book | 13 from the page; 7.2 with 5% also gives 8 in both |
| B015 | sheet "Rates", C4 | Overtime counts from the ninth hour | question 3 | | | |
| B016 | ch. 5 | How the paper form is filed | not needed: the form goes away, agreed on 2026-01-02 | | | |
```

**"Lands in"** names the rule or feature; the piece that builds it is added when it is planned. Otherwise `later: why`, `question` with its number in `docs/system.md`, or `not needed: why`. Only the person puts a line off or leaves it out.

## Where it disagrees

A reference can say two things in two places. It can differ from the application that runs, from the data, or from what the person said after it was written. **Such a line is never settled in silence.** It becomes a question with both sides and their places, the result of each on one real case, and the answer you recommend. When the person spoke later about that very thing, the later word is what you recommend: "The book says 3, you said 4 on the 5th. 4?"

- They go to the person as one list, each answered by a word; a long one in rounds, what holds up most first. The lines that do not hang on them go on meanwhile.
- **An application that runs and works a figure out differently** is a change to a calculation: the old and the new result side by side, and a yes for that line (`gates.md`). That the reference says so is the reason and not the yes.
- An example in the reference that does not follow from its own rule is a question too. Neither the rule nor the test is bent to fit it.
- The answer goes into `docs/system.md` with its date, and the row says that it differs from the reference and why. The next reader would otherwise "repair" it back.

## Building and proving

- **Each worked example becomes a test with the exact result,** to the last digit and the unit the reference gives. "About right" is a failure. A rule without an example gets one worked out by hand from the words of the reference, and the row says so. The result stands here; a numbered case that is walked by hand is a row of `docs/tests.md`, and this row points to it.
- The edges the reference names, and those it leaves open: zero, the limit itself, one above it.
- The builder fills "In the application" and "Test and its result" when the task is done.

## The review

**Who did not build it works from the reference, not from the code.** They get the reference, the temporary version, and the rows of this piece without the columns the builder filled. For each row, before they look at the function, the test or the builder's result, they work the result out themselves, by hand or with a calculation of their own that takes nothing from the application: the example, and one more case that is not in the tests. Then they enter the same numbers in the application and write both results in their column. A state, a refusal or a message has nothing to work out: they bring it about there and write what was seen beside what the reference says. A difference is a fault until the words of the reference settle it, whoever turns out to be right. They also open the reference at one place that has no row and ask why.

**The piece is not finished while a row that belongs to it is open:** no place in the application, no test, no result of the reviewer, or a question without its answer. In the sheet (`sheet.md`) each rule of a task has its row already: the builder points there to the row of the reference, the path in backticks and the number in quotes behind it, and so does the reviewer after filling their own column: `` `docs/reference.md` "B014" ``. A line that is no rule and no feature gets a row of its own there (E). A short change that touches a line of the reference brings that line up to date.

`hadi-gate` reads the rows, from the version of 25 December 2026 on and for plans that got their yes with it:

- No yes to the plan while a row lands nowhere, or its number is written with a sign or a letter beside it (`B014` and nothing else). The heads of the table stay as they are above: it knows the table by "Lands in".
- No `pass 7` while a row of the piece is still a question, names no file of the application with its line, or has no result of its test; no `pass 8` and no merge without the reviewer's. A result is a figure, or the words that were seen, in quotes.
- A row that was in the plan does not leave the piece in silence. Later, not needed, or in another piece: that is the person's word, and a new yes to the plan, `start 6 --why "…"` and `yes 6`.
- A row belongs to the piece it names, and where it names none to each piece whose tasks have its rule or feature. A repair has no tasks: name it in the row.

An older version reads none of this: there the reviewer opens every row of the piece before `pass 8`. No version sees a line that never became a row, whether a result is right, or whether the reviewer worked it out or copied it.

Before the last piece is released someone counts: rows in all, closed, later, not needed, open. The numbers go into the report.

## When the reference changes

A new version is held against the one that was read. Only what changed is opened again: its row, its rule, its test, its review. A change to a figure that is in use goes by a yes, as above.

**In a public repository** the table holds places and neutral words only, and invented numbers. The reference, its real figures and the examples that carry them stay in a private place; the tests with them are run from there, and the repository says that they were run and how many passed.
