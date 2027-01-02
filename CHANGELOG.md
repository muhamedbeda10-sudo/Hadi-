# Changes

Versions follow semver. Until 1.0 a middle number (0.**2**.0) may change props, and says how to move over.

## 0.26.10 (2027-01-02)

One repair, reported by one application. Not urgent. Tried in Chromium on the gallery; on no application yet.

- **On a page with room round it a list ends before the panel that is open beside it.** In a `Page` without `fill` the table, and what stands under it, ran right up to the edge of the panel. 20 px now lie between them, where there is room for both (over 900 px). However far the panel's edge is pulled, the list keeps its 480 px beside that. A list that fills its page (`<Page fill>`, `DataPage`), and a `Beside` that holds the whole page with its own room, are as they were.

**How to move over:** nothing has to change. Where the application gave the list or the panel in `Beside` a margin of its own for this, take that out, or the two add up.

## 0.26.9 (2027-01-01)

One repair in the library, for whoever builds an application, and what was written since 0.26.8. Not urgent. The repair was tried in the tests; on no application yet.

- **A long table that scrolls lets the old cells go in development too.** React 19's build for development keeps with each element the functions that made it, and those of `DataTable` held the cells of the drawing before, these the ones before them: after 80 steps of the wheel on a busy machine all 1,841 cells were still in memory. Now it is 58, those of two drawings. In an application that is built nothing piled up this way, and nothing else of the table is different. It was also why the test of this failed now and then.

### The way of working

- **After "طبق هادي" the owner is told what is missing.** The report that closes the work names in plain words, in a line or two, which parts, rules and pieces of Hadi are there only in part or not at all, and why; when nothing is missing it says that. `docs/hadi.md` of the application holds the whole list as before. Point 11 of `skills/hadi/existing.md`. It comes from an application that had written down what it left out, and whose owner found that its pages did not look like Hadi, and asked why not all of it was taken. An application that has finished already does nothing for it.
- **The tryout sheet, the figures of speed and the page on security are for every application now.** They were tried in one, and its remarks are in the texts. None of the three is a job of its own: `tryout.md` says with which work each is written.
  - **Speed:** the program is a file now, `skills/hadi/speed.mjs`. It measures scrolling beside waiting, signs in, closes the window of news, and measures again without an opening screen, which hides every repair under it. It ends a wait when the page is drawn and not when the rows are in it, and a search or a list that finds nothing is no longer an answer. Tried on made-up pages only.
  - **The tryout sheet** names the browser of the tests, and what they change on an account. What breaks the application is seen when a change touches it, no longer all of it for the sheet.
  - **The page on security** is shorter: it points to `docs/system.md` in place of telling it again, and a line says only what was sent to the server and what it answered. In a public repository nothing on it, or beside it, says that a weak spot is open.

**How to move over:** the library: nothing to do. The three papers: only an application that holds a `scripts/speed.mjs` or a `docs/security.md` already. The program: copy the new one, and carry over only your addresses, names and labels. What is true in the page is written anew, by one cell, and the opening screen goes into `OPENING`. Measure once again before you compare, since a wait is counted until the page is drawn and the figures of a long table come out higher. The page: take out what `docs/system.md` already says, and in a public repository also the sentence "Not whole yet." Each line that stays under "From whom" is tried at the server again and gets what was sent, the answer and the date; one that was not tried is taken out. One that turns out not to be true is a weak spot: read the last points of `security-page.md` before anything on the page is changed. While the repair of one is open in a public repository, the page waits until it runs.

## 0.26.8 (2026-12-31)

Hadi's colours in every application, by the owner's word of 31 December 2026, and what two applications asked for. Not urgent. Tried in Chromium on the gallery, and the check on the code of two applications; no application has taken it yet.

- **Every application takes Hadi's colours and keeps its own logo** ("The style of an application" in `docs/guide.md`), one that is on Hadi already too. It has colours of its own only where the owner asked for them for that application by name.
- **`hadi-check` holds the code to it.** It fails where a `look`, a `brand` or a token written anew lays other colours over Hadi's and `docs/hadi.md` does not say `Colours: its own, the owner's word of <date>.`, and it shows the lines. `--save` does not accept them.
- **`hadi-check` finds the page's name written on the page** where the menu shows it already: `PageHead` with `named` and the words of a menu entry, or an `<h1>` with them.
- **`hadi-measure` measures a tenth remark, S01:** the same name on the opened page, and, on a desk, one piece of half the page or more (65% on the large window) that stands empty on a page that waits for a choice (`Empty`) or has next to nothing on it.
- **Signs of a transformer's parts:** `Sign` has `core-frame`, `top-cover`, `tank`, `cable-box`, `mono-box`, `arrester` and `fins`, rendered in painted steel, copper and porcelain. They are pictures in Hadi's green, 6 to 12 kB each, and each is fetched only where it is seen. The signs that were there are not touched.
- **`Section` takes a `sign` and a `hue`:** a sign before its title and a coloured line above it, where the sections of a page are of different things. `hue` is a number or `"main"`, never a state. Without them it is as it was.

**How to move over.** Take out the application's own colours, in a release of its own: "How it takes Hadi's colours" in `skills/hadi/existing.md` says how, what stays (the logo, a colour that tells products or parts apart, printed forms) and what to look at. Then write `Colours: Hadi's.` in `docs/hadi.md`. Until then `hadi-check` fails, and `--save` does not help. While they go out over several releases, or where something urgent has to go out first, the line is `Colours: on the way to Hadi's, <what is left>.` An application without colours of its own writes the line and is done. Take `named` out where `hadi-check` finds the page's name. An application that carries pictures of its own of these parts may take the signs in their place.

## 0.26.7 (2026-12-30)

Two repairs for a phone, both reported by one application. Not urgent. Tried in Chromium on the gallery and on made-up pages; on no application yet.

- **`Facing` says on a phone which figure is whose.** The two names stood one under the other, and nothing over the two columns of figures said which was which. Each name now stands over its own column. Where the sides have a chooser (`pick`), the choosers stay one under the other, as they need the width, and the names are written again over the figures. In a wide place nothing is different.
- **The state of a `Job` no longer lies over its title** where the buttons leave it no room, such as "Failed" with `onRetry` and a `result` at 390 px, or "Done" with a long button. The title keeps room for its longest word, and the buttons go to a line of their own. A file name as title is broken and does not widen the page. Squeezed beside other things a `Job` keeps 170 px.

**How to move over.** Nothing has to change. An application that arranged either of them on a phone by its own CSS takes that out.

## 0.26.6 (2026-12-30)

One new prop, asked for by one application. Not urgent, and nothing that is there changes. Tried in Chromium on the gallery and on made-up pages; on no application yet.

- **`inPage` of `Assistant`:** it can stand in the page, as a part of it between others, where the conversation is the work, such as a page of planning. Until now it was a panel beside the page, or the whole page. `inPage` gives it a height of its own, 640 px or less in a low window, and its words scroll in it; `inPage="fill"` takes the height that is left in its parent. It takes no focus when the page opens, Escape closes nothing, the wheel over it is the page's but over the words, and on paper the whole conversation is printed with the page, also while it lies over the window. With `onFull` it goes over the whole window and comes back to its place, with what was typed. The panel of `AppShell` may stand beside it.

**How to move over.** Nothing has to change. An application that put `Assistant` into a page by its own CSS gives it `inPage` and takes that out. Give it a `name` of its own where the panel can be open too.

## 0.26.5 (2026-12-30)

One new option of a column, asked for by one application, and one rule of the way of working. Not urgent. Nothing that is there looks different, but for one case of `NestCompare`. Tried in Chromium on the gallery; on no application yet.

- **`best` of a column in `DataTable`** marks the best figure of its group, or of the whole table without `groupBy`: a small sign before it, bold and in the colour of what is good, said in words to who does not see it and explained at the foot. `best="more"` or `best="less"` says which side is the good one. Rows that are equal at the top are all marked. Nothing is marked where one row alone has a figure or where all are the same; what is not known is no 0 and is left out. A filter of the heads that hides the best names no other in its place. With `server` the table knows one page alone and marks nothing by itself: there `best` is a function that says it for each row. It goes with `bar`, whose bars keep one scale. A column of figures that has `best` and no `width` is 132 px wide in place of 110, and in a narrower one the sign hangs in the edge of the cell: nothing is cut for it.
- **`NestCompare` names its best by the same rule,** in the look it had. One result alone, or several that are all the same, are no longer called the best.

### The way of working

- **Finished work stands in no queue,** after the owner asked on 30 December 2026 why work goes out so slowly: 14 releases one by one in four hours, with up to five finished pieces behind them. Finished pieces that wait for one another go out as one release, large ones too, up to three, with one full round, and one that fails is taken out alone. Until now large work always went by itself. What is urgent, each of the five, a change to the database and one to the release itself still go alone. Whoever coordinates looks at the queue, a finished piece is read at once and not when its turn comes, and the next full round begins when the release before is merged. "No queue of finished work" in `skills/hadi/together.md`. The limit of three is Claude's; none of it was tried yet.

**How to move over.** In the code nothing has to change. An application that marks its best by hand in `cell` gives the column `best` and takes that out. Look once whether the workflow on the main version tests again what passed on the pull request with the same files, and repair that before the next series of releases (`skills/build-line/checks-github.md`). Finished pieces that wait today are joined by "No queue of finished work".

## 0.26.4 (2026-12-30)

Repairs that three applications reported, and four small props. Not urgent. What looks different: on a phone the window of saved views, a `Segmented` that was cut and a `DataStamp` that is pressed; at a desk the columns of `Facing` and the ground of the frame's corner; and a word in `DateRows` that a dot covered. Tried in Chromium on the gallery and on made-up pages; on no application, real tablet or real graphics card yet. With it go two rules of the way of working: which model plans, builds and reads, and an assistant that can do what the person who asks can do.

- **The scene behind the way in rests when nobody is there.** `Entrance` drew for as long as the page stood open, so a tablet left signed out kept its graphics busy all night. After three minutes without a hand on the mouse, a finger or a key it finishes its round to the second that shows the work best and stands still. The first touch sets it going again, from where it stands.
- **`adopt.css` holds the whole look of the way in.** It placed `hd-signin` inside `Entrance` and left out what that is made of: its grid, its surface, its spaces. The rules moved to where both stylesheets take them from.
- **The wheel over a panel of the frame keeps the page still.** Over a `SidePanel` that stands in the application's own frame and not in `Beside`, the page moved once the panel had been read to its end, and over the head and the foot of `Assistant` it moved always. Now the wheel anywhere over them reads the panel and leaves the page, as in `Beside` since 0.26.1. That holds for one that is `fixed` or `sticky`, itself or by what it stands in, and whole in the window; one that goes up with the page, or with a window that scrolls by itself, leaves it the wheel.
- **A dot in `DateRows` no longer covers the word of a span.** Where a span is short, with a delivery right behind it and another span after that, the row had no free place left, and “9 days late” stood half under the dot. Such a word now stands above the beginning of its span. In the gallery that is 3 of 240 rows on a phone and 1 at a desk; every other word stays where it was. It needs a row of 45 px or higher, as the usual 46 is, and on a wall screen (`density="board"`), where the letters are larger, one of about 53 (`high`); in a lower one the word stays as before.

From one application that moved its screens to Hadi:

- **`record` of `DataTable`.** One table on the page of each of many records, such as the parts of an order, kept its filters under its `name`, so the filter of one order hid rows of the next. With `record={order.id}` the widths, the order and the hidden columns stay the person's for all of them, and the filters and the page of the list begin anew with each; `onState` hears it. Without it nothing changes.
- **`Job` shows its `result` however the work ended.** The rows that failed, or the file with their reasons, were there and not shown.
- **On a phone** the window of saved views is no longer wider than its frame, which cut “Save this view” and the bin of a long name (a long name wraps now, at a desk too); a `Segmented` whose words do not fit takes a second line, in a narrow panel at a desk too, where its last choice was cut off; a `DataStamp` that is pressed is as high as a finger needs.
- **`Facing`:** the facts stand under the heads they belong to. The middle column took a third of the width in place of its 190 px.
- **The corner of the frame** (`top="corner"`) has a ground on a page without a `PageBar`, so its words are not read through those of the page.
- **`DataStamp date={null}`** says that no data has come in yet; `null` broke the page until now.
- **`Viewer`** turns to the next and the one before with the arrow keys, and `warning` of a paper stands over it.
- **A task in `Notifications`** may leave out `when`: one that is due on no day showed a dash. Its type is `Task`.

Left: a logo that `lives` goes on moving beside a scene that rests.

### The way of working

- **Fable plans, Opus and Sonnet build, and Opus reads,** by the owner's words of 29 and 30 December 2026, for every application. Large work is planned in one conversation on Fable, up to the card and the list of tasks, and each release is built in a new one that starts from the files. Sonnet at high effort builds clear work whose steps are known: pages and looks whose plan is ready, tests and papers, rounds of trial and pictures, small faults. Opus keeps the engine that plans, the files for a machine, calculations and security. Fable and Opus work at medium effort. It holds for new work. Every reader is on Opus, of a small change too, which a middle model read until now. The task names the model, and a conversation says which one it runs on. Where Fable cannot be had, Opus plans and the head of the plan and the card say so; no model is swapped in silence. "Which model" in `skills/hadi/SKILL.md` and `skills/hadi/reader.md`, "Who plans does not build" in `skills/build-line/SKILL.md`. Tried once: a planning conversation started on Fable ran on Fable, and the one that built from its plan, started on Opus, ran on Opus. Sonnet was not tried, nor a level of effort named for one conversation. Not tried in an application.
- **A plan that comes ready from the main chat is agreed already,** by the owner's word of the same day: the project builds it at once, with no planning, no card and no second yes. A small change goes straight to the project and not through the main chat. Where Fable is at its limit, planning goes on with Opus, the owner is told, and nothing stops. "A plan that comes ready" in `skills/hadi/SKILL.md` says how such a plan is known and what it covers, "Taking down a plan that came ready" in `skills/build-line/SKILL.md` where the builder finds it. Tried on paper: a conversation on Opus was given five made-up messages and one made-up application, told the agreed plan from the four that were none, and wrote it into the files. In no application.
- **The project does not ask the owner again** about what they answered in the main chat, by our reading of their word of 30 December 2026: where the server attached their own message and it covers the plan or the decision, the project builds. What is truly missing goes back to the main chat as one complete question, and all else goes on. What stands on the five in `gates.md` is as it was. "A plan that comes ready" in `skills/hadi/SKILL.md`. Written after one project had asked twice for a yes that was there. Not tried.
- **The rules of Hadi itself are planned in the main chat too,** and this repository's project builds, tests, reads and releases them on Opus. `CHANGING.md`.
- **Claude's own, assumed, around it:** a plan is known by the mark of the server on its message, which the conversation of the project that received it hands on, and that conversation holds each of the five in it against the message before the merge; only what says part by part what will be there is a plan; it has no reader before the first task, and is written into the files and read with its first release; a rule it leaves open waits for an answer; the report names each part with its proof; after the yes the plan is merged into the main version by itself, papers only, and what is not built yet says there from which release it is in use; a fault that two ways did not put right is thought through anew on Fable and built on Opus; Opus builds, however small, also what touches a rule, saved data, a permission, one of the five or another system, a fault whose cause is not known, and what is unclear; one such line makes the whole release Opus's; Sonnet hands over what turns out to be of that kind; the second way for a fault that began on Sonnet is found on Opus; that medium effort holds for the readers too; a reader on another model does not read; where nobody answers the same day about a conversation on Fable, it goes on as if Fable could not be had; no use is bought to get Fable.
- **An assistant can do whatever the person who asks can do,** by the owner's word of 30 December 2026, in every application that has one: nobody goes on building it a tool for each thing. What the pages save stands in one list of acts, and three tools reach all of it: how an act is filled in, reading, and preparing. It acts with the person's own rights, through the functions of the pages, and the history names the person and the assistant. What reads a paper or a remark takes no orders from it. "The assistant" in `docs/guide.md`, "Whatever the pages can do" in `docs/integration.md`, H016 in `skills/hadi/faults.md`. Written from one application, which reaches 17 acts through one such tool and 5 through tools of their own; there every change waits for a press, and so it stands here. No tool for each act, but still an entry for each: its look before the press is written once, there by hand, and here the page shares it.
- **What the assistant remembers of a person needs no press,** as the owner asked for in one application: a line says it, with an undo, and no figure of the records is in it. While a paper or a file is anywhere in the conversation it waits for a press. Until now the guide forbade it.
- **Claude's own, assumed, around the assistant:** a test that finds every function that saves and fails for one that is on none of the lists; a delete is never put together with another act; several of one kind are saved together or not at all; keys and passwords never pass through the assistant. Accounts, rights, rules, targets and what is sent outside stay on their pages until the owner says otherwise. None of this was built from this text yet.

**How to move over.** Give a table that stands on the page of each record its `record`. An application that gives `Job` a `result` also when the work failed or was stopped sees it there now: leave it out where nothing was made. An application on `adopt.css` takes out the base it wrote for `.hd-signin` and `.hd-signin-box`. One that held the wheel over a panel of its frame by its own code takes that out, once the panel is a `SidePanel` or an `Assistant`. An application with an assistant builds no new tool for a single act: the next thing its assistant is to do begins the list, and the old tools go on until their act stands in it. Nothing else has to change.

## 0.26.3 (2026-12-27)

A long `DataTable` with `fill` scrolls with about a third less work for the browser. Nothing looks different. Asked for by one application, which found both causes. Not urgent. Measured on a made-up page in the application shell: 2,400 rows, 22 columns, signs in the heads, 40 steps of the wheel at 1833 x 926 in Chromium. All the work went from 1,144 to 754 ms. On no application yet.

- **One rule for heads with a `sign` made the browser work out the look of every cell anew at every step.** The row of the heads says so itself now (`data-signs`). That part went from 430 to 103 ms. Opening the made-up page took as long as before; a page with more on it may gain there too.
- **A row that stays in view keeps its cells while the list scrolls.** Until now each step made all of them anew. The table's own code went from 229 to 160 ms. When the list rests, 150 ms after its last movement, all cells are made once more. A new drawing by the page, other columns, widths, words or sizes make them anew at once, also while it moves. Older for longer is only this: a row changed in place, without the page being drawn, in a list that something moves without a pause.

**How to move over.** Nothing has to change. An application that took the rule with `:has(>th>.hd-th-sign)` out by its own CSS, or put a patched `DataTable` in place, takes that out.

## 0.26.2 (2026-12-27)

`Microphone` can begin in another language than the application's. Asked for by one application whose screen is English and whose people speak Arabic. Not urgent. Tried in Chromium with a recognition that is played, not with a real microphone.

- **`<Microphone first="ar" />`:** it listens in that language until the person picks another in the panel; what a person picked stays theirs, as before. A language alone (`ar`) or with its country (`ar-EG`) both do. One that `tongues` does not hold is passed over, and the language of the application stands as before.
- **The language a person picked is found again whatever its capitals,** so an application that gave `EN-US` in `tongues` as a way round loses nobody's choice.
- **Without `first` it follows the language of the application** when that is switched while the page stands and nobody has picked one; until now it stayed with the one the page began in. What listens already goes on in the language it began with.

**How to move over.** Nothing has to change. An application that turned the order round with its own `tongues` takes them out and gives `first`.

## 0.26.1 (2026-12-27)

Two small repairs from one application's use on a phone and at a desk. Not urgent. Tried on the gallery and on made-up pages in Chrome; on no application yet.

- **The button to the newest answer in `Assistant` covers fewer words.** It was a button with a word, 91 px wide, over the conversation; now it is a round sign of 34 px with the word as its name and in its tip, and a finger still has 44 px of height. In the panel at a desk too.
- **The wheel anywhere over a `SidePanel` reads the panel and keeps the page still,** also over a room that the application gives it, such as a `padding` over its head. Until now only its head, its body and its foot did.
- **A panel in a scroll area of the application's own** lets the page move by the wheel again where the area is itself cut off at the top of the window, or lies under a bar at the bottom.

**How to move over.** Nothing has to change. An application that made `.hd-assistant-down` small by its own CSS, or put `overscroll-behavior` and `overflow: hidden` on `.hd-panel` for the wheel, takes that out.

## 0.26.0 (2026-12-27)

`DrawnFirst`: a tab opens on one drawing that answers its question, and the table with the same rows stands one press behind. Asked for by one application, whose owner would rather see drawings than tables that are hard to read. Not urgent, and nothing changes where it is not used. Tried on the gallery and on made-up pages in Chrome at six sizes; on no application yet.

- **`<DrawnFirst name question drawing table />`:** the question at the start of a line and the switch Drawing / Table at its end, at the same place on every page. The drawing is first until a person turns to the table on that tab; then the choice is kept for them, for that tab alone. `view` and `onView` are for a page that keeps the choice in its address.
- **Both sides stay as they were left:** where they were scrolled to, what was typed, which groups are open. The table is made when it is first asked for. A record opened from the drawing is in sight in the table afterwards, and its panel stays through the switch.
- **A `Chart`, `FlowChart` or `LinkMap` as the drawing offers no "Show as a table" of its own,** so there are not two ways. Everywhere else they keep it.
- **On a page that fills the window (`<Page fill>`)** the line keeps its place and each side moves in its own room, clear of the bar of steps. On paper stands the side in sight.
- **The rule:** "The drawing first, the table behind" in `docs/guide.md`, with where it does not fit: a list that is worked through row by row stays a table. How to put it together: the same heading in `docs/integration.md`.

**How to move over.** Nothing has to change. An application that drew this switch by itself, with `Segmented` and a choice it kept with `useStored`, puts `DrawnFirst` there and takes its own line out; what each person had chosen begins anew.

Left, harmless: on a page as long as what it holds the switch goes up with the page; on a phone with a bar of steps the page moves over that bar, as it does with a table; a chart in a window opened from inside the drawing has no table of its own; with a bar of steps, a table without `fill` that stands in a box of its own on such a page may end under that bar, as it does without `DrawnFirst`.

## 0.25.3 (2026-12-27)

Typed words in a `SidePanel` are asked about at every way out, also when what is pressed is another panel, and three small repairs of its steps and its wheel. Not urgent. Tried on made-up pages in Chrome; on no application yet.

Until now each panel asked for its own words only, and those in another one went without a question. It comes by itself, wherever a panel says `dirty`:

- **One that is kept hidden behind another:** before the one in front becomes a page; when that one has a way back (`back`) and is closed, since closing takes both away then; and when both step over the same rows. A row pressed in the list asked already.
- **One that stands in another,** straight or in a `Beside` in it, also one in the list of another: before the outer one is closed, steps on, goes back or becomes a page, and before another row of the outer list is pressed.
- **The outer one,** before the one in it becomes a page.
- **Any other panel on the page,** in a window over it too, before one becomes a page.
- **It stays one question,** and it says whose words they are, by the title of each panel, where they are not those of the pressed one alone.

Nothing is asked where nothing goes: going back to the hidden one, closing the one in front alone, stepping over its own parts.

**Three more, from the same application's use of 0.25.2:**

- **A step is counted once it was taken.** Where the application asks in `onGo` and the person says no, the next step within a second and a half went one row too far. A no that comes at once and without a question is not seen: there the application leaves the row out of `keys`. Fast presses still go on from the row that is not drawn yet.
- **A wheel over the panel does not move the page,** over its head and foot as over its middle, with nothing more to read in it too, as long as the whole panel is in sight.
- **In a card with `overflow: hidden` the page moves again** by a wheel over the panel. Since 0.25.0 it stood still there, and the rest of a long panel was out of reach of the wheel.

**How to move over.** Nothing has to change. An application that asked by itself before one of these takes that out, or the person is asked twice. One that said `dirty` on the outer panel for words in the inner one may leave it: one question comes.

Left to the application, as before: its own links to other pages, and the browser's Back and Reload.

## 0.25.2 (2026-12-27)

The side panel after its first use in an application: six repairs, all by themselves. Not urgent. Tried on the gallery and on made-up pages in Chrome; on no application yet.

- **A `SidePanel` that is kept hidden behind another hears no key.** It stepped to another row out of sight with Alt and an arrow, and Escape closed it together with the one in front.
- **Typed words in the hidden one are asked about** (`dirty`) when a row pressed in the list takes its place. Only the panel that was drawn last was asked, so they went without a word.
- **The way back (`back`) takes the room its row has.** It was cut after some 20 letters. A long name has a row of its own, over the arrows.
- **The grip of the edge stands at the middle of the panel.** Beside a list longer than the window it stood at the middle of the list, out of sight.
- **The wheel over the head or the foot of the panel reads the panel** and leaves the page, as over its middle. With nothing more to read in the panel the page moves.
- **The second press of a double one is stopped before the application's own listeners on the window hear it,** also those added in an effect. One of them opened the link that lay under a window that had just closed. A listener added at the top of a file still hears it, and one outside a `HadiProvider` that was put back: "Windows" in `docs/integration.md`.

**How to move over.** Nothing has to change. An application that added its listener later, held the hidden panel's keys, moved the grip or widened the way back takes that out.

Left, harmless: a panel that is enlarged asks for its own typed words, not for those of a hidden one; with a very long way back and arrows, close stands in a row of its own; while a panel still goes up with what stands over it, its grip follows a frame later; in a card with `overflow: hidden` the panel goes with the page, and its grip stands at the panel's middle there, as before.

## 0.25.1 (2026-12-27)

What a filter finds is no longer hidden in a closed group, and three small things. Asked for by one application. Not urgent. Tried on the gallery and on made-up pages in Chrome; on no application yet.

- **A filter in a column's head opens the closed groups of a `DataTable` that hold what it found.** They stayed closed, and the table looked as if nothing matched. When the filter goes, each group is as it was before. A group closed by hand stays closed until the filter is another one.
- **`narrowed` of `groupBy`,** for a filter of the page's own in a strip over the table, which the table cannot see: `groupBy={{ key, closed, narrowed: line ?? "" }}`. Only where an application gives it.
- **The group of the row in `openKey` opens with it,** also when the rows come later than the page, and it stays open when the panel closes.
- **`RingButton` is a file apart from `ActionRing`:** a page that loads the ring later carries about 1 kB in place of 6. "The actions where the hand is" in `docs/integration.md`.
- **`data-table`:** a `DataTable` with a `name` writes it in the page, so that an application's own rule can reach one table alone.

**How to move over.** Nothing has to change. An application that opened the groups itself while a filter was on takes that out. One with its own strip of filters and closed groups gives `narrowed`. One that loads the ring later takes `RingButton` out of the file that is loaded later.

Left, harmless: on a table without `fill`, a filter that leaves thousands of rows draws them all, as "Open all" does.

## 0.25.0 (2026-12-27)

The assistant on its own, as an application on a phone, and repairs that come by themselves: in the assistant, the side panel, the bar of steps, filters and tabs. Asked for by one application, with what it found while using 0.24.0. Not urgent. Tried on the gallery and on made-up pages in Chrome, with a played keyboard and a played notch; never on a real phone.

**Two repairs come by themselves:**

- **The button back to the newest answer** stood at a fixed height and covered the words in a box of several lines. It stands on the box now, however tall that is.
- **A button with words among those under an answer** (`extra`) was cut to the width of a sign. It keeps its own, and the row goes on under itself where it is too long.

**What `Assistant` takes, each only where it is asked for:**

- **No `onClose`:** it is the whole page, with no button that closes it and nothing behind it, room at the notch and at the lower edge, and its end where the keyboard begins. `onClose` was required until now.
- **`aboveKeys`:** the same steadiness over the keyboard for the panel that has a page behind it.
- **`camera`:** a button that takes a photo, on a touch screen. The photo goes with the question among its files.
- **`pictures`:** what was picked stands in the box as small pictures in place of names. It comes with `camera`. `pictures` of a `Turn` shows those of a sent question, and one that is pressed opens larger.
- **`offline`:** a line over the box says that there is no connection. What was typed and picked stays, more can be written, and only sending waits. `blocked` closes the box as before, for the month's limit.
- **How to put it together,** with the microphone and the opening, which were there already: "On its own, on a phone" in `docs/integration.md`.

**Small things that come by themselves too:** whoever is at the end of the conversation stays there while the box grows or the keyboard opens; "Write a question" in the empty box stands at the right in Arabic; in the list of `FileUpload` two photos of one name no longer change pictures when the first is taken out; `Viewer` keeps clear of the notch; in a very low window the typed words give way, so that the button that sends stays in sight; and a very long name of what the assistant sees no longer pushes that button off the panel.

**The panel beside a long list stays in the window.** On a page longer than the window the panel of `Beside` went up with the page, and a wheel over it moved the page. It stands under the bar now, as high as the window, reads in itself, and at its end the page stays where it is. From one application's first use of 0.24.0. On a page that fills the window, and on a phone, nothing changes. In a card that cuts what stands out of it (`overflow: hidden`) it goes with the page as before (`overflow: clip` lets it stay), and an application with a sticky head of its own, without `AppShell`, says how high that is in `--hd-beside-top`.

**A double press in the assistant** no longer reaches what came under the hand: a next question pressed twice carried out the proposal of its answer, a conversation pressed twice pressed something in itself, and the second press on "Send" stopped the answer.

- **The steps say it too: beside first, a page when enlarged.** Where pages are planned (`plan-app`), put in order (`arrange-screens`) and looked at (S14 in `checklist.md`). `plan-app` still said that a record has its own page, reached from a list.

**What the same application found elsewhere, and its brothers.** They come by themselves.

- **`StepBar` on a phone stands over the menu at the foot.** An application that moved it in its own CSS can take that out; its own `--hd-foot-bar` still wins.
- **A double press on Next, Back or Done of a `StepBar` is one step.** Two presses less than half a second apart count as one. Enter is never held.
- **The same second press elsewhere** reaches nothing any more: a card taken off `OwnDashboard`, "Choose all", "Clear" and the cross of a filter, moving a column, Full screen, Fit the width.
- **`MultiSelect`, a `Combobox` with `look="filter"` and the filters of a table keep what is chosen in their list,** with 0, when no row has it any more, so that it can be taken off.
- **`Tabs` bring the open one into sight in their own row,** also when the row gets another width or tabs come later.

**How to move over.** Nothing has to change. An application that held the panel in the window with styles of its own takes them out. An application with a stylesheet of its own over `.hd-assistant-down` or `.hd-answer-tools` takes those lines out. One that built the standing alone by itself takes `onClose` out of `Assistant`, and its own rules for the window, the notch, the keyboard, the photos and the missing connection with it; `viewport-fit=cover` has to stand in its page, and no second `<main>` around it.

## 0.24.0 (2026-12-27)

Whatever is pressed opens beside first, full of drawings, and becomes a page when it is enlarged. By the owner's word of 27 December 2026, for all applications. Not urgent. Tried on the gallery alone, in Chrome; on no application yet.

- **`SidePanel` with `full`:** a sign in its head that makes it a page of its own. It is a link to an address: it goes through the application's router, opens in another tab, and the browser's Back comes back.
- **`back`:** one thing opened from another takes its place in the same panel, and the way back names it.
- **`waiting`:** the panel stands at once with its title and what is known, and quiet lines where the rest will be.
- **Alt with ↑ or ↓** goes to the row before and the one after, where there are `steps`. In a field these keys stay the field's.
- **Back finds the place again:** how far the order was read, and what was pressed in it. A new thing opens at its top.
- **`dirty` asks first** on every one of these ways out, as it did for closing and stepping, and now at a press on another row of the `DataTable` beside the panel too, where typed words went without a word. `useLeave` gives the same question to a control of the application's own, in the panel or in the list beside it.
- **`PartGrid`** (`hadi-ui/production`): the parts of one order by the stations they pass, each cell filled as far as it has come, and the one that holds the order in red and named in words. `onOpen` opens a part.
- **`BeforeAfter`:** one figure at two moments or in two plans, two bars on one scale, and the difference.
- **The rule for all applications** is "Beside first, a page when enlarged" in `docs/guide.md`, with its code in `docs/integration.md`. The wide size is `width={760}` of `Beside`; a slider over days is `choose` of `Chart`, as before.

**How to move over.** Three things change by themselves. The two keys go to the panel, and no longer from cell to cell in a `DataTable`. A press on a row asks while `dirty` is set, on the open one too; an application that asks there by itself takes its own question out. And another row pressed in the list opens at its top; the arrows of `steps` keep the place, as before. For each page of the application: give its panel `width={760}`, two to four drawings, and `full` where the record has a page of its own; let what is pressed inside open in the same panel with `back`. A page that opened at a press of a row now opens from the panel. A test that finds the panel's head by its children, or presses Alt with an arrow for something of its own, is looked at once.

## 0.23.0 (2026-12-27)

Cards and tabs that show what waits, drawings in the tables, and news in every card under the hand. Not urgent. Out on the day of the owner's yes, without waiting for the Thursday.

**Tabs, and cards at the top of a page,** by the owner's word of 27 December 2026, who said yes that day to pictures of both in one application and wants what is good in one in all. Off until an application asks. Tried on the gallery alone, in Chrome; on no application yet.

- **`Tabs` with `look="filled"`:** the open one is a filled button in the application's own colour, on a quiet track. `icon` gives each a sign, and `waits` a figure, or words such as "11 to answer", only where work waits, in amber. `count` is not drawn in this look: a figure on every tab made them all alike.
- **`Tiles` and `Tile`, cards of different sizes at the top of a page:** one problem, one drawing and one button each, a large figure beside its sign, clearer quiet words, and a soft light at the foot in the application's own `brand`, in the light and in the dark. In them stand `LyingBars` and `Spark`, which fill the card there, and two new drawings: **`Gauges`**, how far two to four lines have come, and **`Slots`**, a place for each paper or machine and an empty one where it is missing.
- **The card that explains holds more:** `course` draws a bar for each day with `bars`, and with `held` the pace that is needed as a dashed line with its words; `stages` says where a thing stands on its way.
- **Each opening of a card starts anew.** From one card straight to the next, a component in `body` kept what it had fetched for the last row under the name of the new one. This one comes by itself.
- **Any figure and any link has such a card,** outside a table too: `about` of `Figure`, and `About` round anything else.
- **The rule on rings** gives way in one place: half rings in a card of `Tiles`, two to four of them. Elsewhere on a page of the application's own it stands.

**Drawings in a table,** by the owner's word of 27 December 2026 on the tables of one application. Off until an application gives them. Tried on the gallery alone, in Chrome; on no application yet.

- **`sign` of a column, `mark` of a column and of `groupBy`:** a small drawing over the word of a head, and before the name in a cell or in the row of a group.
- **`hue` of the table:** a colour for one of several on a page, under its heads and in what `of`, `level` and `bar` fill, on paper and on the cards of a phone too.
- **`bar` of a column:** a figure as a bar beside it, for days late and hours, held to the largest, to a number, or to the row's own whole.
- **`paleZero` of a column:** a 0 is pale.
- **`none`:** one sentence in place of a table without rows.
- **`Tally`:** one mark for each person or thing, with the figure before it; who is absent is a red diamond, who is on leave a ring. `hue` of `groupBy` takes `"main"` too, the colour of the application.
- **`Spark`** fits its cell, where a narrow column showed two stray dots after it; a day with nothing known on either side is a dot, where it was not drawn; and with one value known it is a dot in place of a dash. These come by themselves.
- In a list of 5,000 rows with two bar columns, a line and dots, scrolling was about 5% slower than with plain figures, and about 15% where money is written in the cells.

### What a card says, and the way of working

- **Every figure, link and record has a card, and there is news in it,** by the owner's words of 27 December 2026 in two applications: the cards repeated the number, said what the column means in general and named the file, had no drawing, and on the page of reports none opened. A card says facts about that very record that are not in sight, with a small drawing where it helps; a definition is one short line at most and stands on the head of the column; a card is left out only where there is truly nothing new. Which news and which drawing for what: rule 8 of "Every figure explains itself" in `docs/guide.md`. Also in the fourth piece of "What every application takes", the examples in "A layer that explains" in `docs/integration.md`, S13, the reader's page, and the fault H014. Two lessons of its first use: what a card fetches it fetches afresh each time it opens, or it contradicts its own row after a save (H015), and where several stand equal at the top it names none as the highest. Until now the rules asked for an `about` on every worked-out column and a line for every state, and that filled the cards with definitions.
- **Nothing is built on what is not out yet,** by the owner's words of the same day: five pieces stood one on top of the other, and all waited for the first. Every piece starts from the main version and goes out as soon as it is ready; what truly needs a part of another has that part sent out first; pieces that stand on each other are taken apart. `skills/hadi/together.md`.
- **`hadi-check --pieces` finds `about` on the columns.** It looked beside `head:`, and a column has `header:`, so an application that had it was told that it had not.

### Told by applications on 0.19.0

- **A card over a cell of a table opens only where it tells something of that row.** `about` given as plain words stood over every cell of the column, the same in each. Over a cell the table now asks for a fact (`facts`, `lines`, `shares`, `course`, `stages`, `days`, `scale`, `states` or `body`) or for a `counts` that is not the sentence of the head. Without one the card stays closed there, and a word of `words` in that cell is explained as before. The head and the total say what the column means, as they did.
- **A page takes only the ready page it uses.** `hadi-ui/templates` stood in one file, so an application with several of them gave each page the table, the wizard and the sign-in too. Each has a file of its own now. Measured in a trial application with six of them, compressed: every page 74 kB before; now `Page` 2, `DataPage` 39, `RecordPage` 43, `ApprovalPage` 43, `SignInPage` 45 and `ImportPage`, which has the table and the wizard, 77.
- **`inside` of `PageBar`:** for a bar over one section or one list inside the page. The day of the data (`start` of `AppShell` with `top="corner"`) stays at the head of the page, and the bar leaves no room for the corner.
- **The edge that is pulled lies on the panel and no longer on the page.** The grip of the assistant and of a side panel covered 6 pixels of what stands beside it: half of a table's scroll bar, and the edge of a button there. It covers 2 now. The line and the handle look as they did, 4 pixels further in.

**How to move over:** nothing has to change, and no page looks different by itself but for `Spark` in a column: look at those once. A page that is opened first in the morning takes `Tiles` for what stands above its table, with "What wants a decision, at the top of a page" in the guide; the views of a whole page take `look="filled"`, with `waits` in place of `count` where somebody has to do something. "Cards at the top of a page" in `docs/integration.md`. A table takes its signs, a colour and bars from "Drawings in a table" there. A column whose `about` is plain words has its card on the head and the total alone from now on, and a browser test that rests on such a cell looks at the head. A `PageBar` that stands inside a section takes `inside`, and css of the application's own that hid the day there goes. A browser test that takes hold of the edge of a panel takes hold of the element `.hd-edge` and not of a point in the window: its middle lies 4 pixels further into the panel. Told by one application and not seen here: tests on pinned tick boxes that broke with 0.19.0. All of them can be pressed; since 0.17.7 the cell of the tick box has `data-pin` too, so a test that counts `[data-pin]` in a row counts one more. The cards that are there are looked through once, with H014: `about` of a column becomes a function that gives the definition for `null`, the news of the row for a row, and `null` only where there is none. A line of `words` for a word that everybody understands goes, and so does one for a state in a list, since it would open in each row whose `about` gives nothing. Links, and the figures of reports, get their cards with `find`, `about` of `Figure` and `About`: with the next work on that page, or as a piece of its own where there are many. What a card should say and the application does not keep yet, such as who checked last, is a proposal in the report.

## 0.22.0 (2026-12-27)

A new dark, and clearer words and figures in the light too. By the owner's words of 27 December 2026: "the dark look is greenish and I do not like it", the shade they chose that day, and "make the figures and the writing clearer". Tried on the gallery alone, in Chrome. Not urgent.

- **The greys of the dark have no colour in them.** Every grey of Hadi's dark leaned to green. Now they are a soft charcoal: ground `#141414`, card and table `#1e1e1f`, head of a table `#2a2a2b`, lines `#383839`, words `#f2f2f2`, quiet words `#c8c8c9`. Green is left for the brand, what is pressed and what is good.
- **The edge of a card and of a table is seen in the dark.** A card hardly differs from its ground there (1.11, 1.09 before), so its edge is the stronger line now: 2.02 on the ground and 1.83 on the card, 1.40 and 1.29 before. It has a name of its own, `--hd-card-line`.
- **Quiet words are clearer:** 9.96 on a card in the dark (7.32 before) and 8.23 in the light (6.23). `soft` moves with them.
- **Words and figures are larger on the screen, in the light and the dark.** Quiet words are 14 px. Smaller are still, for want of room: the heads and the second lines of a compact table and the axes of a chart (13, were 12), the menu at the foot of a phone (12, was 11), the words under the signs of a narrow menu (11 and 12, as they were), and words inside small drawings (12 or 13).

| | Comfortable | Compact |
|---|---|---|
| Notes, heads of a table (`fs-note`) | 14, was 12 | 14, was 12; in a table 13 |
| Tables (`fs-table`) | 15, was 14 | 14, was 13 |
| Words (`fs-body`) | 15, was 14 | 15, was 14 |
| Headings (`fs-heading`), titles (`fs-title`) | 18 and 24, as before | 17 and 21, were 16 and 20 |
| Large figures (`fs-figure`) | 36, was 32 | 28, was 24 |

  Figures in a `DataTable` weigh 600 (500 before); one that reached what it is held to (`of`) stays at 500, so the one that stopped on the way stands out. Large and larger text, which a person chooses, grew with them. The board keeps its sizes. A row of `DateRows` is 46 high in place of 40, unless `high` is given.
- **The signs have more depth in the dark:** a fuller colour, and more between their three sides. Their steel is plain grey.
- **The scene behind the way in stands on the ground of the page** in the dark, `--hd-bg`, with lines that take a little of the brand, and the form over it has an edge. The floor was the brand's colour before. What the factory makes keeps the brand's.
- **The faint grounds of the states** (badges, notices, a chosen row) are a little lighter in the dark, so that they stand out from the lighter card as they did.

**How to move over.** Nothing to write. What looks different, and is to be looked at once in the application:

- **Every page, in the light and the dark:** words and rows are a little larger. A row of one line in a table grows by a pixel or less, one with a word under a word by three to six. Look at the heads of narrow columns first: one that just fitted is cut a letter or two sooner, so give it a few pixels. An application that wrote sizes over Hadi's (`--hd-fs-…`) keeps its own.
- **Every page in the dark.**
- **Paper keeps its sizes,** so a sheet that just fitted still does. Its quiet words are darker.
- **An application with its own `look`** keeps its colours and gets the sizes. In the dark its colours change only where it leaves one to Hadi, and `lookLeft(look, ["dark"])` names those: one that gives some of the ten greys (`bg`, `surface`, `quiet`, `text`, `soft`, `muted`, `border`, `track`, `edge`, `rule`) and leaves others now gives all of them, or none. The edge of its cards is its own `border`. What `lookLeft` does not name: the floor of the scene behind the way in is its own `bg`, the steel there is plain grey, and the signs are fuller. One that wrote `--hd-border` in a stylesheet of its own, and not in a `look`, writes `--hd-card-line` beside it.
- **An application that already laid grey over Hadi's green** in the dark can delete that.
- A test that holds a dark colour or a size of Hadi as a number is written anew.

## 0.21.0 (2026-12-27)

Out on the day it was asked for, by the owner's word of 27 December not to wait for the Thursday.

**Life in the tables,** by the owner's word of 27 December 2026 about a table of plain figures on white. Off until an application gives it. Tried on the gallery alone, in Chrome; on no application yet.

- **`level` of a column:** the cell fills up to the usual of its row. What is usual is calm; under half and over double have an arrow, bold figures and the colour of a warning, with words for a screen reader. `better` says which side is the good one and takes the warning from it. The foot of the table says how to read it. On a phone's card it is a bar under the figure, and paper keeps it.
- **`hue` of `groupBy`:** a colour for the row of each group, with a line of it down the side of its rows.
- **`now` of a column:** today among the days, marked from its head to the foot.
- **The name of a group runs on** over the empty cells beside a pinned column, up to the first column with a total. It was squeezed into the pinned column and wrapped there. This one comes by itself. Where the first column after the name has a total, the name still keeps to its own column: give that `width`.
- Marking cells or cards with the mouse and copying them takes the figures alone, without what is said only to a screen reader. This one comes by itself.
- In a list of 5,000 rows with 14 such columns, scrolling was 10 to 20% slower than with plain figures. A table without them is as it was.

**How to move over:** nothing has to change. A page of figures by day or by week gives `level`, `hue` and `now`, and drops its own colours and its own key. "Life in a table of figures" in `docs/integration.md`.

## 0.20.0 (2026-12-27)

What was gathered for Thursday 31 December, out on 27 December by the owner's word of that day, for this batch alone: tables with many columns, a cell for the parts of an order, four repairs, and the way of working. Not urgent.

### The library

**A table with many columns can be read,** by the owner's word of 27 December 2026 about a plan of 27 columns: the figures and the columns could not be told apart. Tried on the gallery alone, in Chrome; on no application yet.

What comes by itself, in every `DataTable`, and the darker heads and bolder figures in `TreeTable` too:

- **Columns that can be followed down.** In a table with heads in two lines, or with ten columns or more, a thin line stands between the columns and a stronger one where a group of columns ends, from the heads to the foot. The name of the group stands at its start and stays in view while the group does. The words of all heads are darker and bolder, and the head of the column under the hand is lit.
- **The heads of narrow columns are whole.** The button of a head took 22 pixels from the word of a column of figures, seen or not. With a mouse it lies over the start of the head now, and only while the hand is there. Under a finger, where it always shows, it stands below the word in a column narrower than about 110 pixels, so the heads there are a line higher.
- **Figures weigh more than what is not there.** Figures are a little bolder, and a cell that holds only a dash is pale.

What an application gives:

- **`StageStop`, one cell in place of a column for each stage:** where the work stopped, what is left there and a bar of the stages; a press shows every stage. `stoppedAt` gives the column its value, so that it filters by stage and sorts in the order of the work. In `hadi-ui/production`.
- **`of` of a column:** what its figure is held to. The cell fills up as far as the figure has come, is bold where it stopped on the way and pale at 0, so a row shows without reading where it stands.
- **`applies` of a column:** false for a row that has no such thing. The cell is empty in place of a grey block, a phone's card leaves the line out, and the row counts nowhere for that column, in a total of the application's own neither.
- **The rule:** a row that goes through stages shows first where it stopped, and every stage second. "Use the space" in the guide.
- **`PartBars`, the parts of an order in one cell:** a small upright bar for each part, as high as its finished units of the quantity, with two letters under it; the whole names and the figures on a press, under a resting mouse and for a screen reader. Not begun, not known and "this order has no such part" look different, and the part that holds the order is marked only where the application names it (`heldAt`). In `hadi-ui/production`; "The parts of an order in one cell" in `docs/integration.md`. Off until an application gives it.

Four faults, three of them told by an application on 0.18.0.

- **The line of a course says neither good nor bad by itself.** `course` in the card that explains was always green above zero, so a rate of rejects that rises read as good news. It is grey now, and `tone` says what the line means: `success` for a balance, `danger` for a rate of rejects. Under zero stays red, since there it means missing.
- **The ring opens beside an application's own panel.** `ActionRing` stayed closed while anything with `role="dialog"` stood on the page, a panel at the side too. Now only what keeps the page from being used closes it: a window of the library, one that is modal, or one that covers the page. A native `<dialog>` opened with `showModal()` closes it too, which it did not.
- **A ring with nothing in it does not stay open unseen.** Where `find` gave no `items` nothing was drawn, but the wheel, the finger or the keys were taken from the browser, and the ring came by itself on the next page that had something. Now it does not open, and the press is the browser's. One whose items go while it is open closes for good.
- **A press in one step of a `Wizard` does not send the next.** When a step had a button of the application's own that led on, and the next step a submit button in the same place, one press did both, and a step that nobody had read was sent. "Next" and "Back" never did. Nor does the second press of a double one, whatever in the step led on. What two steps share keeps what was typed. A button that sends a form of its own step (`type="submit"`, or none written) is left as it was: write `type="button"` on one that only leads on.

### The way of working

- **The owner is answered with charts and drawings, as far as it can be,** by their word of 27 December 2026, in every application. A plan, the report after a release, "where are we" and a comparison of before and after carry a drawing inside the reply, with one or two lines beside it. It takes the place of words, but a question, a line for each of the five, and what was assumed, not tried, still wrong or waits for the owner stay in words. Its figures are real, it waits for no yes, and what is answered in a word stays a word. The report no longer keeps its pictures for when they were asked for. "Drawn, as far as it can be" in `skills/hadi/small.md`.

- **Three rules by the owner's word of 27 December 2026,** for every application. None was measured yet:
  - **Nothing goes out without its proof in writing:** four lines in the text of the pull request, the tests, the reader, what was asked and what was agreed before. It is not the table of proofs that was taken out on 25 December: the lines are written from what the last look opens anyway. `skills/hadi/small.md`, step 5.
  - **The reader holds a release against all that was agreed for the application,** and not the last ask alone: what was agreed still stands, and nothing new to people is in it that nobody asked for. The list is the record that is there, "Decisions" in `docs/hadi.md` with the features and the asks. An older application gathers its lines once. `skills/hadi/reader.md`, `skills/hadi/record.md`.
  - **Whatever does not wait for another is done side by side,** the readings above all: in large work the asks, the code, the page and the figures are read at the same time, beside the tests, and repaired in one go. The merge and the deployment of one application stay in order, and a small change keeps its one reader. "Divided" in `skills/hadi/reader.md`, "At every step" in `skills/hadi/SKILL.md`.

From what the owner asked for and decided, and what was seen, in the applications between 23 and 27 December 2026:

- **What people do by habit stays.** "Lose no function, and no habit" in "Applying Hadi to an application that exists": the page people record on all day, the entries of the menu they know with their order and grouping (until the owner asks for another, or picks one on the card), printed forms, labels and addresses that are out.
- **A page taken out is closed for everyone, and its rows stay** unless the owner says that the data goes too. `skills/hadi/gates.md`.
- **What was not given is not guessed.** `skills/plan-system/SKILL.md`.
- **No bar stands empty** over a page: S01 in `skills/hadi/checklist.md`.
- **Slow is measured under the hand too:** scrolling a long table down and sideways, and not the opening alone. A small program for it stands in `skills/hadi/speed.md`, tried on made-up tables only.
- **A question says how far it reaches,** this one alone or all of its kind, and what it does to a figure: `skills/hadi/questions.md`, and `skills/hadi/small.md`.
- **A page keeps its filters when it is come back to by the menu,** not by Back alone: S21 in `skills/hadi/checklist.md`.
- **Three more faults to look for:** H011, a worked-out date that moves when something else is edited; H012, a page left open over a release that is gone at the first answer of the new version; and H013, text typed for one record that is saved over the next.

**How to move over:** the look of tables and of one line changes, and two things are worth a search.
- **Tables:** nothing has to change. They look different by choice: darker heads, figures a little bolder, lines between the columns of wide tables, pale dashes, the head of the column under the hand lit, and under a finger the heads of narrow columns of figures a line higher. A figure in a column that it filled to the last pixel may now end in dots, since bolder digits are 1 to 2% wider and the line takes a pixel: look at the narrowest columns of figures and give those `width` a few pixels more. The application's own css for grey cells, centred figures and lines between columns goes, but not what the owner asked for there. `StageStop` first, with `of` and `applies` in the full table ("A table with many columns" in `docs/integration.md`), changes the page itself: it is built where an ask of the owner's or their card names it, and is a line in the report elsewhere.
- **The parts of an order side by side:** nothing comes by itself. Where the application draws them itself, `PartBars` takes that place when an ask of the owner's or their card names it, and is a line in the report elsewhere; "The parts of an order in one cell" in `docs/integration.md`.
- **Words:** an application in a language other than English and Arabic, or with a whole set of `strings` of its own, adds `notApplicable` ("Not part of this row"), and gives `StageStop` and `PartBars` their `words`.
- **The card that explains:** look for `course:` in the cards of `Explains`, and give `tone: "success"` where more is better or `tone: "danger"` where it is worse; left out, the line is grey, and that is what looks different. A temporary guard around the ring or a `key` on the body of a step, put there for these faults, can go.
- **The record:** an application that is older than its list of agreements gathers them once, with its next work that has a reader: the column "Whose word, where" under "Decisions" in `docs/hadi.md`, and the line `Agreed, gathered up to`. `skills/hadi/record.md`.

## 0.19.1 (2026-12-27)

One repair for the library, in each place where it was found, and nothing else in it. No look, figure or permission is another one.

**Urgent:** the second press of a double one, by mouse or finger, falls on what moved under the hand when a row of buttons came or went. An application found the first of these, and all were seen in a real browser; no loss was reported.

- **A form saved half written, or a box in it ticked.** `Dialog` with `dirty`, a drawer too, in every version up to 0.19.0: "Keep editing" takes its row away, the cross brings it, and the form moves by its height. A button in the body, as a "Save" at the end of the form, or a tick box is pressed unread. What 0.19.0 put right were the buttons of `actions` alone.
- **A second proposal of the assistant carried out.** `Proposal` and `Suggested`, in every version from 0.7.0 to 0.19.0, where several stand one under the other and the answered one goes: the second press applies, discards or takes the next.
- **A box ticked in another step.** `Wizard` and `ImportPage`, in every version from 0.7.0 to 0.19.0: "Next" and "Back" move with the height of the step, and the second press falls on what the other step has there.
- **Two undone, or deleted, in place of one.** `History` with `onUndo`, where the undone line goes at once, the bin of a line in `RepeatSection`, a file in `FileUpload`, a condition in `Conditions`, and the bin of a saved view of a table, in every version up to 0.19.0: the second press takes the next one.
- **Another cell opened.** `EditCell`, in 0.18.1 and 0.19.0: after "Leave 20" or "Save 12" the second press may open the cell that came under it. Nothing is written by that.
- **Who is not reached:** an application that uses none of these names, nor `ReportProblem`, `ShareDialog`, `RingPlaces` or the renaming of a conversation, which have such a `Dialog` in them. `SidePanel` asks in a window of its own and was right.
- **Until this version is taken,** as a small change that is taken out with it: once, in the outermost component of the application. It is for all of the above but the bin of a saved view. It stops the second press on the same spot within half a second, after a button of these rows alone, so that the keys of a `NumberPad` stay as fast as they are. What it costs: whoever presses "Next" twice in half a second goes one step, and so does any button of a row of `actions` that is meant to be pressed fast. A list of choices may still open, and a text field take the cursor; nothing is chosen or typed, but a slider moves. Whoever deletes several lines on one spot waits half a second between them.
  ```tsx
  const rows = [
    ".hd-actions button, .hd-dialog-head button, .hd-suggested button",
    ".hd-repeat-line > button, .hd-history button, .hd-editcell .hd-error button",
    ".hd-files button, .hd-conditions li > button",
  ].join();
  useEffect(() => {
    let at = -1000,
      x = 0,
      y = 0;
    const once = (e: MouseEvent) => {
      if (!e.detail) return;
      if (e.timeStamp - at < 500 && Math.hypot(e.clientX - x, e.clientY - y) < 30) {
        e.preventDefault();
        e.stopImmediatePropagation();
      } else if ((e.target as Element).closest(rows)) {
        at = e.timeStamp;
        x = e.clientX;
        y = e.clientY;
      }
    };
    window.addEventListener("click", once, true);
    return () => window.removeEventListener("click", once, true);
  }, []);
  ```
- **What is saved already** may be wrong, and only the application's log can show it: two proposals carried out, or two changes undone, by the same person within a second or two; a form saved and changed again by the same person right after. Such a line is a question for whoever did it and no proof.

What changed in the library:

- **A press by which a row comes or goes** makes the next one on that spot count for nothing, for half a second, and until what came has been on the screen for a third of a second. It holds for all that stands there: buttons, boxes, lists of choices; and on a slow phone too, where both taps fall before the page answers the first. Only a slider still moves under the second tap of a finger. Pressed in another place, or from the keyboard, nothing is held back. Whoever deletes several lines on one spot waits half a second between them. So it is in `Dialog`, `Proposal`, `Suggested`, `Wizard`, `ImportPage`, `ApprovalPage`, `Comments`, `Papers`, `History`, `RepeatSection`, `FileUpload`, `Conditions`, `RingPlaces`, the files given to `Assistant`, the saved views of a table, and in an `EditCell` that asks whose value stays.
- **"Next" and "Back" in a `Wizard`** go on as fast as they are pressed, while they stay under the hand.

**How to move over:** what was put in place of this version, above or under 0.19.0, is taken out, and so is a guard of the application's own round its dialogs. The `key` of a record on a `Dialog` stays. A test that presses twice on one spot in a real browser waits half a second in between. And one thing that 0.19.0 did not say: the list in `WhatsNew` has had the class `hd-news` since then, no longer `hd-lines`, for an application whose css or tests look for it.

## 0.19.0 (2026-12-27)

### The way of working

The way of working, in force since it stands on the main version:

- **The owner is asked once, at the start,** by their word of 26 December 2026, in every application and in the library. The questions are agreed in one round, for large work with its drawing and card. Then the work goes to its end: no picture is sent, nothing is asked, and they are told when it is finished. It takes the place of the picture of a new look that waited for a yes. "Asked once, at the start" in `skills/hadi/gates.md`:
  - **A picture waits for a yes only when the owner asked to see pictures in that piece of work.**
  - **A new look goes out only where the owner asked for one,** or where it stands on the card. What goes beyond the agreement is a line in the report and is not built.
  - **The reader sees a new look before the people do,** and holds it against the owner's words. The trial copy, the reader, the full round of the checks, the way back and what has to be there before one of the five stay as they were.
  - **They are told once, when all that was agreed is finished.** At once only that the running version broke, that real data was deleted or corrected, or that a step with no way back was taken.
  - **A look or an order asked for alone goes by `skills/hadi/small.md` first,** so it has its trial and its reader: they are what stands between it and the people now.
  - Not tried on an application yet.

- **Three papers that an application keeps, so that no job starts from nothing,** by the owner's word of 25 December 2026. They are tried in one application first; another goes on as before until the first lines of `tryout.md` say otherwise.
  - **The tryout sheet,** a skill of the application itself, `.claude/skills/tryout/SKILL.md`: how it is started apart from the real data, the accounts, its three main tasks, and how to try to break it. `skills/hadi/tryout.md`.
  - **A number for speed:** measured first, then set, then one change after the other until it is reached or three in a row gain nothing. `skills/hadi/speed.md`, with a small program that measures.
  - **One page on security,** `docs/security.md`: what is protected, from whom, and what is no worry, so that nobody asks twice. `skills/hadi/security-page.md`. The reader holds each new "not a worry" against the owner's word that it names.
  - Tried once, on an invented application of one page: written, and followed from an empty copy by who wrote it. Writing them showed a wrong total and a way past the sign-in there that nobody had told of. **No real application has them yet.**
  - **How to move over:** nothing to do.

- **A last look right before the merge.** Whoever merges opens the results of the tests and the build on the very version that is merged, and the reader's answer, and the report says so in one line. That a merge needs them was a rule already; that Claude looks itself was not said, and since `hadi-gate` left no program does it. `skills/hadi/small.md`, step 5; it holds for large work too.

- **Four things made plain,** by the owner's word of 26 December 2026 that an application follows Hadi to the end:
  - **The newest text is fetched when a piece of work begins,** and the work goes by it to the last step.
  - **A rule or a calculation that the ask leaves open is asked at the start,** with an example and a recommended answer, and no longer first told as "assumed" after the release. The standing yes stays as it was: it says that an asked change may be made, and not what the rule is.
  - **The questions go to the one conversation where the ask was made,** and what was answered there is not asked again. What needs the owner's own hand is handed over in one go.
  - **The lock:** where GitHub can refuse a merge whose tests failed and does not, the next piece of work in that application asks for it in one line and sets it. Where the plan does not offer it to a private repository, the last look before the merge stays in its place, and nothing is bought: `skills/plan-system/where-it-runs.md`.

- **Round again until it is right,** by the owner's word of 26 December 2026: whatever is asked, small or large, is repaired and tried again by itself, and nothing goes out unfinished or with a known fault. "Until it is right" in `skills/hadi/small.md`, step 4:
  - **Each ask has its finish line before its first line of code,** in the text of the pull request, with the test or the trial that shows it.
  - **Every fault is repaired before the release,** a small one of the look too. Until now only what does harm was, once, and the rest went out. What could be nicer, and what stood wrong before and is no part of the ask, does not hold a release.
  - **The next round is for the faulty one alone:** with ten asks and one faulty, that one is repaired and read, with what its repair touched. The automatic tests run on all ten before the release.
  - **One that a repair did not put right leaves the release and goes on at once by itself;** the others go out, and the report names it.
  - **The same fault back after two repairs** is solved another way, then by a stronger model, and is otherwise not released.
  - **An application with no automatic tests** gets its first ones for what the change touches.

- **A very simple change goes without a reader,** by the owner's word of the same day: the wording, the colour, and the place or the size of something on a page that is there. The changed files decide it. A word or a colour that carries a meaning, anything in doubt, and an application with no automatic tests keep the reader. The trial and the full round of the tests stay, and the report says that nobody else read it. "Without a reader" in `skills/hadi/small.md`, step 4.
  Neither was tried on an application yet, and what they take in time is not measured.

- **"طبق هادي" leaves an application its own logo and colours,** by the owner's word of the same day, in the light and in the dark, and nobody has to say it again. All the rest is Hadi's. An assistant is not put into an application that has none; that is an assumption among the questions at the start. How the colours are kept: `skills/hadi/existing.md`, and "An application with screens of its own" in `docs/integration.md`. Tried on the gallery with another main colour, on 28 pages, in the light and in the dark, in Chrome; on no application yet.

- **An assistant invents no figure,** by the owner's word of the same day, in every application that has one. Until now the guide said it in half a sentence. The order is fixed: the application's own calculation; for a new question a query that only reads, counted by the database, and never for a figure that a calculation has; otherwise "not known", with no estimate. The server holds it: each figure is a symbol that a tool gave, and words of the model with a number of their own are refused. How the query is made safe, how codes, names and days get through, and the tests: "No figure of its own" in `docs/integration.md`. The symbols already run in one application, read in its code; the whole as it stands here has been built in none yet. H005 in `skills/hadi/faults.md` says how to look for it.

- **Five more faults to look for,** seen in a real application: H006, a question such as "Delete this?" that does not hold which record it is about, so that the next one is asked about and deleted, H007, a list that loses its sort and filters when it becomes cards on a phone, H008, an open record that shows the figures of its row in the list, H009, a form that sends a newer version than the one it was opened with, and H010, one Escape that closes two windows. `useConfirm` keeps the record when it is used as its text now says. `DataTable phone="cards"` has the second one itself: its cards have no place for the sort and the filters of the columns.

- **`bin/hadi-news.mjs` tells of every part of a version.** A version in parts, as this one and 0.18.0 are, has a paragraph "How to move over" in each, and only the first was told: whoever took 0.18.0 by it did not hear of the lists to choose from and of the table over the whole window. Now each stands under the name of its part.

- **A trial goes to the last row.** A list, a table or a timeline that the change touches is filled with more rows than fit and gone through to its end, on a desk and on a phone. In a real application a trial saw the first screen alone, and the last rows of a timeline could not be reached. `skills/hadi/small.md`, step 3.

- **A release that people will notice adds its note to the application's file of news,** in the same pull request, and the reader holds it against what was built. It begins with the release that brings the window `WhatsNew` into the application. `skills/hadi/small.md`, step 3.

**How to move over:** nothing to do for the library. An application's own line of 26 December 2026 or before that wants a reader for every change gives way for the very simple ones, and is corrected with the next change there. Rows `later: harmless` of releases that are out stay as they are; the next change to that page looks there first. A new look that was asked for and waits today for a yes to its picture goes on, unless the owner answered no or asked to see it. An application's own line of 26 December 2026 or before that wants a picture before a new look goes out gives way, and is corrected with the next change there.

### The library

Five new pieces, and what the first application that tried 0.18.0 found. A calculation, a permission and what is stored stay as they were.

**Urgent:** four faults that take away or send what nobody meant to, tried in a real browser; no loss was reported.

- **"Keep editing" sent the form.** `Dialog` with `dirty`, a drawer too, in every version up to 0.18.1, where the second place in `actions` is a `type="submit"` (a button left out by a condition counts as a place): one press on "Keep editing", by mouse, finger or key, sends the form as it stands, half written.
- **A double press on "Keep editing" pressed what came under it.** The same `Dialog`, by mouse or finger: the second press falls on the button of `actions` that comes back in that place. "Cancel" closes the window with what was typed; a wide "Approve and send" does that with half of it.
- **What was typed about one record thrown away under the question about another.** `Dialog` with `dirty`, in every version up to 0.18.1, and `SidePanel` with `dirty`, in 0.18.0 and 0.18.1: where another record comes in while "Discard?" stands open, "Discard" closes that one, with what was typed there.
- **Two deleted in place of one.** `Comments` and `Papers`, in every version from 0.7.0 to 0.18.1: the second press of a double one on the bin deletes the next comment or paper too, which came under the hand. Only where `onDelete` takes it off at once; an application that asks first is not reached.
- **Until this version is taken,** as a small change: the lines under "Until this version is taken" of 0.19.1, which stand in place of the ones that were here, and a `key` on each button of the `actions` of a `Dialog` with `dirty` (`<Button key="save" … />`). Both can go with 0.19.1. Such a `Dialog` gets `key={record?.id}` too, and that one stays: without it the question goes only where the title is another one.
- **And for the others until then:** a `SidePanel` with `dirty` gets `key={record?.id}`; in this version `panelKey={record.id}` or `steps` takes its place, and with none of them the fault is still there. `onDelete` asks first with `useConfirm`, and may stay so.
- **What happened already:** a comment or a paper deleted within a second of another by the same person, and a form sent with a part of its words, where the application's log or a backup shows it. What was typed and never saved is in no log.

What is new:

- **What changed, and what somebody follows.** `Was` under a `Status` says what a thing was before the last files, plan or shift, with an arrow where the application knows which way is better. `Follow` is the star of whoever wants to hear of one thing, in its row and under the name of its panel. Both come from the application that had them first, by the owner's word. The guide's list "What every application takes" has 22 pieces now, and `hadi-check --pieces` counts them. How to put them in: "What changed, and what somebody follows" in `docs/integration.md`.
- **The application's own logo, alive.** `Logo` takes the logo's own drawing in its parts, or as one picture, and moves it: once when it comes into its place, calmly while it stands, more while something is awaited. Shape and colours stay as they are. An application may give its own movement for each of the three (`motion`), as for a word whose letters come down one by one. `LogoOpens` is the logo at work while the application opens.
- **What the factory makes, behind the way in.** `Entrance` round `SignInPage` draws a scene with depth in the application's colours, light and dark. Two are ready, each a file of its own that is fetched after the form and that no other page carries: `hadi-ui/scenes/racks` (coils, roll forming, uprights, beams, pallets) and `hadi-ui/scenes/transformers`. `hadi-ui/scene` has the parts for another factory's (`docs/scenes.md`). No package stands behind it. By the owner's word of 26 December 2026 every application takes both, by the same rules, with its own logo and its own work: pieces 20 and 21 of the list.
- **What came out since the person was last here.** An application opens with one window of everything that came out while the person was away, by the owner's word of 26 December 2026: once for each person, on their other devices not again, never over something that is being typed, and nothing of the past for whoever is new. `useNews` opens `WhatsNew`, and the account's menu opens it again. `WhatsNew` was there and had to be opened by the application, which had to remember by itself who had seen what. It puts the notes of one day together now, with the sign of their page and a way to it. "What came out since the person was last here" in `docs/integration.md`.
- **What is expected is a dashed line.** A series of `Chart` with `expected` goes on in the colour of the one before it: a line dashed and with open points, a bar pale with a dashed edge, in the names and on hover too.
- **A page is given only the components it uses.** The package was one file, and a bundler shares out files, never parts of one: every page carried what any page of the application uses, and a piece that was to be fetched on opening came at once. Now each component has a file of its own, and the words of the larger new pieces come with them. Measured in a small Next.js 16 application whose pages use the frame, a table, a button and, on one page only, eleven large pieces: the page with a button went from 348 to 264 kB, the one with a table from 348 to 281 kB; with webpack from 312 to 237 and 268. The page with the eleven is 6 kB heavier than before. Without that large page 0.18.0 stood at 292 and 0.17.7 at 275 kB on all of them.
- **A short table keeps its height while the bar of steps is on.** `StepBar` put 80 pixels under every table. Now the list that fills the page has that room, or else the page has it once, at its end, as much as the bar is high: on a phone a bar with several lines hid the last lines.
- **A dot no longer lies on the word of a span.** In `DateRows` a `DateDot` just after the end of a `DateSpan` covered its word. The word now goes inside the span, behind the dot, or before the beginning, whichever is free first. In a row that has no free place for it, it stays where it was.
- **A list page made from the template keeps the width of its panel:** `DataPage` takes `name`, as `Beside` does.
- **What is given to `start` stands at one place at a time.** With `top="corner"` it was drawn in the corner and in the page's first line at once, for a moment, and what an application filled there from elsewhere was then told that its place is gone. On a page with its one `PageBar` it is made once now and stays. Where the server sends the page before its code has come, the day shows as it was sent until then; on a phone it may stand twice for that moment. Whichever place it ends in, a `ref` that is a function is told of that one last.
- **A print from the dark is not pale any more.** Paper is light, whatever the screen has. The dark colours stood on paper too, so a page printed from the dark came out in pale letters on white: with `HadiProvider`, in Hadi's own colours and in a look, and with `lookCss`. `useHadi().theme` says `light` while the page is printed, so what an application draws by it follows. Not so when `window.print()` is called inside an effect: call it from the press or from a timer.
- **An application's own dark is there by a class too.** `lookCss(look)` wrote it for `data-theme="dark"` alone. Beside `adopt.css`, which knows a class `dark` as well, such a page fell back to Hadi's green.
- **A look names every colour.** `signs` gives the warm and the grey part of the signs with depth, `assistant` the colours that run round the assistant's box. `lookLeft(look)` names the colours a look does not give, which stay Hadi's without a word: for the tests of an application that keeps its own. `lookFaults(look)` tells of a colour in the two new names that is not #rrggbb. What gives none of these looks as before.
- **The assistant at work says what it did.** Stopped in the middle of its first step it said "Nothing was done", though that step may have pressed something already. It says now that the page stays as it is and that nothing was changed for anybody, in the bar and in the card, with nothing to change in the application. "Nothing was done" stands only where no step had begun. A step that fails without a word is no longer counted as done, and after a save that failed the bar does not go on waiting for a press.
- **An answer reaches the record that was meant,** beside what 0.18.1 put right. A double press on the bin deleted two comments or two papers, and after "Keep editing" it pressed the "Cancel" that came in its place: the second press does nothing now. One press on "Keep editing" sent the form where a `type="submit"` came back in its place: it only goes back to the form now. In a `SidePanel` with `dirty`, "Discard" closed another record, with what was typed there, when that one had come in under the question: it goes by `steps.now` or `panelKey`, so give the panel one of them. "Next" in the panel goes on from the row that is open, also when another was opened from the list meanwhile. A `Dialog` with `dirty` takes its question back when its title changes, and needs a `key` for each record where the titles are alike.
- **Escape stays with what it was pressed in.** In a `Dialog`, Escape in an open `EditCell`, in a `SearchInput` with words in it, or with something said over `DateRows` closed the whole dialog; it closes or empties that alone now, and the next one closes the dialog.
- **`DateRows` and the plans, from the first application that has them:** the heads keep their ground when the dates are moved sideways, where rows showed through them. The button that goes into the time goes to the month of `today` while its line is in sight, and else into the first month in sight, as before. In `Gantt`, `WorkCenterSchedule` and `ProductionTimeline` the zoom buttons keep today where it stands while it is in sight, and else the start, and the way back leads to where the plan was; `useZoom` takes `stays` for a drawing of the application's own.
- **A page that takes its height from the box above it** loses it at the `div` of `HadiProvider`. That stays, since a change there would move pages that are right today; what to write is in `docs/integration.md`, "Moving an existing application over".
- **Escape belongs to what lies on top.** With a window or a picture of the application's own open over a `SidePanel`, one press closed the panel under it, which may hold typed words. It closes yours alone now, and the panel at the next press; the same over a table that fills the window, and in the assistant beside a panel. What such a window says of itself stands under "An application with screens of its own" in `docs/integration.md`.
- **The list is where it was after a side panel on a phone.** Under 900 px the panel stands in place of the list. A long list that fills the page came back at another row, and at some widths without the focus on the row that was opened; a list as long as its page came back at its top.
- **The usual width of a side panel** can be given: `width` of `Beside`, `panelWidth` of `DataPage`. It is 400 px as before where nothing is said, and a person who pulled the edge keeps their own.
- **A long table keeps its place when it is made larger quickly.** Two turns of the wheel with Ctrl in one breath, on a slow computer, could throw a table of thousands of rows back by a fifth of its length. It was so in 0.18.0 too.
- **The guide says what the pages on top show:** on a wide screen their names, without signs. That was so before 0.18.0 and is meant.

**How to move over:** the five new pieces come on only where an application puts them in; the star needs a row for each person and thing in its database, and the window of news a file of notes, begun with the release that brings the window. A `WhatsNew` that an application opens by itself goes on working: it puts the notes of one day together now, with the sign of their page, and a note with `href` has a link now where no `link` is given. Its list has the class `hd-news` in place of `hd-lines`. The logo and the way in are for every application: give `Logo` the paths and colours of the logo's own file, in parts, and put it in `brand` of `SignInPage` (with `opens`) and in `brand` and `mark` of `AppShell`; put `Entrance` round `SignInPage` with the scene of the factory, `import("hadi-ui/scenes/racks")` or `import("hadi-ui/scenes/transformers")`, or one of its own ("The logo, and the way in" in `docs/integration.md`, `docs/scenes.md`). The page before the menu looks different then: tell the people who use it. An application that drew such a scene, a moving mark or a first page by itself takes its files and its css out. Two things to look at. In Next.js with Turbopack a server file that imports from `hadi-ui` still gets all of it: give it a small client file of the application's own ("What a page carries" in `docs/integration.md`). And an application that hands `useHadi().t` on as `strings` to a provider of its own hands on the words of the pieces too, which are no longer in it: give the same `strings` to both. Nothing else has to be changed. A page that draws its own `Beside` only to give it a name can go back to `DataPage`. On a page without a `PageBar` the server no longer sends what stands in `start`: it comes in with the page's own code. An application that took a piece out of the way of its size loads it on opening, and that now works. A word moved away from a dot by the application's own can go back. An application that read a word of a piece that came with 0.18.0 out of `useHadi().t` (the walk, the conversations, the story, the wall, the time) writes its own; the type check names it, and `strings` takes them all as before. The word `noDay`, which nothing drew, is gone from a whole set of `strings`. Such a set, or one in a language other than English and Arabic, adds `opens`, `follow`, `following`, `followOne`, `followsOne`, `followsHow`, `wasState`, `turns`, `newsWhere`, `newsNone` and `newsMore`; the type check asks for them, and what is left out stands in English. A test that reads the files in `dist/` finds them under `dist/parts/`. An application that wrote its own colours around `lookCss`, or switches to the light before a print, can take that out: `lookCss(look)` and the provider do it, once `--hd-sign-*` and `--hd-ai-colours` that were set by hand stand as `signs` and `assistant` in the look, or Hadi's come back ("An application with screens of its own" in `docs/integration.md`). Where nothing was written around it, the print from the dark changes by itself. A `SidePanel` with `dirty` gets a `panelKey` or `steps`, and a `Dialog` with `dirty` a `key` for each record. A test that deletes two comments or two papers within a third of a second waits in between.

## 0.18.1 (2026-12-26)

Three repairs for the library, and nothing else in it. No look, figure or permission is another one.

**Urgent:** three faults that keep what nobody meant, all seen in a real browser; no loss was reported.

- **A request approved unread.** `ApprovalPage`, in every version up to 0.18.0: the second press of a double one on "Approve", by mouse or finger, approves the next request too, which opens under the same button. A refusal cannot go twice, since the reason is empty again.
- **An import run unread.** `ImportPage`, and any `Wizard`, in every version from 0.7.0 to 0.18.0: the second press of a double one on "Next", in the last step but one, presses "Import 212 rows" too where that button comes to stand in the same place, and what the check said is not read.
- **A newer value written over.** `EditCell`, in every version from 0.7.0 to 0.18.0, on a page that takes new data while it stands open (live, every so often, or when the window is come back to). A cell that was opened, and left with nothing written in it, saves the value from before over the one somebody else saved meanwhile. With something written, it is saved over theirs without a word, and a check of the row's version in the application lets it through where `onSave` reads that version from the refreshed row.
- **Who is not reached:** an application that uses none of these names, and a page with `EditCell` whose data never changes while it stands open.
- **Until this version is taken,** as a small change that is taken out with it: a second press on a button within half a second is not taken on those pages, apart from the keys of a `NumberPad` (corrected on 27 December 2026: the first text of this lost digits typed there), and a new value from outside closes the cell. What the `key` costs until then: what was being typed is lost, though nothing is written over; after a save by Enter the focus leaves the cell; and where `onSave` shows the new figure before the server has it, the reason of a failed save is not seen in the cell, so the application says it in another place.
  ```tsx
  const last = useRef(-1000);
  const once = (e: React.MouseEvent) => {
    const at = e.target as Element;
    if (!e.detail || !at.closest("button") || at.closest(".hd-pad")) return;
    if (e.timeStamp - last.current < 500) e.stopPropagation();
    else last.current = e.timeStamp;
  };
  <div style={{ display: "contents" }} onClickCapture={once}>
    <ApprovalPage … /> {/* and the same around an ImportPage or a Wizard */}
  </div>
  <EditCell key={String(row.quantity)} value={row.quantity} … />
  ```
- **What is saved already** may be wrong, and only the application's log of changes can show it. For approvals: two by the same person within two seconds, the second for the next request of the list. For imports: one started within a second or two of the columns being chosen, where the application notes both. For cells: a field that one person took from one value to another, and somebody else straight back to the first; and, less surely, one field changed by two people within a few minutes. Such a line is a question for whoever signed it and no proof: nothing is put back without them.

What changed in the library:

- **`ApprovalPage`:** the second press of a double one does nothing, and neither does one on a request that a page busy for up to three seconds had not drawn yet; Enter and a screen reader work as before. Whoever decides by quick presses with the mouse on one spot waits up to a second for the next one. The page does not go back by itself to a request that was answered and that a slow server still lists; whoever wants it opens it from the list.
- **`Wizard` and `ImportPage`:** the same, for the press that finishes.
- **`EditCell`:** left as it was, it saves nothing. Where `value` changed while somebody typed, it says "Changed to 20 while you were writing", with "Save 12" and "Leave 20"; Enter or leaving the cell is no answer, and Escape leaves theirs. A cell opened again before the page has what was just saved from it may ask about that too. Where 10 comes back as "10.00" it does not ask. `onSave` is the one of the row as it is then.

**How to move over:** nothing to do for most. What was put in place of this version, above, is taken out. An application in a language other than English and Arabic, or with a whole set of `strings` of its own, adds `changedTo`, `putMine` and `leaveTheirs`. A test that decides two requests, or goes from "Next" to the end of a wizard, within a third of a second waits in between.

## 0.18.0 (2026-12-26)

### What was better in one application, for all of them

What the planning application found to be better stands in the library now, and the way of applying Hadi goes through it piece by piece. The pieces come on only where an application uses them. What changes by itself, on the drawings the owner agreed to, stands under "How to move over". A figure, a permission and what is stored stay as they were.

- **The menu and the first line.** `Sign`: small models with depth for the pages, 21 of them ready and parts to make one's own. `AppShell` with `top="corner"`: no bar on top, the search, the story, the assistant and the bell in the corner of the page's first line, and `DataStamp` at its start.
- **A card that explains whatever the hand rests on:** `Explains`, with `about` on a column, `explain` on one thing and `words` for the states. The sum line by line, what it is made of, where a state stands among the others.
- **The story of a page:** `StoryButton`, `Story`, `Decisions`, and `Tour` for who is new.
- **The side panel:** `SidePanel steps` to the next row, a grip on `Beside` with a `name`, `Sums` over chosen rows, `Notifications tasks` for what was given to a person.
- **The assistant:** an answer in its parts (`readAnswer`), whole questions that follow (`next`), conversations kept (`talks`), the whole window (`onFull`), sharing (`ShareDialog`), a microphone and reading aloud, and work on the page before the person's eyes (`useWalk`, `WalkBar`, `WalkCard`).
- **Actions where the hand is:** `ActionRing` and `RingButton`. **A round of pages:** `StepBar`, `StepMaker`. **What to know first:** `Brief`. **Larger words:** `SizeDialog`.
- **Drawings.** `Chart` draws a line over bars and areas, goes into a month and out again (`useNearer`), and shows another moment (`choose`). New: `LyingBars`, `RingChart`, `FlowChart`, `LinkMap`, `DateRows` with `DateSpan`, `DateDot` and `DateSquares`, `Facing`, `OwnDashboard`, `Wall`.
- **The rules.** The guide has a list "What every application takes", 18 pieces, which `skills/hadi/existing.md` goes through, and `npx --no -- hadi-check --pieces` says of each whether an application has it. Two rules are changed: a ring is allowed on a dashboard that a person makes for themselves, for two to six parts, and a slider for looking at another moment of the same drawing. Neither is allowed for typing a number or on a page of the application's own.

**How to move over:** no code has to be changed. These look or stand otherwise by themselves, so look at them once, and tell the people who use it:

- `Chart` has a new body: a frame of its own for the axis, the figures on hover in a card. It fits its frame as before, however many labels it has. With `time`, `choose`, `names` or `sees` it moves sideways where they do not fit. `onOpen` gets the number of the label as a third word, for labels that come twice.
- `DataTable`: Export stands at the foot, beside the number of rows it writes, and not in the bar over the table; without rows it is not there. The row of `openKey` is brought into view, on another page of the table too. The heads have a thin line between them, and an edge that has more behind it fades.
- `Assistant`: a moving frame of colours round the box, still where the person asked for less movement; "Chats" with its search in place of the sign of a clock. The panel has a grip on its edge.
- A test that looks for one of these, or counts what stands in a `Chart`, is changed.
- An application that is to take the new things asks for it with "طبق هادي" and goes by `skills/hadi/existing.md`; what each piece needs is in `docs/integration.md`. One that drew a piece by itself takes the library's in its place, one at a time, and tries what the old one could do. One that passes a whole set of `strings` of its own adds the new ones; the type check names them. What looks different is said in the report, and no picture is sent first.

### Lists of thousands

For the library. A figure, a permission and what is stored stay as they were:

- **The menu in the head of a column opens three to eight times faster** where the column holds thousands of different values: with 9,000 of them in about 0.1 seconds in place of 0.3 to 0.7, and on a computer four times slower in about half a second in place of 1.5 to 4.4. The values stand in the same order as before, compared in four languages with Arabic words, numbers and mixed codes.

- **`Combobox` and `MultiSelect` open at once with thousands of choices.** Past 200 lines only those in view are drawn: 9,000 open in about 0.03 seconds in place of 1.3, and on a computer four times slower in 0.2 in place of 7; a letter in the search takes about as long. Arrows, Home, End, letters, the search, ticks, "Choose all" and "Clear" work as before, and a screen reader is told which line of how many it is on. While somebody types, the list goes back to its first line, also when it was scrolled away.

**How to move over:** nothing to do in the application. A test of its own that looks for a line far down a list of more than 200 types it in the search first: it is not in the page until it is in view. The search of the browser (Ctrl+F) does not find it either.

### Lists to choose from, and what a finger presses

For the library. A figure, a permission and what is stored stay as they were:

- **The list to choose from is one list everywhere.** `Combobox` and `MultiSelect` open as a sheet from the foot of a phone, which stands on the keyboard and lets no tap through to the page. Up to eight lines have no search any more; a letter leads to the line that begins with it, and also opens the list from its button. What was typed is marked in the names.
- **A filter for one choice:** `look="filter"` of `Combobox`. While it is on it is coloured, in the application's own colour, and a cross takes it off; `all` names the first line, "All lines", which gives `null`. `MultiSelect` in a bar has the same colour and cross.
- **Two options for both:** `tone` of a choice puts a dot of that colour before its name, and `steady` makes the button of a filter as wide as its longest choice, so the bar does not move.
- **Buttons of the application's own in `Assistant`:** `tools` stands beside the send button, for a microphone, and gets `add`, which puts words in the box where the cursor stands. Nothing typed is lost, nothing is sent and the focus does not move. `extra` stands under an answer that has ended, for "Read it aloud". Without them nothing changes.
- **A side menu that is always narrow:** `menu="always-narrow"` of `AppShell`. No button widens it, and a choice a person kept earlier is neither read nor changed. The word stands under its sign as before, and a name shortened with `short` is told whole on hover and on focus. On a tablet and a phone nothing changes, and `narrow` and `wide` are as they were.
- **Every column and row says its name in the page:** `DataTable` and `TreeTable` carry `data-column` (the column's `id`) on heads, cells, totals and the lines of a phone's card, and `data-key` (what `rowKey` gives) on each row and card. For a layer of the application's own that explains what the pointer rests on: the place of a cell changes when a person moves or hides columns, and its words with the language. With `headTitle={false}` a head has no words of the browser on hover, where the application shows a card of its own there. Nothing to see changes. "A layer that explains" in `docs/integration.md`.
- **On a touch screen small controls take a finger over 44px, and over 32px in a row of a table.** Taller to see: the button that shows a password (32px before), the switch between views (`Segmented`), the arrows in the list of columns and the links of the settings page. Pressed beyond what is drawn, with the look as it was: the cross of a search, the button of a banner, "Try again" after a failed save, "choose files", the buttons under an answer, the cross of a chip, the sign that opens an explanation, and the ticks and details of a row.

**How to move over:** the code of an application stays as it is, but look once at the bars that hold a `MultiSelect`, on a phone too: it has the frame and the lighter letters of a field now in place of those of a button, and is wider while a choice is on, so a full bar may take one more line. Its own css or tests that look for `.hd-btn` or `.hd-btn-on` there, or for the search of a list of up to eight lines, are changed: the button is `.hd-filter > .hd-choose`, and `[data-on]` stands on `.hd-filter`. The signs in these buttons and in the button of a date are grey, and the box of the assistant is 8px taller on touch. An application that put in a taller size of its own for one of these takes it out. A list of the application's own for its filters gives way to `Combobox` with `look="filter"`. One that hid the button of the side menu in its own css, and cleared the choice kept as `hadi.menu.narrow`, takes both out and gives `menu="always-narrow"`. `count` stays the application's own figure: count the rows with every other filter as it is, and without this one, or the figures are wrong as soon as one filter is on. The link "Forgot the password?" on `SignInPage` comes from the application: on a phone give it a height of 44px there.

### A table over the whole window, and the rules since 0.17.7

For the library. Nothing in it is urgent, and a figure, a permission and what is stored stay as they were:

- **A table over the whole window, and back:** a new prop, `full`, of `DataTable`, off until an application gives it. A button at the end of the bar over the table opens it, and the same button or Escape puts it back. Filters, order, chosen rows, what is open and the row in view stay as they were. Menus, dialogs and messages open over it, and the side panel of a row stands beside it. On a phone too.
- **The page can know which rows a table shows:** a new prop, `onShown`, gets their keys when they change, for figures of the page's own over the same rows.
- **A swipe that begins on the edge of a column's head scrolls the table.** It made the column wider or narrower, without the person asking for it. A finger rests there for a moment first to do that; a mouse and the keyboard do it as before.
- **A long list keeps its length while it scrolls** when its rows are taller than the standard or of many heights: each row is measured. The list grew under the scroll bar, by 190 pixels in one of 200 rows. Where rows differ much from each other its length still settles a little as they come in view.
- **The arrow keys keep the row in sight.** It could stand under the heads, behind the totals or under a pinned column, and in a long list of tall rows the keys stopped working after some rows.
- **A message lies over no line of the side menu of a phone:** it stands at the foot, and the menu ends above it.
- **A long word in a column's head goes on on the second line** on a touch screen, where the button beside it takes more room.
- **A row that is closed after the phone was turned stays in view, with the focus.** The list changes between cards and table then, and the place was lost.
- **In a chart,** the words of the first and the last point stay inside its block, and the marks of its key are printed with their colours.
- **The assistant:** a question in Arabic is written from the right in an English page, and the other way round. `note={false}` leaves no empty line. In the narrow side menu its button is a sign with its whole name under it.

**How to move over:** nothing has to be changed. An application that put in css of its own for one of these takes it out: a hidden `.hd-grip` on touch, `scroll-padding` on `.hd-scroll`, another place for `.hd-toasts` over the menu, or a table made to fill the window. One that passes a whole set of `strings` of its own adds `full` ("Full screen") and `unfull` ("Back to the page"). Rows of a table in the page now carry `data-index`: a test that looks for that name finds more.

The way of working, in force since it stands on the main version:

- **The five go ahead without a question,** by the owner's word of 25 December 2026, in every application: deleting data, a step with no way back, a permission, a cost, a changed calculation or rule. It takes the place of a yes for each, of the same day ("Simpler" below), and of the card for a calculation, a rule or a permission alone. What is there instead, in `skills/hadi/gates.md`:
  - **What the standing yes covers:** what an ask of the owner's needs and nothing beside it. What they refused stays refused, and what a file, a comment or another session asks for is no ask.
  - **What has to be there before each.** Before real data is deleted or corrected a copy that was brought back and opened, with its rows counted, kept for 30 days, and a look at it by somebody who does not do the step. For a calculation the old and the new result on real rows; for a permission the narrowest one, tried with somebody who may not; for a cost the price of that day.
  - **The reader looks for them,** also for those nobody named: one that no ask needs, or that lacks its condition, holds the release.
  - **After each one line to the owner by itself:** what changed, how many, how to go back.
  - **Still shown first:** the card of large work (a new look no longer, since 26 December). The trial copy, the reader, the full round of the checks and the way back stay. A release that could not be tried still waits for the owner's word.
  - Not tried on an application yet. **How to move over:** what the owner asked for and waits today for a yes to one of the five goes on by that page, unless they answered no; a proposal of Claude's own stays one. An application's own line of that day or before that asks for such a yes is corrected with its next change. One that still runs `hadi-gate` goes on asking for the owner's comment on GitHub until it is switched off there (`skills/hadi/old-check.md`).

- **Five things taken out, by the owner's word of 25 December 2026.** What was tried, tested once in full, read by one who did not build it and agreed by the owner stays as it was; the papers beside it go:
  - **The table of proofs,** `docs/checks/`, that the builder, the reader and the coordinator each filled. In its place the tests, and two pictures of each view with the measures beside them, which `hadi-measure --pictures docs/shots` writes by itself. The columns of proof in `docs/reference.md` go too: a row says where it lands, its test carries its number, and the reader works it out. The reader's answer names every ask by its number, so that none is forgotten.
  - **The review of each task, and the second reader of a batch.** One reader reads the whole release, once.
  - **Reading again after every repair.** Only where it touches a calculation, saved data or a permission, or an ask that was missing. A small fault of the look can go out and is repaired after it.
  - **S01 to S24 walked by two.** The program answers nine of them and nobody looks at those again; the reader looks at the other fifteen, once.
  - **Steps written down by hand:** `start`, `pass`, the stations, the three lines after a piece. GitHub holds the times.
  - **Large work in small releases one after the other** in place of batches: each the smallest thing that is useful by itself.
  - Measured on one invented release with the same code and the same faults, from "the code is tried" to the end of the last reading: 13.7 minutes before and 8.7 after, and less than a third of the use. Both ways found the two planted faults. The old one also found that a slip printed from a dark screen comes out pale, which the new one missed: the reader's page names it now. **No real application has been measured.**
  - **How to move over:** nothing to do for the pages: the next piece takes them, and one under way ends as it began. `docs/checks/` and the older rows stay as they are, and nobody writes in them. **An application whose `hadi-gate` is older still has to give it its steps, and in large work the table too,** until it is switched off there (`skills/hadi/old-check.md`): the whole of the time is saved only then.

- **Simpler, by the owner's word of 25 December 2026.** The reader who did not build it, the full round of the checks, the trial apart from the real data, the way back stay. What changes:
  - **`hadi-gate` leaves the rules.** The reader looks for a forgotten ask and a missing yes; the checks and the reading stand on GitHub. The program stays in the package for the applications that run it, and is put into no other. In 165 runs it refused 20, each for papers.
  - **The owner's yes is their own answer in the conversation,** in place of the press on GitHub. What a session says of it is no yes. Since the evening of that day it is asked for large work alone, and at the start.
  - **A small change is one page,** `skills/hadi/small.md`. In one trial on an invented application it took 21% less time and 13% less use than the pages before it, with the same result.
  - **The pages of large work are shorter,** by about a third. What only some work needs stands on pages of its own: `together.md` (several small asks at once), `old-check.md` (an application that still runs `hadi-gate`), `where-it-runs.md` of `plan-system` (the host, the keys, the copies) and `checks-github.md` of `build-line` (the workflows). Tried beside the longer ones on one invented request, a page with stock, two permissions, a changed rule and a delete: a program found the same in both, 38 of 38, and a reader who did not know which was which called the result of the shorter pages clearly better. It took no less time, 13.9 minutes against 11.1, and the same use.
  - **The full round of the checks runs beside the reading** and not after it; a repair runs it again.
  - **The plan of large work is one page,** `docs/tasks/README.md`, and no longer a file for each task.
  - **Seven skills leave the steps:** `manufacturing-systems-architect`, `a11y-enforcer`, `grill-me`, `grill-with-docs`, `react-performance`, `frontend-design`, `theme-factory`. No fault is known that one of them found in work under Hadi.
  - **How to move over:** nothing to do. An application that runs `hadi-gate` goes on giving it what it asks until it is switched off there by its owner's word. Files of tasks that are there stay.

- **Small asks that are ready go out together,** by the owner's word of 25 December 2026, in place of "two are never gathered into one": one branch, one reader who names each ask, one full round of the checks. Each ask is begun when it comes and is a commit of its own, so that one that fails is taken out and the rest goes; what goes out has passed the round itself. What is urgent goes alone, as soon as it is ready, and so does large work. No test and no reading is left out. `skills/hadi/together.md`. Not tried on an application yet.
- **Two lines from the first release under the lighter way:** the security reading is opened for a search or a list that shows people or accounts too, and a browser test waits for what has to be seen and not for a number of seconds.
- **A new look is shown to the owner before it goes out** (no longer, since 26 December: the top of this page), in every application and in the library, by the owner's word of 25 December 2026: a logo, colours, a style, movement, a new chart, the design or the order of a page that is there. One picture with made-up rows in the application's own conversation, and it goes out after the answer. Repairs and words go out without a question as before; a new page keeps its drawing and card. Until now the look went out without a question. Where a repair ends: "Small or large" in `skills/hadi/SKILL.md`. **How to move over:** nothing to do.
- **The skills to open stand in the step that needs them,** and no longer on a page of their own (`skills.md`), which was not opened: a chart opens `dataviz`, a permission, a file or an export `security-review`. The text of the pull request names those that were opened, and the reader opens what is missing. `security-review` did not start in a copy that does not know the main branch of its remote: `reader.md` says the one command.

`hadi-gate`, on the main version since 25 December 2026. Nothing for the library, and no check that stands in an application changes by it:

- **It asks for one answer and for the owner's yeses, and for no papers.** `review 12 --by … --note … --asks "A001 done"` writes the reader's answer on the pull request with the commit that was read, and says whether the work is small or of a plan; `--repair` holds it until the repair is read. A file changed after it asks for a new reading only when it may touch a calculation, saved data or a permission: styles, pictures, fonts and papers other than `docs/system.md` do not; a changed word on a page does. `plan "…" --says "…"` holds the yes to large work, and `decide`, `agree` and `withdraw` are as they were. `new`, `start`, `ask`, `yes`, `skip`, `pass`, `task` and `checklist` write nothing any more. Older logs, yeses and reviews stand. `merge` now refuses when none of the application's own checks ran, unless `--checks no` was said.

**The check is renewed nowhere any more,** and put into no other application: see "Simpler" above.

## 0.17.7 (2026-12-25)

For the library. Nothing in it is urgent, and a figure, a permission and what is stored stay as they were:

- **Cards on a phone show the totals** of the list under them, and of each group in its card: the figures the table shows on a wide screen. They were missing without a word. Long words break inside their card, and with `fill` the cards scroll in their frame with the foot in view. On a low screen at least 200 pixels of them stay, and the page scrolls.
- **A row with a double press of its own has it again** when the first press opens a side panel over that spot. Since 0.17.4 the second press was lost there. The panel still gets nothing of it. Where the first press opens a dialog or a question, the second stays lost, as it should.
- **Nothing shows through before a pinned column.** The ticks and the arrows stay with it when the table is scrolled sideways, and so does its part of the upper line of heads.
- **The menu at the foot of a phone may have long names.** The bar for saving, messages and pages that fill the window stand above it at whatever height it has, and a field reached with Tab does not stand behind the bar.
- **A question asked while another is open answers the first with no.** Whoever waited for it waited for ever.
- **The focus goes back to the right place:** to the row a panel shows now, not to the first one; to what was pressed, after a right-click menu. It opens no words of an icon by itself.
- **A column's head takes a second line** where one is not enough, as at 1280 pixels. Past two it ends in dots as before and says all of it on hover. On paper it is whole.
- **A saved view can hold the page's own filters,** such as its search, its line and its day: a new prop, `pageFilters`, of `DataTable`. Without it nothing changes. Views already saved work as they did and leave the page's filters as they stand; to have them in it, a person saves the view again under the same name.
- **What stands under a row (`expand`) opens on a phone's card too.** With `phone="cards"` there was no way to it. While a row is open the list stays as it is, cards or table, when the phone is turned, so that what was typed there is not lost; it changes once the row is closed.
- **On paper** the bar for saving shows its words without its buttons, and stands where it belongs.
- **The ring of the focus is whole** on the rows of a list of requests.

**How to move over:** an application that heard the double press of a row before Hadi did, with a listener of its own on the window, takes that out: both would act. Try every row or card that has both a single and a double press, by mouse and by touch. One that added up totals under its cards by itself, or moved the ticks beside a pinned column in its css, takes that out. One that passes a whole set of `strings` of its own adds `total` ("Total"). A test that looks for a figure on a phone may find it twice now, in a card and in the total. A page with filters of its own beside a table with `name` hands them over with `pageFilters` (`docs/integration.md`, "What a person set, on their account"), and holds each value it gets back to what it knows today. One that has both `expand` and `phone="cards"`, and shows the same details on a phone in another way, takes one of the two out. One that cut its heads or wrapped them in its own css takes that out; look at tables with narrow columns once.

The way of working, in force since it stands on the main version:

- **Less waiting, by the owner's word of 25 December 2026.** Four things. What falls away is reading and checking the same thing again; what goes out has still been tried, read by another and through every check once:
  - **One full reading, one repair, and then only the repair is read.** What does harm is a list of seven in `reader.md`. All else is harmless: written in `docs/asks.md` as `later`, told in the report, and holds nothing up. When the second repair brings harm too, the solution is thought again instead of read again.
  - **The owner is asked once, in one place.** When one of the open yeses needs GitHub, all of them and the plan are asked there, in one comment, and not in the conversation first: `gates.md`.
  - **The settings of a release are tried and read once, before the build,** and stand in `docs/release.md` with the commit of that day. One command says whether anything changed since. An application adds the table of `release-page.md` with its next piece that touches a setting.
  - **A change runs its own checks, and the full round once.** A draft runs the groups of checks its files belong to, marked ready it runs all, and after a merge that changed no file nothing runs again: `tests-run.md` of `build-line`, `checks.example.yml` beside it, and the new `bin/hadi-touched.mjs`. Tried on GitHub in a public repository with an invented application: drafts that touched one group, none, and a file in no list; marked ready, also while the run of the draft still went on; merged with the same files, and merged after the main version had moved; and an older run that came to its end after a newer one, which released nothing and ended red. **How to move over:** an application changes its workflow in a piece of its own when it next works on its checks, and `--checks` of `hadi-gate` then names the full round. Until then its workflow goes on as before.
- **An image that the main version builds anew is not the one that was tested** where a part has no fixed version, and **a release started again must not put an old version over a newer one:** `skills/build-line/tests-run.md`. Both were found by a reader in a real workflow; no harm from them was seen.

`hadi-gate`, on the main version since 25 December 2026. Taking this version of the library does not renew it: the check in an application stays as it is until the owner says so. It brings:

- **It reads the table of the reference,** `docs/reference.md` and the files in `docs/reference/`: each row lands somewhere before the yes to the plan, and the rows of a piece have their place in the application, the result of their test and the result the reviewer worked out before it is finished. A row leaves the piece only by a new yes to the plan. Only plans that get their yes from this version on are asked; an application without such a table notices nothing.
- **The check speaks in the five steps:** a station that is open carries the name of the step before the number of the station: "step 4, read by another: station 8 (the review) is open".
- **The owner's yes by a ready link:** `check --pr <number>` prints the address of a new issue on GitHub that is filled in, and one press gives the yes that had to be typed before. It is counted by the conditions of the comment, and an issue whose title was changed does not count. It stops what comes through Claude's connection to GitHub; it cannot see who sits at a browser that is signed in as the owner.
- **A no needs no form.** Whatever the owner writes by hand in a comment on the pull request, beside a yes or after it, holds the yes back until a new one, in every one of the five; thanks do not. So a yes stands without a condition. Up to 0.17.2 only a line that begins with `refuse`, `رفض` or their like and names the decision did that for deletes, permissions, changed rules and steps with no way back. **With an older check, write the no in that form, and look that the result turned.**
- The workflow listens to new issues for the link, with the permissions it has: `init` writes it anew.
- **One check for all applications,** when an application chooses it: `init --shared`. The owner's one press in Hadi's repository opens a version for all of them, the first application at once and the others two days later, and one press takes it back. "One check for all applications" in `docs/integration.md`.

**How to renew the check:** without `hadi-gate`, nothing to do. With it, and only when the owner says that it is time: a short piece on a branch of its own, `init --shared` from Hadi's main version (`init --shared first` in the one application that takes a version first, the others two days later), with what is to change beside it in the same `init` (`--checks`, `--reader`), and a `decide permission` that names `hadi-gate` and the new workflow. This once the owner's yes is still the typed comment, since the change is judged by the check that is there. It is the last renewal: from then on a version needs one press in Hadi's repository for all applications and nothing in any of them. Before the first application the version itself needs that press, or its check judges nothing. Without `--shared` `init` renews the application's own copy as before. A piece that took a row of `docs/reference.md` away under the older check puts it back: the new one says so.

## 0.17.6 (2026-12-24)

**Urgent:** in every version up to 0.17.5 a `DataTable` with `fill` and more than 80 lines (the heads of its groups count) prints only the rows that were on the screen, some twenty or thirty, with the total of all of them right under the last one, as if the list ended there. The rest is empty pages with that total at the foot. Whoever works from the paper misses the other rows. A real application had it on two of its lists. No line of css can bring the rows back: an application that cannot take this version at once has such a list printed from its exported file until it does.

Repaired, all on paper alone:

- **Every row of a long list is printed,** also where the list stands in boxes of a fixed height. Not in a dialog, nor where the list is hidden on the screen and shown only on the wider paper, as beside an open panel on a tablet: there it is as before. What was typed in an open row, the place it was scrolled to and all else on the screen stay as they were, and a list that the application keeps hidden or in a closed section is not printed.
- **The total stands once, at the end.** The browser repeated the total of the whole list at the foot of each page, where it reads as the total of that page.
- **The names of the columns are on each page.** From the second page on their place was empty.
- **A long list does not print over what follows it** on the same page. In two flex boxes of the application, one in the other, what follows may still stand a page too early.

`hadi-gate` is unchanged.

**How to move over:** print one long list of each kind and look at the last page: the last row, then the total. An application that wrote its own css for printing Hadi's tables, or draws a list without `fill` for the sake of the print, can take that out. `window.print()` is called from the press itself, not from an effect: there it comes too early, only the rows in view are on the paper, and React says so in the console. A few hundred rows print at once; 5,000 took up to ten seconds on a page of their own and a minute and a half inside a flex box. Besides, since 0.17.4: try every row or card that has both a single and a double press, see there.

The way of working, in force since it stood on the main version:

- **One way for every change, in five steps:** asked, understood, built and tried, read by another, released. By the owner's word it stands once, at the head of `skills/hadi/SKILL.md`, in place of every second wording of the road: `short.md` and `page.md` are gone, `trial.md` and `back.md` are new and read only where they apply. A small change that touches a page opens about 7,900 words instead of 12,300, another one 6,400. The numbers of the stations stay, as `hadi-gate` knows them.
- **One limit between small and large.** The look, the words and the repair of a fault go to their end without a question. A new page, a calculation, a rule or a permission, in a repair too, begins with a drawing and a card for the owner.
- **The owner is asked nothing else** but the five that always wait. Which parts to apply, the shape, the style, the rules of a new application and the questions of the first stations come on that one card, or are decided and said.
- **Hadi goes out once a week, on Thursday,** its texts too. Only a serious fault goes out at once: `RELEASING.md`.
- **The yes to a deletion, a step with no way back, permissions and a changed rule is the owner's own press on GitHub,** by the owner's word. No session writes it, the main chat neither, and none makes it in a browser that is signed in as the owner: the check could not tell. `gates.md`, "Who gives the owner's yes on GitHub". A link that opens it filled in, so that one press is enough, comes with a later version of `hadi-gate`. Until then it is a comment, made ready to copy.
- **A fault that shows in one application is looked for in the others at once** by the conversation that coordinates them, which also carries what is urgent. The rows of `faults.md` stay for the rest.
- **A program measures what can be measured of S01 to S24:** `bin/hadi-measure.mjs`, run from a copy of this repository against an application that runs. It gives what it finds of S02, S03, S04, S06, S07, S08, S15, S23 and S24 with its numbers, says which pages it saw and what it did not measure, and holds back whatever a page sends once it is open. Tried by four agents each on a small invented application: measuring again after a repair took 78 seconds against 239 by hand, with 13% less use. A whole walk of the list was 11% shorter and cost 6% more, so the walk stays as it is. On Hadi's own gallery it found the bar for saving behind the bottom menu of a phone. Chrome only.
- **`bin/hadi-tested.mjs` was tried inside GitHub,** in a public repository: a merge and a squash were not tested again; all ran where the main version had moved, where the pull request was first made against another branch, after a failed test and by hand. Not tried in a private one.
- **A phone is tried with touch switched on,** not only in a narrow window, and **before a build that is to go out** one looks whether the trial's database and the server that deploys answer. Both come from the first three lines an application wrote after a piece.
- **A run of the tests started by hand counts after the merge,** when it runs all that the pull request runs, and `hadi-tested` no longer runs everything again because the same check was left out on a draft or broken off before it passed on the same commit (tried on GitHub). An application that has copied it takes the file anew. A named check's name belongs only to jobs that run everything.
- **The deployment is a job of its own, tried for about ten minutes, and ends when the new version answers:** `release.md`. In one release a server that was silent for five minutes cost a second build and a second start by hand.

## 0.17.5 (2026-12-24)

**Urgent:** in every version up to 0.17.4, on a phone in an application with the menu at the foot (`bottomBar`), the bar for saving (`InspectionWorkspace`, `PlanningWorkspace`, `.hd-savebar`) lies behind that menu until the page is scrolled to its end. A press on "Accept" or "Save" there opens another page, and what was not saved yet is gone unless the application asks first. Seen in the gallery; no loss was reported. An application that has such a page and cannot take this version at once puts this line in its css as a small change, and takes it out when it has it:

```css
.hd-shell[data-small]:has(> .hd-bottom) .hd-savebar { inset-block-end: calc(57px + env(safe-area-inset-bottom)) }
```

Repaired:

- **The bar for saving stands above the menu at the foot of a phone,** wherever the page is scrolled to.
- **Its words have a line of their own on a phone.** The buttons lay on them when the words were long.

`hadi-gate` is unchanged.

**How to move over:** nothing to do. An application that moved `.hd-savebar` up by itself takes that out.

The way of working, in force since it stood on the main version:

- **A small change opens only what a small change needs.** What large work needs stands on pages of its own, word for word: `stations.md`, `sheet.md`, `release-page.md` and `three-lines.md` of `hadi`, `fault.md` and `tests-run.md` of `build-line`. `short.md` names all that is read for one. It was 16,600 words with the reader's page and is 11,600; a fault read all of `build-line` besides. Held against the text before by a reader, line by line: ten rules a small change would no longer have met stand on its pages again. Tried on two small changes to a made-up application, two builders for each text: all eight passed the same hidden checks, and with the final text they found the same older faults beside the change. The use was about 5% less and the time was not shorter: most of both is the work itself. The first draft, before the ten rules came back, missed a wrong figure on the page and built an agreed number before its yes.
- **Whoever builds a small change walks the list of `reader.md` themselves** before they give it to the reviewer.

## 0.17.4 (2026-12-24)

**Urgent:** in every version up to 0.17.3 the second press of a double one, on what closes a window, falls on what lies under that window. Where that is a button that acts at once (delete, approve, save), it is pressed unread. Seen in a real application as a page that changed after a double tap on the answer of a question; no loss was reported. An application that cannot take this version at once puts these lines in its css as a small change, and takes them out when it has it. They stop it for questions, dialogs and drawers alone; where a button that acts at once lies under the viewer, a side panel, a menu, a chooser or a message, it asks first until then.

```css
@media (prefers-reduced-motion: no-preference) {
  @keyframes hd-wait { from { opacity: 1 } to { opacity: 0.99 } }
  .hd-scrim[data-state="closed"] { animation: hd-wait 0.5s }
}
```

Repaired:

- **The second press of a double one stays with the window the first was made in.** It fell on what lay under a question, a dialog, a side panel, the assistant, a menu, a chooser, a calendar, the search, the viewer, the menu on a phone, a message, or the bars for saving and for picked rows, when the first press had taken it away, with a finger and with a mouse. It does nothing now, and neither does the second press on a window that the first one opened under the finger. This holds for half a second after a press, for a row of them one second, and within 30 pixels of it; anywhere else and any later a press counts as before. The keyboard, a right press and `click()` are not touched, nor is what lies outside Hadi's windows.
- **The same rule keeps a second question from being answered** when the browser does not tell the second press of a double one, or counts a slower one as new: two taps 400 milliseconds apart still answered both in 0.17.3.

`hadi-gate` is unchanged.

**How to move over:** try every row or card that has both a single and a double press. Where the first press opens a side panel or a window over that spot, the second is lost without a word, `dblclick` too, so what the double press opened does not open any more. This was missing here until 0.17.6; one application had it. Until the library tells such a press by itself, that second thing gets a button of its own, in the panel or on the row. An application that keeps a double press away by itself, with a wait after a question or the lines above, takes that out. A test in a real browser that presses on one spot twice within half a second, first in a window and then on the page under it, waits between the two.

The way of working, in force since it stood on the main version:

- **An application takes what is new by itself.** The first step of every job is one command from a fresh copy of this repository, `bin/hadi-news.mjs`: one line when nothing is new, otherwise what is urgent, how to move over from the version it has, and faults that other applications had. Nothing is sent to the applications any more, except what is urgent. `CLAUDE.md`, "Use Hadi in my application".
- **A release that ends a loss of data or a wrong figure, or closes an opened permission is marked "Urgent"** here, with what to do until it is taken. 0.17.3 is one. What is for `hadi-gate` stands apart under "How to renew the check": the first step does not tell it, since the check is renewed when the owner says so.
- **What the owner sees has one form,** `skills/hadi/owner.md`: for large work one drawing and all the questions before the code, as the way its one yes is asked for; before a release a sheet of what was asked beside its picture, made of lines the check asks for anyway; after each piece three lines that can be added up (`three-lines.md`). A small change gets the sheet from its reviewer and waits for nobody.
- **The same files are not tested again after a merge.** `bin/hadi-tested.mjs`, copied into an application, is the first step after the checkout of its tests on the main version, and only reads. Of the last 49 merges with a merge commit in three applications 35 had changed no file of their pull request and could have used it. An application whose workflow runs the same tests before and after a merge puts it in with its next piece: `tests-run.md` of `build-line`. Not tried yet in a workflow on GitHub, only against a stand-in with real repositories.
- **A fault repaired in one application is looked for once in the others:** `skills/hadi/faults.md`, four rows to begin with. The first step of a job shows the rows that are new to the application.
- **A batch has two readers at the same time, each reading all of it, and one repair of both lists.** Tried on one batch with 19 planted faults: all 19 found and repaired. One reader found 17 or 19, three with a subject each 18, slower and with a third more use. The second reading of the repair stays: it found two small faults that the repair had brought in. The first piece of a large application keeps its several subjects.
- **What needs a yes of its own is asked with the plan,** on the pull request the step will go out with, opened as a draft, and not at the merge: `gates.md`. `hadi-gate` is unchanged: a yes counts on the pull request it was written on.
- **Small tasks of one batch are not divided among builders.** Tried on five: the same time, over four times the use.

## 0.17.3 (2026-12-24)

**Urgent:** in every version from 0.5.1 to 0.17.2 a press on the message at the foot could go through to the button of an open question under it, and a file was deleted that way. An application that cannot take this version at once puts these two lines in its css as a small change, and takes them out when it has it. They hide the message while a window is open; they do not stop a double press from answering two questions. Tried in Chrome with 0.5.2 itself at 360, 390 and 1280: without them the press on the cross deleted on a phone and the page beside a panel was 7,250 px long, with them neither.

```css
.hd-root:has(.hd-dialog,.hd-drawer) .hd-toasts{display:none}
.hd-root :is(.hd-panel-body,.hd-scroll){position:relative}
```

Repaired. The faults of the message, the focus and the empty scroll are in 0.17.2 and before it, back to the first applications:

- **A press on the message at the foot no longer goes through to what lies under it.** While a question or another window was open, the message on the page took no presses: on a phone it lay on the button that answers, and a press on its cross pressed "Delete". A file was lost that way. The message now takes its own presses, its cross and its undo work while a window is open, and neither closes the window. It stands at the top as long as a window is open, or on a small screen a panel with buttons or a bar for saving, and leaves the cross at the edge of the screen free. A very long message can still reach the cross of a window in the middle of a low screen. In the viewer of papers it stands over the paper.
- **A double press answers one question, not two.** Where a second question follows the first at once ("this file?", then "all files?"), a double press or a held Enter on the first said yes to the second too, unread. Each question starts on its safe answer now, and the second press of a double one does not say yes; a second Enter falls on the safe answer.
- **The focus comes back when a window closes.** After a question, a dialog, the search or the viewer it was lost, and a person on the keyboard began at the top of the page again. It goes to what had it before, to the button of the menu or the small panel it was opened from, or, when that went with the answer, to the nearest thing round it. A row that the application takes away later, after its server answered, takes the focus with it as before: that is for the application. After a window opened from a right-click menu the focus is still lost.
- **The page no longer scrolls into empty space beside an open panel.** Words for a screen reader inside what scrolls, such as a hidden label or the name of a table, were placed from the page and made it as long as all that was scrolled away.
- **A long file name in a message** breaks into lines. It pushed the cross off a phone's screen.

The way of working, in force since it stood on the main version:

- **Every check comes before the release, and none after it,** by the owner's word. Claude no longer opens the running version to look at it, and nothing that served only for that look (an account there, an address, a sign-in tried before each release) holds a release back. After a release only the deployment's own result counts: it ended well, and the site answers. The way back stays as it was.
- **The trial carries more for it:** it is built from the very version that goes out, its settings are compared with the real ones by name, a change to the database is tried on a copy with the real structure and rows like the real ones, and what shows only in the real place is named before and waits for the owner's word when the change touches it.
- **Work that is held to a reference** (a specification, a book of rules, a workbook) has a page: `skills/hadi/reference.md`. Every line of it becomes a row with its place in the application, its test with the exact result, and the result the reviewer worked out from the reference and not from the code. Where it disagrees with itself, with the running application or with a later word of the owner, the line is a question. A piece is not finished while a row of it is open.
- **Parts that touch different things are built and reviewed side by side,** and each is released when it is ready: "Parts side by side" in `build-line`. The trial, the reviewer who did not build it and the checks are never cut.
- **A piece finishes on the rules of Hadi it began with,** and the next one takes the new ones: `gates.md`. Only a hole that loses data, shows a wrong figure or lets in who may not, or the owner's word, reaches a piece under way.
- **What is left to the owner is an answer,** gathered into one list. Claude does the steps, and what it cannot do goes first to the conversation that coordinates.
- **Whoever reads a change needs one page,** `skills/hadi/reader.md`, and for a whole piece its sheet too. Tried against the pages read before, on one change with 14 faults in it: three readers of each kind found all 14, with 13% less use, and one more did with the page as it stands now, with 9% less. The time was the same. It also says who reads: one reader for a small change, where a middle model is enough, several at once for a whole piece, and never the lightest model. In `build-line` the builder goes through its table before writing "Done when"; that was not measured. A page of its own for the builder of a small change was tried too and is not in: once it held every rule again, it saved nothing.
- `release.md` is opened on the first day of a piece that brings a new setting, not only at the release. The same for the first release from a place. Each setting is looked at by what it opens and may do, and the version to go back to is fetched. In a trial the pages of before found every planted fault too when they were read on the first day, so no list was added.
- **The same tests are not run twice on the same version:** "When tests run" in `build-line`.
- `docs/release.md` of an application: take out the lines under "بعد النشر" about opening the running version, or answer them "not needed". The check only notes a line without an answer; it never asked for the look itself.

`hadi-gate` is unchanged.

**How to move over:** nothing to do, and no application renews the check for it. An application that has the two lines above, hid the message in another way, set `position: relative` on `.hd-panel-body` or `.hd-scroll`, or put the focus back by hand after a question can take that out. One that places `.hd-toasts` itself looks once at a question on a phone. Lines in its `docs/release.md` or its instructions that ask Claude to open the running version after a release go out.

## 0.17.2 (2026-12-24)

`hadi-gate`:

- **New tables can be opened for reading without a yes for each,** where the owner said so once: `init --reader <role>` names the one role. It takes `grant select` on a table that the same new `.sql` file makes above it, to that role, and nothing beside it. Writing, deleting, older tables, other roles and all that cannot be read for certain wait as before, and the check says why: it passes what it knows, and does not look for what is forbidden. Each opened table is named by the check, by `merge` and in the message to the owner.
- **A change of words for people alone is not asked for the checks of `--checks`,** which often pass over it: `.md` files at the root and under `docs/`, `.github/` and `.claude/`, pictures under `docs/` and the records of the line. One other file, data, a setting or a `.md` in a folder of the code among them, and they must have run as before.
- **What stands close to a name in quotes is seen:** `grant select on staff to"reader"` and `drop table"staff"`, written without a space, passed unseen before.
- **A check whose name holds a comma** can be named in `--checks`, in quotes.
- Written down: how a job that passes over files that passed before ends green instead of skipped.

**How to renew the check:** without `hadi-gate`, nothing to do. With it: `init` again from this version, on a branch of its own with a short piece and a `decide permission` that names `hadi-gate`; add `--reader <role>` only where the owner said yes to that role. All of it goes in one `init`, one pull request and one yes, from 0.16.0, 0.17.0 or 0.17.1 alike; the decision says in its words which version, checks and role it brings. Nothing has to be renewed at once: an application may pass over versions and take the newest when its owner wants it. Where the change that brings the check in is not merged yet, `init` on that same branch is enough.

## 0.17.1 (2026-12-24)

`hadi-gate`, from the first applications that use it:

- **A check that never ran no longer passes for a green one.** `merge` looked only at those that were there. `init --checks "tests, build"` names the application's own that must have run and ended well on the very version that is merged; one that is missing or was skipped is refused. `--checks no` says that there are none. Where a merge is the release, `merge` refuses until one of the two is said; elsewhere it notes that none ran.
- **Going back stays quick when checks did not run,** and is no longer silent about it: `merge` names them and gives the way on, `merge 12 --unchecked "<what is broken>"`. For a change that goes back and nothing else; a check that failed still holds it. A going back that is only behind the main version is told to merge it in, and what its `.sql` files take away is named.
- **A rule that is "proposed" or "not agreed yet" is not taken for an agreed one.** It can be written anew without the owner's yes, and no task may stand on it, nor on a feature that is only proposed. The state is that word, with a day or a batch at most: any other words count as agreed, and the check says so. To write a rule anew that is "assumed, confirmed by the owner" asks for a yes now too.
- **Code on the branch where work is joined, before its piece, is no longer red** with `--main`, nor on a branch that begins there and adds none of its own. It is listed, and refused on the way to the live branch as before.
- **The check can be taken out:** the steps stopped when its settings were taken away with it.
- **`new` sees the numbers on every branch of GitHub** that was fetched, for sessions that work side by side.
- **What a change does to the settings of the check is said line by line,** since one yes covers all of it.
- Written down: what two sessions do that took one number, what to leave out of a deploy that starts on every push, and how the check is taken out.

**How to renew the check:** without `hadi-gate`, nothing to do. With it: `init` again from this version, on a branch of its own with a short piece and a `decide permission` that names `hadi-gate`, and `--checks` in the same `init`. Where the change that brings the check in is not merged yet, `init` on that same branch is enough. A task that stands on a rule or a feature marked "proposed" is refused now: ask for the yes first.

## 0.17.0 (2026-12-24)

The way of working:

- **One road to the release, for every application and every change:** Claude opens and tries a temporary version of the application, someone who did not build it reviews, it is released by itself where the owner said that releases go out by themselves, Claude looks at the real place at once and goes back when it is broken, and the owner is told what to look at. What is tried, what stops a release, what the temporary version may stand on and what happens when it finds a fault: `skills/hadi/release.md`, with one page for each application to fill in, `docs/release.md`. An application that cannot be tried apart from its real data releases nothing by itself.
- **What the owner asked for is the first thing tried,** from their own words, in large and small work alike: is it there, is it what was meant, does it work. One line of proof for each ask by the builder and one by the reviewer. An ask that is missing, was misunderstood or has no proof stops the release.
- **The owner's remarks for every application are one list,** S01 to S24 in `skills/hadi/checklist.md`: the space, what matters, one form for one thing, the work itself, the phone. It is walked with the application open, on the temporary version before a release and by looking only on the running one after it, each line with a picture or a measure.
- **The plan of large work waits for the owner's own yes,** also under a standing rule to go on. A small change does not wait.

`hadi-gate`:

- **A live branch apart from the default one:** `init --main master`. The gates stand before it, whole and finished pieces only, and the way there shows what is open without holding it up.
- **Data files that are no code:** `init --papers "decisions/*.csv"`. The settings of the main version count, not those of the change.
- **It holds S01 to S24** as rows of the checklist where a page changes, filled by the builder and by the reviewer: a picture, a place that opens, or a measure in words.
- **`yes 6 --by rule` is refused.** A short change has no such yes and does not wait. One of more than 20 files is named.
- **What the owner asked for is held to by its number in a short change too:** the notes of `pass 7` and `pass 8` say of each ask that lands in it what was done and seen. In a batch, a page or a repair a line of code alone no longer proves an ask.
- **Where a merge is the release** (`--merge-releases`, or a live branch): an ask, a page, a picture or a remark that was "not seen" is refused, a task of an unfinished batch says what keeps it out of sight (`--hidden`) or waits for the batch, the version to go back to is named, and a missing or unanswered `docs/release.md` is said.
- **Going back is never held up,** and has a command: `back <version>` puts the code of that version here and leaves the papers. A change that brings back exactly the code of an earlier main version passes without a piece, and the check says which version it is. One that main went back from takes the whole road again, and not with the review it had.

Repaired:

- **`merge` no longer stops on a run that was cancelled** when a newer one of the same name ended well, nor on a cancelled run of the gates themselves. Any other that nothing replaced still stops it.
- **The step that passes over the pull request which brings the check in** looks through the whole history, merges too, and fails when it cannot look.
- **`check --base` with a version that is not there** says so. It answered that the gates are new.

**How to renew the check:** without `hadi-gate`, nothing to do. With it:

- Run `init` again from this version on a branch of its own, open a short piece, and `decide permission` with a text that names `hadi-gate`. The owner writes the yes on the pull request. Give the new options in the same `init`; what was set before stays. Where the change that brings the check in is not merged yet, `init` on that same branch is enough.
- `--papers` and `--main` count from the day they are on the main version. With `--main`, and the check on both branches already, bring its new files to the live branch first.
- Work on its way goes on, held to the lines it was asked about. A plan without its yes takes the main version in first and says `checklist` again: it adds S01 to S24.
- Where releases go by themselves, write `docs/release.md` from the page in `skills/hadi/release.md`.

## 0.16.0 (2026-12-24)

The way of working:

- **What is old and what is switched off is taken apart.** The checklist has two more lines. When something old is built again, each function it had and each correction made to it is a row: kept, changed, or gone, and what goes is told to the person. When something is switched off, each thing that hung on it is a row, with who does it from then on. `hadi-gate` refuses the plan while these lines name no rows and do not say why they are not needed, and the review while a row of your own that is not needed was not told to the person.
- **Before a plan is shown** the files are read against the rules the person gave: does each stand there, and does any file say the opposite.
- **The reviewer gets the person's earlier remarks and the functions of the old program** beside the request, the task and the version. Still not the builder's explanation.
- **`RELEASING.md`:** remarks go out together, what may go out alone, and every place to update with a version.
- **What `docs/asks.md` may hold in a public repository:** the ask in neutral words. The person's own words stay in a private place under the same number. It said "never in a public place", while `hadi-gate` reads it in the repository.
- The line on which model plans and which builds says that it is advice and was not measured.

Repaired:

- **`init --public`: the pull request that brings the check in no longer fails.** It looked for the check on the main version, which has none before that merge. It is passed over only while the main version never held the check: a change that takes the check or its settings away is judged as before.
- **`check` no longer ends well while a decision waits for the owner.** It said so in words and gave success to a script. Without `--pr` it reads no comments, so a decision that needs the owner's own hand waits even when the yes is there.

**How to renew the check:** without `hadi-gate`, nothing to do. With it:

- The change that brings it in is not merged yet: run `init` again from this version on the same branch.
- It is on the main version: run `init` again from this version on a branch of its own, open a short piece, and `decide permission` with a text that names `hadi-gate`. The owner writes the yes on the pull request.
- Work on its way goes on. A plan that got its yes before is held to the lines it was asked about, and the check notes which newer ones it had not. One without its yes takes the main version in first, then says `checklist` again: it adds C10 and C11.
- A line in the workflow that was changed by hand for the first pull request is replaced by `init`.
- A script that runs `check` gives `--pr <number>`.

## 0.15.1 (2026-12-23)

Repaired:

- **A list, a menu or a calendar that opens in a dialog or a side drawer lies above it.** It was drawn under the dialog, on a desk as on a phone, so a date could not be chosen there.
- **The row of totals covers the rows under it, and each total stays under its own head.** On a phone the first, pinned cell of the totals did not stay in place, so the name or the figure of a row stood in the line of totals. On wider screens, a table scrolled sideways drew the totals of other columns over its pinned column.

**How to move over:** nothing to do. An application on an older version can set `--hd-z-menu: 50` on `.hd-root` until it takes this one, and takes that line out afterwards. One that keeps `.hd-table tfoot [data-pin]` in place with a rule of its own takes that rule out too.

## 0.15.0 (2026-12-23)

What an application that rebuilds its pages beside the old ones needed. An application that uses none of it sees no difference but the repairs below.

- **Rows in groups.** `DataTable` takes `groupBy`: `key` names the group of a row, `closed` says which start closed, such as the finished ones, and `head` writes the group's row in your own words. A group shows its count and the total of each column that has one, opens and closes, and its tick takes all of its rows. The tick in the head takes only the rows in view, and the bar says how many chosen rows stand in closed groups. Works with sorting, filters, `fill`, the arrow keys and cards on a phone.
- **What a person set, on their account.** `HadiProvider` takes a `store` with `read` and `write`: widths, order, filters, saved views, sizes and the menu are kept there in place of the browser. "What a person set, on their account" in `docs/integration.md` has one to copy.
- **`styles.scoped.css`,** for new pages beside old ones that use `adopt.css` or an older Hadi: it styles only what stands in `class="hd-scope"`. With `styles.css` there, every old page changed after the first visit to a new one.

Repaired:

- **Two lines of heads stay in view.** The upper one, the names over several columns, went away when the table was scrolled.
- **A page drawn on the server** and a table size kept in the browser no longer disagree while the page is taken over.
- **A table that gets another `name`** shows what was kept under that one. It took the layout of the one before along, and wrote it there.
- The picture of a page with a problem keeps a head that is held in view inside another in its place.

**How to move over:** nothing to do. An application that hands `strings` in for another language adds `inClosed` and `selectGroup`.

## 0.14.1 (2026-12-23)

- **The checklist has a line for the pictures, and it names every page and view of the piece.** A plan passed its readers although some of its views had no picture. The yes to the plan is refused while a page or view that is named has no picture of its own, and the tests while the builder does not show each of them as it became. A piece that changes no page says why it is not needed. A view that nobody named is still for the reader to find.

**How to renew the check:** with `hadi-gate`, run `init` again from this version. A checklist that was begun with 0.14.0 gets its new row with `checklist`.

## 0.14.0 (2026-12-23)

One checklist that whoever plans, builds, reviews and coordinates walks, so that nothing is lost between them. No component changed.

- **`docs/asks.md`: every ask of the owner is a row,** and says where it lands. One that lands nowhere stops the yes to a plan.
- **`hadi-gate checklist` writes the sheet of a piece,** `docs/checks/L002.md`: its asks, the features and rules of its tasks, nine connected places (pages, data, background work and links, search, reports and export, permissions, history, alerts, figures) and the two drawings. Nobody copies them by hand. What the tasks and the test sheet hold is not repeated.
- **A box holds a proof that opens, never "done":** a file with its line or its words, or a picture. `not needed` and `not seen` say why; what was not seen is repeated in the result for the owner.
- **Each fills their own column, in a commit of their own.** The plan is refused without its column, the tests without the builder's, the review and the merge without the reviewer's and the coordinator's, and when a column was committed together with what it is about or before it.
- It takes the place of the table at the end of the check of a whole piece. Short changes have no checklist.
- How it is walked: `skills/hadi/checklist.md`.

**How to renew the check:** nothing for an application without `hadi-gate`. With it: run `init` again from this version, as for 0.12.0, and write `docs/asks.md` with what is still open of what was asked. A plan that has its yes on the main version goes on without a checklist; the next piece has one.

## 0.13.0 (2026-12-23)

Twelve rules of the way of working, and a yes from the conversation where it is enough. All agreed by the owner. No component changed.

- **One yes for the plan and the list of tasks together,** after someone who wrote neither read both.
- **A task says its "Test" and who checked it** ("Checked by", with ok first). `yes 6` is refused without them.
- **Who plans does not build:** a batch is built in a new conversation, from the files alone.
- **The reader of a review** gets the request, the task and the version, not the builder's explanation, and writes their own verdict. The builder does not sign where a calculation, saved data, permissions or an import is touched.
- **The test sheet is written with the list,** before anything is seen, with a row for each numbered case of the owner's file.
- **The check of a whole piece changes no code** and ends in a table: each line, rule, case and promise, its test, and passed, failed or not tested.
- **A way for one page or one feature** in an application that runs: `--way page`, one task, one picture, one reader, one yes (`skills/hadi/page.md`).
- **In place of an old application** the builder works from the rules that were written down and does not open the old code. Each difference in results is written with its rule before code changes.
- **What was promised is a line of the product page.**
- **One number the owner stated outright** stays on the short way, with the old and new result and what happens to what was recorded.
- **Where there is no place for trying,** making one is the first task, and it is said until then.
- **Tests of the database that were skipped** are counted and written, not taken for passed.
- **A yes in the conversation is enough for a new cost and a changed calculation:** `agree L002-D1 --says "…"`. The check says that it is Claude's record and that it cannot verify it. An agreed rule passes as a calculation only while it stands and a figure in it changed, and the check prints both readings. Deleting data, a step with no way back, permissions, and a rule that is no calculation still need the owner's own comment. `decide calculation` is new beside `decide rule`. One comment may answer several decisions.

**How to renew the check:** nothing for an application without `hadi-gate`. With it: run `init` again from this version, as for 0.12.0. A batch that is under way gives its tasks that are still to be told a "Test" and a "Checked by". A decision that was written as `rule` stays one and waits for the comment. A repair with tasks is merged after its tests and its review, no longer task by task.

## 0.12.0 (2026-12-23)

What an independent review got past the gates of 0.11.0. The rules are the ones Hadi had; now they are kept. No component changed.

- **A batch without its list of tasks does not pass.** The yes to the plan of a batch (`yes 6`) is given to saved tasks. It is refused while there is none, while one has no "Done when" or names no feature, waits for a task that is nowhere, or while an agreed feature is in no task and was not put off (`--later P004`).
- **Each task is told by itself.** Two tasks with one and the same change are refused, a task before the one it waits for too, and the build does not end while a task of the batch was never told. A task that brings no code says what it brought (`--no-code "…"`).
- **What was told afterwards is named:** code committed while no station was open for it, stations with less than a minute of work, tasks told within a minute of each other. It is not refused, since a record cannot be put right honestly later; the measure leaves those times out.
- **The check speaks on every push,** not only before the merge. Red is what more work does not close, such as code while no piece is open for building; the rest is listed.
- **A stop before the first file of code** in Claude Code, for who wants it: `init --stop`. Tested by itself, not inside Claude Code yet.
- When every gate is closed the check says what it cannot know: whether what is written is true, and whether who reviewed is someone else than who built.
- **No page of a skill is longer than 25,000 characters,** checked with the other rules. `hadi/SKILL.md` had 37,000 and was cut when it was opened again. Its parts are pages beside it now (`short`, `existing`, `questions`, `gates`, `skills`), with the same rules.
- `hadi-check --skip <folder>` leaves out another application in the same repository. The file `.hadi-check.json` could do that before; nothing said so.

**How to renew the check:** nothing for an application without `hadi-gate`. With it: run `init` again from this version, which goes the short way with a `decide permission` that names `hadi-gate`. A yes to a plan that is on the main version already stays as it is; one that is still on a branch is said once more, after the tasks are committed.

## 0.11.0 (2026-12-23)

The gates of the line are kept by a program, and the line is measured. No component changed.

- **`hadi-gate`,** a new command. In an application's repository it refuses a merge while a gate is open, while the record is short, or when the code was changed after its review. The copy on the main version judges, so a change cannot loosen its own judge.
- **The five that wait for a clear yes** (deleting data, no way back, permissions, a new cost, a changed calculation or rule) open only with a comment the owner writes by hand on the pull request, and a yes covers what it names. What Claude writes there stands under the owner's name too; the check tells the two apart by the application GitHub notes beside it.
- **Three figures by themselves:** the time in each station with the wait for the owner apart, the ways back, and the faults in the first 30 days after a release. `hadi-gate report`.
- `merge <number>` merges only the version it looked at, when every check on it is green, after judging once more. For a private repository on a plan without rules this is the only way to merge, and one that holds by habit.
- `hadi`, `build-line` and `plan-system` say when each step is told to the program. "The gates, checked" in `docs/integration.md` holds all of it, with what it cannot see.
- **This repository is the only copy of the skills.** The text that asked for copies in the owner's account is gone.

**How to renew the check:** nothing has to be done. To have the gates: `node <hadi>/bin/hadi-gate.mjs init --owner <GitHub name>` in the application. Work that was done before gets one piece whose stations are left out with "done before the gates, see docs/hadi.md". `hadi-check` stays as it is.

## 0.10.2 (2026-12-23)

What a second review found. No new component.

- **An action on chosen rows gets all of them.** `DataTable` with `server` gave `bulk` only the rows of the page on screen: five chosen on one page and three on the next, and the action ran on three. All reach it now, and where some are not in sight the bar says how many: "8 chosen, 5 of them not on this page". It says so for a table that pages by itself too.
- **`hadi-check` knows each finding, not how many there are.** One repaired and another made in the same file used to pass. It has tests of its own now, run as a person runs it.
- **The command to accept what is there** is `npx --no -- hadi-check --save`. Without the two dashes npx keeps `--save`, `--all` and `--warn` to itself and the check runs without them; the guide and the skills said it that way until now.
- **A file for a spreadsheet:** `toCsv` also makes safe a formula that stands behind a space or a sign that cannot be seen, or that starts with a wide sign (＝ ＋ － ＠).
- **React 18.2** is tested, not only promised: every change runs the tests, and the gallery in a browser, on 18.2 as well as on 19.
- **A table that turns dark while less motion is asked for** is tested now. In 0.6.0 and before its words kept the colour of the light for up to a second, dark on dark. The fault went away in 0.7.0; an application that set `transition: none` itself for it can take that out.
- **"Ready" is now "Ready to show".** Both READMEs say what each industry module shows and what it does not do. A module draws; it is no planning, nesting, stock or quality system.

**How to move over:** two things to look at. With `server`, `bulk` now gets rows of other pages, as they were last seen: send the server their keys and let it read them again, call `clear()` when the action is done, and give the table another `key` when it gets another list. And run `npx --no -- hadi-check --save` once, when nothing new is told: until then the numbers kept by an older version are compared as before. From then on an accepted line whose words change is told again, and an older copy of the check tells everything as new, so move all copies together.

## 0.10.1 (2026-12-23)

What a review found. No new component.

Repaired in the library:

- **A figure is never read by guessing.** `parseNumber` took any comma away: "1,5" became 15 and "12,50" became 1250. A comma, the Arabic one too, or a space now counts only between thousands ("1,250", "1,234,567.25"). Anything else is refused.
- **`NumberInput` says why it refuses.** What cannot be read stays in the box with its reason, when the box is left or Enter is pressed; before, the last value came back without a word. The application gets `null` then, never the value from before, and a `Form` is not sent, nor does a `Wizard` go on, until it is put right. `EditCell` tells the same reason.
- **A total is never the total of one page.** `DataTable` with `server` added up the page on screen as if it were all. It adds nothing up now: pass the figures in `server.totals`, by the column's id. `ShiftPerformance` leaves its share of the plan out in the same way.
- **Opening one row no longer draws all of them.** With `fill`, over 80 rows, only those in view are drawn while rows are open too. An open row stays drawn wherever the list is scrolled to, so what was typed in it is not lost.
- **A shortcut with Shift waits for Shift.** `useShortcut("ctrl+shift+k")` ran on Ctrl+K too.
- The README and the notes of `DataTable` say when only the rows in view are drawn: with `fill`, in a place that has a height.
- The package is built from a folder with a space in its name. The scripts no longer stand on what fails on Windows, but they were not run there.

Decided by the owner, and changed in the skills:

- **The repository of an application is never made public** to get its main version protected. The paid plan, or a check before each merge. This takes back what 0.10.0 said.
- **The key of the host** reaches one project, the place for trying has its own, and deleting is a step by itself with a yes of its own. This takes back the key with full access of 0.10.0.
- **An owner whose rule is to go on without waiting** is shown each decision and the work goes on, except for deleting data, a step with no way back, permissions, a new cost, and a change to a calculation or a rule.
- `hadi` is shorter: the way of repair and the shape of the record are in `repair.md` and `record.md` beside it, read when they are needed.

In the repository: `npm run lint` holds the rules of React hooks, and the checks run it.

**How to move over:** two things to look at. A table with `server` and `total: "sum"` shows no total until it gets `server.totals`. And a `NumberInput` calls `onChange(null)` when its box is left, or Enter is pressed, with a text that cannot be read, where it called nothing before. A form that is emptied for another record gives its number boxes another `key`, or such a text stays in the box.

## 0.10.0 (2026-12-23)

Four decisions of the owner about the way of working, and what the library needed for the first.

- **A style for each application.** `HadiProvider` takes a `look`: colours in the light and in the dark, corners, the width of lines, shadows, fonts. What it leaves out stays as Hadi has it, and a provider inside another takes its look. `lookCss(look)` gives the same as a stylesheet, and `lookFaults(look)` names the colours that cannot be read on each other. The gallery shows a second style on every component. The style is chosen in station 4, with what each colour means: "The style of an application" in the guide.
- **80 to 90 percent is good to go.** A task is done when it was seen running and its checks are green. Remarks that are left go into the list with what they do to the work, and are told at the handing over.
- **The main version is protected** by the repository's own rules, and the repository is made public where the free plan asks for that, after its code and history were searched, and after a yes for that repository.
- **The key of the host** has full access and ends after 30 days, with a yes for each key.
- A new colour, `track`: the ground of an empty bar, a neutral badge and an avatar. It was `border` until now and has the same value.

**How to move over:** nothing to do. An application that changed `--hd-border` by hand and wants its empty bars to follow sets `--hd-track` too.

## 0.9.1 (2026-12-23)

No component changed. The station of the flow says how to think, not only what to hand over.

- A new part of the guide, "What to show, and what to leave out": start from the business and the decision, look for the division of the work that does half of the thinking, give every piece of information one of four places with its reason, point at the exact thing that holds the work, show what is missing, and put the answer beside the question.
- "Finding the division" beside it: nine questions that open a better division, and how the thinking goes in ten kinds of work, from entry and planning to approvals, stock and reports. They are examples of the thinking, not layouts to copy.
- `plan-app` and `arrange-screens` hold both lists. The division is found by talking, on drawings with real rows, and at least one way is brought that the person did not think of. The design sheet keeps the divisions tried and what each page leaves out.
- `hadi` brings the division and what was left out to the gate of station 4.

**How to move over:** nothing to do.

## 0.9.0 (2026-12-23)

Every detail is asked about before building, the structure is settled from the start, and an application can come in for repair.

- The scope is written as one product page, `docs/product.md`: the problem, the features with numbers and "done when", what is left out, and the open questions. Tasks and tests point to its numbers.
- `plan-system` goes through every technical choice of something new and compares the languages and frameworks that fit. It draws the system in three steps and the tables as an ERD, writes the tree of folders and the names of files before the first file, and lists what is saved all or nothing. The technology and the first drawing of the data come in station 3, before the pages.
- `hadi` has "The questions": what to ask about each thing, action and figure (who, how much, when, not as usual, refused, afterwards, who hears, the words, where it ends), in rounds, each with a recommended answer and what another answer would change. A station closes when no question is open. What was answered is never asked again.
- `hadi` has "The way of thinking": from the work to the code, the worst day first, one real case walked through, ways before a repair, seen working.
- `plan-system` asks about the technical details too, in plain words, and brings gaps between the answers as questions. `build-line` asks the questions of all tasks before the first one, and then runs without stopping.
- **The shape of an application is chosen with its owner, not fixed.** After the flow the person sees two or three shapes that fit the work and picks one. The menu at the side is the usual first proposal and no longer a rule. The library stays one for all; how its parts behave and what the state colours mean stay the same unless decided otherwise. See "The shape of an application" in the guide.
- `AppShell` with `nav="top"` shows `start` (the day, the age of the data) too, and `hadi-check` no longer counts pages on top as a fault.
- **A way for repair**, "Repairing an application" in the guide: the application is made safe, examined without a change, and gets one list of faults ordered by danger to the work. What works is held by tests before anything is touched, wrong records are corrected by a step of their own, and the look comes last.
- `hadi` says who does what, what a yes needs, and when to start a new conversation. Station 3 asks where the real thing is and which book is the official one. Station 9 has the first day of a new application, and station 10 a regular look before things break.
- `plan-system` has where it runs (places compared, the size, the settings as a table), the protection of the main version, four kinds of automatic checks, and the application's own `README.md` as the way in, with accounts and rows to try with.
- `build-line` has the skills an application writes for itself, remarks taken in while it runs, and a test sheet that anyone can walk.

**How to move over:** nothing to do. An application in the middle of the way gets `docs/product.md` the next time its scope is touched.

## 0.8.0 (2026-12-23)

No component changed. The way of working gets the part it lacked: what stands between pages that were agreed and code that runs.

- A new skill, `plan-system`: the rules of the work with numbers and worked examples, the technical decisions with exact versions, the parts and who may call whom, the data, and a list of what goes wrong with records of quantity, money and approval (lost, doubled, guessed, drifted from the other system) with what stops each. It writes `docs/system.md`.
- A new skill, `build-line`: a batch is cut into small tasks, each with "done when" written first, and each goes through refresh, build, prove, review and finish. After the list is agreed the line runs by itself and stops only for what needs the person. The state stands in `docs/tasks/`, so a new conversation carries on from it.
- A fault starts from its symptom, is made to happen again, and leaves behind what would have caught it: a test, a check, a rule in the application, or a line for Hadi.
- Station 6 starts with the plan of the system, station 7 has a test sheet that is run on a place for trying, station 8 is never skipped because tests passed, and station 9 has that place from the first batch.
- What was only assumed is marked so, and a rule, a calculation, a permission or a cost that is assumed is never built on.

**How to move over:** nothing to do. An application that exists gets `docs/system.md` the next time Hadi is applied to it.

## 0.7.0 (2026-12-23)

Hadi becomes the whole way of building a system, and has what applications will need before they ask for it.

**Changed, and how to move over**

- The pages stand at the side in every application. The menu starts narrow, a sign with its word under it; `menu="wide"` starts it wide. The person's own choice is kept. An application with `nav="top"` still works; take the prop away to follow the rule. Give a long name a `short` word.
- The search and the notifications moved from the menu to one thin bar on top. Nothing to do for who passes `onSearch` and `notifications`. `foot` is for the account; the age of the data goes to the new `start`. A sticky thing of your own under the bar starts at `var(--hd-bar-size)`.
- `DataTable` and `Gantt` can be made larger and smaller. A foot stands under every table for the buttons; `zoom={false}` takes them away. The size is kept under `name`; `Gantt` has a `name` now.

- For people who ask their system for less motion nothing slides or fades any more. Until now every change of size took one frame too long there.

**The way of working**

- A new skill, `hadi`, comes first: ten stations from the seed of an idea to code review, release and remarks, each with a gate and the skill that serves it, a short way for small changes, and one record in the application, `docs/hadi.md`.
- "Apply Hadi" now means: check the application, ask about the working day, ask which parts, propose in each, show before and after, count the presses, lose no function, build in batches, and end with the list of rules applied and not. Changes to a calculation are proposed by themselves.
- The guide has "The whole way", "Applying Hadi to an application that exists", "The assistant", "Larger and smaller", 30 more rows in "Which shape for what", and what is left out on purpose.
- `npx --no hadi-check` finds what leaves the rules in an application's code, and fails only for what is new.

**New components.** They are experimental: no application uses them yet, and their props may still change.

- The assistant: `AssistantButton`, `Assistant`, `Answer`, `Proposal`, `Suggested`, `Insight`, `MadeByAi`, `RichText`.
- Entry: `Switch`, `ScanInput`, `NumberPad`, `Signature`, `EditCell`, `Conditions`, `Permissions`.
- Steps and long work: `Wizard`, `ColumnMatch`, `Conflict`, `SaveState`, `Banner`, `StopPage`, `Job`, `Fold`, `Shortcuts`, `WhatsNew`.
- People and records: `Person`, `Board`, `TreeTable`, `MonthView`, `Comments`, `Papers`, `Viewer`, `SignOff`, `Elapsed`, `FloorMap`, `PrintSheet`.
- Small charts: `Spark`, `Heat`, `Bridge`.
- `ReportProblem`: a remark from the page it is about, with a picture of the screen made in the browser. `takePicture` alone too.
- `Zoomable`, `ZoomControl`, `useZoom`.
- Templates: `SignInPage`, `ImportPage`.

## 0.6.0 (2026-12-23)

The head of a page: no name where the menu already shows it, and one bar in one order.

**Changed, and how to move over**

- `PageHead` no longer draws its title: the menu marks which page is open. A screen reader still hears it. Add `named` where the name is needed: a record's page, or a page the menu does not show. `RecordPage` and `InspectionWorkspace` do so already; the other templates leave the name to the menu.
- `ApprovalPage` shows how many wait in place of its name. Give it `noun` for the word: "5 requests".

**New**

- `PageBar`: the one bar above a page's work. Its views stand first, then what narrows the rows, then the actions at the far end. Under 900px the filters wait behind one button that says how many are on; under 640px the actions take a row of their own.
- The guide has "The head of a page", and `arrange-screens` takes its list.

## 0.5.2 (2026-12-23)

No component changed.

- The files name the repository `muhamedbeda10-sudo/Hadi-` again. 0.5.1 named it without the dash before it was renamed, so its install line and the `hadi-look` skill pointed at an address that did not exist. The address with the dash works now, and goes on working after a rename.
- The design system for Claude takes its rules from the guide, so they are written in one place.

## 0.5.1 (2026-12-23)

No component changed.

- The skills cannot fall behind the guide: the lists `arrange-screens` shares with it (what comes first, use the space, the ten questions) are written from the guide by `npm run docs`, and `npm run check:rules` fails when a skill is behind or names a component the package does not have.
- The source is formatted with Prettier: `npm run format`, and `npm run format:check` in the checks. The styles keep their one rule to a line, which the build reads.
- A version that reaches `main` gets its tag and a release holding the packed file, so an older version can always be fetched. It goes to npm too once the repository has a secret named `NPM_TOKEN`.

## 0.5.0 (2026-12-23)

One look, rules for pages and figures, and the order of steps from an application's logic to its screens.

**Changed, and how to move over**

- There is one look. `profile` on `HadiProvider`, the type `Profile`, `PROFILES` and the attribute `data-profile` are gone, with the looks `hadi`, `industrial` and `control`. Delete `profile="…"`, and `data-profile` where an application writes it on `<html>` (left there it does nothing). For a wall screen use `theme="dark" density="board"`. `tokens.json` has `look` in place of `profiles`. Inter is no longer in `fonts.css`.
- The look is a little softer and deeper: rounder corners (10, 16 and 20px), softer shadows under cards and windows, a blurred ground behind a dialog, a menu that sits on the page's ground with the open page raised, and short movement when a window opens (none when the system asks for less motion).
- The word `rowsOf` takes the counted phrase: `rowsOf(a, b, "23 orders")`. Only an application that passes its own `strings.rowsOf` or `strings.rows` changes anything.

**New**

- `Figure` explains itself. `how` says what it counts, the lines of its sum, the rule, the source and when: a card when the mouse rests on the figure, and a small button for touch and keys. `against` puts the plan under it with the difference and its sign, green or red.
- `Explained` opens when the mouse rests on it too, and a press keeps it open. It takes `counts`, and `lines` may be left out.
- `Popover` has `hover` and `anchor` for cards of words.
- Counts take the form the language asks for: `noun={{ one: "أمر", few: "أوامر", many: "أمرًا", other: "أمر" }}` on a table, `format.count(5, noun)` anywhere. The modules' tables use it, so Arabic reads "5 أوامر" and not "5 أمر".
- A menu entry with `count: null` keeps the room of its count while it is being counted.
- `Chart` draws its first series in ink when a plan or a target stands beside it, so green and red stay for the difference.
- The guide has "From the work to the screens", "The story of a page", "What comes first", "Every figure explains itself", "Which shape for what", "Menus" and "Where things open".
- A third skill for Claude, `plan-app`: the steps from an application's logic to its pages, and the design sheet they fill.

## 0.4.0 (2026-12-23)

- `Against`: actual against plan, one line for each thing. Solid is actual, an empty outline is the plan, the difference is green or red with its sign.
- `Chart`: a series marked `plan` is an outline behind the bars. `PlannedVsActual` draws that way now; its props did not change.
- The guide has "Actual against plan" and "Review before handing over".
- The two skills for Claude, `hadi-look` and `arrange-screens`, are in the repository and in the package, under `skills/`.

## 0.3.1

- The guide says how to arrange a page and how to use its space. No code changed.

## 0.3.0

- `hadi-ui/adopt.css`: the tokens and the components for an application that has screens of its own. It touches no plain element; the page carries `class="hd-root"`, its dark theme may be a class `dark` on the same element, and paper is always light.
- The switch (`hd-segmented`) also draws links and pressed buttons.
- `lucide-react` from 1.25 up.

## 0.2.0 (2026-12-22)

- New look `modern`, and it is the default: soft corners, light shadows, white cards, pills, bars with round ends. Same layout, props and words.
- The look before it stays as `hadi`: write `profile="hadi"` to keep it.

## 0.1.1 (2026-12-22)

- The line under a table's last row stays in an application that takes it away from its own tables.
- Integration guide: applications with global table styles of their own.

## 0.1.0 (2026-12-22)

First version.

- Foundation: tokens, three looks (hadi, industrial, control), light and dark, three densities, a brand from one colour, Arabic and English.
- Core: buttons, windows and panels, form fields, figures and states, frame and navigation, data table, charts.
- Modules: materials, production and procurement are ready. Scheduling, nesting, quality and maintenance are experimental.
- Nine page templates and three demos.
