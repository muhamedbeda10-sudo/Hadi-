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
<DataTable server={{ total, pageSize: 50 }} state={state} onState={setState} busy={isFetching} rows={rows} … />
```

Permissions belong to the server. `allowed(items, rights)` only keeps a menu short.

## An application with screens of its own

Import `hadi-ui/adopt.css` in place of `styles.css`. It holds the tokens and the `hd-*` components and styles no plain element, so the screens you have keep their layout. Put `class="hd-root" data-profile="modern" data-density="compact"` on `<html>`, set the dark theme with `data-theme="dark"` or a class `dark` there, and point your own colour names at the `--hd-*` tokens.
