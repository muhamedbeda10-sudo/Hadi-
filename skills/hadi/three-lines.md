# Three lines after every piece

Part of the skill `hadi`. For small and large work alike.

At the end of the report, always these three in this order and in English, so that a week of them can be added up:

```
Piece: L012 short | orders | 2026-12-24 10:05 to 11:20 UTC | 75 min
Held up: 23 min waiting for the build; 6 min waiting for a yes
Got past: review, seen in the trial: the total left out returns
```

- The number (without `hadi-gate` that of the pull request, or the name of the branch) and the way, the application, from the first ask to the end of the deployment, or to the end of the work where nothing was released. `about` before a time that no record holds.
- **The times come from records and not from memory:** `docs/line/L….json`, the commits, the runs on GitHub, the messages. The clock runs on while something is waited for.
- `Held up` is each wait of five minutes or more, with what for. `Got past` is each fault that a step should have seen and a later one did: the step it got past, where it was seen, and the fault. Otherwise `none`. More than one: divided by `;`.
- A fault that shows after the release gets a line of its own when it is known: `Got past: L012, trial, seen by a user: …`.
