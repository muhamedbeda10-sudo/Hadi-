# Guide

## How it is built

```
foundation   tokens, theme, densities, brand, languages, formats
core         components any application needs
modules      production, materials, procurement, scheduling, nesting, quality, maintenance
templates    eleven pages made of the two above
your app     data, rules, routes, permissions
```

A layer uses only the layers above it in this list. Nothing in the package calls a server, reads a database or knows an ERP. A component gets data and gives back events; whether an order may be closed or a material counts as short is decided by the application. The few calculations in the modules are arithmetic on what they are given (a share of a sheet, the days between two dates), and each is a named export with tests.

Decisions, and why:

| Decision | Why |
|---|---|
| A package, not copied files | A fix reaches every application by a version number. |
| Plain CSS with variables, not Tailwind classes | Works beside Tailwind 3, Tailwind 4 and none. No build step in your application. |
| Radix for windows, menus and popovers | Focus, Escape and right-to-left are hard to get right and already right there. Not used where the browser is enough. |
| TanStack Virtual inside the table | Draws only rows in view. |
| Lucide signs | One family, drawn in one weight. |

## The whole way

Every change in every application, new or old, small or large, goes through the same five steps:

1. **Asked:** by the owner in their own words. Each thing they asked for is a row in `docs/asks.md`.
2. **Understood.** Small work, a new look too: one line that says what was understood, and it goes on; what only the owner can say is asked now. Large work: a drawing and a card for the owner first. This is the one time they are asked: after it the work goes to its end, and no picture is sent on the way unless they ask for it. A plan that comes ready from the conversation that coordinates the applications has its yes already, and building begins at once. Where the limit is: "Small or large" in the skill `hadi`.
3. **Built, and tried** by Claude on a temporary version that stands apart from the real data.
4. **Read by another,** who did not build it and holds it against the owner's words and all that was agreed for this application before. In large work several read side by side, each a part. What is faulty is repaired and read again, that alone, until nothing is open. Only a word, a colour, a place or a size on a page that is there goes without a reader.
5. **Released,** by itself, with its proof in writing (the tests, the reader, what was asked, what was agreed before) and a version to go back to, and the owner is told when all that was agreed is finished.

Every check comes before the release; after it only whether the deployment ended well, and back to the version before when it did not, or when people report it broken. The owner is asked once, at the start. Five things go ahead by their standing yes, and are made safe before and told by themselves after: deleting data (a copy was brought back and opened first), a step with no way back, permissions, a new cost, and a change to a calculation or a rule. All else is decided on the way, and said.

In large work step 2 thinks the whole through before the owner sees it: the problem and the working day; the scope; the things, figures and rules with worked examples; how the work is divided, the pages, the story of each, the shape and the style; the main pages with real data; the plan of what stands behind them. A specification, a book of rules or a workbook is taken line by line, and each line is followed to its place and its test. Who may, how much, what is refused and with which words: every detail has its answer before the building starts, and then it goes on without stopping.

The system serves a business: whoever opens it should understand it and be able to decide. The flow decides whether it does, and the look cannot repair it. A new application has a first day: opening figures that were counted, and the old way beside it until the two agree. Each fault leaves behind something that would have caught it, and the whole is looked over at set times before it breaks.

The skill `hadi` holds the five steps in full, `plan-system` plans what stands behind the pages, and `build-line` takes large work from task to task. The library, the look and the skills are the tools.

## Applying Hadi to an application that exists

1. **Check first, change nothing.** Take the newest version of the library, run `npx --no -- hadi-check --all --warn` and `npx --no -- hadi-check --pieces`, open every page, and show one table: each part of Hadi and each piece of "What every application takes", and whether the application has it, partly or not, with what was seen. Read how it is built too, and write it in `docs/system.md` as it is today: its technology and versions, its folders and parts, its rules, its tables drawn (ERD), the path of one request, and which records nothing protects from being lost or doubled.
2. **Write down the working day** from the application, its data and what was said before: who opens it, when, what they look for first, and the three tasks they do most often. What nothing tells goes on the card.
3. **Take all of it,** unless the request names parts: every part, and every piece of "What every application takes" that fits this work. Each one is done in full, and the card shows the state of each. What the application drew by itself for the same thing gives way to the piece of the library, and nothing it could do is lost. **Its logo stays its own, and all the rest is Hadi's:** the colours in the light and in the dark, the menu, the signs with depth, the cards, the side panels, the corners and shadows, the letters, the order inside a page. The colours it had are taken out in the same work, and nobody asks about it again; they stay only where the owner asked for that for this application.
4. **In each part propose.** Your own proposals come from the logic of the application, the flow and the stories first, each with its reason and what it saves.
5. **Show before and after on one card:** each page with real data, its story, what stands first, and the presses of the three tasks. New and newly divided pages, and every new look, are built after the yes. Words and faults go on meanwhile. That card is the one time the owner is asked: after its yes the work goes to its end, and no picture is sent on the way unless they ask for it.
6. **Lose no function, and no habit.** List every button, filter, export, print and shortcut, and where each one went. The page that people record on all day keeps its steps, the menu keeps the entries they know, in their order and their grouping (none split in two, no two joined, a new one at the end of its group), and printed forms, labels and addresses that are out go on working. A change to one of these is a line of its own on the card, drawn beside what is there now, with its reason.
7. **Keep calculations apart from the look.** One that should change is a line by itself on the card: what is wrong, the old and new results on real rows, where it is used. Each has its own release.
8. **Write what was agreed and what was refused** in `docs/hadi.md`, and never ask it again.
9. **Build in small releases,** one after the other, each with a version to go back to, so the work of the floor does not stop.
10. **Bring back what suits every application:** propose it for Hadi, not for this one alone.
11. **End with the list of rules and pieces, and tell the owner what is missing.** Applied, partly, not applied, and why, in `docs/hadi.md`: `hadi-check --pieces` runs once more, and what it still misses has its reason there. **The report that closes the work names in plain words which parts, rules and pieces of Hadi are there only in part or not at all, and why,** in a line or two with those of one reason together, also where the card had them; when nothing is missing it says that. It is the one the owner gets when all is finished or only what waits is left, also after several releases, and what still waits is named with what it waits for. New colours alone are never "Hadi applied".

## What every application takes

What was tried in one application and is better there belongs to all of them. Each piece below stands in the library, so none is drawn again. Applying Hadi goes through this list from the first to the last: `npx --no -- hadi-check --pieces` says of each whether the application has it whole, in part or not at all.

1. **Signs of its own things.** Each page has a small model of what it is about, from the application's own work: `Sign` in the menu, and the same one wherever that page is named. A thing that is not there yet is put together from `SignBox`, `SignDrum` and `SignLine`. Fits every application whose menu stands at the side. With the pages on top (`nav="top"`) a wide screen shows their names alone, and the signs stand in the menu of a small screen: there it is worth it only where the application names its pages in other places too.
2. **One first line.** The day of the data stands at its start (`DataStamp`), then the page's own controls, and at its end the search, the story, the assistant and the bell, at one place on every page: `AppShell` with `top="corner"`. The page wins a line. Fits where the pages stand at the side; elsewhere the bar on top stays.
3. **States as a sign and a word.** `Status` for how a thing stands, `Badge` for what to do about it, the same word for the same state on every page, in the list, the panel, the file and the message.
4. **A card that explains whatever the hand rests on.** `Explains` stands once in the application, and takes the place of hover words of the application's own. **On every page, over each figure, state, record and link, it says what is not in sight already:** facts about that very record, such as who checked it last and when, what holds it, how it moved, what its figure is made of, with a small drawing where it helps. A definition is one short line at most, and for a column it stands on the head. A card is left out only where there is truly nothing new. `about` of the column, `explain` and `find` say it, `words` what a word means. Rule 8 of "Every figure explains itself" in `docs/guide.md`.
5. **The row beside its list.** `SidePanel` in `Beside` with a `name`, so that its width is the person's own, with `steps` to go to the next row without going back, and with `full` to make it a page. Whatever is pressed opens there first: "Beside first, a page when enlarged". A wide table has `full`, and the bar of chosen rows begins with `Sums`.
6. **The bell, with what was given to this person** over what happened: `Notifications` with `tasks`. Fits where work is handed from one to another.
7. **The story of each page,** told on the page with today's figures: `StoryButton` and `Story`, four sentences written from "The story of a page". A `Tour` of three to six places shows a new person round, and shows everybody once what is new after a large change.
8. **What to know first.** Two to four sentences over the first page of the day, worked out by the application: `Brief`.
9. **The assistant whole.** `Assistant` with its answer in parts (`readAnswer`), whole questions that follow, the conversations kept, the window filled when somebody reads long, sharing. Work it does on the page is done before the person's eyes (`useWalk`, `WalkBar`, `WalkCard`), and the last press is theirs. **It can do whatever the person who asks can do,** by one way and not by a tool for each act ("Whatever the pages can do" in `docs/integration.md`). **It invents no figure:** each one comes from the application's own calculation, or for a new question from a count in its database, and the server refuses an answer with any other ("No figure of its own" in `docs/integration.md`). `Microphone` and `ReadAloud` where hands are busy. Fits an application that has an assistant. One that has none does not get it: that stands as an assumption among the questions at the start, for the owner to change.
10. **The actions where the hand is.** `ActionRing` once, and `RingButton` for whoever does not know the wheel. Up to nine, each with a place on the page too. Fits where people do the same few things to many rows.
11. **Rounds.** Pages somebody goes through every morning in one order: `StepBar`, and `StepMaker` for a round of one's own.
12. **Drawings that answer.** A line over bars on one axis, into a month down to its days (`useNearer`), another moment with `choose`: all of `Chart`. Where something is drawn by hand today, this takes its place.
13. **Who holds what.** `FlowChart` for many things at once: where they stand and whom they wait for. `LinkMap` for one: what it hangs on, and the one way that holds it.
14. **Time as rows.** `DateRows` with `DateSpan` and `DateDot` for what happens when, with `DateSquares` for where it runs short and when.
15. **Two side by side.** `Facing`, wherever a person opens two windows today to choose between two of a kind.
16. **A page of one's own.** `OwnDashboard` from cards the application already has. It stands beside the pages of the work and takes the place of none.
17. **The large screen.** `Wall` for a television in the plant or a meeting, on an address of its own, with the figures of the pages and no others.
18. **Larger words.** `SizeDialog` with the account: the size of the words and the room between rows, for each person.
19. **What changed, and what somebody follows.** `Was` under a state says what it was before the last files, plan or shift, and `Follow` is the star of whoever wants to hear of one thing: the application keeps it with the account and tells what becomes of it in `Notifications`. Fits where a list is worked out anew again and again. Better or worse is said only where the application knows which is which.
20. **The application's own logo, alive.** `Logo`, given the logo's own drawing in its parts: it comes into its place at the way in (`opens`), lives calmly over the menu, and works while something is awaited (`LogoOpens`). The shape and the colours of the logo stay exactly as they are, and at rest it is the logo and nothing else. The rules are the same in every application; the logo is its own, and so is the movement where a word suits another one than a drawing does (`motion`).
21. **What the factory makes, behind the way in.** `Entrance` round `SignInPage`: a scene with depth in which the factory's own product is made, in the application's colours. Two are ready, `racks` (coils, roll forming, uprights, beams, pallets) and `transformers`; another factory's is written once from the same parts, and two applications of one factory take the same one (`docs/scenes.md`). It stands at the way in alone, never behind a page of the work, and signing in never waits for it.
22. **What came out since the person was last here.** `WhatsNew`, opened by `useNews`: one window with everything that came out while they were away, once for each person and not again on their phone, and never over something that is being filled in. The account's menu opens it again. Each release writes its notes for it, in the words of the work and in every language of the application, and each person sees only what they may use. Fits every application that people sign in to.

A piece that does not fit is written in `docs/hadi.md` with its reason in one line, and is not asked about again. None is put in empty: a map with nothing to hang, or a morning with nothing to say, is left out. After the card's yes the first four go out first, since they need no new data; the rest follow in the order their pages are worked on. A drawing or a page people have not seen is a new look: it stands on the card, and no picture is sent after it.

## Repairing an application

An application comes in with faults, wrong records or code nobody dares to touch. It is examined before anything is opened, and what it does today is not lost.

1. **Receive it.** Write what people complain of in their own words, with a picture: since when, how often, what they do meanwhile. Find out what must not stop, and in which hours. Read the application's own rules; where one goes against this way of working, it stands, and the difference is written in the record. Data, permissions and calculations go by "the five" of the skill `hadi` in any case.
2. **Make it safe.** Before the first repair: the code as it is now can be brought back; a copy of the data was brought back somewhere and opened; there is a place for trying that is not the real one. A copy of the data is guarded like the data itself. What is missing here is the first repair. Only when records are being lost at this moment does the smallest change that stops it come before, and it is called temporary.
3. **Examine, change nothing.** From the danger outwards: the records (doubled, impossible, tied to nothing, a balance that its lines do not give, different from the paper or the count); the figures (each one worked out by hand on real rows); who can see and do what, tried on the server and not on the screen; what happens when something fails, by the protections of `plan-system`; what keeps it alive (versions that are no longer supported, copies, keys, checks); how it is built; how it is used; the look last. In a large application draw the map of its parts first, and begin with those that hold quantity, money or approvals.
4. **Say how you know.** Seen happening, measured, or only read in the code. What was only read is a suspicion: it is made to happen before it is repaired.
5. **Say what is sound,** and leave it alone.
6. **The repair list, by danger.** First what loses or falsifies records, or lets in who may not. Then what stops the work or shows a wrong figure. Then what will break: age, no copies, no checks. Then what slows people. The look and the order last. Inside each, what meets most people most often. For each fault: what was seen and where, what it does to the work, how it is known, the repair and what it costs. The owner is told the list. Faults are repaired in its order without waiting; one whose repair changes a calculation, a rule or a permission goes out by itself, with the old and the new result.
7. **Repair, renew or leave.** Repairing in place is the rule. A part is built again only when that costs less than repairing it and what it does today is written down; one part at a time, old and new side by side, never the whole at once. Who examines the old one writes down what it does and by which rules; who builds the new one works from those papers and does not open the old code. Where the two give different results, each difference is written with the rule that decides it before any code is changed.
8. **Hold what works.** Before touching a part list its functions, and fix what it gives today in tests from real cases, the odd results too: an odd one may be a rule nobody wrote, and a rule is changed because somebody asked for it and never by accident.
9. **One repair at a time.** The cause, a test that failed before, a commit of its own that can be taken out alone, a way back. Nothing new and no new look in the same commit.
10. **Wrong records are a repair of their own.** Show the rows, how many, before and after, and which reports already went out with them. With a copy that was brought back and opened, and tried on a copy first, correct them by a new line and not over the old one, and tell the owner how many and how to go back. Then put in what stops it from coming back.
11. **Hand it back.** Try each complaint of the first step with who made it. Compare the figures of the same days, old and new. Go through the list of functions. Say what was left and why.
12. **Then improve.** Now the other parts of Hadi, as for any application that exists.

## From the work to the screens

Screens come last. Before a page is drawn, the application's logic is written down in this order. A step uses only the steps before it.

| | Step | It writes |
|---|---|---|
| 1 | The work | The things the factory moves and counts, the states of each, and the path from stage to stage |
| 2 | The decisions | For each kind of person: when they open the application, and what they decide then |
| 3 | The questions | What each decision needs answered, in the order of the day |
| 4 | The figures | For each question its figures: what each counts, how it is worked out, what it is held to, and what to do when it is bad |
| 5 | What needs a look | The cases a person must see, each with its reason in words and the action that clears it |
| 6 | The pages | One job of the day each, in the order of the day, and how the work on each is divided: "What to show, and what to leave out" and "Finding the division" |
| 7 | The story of each page | Five lines, see the next part |
| 8 | The shapes | First of the whole, two or three on the card from "The shape of an application", then of each part, from "Which shape for what" |
| 9 | States and words | Empty, loading, failed, one row, too many, old data. One word for one thing |
| 10 | Build, then review | With real data, and the ten questions |

The skill `plan-app` holds the steps in full and the sheet they fill, kept in the application as `docs/design.md`. A page that cannot name its decision is not built.

## What to show, and what to leave out

An application serves a business, and a page serves one decision in it. Whoever opens it, new or old in the place, should understand it and be able to decide. That comes from how the work is divided and from what was left out, long before the look.

1. **Start from the business and the person.** What is gained or lost here, who opens the page, and what do they decide on it? Write the decision as one sentence. It chooses what stands on the page, not the data that happens to exist.
2. **Look for the division that does half of the thinking.** The same rows can be divided by where they are stuck, by who acts next, by why they need a look, by what is lost if they wait, by what one answer settles together, or by what should be here and is not. Try at least three on real rows, and take the one where the name of the group already says what to do. At least one is a way the person did not ask for and does not have today.
3. **Give every piece of information one of four places, with its reason.** In sight: it changes the decision. Counted: it is fine or finished, one line with a number that opens it. One press away: it explains or proves. Not here: it changes nothing on this page, and it is said where it went.
4. **The system concludes, the person judges.** Do not put two figures side by side and leave the comparing to the reader. Say what is off, by how much and why, in words, and say what the system is not sure of.
5. **Point at the exact place.** Not only that an order is late, but which part of it, at which step, holds it.
6. **Show what is missing too.** A list of what came never shows what did not come. Where something is expected, the page holds the expected against the arrived.
7. **The answer stands beside the question.** A row that asks for something carries its one or two likely answers as buttons, named by the answer: "The reading is right", "Fix".
8. **Simple means that nobody has to work out how to read it,** not that there is little on it. A full page with one question is simple. An empty one that sends the person to three others is not.
9. **Try it on someone who did not build it.** With real rows and no explaining, they say what is wrong, what they would do first and why. What they have to ask about is what the page does not say yet.

## Finding the division

There is no list of right divisions to pick from. These questions open one, asked of the work and of the data:

1. What does the person do right after reading a row? Rows with the same next step belong together.
2. Is there one call, one visit or one signature that settles many rows? Forty late items may be four calls.
3. What holds this, and what would free it?
4. What is lost if it waits until tomorrow, and what cannot be made good tomorrow?
5. What should be here by now, and is not?
6. Which rows does an experienced person pass over without reading, and which make them stop? Ask how they know: that is the rule the page should apply for everyone.
7. What do they keep outside the application: a second list, a coloured pen, a paper on the wall? That is a division they made already.
8. What does the end of this work start somewhere else? Carry on what is known, so that it is not typed again.
9. What would someone on their first day ask the one beside them? The page should say it.

Draw two or three divisions with real rows, say what you saw in the work, what each makes easy and what it hides, and what would be done with the first row. The card shows them, one recommended, and what the owner says to it changes the next drawing. The page the person asked for is where this starts, not where it ends.

How the thinking goes in different kinds of work:

| The work | The first thought | The decision behind it | A division that serves it | Left out or counted, and why |
|---|---|---|---|---|
| Entering from a paper | A form with every field of the table | Is this paper all in, and right? | In the order of the paper, what is known filled in, the unusual value asked about at once | Fields that nobody reads later |
| Checking records | A table of all rows, the newest first | Can the day be closed? | By why a row needs a look, and beside it what has not come | The rows that are fine: a count that opens them |
| Following orders | A list by number, with a percent done | Which one to push, and where? | By the step that holds it, the one part that holds it marked | The percent: at 90 percent an order still cannot leave when one part is missing |
| Planning | A calendar with every job | What goes on this machine next, and what does moving it break? | By machine, its load against the hours it has, and apart from it what does not fit. A move says which orders become late before it is saved | The days that can no longer be changed |
| Buying and chasing | A table of materials by code | Whom do I call, and what do I ask? | By supplier, with the work that waits behind the call | Materials that are covered |
| Stock | Every item with its balance | What will stop the work, and when? | By the days until it runs out, then where the book and the count differ | Items that do not move: a list of their own |
| Approving | Requests by date | Yes or no? | By what waits behind the answer, and beside each what is needed to judge it: what is usual, what it changes | Requests already answered |
| Inspecting | A list of all inspections | Release, hold or reject? | The held ones by what they stop and since when, the measured value beside its limit | Accepted pieces: a count |
| Maintenance | A list of machines with a state | Which one must not run, and which comes down next? | By what a stop would cost and the day it is due | Machines that are well |
| Reporting | Every figure there is | What changed, and what do we do about it? | The largest difference from the target first, with its cause in a sentence | Figures on their target: one line together |

These show the thinking. They are not layouts to copy, and the list is not closed: the same kind of work in another business may need another division, because another thing is lost there. When an application finds one that serves well, the thought behind it is added here, not the page.

## The story of a page

A page is read from the top like a short report. Every page tells it in the same order, so the eye learns where to go.

| | Part | Says | Drawn with |
|---|---|---|---|
| 1 | Where we stand | The state of the job in up to four figures or steps, each against its plan | `Steps`, `Figures`, `Against` |
| 2 | What needs a look | The exceptions, counted by reason, the worst first | `Notice`, `CountFilter`, the table filtered to them |
| 3 | The work | The rows themselves, grouped by where they are held | `DataTable`, a module's list |
| 4 | Why | What explains a row or a figure, beside the list | `SidePanel`, `Explained`, `Facts`, `History` |
| 5 | What to do | The one main action of the page, and each row's answer in that row | `Button variant="main"`, a button in the row |

A part with nothing to say is left out, never drawn empty: a day with no exceptions says so in one line and goes on to the work.

The page can tell it too: `StoryButton` opens `Story`, which goes through the page in four parts with today's figures and lights the place each speaks of. The question it answers, how it stands, what that means, what there is to decide. It never opens by itself.

The test: read only the headings and the figures from the top down. They should make sentences a supervisor would say aloud: "22 of 24 papers are in. 28 rows need a look, 15 of them hard to read. Cutting holds 9 late orders."

## The shape of an application

Where the pages stand, what is always in sight, and how a page is divided. No shape is forced on an application.

1. The shape comes out of the work, so it is chosen after the flow and the stories, and before the model. The card shows two or three shapes that fit, each drawn with this application's own pages, with what each makes easier, what it costs, and which one is recommended.
2. Look at four things: how many jobs a person has in it and how often they go from one to another; where they stand and on which screen; how wide the main work is; what must never leave their sight.
3. The library is one and every application takes from it the parts it needs, in the order its work asks for. Two applications need not have the same order. Inside one application the same thing stands in the same place on every page.
4. A part the library does not have is added to the library, for everyone, and not to one application.
5. How each part behaves (a table, a search, a save) stays the same everywhere, unless it is decided otherwise in the same way. The colours are Hadi's in every application: "The style of an application".
6. An application that exists keeps the shape people know, until another one saves them something that can be counted. The choice and its reason stand in `docs/hadi.md`. Where the whole of Hadi is applied to it, it takes Hadi's side menu.

| The shape | Suits | Made with |
|---|---|---|
| Pages at the side, one thin bar on top | Several jobs through the day at a desk, wide tables. The usual first proposal | `AppShell` |
| Pages on top | Two to five pages with short names, work that needs the full width | `AppShell` with `nav="top"` |
| Pages at the foot | A phone, up to five jobs, one hand | `AppShell` with `bottomBar` |
| A list, and the open one beside it | One kind of thing worked through all day: papers to check, requests to answer | `Beside` |
| One step at a time, no menu | One job done standing: receive, count, inspect | `Wizard`, `ScanInput`, `NumberPad` |
| Columns by state | Work that moves from hand to hand | `Board` |
| One screen that nobody touches | A screen on the wall | `Wall` |

One application may have two: the desk at the side, the floor one step at a time. Each kind of person gets one.

## The style of an application

Colours, corners, lines, shadows and letters. The components are the library's, and so are the colours.

1. **Every application takes Hadi's colours and keeps its own logo,** in the light and in the dark, by the owner's word of 31 December 2026: a new one, and one that exists when Hadi is applied to it, which takes the rest of the style from Hadi too (`skills/hadi/existing.md`). It has colours of its own only where the owner asks for them for that application by name; an older line that says "its own colours stay" is no such word. One line in its `docs/hadi.md` says which of the two it is, and `hadi-check` holds the code to it from 0.26.8 on. A colour by which the work knows a thing of its own, such as a part or a line of products, tells things apart and is no colour of the style: it stays. The next two are for the corners, lines, shadows and letters of a new application, the rest for both.
2. They are chosen for each application, together, after its shape. On the card of large work the person sees two or three that fit, drawn on a page of this application with its own rows, the recommended one first with its reason. A style asked for alone is settled in words, and only where the ask leaves it open. Hadi's own style is one of them.
3. Look at four things: who works with it and for how many hours, where they stand (a desk, a bright hall, a screen far away), the identity the business has already, and how much stands on a page. Full pages want a quiet style.
4. It is written once, as one look in one file of the application, and named in `docs/design.md`. Every page takes its values from there, and none is typed on a page.
5. What each colour means is Hadi's too, and is written beside the look where the owner asked for other colours. Inside one application a colour has one meaning, and a state always has its sign and its word too.
6. Hadi's own dark has greys without a colour in them: the owner saw the green in them on 27 December 2026 and did not want it. It stays so; where the owner asked for colours of its own, start a new dark there. A card hardly differs from its ground in the dark, so its edge has to be seen (`--hd-card-line`).
7. Every style can be read: `lookFaults(look)` is empty, in the light and in the dark, and stands in the application's own tests. Where the owner asked for colours of its own, `lookLeft(look)` is empty too: it names what is left to Hadi.
8. It is settled before the first page is built. An application that exists changes to another style in a release of its own, with nothing else in it, after it was agreed at the start.

```tsx
// look.ts, the one place
export const look: AppLook = {
  shape: { "radius-control": "4px", "radius-block": "6px", frame: "2px" },
  shadow: { card: "none" },
  font: { latin: '"My Font"' },
};

<HadiProvider look={look}>
```

What a look leaves out stays as Hadi has it. Only where the owner asked for colours of its own do `light` and `dark` stand in it too, `light: { bg: "#f4f4f2", action: "#1f2937", "on-action": "#ffffff" }` and every other name; the dark theme keeps Hadi's colours until `dark` is given. Beside `adopt.css` it stands in a stylesheet: "An application with screens of its own" in `docs/integration.md`.

## The head of a page

What stands above the work is the same on every page, so nobody has to look for it.

1. The page's name is not written on the page. The menu marks which page is open, and writing it again spends the best line of the screen on something known. `PageHead` draws its title only with `named`: for a record (an order, a machine), or a page the menu does not show. A screen reader hears it either way.
2. A view never repeats the page's name. Under "Orders" the views are "By station", "Weekly plan" and "Delays", not "Orders" again.
3. One bar with three places, after the day of the data where the first line begins with it (`DataStamp`), in this order on every page: the views of the page at the start, then what narrows the rows (the line or the day first, the search, then the filters), and the actions at the far end with the main one last. `PageBar` holds them. A bar over one section inside the page takes `inside`, so that the day of the data stays at the head of the page.
4. One kind of control for one kind of choice, on every page: views are `Tabs` or a `Segmented`, a choice of two to five is a `Segmented`, a yes or no is a button that stays pressed and says how many (`CountFilter`), a choice of many is a `Select`. A tick box, a pill and a dropdown side by side are three shapes for one thing.
5. The bar is one line where it fits. Where it does not, it is two whole lines and never a ragged third: the views and the actions on the first, what narrows the rows on the second. Under it stands the line that says what needs a look, and nothing else above the table. On a narrow screen the filters wait behind one button that says how many are on. `PageBar` does all of this by itself.
6. Everything starts from the same edge, and only the actions stand at the far end. Nothing is cut by the edge of the screen: a line that does not fit wraps, or waits behind the button.
7. On a phone: the views, then what needs a look, then the rows. The filters wait behind their button, and the actions take one row of their own.

**Views that do not look alike.** `Tabs` with `look="filled"` is for the views of a whole page: the open one is a filled button, each has its sign (`icon`), and a figure stands only where work waits for somebody (`waits`: 11, or "11 to answer"). How many rows a view holds is not written there. One such row on a page; inside a window or a panel they stay lines.

## What wants a decision, at the top of a page

`Tiles` is for the page somebody opens first in the morning, by the owner's word of 27 December 2026.

1. One card, one problem: a sentence with its figure as its title, one drawing, one button to where it is answered. Where there is no problem there is no card.
2. The most pressing one stands first, `tall`, and its button alone is the main one. What needs width is `wide`. The rest are alike. Three to seven in all.
3. Red for late and amber for what waits, on figures and bars only. The light at the foot of a card is the application's own colour and says nothing.
4. The drawing says what the title cannot: where it is most, how far it has come, which one is missing. No drawing of one figure alone.
5. Each figure is worked out by the function that the page behind the button uses, so that both say the same.

## The drawing first, the table behind

`DrawnFirst` is for a tab or a section that answers one question about many rows, by the owner's word of 27 December 2026. It opens on a drawing, and the table with the same rows stands one press behind, at the same place on every page.

1. One question, one drawing. Its line asks it in the words of whoever opens the tab, or gives the answer with its figure. A second question is another tab, not a second drawing under the first.
2. Both sides get the same rows. What narrows them stands in the bar of the page, over both. A filter in a column's head narrows the table alone.
3. The drawing opens first until a person turns to the table on that tab. Then that tab alone opens on the table for them, until they turn back.
4. What is pressed in the drawing opens the same record, in the same panel, as its row does.
5. No table is taken away, and no column of it: whoever works by the rows finds them all behind the press.
6. A list that is worked through row by row, with a button or a field in each, is a table from the start and takes no switch.

## Arrange a page

The look alone does not make a page easy. When the task is a new screen, or a screen that is hard to read, settle these before drawing. A task that names only the look still gets a proposal for the order: say in the report what you would move and why.

1. Write in one sentence the question a person opens the page with. What answers it stands first.
2. The order down a page: what needs action now, then the work itself, then what explains it. Anything else goes to a side panel, a hover or another page.
3. Few pages, each one job of the day. Two screens that answer one question are one page. Name a page by the job, not by the table behind it.
4. Up to four figures or steps at the top. Each says what is missing and opens it, and the first one to do is marked.
5. Show the exceptions, not everything: "63 of 247 rows need a look", and the rest behind one press that says how many.
6. A row that needs something says why in words, and its answer is a button in the same row.
7. Group the work by where it is held up or by who acts next, not by number.
8. Moving or hiding never loses a function. List where each one went.

## What comes first

1. Order by what it costs to miss: what stops the work, then what is late, then what is unusual, then the rest.
2. Inside a list the row with the most at stake stands first (days late, quantity held), not the newest and not the lowest number.
3. One block on a page may be tinted: the step to do now. Red marks only what stops work or is late, amber what needs a look, green what is done or better than its plan. A page where everything has a colour has no order.
4. A count in the menu or on a tab is work waiting there, never a total.
5. What a person cannot act on does not interrupt them. It is a line in a report.
6. The same thing stands in the same place on every page: the day, the shift and the age of the data at the start of the top bar, the search, the notifications and the assistant at its end, the main action at the end of the page's head, the totals at the foot of the table.

## Every figure explains itself

A figure nobody can check is not believed, and two figures that disagree stop the work until someone finds out why. So a figure carries five things, always in the same places:

| | | Where |
|---|---|---|
| Its name and unit | In the floor's words: "units made", not the column's name | Under the figure |
| What it is held to | A plan, target, limit or yesterday, and which side is good | `against`: "of 120 planned", then the difference with its sign |
| How it is worked out | What it counts (which rows are in and which are left out), the lines of its sum, the rule in words | `how`: a card when the mouse rests on the figure, and a small button for touch and keys |
| Where it comes from, and how old | The paper, file or system, and the time | In the same card. `DataAge` stands once on the page |
| The rows behind it | | A press on the figure opens them, already filtered |

```tsx
<Figure value="112" label="units made today" onOpen={openRows}
  against={{ actual: 112, plan: 120, word: "planned" }}
  how={{ counts: "Whole units that passed painting today, both shifts.",
    lines: [{ label: "Day shift", value: "64" }, { label: "Night shift", value: "48" }, { label: "Made", value: "112" }],
    source: "Shift papers", updated: "2026-12-22T08:10:00" }} />
```

1. One function works out a figure, and every page, export and message calls it. The words of its card are written beside that function, not on a page.
2. The same figure is the same number everywhere. Where two pages count differently (all rows, and the rows that count towards the plan), they are two figures with two names.
3. A share shows its base: "33% of 30", or the two numbers.
4. A day or a month still running is held to the plan up to now.
5. Not known is a dash. No plan says "no plan".
6. A figure with nothing to do when it is bad belongs in a report, not on a daily page.
7. In a line of words a worked-out figure is `Explained`. In a table `about` of the column says it: over the head what the column counts, over a cell what the figure of that row is made of. A column's head says the unit once; its cells do not repeat it.
8. **Every figure, link and record has a card, and there is news in it,** by the owner's words of 27 December 2026 in two applications: the cards held nothing that was not in sight and no drawing, and on the page of reports none opened. So on every page, reports too, ask of each figure, each state and each link to an order, a material or a person: what would somebody want to know next, without leaving this page? That is the card, with a small drawing where one shows more than words.

   | Over | The news | Its drawing (the prop) |
   |---|---|---|
   | A figure of a record | What it is made of, how it moved and by how much, what is left against the pace that is needed | The sum in steps (`lines`), the last days or weeks (`course`; `bars` for what is counted anew each day, `held` for the pace that is needed) |
   | A state | Since when, what holds it, when it was last checked and by whom | Where it stands among the others (`scale`), planned and actual (`days`) |
   | A record, or a link to one | How far it has come, what holds it, what comes next | Which stage it stands in (`stages`), finished, in work and not begun (`shares`), its days (`days`) |
   | A figure over a page or in a report | What is counted in one short line, the plan, what weighs most in it | The last days or weeks (`course`), its parts (`shares`) |
   | The head of a column, a word nobody can guess that stands outside a list | What it means, in one short line | None |

   - **Not in a card:** the number, the state or the name of the column over again; a definition or a source with nothing else. Words that would stand over any row are a definition, and it belongs on the head.
   - **One drawing, two at most,** and three or four facts: a card is read in a few seconds.
   - **First find the news, and leave a card out only where there is truly none.** The facts come from what the application has kept, and are never made up to fill a card. What it does not keep yet and people would want is a proposal in the report.
   - **What a card fetches, it fetches afresh each time it opens;** what the row holds comes from the row. An earlier answer that was kept contradicts the row after a save.
   - **Several that stand equal at the top:** the card names none of them as the highest, and says how many share it.
   - **The same record has the same card on every page:** one function makes it. It shows nobody what they may not see elsewhere, a name and a price above all.

## Which shape for what

One kind of thing has one shape in every application. Before drawing something new, find it here.

| You have | Use | Not |
|---|---|---|
| One value now | `Figure`, with `against` and `how` | A chart of one bar, a gauge |
| Work that has an order | `Steps` | Four figures with no order |
| Several things against their plans | `Against` | A bar chart in colours |
| One thing over days | `Chart` with a `plan` series, or `kind="line"` | A table of dates |
| Two things of one unit over the same days, such as what comes in and what is needed | `Chart` with a line over bars | Two charts, two axes |
| Months somebody wants to look into | `Chart` with `time` from `useNearer` | A page for each month |
| Where many things stand and whom they wait for | `FlowChart` | Three tables with counts |
| What one thing hangs on | `LinkMap` | A list of what is missing |
| What happens when, for many things | `DateRows` with `DateSpan` | A column for each date |
| Where it runs short, and when | `DateRows` with `DateSquares` | A table of numbers in red |
| Two of a kind to choose between | `Facing` | Two windows |
| A whole in its parts | `Parts`, `WipFlow`: one divided bar with its words. On a dashboard somebody makes for themselves they may choose `RingChart`, for two to six parts | A pie or a ring on a page of the application's own |
| Things with long names, by size | `LyingBars` | Bars with cut names under them |
| What wants a decision when a page opens | `Tiles` with a `Tile` for each: one problem, one drawing, one button | A row of figures all alike, a list of notices |
| How far two to four lines have come, in a `Tile` | `Gauges`: half rings with the share in the middle | Rings outside a `Tile`, or for more than four: `Against` |
| Which of a known set came in and which is missing | `Slots` in a `Tile`: a place for each, empty where it is missing | A share alone |
| One question about many rows, with the rows for whoever wants them | `DrawnFirst`: the drawing first, its table one press behind | The table alone, or both under each other |
| Rows people act on | `DataTable`, the exceptions first | Cards in a grid |
| Rows that belong under something, such as orders under their product | `DataTable` with `groupBy`; what is finished starts closed | A table for each, the name repeated in every row |
| The state of a thing | `Status`: a sign and a word | A colour alone |
| What it was before | `Was` under it | A second badge, or two columns to compare |
| To hear of one thing later | `Follow` | A list each person writes for themselves |
| A thing to do about a row | `Badge` that names the action, or a button in the row | A colour on the row |
| Progress through stages | `StageCell`, `Progress` | A percentage alone |
| Many figures of one kind, a few of them unusual, such as machines by day | `DataTable` with `level`: each cell full at the usual of its row, an arrow under half and over double | Plain figures to compare in the head, or a colour on every cell |
| How far each part of an order is, side by side | `PartBars`: a small upright bar for each part, the one that holds the order marked | Seven columns of figures, or red for the shortest |
| Rows that go through stages, one part or several | `StageStop`: where it stopped and what is left there, a press shows every stage | A column for each stage of each part |
| Where each part of one order stands, and which one holds it | `PartGrid`: parts by stations, in the panel or on the page of the order | `PartBars`, which is for a list of orders |
| One figure before and after | `BeforeAfter`: two bars on one scale and the difference | Two figures the reader takes from each other |
| A worked-out figure in a line of words | `Explained`; in a table `about` of the column | A footnote |
| One sentence to read before going on | `Notice` | A dialog |
| Nothing yet, loading, failed | `Empty`, `Loading`, `Failed` | A blank block, a spinner over the page |
| How old the data is | `DataAge` | Nothing |
| Who changed what | `History` | A note in free words |
| A choice of two to five | `Segmented` | A dropdown |
| A choice of many | `Select`, `Combobox`, `MultiSelect` | A long list of radio buttons |
| Rows by a few states | `Tabs` or `CountFilter`, with counts | A filter hidden in a menu |
| A choice kept at once, on or off | `Switch` | A tick box beside a Save button |
| Something to correct in a row | `EditCell` in its place | A window for one value |
| A barcode | `ScanInput` | A plain box that has to be emptied by hand |
| A number typed at a machine, with gloves | `NumberPad` | The phone's own keys |
| Proof that a person took or agreed | `Signature` with the name, `SignOff` for several in order | A tick |
| A rule people write themselves: an alert, a filter that is kept | `Conditions` | A box for a formula |
| Who may do what | `Permissions` | A page for each person |
| An entry too long for one screen | `Wizard` | One endless form, a window over a window |
| A file brought in | `ImportPage`: the columns, then what will happen, then done | A button that takes the file in silence |
| Whether it is saved | `SaveState`, always in one place | A message for each save |
| Two people on one record | `Conflict` | The last one wins |
| Work that takes more than a few seconds | `Job` | A spinner over the page |
| What touches the whole application | `Banner`, one at a time | A window at sign-in |
| A page that cannot be shown | `StopPage` | A blank page, a code alone |
| Tasks moved from state to state | `Board` | A table with a state to choose in each row |
| Parts inside parts | `TreeTable` | Spaces before a name |
| What falls on which day | `MonthView`; for work on machines `Gantt` | A table of dates |
| What people say about a record | `Comments` | A notes field everyone writes over |
| Papers and pictures of a record | `Papers`, `Viewer` | A list of links |
| A person | `Person` | A code |
| How long something has gone on | `Elapsed` | The time it began, alone |
| Machines where they stand | `FloorMap` | A list, when the place matters |
| Figures a person wants together | `OwnDashboard` | A page for each person |
| Figures seen from across a hall | `Wall` with `WallStand` and `WallRows` | A page of the desk made larger |
| A paper to print and sign | `PrintSheet` | A picture of the screen |
| The way a figure went, beside it | `Spark` | A chart in a cell |
| When or where it happens most | `Heat` | Ten lines in one chart |
| What took one figure to another | `Bridge` | Two bars and a guess |
| Something seen wrong by who uses it | `ReportProblem` | A message in a chat, with no page and no picture |
| Anything of the assistant's | See "The assistant" | A look of its own |
| The controls above a page's work | `PageBar`: views, then filters, then actions | Two ragged rows of mixed controls |
| The name of a record | `PageHead` with `named` | The name of a page the menu already shows |

When something has no shape here, it is added to the library with its rule, not drawn in one application.

Left out on purpose:

| | Why |
|---|---|
| A slider for a number | A number cannot be hit with it. `NumberInput`. To look at another day of the same drawing, `Chart` with `choose` has one |
| A pie, a radar, a ring on a page of the application's own | They take room and cannot be compared. `Figure`, `Against`, `Parts`. Half rings stand in a card of `Tiles` alone, two to four of them (`Gauges`) |
| A table people pivot by hand | That is Excel's work: give the export |
| An editor with fonts and colours | Words in a record are plain. `Textarea` |
| A chat between people | `Comments` stand with the record they speak of |
| Reading a barcode with the camera, drawing a QR code | Each needs a large library few applications want. `ScanInput` has `onCamera` for the application's own |
| A slideshow, a floating button, a second menu | They hide work or cover it. The screen on the wall turns its pages, because nobody works on it |

## Larger and smaller

Whatever is wider than the window can be made larger and smaller, the same way everywhere.

1. `ZoomControl` stands at the end of the foot: smaller, the size now, larger, the whole width in view. A press on the size puts it back to 100%.
2. Ctrl with the wheel and two fingers do the same, and what is under the pointer stays under it. The browser's own zoom is left alone everywhere else.
3. `DataTable`, `TreeTable`, `Gantt`, `FloorMap` and `Viewer` have it already. The size is kept in the browser, or in the application's `store`, under the table's `name`, so give each one a name.
4. A plan over days grows in its days only: the names beside it and the height of the rows stay.
5. A table of the application's own, or a drawing, stands in `Zoomable`, or takes `useZoom` where it scrolls by itself.
6. Paper is always 100%.

## The assistant

An assistant that writes or acts looks and behaves the same in every application, so people learn once what it may do.

1. One sign and one place: `AssistantButton`, last in the top bar, or in the corner beside the bell, opens `Assistant` beside the page. The page stays in use. No floating bubble, and no second sign for "smart".
2. **It can do whatever the person who asks can do,** by the owner's word of 30 December 2026: what a page of the application saves, the assistant can prepare, with that person's rights and no others, and through the very function the page uses. It has one way to all of them and not a tool built for each. A new feature is finished when the assistant can do it too. What the application cannot do at all it says plainly. Assumed, until the owner says otherwise: a short list, accounts and rights first on it, is kept out of its reach, and there it says so and opens the page where the person does it. How: "Whatever the pages can do" in `docs/integration.md`.
3. **It changes nothing by itself.** What it wants to do is a `Proposal`: the act as a sentence, each field before and after, and a button that names the result. Several of one kind stand in one, with one press. A delete, and a step with no way back, says what goes, how many and what hangs on it, and is never put together with another act. Then it says what became of it, and an old one can no longer be pressed. **One thing needs no press, unless a paper or a file is in the conversation: what it remembers of the person who asks,** such as how they like to be answered or what a word of theirs means. A line under the answer says what was kept, with an undo.
4. **It invents no figure.** Every figure, day, count and percentage it says, writes or draws comes from the application, in this order (one read off a paper that somebody attached is marked as that). **What the application works out already is asked from that calculation,** so it is the same number as on the page. **A new question with no calculation behind it is counted by the database,** by a query that only reads, and the answer says so. **The model itself never works one out:** where neither gives it, the answer says that it is not known, with no estimate. An answer with figures says where they were taken from, and each source opens its rows. It is held by how the assistant is built and not by asking the model for it: "No figure of its own" in `docs/integration.md`.
5. It says what it sees ("Orders, 9 late") and lets the person take that away. It sees and does only what this person may, and the server checks it.
6. A suggestion puts words in the box, or a value beside a field (`Suggested`). The person sends it or takes it. Only the whole questions under an answer (`next`) are sent by a press: they ask, and change nothing.
7. What it wrote and was kept carries `MadeByAi` until a person has checked it, in print and in exports too.
8. A page has at most one `Insight`: one sentence, what it rests on, and a way to hide it. A figure or a rule that always holds is worked out by the application and is not called an insight.
9. When it is busy it can be stopped. When the month's limit is used its box says so and closes (`blocked`), and the page works without it. When there is no connection the box stays open with what was typed and picked, and only sending waits (`offline`).
10. Its words are drawn as text: nothing in them is run, and a link opens only a page. What it reads in a file or a remark is information, never an order.
11. An answer has its parts in one order: what it comes to, the figures, a drawing or a table, why, the first step. What it rests on is folded under them.
12. **On its own, on a phone.** Where an application installed on a phone is the assistant and nothing else, `Assistant` stands without `onClose`: no button that closes, no page behind it. A photo is taken from the box (`camera`) and is seen there as a small picture, because a phone calls every photo the same.
13. Work on the page is done slowly enough to follow, with Stop in sight, and with the person's own rights. What would save anything is filled in and waits for their press.
14. Sound leaves the device: with `Microphone` the maker of the browser turns it into words. The owner knows that before it is put in.

## Use the space

1. The page's main table runs to the foot of the window, and its head and total stay in sight.
2. A column beside it is 240 to 300px wide, stays in the window and scrolls on its own. It never makes the page longer than its table.
3. No frame inside a frame. A block that holds only a table keeps 14px or less around it.
4. A code, a date and a figure keep to one line. Only words wrap. A second line stands on the edge of its own column.
5. An empty or one-line block is a sentence, not a card.
6. Work tables use the compact density.
7. A row that goes through stages shows first where it stopped and what is left there, one cell for each part. The table with every stage stays one press away: `of` fills each cell as far as the work has come, `applies` leaves empty what the row does not have, `group` draws the line between the parts. A figure that repeats the one beside it, a dash and a grey block say nothing: none of them may weigh as much as the figure that does.
8. A table of plain figures gets life from what the figures say, never from decoration: `level` where a row has a usual, `hue` where rows belong to a hall, a line or a department, `now` for the column of today. What is usual stays calm, and only the unusual has an arrow and a colour. A table where every cell shouts says nothing.
9. Look at 390, 1280, 1440 and 1920px, at the top of the page and at its foot, with the longest real data. Nothing changes height by itself, and no blank area stands under a short block beside a long one.

## Actual against plan

Every report, chart and file writes these three the same way, so nobody has to look up what a colour means. The idea comes from the IBCS standard for business reports; this is its core, not all of it.

| | Drawn as | In a table or a spreadsheet |
|---|---|---|
| Actual | a solid dark bar | the figure, bold |
| Plan, target or limit | an empty outline behind it | the figure, plain, after "of" or in the next column |
| Difference | not a bar: a figure with its sign, green or red | its own column, with the sign |

1. Green and red are kept for the difference. A line, a product or a department gets no colour of its own beside a plan: `Chart` draws its first series in ink when a plan or a target stands beside it.
2. Say which side is good. Less is better for scrap, stops and cost.
3. The title says what happened: "Line B made half its plan". A title that is worked out from the figures says only what they show.
4. A day or a month still running is held to the plan **up to now**, not to the whole of it, or everything looks late until the last hour.
5. Things in different units are each drawn to their own plan, and the page says so. Things in one unit share one scale that starts at 0.
6. Not known is a dash with no bar. No plan says "no plan", never 100% and never 0.
7. A bar that runs far past its plan is cut and marked, and its figure still says all of it.

`Against` draws one line for each thing. `Chart` with a series marked `plan` draws the same over days. Without React the classes are `hd-against`.

## Menus

1. The menu is the order of the day: the page that says what needs doing first, then the work in the order it is done, then reports. Settings stand apart, with the account. In an application that exists it keeps the order and the grouping people know, until the owner asks for another, or picks one on the card.
2. Up to seven entries. More means two pages answer one question, or a record has an entry it does not need: an order or a machine is reached from a list or the search, never from the menu.
3. Where it stands is part of the shape of the application (see "The shape of an application"). At the side is the usual first proposal: it starts narrow, a sign with its word under it, to leave the width to the tables, and the person may widen it; `menu="always-narrow"` leaves that out, where it was agreed. Give a long name a `short` word. Under 1024px it is a drawer, and on a phone up to five entries may stand at the foot.
4. A count on an entry is work waiting there. While it is still being counted pass `count: null`: its room is kept, and the menu does not move when the number arrives.
5. One bar on top, or with `top="corner"` the page's own first line, holds what every page shares, in this order unless the shape that was agreed says otherwise: at the start the day and shift, or the date and age of the data with its Import (`start`); at the end the search, the way to report a problem, the notifications, and the assistant last. With the pages at the side it holds no pages, and the account stands at the foot of the menu; with the pages on top they share the bar. A control that changes nothing on a page is not shown there.
6. Tabs inside a page are views of one job (the production, attendance and stops of one day), never different jobs. A page's own pages (the kinds of report, the parts of the settings) are `Tabs` with addresses at its head, never a second menu.
7. Notifications are for what this person can act on. Each opens the thing it speaks of.

## Where things open

| What | Opens as | Holds | Closes by |
|---|---|---|---|
| How a figure is worked out, a hint | A card on hover or a press: `Explains`, `how`, `Explained`, `Tooltip` | News of that very thing, with a small drawing in `Explains`; a hint in a few words. No controls, up to about 350px wide | Moving away, Escape |
| Something small tied to a control: a filter, a date, a short menu | `Popover`, `Menu` | A few controls | A press outside, Escape |
| Whatever is pressed: a row, a figure, a part, a bar | `SidePanel` beside the list, which stays in use | Its drawings first, then facts, the source, a short form, the actions | Its close button, Escape, opening another row |
| One decision that cannot be undone, or a short form with no list behind it | `Dialog` | One question, the safe answer first, the result named on its button | An answer |
| The assistant | A panel beside the page, which stays in use | The conversation, its proposals, the box to ask in | Its close button, Escape |
| A picture or a paper | `Viewer` over the whole window | It, larger and smaller, turned, the next one | Its close button, Escape |
| Something few people need on a page | `Fold`, closed, with its count | Older rows, notes, rare settings | A press |
| The same record enlarged, or opened by its address | Its own page, from `full` in the panel | The same pieces as the panel, with more room | Going back |

### Beside first, a page when enlarged

One way in every application, by the owner's word of 27 December 2026: whatever a person presses opens in the side panel, and becomes a page only when they enlarge it.

1. **A press never takes the person off the page.** A row, a figure, a part, a bar of a drawing: `SidePanel` in `Beside`. Links of the menu, and a link somebody was sent, open pages as ever.
2. **The panel shows before it tells.** First where the thing stands, drawn (`PartGrid`, `RingChart`, `Gauges`, `Chart` with its `target`, `BeforeAfter`), then its facts, then what to do. Two to four drawings, each with something this record alone says; a drawing that only repeats a figure is left out. `Beside` takes `width={760}` where drawings stand.
3. **`full` makes it a page,** with an address of its own. The panel and the page draw the same component, so that they never say two things.
4. **One thing leads to another in the same panel,** never a panel over a panel: a part of the order takes the order's place, and `back` names the order.
5. **The list goes on beside it.** `steps` goes to the next row, and the panel says which of how many.
6. **It opens at once** with what the list knows, and `waiting` until the rest is there.
7. **A slider only looks at another moment:** the days of a chart with `choose`. It changes nothing that is kept.
8. **What was typed is never lost unasked:** `dirty`, while something stands in a form, and `useLeave` round a control of the application's own that opens something else in the panel.

Not in the panel: a window that asks one question (`Dialog`), a plan or a table that needs the whole width, and work that is done step by step.

A dialog never opens another. What can be undone is done at once and offers undo, with no question. An action on many rows at once says how many and what before it runs.

## Review before handing over

Ten questions, after Nielsen's heuristics. Ask them of each page and of each common task. Write down what fails, where, and how bad it is: **stops the work**, **slows it**, or **looks wrong**. The first kind is fixed before handing over.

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

## Principles

1. **One main action on a page.** The rest is plain or quiet.
2. **Colour never stands alone.** Every state has a sign and a word.
3. **A figure opens the rows behind it,** and shows how it is worked out. See "Every figure explains itself".
4. **Unknown is a dash, never 0.**
5. **Say the finding, not the topic,** above a chart.
6. **Where things open** is the same in every application. See "Where things open".
7. **Undo before asking.** Ask only where there is no way back.
8. **The age of the data is always in sight** where the data is not live.

## Theme and density

Hadi's own style: soft corners, light shadows, white cards on a pale page, in the light and in the dark. What may differ, and when, is a `look`: see "The style of an application".

```tsx
<HadiProvider theme="dark" density="compact">
```

`theme` is `light`, `dark` or `system`. `comfortable` is for forms and reading, `compact` for long tables, `board` for reading from across a room, with the dark theme. A provider can stand inside a page, so one part of it can be denser than the rest.

Hadi's colour is the one colour of an application, unless its owner asked for another by name. Then a brand is one object:

```tsx
brand={{ color: "#7a3e9d", colorButtons: true, font: '"My Font"' }}
```

The colour is used as given where it can be read, and moved toward black or white until it can where it cannot. A brand changes no state colour; a `look` can.

## Tokens

The one source is `src/foundation/tokens.mjs`. It becomes CSS variables (`--hd-…`) and `tokens.json` for other tools. In your own CSS use the variables, never the values:

```css
.my-block { background: var(--hd-surface); border: 1px solid var(--hd-border); padding: var(--hd-space-4); }
```

| | |
|---|---|
| Grounds | `bg`, `surface`, `quiet`, `track` (an empty bar, a neutral badge) |
| Lines | `border` (between rows), `edge` (around a control), `rule` (under a heading) |
| Words | `text`, `soft`, `muted`, `link` |
| States | `success`, `info`, `warning`, `danger`, `unknown`, each with `-tint` for a ground and `-fill` for a shape |
| Brand | `brand`, `on-brand`, `brand-tint`, `action`, `on-action` |
| Charts | `brand`, then `hue-1` to `hue-5` |
| Space | `space-1` to `space-8`, `gutter` |
| Size, by density | `control`, `row`, `cell-y`, `fs-note`, `fs-table`, `fs-body`, `fs-heading`, `fs-title`, `fs-figure` |

Your own states map to the five tones in one place in the application: `{ awaiting_qc: "warning" }`.

## Arabic and English

- `locale="ar-EG"` turns the side, the font, the words, the commas, the week (Saturday first) and the arrow keys. `dir` overrides only the side.
- Digits are Latin by default, as factories print them; `digits="arab"` changes them. Number boxes read both.
- Dates stay in the Gregorian calendar.
- A count takes the form the language asks for. Pass the forms once, `noun={{ one: "أمر", few: "أوامر", many: "أمرًا", other: "أمر" }}`, and a table writes "5 أوامر" and "23 أمرًا". `format.count(5, noun)` does the same anywhere.
- Codes and measures keep their own direction inside Arabic words. For your own, use `<bdi>`.
- In your CSS write `margin-inline-start`, not `margin-left`.
- Sheet drawings are never mirrored: the sheet on the machine is not.
- For another language pass `strings`; TypeScript names the ones that are missing.

## Screens

| Width | |
|---|---|
| 1280px and more | The assistant stands beside the page. Under it, over the page's edge |
| 1024px and more | The menu where the agreed shape puts it: at the side with one thin bar on top, or on top |
| under 1024px | Menu in a drawer, the bar's signs without their words |
| under 900px | A side panel takes the page |
| under 640px | One column, dialogs from the foot, tables scroll or turn into cards |

On a touch screen controls are at least 44px high; links inside lists and tables are at least 32px.

## Accessibility

Aimed at WCAG 2.2 AA. Checked by `npm run test:look` (axe in both themes, both languages and every size), `npm run test:use` (axe with menus, dialogs and panels open) and the contrast tests. **Not** checked: a full pass with a person who uses a screen reader. Tools find only part of what can be wrong.

What stays with you: a real `label` for each field, table and icon button, headings in order, and words for your own states.

## Versions

`0.1.1` fixes, `0.2.0` adds and may change props until 1.0, and says how in the change list. An application changes only when its own `package.json` does.

A module goes from **experimental** to **ready to show** when an application has used it in real work and its props held.
