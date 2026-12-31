# The record

Part of the skill `hadi`: the shape of the two files that hold what was decided. `docs/design.md` has its shape in `plan-app`, `docs/system.md` in `plan-system`, `docs/tasks/` and `docs/tests.md` in `build-line`. `docs/asks.md` in `small.md`, `docs/security.md` in `security-page.md`. `docs/shots/` is written by `hadi-measure`.

The product page, `docs/product.md`:

```md
# Product: <application>
The problem: . Who has it: . Solved looks like (a figure): .

## Features
| No. | A person can | For whom | Rules | Done when | State: assumed, agreed, replaced |
| P004 | Issue a part to the line | Storekeeper | R003, R007 | A fourth open issue is refused with its reason | agreed, date |

## Not now, and not at all
| What | Later or never | Why |

## Open questions
| Question | Recommended | Waits for |
```

**What the owner asks for is a row in `docs/asks.md`** the moment it is said, and lands in a feature here.

**What a plan, a picture or an answer promises the person is a line here too,** with its "done when": what stands only in a conversation is not built and not checked.

A feature that needs more than a line gets its own page, `docs/product/P004-issue.md`, and the table points to it.

`docs/hadi.md` in the application. Roles, not people's names.

**"Decisions" is the one list of what the owner agreed to for this application,** beside its features and its asks, and the reader of each release walks it (`reader.md`). So each agreement is a line there the day it is given, with whose word it is and where it stands: a yes on a card, a choice between two, a "not like this". What Claude decided says "Claude, assumed" and is no agreement. An old line whose source is not found says "word not known": it still has to stand, and nothing new is built on it. A newer one takes the place of the older, which says so; one agreed and not built yet does so only with the release that builds it, and until then the older stays in force beside it ("What is agreed and not built yet" in `build-line`). In an application older than its list the lines are gathered once from the conversations with the owner, with its next work that has a reader (what is urgent does not wait for it), and `Agreed, gathered up to` says how far; what cannot be reached is named there. No new file is made for it.

**The line `Colours:` is one of three,** and `hadi-check` reads it from 0.26.8 on: `Colours: Hadi's.`; `Colours: its own, the owner's word of <date>.`, only where the owner asked for that for this application on 31 December 2026 or after (what was agreed before gave way to Hadi's colours); `Colours: on the way to Hadi's, <what is left>.` while they go out over several releases.

```md
# Hadi in <application>
Hadi <version>. Waiting for: .
Colours: Hadi's.
Open releases, each with the commit of Hadi it began with: #12, <commit>.
Newest seen: <version of hadi-ui>. <Only while it is not taken yet: what was done, and when the rest comes.>
Agreed, gathered up to: <date>. <What could not be reached.>
Faults looked at: <the last number of `faults.md` that was looked for here, once there is one>
Product: docs/product.md. Pages: docs/design.md. System: docs/system.md. Tasks: docs/tasks/README.md. Tests: docs/tests.md. Asks: docs/asks.md. Reference, where there is one: docs/reference.md. Security, where there is one: docs/security.md.

## The working day
| Who | When, where | Looks first for | Then does |

## Parts chosen (date)

## Decisions
| Date | Decided | Refused | Why | Whose word, where |

## Functions
| Function | Was | Is |

## Its own remarks
| Remark | Date | Pages |

## Presses
| Task | Before | After |

## Rules of Hadi
| Rule | Applied, partly, not | Why |

## Repairs
| No. | Seen, where | What it does to the work | How known | Repair | State |
| F001 | | | seen, measured, read | | |

## Sound, left alone

## For Hadi itself
```
