---
name: "plan-system"
description: "Plan what stands behind an app's screens before code: rules, language and framework, folders and parts, the data drawn as an ERD, and protection against lost, doubled or wrong records. Use for صمم السيستم, الاستراكشر, لغة البرمجة, الداتابيز, ERD, ربط بنظام تاني, a new app or module, stock, money, or a link to another system."
---

# Plan the system behind the screens

`plan-app` decides what the pages say. This skill decides what makes them true: the rules, the technical decisions, the parts, the data, and what happens on the day something fails. It is one part of the `hadi` skill: it serves step 2 of large work: parts 1 and 2 and the first drawing of part 4 in station 3, the rest at the start of station 6, before the first task is cut with `build-line`. The features it serves, with their numbers, are in `docs/product.md`.

It writes one file in the application, `docs/system.md`. In an application that exists, read the code first and write what is there today: the tree of folders, where it starts, the main parts and what each does for the work, the path of one real request from the screen to the database and back, the versions in use, the addresses it answers, the names of its settings. Write only what the code shows, not what it probably does. When the work is on one part, read that part to the end. Change nothing while reading. Keep the shape the application has; a new shape is a proposal with its cost, never a side effect.

## How a decision is taken

- **Nothing is assumed in silence.** What you filled in yourself is marked "assumed". A rule, a calculation, a permission or a cost that is only assumed is not built on: it stands on the card, with your recommended answer.
- **Every detail gets its answer,** by `questions.md` of the `hadi` skill: from the record and the code, then from you, and only what the owner alone knows from them. Technical ones too: the version, where it runs, what the checks cover, what happens to a message that was not answered. The card shows more than one way where it changes speed, safety, cost or upkeep, in plain words. The plan is finished when part 8 of the file has no open line.
- **Look for gaps between the answers.** Two rules that disagree, a part that does another's work, a case no rule covers: each is a line of the card with your answer, not a silent repair.
- **Agreed is not proposed.** Each rule and decision has a state, and the cell begins with that word: assumed, proposed, agreed, or replaced by another number (`hadi-gate` takes any other word for agreed, and asks for a yes before the rule changes). Only the owner makes a rule agreed, by a yes to it or to the card it stands on, or by giving the reference that is to be followed (`reference.md` of `hadi`); what had to be interpreted is asked. A decision that only a later batch needs may stay proposed, with the batch it waits for: small technical ones come with their task.
- **The file lives.** When work changes a rule or a decision, the same change brings the file up to date, with the date. A replaced line stays and names what replaced it.

## The order

### 1. The rules

One line for each rule of the work, with a number that never changes, so that a task, a test and a message can point to it: R001, R002. Each has a worked example with real numbers, what the person is told when it refuses them ("3 of 3 issued already: return one first", not "not allowed"), and its state. Figures stay in part 4 of `docs/design.md`; write a rule in one place only. Where the work is held to a specification, a book of rules or a workbook, take it line by line first: `reference.md` of `hadi`.

### 2. The decisions

One line for each technical decision that is hard to undo. D001: what, why, what else was looked at, what follows from it, its state. For something new go through all of these, and leave none to be chosen by accident while building:

| | To settle |
|---|---|
| Language and framework | One for the whole application where it fits |
| Database | And why: records that move together need one that saves all or nothing |
| How the code speaks to the database, and how its shape is changed later | |
| How a change is sent from the screen, and where the input is checked | |
| Sign-in and permissions | What a person signs in with, how long it lasts, how a password is kept, which addresses need it and which do not |
| Screens | Hadi, and the languages: Arabic and English from the first page |
| Work in the background, files and pictures, messages out | Only if a feature needs them |
| Where it runs, the place for trying, the copies | |
| The automatic checks | What must be green before a merge |

The language and the framework are chosen from three things: what the owner already runs and can keep alive, what this kind of work usually needs, and what this product needs (phone, offline, heavy calculation, many people at once). Show the two or three that fit in one table: what each gives here, what it costs, what is hard with it. Recommend one, in plain words, on the card.

- Prefer what the owner's other applications already run on. A new technology needs a reason from the work, not from fashion.
- Write the exact version, taken from the maker's own site today. "Latest" and memory are both wrong within months. How a thing is done well comes from the maker's own documents too.
- What costs money, or changes who may do what, waits for a yes.

### 3. The parts

One application made of clear parts, not many services that call each other. More than one service needs a reason written as a decision.

Inside it, each layer speaks only to the one under it:

| Layer | Does | May call |
|---|---|---|
| Screen | Shows and collects | Action |
| Action | Who is asking, may they, is the input right. Afterwards it refreshes every page that shows what changed | Rules |
| Rules | The rules of part 1, with no knowledge of the screen or the framework | Store |
| Store | The only one that speaks to the database | The database |

A part writes only its own tables and asks another part through that part's functions. When two parts need each other, what they share is a third part. The name of a file says its layer. Where the application's framework has its own names for these, use its names. What must not happen here (a screen that speaks to the store, a floating number for a quantity) goes into the automatic checks, so that nobody has to remember it.

**Draw it**, in Mermaid inside the file, so that it is text, changes with the code, and shows as a drawing on GitHub. Three drawings, from far to near, each only when it says something the one before did not:

1. **Who speaks to it:** the people, the system as one box, the other systems.
2. **What runs:** the application, the database, the workers, and what goes between them.
3. **The parts inside,** and who asks whom.

```mermaid
flowchart LR
  keeper([Storekeeper]) --> app[Stock application]
  app --> db[(Database)]
  worker[Worker] --> db
  worker <--> erp[/The other system/]
```

**The folders.** Write the tree before the first file, with one line for what goes in each, and the name a file gets. Take the framework's own standard; do not invent one. The same word for one thing in the table, the file, the page and the message. For example:

```
src/
  app/                    pages and what they show
  issue/                  one folder for each part
    issue.action.ts       who asks, may they, is the input right
    issue.rules.ts        R003, R007, with their tests beside them
    issue.store.ts        the only file here that speaks to the database
  shared/                 what more than one part uses, and nothing else
database/changes/         one file for each change to the shape, never edited after it ran
docs/
```

**How we write,** in a few lines: names in the code, in the database and in what is sent, the shape of an error, where the state of a page is kept, how two at once are held apart, dates and time zone, how numbers and units are kept.

### 4. The data

Start from the things of station 3 and their states, never from the pages. **Draw the tables and what ties them (ERD)** in Mermaid, with the keys and how many of each stand on each side:

```mermaid
erDiagram
  ITEM ||--o{ PIECE : "has"
  PIECE ||--o{ ISSUE : "goes out in"
  WORKER ||--o{ ISSUE : "takes"
  ITEM {
    int id PK
    string code UK
  }
  PIECE {
    int id PK
    int item_id FK
    string state
  }
  WORKER {
    int id PK
    string badge UK
  }
  ISSUE {
    int id PK
    int piece_id FK
    int worker_id FK
    datetime issued_at
    datetime returned_at "empty while it is out"
  }
```

Then walk it with the person in plain words, tie by tie: "a piece goes out many times, each time to one worker". Say why each tie is there. A tie or a field that is only there to make reading faster is marked so, and a figure that can be worked out is not stored without a reason. A thing that has a life of its own (a fine that is paid later, more than one of it) is a table; otherwise it is a field. Try it on three real cases, one of them ugly, and on every figure of `docs/design.md`: each must be answerable from the drawing.

For each table: what one row is, what makes it unique, what may be empty, the unit of each quantity, what is never deleted.

**All or nothing.** List the tasks that write more than one row (record the issue and take the piece). Each is one transaction: all of it is saved, or none. Two people at once: one wins, the other is told. What was confirmed is still there after the power goes. Put into the database itself what must never happen (a quantity under zero, two rows for one paper): a check in the code alone fails when two people press at once. A thing and its copies are two tables: the item, and the piece that was issued.

### 5. The path of each main task

Follow each main task through the parts, step by step. Say who starts it: our own person, or the other side telling us. At each step ask: what if it stops here? What if it arrives twice? What if the answer never comes? Design these before the good path. The next part answers them.

When an answer cannot be both quick and sure, choose, and write the choice: for a record, sure first, and the screen says "received" at once and "done" only when it is; for reading, quick, with the age of the figure beside it.

### 6. The protections

Go through the list for every record of quantity, money, hours or approval, and for every link to another system. Write which are used and, for each one left out, why it is not needed. A list of phone numbers needs none of them.

| What goes wrong | What stops it |
|---|---|
| Decimals drift: 0.1 + 0.2 is not 0.3 | Keep whole numbers of the smallest unit (piasters, grams, millimetres) or the database's exact decimal type, never a floating one. Write the unit beside the field. Round once, by a written rule, where it is shown |
| "It was 800 and now it is 300": nobody knows why | Every change is a new line: when, who, why, how much, from where, to where. Lines are never edited or deleted; a mistake is answered by an opposite line. The balance is the sum of the lines, and a stored balance is checked against them |
| Something left one place and arrived nowhere | Each move has two sides that sum to zero: out of the store, into the line |
| One press sent twice, one file imported twice, one scan read twice | The screen makes a key for the operation before sending and keeps it when it tries again. For a file the key is its content, for a paper its number: they may come back a day later. The database holds the key as unique, saved together with the work. The second time gives the first answer and does nothing; the same key with other content is refused. The button that goes quiet is a courtesy, not the protection |
| Two people take the last piece | Checking and taking are one step inside the database, not a read and then a write |
| Two people edit one record | The version that was read is sent with the change. If it moved, show both, never overwrite |
| The other system is slow or down | Save the change and the message to send in one step. A worker sends the messages later, keeps to the other side's limit, and waits longer after each failure. After a set number of tries it stands on a page where a person sees it. After a fall it goes on from where it stood |
| The other system calls us | See that it is really them. Write the message down first, then work on it, since it may come twice, late or never |
| Sent, and no answer came | A third state, "waiting for the answer". Never guess done or failed. What is waiting is held: available = present − held |
| Goods or money leave before the record | Record first, be sure it is saved, then release |
| The two sides drift apart anyway | A comparison every day with the other system, the papers or the count: the totals first, and the lines only when the totals differ. A difference goes to a person as a case to look at; the program never corrects it by itself |

The other system is not yet there, or must not be touched while testing: build a stand-in that answers as it does, with its delays, refusals and silences.

### 7. The settings

A limit the factory may change (days, percentages, largest quantity) is not written in the code. It has a settings page with a permission and a history, or a setting of the server when only the technical side changes it. Keys and passwords are settings of the server only: the file names them and says who holds them, and never shows a value.

### 8. Where it runs

- A place to try, apart from the real one, from the first day, with its own data. It gets every change first. What it may stand on, and how that is proved: `release.md` of `hadi`.
- Compare the places that fit in one small table: price a month, what it does for us, what we must look after ourselves. Near the people who use it. A cheap shared place is not for the real one. Say for each piece what kind it is: always up and answering, always up in the background, at a set time, or files only.
- Start with the smallest size that runs, and grow by a measure (how long an answer takes), not by a feeling. When one is not enough, more copies of the same application come before any splitting into services; then one for each site.
- What it is built from (the container file, or the host's own setting written down) stands in the repository, at the root, with nothing in it that the application does not use. The host guesses otherwise.
- The settings of the host as a table: the setting, its value or who holds it, why. Go through its screens with the person one at a time, from a picture of each. When the host has a command line, use it instead of pictures.
- Changes to the database run before the new code, and if they fail the release stops.
- Two questions the program answers about itself: is it up, and is it ready (the database answers and is at the right version). The release waits for the second. Up and not ready usually means the changes to the database did not run. When a release fails or hangs, read its own log before changing anything.
- Copies: how often, where, and the day one was last brought back to see that it works.
- **The key of the host** reaches one project and no other, and ends after 30 days. The place for trying is apart from the real one, with a key of its own, so that the key used all day cannot touch the real data. Each is one connection in one place, used by every tool, under a name that says which project and which of the two it is. The person makes each key and puts it into the tool; it is never written in a conversation, a file or the repository. Say before it is made what it can reach, and get a yes for that key. Where the host has no key narrower than the whole account, say so and show the ways (an account or a team for this application alone, or the person presses the button), never take the wide one in silence.
- **Deleting is a step by itself.** Whatever the key allows, nothing at the host is deleted (a database, a copy, a disk, a service, a project) as part of other work. Name the thing, where it is, what is lost with it and which copy was brought back and opened, and wait for a yes for that one.
- **The main version is protected:** nothing reaches it except through a branch whose checks are green, and its history is not rewritten. **The repository of an application is never made public to get this.** Where the free plan does not offer it to private repositories there are two ways, and the person picks: the paid plan of GitHub, which is a new cost and waits for a yes, or a check that must be passed before each merge: whoever merges, Claude too, merges only with `node .github/hadi-gate.mjs merge <number>`, which refuses unless every check of that very version is green, and this rule stands in the application's `CLAUDE.md`. Say that the second one holds by habit and not by a lock.

**The automatic checks** run on every branch and again on the main version. Four kinds, each one catching what the one before cannot: how it is written; the rules, each with its worked example; the store against a real database, thrown away afterwards; the whole application started from nothing, asked if it is ready.

### 9. The way in

The application's `README.md`, so that a new person or a new conversation has it running in ten minutes: what it is in two lines, the versions, one command each to start it, to test it and to bring the database up to date, the database on one's own machine, the names of the settings and where each value comes from, the accounts for trying (in a public repository only where they are kept), and which file to read for what. Try it from an empty folder: what is not written there is missing.

**Where there is no place for trying yet,** making one is the first task: a second copy of the application with a database of its own, on the owner's plan if it is free there. Until it stands, the change is tried on a computer with a database of its own there, on made-up rows, or on a copy of the data with the names, prices and codes taken out and after a yes for it. Where even that cannot be done it goes out only on the person's word, in the quiet hour with the version to go back to at hand, only adds to the database, and the report says "not tried apart from the real place". A paid one is a new cost, and waits for a yes.

**Something to try with:** an account for each kind of person and made-up rows that look like a real week, made by a script. In the place for trying only, never in the real one.

## The file

`docs/system.md`, tables and not prose. When it grows too long to read in one sitting, each part gets its own file in `docs/system/` and this one points to them, so that work on the data reads only the data.

```md
# System: <application>

## 1. Rules
| No. | Rule | Worked example | Told when refused | State, date |

## 2. Decisions
| No. | Decided, exact version | Why | Looked at too | What follows | State, date |

## 3. Parts
The drawings. The tree of folders. How we write.
| Part | Does | Its tables | Asks |

## 4. Data
The drawing (ERD).
| Table | One row is | Unique by | Tied to, why | May be empty | Never deleted |
| All or nothing: the task | What is saved together |

## 5. Outside systems
| System | We send, it sends | Its limits | When it is silent |

## 6. Protections
| Record or link | Used | Left out, why |

## 7. Settings
| Name | Holds | Changed by | Where |

## 8. Open questions
| No. | Question | Recommended | Waits for |
```

Add to the application's `CLAUDE.md` a few lines that say which file to read for what: the record `docs/hadi.md`, the product `docs/product.md`, the pages `docs/design.md`, the system `docs/system.md`, the tasks `docs/tasks/README.md`. A new conversation then starts from the files and nobody tells the story again.

## What not to do

- A protection because it is known, on a record nobody would miss.
- A queue, a second service or a cache before the need is measured.
- One balance field with no lines behind it.
- A table for each page.
- "Build me a stock system" answered with code: the technology, the folders and the data would all be guesses.
- A move or a new name in one place only. What points to it moves in the same change: the checks, the build, the documents, the skills of the application.

## Report

In short Egyptian Arabic: what the system must never get wrong and what protects it, the decisions that wait for a yes with your recommendation, and what is still assumed.
