// Uses the way in and the logo: signing in without the scene, the scene drawn, the logo that comes, lives and works.
// Runs in npm run test:use, or alone: npm run gallery:build && node scripts/use-entrance.mjs
import { join } from "node:path";
import { axe, axeSource, base, browser, done, faults, out } from "./browser.mjs";

const failed = [];
let passed = 0;
const say = (name, ok, more = "") => {
  if (ok) passed++;
  else failed.push(`${name} ${more}`);
};
/** A browser for tests draws with the processor, which the scene refuses. This says that there is a card, so that one moment can be drawn and looked at. */
const card = () => {
  const { getParameter } = WebGL2RenderingContext.prototype,
    { getContext } = HTMLCanvasElement.prototype;
  WebGL2RenderingContext.prototype.getParameter = function (k) {
    return k === 0x9246 ? "A card" : getParameter.call(this, k);
  };
  HTMLCanvasElement.prototype.getContext = function (kind, more) {
    return getContext.call(this, kind, { ...more, failIfMajorPerformanceCaveat: false, preserveDrawingBuffer: true });
  };
};
/** Counts what is drawn and draws nothing, so that the loop runs as fast as with a card. `slow`: each picture seems to take half a second. */
const counted = (slow) => {
  window.drawn = 0;
  window.contexts = [];
  WebGL2RenderingContext.prototype.drawArrays = function () {
    window.drawn++;
    if (!window.contexts.includes(this)) window.contexts.push(this);
  };
  window.asked = 0;
  const { requestAnimationFrame } = window;
  window.requestAnimationFrame = (run) => {
    window.asked++;
    return requestAnimationFrame.call(window, slow ? () => run(performance.now() * 30) : run);
  };
};
/** How many pieces are drawn in so many milliseconds, `after` something is done to the page. */
const drawnIn = async (page, ms, after) => {
  const before = await page.evaluate(() => window.drawn);
  await after?.();
  await page.waitForTimeout(ms);
  return (await page.evaluate(() => window.drawn)) - before;
};
const open = async ({ width, height = 768, drawn, count, calm, query = "", at, before }) => {
  const context = await browser.newContext({
    viewport: { width, height },
    hasTouch: width < 600,
    isMobile: width < 600,
    reducedMotion: calm ? "reduce" : "no-preference",
  });
  await context.addInitScript(axeSource);
  if (drawn || count) await context.addInitScript(card);
  if (count) await context.addInitScript(counted, count === "slow");
  const page = await context.newPage(),
    errors = [],
    fetched = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("request", (r) => fetched.push(r.url()));
  page.setDefaultTimeout(20000);
  await before?.(page);
  await page.goto(`${base}?bare${query}#${at}`);
  return { page, errors, fetched, end: () => context.close() };
};
/** Lets the clock of the page run on, a second at a time: the scene draws all the pictures of that time. */
const later = async (page, seconds) => {
  for (let i = 0; i < seconds; i += 20) await page.clock.runFor(Math.min(20, seconds - i) * 1000);
};
const settled = (page) => page.waitForSelector(".hd-entrance:not([data-scene=comes])");
/** How many different colours stand in the middle of the scene, and what its first point is. */
const seen = (page) =>
  page.evaluate(() => {
    const from = document.querySelector(".hd-entrance canvas"),
      to = document.createElement("canvas");
    to.width = to.height = 64;
    const pen = to.getContext("2d", { willReadFrequently: true });
    pen.drawImage(from, 0, 0, 64, 64);
    const { data } = pen.getImageData(0, 0, 64, 64),
      all = new Set();
    for (let i = 0; i < data.length; i += 4) all.add(`${data[i] >> 4} ${data[i + 1] >> 4} ${data[i + 2] >> 4}`);
    return { colours: all.size, light: (data[0] + data[1] + data[2]) / 3 };
  });

const tries = [
  async () => {
    const { page, end } = await open({ width: 1366, count: true, at: "demo-quality-signin" });
    await settled(page);
    say("[loop] it runs", (await drawnIn(page, 700)) > 1000);
    await page.getByLabel("User name").fill("ann");
    await page.getByLabel("Password", { exact: true }).fill("hadi");
    await page.keyboard.press("Enter");
    await page.waitForSelector(".hd-shell");
    say("[loop] it ends when somebody is in", (await drawnIn(page, 500)) === 0);
    const asked = await page.evaluate(() => window.asked);
    await page.waitForTimeout(500);
    say("[loop] and asks for no more pictures", (await page.evaluate(() => window.asked)) - asked < 5);
    say(
      "[loop] and the card is given back",
      await page.evaluate(() => window.contexts.every((gl) => gl.isContextLost())),
    );
    await end();
  },
  async () => {
    const { page, end } = await open({ width: 1366, count: true, calm: true, at: "demo-quality-signin" });
    await settled(page);
    await page.waitForTimeout(400);
    say("[calm] one moment was drawn", (await page.evaluate(() => window.drawn)) > 100);
    say("[calm] and nothing after it", (await drawnIn(page, 700)) === 0);
    const smaller = () => page.setViewportSize({ width: 1200, height: 700 });
    say("[calm] again for another size", (await drawnIn(page, 700, smaller)) > 100);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.waitForTimeout(400);
    say("[calm] it goes on when movement is allowed again", (await drawnIn(page, 500)) > 1000);
    await end();
  },
  async () => {
    const { page, end } = await open({ width: 1366, count: true, calm: true, at: "demo-quality-signin" });
    await settled(page);
    await page.getByLabel("User name").fill("ann");
    await page.getByLabel("Password", { exact: true }).fill("hadi");
    await page.keyboard.press("Enter");
    await page.waitForSelector(".hd-shell");
    await page.waitForTimeout(200);
    const asked = await page.evaluate(() => window.asked);
    await page.waitForTimeout(1200);
    say("[calm] a scene that stood still ends too", (await page.evaluate(() => window.asked)) === asked);
    await end();
  },
  async () => {
    // Nobody is there: a tablet that was left at the way in.
    const { page, end } = await open({
        width: 1366,
        count: true,
        at: "demo-quality-signin",
        before: (p) => p.clock.install(),
      }),
      drawnFor = async (seconds) => {
        const before = await page.evaluate(() => window.drawn);
        await later(page, seconds);
        return (await page.evaluate(() => window.drawn)) - before;
      };
    await later(page, 2);
    await settled(page);
    say("[left] it runs while somebody may be there", (await drawnFor(170)) > 100_000);
    await page.mouse.move(300, 300);
    say("[left] a hand on the mouse begins the time anew", (await drawnFor(60)) > 0 && (await drawnFor(2)) > 1000);
    await later(page, 150);
    say("[left] after three minutes it stands still", (await drawnFor(60)) === 0);
    for (const [by, touch] of [
      ["the mouse", () => page.mouse.move(400, 300)],
      ["a press", () => page.dispatchEvent("h1", "pointerdown", { bubbles: true })],
      ["a key", () => page.getByLabel("User name").press("a")],
    ]) {
      await touch();
      say(`[left] ${by} wakes it`, (await drawnFor(2)) > 1000);
      await later(page, 210);
      say(`[left] and it stands still again after ${by}`, (await drawnFor(20)) === 0);
    }
    say("[left] what was typed is there", (await page.getByLabel("User name").inputValue()) === "a");
    await end();
  },
  async () => {
    const { page, end } = await open({ width: 1366, count: "slow", at: "demo-quality-signin" });
    await settled(page);
    await page.waitForTimeout(500);
    say("[slow] it was drawn", (await page.evaluate(() => window.drawn)) > 100);
    say("[slow] a computer that cannot keep up gets a still picture", (await drawnIn(page, 700)) === 0);
    await end();
  },
  ...[320, 360, 761, 844].map((width) => async () => {
    const { page, end } = await open({ width, height: 500, at: "demo-quality-signin" });
    await settled(page);
    await page.evaluate(() => {
      document.querySelector(".hd-signin h1").textContent = "Manufacturing Administration";
    });
    const bad = await page.evaluate(faults);
    say(`[title ${width}] a long word stays in the form`, !bad.length, bad.join(" | ").slice(0, 300));
    await end();
  }),
  ...[
    ["en", "light", 1366, "planning"],
    ["ar", "dark", 1366, "quality"],
    ["ar", "light", 390, "planning"],
    ["en", "dark", 390, "quality"],
  ].map(([lang, theme, width, of]) => async () => {
    const who = `[way in ${of} ${lang} ${theme} ${width}]`,
      { page, errors, end } = await open({
        width,
        height: width < 600 ? 844 : 768,
        drawn: true,
        query: `&moment=8&lang=${lang}&theme=${theme}`,
        at: `demo-${of}-signin`,
      });
    await settled(page);
    say(`${who} the scene is drawn`, (await page.getAttribute(".hd-entrance", "data-scene")) === "drawn");
    await page.waitForTimeout(1500);
    const { colours, light } = await seen(page);
    say(`${who} there is something in it`, colours > 12, `${colours} colours`);
    say(`${who} it takes the theme`, theme === "dark" ? light < 90 : light > 170, `${light}`);
    const free = await page.evaluate(() => {
      const form = document.querySelector(".hd-signin-box").getBoundingClientRect();
      return document.elementFromPoint(form.x + form.width / 2, form.y + 60)?.closest(".hd-signin") !== null;
    });
    say(`${who} the form lies over it`, free);
    const bad = [...(await page.evaluate(faults)), ...(await page.evaluate(axe))];
    say(`${who} no faults`, !bad.length, bad.join(" | ").slice(0, 500));
    say(`${who} no errors`, !errors.length, errors.join(" | ").slice(0, 300));
    await page.screenshot({ path: join(out, `entrance-${of}-${lang}-${theme}-${width}.png`) });
    await page.evaluate(() =>
      document.querySelector("canvas").getContext("webgl2").getExtension("WEBGL_lose_context").loseContext(),
    );
    await page.waitForSelector(".hd-entrance-logo .hd-logo");
    say(`${who} the logo comes when the picture is taken back`, (await page.locator("canvas").count()) === 0);
    await end();
  }),
  async () => {
    const { page, errors, end } = await open({ width: 1366, at: "demo-quality-signin" });
    await page.getByLabel("User name").fill("ann");
    await settled(page);
    say("[no card] the logo stands there", await page.locator(".hd-entrance-logo .hd-logo").isVisible());
    say("[no card] what was typed is still there", (await page.getByLabel("User name").inputValue()) === "ann");
    await page.getByLabel("Password", { exact: true }).fill("hadi");
    await page.keyboard.press("Enter");
    await page.waitForSelector(".hd-shell");
    say("[no card] and somebody comes in", true);
    say("[no card] no errors", !errors.length, errors.join(" | ").slice(0, 300));
    await end();
  },
  async () => {
    // The file of the scene does not arrive.
    const { page, end } = await open({
      width: 1366,
      drawn: true,
      at: "demo-quality-signin",
      before: (p) => p.route(/racks/, (r) => r.abort()),
    });
    await settled(page);
    say("[no net] the logo stands there", await page.locator(".hd-entrance-logo .hd-logo").isVisible());
    await end();
  },
  async () => {
    const { page, fetched, errors, end } = await open({ width: 1366, at: "entrance" });
    say("[logo] a page that has no scene fetches none", !fetched.some((u) => /racks|transformers|kit/.test(u)));
    const word = page.getByRole("img", { name: "A word", exact: true }),
      moves = () => word.getAttribute("data-moves"),
      running = (at) => at.evaluate((e) => e.getAnimations({ subtree: true }).map((a) => a.animationName));
    say("[logo] a word comes into its place", (await moves()) === "opens", await moves());
    await page.waitForFunction(() => document.querySelector('[aria-label="A word"]').dataset.moves === "lives");
    say(
      "[logo] and then lives, by its own movement",
      (await running(word)).every((n) => n === "g-wave"),
    );
    say("[logo] what stays has none", (await running(word)).length === 4);
    await word.hover();
    say(
      "[logo] more under the pointer",
      (await running(word)).every((n) => n === "g-rise"),
    );
    const still = page.getByRole("img", { name: "Still", exact: true });
    say("[logo] the still one stands still", (await running(still)).length === 0);
    await page.getByRole("button", { name: "Open it again" }).click();
    const over = page.locator(".hd-opens-over");
    say("[logo] it lies over the page", await over.isVisible());
    await page.waitForTimeout(1300);
    say("[logo] and goes by itself", !(await over.isVisible()));
    const bad = [...(await page.evaluate(faults)), ...(await page.evaluate(axe))];
    say("[logo] no faults", !bad.length, bad.join(" | ").slice(0, 500));
    say("[logo] no errors", !errors.length, errors.join(" | ").slice(0, 300));
    await end();
  },
  async () => {
    const { page, end } = await open({ width: 1366, query: "&theme=dark", at: "entrance" });
    const shows = (on) =>
      page.evaluate(
        (on) =>
          [...document.querySelectorAll(`.hd-logo [data-on=${on}]`)].filter(
            (e) => getComputedStyle(e).display !== "none",
          ).length,
        on,
      );
    say("[logo] its dark drawing in the dark", (await shows("light")) === 0 && (await shows("dark")) > 10);
    await page.emulateMedia({ media: "print" });
    say("[logo] its light one on paper", (await shows("dark")) === 0 && (await shows("light")) > 10);
    await page.emulateMedia({ media: "screen" });
    await page.evaluate(() => {
      const inner = document.createElement("div");
      inner.className = "hd-root";
      inner.dataset.theme = "light";
      const row = document.querySelector(".hd-logo").parentElement;
      row.replaceWith(inner);
      inner.append(row);
    });
    say("[logo] a light part inside a dark page has the light one", (await shows("dark")) === 0);
    // A page that is drawn before the provider, such as one that tells of an error.
    await page.evaluate(() => document.body.replaceChildren(document.querySelector(".hd-logo:has([data-on=dark])")));
    say("[logo] outside the provider it has one", (await shows("dark")) === 0 && (await shows("light")) > 0);
    await end();
  },
  async () => {
    const { page, end } = await open({ width: 1366, calm: true, at: "entrance" });
    const word = page.getByRole("img", { name: "A word", exact: true });
    say("[calm] a logo that would come in is simply there", (await word.getAttribute("data-moves")) === "lives");
    await end();
  },
  async () => {
    const { page, end } = await open({ width: 1366, calm: true, drawn: true, at: "demo-quality-signin" });
    await settled(page);
    await page.waitForTimeout(1200);
    const shot = () => page.evaluate(() => document.querySelector("canvas").toDataURL()),
      first = await shot();
    await page.waitForTimeout(600);
    say("[calm] one moment stands still", first === (await shot()) && (await seen(page)).colours > 12);
    say(
      "[calm] the logo stands still",
      (await page.evaluate(
        () => document.getAnimations().filter((a) => a.effect?.target?.closest?.(".hd-logo")).length,
      )) === 0,
    );
    await page.goto(`${base}?bare#entrance`);
    await page.getByRole("button", { name: "Open it again" }).click();
    say("[calm] nothing lies over the page", !(await page.locator(".hd-opens-over").isVisible()));
    await end();
  },
];
// Three at a time: each one that is drawn takes a processor.
const work = async () => {
  for (let next; (next = tries.shift());)
    try {
      await next();
    } catch (e) {
      failed.push(String(e).slice(0, 400));
    }
};
await Promise.all([work(), work(), work()]);
await done();
console.log(`The way in and the logo: ${passed} right, ${failed.length} wrong`);
for (const f of failed) console.log(`  ${f}`);
if (failed.length) process.exit(1);
