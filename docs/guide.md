# Guide

## How it is built

```
foundation   tokens, looks, densities, brand, languages, formats
core         components any application needs
modules      production, materials, procurement, scheduling, nesting, quality, maintenance
templates    nine pages made of the two above
your app     data, rules, routes, permissions
```

A layer uses only the layers above it in this list. Nothing in the package calls a server, reads a database or knows an ERP. A component gets data and gives back events; whether an order may be closed or a material counts as short is decided by the application. The few calculations in the modules are arithmetic on what they are given (a share of a sheet, the days between two dates), and each is a named export with tests.

Decisions, and why:

| Decision | Why |
|---|---|
| A package, not copied files | A fix reaches every application by a version number. |
| Plain CSS with variables, not Tailwind classes | Works beside Tailwind 3, Tailwind 4 and none. No build step in your application. |
| Radix for windows, menus and popovers | Focus, Escape and right-to-left are hard to get right and already right there. Not used where the browser is enough. |
| TanStack Virtual inside the table | Draws only rows in view. |
| Lucide signs | One family, drawn in one weight. |

## Arrange a page

The look alone does not make a page easy. When the task is a new screen, or a screen that is hard to read, settle these before drawing. When the task is only the look, keep the order of the page and say what you would move.

1. Write in one sentence the question a person opens the page with. What answers it stands first.
2. The order down a page: what needs action now, then the work itself, then what explains it. Anything else goes to a side panel, a hover or another page.
3. Few pages, each one job of the day. Two screens that answer one question are one page. Name a page by the job, not by the table behind it.
4. Up to four figures or steps at the top. Each says what is missing and opens it, and the first one to do is marked.
5. Show the exceptions, not everything: "63 of 247 rows need a look", and the rest behind one press that says how many.
6. A row that needs something says why in words, and its answer is a button in the same row.
7. Group the work by where it is held up or by who acts next, not by number.
8. Moving or hiding never loses a function. List where each one went.

## Use the space

1. The page's main table runs to the foot of the window, and its head and total stay in sight.
2. A column beside it is 240 to 300px wide, stays in the window and scrolls on its own. It never makes the page longer than its table.
3. No frame inside a frame. A block that holds only a table keeps 14px or less around it.
4. A code, a date and a figure keep to one line. Only words wrap. A second line stands on the edge of its own column.
5. An empty or one-line block is a sentence, not a card.
6. Work tables use the compact density.
7. Look at 390, 1280, 1440 and 1920px, at the top of the page and at its foot, with the longest real data. Nothing changes height by itself, and no blank area stands under a short block beside a long one.

## Actual against plan

Every report, chart and file writes these three the same way, so nobody has to look up what a colour means. The idea comes from the IBCS standard for business reports; this is its core, not all of it.

| | Drawn as | In a table or a spreadsheet |
|---|---|---|
| Actual | a solid dark bar | the figure, bold |
| Plan, target or limit | an empty outline behind it | the figure, plain, after "of" or in the next column |
| Difference | not a bar: a figure with its sign, green or red | its own column, with the sign |

1. Green and red are kept for the difference. A line, a product or a department gets no colour of its own beside a plan.
2. Say which side is good. Less is better for scrap, stops and cost.
3. The title says what happened: "Line B made half its plan". A title that is worked out from the figures says only what they show.
4. A day or a month still running is held to the plan **up to now**, not to the whole of it, or everything looks late until the last hour.
5. Things in different units are each drawn to their own plan, and the page says so. Things in one unit share one scale that starts at 0.
6. Not known is a dash with no bar. No plan says "no plan", never 100% and never 0.
7. A bar that runs far past its plan is cut and marked, and its figure still says all of it.

`Against` draws one line for each thing. `Chart` with a series marked `plan` draws the same over days. Without React the classes are `hd-against`.

## Review before handing over

Ten questions, after Nielsen's heuristics. Ask them of each page and of each common task. Write down what fails, where, and how bad it is: **stops the work**, **slows it**, or **looks wrong**. The first kind is fixed before handing over.

1. Does the person see what is happening: loading, saved, how old the data is?
2. Are the words and the order those of the work, not those of the database?
3. Is there a way back from every step: undo, cancel, close, the back button?
4. Does one thing have one name, one place and one look on every page?
5. Is the mistake hard to make in the first place: a list in place of free typing, a warning at an unusual value?
6. Does the page show what is needed, so nothing has to be remembered from another page?
7. Is there a short way for who does this fifty times a day: keys, what was typed last, several rows at once?
8. Is anything on the page that would not be missed? Take it off.
9. Does an error say what happened and what to do, beside where it happened?
10. Can a new person do the first task without being told how?

## Principles

1. **One main action on a page.** The rest is plain or quiet.
2. **Colour never stands alone.** Every state has a sign and a word.
3. **A figure opens the rows behind it,** and a figure people doubt shows its sum.
4. **Unknown is a dash, never 0.**
5. **Say the finding, not the topic,** above a chart.
6. **Where things open:** details of a row beside the list; a record people share, on its own page; one decision, in a dialog; something small, in a popover. A dialog never opens another.
7. **Undo before asking.** Ask only where there is no way back.
8. **The age of the data is always in sight** where the data is not live.

## Looks, themes, densities

```tsx
<HadiProvider profile="industrial" theme="dark" density="compact">
```

| `profile` | For | Look |
|---|---|---|
| `modern` (default) | Any business tool | Soft corners, light shadows, white cards on a pale page |
| `hadi` | The same, classic | White, square corners, lines instead of cards |
| `industrial` | Planning and other tables full of figures | Soft grey ground, framed blocks |
| `control` | Screens on a wall | Always dark, strong states. Use with `density="board"` |

`comfortable` is for forms and reading, `compact` for long tables, `board` for reading from across a room. A provider can stand inside a page, so one part of it can be denser than the rest.

A brand is one object:

```tsx
brand={{ color: "#7a3e9d", colorButtons: true, font: '"My Font"' }}
```

The colour is used as given where it can be read, and moved toward black or white until it can where it cannot. The state colours do not change: red means the same in every application.

## Tokens

The one source is `src/foundation/tokens.mjs`. It becomes CSS variables (`--hd-…`) and `tokens.json` for other tools. In your own CSS use the variables, never the values:

```css
.my-block { background: var(--hd-surface); border: 1px solid var(--hd-border); padding: var(--hd-space-4); }
```

| | |
|---|---|
| Grounds | `bg`, `surface`, `quiet` |
| Lines | `border` (between rows), `edge` (around a control), `rule` (under a heading) |
| Words | `text`, `soft`, `muted`, `link` |
| States | `success`, `info`, `warning`, `danger`, `unknown`, each with `-tint` for a ground and `-fill` for a shape |
| Brand | `brand`, `on-brand`, `brand-tint`, `action`, `on-action` |
| Charts | `brand`, then `hue-1` to `hue-5` |
| Space | `space-1` to `space-8`, `gutter` |
| Size, by density | `control`, `row`, `cell-y`, `fs-note`, `fs-table`, `fs-body`, `fs-heading`, `fs-title`, `fs-figure` |

Your own states map to the five tones in one place in the application: `{ awaiting_qc: "warning" }`.

## Arabic and English

- `locale="ar-EG"` turns the side, the font, the words, the commas, the week (Saturday first) and the arrow keys. `dir` overrides only the side.
- Digits are Latin by default, as factories print them; `digits="arab"` changes them. Number boxes read both.
- Dates stay in the Gregorian calendar.
- Codes and measures keep their own direction inside Arabic words. For your own, use `<bdi>`.
- In your CSS write `margin-inline-start`, not `margin-left`.
- Sheet drawings are never mirrored: the sheet on the machine is not.
- For another language pass `strings`; TypeScript names the ones that are missing.

## Screens

| Width | |
|---|---|
| 1024px and more | Menu at the side, or on top |
| under 1024px | Menu in a drawer |
| under 900px | A side panel takes the page |
| under 640px | One column, dialogs from the foot, tables scroll or turn into cards |

On a touch screen controls are at least 44px high; links inside lists and tables are at least 32px.

## Accessibility

Aimed at WCAG 2.2 AA. Checked by `npm run test:look` (axe in every look, language and size), `npm run test:use` (axe with menus, dialogs and panels open) and the contrast tests. **Not** checked: a full pass with a person who uses a screen reader. Tools find only part of what can be wrong.

What stays with you: a real `label` for each field, table and icon button, headings in order, and words for your own states.

## Versions

`0.1.1` fixes, `0.2.0` adds and may change props until 1.0, and says how in the change list. An application changes only when its own `package.json` does.

A module goes from **experimental** to **ready** when an application has used it in real work and its props held.
