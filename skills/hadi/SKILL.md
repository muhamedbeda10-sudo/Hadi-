---
name: "hadi"
description: "The whole way of building or repairing a system with Hadi, from the seed of an idea to code review, release and remarks. Use for طبق هادي, ابدأ مشروع, تطبيق جديد, عدّل التطبيق, صلح التطبيق, a new app, or work on an existing one."
---

# Hadi: a methodology, from the idea to the running system

Hadi is a methodology for building systems and for repairing them. It is one line that makes different products to one quality:

| | | |
|---|---|---|
| **The process** | The same for every application | The stations, the questions, the person's yes, the tests, the review |
| **The product** | Different in each | The pages, the flow, the calculations, the shape and the style, chosen with the person from this application's work |
| **The tools** | Shared | The library of components, the skills, the check. An application takes what it needs, and what is missing is added for all |

A system goes through the stations below in order, as a piece goes through a factory: each station has what comes in, the work, what goes out, and a gate. Nothing goes on with its gate open.

The heart of it is stations 3 and 4: what the application must work out, the flow of the work, the story each page tells, and what matters most on it. The system serves a business: whoever opens it, new or old in the place, understands it, sees what they need and can decide. That comes from the logic of this application, never from a look. An application that got new colours and kept a confused flow has not had Hadi applied.

## The files beside this one

| File | Holds | Read it |
|---|---|---|
| `repair.md` | The way for an application that comes in for repair | Before the first step of a repair |
| `record.md` | The shape of `docs/product.md` and `docs/hadi.md` | Before writing one of them for the first time |

They stand in the folder of this skill, in the repository `muhamedbeda10-sudo/Hadi-` on GitHub, which is the only copy of Hadi. When it cannot be reached they are in `node_modules/hadi-ui/skills/hadi/` of an application that has the package from 0.10.1 on: say which version was read. A repair does not start before `repair.md` was read: when it cannot be reached, say so and ask for it.

## The way of thinking

The stations are the order. This is how to think inside each one.

1. **From the work to the code, never back.** What is it for and who has the pain; how the work goes; what the system must hold for that; the technical choices; the code last. When a later step has no answer in the one before it, go back and get it.
2. **A guess is a debt.** One sentence and an empty folder make a program full of choices nobody took. What is not known is asked, and the answer is written where the next conversation will find it.
3. **Think of the worst day first.** Pressed twice, two at once, no answer, half done. Design those, then the day when all goes well. Say what one mistake costs, times everyone it reaches: that decides how much protection a record gets.
4. **Walk one real case through** from the first hand to the last: what moves, what is written, where it can stop. A rule that was not walked with real numbers is not understood yet.
5. **Ways before a repair.** Show the ways there are, what each costs, and the one you would take. The person decides, and can only decide what was explained in plain words.
6. **Look at the thing itself.** The screen, the message, the row, the paper. Working means it was seen working, not that the tests passed.
7. **Leave the line better.** What went wrong once becomes a rule, a check or a test.

## Who does what

| | The person | Claude |
|---|---|---|
| What is built, for whom, why | Decides | Asks, proposes |
| The technical choices | Decides, and owns them | Shows the ways, recommends, explains |
| Building | May leave it alone | All of it |
| Seeing that it works | Tries it as its user would | Runs the checks and the test sheet, and shows what was seen |

- **Most of the effort is stations 1 to 4.** An hour there saves days in station 6. Be slow in the questions and fast in the building.
- **The person speaks as they like:** a voice note, a mixed language, a picture with an arrow. Take all of it, and write it in the files clean and in one language.
- **Explain a word before asking about it,** by something the person already knows. A yes to what was not understood is no yes.
- **A yes is given with open eyes.** At a gate point first at what you added or assumed, then at the rest. Go through what the person said, line by line, and see that each point stands in the files.
- **The strongest model plans and reviews;** a lighter one is enough to build a task that is written well. More thinking effort for calculations, stock and money, the middle for the rest. When a result is weak, better facts help more than a bigger model.
- **A new conversation for each batch,** and one for planning. It starts from the files. What stands only in a conversation is lost with it. When the limit of use is near, finish the task at hand and write where the work stands, rather than stop in the middle of one.
- **Nothing is changed outside version control.** Before the first change in an application see that its present state is saved and can be brought back.

## Rules at every station

- **Understand, then propose.** At each station bring your own proposals for this application, the best one first, each with its reason and what it saves. "What do you want?" alone is not a question to ask. Where nothing should change, say so and why.
- **Look up facts, ask for decisions.** Read the code, the data, the papers and the record first, so that no question is about something they tell. Then ask about every detail that is left, small ones too: see "The questions" below.
- **One record,** `docs/hadi.md` in the application. Read it before anything else, and never ask again what it holds. Write each decision there when it is taken, what was refused too. It points to the files that hold the rest: `docs/product.md` (what is built, for whom, and when it counts as right), `docs/design.md` (the pages), `docs/system.md` (the rules and what stands behind the pages), `docs/tasks/README.md` (the work and where it stands). A thing is written in one of them only, and work that changes it changes the file.
- **What you assumed is marked "assumed".** A rule, a calculation, a permission or a cost that is only assumed is never built on.
- **Ask before building, not during it.** Once the questions of the plan are closed, go on without stopping. A small choice met on the way that no answer covers, and that can be undone, is yours: make it, mark it "assumed", and say so at the end.
- **A standing rule to go on without waiting** turns the gates into decisions that are shown, five things excepted: see "When the owner's rule is to go on" below.
- **Never in silence:** a change to a calculation or a rule, to permissions, to data that exists, to the addresses people use, or the loss of a function. Never at all without a clear yes: deleting data, a step with no way back, a new cost.
- **Say only what was seen.** What was not run is written as not run.

## 1. Choose the way

| The request | The way |
|---|---|
| A new application or a new module | **New:** all stations, 1 to 10. To build an old one again, take the way of repair first: what it does today must be known |
| "طبق هادي", or work on an application that exists | **Existing:** the check below, then the stations for the parts chosen |
| An application with faults, wrong records, or code nobody dares to touch: صلح التطبيق, راجع التطبيق ده, مشاكل كتير | **Repair:** `repair.md`, then stations 6 to 9 for each repair |
| A column, a button, a wording, a fault: one clear thing | **Short:** the last part of this skill |

When a short change turns out to touch a calculation, a permission, data that exists or the flow of a page, it leaves the short way: say so and take it through stations 3 and 4. When the check of an existing application finds records at risk, or figures that are wrong, say so and propose the repair before anything else: a new look on wrong figures only makes them believed.

Every way ends in the same place: the record, the tests, the review and the version to go back to are the same for a new application, a repaired one and a single button.

## 2. The stations

| | Station | Comes in | Goes out | The gate |
|---|---|---|---|---|
| 1 | The idea | A wish, a pain, a paper | The problem, who has it, the working day, how success is measured | The person says "yes, that is the problem" |
| 2 | The scope | Station 1 | The product page, `docs/product.md`: in now, later, not at all, each feature with its "done when", and the first piece that is useful by itself | **The person agrees** to the page |
| 3 | The ground | Papers, files, the database | Things and their states, every figure and rule with a worked example, who may do what, where data comes from; the first drawing of the data, and the language, framework and database it will be built with | **Each rule agreed** on real numbers, and the technology agreed |
| 4 | The flow | Stations 1 to 3 | How the work is divided, the pages, their order, the story of each, what comes first and what is left out, the presses of the common tasks: `docs/design.md`; the shape and the style of the application | **The person agrees**, seeing before and after, and **chooses the shape and the style** from two or three of each |
| 5 | The model | Station 4 | The main pages in the chosen style with real data, on a desk and a phone | **The person agrees** |
| 6 | The build | Station 5 | The plan of the system, the list of tasks, then working batches, each whole from entry to result | **The person agrees** to the decisions that are hard to undo or cost money, once. Then for each batch: the application's own checks pass |
| 7 | The tests | A batch | What was run and what it showed | No failure that the batch made |
| 8 | The review | A tested batch | Faults found and repaired | Nothing left that stops work or loses data |
| 9 | The release | A reviewed batch | In use, with a version to go back to | The main tasks work in the real place |
| 10 | The remarks | People using it | The next list, and what goes back to Hadi | Each remark has an answer |

Stations 6 to 9 go round once for each batch. At a gate in bold the questions of the station are closed first; then show one page of findings and ask for the yes. Do what does not depend on an answer while you wait.

### When the owner's rule is to go on

Some owners' general instructions say to carry on without waiting for them ("كمّل من غير ما تستنى"). Then a gate does not hold the line. It becomes a decision that is shown, and the work goes on:

1. Show the same page of findings, with what you decided, why, and what another answer would change. Where the person would choose among ways (the shape, the style, how the work is divided), show them all and go on with the one you recommend.
2. Write it in the record as "decided under the standing rule" with its date, so that it is told apart from what the person agreed.
3. Go on at once, in a way that can be taken back. An answer that comes later is worked in, and what it changes is said.

**Five things wait for a clear yes whatever the rule says,** a yes for each one, and silence is not a yes:

| Waits | For example |
|---|---|
| Deleting data | Rows, a table, files, a copy, the project at the host |
| A step with no way back | History that is rewritten, a message sent to people, a change to the real database that cannot be undone |
| Permissions | Who may see or do what, a key, a repository or a page opened to others |
| A new cost | A paid plan, a service, a larger size |
| A change to a calculation or a rule | A formula, a limit, a rounding, what is refused |

While one of them waits, everything that does not depend on it goes on. What only the person knows is still asked: a rule or a figure that was only assumed is never built on.

### The gates are kept by a program

What is only written can be forgotten on a busy day. `hadi-gate` stands in the application and refuses a merge while the record is short or a gate is open. Put it in with the first batch, or as the first step of work on an application that exists: `node <the Hadi folder>/bin/hadi-gate.mjs init --owner <the GitHub name whose yes counts>`, with `--go-on` where the owner has the standing rule, and `--merge-releases` where a merge goes straight to people. All of it: "The gates, checked" in `docs/integration.md` of the package.

From then on every piece of work is opened on the line, and each step is told to the program **when it happens**, never afterwards from memory: it takes the time itself.

| When | Say (`node .github/hadi-gate.mjs …`) |
|---|---|
| A piece begins: a plan, a batch, a repair, a short change | `new "<name>" --way new`, `existing`, `repair` or `short`. A batch says the plan it comes from: `--from L001`. A fault says what brought it: `--fault L002`, or `none` |
| A station begins | `start 3` |
| Its findings were shown, and the person is waited for | `ask 3` |
| The person said yes (1 to 5, and the plan in 6) | `yes 3 --by owner --says "<their words>"`; under the standing rule `--by rule` with what was decided |
| A part was not chosen | `skip 4 --why "<their choice>"` |
| Stations 6 to 10 end | `pass 7 --note "<what was seen>"`; the release names the version to go back to: `pass 9 --back v1.4 --note "…"` |
| Something sends the work back | `start 3 --why "<what was missed>"`. A way back is no shame: hidden, it teaches nothing |
| One of the five that wait | `decide delete "<what, how many, which copy>"`, or `noway`, `permission`, `cost`, `rule`. Refused, or badly worded: `withdraw L002-D1 --why "…"`, then a new one |

- **The five need the owner's own hand on GitHub.** The program prints one line for each. Give the person the link of the pull request and that line to copy, and say in plain words what it allows. What the program finds by itself has to be named in the decision in its own words, `drop table parts`, beside the plain ones: a yes covers what it names and nothing more. A yes in the conversation is a yes, and lets you go on preparing; the merge opens with the comment. **Never write that comment yourself, in any way,** not even when the person asks: the program refuses what comes through Claude's connection to GitHub, but it cannot tell a tool that is signed in as the person on their own computer.
- **It sees what is written, not whether it is true.** It finds data deleted and permissions changed in `.sql` files, an agreed rule that reads differently, and a change to itself. The rest of the five is for you to say. A step taken outside a merge, such as deleting a project at the host, waits for the same comment first: `check --pr <number>`.
- Before a merge: `check`. To merge: `merge <number>`, and no other way, unless the repository's own rules hold the main version.
- Never write in `docs/line/` by hand, and never close a gate to make the check green.

### The questions

Stations 1 to 4, and the plan at the start of station 6, ask about every detail that someone who uses, pays for or keeps the system would notice. Details are where a system goes wrong, and the person knows things about them that no file holds.

**What to ask about.** Take each thing, each action and each figure, and go down the list:

| | For example |
|---|---|
| Who | Who does it, who may not, and the odd case: may the storekeeper issue to himself? |
| How much | The least, the most, the unit, how it is rounded, who may change the limit |
| When | From when to when, what is late, what a day is when a shift passes midnight |
| Not as usual | Nothing, zero, missing, part of it, a return, twice, more than was asked |
| Refused | What stops it, what the person is told, who may allow it anyway |
| Afterwards | Can it be changed or taken back, by whom, until when, what is kept |
| Who hears | Who is told, how, and what they do then |
| The words | The name the floor uses, and the one that is not to be used |
| Where it ends | What this does not do, and what stays on paper |
| Seen before | Something like it exists: the same here, or different, and why |
| From outside | What the law, the auditor or the customer asks for: what is kept, how long, who may demand it |
| Where it lives | Where it is used, in which hours it must work, how many at once, what happens to the work when it is down |

**How to ask.**

- In rounds of five to ten, the ones that change most first. The answers of a round open the next one. A choice between ways is given as two to four ways.
- Each question is one plain sentence with a case from this work, the answer you recommend, why, and what would change with another answer. A technical one is asked by what it changes for the person: speed, cost, safety, upkeep.
- "Yes to all" is an answer. Say back what it settled, the rules, permissions and costs first.
- "I do not know" is one too: say how to find out, or go on with your recommendation marked "assumed". "Later" leaves it open, and only what needs it waits.
- Write each answer at once where it belongs. What is written is never asked again, unless something changed; then say what.
- Bring at least one question the person did not think of.

**When it ends.** No question is open, or each open one says what waits for it. Then say in a few lines what was understood, and get the yes. Names inside the code and other things nobody would notice are not asked about.

### Which skill, where and how

Use a skill for the part of it named here. This process's gates and its record stand in place of a skill's own, so the person is asked once and nothing is kept in two places.

| Station | Skill | For what | Without it |
|---|---|---|---|
| 1 to 3, a factory's work | `manufacturing-systems-architect` | Its first stages, and the one module of the domain (planning, stock, quality, maintenance, nesting) | Walk one real order from start to end: who, what they write, where it waits, how it goes wrong |
| 1 and 2, when the idea is loose | `grill-me` | Rounds of questions, each with its recommended answer | The same by hand: all open decisions at once, the biggest first |
| 3, in code that exists | `grill-with-docs` | One word for one thing, and a note for a decision that is hard to undo. The words go to `docs/design.md` and the decisions to `docs/system.md`, not to files of its own | The words table of `docs/design.md` |
| 4, new pages | `plan-app` | From the work to the story of each page | "From the work to the screens" in the guide |
| 4, pages that exist | `arrange-screens` | What comes first, the space, the ten questions | "Arrange a page" and "What comes first" in the guide |
| 3 and 6, whenever something is stored, counted or linked to another system | `plan-system` | In station 3 the rules with their numbers, the technology and the first drawing of the data (ERD). In station 6, before the first task, the folders, the parts, the final drawing and the protections | Ask of each record of quantity, money or approval: what if it is sent twice, two people take the last one, the answer never comes, or nobody can say why it changed? Build what stops each |
| 6 to 9 | `build-line` | Cuts a batch into tasks and takes each one from plan to merge, by itself | One problem at a time, each with "done when" written first |
| 5 and 6 | `hadi-look` | The library, the frame, the shapes | `docs/guide.md` and `docs/components.md` in the package |
| 6, long lists or a slow page | `react-performance` | Measure, then repair in its order | Measure before and after; draw only the rows in view |
| 6, an assistant in the application | `claude-api` | Models, tools and limits as they are today | The maker's own current documents, never memory |
| 7, screens drawn by hand | `a11y-enforcer` | Names, keys and contrast of what is not from the library | The keyboard alone through each task, and the contrast of your own colours |
| 8, first | `simplify` | Takes out what repeats or is not needed | Read the change once for that only |
| 8, then | `code-review` | Faults in the change. Medium for a batch, high where it touches calculations, stock or money | Read the change against the list in station 8 |
| 8, when it touches sign-in, permissions, files or outside addresses | `security-review` | Holes in the change | The same list: what the server must check, and what of a person or a key could leak |
| 8, once before a system's first release | `finecomb` | The whole system, not one change | `code-review` part by part |

For ideas of a style in station 4 only: `frontend-design` or `theme-factory`. What is chosen becomes a `look` of the library, never rules of its own. Not used, on purpose: general design and test templates that say less than the stations here, and a second place to keep the spec. A skill that is missing never stops the line: do its part by the last column and say so in the report.

### 1. The idea

A new application starts as a folder under version control that holds only `docs/`. The five lines go into the head of `docs/product.md` and the working day into `docs/hadi.md`, so that the next conversation starts from them.

Take the idea as it comes: spoken, a photo of a paper, a picture of a screen, an Excel file. Then write in five lines: the problem in the person's words, who has it and what each side gains, what it costs today, what "solved" looks like as a figure, and what is not known yet. Then the working day, for each kind of person:

1. Who opens the application, when, where they stand (a desk, the floor, a phone, gloves on), and what has just happened?
2. What do they look for first, and what do they do when they have found it?
3. What do they do outside it today: a paper, a call, an Excel file?
4. Which three tasks do they do most often? These are counted in station 4.

Ask whether an application is the answer at all. A better paper or a report from what exists may be.

### 2. The scope

Three lists: in now, later, not at all, each line with its reason. Mark the one thing the application must get right. The first piece runs from entry to result for one real case, its refusals and a repeated press included: what loses or doubles a record is never "later".

Write it as the product page, `docs/product.md` (its shape is in `record.md`). One line for each feature, with a number that never changes: what a person can do in one sentence, for whom, the rules it stands on (their numbers are filled in at station 3), and **"done when"**, written so that anyone can see it true or false, the refusals too. It says what and why, never with which technology. The person agrees to this page before anything else is designed, and later the tasks and the test sheet point to its numbers. A wish that comes from someone else (a manager, a customer) goes in the same way: written, with whose it is by role, and agreed.

### 3. The ground

- **The real thing and the book.** The steel is in the store; the application is the book that says how much, and whose. Say where the real thing is, which book is the official one, and how the two are compared.
- **The few operations** that all the work is a form of (received, issued, returned). For each: what moves in reality, what moves in the book, who starts it. Most pages turn out to be one of them.
- **The things** and their states, in the words of the floor (part 1 of `docs/design.md`), and who moves them from one to the next. Two kinds of people, or of things, that do the same are one kind, until a real rule treats them differently.
- **Every figure** (part 4 of `docs/design.md`) **and rule:** what it counts, how it is worked out, its unit, a worked example from real numbers, the edge cases (zero, missing, a day not over, a return). One function for each, with tests from those examples.
- **The rules of the work,** each with a number, in part 1 of `docs/system.md`: what is allowed, what is refused, and the words the person is told when it is. Who works the rule out later points to the number.
- **Who may see and do what,** kept on the server.
- **The data:** where each thing comes from, how late, who is right when two sources differ, what happens when two people change one record, what is kept for ever.

**A calculation or a rule that should change** is proposed, never slipped in with the look. For each one show: what is wrong and how you know; the old and the new result side by side on real rows, and how many rows change; every page, export, message and earlier report that uses it; what happens to what was already recorded. Get a yes for each one. Build it in a batch of its own, so that it can go back without the rest.

### 4. The flow

Use `plan-app` or `arrange-screens`, and write `docs/design.md`. Start from what the business gains or loses here and from the decision each person takes, and look for the division of the work that does half of the thinking for them ("What to show, and what to leave out" and "Finding the division" in the guide, step 6 of `plan-app`). It is found by talking: show two or three divisions drawn with real rows, what each makes easy and what it hides, and let the answer change the next one. The person tells the work; a way to divide it that they would not have thought of is yours to bring. A page of another application is an example of the thinking, never the layout to repeat.

Bring to the person:

- **how the work is divided on each main page,** the other ways that were tried, and at least one that the person did not think of;
- **what each page shows and what it leaves out,** with the reason and where it went;
- the pages in the order of the day, and what was joined, split or taken away;
- the story of each page in its five lines, beside what the page says today;
- what stands first on each page, and why that is the thing that costs most to miss;
- the three common tasks: presses before, presses after;
- at least two proposals nobody asked for, that come from what you saw in the work;
- **the shape of the application, chosen together:** where the pages stand, what is always in sight, how a page is divided. Two or three that fit this work, each drawn with its own pages, the recommended one first with its reason. The menu at the side is the usual first proposal, not a rule, and two applications need not look arranged the same: they share the library, not the order;
- **the style of the application, chosen in the same way:** colours, corners, lines, shadows, letters, and what each colour means here. Two or three on one page of its own, Hadi's style among them. It becomes one `look` of the library ("The style of an application" in the guide);
- **the list of functions:** every button, filter, export, print and shortcut, and where each one went. None is lost without a yes.

### 5. The model

The shape and the style that were chosen, real rows, the longest names, a bad day and not a tidy one. For an application that exists: a picture of each page before, beside it after. Show the main pages, not all, and say what is still a guess. Real rows come from a paper or a file of the person's; before there are any, say that the rows are made up. For something new the model is thrown away or becomes the first pages of the build: say which.

### 6. The build

First the plan of the system with `plan-system`: what is left of the technical decisions, the folders and parts, the final drawing of the data, and for each record of quantity, money or approval what protects it from being lost, doubled or guessed. Then cut the batch with `build-line` and let it run: it stops only for what needs the person.

- Batches of one to three pages, each useful by itself. The riskiest or most used first. Old and new may live side by side.
- Each batch has its own branch or version, and a line in the record that says how to go back.
- Changes to the database only add, until the old way is no longer used.
- Something the library has no shape for goes to Hadi, not into one application.

### 7. The tests

- The figures against the worked examples of station 3.
- The common tasks from opening to saving, with the keyboard, on the desk and on the phone, counting the presses.
- The list of functions, one by one.
- The test sheet of the batch, `docs/tests.md`: each step with what must be seen, run on the place for trying, and what was seen written beside it. Pressed twice, refused, and the other system silent are steps in it.
- Both themes, both languages if the application has them, empty, failed, one row, too many, two people on one record, no connection.
- `npx --no -- hadi-check`: what leaves Hadi's rules. Add it to the application's own checks, after `npx --no -- hadi-check --save` once, so only new faults are told.
- After a failure run again only what failed, then the whole once at the end.

### 8. The review

Read the change as someone who did not write it. In order: can it lose or overwrite data; is a figure wrong at an edge; what happens when a call fails half way or two people save at once; what became of old rows and old addresses; is anything checked only on the screen that the server must check; what of a person or a key could leak; what grows without a limit; what is left behind when the program is stopped in the middle. Then: was a layer jumped, or another part's table written. The tasks were reviewed one by one as they were built; here the batch is read as a whole, for what falls between them. Tests that passed are no reason to skip this station. Repair what matters, and stop at good: 80 to 90 percent is enough to go on once the work was seen running and the checks are green. What is left goes into the list, each line with what it does to the work, then run the tests of what was touched.

### 9. The release

- A place for trying stands apart from the real one from the first batch, not from the last, and gets every change first.
- Before: checks pass, the change to the database tried on a copy and run before the new code, the new settings of the server in place, the version to go back to named, a time when the floor is least busy.
- At once after: open it as each kind of person, do the main tasks, look at the errors. Give the person a link and the few steps to try it with their own hands. Decide beforehand what makes you go back.
- **The first day of a new application,** or of a part that takes the place of a paper: the opening figures are counted and agreed, the lists (items, people, machines) are brought in and checked, one person on each shift can use it, and the old way runs beside it for a number of days that was set. The two are compared each day. The old way stops on a day that was named, when they agree.
- Follow the person's standing rule on merging and releasing. Where they have none, ask before it reaches people.

### 10. The remarks

`ReportProblem` in the top bar sends a remark with a picture from the page it is about; the application keeps them. Sort each: a fault, a wish, a rule for every application. Answer who sent it. A fault goes by the part "A fault" of `build-line`: the symptom first, the cause shown, a test that failed before. **The line learns:** each fault, and each correction from the person, leaves behind one thing that would have caught it: a test, an automatic check, a rule in the application, or a line for Hadi itself. What would suit every application is proposed for Hadi. Look again at the figure of station 1: did it move? And look at the line itself, `node .github/hadi-gate.mjs report`: the station that took longest, the one the work came back to, and the faults of the first month. Say one thing to change in the way of working. One piece alone proves nothing; from the second on they are compared.

**The regular look,** like the maintenance of a machine: once a quarter, or as agreed. Versions whose support is ending, a copy brought back and opened, differences with the count or the other system, what failed and what was slow, keys about to end, people who left and still have an account, pages nobody opens. It ends in a short list, by danger, or in "nothing to do".

## 3. An application that exists

<!-- guide: Applying Hadi to an application that exists -->
1. **Check first, change nothing.** Run `npx --no -- hadi-check --all --warn`, open every page, and show one table: each part of Hadi, and whether the application follows it, partly or not, with what was seen. Read how it is built too, and write it in `docs/system.md` as it is today: its technology and versions, its folders and parts, its rules, its tables drawn (ERD), the path of one request, and which records nothing protects from being lost or doubled.
2. **Ask about the working day** what the application cannot tell: who opens it, when, what they look for first, and the three tasks they do most often.
3. **Ask which parts to apply,** "all of it" first and recommended, with the state of each part beside it. Skip the question when the request names them. Then every part chosen is done in full.
4. **In each part ask what Hadi leaves to the person, and propose.** Bring your own proposals from the logic of the application, the flow and the stories first, each with its reason and what it saves.
5. **Show before and after:** each page with real data, its story, what stands first, and the presses of the three tasks. Build after a yes.
6. **Lose no function.** List every button, filter, export, print and shortcut, and where each one went.
7. **Keep calculations apart from the look.** One that should change is proposed by itself: what is wrong, the old and new results on real rows, where it is used. Each has its own yes and its own batch.
8. **Write what was agreed and what was refused** in `docs/hadi.md`, and never ask it again.
9. **Build in batches,** each with a version to go back to, so the work of the floor does not stop.
10. **Bring back what suits every application:** propose it for Hadi, not for this one alone.
11. **End with the list of rules:** applied, partly, not applied, and why. New colours alone are never "Hadi applied".
<!-- /guide -->

Where the application does not have the package yet, run the check from a copy of the Hadi repository: `node bin/hadi-check.mjs <the application> --all --warn`. It reads and writes nothing. It sees the code only: the flow, the stories and the empty space are seen by opening the pages.

The parts to choose from, the first one always "all of it", and what is asked in each:

| Part | What the person decides there |
|---|---|
| The flow and the story of each page | How the work on each is divided; what is shown and what is left out; which pages stay, join or go; their order; what stands first on each |
| Calculations and rules | A yes or no for each change, on old and new results |
| The shape: where the pages stand, what is always in sight | Which of two or three shapes; the entries and their order; what the search finds; which notifications are worth a stop |
| Tables and entry | The columns seen first; what is corrected in its place; what is read by a scanner |
| Reports and exports | What each is held to; who gets it and when |
| The style | Which of two or three; what each colour means here; the density |
| The assistant | What it may see, what it may propose, and what it never does |
| The phone and the floor | Which tasks are done standing up |
| After the release | Who reads the remarks; `hadi-check` in the application's checks; `hadi-gate`, and whose yes counts |

### When it comes in for repair

The twelve steps, which stations each kind of repair passes, and how records and figures are examined: `repair.md`.

## 4. The record

The shape of `docs/product.md` and of `docs/hadi.md`: `record.md`. The times, the ways back and the yeses are in `docs/line/`. `hadi-gate` reads the other files by the numbers of their rows (P001, R001, T001), so these and the headings of a task stay as they are, whatever the language of the text.

## 5. The short way

1. Say in one line what you understood, and read `docs/hadi.md` for anything decided about it. If details of it are open (who, how much, refused, afterwards), ask them together, with your answers, before starting.
2. Do it by Hadi's rules, everywhere the thing appears: the page, the search, the export, the permissions, the history. A fault goes by the part "A fault" of `build-line`: find the cause before touching anything.
3. If you see something better beside it, propose it in one line. Do not build it.
4. Run the checks of what was touched, then read the change once by the list of station 8. Where the application has `hadi-gate` the change is a piece of the way `short`, stations 6 to 8, and `--fault` when it repairs something.
5. Release by the person's standing rule, and add a line to the record if something was decided.

## Report

In short Egyptian Arabic, the result first: the station reached, what was decided, what is proposed next, what was tested and what was not, and the version to go back to. For an application that exists add the table of rules: applied, partly, not, and why. For a repair: what was found by danger, what was repaired, what is only suspected, and what was left.
