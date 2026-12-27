// Uses the gallery's late orders: the drawing first, its table one press behind, over the same rows.
// Runs in npm run test:use, or alone: npm run gallery:build && node scripts/use-drawn.mjs
import { base, browser, done } from "./browser.mjs";

const failed = [];
let passed = 0;
const say = (name, ok, more = "") => {
  if (ok) passed++;
  else failed.push(`${name} ${more}`);
};
const drawn = async ([lang, theme, width, height]) => {
  const who = `[drawn ${lang} ${theme} ${width}]`,
    phone = width < 900;
  const context = await browser.newContext({
    viewport: { width, height },
    hasTouch: phone,
    isMobile: phone,
    reducedMotion: "reduce",
  });
  const page = await context.newPage(),
    errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.setDefaultTimeout(4000);
  const open = async (to) => {
    await page.goto("about:blank");
    await page.goto(`${base}?bare&theme=${theme}&lang=${lang}#/${to}`);
    await page.locator(".hd-drawn").first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
  };
  const part = page.locator(".hd-drawn").first(),
    ways = part.locator("> header [role=radio]"),
    side = (name) => part.locator(`> [data-side="${name}"]`),
    bars = side("drawing").locator(".hd-lying"),
    rows = side("table").locator(phone && width < 640 ? ".hd-cards" : ".hd-scroll"),
    top = (el) => el.evaluate((e) => Math.round(e.scrollTop)),
    place = async () => {
      const b = await part.locator("> header .hd-segmented").boundingBox();
      return [b.x, b.y];
    },
    // The chosen word is heavier: a pixel or so.
    near = (a, b) => a.every((n, i) => Math.abs(n - b[i]) < 2),
    turn = async (i) => {
      await ways.nth(i).click();
      await page.waitForTimeout(400);
    },
    close = async () => {
      await page.keyboard.press("Escape");
      await page.waitForTimeout(400);
    };
  try {
    await open("demo/quality/drawn");
    say(`${who} the drawing is first`, (await bars.isVisible()) && (await side("table").count()) === 0);
    const at = await place();
    const box = await part.locator("> header .hd-segmented").boundingBox();
    say(
      `${who} the switch is in the window, in its whole height for a finger`,
      box.x >= 0 && box.x + box.width <= width && box.y + box.height < height && (!phone || box.height >= 44),
      JSON.stringify(box),
    );
    // The line stays, what is under it moves.
    await bars.evaluate((e) => (e.scrollTop = 300));
    const left = await top(bars);
    say(`${who} the drawing moves in its own room`, left > 0 && near(await place(), at), `${left} ${await place()}`);
    await turn(1);
    say(`${who} the table takes its place`, (await rows.isVisible()) && !(await bars.isVisible()));
    say(`${who} the switch stands where it stood`, near(await place(), at), `${at} / ${await place()}`);
    const room = await rows.evaluate((e) => e.clientHeight);
    say(`${who} the table has room`, room >= (height < 500 ? 60 : 200), room);
    await rows.evaluate((e) => (e.scrollTop = 500));
    await page.waitForTimeout(300);
    await turn(0);
    say(`${who} the drawing is as it was left`, (await top(bars)) === left, `${await top(bars)} ${left}`);
    await turn(1);
    say(`${who} the table is as it was left`, (await top(rows)) === 500, await top(rows));
    const seen = await side("table")
      .locator("tbody tr:not([aria-hidden]) , .hd-cards > li")
      .evaluateAll(
        (all) => all.filter((e) => e.getBoundingClientRect().height > 0 && e.textContent.includes("WO-")).length,
      );
    say(`${who} its rows are drawn after the way back`, seen > 1, seen);
    // The same place after a new visit, on this side.
    await open("demo/quality/drawn");
    say(`${who} the choice is kept`, (await rows.isVisible()) && (await side("drawing").count()) === 0);
    await turn(0);
    // One record, from the drawing to the table.
    const last = bars.locator("li button").nth(30),
      id = (await last.locator("span").first().textContent()).trim();
    await last.click();
    await page.waitForTimeout(400);
    const panel = page.locator(".hd-panel");
    say(`${who} a bar opens its record`, (await panel.textContent()).includes(id));
    if (width > 900) {
      await turn(1);
      say(`${who} the panel stays through the switch`, (await panel.textContent()).includes(id));
      const row = side("table").locator('[data-open="true"], [aria-current="true"], [data-current]').first();
      const inSight = await page.evaluate((id) => {
        const box = document.querySelector('[data-side="table"] .hd-scroll'),
          row = [...box.querySelectorAll("tbody tr")].find((r) => r.textContent.includes(id));
        if (!row) return "not drawn";
        const [a, b] = [row.getBoundingClientRect(), box.getBoundingClientRect()];
        return a.top >= b.top && a.bottom <= b.bottom ? "" : `${a.top} ${b.top} ${b.bottom}`;
      }, id);
      say(`${who} the open row is in sight in the table`, !inSight, `${inSight} ${await row.count()}`);
      await rows.evaluate((e) => (e.scrollTop = 0));
      await page.waitForTimeout(200);
      await turn(0);
      await turn(1);
      say(`${who} the table stays where it was left with a record open`, (await top(rows)) === 0, await top(rows));
      await turn(0);
      // Another record, opened while the table waits behind.
      const other = bars.locator("li button").nth(39),
        next = (await other.locator("span").first().textContent()).trim();
      await other.click();
      await turn(1);
      const at = await rows.evaluate((box, id) => {
        const row = [...box.querySelectorAll("tbody tr")].find((r) => r.textContent.includes(id));
        return row ? row.getBoundingClientRect().bottom - box.getBoundingClientRect().bottom : NaN;
      }, next);
      say(`${who} another one opened behind it is brought into sight`, at <= 1, at);
      // The same one, closed and opened again behind it.
      await rows.evaluate((e) => (e.scrollTop = 0));
      await turn(0);
      await close();
      await other.click();
      await turn(1);
      say(`${who} the same one opened again is brought into sight`, (await top(rows)) > 0, await top(rows));
      await turn(0);
    } else {
      const was = await top(bars).catch(() => -1);
      await page.locator(".hd-panel-head button, .hd-panel button").last().waitFor();
      await close();
      say(`${who} the drawing keeps its place under the panel`, (await top(bars)) > 0, was);
    }
    await close();
    // The filter of the page reaches both.
    const filter = page.getByRole("button", { name: /^(Line|الخط)/ });
    if (!(await filter.isVisible())) await page.locator(".hd-pagebar button").first().click();
    await filter.click();
    await page.waitForTimeout(300);
    await page.getByRole("option").first().click();
    // The list, and on a narrow window the room it stands in.
    await close();
    if (phone) await close();
    const n = await bars.locator("li").count();
    say(`${who} the filter reaches the drawing`, n === 14, n);
    // By the keyboard: one stop, then the arrows.
    await ways.nth(0).focus();
    await page.keyboard.press(lang === "ar" ? "ArrowLeft" : "ArrowRight");
    await page.waitForTimeout(400);
    say(`${who} the arrows change it`, await rows.isVisible());
    say(
      `${who} it is one stop of Tab`,
      (await ways.evaluateAll((all) => all.filter((e) => e.tabIndex === 0).length)) === 1,
    );
    say(
      `${who} the filter reaches the table`,
      (await side("table").locator(".hd-table-foot").textContent()).includes("14"),
      await side("table").locator(".hd-table-foot").textContent(),
    );
    // On paper: the side in sight alone, without the switch.
    await page.emulateMedia({ media: "print" });
    say(
      `${who} paper holds the side in sight`,
      !(await bars.isVisible()) && !(await ways.first().isVisible()) && (await part.locator("> header h2").isVisible()),
    );
    await page.emulateMedia({ media: "screen" });
    say(`${who} nothing spills`, (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0);
    // The browser's Back while the table fills the window.
    await open("demo/quality/drawnsteps");
    const chart = side("drawing").locator(".hd-chart"),
      steps = page.locator(".hd-stepbar"),
      clear = async (when) => {
        await part.locator("> header").hover();
        await page.mouse.wheel(0, 900);
        await page.waitForTimeout(200);
        // On a phone the whole page moves over the bar, as it does with a table.
        if (width > 640)
          say(`${who} the line stays over the bar of steps ${when}`, near(await place(), first), await place());
        await side("drawing").evaluate((e) => (e.scrollTop = e.scrollHeight));
        await page.evaluate(() => scrollTo(0, 99999));
        await page.waitForTimeout(150);
        const [a, b] = [await chart.boundingBox(), await steps.boundingBox()];
        say(
          `${who} the foot of the drawing comes clear of the bar ${when}`,
          a.y + a.height <= b.y + 1,
          `${a.y + a.height} ${b.y}`,
        );
        await page.evaluate(() => scrollTo(0, 0));
      },
      first = await place();
    await clear("at first");
    await turn(1);
    await side("table")
      .getByRole("button", { name: /^(Full screen|ملء الشاشة)/ })
      .first()
      .click();
    await page.waitForTimeout(400);
    say(`${who} the table fills the window`, (await page.locator("[data-whole]").count()) === 1);
    await page.goBack();
    await page.waitForTimeout(400);
    say(
      `${who} Back gives the page back`,
      (await chart.isVisible()) &&
        !(await page.locator("[inert]").count()) &&
        (await page.evaluate(() => document.documentElement.style.overflow)) !== "hidden",
    );
    await clear("after the table");
    await turn(1);
    say(
      `${who} the table comes back in its place`,
      (await rows.isVisible()) && !(await page.locator("[data-whole]").count()),
    );
    // A table as long as its rows, on the same page.
    await open("demo/quality/drawnlong");
    await turn(1);
    await side("table").evaluate((e) => (e.scrollTop = e.scrollHeight));
    await page.evaluate(() => scrollTo(0, 99999));
    await page.waitForTimeout(200);
    const end = await side("table").evaluate((e) => {
      const all = [...e.querySelectorAll("tbody tr, .hd-cards > li")].filter((r) => r.offsetHeight);
      return all.at(-1).getBoundingClientRect().bottom;
    });
    const over = (await steps.boundingBox()).y;
    say(`${who} the last row of a long table comes clear of the bar`, end <= over + 1, `${end} ${over}`);
    // In a card of a page that is as long as what it holds.
    await open("tiles");
    say(
      `${who} the chart offers no second way to its table`,
      (await side("drawing").locator("figcaption button").count()) === 0,
    );
    await turn(1);
    const h = await rows
      .or(side("table").locator(".hd-table"))
      .first()
      .evaluate((e) => e.clientHeight);
    say(`${who} a table without fill is as long as its rows`, h > 200, h);
    await turn(0);
    say(
      `${who} the chart is drawn again at its width`,
      (await side("drawing").locator(".hd-plot-frame > svg").first().boundingBox()).width > 200,
    );
    say(`${who} no errors`, !errors.length, errors.join(" | ").slice(0, 300));
  } catch (e) {
    say(`${who} could not go on`, false, `${e.message.slice(0, 260)} ${e.stack.match(/use-drawn\.mjs:\d+/)?.[0]}`);
  }
  await context.close();
};
await Promise.all(
  [
    ["en", "dark", 1366, 768],
    ["ar", "light", 1920, 1080],
    ["ar", "dark", 390, 844],
    ["en", "light", 320, 640],
    ["en", "dark", 820, 1180],
    ["ar", "light", 844, 390],
  ].map(drawn),
);
await done();
console.log(`${passed} passed, ${failed.length} failed`);
if (failed.length) {
  console.log(failed.join("\n"));
  process.exitCode = 1;
}
