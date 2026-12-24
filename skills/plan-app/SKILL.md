---
name: "plan-app"
description: "Plan a factory application's screens from its logic before any design: the work, the decisions, the questions, the figures, then the pages and the story each tells. Use for تطبيق جديد, صمم التطبيق, خطط الشاشات, فلو التطبيق, ميزة جديدة, شاشة جديدة, a new app, a new module or feature, or a rebuild."
---

# Plan an application

Screens come last. A factory application is easy to use when its pages follow the work and each page helps one decision. This skill is the order of steps from the application's logic to its screens.

Each step writes one part of a single file, the design sheet, kept in the application as `docs/design.md`. Later work reads the sheet first, and changes it when the logic changes.

This is the station of the flow in the `hadi` skill, which holds the whole way from the idea to the release: for a new application start there, and come here with the scope and the ground settled. `plan-app` decides what the pages are and what each says, `arrange-screens` reviews and repairs pages that exist, `hadi-look` draws them. For anything new start here. For an old application with no sheet, write the sheet from what the application does today, then go on.

## The order

A step uses only what the steps before it wrote. No page is drawn before step 6, and no component is chosen before step 8. When a later step shows an earlier one was wrong, go back and change the sheet, then come forward again.

### 1. The work

Read the application's code, its database, its real files and papers. Ask the person only what these cannot tell.

- **The things** the factory moves or counts: an order, a part, a sheet, a machine, a paper of the day, a shift. For each, its states in the words of the floor.
- **The path:** stage after stage, where a thing waits, who hands it to whom, and which paper or entry records each step.
- **How data comes in:** typed, a file, another system, a photo of a paper. How late it arrives, and how it goes wrong.

### 2. The decisions

For each kind of person: when they open the application (the start of a shift, after the papers arrive, before the report goes out) and what they decide then. A decision is a sentence that starts with a verb: "choose which order to push first", "send the report or hold it". Three to seven for each person. Ask what the application cannot tell: what they look for first, and the three tasks they do most often.

Something nobody decides anything about is not a page. It may be a line in a report.

### 3. The questions

Each decision needs one to three questions answered: "which orders are late, and what holds each?" Write them in the order they are asked through the day.

### 4. The figures

For each question, the figures and lists that answer it. Each figure gets one line in the sheet:

| | |
|---|---|
| Name and unit | In the floor's words |
| Counts | One sentence: which rows are in and which are left out |
| Worked out | The sum or the rule, in words |
| Held to | The plan, target, limit or yesterday, and which side is good |
| From, and how old | The paper, file or system, and how often it is new |
| When it is bad | What the person does |
| Behind it | The rows a press opens |

- A figure with nothing to do when it is bad is not on a daily page.
- Two counts that could be taken for one (all rows, and the rows that count towards the plan) get two names.
- One function works out each figure. Every page, export and message calls it, and its tests use real cases from the factory.

### 5. What needs a look

For each thing, the cases a person must see: late, missing, more than the plan needs, unusual, not recorded, cannot be read. Each case has:

- its reason in words, as it will stand in the row;
- how bad it is: stops the work, costs something, or only worth knowing;
- the action that clears it (fix, confirm, write the reason) and who does it.

Then the order between the cases: what stops the work first.

### 6. The pages

Group the questions into pages.

- One job of the day for each page, named by the job and not by the table behind it.
- The menu is the order of the day. The first page answers "what needs me now".
- Up to seven pages in the menu. A record (an order, a machine) has its own page, reached from a list or the search.
- Tabs inside a page are views of one job.

**Then how the work on each page is divided, and what it shows.** This is where a page becomes easy or stays a table with filters, so give it the most thought of all the steps:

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

To find the division, ask these of the person and of the data:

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

How the thinking goes, in three kinds of work: **following orders**, not a list by number with a percent done, but by the step that holds each one, because an order at 90 percent still cannot leave when one part is missing. **Buying**, not a table of materials by code, but by the supplier to call, with the work that waits behind the call. **Approving**, not requests by date, but by what waits behind the answer, with what is needed to judge beside each. The guide has more, for entry, planning, stock, inspection, maintenance and reports. They are not layouts to copy: look for the division of this business, because another thing is lost here.

Find it by talking with the person, not by one question. Say what you saw in the work, show two or three divisions drawn with real rows, what each makes easy and what it hides, and ask what they would do with the first row. Let the answer change the next drawing. What the person asked for is the start: bring at least one division they did not think of, and say why it fits this business.

Write the list: the page, its job, the questions it answers, who uses it, its one main action. Check it both ways: every question of step 3 is answered on one page, and every page has a decision from step 2.

### 7. The story of each page

Five lines for each page, in this order, before anything is drawn:

1. **Where we stand:** up to four figures or steps, each against its plan.
2. **What needs a look:** the cases of step 5 that belong here, counted by reason, the worst first.
3. **The work:** the rows, and what they are grouped by (where they are held, or who acts next).
4. **Why:** what opens beside a row, and which figures explain themselves.
5. **What to do:** the page's one main action, and each row's answer in that row.

Beside the story write what the page does not show, where it went and why.

Say which one thing on the page costs most to miss: it stands first and nothing competes with it. Bring the stories to the person with your own proposals, at least two they did not ask for, and why each fits the logic of this application.

A line with nothing to say is left out. Read the five lines aloud: they should sound like what a supervisor says at the start of a shift.

### 8. The shapes

**First the shape of the whole,** with the person. Show two or three that fit, each drawn with this application's own pages, the one you recommend first, what each makes easier and what it costs:

<!-- guide: The shape of an application -->
1. The shape comes out of the work, so it is chosen after the flow and the stories, and before the model. It is chosen together: the person sees two or three shapes that fit, each drawn with this application's own pages, with what each makes easier, what it costs, and which one is recommended. The person decides.
2. Look at four things: how many jobs a person has in it and how often they go from one to another; where they stand and on which screen; how wide the main work is; what must never leave their sight.
3. The library is one and every application takes from it the parts it needs, in the order its work asks for. Two applications need not have the same order. Inside one application the same thing stands in the same place on every page.
4. A part the library does not have is added to the library, for everyone, and not to one application.
5. How each part behaves (a table, a search, a save) stays the same everywhere, unless it is decided otherwise in the same way. The style, and what its colours mean, are chosen for each application: "The style of an application".
6. An application that exists keeps the shape people know, until another one saves them something that can be counted. The choice and its reason stand in `docs/hadi.md`.
<!-- /guide -->

The table of shapes stands in the guide under the same heading: at the side with a thin bar (the usual first proposal), on top, at the foot of a phone, a list with the open one beside it, one step at a time, columns by state, a screen on the wall.

**Then the style,** with the person, on one page of this application with its own rows:

<!-- guide: The style of an application -->
1. The style is chosen for each application, together, after its shape. The person sees two or three that fit, drawn on a page of this application with its own rows, the recommended one first with its reason. Hadi's own style is one of them.
2. Look at four things: who works with it and for how many hours, where they stand (a desk, a bright hall, a screen far away), the identity the business has already, and how much stands on a page. Full pages want a quiet style.
3. It is written once, as one look in one file of the application, and named in `docs/design.md`. Every page takes its values from there, and none is typed on a page.
4. What each colour means belongs to the style and is written beside it. Two applications may differ. Inside one application a colour has one meaning, and a state always has its sign and its word too.
5. Every style can be read: `lookFaults(look)` is empty, in the light and in the dark, and stands in the application's own tests.
6. It is settled before the first page is built. An application that exists changes its style in a batch of its own, with nothing else in it.
<!-- /guide -->

**Then the shape of each part.** Choose it from "Which shape for what" in the guide of `hadi-ui`, and where things open from "Where things open". Never draw a new shape for something that has one. If nothing fits, say what is missing, so it is added to the library and not to one application.

### 9. States and words

- Every page also empty, loading, failed, with one row, with too many, and with old data.
- A glossary in the sheet: one word for one thing, the word of the floor, the same in the menu, the headings, the buttons and the exports.

### 10. Build

Use `hadi-look`. Build the first page whole, with real data from the way it comes in to the action that clears a case, before starting the others. The functions of step 4 stand in one place.

### 11. Review

Use section 6 of `arrange-screens`: the ten questions on each page, then the three to five commonest tasks from opening the application to the last save, counting the presses. Fix what stops the work before handing over.

## The design sheet

`docs/design.md` in the application, in this shape. Keep it short: tables, not prose.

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

- A page for each table of the database.
- A figure because it can be worked out.
- A table of everything with a search and filters, left to the person to find the work in it.
- A setting, a filter or a chart nobody asked a question about.
- A new page for something that is a view of a page that exists.
- Starting from a look, a template or another product's screens.

## Report

When a build follows, the drawing and the questions go to the person in the form of `owner.md` of `hadi`.

In short Egyptian Arabic: the pages and the job of each, how the work is divided and which other ways were tried, what each story says, what was left out and why, and what in the sheet is a guess still to be checked with the person.
