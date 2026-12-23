# Changes

Versions follow semver. Until 1.0 a middle number (0.**2**.0) may change props, and says how to move over.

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
