# Hadi

A methodology for building and repairing systems, from the seed of an idea to the remarks of who uses them. The skills, the library of components and the check are its tools.

[اقرأه بالعربية](README.ar.md)

- **One way for every change,** in every application, new or old: asked, understood, built and tried, read by another, released. The owner is asked once, at the start: a new page begins with a drawing for them, other work with what only they can say. Then it goes to its end by itself. The skill `hadi` holds it.
- **The process is the same, the product is not:** the pages, the flow and the shape of each application come from its own work and are chosen with its owner.
- **One library** of components that every application takes from: calm by default, dense where work is dense.
- **One style, Hadi's,** light and dark, in every application, and each keeps its own logo. Other corners, shadows or letters, and other colours where an application's owner asks for them, are one `look` over the same components. In three densities: roomy for forms, tight for long tables, large for a screen on a wall.
- **Rules, not only components:** the order of steps from an application's logic to its screens, the story every page tells, which shape each kind of thing takes, and figures that say how they are worked out when the mouse rests on them.
- **The assistant, one look for it:** beside the page, with its sources. It can do whatever the person who asks can do, and changes no record without their press.
- **`npx --no -- hadi-check`** tells when a change to an application leaves these rules.
- **`hadi-measure`** opens the pages, measures nine remarks about the look, and keeps a picture of each view on a desk and on a phone.
- **Your identity from one object:** a colour and, if you like, fonts. Shades that can be read are worked out from it.
- **Arabic and English** down to the arrow keys. The side follows the language.
- **Seven industry modules** that draw and do not decide, each imported on its own, so an application without a factory carries none of them.
- **Eleven page templates.**

React 18.2 or newer: the checks run on 18.2 and on 19. Works in Next.js, Vite, with or without Tailwind, and in Windows applications that show web pages (Tauri, Electron, an installed web app).

## Start

It is not on npm yet. Take the packed file from [`packed/`](packed) (older versions are under Releases), or install from this repository, which builds itself:

```sh
npm install ./hadi-ui-0.26.7.tgz                      # from the folder packed/
npm install github:muhamedbeda10-sudo/Hadi-           # or straight from here
```

```tsx
import "hadi-ui/fonts.css";   // carries its fonts, no internet needed
import "hadi-ui/styles.css";  // with Tailwind 3 use "hadi-ui/styles.unlayered.css"
import { AppShell, HadiProvider, ToastProvider } from "hadi-ui";

<HadiProvider fullPage theme="system" locale="ar-EG" brand={{ color: "#0f6f8a" }}>
  <ToastProvider>
    <AppShell brand="My app" title="Orders" items={menu} onSearch={openSearch}>…</AppShell>
  </ToastProvider>
</HadiProvider>
```

A list that sorts, filters and remembers its columns. With `fill`, in a place that has a height, it draws only the rows in view, so 5,000 of them stay quick. Without `fill` it draws every row: give a long list a `pageSize` then.

```tsx
import { DataTable } from "hadi-ui";

<div style={{ display: "flex", flexDirection: "column", height: "70vh" }}>
  <DataTable fill label="Orders" noun="orders" name="orders" rows={orders} rowKey={(o) => o.id} onOpen={open}
    columns={[
      { id: "id", header: "Order", value: (o) => o.id, pinned: true },
      { id: "due", header: "Due", value: (o) => o.due, kind: "date" },
      { id: "qty", header: "Quantity", value: (o) => o.qty, kind: "number", total: "sum" },
    ]} />
</div>
```

## The industry modules draw, they do not decide

A module is a set of components for showing one kind of work. None of them is a working system: they call no server, keep no data and hold no rule of a factory. That is the application's part, planned with `plan-system`.

| Module | State | Shows | Does not |
|---|---|---|---|
| `materials` | Ready to show | Balances over time, what is short, what is held for which order | Work out needs (MRP), or vouch for a balance |
| `production` | Ready to show | Orders, their stages, shifts, where work piles up | Move an order on, or allow it to close |
| `procurement` | Ready to show | Purchase orders, suppliers, stock | Order, approve or receive |
| `scheduling` | Experimental | A plan over days that can be dragged | Schedule, or check capacity |
| `nesting` | Experimental | Parts on a sheet, the result of a nesting | Nest |
| `quality` | Experimental | Measurements against limits, defects, checks | Accept or refuse a piece, or run a nonconformance (NCR) to its end |
| `maintenance` | Experimental | Machines, their work orders and what is due | Plan the maintenance |

**Ready to show:** the look and the props follow a screen that people already work with. **Experimental:** no application uses it yet, and its props may change.

## Read on

| | |
|---|---|
| [Guide](docs/guide.md) | The whole way from idea to release, applying Hadi to an application that exists, from the work to the screens, what to show and what to leave out, the story of a page, figures that explain themselves, which shape for what, menus and windows, actual against plan, tokens, languages, accessibility |
| [Putting it into an application](docs/integration.md) | Next.js, Vite, Tailwind 3 and 4, Windows, moving an existing application over |
| [A scene for the way in](docs/scenes.md) | What the factory makes, being made, behind the page where people sign in: the ready ones, and how another is written |
| [Components](docs/components.md), [modules](docs/modules.md), [templates](docs/templates.md) | Every prop, with keys, states and small screens |
| [Skills for Claude](skills) | `hadi` is the whole way and comes first; `plan-app` plans the pages from the application's logic; `arrange-screens` puts screens in order and reviews them; `plan-system` plans the rules, the data and the protections behind them; `build-line` builds the plan task by task; `hadi-look` puts an application into this look. Tell Claude "use Hadi from this repository" and it reads them |
| [Changes](CHANGELOG.md) | |

## Work on it

```sh
npm install
npm run gallery        # every component, module and demo, with switches for look and language
npm test               # behaviour, keyboard, contrast
npm run lint           # the rules of React hooks
npm run gallery:build && npm run test:look && npm run test:use   # in a real browser
npm run build && npm run docs
```

MIT. The fonts are under the SIL Open Font License.
