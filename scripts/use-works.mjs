// Uses the gallery's page of orders, where every piece that explains a page stands: the card, the side panel, the story, the tour.
// Runs after use.mjs in npm run test:use, or alone: npm run gallery:build && node scripts/use-works.mjs
import { join } from "node:path";
import { axe, axeSource, base, browser, done, faults, out } from "./browser.mjs";

const failed = [];
let passed = 0;
const say = (name, ok, more = "") => {
  if (ok) passed++;
  else failed.push(`${name} ${more}`);
};
/** True as soon as it is so, false when it is not within four seconds. */
const comes = async (so) => {
  for (const end = Date.now() + 4000; Date.now() < end; await new Promise((r) => setTimeout(r, 30)))
    if (await so()) return true;
  return false;
};
/** A page with every piece that explains it: its card, its side panel, its story and its tour. */
const works = async ([lang, theme, width]) => {
  const who = `[works ${lang} ${theme} ${width}]`,
    phone = width < 600;
  const context = await browser.newContext({
    viewport: { width, height: phone ? 844 : 800 },
    hasTouch: phone,
    isMobile: phone,
    reducedMotion: "reduce",
  });
  await context.addInitScript(axeSource);
  const page = await context.newPage(),
    errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.setDefaultTimeout(4000);
  const clean = async (name) => {
    await page.waitForTimeout(260);
    const bad = [...(await page.evaluate(faults)), ...(await page.evaluate(axe))].filter(
      // The card is told in words of its own beside what it explains, so it is no part of the page's places.
      (b) => !(name === "card" && b.startsWith("axe region:")),
    );
    say(`${who} ${name}: no faults while open`, bad.length === 0, bad.join(" | ").slice(0, 500));
    await page.screenshot({ path: join(out, `works-${name.replace(/ /g, "-")}-${lang}-${theme}-${width}.png`) });
  };
  const within = (sel) =>
    page.evaluate((x) => {
      const r = document.querySelector(x).getBoundingClientRect();
      return r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1;
    }, sel);
  try {
    await page.goto(`${base}?bare&theme=${theme}&lang=${lang}#/demo/works/orders`);
    await page.locator(".hd-shell").waitFor();
    await page.evaluate(() => document.fonts.ready);
    const card = page.locator(".hd-meaning");
    if (!phone) {
      const cell = page.locator("tbody tr:nth-child(3) [data-column=steel]");
      const at = await cell.boundingBox();
      await page.mouse.move(at.x + 8, at.y + 8);
      await page.mouse.move(at.x + at.width / 2, at.y + at.height / 2, { steps: 3 });
      say(`${who} a card opens where the mouse rests`, await comes(async () => (await card.count()) === 1));
      say(`${who} and stands inside the window`, await within(".hd-meaning"));
      await clean("card");
      await page.mouse.move(at.x + at.width / 2, at.y - 300);
      say(`${who} and goes when the mouse has left`, await comes(async () => (await card.count()) === 0));
      await page.locator("tbody tr:nth-child(2) .hd-open").click();
      const title = page.locator(".hd-panel h2");
      await title.waitFor();
      const first = await title.textContent(),
        grip = page.locator("[role=separator].hd-edge, .hd-edge[role=separator]").first(),
        before = await page.locator(".hd-panel").evaluate((e) => e.getBoundingClientRect().width);
      const g = await grip.boundingBox(),
        way = lang === "ar" ? 1 : -1;
      await page.mouse.move(g.x + g.width / 2, g.y + 200);
      await page.mouse.down();
      await page.mouse.move(g.x + g.width / 2 + way * 60, g.y + 200, { steps: 5 });
      await page.mouse.up();
      const after = await page.locator(".hd-panel").evaluate((e) => e.getBoundingClientRect().width);
      say(`${who} the panel follows the hand`, Math.abs(after - before - 60) <= 6, `${before} to ${after}`);
      await page.locator(".hd-panel-steps button").nth(1).click();
      say(`${who} the panel goes on to the next row`, await comes(async () => (await title.textContent()) !== first));
      await clean("panel");
      await page.keyboard.press("Escape");
      await comes(async () => (await title.count()) === 0);
    } else {
      const cell = page.locator(".hd-cards [data-column=steel], .hd-table [data-column=steel]").first();
      await cell.scrollIntoViewIfNeeded();
      await cell.tap();
      say(`${who} a tap opens the card`, await comes(async () => (await card.count()) === 1));
      if (await card.count()) {
        say(`${who} and it stands inside the window`, await within(".hd-meaning"));
        await clean("card");
        await page.keyboard.press("Escape");
      }
    }
    await page.locator(".hd-story-open").first().click();
    const next = page.locator(".hd-story .hd-btn-main");
    await next.waitFor();
    for (let i = 0; i < 4; i++) {
      say(`${who} the button of story part ${i + 1} is in view`, await within(".hd-story .hd-btn-main"));
      if (i === 1 || i === 3) await clean(`story ${i + 1}`);
      if (i < 3) await next.click();
    }
    await page.keyboard.press("Escape");
    say(`${who} Escape closes the story`, await comes(async () => (await page.locator(".hd-story").count()) === 0));
    await page.locator("#g-tour").evaluate((e) => e.click());
    const go = page.locator(".hd-lit .hd-btn-main");
    await go.waitFor();
    let stops = 0;
    for (; (await go.count()) && stops < 12; stops++) {
      await page.waitForTimeout(150);
      say(`${who} the button of tour stop ${stops + 1} is in view`, await within(".hd-lit .hd-btn-main"));
      if (stops === 1) await clean("tour");
      await go.click();
      await page.waitForTimeout(80);
    }
    say(`${who} the tour has an end`, stops > 2 && stops < 12, `${stops}`);
  } catch (e) {
    say(`${who} could not go on`, false, `${e.message.slice(0, 260)} ${e.stack.match(/use-works\.mjs:\d+/)?.[0]}`);
  }
  say(`${who} no errors in the page`, errors.length === 0, errors.join(" | ").slice(0, 300));
  await context.close();
};
await Promise.all(
  [
    ["en", "light", 1440],
    ["ar", "dark", 1366],
    ["ar", "light", 390],
    ["en", "dark", 390],
  ].map(works),
);
await done();
console.log(`${passed} passed, ${failed.length} failed`);
if (failed.length) {
  console.log(failed.join("\n"));
  process.exitCode = 1;
}
