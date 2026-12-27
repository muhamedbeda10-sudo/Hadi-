# Faster, until a number is reached

Part of the skill `hadi`. For "it is slow", and for giving an application its number. The figures stand in part 5 of its tryout sheet (`tryout.md`). An application that has no sheet yet writes it in the same change (`tryout.md`). When the repair is urgent, both figures stand in the pull request and the sheet comes with the next work.

1. **What does somebody wait for?** One action of one person: "I press Orders until I can read the first rows". **Moving inside the page is one too:** a long table scrolled down and sideways, with all its rows. "It is slow" may mean either, so measure both: a page that opens fast and drags under the hand is slow. Take the three main tasks and what people complain of, not the whole application.
2. **Measure before anything is changed,** with the program below: on the temporary version, built the way the real place builds it, as the person who sees most rows, with as many rows as there, and again with as many as there will be in two years. The figure is the ninth of ten in order, so that nine of ten are as quick or quicker. The first opening after a start is told beside it, measured once: run the program right after the start, and take "the first" of its first line.
3. **The number.** After that you set it, marked "assumed", and go on without a question. To start from: a page opens or a search answers within one second, and what takes longer shows that it is at work. The report tells both figures, and a number of the owner's takes its place.
4. **Find where the time goes** before you repair: the database, the server, the network, the drawing of the page. The largest part first. A guess is not a cause. **A screen that opens the application for a set time,** a logo that moves, hides all of it: the figure stays the same whatever is repaired under it. Measure with it and without it (the program does both), repair the second, and tell the owner how long the first makes everybody wait. Whether it gets shorter is theirs to say.
5. **One change, then measure again in the same way.** Keep what gained more than two runs without a change differ, and take the rest out. Go on until the number is reached.
6. **Stop** when it is reached, or when three changes one after the other gained nothing. The number was the owner's own and is not reached, or what they complained of is still there: "Until it is right" in `small.md`. Say how far it came, what holds it, and what the rest would cost (`gates.md`).

**Never paid for speed:** a check, a permission or a protection; a row or a figure left out without a word; an older figure shown as if it were of now. One that is kept ready says its age, and what is decided on is read fresh. It is kept apart for each set of rights and never handed to somebody who may see less: a test opens it as the one who sees most, and then as one who may not. The result before and after is the same on the same rows, and a test says so.

**It stays reached.** A release that changes that page, or what it reads, measures it again. Slower than last time by more than two runs differ, or over a number that was reached: repaired before it goes out. The time is told and does not turn the checks red: their machine is slower on some days.

The report: from what to what, on how many rows, what brought it, and what the temporary version cannot show (the network of the factory, an old phone).

## The program

It goes into the application, `scripts/speed.mjs`, with a line for each thing somebody waits for. It needs `playwright`, and looks for it from its own folder upwards: where `node_modules` is in `frontend/`, it stands in `frontend/scripts/`.

```js
// TRY_NAME=... TRY_PASSWORD=... node scripts/speed.mjs http://localhost:3000
import { chromium } from "playwright";
const base = process.argv[2];
const rows = (p) => p.waitForFunction(() => /\d{4}/.test(document.querySelector("tbody tr")?.textContent));
// What somebody waits for: where they stand, what they press, and what is true in the page when they can go on.
// Name what only a real row has. "Loading" is a tr too, and "Nothing found for 1042" holds the number: ask the cell for it alone.
const waits = {
  "Open the orders": [
    (p) => p.goto("about:blank"),
    (p) => p.goto(base + "/orders", { waitUntil: "commit" }),
    () => {
      const row = document.querySelector("tbody tr"), over = document.querySelector(".opening"); // the opening screen, if there is one
      return /\d{4}/.test(row?.textContent) && !over?.checkVisibility({ visibilityProperty: true });
    },
  ],
  "Search the orders": [
    async (p) => { await p.goto(base + "/orders"); await rows(p); await p.getByRole("searchbox").fill("1042"); },
    (p) => p.getByRole("button", { name: "Search" }).click({ noWaitAfter: true }),
    () => { const r = document.querySelectorAll("tbody tr"); return r.length === 1 && r[0].cells[0].textContent.trim() === "1042"; },
  ],
};
// What moves under the hand: where they stand, the box that scrolls, and one turn of the wheel (-40, 0 for sideways in Arabic).
const moves = {
  "Down the orders": [async (p) => { await p.goto(base + "/orders"); await rows(p); }, "#orders", 0, 120],
  "Sideways": [async (p) => { await p.goto(base + "/orders"); await rows(p); }, "#orders", 40, 0],
};
async function signIn(p) {
  if (!process.env.TRY_NAME) return;
  await p.goto(base);
  await p.getByLabel("Name").fill(process.env.TRY_NAME);
  await p.getByLabel("Password").fill(process.env.TRY_PASSWORD);
  await p.getByRole("button", { name: "Sign in" }).click();
  await p.getByLabel("Password").waitFor({ state: "hidden" });
  // "What's new" opens by itself a moment later, and would lie over what is measured.
  const news = p.getByRole("dialog");
  if (await news.waitFor({ timeout: 5000 }).then(() => true, () => false)) {
    await p.keyboard.press("Escape");
    await news.waitFor({ state: "hidden" });
  }
}
/** Nine of ten are as quick or quicker. */
const ninth = (all) => Math.round([...all].sort((a, b) => a - b)[Math.ceil(all.length * 0.9) - 1]);
async function wait(p, name, [before, act, seen]) {
  const times = [];
  for (let i = 0; i < 11; i++) {
    await before(p);
    if (await p.evaluate(seen)) throw new Error(`${name}: it stands there before the press`);
    const start = performance.now();
    await act(p);
    await p.waitForFunction(seen); // looks at every frame; locator.waitFor() looks each half second only
    times.push(performance.now() - start);
  }
  console.log(`${name}: ${ninth(times.slice(1))} ms, the first ${Math.round(times[0])} ms`);
}
async function move(p, name, [before, box, x, y]) {
  await before(p);
  const it = p.locator(box), at = () => it.evaluate((b) => b.scrollTop + Math.abs(b.scrollLeft));
  await it.hover();
  const from = await at();
  await p.evaluate(() => {
    const run = (window.run = { gaps: [], on: true });
    let last = 0;
    requestAnimationFrame(function next(now) {
      if (last) run.gaps.push(now - last);
      last = now;
      if (run.on) requestAnimationFrame(next);
    });
  });
  for (let i = 0; i < 60; i++) { await p.mouse.wheel(x, y); await p.waitForTimeout(16); }
  const gaps = await p.evaluate(() => { window.run.on = false; return window.run.gaps; }); // stopped, or it runs on into the next one
  if ((await at()) === from) throw new Error(`${name}: it did not move`);
  console.log(`${name}: ${ninth(gaps)} ms between two pictures, the longest ${Math.round(Math.max(...gaps))} ms`);
}
const browser = await chromium.launch();
// The second time as somebody who asked for less movement: an opening screen should not stand in their way.
for (const reducedMotion of ["no-preference", "reduce"]) {
  const page = await (await browser.newContext({ reducedMotion })).newPage();
  console.log(reducedMotion === "reduce" ? "Without the opening screen" : "As people see it");
  await signIn(page);
  for (const [name, it] of Object.entries(waits)) await wait(page, name, it);
  for (const [name, it] of Object.entries(moves)) await move(page, name, it);
}
await browser.close();
```

- The two halves are the same for opening a page although it has an opening screen: that screen does not go by `prefers-reduced-motion`. Then it is a fault of its own, and an ask.
- Moving: about 17 ms is as smooth as the screen, and from 50 ms on the hand feels it.
- The password stands in no file. What the labels, the box and the opening screen are called is the application's own.
