---
name: "hadi-look"
description: "Draw a screen with the hadi-ui library: the look of Hadi, one station of the hadi skill. Use for نفس الشكل, الشكل المودرن, restyle, a new screen in an app that has Hadi. For طبق هادي use hadi first."
---

# Hadi look

All of the owner's applications take their components from one library, the package `hadi-ui`, and each has the style that was chosen for it. Hadi's own style is the one it starts with; its reference in Claude is the design system "Hadi Universal". The point of sharing the library is that one change reaches every application, so take things from it and do not redraw them by hand.

This is the look alone. **"طبق هادي" and "apply Hadi" mean the whole way, not only this:** read the `hadi` skill first (in the same place as this one, or `skills/hadi/SKILL.md` in the package). It checks the application and settles the flow and the story of each page before anything is drawn. New pages are planned with `plan-app`, and pages that exist are put in order with `arrange-screens`.

When the person asked for the look alone, do the look, show its picture before it goes out ("Small or large" in `hadi`), and say beside it what you would move on each page and why. New colours over a confused page help nobody.

## Get the library

Look in this order and use the newest version you find:

1. `vendor/hadi-ui-*.tgz` in the project, or `hadi-ui` in its `package.json`.
2. A `hadi-ui-*.tgz` attached to the conversation.
3. The folder `packed/` of the GitHub repository `muhamedbeda10-sudo/Hadi-`, which holds the newest version ready to install. The source, the change list and these skills are in the same repository.

If none can be reached, ask for the file. Never install another package with a similar name. Keep the file in the project's `vendor/` folder and install it from there, so a build needs nothing of ours from outside.

Then read `docs/guide.md` and `docs/integration.md` inside the package, and `docs/components.md` for each component you use. They are the truth for names and props; this file is not.

## Choose the way in

**A new application, or one being rebuilt:** import `hadi-ui/fonts.css` and `hadi-ui/styles.css`, wrap the application in `HadiProvider`, and use the library's components and page templates.

**An application that already has its own screens:** import `hadi-ui/adopt.css` (version 0.3.0 or newer). It carries the tokens and the `hd-*` components and touches no plain element, so existing screens keep their layout. Then:

1. Put `class="hd-root" data-density="compact"` on `<html>`, on the error page too. The dark theme is `data-theme="dark"` or a class `dark` on that same element, so keep the application's own switch.
2. Point the application's own colour, corner and shadow names at the `--hd-*` tokens. Every screen reads them already, so this changes most of the application in one place. Delete the old dark values of those names.
3. Change the shared components next: buttons, badges, switches, tabs, tooltips, fields, menus, dialogs, tables. Then the navigation. Then what is left on each page.
4. Where the application's own component does more than the library's (Excel-like rows, stacked dialogs), keep its behaviour and draw it with the tokens.
5. Remove the old styles and components nothing uses any more.

**Actual against plan,** on a screen, in a chart or in an exported file: `Against`, or `Chart` with a series marked `plan` (version 0.4.0 or newer). Actual is solid and dark, plan is an empty outline, the difference is green or red with its sign. Charts written into Excel use the same three. Read "Actual against plan" in the guide first.

**A figure** (version 0.5.0 or newer): `Figure` with `against` stands beside its plan, and with `how` says what it counts and how it is worked out when the mouse rests on it. In a line of words or a table cell use `Explained`. The words of the card are written once, beside the function that works the figure out. Read "Every figure explains itself" and "Which shape for what" in the guide before drawing a figure, a state, a list or a window by hand.

**The head of a page** (version 0.6.0 or newer): the page's name is not written where the menu already shows it, so `PageHead` draws its title only with `named`, for a record. The controls above the work stand in one `PageBar`: views, then what narrows the rows, then the actions. Read "The head of a page" in the guide.

**The frame** is the shape that was agreed in the flow (`docs/hadi.md`, or part 8 of `docs/design.md`). An application that exists keeps the shape it has; another one goes on the card. Not agreed yet, in a new application: two or three from "The shape of an application" in the guide go on the card, one recommended; do not pick in silence. The usual first proposal is `AppShell` with the pages at the side, narrow at first, and one thin bar on top: `start` (the day, or `DataAge` with Import), `onSearch`, `report`, `notifications`, `assistant`. With `nav="top"` (0.9.0 or newer for `start`) the pages share the bar. A job done one step at a time, or a screen on the wall, has no `AppShell`. The account goes to `foot`.

**Larger and smaller** (0.7.0): `DataTable` and `Gantt` have it; give each a `name` so the size is kept. A table of the application's own stands in `Zoomable` or takes `useZoom`.

**An assistant** (0.7.0): `AssistantButton`, `Assistant`, `Proposal`, `Suggested`, `Insight`, `MadeByAi`. Read "The assistant" in the guide first: nothing changes without a press.

**A remark from the floor** (0.7.0): `ReportProblem` gives the words, the page and a picture of the screen; the application keeps them, with who sent it, behind its own permissions.

**A drawing, a mockup or a page without React:** use the "Hadi Universal" design system, or the classes in the package's stylesheet.

## Settings

- **The style** is what was agreed in the flow (part 8 of `docs/design.md`). Not agreed yet: keep the style that is there. A new style that is asked for alone: draw the best one, and it goes out after the owner's yes to the picture ("Small or large" in `hadi`). For a new application, and under "طبق هادي", two or three by "The style of an application" in the guide go on the card, Hadi's own among them, one recommended. It is one `look` on `HadiProvider` (0.10.0 or newer), in one file of the application, or `lookCss(look)` in a stylesheet with `adopt.css`. `lookFaults(look)` has to be empty, in the application's tests. Never give a style by rules of CSS on the components.
- From version 0.5.0 `profile` and `data-profile` are gone: delete them where the application still writes them.
- Work applications full of tables: compact density. A wall screen: the dark theme and the board density.
- Arabic counts: give a table its `noun` in the forms the language asks for, `{ one: "أمر", few: "أوامر", many: "أمرًا", other: "أمر" }`.
- A count in the menu that is still loading is `count: null`, so the menu does not move when it arrives.
- The language and direction stay the application's own. Do not add a language or theme switch it did not have; the switches in the gallery are for trying things out.
- An identity that is only one colour is `brand`. What the state colours mean here is written in part 8 of `docs/design.md`, one meaning for each in the whole application.

## What must not change

The look never touches calculations, the database, permissions, addresses or the API. If a calculation or a rule looks wrong, do not repair it here and do not keep quiet: propose it by itself, as station 3 of the `hadi` skill says. Every filter, sort, saved column, export, print, shortcut and long press still works. These are factory tools in daily use, and a lost feature costs more than an old look.

## Before handing over

Measured problems from past work, so check for them:

- The application's own table styles or scripts fighting the library's (numbers on the wrong edge, a missing last line). Import the library's styles so that the right one wins, and make table scripts skip library tables.
- A table that jumps between two heights, or stops short with empty space under it, because a column beside it is longer.
- A print from the dark theme. Paper is always light.
- Menus and dialogs, open, in both themes.

Run the application with realistic data and look at every page, not one: laptop and phone, light and dark, the top and the foot. Work the filters, sorting, a save, an export and a print. Run the project's own checks and build, and `npx --no -- hadi-check` for what leaves Hadi's rules.

Report in short Egyptian Arabic: what changed, what was tested, what was not tested, and the version to go back to. If the library lacked something, say what, so it is added there and not patched in one application.