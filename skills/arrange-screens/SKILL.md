---
name: "arrange-screens"
description: "Rearrange or review an app's screens so the important thing comes first and space is used well. Use for رتب الشاشات, راجع الشاشات, الفلو, زحمة, مش مقروء, مساحات فاضية, a hard-to-read page, a slow data-entry form, a report or dashboard, or a usability review."
---

# Arrange screens

A new look does not make a screen easy to read. What does is deciding what the person came for, putting it first, and moving the rest out of the way. This skill is about that decision and about the space. For the look itself in an application that uses Hadi, use the `hadi-look` skill. For a new application, module or page, or an application with no design sheet (`docs/design.md`), use the `plan-app` skill first. This is the station of the flow in the `hadi` skill, which holds the whole way.

## 1. Understand the day before drawing

The rules below are general; what matters in this application is not. Find it from the application itself: its screens, its data, its documents, and what the person says about their day. Answer these:

- Who opens it, when, and what do they do next?
- Which question does each screen answer? Write it in one sentence.
- What does the person decide or do there, and what do they only glance at?
- Which screens answer the same question?
- What goes wrong most often, and where do they see it today?

Use real rows and real counts. A layout judged on three tidy rows fails on two hundred. Ask the person only what the application cannot tell you.

Then walk the three to five tasks done most often, from opening the application to the last save. For each, count the presses and note every place the person waits, searches, types something the application already knows, or leaves for another program such as Excel. Those places are what to fix, and they show it better than looking at one page at a time.

Write the findings as a short table before proposing anything: what is wrong, where it was seen, the fix, and how much it saves. Order it by how often the task happens times what each case costs. If the list is long, propose the first five and say what is left for later.

## 2. Arrange

1. **What answers the question stands first.** Down the page: what needs action now, then the work itself, then what explains it. Anything else goes to a side panel, a hover or another page.
2. **Few pages, each one job of the day.** Merge screens that answer one question. Name a page by the job, not by the table behind it.
3. **Up to four figures or steps at the top.** Each says what is missing and opens it, and the first one to do is marked.
4. **Exceptions, not everything.** "63 of 247 rows need a look", and the rest behind one press that says how many.
5. **A row that needs something says why, in words,** and its answer is a button in the same row.
6. **Group the work by where it is held up** or by who acts next, not by number.
7. **One main action on a page.**
8. **Details open beside the list,** which stays usable. A dialog is for one decision or a short form.
9. **Unknown is a dash, never 0,** and a figure opens the rows behind it.

### What to show, and what to leave out

Moving blocks about does not repair a page whose work is divided in the wrong way. Look at the division first:

<!-- guide: What to show, and what to leave out -->
1. **Start from the business and the person.** What is gained or lost here, who opens the page, and what do they decide on it? Write the decision as one sentence. It chooses what stands on the page, not the data that happens to exist.
2. **Look for the division that does half of the thinking.** The same rows can be divided by where they are stuck, by who acts next, by why they need a look, by what is lost if they wait, by what one answer settles together, or by what should be here and is not. Try at least three on real rows, and take the one where the name of the group already says what to do. At least one is a way the person did not ask for and does not have today.
3. **Give every piece of information one of four places, with its reason.** In sight: it changes the decision. Counted: it is fine or finished, one line with a number that opens it. One press away: it explains or proves. Not here: it changes nothing on this page, and it is said where it went.
4. **The system concludes, the person judges.** Do not put two figures side by side and leave the comparing to the reader. Say what is off, by how much and why, in words, and say what the system is not sure of.
5. **Point at the exact place.** Not only that an order is late, but which part of it, at which step, holds it.
6. **Show what is missing too.** A list of what came never shows what did not come. Where something is expected, the page holds the expected against the arrived.
7. **The answer stands beside the question.** A row that asks for something carries its one or two likely answers as buttons, named by the answer: "The reading is right", "Fix".
8. **Simple means that nobody has to work out how to read it,** not that there is little on it. A full page with one question is simple. An empty one that sends the person to three others is not.
9. **Try it on someone who did not build it.** With real rows and no explaining, they say what is wrong, what they would do first and why. What they have to ask about is what the page does not say yet.
<!-- /guide -->

To find a better division, ask these of the work and of the data:

<!-- guide: Finding the division -->
1. What does the person do right after reading a row? Rows with the same next step belong together.
2. Is there one call, one visit or one signature that settles many rows? Forty late items may be four calls.
3. What holds this, and what would free it?
4. What is lost if it waits until tomorrow, and what cannot be made good tomorrow?
5. What should be here by now, and is not?
6. Which rows does an experienced person pass over without reading, and which make them stop? Ask how they know: that is the rule the page should apply for everyone.
7. What do they keep outside the application: a second list, a coloured pen, a paper on the wall? That is a division they made already.
8. What does the end of this work start somewhere else? Carry on what is known, so that it is not typed again.
9. What would someone on their first day ask the one beside them? The page should say it.
<!-- /guide -->

For each page write its decision, the way it is divided today, two other ways tried on real rows, and which place each piece of information gets and why. Where the page is divided anew the card shows it: what each division makes easy, what it hides, what would be done with the first row. A division that worked in another application is a thought to learn from, not a layout to copy.

### The story

Every page tells its story in the same order: where we stand, what needs a look, the work, why, what to do. A part with nothing to say is left out. Read only the headings and the figures from the top down: they should make sentences a supervisor would say aloud.

Moving or hiding never loses a function. Keep a list of every function and where it went, and give it to the person.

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
3. One bar with three places, in this order on every page: the views of the page at the start, then what narrows the rows (the line or the day first, the search, then the filters), and the actions at the far end with the main one last. `PageBar` holds them.
4. One kind of control for one kind of choice, on every page: views are `Tabs` or a `Segmented`, a choice of two to five is a `Segmented`, a yes or no is a button that stays pressed and says how many (`CountFilter`), a choice of many is a `Select`. A tick box, a pill and a dropdown side by side are three shapes for one thing.
5. The bar is one line where it fits. Where it does not, it is two whole lines and never a ragged third: the views and the actions on the first, what narrows the rows on the second. Under it stands the line that says what needs a look, and nothing else above the table. On a narrow screen the filters wait behind one button that says how many are on. `PageBar` does all of this by itself.
6. Everything starts from the same edge, and only the actions stand at the far end. Nothing is cut by the edge of the screen: a line that does not fit wraps, or waits behind the button.
7. On a phone: the views, then what needs a look, then the rows. The filters wait behind their button, and the actions take one row of their own.
<!-- /guide -->

### Figures and charts

- A figure stands beside what it is judged against: the target, yesterday, or what is left. Alone it says nothing.
- A figure says what it counts and how it is worked out when the mouse rests on it, and a press opens the rows behind it. The same figure is the same number on every page; two counts that differ get two names.
- Before adding a figure, ask what the person does when it is bad. If nothing, it belongs in a report, not on a daily page.
- Actual, plan and difference look the same on every page, chart and file: actual solid and dark, plan an empty outline, the difference a figure with its sign in green or red. Keep green and red for the difference. Know which side is good (less is better for scrap and stops), and hold a day or a month still running to the plan up to now, not to the whole of it.
- One value is a figure, a change over time is a line, a comparison of a few things is bars, and anything people look up or act on row by row is a table. A chart's title says the finding: "Line B made half its plan", not "Production by line".
- Bars start at 0. Two charts meant to be compared share one scale, and one chart never has two.
- Say how old the data is where it is not live, and mark figures that are incomplete or not confirmed.

### Typing data in

- Fields follow the order of the paper or the source the person types from.
- Fill in what is known (the day, the shift, the last machine) and let it be changed. Pick from a list where the choices are known.
- The keyboard is enough from the first field to the next record.
- Say what is wrong beside the field, while typing. Warn about an unusual value and let it through; block only what cannot be true.
- Undo is better than a question before each step. What was typed is never lost by a mistake, a closed window or a dropped connection.

### Moving around

- Going back returns to the same place: same filters, same row, same scroll. The day and the shift go along from page to page.
- Anything with a number can be found from one search box on every page.
- The address holds the view, so a link opens what the sender saw.
- The menu is the order of the day, up to seven entries. Where it stands was agreed for this application ("The shape of an application" in the guide): keep it, or propose another with what it saves. The search, the notifications and the assistant stand together in one bar on top. A control that changes nothing on a page is not shown there, and the menu does not move when its counts arrive.
- An action on many rows at once says how many and what before it runs.

### States

Draw each page also empty, loading, with an error, with one row and with too many. Empty says what will stand here and how to start. An error says what happened and what to do.

### Words

Use the words people say on the floor, one word for one thing everywhere. A button names its result. Explanations sit on a hover, not as text on the page.

### Phone

The phone is not the desk page made narrow. On the floor people check one thing or record one thing, standing up, sometimes in gloves: show that first, with controls at least 44px high, and leave wide comparison tables to the desk.

## 3. Use the space

<!-- guide: Use the space -->
1. The page's main table runs to the foot of the window, and its head and total stay in sight.
2. A column beside it is 240 to 300px wide, stays in the window and scrolls on its own. It never makes the page longer than its table.
3. No frame inside a frame. A block that holds only a table keeps 14px or less around it.
4. A code, a date and a figure keep to one line. Only words wrap. A second line stands on the edge of its own column.
5. An empty or one-line block is a sentence, not a card.
6. Work tables use the compact density.
7. Look at 390, 1280, 1440 and 1920px, at the top of the page and at its foot, with the longest real data. Nothing changes height by itself, and no blank area stands under a short block beside a long one.
<!-- /guide -->

## 4. Show it before building it

Rearranging changes how someone works every day, so show the new pages with made-up rows that look like the real ones, before beside after, and say what moved and why, how many presses each common task takes now and then, and at least two proposals of your own, one of them another way to divide the work. A page that is new or divided anew waits for the owner's yes to that card (`owner.md` of `hadi`). Another order or other spaces on a page that is there wait for the yes to their picture ("Small or large" in `hadi`). Words and repairs go on without one. Point out what you would not change, and disagree when what they ask for hides something they need.

Then build all of it without stopping: a new page after the yes, another order meanwhile, to go out after it. Calculations, data, permissions and exports stay as they are; one that should change is proposed by itself, with the old and new results on real rows, and gets its own yes. Old addresses lead to the new places.

## 5. Check

- Look at the four widths of section 3, at the top of each page and at its foot, with the longest real data.
- Go through the list of functions one by one: each is still there and works.
- Do the common tasks from section 1 from start to end and count the presses, before and after. If a frequent task got longer, the arrangement is wrong, however clean it looks.
- Look at each page for five seconds and say what needs doing now. If that is not clear, something else is standing first. Better, let someone who does not know the page say it, and what they would do and why.

## 6. Review before handing over

Ask these ten of each page and each common task (after Nielsen's heuristics). They also work alone, when the person asks only for a review.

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

Write each failure as a row: the page, what is wrong, the fix, and one of three weights: stops the work, slows it, looks wrong. Fix the first kind before handing over. Report only what was seen on the running application; a guess from the code is marked as one. "Nothing found" is a fine answer.

Report in short Egyptian Arabic: what moved and where, what was tested and what was not.