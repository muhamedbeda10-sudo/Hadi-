---
name: "arrange-screens"
description: "Rearrange or review an app's screens so the important thing comes first and space is used well. Use for رتب الشاشات, راجع الشاشات, الفلو, زحمة, مش مقروء, مساحات فاضية, a hard-to-read page, a slow data-entry form, a report or dashboard, or a usability review."
---

# Arrange screens

A new look does not make a screen easy to read. Deciding what the person came for, putting it first and moving the rest out of the way does. For the look itself: `hadi-look`. For a new application, module or page, or an application with no `docs/design.md`: `plan-app` first.

## 1. Understand the day before drawing

From the application itself, its data, its documents and what the person says about their day, with real rows and real counts: who opens it, when, and what do they do next? Which question does each screen answer, and which screens answer the same one? What is decided there, and what only glanced at? What goes wrong most often, and where do they see it today?

Then walk the three to five tasks done most often, from opening the application to the last save: count the presses, and note where the person waits, searches, types something the application already knows, or leaves for Excel. Those places are what to fix.

Write a short table before proposing anything: what is wrong, where it was seen, the fix, what it saves. Order it by how often the task happens times what each case costs. Propose the first five; the rest is for later.

## 2. Arrange

**The division first.** Moving blocks about does not repair a page whose work is divided in the wrong way: "What to show, and what to leave out" and "Finding the division" in step 6 of `plan-app`. For each page write its decision, the way it is divided today, two other ways tried on real rows, and which place each piece of information gets and why.

**The story,** the same on every page: where we stand, what needs a look, the work, why, what to do. The headings and the figures, read from the top, are sentences a supervisor would say aloud.

- Up to four figures or steps at the top; each says what is missing and opens it.
- Exceptions, not everything: "63 of 247 rows need a look", and the rest behind one press that says how many.
- A row that needs something says why, in words, and its answer is a button in the same row.
- One main action on a page. A row, a figure or a part that is pressed opens beside the list, which stays usable, its drawings first, and becomes a page only when it is enlarged: "Beside first, a page when enlarged" in `docs/guide.md`. A dialog is for one decision or a short form.
- Unknown is a dash, never 0.
- **Moving or hiding never loses a function.** Keep a list of every function and where it went, and give it to the person.

### What comes first

<!-- guide: What comes first -->
1. Order by what it costs to miss: what stops the work, then what is late, then what is unusual, then the rest.
2. Inside a list the row with the most at stake stands first (days late, quantity held), not the newest and not the lowest number.
3. One block on a page may be tinted: the step to do now. Red marks only what stops work or is late, amber what needs a look, green what is done or better than its plan. A page where everything has a colour has no order.
4. A count in the menu or on a tab is work waiting there, never a total.
5. What a person cannot act on does not interrupt them. It is a line in a report.
6. The same thing stands in the same place on every page: the day, the shift and the age of the data at the start of the top bar, the search, the notifications and the assistant at its end, the main action at the end of the page's head, the totals at the foot of the table.
<!-- /guide -->

### The head of a page

<!-- guide: The head of a page -->
1. The page's name is not written on the page. The menu marks which page is open, and writing it again spends the best line of the screen on something known. `PageHead` draws its title only with `named`: for a record (an order, a machine), or a page the menu does not show. A screen reader hears it either way.
2. A view never repeats the page's name. Under "Orders" the views are "By station", "Weekly plan" and "Delays", not "Orders" again.
3. One bar with three places, after the day of the data where the first line begins with it (`DataStamp`), in this order on every page: the views of the page at the start, then what narrows the rows (the line or the day first, the search, then the filters), and the actions at the far end with the main one last. `PageBar` holds them. A bar over one section inside the page takes `inside`, so that the day of the data stays at the head of the page.
4. One kind of control for one kind of choice, on every page: views are `Tabs` or a `Segmented`, a choice of two to five is a `Segmented`, a yes or no is a button that stays pressed and says how many (`CountFilter`), a choice of many is a `Select`. A tick box, a pill and a dropdown side by side are three shapes for one thing.
5. The bar is one line where it fits. Where it does not, it is two whole lines and never a ragged third: the views and the actions on the first, what narrows the rows on the second. Under it stands the line that says what needs a look, and nothing else above the table. On a narrow screen the filters wait behind one button that says how many are on. `PageBar` does all of this by itself.
6. Everything starts from the same edge, and only the actions stand at the far end. Nothing is cut by the edge of the screen: a line that does not fit wraps, or waits behind the button.
7. On a phone: the views, then what needs a look, then the rows. The filters wait behind their button, and the actions take one row of their own.
<!-- /guide -->

### Figures and charts

- A figure over a page stands beside what it is judged against, says what it counts and how it is worked out when the mouse rests on it, and opens its rows. If nothing is done when it is bad, it belongs in a report.
- Actual solid and dark, plan an empty outline, the difference with its sign in green or red, the same on every page, chart and file. Know which side is good, and hold a day still running to the plan up to now.
- One value is a figure, a change over time a line, a comparison of a few things bars, what people act on row by row a table. A chart's title says the finding. Bars start at 0; one chart never has two scales.
- Say how old the data is where it is not live, and mark what is incomplete.

### Typing data in

- Fields follow the order of the paper. What is known is filled in and can be changed; known choices are a list. The keyboard is enough from the first field to the next record.
- Say what is wrong beside the field, while typing. Warn about an unusual value and let it through; block only what cannot be true.
- Undo is better than a question before each step. What was typed is never lost by a mistake, a closed window or a dropped connection.

### Moving around

- Going back returns to the same place: filters, row, scroll. Coming back by the menu keeps the filters. The day and the shift go along. The address holds the view, so a link opens what the sender saw.
- Anything with a number can be found from one search box on every page.
- The menu keeps the place that was agreed for this application, and does not move when its counts arrive. A control that changes nothing on a page is not shown there.
- An action on many rows says how many and what before it runs.

### States, words, phone

Draw each page also empty (what will stand here and how to start), loading, failed (what happened and what to do), with one row and with too many. The words of the floor, one for one thing; a button names its result. The phone is not the desk page made narrow: the one thing people check or record standing up comes first, with controls of 44px, and wide tables stay on the desk.

## 3. Use the space

<!-- guide: Use the space -->
1. The page's main table runs to the foot of the window, and its head and total stay in sight.
2. A column beside it is 240 to 300px wide, stays in the window and scrolls on its own. It never makes the page longer than its table.
3. No frame inside a frame. A block that holds only a table keeps 14px or less around it.
4. A code, a date and a figure keep to one line. Only words wrap. A second line stands on the edge of its own column.
5. An empty or one-line block is a sentence, not a card.
6. Work tables use the compact density.
7. A row that goes through stages shows first where it stopped and what is left there, one cell for each part. The table with every stage stays one press away: `of` fills each cell as far as the work has come, `applies` leaves empty what the row does not have, `group` draws the line between the parts. A figure that repeats the one beside it, a dash and a grey block say nothing: none of them may weigh as much as the figure that does.
8. A table of plain figures gets life from what the figures say, never from decoration: `level` where a row has a usual, `hue` where rows belong to a hall, a line or a department, `now` for the column of today. What is usual stays calm, and only the unusual has an arrow and a colour. A table where every cell shouts says nothing.
9. Look at 390, 1280, 1440 and 1920px, at the top of the page and at its foot, with the longest real data. Nothing changes height by itself, and no blank area stands under a short block beside a long one.
<!-- /guide -->

## 4. Draw it before building it

With made-up rows that look like the real ones, before beside after: what moved and why, the presses of each common task then and now, and at least two proposals of your own, one of them another way to divide the work. Disagree when what they ask for hides something they need. A page that is new or divided anew waits for the owner's yes to that card (`owner.md` of `hadi`), but not where a plan that came ready names it. Another order or other spaces on a page that is there wait for nothing when they were asked for: the drawing is for you and the reader, and no picture is sent ("Small or large" in `hadi`).

Calculations, data, permissions and exports stay as they are; one that should change is a line by itself on the card, and a release of its own. Old addresses lead to the new places.

## 5. Check

The four widths of section 3, at the top and the foot, with the longest real data. The list of functions, one by one. The common tasks from start to end: if a frequent one got longer, the arrangement is wrong. Five seconds on each page, better by someone who does not know it: what needs doing now?

## 6. Review before handing over

Ask these ten of each page and each common task. They also work alone, when only a review was asked for.

<!-- guide: Review before handing over -->
1. Does the person see what is happening: loading, saved, how old the data is?
2. Are the words and the order those of the work, not those of the database?
3. Is there a way back from every step: undo, cancel, close, the back button?
4. Does one thing have one name, one place and one look on every page?
5. Is the mistake hard to make in the first place: a list in place of free typing, a warning at an unusual value?
6. Does the page show what is needed, so nothing has to be remembered from another page?
7. Is there a short way for who does this fifty times a day: keys, what was typed last, several rows at once?
8. Is anything on the page that would not be missed? Take it off.
9. Does an error say what happened and what to do, beside where it happened?
10. Can a new person do the first task without being told how?
<!-- /guide -->

Each failure is a row: the page, what is wrong, the fix, and its weight: stops the work, slows it, looks wrong. The first kind is repaired before handing over. Report only what was seen on the running application. "Nothing found" is a fine answer.

Report in short Egyptian Arabic: what moved and where, what was tested and what was not.
