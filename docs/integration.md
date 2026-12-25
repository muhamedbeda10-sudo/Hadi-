# Putting it into an application

## Next.js (app router)

```tsx
// app/layout.tsx
import "hadi-ui/fonts.css";
import "hadi-ui/styles.css";
import { Frame } from "./frame";
export default function Layout({ children }) { return <html lang="ar" dir="rtl"><body style={{ margin: 0 }}><Frame>{children}</Frame></body></html>; }
```

```tsx
// app/frame.tsx
"use client";
import Link from "next/link";
import { HadiProvider, ToastProvider } from "hadi-ui";
export function Frame({ children }) { return <HadiProvider fullPage locale="ar-EG" link={Link}><ToastProvider>{children}</ToastProvider></HadiProvider>; }
```

The components run in the browser and are marked `"use client"`. Fetch on the server and pass plain data. A table column holds functions, so define columns in a client file.

`theme="system"` is known only in the browser. If a flash of the light look disturbs, keep the person's choice in a cookie and pass `"light"` or `"dark"`.

## Vite

The two CSS imports in `main.tsx`, then the provider around the application. For React Router pass a small link: `link={({ href, ...p }) => <NavLink to={href} {...p} />}`.

## Tailwind

- **Tailwind 4:** `styles.css`, which stands in a layer named `hadi`. Name the order in the **first line** of your global CSS, and import that file before Hadi's:

  ```css
  @layer theme, base, hadi, components, utilities;
  @import "tailwindcss";
  ```

- **Tailwind 3:** `styles.unlayered.css`, because the reset of Tailwind 3 is in no layer and would win.

- **An application with global styles of its own** outside any layer (`main table td { … }`): `styles.unlayered.css` too, imported after them, whatever the Tailwind version. If a script of the application rearranges every table on the page, keep it away from `.hd-table`.

Your utilities work on the components' `className`.

## Windows

- **Installed web application:** a manifest and a service worker in your application; nothing changes here. Edge and Chrome install it.
- **Tauri, Electron, WebView2:** as Vite. The fonts are in the package, so it works without internet.

## Moving an existing application over

1. Install, add the CSS and put the provider around **one** page. `fullPage` off: nothing outside it changes.
2. Move that page. Look at it in both languages, both themes and on a phone.
3. Map your states to the five tones in one file.
4. Go on page by page. Take the old components out when nothing uses them.

Both looks can stand in one application while this goes on.

### Old pages with `adopt.css`, or with an older Hadi

`styles.css` styles plain elements inside `hd-root`. Where the old pages carry `hd-root` on `<html>`, it changes all of them from the first visit to a new page on, because a move inside the application leaves a stylesheet in place. For the new pages import `styles.scoped.css` instead, and put them in an element with `class="hd-scope"`, the provider inside it:

```tsx
import "hadi-ui/styles.scoped.css";
<div className="hd-scope"><HadiProvider locale="ar-EG">…</HadiProvider></div>
```

- The old stylesheet stays as it is, in the frame that all pages share. With Tailwind 4 the order of the layers is named as above.
- Two versions stand beside each other under two names: `"hadi-ui": "file:vendor/hadi-ui-<new>.tgz"` and `"hadi-old": "file:vendor/hadi-ui-<old>.tgz"`. Import `fonts.css` once.
- `adopt.css` stands in no layer, so where both say something about one component the old one wins. Between 0.5.2 and this version that is the zoom buttons under a table, 4 pixels larger.
- Give a table of a new page another `name` than an old one had: both versions keep under the same names in the browser.
- It needs `@scope`: Chrome and Edge 118, Safari 17.4, Firefox 146, or newer (caniuse, December 2026). The web platform's own list counts the feature as complete only from Chrome and Edge 143 and Safari 26.4. Checked here in Chrome alone: try the browsers your people use. A browser without it shows the new pages without their style.
- When the last old page is gone, take the element and the old package out and import `styles.css`.

## With a server

`DataTable` with `server` hands sorting, filters and the page to you:

```tsx
<DataTable server={{ total, pageSize: 50, totals: { qty: 48210 } }} state={state} onState={setState} busy={isFetching} rows={rows} … />
```

The table holds one page, so it adds nothing up: `total: "sum"` shows no figure here. Work the totals out on the server, over all the rows that pass the filters, and pass them in `totals` by the column's id. A column that is left out shows none.

Rows chosen with `bulk` stay chosen from page to page, and all of them reach the action. Those of other pages are as they were last seen, so send the server their keys only: it reads the rows again, and refuses what has changed or gone. The table cannot tell a row that was deleted from one that moved to another page, so call `clear()` when the action is done, and give the table another `key` when it gets another list.

A table with `groupBy` makes its groups of the rows of the page: send them sorted by group. It shows no count and no total for a group then, since a group may go on on the next page; say them in `head` from what the server sent.

Permissions belong to the server. `allowed(items, rights)` only keeps a menu short.

## A table over the whole window, and figures over what it shows

```tsx
const [shown, setShown] = useState<string[]>([]);
<DataTable fill full onShown={setShown} rowKey={(r) => r.id} rows={rows} … />
<Kpis items={kpis(rows.filter((r) => shown.includes(r.id)))} />
```

- `full` adds the button; without it nothing changes. It fills the window of the browser, under menus, dialogs, messages and the side panel, which stands beside it; the browser's own full screen (F11) is something else. What the page holds round the table is out of reach until it is back, so what narrows the rows there and is needed meanwhile belongs in `toolbar`. None of the table's parents may have a `transform` or a `filter` in css. A window of the application's own opens over it when its place in the page is empty before, or made then, and its `z-index` is above `--hd-z-panel` by more than 7; Hadi's need nothing.
- `onShown` is called when the rows, or their order, change, not on each drawing. The keys are of all the rows that pass, on other pages and in closed groups too; with `server`, of the page alone, so figures over all of them come from the server. For a long list keep the keys in a `Set`.

## What a person set, on their account

Widths, order, hidden columns, sorting, filters, saved views, sizes and the narrow menu are kept in the browser. To have them follow the person to another computer, give the provider a `store`:

```tsx
const kept = new Map(Object.entries(settingsOfThisPerson)); // fetched before the page is drawn
const waiting = new Map();
let timer;
const send = () => { if (waiting.size) saveSettings(Object.fromEntries(waiting)); waiting.clear(); };
export const store = {
  read: (key) => kept.get(key),
  write: (key, value) => { kept.set(key, value); waiting.set(key, value); clearTimeout(timer); timer = setTimeout(send, 800); },
};
addEventListener("pagehide", send);

<HadiProvider store={store}>
```

- **It is asked while the page is drawn,** so fetch the settings with the page. When they come later, give a new object then: it is read again.
- **Make it once,** outside the component that draws the provider, and one for each person: another object is read again, and what the first did not keep is lost.
- **`write` is called at every step of a drag.** Keep the value for `read` at once and send it a little later. In `saveSettings` use a request that outlives the page (`keepalive`), and say so when it fails.
- **The names** are `table.<name>`, `views.<name>`, `zoom.table.<name>` and `menu.narrow`. On the server, take the person from their sign-in and not from the request, and limit how many names there are and how long a value is.
- What was kept in the browser before is not moved over.
- **A saved view holds the table's layout, and the page's own filters where the page hands them over:** `pageFilters={{ value: { line, day }, onPick: (kept) => { setLine(…); setDay(…); } }}`. Plain values only (a day as text, not as a `Date`), since a view is kept as JSON. A view can be older than the page: hold each value to what the page knows today. Views saved before have none, and leave the page's filters as they stand.
- One table alone: `state` and `onState` hand over its layout, without its views and its size.

## An application with screens of its own

Import `hadi-ui/adopt.css` in place of `styles.css`. It holds the tokens and the `hd-*` components and styles no plain element, so the screens you have keep their layout. Put `class="hd-root" data-density="compact"` on `<html>`, set the dark theme with `data-theme="dark"` or a class `dark` there, and point your own colour names at the `--hd-*` tokens.


## The frame

```tsx
<AppShell brand="Plant Desk" mark={<Logo />} title={page.name} items={menu}
  start={<DataAge date={importedAt} />}
  onSearch={() => setSearch(true)} searchWords="Order, part or page"
  report={<ReportProblem title={page.name} onSend={sendProblem} />}
  notifications={<Notifications notes={notes} />}
  assistant={<AssistantButton open={asking} onOpen={setAsking} />}
  panel={asking && <Assistant … />}
  banner={!online && <Banner kind="offline" />}
  foot={<Account />}>
```

Every part is left out where the application does not have it. Your own sticky things under the bar start at `var(--hd-bar-size)`.

## Remarks from who uses it

`ReportProblem` makes the picture in the browser and hands everything to `onSend`; it stores nothing and calls no server. In the application:

- keep the remark and the picture behind your own sign-in, and add who sent it on the server, not from the page;
- check the size and the type of the picture on the server;
- say how long they are kept, because a screen may show names and prices. What may not leave the screen stands inside an element with `data-private`: it is covered in the picture.

## The assistant

The library draws and asks nothing. `onSend` gives you the words and the files; keep the key of the model on the server, and send back the answer a piece at a time by changing the last `Turn`. A tool of the assistant calls the same functions and passes the same permission checks as the page. What would change something comes back as a `Proposal` in `body`, and is done by your ordinary function when the person presses.

- The words of the empty panel say that it can also do things. For one that only reads, give your own: `strings={{ askAbout: "Ask about what is on this page." }}` on the provider.
- `note` puts your own words under the box, and `note={false}` none.
- A frame or a colour of your own round the box goes in your own css on `.hd-askbox`. That name stays. Keep it still under `prefers-reduced-motion: reduce`.

## Hadi's rules in your own checks

```sh
npx --no -- hadi-check --save     # once: accepts what is there now, in .hadi-check.json
npx --no -- hadi-check            # fails for each one that was not accepted
```

`--no` keeps npx from fetching a package of that name from outside when Hadi is not installed. From a copy of this repository it runs on any folder: `node bin/hadi-check.mjs ../my-app --warn`.

It looks for colours of your own, left and right, windows of the browser, a missing focus ring, tables and fields drawn by hand, pages on top, and a second kit. Add the second line to the application's checks. `--warn` tells without failing, and `--all` lists everything. Another application in the same repository is left out with `--skip apps/other`; said together with `--save` it stays left out (`skip` in `.hadi-check.json`). A line that must stay as it is says why: `hadi-ok: the colours of the customer's logo`. Each finding is known by the words of its line, in a stylesheet with the selector it stands under, wherever it moves to in the file. So a new one in the place of an old one is told too, unless it reads exactly the same, such as a second bare `<table>`; and an accepted line whose words change is told again. Run `--save` again after repairs. A `.hadi-check.json` from before 0.10.2 holds numbers and still works as it did: run `--save` once, when nothing new is told, and move every copy of the check together, since an older one does not know the new file and tells everything as new. It reads the code and cannot judge the flow of a page; that is the work of the `hadi` skill.

## The gates, checked

`hadi-gate` keeps the gates of the line ("The whole way" in the guide) in the application's repository on GitHub. It needs Node and git, and `gh` signed in to look at comments and to merge, nothing else, so it serves an application that does not use the library too.

```sh
node <hadi>/bin/hadi-gate.mjs init --owner <GitHub name>   # once, in the application
node .github/hadi-gate.mjs report                          # from then on, its own copy
```

`init` writes three files: the check (`.github/hadi-gate.mjs`), its settings (`.github/hadi-gate.json`) and a workflow. They work from the day they are on the main version. Run `init` again from a newer Hadi to renew them; what was set stays, and the change goes the short way with a `decide permission` that names `hadi-gate`. A plan that got its yes before goes on under the lines it was asked about, and the check says which newer ones it had not. The next plan is asked about all of them.

| Option of `init` | Says |
|---|---|
| `--owner a,b` | The GitHub names whose yes counts |
| `--go-on` | The owner has a standing rule to go on without waiting, so a gate may be passed "by rule". The plan of a batch, a page or a repair (`yes 6`) waits for the owner all the same |
| `--merge-releases` | Each merge goes straight to the people who use it: the merge is the release. No page may be left "not seen" then, a task of a batch that is not finished says what keeps it out of sight (`task T001 --hidden "behind the switch …"`) or waits for the whole batch, the check names the version to go back to, and it says when `docs/release.md` is missing or has a line with no answer |
| `--main live` | The branch the people use is not the default one: see "A live branch of its own" below. `no` goes back to the default branch |
| `--papers "decisions/*.csv"` | Files that are no code, beside `docs/` and `.md`: lists and data that change with no piece. Patterns divided by commas, each in a folder and with an ending; `*` stays in its folder, `**/` goes through folders. What the main version says counts, so a change cannot excuse its own files. `no` clears them |
| `--checks "tests, build"` | The application's own checks that must have run, and ended well, on the very version `merge` brings in, by the name of the job alone: `tests` where GitHub shows "CI / tests (pull_request)". A name that holds a comma stands in quotes: `--checks '"Lint, types and tests", build'`. A name that is missed is answered with those that ran. Leave out what does not run on every change of the code. A change of words for people alone is not asked for them, since tests may pass over it: `.md` files at the root and under `docs/`, `.github/` and `.claude/`, pictures under `docs/` and the records in `docs/line/`, and not one file beside them. Any other `.md`, a list of `--papers`, data and settings are asked for as code is. One that did run on it and failed holds it back as always. Where `docs/` is itself a site that people open, look at its build before the merge. Only `merge` looks at it. One that never ran, was skipped or stands on an older commit alone is missed: it is not there to be red. Where the tests are passed over because the same files passed before, let the job run and end green by itself after it found that run, and no run of them that failed or still goes on, instead of skipping the job: a job that was skipped looked at nothing. `no` says that the application has none. Where a merge is the release, `merge` refuses until one of the two is said |
| `--reader <role>` | The one role of the database that may read new tables without a yes for each: the owner's standing yes. In a `.sql` file that is new in the change, `grant select on <tables> to <role>` passes when a plain `create table <name> (…)` stands above it in the same file. The check names each table it opened, and so does `merge`. It passes only when every other `.sql` statement of the change is known to leave that table as it was made: indexes, constraints, comments, its own values, an `updated_at` trigger, and what touches other tables. Everything else waits for the owner's own yes as before, and the check says for what: writing or deleting, another role, a name that was there before, a view, a table filled from another one or by a function, a policy, a new function or a `do` block that looks into a table, `create table if not exists`, `set`, `select`, names in backticks, and any text that databases may read in two ways. The role is written in small letters; one that stands for everyone is refused. The check cannot see what else the role may do in the database, what a function that was there before does, or an old table that was made without `.sql` under the same name: look at the role before naming it, and let the migrations stop at the first error. `no` clears it |
| `--stop` | Claude Code asks the check before it writes a file of code, and does not write it while no piece is open for building. It adds one entry to `.claude/settings.json` beside what stands there |
| `--public` | For a public repository, see below. `no` after an option takes it back |

**What it refuses:**

| | |
|---|---|
| Code without a piece | Every change to the code belongs to a piece in `docs/line/`. Papers alone (`docs/`, `.md`, and those of `--papers`) pass without one, and so does a change that brings back exactly the code of an earlier main version: going back is never held up, and the check says to which version. It starts from the main version as it is now. `back <version>` makes that change: the code as it was, the papers as they are. A version that main went back from does not come again that way, nor with the review it had, and a change to the check itself is judged as always |
| An open gate | Stations 1 to 5 of the piece or of the plan it comes from, as that plan stands on the main version now; the yes to the plan of the build, the tests, the review. A task of a batch may be merged by itself, a page or a repair only when it was tested and reviewed; the next batch waits until the one before was tested and reviewed as a whole |
| A batch without its list | The yes to the plan of a batch, or to one page (`--way page`, one task), `yes 6`, is a yes to saved tasks in `docs/tasks/`. It is refused while there is none, while one has no "Done when", no "Test", no "Checked by" that says ok or names no feature, while one waits for a task that is nowhere, or while an agreed feature is in no task and was not put off with `--later P004` (a batch only) |
| Something left out | The checklist of the piece, `docs/checks/L002.md`, written by `checklist`: a row for each ask in `docs/asks.md` that lands in the piece, each feature and rule of its tasks, nine connected places, what is old or switched off with a row for each part of it, the two drawings, and the pictures: every page and view by its name with a picture of its own, before the yes to the plan and again after the build. The yes to the plan is refused while a row or its "In the plan" is missing, or while any ask lands nowhere; `pass 7` without the builder's proof; `pass 8` and the merge without the reviewer's, and without the coordinator's for the asks, for an own row (E) that is not needed, and for what was not seen. Where the piece changes a page, the remarks S01 to S24 are rows too: the builder (S10 apart) and the reviewer each answer with a picture, a place that opens or a measure in words with its number ("8 rows at 1280×720"). Where a merge is the release, "not seen" is refused for the asks, the pages, the pictures and these remarks. For an ask a line of code or of a test is no proof: a picture, or the row of `docs/tests.md` that says what was done and seen, in quotes. A proof has to open: a file with its line or its words in quotes, or a picture. "Done", an address on the web and the name of a version are none. A box that was committed together with what it is about, or before it, is refused, and so is taking away a row of a checklist or of `docs/asks.md` that is on the main version. What was reviewed and merged is not judged again. A short change needs no checklist. The asks that land in it are answered by their number in the note of `pass 7` and again in that of `pass 8`: `A012: pressed Save twice, one row was written`. "Done" is refused, and so is "not seen" in other words than `not seen: why` |
| A line of the reference left open | Where the work is held to one (the tables with the head "Lands in" in `docs/reference.md` and `docs/reference/`): the yes to the plan is refused while a row lands nowhere, stands there twice, has a number that cannot be read, or stands where nothing would follow it: cut off by a blank line, or under other heads and naming a rule or a piece that is there. Cells that do not stand under their heads are refused too. A list with numbers of the same shape that names none is let be, and any other line of a table there that names what this piece builds is told at the yes, `pass 7`, `pass 8` and by the check. `pass 7` is refused while a row of this piece is still a question, names no file of the application with its line, or has no result of its test; `pass 8` and the merge while the reviewer's is missing. A row belongs to the piece it names, and where it names none, or only one that is finished, short, a plan, or from before the check read these rows, to each piece whose tasks have its rule or feature; where nobody has it by that either and it is not filled, the yes is refused. After the yes a chapter that comes in for the next piece is told and holds nobody up, a row in it for this piece is held; a repair, which has no tasks, is named. A row that stood in the plan when it got its yes leaves it only by a new yes, and one that is on the main version is not taken away: it may move to the file of its chapter. A plan that got its yes from an older check is not asked, and a short change neither |
| Tasks that were not told, or told together | Every task of the batch is told by itself with `task`, after those it waits for. Two with one and the same change are refused; one that brings no code, such as loading the opening stock, says what it brought with `--no-code "…"`. The build does not end while one was not told |
| Code that changed after its review | The review carries a mark of the change, and is for one time: work that was on the main version and was taken back there needs a new one, whatever branch or number it comes with. A newer main version leaves the mark as it is, unless it changed the lines right beside. Then review again: `start 8 --why "…"` and `pass 8`, or `task` once more |
| A short record | `docs/hadi.md`; features with "done when"; rules with numbers; the design sheet; the test sheet; a task that is not done, has no "Done when", "Built" or "Review", or stands on a rule or a feature that is only assumed or proposed |
| A log written over | What is in `docs/line/` is only added to. Going back may take away what came after that version, and nothing older |
| One of the five without the owner's yes | Those written with `decide`, and those it sees itself: in a `.sql` file what `drop` (an index, a constraint, a view, a trigger or a function apart), `truncate` and `delete from` take away, and policies, roles, owners and grants; an agreed rule (`R001`) in `docs/system.md` that reads differently, was replaced or is gone (a rule is open to change while its state begins with `assumed` or `مفترض`, or is `proposed`, `not agreed yet`, `مقترح` or `لسه ما اتفقناش` with a day or a batch beside it at most. Any other words count as agreed, and so does each of these when a yes is told beside it; the check says which words it read); a change to the check, or a workflow that could write its result. A file that says how to go back, `down.sql` or `….down.sql`, is not looked at |

**The owner's yes** is a comment on the pull request that holds one line, such as `موافق L002-D1-3fa9c2` or `approve L002-D1-3fa9c2`. `رفض` or `refuse` with the same number takes it back. The letters at the end come from the words of the decision, so other words need a new yes. What the check found itself must be named in the decision, in the words it prints (`drop table parts`): a yes covers what it names and nothing beside it. `withdraw` takes back a decision that was badly worded or given up. One comment may hold the lines of several decisions. The comment counts when it is from a name in the settings, was written by hand, and was not edited afterwards. What Claude does on GitHub stands under the owner's name, but GitHub notes beside it the application it came through, and the check goes by that note. Where the note is missing from the answer, the comment does not count. It cannot see who sits at a browser: a comment made in one that is signed in as the owner has no such note and is taken for the owner's hand, so no session makes one ("Who gives the owner's yes on GitHub" in `gates.md`). A refusal under the owner's name counts, through Claude too.

**The ready link** is the same yes without typing. `check --pr <number>` prints it, and the run on GitHub does: it opens the page of a new issue in the application's repository with the title `approve L002-D1-3fa9c2 for #12` and what it opens written below, and one press creates it. The check counts it by the conditions of the comment: made by a name in the settings, not through an application, and with a title that was never changed, since GitHub keeps that and nothing of a changed text. The text of the issue decides nothing. Closing it, a label and a remark below change nothing. Changing its title or deleting it ends it, and a no takes it back, as a comment or as the title of an issue. A title that names the decision and is no yes counts as a no from the day it was written, whatever number stands in it, and stays when the title is changed later. A remark below an issue is not read: the no goes to the pull request, and the text of the issue says so. A deleted issue, and a comment that was deleted or rewritten, is gone, since GitHub does not tell what stood there. When a press does not count, the check says so with the number of the issue. What others open is not looked at, nor other issues that Claude opens under the owner's name. The run starts when the issue is made, so the result stands within a minute. It counts for that pull request alone. The application's repository must have issues switched on; without them no link is printed. In GitHub's application for phones the title may be left out: open the link in the browser. Tried on GitHub: a link made by the check, and an issue that Claude opened with that very title, which was refused. Not tried: the owner's own press, on a desk and on a phone.

**A yes from the conversation** opens two kinds, a new cost (`decide cost`) and a change to a calculation (`decide calculation`: a figure, a formula, a limit, a rounding): `agree L002-D1 --says "<the owner's words>"`. It is Claude's record of what the owner said, and the check cannot verify it; it says so each time, with the words. What the owner writes by hand on the pull request stands above it. A yes has one form; a no needs none, and that is so for all of the five. **Whatever the owner writes by hand on the pull request beside a yes or after it holds the yes back until a new one,** since no list of words holds every no and every condition: a plain `refuse` or `رفض` with the numbers of decisions holds those, and any other line holds all of them. Thanks, "yes to the plan", quotes, the lines the check printed itself and a yes that only missed its form hold nothing. The check prints the words it went by. Of a review or a remark on a line GitHub does not say whether it was written by hand, so there only one of 60 letters at most, a line that names a decision, or "request changes" takes a yes on GitHub back: Claude writes to the owner in ordinary comments, and the owner answers there. A comment that was rewritten counts from the day it was rewritten. A no stays when the decision is withdrawn and written again; on another pull request it is not seen. Reviews and remarks on lines are read too, at the next judgement and before `merge`; a comment is judged at once. Deleting data, a step with no way back, permissions, and a rule that is no calculation (`decide rule`) open with the comment only. An agreed rule that changed is taken for a calculation only when it keeps its state and a figure in it or in its worked example is another one than before; the check prints how it read before and how it reads now. A rule about who may do what is `decide permission`.

**What it says without refusing,** since a record cannot be put right honestly afterwards: a short change of more than 20 files of code; a reviewer who answers an ask of a short change in the builder's words; code that was committed while no station was open for it (by the time git holds for the commit); stations that show less than a minute of work, and tasks told within a minute of each other; a task that brought no code; a task that is not in the list that got the yes; a line of the checklist that nobody could look at (`not seen: why`), a column that was filled within a minute of the one before, and a piece in which no ask of the owner lands. The measure leaves out the times of such stations.

**On every push,** to any branch, the check looks at the way so far. It is red for what more work does not close: code while no piece is open for building, a log that was written over or cannot be read, a gate passed by a standing rule that is not there. What is only still open is listed. A branch that carries code without a piece, one of a robot that renews packages for example, is red too. Each push uses about a minute of GitHub Actions; private repositories have a monthly amount of them free.

**Before the first file of code.** With `init --stop` Claude Code asks `hadi-gate hook` before it writes or edits a file. Papers, files git ignores and files outside the application pass. It works in a folder that Claude Code was told to trust, sees what is written with the editing tools and not what a command in the shell writes, and is a reminder, not a lock. It was tested by itself and not inside Claude Code yet: try it once in the application, by asking for a file of code with no piece open.

**What it cannot see:**

- whether what is written is true, or whether a yes "by owner" at stations 1 to 6 was really given: the words are there for the owner to read;
- a line of the reference that never became a row, or that stands in a table of another shape (`yes 6` says how many rows it took in: hold that against the reference), whether the column of the reviewer was filled by another hand or in a commit of its own, whether the result in a row is right, and whether the reviewer worked it out from the reference or copied it, nor a row whose named piece is open and never ends;
- an ask that was never written in `docs/asks.md`, a page or view that nobody named among the pictures, whether a proof shows what its line says, and whether two columns of the checklist were filled by two hands: it sees two commits;
- whether the owner really gave a yes that was written down from the conversation, and whether a rule called a calculation is one;
- whether who reviewed a task is someone else than who built it, and whether a commit carries its true time;
- a tool signed in to GitHub as the owner, such as `gh` on the owner's own computer: to GitHub that is the owner's hand;
- data deleted or permissions changed in code that is not `.sql`, and a cost;
- whether a check of `--checks` tested anything, and who wrote its result: it goes by the name;
- a workflow added on a branch that writes a green `hadi-gate` itself: GitHub shows both as GitHub Actions. The `merge` command judges once more by itself and is not deceived; a rule of the repository is.

**Refusing for real.** The workflow writes the result `hadi-gate` on the version. That blocks the button only when a rule of the repository asks for it: Settings, Rules, a ruleset on the main version that requires a pull request and the status check `hadi-gate` with GitHub Actions as its source, and the application's own checks beside it: the result `hadi-gate` does not wait for them. GitHub gives rules to public repositories on every plan, and to private ones on the paid plans (Pro, Team). Without them merge with `node .github/hadi-gate.mjs merge <number>`: it merges the version it looked at, only when `hadi-gate` and every other check on it are green and those of `--checks` ran, and judges it once more against the main version of that moment. It joins the change into one commit (squash), except into a live branch of its own. A run that was cancelled holds it back until a newer run of the same name has ended well. A cancelled run of the gates themselves does not: their result is read from the version, and judged once more. A change that goes back and nothing else is held up by a check that failed, and by one that did not run or has not ended only until it is said: `merge 12 --unchecked "<what is broken>"` goes on without those, names them, and keeps the words with the merge. It works with GitHub Actions down too, since `merge` judges by itself. A file outside `docs/` that changes beside the going back closes this way, and so does a decision that waits for the owner. When the main version went on with papers meanwhile, merge it in first; the check says so. Someone can still press the button; then the run on the main version turns red and says what went past the gates, though not which of `--checks` was missing.

**One check for all applications.** `init --shared` puts a small file in the place of the check. It finds which version of the check the owner said yes to, gets that very commit from Hadi and runs it, so that a new version reaches the applications without a change in them. In the one application that takes it first: `init --shared first`; the others follow two days after the yes, and nothing shortens that, for an urgent version neither. The settings keep the commit it began with (`shared.from`). `init --shared no` goes back to a check of the application's own. Run `init` from a copy of Hadi's repository.

- **The yes to a version** is one press of the owner's in Hadi's repository, on a ready link: a new issue with the title `approve hadi-gate <the whole commit>`. It counts by the conditions of the other yeses: by a name in the application's settings and through no application. The title it was made with is what counts: a later change of it gives no yes, and takes no answer away. The commit must be on Hadi's main version. `refuse hadi-gate <the commit>` in the title of another issue takes it back everywhere, and so does any other title of the owner's with `hadi-gate` and the first seven letters of the commit that is no yes. The version before it runs again from the next run on. So there must be a version before it: with one alone, a refusal closes every application.
- **On GitHub** this is asked anew at each run. Where nobody answers, or there is no yes, nothing is judged. One question is asked three times before that; then the run is red, says why, and writes `error` over an earlier green result of the pull request where GitHub takes it.
- **In a session of Claude's** the application's repository is often the only one that opens. Then the check runs that GitHub's run judged by last, which is written in the address behind its result, and before the first one the version it began with. It says so. No session and no run ever runs a commit that is not on Hadi's main version, whatever such an address says. `check` and `merge` refuse when the application's repository does not answer either; the steps that only write the record go on.
- **What it costs to have one for all:** a fault in a version reaches every application, which is what the two days and the first application are for; and a version may change what is asked while a piece is under way, so a version has to serve the pieces that began before it.
- **It cannot see** who sits at a browser that is signed in as the owner. The version a session runs is no lock: the result on GitHub is. An answer that was deleted or moved to another repository is gone with its issue, and for the seconds until GitHub lists that a title was changed the new title is believed: both need the right to write in Hadi's repository.
- **When Hadi's repository is gone or closed to others** no change can turn green any more, the one with `init --shared no` neither. That one is merged by the owner's hand on GitHub, past the rule, and the application holds its own check again.

**A public repository.** The workflow runs on `pull_request_target`, so that a change is judged by the check of the main version and not by its own; it reads the change and runs nothing of it. GitHub blocks that event in public repositories by default since December 2026. Allow it there in an Actions event policy, or use `init --public`: it runs on `pull_request` then, and a change could rewrite its own judge, so look at any change under `.github/`. A pull request from someone else's copy of the repository gets no result then. The one that brings the check in is not judged: the main version has no gates before its merge. The papers of the line are as public as the code: what may stand in them is in `SKILL.md` of the `hadi` skill, "Asked".

**Taking the check out** goes the short way like any change to it: `new "…" --way short`, `decide permission "hadi-gate is taken out: …"`, `start 6`, take away the three files (and its entry in `.claude/settings.json` where `--stop` put one), then `pass 6` and stations 7 and 8 as always, the owner's yes on the pull request, and `merge`. The application's own copy is gone by then, so give these last commands from the Hadi folder: `node <hadi>/bin/hadi-gate.mjs …`. The record in `docs/` stays. With `--main`, this change goes straight into the live branch, and from there into the one where work is joined: the other way round nothing is left there to judge the release by.

**The piece that brings the check in** is closed before that merge: `pass 6` to `pass 8`. While it stands open on the main version it speaks for any code, so a push that brings code without a piece is not red. The merge is refused all the same.

**A live branch of its own.** Some applications join their work on one branch, `dev`, the default one on GitHub, and release from another, `master`. `init --main master` puts the gates before `master`:

- What goes into `master` is judged whole: a release is one pull request from `dev`. Every piece in it is finished: tested and reviewed. `merge` brings it in with its commits as they are.
- The first merge into `master` that brings the check in is judged by nobody and is made on GitHub. An application that has the check on both branches already brings the new files to `master` first, in a change of their own: until then `master` has the old one, which does not know of `--main`.
- `pass 8` prints every file the review answers for, those that came by plain commits with no piece too. Who reviews reads them all: the check can see that they were covered, not that they were read.
- On `dev` nothing is refused. Code that lies there before its piece is listed and not red, on `dev` and on a branch that begins there and adds none of its own; a log that was written over is red there too. So code nobody reviewed can stand on `dev`, and does not get further.
- **Never join a change into `dev` as one commit (squash).** The check sees by the commits who filled which column of the checklist, and in which order.
- The review covers all that goes out. Two pieces that were built side by side need one more look at both together before the release: `start 8 --why "…"` and `pass 8` on the one reviewed last. One after the other need nothing.
- The files of the check stand on both branches: GitHub takes the workflow of a comment, and of `pull_request_target`, from the default branch. Code that reached `dev` before the check was there has no piece, so release it first, or together with the change that brings the check in.
- An urgent repair starts from `master`, goes into it by a pull request of its own, and `master` is merged into `dev` at once. So it is after going back: `dev` then loses what was taken back, and the repaired work is brought in anew, as a change that is seen and reviewed. While `master` holds code that `dev` lacks the check refuses the release.
- A yes that needs the owner's hand is written on the pull request into `master`.

**Two branches.** Only what goes into the main version is judged. When two branches took the same number for a piece, `renumber L002` on the one that is not merged yet gives it the next.

**Several sessions at once.** `new` takes the next number after those it can see: here, and on every branch of GitHub, as they were at the last `git fetch`. So fetch, say `new`, then commit and push its file at once, before the work. When the push is refused because somebody else was first, look whether they took the same number: `git fetch`, `renumber L007`, commit, and only then `git pull --no-rebase`. Do it before the owner is asked for a yes on GitHub, since a decision gets a new line with its new number. And give every command its `--piece L008`, for more than one is open.

**Where a deploy starts on a push.** The record changes with every step, so a host or a workflow that builds on each push would bring the same application out again and again. Leave `docs/` and the three files of the check out of what starts a **deploy** (in a workflow of GitHub `paths-ignore: ["docs/**", ".github/hadi-gate.*", ".github/workflows/hadi-gate.yml"]`; a host has a setting of its own for it), unless the application shows files of `docs/` itself. Never leave them out of the **tests**: a check that did not start is missing on that version, and `merge` refuses it.

**The measure.** `report` shows for each piece the time in each station with the wait for the owner apart, the ways back and to where, the release, and the faults of its first 30 days; then the middle time of each station over all pieces. It stands on the page of each run on the main version too. The times are of the clock, nights included. A fault is counted when its repair is opened with `--fault`, by the day it was seen (`--seen`).
