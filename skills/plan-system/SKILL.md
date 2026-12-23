---
name: "plan-system"
description: "Plan what stands behind an app's screens before code: rules, technical decisions, parts, data, and protection against lost, doubled or wrong records. Use for صمم السيستم, الداتابيز, ربط بنظام تاني, a new app or module, stock, money, or a link to another system."
---

# Plan the system behind the screens

`plan-app` decides what the pages say. This skill decides what makes them true: the rules, the technical decisions, the parts, the data, and what happens on the day something fails. It is one part of the `hadi` skill: the rules are written in station 3, and the rest at the start of station 6, before the first task is cut with `build-line`.

It writes one file in the application, `docs/system.md`. In an application that exists, read the code first and write what is there today: the parts, the path of one real request from the screen to the database and back, the versions in use. Change nothing while reading. Keep the shape the application has; a new shape is a proposal with its cost, never a side effect.

## How a decision is taken

- **Nothing is assumed in silence.** What you filled in yourself is marked "assumed". A rule, a calculation, a permission or a cost that is only assumed is not built on: ask, with your recommended answer.
- **Ask about every detail,** by "The questions" of the `hadi` skill: in rounds, the ones that change most first, each with a recommendation, why, and what another answer would change. Technical ones too, in plain words: the version, where it runs, what the checks cover, what happens to a message that was not answered. Show more than one way where it changes speed, safety, cost or upkeep. The plan is finished when part 8 of the file has no open line.
- **Look for gaps between the answers.** Two rules that disagree, a part that does another's work, a case no rule covers: bring each as a question, not as a silent repair.
- **Agreed is not proposed.** Each rule and decision has a state: assumed, agreed, or replaced by another number. Only the person makes a rule agreed.
- **The file lives.** When work changes a rule or a decision, the same change brings the file up to date, with the date. A replaced line stays and names what replaced it.

## The order

### 1. The rules

One line for each rule of the work, with a number that never changes, so that a task, a test and a message can point to it: R001, R002. Each has a worked example with real numbers, what the person is told when it refuses them ("3 of 3 issued already: return one first", not "not allowed"), and its state. Figures stay in part 4 of `docs/design.md`; write a rule in one place only.

### 2. The decisions

One line for each technical decision that is hard to undo: the language and framework, the database, how people sign in, where it runs, how it is linked to another system. D001: what, why, what follows from it, its state.

- Prefer what the owner's other applications already run on. A new technology needs a reason from the work, not from fashion.
- Write the exact version, taken from the maker's own site today. "Latest" and memory are both wrong within months.
- What costs money, or changes who may do what, waits for a yes.

### 3. The parts

One application made of clear parts, not many services that call each other. More than one service needs a reason written as a decision.

Inside it, each layer speaks only to the one under it:

| Layer | Does | May call |
|---|---|---|
| Screen | Shows and collects | Action |
| Action | Who is asking, may they, is the input right | Rules |
| Rules | The rules of part 1, with no knowledge of the screen or the framework | Store |
| Store | The only one that speaks to the database | The database |

A part writes only its own tables and asks another part through that part's functions. When two parts need each other, what they share is a third part. The name of a file says its layer. Where the application's framework has its own names for these, use its names.

### 4. The data

Tables, what ties them, and why each tie is there. For each table: what makes a row unique, what may be empty, what is never deleted. Put into the database itself what must never happen (a quantity under zero, two rows for one paper): a check in the code alone fails when two people press at once. A thing and its copies are two tables: the item, and the piece that was issued.

### 5. The path of each main task

Follow each main task through the parts, step by step, and at each step ask: what if it stops here? What if it arrives twice? What if the answer never comes? Design these before the good path. The next part answers them.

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
| The other system is slow or down | Save the change and the message to send in one step. A worker sends the messages later, keeps to the other side's limit, and waits longer after each failure. After a set number of tries it stands on a page where a person sees it |
| Sent, and no answer came | A third state, "waiting for the answer". Never guess done or failed. What is waiting is held: available = present − held |
| Goods or money leave before the record | Record first, be sure it is saved, then release |
| The two sides drift apart anyway | A comparison every day with the other system, the papers or the count: the totals first, and the lines only when the totals differ. A difference goes to a person as a case to look at; the program never corrects it by itself |

The other system is not yet there, or must not be touched while testing: build a stand-in that answers as it does, with its delays, refusals and silences.

### 7. The settings

A limit the factory may change (days, percentages, largest quantity) is not written in the code. It has a settings page with a permission and a history, or a setting of the server when only the technical side changes it. Keys and passwords are settings of the server only: the file names them and says who holds them, and never shows a value.

### 8. Where it runs

- A place to try, apart from the real one, from the first day, with its own data. It gets every change first.
- Changes to the database run before the new code, and if they fail the release stops.
- Two questions the program answers about itself: is it up, and is it ready (the database answers and is at the right version). The release waits for the second.
- Copies: how often, where, and the day one was last brought back to see that it works.
- A key given to a tool or to Claude opens the least that does the job, and ends on a date.

## The file

`docs/system.md`, tables and not prose. When it grows too long to read in one sitting, each part gets its own file in `docs/system/` and this one points to them, so that work on the data reads only the data.

```md
# System: <application>

## 1. Rules
| No. | Rule | Worked example | Told when refused | State, date |

## 2. Decisions
| No. | Decided, exact version | Why | What follows | State, date |

## 3. Parts
| Part | Does | Its tables | Asks |

## 4. Data
| Table | One row is | Unique by | Tied to, why | Never deleted |

## 5. Outside systems
| System | We send, it sends | Its limits | When it is silent |

## 6. Protections
| Record or link | Used | Left out, why |

## 7. Settings
| Name | Holds | Changed by | Where |

## 8. Open questions
| Question | Recommended | Waits for |
```

Add to the application's `CLAUDE.md` a few lines that say which file to read for what: the record `docs/hadi.md`, the pages `docs/design.md`, the system `docs/system.md`, the tasks `docs/tasks/README.md`. A new conversation then starts from the files and nobody tells the story again.

## What not to do

- A protection because it is known, on a record nobody would miss.
- A queue, a second service or a cache before the need is measured.
- One balance field with no lines behind it.
- A table for each page.
- Making a repository public, or a permission wider, to get round a limit of a plan.

## Report

In short Egyptian Arabic: what the system must never get wrong and what protects it, the decisions that wait for a yes with your recommendation, and what is still assumed.
