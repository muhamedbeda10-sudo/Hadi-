---
name: "hadi-look"
description: "Draw a screen with the hadi-ui library: the look of Hadi, one station of the hadi skill. Use for نفس الشكل, الشكل المودرن, restyle, drawing a page with the library. For طبق هادي or a new page use hadi first; its small.md goes before a look asked for alone."
---

# Hadi look

All of the owner's applications take their components from one library, the package `hadi-ui`, so that one change reaches every application. The colours are Hadi's in all of them, and the logo is each one's own. Take things from it and do not redraw them by hand.

This is the look alone. **"طبق هادي" and "apply Hadi" mean the whole way:** the `hadi` skill first. New pages are planned with `plan-app`, pages that exist are put in order with `arrange-screens`. When the person asked for the look alone, do it to its end without sending a picture, unless they asked to see one ("Small or large" in `hadi`), and say in the report what you would move on each page and why.

## Get the library

The newest you find of: `vendor/hadi-ui-*.tgz` in the project or `hadi-ui` in its `package.json`; one attached to the conversation; the folder `packed/` of the GitHub repository `muhamedbeda10-sudo/Hadi-`. None can be reached: ask for the file. Never install another package with a similar name. Keep it in the project's `vendor/` folder and install it from there.

Then read `docs/guide.md` and `docs/integration.md` inside the package, and `docs/components.md` for each component you use. They are the truth for names and props; this file is not. For the colours the guide in 0.26.7 and before still holds an older rule: what stands here goes before it.

## Choose the way in

**A new application, or one being rebuilt:** `hadi-ui/fonts.css` and `hadi-ui/styles.css`, `HadiProvider` around it, the library's components and page templates.

**One that already has its own screens:** `hadi-ui/adopt.css`, which carries the tokens and the `hd-*` components and touches no plain element. Then:

1. `class="hd-root" data-density="compact"` on `<html>`, on the error page too. The dark theme is `data-theme="dark"` or a class `dark` on that same element, so keep the application's own switch.
2. Point the application's own colour, corner and shadow names at the `--hd-*` tokens, and delete their old values, the dark ones too: "How it takes Hadi's colours" in `existing.md` of `hadi`. This changes most of it in one place. Only where the owner asked for this application's own colours are they written into the `look` first and loaded after `adopt.css`.
3. The shared components next (buttons, badges, tabs, tooltips, fields, menus, dialogs, tables), then the navigation, then what is left on each page.
4. Where the application's own component does more than the library's, keep its behaviour and draw it with the tokens.
5. Remove the old styles and components nothing uses any more.

**Before drawing one of these by hand, read its part of the guide:**

| What | Take | Part of the guide |
|---|---|---|
| Actual against plan, in a file too | `Against`, or `Chart` with a series marked `plan` | "Actual against plan" |
| A figure | `Figure` with `against` and `how`; in a line of words `Explained` | "Every figure explains itself" |
| A state, a list, a window | | "Which shape for what" |
| The controls above the work | `PageBar`; `PageHead` draws its title only with `named`, for a record | "The head of a page" |
| Larger and smaller | `DataTable` and `Gantt` with a `name`; a table of the application's own in `Zoomable` | |
| An assistant | `AssistantButton`, `Assistant`, `Proposal`, `Suggested`, `Insight`, `MadeByAi` | "The assistant": it can do what the person can, no record changes without a press, and no figure is its own |
| A remark from the floor | `ReportProblem`; the application keeps them, behind its own permissions | |

**The frame** is the shape that was agreed (`docs/hadi.md`, or part 8 of `docs/design.md`); an application that exists keeps the one it has, and takes Hadi's side menu under "طبق هادي". Not agreed yet, for a new application: two or three from "The shape of an application" go on the card, do not pick in silence. The usual first proposal is `AppShell` with the pages at the side, narrow at first, and one thin bar on top.

## Settings

- **The style** is one `look` on `HadiProvider`, in one file of the application, or in a stylesheet beside `adopt.css` (`docs/integration.md`), never rules of CSS on the components. `lookFaults(look)` has to be empty, in the application's tests. It is the one that was agreed (part 8 of `docs/design.md`); not agreed yet: keep the corners, shadows and letters that are there. **The colours are Hadi's, in a new application, under "طبق هادي" and where the look alone is asked for,** and only the logo is its own: no colour stands in the `look` but a `hue` that tells products or parts apart, and `brand` is not given. Colours of its own only where the owner asked for them for this application, and `docs/hadi.md` says so in its line `Colours:`, which `hadi-check` reads (`record.md` of `hadi`). For the corners, lines, shadows and letters of a new application two or three go on the card by "The style of an application"; one asked for alone is settled in words, and only where the ask leaves it open, and goes to its end.
- Work applications full of tables: compact density. A wall screen: the dark theme and the board density.
- Arabic counts: give a table its `noun` in the forms the language asks for, `{ one: "أمر", few: "أوامر", many: "أمرًا", other: "أمر" }`.
- A count in the menu that is still loading is `count: null`, so the menu does not move when it arrives.
- The language and direction stay the application's own. Do not add a language or theme switch it did not have.

## What must not change

The look never touches calculations, the database, permissions, addresses or the API. One that looks wrong is proposed by itself, as station 3 of the `hadi` skill says. Every filter, sort, saved column, export, print, shortcut and long press still works: a lost feature costs more than an old look.

## Before handing over

Measured problems from past work, so check for them: the application's own table styles or scripts fighting the library's (numbers on the wrong edge, a missing last line); a table that jumps between two heights, or stops short because a column beside it is longer; a print from the dark theme (paper is always light); menus and dialogs, open, in both themes.

Look at every page with realistic data: laptop and phone, light and dark, the top and the foot. Work the filters, sorting, a save, an export and a print. Run the project's own checks and build, and `npx --no -- hadi-check`.

Report in short Egyptian Arabic: what changed, what was tested, what was not, and the version to go back to. What the library lacked is added there and not patched in one application.
