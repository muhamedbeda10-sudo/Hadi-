---
name: "plan-app"
description: "Plan a factory application's screens from its logic before any design: the work, the decisions, the questions, the figures, then the pages and the story each tells. Use for تطبيق جديد, صمم التطبيق, خطط الشاشات, فلو التطبيق, ميزة جديدة, شاشة جديدة, a new app, a new module or feature, or a rebuild."
---

# Plan an application

Screens come last: a page is easy when it follows the work and helps one decision. This is station 4 of the `hadi` skill; for a new application come here with the scope and the ground settled. Each step writes one part of the design sheet, `docs/design.md`, which later work reads first and changes when the logic changes. An old application with no sheet: write it from what the application does today, then go on.

A step uses only what the steps before it wrote. No page is drawn before step 6, and no component is chosen before step 8.

## The order

### 1. The work

From the code, the database, the real files and papers; what these cannot tell goes on the card. **The things** the factory moves or counts, each with its states in the words of the floor. **The path:** where a thing waits, who hands it to whom, which paper or entry records it. **How data comes in:** typed, a file, another system, a photo; how late, and how it goes wrong.

### 2. The decisions

For each kind of person: when they open the application and what they decide then, a sentence that starts with a verb: "choose which order to push first". Three to seven each, and the three tasks they do most often. Something nobody decides anything about is not a page; it may be a line in a report.

### 3. The questions

One to three for each decision ("which orders are late, and what holds each?"), in the order of the day.

### 4. The figures

One line in the sheet for each figure that answers a question: its name and unit in the floor's words; which rows count and which are left out; how it is worked out; what it is held to (the plan, a limit, yesterday) and which side is good; where it comes from and how old; what the person does when it is bad; the rows a press opens.

- A figure with nothing to do when it is bad is not on a daily page.
- Two counts that could be taken for one get two names.
- One function works out each figure for every page, export and message, tested with real cases from the factory.

### 5. What needs a look

For each thing the cases a person must see: late, missing, too much, unusual, not recorded, cannot be read. Each with its reason in words as it will stand in the row, how bad it is (stops the work, costs something, only worth knowing), the action that clears it and by whom. Then their order: what stops the work first.

### 6. The pages

One job of the day for each page, named by the job and not by the table behind it. The menu is the order of the day, up to seven (in an application that exists, the order and the grouping people know, until the owner asks for another, or picks one on the card); the first page answers "what needs me now". A record is no entry of the menu: it is reached from a list or the search. Pressed, it opens beside the list; enlarged, or opened by its address, it is a page ("Beside first, a page when enlarged" in `docs/guide.md`). Tabs are views of one job.

**Then how the work on each page is divided, and what it shows.** Here a page becomes easy or stays a table with filters: give it the most thought of all.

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

To find the division, ask these of the work and of the data:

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

For example: **orders** not by number with a percent done, but by the step that holds each, because one at 90 percent still cannot leave when a part is missing. **Buying** not by material code, but by the supplier to call, with the work that waits behind the call. **Approving** not by date, but by what waits behind the answer. More kinds of work stand in the guide. They are not layouts to copy.

Draw two or three divisions with real rows: what each makes easy, what it hides, what would be done with the first row. Bring at least one the person did not think of. Check the list of pages both ways: every question of step 3 is answered on one page, and every page has a decision from step 2.

### 7. The story of each page

Five lines, in this order, before anything is drawn. A line with nothing to say is left out; read aloud they sound like what a supervisor says at the start of a shift.

1. **Where we stand:** up to four figures or steps, each against its plan.
2. **What needs a look:** the cases of step 5, counted by reason, the worst first.
3. **The work:** the rows, and what they are grouped by.
4. **Why:** what opens beside a row, with the two to four drawings it begins with and what opens from it, and which figures explain themselves.
5. **What to do:** the page's one main action, and each row's answer in that row.

Beside it: what the page does not show, where it went and why, and the one thing that costs most to miss, which stands first with nothing competing.

### 8. The shapes

**The shape of the whole, then its style.** Read "The shape of an application" and "The style of an application" in `docs/guide.md`. The card shows two or three of each, drawn with this application's own pages and rows, the recommended one first with what each makes easier and costs. At the side with a thin bar is the usual first proposal, not a rule; Hadi's own style is one of those shown. An application that exists keeps the shape people know, unless another saves something that can be counted, and changes its style in a release of its own. **Under "طبق هادي" there is neither to choose:** the menu and the colours are Hadi's, the logo is the application's own (`existing.md` of `hadi`). In a new application the colours are Hadi's too, and the styles on the card differ in corners, lines, shadows and letters.

**Then the shape of each part,** from "Which shape for what" and "Where things open" in the guide. If nothing fits, it is added to the library and not to one application.

### 9. States and words

Every page also empty, loading, failed, with one row, too many, old data. A glossary: one word for one thing, the word of the floor, the same in the menu, the headings, the buttons and the exports.

### 10. Build, and look

`hadi-look`: the first page whole, with real data from the way it comes in to the action that clears a case, before the others. Then section 6 of `arrange-screens` on each page and on the commonest tasks, counting the presses.

## The design sheet

Tables, not prose.

```md
# Design sheet: <application>

## 1. The work
| Thing | States | Path | Recorded by |

## 2. Decisions
| Who | When | Decides |

## 3. Questions
| Decision | Question |

## 4. Figures
| Figure, unit | Counts | Worked out | Held to (good side) | From, age | When bad | Behind it |

## 5. Needs a look
| Thing | Case | Reason in the row | How bad | Action, by whom |

## 6. Pages
| Page | Job | Questions | Who | Main action |

| Page | Divisions tried | Chosen, why | What it hides |

## 7. Stories
### <page>
1. Where we stand:
2. Needs a look:
3. The work:
4. Why:
5. What to do:

| Information | In sight, counted, one press away, not here | Why |

## 8. Shape and style
| | Shown | Recommended, why | Chosen, date |
| Shape | | | |
| Style | | | |

| Colour | Means here |

## 9. Words
| Thing | The word | Not |
```

## What not to do

- A page for each table of the database, or a new page for what is a view of one that exists.
- A figure because it can be worked out; a setting, a filter or a chart nobody asked a question about.
- A table of everything with a search and filters, left to the person to find the work in it.
- Starting from a look, a template or another product's screens.

## Report

The drawing and what it asks go to the owner as one card: `owner.md` of `hadi` (under a plan that came ready there is no card: they go with the report). In short Egyptian Arabic: the pages and the job of each, how the work is divided and which other ways were tried, what was left out and why, and what is still a guess.
