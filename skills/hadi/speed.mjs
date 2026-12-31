// How long somebody waits, and how a table moves under the hand. Copied into the application as scripts/speed.mjs; how to use it: speed.md.
//   TRY_NAME=... TRY_PASSWORD=... node scripts/speed.mjs http://localhost:3000
import { chromium } from "playwright";
const base = process.argv[2];

// ---- What belongs to this application: the orders below are an example ----

/** The screen that opens the application for a set time, a logo that moves. "" when there is none. */
const OPENING = ".opening";
/** A real row is there. Ask one cell for what only a real row has: "Loading" is a row too, and so is "No orders in 2026". */
const rowsThere = () => /^\d{4}$/.test(document.querySelector("tbody tr")?.cells[0]?.textContent.trim());
/** True on the page that opens first, after the sign-in where there is one, once somebody can go on there. */
const landed = rowsThere;
const orders = async (p) => {
  await p.goto(base + "/orders");
  await p.waitForFunction(rowsThere);
};
/** What somebody waits for: where they stand, what they press, and what is true in the page when they can go on. */
const waits = {
  "Open the orders": [
    (p) => p.goto("about:blank"),
    (p) => p.goto(base + "/orders", { waitUntil: "commit" }),
    rowsThere,
  ],
  "Search the orders": [
    async (p) => {
      await orders(p);
      await p.getByRole("searchbox").fill("1042");
    },
    (p) => p.getByRole("button", { name: "Search" }).click({ noWaitAfter: true }),
    () => {
      const rows = document.querySelectorAll("tbody tr");
      return rows.length === 1 && rows[0].cells[0].textContent.trim() === "1042";
    },
  ],
};
/** What moves under the hand: where they stand, the box that scrolls, and one turn of the wheel (-40, 0 for sideways in Arabic). */
const moves = {
  "Down the orders": [orders, "#orders", 0, 120],
  Sideways: [orders, "#orders", 40, 0],
};
/** Only where TRY_NAME is given. */
async function signIn(p) {
  await p.getByLabel("Name").fill(process.env.TRY_NAME);
  await p.getByLabel("Password").fill(process.env.TRY_PASSWORD);
  await p.getByRole("button", { name: "Sign in" }).click();
  // Looks at every frame; locator.waitFor() looks each half second only, and this is part of a figure.
  await p.waitForFunction(() => !document.querySelector("input[type=password]")?.checkVisibility());
}

// ---- The same in every application ----

/** Nine of ten are as quick or quicker. */
const ninth = (all) => Math.round([...all].sort((a, b) => a - b)[Math.ceil(all.length * 0.9) - 1]);
const openingGone = (p) => p.waitForFunction(() => window.openingGone?.() ?? true);
/** In the page is not yet on the screen: a long table takes its time to be drawn. */
const drawn = (p) => p.evaluate(() => new Promise((done) => requestAnimationFrame(() => setTimeout(done))));
/** "What's new" opens by itself a moment after the first page, and would lie over what is measured. */
async function closeNews(p) {
  const news = p.getByRole("dialog").first();
  const came = await news.waitFor({ timeout: 5000 }).then(
    () => true,
    () => false,
  );
  if (!came) return;
  await p.keyboard.press("Escape");
  await news.waitFor({ state: "hidden" });
}
async function wait(p, [before, act, seen]) {
  const times = [];
  for (let i = 0; i < 11; i++) {
    await before(p);
    await openingGone(p);
    if (await p.evaluate(seen)) throw new Error("it stands there before the press");
    const start = performance.now();
    await act(p);
    await p.waitForFunction(seen); // looks at every frame; locator.waitFor() looks each half second only
    await openingGone(p);
    await drawn(p);
    times.push(performance.now() - start);
  }
  return `${ninth(times.slice(1))} ms, the first ${Math.round(times[0])} ms`;
}
async function move(p, [before, box, x, y]) {
  await before(p);
  await openingGone(p);
  const it = p.locator(box);
  await it.hover();
  await it.evaluate((b) => {
    const at = () => b.scrollTop + Math.abs(b.scrollLeft),
      run = (window.speedRun = { gaps: [], on: true });
    let was = at(),
      moved = false,
      last = 0;
    requestAnimationFrame(function next(now) {
      const is = at(),
        moves = is !== was;
      // Only while it moves: pictures of a table that stands at its end are always quick.
      if (last && (moves || moved)) run.gaps.push(now - last);
      was = is;
      moved = moves;
      last = now;
      if (run.on) requestAnimationFrame(next);
    });
  });
  for (let i = 0; i < 60; i++) {
    await p.mouse.wheel(x, y);
    await p.waitForTimeout(16);
  }
  const gaps = await p.evaluate(() => {
    window.speedRun.on = false;
    return window.speedRun.gaps;
  });
  if (!gaps.length) throw new Error("it did not move");
  return `${ninth(gaps)} ms between two pictures, the longest ${Math.round(Math.max(...gaps))} ms, in ${gaps.length} pictures`;
}
const browser = await chromium.launch();
/** One line of the answer. What cannot be measured says why, and the others go on. */
async function line(name, what) {
  try {
    console.log(`${name}: ${await what()}`);
  } catch (e) {
    process.exitCode = 1;
    console.log(`${name}: NOT MEASURED, ${e.message.split("\n")[0]}`);
  }
}
/** Before the first line: what fails here is named, and nothing after it could be measured. */
async function first(what, act) {
  try {
    return await act();
  } catch (e) {
    console.log(`NOTHING MEASURED, ${what}: ${e.message.split("\n")[0]}`);
    await browser.close();
    process.exit(1);
  }
}
/** What was measured, and whether the opening screen stood in it. */
async function round(less) {
  const p = await (await browser.newContext({ reducedMotion: less ? "reduce" : "no-preference" })).newPage();
  p.setDefaultTimeout(15000);
  let stood = false;
  await p.exposeFunction("openingStood", () => void (stood = true));
  await p.addInitScript((name) => {
    const inSight = (x) => {
      const { top, left, bottom, right, width, height } = x.getBoundingClientRect();
      return width && height && bottom > 0 && right > 0 && top < innerHeight && left < innerWidth;
    };
    window.openingGone = () =>
      !name ||
      ![...document.querySelectorAll(name)].some(
        // What it holds may lie over the page while the element that was named has no size of its own.
        (x) =>
          [x, ...x.querySelectorAll("*")].some(
            (y) => y.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && inSight(y),
          ),
      );
    let since = 0;
    requestAnimationFrame(function look(now) {
      if (window.openingGone()) since = 0;
      // One that a script takes away at once is drawn for a moment, and holds nobody up.
      else if (now - (since ||= now) > 100) window.openingStood();
      requestAnimationFrame(look);
    });
  }, OPENING);
  const signs = !!process.env.TRY_NAME;
  let start = performance.now();
  await first("the first page", () => p.goto(base, { waitUntil: signs ? "load" : "commit", timeout: 60000 }));
  if (signs) {
    await first(`the opening screen ${OPENING} before the sign-in`, () => openingGone(p));
    stood = false;
    start = performance.now();
    await first("the sign-in", () => signIn(p));
  }
  await first("the page that opens first (landed)", () => p.waitForFunction(landed, null, { timeout: 60000 }));
  await first(`the opening screen ${OPENING}`, () => openingGone(p));
  await drawn(p);
  if (!less)
    console.log(
      `The first page after the start${signs ? ", from the sign-in on" : ""}: ${Math.round(performance.now() - start)} ms${stood ? ", the opening screen in it" : ""}`,
    );
  await first("the window of news", () => closeNews(p));
  stood = false;
  for (const [name, it] of Object.entries(waits)) await line(name, () => wait(p, it));
  if (!less) for (const [name, it] of Object.entries(moves)) await line(name, () => move(p, it));
  return stood;
}
if (await round(false)) {
  // Again as somebody who asked for less movement: an opening screen should not stand in their way.
  console.log("\nWithout the opening screen");
  if (await round(true))
    console.log("It stood here too: it does not go by prefers-reduced-motion, and these figures hold it.");
} else if (OPENING) {
  console.log(
    `${OPENING} was not seen while measuring: it shows once in a session, or has another name and may stand in these figures.`,
  );
}
await browser.close();
