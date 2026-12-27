# Faster, until a number is reached

Part of the skill `hadi`. For "it is slow", and for giving an application its number. The figures stand in part 5 of its tryout sheet (`tryout.md`). **An application without that sheet** sets no number of its own; one that the owner named holds there too. Steps 1, 2, 4, 5 and 6, until what was complained of is gone. Both figures stand in the pull request, and the program stays out of the application.

1. **What does somebody wait for?** One action of one person: "I press Orders until I can read the first rows". **Moving inside the page is one too:** a long table scrolled down and sideways, with all its rows. "It is slow" may mean either, so measure both: a page that opens fast and drags under the hand is slow. Take the three main tasks and what people complain of, not the whole application.
2. **Measure before anything is changed,** with the program below: on the temporary version, built the way the real place builds it, as the person who sees most rows, with as many rows as there, and again with as many as there will be in two years. The figure is the ninth of ten in order, so that nine of ten are as quick or quicker. The first opening after a start is told beside it, measured once: run the program right after the start, and take "the first" of its first line.
3. **The number.** After that you set it, marked "assumed", and go on without a question. To start from: a page opens or a search answers within one second, and what takes longer shows that it is at work. The report tells both figures, and a number of the owner's takes its place.
4. **Find where the time goes** before you repair: the database, the server, the network, the drawing of the page. The largest part first. A guess is not a cause.
5. **One change, then measure again in the same way.** Keep what gained more than two runs without a change differ, and take the rest out. Go on until the number is reached.
6. **Stop** when it is reached, or when three changes one after the other gained nothing. The number was the owner's own and is not reached, or what they complained of is still there: "Until it is right" in `small.md`. Say how far it came, what holds it, and what the rest would cost (`gates.md`).

**Never paid for speed:** a check, a permission or a protection; a row or a figure left out without a word; an older figure shown as if it were of now. One that is kept ready says its age, and what is decided on is read fresh. It is kept apart for each set of rights and never handed to somebody who may see less: a test opens it as the one who sees most, and then as one who may not. The result before and after is the same on the same rows, and a test says so.

**It stays reached.** A release that changes that page, or what it reads, measures it again. Slower than last time by more than two runs differ, or over a number that was reached: repaired before it goes out. The time is told and does not turn the checks red: their machine is slower on some days.

The report: from what to what, on how many rows, what brought it, and what the temporary version cannot show (the network of the factory, an old phone).

## The program

It goes into the application, `scripts/speed.mjs`, with a line for each thing somebody waits for. It needs `playwright`.

```js
// node scripts/speed.mjs http://localhost:3000
import { chromium } from "playwright";
const base = process.argv[2];
const rows = (p) => p.waitForFunction(() => /\d{4}/.test(document.querySelector("tbody tr")?.textContent));
// What somebody waits for: where they stand, what they press, and what is true in the page when they can go on.
// Name what only a real row has, here the number of an order: a row that says "Loading" or "Nothing found" is a tr too.
const waits = {
  "Open the orders": [
    (p) => p.goto("about:blank"),
    (p) => p.goto(base + "/orders", { waitUntil: "commit" }),
    () => /\d{4}/.test(document.querySelector("tbody tr")?.textContent),
  ],
  "Search the orders": [
    async (p) => { await p.goto(base + "/orders"); await rows(p); await p.getByRole("searchbox").fill("1042"); },
    (p) => p.getByRole("button", { name: "Search" }).click({ noWaitAfter: true }),
    () => { const r = document.querySelectorAll("tbody tr"); return r.length === 1 && r[0].textContent.includes("1042"); },
  ],
};
const browser = await chromium.launch();
const page = await (await browser.newContext()).newPage();
// The sign-in, once, here. The password comes from the environment and never stands in this file.
for (const [name, [before, act, seen]] of Object.entries(waits)) {
  const times = [];
  for (let i = 0; i < 11; i++) {
    await before(page);
    if (await page.evaluate(seen)) throw new Error(`${name}: it stands there before the press`);
    const start = performance.now();
    await act(page);
    await page.waitForFunction(seen); // looks at every frame; locator.waitFor() looks each half second only
    times.push(Math.round(performance.now() - start));
  }
  const [first, ...ten] = times;
  console.log(`${name}: ${ten.sort((a, b) => a - b)[8]} ms, the first ${first} ms`);
}
await browser.close();
```

Scrolling is measured by the time between two pictures of the page, down and then sideways, on the table itself:

```js
// await scroll(page, page.locator("<the box that scrolls>"), 0, 120), and 40, 0 for sideways (-40, 0 where the page is Arabic)
async function scroll(page, box, x, y) {
  await box.hover();
  const at = () => box.evaluate((b) => b.scrollTop + Math.abs(b.scrollLeft));
  const from = await at();
  await page.evaluate(() => {
    const gaps = (window.gaps = []);
    let last = performance.now();
    requestAnimationFrame(function next(now) { gaps.push(now - last); last = now; requestAnimationFrame(next); });
  });
  for (let i = 0; i < 60; i++) { await page.mouse.wheel(x, y); await page.waitForTimeout(16); }
  if ((await at()) === from) throw new Error("it did not move");
  const gaps = (await page.evaluate(() => window.gaps)).sort((a, b) => a - b);
  return `${Math.round(gaps[Math.ceil(gaps.length * 0.9) - 1])} ms, the longest ${Math.round(gaps.at(-1))} ms`;
}
```

About 17 ms is as smooth as the screen, and from 50 ms on the hand feels it. Tried on made-up tables of 3,000 rows: a quick one gave 17 ms, one held up by 80 ms at each step 67 to 83 ms. On no application yet.
