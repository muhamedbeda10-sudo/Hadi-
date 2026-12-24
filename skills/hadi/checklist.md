# What is looked at while it runs

Part of the skill `hadi`: read `SKILL.md` first. For steps 3 and 4, where a page changes. What the owner asked for comes before it (`release.md`, "What is tried").

The owner's remarks that hold for every application, in one list. Claude walks it with the application open, line by line, on the temporary version: every page the change touched and those that use the same thing. The first time an application takes this list, all of its pages. Real rows show what a tidy few hide, so S03, S04, S06, S13 and S20 are looked at there with rows like the real ones in number and shape. Nobody walks it again on the running version.

**What can be measured, a program measures:** `node <the Hadi folder>/bin/hadi-measure.mjs <the address> / /orders`, or with a file that signs in and names the views, the looks and the languages (its first lines say how). It opens each page in five windows, three of them with touch, looks for sideways scrolling every 40 px between 320 and 1240, and gives the faults it finds of S02, S03, S04, S06, S07, S08, S15, S23 and S24 with their numbers, and the errors of the page. Its report begins with the pages it saw and ends with what it did not measure: read both, since a sign-in that failed is a page too. It is run by who builds before the review, and again after every repair: there it took a third of the time of measuring by hand. It sees no story, no word that is wrong and no task, so the walk stays, all 24 lines of it: a fault it gives needs no second measure, a line it calls clean is still looked at. In a trial the whole walk was hardly shorter for it. A line of it that is no fault here is answered with its reason.

**A phone is tried with touch switched on,** not only in a narrow window: controls take other sizes, and a fault is seen that is none, or missed.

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
| S08 | No frame in a frame, no card around one sentence, no column that is empty or says the same in every row | The column measured, the rest by eye |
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

**What is found.** What the change broke or made worse, and everything on a page it built or arranged anew, is repaired before the release. What stood wrong before is not mixed into the change: it becomes the next piece of work, by danger, so that an urgent repair is not held up by an old page. A wrong record or figure is told at once. What needs another division of a page or a changed calculation is large work, with its card.

**The list changes when the owner says so,** at any time: a line is added, changed or taken out. For every application it is changed here, with the same line in `hadi-gate`, and reaches each with the release of Hadi that it takes. For one application it stands under "Its own remarks" in its `docs/hadi.md`, holds from that moment, and is walked with this list.
