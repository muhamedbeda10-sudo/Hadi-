# The tryout sheet of an application

Part of the skill `hadi`. How this one application is started, signed in to, tried and broken, so that no job finds it out again.

**In one application first,** the one its owner or the conversation that coordinates names, since 25 December 2026. Until this paragraph is gone another writes this sheet, a number of `speed.md` or the page of `security-page.md` only when its owner asks for it there.

It is a skill of the application itself, `.claude/skills/tryout/SKILL.md`, so that every session there finds it. It is written by doing it: each command was typed from an empty copy, and each line was seen to happen. `README.md` keeps its few commands for a person; in `docs/release.md` and `docs/tests.md` a line that this sheet answers says "in the tryout sheet".

```md
---
name: tryout
description: Start <application> apart from the real data, do its three main tasks and try to break them. Use before a change to it goes out, when a fault has to be made to happen, and when it has to be seen running. Not for a change of papers alone.
---

# Trying <application>
Followed from its first line to its last: <date>, on <commit>.

## 1. Start
<The packages and the settings, as they are typed.>
**Before the database is touched, apart from the real data?** <a command that only reads the settings and says which database, files, mail, timed jobs and outside systems the application will really use, and for a setting that is missing the address the code falls back to>. It must say <the trial's own>. Anything else, or no answer: stop.
<Only now: the database, the made-up rows, the application. After each, what is seen when it went well. For a new trial also the row of `trial.md`, which the real place must not have.>

## 2. Sign in
| Kind of person | Account | Where its password is kept |

## 3. The three main tasks
| Task, whose | From opening to saved and opened again | What must be seen | Its browser test |

## 4. Break it
What every application is tried with stands in part 3 of `small.md` of Hadi. Here only what belongs to this one and no browser test does.
| Do | What must happen |
| Issue the last piece from two windows at the same moment | One is saved, the other is told that nothing is left |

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
