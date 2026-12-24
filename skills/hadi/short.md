# The short way

Part of the skill `hadi`. One clear thing in an application that runs: a column, a button, a wording, a fault. **For it this page is enough, with `reader.md` for whoever reads the change.** Another page of Hadi is opened where a line here sends you to it, and `release.md` whole, not only its list of stops, before the first release from an application and before building what brings a new setting.

**When it is not a small change.** A formula, a rounding, a new condition, who may do or see what, records that exist, or the flow of a page: say so before building, and take that part through stations 3 and 4 of `SKILL.md`. Only one number that the person stated outright stays here (below); a number you propose yourself does not. What you added to an ask is told as "assumed" and asked. Work held to a specification or a workbook: `reference.md` too.

**Five things wait for a clear yes in any case,** each its own: deleting data, a step with no way back, permissions, a new cost, a changed calculation or rule. How it is written down and what needs the person's own comment: `gates.md`. The rest goes on meanwhile.

1. **The asks.** Each thing the person asked for is a row in `docs/asks.md`, in their sense: the limit on the side they said, and who, what and where in their words.

   ```md
   | No. | Asked | Date | Lands in |
   |---|---|---|---|
   | A012 | Refuse a fourth open issue, for everyone | 2026-01-02 | L003 |
   ```

   "Lands in" is the piece where there is `hadi-gate`, and otherwise the pull request. In a public repository the words are neutral, with no names and no real figures. Say in one line what you understood. Read `docs/hadi.md` for what was decided and remarked before, and `docs/system.md` for the rules. What only the person knows is asked now, all at once, each with your answer.

2. **The cases, before the first line of code.** Take from this list what the change can touch, one line each with what must happen. They stand in the pull request, or in `docs/tests.md` where the application has one.

   | Case | What must happen |
   |---|---|
   | Each limit: just under, on it, just over | The person's word decides the side |
   | Each action, by each kind of person and by nobody, straight at the server | Refused there, not only hidden on the page |
   | The same action twice, a lost answer, two people on one record | Once, and nothing doubled or written over |
   | What must be there is missing, only spaces, far too long, of another kind, or `<b>x</b>` and `=1+1` | Refused with its reason, or shown and exported as it was typed |
   | The connection cut, or the program stopped in the middle | All of it is kept, or nothing, and the person is told |
   | Rows from before the change, one that has none of the new fields, and an address of a page that someone kept | They open, with the sign for "not known" |
   | Every place the thing appears: page, search, filter, export, print, report, count, history | Each knows it, under its own head. One figure is worked out in one place |
   | What cannot be undone | It asks first |
   | The version before, writing on the database of the new one | It works, since that is the way back. Changes to the database only add |
   | The person's remarks that hold here: "Its own remarks" in `docs/hadi.md`, and S01 to S24 in `checklist.md` where a page changes | Each that this change can touch |

3. **Build it** everywhere the thing appears, with the parts the application has. A rule gets a test, and an old test is not made weaker. A fault goes by "A fault" of `build-line`: the cause first, and a test that failed before. One found has brothers: look for the same mistake elsewhere before you repair it. Something better beside it is proposed in one line and not built.

4. **Walk the asks and your cases on the temporary version,** proved apart from the real data each time: read every setting that reaches outside before the first row is written there ("The temporary version" in `release.md`). Do it on a desk and a phone where a page changed. Beside each write what was seen, with a picture or a measure. What the reader finds costs a round more than what you find now.

5. **The reader** did not build it, and starts as soon as the change is committed: they need not wait for your walk. Give them `reader.md`, the person's own messages, the two versions, the remarks and the rules, and never your explanation. Repair what either of you found in one go. They read again what was repaired and what it touches, not all of it.

6. **Release** by the person's standing rule; where there is none, ask before it reaches people. First go down "What stops a release" in `release.md`, each time. One release goes out at a time, and the version that was tried and read is the one that goes out. What shows only in the real place (a label printer, another system) is named, and a change that is itself about it waits for the person's word. A change to the database was tried on a copy with the real structure and goes out in a quiet hour. Afterwards only this: the deployment ended well and the site answers. If not, go back at once; where that would lose what people recorded meanwhile, switch the part off if that can be undone, and ask at once. Then the message: each ask, how it was seen working and where to look at it, what was assumed, what was not tried, and the version to go back to. A decision gets its line in `docs/hadi.md`.

**One number the person stated outright** ("make the limit four") stays on this way, though it is a rule. Show two things before building: the old and the new result on real rows, and what happens to what was already recorded. What they answer to that is the yes; the request alone is not. The rule's line in `docs/system.md` changes with it. A number that says who may do something is a permission.

**Where the application has `hadi-gate`** (`node .github/hadi-gate.mjs …`): `new "<name>" --way short`, with `--fault <the piece it came from, or none>` when it repairs something, then commit and push that file; `start 6`, `pass 6 --note "…"`, `start 7`, `pass 7`, `start 8`, `pass 8`, each said when it happens (the reader may read before `pass 7`, `start 8` is said after it); `check --pr <number>`, `merge <number>`. The notes of 7 and of 8 hold one line for each ask by its number, `A012: pressed Save twice, one row was written`: 7 by the builder, 8 by the reader in their own words. The one number of above is a `decide calculation`, and their answer to it `agree`.
