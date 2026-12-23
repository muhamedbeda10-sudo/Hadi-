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

Write the list: the page, its job, the questions it answers, who uses it, its one main action. Check it both ways: every question of step 3 is answered on one page, and every page has a decision from step 2.

### 7. The story of each page

Five lines for each page, in this order, before anything is drawn:

1. **Where we stand:** up to four figures or steps, each against its plan.
2. **What needs a look:** the cases of step 5 that belong here, counted by reason, the worst first.
3. **The work:** the rows, and what they are grouped by (where they are held, or who acts next).
4. **Why:** what opens beside a row, and which figures explain themselves.
5. **What to do:** the page's one main action, and each row's answer in that row.

Say which one thing on the page costs most to miss: it stands first and nothing competes with it. Bring the stories to the person with your own proposals, at least two they did not ask for, and why each fits the logic of this application.

A line with nothing to say is left out. Read the five lines aloud: they should sound like what a supervisor says at the start of a shift.

### 8. The shapes

**First the shape of the whole,** with the person. Show two or three that fit, each drawn with this application's own pages, the one you recommend first, what each makes easier and what it costs:

<!-- guide: The shape of an application -->
1. The shape comes out of the work, so it is chosen after the flow and the stories, and before the model. It is chosen together: the person sees two or three shapes that fit, each drawn with this application's own pages, with what each makes easier, what it costs, and which one is recommended. The person decides.
2. Look at four things: how many jobs a person has in it and how often they go from one to another; where they stand and on which screen; how wide the main work is; what must never leave their sight.
3. The library is one and every application takes from it the parts it needs, in the order its work asks for. Two applications need not have the same order. Inside one application the same thing stands in the same place on every page.
4. A part the library does not have is added to the library, for everyone, and not to one application.
5. What stays the same everywhere, unless it is decided otherwise in the same way: how each part behaves (a table, a search, a save), and what the state colours mean. People go from one application to another, and red that means something else there leads to a wrong step.
6. An application that exists keeps the shape people know, until another one saves them something that can be counted. The choice and its reason stand in `docs/hadi.md`.
<!-- /guide -->

The table of shapes stands in the guide under the same heading: at the side with a thin bar (the usual first proposal), on top, at the foot of a phone, a list with the open one beside it, one step at a time, columns by state, a screen on the wall.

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

## 7. Stories
### <page>
1. Where we stand:
2. Needs a look:
3. The work:
4. Why:
5. What to do:

## 8. Shape
| Shown | Recommended, why | Chosen, date |

## 9. Words
| Thing | The word | Not |
```

## What not to do

- A page for each table of the database.
- A figure because it can be worked out.
- A setting, a filter or a chart nobody asked a question about.
- A new page for something that is a view of a page that exists.
- Starting from a look, a template or another product's screens.

## Report

In short Egyptian Arabic: the pages and the job of each, what each story says, what was left out and why, and what in the sheet is a guess still to be checked with the person.
