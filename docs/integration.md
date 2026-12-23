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

## With a server

`DataTable` with `server` hands sorting, filters and the page to you:

```tsx
<DataTable server={{ total, pageSize: 50, totals: { qty: 48210 } }} state={state} onState={setState} busy={isFetching} rows={rows} … />
```

The table holds one page, so it adds nothing up: `total: "sum"` shows no figure here. Work the totals out on the server, over all the rows that pass the filters, and pass them in `totals` by the column's id. A column that is left out shows none.

Rows chosen with `bulk` stay chosen from page to page, and all of them reach the action. Those of other pages are as they were last seen, so send the server their keys only: it reads the rows again, and refuses what has changed or gone. The table cannot tell a row that was deleted from one that moved to another page, so call `clear()` when the action is done, and give the table another `key` when it gets another list.

Permissions belong to the server. `allowed(items, rights)` only keeps a menu short.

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

## Hadi's rules in your own checks

```sh
npx --no -- hadi-check --save     # once: accepts what is there now, in .hadi-check.json
npx --no -- hadi-check            # fails for each one that was not accepted
```

`--no` keeps npx from fetching a package of that name from outside when Hadi is not installed. From a copy of this repository it runs on any folder: `node bin/hadi-check.mjs ../my-app --warn`.

It looks for colours of your own, left and right, windows of the browser, a missing focus ring, tables and fields drawn by hand, pages on top, and a second kit. Add the second line to the application's checks. `--warn` tells without failing, and `--all` lists everything. A line that must stay as it is says why: `hadi-ok: the colours of the customer's logo`. Each finding is known by the words of its line, in a stylesheet with the selector it stands under, wherever it moves to in the file. So a new one in the place of an old one is told too, unless it reads exactly the same, such as a second bare `<table>`; and an accepted line whose words change is told again. Run `--save` again after repairs. A `.hadi-check.json` from before 0.10.2 holds numbers and still works as it did: run `--save` once, when nothing new is told, and move every copy of the check together, since an older one does not know the new file and tells everything as new. It reads the code and cannot judge the flow of a page; that is the work of the `hadi` skill.
