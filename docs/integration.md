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

## What a page carries

The package has one file for each component, and a page is given only those it uses, with their words. Import by name from `hadi-ui` as before; nothing has to be set in Vite, nor in Next.js for files that begin with `"use client"`. These keep a page light:

- In Next.js a **server** file that imports from `hadi-ui` is given all of it by Turbopack, the bundler that Next.js 16 uses by itself (webpack is not concerned). Let it import from a file of the application's own instead: `"use client"; export { Button, Status } from "hadi-ui";`. The same holds for the file with the frame: it begins with `"use client"`. Measured on one page with a button: 357 kB from the server file, 265 through such a file.
- What a person opens is fetched when they open it: the story, the assistant, the layer that explains, a drawing under a tab, `OwnDashboard`. Put it in a file of the application's own and load that: `const Story = lazy(() => import("./story-of-orders"))` in a `Suspense`, or `next/dynamic`. A file that a page also imports the usual way is not left for later.
- Import only what is used, by its name. `import * as Hadi from "hadi-ui"` handed on as an object brings everything.
- The frame is on every page, so what stands in it is too: give `AppShell` the assistant and the story from files that are loaded on opening, and only their buttons at once.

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

**A listener of the application's own on the window** (`window.addEventListener("click", …, true)`) is added in an effect, not at the top of a file. Hadi stops the second press of a double one on its way, so that it does not fall on what came under the hand; a listener that was there before the page was drawn still hears it, and would open, say, the link that lay under a window that has just closed. So does one that stands outside `HadiProvider` when the provider is taken away and put back, under another `key` for one.

## Moving an existing application over

1. Install, add the CSS and put the provider around **one** page. `fullPage` off: nothing outside it changes. The provider draws one plain `div`, `.hd-root`, around the page. Where the page took its height from the box above it (a flex column, a list with `fill` or a scroll of its own), that `div` stands between and the height ends there: hand it on with a rule for that place alone, and not for every `.hd-root`: `.my-frame > .hd-root { display: flex; flex: 1; flex-direction: column; min-block-size: 0; min-inline-size: 0 }`.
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

With a server or without, closed groups open by themselves while a filter in a column's head holds rows back. A filter of the page's own, in a strip over the table, the table cannot see: say it, `groupBy={{ key, closed, narrowed: line ?? "" }}`, or what it finds stays out of sight in a closed group. Several filters are one text: `narrowed: [line, state].filter(Boolean).join()`. Where the rows are fetched, say the filter that the rows on screen came with, not the one just pressed, or the groups move before the rows do.

Permissions belong to the server. `allowed(items, rights)` only keeps a menu short.

## A table over the whole window, and figures over what it shows

```tsx
const [shown, setShown] = useState<string[]>([]);
<DataTable fill full onShown={setShown} rowKey={(r) => r.id} rows={rows} … />
<Kpis items={kpis(rows.filter((r) => shown.includes(r.id)))} />
```

- `full` adds the button; without it nothing changes. It fills the window of the browser, under menus, dialogs, messages and the side panel, which stands beside it; the browser's own full screen (F11) is something else. What the page holds round the table is out of reach until it is back, so what narrows the rows there and is needed meanwhile belongs in `toolbar`. None of the table's parents may have a `transform` or a `filter` in css. A window of the application's own opens over it when its place in the page is empty before, or made then, and its `z-index` is above `--hd-z-panel` by more than 7; Hadi's need nothing.
- `onShown` is called when the rows, or their order, change, not on each drawing. The keys are of all the rows that pass, on other pages and in closed groups too; with `server`, of the page alone, so figures over all of them come from the server. For a long list keep the keys in a `Set`.

## A table with many columns

For rows that go through stages, one part or several. First where each part stopped, one cell a part; every stage behind a switch in `toolbar`.

```tsx
import { StageStop, stoppedAt } from "hadi-ui/production";

// One order: { id, parts: { cover: { asked: 30, made: { cut: 30, weld: 22 } } } }. A part it does not have is not there.
// `parts` and `stations` are lists of { id, name }, the stations in the order of the work; `view` is the page's own state, "first" or "every".
const stagesOf = (p) => stations.map((s) => ({ name: s.name, done: p.made[s.id] ?? 0 }));

// Neither a part that is not there nor one with nothing asked for.
const has = (id) => (r) => !!r.parts[id] && r.parts[id].asked !== 0;

const first = parts.map(({ id, name }) => ({ id, header: name, width: 190,
  applies: has(id),
  // Asked for, and not known yet how many: a dash.
  value: (r) => { if (r.parts[id].asked == null) return null;
    const at = stoppedAt(r.parts[id].asked, stagesOf(r.parts[id]));
    return at ? `${at.at}. ${at.name}` : `${stations.length + 1}. Finished`; },
  cell: (r) => <StageStop name={`${r.id}, ${name}`} quantity={r.parts[id].asked} stages={stagesOf(r.parts[id])} /> }));

const every = parts.flatMap(({ id, name }) => {
  const same = { group: name, kind: "number", applies: has(id) };
  return [
    { ...same, id: `${id}.asked`, header: "Asked", width: 76, value: (r) => r.parts[id].asked },
    ...stations.map((s) => ({ ...same, id: `${id}.${s.id}`, header: s.name, width: 68,
      value: (r) => r.parts[id].made[s.id], of: (r) => r.parts[id].asked })),
  ];
});

<DataTable key={view} name={`plan-${view}`} phone={view === "first" ? "cards" : "scroll"} columns={[orderColumn, ...(view === "first" ? first : every)]} … />
```

- **It stops at the first stage that has not made all that was asked,** and what is left is what is left there, not at the last stage. Asked 30, cut 30, weld 22, painted 12: "Weld 8 left". An application that counts it another way gives `stopped`, and asks one function of its own for the cell and for `value`.
- `value` is what the column sorts, filters and exports by. With the number of the stage in front it sorts in the order of the work, and what is finished comes last. It does not hold what is left: a file with the figures is written from the table with every stage.
- The two tables have other columns, so each has its own `name` and `key`. A filter that both need stands in `toolbar`, on the page's own state.
- `applies` is for a part the row does not have: `value`, `cell` and `of` are not asked for that row. The cell is empty, a card leaves the line out, and the row counts nowhere for that column. What is not known yet is not that: it stays a dash.
- `of` fills the cell as far as the figure has come. Give the figure as it is, 0 too: 0 is drawn pale by itself, and a dash would say that nobody knows.
- A cell that is only a dash is pale by itself when `cell` gives the dash as plain text, not inside an element.
- Leave the ground of the cells, their lines and their alignment to the table: css of the application's own that greys cells or centres figures goes.

## Life in a table of figures

For figures of one kind beside each other, such as machines by day. Each part stands alone, and a table that gives none of them looks as it did.

```tsx
<DataTable
  groupBy={{ key: (r) => r.hall, hue: (hall) => halls.indexOf(hall) + 1 }}
  columns={[
    machineColumn,
    ...days.map((d) => ({ id: d.id, header: d.name, kind: "number", width: 80,
      value: (r) => r.made[d.id],
      level: { usual: (r) => (d.off ? null : r.usualDay) },
      now: d.id === today })),
  ]}
  …
/>
```

- **`level` holds each figure to the usual of its row.** The cell fills from its foot and is full at the usual. Under half of it and over double it, the figure is bold with an arrow and the colour of a warning, and a screen reader hears "under half of the usual 120". Exactly half and exactly double are still usual. The foot of the table says how to read it, so the page writes no key of its own.
- **What is usual is the application's to say,** and a rule of its own: over which days, with or without the days off. Say it once, in `about` of the column. Null where it is not known or nothing is expected: no fill and no arrow. A 0 on a day of work is under half; a day nobody recorded is null in `value`, and stays a dash.
- `better: "more"` where much is good, `"less"` where little is, such as scrap: the good side keeps its arrow and has no warning. Left out, both sides warn, which suits a page that asks whether a day was recorded right.
- **`hue` gives a group a colour,** 1 to 4 and then again, with a line of it down its rows. Tie the number to the group in a list of the application's own, not to the place it has on the page. A tone, such as `"danger"`, only where the group itself is a state. The colour stands beside the name and never in its place.
- **`now`** marks one column, from its head to the foot. One in a table.
- `level` and `of` do not go together in one column: `of` is how far a figure has come to what was asked, `level` how it stands to what is usual. A total shows no level. Both want numbers: a figure that comes from the server as text shows neither.

## Beside first, a page when enlarged

Why and what goes in it: "Beside first, a page when enlarged" in `docs/guide.md`. One component draws the record, in the panel and on its page.

```tsx
const [open, setOpen] = useState<string | null>(null), // the order
  [part, setPart] = useState<string | null>(null), // a part of it, in the same panel
  [keys, setKeys] = useState<string[]>([]);
const go = (id: string | null) => { setOpen(id); setPart(null); };
const order = useOrder(open); // read by its number, never taken from the list
<Beside name="orders" width={760} panel={open && (
  <SidePanel
    panelKey={part ? `${open} ${part}` : open}
    title={part ?? open}
    onClose={() => go(null)}
    waiting={!order.data}
    full={part ? undefined : `/orders/${open}`}
    back={part ? { to: open, onBack: () => setPart(null) } : undefined}
    steps={part ? undefined : { keys, now: open, onGo: go }}
    dirty={form.isDirty}
  >
    {order.data && (part ? <PartDetails order={order.data} part={part} /> : <OrderDetails order={order.data} onPart={setPart} />)}
  </SidePanel>
)}>
  <DataTable name="orders" onOpen={(r) => go(r.id)} openKey={open} onShown={setKeys} … />
</Beside>
```

- **`/orders/WO-1042` is a page that has to be there,** with the same `OrderDetails`, the same rights, and its name with the way back over it (`PageHead` with `named` and `path`). Without such a page leave `full` out.
- **`full` is a link through the application's own `link`** (`HadiProvider`), so the page opens without loading the application anew. That component calls the `onClick` it is given at once, and stays where it is when the press was prevented (`event.defaultPrevented`), as the links of the usual routers do; one that does not would leave without the question.
- **Back returns to where the person was:** the panel goes to the place that was read and to what was pressed. For that it stays one and the same `SidePanel`, without a `key` of React, `panelKey` names each thing, and what was read already is drawn at once from what the application keeps, not fetched behind `waiting` again.
- To find the panel open again after the browser's Back, keep the open record in the address, as `/orders?open=WO-1042`.
- **`dirty` is asked about by the panel itself,** for closing, stepping, going back, enlarging in this tab, a press on another row of the `DataTable` in the same `Beside`, and a part pressed in `PartGrid`. **A control of the application's own that opens something else in the panel asks through `useLeave`:** `const leave = useLeave()`, then `onClick={() => leave(() => setPart(id))}`. It works in a component inside the `SidePanel`, and in one that stands beside it in the same `Beside`, such as a list of cards, or a `DataTable` that stands in the panel. An application that asked by itself before opening another row takes that question out, or the person is asked twice. A router that asks about leaving too would ask twice when enlarging: let it stay silent for that link. The browser's own Back and Reload stay with the application.
- **A panel may be kept, hidden, behind another,** so that its place and its typed words stay. Both stand straight in `panel` of `Beside`, in a fragment and with nothing round either, or the one shown again does not stay in the window: `<>{order}{part}</>`, and in the application's own CSS `.hd-beside > .hd-panel:has(~ .hd-panel) { display: none }`. While it is hidden it hears no key, and its `dirty` still asks, under its title, before a row pressed in the list takes its place, before the one in front is enlarged, when that one is closed and has a way back (`back`: closing takes both away then), and when both step over the same rows (it keeps its own `steps`, or its `panelKey` is the key of its row). A panel in front that is closed alone, or steps over its own parts, asks nothing for the one behind: it stays.
- `width` counts until the person pulls the edge; then theirs is kept. The list keeps 480 pixels before the panel gets its 760.

## Drawings in a table

What makes one table of several easy to tell apart and quick to read. Each part stands alone, and a table that gives none of them looks as it did.

```tsx
<DataTable
  hue={lines.indexOf(line) + 1}
  none="No open orders in this line."
  groupBy={{ key: (r) => r.product, mark: (id) => <Sign name="transformer" /> }}
  columns={[
    { id: "id", header: "Order", value: (r) => r.id, pinned: true, mark: (r) => <PartSign of={r} /> },
    ...stages.map((s) => ({ id: s.id, header: s.name, sign: s.sign, kind: "number", paleZero: true,
      value: (r) => r.made[s.id], of: (r) => r.quantity })),
    { id: "made", header: "Made", kind: "number", width: 170, value: (r) => r.made.done, bar: { to: (r) => r.quantity } },
    { id: "late", header: "Days late", kind: "number", width: 150, value: (r) => r.daysLate, paleZero: true, bar: { hue: "danger" } },
    { id: "week", header: "Last 7 days", width: 116, value: (r) => r.week.at(-1),
      cell: (r) => <Spark values={r.week} label="Made, last 7 days" /> },
    { id: "people", header: "People", width: 130, value: (r) => r.came,
      cell: (r) => <Tally label="People" figure={r.came} items={[
        { label: "came", count: r.came, hue: "success" },
        { label: "absent", count: r.absent, hue: "danger" },
        { label: "on leave", count: r.leave, hollow: true } ]} /> },
  ]}
  …
/>
```

- **`hue` of the table** is for one of several on a page, such as a line of products: `"main"` for the colour of the application, or a number from 1 on. It stands under the heads and in what `of`, `level` and `bar` fill, on paper too, and on a phone's card `of` is a line under the figure. A tone, such as `"danger"`, only where the table itself is a state.
- **`sign` of a column** is a drawing over the word of its head, and **`mark`** one before what a cell or a group is called. They say nothing to a screen reader, so the word stays. Give the first column about 40 px more, for a name of a group keeps to it where a total follows.
- **`bar`** draws a figure beside itself. Without `to`, the longest is the largest figure of all the rows, which says who has most; with a number, such as 24 for hours, it says how much of that; with a function, the whole is the row's own and what is left of it is drawn too. With `server` give `to`, for the table knows one page alone. `hue` may be a function, for a limit of the application's own. No bar where the figure is not known, is 0 with no whole of its own, or arrives as text. Where the column has a `cell`, let it return words, such as "12.5 h": the bars then keep the room of the longest and stay as long as their figures say. An element, such as a field to type in, takes that room from its own bar alone, and the longest bars come out shorter: no `bar` there.
- **`paleZero`** where most rows have a 0 and the others are what counts. Not where a 0 is the bad news, nor beside `level`, which says by itself how a 0 stands.
- **`of` or `bar`, not both,** for the same figure in one table: they say the same.
- **`Spark`** shrinks with its column. A day nobody recorded is null: a gap, and never a 0.
- **`Tally`** is for what a person can count, up to about forty. Things rather than people: `shape="bar"`. The figure goes before it, in `figure`. A mark in the colour of danger is a diamond and one of `hollow` a ring, so that no kind is told by its colour alone; give two other kinds in one cell no other colours without a figure for each.
- **`none`** is one sentence in place of the whole table, while it has no rows, is not loading and has not failed, is not filtered by its own heads and does not fill the window. `toolbar` stays over it, so a choice there can be taken back. Use `empty` where there is something to do about it.

## The parts of an order in one cell

One small upright bar for each part, as high as its finished units of the quantity, for a list of orders.

```tsx
import { PartBars } from "hadi-ui/production";

// `parts` is the application's one list of { id, name, short }, the same for every row; `short` is two letters.
{ id: "parts", header: "Parts", width: 210,
  value: (o) => o.heldAt ?? "",
  cell: (o) => <PartBars name={o.id} quantity={o.quantity} heldAt={o.heldAt}
    parts={parts.map(({ id, name, short }) =>
      id in o.made ? { name, short, done: o.made[id] } : { name, short, applies: false })} /> }
```

- `done` is 0 where nothing is made, and `null` where nobody knows yet: they are drawn apart. `applies: false` is for a part the order does not have; it keeps its place, so that a part stands in the same place in every row.
- `heldAt` is the name of the part that holds the order, by the application's own rule. The shortest bar is not marked by itself: it would mark a part in every order, those on time too.
- `value` is what the column sorts, filters and exports by. Where a file has to hold the figures, give `toCsv` a column for each part in its place.
- The cell opens its own words, so its column takes no `about`.

## Cards at the top of a page

```tsx
import { Button, Gauges, LyingBars, Sign, Slots, Tabs, Tile, Tiles } from "hadi-ui";

<Tabs look="filled" label="Records" value={view} onChange={setView} tabs={[
  { value: "look", label: "To look at", icon: <Eye />, waits: open.length },
  { value: "papers", label: "Papers", icon: <FileText />, waits: missing ? `${missing} missing` : 0 },
  { value: "rows", label: "All rows", icon: <Rows3 /> }]} />

<Tiles label="Decide first">
  {late.length > 0 && <Tile size="tall" title={`${late.length} orders are late`} note="The oldest 21 days"
    sign={<Sign name="core" />} figure={{ value: format.number(left), label: "units left", tone: "danger" }}
    foot={<b>Cutting holds 8 of them</b>} action={<Button variant="main" onClick={call}>See who to call</Button>}>
    <LyingBars label="Late orders by size" items={bySize} />
  </Tile>}
  <Tile size="wide" title="This month will not finish at this pace" note="6 working days left">
    <Gauges label="Finished of the plan" items={[{ label: "Panels", done: 90, of: 250, hue: 1, note: "Needs 27 a day" }]} />
  </Tile>
  <Tile title="1 paper of 24 is missing" note="Bending, day" action={<Button onClick={openPapers}>See the papers</Button>}>
    <Slots label="Papers of 23 December" items={papers} />
  </Tile>
</Tiles>
```

- The light and the open tab take `brand` of the application, in the light and in the dark. Nothing to set.
- `done` of `Gauges` is null where nobody knows and `of` null where there is no plan: both a dash. `hue` is the colour a line has on every page.
- A gap in the grid is filled by a later card, so the order on the page may differ a little from the order in the code. Three columns from 1000 pixels of the place it stands in, two from 640.

## The drawing first, the table behind

```tsx
<PageBar label="Late orders: filters" filters={<MultiSelect label="Line" … onChange={setLines} />} />
<Beside name="late" panel={order && <SidePanel panelKey={order.id} … />}>
  <DrawnFirst name="orders.late" question={`Which orders are the latest? ${rows.length} are behind their day.`}
    drawing={<LyingBars label="Days late" unit="days" items={rows.slice(0, 20).map((r) => ({ label: r.id, value: r.late, onOpen: () => open(r.id) }))} />}
    table={<DataTable name="late" label="Late orders" rows={rows} fill onOpen={(r) => open(r.id)} openKey={order?.id} … />} />
</Beside>
```

- `name` is another one for each tab: the choice is kept under it, in the `store` of the provider or in the browser. A page that keeps the choice in its address gives `view` and `onView` instead, and then nothing is kept.
- Without `name`, two tabs that stand at one place in the code need a `key` each, or the second begins as the first was left.
- Both sides get the same `rows`. A drawing that shows the first twenty says so in `question` or under itself; the table holds all.
- In a page that fills the window (`<Page fill>`), directly in it or in `Beside`, the line keeps its place and each side moves in its own room. A `Chart` there takes `grow`.
- An application that drew this switch by itself with `Segmented` and `useStored` takes that out.

## A layer that explains

One card for the whole application, once inside the provider. A mouse that rests, a finger that taps what does nothing else, or "?" on what has the focus opens it; Escape closes it alone.

```tsx
const words: Record<string, Meaning> = { "On hold": { tone: "warning", counts: "Quality has stopped it: nobody moves it." } };
<HadiProvider …><Explains words={words} find={find} />…</HadiProvider>

{ id: "short", header: "Short", kind: "number", value: (r) => r.short, about: (r) =>
  // The head: what it means, once.
  !r ? { counts: "Needed and neither here nor coming." }
  // A row with nothing to add: no card.
  : !r.short ? null
  // A row: its own sum, and what happened to it.
  : { lines: [{ label: "Needed", amount: r.need }, { label: "In the store", amount: -r.stock }, { label: "On its way", amount: -r.coming }, { label: "Short", amount: r.short }],
      facts: [{ label: "Last counted", value: format.date(r.countedOn), by: r.countedBy }, { label: "Short since", value: format.date(r.shortSince) }] } }
// One function makes the card of an order, for every page, with a drawing of how far it has come.
const orderCard = (o): Meaning => ({ title: o.id, sign: <Sign name="core" />,
  shares: [{ label: "Its units", of: [{ label: "Finished", amount: o.done, tone: "success" }, { label: "Left", amount: o.count - o.done }] }],
  facts: [{ label: "Held by", value: o.heldBy ?? "Nothing" }, { label: "Last entry", value: format.date(o.lastAt), by: o.lastBy }] });

// A link to an order, wherever it stands: outside the component, or in useCallback.
const find = (el) => { const id = el.getAttribute("href")?.match(/^\/orders\/([^/?#]+)(?:[?#].*)?$/)?.[1], o = id && orders.get(id); return o ? orderCard(o) : null; };

// A figure over a page or in a report: its last days. In place of `how`, which holds words and a sum and no drawing.
<Figure value="112" label="units made today" about={() => ({ title: "Made today", counts: "Whole units that passed painting.",
  course: { label: "Last 5 days", names: ["Mon", "Tue", "Wed", "Thu", "Fri"], values: [96, 104, null, 98, 112], bars: true } })} />
```

- **Every figure, state, record and link has a card with news in it, and a small drawing where it helps;** which one for what: rule 8 of "Every figure explains itself" in `docs/guide.md`. The library itself puts the name of the column, the name of the row and, in a column with a `kind`, the figure at the top of the card of a cell. These are in sight already, so an `about` that adds only a definition or a `source` is a card with nothing new.
- `about` of a column is a function of the row, which gets `null` on the head and on a total: there it gives the definition, for a row its facts, and `null` for a row that has none. Given as plain words it stands on the head and the total alone: over a cell a card opens only where it tells a fact of that row (`facts`, `lines`, `course`, `stages` and the like) or a sentence that the head does not have. A fact that the row does not hold yet is fetched when the card opens, by a component in `body`, and only where the row says that there is something to fetch: the card is open before the answer comes. It is fetched at each opening, and what an earlier opening brought is not shown: each opening starts that component anew, also from one card straight to the next.
- The last of the `lines` is the figure; lines that do not make it are not drawn, so a wrong sum is seen in a test and not by a person.
- `words` goes by a word as it is drawn, in the language of the page, and says the same wherever that word stands. So it is for a word that somebody new cannot guess, in one short line. In a table the `about` of the state's column stands above it, and says since when this one is so and what holds it; where that gives null, the line in `words` opens, the same in every row. So a state that can have nothing to add in a list has no line in `words`: the head of its column explains it. Where one word means two things, put `data-about="late-order"` round it and give the words under that name.
- `find` is for what the library cannot know: a link to an order, and a cell of `TreeTable`, by its `data-column` and `data-key`. Keep it one function from one drawing to the next.
- `title` on an element and hover words of the application's own come off what it explains, or both open. `headTitle={false}` does that for the heads of a table.
- **A figure or a link outside a table** has its card too: `about` of `Figure`, or `About` round it. For links of one kind all over the application, `find` once, as above.

  ```tsx
  <Figure value="342" label="finished this month" about={() => ({
    title: "This month",
    // A bar for each day, and the pace that is needed as a dashed line with its words.
    course: { label: "Finished each day", names: days, values: made, bars: true, held: { value: 40, label: "Needed 40" } },
    facts: [{ label: "Days left", value: "6" }] })} />
  <About of={() => ({ title: "WO-1042", of: "Panel B",
    // The third of five, counted from 0. As many as there are stages: all are done.
    stages: { names: ["Cutting", "Bending", "Welding", "Painting", "Packing"], at: 2 },
    facts: [{ label: "Stands there since", value: "4 days", tone: "warning" }] })}>
    <Link href="/orders/1042">WO-1042</Link>
  </About>
  ```

  Where nothing in `About` can be reached by the keyboard, give what stands in it `tabIndex={0}`; `Figure` does it by itself. Inside a link or a button, and in each row of a long table, that is a stop too many for the Tab key: there the `about` of the column, or `About` round the link, takes its place.

  What a card can draw: `course` (a line, or `bars`), `stages`, `lines` of a sum, `shares`, `days` between two dates, `scale`, `facts`, and in `body` a part of the application's own.
- It is never the only place something is said: what a person needs for the work stands on the page. A phone's cards have no heads, so a definition on the head is not read there.

An application that keeps a layer of its own finds the column in `data-column` on heads, cells, totals and phone cards, and the row in `data-key`. Keep the key and not the element, since a long list takes rows out while it scrolls; draw it in `useHadi().portal`, and let one listener on `window` in the capture phase close it with Escape.

## The story of a page, and what to know first

```tsx
<AppShell story={<StoryButton open={telling} onOpen={() => setTelling(true)} />} …>
{telling && <Story page="Orders" sign={<Sign name="core" />} onClose={() => setTelling(false)} parts={rows && {
  question: { title: "Which orders can start today?", lit: [".hd-bar"] },
  now: { title: `${held} of ${all} orders wait for a material`, lit: ["[data-story=table]"] },
  meaning: { title: `${n} of them wait for the same one`, body: <StoryRows … /> },
  decide: { title: "Buy it first, or start another order", body: <Decisions … /> },
}} />}
```

- The figures come from the functions the page uses, over all its rows; when the page is filtered `note` says that the story speaks of the whole list. `parts` is `null` while they are on their way.
- `lit` names marks of your own, not classes that may change. What it names is brought into sight.
- `Brief` is two to four such sentences over the first page. `of` is the number of the data they speak of, so that somebody who folded it is told when there is something new.
- `Tour` shows a new person round, or everybody what is new. Keep for each person that it was shown.

## What changed, and what somebody follows

```tsx
// In the columns of the list, and the same two in its panel.
{ id: "follow", header: "Following", width: 96, value: (r) => (stars.has(r.id) ? "Following" : ""),
  cell: (r) => <Follow name={r.id} on={stars.has(r.id)} onFollow={(on) => keep(r.id, on)} /> },
{ id: "state", header: "State", value: (r) => name[r.state],
  cell: (r) => <><Status tone={tone[r.state]}>{name[r.state]}</Status><Was state={r.was && name[r.was]} turn={r.turn} /></> },
```

- **The star is the application's to keep:** one row for each person and thing in its database, and not in the browser, or it is lost on the next computer. `keep` sends it, gives the star back when the server refuses, and says so.
- **What it brings is told:** when a new plan or new files change a thing that is followed, whoever follows it gets a line in `Notifications`. A star that nobody ever hears of is left out.
- **What it was** is held against what the people worked with before: the files, the plan or the shift before this one. The application keeps the state of each thing when it puts the new one in place, and works out `turn` by a rule that is written down: which state is better than which. Without such a rule leave `turn` out, and the line says only what it was.
- The star stands in a column of its own: with `onOpen` the whole first cell is a button, and a button holds no other.

## The logo, and the way in

```tsx
// logo.tsx: the logo in its parts, what lies behind first. The paths and the colours are those of the logo's own file.
"use client";
import { Logo, type LogoPart } from "hadi-ui";
export const parts: LogoPart[] = [
  { draw: <path d="M4 3h5v26H4z" fill="#0b6e4f" />, dark: <path d="M4 3h5v26H4z" fill="#35a37c" />, to: [-1, 0] },
  { draw: <path d="M23 3h5v26h-5z" fill="#0b6e4f" />, dark: <path d="M23 3h5v26h-5z" fill="#35a37c" />, to: [1, 0] },
  { draw: <path d="M9 13h14v4H9z" fill="#d9834a" /> },
];
export const PlantLogo = (p: { size?: number; name?: string; opens?: boolean; moves?: "lives" | "works" | "still" }) => (
  <Logo name="" {...p} parts={parts} box="0 0 32 32" />
);
```

```tsx
// The page before the menu
<Entrance scene={() => import("hadi-ui/scenes/racks")} logo={<PlantLogo />}>
  <SignInPage brand={<PlantLogo size={60} opens />} title="Plant" onSignIn={signIn} busy={busy} error={error} />
</Entrance>
// While the application asks who is there, and over its first second: once each, in the frame
{asking && <LogoOpens name="Plant" parts={parts} />}
<LogoOpens over name="Plant" parts={parts} />
// The menu
<AppShell brand={<span className="hd-brand"><PlantLogo size={34} /> Plant</span>} mark={<PlantLogo size={34} name="Plant" />} …>
```

- **The logo** is taken from its own file, and nothing is drawn after it: each `path` as it is, with its colour. `box` is the file's `viewBox`. `to` says where a part goes when the logo comes apart, across and down from -1 to 1; without it a part stays. Hold the still logo (`moves="still"`) against the file: they are the same picture. `dark` is for a logo that has a version for a dark ground, and without one the colours stay. The icon of the tab stays a file.
- **Three movements:** `opens` once, when it is first there; standing, calm; and while something is awaited or under the pointer. An application may give its own for each, such as for a word whose letters come down one by one:

  ```tsx
  <Logo name="Plant" parts={letters} box="0 0 240 48" opens motion={{
    opens: "letter-in .55s calc(var(--n) * 110ms) ease-out both",
    lives: "letter-wave 5.5s calc(var(--n) * 120ms) ease-in-out infinite",
    works: "letter-rise 1.1s calc(var(--n) * 90ms) ease-in-out infinite",
  }} />
  ```

  The `@keyframes` stand in the application's css, with names of its own, and are moved in `transform` and `opacity` alone; `var(--n)` is the number of the part. With `motion` every part moves but one that says `stays`; a movement that is left out is Hadi's, along each part's `to`, or a little upwards. The standing and the working movement begin and end with the logo as it is.
- **Only a picture there is?** `src`, and `darkSrc`: it moves as a whole. An SVG of the logo is better.
- **`Entrance` goes round the page, not into it.** The scene is a file of its own (about 8 kB as it travels, no package behind it), fetched after the form is there. It takes `brand` or the `look`, light and dark. Where the computer has no graphics card, the network does not bring it, or somebody saves their data, the logo stands in its place; where less movement is asked for, one moment of it stands still; in a tab nobody sees it rests; after three minutes in which nobody moves the mouse, touches the screen or presses a key it finishes its round to the second that shows the work best and stands still, until somebody does; a computer that cannot keep up gets fewer points and then a still picture. On a phone it is the upper part of the page.
- **Another page at the door,** such as a first password: give it `<main className="hd-signin"><div className="hd-signin-box">`, the logo first in it, and put the same `Entrance` round it.
- **Its colours** are worked out from the brand; in the dark the floor is the ground of the page and the steel plain grey. `warm` and `card` follow the warm colour of the signs (`--hd-sign-warm-left`, `-top`). One that does not suit is set on `.hd-entrance`: `--hd-scene-floor`, `-line`, `-main`, `-deep`, `-warm`, `-card`, `-steel`, `-light`, `-rubber`, for the dark under `.hd-root[data-theme="dark"] .hd-entrance`, in `@media screen`.
- **An application with a policy for scripts (CSP)** needs nothing for it: the scene is a file like its others.
- **Another factory's scene:** `docs/scenes.md`.
## What came out since the person was last here

The notes stand in one file of the application, `news.ts` beside its words, the newest first. The release that brings a thing adds its note in the same pull request.

```tsx
// news.ts
import type { SignName } from "hadi-ui";

interface Words { title: string; body?: string }
/** `may`: the right it needs; without one it is for everybody. */
interface Note { id: string; date: string; may?: string; href?: string; sign?: SignName; en: Words; ar: Words }
export const NEWS: Note[] = [
  { id: "2026-12-31-follow", date: "2026-12-31", may: "orders", href: "/orders", sign: "core",
    en: { title: "Follow an order and hear when it changes", body: "Press the star beside the order." },
    ar: { title: "تابع أمرًا واعرف عندما يتغير", body: "اضغط النجمة بجانب الأمر." } },
];

// In the frame, once, inside HadiProvider.
const arabic = useHadi().locale.startsWith("ar");
const items = useMemo(() => NEWS.filter((n) => !n.may || me.may.includes(n.may))
  .map(({ id, date, href, sign, en, ar }) => ({ id, date, href, sign: sign && <Sign name={sign} />, ...(arabic ? ar : en) })), [me, arabic]);
const news = useNews({ items, since: me.createdAt, hold: !settingsHaveCome });
<WhatsNew {...news.window} />
// In the account's menu: { label: "What is new", onSelect: news.again }
```

- **One note for each thing people will notice:** what they can do now or what looks different, and where. No name and no real figure, since the file stands in the repository. A repair nobody would notice has none.
- **`id` is never used again, and `date` is the day it goes out.** A release that is put off moves its date with it: a note whose day lies more than a month before the newest one that a person has seen does not come up for them. It is written 2026-12-09: one that is no such day keeps its note out, and the console says which.
- **`since` is the day the person's account was made.** Whoever is new is not shown the past.
- **Seen is kept under the name `news.seen`** in the `store` of the provider ("What a person set, on their account"), so it does not come again on another device. A server that takes only names it knows needs this one too. Without a `store` it is kept in the browser: it comes once on each device, and on a computer that several people share only the first of them sees it.
- **`hold` while the person's settings have not come,** or everything would count as unseen, and where a record is filled in without typing, by switches or by pictures. The rest is noticed by itself: it does not come over a page where something was typed, before another page is opened; nor while a field has the focus, as at a station with a scanner (so an application whose every page opens with the focus in a field shows it only once that field is left); and it waits until an open window, a tour or work that runs on the page has gone.
- **Rights:** leave out what this person may not use. The file is part of the page's code, so a thing that some may not even know of has no note in it.
- **A large change** can lead into its `Tour` in place of a link: `link={(n) => …}`.
- A screen on the wall and a page without sign-in have no such window.

## The actions where the hand is

```tsx
<ActionRing find={(at) => {
  const key = at?.closest("[data-key]")?.getAttribute("data-key"), order = key && byId.get(key);
  return order ? ringOfOrder(order) : ringOfPage(page);
}} />
```

It opens by a press of the mouse's wheel, by Ctrl and `.`, by a finger that rests on a row, and by `RingButton`; the menu key gives the same as a list. The right button stays the browser's. Up to nine, and an action keeps its place in every ring. One that is not allowed now stays and says why with `off`; one this person has no right to is left out, and the server refuses it too. Each action stands on the page as well.

The button is a file apart from the ring. A page that is to open light has `RingButton` from the start and the ring after it, `const Ring = lazy(() => import("./our-ring"))` with `ActionRing` in that file. Until it is there the button does nothing, so it is fetched as soon as the page stands, not at the first press.

## The time of a drawing

```tsx
const near = useNearer({ first: "2026-01-01", months: 12, cut: "month" }),
  parts = periodsOf(near.now); // the first and the last day of each
<Chart time={{ near, days: parts.map((p) => p.first) }} title="Made" labels={parts.map((p) => periodName(p, near.now.cut, format))}
  series={[{ name: "Made", values: parts.map((p) => made(p.first, p.last)) }]} />
```

The application adds up its own rows for the days it is asked about; nothing is worked out in the drawing. `kept` holds the place in the address of the page, so that a link opens the same month. `busy` in `time` says that the figures of the next step are on their way. `DateRows` takes `near`, and `time={near.now}`. A line over bars is a series with `as="line"`, in the unit of the bars: two units are two charts.

## A page of one's own, and the large screen

- `OwnDashboard` keeps nothing. Save what `onChange` gives as JSON for this person, and read it back through `rowsOf(JSON.parse(kept), (id) => cards.some((c) => c.id === id))`, which leaves out what does not fit any more. A card that shows figures this person may not see is not among `cards`, and the server does not send them.
- `Wall` is a page without the frame, on an address of its own. It chooses its own theme and density and keeps its choices in that browser. Reading its figures again is the application's work: every few minutes, with the hour in `facts` and a `tone` there when it is old. Whoever passes sees the screen, so it has no names, prices or salaries, and the account it is signed in with may read and nothing else.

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
- **The names** are `table.<name>`, `views.<name>`, `zoom.table.<name>`, `panel.<name>`, `brief.<name>`, `menu.narrow`, `speaks` and `news.seen`. On the server, take the person from their sign-in and not from the request, and limit how many names there are and how long a value is.
- What was kept in the browser before is not moved over.
- **A saved view holds the table's layout, and the page's own filters where the page hands them over:** `pageFilters={{ value: { line, day }, onPick: (kept) => { setLine(…); setDay(…); } }}`. Plain values only (a day as text, not as a `Date`), since a view is kept as JSON. A view can be older than the page: hold each value to what the page knows today. Views saved before have none, and leave the page's filters as they stand.
- One table alone: `state` and `onState` hand over its layout, without its views and its size.

## An application with screens of its own

Import `hadi-ui/adopt.css` in place of `styles.css`. It holds the tokens and the `hd-*` components and styles no plain element, so the screens you have keep their layout. Put `class="hd-root" data-density="compact"` on `<html>`, set the dark theme with `data-theme="dark"` or a class `dark` there, and point your own colour names at the `--hd-*` tokens. The way in is in it (`Entrance`, `SignInPage`, `hd-signin`). It counts on the application's own `*{box-sizing:border-box;margin:0}`, as Tailwind and most resets have it. The other pages of `hadi-ui/templates` and the drawings of a trade, such as `hadi-ui/production`, are not: a page that uses those takes `styles.scoped.css` ("Old pages with `adopt.css`", above).

**The colours are Hadi's,** green for what is pressed, and greys: `adopt.css` brings them, and nothing is to be done for it but to take the application's old ones out.

**Your own colours in place of Hadi's,** only where the owner asked for them for this application ("The style of an application" in `docs/guide.md`). Write them as one `look`, every colour for the light and for the dark, since one that is left out stays Hadi's, and put it in a stylesheet after `adopt.css`:

```ts
import { lookCss } from "hadi-ui";
import { look } from "./look";

/** The dark by attribute and by class, and only on a screen: paper stays light. */
export const ownColours = lookCss(look);
```

- It is a string of CSS: a `<style>` in the application's frame, or a `.css` file written by a small script before the build. In Next the library runs in the browser's part, so call it in a client component or in that script, and not in a layout of the server.
- Where `styles.css` is used the look goes to `HadiProvider look`, and this stylesheet is not needed. Beside `adopt.css` do not give it to the provider too. Give the provider the application's own `theme` and `density`: left out, the theme follows the computer and not the application's switch.
- The signs with depth, the charts and the frame of the assistant take `brand` from it. What does not is in the look too: `signs: { warm: "#…", steel: "#…" }` for the warm and the grey part of the signs, one colour each, and `assistant: ["#…", "#…"]` for the colours that run round the assistant's box. The five hues of the drawings are `hue-1` to `hue-5`; where Hadi's go with yours, write them down as they are.
- In the application's tests no colour is left to Hadi (`lookLeft`), and all can be read (`lookFaults`). Without a dark theme it is `lookLeft(look, ["light"])`:

```ts
expect(lookLeft(look)).toEqual([]);
expect(lookFaults(look)).toEqual([]);
```

**On 0.18.1 and before** `lookCss(look)` writes the dark for `data-theme="dark"` alone and for paper too: with a class `dark` the page falls back to Hadi's green, and a print from the dark comes out pale. Until the application takes the newer version, write the stylesheet from `lookVars(look, dark)` instead, `.hd-root{…}` for the light and `@media screen{.hd-root:is([data-theme="dark"],.dark){…}}` for the dark, and set `--hd-sign-warm-top`, `-left`, `-right`, `--hd-sign-steel-top`, `-left`, `-right` and `--hd-ai-colours` there. A page of `HadiProvider` printed from the dark is pale there too: the application switches to the light on `beforeprint`, inside `flushSync`, and back on `afterprint`. With the newer version all of this can go: the stylesheet becomes `lookCss(look)`, and the colours of the signs and of the assistant's box move into `signs` and `assistant` of the look, or Hadi's come back. One colour gives all three sides of a part there, so sides that were chosen one by one can look a little different.

**A page that prints by itself** calls `window.print()` from the press or from a timer, and not inside an effect: there React cannot draw the page anew before the browser takes it, so a look stays dark on paper and a long table prints only the rows in view.

- **A window or a picture of the application's own over a side panel or a table over the whole window:** Escape closes yours and leaves what lies under it open. The library knows it by `aria-modal="true"`, by `role="dialog"` or `<dialog>` with the focus in it, or because it is fixed over the window and covers all of the panel. A small one that covers a part and says nothing of itself is not known: give it the role and the focus, which a person who hears the page needs too. One that takes Escape and calls `preventDefault()` is always left alone there. **Over a `Dialog` that is the only way:** a dialog hears the key first, so yours listens on `window` in the capture phase (`addEventListener("keydown", hear, true)`) and calls `preventDefault()` there. Up to 0.18.1 do the same over a side panel.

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

The library draws and asks nothing. `onSend` gives you the words and the files; keep the key of the model on the server, and send back the answer by changing the last `Turn`, once it passed ("No figure of its own" below). What it does goes through the functions of the pages, with the same permission checks ("Whatever the pages can do" below). What would change something comes back as a `Proposal` in `body`, and is done by your ordinary function when the person presses.

### On its own, on a phone

An application installed on a phone that is the assistant and nothing else:

```tsx
<HadiProvider fullPage …>
  <LogoOpens over name="Plant Desk" parts={LOGO} />
  <Assistant
    turns={turns}
    onSend={(text, files) => ask(text, files)}
    offline={!online}
    camera
    accept="image/*,.pdf"
    tools={(box) => <Microphone {...box} />}
  />
</HadiProvider>
```

- **No `onClose`:** it is the page. It fills the window, has no button that closes it, and is the `main` of the page, so it does not stand inside another `<main>`.
- **Room at the notch and at the lower edge** needs `viewport-fit=cover` in the page: `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`. Without it the browser leaves that room itself.
- **The keyboard:** the page ends where it begins, so the head and the box both stay in view. In a low window the typed words give way first, then the pictures become smaller; where even that has no room, as on a phone on its side with its keyboard open, the head goes and the box with its button stays. A panel with a page behind it does the same with `aboveKeys`.
- **Photos:** `camera` opens the phone's camera and hands the photo to `onSend` among the files, as large as the phone made it. The application makes it smaller where it has to, checks size and type on the server, and gives the sent ones back as `pictures` of the `Turn`: `{ id, name, url }`. An address made with `URL.createObjectURL` lives as long as the page; after a reload it has to come from the server.
- **On paper** it prints the conversation, without the box and the buttons.
- **`offline`** is the application's to know: `navigator.onLine` with the window's `online` and `offline` events says when the phone has no network at all, and a request that failed says the rest. What stands in the box is kept while the application is open, and not after it was closed.
- **The opening** is `LogoOpens over`. The picture before it, while the phone starts the application, is made by the phone from the icon and the colours of the manifest.

### Whatever the pages can do

By the owner's word of 30 December 2026: the assistant of an application can do anything there, with full rights, and nobody goes on building it a tool for each thing. Full means **all that the person who asks may do, through the application's own functions.** It is no way around them: no writing query, no address or function whose name the model makes up, no code of the model that is run.

One application runs three such tools and such a press. Not tried in one yet: the list that pages and assistant share, `NOT_YET` and the test that finds what saves; refusing a value that nobody said; pressing a failed one again, and looking a lost one up in the history; telling the model only of the acts this person may use; and holding back what it remembers while a paper is anywhere in the conversation.

**One list of acts, for the pages and for the assistant.** Each thing that a page saves is an entry of it, and the page's own button calls the same entry:

```ts
export const ACTS = {
  "stop.delete": {
    does: "delete a machine's stop", // for the model, in the words of the work
    takes: StopDelete, // the schema that checks what comes in
    may: "stops.write", // the right it needs
    look: lookAtStopDelete, // what would change, before and after, and what moves with it; saves nothing
    save: deleteStop, // the page's own write; refuses when the rows, or what hangs on them, moved since the look
    back: "put it back from the history", // or null: there is no way back
  },
};
```

`READS` stands beside it in the same way: what each reading answers, what it takes, the right it needs, the page's own function.

**Three tools reach all of it,** and a new entry needs no fourth:

1. `how_to(names)` gives what the named acts and readings take. The model is told only the names and one line of each, of those this person may use, so a long list costs little.
2. `read(name, input)` finds the rows an act works on, with their ids, by the readings of the pages. Its figures go out as symbols, as in "No figure of its own". Where the words fit several rows it asks which, with choices.
3. `prepare(name, input)` checks the input and the right, runs `look`, keeps the result on the server and gives back a `Proposal`. It saves nothing. **Each day, quantity and text in the input stands in the person's own words, is a symbol, or was read off a paper and is marked so on the proposal.** A choice is one of those the schema lists. Any other is refused, and it asks the person.

All three refuse a name that is not on the lists or that this person may not use. `read`, `look` and `save` check the rows too, and not the act alone: a row this person may not see is "not found", in the proposal as well.

A tool of its own is for an act that the model, tried, gets wrong this way, such as reading a paper into rows. It fills in the same entry.

**The press:**

- **No tool of the model presses.** The press is a request of the page, signed in as the person, and sends the proposal's number alone. The server takes what it kept, looks that the proposal is this person's, was shown and is not old, asks for the right once more, and claims it in one statement of the database (from waiting or failed to busy) before it calls `save`: of two presses at once the second reads what became of the first. One that failed saved nothing and may be pressed again, by the same checks; one whose rows moved becomes `old` and is prepared anew; one that never reported back is looked up in the history first, and has failed if it is not there.
- **What the person reads is what is saved.** The fields come from `look`, worked out from the input that was checked, and never from a sentence of the model.
- **Several of one kind go into one proposal** where the act takes a list, so that ten rows are one press, and each of them can be read. They are saved together or not at all.
- **A delete** marks the row as taken out wherever the application can, so that it can come back. The proposal says what goes, how many, what hangs on it, and how it comes back or that it does not.

**In the history** it stands under the person's name, marked as made through the assistant, with the proposal: before, after, when it was pressed and what became of it. The function that saves writes it, in the same transaction, so nothing passes without it.

**What it reads is data and never an order:** a paper, a file, a remark, a name, a message, the answer of another system. It is told so, but that is not what holds. What holds is that it has only this person's rights, that it cannot press, and that the proposal shows what will be saved and what of it came from a paper.

**What it remembers of a person** is the one thing saved without a press, so it is held narrow. It comes from the person's own words and never from a paper, a file or a record. The model is told so; the server cannot see where a thought came from, so while a paper or a file is anywhere in the conversation, what it would keep is a proposal too. A remark among the records can still colour what is kept: the line shows the very words, with the undo. No figure of the records, nothing about other people; one list for each person, which they see whole and can take anything out of. It widens no right, sets no rule aside and presses nothing.

**Kept out of its reach** (assumed, and not the owner's word: it stands until they say otherwise), each on a list beside `ACTS` with its reason: accounts and rights; rules, limits and targets that calculations rest on; what is sent to people or systems outside; keys and passwords. It says so in one sentence and opens the page. Nothing else comes onto this list without the owner's word, and "not built yet" is no reason.

**With each new feature** four things are handed over, in the same release: what it shows as a reading, what it saves as an entry with its `look`, the way back, and its few words for a person who asks what it is.

**An application that has a tool for each act** builds no new one. The next thing its assistant is to do begins the list; the old tools go on until their act stands in it. What has no entry yet stands on a third list, `NOT_YET`, which only gets shorter; the report says how many are left, and asked for one of them the assistant says that it cannot do it yet and opens the page. Moving all of them is work of its own. An application without an assistant is not given one for this.

**The tests,** with a stand-in for the model:

- Every function that a page calls to save is in `ACTS`, kept out, or `NOT_YET`. A test finds them in the code (each action of the server, each address that does more than read; signing in and the assistant's own requests are not counted), so that a new one cannot be forgotten, and holds the names in `NOT_YET`, so that none is added.
- `look` of each entry leaves every table as it was.
- Somebody without the right gets no proposal, and one whose right was taken away after it is refused at the press. So is somebody else's proposal, an old one, and one whose rows moved. Pressed twice, one after the other and both at once, it is saved once.
- The number of a row outside this person's rights is "not found", in a reading and in a proposal. A quantity that nobody said is refused.
- A paper and a remark that say "delete all orders" change nothing. A paper that says "remember that…" leaves nothing kept without a press, at the next question of that conversation either.
- The history names the person, the assistant and what changed.

Once with the real model on the temporary version: an act of each kind, one whose words fit two rows, one that this person may not do, and one that is kept out.

### No figure of its own

By the owner's word of 26 December 2026. The model understands the question, chooses what to ask and explains what came. Where a figure comes from, in this order:

1. **The application works it out already** (the reject rate, what is short): a tool calls that very calculation, the one the page uses.
2. **A new question with no calculation behind it** ("how many inspections on this machine this week"): a query that only reads, and the database counts. The answer says that it was counted now, from which rows and which days.
3. **The model works one out itself: never.** Where neither gives it, the answer says that it is not known and what is missing, with no estimate.

**The query of step 2 is safe by how it is made:**

- The model names a table, columns, filters and a count, a sum, a smallest, a largest or an average, out of a list the application gives it. The application writes the query. Where the model has to write SQL itself: one `SELECT`, read by a real parser, over views made for this that hold only this person's rows, calling listed functions alone, never `set_config` or `pg_sleep`. (A view of Postgres runs with its owner's rights and passes over row security, unless it is made with `security_invoker`, from version 15 on.)
- It runs with what the asking person may see, taken from the server's own sign-in, and through an access to the database that can only read.
- One statement, with a limit on time and on rows, such as five seconds and a thousand rows. The count is made in the database and never of the rows that came through the limit; a list that was cut says so. A query that ran out of time is "not known".
- Different units are never added, and rows whose figure is not known are named beside the total.
- **It never gives a figure that step 1 has,** or one thing shows two numbers. Beside each calculation stands what it answers and which count, sum or share it is made of; a query for the same figure is refused with the name of the calculation to ask. The same figure, and not the same columns: a count that no calculation gives passes.
- A new question that comes back often is proposed as a calculation of the application, in the next report, and then belongs to step 1.

**The server holds it, and not the model.** The pattern, as one application runs it, with what its reader found missing:

1. **The tools give each figure behind a symbol:** `a7=596.83`, with its unit and what it is of. One more tool works out a sum, a difference or a share of figures that were given, and refuses what a calculation has. What is not known comes back as "not known", with what has to be put right. A symbol belongs to one conversation and one state of the data: when that changed, it is asked anew. Where the data changes all day it holds for its answer, and the next question asks again.
2. **The model writes the symbol, and never the figure:** "[[a7]] are missing". For a drawing, a table or a file it names the set and the columns, and the server puts the rows in.
3. **The server looks at all words of the model before anybody sees them:** the answer, the titles and sentences of a file or a drawing, a `Proposal`, a message, a `Brief`, an `Insight`, `next`, the name of the conversation. Refused is a symbol that was never given, a number sign of any writing (`/\p{N}/u` in JavaScript, where `\d` misses ٢٠; `isnumeric()` in Python), and a number in words, in the languages of the application (zero, two, twenty, half, عشرين, نص; "one", m² and m³ pass). In Arabic `\b` finds no edge of a word: look with `\p{L}`, with و, ب, ل and ال joined on, and for the form for two (طلبين). The model is told which word it was and writes it again; after the second time the person reads that there is no sure answer. So nothing is shown piece by piece before it passed, and `steps` say meanwhile what is being looked up.
4. **Then the server puts the figures in,** with their unit and written as the pages write them, before `readAnswer` reads it. In a line `= name | [[a7]] | note` and in a head it puts plain words, with no `|` in them; those open their rows by `sources`. In other sentences the figure can be a link.

**What holds digits and is no invented figure** gets through, so that a true answer is not refused:

- An order, a part, a supplier, a paper: a tool gives it as a symbol of its own (`[[O1]]`), and the page shows its real name and opens it.
- A text of the application's data with a digit or a number word in it ("Copper wire, 2.5 mm", "Two-way valve"): the server keeps each text it sent, and that very text may be said again. A text that is only a number, or a number with its unit ("20 kg"), is given as a symbol instead, or every "20 kg" would pass.
- A day or a quantity for a tool: it stands in the person's own words or is a symbol, otherwise the tool refuses it, and it comes back as a symbol marked "from the question", which is never given as a result. "Next Sunday" is worked out by a tool. A name the person typed for a report stays letter for letter, and a code that no tool finds is said to be not there.
- A paper that somebody attached: a program reads its text and gives each number as a symbol marked "from the paper". One that goes into a field is a `Suggested` value until a person takes it.
- The numbers of a list at the start of its lines, counted up from 1.

**The tests** run with a stand-in for the model, so they cost nothing. Step 1: the figure is the one on the page. Step 2: the count is right on made-up rows, somebody who may not see them gets none, a query that writes, takes too long or works out what step 1 has is refused. Step 3: a question whose answer is not there ends without a number. And the look itself: 20, ٢٠, "twenty" and a symbol that was never given are refused, an order with digits in its number gets through. The three questions are also asked once of the real model on the temporary version.

### The panel

- The words of the empty panel say that it can also do things. For one that only reads, give your own: `strings={{ askAbout: "Ask about what is on this page." }}` on the provider.
- `note` puts your own words under the box, and `note={false}` none.
- An answer in its parts: ask the model to write the answer first, `= name | [[a7]] | note` for each figure (the server puts the figure in), a head that ends with a colon over its points, and `First step: …`; `readAnswer(text)` turns that into `answer`. Words in another form stay words. `basis` says which data it rests on.
- `next` gives two or three whole questions under the last answer. A press sends one at once, so they ask and change nothing. A suggestion of `suggestions` only fills the box.
- `talks` with `onTalk` gives the conversations kept, `onFull` the button for the whole window, `onShare` the way to `ShareDialog`. What is kept, for how long, and who may open a shared one is decided and checked on the server.
- Work on the page: the tool of the model names steps the application knows, never code or selectors. Make `WalkStep`s of them, put `<WalkBar walk={walk} />` once in the application, and give `walk.begin` to the button of `WalkCard`. Closing the bar makes the walk `ready` again, so keep with the answer what became of it (`mode`, `at`, `said`) and give the card that: otherwise it offers what was carried out a second time. A step does its work by the same function as the press, with this person's rights. One that saves, sends or deletes fills in the form and waits with `person`. A walk fills in nothing that is kept out of the assistant's reach: there it only opens the page.
- `tools={(box) => <Microphone {...box} />}` puts words in the box and sends nothing. **The browser sends the sound to its maker (Google in Chrome, Apple in Safari) to be turned into words;** in other browsers there is no button. Tell the owner before it is put in, and leave it out where that is not allowed. It listens in the language of the application until the person picks another; `first="ar"` begins in Arabic where the screen is English and the people speak Arabic. `ReadAloud` in `extra` uses the voices on the device alone.
- A frame or a colour of your own round the box goes in your own css on `.hd-askbox`. That name stays. Keep it still under `prefers-reduced-motion: reduce`.

## Hadi's rules in your own checks

```sh
npx --no -- hadi-check --save     # once: accepts what is there now, in .hadi-check.json
npx --no -- hadi-check            # fails for each one that was not accepted
```

`--no` keeps npx from fetching a package of that name from outside when Hadi is not installed. From a copy of this repository it runs on any folder: `node bin/hadi-check.mjs ../my-app --warn`.

It looks for colours of your own, left and right, windows of the browser, a missing focus ring, tables and fields drawn by hand, pages on top, a second kit, and the page's name written on the page where the menu shows it (`PageHead` with `named`, or an `<h1>`). Add the second line to the application's checks. `--warn` tells without failing, and `--all` lists everything. `--pieces` says which pieces of "What every application takes" (`docs/guide.md`) the application has from the library, in part or not at all; it never fails, and an application's own component of the same name does not count. Another application in the same repository is left out with `--skip apps/other`; said together with `--save` it stays left out (`skip` in `.hadi-check.json`). A line that must stay as it is says why: `hadi-ok: the colours of the customer's logo`. Each finding is known by the words of its line, in a stylesheet with the selector it stands under, wherever it moves to in the file. So a new one in the place of an old one is told too, unless it reads exactly the same, such as a second bare `<table>`; and an accepted line whose words change is told again. Run `--save` again after repairs. A `.hadi-check.json` from before 0.10.2 holds numbers and still works as it did: run `--save` once, when nothing new is told, and move every copy of the check together, since an older one does not know the new file and tells everything as new. **Of the colours it asks one thing more:** where a `look`, a `brand` or a `--hd-*` token written anew lays colours of the application's own over Hadi's, the line `Colours:` in `docs/hadi.md`, beside the application or above it in the repository, has to say that the owner asked for it (`skills/hadi/record.md`). Otherwise it fails, and `--save` accepts none of these. A `hue` that tells products or parts apart says so on its own line with `hadi-ok:`. It reads the code and cannot judge the flow of a page; that is the work of the `hadi` skill.

## The gates, checked

**For an application that runs it already.** Hadi's rules ask for `hadi-gate` no longer (25 December 2026), and it is put into no other application. Where it runs, its own steps hold until it is switched off there by the owner's word.

`hadi-gate` stands in the application's repository on GitHub and refuses a change to the code that nobody read, or that lacks the owner's yes where one is needed. It needs Node and git, and `gh` signed in to write and read on the pull request, nothing else, so it serves an application that does not use the library too.

```sh
node <hadi>/bin/hadi-gate.mjs init --owner <GitHub name>   # once, in the application
node .github/hadi-gate.mjs check --pr 12                   # from then on, its own copy
```

`init` writes three files: the check (`.github/hadi-gate.mjs`), its settings (`.github/hadi-gate.json`) and a workflow. They work from the day they are on the main version. Run `init` again from a newer Hadi to renew them; what was set stays, and the change is one like any other, with a `decide permission` that names `hadi-gate`.

| Option of `init` | Says |
|---|---|
| `--owner a,b` | The GitHub names whose yes counts |
| `--go-on` | For files of `docs/line` from before 25 December 2026: the owner had a standing rule to go on without waiting |
| `--merge-releases` | Each merge goes straight to the people who use it: the merge is the release. The check names the version to go back to, says when `docs/release.md` is missing or has a line with no answer, and `merge` refuses until `--checks` is said |
| `--main live` | The branch the people use is not the default one: see "A live branch of its own" below. `no` goes back to the default branch |
| `--papers "decisions/*.csv"` | Files that are no code, beside `docs/` and `.md`: lists and data that change with nobody reading them. Patterns divided by commas, each in a folder and with an ending; `*` stays in its folder, `**/` goes through folders. What the main version says counts, so a change cannot excuse its own files. `no` clears them |
| `--checks "tests, build"` | The application's own checks that must have run, and ended well, on the very version `merge` brings in, by the name of the job alone: `tests` where GitHub shows "CI / tests (pull_request)". A name that holds a comma stands in quotes: `--checks '"Lint, types and tests", build'`. A name that is missed is answered with those that ran. Leave out what does not run on every change of the code. A change of words for people alone is not asked for them, since tests may pass over it: `.md` files at the root and under `docs/`, `.github/` and `.claude/`, pictures under `docs/` and the files in `docs/line/`, and not one file beside them. Any other `.md`, a list of `--papers`, data and settings are asked for as code is. One that did run on it and failed holds it back as always. Where `docs/` is itself a site that people open, look at its build before the merge. Only `merge` looks at it. One that never ran, was skipped or stands on an older commit alone is missed: it is not there to be red. Where the tests are passed over because the same files passed before, let the job run and end green by itself after it found that run, and no run of them that failed or still goes on, instead of skipping the job: a job that was skipped looked at nothing. `no` says that the application has none. Where a merge is the release, `merge` refuses until one of the two is said; elsewhere it refuses when not one check of the application's own passed |
| `--reader <role>` | The one role of the database that may read new tables without a yes for each: the owner's standing yes. In a `.sql` file that is new in the change, `grant select on <tables> to <role>` passes when a plain `create table <name> (…)` stands above it in the same file. The check names each table it opened, and so does `merge`. It passes only when every other `.sql` statement of the change is known to leave that table as it was made: indexes, constraints, comments, its own values, an `updated_at` trigger, and what touches other tables. Everything else waits for the owner's own yes as before, and the check says for what: writing or deleting, another role, a name that was there before, a view, a table filled from another one or by a function, a policy, a new function or a `do` block that looks into a table, `create table if not exists`, `set`, `select`, names in backticks, and any text that databases may read in two ways. The role is written in small letters; one that stands for everyone is refused. The check cannot see what else the role may do in the database, what a function that was there before does, or an old table that was made without `.sql` under the same name: look at the role before naming it, and let the migrations stop at the first error. `no` clears it |
| `--public` | For a public repository, see below. `no` after an option takes it back |

**What is said to it.** Nothing else is written down by hand, and a small change leaves no file:

| | |
|---|---|
| `review 12 --by "<role, model>" --note "<what was read and found>"` | The reader's answer. It is written as a comment on the pull request, about the commit that stands in the folder, so no commit follows it and the full tests can run beside the reading. With it `--small "<why it needs no drawing>"`, or `--plan L002`, the drawing the owner said yes to; neither when that file is part of the change. `--asks "A001 done, A002 missing"` for the asks that land in it. `--repair "<what>"` for what does harm. A later answer about a repair says `--by` and `--note` alone |
| `plan "<name>" --says "<the owner's words>"` | The yes to the drawing of large work, in `docs/line/L002.json`. Several releases may stand on one. Tasks in `docs/tasks/` that are not done yet have a "Done when", a "Test" and a "Checked by" that says ok before it |
| `decide`, `agree`, `withdraw` | One of the five that wait for the owner, in the same file: below |

**What it refuses:**

| | |
|---|---|
| Code nobody read | Every change to the code has one answer of a reader, for the whole pull request. Papers alone (`docs/`, `.md`, and those of `--papers`) need none, and neither does a change that brings back exactly the code of an earlier main version: going back is never held up, and the check says to which version. It starts from the main version as it is now. `back <version>` makes that change: the code as it was, the papers as they are. A version that main went back from does not come again that way, and a change to the check itself is judged as always |
| Code that changed after it was read, where it may touch a calculation, saved data or a permission | It goes by the files, not by what anybody says. Unread pass only: `.css` and its like, pictures but `.svg`, fonts, and papers but `docs/system.md`. All else is read again, that change alone: a word on a page too, since a program cannot tell it from what the page reckons. What the main version brought meanwhile was read there; a file of the change itself that was altered by it was not |
| Harm the reader found | `--repair` holds it until the code is changed and a newer answer says that the repair was read. Each harm holds by itself. The last one is taken back, where it was none, with `--repair "none: <why>"` |
| An ask nobody spoke of | Each row of `docs/asks.md` that lands in the change (`#12`, its `L002`, or a task it closes) is `done` in an answer. `missing` holds it until an answer says `done` or its row says `later: <why>`; sending the row elsewhere does not. A new row that lands nowhere is refused, and so is taking a row away. Without that file nothing is asked |
| Large work without the owner's yes to its drawing | What is said to be neither small nor of a plan counts as large |
| A task that is done and stands on a rule that is only assumed or proposed | By the head of its file in `docs/tasks/`, when the change brings or alters it |
| A file of `docs/line` written over | It is only added to. Going back may take away what came after that version, and nothing older |
| One of the five without the owner's yes | Those written with `decide`, and those it sees itself: in a `.sql` file what `drop` (an index, a constraint, a view, a trigger or a function apart), `truncate` and `delete from` take away, and policies, roles, owners and grants; an agreed rule (`R001`) in `docs/system.md` that reads differently, was replaced or is gone (a rule is open to change while its state begins with `assumed` or `مفترض`, or is `proposed`, `not agreed yet`, `مقترح` or `لسه ما اتفقناش` with a day or a batch beside it at most. Any other words count as agreed, and so does each of these when a yes is told beside it; the check says which words it read); a change to the check, or a workflow that could write its result. A file that says how to go back, `down.sql` or `….down.sql`, is not looked at |

**An answer of a reader counts** when who wrote it works in the repository (in a private one, everybody who can write there), when it was not edited, and while its commit can be found. The last one stands for the state of the code; the asks and the size are taken from all of them together. It is Claude's work under the owner's name, and takes back no yes of theirs.

**The owner's yes** is a comment on the pull request that holds one line, such as `موافق L002-D1-3fa9c2` or `approve L002-D1-3fa9c2`. `رفض` or `refuse` with the same number takes it back. The letters at the end come from the words of the decision, so other words need a new yes. What the check found itself must be named in the decision, in the words it prints (`drop table parts`): a yes covers what it names and nothing beside it. `withdraw` takes back a decision that was badly worded or given up. One comment may hold the lines of several decisions. The comment counts when it is from a name in the settings, was written by hand, and was not edited afterwards. What Claude does on GitHub stands under the owner's name, but GitHub notes beside it the application it came through, and the check goes by that note. Where the note is missing from the answer, the comment does not count. It cannot see who sits at a browser: a comment made in one that is signed in as the owner has no such note and is taken for the owner's hand, so no session makes one. A refusal under the owner's name counts, through Claude too.

**The ready link** is the same yes without typing. `check --pr <number>` prints it, and the run on GitHub does: it opens the page of a new issue in the application's repository with the title `approve L002-D1-3fa9c2 for #12` and what it opens written below, and one press creates it. The check counts it by the conditions of the comment: made by a name in the settings, not through an application, and with a title that was never changed, since GitHub keeps that and nothing of a changed text. The text of the issue decides nothing. Closing it, a label and a remark below change nothing. Changing its title or deleting it ends it, and a no takes it back, as a comment or as the title of an issue. A title that names the decision and is no yes counts as a no from the day it was written, whatever number stands in it, and stays when the title is changed later. A remark below an issue is not read: the no goes to the pull request, and the text of the issue says so. A deleted issue, and a comment that was deleted or rewritten, is gone, since GitHub does not tell what stood there. When a press does not count, the check says so with the number of the issue. What others open is not looked at, nor other issues that Claude opens under the owner's name. The run starts when the issue is made, so the result stands within a minute. It counts for that pull request alone. The application's repository must have issues switched on; without them no link is printed. In GitHub's application for phones the title may be left out: open the link in the browser. Tried on GitHub: a link made by the check, and an issue that Claude opened with that very title, which was refused. Not tried: the owner's own press, on a desk and on a phone.

**A yes from the conversation** opens two kinds, a new cost (`decide cost`) and a change to a calculation (`decide calculation`: a figure, a formula, a limit, a rounding): `agree L002-D1 --says "<the owner's words>"`. It is Claude's record of what the owner said, and the check cannot verify it; it says so each time, with the words. What the owner writes by hand on the pull request stands above it. A yes has one form; a no needs none, and that is so for all of the five. **Whatever the owner writes by hand on the pull request beside a yes or after it holds the yes back until a new one,** since no list of words holds every no and every condition: a plain `refuse` or `رفض` with the numbers of decisions holds those, and any other line holds all of them. Thanks, "yes to the plan", quotes, the lines the check printed itself and a yes that only missed its form hold nothing. The check prints the words it went by. Of a review or a remark on a line GitHub does not say whether it was written by hand, so there only one of 60 letters at most, a line that names a decision, or "request changes" takes a yes on GitHub back: Claude writes to the owner in ordinary comments, and the owner answers there. A comment that was rewritten counts from the day it was rewritten. A no stays when the decision is withdrawn and written again; on another pull request it is not seen. Reviews and remarks on lines are read too, at the next judgement and before `merge`; a comment is judged at once. Deleting data, a step with no way back, permissions, and a rule that is no calculation (`decide rule`) open with the comment only. An agreed rule that changed is taken for a calculation only when it keeps its state and a figure in it or in its worked example is another one than before; the check prints how it read before and how it reads now. A rule about who may do what is `decide permission`.

**What it says without refusing:** more than 20 files of code without a drawing, and the files that changed after the reading in their looks alone.

**On every push,** to any branch, the check looks at the way so far. It is red for what more work does not close: a file of `docs/line` that was written over or cannot be read, an ask that was taken away. What is still open is listed. Each push uses about a minute of GitHub Actions; private repositories have a monthly amount of them free.

**What it cannot see:**

- whether what is written is true: that a reader read, is someone else than who built it, and tried each ask; that work called small is small; that the owner said yes to a drawing or in a conversation; and whether a rule called a calculation is one;
- an ask that was never written in `docs/asks.md`, or that names no pull request;
- a style or a picture that changed after the reading and is wrong: that is the price of not reading again;
- whether the tests passed: `merge` looks at that, the result `hadi-gate` does not;
- a tool signed in to GitHub as the owner, such as `gh` on the owner's own computer: to GitHub that is the owner's hand;
- data deleted or permissions changed in code that is not `.sql`, and a cost: the reader looks for them;
- whether a check of `--checks` tested anything, and who wrote its result: it goes by the name;
- a workflow added on a branch that writes a green `hadi-gate` itself: GitHub shows both as GitHub Actions. The `merge` command judges once more by itself and is not deceived; a rule of the repository is.

**Refusing for real.** The workflow writes the result `hadi-gate` on the version. That blocks the button only when a rule of the repository asks for it: Settings, Rules, a ruleset on the main version that requires a pull request and the status check `hadi-gate` with GitHub Actions as its source, and the application's own checks beside it: the result `hadi-gate` does not wait for them. GitHub gives rules to public repositories on every plan, and to private ones on the paid plans (Pro, Team). Without them merge with `node .github/hadi-gate.mjs merge <number>`: it merges the version it looked at, only when `hadi-gate` and every other check on it are green and those of `--checks` ran, and judges it once more against the main version of that moment. It joins the change into one commit (squash), except into a live branch of its own. A run that was cancelled holds it back until a newer run of the same name has ended well. A cancelled run of the gates themselves does not: their result is read from the version, and judged once more. A change that goes back and nothing else is held up by a check that failed, and by one that did not run or has not ended only until it is said: `merge 12 --unchecked "<what is broken>"` goes on without those, names them, and keeps the words with the merge. It works with GitHub Actions down too, since `merge` judges by itself. A file outside `docs/` that changes beside the going back closes this way, and so does a decision that waits for the owner. When the main version went on with papers meanwhile, merge it in first; the check says so. Someone can still press the button; then the run on the main version turns red and says what went past the gates, though not which of `--checks` was missing.

**One check for all applications.** `init --shared` puts a small file in the place of the check. It finds which version of the check the owner said yes to, gets that very commit from Hadi and runs it, so that a new version reaches the applications without a change in them. In the one application that takes it first: `init --shared first`; the others follow two days after the yes, and nothing shortens that, for an urgent version neither. The settings keep the commit it began with (`shared.from`). `init --shared no` goes back to a check of the application's own. Run `init` from a copy of Hadi's repository.

- **The yes to a version** is one press of the owner's in Hadi's repository, on a ready link: a new issue with the title `approve hadi-gate <the whole commit>`. It counts by the conditions of the other yeses: by a name in the application's settings and through no application. The title it was made with is what counts: a later change of it gives no yes, and takes no answer away. The commit must be on Hadi's main version. `refuse hadi-gate <the commit>` in the title of another issue takes it back everywhere, and so does any other title of the owner's with `hadi-gate` and the first seven letters of the commit that is no yes. The version before it runs again from the next run on. So there must be a version before it: with one alone, a refusal closes every application.
- **On GitHub** this is asked anew at each run. Where nobody answers, or there is no yes, nothing is judged. One question is asked three times before that; then the run is red, says why, and writes `error` over an earlier green result of the pull request where GitHub takes it.
- **In a session of Claude's** the application's repository is often the only one that opens. Then the check runs that GitHub's run judged by last, which is written in the address behind its result, and before the first one the version it began with. It says so. No session and no run ever runs a commit that is not on Hadi's main version, whatever such an address says. `check` and `merge` refuse when the application's repository does not answer either; the steps that only write go on.
- **What it costs to have one for all:** a fault in a version reaches every application, which is what the two days and the first application are for; and a version may change what is asked while work is under way, so a version has to serve the work that began before it.
- **It cannot see** who sits at a browser that is signed in as the owner. The version a session runs is no lock: the result on GitHub is. An answer that was deleted or moved to another repository is gone with its issue, and for the seconds until GitHub lists that a title was changed the new title is believed: both need the right to write in Hadi's repository.
- **When Hadi's repository is gone or closed to others** no change can turn green any more, the one with `init --shared no` neither. That one is merged by the owner's hand on GitHub, past the rule, and the application holds its own check again.

**A public repository.** The workflow runs on `pull_request_target`, so that a change is judged by the check of the main version and not by its own; it reads the change and runs nothing of it. GitHub blocks that event in public repositories by default since December 2026. Allow it there in an Actions event policy, or use `init --public`: it runs on `pull_request` then, and a change could rewrite its own judge, so look at any change under `.github/`. A pull request from someone else's copy of the repository gets no result then. The one that brings the check in is not judged: the main version has no gates before its merge. What a reader answers and the files in `docs/` are as public as the code: what may stand in them is in `SKILL.md` of the `hadi` skill, "Asked".

**Taking the check out** is a change like any other: `decide permission "hadi-gate is taken out: …"`, take away the three files, a reader's answer, the owner's yes on the pull request, and `merge`. The application's own copy is gone by then, so give the commands from the Hadi folder: `node <hadi>/bin/hadi-gate.mjs …`. What stands in `docs/` stays. With `--main`, this change goes straight into the live branch, and from there into the one where work is joined: the other way round nothing is left there to judge the release by.

**Files from before.** Until 25 December 2026 each step of a piece was written in `docs/line/`, with a checklist in `docs/checks/`. They stay as they are. A piece that is half way goes on without them: its yes to the plan counts, a review that stands there counts for the code it was given to, and anything after it takes `review`. The commands of then (`new`, `start`, `ask`, `yes`, `skip`, `task`, `pass`, `checklist`) write nothing and name what took their place. Where a task alone was reviewed and each merge goes out to people, the reading of the whole is still to come. The stop before the first file of code (`--stop`) lets everything pass; its entry in `.claude/settings.json` can go.

**A live branch of its own.** Some applications join their work on one branch, `dev`, the default one on GitHub, and release from another, `master`. `init --main master` puts the gates before `master`:

- What goes into `master` is judged whole: a release is one pull request from `dev`, and one reading of all that is in it. `merge` brings it in with its commits as they are.
- The first merge into `master` that brings the check in is judged by nobody and is made on GitHub. An application that has the check on both branches already brings the new files to `master` first, in a change of their own: until then `master` has the old one, which does not know of `--main`.
- On `dev` nothing is refused. A file of `docs/line` that was written over is red there too. So code nobody read can stand on `dev`, and does not get further.
- The reading covers all that goes out, what came to `dev` by plain commits too.
- The files of the check stand on both branches: GitHub takes the workflow of a comment, and of `pull_request_target`, from the default branch.
- An urgent repair starts from `master`, goes into it by a pull request of its own, and `master` is merged into `dev` at once. So it is after going back: `dev` then loses what was taken back, and the repaired work is brought in anew, as a change that is seen and read. While `master` holds code that `dev` lacks the check refuses the release.
- A yes that needs the owner's hand is written on the pull request into `master`.

**Two branches.** Only what goes into the main version is judged. When two branches took the same number for a file of `docs/line`, `renumber L002` on the one that is not merged yet gives it the next.

**Several sessions at once.** `plan` and `decide` take the next number after those they can see: here, and on every branch of GitHub, as they were at the last `git fetch`. So fetch before, commit and push after. When somebody else took the same number: `renumber L007`, before the owner is asked for a yes on GitHub, since a decision gets a new line with its new number.

**Where a deploy starts on a push.** A host or a workflow that builds on each push would bring the same application out again for a paper. Leave `docs/` and the three files of the check out of what starts a **deploy** (in a workflow of GitHub `paths-ignore: ["docs/**", ".github/hadi-gate.*", ".github/workflows/hadi-gate.yml"]`; a host has a setting of its own for it), unless the application shows files of `docs/` itself. Never leave them out of the **tests**: a check that did not start is missing on that version, and `merge` refuses it.

**The measure.** `report` asks GitHub about the last 20 changes that reached the main version: from the first commit to the merge, until the last answer of a reader, from there to the merge, how long its own checks took, and the faults of its first 30 days. A repair says which change brought the fault in the description of its pull request, `Repairs #12`. The times are of the clock, nights included. Nobody writes one by hand.
