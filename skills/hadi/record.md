# The record

Part of the skill `hadi`: the shape of the files that hold what was decided, and of the page on security. `docs/design.md` has its shape in `plan-app`, `docs/system.md` in `plan-system`, `docs/tasks/` and `docs/tests.md` in `build-line`. `docs/asks.md` in `small.md`. `docs/shots/` is written by `hadi-measure`.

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

```md
# Hadi in <application>
Hadi <version>. Waiting for: .
Open releases, each with the commit of Hadi it began with: #12, <commit>.
Newest seen: <version of hadi-ui>. <Only while it is not taken yet: what was done, and when the rest comes.>
Faults looked at: <the last number of `faults.md` that was looked for here, once there is one>
Product: docs/product.md. Pages: docs/design.md. System: docs/system.md. Tasks: docs/tasks/README.md. Tests: docs/tests.md. Asks: docs/asks.md. Reference, where there is one: docs/reference.md. Security, where there is one: docs/security.md.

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

## For Hadi itself
```

**What is protected, and from whom,** `docs/security.md`: read before a change to a sign-in, a permission, an address, a file or a key, and before `security-review`. One page, only of what is so today; a rule or a protection is named by its number in `docs/system.md`. Where it is written first: the top of `tryout.md`.

```md
# Security: <application>

## What is protected
| What | What one mistake costs | What protects it |
| The balance of the store and its lines | A wrong order, a line that stops | R003, part 6 of docs/system.md |

## From whom
| Who | What they reach | What they must never see or do | Refused where |
| Nobody signed in | The page for signing in | Any row | The server, on every address |
| A worker | Their own issues | The prices | The server |
| A file or another system that sends something in | | | |

## Not a worry
| What | Why | Look at it again when | State: proposed, agreed; date |
| A worker sees what another line has taken | It hangs on the wall of the hall | Names or prices are shown with it | proposed |
```

- **"Not a worry" is there so that nobody asks twice,** and no reading reports it again. A line counts once it is agreed, as a rule is (`gates.md`), never by the word of who builds the change it would excuse. Until then it is a worry like any other. The lines are shown together, once, each with the worst that could come of it.
- **It never holds** a row seen or changed by who may not, a record lost or doubled, a wrong figure, a key that others can read, or something the server does not check because the page hides it.
- **It gives nobody anything new:** it says what is so already. When its "again when" has come, the line no longer counts.
- A weak spot that is still open is told to the owner and is an ask. In a public repository it is written neither here nor there, but in a private place.
