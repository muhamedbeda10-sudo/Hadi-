# A fault

Part of the skill `build-line`. For a fault, small change or not. Repairing one asks nobody. What would change the look by choice and was not asked for is a line in the report (`SKILL.md` of `hadi`). One that changes a calculation, a rule or a permission goes by `gates.md` of `hadi`.

1. **Take the symptom, not the diagnosis:** what was seen, by whom, when, a picture, the message as it is. "Stock is sometimes under zero" is enough; a guess at the cause leads the search astray.
2. **Make it happen again.** Then look for the cause, and say how you know.
3. **Say what it touched:** which records are wrong already. Repairing them is a step of its own, by `gates.md` of `hadi`.
4. **Repair the cause.** The text of its pull request says `Repairs #12`, the release that brought it, where that is known: that is how the faults after a release are counted. When there is more than one real way take the best one, and name the other in the report with what it costs. If the floor is stopped, go back to the version before first (`release.md` of `hadi`), and a quick repair may follow; write the task for the real one at once.
5. **A test that failed before and passes now.** Then try the case itself: a test can be wrong too.
6. **Learn,** as below.

## The line learns

After each fault, each finding of a review that could come back, and each correction from the person, ask: what would have caught this?

| It belongs to | It becomes |
|---|---|
| This piece of code | A test |
| A pattern that a program can see | An automatic check. Plant the fault once and see the check catch it, then take the fault out |
| This application | A rule in `docs/system.md`, or a line in the application's `CLAUDE.md` |
| A way of trying that would have shown it | A row under "Break it" in the tryout sheet, where there is one (`tryout.md` of `hadi`) |
| A way of working that is told again and again here | A skill of the application's own, below |
| Every application | A line under "For Hadi itself" in `docs/hadi.md`, brought to Hadi with the next release. A fault the others may have too becomes a row of `faults.md` there, and each looks for it once. Where a conversation coordinates the applications it looks in the others at once, and the row is for the rest and for those that come later |

One line each. A rule that never caught anything for a long time is proposed for removal, so that the list stays read.

**A skill of the application's own.** When the same explanation is given a third time (how a report is added here, how a file of a supplier is read), write it once: `.claude/skills/<name>/SKILL.md` in the application, so that everyone who works on it has it. It holds a name, one line that says when to use it (that line decides whether it is found), the strict rules, the steps in order, the template of what comes out, and what done and not done look like. Look first whether one exists: it is made better rather than doubled. What serves every application belongs to Hadi. A skill is never finished: what a task taught goes into it before the next one starts.
