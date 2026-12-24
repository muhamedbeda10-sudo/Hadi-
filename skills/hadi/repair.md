# Repairing an application

Part of the skill `hadi`: read `SKILL.md` first. This is the way `repair` of its table, for an application with faults, wrong records, or code nobody dares to touch. After it come stations 6 to 9 (`stations.md`) for each repair. The record is kept as `record.md` says.

<!-- guide: Repairing an application -->
1. **Receive it.** Write what people complain of in their own words, with a picture: since when, how often, what they do meanwhile. Find out what must not stop, and in which hours. Read the application's own rules; where one goes against this way of working, it stands, and the difference is written in the record. Data, permissions and calculations wait for a yes in any case.
2. **Make it safe.** Before the first repair: the code as it is now can be brought back; a copy of the data was brought back somewhere and opened; there is a place for trying that is not the real one. A copy of the data is guarded like the data itself. What is missing here is the first repair. Only when records are being lost at this moment does the smallest change that stops it come before, and it is called temporary.
3. **Examine, change nothing.** From the danger outwards: the records (doubled, impossible, tied to nothing, a balance that its lines do not give, different from the paper or the count); the figures (each one worked out by hand on real rows); who can see and do what, tried on the server and not on the screen; what happens when something fails, by the protections of `plan-system`; what keeps it alive (versions that are no longer supported, copies, keys, checks); how it is built; how it is used; the look last. In a large application draw the map of its parts first, and begin with those that hold quantity, money or approvals.
4. **Say how you know.** Seen happening, measured, or only read in the code. What was only read is a suspicion: it is made to happen before it is repaired.
5. **Say what is sound,** and leave it alone.
6. **The repair list, by danger.** First what loses or falsifies records, or lets in who may not. Then what stops the work or shows a wrong figure. Then what will break: age, no copies, no checks. Then what slows people. The look and the order last. Inside each, what meets most people most often. For each fault: what was seen and where, what it does to the work, how it is known, the repair and what it costs. The owner is told the list. Faults are repaired in its order without waiting; one whose repair changes a calculation, a rule or a permission gets its card first.
7. **Repair, renew or leave.** Repairing in place is the rule. A part is built again only when that costs less than repairing it and what it does today is written down; one part at a time, old and new side by side, never the whole at once. Who examines the old one writes down what it does and by which rules; who builds the new one works from those papers and does not open the old code. Where the two give different results, each difference is written with the rule that decides it before any code is changed.
8. **Hold what works.** Before touching a part list its functions, and fix what it gives today in tests from real cases, the odd results too: an odd one may be a rule nobody wrote, and changing a rule needs a yes.
9. **One repair at a time.** The cause, a test that failed before, a batch of its own, a way back. Nothing new and no new look in the same batch.
10. **Wrong records are a repair of their own.** Show the rows, how many, before and after, and which reports already went out with them. After a yes, and on a copy first, correct them by a new line and not over the old one. Then put in what stops it from coming back.
11. **Hand it back.** Try each complaint of the first step with who made it. Compare the figures of the same days, old and new. Go through the list of functions. Say what was left and why.
12. **Then improve.** Now the other parts of Hadi, as for any application that exists.
<!-- /guide -->

Each clear fault, and each calculation, rule or permission, is a piece of its own, `--way short --fault …`: the first waits for nobody, the second for its yes. The way `repair` is for the rest that has a card. Which stations a repair passes:

| The repair | Goes through |
|---|---|
| One clear fault | A small change, with `fault.md` of `build-line` |
| A calculation, a rule or a permission | "One number or one rule" in `SKILL.md`: its card, then by itself |
| A page people cannot work with, so it is divided anew | Stations 4 and 5 and a card, then 6 to 9 |
| Records without protection, a part built again | `plan-system` for that part, then 6 to 9: `--way short` where it brings no new page and changes no calculation, rule or permission, otherwise its card |
| Wrong records | Step 10 above, after the cause is repaired. It is a step with no way back: the yes is its own (`gates.md`) |

Where a paper says how a figure is to be worked out, the figure is examined against it and not against the code: `reference.md`.

For the records and the figures write the questions to the database first, run them on the copy, and keep them: they are run again after the repair, and later at the regular look. A system that should be examined whole before anyone trusts it: `finecomb`, part by part.
