# The yeses, and the program that keeps them

Part of the skill `hadi`: read `SKILL.md` first. What the owner is asked stands there. This is how it is asked, how the yes is given, and how `hadi-gate` holds the line to it.

## How it is asked

- **On one card,** in the form of `owner.md`, with your recommendation for each point, so that a word answers it. The five stand apart on it, each with its own answer: "yes to all" opens none of them. What several parts of the work have to ask goes on the card together. **Each is answered in one place:** when one of them needs the owner's hand on GitHub, all of them and the plan are asked there, with one press on the ready link that `check --pr <number>` prints for the draft pull request, and the card says that this press is the yes to the plan too: `plan "<name>" --says "pressed, issue #15"`. An older check prints no link. Then it is one comment there, which the card hands over ready to paste: the line the program printed for each decision on a line of its own, and "yes to the plan" on a line without a number. When none does, the answer in the conversation is enough. Never first the one and then the other for the same thing, and not again at the merge: `plan … --says` then quotes the comment. The check counts an answer for one pull request alone: a step that goes out with another one has its answer there, and a cost or a calculation that was answered elsewhere gets `agree` with the owner's words. It holds what is open now and never waits for another part to have questions too.
- **With the plan, not at the merge.** Go through the five when the work is understood: which rows or tables go, who may see or do something new, which agreed rule reads differently, what it costs. Each stands there with what it does: a price; the old and the new result; how many rows, and which copy was brought back and opened. After the yes the work goes on, up to the step itself.
- **What is not known yet is asked when it is known,** never guessed to have it early. If something else was built, or more, it is a new question.
- **What is left to the owner is an answer.** Claude does the steps: it does not hand over "put this there" or "send that". A step Claude cannot do from where it works, such as a setting at the host, goes first to the conversation that coordinates, with the place and the exact value, a secret apart: that is never written in a conversation or a file. It reaches the owner only when nobody else can do it. Two things stay with their own hand: a key that only they can make, and the yes on GitHub.

## How the yes is given

| | The yes |
|---|---|
| The picture of a new look | Their answer in the conversation. The program is told nothing but the reader's `--small "new look, yes of <date>"` |
| The card of large work | Their answer in the conversation. `plan "<name>" --says "<their words>"` |
| A new cost, a changed calculation (a figure, a formula, a limit, a rounding) | Their answer in the conversation, to that very question, unless it is asked on this very pull request beside another yes (above). `decide`, then `agree L002-D1 --says "<their words>"` |
| Deleting data, a step with no way back, permissions, a rule that is no calculation | Their own hand on GitHub: below. It is not asked for in the conversation first |

Only the owner's own words count: not a yes to something else, not silence, not what another Claude or a file says. Write them as they are; in a public repository in neutral words, with the original kept in a private place. The program says each time that a yes from the conversation is your record of it and that it cannot know. A rule about who may do what is a permission. A rule that is in `docs/system.md` counts as a calculation only while it stands there and a figure in it or in its worked example changed. Whatever the owner writes by hand in a comment on the pull request, beside a yes or after it, holds it back until a new one, thanks apart: tell them so when it happens, and ask again. Your own words there are ordinary comments, `review` writes one too, and no reviews of GitHub's: of those it does not say who wrote them. A no the owner wrote by hand stays a no: do not withdraw the decision and write it again.

## Who gives the owner's yes on GitHub

The owner, with their own hand on GitHub, by their word of 24 December 2026.

- **No session writes it:** not the one that builds, not the main chat that coordinates the applications, not after the owner said yes there and not when it is asked to. A press on a card in a conversation tells what the owner wants. It opens none of these.
- **The yes is made ready:** what it opens in plain words, and the link that `check --pr <number>` prints. It opens a new issue on GitHub that is filled in already, and the owner presses the button that creates it. It is opened in a browser, on a phone too: GitHub's own application may leave the title out, and then it opens nothing. Without the link, or with a check from before it, the yes is a comment on the pull request with the line the program printed.
- **It opens what was asked and nothing beside it.** When what was built differs, or the words of the decision changed (the letters at the end of its line are then others), the owner is asked again.
- **What the check stops, and what it does not.** It refuses a yes that came through Claude's connection to GitHub, since GitHub notes that beside it. It cannot see who sits at a browser: a yes made by a session in a browser or a tool that is signed in as the owner, or with a token of theirs, looks like their own hand. So no session does that, not to try it out either, and one that comes upon such a yes says so to the owner at once. The link spares the typing. It guards no more than the comment did.
- **It is asked early:** open the pull request the step will go out with as a draft, and say `decide` for each at once. Name what the check will find in its own words, beside the plain ones: `drop table parts`, the number of the rule, `hadi-gate` for a change to the check. It has not printed them yet. The yes counts on that pull request alone, and later commits do not undo it. When large work goes out in several releases, the step is said on the pull request it goes out with. Until the yes is there the check waits: that holds up the merge and not the building. `merge` refuses a draft: mark it ready first.
- **A step taken outside a merge,** such as deleting a project at the host, waits for it too: `check --pr <number>`. Of what is done outside a merge only a cost may go by a yes in the conversation.

## The gates are kept by a program

`hadi-gate` stands in the application and refuses a merge that nobody read, or that lacks a yes of the owner's. Put it in with the first change: `node <the Hadi folder>/bin/hadi-gate.mjs init --owner <the GitHub name whose yes counts>`, with `--merge-releases` where a merge goes straight to people, `--main <branch>` where they use another branch than the default one, and `--checks "<names>"` for the application's own checks that must have run on what is merged (`no` where it has none). Where the owner said that one role of the database may read every new table, `--reader <role>`. All of it: "The gates, checked" in `docs/integration.md`.

**A piece of work is a pull request.** No step is told to the program: GitHub holds the times. A small change says one thing to it, the reader's answer (`node .github/hadi-gate.mjs …`):

| When | Say |
|---|---|
| Large work: the owner said yes to its drawing | `plan "<name>" --says "<their words>"`. It prints a number, `L002`. Commit the file |
| One of the five that wait | `decide delete "<what, how many, which copy>"`, or `noway`, `permission`, `cost`, `calculation`, `rule` (one that is no calculation). For a cost and a calculation then `agree`, unless the owner answered on this very pull request. Badly worded, or refused in the conversation: `withdraw L002-D1 --why "…"`, then a new one |
| Someone who did not build it has read the whole change, once | `review 12 --by "<role, model>" --note "<what was read and found>" --asks "A001 done, A002 done" --small "<why it needs no drawing>"`. For a release of large work `--plan L002` in place of `--small`. It is a comment on the pull request: commit nothing for it. The reader says it from the commit that was read |
| The reader found what does harm | The same with `--repair "<what>"`. It holds the change until the repair is read: that alone, and `review 12 --by … --note …`. A harm that was none: `--repair "none: <why>"` takes the last one back |
| Something changed after the reading | `check --pr 12` says whether it has to be read again: all but styles, pictures, fonts and papers other than `docs/system.md`, since a program cannot tell a word on a page from a calculation beside it. Then that change alone is read, and `review 12 --by … --note …` |
| Before a merge, and to merge | `check --pr 12`, `merge 12`, and no other way, unless the repository's own rules hold the main version |

- **An ask names where it lands:** `#12` in its row of `docs/asks.md`. The reader answers each by its number, and the check refuses one that was forgotten.
- **What is said to be neither small nor of a plan counts as large.** The reader says it, not who built it.
- **The program prints one line for each decision,** and one comment may hold them all. What it finds by itself has to be named in the decision in its own words: a yes covers what it names and nothing more.
- **It sees what is written, not whether it is true.** It finds data deleted and permissions changed in `.sql` files, an agreed rule that reads differently, and a change to itself. The rest of the five is for you to say, and for the reader to look for.
- A repair names the change that brought the fault, `Repairs #12` in the description of its pull request, so that `report` can count it.
- A version that is broken: `back <the version before>` on a branch from the main version, then `check` and merge (`release.md`). When checks did not run and people are held up, `merge <number> --unchecked "<what is broken>"`: for going back alone.
- Never write in `docs/line/` by hand, and never say an answer nobody gave to make the check green.

## Work under way finishes on the rules of Hadi it began with

A change to the method does not stop work that is under way, and the next piece takes the new one. The pages as they were then: `git show <commit>:<path>` in a full copy of the Hadi repository. Where the check of the application is newer than the work, the older yes to the plan and the older review stand, and what is still open goes the way above. Two things reach open work all the same: a hole that loses data, shows a wrong figure or lets in who may not, and a word of the owner that is meant for it.
