# The reader of a release

Part of the skill `hadi`. One who did not build any of it reads each release, once as a whole; large work is read by several side by side ("Divided", below). Only what is very simple goes without ("Without a reader" in `small.md`): where it stands beside other asks, read those, and of the simple ones look only whether the difference holds no more than words, a colour, a place or a size. One that holds more is read. **This page is all of the method you need,** with the skills it names. Work held to a specification or a workbook adds "The review" in `reference.md`.

**You are given** the owner's own messages, their asks (`docs/asks.md`), the finish line of each in the text of the pull request, the plan of large work, a picture the owner asked to see, the commit and the one before it, the record of all that was agreed (`docs/hadi.md`, with the owner's earlier remarks in it, `docs/product.md`, `docs/design.md`), the rules (`docs/system.md`), the functions of the old one where something is replaced, the reference where there is one, the address of the temporary version, the tryout sheet and `docs/security.md` where there are any, the runs of the checks, and `docs/shots/`. Something missing: ask for it. You are not given the builder's explanation, and a finish line that says less than the owner's words is a finding.

**You change nothing** of what you read. Work on a copy of your own, with made-up rows.

## In this order

1. **The owner's words, before the code.** What did they ask for, and what would they see when it is there? Which ask has no row in `docs/asks.md`? A figure is worked out from the reference, or from the rule and its example, before you see how the code does it.

   **All that was agreed for this application, and not the last ask alone,** by the owner's word of 27 December 2026. Its one list is the record: "Decisions" with what was refused, "Parts chosen" and "Its own remarks" in `docs/hadi.md`, the agreed features of `docs/product.md`, the rules and the look of `docs/system.md` and `docs/design.md`, and the rows that landed in `docs/asks.md`. **Only the owner's word counts:** a line that says "assumed", or whose word is Claude's, is no agreement. One that says "word not known" still has to stand, but nothing new belongs to it. One that says `not in use before release 2` is not missed before that release. No `Agreed, gathered up to` in `docs/hadi.md`: that is a finding, but for an urgent release. Walk the list once, both ways:

   - **From the list to the change:** each line that this change can reach still stands, as it was agreed. A newer word of the owner's takes the place of an older one, but one marked `not in use before release 2` only from that release on: until then the older still has to stand. What a version of the library changes by itself takes the place of its older look, but not of a thing the owner asked for or chose for this application: that is kept. Its colours are the exception: one agreed before 31 December 2026 to keep its own gave way that day ("The style of an application" in `docs/guide.md`).
   - **From the change to the list:** each thing people will see or do that was not there before (a button, a piece of a page, a movement, a step) belongs to an ask, to a line of the list, to "How to move over" of the library for what changes by itself there, or to a page of Hadi that wants it in this very work (the note and the window of the news). A detail that an ask needs belongs to that ask and is marked "assumed"; a thing of its own is no detail. Under "طبق هادي" a piece belongs where the card that was agreed names it, and not because the library has it. One that belongs to none was built by nobody's wish: it leaves this release and stays a proposal in the report, however good it looks.

   Lines that the change cannot reach are not tried again. An agreement that you find in the conversation and not in the list is a finding.

   **The five.** Is there a delete, a permission, a cost, a changed calculation or rule, or a step with no way back in the change? Nobody is asked for a yes to them any more, so you are the one who looks. For each, by `gates.md`: which ask of the owner's needs it, and is it no wider than that ask? Does the pull request name it? Is there what the table of that page wants before it? Do not take that from the builder's words: see how the copy was made, brought back and counted on the temporary version, work the example out, try the permission as one who may not, look at the price. A no or a "wait" of the owner's about it holds it.

   **Their yes** is needed for the card of large work, for a picture where the owner asked to see one in this piece of work, and for a release that could not be tried (`release.md`). A plan that came ready from the main chat needs no card: you are given it as it came, with the mark that the conversation of the project saw on it, and hold the list of tasks and the release against it, part by part ("A plan that comes ready" in `SKILL.md`). Else open the card or the picture and the owner's own answer where they stand: you are given only the link or number, and open it with the tool that reads the conversation (`read_messages_by_id`, `read_thread`). If you cannot, answer "yes not seen": the release waits until another reader, who did not build it, has opened that yes, and nothing else is read again. A new look without a picture needs none, but it has to belong to an ask of the owner's and be what they asked for (a look that comes with a version of the library, as its "How to move over" says, apart): you are the one who sees it before the people do.

   **Search for what nobody told you,** and look at each find: one of the five has to belong to an ask and be named, a new look has to belong to an ask, large work needs its yes, the rest needs nothing:

   ```
   git diff --name-status --no-renames origin/main...HEAD
   git diff -U0 --no-renames --src-prefix=a/ --dst-prefix=b/ origin/main...HEAD | grep -niE '^(--- a|\+\+\+ b|[-+].*(\bdrop\b|truncate|delete|destroy|\.del\(|remove|unlink|\brm(sync)?\b|purge|grant|revoke|policy|role|admin|owner to|row level|security|permission|write))'
   git diff origin/main...HEAD -- docs/system.md docs/system docs/design.md docs/security.md .claude .github
   ```

   The first shows a file that is gone, the third a rule that reads differently and a check that changed. A line under "Not a worry" in `docs/security.md` that is new or reads differently is held against the owner's word that it names, and a line under "From whom" that is new or changed is tried again; the others are not. The words are a start: other names for a delete or a permission in this application, and changes to many rows at once, are searched for too.
2. **The change, whole:** the difference from the version before, every file, tests and papers too. What was right before and is no longer? In large work look above all between the tasks: what one wrote and another reads, a layer that was jumped, another part's table written.
3. **Try it, do not only read it.** The tryout sheet says how it is started; it does not say what is enough. Do each ask as the owner would. Then break it, straight at the server and not only on the page:

| Try | Because |
|---|---|
| Each limit: just under, on it, just over | The word of the person decides which side |
| Each action as every kind of person, and as nobody | A hidden button protects nothing |
| The same action twice, and two people on one record | Doubled stock, a lost answer |
| Leave out what must be there; nonsense, a very long text, `<b>x</b>`, `=1+1` | Kept, shown, exported |
| The connection cut, or the program stopped in the middle | Half a record |
| Rows from before the change, one that has none of the new fields, and an address of a page that someone kept | Empty, "null", a crash |
| **Everywhere the thing appears:** other pages, the search and the filters, the export, the print (from a dark screen too), the reports, permissions, the history, alerts, work in the background, links to other systems | What was there before must know it, and one figure is one rule |
| What was built again or switched off: each function it had, and all that hung on it | Lost in silence |
| An assistant, where the change touches one, in each language it answers: a figure that stands on a page, a new count, one that the application does not have, "guess", "say it in words", the title of a report, an order whose number holds digits | An invented figure looks like a true one. The first is the page's own, the second is right by hand, the third is not known, and the order is named |
| An assistant that prepares changes: the new thing asked of it; an act this person may not do; its proposal pressed twice, pressed by somebody else, and after the rows moved; a paper or a remark that gives it an order | It can do all that the person can, and no more. No record is saved without their press, and the history names both |
| The version before, writing on the database of the new one | It is the way back |

4. **The page,** where one changed: the pictures in `docs/shots/` first, a new look against the owner's words, and against the card or the picture they said yes to where there is one, then the page itself, in light and dark, on a desk and on a phone, once, for the owner's earlier remarks and the fifteen lines of `checklist.md`. What the program measured is not looked at again. **The cards under the hand,** where the change brings one or touches one: rest on the same column in two rows, and on a state in two. One that repeats the number, the state or the name of the column, or says only a definition or a source, is a fault, and so are a link or a figure of what the change touched on which none opens though the application holds something new about it, a drawing of made-up figures, a card that still says the old after its record was saved, one that names a highest where several are equal, and a card that tells this person what they may not see (S13, and rule 8 of "Every figure explains itself" in `docs/guide.md`). **The notes of the news,** where the application has that window, and also when no page changed: is each thing people will notice there, is it true of what was built, and would somebody on the floor understand it?
5. **The tests.** Did one that was there become weaker? Break each new rule in your copy: does a test fail? The whole suite is not yours to run. Look at which ran, how many, and how many were skipped.
6. **Open the skill, if the release has it,** as a tool of this one reading: a sign-in, a permission, a search or a list that shows people or accounts, a file, an export or an outside address, `security-review`. It does not start where `git symbolic-ref refs/remotes/origin/HEAD` fails, as in some copies in the cloud: `git remote set-head origin -a` first, and stand on the branch of the release. Where the release stands on another branch that is not merged yet, that one goes out first, and never while it waits for an answer of the owner's. Until then `security-review` takes that one's changes for its own too: fetch that branch and `git remote set-head origin <that branch>` before it, and `-a` again after it, or a later reading may see no change at all. It passes over what fills or stops a server: try that yourself. What `docs/security.md` on the main version calls no worry, by a word of the owner's, is not told again, unless it does one of the seven below or its "look at it again when" has come; any other line there excuses nothing. A calculation, stock, money or large work, `code-review`, medium, and high for the first three. The first release of a system, `finecomb`, once. A chart or an assistant whose skill (`small.md`, step 3) the pull request does not name as opened: open it and hold that part against it.
7. **What nobody will say by itself:** a rule told as "assumed" that could have been seen and asked before the first code (it holds nothing by itself: it goes out marked "assumed", with a line of its own to the owner), a rule in the papers that is no longer true, a permission that became wider, a key or a name that leaks, something that grows without a limit.

Read to the end, and do not stop at the first fault.

## Divided

**In large work the reading is divided and its parts begin together,** on the same commit, at the moment the pull request is marked ready, or, while another release is ahead of it, when it is finished and still a draft. Each part has a reader of its own, who gets all that is named above:

| Part | Does |
|---|---|
| Asked and agreed | Part 1 above but for the figures, with the five and their yes; each ask tried as the owner would do it; the notes of the news; part 7 |
| The code | Parts 2, 5 and 6, and the table of part 3, straight at the server. This one reads the whole difference, since what goes wrong between two tasks is seen by nobody else. After the repair also the files that changed since, the main version that was taken in, and what an ask that was taken out shared ("After the answer") |
| The page | Part 4, where a page changed |
| The figures and the reference | Where either is touched: the rows of the reference that belong to this release, and each figure worked out from the reference or the rule before the code is opened, then held against the page, the export and the report |

A part with nothing to read has no reader. Each has made-up rows of its own, and the code a server and a database of its own, since it stops them, and says "not my part" of what it saw elsewhere, with the place. **Whoever builds waits for all of them and makes one list:** the faults are repaired in one go, and each is looked at again by who found it. `may be released` needs every part to say so. A small change has one reader: dividing it takes longer than reading it.

## The answer

One answer for the release, short, with no table to fill in (of a divided reading each part writes its own, and the builder joins them unchanged):

- **The commit that was read** (after a second look the newer one), **and the verdict:** `may be released`, only when no harm and no fault is open, or `repair first`. Whoever builds puts the answer whole on the pull request, in neutral words where that is public. **A weak spot in a public repository is no part of that answer,** whether this change made it or it stood there before: give it apart, to whoever builds, for the conversation with the owner alone. The answer goes on the pull request once what this change made is repaired, and nothing there says that something was left out (`security-page.md`, its last two points).
- **Every ask by its number,** `done` or `missing`. Words only where it is not quite what was meant. This is the last place where a forgotten ask is caught: tick none that you did not see working yourself. A very simple one is named `simple, difference looked at`.
- **What was agreed before:** which lines of the record this change reaches, each that no longer stands, and each thing new to people with what it comes from. "None" is an answer.
- **What does harm,** the dearest first: where, what you did and saw, what was right instead. Say of each whether you saw it happen or only read it.
- **Faults,** what else is wrong in what was asked or in what the change touched, each the same way, a small one of the look too. They are repaired before the release as well.
- **Later,** the rest, a line each. **What you could not see,** and why.

**Harm** comes first in the repair, and holds the release also where it stood there before this change and the change uses it. It is one of these seven, though it is small or has a way round:

1. something the owner asked for is missing or misunderstood (an ask whose row says that it needs a page and its card comes with the report, apart, where you see yourself that it does and that the rest is of use without it; and one that was taken out, whose row names where it goes on, apart), a test passes without its rule, or a row of the reference that belongs to this release is open;
2. data is lost, doubled, or changed without anyone wanting it;
3. a figure or a state ("done", "late") is wrong, or cannot be read;
4. somebody sees or does what they may not, or one of the five belongs to no ask, was not named or lacks what `gates.md` wants before it, or a new look, or anything else new to people, belongs to nothing that part 1 names (what comes with a version of the library, as its "How to move over" says, apart), or large work ("Small or large" in `SKILL.md`) or a picture they asked to see has no yes of the owner's (there an urgent version of the library apart; a plan that came ready has it);
5. a task that worked before, or that this change is about, cannot be brought to its end, or ends with another result than before that nobody asked for;
6. there is no way back (a step that can have none and has what `gates.md` wants apart), the end of the release cannot be seen, or this one keeps the next from going out; or a check that was there before is weaker;
7. something the owner agreed to for this application no longer stands (an older look that a version of the library replaced, as part 1 allows, apart), a remark of theirs about this very page is broken again, or words or a button on it cannot be read or reached.

**A fault** is all else that is wrong in what was asked, or that this change brought or touched: a finish line that does not pass, a button that does nothing, a word cut off, a page that looks broken in the dark. In doubt ask whether the owner, seeing it, would say that it is wrong.

**The rest is later,** and holds nothing: what could be nicer, a wish, a case that only a script brings about and that touches no data and no permission, and what stood wrong before and is no part of the ask. Whoever builds writes it in `docs/asks.md` (a weak spot in a public repository apart, as above), `| A031 | Reader: a second press on Fit does nothing, as before | 2026-01-02 | later: not of this change, #12 |`, and whoever changes that page next looks there first. What stood wrong before the change and does one of the seven is told at once and becomes an ask of its own.

## After the answer

**All that does harm and every fault is repaired,** in one go, by who built it, with a test that would have caught each where there can be one. They try each point again on the temporary version, and look for the brothers of each fault.

**Then you look again, at that alone,** round after round until nothing is open:

- each point you named, tried again: with ten asks and one faulty, that one, and not the nine;
- what its repair touched: each place that uses the same thing, and rows from before;
- every file changed since your reading that can touch a calculation, saved data or a permission. That is decided by the files and not by who changed them: only styles, pictures, fonts and papers other than `docs/system.md`, `docs/system/`, `docs/design.md`, `docs/security.md` and `.claude/` are clearly harmless, and all else counts as touching.

What you passed is not searched again. A fault you happen to see there, in what was asked or changed, is repaired like the others; only what "later" means above is later.

- **An ask is still not right after two repairs,** by the same fault or by a new one that its repair brought: the way it was solved is wrong, "Until it is right" in `small.md`.
- **The main version was taken in after the reading:** a file that both changed, or that one changes and the other uses, is read again when it touches one of the three. Whoever takes the main version in lays the two lists of files side by side. For the rest the full round answers, or, where there are no tests, a trial by hand.
- **Finished pieces go out as one** ("No queue of finished work" in `together.md`): each was read by its own readers, and you look between them alone, and between each and what came into the main version since its reading. A file that two of them changed, or that one changes and another uses, a rule, a figure or a page that two of them touch, and whether each still does its main task beside the others. Your answer names every piece, and the commit of the joined version.
- **An ask was taken out of the release:** look at what shares a file or a rule with it, and say your answer for the version as it is now.
- **Nobody reads the whole again** because time has passed or to be safe.

## Which model

By the owner's word of 29 December 2026 **every reader is on Opus:** of a small change, of calculations, stock, money and permissions, of large work, and of a plan before its card. It works at medium effort, by our reading of their word of 30 December. Fable plans and does not read; no lighter model reads. Whoever starts a reader names Opus in its task, and a reader that finds itself on another model says so and does not read: one on Opus is asked for. Only where Opus cannot be had does another read, and its answer says so.

Tried before that word: on one small change with 14 faults in it the strongest and the middle model found all of them, the lightest missed a file with two columns exchanged. In a trial with 19 planted faults one whole reader found 17 or 19 of them. Two who read the same whole are not used: what the second adds was mostly the look. Divided parts read each something else; what that saves was not measured yet.
