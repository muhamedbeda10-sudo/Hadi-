# An application that exists

Part of the skill `hadi`: read `SKILL.md` first.

<!-- guide: Applying Hadi to an application that exists -->
1. **Check first, change nothing.** Run `npx --no -- hadi-check --all --warn`, open every page, and show one table: each part of Hadi, and whether the application follows it, partly or not, with what was seen. Read how it is built too, and write it in `docs/system.md` as it is today: its technology and versions, its folders and parts, its rules, its tables drawn (ERD), the path of one request, and which records nothing protects from being lost or doubled.
2. **Write down the working day** from the application, its data and what was said before: who opens it, when, what they look for first, and the three tasks they do most often. What nothing tells goes on the card.
3. **Take all of it,** unless the request names parts. Each part that is taken is done in full, and the card shows the state of each.
4. **In each part propose.** Your own proposals come from the logic of the application, the flow and the stories first, each with its reason and what it saves.
5. **Show before and after on one card:** each page with real data, its story, what stands first, and the presses of the three tasks. New and newly divided pages are built after the yes. Words and faults go on meanwhile, and a new look once its picture has a yes.
6. **Lose no function.** List every button, filter, export, print and shortcut, and where each one went.
7. **Keep calculations apart from the look.** One that should change is proposed by itself: what is wrong, the old and new results on real rows, where it is used. Each has its own yes and its own release.
8. **Write what was agreed and what was refused** in `docs/hadi.md`, and never ask it again.
9. **Build in small releases,** one after the other, each with a version to go back to, so the work of the floor does not stop.
10. **Bring back what suits every application:** propose it for Hadi, not for this one alone.
11. **End with the list of rules:** applied, partly, not applied, and why. New colours alone are never "Hadi applied".
<!-- /guide -->

Where the application does not have the package yet, run the check from a copy of the Hadi repository: `node bin/hadi-check.mjs <the application> --all --warn`. It reads and writes nothing. It sees the code only: the flow, the stories and the empty space are seen by opening the pages.

Words and faults go in small releases of their own beside this work, and wait for nothing.

The parts. All of them are taken unless the request names some. What the card shows of each, with your recommendation:

| Part | What is settled there |
|---|---|
| The flow and the story of each page | How the work on each is divided; what is shown and what is left out; which pages stay, join or go; their order; what stands first on each |
| Calculations and rules | Each change by itself, with a yes of its own on old and new results |
| The shape: where the pages stand, what is always in sight | Which of two or three shapes; the entries and their order; what the search finds; which notifications are worth a stop |
| Tables and entry | The columns seen first; what is corrected in its place; what is read by a scanner |
| Reports and exports | What each is held to; who gets it and when |
| The style | Which of two or three; what each colour means here; the density |
| The assistant | What it may see, what it may propose, and what it never does |
| The phone and the floor | Which tasks are done standing up |
| After the release | Who reads the remarks; `hadi-check` in the application's checks; `hadi-gate`, and whose yes counts |

Where it is to follow a specification, a book or a workbook, that is taken line by line (`reference.md`), and each line is held against what the application does today. A difference goes on the card before it is a task.

When it comes in for repair, the twelve steps, what each kind of repair goes through, and how records and figures are examined are in `repair.md`.
