// Uses the gallery's page of orders, where every piece that explains or helps stands: the card, the side panel, the story, the tour; the assistant, the ring, work on the page.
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
/** The page of orders in a window of its own, with what every check of it needs. */
const enter = async (what, [lang, theme, width], before = () => {}) => {
  const who = `[${what} ${lang} ${theme} ${width}]`,
    phone = width < 600;
  const context = await browser.newContext({
    viewport: { width, height: phone ? 844 : 800 },
    hasTouch: phone,
    isMobile: phone,
    reducedMotion: "reduce",
  });
  await context.addInitScript(axeSource);
  await context.addInitScript(before);
  const page = await context.newPage(),
    errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.setDefaultTimeout(4000);
  const clean = async (name) => {
    await page.waitForTimeout(260);
    const bad = [...(await page.evaluate(faults)), ...(await page.evaluate(axe))].filter(
      // The card and the ring are told in words of their own beside what they are about, so they are no part of the page's places.
      (b) => !(["card", "ring"].includes(name) && b.startsWith("axe region:")),
    );
    say(`${who} ${name}: no faults while open`, bad.length === 0, bad.join(" | ").slice(0, 500));
    await page.screenshot({ path: join(out, `${what}-${name.replace(/ /g, "-")}-${lang}-${theme}-${width}.png`) });
  };
  const within = (sel) =>
    page.evaluate((x) => {
      const r = document.querySelector(x).getBoundingClientRect();
      return r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1;
    }, sel);
  const leave = async () => {
    say(`${who} no errors in the page`, errors.length === 0, errors.join(" | ").slice(0, 300));
    await context.close();
  };
  const stuck = (e) =>
    say(`${who} could not go on`, false, `${e.message.slice(0, 260)} ${e.stack.match(/use-works\.mjs:\d+/)?.[0]}`);
  await page.goto(`${base}?bare&theme=${theme}&lang=${lang}#/demo/works/orders`);
  await page.locator(".hd-shell").waitFor();
  await page.evaluate(() => document.fonts.ready);
  return { page, who, phone, clean, within, leave, stuck };
};
/** What changed in it and what is followed: the star in a row and in the panel, and the line with what was. */
const marks = async (how) => {
  const { page, who, phone, clean, leave, stuck } = await enter("marks", how);
  try {
    const row = phone ? ".hd-cards > :nth-child(1), tbody tr:nth-child(1)" : "tbody tr:nth-child(1)",
      star = page.locator(row).first().locator(".hd-follow"),
      seen = () => star.evaluate((e) => Number(getComputedStyle(e).opacity)),
      pressed = (l) => l.getAttribute("aria-pressed");
    await star.scrollIntoViewIfNeeded();
    if (phone) {
      const box = await star.boundingBox();
      say(`${who} the star is there without a mouse`, (await seen()) === 1);
      say(`${who} and fits a finger`, box.width >= 44 && box.height >= 44, `${box.width} x ${box.height}`);
      await star.tap();
    } else {
      await page.mouse.move(2, 2);
      say(`${who} a star that is off waits for the hand`, await comes(async () => (await seen()) === 0));
      await star.focus();
      say(`${who} and shows for the keyboard`, await comes(async () => (await seen()) === 1));
      await page.keyboard.press("Enter");
    }
    say(`${who} a press follows`, await comes(async () => (await pressed(star)) === "true"));
    say(`${who} and opens no row`, (await page.locator(".hd-panel h2").count()) === 0);
    say(`${who} what was stands under a state`, (await page.locator("[data-column=state] .hd-was").count()) > 0);
    await clean("list");
    await page.locator(row).first().locator(".hd-open, .hd-card-open, button:not(.hd-follow)").first().click();
    const long = page.locator(".hd-panel .hd-follow, [role=dialog] .hd-follow").first();
    await long.waitFor();
    say(`${who} the panel knows it is followed`, (await pressed(long)) === "true");
    await clean("panel");
    await long.click();
    say(`${who} the panel lets go, and the row with it`, await comes(async () => (await pressed(star)) === "false"));
  } catch (e) {
    stuck(e);
  }
  await leave();
};
/** What came out since the person was last here: it comes by itself, once, and again from the account. */
const news = async (how) => {
  const { page, who, phone, clean, within, leave, stuck } = await enter("news", how),
    box = page.locator(".hd-news");
  const has = (n) => comes(async () => (await box.count()) === n);
  try {
    await page.waitForTimeout(900);
    say(`${who} it stays away where it is held`, (await box.count()) === 0);
    // The opening logo, which stays in the page unseen where motion is reduced.
    await page.emulateMedia({ reducedMotion: phone ? "reduce" : "no-preference" });
    await page.addInitScript(() =>
      addEventListener("DOMContentLoaded", () => {
        const logo = document.createElement("div");
        logo.className = "hd-opens hd-opens-over";
        document.body.append(logo);
      }),
    );
    await page.goto(page.url().replace("?bare", "?bare&news"));
    say(`${who} it comes by itself`, await has(1));
    say(`${who} its button is in view`, await within(".hd-dialog .hd-btn-main"));
    say(
      `${who} the focus is in it, and on nothing that an Enter would close`,
      await page.evaluate(() => document.activeElement?.matches(".hd-news h3")),
    );
    await clean("window");
    await page.locator(".hd-dialog .hd-btn-main").click();
    say(`${who} it goes`, await has(0));
    await page.reload();
    await page.waitForTimeout(1200);
    say(`${who} and does not come again`, (await box.count()) === 0);
    if (phone) await page.locator(".hd-smallbar button").first().click();
    await page.locator(".hd-side-foot [aria-haspopup=menu]").last().click();
    await page.locator("[role=menuitem]").first().click();
    say(`${who} the account opens it again`, await has(1));
    // After a long time away, on a low screen.
    await page.setViewportSize({ width: phone ? 390 : 1366, height: 600 });
    await page.evaluate(() => localStorage.clear());
    await page.goto(page.url().replace("&news", "&news=long"));
    say(`${who} a long one comes`, await has(1));
    await page.waitForTimeout(300);
    say(`${who} and begins at its title`, await within(".hd-dialog .hd-title-2"));
    await clean("long window");
    await box.locator(":scope > .hd-btn").click();
    say(
      `${who} the rest goes on where it was read`,
      await page.evaluate(() => document.activeElement === document.querySelectorAll(".hd-news li")[6]),
    );
  } catch (e) {
    stuck(e);
  }
  await leave();
};
/** What explains it: its card, its side panel, its story and its tour. */
const works = async (how) => {
  const { page, who, phone, clean, within, leave, stuck } = await enter("works", how),
    [lang] = how;
  try {
    const card = page.locator(".hd-meaning");
    if (!phone) {
      const cell = page.locator("tbody tr:nth-child(3) [data-column=steel]");
      await cell.scrollIntoViewIfNeeded();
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
        // Narrower: at first it is as wide as the list lets it.
        way = lang === "ar" ? -1 : 1;
      await page.mouse.move(g.x + g.width / 2, g.y + 200);
      await page.mouse.down();
      await page.mouse.move(g.x + g.width / 2 + way * 60, g.y + 200, { steps: 5 });
      await page.mouse.up();
      const after = await page.locator(".hd-panel").evaluate((e) => e.getBoundingClientRect().width);
      say(`${who} the panel follows the hand`, Math.abs(before - after - 60) <= 6, `${before} to ${after}`);
      await page.locator(".hd-panel-steps button").nth(1).click();
      say(`${who} the panel goes on to the next row`, await comes(async () => (await title.textContent()) !== first));
      await clean("panel");
      // One thing leads to another in the same panel, and back.
      const order = await title.textContent();
      await page.locator(".hd-panel .hd-partgrid .hd-open").first().click();
      say(`${who} a part opens in the same panel`, await comes(async () => (await title.textContent()) !== order));
      await clean("panel of a part");
      await page.locator(".hd-panel-back").click();
      say(`${who} and Back names the order again`, await comes(async () => (await title.textContent()) === order));
      const days = page.locator(".hd-panel input[type=range]"),
        grid = page.locator(".hd-panel .hd-partgrid tbody"),
        today = await grid.textContent();
      await days.focus();
      await page.keyboard.press("Home");
      say(
        `${who} the slider shows the parts on another day`,
        await comes(async () => (await grid.textContent()) !== today),
      );
      // Enlarged it is a page with an address, and the browser's Back opens the list again.
      await page.locator(".hd-panel-ends a").click();
      say(
        `${who} enlarged it is a page of the same order`,
        await comes(async () => (await page.locator("h1").first().textContent()) === order && !(await title.count())),
      );
      await clean("page of the order");
      await page.goBack();
      say(`${who} and Back leads to the list`, await comes(() => page.locator("tbody tr").first().isVisible()));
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
      say(`${who} the button of story part ${i + 1} is in view`, await comes(() => within(".hd-story .hd-btn-main")));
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
    stuck(e);
  }
  await leave();
};
/** A recogniser that hears the same words each time: the browser of the checks has none. */
const ear = () => {
  Object.defineProperty(navigator, "userAgentData", { value: { brands: [{ brand: "Google Chrome" }] } });
  window.SpeechRecognition = window.webkitSpeechRecognition = class {
    start() {
      setTimeout(() => this.onresult?.({ results: [{ 0: { transcript: "what is late" }, isFinal: true }] }), 80);
    }
    stop() {
      this.onend?.();
    }
    abort() {}
  };
};
/** What helps on it: the assistant with its conversations and its voice, the ring of actions, and work done on the page. */
const helps = async (how) => {
  const { page, who, phone, clean, within, leave, stuck } = await enter("helps", how, ear);
  const count = (sel) => page.locator(sel).count(),
    gone = (sel) => comes(async () => (await count(sel)) === 0),
    here = (sel) => comes(async () => (await count(sel)) > 0);
  try {
    if (phone) {
      await page.locator(".hd-smallbar button").first().click();
      await page.locator(".hd-drawer .hd-side-foot [aria-haspopup=menu]").first().click();
      say(`${who} the ring is a list on a phone`, await here(".hd-ring-list [role=menuitem]"));
      await clean("ring");
      say(`${who} and stands inside the window`, await within(".hd-ring-list"));
      await page.locator(".hd-ring-list [role=menuitem]").nth(2).click();
      await page.locator(".hd-ring-list [role=menuitem]").nth(2).click();
      say(
        `${who} a choice in its second list is carried out`,
        await here(".hd-pagebar [role=tab]:nth-child(2)[aria-selected=true]"),
      );
    } else {
      const at = await page.locator("tbody tr:nth-child(4) [data-column=product]").boundingBox(),
        name = await page.locator("tbody tr:nth-child(4)").getAttribute("data-key"),
        x = at.x + 60,
        y = at.y + 10;
      await page.mouse.move(x, y);
      await page.mouse.down({ button: "middle" });
      await page.mouse.up({ button: "middle" });
      say(`${who} the wheel opens the ring`, await here(".hd-ring"));
      say(
        `${who} about the row under it`,
        (await page.locator(".hd-ring [role=menu]").getAttribute("aria-label")).includes(name),
      );
      await clean("ring");
      const second = await page.locator(".hd-ring [role=menuitem]").nth(1).boundingBox();
      await page.mouse.click(second.x + second.width / 2, second.y + second.height / 2);
      say(
        `${who} a piece carries out what it says`,
        await comes(
          async () => (await count(".hd-panel h2")) && (await page.locator(".hd-panel h2").textContent()) === name,
        ),
      );
      await page.keyboard.press("Escape");
      await gone(".hd-panel");
      await page.keyboard.press("Control+Period");
      say(`${who} the keys open it too`, await here(".hd-ring"));
      await page.waitForTimeout(900);
      say(`${who} and no card opens over it`, (await count(".hd-meaning")) === 0);
      await page.keyboard.press("Escape");
      say(`${who} and close it`, await gone(".hd-ring"));
      await page.locator("tbody tr:nth-child(3) .hd-open").focus();
      await page.keyboard.press("Shift+F10");
      say(`${who} the menu key opens a list`, await here(".hd-ring-list"));
      await page.keyboard.press("Escape");
      // Windows of an application's own: one at the side leaves the page to be used, one over it all does not.
      const own = async (style, focus) => {
        await page.evaluate(
          ([css, focus]) => {
            const box = document.body.appendChild(document.createElement("div"));
            box.id = "own";
            box.setAttribute("role", "dialog");
            box.style.cssText = `position:fixed;z-index:30;background:canvas;${css}`;
            box.innerHTML = "<button>Own</button>";
            if (focus) box.firstChild.focus();
          },
          [style, focus],
        );
        await page.mouse.move(x, y);
        await page.mouse.down({ button: "middle" });
        await page.mouse.up({ button: "middle" });
        const opened = await comes(async () => (await count(".hd-ring")) > 0);
        if (opened) await page.keyboard.press("Escape");
        await page.evaluate(() => document.getElementById("own").remove());
        return opened;
      };
      say(`${who} the ring opens beside an application's own panel`, await own("inset:0 0 0 auto;width:260px", true));
      say(`${who} however wide it is`, await own("inset:0 0 0 auto;width:62vw", true));
      say(`${who} and not behind its window over the page`, !(await own("inset:0", false)));
      await page.evaluate(() => {
        const box = document.body.appendChild(document.createElement("dialog"));
        box.textContent = "Own";
        box.showModal();
      });
      await page.keyboard.press("Control+Period");
      await page.waitForTimeout(150);
      say(`${who} nor under a modal one without a role`, (await count(".hd-ring")) === 0);
      await page.evaluate(() => document.querySelector("dialog").remove());
    }
    await page.locator(".hd-assistant-open").first().click();
    await page.locator(".hd-said").waitFor();
    await clean("answer");
    await page.locator(".hd-assistant-talks").click();
    say(`${who} the conversations open`, await here(".hd-talks li"));
    await clean("talks");
    await page.locator(".hd-talks li button").first().click();
    await page.locator(".hd-said").waitFor();
    if (!phone) {
      await page.locator(".hd-assistant-head button").nth(-2).click();
      say(
        `${who} over the whole page with the conversations beside it`,
        (await here(".hd-talks li")) && (await count(".hd-said")) === 1,
      );
      await clean("full");
      await page.locator(".hd-assistant-head button").nth(-2).click();
    }
    await page.locator(".hd-mic button").click();
    say(
      `${who} it hears`,
      await comes(async () => (await page.locator(".hd-listen").textContent()).includes("what is late")),
    );
    await clean("listening");
    await page.locator(".hd-listen-stop").click();
    say(
      `${who} and the words stand in the box, not sent`,
      await comes(async () => (await page.locator(".hd-assistant textarea").inputValue()).trim() === "what is late"),
    );
    await page.locator(".hd-assistant textarea").fill("");
    await page.locator(".hd-asks button").first().click();
    const begin = page.locator(".hd-walkcard .hd-btn-main");
    // Read first, as a person does: a press right after the last one, on the same spot, is held back.
    await begin.waitFor();
    await page.waitForTimeout(700);
    await begin.click();
    say(`${who} the steps run on the page`, await here(".hd-stepbar"));
    // A short list in the middle of a page keeps its height: only the list that fills the page, or the page, makes room for the bar.
    const rooms = await page.evaluate(() => {
      const main = document.querySelector(".hd-main"),
        probe = document.createElement("div"),
        fills = !!main.querySelector(".hd-table-wrap[data-fill]");
      probe.innerHTML =
        '<div class="hd-table-wrap"><div class="hd-scroll"><table class="hd-table"></table></div></div>';
      main.append(probe);
      const room = (el) => el && parseFloat(getComputedStyle(el).marginBlockEnd),
        short = room(probe.querySelector("table")),
        full = room(main.querySelector(".hd-table-wrap[data-fill] .hd-scroll>.hd-table"));
      probe.firstChild.dataset.fill = "";
      const filled = room(probe.querySelector("table"));
      probe.remove();
      return { short, filled, fills, full, page: parseFloat(getComputedStyle(main).paddingBlockEnd) };
    });
    say(
      `${who} and only the end of the page makes room for their bar`,
      rooms.short === 0 &&
        rooms.filled >= 80 &&
        rooms.filled < 200 &&
        (phone ? rooms.page >= 160 : rooms.fills || rooms.page >= 124),
      JSON.stringify(rooms),
    );
    if (!phone) {
      const waits = page.locator(".hd-walkcard [data-is=waits]");
      await waits.waitFor({ timeout: 15000 });
      say(`${who} the last press is left to the person`, (await count(".hd-toast")) === 0);
      await clean("waits");
      await page.locator(".hd-panel .hd-btn-main").click();
      say(
        `${who} and with it the work is done`,
        await comes(async () => (await page.locator(".hd-walkcard").getAttribute("data-mode")) === "done"),
      );
      await page.locator(".hd-stepbar button").first().click();
      say(
        `${who} the page goes back to how it was`,
        (await gone(".hd-stepbar")) && (await here(".hd-pagebar [role=tab]:nth-child(1)[aria-selected=true]")),
      );
    }
  } catch (e) {
    stuck(e);
  }
  await leave();
};
const windows = [
  ["en", "light", 1440],
  ["ar", "dark", 1366],
  ["ar", "light", 390],
  ["en", "dark", 390],
];
await Promise.all(windows.map(works));
await Promise.all(windows.map(helps));
await Promise.all(windows.map(marks));
await Promise.all(windows.map(news));
/** Under 900 px the panel stands in place of the list, which is where it was once it closes. */
const place = async (how) => {
  const { page, who, leave, stuck } = await enter("place", how),
    list = page.locator(".hd-beside-main :is(.hd-cards,.hd-scroll)").first(),
    top = () => list.evaluate((el) => Math.round(el.scrollTop));
  try {
    await list.evaluate((el) => (el.scrollTop = 1500));
    await page.waitForTimeout(300);
    // One in the middle, moved to the head of the list: whole in view, so that nothing has to move for it.
    const key = await list.evaluate((el) => {
      const box = el.getBoundingClientRect(),
        head = el.querySelector("thead")?.offsetHeight ?? 0,
        row = [...el.querySelectorAll("[data-key]")].find((r) => r.getBoundingClientRect().top > box.top + head);
      el.scrollTop += row.getBoundingClientRect().top - box.top - head - 4;
      return row.dataset.key;
    });
    await page.waitForTimeout(300);
    const was = await top();
    await list.locator(`[data-key="${key}"] :is(.hd-open,.hd-card-head .hd-btn)`).first().click();
    await page.locator(".hd-panel").waitFor();
    await page.waitForTimeout(300);
    say(`${who} the panel took the place of the list`, !(await list.isVisible()));
    await page.keyboard.press("Escape");
    await page.waitForTimeout(400);
    say(`${who} the list is where it was`, Math.abs((await top()) - was) < 3, `${was} ${await top()}`);
    say(
      `${who} and the row has the focus`,
      (await page.evaluate(() => document.activeElement?.closest("[data-key]")?.dataset.key)) === key,
    );
  } catch (e) {
    stuck(e);
  }
  await leave();
};
await Promise.all(
  [
    ["en", "light", 390],
    ["ar", "dark", 390],
    ["en", "light", 800],
    ["ar", "light", 800],
  ].map(place),
);
/** On a page with room round it the list ends before the panel; one that fills its page runs up to it. However far the edge is pulled, the list keeps its 480 px. */
const apart = async (how) => {
  const { page, who, leave, stuck } = await enter("apart", how),
    now = () =>
      page.evaluate(() => {
        const at = (s) => document.querySelector(s).getBoundingClientRect(),
          [list, table, panel, edge] = [
            ".hd-beside-main",
            ".hd-beside-main .hd-table-wrap",
            ".hd-panel",
            ".hd-edge",
          ].map(at),
          turned = document.querySelector(".hd-root").dir === "rtl",
          before = (a) => (turned ? a.left - panel.right : panel.left - a.right);
        return {
          list: Math.round(before(list)),
          table: Math.round(before(table)),
          edge: Math.round(turned ? panel.right - edge.right : edge.left - panel.left),
          wide: Math.round(list.width),
          said: +document.querySelector(".hd-edge").getAttribute("aria-valuemax") - Math.round(panel.width),
        };
      });
  try {
    await page.locator(".hd-beside-main [data-key] .hd-open").nth(2).click();
    await page.locator(".hd-panel").waitFor();
    const fills = await now();
    say(`${who} a list that fills its page runs up to the panel`, fills.table === 0, JSON.stringify(fills));
    await page.evaluate(() => document.querySelector(".hd-fillpage").classList.replace("hd-fillpage", "hd-page"));
    await page.waitForTimeout(200);
    const room = await now();
    say(
      `${who} on a page with room round it both stand apart`,
      room.list === 20 && room.table === 20,
      JSON.stringify(room),
    );
    say(`${who} the grip stays on the panel's edge`, room.edge === fills.edge, JSON.stringify(room));
    await page.locator(".hd-edge").focus();
    for (let i = 0; i < 100; i++) await page.keyboard.press(how[0] === "ar" ? "ArrowRight" : "ArrowLeft");
    await page.waitForTimeout(200);
    const least = await now();
    say(`${who} at its widest the list keeps 480 px`, least.wide === 480 && least.said === 0, JSON.stringify(least));
  } catch (e) {
    stuck(e);
  }
  await leave();
};
await Promise.all(
  [
    ["en", "light", 1366],
    ["ar", "dark", 1920],
  ].map(apart),
);
/** Beside a list longer than the window the panel stays in it, and a wheel over it moves the panel alone. */
const stays = async (how) => {
  const { page, who, leave, stuck } = await enter("stays", how),
    now = () =>
      page.evaluate(() => {
        const { top, bottom } = document.querySelector(".hd-panel").getBoundingClientRect(),
          bar = document.querySelector(".hd-shell[data-bar]>*>.hd-workbar,.hd-smallbar")?.getBoundingClientRect(),
          body = document.querySelector(".hd-panel-body");
        return {
          page: scrollY,
          fits: top >= (bar?.bottom ?? 0) - 1 && bottom <= innerHeight + 1,
          high: bottom - top,
          left: body.scrollHeight - body.scrollTop - body.clientHeight,
        };
      });
  try {
    await page.addStyleTag({
      content:
        ".hd-fillpage{block-size:auto!important}.hd-beside-main{min-block-size:3000px}.hd-panel-body::after{content:'';block-size:900px}",
    });
    await page.locator(".hd-beside-main [data-key] .hd-open").nth(2).click();
    await page.locator(".hd-panel").waitFor();
    for (const at of [0, 700]) {
      await page.evaluate((y) => scrollTo(0, y), at);
      await page.waitForTimeout(150);
      const is = await now();
      say(`${who} the panel is whole in the window, the page at ${at}`, is.fits && is.high > 400, JSON.stringify(is));
    }
    const box = await page.locator(".hd-panel").boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    for (let i = 0; i < 20; i++) await page.mouse.wheel(0, 400);
    await page.waitForTimeout(300);
    const end = await now();
    say(
      `${who} a wheel over it reads it to its end and leaves the page`,
      end.left < 2 && end.page === 700,
      JSON.stringify(end),
    );
    // Its grip is found where the panel is, and the wheel over its head reads it too.
    const grip = await page.evaluate(() => {
      const edge = document.querySelector(".hd-beside>.hd-edge"),
        { top, bottom } = document.querySelector(".hd-panel").getBoundingClientRect();
      if (!edge) return null;
      const is = getComputedStyle(edge, "::after");
      return { is: is.position, off: Math.round(parseFloat(is.top) + 22 - (top + bottom) / 2) };
    });
    if (grip)
      say(
        `${who} the grip stands at the middle of the panel`,
        grip.is === "sticky" && Math.abs(grip.off) <= 1,
        JSON.stringify(grip),
      );
    await page.evaluate(() => document.querySelector(".hd-panel-body").scrollTo(0, 0));
    const top = await page.locator(".hd-panel-head").boundingBox();
    await page.mouse.move(top.x + top.width / 2, top.y + 4);
    for (let i = 0; i < 20; i++) await page.mouse.wheel(0, 400);
    await page.waitForTimeout(300);
    const over = await now();
    say(
      `${who} a wheel over its head reads it too and leaves the page`,
      over.left < 2 && over.page === 700,
      JSON.stringify(over),
    );
    // Over 1023 px the shell has another bar: a tablet turned, or a window pulled wider.
    const { width, height } = page.viewportSize();
    await page.setViewportSize({ width: width > 1023 ? 1000 : 1366, height });
    await page.waitForTimeout(300);
    const turned = await now();
    say(
      `${who} it stays whole when the shell changes its bar`,
      turned.fits && turned.high > 400,
      JSON.stringify(turned),
    );
    // In a card, which is as high as what is in it, the panel has no limit, so that a record that comes late is whole.
    await page.setViewportSize({ width, height });
    await page.addStyleTag({
      content:
        ".hd-beside{overflow:visible}:has(>.hd-beside){overflow:hidden;border:1px solid;block-size:auto!important;flex:none!important}.hd-beside-main{min-block-size:0!important;block-size:200px;overflow:hidden}.hd-panel-body>*{display:none}.hd-panel-body::after{block-size:20px}",
    });
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(300);
    const short = await now();
    await page.addStyleTag({ content: ".hd-panel-body::after{block-size:3000px!important}" });
    await page.waitForTimeout(300);
    const late = await now();
    say(
      `${who} a record that comes late in a card gets its room`,
      short.high < 400 && late.high > 400,
      `${short.high} ${late.high}`,
    );
  } catch (e) {
    stuck(e);
  }
  await leave();
};
await Promise.all(
  [
    ["en", "light", 1366],
    ["ar", "dark", 1000],
  ].map(stays),
);
await done();
console.log(`${passed} passed, ${failed.length} failed`);
if (failed.length) {
  console.log(failed.join("\n"));
  process.exitCode = 1;
}
