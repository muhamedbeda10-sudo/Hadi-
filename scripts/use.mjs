// Uses the gallery as a person would, in a real browser: opens, types, drags, sorts, moves by keyboard.
// npm run gallery:build && npm run test:use
import { join } from "node:path";
import { axe, axeSource, base, browser, done, faults, out } from "./browser.mjs";

const failed = [];
let passed = 0;
const say = (name, ok, more = "") => {
  if (ok) passed++;
  else failed.push(`${name} ${more}`);
};
for (const [lang, theme, width] of [
  ["en", "light", 1366],
  ["ar", "dark", 390],
  ["ar", "light", 1366],
  ["en", "dark", 1366],
  ["ar", "light", 390],
]) {
  const L = (en, ar) => (lang === "ar" ? ar : en),
    who = `[${lang} ${theme} ${width}]`,
    phone = width < 600;
  const context = await browser.newContext({
    viewport: { width, height: phone ? 844 : 768 },
    hasTouch: phone,
    isMobile: phone,
    reducedMotion: "reduce",
  });
  await context.addInitScript(axeSource);
  const page = await context.newPage(),
    errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const go = async (p) => {
    await page.goto("about:blank");
    await page.goto(`${base}?bare&theme=${theme}&lang=${lang}#/${p}`);
    await page.evaluate(() => document.fonts.ready);
  };
  const clean = async (name) => {
    await page.waitForTimeout(120);
    const bad = [...(await page.evaluate(faults)), ...(await page.evaluate(axe))].filter(
      (b) => !b.startsWith('axe region: <div class="hd-portal"'),
    );
    /* a menu stands outside the landmarks on purpose */ say(
      `${who} ${name}: no faults while open`,
      bad.length === 0,
      bad.join(" | ").slice(0, 500),
    );
    await page.screenshot({ path: join(out, `use-${name.replace(/ /g, "-")}-${lang}-${theme}-${width}.png`) });
  };
  page.setDefaultTimeout(4000);
  const step = async (f) => {
    try {
      await f();
    } catch (e) {
      say(`${who} could not go on`, false, `${e.message.slice(0, 260)} ${e.stack.match(/use\.mjs:\d+/)?.[0]}`);
    }
  };
  const filled = async () => {
    await page.waitForTimeout(150);
    const [n, over, foot] = await page.evaluate(() => [
      document.querySelectorAll(".hd-table tbody tr").length,
      document.documentElement.scrollHeight - innerHeight,
      document.querySelector(".hd-table-foot").getBoundingClientRect().bottom <= innerHeight + 1,
    ]);
    say(
      `${who} the list fills the window, scrolls inside, draws only what is seen`,
      n < 80 && over <= 1 && foot,
      `${n} rows, ${over}px over, foot in sight: ${foot}`,
    );
  };
  const button = (name) => page.getByRole("button", { name, exact: true }).first();

  await step(async () => {
    await go("buttons");
    await button(L("Actions", "إجراءات")).click();
    await clean("menu");
    await page.keyboard.press("Escape");
    say(`${who} Escape closes the menu`, (await page.getByRole("menu").count()) === 0);
  });
  await step(async () => {
    await go("form");
    await page.getByLabel(L("Supplier", "المورد"), { exact: true }).click();
    await page.keyboard.type("12");
    await clean("combobox");
    await page.keyboard.press("Enter");
    say(
      `${who} combobox picks what was typed`,
      (await page.getByLabel(L("Supplier", "المورد"), { exact: true }).textContent())?.includes("12"),
    );
    await page.getByRole("button", { name: new RegExp(`^${L("Due date", "تاريخ التسليم")}`) }).click();
    await clean("calendar");
    await page.keyboard.press(lang === "ar" ? "ArrowLeft" : "ArrowRight");
    await page.keyboard.press("Enter");
    say(
      `${who} calendar moves by arrow`,
      (
        await page.getByRole("button", { name: new RegExp(`^${L("Due date", "تاريخ التسليم")}`) }).textContent()
      )?.includes("15"),
    );
    await page.getByLabel(L("Quantity", "الكمية"), { exact: true }).first().fill("١٢٥٠٫٥");
    say(
      `${who} Arabic digits are read`,
      (await page.getByLabel(L("Quantity", "الكمية"), { exact: true }).first().inputValue()) !== "",
    );
  });
  await step(async () => {
    await go("overlays");
    await button(L("Add a work center", "إضافة مركز عمل")).click();
    await clean("dialog");
    await page.getByLabel(L("Name", "الاسم")).fill("x");
    await page.keyboard.press("Escape");
    await clean("unsaved");
    say(
      `${who} unsaved words are not lost`,
      (await page.getByRole("dialog").count()) + (await page.getByRole("alertdialog").count()) > 0,
    );
  });
  await step(async () => {
    await go("overlays");
    await button(L("Delete order", "حذف الأمر")).click();
    await clean("confirm");
    await page
      .getByRole("alertdialog")
      .getByRole("button", { name: L("Delete order", "حذف الأمر") })
      .click();
    await clean("toast");
  });
  await step(async () => {
    await go("navigation");
    await button(L("Open the search", "فتح البحث") + " Ctrl K").click();
    await clean("palette");
    await page.keyboard.type("stock");
    say(`${who} palette finds other words`, (await page.getByRole("option").count()) === 1);
  });
  await step(async () => {
    await go("show");
    await page.getByRole("button", { name: "-45" }).click();
    await clean("explained");
  });
  await step(async () => {
    await go("table");
    const box = page.getByRole("region", { name: L("Orders", "الأوامر"), exact: true }),
      first = async () => (await box.locator("tbody th").first().textContent())?.trim();
    const drawn = await box.locator("tbody tr").count();
    say(`${who} 5,000 rows, only those in view are drawn`, drawn < 80, String(drawn));
    await box
      .getByRole("button", { name: L("Order", "الأمر"), exact: true })
      .first()
      .click();
    await box
      .getByRole("button", { name: L("Order", "الأمر"), exact: true })
      .first()
      .click();
    say(`${who} a second click sorts down`, (await first()) === "WO-5999", await first());
    await box
      .locator("thead th", { hasText: L("Line", "الخط") })
      .first()
      .scrollIntoViewIfNeeded();
    await box
      .locator("thead th", { hasText: L("Line", "الخط") })
      .first()
      .hover();
    await box
      .locator("thead th", { hasText: L("Line", "الخط") })
      .first()
      .locator(".hd-th-menu")
      .click();
    await clean("head menu");
    await page.getByRole("checkbox", { name: /^A/ }).last().click();
    await page.keyboard.press("Escape");
    say(
      `${who} head filter leaves one line`,
      /1,667/.test((await page.locator(".hd-table-foot").first().textContent()) ?? ""),
      (await page.locator(".hd-table-foot").first().textContent()) ?? "",
    );
    if (!phone) {
      await box.locator("tbody input[type=checkbox]").first().check();
      await clean("bulk bar");
    }
    if (!phone) {
      await go("demo/planning/schedule");
      const edge = () =>
          page.evaluate(() => {
            const r = document.querySelector(".hd-gantt-lane").getBoundingClientRect();
            return document.querySelector(".hd-root").dir === "rtl" ? r.right : r.left;
          }),
        e0 = await edge();
      /* a scroll bar may come and move everything */ const task = page
          .getByRole("button", { name: /WO-1070/ })
          .first(),
        a = await task.boundingBox();
      await page.mouse.move(a.x + 40, a.y + 10);
      await page.mouse.down();
      await page.mouse.move(a.x + 40 + (lang === "ar" ? -68 : 68), a.y + 12, { steps: 6 });
      await page.mouse.up();
      await page.waitForTimeout(80);
      const b = await task.boundingBox();
      b.x -= (await edge()) - e0;
      say(`${who} dragging moves a task two days`, Math.abs(Math.abs(b.x - a.x) - 68) < 4, `${b.x - a.x}`);
      await clean("moved plan");
      await task.focus();
      await page.keyboard.press("ArrowDown");
      await page.waitForTimeout(80);
      const c = await task.boundingBox();
      say(`${who} arrow key moves it to another row`, c.y > b.y + 10);
      await button(L("Undo the moves", "تراجع عن النقلات")).click();
      await page.waitForTimeout(80);
      const d = await task.boundingBox();
      d.x -= (await edge()) - e0;
      say(`${who} dropping the draft puts it back`, Math.abs(d.x - a.x) < 2);
      await go("demo/planning/materials");
      await filled();
      await page
        .getByRole("button", { name: /MAT-1042/ })
        .first()
        .click();
      await clean("side panel");
      await page.keyboard.press("Escape");
      say(`${who} Escape closes the panel`, (await page.locator(".hd-panel").count()) === 0);
    } else {
      await go("demo/planning/today");
      await page.getByRole("button", { name: L("Menu", "القائمة") }).click();
      await clean("drawer");
      await go("demo/planning/materials");
      await filled();
      await page
        .getByRole("button", { name: /MAT-1042/ })
        .first()
        .click();
      await clean("panel on a phone");
    }
  });
  await step(async () => {
    await go("quality");
    await page.locator(".hd-photos button").first().click();
    await clean("photo");
  });
  await step(async () => {
    await go("demo/business/approvals");
    if (phone) await page.locator(".hd-queue button").first().click();
    await button(L("Refuse", "رفض")).click();
    say(
      `${who} a refusal asks for the reason`,
      await page.getByText(L("Say why it is refused", "اكتب سبب الرفض")).isVisible(),
    );
    await page.getByLabel(L("Reason", "السبب")).fill("x");
    await button(L("Refuse", "رفض")).click();
    await page.waitForTimeout(80);
    if (phone) await page.keyboard.press("Escape");
    say(`${who} the request leaves the queue`, (await page.locator(".hd-queue li").count()) === 2);
    if (!phone) {
      await go("demo/business/summary");
      await page.locator(".hd-hit").nth(2).hover();
      await clean("chart value");
      await button(L("Make the menu narrow", "تضييق القائمة")).click();
      await clean("narrow menu");
    }
  });
  say(`${who} no script errors`, errors.length === 0, errors.join(" | ").slice(0, 300));
  await context.close();
}
await done();
console.log(`${passed} passed, ${failed.length} failed`);
if (failed.length) {
  console.log(failed.join("\n"));
  process.exitCode = 1;
}
