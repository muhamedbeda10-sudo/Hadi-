// Uses the gallery's morning round: the bar of steps over the menu at the foot of a phone, what a double press reaches,
// a choice that no row has any more, and the open tab in a row that gets another width.
// Runs in npm run test:use, or alone: npm run gallery:build && node scripts/use-round.mjs
import { base, browser, done } from "./browser.mjs";

const failed = [];
let passed = 0;
const say = (name, ok, more = "") => {
  if (ok) passed++;
  else failed.push(`${name} ${more}`);
};
const round = async ([lang, theme, width]) => {
  const who = `[round ${lang} ${theme} ${width}]`,
    phone = width < 600;
  const context = await browser.newContext({
    viewport: { width, height: phone ? 844 : 800 },
    hasTouch: phone,
    isMobile: phone,
    reducedMotion: "reduce",
  });
  const page = await context.newPage(),
    errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.setDefaultTimeout(4000);
  const open = async (to, sel) => {
    // Another address first: the same one with other words after the # does not load the page anew.
    await page.goto("about:blank");
    await page.goto(`${base}?bare&theme=${theme}&lang=${lang}#/${to}`);
    await page.locator(sel).first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
  };
  /** Two presses at one place, as a hand makes them. */
  const twice = async (button) => {
    await button.scrollIntoViewIfNeeded();
    await page.waitForTimeout(100);
    const box = await button.boundingBox(),
      [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    for (const clickCount of [1, 2]) {
      if (phone) await page.touchscreen.tap(x, y);
      else {
        await page.mouse.move(x, y);
        await page.mouse.down({ clickCount });
        await page.mouse.up({ clickCount });
      }
      await page.waitForTimeout(90);
    }
    await page.waitForTimeout(700);
  };
  const bar = page.locator(".hd-stepbar"),
    next = bar.locator(".hd-btn-main"),
    back = bar.locator(".hd-btn:not(.hd-btn-main)").first(),
    step = () => bar.locator("[data-done]").count(),
    at = async (n) => {
      await open("demo/quality/round", ".hd-stepbar");
      for (let i = 1; i < n; i++) {
        await next.click();
        await page.waitForTimeout(700);
      }
    };
  try {
    await at(1);
    const [foot, menu] = await page.evaluate(() =>
      [".hd-stepbar", ".hd-bottom"].map((x) => document.querySelector(x)?.getBoundingClientRect().toJSON()),
    );
    say(`${who} the bar stands over the menu`, phone ? foot.bottom <= menu.top : foot.bottom <= 800, foot.bottom);
    const one = await step();
    await twice(next);
    const two = await step();
    say(`${who} Next twice at the first step is one step on`, two === one + 1, `${one} ${two}`);
    await twice(next);
    say(`${who} Next twice at the second is one step on`, (await step()) === two + 1, await step());
    await at(2);
    await twice(back);
    say(`${who} Back twice at the second is one step back`, (await step()) === one, await step());
    await at(3);
    const was = page.url();
    await twice(next);
    say(`${who} Done twice ends the round and opens nothing`, !(await bar.count()) && page.url() === was, page.url());

    await at(1);
    const inRow = () =>
      page.evaluate(() => {
        const row = document.querySelector(".hd-tabs").getBoundingClientRect(),
          tab = document.querySelector('.hd-tabs [aria-selected="true"]').getBoundingClientRect();
        return tab.left >= row.left - 1 && tab.right <= row.right + 1 && scrollX === 0 && scrollY === 0;
      });
    const sizes = phone ? [width, 640, 340] : [width, 700, 560];
    for (const w of sizes) {
      await page.setViewportSize({ width: w, height: 800 });
      await page.waitForTimeout(200);
      say(`${who} the open tab is in sight at ${w}`, await inRow());
    }
    for (const n of [5, 0, 3]) {
      await page
        .locator(".hd-tabs button")
        .nth(n)
        .evaluate((el) => el.click());
      await page.waitForTimeout(100);
      say(`${who} tab ${n} is in sight once it is opened from elsewhere`, await inRow());
    }

    await page.setViewportSize({ width, height: phone ? 844 : 800 });
    await at(1);
    const filter = page.locator(".hd-filter .hd-choose"),
      lines = page.locator('[role="option"]');
    await filter.click();
    await lines.nth(1).click();
    const name = await filter.innerText();
    await page.keyboard.press("Escape");
    await page.locator(".hd-page .hd-row .hd-btn").first().click();
    say(`${who} a choice no row has keeps its name on the filter`, (await filter.innerText()) === name, name);
    await filter.click();
    say(`${who} and stands in the list, chosen`, (await lines.last().getAttribute("aria-selected")) === "true");
    await lines.last().click();
    say(`${who} and can be taken off`, (await lines.count()) === 2 && !(await filter.innerText()).includes(":"));
    // Two are chosen and one of them has no row: its line goes at the first press, and another lies under the hand.
    await at(1);
    await filter.click();
    await lines.nth(1).click();
    await lines.nth(2).click();
    await page.keyboard.press("Escape");
    await page.locator(".hd-page .hd-row .hd-btn").first().click();
    const toast = page.locator(".hd-toast").first();
    await toast.waitFor();
    await page.waitForTimeout(300);
    const [told, foot2] = [await toast.boundingBox(), await bar.boundingBox()];
    say(
      `${who} a message stands clear of the bar`,
      told.y + told.height <= foot2.y || told.x >= foot2.x + foot2.width || told.x + told.width <= foot2.x,
      JSON.stringify([told, foot2]),
    );
    await filter.click();
    await twice(lines.last());
    const left = await lines.evaluateAll((all) => all.map((x) => x.getAttribute("aria-selected")));
    say(`${who} a double press on it takes that one off alone`, `${left}` === "false,true", left);

    if (!phone) {
      await open("table", ".hd-table");
      const head = () => page.locator("thead th").allInnerTexts(),
        order = async () => (await head()).map((x) => x.trim()).filter(Boolean),
        first = await order();
      await page.locator(".hd-toolbar .hd-end .hd-btn").last().waitFor();
      await page
        .getByRole("button", { name: lang === "ar" ? "الأعمدة" : "Columns", exact: true })
        .first()
        .click();
      const moves = page.locator(".hd-columns .hd-row");
      await twice(moves.nth(1).locator("button").last());
      const now = await order(),
        other = first.filter((x, i) => x !== now[i]).length;
      say(`${who} a column moved twice by one hand moves once`, other === 2, `${first} | ${now}`);
    }
    // On a phone a row comes to lie under the hand: pressed, it would open, or be chosen.
    await open("table", ".hd-table");
    const whole = page.getByRole("button", { name: lang === "ar" ? "ملء الشاشة" : "Full screen", exact: true });
    await page.evaluate(() => {
      window.reached = 0;
      document.addEventListener("click", () => window.reached++);
    });
    await twice(whole.first());
    say(`${who} Full screen twice reaches no row`, (await page.evaluate(() => window.reached)) === 1);
    // A row that a filter finds in a closed group is in sight, and the group is closed again afterwards.
    if (!phone) {
      await open("table", ".hd-table");
      const table = page.locator('[data-table="gallery-by-product"]'),
        shut = () => table.locator('.hd-group-name [aria-expanded="false"]').count(),
        rows = () => table.locator("tr[data-key]").count(),
        before = await shut();
      await table.getByRole("button", { name: lang === "ar" ? "إغلاق الكل" : "Close all" }).click();
      const none = await rows();
      await table
        .getByRole("button", { name: lang === "ar" ? /^فلتر/ : /^Filter/ })
        .first()
        .click();
      await page.locator(".hd-values .hd-check").first().click();
      await page.keyboard.press("Escape");
      await page.waitForTimeout(300);
      say(
        `${who} a filter opens the group of what it finds`,
        none === 0 && (await rows()) === 1,
        `${none} ${await rows()}`,
      );
      await table
        .getByRole("button", { name: lang === "ar" ? "مسح الفلاتر" : "Clear filters" })
        .first()
        .click();
      await page.waitForTimeout(300);
      say(
        `${who} and it is closed again afterwards`,
        (await rows()) === 0 && (await shut()) > before,
        `${await rows()}`,
      );
      const strip = table.locator(".hd-segmented>*");
      await strip.last().click();
      await page.waitForTimeout(300);
      say(`${who} the page's own filter opens them too`, (await shut()) === 0 && (await rows()) > 0, await shut());
      await strip.first().click();
      await page.waitForTimeout(300);
      say(`${who} and they are closed again after it`, (await rows()) === 0, `${await rows()}`);
    }
    await open("own", ".hd-mine");
    await page.locator(".hd-mine-top .hd-btn").last().click();
    const cards = page.locator("[data-card]"),
      had = await cards.count();
    await twice(cards.first().locator(".hd-btn-icon").last());
    say(`${who} one card is taken off by a double press`, (await cards.count()) === had - 1, `${await cards.count()}`);
  } catch (e) {
    say(`${who} could not go on`, false, `${e.message.slice(0, 260)} ${e.stack.match(/use-round\.mjs:\d+/)?.[0]}`);
  }
  say(`${who} no errors in the page`, errors.length === 0, errors.join(" | ").slice(0, 300));
  await context.close();
};
await Promise.all(
  [
    ["en", "light", 390],
    ["ar", "dark", 390],
    ["ar", "light", 1280],
    ["en", "dark", 1280],
  ].map(round),
);
await done();
console.log(`${passed} passed, ${failed.length} failed`);
if (failed.length) {
  console.log(failed.join("\n"));
  process.exitCode = 1;
}
