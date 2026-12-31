---
name: "plan-system"
description: "Plan what stands behind an app's screens before code: rules, language and framework, folders and parts, the data drawn as an ERD, and protection against lost, doubled or wrong records. Use for صمم السيستم, الاستراكشر, لغة البرمجة, الداتابيز, ERD, ربط بنظام تاني, a new app or module, stock, money, or a link to another system."
---

# Plan the system behind the screens

`plan-app` decides what the pages say; this skill decides what makes them true, and what happens on the day something fails. Parts 1, 2 and the first drawing of part 4 belong to station 3 of the `hadi` skill, the rest to the start of station 6, before the first task is cut.

It writes one file in the application, `docs/system.md`. **In an application that exists** read the code first and write what is there today, and only what the code shows: the folders, the parts, the path of one real request to the database and back, the versions, the addresses, the names of its settings. Change nothing while reading. Keep the shape it has; a new one is a proposal with its cost.

## How a decision is taken

- **Nothing is assumed in silence.** What you filled in is marked "assumed". A rule, a calculation, a permission or a cost that is only assumed is not built on before the card, or without a card before the answer at the start: it stands there, with your recommended answer. What the agreed plan turns out to need after it goes by `gates.md` of `hadi`.
- **Every detail gets its answer** by `questions.md` of `hadi`. More than one way is shown where it changes speed, safety, cost or upkeep, in plain words.
- **Look for gaps between the answers:** two rules that disagree, a part that does another's work, a case no rule covers. Each is a line of the card, not a silent repair.
- **Agreed is not proposed.** The state of each rule and decision begins with that word: assumed, proposed, agreed, or replaced by another number. Only the owner makes a rule agreed, by asking for it, by a yes to the card it stands on, by a plan that came ready and names it ("A plan that comes ready" in `SKILL.md` of `hadi`), or by giving the reference to follow (`reference.md` of `hadi`). What you settled yourself under their standing yes (`gates.md` of `hadi`) stays "assumed", with its date, until they said something of it.
- **The file lives.** Work that changes a rule or a decision changes its line, with the date. A replaced line stays and names what replaced it.

## The order

### 1. The rules

One line each, with a number that never changes, so that a task, a test and a message can point to it: R001, R002. Each has a worked example with real numbers, what the person is told when it refuses ("3 of 3 issued already: return one first", not "not allowed"), and its state. Figures stay in part 4 of `docs/design.md`.

### 2. The decisions

One line for each that is hard to undo. D001: what, why, what else was looked at, what follows, its state. For something new settle all of these, and leave none to chance:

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

- Chosen from what the owner already runs and can keep alive, what this kind of work needs, and what this product needs (phone, offline, heavy calculation, many people at once). Two or three that fit in one table, one recommended. A new technology needs a reason from the work.
- The exact version, from the maker's own site today, and how a thing is done well from the maker's own documents.
- What costs money, or changes who may do what, is a line of its own on the card, with its price or who may what before and after.

### 3. The parts

One application made of clear parts; a second service needs a reason written as a decision. Each layer speaks only to the one under it:

| Layer | Does | May call |
|---|---|---|
| Screen | Shows and collects | Action |
| Action | Who is asking, may they, is the input right. Afterwards it refreshes every page that shows what changed | Rules |
| Rules | The rules of part 1, with no knowledge of the screen or the framework | Store |
| Store | The only one that speaks to the database | The database |

A part writes only its own tables and asks another part through that part's functions. What must not happen here (a screen that speaks to the store, a floating number for a quantity) goes into the automatic checks.

**Draw it** in Mermaid inside the file, each drawing only when it says something new: who speaks to it (people, other systems); what runs, and what goes between; the parts inside, and who asks whom.

**The folders,** written before the first file, by the framework's own standard, one line for what goes in each, the same word for one thing in the table, the file, the page and the message. For example:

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

**How we write,** in a few lines: names, the shape of an error, where the state of a page is kept, how two at once are held apart, dates and time zone, numbers and units. **Where there is an assistant,** or will be one, what the pages save is one list of acts from the first act on: "Whatever the pages can do" in `docs/integration.md` of the Hadi repository.

### 4. The data

From the things of station 3 and their states, never from the pages. **Draw the tables and what ties them (ERD)** in Mermaid, with the keys and how many stand on each side:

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

Walk it in plain words, tie by tie, and say why each is there. A figure that can be worked out is not stored without a reason. A thing with a life of its own (a fine that is paid later) is a table, otherwise a field; a thing and its copies are two tables. Try it on three real cases, one of them ugly, and on every figure of `docs/design.md`.

For each table: what one row is, what makes it unique, what may be empty, the unit of each quantity, what is never deleted. What the paper or the person did not give (a unit, an hour, a machine) is kept as not given and asked for, never filled in by a guess: a guessed unit makes a wrong total that nobody sees.

**All or nothing.** List the tasks that write more than one row. Each is one transaction. Two people at once: one wins, the other is told. What must never happen (a quantity under zero, two rows for one paper) is forbidden in the database itself: a check in the code alone fails when two press at once.

### 5. The path of each main task

Follow each through the parts, and say who starts it. At each step: what if it stops here, arrives twice, or the answer never comes? Design these before the good path. Where an answer cannot be both quick and sure: a record is sure first, and the screen says "received" at once and "done" only when it is; reading is quick, with the age of the figure beside it.

### 6. The protections

Go through the list for every record of quantity, money, hours or approval, and for every link to another system. Write which are used and, for each left out, why. A list of phone numbers needs none. From whom it is all protected stands in `docs/security.md`, where there is one.

| What goes wrong | What stops it |
|---|---|
| Decimals drift: 0.1 + 0.2 is not 0.3 | Keep whole numbers of the smallest unit (piasters, grams, millimetres) or the database's exact decimal type, never a floating one. Write the unit beside the field. Round once, by a written rule, where it is shown |
| "It was 800 and now it is 300": nobody knows why | Every change is a new line: when, who, why, how much, from where, to where. Lines are never edited or deleted; a mistake is answered by an opposite line. The balance is the sum of the lines, and a stored balance is checked against them |
| Something left one place and arrived nowhere | Each move has two sides that sum to zero: out of the store, into the line |
| One press sent twice, one file imported twice, one scan read twice | The screen makes a key for the operation before sending and keeps it when it tries again. For a file the key is its content, for a paper its number: they may come back a day later. The database holds the key as unique, saved together with the work. The second time gives the first answer and does nothing; the same key with other content is refused. The button that goes quiet is a courtesy, not the protection |
| Two people take the last piece | Checking and taking are one step inside the database, not a read and then a write |
| Two people edit one record | The version is kept with the values when the form opens, and that one is sent with the change, never one that a refresh brought since. If it moved, show both (`Conflict`), never overwrite. Only the answer to the form's own save, or what `Conflict` showed, takes the place of the kept one |
| The other system is slow or down | Save the change and the message to send in one step. A worker sends the messages later, keeps to the other side's limit, and waits longer after each failure. After a set number of tries it stands on a page where a person sees it. After a fall it goes on from where it stood |
| The other system calls us | See that it is really them. Write the message down first, then work on it, since it may come twice, late or never |
| Sent, and no answer came | A third state, "waiting for the answer". Never guess done or failed. What is waiting is held: available = present − held |
| Goods or money leave before the record | Record first, be sure it is saved, then release |
| The two sides drift apart anyway | A comparison every day with the other system, the papers or the count: the totals first, and the lines only when the totals differ. A difference goes to a person as a case to look at; the program never corrects it by itself |

An other system that is not there yet, or must not be touched while testing, gets a stand-in that answers as it does, with its delays, refusals and silences.

### 7. The settings

A limit the factory may change has a settings page with a permission and a history, and is not in the code. Keys and passwords are settings of the server only: the file names them and says who holds them, never a value.

### 8. Where it runs, and the way in

`where-it-runs.md`: for a new application, and when the host, a key, the copies, the automatic checks or the `README.md` are made or changed. Two things of it hold always: **nothing at the host is deleted as part of other work,** and a key is never written in a conversation, a file or the repository.

## The file

Tables, not prose. Too long to read in one sitting: each part its own file in `docs/system/`, and this one points to them.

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

Add to the application's `CLAUDE.md` a few lines that say which file of `docs/` to read for what, so that a new conversation starts from the files.

## What not to do

- A protection because it is known, on a record nobody would miss. A queue, a second service or a cache before the need is measured.
- One balance field with no lines behind it. A table for each page.
- A move or a new name in one place only: the checks, the build, the documents and the skills of the application move in the same change.

## Report

In short Egyptian Arabic: what the system must never get wrong and what protects it, the decisions that stand on the card with your recommendation, and what is still assumed.
