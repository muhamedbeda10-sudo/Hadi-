# The record

Part of the skill `hadi`: the shape of the two files that hold what was decided. `docs/design.md` has its shape in `plan-app`, `docs/system.md` in `plan-system`, `docs/tasks/` and `docs/tests.md` in `build-line`. `docs/asks.md` in `checklist.md`, `docs/checks/` in `sheet.md`. `docs/line/` is written by `hadi-gate`.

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

**What the person asks for is a row in `docs/asks.md`** the moment it is said (`checklist.md`), and lands in a feature here.

**What a plan, a picture or an answer promises the person is a line here too,** with its "done when": what stands only in a conversation is not built and not checked.

A feature that needs more than a line gets its own page, `docs/product/P004-issue.md`, and the table points to it.

`docs/hadi.md` in the application. Roles, not people's names.

```md
# Hadi in <application>
Hadi <version>. Way: new or existing. Station now: . Waiting for: .
Open pieces, each with the commit of Hadi it began with: L003, <commit>.
Newest seen: <version of hadi-ui>. <Only while it is not taken yet: what was done, and when the rest comes.>
Faults looked at: <the last number of `faults.md` that was looked for here, once there is one>
Product: docs/product.md. Pages: docs/design.md. System: docs/system.md. Tasks: docs/tasks/README.md. Tests: docs/tests.md. Asks: docs/asks.md. Reference, where there is one: docs/reference.md. The line: docs/line/.

## The working day
| Who | When, where | Looks first for | Then does |

## Parts chosen (date)

## Decisions
| Date | Decided | Refused | Why |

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

## Batches
| Batch | Holds | Go back to |

## For Hadi itself
```
