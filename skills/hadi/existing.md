# An application that exists

Part of the skill `hadi`: read `SKILL.md` first.

<!-- guide: Applying Hadi to an application that exists -->
1. **Check first, change nothing.** Take the newest version of the library, run `npx --no -- hadi-check --all --warn` and `npx --no -- hadi-check --pieces`, open every page, and show one table: each part of Hadi and each piece of "What every application takes", and whether the application has it, partly or not, with what was seen. Read how it is built too, and write it in `docs/system.md` as it is today: its technology and versions, its folders and parts, its rules, its tables drawn (ERD), the path of one request, and which records nothing protects from being lost or doubled.
2. **Write down the working day** from the application, its data and what was said before: who opens it, when, what they look for first, and the three tasks they do most often. What nothing tells goes on the card.
3. **Take all of it,** unless the request names parts: every part, and every piece of "What every application takes" that fits this work. Each one is done in full, and the card shows the state of each. What the application drew by itself for the same thing gives way to the piece of the library, and nothing it could do is lost. **Its logo stays its own, and all the rest is Hadi's:** the colours in the light and in the dark, the menu, the signs with depth, the cards, the side panels, the corners and shadows, the letters, the order inside a page. The colours it had are taken out in the same work, and nobody asks about it again; they stay only where the owner asked for that for this application.
4. **In each part propose.** Your own proposals come from the logic of the application, the flow and the stories first, each with its reason and what it saves.
5. **Show before and after on one card:** each page with real data, its story, what stands first, and the presses of the three tasks. New and newly divided pages, and every new look, are built after the yes. Words and faults go on meanwhile. That card is the one time the owner is asked: after its yes the work goes to its end, and no picture is sent on the way unless they ask for it.
6. **Lose no function, and no habit.** List every button, filter, export, print and shortcut, and where each one went. The page that people record on all day keeps its steps, the menu keeps the entries they know, in their order and their grouping (none split in two, no two joined, a new one at the end of its group), and printed forms, labels and addresses that are out go on working. A change to one of these is a line of its own on the card, drawn beside what is there now, with its reason.
7. **Keep calculations apart from the look.** One that should change is a line by itself on the card: what is wrong, the old and new results on real rows, where it is used. Each has its own release.
8. **Write what was agreed and what was refused** in `docs/hadi.md`, and never ask it again.
9. **Build in small releases,** one after the other, each with a version to go back to, so the work of the floor does not stop.
10. **Bring back what suits every application:** propose it for Hadi, not for this one alone.
11. **End with the list of rules and pieces, and tell the owner what is missing.** Applied, partly, not applied, and why, in `docs/hadi.md`: `hadi-check --pieces` runs once more, and what it still misses has its reason there. **The report that closes the work names in plain words what is there only in part or not at all, and why,** in a line or two with those of one reason together, also where the card had it; when nothing is missing it says that. New colours alone are never "Hadi applied".
<!-- /guide -->

The pieces. Each stands in the library, and the check counts them:

<!-- guide: What every application takes -->
1. **Signs of its own things.** Each page has a small model of what it is about, from the application's own work: `Sign` in the menu, and the same one wherever that page is named. A thing that is not there yet is put together from `SignBox`, `SignDrum` and `SignLine`. Fits every application whose menu stands at the side. With the pages on top (`nav="top"`) a wide screen shows their names alone, and the signs stand in the menu of a small screen: there it is worth it only where the application names its pages in other places too.
2. **One first line.** The day of the data stands at its start (`DataStamp`), then the page's own controls, and at its end the search, the story, the assistant and the bell, at one place on every page: `AppShell` with `top="corner"`. The page wins a line. Fits where the pages stand at the side; elsewhere the bar on top stays.
3. **States as a sign and a word.** `Status` for how a thing stands, `Badge` for what to do about it, the same word for the same state on every page, in the list, the panel, the file and the message.
4. **A card that explains whatever the hand rests on.** `Explains` stands once in the application, and takes the place of hover words of the application's own. **On every page, over each figure, state, record and link, it says what is not in sight already:** facts about that very record, such as who checked it last and when, what holds it, how it moved, what its figure is made of, with a small drawing where it helps. A definition is one short line at most, and for a column it stands on the head. A card is left out only where there is truly nothing new. `about` of the column, `explain` and `find` say it, `words` what a word means. Rule 8 of "Every figure explains itself" in `docs/guide.md`.
5. **The row beside its list.** `SidePanel` in `Beside` with a `name`, so that its width is the person's own, with `steps` to go to the next row without going back, and with `full` to make it a page. Whatever is pressed opens there first: "Beside first, a page when enlarged". A wide table has `full`, and the bar of chosen rows begins with `Sums`.
6. **The bell, with what was given to this person** over what happened: `Notifications` with `tasks`. Fits where work is handed from one to another.
7. **The story of each page,** told on the page with today's figures: `StoryButton` and `Story`, four sentences written from "The story of a page". A `Tour` of three to six places shows a new person round, and shows everybody once what is new after a large change.
8. **What to know first.** Two to four sentences over the first page of the day, worked out by the application: `Brief`.
9. **The assistant whole.** `Assistant` with its answer in parts (`readAnswer`), whole questions that follow, the conversations kept, the window filled when somebody reads long, sharing. Work it does on the page is done before the person's eyes (`useWalk`, `WalkBar`, `WalkCard`), and the last press is theirs. **It can do whatever the person who asks can do,** by one way and not by a tool for each act ("Whatever the pages can do" in `docs/integration.md`). **It invents no figure:** each one comes from the application's own calculation, or for a new question from a count in its database, and the server refuses an answer with any other ("No figure of its own" in `docs/integration.md`). `Microphone` and `ReadAloud` where hands are busy. Fits an application that has an assistant. One that has none does not get it: that stands as an assumption among the questions at the start, for the owner to change.
10. **The actions where the hand is.** `ActionRing` once, and `RingButton` for whoever does not know the wheel. Up to nine, each with a place on the page too. Fits where people do the same few things to many rows.
11. **Rounds.** Pages somebody goes through every morning in one order: `StepBar`, and `StepMaker` for a round of one's own.
12. **Drawings that answer.** A line over bars on one axis, into a month down to its days (`useNearer`), another moment with `choose`: all of `Chart`. Where something is drawn by hand today, this takes its place.
13. **Who holds what.** `FlowChart` for many things at once: where they stand and whom they wait for. `LinkMap` for one: what it hangs on, and the one way that holds it.
14. **Time as rows.** `DateRows` with `DateSpan` and `DateDot` for what happens when, with `DateSquares` for where it runs short and when.
15. **Two side by side.** `Facing`, wherever a person opens two windows today to choose between two of a kind.
16. **A page of one's own.** `OwnDashboard` from cards the application already has. It stands beside the pages of the work and takes the place of none.
17. **The large screen.** `Wall` for a television in the plant or a meeting, on an address of its own, with the figures of the pages and no others.
18. **Larger words.** `SizeDialog` with the account: the size of the words and the room between rows, for each person.
19. **What changed, and what somebody follows.** `Was` under a state says what it was before the last files, plan or shift, and `Follow` is the star of whoever wants to hear of one thing: the application keeps it with the account and tells what becomes of it in `Notifications`. Fits where a list is worked out anew again and again. Better or worse is said only where the application knows which is which.
20. **The application's own logo, alive.** `Logo`, given the logo's own drawing in its parts: it comes into its place at the way in (`opens`), lives calmly over the menu, and works while something is awaited (`LogoOpens`). The shape and the colours of the logo stay exactly as they are, and at rest it is the logo and nothing else. The rules are the same in every application; the logo is its own, and so is the movement where a word suits another one than a drawing does (`motion`).
21. **What the factory makes, behind the way in.** `Entrance` round `SignInPage`: a scene with depth in which the factory's own product is made, in the application's colours. Two are ready, `racks` (coils, roll forming, uprights, beams, pallets) and `transformers`; another factory's is written once from the same parts, and two applications of one factory take the same one (`docs/scenes.md`). It stands at the way in alone, never behind a page of the work, and signing in never waits for it.
22. **What came out since the person was last here.** `WhatsNew`, opened by `useNews`: one window with everything that came out while they were away, once for each person and not again on their phone, and never over something that is being filled in. The account's menu opens it again. Each release writes its notes for it, in the words of the work and in every language of the application, and each person sees only what they may use. Fits every application that people sign in to.
<!-- /guide -->

A piece that does not fit is written in `docs/hadi.md` with its reason in one line, and is not asked about again. After the card's yes the first four go out first, since they need no new data; the rest follow with the pages they stand on. How each is put in, with examples: `docs/integration.md`. What each takes: `docs/components.md`, by its name. Most of them work together on the gallery's page of orders, `gallery/works.tsx` in the Hadi repository (not in the package).

**How it takes Hadi's colours,** under "طبق هادي", and an application that is on Hadi already and kept its own by the older rule: there it is a release of its own, when it takes 0.26.8, by the owner's word of 31 December 2026 for every application, and the report says so. `adopt.css` and `styles.css` bring them. What it had goes, or the pieces are Hadi's and the page still looks as before:

1. Write down what each of its colours means today. A state goes to the token that has it (`--hd-danger`). A colour that tells a thing of the work apart, such as a part or a line of products, stays: what the application draws itself takes it from one list of its own; a `hue-1` to `hue-5` stays in the `look`, where the library's drawings find it, as the only colours there. Each such line has `hadi-ok:` and what it tells apart.
2. Point its own names for colours at the `--hd-*` tokens and delete the old values, the light and the dark ones; then the other colours in a `look` and `brand` of `HadiProvider`. What is left of a `look` is corners, shadows and letters that were agreed.
3. The logo stays the file it is. See it on Hadi's ground in the light and in the dark, and where it cannot be seen give it a ground of its own, not another colour.
4. An application that has no dark theme gives `HadiProvider` `theme="light"`: left out it follows the computer.
5. Write `Colours: Hadi's.` in `docs/hadi.md` (`record.md`): from 0.26.8 on `hadi-check` fails where a colour of its own comes back. Colours that go out over several releases stand as `Colours: on the way to Hadi's, <what is left>.` until the last one.
6. See it: every page in the light and in the dark, a sign, a drawing, and a print from the dark. None of the old colours is left on a screen but in the logo and in what tells things apart. Exported files and mails take Hadi's too. A printed form, a label and a controlled paper keep theirs ("Lose no function, and no habit"). The report shows one page before and after.

**Where the owner asked for its own colours, by name,** on 31 December 2026 or after. An older agreement to keep them, in `docs/hadi.md` or in `docs/design.md`, gave way that day: its row stays and says so. The line is `Colours: its own, the owner's word of <date>.` Then every colour that is not given stays Hadi's, without a word. So before the first piece goes in:

1. Write down the colours it has today from its own stylesheet, in the light and in the dark: the grounds, the words, the lines, the main colour with its pale ground and the word on it, the link, the states and what each means. Take the logo as the file it is.
2. All of them go into one `look`, every name of `ColourName` for `light` and for `dark`; the five `hue` of the drawings too, as Hadi has them where they go with the main colour. No dark theme: `light` alone. One that the application has no colour for is worked out from its own neighbour, and not left to Hadi: `lookLeft(look)` names what is missing. `signs` and `assistant` of the look hold the parts of the signs and the frame of the assistant that do not follow the main colour. What is not a colour (corners, shadows, letters) stays out of it.
3. `lookFaults(look)` says which cannot be read. That shade alone moves to the nearest one that can, and the card names it.
4. How it is put in, for `adopt.css`, for a class `dark` and for paper: "An application with screens of its own" in `docs/integration.md`. Without a dark theme `theme="light"`, as above.
5. See it: every page in the light and in the dark, a sign, a drawing and a print from the dark. No green of Hadi's is left but where green is a state.

Where the application does not have the package yet, run the check from a copy of the Hadi repository: `node bin/hadi-check.mjs <the application> --all --warn`, and the same with `--pieces`. It reads and writes nothing. It sees the code only: the flow, the stories and the empty space are seen by opening the pages.

Words and faults go out beside this work, and do not wait for it.

The parts. All of them are taken unless the request names some. What the card shows of each, with your recommendation:

| Part | What is settled there |
|---|---|
| The flow and the story of each page | How the work on each is divided; what is shown and what is left out; which pages stay, join or go; their order; what stands first on each |
| Calculations and rules | Each change by itself, with its old and new results |
| The shape: where the pages stand, what is always in sight | Nothing to choose: Hadi's side menu. On a phone it is a drawer, or a bar at the foot (`bottomBar`) where there are five pages or fewer: the bar shows the first five and no others. The entries, in the order and the grouping people know, another only as a drawing beside it; what the search finds; which notifications are worth a stop |
| Tables and entry | The columns seen first; what is corrected in its place; what is read by a scanner |
| Reports and exports | What each is held to; who gets it and when |
| The pieces above | Which fit, and where each stands; which of the application's own drawings, cards and menus they take the place of |
| The style | Nothing to choose: its own logo, all else as Hadi has it, the colours too. The card names what each of its old colours meant and where that meaning went. Its own colours, or two or three styles, only where the owner asks |
| The assistant, where there is one | What it sees; it can do whatever the person who asks can do; what is kept out of its reach, and why |
| The phone and the floor | Which tasks are done standing up |
| After the release | Who reads the remarks; `hadi-check` in the application's checks |

Where it is to follow a specification, a book or a workbook, that is taken line by line (`reference.md`), and each line is held against what the application does today. A difference goes on the card before it is a task.

When it comes in for repair, the twelve steps, what each kind of repair goes through, and how records and figures are examined are in `repair.md`.
