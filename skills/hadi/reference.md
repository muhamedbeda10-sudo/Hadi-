# The reference

Part of the skill `hadi`: read `SKILL.md` first. For an application or a release that has a paper to be held to: a specification, a book of rules, the instructions of a machine or a customer, a workbook that works the figures out. What it says is not retold from memory and not guessed from the code: it is taken line by line, and each line is followed until someone who did not build it has worked it out again.

## Taking it in

1. **Read it whole, from the first page to the last,** the notes, the small print, the pictures and the examples too. In a workbook the formulas, the hidden sheets and columns and the fixed numbers inside a formula, not only what the cells show. What could not be read is named to the person, with its place. A long one is read chapter by chapter: write and commit the rows of a chapter before the next is opened, and note the last page read, so that another conversation goes on from there. Then each chapter has a file of its own, `docs/reference/03-planning.md`, and `docs/reference.md` lists them with their counts.
2. **Write down which one it is:** its name, its date or version, and where it is kept.
3. **Every rule, figure, limit, state, message and example becomes a row** of `docs/reference.md`, in the order of the reference. One row says one thing. Go through it once more from the other side: does each page, sheet and heading have its rows, or a row that says why it needs none?
4. **The rule itself is written in `docs/system.md`,** with its number and its example, as always. The row points to it. What a person can do is a feature in `docs/product.md`. A rule taken as it stands there is `agreed` with the place as its source, when the person gave the reference to be followed. What you had to interpret is a question.

```md
# The reference of <application>
<Name>, version or date: . Kept in: . Read whole on: . Not readable: none.

| No. | Place | Says, in short | Lands in |
|---|---|---|---|
| B014 | ch. 3, p. 12, example 2 | Waste is added before rounding | R007, #12 |
| B015 | sheet "Rates", C4 | Overtime counts from the ninth hour | question 3 |
| B016 | ch. 5 | How the paper form is filed | not needed: the form goes away, agreed on 2026-01-02 |
```

**"Lands in"** names the rule or feature, and the release that builds it once there is one. It is the only column that is filled later: that a row works is shown by its test, which carries its number (`B014 waste before rounding`). Otherwise `later: why`, `question` with its number in `docs/system.md`, or `not needed: why`. Only the person puts a line off or leaves it out.

## Where it disagrees

A reference can say two things in two places. It can differ from the application that runs, from the data, or from what the person said after it was written. **Such a line is never settled in silence.** It becomes a question with both sides and their places, the result of each on one real case, and the answer you recommend. When the person spoke later about that very thing, the later word is what you recommend: "The book says 3, you said 4 on the 5th. 4?"

- They go to the person as one list, each answered by a word; a long one in rounds, what holds up most first, all of them before the card's yes. The lines that do not hang on them go on meanwhile.
- **An application that runs and works a figure out differently** is a change to a calculation: the old and the new result side by side (`gates.md`). Where the owner gave the reference to be followed, the application follows it and the line is told; where they did not say which of the two is right, it is a question like the others.
- An example in the reference that does not follow from its own rule is a question too. Neither the rule nor the test is bent to fit it.
- The answer goes into `docs/system.md` with its date, and the row says that it differs from the reference and why. The next reader would otherwise "repair" it back.

## Building and proving

- **Each worked example becomes a test with the exact result,** to the last digit and the unit the reference gives. "About right" is a failure. A rule without an example gets one worked out by hand from the words of the reference, and the row says so. What no test can show is a step in `docs/tests.md`.
- The edges the reference names, and those it leaves open: zero, the limit itself, one above it.

## The review

**Who did not build it works from the reference, not from the code.** For each row of this release, before they look at the function or the test, they work the result out themselves, by hand or with a calculation of their own that takes nothing from the application: the example, and one more case that is not in the tests. Then they enter the same numbers in the application. A state, a refusal or a message has nothing to work out: they bring it about there and hold it against the words. A difference is a fault until the words of the reference settle it, whoever turns out to be right. They also open the reference at one place that has no row and ask why.

Their answer (`reader.md`) names the rows they worked out, `B014 to B021 agree`, and each that did not. **The release does not go out while a row that belongs to it is open:** no test, not worked out by the reader, or a question without its answer. A row leaves the release only by the owner's word. No program holds this: it is the reader's.

Before the last release someone counts: rows in all, built, later, not needed, open. The numbers go into the report.

## When the reference changes

A new version is held against the one that was read. Only what changed is opened again: its row, its rule, its test, its review. A change to a figure that is in use goes as above.

**In a public repository** the table holds places and neutral words only, and invented numbers. The reference, its real figures and the examples that carry them stay in a private place; the tests with them are run from there, and the repository says that they were run and how many passed.
