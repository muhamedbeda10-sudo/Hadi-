# The reference

Part of the skill `hadi`: read `SKILL.md` first. For an application or a piece that has a paper to be held to: a specification, a book of rules, the instructions of a machine or a customer, a workbook that works the figures out. What it says is not retold from memory and not guessed from the code: it is taken line by line, and each line is followed until someone who did not build it has worked it out again.

## Taking it in

1. **Read it whole, from the first page to the last,** the notes, the small print, the pictures and the examples too. In a workbook the formulas, the hidden sheets and columns and the fixed numbers inside a formula, not only what the cells show. What could not be read is named to the person, with its place.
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

**"Lands in"** names the rule or feature and the piece that builds it. Otherwise `later: why`, `question` with its number, or `not needed: why`. Only the person puts a line off or leaves it out.

## Where it disagrees

A reference can say two things in two places. It can differ from the application that runs, from the data, or from what the person said after it was written. **Such a line is never settled in silence.** It becomes a question with both sides and their places, the result of each on one real case, and the answer you recommend. When the person spoke later about that very thing, the later word is what you recommend: "The book says 3, you said 4 on the 5th. 4?"

- All of them go to the person together, in one list, each answered by a word. The lines that do not hang on them go on meanwhile.
- **An application that runs and works a figure out differently** is a change to a calculation: the old and the new result side by side, and a yes for that line (`gates.md`). That the reference says so is the reason and not the yes.
- An example in the reference that does not follow from its own rule is a question too. Neither the rule nor the test is bent to fit it.
- The answer goes into `docs/system.md` with its date, and the row says that it differs from the reference and why. The next reader would otherwise "repair" it back.

## Building and proving

- **Each worked example becomes a test with the exact result,** to the last digit and the unit the reference gives. "About right" is a failure. A rule without an example gets one worked out by hand from the words of the reference, and the row says so.
- The edges the reference names, and those it leaves open: zero, the limit itself, one above it.
- The builder fills "In the application" and "Test and its result" when the task is done.

## The review

**Who did not build it works from the reference, not from the code.** They get the reference, the rows of this piece and the running version. For each row, before they look at the function, the test or the builder's result, they work the result out themselves, by hand or with a calculation of their own that takes nothing from the application: the example, and one more case that is not in the tests. Then they enter the same numbers in the application and write both results in their column. A difference is a fault until the words of the reference settle it, whoever turns out to be right. They also open the reference at one place that has no row and ask why.

**The piece is not finished while a row that belongs to it is open:** no place in the application, no test, no result of the reviewer, or a question without its answer. In the sheet (`checklist.md`) each rule of a task has its row already: the builder points there to the row of the reference, `docs/reference.md "B014"`, and so does the reviewer after filling their own column. A line that is no rule and no feature gets a row of its own there (E). A short change that touches a line of the reference brings that line up to date.

`hadi-gate` holds the rules and features of the tasks. It does not read `docs/reference.md`: a line that landed nowhere, and a column that says little, are for the reader of the plan and for the reviewer to find. Before the last piece is released someone counts: rows in all, closed, later, not needed, open. The numbers go into the report.

## When the reference changes

A new version is held against the one that was read. Only what changed is opened again: its row, its rule, its test, its review. A change to a figure that is in use goes by a yes, as above.

**In a public repository** the table holds places and neutral words only, and invented numbers. The reference, its real figures and the examples that carry them stay in a private place; the tests with them are run from there, and the repository says that they were run and how many passed.
