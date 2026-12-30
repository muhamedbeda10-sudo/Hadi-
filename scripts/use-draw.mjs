// Uses what is drawn and arranged: into the time and out of it, the flow and the map, rows over dates, a dashboard put together by hand, and the large screen.
// Runs in npm run test:use, or alone: npm run gallery:build && node scripts/use-draw.mjs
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
const tried = async ([lang, theme, width]) => {
  const who = `[draw ${lang} ${theme} ${width}]`,
    phone = width < 600,
    ar = lang === "ar",
    context = await browser.newContext({
      viewport: { width, height: phone ? 844 : 900 },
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
  const go = async (id) => {
    await page.goto(`${base}?bare&theme=${theme}&lang=${lang}#/${id}`);
    await page.waitForTimeout(120);
  };
  const clean = async (name) => {
    await page.waitForTimeout(260);
    const bad = [...(await page.evaluate(faults)), ...(await page.evaluate(axe))].filter(
      // As in use-works.mjs: the card is told beside what it is about, so it is no part of the page's places.
      (b) => !(name.startsWith("card") && b.startsWith("axe region:")),
    );
    say(`${who} ${name}: no faults`, bad.length === 0, bad.join(" | ").slice(0, 500));
    await page.screenshot({ path: join(out, `draw-${name.replace(/ /g, "-")}-${lang}-${theme}-${width}.png`) });
  };
  const press = (at) => (phone ? at.tap() : at.click());
  try {
    await go("tiles");
    const tab = page.locator(".hd-tabs[data-look=filled]").first(),
      open = () => tab.locator("[aria-selected=true]").evaluate((e) => getComputedStyle(e).backgroundColor),
      shut = () =>
        tab
          .locator("[aria-selected=false]")
          .first()
          .evaluate((e) => getComputedStyle(e).backgroundColor);
    await press(tab.locator("[role=tab]").nth(1));
    say(
      `${who} the open tab is a filled button`,
      await comes(async () => (await open()) !== "rgba(0, 0, 0, 0)" && (await shut()) === "rgba(0, 0, 0, 0)"),
    );
    say(`${who} no figure where nothing waits`, (await tab.locator("[role=tab]").nth(3).locator("b").count()) === 0);
    const boxes = await page.locator(".hd-tile").evaluateAll((all) =>
      all.map((e) => {
        const r = e.getBoundingClientRect();
        return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)];
      }),
    );
    const wide = new Set(boxes.map((b) => b[0])).size;
    say(`${who} the cards stand as the room allows`, wide === (phone ? 1 : 3), String(wide));
    say(
      `${who} and none lies over another`,
      boxes.every((a, i) =>
        boxes.every((b, k) => k <= i || a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1]),
      ),
    );
    const card = page.locator("[role=tooltip].hd-meaning"),
      figure = page.locator(".hd-fig", { hasText: "342" }),
      link = page.locator(".hd-about a");
    if (phone) await figure.tap();
    else await figure.hover();
    say(`${who} a figure outside a table opens its card`, await comes(async () => (await card.count()) === 1));
    say(`${who} with a bar for each day`, (await card.locator("rect.hd-meaning-bars").count()) === 7);
    await clean("card of a figure");
    await page.keyboard.press("Escape");
    if (!phone) {
      await link.hover();
      say(`${who} so does a link`, await comes(async () => (await card.locator(".hd-meaning-stages").count()) === 1));
      await page.keyboard.press("Escape");
    } else {
      await link.tap();
      say(`${who} a tap on a link only follows it`, !(await comes(async () => (await card.count()) === 1)));
    }
    await go("drawings");
    const chart = page.locator(".hd-chart").first(),
      steps = () => chart.locator(".hd-where ol > li").count(),
      labels = () => chart.locator(".hd-hit").count();
    if (!phone) {
      // Ctrl with the wheel goes into the month under the pointer, and out again; the page stays.
      const box = await chart.locator(".hd-hit").nth(3).boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + 60);
      await page.keyboard.down("Control");
      await page.mouse.wheel(0, -200);
      say(`${who} the wheel goes into a month`, await comes(async () => (await steps()) === 2));
      await page.waitForTimeout(450);
      await page.mouse.wheel(0, 400);
      say(`${who} and out again`, await comes(async () => (await steps()) === 1));
      await page.keyboard.up("Control");
    }
    for (let i = 0; i < 3; i++) await press(chart.locator(".hd-hit").nth(1));
    say(`${who} a press goes in as far as the days`, await comes(async () => (await labels()) >= 28), await labels());
    await clean("days of a month");
    await chart.locator(".hd-hit").nth(4).focus();
    await page.keyboard.press("-");
    say(`${who} the minus key goes out`, await comes(async () => (await labels()) < 28));
    say(
      `${who} the focus stays in the drawing`,
      await comes(() => page.evaluate(() => document.activeElement?.classList.contains("hd-hit"))),
    );
    await page.keyboard.press("Enter");
    say(
      `${who} Enter goes in, and the focus goes with it`,
      (await comes(async () => (await labels()) >= 28)) &&
        (await comes(() => page.evaluate(() => document.activeElement?.classList.contains("hd-hit")))),
    );
    await press(chart.locator(".hd-where li button").first());
    say(`${who} the path goes back to the whole`, await comes(async () => (await steps()) === 1));

    const moment = page.locator(".hd-chart").nth(1),
      title = await moment.locator("figcaption strong").innerText();
    await moment.locator("input[type=range]").focus();
    await page.keyboard.press("End");
    say(
      `${who} the slider chooses another day`,
      await comes(async () => (await moment.locator("figcaption strong").innerText()) !== title),
    );

    const river = page.locator(".hd-river"),
      map = page.locator(".hd-map");
    if (phone) {
      say(`${who} the flow is a table on a phone`, (await river.locator("table").count()) === 1);
      await map.locator(".hd-piece").nth(1).tap();
      const near = await map.evaluate((m) => {
        const on = m.querySelector('[aria-pressed="true"]').getBoundingClientRect(),
          note = m.querySelector(".hd-map-tree .hd-note")?.getBoundingClientRect();
        return note ? note.top - on.bottom : null;
      });
      say(`${who} what is known stands under the piece`, near !== null && near >= 0 && near < 40, near);
    } else {
      await river.locator(".hd-node").nth(3).hover();
      say(`${who} a name lights its own ribbons`, (await river.locator("path[data-lit]").count()) > 1);
      await page.mouse.move(2, 2);
      say(`${who} and lets them go`, await comes(async () => (await river.locator("path[data-lit]").count()) === 0));
      await map.locator(".hd-piece").nth(4).click();
      say(`${who} a piece lights its own way`, (await map.locator("[data-dim]").count()) > 1);
      await page.mouse.move(2, 2);
    }
    await page.getByRole("switch").first().click();
    await clean("flow and map");

    await go("timeline");
    const grid = page.locator(".hd-dates").first();
    await grid.locator("[data-stop]").first().focus();
    for (let i = 0; i < 30; i++) await page.keyboard.press("ArrowDown");
    const there = await grid.evaluate((g) => {
      const at = document.activeElement.getBoundingClientRect(),
        r = g.getBoundingClientRect();
      return {
        row: document.activeElement.closest("[data-row]")?.dataset.row,
        in: at.top > r.top + 40 && at.bottom <= r.bottom + 1,
      };
    });
    say(`${who} thirty arrows reach row 30, in sight`, there.row === "30" && there.in, JSON.stringify(there));
    await page.keyboard.press("Enter");
    say(`${who} Enter opens it`, await comes(async () => (await grid.locator('[aria-selected="true"]').count()) === 1));
    // The gallery has deliveries just behind the end of some spans, where the word stands. Row by row through the whole list, each time once its rows are drawn: a look at one place, taken a moment early or late, sees other rows.
    const covered = () =>
      grid.evaluate(async (g) => {
        const many = Number(g.getAttribute("aria-rowcount")) - 1,
          high = g.querySelector(".hd-dates-body > [data-row]").offsetHeight,
          was = g.scrollTop,
          seen = new Map();
        const frame = () => new Promise((r) => requestAnimationFrame(r));
        /** What a dot shows, in the middle of its place: the place itself is as high as the row. */
        const drawn = (d) => {
          const r = d.getBoundingClientRect(),
            tall = d.matches(".hd-date-dot") ? parseFloat(getComputedStyle(d, "::before").height) : r.height,
            middle = (r.top + r.bottom) / 2;
          return { left: r.left, right: r.right, top: middle - tall / 2, bottom: middle + tall / 2 };
        };
        const look = () => {
          for (const b of g.querySelectorAll(".hd-date-span>b")) {
            if (!b.offsetWidth) continue;
            const w = b.getBoundingClientRect(),
              row = b.closest(".hd-dates-axis"),
              own = b.parentElement.getBoundingClientRect(),
              begins = (d) =>
                d.matches(".hd-date-start") &&
                d.getBoundingClientRect().left < own.right &&
                d.getBoundingClientRect().right > own.left;
            const hit = [...row.querySelectorAll(".hd-date-dot,.hd-date-start,.hd-date-span>b")].some((d) => {
              if (d === b || begins(d)) return false;
              const r = drawn(d);
              return r.left < w.right - 4 && r.right > w.left + 4 && r.top < w.bottom - 2 && r.bottom > w.top + 2;
            });
            const n = row.closest("[data-row]").dataset.row,
              span = b.parentElement,
              all = seen.get(n) ?? { places: new Set(), hit: false, words: new Set() };
            const which = [...row.querySelectorAll(".hd-date-span>b")].indexOf(b);
            all.words.add(which);
            all.places.add(`${which} ${span.dataset.word ?? "usual"} ${span.style.getPropertyValue("--past")}`);
            all.hit ||= hit;
            seen.set(n, all);
          }
        };
        for (let at = 0; at < many; at += 8) {
          g.scrollTop = at * high;
          const last = Math.min(many - 1, at + 7);
          for (let i = 0; i < 60 && !g.querySelector(`[data-row="${last}"]`); i++) await frame();
          await frame();
          await frame();
          look();
        }
        g.scrollTop = was;
        for (let i = 0; i < 3; i++) await frame();
        const rows = [...seen],
          sum = (of) => rows.reduce((n, [, r]) => n + of(r), 0);
        return {
          words: sum((r) => r.words.size),
          moved: rows.filter(([, r]) => [...r.places].some((p) => !p.includes("usual"))).length,
          above: rows.filter(([, r]) => [...r.places].some((p) => p.includes("above"))).length,
          hit: rows
            .filter(([, r]) => r.hit)
            .map(([n]) => n)
            .join(),
          // Each drawing places the words anew: the same row has to come out the same.
          jumps: rows
            .filter(([, r]) => r.places.size > r.words.size)
            .map(([n]) => n)
            .join(),
        };
      });
    const words = await covered();
    say(
      `${who} no dot lies on a word, in any row`,
      words.words > 40 && words.moved > 0 && words.above > 0 && !words.hit,
      JSON.stringify(words),
    );
    say(`${who} and a word keeps its place while the rows move`, !words.jumps, JSON.stringify(words));
    await grid.evaluate((g) => g.scrollTo({ top: 4600 }));
    const holes = await comes(() =>
      grid.evaluate((g) => {
        const r = g.getBoundingClientRect(),
          row = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest("[data-row]");
        return !!row && Number(row.dataset.row) > 90;
      }),
    );
    say(`${who} a long way down there are rows`, holes);
    // Moved sideways the heads keep their ground, or the rows show through them.
    const head = await grid.evaluate((g) => {
      const row = g.querySelector(".hd-dates-head > .hd-dates-row");
      return {
        ground:
          getComputedStyle(row).backgroundColor === getComputedStyle(g.querySelector(".hd-dates-name")).backgroundColor,
        all: row.offsetWidth >= g.scrollWidth - 1,
      };
    });
    say(`${who} the ground of the heads is as wide as the dates`, head.ground && head.all, JSON.stringify(head));
    const last = page.locator(".hd-dated").nth(1).locator(".hd-where-ways button").last();
    for (let i = 0; i < 3; i++) {
      await press(last);
      await page.waitForTimeout(350);
    }
    say(
      `${who} the map has a square for each day`,
      await comes(async () => (await page.locator(".hd-dates").nth(1).locator(".hd-dates-cut").count()) >= 28),
    );
    const before = await page.locator(".hd-facing-verdict").innerText();
    await press(page.locator(".hd-facing-heads > button"));
    say(
      `${who} two that change sides are the same two`,
      (await page.locator(".hd-facing-verdict").innerText()) === before,
    );
    await clean("time and two");

    // Two against each other: over each column stands the name of whose figures they are.
    const whose = await page.locator(".hd-facing").evaluateAll((all) =>
      all.map((f) => {
        // Hidden from the eye in a wide place, where the heads themselves stand over the columns.
        const shown = f.querySelector("thead")?.getBoundingClientRect().width > 20,
          names = [...f.querySelectorAll(shown ? "thead th" : ".hd-facing-head")],
          figures = ["a", "b"].map((side) => f.querySelector(`tbody td[data-side=${side}]`));
        return names.map((n, i) => {
          const r = n.getBoundingClientRect(),
            c = figures[i].getBoundingClientRect(),
            middle = (c.left + c.right) / 2;
          return r.bottom <= c.top + 1 && r.left < middle && r.right > middle && r.width < c.width * 1.6;
        });
      }),
    );
    say(
      `${who} each name stands over its own figures`,
      whose.length > 0 && whose.flat().length === whose.length * 2 && whose.flat().every(Boolean),
      JSON.stringify(whose),
    );
    say(
      `${who} and is read out as the head of them`,
      await page
        .locator(".hd-facing thead td")
        .evaluateAll((all) => all.every((x) => getComputedStyle(x).display !== "none")),
    );
    await go("flow");
    const over = await page.locator(".hd-job>.hd-row").evaluateAll((all) =>
      all.flatMap((row) => {
        const parts = [...row.children].map((x) => {
          const words = document.createRange();
          words.selectNodeContents(x);
          return x.matches("strong") ? words.getBoundingClientRect() : x.getBoundingClientRect();
        });
        return parts.flatMap((p, i) =>
          parts
            .slice(i + 1)
            .filter((q) => p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1)
            .map(() => row.textContent),
        );
      }),
    );
    say(`${who} the state of a long work lies over nothing`, over.length === 0, over.join(" | "));
    await go("own");
    const cards = () => page.locator(".hd-mine-card").count(),
      fresh = page.locator(".hd-gallery button").last(),
      tools = page.locator(".hd-mine-top button"),
      many = await cards();
    await press(tools.nth(0));
    await fresh.waitFor();
    await clean("choosing a card");
    await press(fresh);
    say(`${who} a card is added`, await comes(async () => (await cards()) === many + 1));
    await press(tools.nth(1));
    if (!phone) {
      const at = async (sel) => page.locator(sel).first().boundingBox(),
        from = await at('[data-card="late.1"] header'),
        to = await at('[data-card="who.1"]'),
        x = to.x + to.width * (ar ? 0.15 : 0.85);
      await page.mouse.move(from.x + from.width / 2, from.y + 8);
      await page.mouse.down();
      await page.mouse.move(x, to.y + to.height / 2, { steps: 8 });
      say(`${who} a line shows where it would stand`, (await page.locator("[data-line]").count()) === 1);
      await page.mouse.up();
      say(
        `${who} a card is pulled into another row, behind the last one`,
        await comes(() =>
          page.evaluate(() => {
            const row = document.querySelector('[data-card="late.1"]').closest(".hd-mine-row");
            return [...row.querySelectorAll("[data-card]")].map((c) => c.dataset.card).join() === "made.1,who.1,late.1";
          }),
        ),
      );
      const wide = (await at('[data-card="start.1"]')).width,
        line = await at(".hd-mine-x");
      await page.mouse.move(line.x + 10, line.y + 40);
      await page.mouse.down();
      await page.mouse.move(line.x + 10 + (ar ? -220 : 220), line.y + 40, { steps: 6 });
      await page.mouse.up();
      say(
        `${who} the line between two makes one wider`,
        await comes(async () => (await at('[data-card="start.1"]')).width > wide + 100),
      );
      const high = (await at(".hd-mine-row")).height,
        foot = await at(".hd-mine-y");
      await page.mouse.move(foot.x + foot.width / 2, foot.y + 10);
      await page.mouse.down();
      await page.mouse.move(foot.x + foot.width / 2, foot.y + 90, { steps: 4 });
      await page.keyboard.press("Escape");
      await page.mouse.up();
      say(`${who} Escape leaves the row as high as it was`, Math.abs((await at(".hd-mine-row")).height - high) < 2);
    }
    const now = await cards();
    await clean("arranging");
    await press(page.locator(".hd-mine-acts button:last-child").first());
    say(`${who} a card is taken off`, await comes(async () => (await cards()) === now - 1));
    await press(page.locator(".hd-toasts button").first());
    say(`${who} and comes back`, await comes(async () => (await cards()) === now));

    await go("wall");
    const shown = () => page.locator(".hd-wall footer [aria-current]").innerText(),
      name = await shown();
    await clean("large screen");
    await page.keyboard.press("PageDown");
    say(`${who} the next page of the large screen`, await comes(async () => (await shown()) !== name));
    if (!phone) {
      say(
        `${who} its buttons go when nobody moves`,
        await comes(async () => (await page.locator(".hd-wall[data-rests]").count()) === 1),
      );
      await page.mouse.move(300, 300);
      await page.mouse.move(330, 320);
      say(`${who} and come again`, await comes(async () => (await page.locator(".hd-wall[data-rests]").count()) === 0));
    }
    await clean("large screen list");
    await page.locator(".hd-wall-bar button").nth(3).click();
    await page.locator(".hd-wall-set").waitFor();
    await clean("large screen settings");
    await page.keyboard.press("Escape");
    say(
      `${who} Escape closes the settings first`,
      await comes(async () => (await page.locator(".hd-wall-set").count()) === 0),
    );
    say(`${who} and the screen is still there`, (await page.locator(".hd-wall").count()) === 1);
    await page.keyboard.press("Escape");
    say(`${who} then it leaves`, await comes(async () => (await page.locator(".hd-wall").count()) === 0));
  } catch (e) {
    say(`${who} could not go on`, false, `${e.message.slice(0, 260)} ${e.stack.match(/use-draw\.mjs:\d+/)?.[0]}`);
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
  ].map(tried),
);
await done();
console.log(`${passed} passed, ${failed.length} failed`);
if (failed.length) {
  console.log(failed.join("\n"));
  process.exitCode = 1;
}
