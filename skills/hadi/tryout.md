# The tryout sheet of an application

Part of the skill `hadi`. How this one application is started, signed in to, tried and broken, so that no job finds it out again.

**When it is written:** with the application's next work that has a reader and is not urgent, since it is started and tried then anyway. The other two papers wait for their day: the figures of `speed.md` for a complaint that it is slow, or for large work on a page with a long list (step 3 of `small.md`); `security-page.md` for a change to what its first lines name.

It is a skill of the application itself, `.claude/skills/tryout/SKILL.md`, so that every session there finds it. It is written by doing it: the commands of parts 1, 2 and 6 were typed from an empty copy, and part 3 was walked once. **Part 4 is not walked for the sheet's own sake:** a line there is seen when a change touches it, and says "not seen yet" until then. `README.md` keeps its few commands for a person; in `docs/release.md` and `docs/tests.md` a line that this sheet answers says "in the tryout sheet".

```md
---
name: tryout
description: Start <application> apart from the real data, do its three main tasks and try to break them. Use before a change to it goes out, when a fault has to be made to happen, and when it has to be seen running. Not for a change of papers alone.
---

# Trying <application>
Parts 1, 2, 3 and 6 followed: <date>, on <commit>.

## 1. Start
<The packages and the settings, as they are typed.>
**Before the database is touched, apart from the real data?** <a command that only reads the settings and says which database, files, mail, timed jobs and outside systems the application will really use, and for a setting that is missing the address the code falls back to>. It must say <the trial's own>. Anything else, or no answer: stop.
<The browser that the tests run in: which, and how it gets here.>
<Only now: the database, the made-up rows, the application. After each, what is seen when it went well. For a new trial also the row of `trial.md`, which the real place must not have.>

## 2. Sign in
| Kind of person | Account | Where its password is kept | What the tests change on it, and what puts it back |

## 3. The three main tasks
| Task, whose | From opening to saved and opened again | What must be seen | Its browser test |

## 4. Break it
What every application is tried with stands in part 3 of `small.md` of Hadi. Here only what belongs to this one and no browser test does.
| Do | What must happen | Seen |
| Issue the last piece from two windows at the same moment | One is saved, the other is told that nothing is left | 2026-01-02 |

## 5. Measure
HADI is a fresh copy of the Hadi repository. The pages: <the command of `hadi-measure`>. The speed: <the command>.
| What somebody waits for | Rows | First measured | Target | Last measured |

## 6. Afterwards
<What is stopped and taken away, and what stays.> Not seen this way: <a printer, a scanner, the factory's network>.
```

- **Followed, not read.** A line that is no longer true is corrected in the change that found it.
- **It says how to begin and not what is enough.** After what was asked, the other main tasks are done when the change can reach them, and in large work always.
- **Under a hundred lines,** and a part with nothing to say is one word. A password never stands in it. In a public repository neither do an account and the address of a trial: only the kinds, and where the rest is kept.
- **Somebody who did not write it** follows it from an empty copy before it is relied on, and says where they had to guess.
