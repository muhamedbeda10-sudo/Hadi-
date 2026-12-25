# Faster, until a number is reached

Part of the skill `hadi`. For "it is slow", and for giving an application its number. The figures stand in part 5 of its tryout sheet (`tryout.md`). **An application without that sheet** repairs what is slow by steps 1, 2, 4 and 5, says both figures in the pull request, and sets no number.

1. **What does somebody wait for?** One action of one person: "I press Orders until I can read the first rows". Take the three main tasks and what people complain of, not the whole application.
2. **Measure before anything is changed,** with the program below: on the temporary version, built the way the real place builds it, as the person who sees most rows, with as many rows as there, and again with as many as there will be in two years. The figure is the ninth of ten in order, so that nine of ten are as quick or quicker. The first opening after a start is told beside it, measured once: run the program right after the start.
3. **The number.** After that you propose it, with the figure of today beside it, marked "assumed". To start from: a page opens or a search answers within one second, and what takes longer shows that it is at work. The report tells both figures, and a number of the owner's takes its place.
4. **Find where the time goes** before you repair: the database, the server, the network, the drawing of the page. The largest part first. A guess is not a cause.
5. **One change, then measure again in the same way.** Keep what gained more than two runs without a change differ, and take the rest out. Go on until the number is reached.
6. **Stop** when it is reached, or when three changes one after the other gained nothing. Then say how far it came, what holds it, and what the rest would cost (`gates.md`).

**Never paid for speed:** a check, a permission or a protection; a row or a figure left out without a word; an older figure shown as if it were of now. One that is kept ready says its age, and what is decided on is read fresh. The result before and after is the same on the same rows, and a test says so.

**It stays reached.** A release that changes that page, or what it reads, measures it again. Slower than last time by more than two runs differ, or over a number that was reached: repaired before it goes out, or a row `later` in `docs/asks.md` with both figures. The time is told and does not turn the checks red: their machine is slower on some days.

The report: from what to what, on how many rows, what brought it, and what the temporary version cannot show (the network of the factory, an old phone).

## The program

It goes into the application, `scripts/speed.mjs`, with a line for each thing somebody waits for. It needs Playwright, as `hadi-measure` does.

```js
// node scripts/speed.mjs http://localhost:3000
import { chromium } from "playwright";
const base = process.argv[2];
// What somebody waits for: where they stand, what they press, and what can be read when it is done.
const waits = {
  "Open the orders": [(p) => p.goto("about:blank"), (p) => p.goto(base + "/orders"), (p) => p.locator("tbody tr").first()],
  "Search the orders": [(p) => p.goto(base + "/orders").then(() => p.getByRole("searchbox").fill("1042")), (p) => p.getByRole("button", { name: "Search" }).click(), (p) => p.getByText("1 order")],
};
const browser = await chromium.launch();
const page = await (await browser.newContext()).newPage();
// The sign-in, once, here.
for (const [name, [before, act, seen]] of Object.entries(waits)) {
  const times = [];
  for (let i = 0; i < 11; i++) {
    await before(page);
    const start = performance.now();
    await act(page);
    await seen(page).waitFor();
    times.push(Math.round(performance.now() - start));
  }
  const [first, ...ten] = times;
  console.log(`${name}: ${ten.sort((a, b) => a - b)[8]} ms, the first ${first} ms`);
}
await browser.close();
```

What is waited for must not stand on the page before the press, or nothing is measured.
