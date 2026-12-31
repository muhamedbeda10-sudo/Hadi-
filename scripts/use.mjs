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
/** True as soon as it is so, false when it is not within four seconds: for what comes by itself, however slow the machine. */
const comes = async (so) => {
  for (const end = Date.now() + 4000; Date.now() < end; await new Promise((r) => setTimeout(r, 30)))
    if (await so()) return true;
  return false;
};
const person = async ([lang, theme, width]) => {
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
  // The text of a picture of the page, as it is made.
  await context.addInitScript(() => {
    const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
    Object.defineProperty(HTMLImageElement.prototype, "src", {
      ...src,
      set(v) {
        if (v.startsWith("data:image/svg+xml;")) window.shot = decodeURIComponent(v.slice(v.indexOf(",") + 1));
        src.set.call(this, v);
      },
    });
  });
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
    await page.waitForTimeout(260);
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
    await page.getByRole("button", { name: new RegExp(`^${L("In use from", "يعمل من")}`) }).click();
    // With React 18 it is drawn a frame before it takes a press, and before Escape means the calendar alone.
    await page.waitForFunction(() => {
      const float = document.querySelector(".hd-float:has(table)");
      return float && getComputedStyle(float).pointerEvents !== "none";
    });
    say(
      `${who} a menu opened in a dialog lies above it`,
      await page.evaluate(() => {
        const days = [...document.querySelectorAll(".hd-float td button")];
        return days.every((day) => {
          const { x, y, width, height } = day.getBoundingClientRect(),
            top = document.elementFromPoint(x + width / 2, y + height / 2);
          return !top || day.contains(top) || top === day;
        });
      }),
    );
    await page.keyboard.press("Escape");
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
  /* A message on the page when a question opens. It lay on "Delete" on a phone, and a press on its cross went through and deleted. */
  await step(async () => {
    await go("overlays");
    const ask = button(L("Delete order", "حذف الأمر")),
      question = page.getByRole("alertdialog"),
      toast = page.locator(".hd-toast"),
      tell = () => button(L("Save and show a message", "حفظ وإظهار رسالة")).click();
    const lies = () =>
      page.evaluate(() => {
        const at = (e) => e.getBoundingClientRect(),
          toast = at(document.querySelector(".hd-toast")),
          on = [...document.querySelectorAll(".hd-dialog .hd-actions .hd-btn")]
            .filter((b) => {
              const r = at(b);
              return r.left < toast.right && r.right > toast.left && r.top < toast.bottom && r.bottom > toast.top;
            })
            .map((b) => b.textContent),
          through = [...document.querySelectorAll(".hd-toast button")].filter((b) => {
            const r = at(b);
            return !b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
          }).length;
        return { on, through, hidden: !!document.querySelector(".hd-toast").closest("[aria-hidden=true]") };
      });
    await tell();
    await ask.click();
    await clean("message over a question");
    const is = await lies();
    say(
      `${who} a message leaves the answers of a question free, takes its own presses and is read out`,
      !is.on.length && !is.through && !is.hidden,
      JSON.stringify(is),
    );
    say(
      `${who} a long name in a message keeps its cross on the screen`,
      await page.evaluate(() => {
        const t = document.querySelector(".hd-toast"),
          was = t.firstChild.textContent;
        t.firstChild.textContent = "raw_materials_availability_24_december_2026_second_file.xlsx";
        const r = t.lastChild.getBoundingClientRect();
        t.firstChild.textContent = was;
        return r.left >= 0 && r.right <= innerWidth;
      }),
    );
    // Pressed as a finger does, wherever it lands: Playwright's own click would refuse to go through.
    const press = async (b) => {
      const r = await b.boundingBox();
      await (phone ? page.touchscreen : page.mouse)[phone ? "tap" : "click"](r.x + r.width / 2, r.y + r.height / 2);
      await page.waitForTimeout(400);
    };
    await press(toast.getByRole("button", { name: L("Close", "إغلاق") }));
    say(
      `${who} a press on the cross of a message closes the message alone`,
      (await toast.count()) === 0 && (await question.count()) === 1,
      `${await toast.count()} messages, ${await question.count()} questions`,
    );
    await page.keyboard.press("Escape");
    await page.waitForTimeout(100);
    say(
      `${who} after a question the focus is on what asked`,
      await ask.evaluate((b) => b === document.activeElement),
      await page.evaluate(() => document.activeElement.outerHTML.slice(0, 80)),
    );
    await tell();
    await ask.click();
    await press(toast.getByRole("button", { name: L("Undo", "تراجع") }));
    say(
      `${who} undo in a message works while a question is open`,
      (await toast.count()) === 0 && (await question.count()) === 1,
    );
  });
  await step(async () => {
    await go("demo/planning/materials");
    await page.locator(".hd-table tbody .hd-open").first().click();
    await page.locator(".hd-panel").waitFor();
    // What stands deep in a list that scrolls: a hidden label, the hidden name of a table.
    const longer = await page.evaluate(() =>
      [".hd-panel-body", ".hd-scroll"].flatMap((name) => {
        const box = document.querySelector(name),
          deep = document.createElement("div");
        if (!box?.offsetWidth) return [];
        deep.style.paddingBlockStart = "3000px";
        deep.innerHTML = '<span class="hd-sr">x</span>';
        box.append(deep);
        const over = document.documentElement.scrollHeight - innerHeight;
        deep.remove();
        return over > 1 ? [`${name}: ${over}px`] : [];
      }),
    );
    say(`${who} what scrolls inside does not make the page longer`, !longer.length, longer.join(" "));
    if (!phone) return;
    await page.evaluate(() => scrollTo(0, 0));
    const free = await page.evaluate(() => {
      // A message as the provider draws it, with buttons at the foot of a panel that takes the page.
      const t = document.querySelector(".hd-toasts");
      t.innerHTML = '<div class="hd-toast"><span>x</span></div>';
      const a = t.getBoundingClientRect(),
        b = document.querySelector(".hd-panel > .hd-actions").getBoundingClientRect();
      t.replaceChildren();
      return a.bottom <= b.top;
    });
    say(`${who} a message leaves the buttons of a panel free`, free);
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
    // The heights are compared with some room: a row whose words wrap is a little higher than the others, and which ones are drawn changes.
    // An open row: the rest is still drawn in part, its height counts, and what was typed in it is there after a long scroll.
    const more = (n) => box.getByRole("button", { name: new RegExp(`^${L("Details", "التفاصيل")}: WO-${n}$`) }),
      heights = () =>
        box.evaluate((b) => ({
          rows: b.querySelectorAll("tbody tr").length,
          full: b.scrollHeight,
          line: b.querySelector("tr.hd-expanded")?.getBoundingClientRect().height ?? 0,
        }));
    const shut = await heights(),
      name = (await box.locator("tbody tr[data-row] th").nth(2).textContent()).trim().replace("WO-", "");
    await more(name).click();
    await box.locator(".hd-expanded input").fill("typed");
    // From the first row: one that lies half under the heads would be measured as a small target.
    await box.evaluate((b) => (b.scrollTop = 0));
    await clean("open row");
    const open = await heights();
    say(
      `${who} an open row leaves the rest drawn in part and its height counts`,
      open.rows < 80 && open.line > 20 && Math.abs(open.full - shut.full - open.line) < 20,
      JSON.stringify([shut, open]),
    );
    await box.evaluate((b) => (b.scrollTop = b.scrollHeight));
    await page.waitForTimeout(150);
    const far = await heights(),
      gap = await box.evaluate(
        (b) =>
          b.querySelector("tbody").getBoundingClientRect().bottom -
          [...b.querySelectorAll("tr[data-row]")].at(-1).getBoundingClientRect().bottom,
      );
    say(
      `${who} at the end of the list the last row stands at the end and the open one kept what was typed`,
      far.rows < 80 &&
        Math.abs(gap) < 3 &&
        Math.abs(far.full - open.full) < 20 &&
        (await box.locator(".hd-expanded input").inputValue()) === "typed",
      JSON.stringify([open, far, gap]),
    );
    await box.evaluate((b) => (b.scrollTop = 0));
    await page.waitForTimeout(150);
    await more(name).click();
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
      const today = () =>
          page
            .locator(".hd-gantt-today")
            .first()
            .evaluate((e) => e.getBoundingClientRect().left),
        stood = await today();
      await page.locator(".hd-gantt-foot .hd-zoom button").nth(2).click();
      await page.waitForTimeout(120);
      say(
        `${who} a plan made larger keeps today where it stood`,
        Math.abs((await today()) - stood) < 3,
        `${(await today()) - stood}`,
      );
      const zoomed = page.locator(".hd-gantt-foot .hd-zoom button"),
        moved = () => page.locator(".hd-gantt > .hd-scroll").evaluate((e) => Math.abs(e.scrollLeft));
      await zoomed.nth(1).click();
      await page.locator(".hd-gantt > .hd-scroll").evaluate((e) => (e.scrollLeft = 0));
      await zoomed.nth(3).click();
      await page.waitForTimeout(120);
      await zoomed.nth(1).click();
      await page.waitForTimeout(120);
      say(
        `${who} and back from the whole of it, it stands at its start again`,
        (await moved()) < 3,
        `${await moved()}`,
      );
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
      await go("demo/quality/overview");
      await button(L("Make the menu wide", "توسيع القائمة")).click();
      await clean("wide menu");
    }
  });
  await step(async () => {
    await go("table");
    const wide = () => page.evaluate(() => document.querySelector(".hd-table tbody tr").getBoundingClientRect().height),
      was = await wide();
    const zoom = page
      .getByRole("group", { name: new RegExp(`${L("Zoom", "التكبير")}.*${L("Orders", "الأوامر")}`) })
      .first();
    if ((await zoom.count()) > 0) {
      await zoom.scrollIntoViewIfNeeded();
      await zoom.getByRole("button", { name: L("Larger", "تكبير"), exact: true }).click();
      await page.waitForTimeout(80);
      say(`${who} a table is made larger`, (await wide()) > was * 1.05, `${was} ${await wide()}`);
      await clean("larger table");
      await zoom.locator(".hd-zoom-now").click();
      await page.waitForTimeout(80);
      say(`${who} and back to its size`, Math.abs((await wide()) - was) < 3, `${was} ${await wide()}`);
      if (!phone) {
        await page.locator(".hd-table tbody tr").nth(3).hover();
        await page.keyboard.down("Control");
        await page.mouse.wheel(0, -240);
        await page.keyboard.up("Control");
        await page.waitForTimeout(80);
        say(`${who} Ctrl and the wheel make it larger`, (await wide()) > was * 1.05, `${was} ${await wide()}`);
        const place = () =>
          page.evaluate(() => {
            const b = document.querySelector(".hd-table").closest(".hd-scroll");
            return (b.scrollTop + b.clientHeight / 2) / b.scrollHeight;
          });
        await page.locator(".hd-table tbody").first().hover();
        await page.evaluate(() => {
          document.querySelector(".hd-table").closest(".hd-scroll").scrollTop = 1e7;
        });
        await page.waitForTimeout(150);
        const end = await place();
        await page.keyboard.down("Control");
        for (let i = 0; i < 3; i++) await page.mouse.wheel(0, -60);
        await page.keyboard.up("Control");
        await page.waitForTimeout(150);
        say(
          `${who} near the end of a long list its place is kept`,
          Math.abs((await place()) - end) < 0.004,
          `${end} ${await place()}`,
        );
        await page.reload();
        await page.waitForTimeout(200);
        say(`${who} the size is remembered`, (await wide()) > was * 1.05, `${was} ${await wide()}`);
      }
    } else say(`${who} the table has its zoom`, false);
  });
  await step(async () => {
    await go("table");
    const wrong = await page.evaluate(async () => {
      const table = [...document.querySelectorAll(".hd-table")].find((t) => t.tFoot),
        box = table.closest(".hd-scroll"),
        bad = [];
      // Narrow enough to scroll sideways at every size of the window.
      table.closest(".g-frame").style.maxInlineSize = "480px";
      box.scrollIntoView({ block: "center" });
      const cell = (x, y) => document.elementFromPoint(x, y)?.closest("th,td");
      for (const side of [0, 60, 200]) {
        box.scrollTo({ top: 905, left: getComputedStyle(box).direction === "rtl" ? -side : side });
        await new Promise((r) => setTimeout(r, 150));
        const { left, top } = box.getBoundingClientRect(),
          under = top + box.clientHeight - table.tFoot.offsetHeight / 2,
          over = table.tHead.lastElementChild.lastElementChild.getBoundingClientRect().bottom - 4;
        for (let x = left + 3; x < left + box.clientWidth - 3; x += 8) {
          const total = cell(x, under),
            head = cell(x, over);
          if (total?.closest("tbody")) bad.push(`${side}: the row ${total.innerText} shows in the totals`);
          else if (total && head && total.cellIndex !== head.cellIndex)
            bad.push(`${side}: total ${total.cellIndex} under head ${head.cellIndex}`);
        }
      }
      return [...new Set(bad)];
    });
    say(`${who} the totals cover the rows, each under its own head`, !wrong.length, wrong.join("; "));
  });
  await step(async () => {
    await go("table");
    const list = page.locator(".hd-table-wrap").nth(1),
      group = (n) => list.getByRole("button", { name: `${L("Product", "المنتج")} ${n}:` }),
      row = (n) => list.locator("tbody tr, .hd-cards > li").filter({ hasText: `WO-${n}` });
    await list.scrollIntoViewIfNeeded();
    say(
      `${who} a finished group starts closed`,
      (await group(1).getAttribute("aria-expanded")) === "false" &&
        (await row(1000).count()) === 0 &&
        (await row(1008).count()) === 1,
    );
    await group(1).click();
    say(`${who} a press opens the group`, (await row(1000).count()) === 1);
    await list
      .getByRole("checkbox", { name: `${L("Choose the group", "اختيار المجموعة")}: ${L("Product", "المنتج")} 1` })
      .first()
      .check();
    await group(1).click();
    say(
      `${who} the bar says how many chosen rows are in a closed group`,
      (await list.locator(".hd-bulk").textContent()).includes(
        L("8 of them in closed groups", "منها 8 في مجموعات مغلقة"),
      ),
    );
    await list.scrollIntoViewIfNeeded();
    await clean("groups");
    if (!phone) {
      await list.locator("tbody .hd-group .hd-btn").first().focus();
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("ArrowDown");
      const at = await page.evaluate(() => document.activeElement.closest("tr")?.textContent ?? "");
      say(`${who} the arrows go through the groups`, at.includes("WO-1008"), at);
      const tops = () =>
        list.evaluate((w) => {
          const box = w.querySelector(".hd-scroll"),
            top = box.getBoundingClientRect().top;
          return [...w.querySelectorAll("thead tr")].map((r) =>
            Math.round(r.lastElementChild.getBoundingClientRect().top - top),
          );
        });
      const before = await tops();
      await list.evaluate((w) => (w.querySelector(".hd-scroll").scrollTop = 900));
      await page.waitForTimeout(200);
      const after = await tops();
      say(`${who} both lines of heads stay in view`, before.join() === after.join(), `${before} ${after}`);
      await clean("groups scrolled");
      // The heads stand in their sticky head, so in the picture they are carried once and not twice.
      const carried = await page.evaluate(async () => {
        await window.takePicture();
        const heads = new DOMParser().parseFromString(window.shot, "text/html").querySelector(".hd-heads"),
          down = (e) => Math.round(Number.parseFloat(e.style.translate.split(" ")[1] ?? "0"));
        // As far as the list is scrolled: that may be a few pixels past 900, once the rows are measured.
        const scrolled = Math.round(
          [...document.querySelectorAll(".hd-scroll")].find((b) => b.querySelector(".hd-heads")).scrollTop,
        );
        return [down(heads) - scrolled, down(heads.rows[0].lastElementChild), down(heads.rows[1].lastElementChild)];
      });
      say(`${who} the heads are in their place in a picture of the page`, carried.join() === "0,0,0", carried.join());
    }
  });
  await step(async () => {
    await go("signs");
    const inside = await page.evaluate(async () => {
      await window.takePicture();
      const all = [...new DOMParser().parseFromString(window.shot, "text/html").querySelectorAll("svg[data-part]")];
      return [all.length, all.filter((e) => e.style.backgroundImage.includes("data:image/webp")).length];
    });
    say(`${who} the parts among the signs are in a picture of the page`, inside.join() === "10,10", inside.join());
  });
  await step(async () => {
    await go("demo/planning/today");
    const ask = page.getByRole("button", { name: L("Assistant", "المساعد"), exact: true });
    await ask.click();
    await clean("assistant");
    await button(L("Which orders could also move?", "ما الأوامر الأخرى التي يمكن نقلها؟")).click();
    const box = page.getByRole("textbox", { name: L("Write a question", "اكتب سؤالك") });
    say(
      `${who} a suggestion is put in the box, not sent`,
      (await box.inputValue()) !== "" && (await page.locator(".hd-question").count()) === 1,
    );
    if (phone) await button(L("Send", "إرسال")).click();
    else await box.press("Enter");
    await page.waitForFunction(() => document.querySelectorAll(".hd-answer").length === 2);
    await page.waitForFunction(() => !document.querySelector(".hd-answer[aria-busy]"), null, { timeout: 8000 });
    say(`${who} the answer arrives`, (await page.locator(".hd-answer").nth(1).textContent()).length > 60);
    await button(L("Move the order", "نقل الأمر")).click();
    await page.waitForTimeout(700);
    say(
      `${who} a proposal is done only when pressed`,
      (await page.locator('.hd-proposal[data-state="done"]').count()) === 1,
    );
    await clean("answered");
    await box.press("Escape");
    say(`${who} Escape closes the assistant`, (await page.locator(".hd-assistant").count()) === 0);
  });
  await step(async () => {
    await go("demo/planning/today");
    // What may not leave the screen.
    await page.evaluate(() => {
      const main = document.querySelector("main");
      main.insertAdjacentHTML(
        "afterbegin",
        '<input autocomplete="current-password" value="secret-word"><p data-private>secret-price</p><img data-private alt="" width="20" height="20" src="data:image/svg+xml,secret-face"><input data-private value="secret-name">',
      );
    });
    if (phone) await page.getByRole("button", { name: L("Menu", "القائمة") }).click();
    await page.getByRole("button", { name: L("Something is wrong here", "توجد مشكلة هنا") }).click();
    const shot = page.locator(".hd-report-picture");
    await shot.waitFor({ timeout: 10000 });
    await clean("problem");
    const made = await page.evaluate(() => window.shot ?? "");
    say(
      `${who} nothing private is in the picture`,
      made.includes("hd-main") && !/secret-/.test(made),
      made.match(/.{0,40}secret-\w+/)?.[0],
    );
    say(`${who} the menu does not cover the page in the picture`, !/<[^>]+hd-drawer-menu/.test(made));
    say(
      `${who} the picture shows the screen`,
      await page.evaluate(async () => {
        const img = document.querySelector(".hd-report-picture img");
        await img.decode();
        const c = document.createElement("canvas");
        c.width = 60;
        c.height = 60;
        const x = c.getContext("2d");
        x.drawImage(img, 0, 0, 60, 60);
        const d = x.getImageData(0, 0, 60, 60).data,
          seen = new Set();
        for (let i = 0; i < d.length; i += 4) seen.add(`${d[i] >> 4},${d[i + 1] >> 4},${d[i + 2] >> 4}`);
        return seen.size > 6;
      }),
    );
    await shot.click({ position: { x: 60, y: 40 } });
    await page.getByLabel(L("What is wrong?", "ما المشكلة؟")).fill("x");
    await button(L("Send", "إرسال")).click();
    await page.getByText(L("Sent. Thank you.", "تم الإرسال، شكرًا لك.")).waitFor();
  });
  await step(async () => {
    await go("entry");
    const cell = page.getByRole("button", { name: new RegExp(`${L("Quantity", "الكمية")}, WO-1042`) });
    await cell.click();
    await page.keyboard.type("900");
    await page.keyboard.press("Enter");
    await page.getByText(L("Only 500 are free", "المتاح 500 فقط")).waitFor();
    await clean("a cell that was not kept");
    await page.keyboard.press("Escape");
    await cell.click();
    await page.keyboard.type("75");
    await page.keyboard.press("Enter");
    await page.waitForTimeout(500);
    say(
      `${who} a cell is corrected in its place`,
      (await cell.textContent())?.includes("75"),
      await cell.textContent(),
    );
    const scan = page.getByLabel(L("Read the label of the piece", "اقرأ ملصق القطعة"));
    await scan.fill("A-100");
    await scan.press("Enter");
    await scan.fill("A-100");
    await scan.press("Enter");
    say(
      `${who} a piece read twice is told`,
      await page.getByText(L("Already received", "تم استلامها من قبل")).first().isVisible(),
    );
    say(`${who} the box is empty for the next piece`, (await scan.inputValue()) === "");
  });
  await step(async () => {
    await go("records");
    await page.getByRole("button", { name: new RegExp(L("Move to: Repair the crane", "انقل إلى: إصلاح ضوء")) }).click();
    await page.getByRole("menuitem", { name: L("Move to Done", "انقل إلى تم") }).click();
    say(
      `${who} a card moves by its menu`,
      (await page
        .getByRole("region", { name: L("Done", "تم"), exact: true })
        .locator("li[draggable]")
        .count()) === 2,
    );
    await button(L("part drawing.svg", "رسم القطعة.svg")).click();
    await clean("viewer");
    // A panel with buttons or a bar for saving under the viewer moved the message to the top, on the buttons of the viewer.
    const covers = (over) =>
      page.evaluate((over) => {
        const root = document.querySelector(".hd-root"),
          add = (html) => {
            const el = document.createElement("div");
            el.innerHTML = html;
            return root.appendChild(el.firstElementChild);
          },
          own = root.querySelector(".hd-toasts"),
          was = own?.innerHTML;
        const list = own ?? add('<div class="hd-toasts"></div>');
        list.innerHTML = '<div class="hd-toast"><span>The file was saved</span></div>';
        const made = [
          add('<div class="hd-savebar" style="position:static"></div>'),
          ...(over ? [add('<div class="hd-dialog" data-try></div>')] : []),
        ];
        const t = list.getBoundingClientRect(),
          found = over
            ? t.top < 100
            : [...document.querySelectorAll(".hd-viewer button,.hd-viewer a")].every((b) => {
                const r = b.getBoundingClientRect();
                return r.right <= t.left || r.left >= t.right || r.bottom <= t.top || r.top >= t.bottom;
              });
        made.forEach((el) => el.remove());
        if (own) own.innerHTML = was;
        else list.remove();
        return found;
      }, over);
    say(`${who} a message leaves the buttons of the viewer free, a bar for saving under it`, await covers(false));
    say(`${who} a question over the viewer sends the message to the top`, await covers(true));
    await button(L("Turn", "تدوير")).click();
    say(
      `${who} a turned picture stays inside its window`,
      await page.evaluate(() => {
        const p = document.querySelector(".hd-viewer-image").getBoundingClientRect(),
          b = document.querySelector(".hd-viewer .hd-scroll").getBoundingClientRect();
        return (
          p.height > 20 &&
          p.top >= b.top - 1 &&
          p.bottom <= b.bottom + 1 &&
          p.left >= b.left - 1 &&
          p.right <= b.right + 1
        );
      }),
    );
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: /^\+2/ }).click();
    await clean("a full day");
  });
  await step(async () => {
    await go("flow");
    for (const [name, words] of [
      ["conflict", L("Two people, one record", "شخصان وسجل واحد")],
      ["keys", L("Keyboard shortcuts", "اختصارات لوحة المفاتيح")],
      ["news", L("What is new", "ما الجديد")],
    ]) {
      await button(words).click();
      await clean(name);
      await page.keyboard.press("Escape");
    }
    const next = page
      .locator(".hd-wizard")
      .first()
      .getByRole("button", { name: L("Next", "التالي"), exact: true });
    await next.click();
    say(
      `${who} a step says why it cannot go on`,
      await page.getByText(L("Choose a file first", "اختر ملفًا أولًا")).isVisible(),
    );
    await page
      .locator('.hd-wizard input[type="file"]')
      .setInputFiles({ name: "stock.csv", mimeType: "text/csv", buffer: Buffer.from("a") });
    await next.click();
    await clean("import columns");
    await next.click();
    await clean("import check");
    // The button of its first step stands where the second has its submit button: one press is one step.
    const count = page.locator(".hd-wizard").nth(1),
      saved = page.getByText(L("The count is saved.", "تم حفظ الجرد."));
    await count.locator(".hd-wizard-body button").dblclick();
    await count.locator('.hd-wizard-body button[type="submit"]').waitFor();
    say(
      `${who} a press that leads to the next step does not send it, nor does a double one`,
      !(await saved.isVisible()),
    );
    await page.waitForTimeout(700);
    await count.locator('.hd-wizard-body button[type="submit"]').click();
    say(`${who} and its own press does`, await saved.isVisible());
  });
  say(`${who} no script errors`, errors.length === 0, errors.join(" | ").slice(0, 300));
  await context.close();
};
const people = [
  ["en", "light", 1366],
  ["ar", "dark", 390],
  ["ar", "light", 1366],
  ["en", "dark", 1366],
  ["ar", "light", 390],
];
/** Three of them work side by side. */
await Promise.all(
  [1, 2, 3].map(async () => {
    for (let next = people.shift(); next; next = people.shift()) await person(next);
  }),
);
/** The system turns dark while a table is open and less motion is asked for: in 0.6.0 and before, its words kept the colour of the light for up to a second, dark on dark. */
const turnsDark = async () => {
  const context = await browser.newContext({
    viewport: { width: 1366, height: 768 },
    reducedMotion: "reduce",
    colorScheme: "light",
  });
  const page = await context.newPage();
  await page.goto(`${base}?bare&theme=system&lang=en#/table`);
  await page.locator(".hd-table tbody td").first().waitFor();
  // The first frame that is dark: no colour is still on its way there, and the words have the colour of the page.
  const seen = page.evaluate(
    () =>
      new Promise((tell) => {
        const root = document.querySelector(".hd-root"),
          cell = document.querySelector(".hd-table tbody td"),
          look = () =>
            root.dataset.theme === "dark"
              ? tell({
                  moving: document.getAnimations().filter((a) => a instanceof CSSTransition).length,
                  cell: getComputedStyle(cell).color,
                  page: getComputedStyle(root).color,
                })
              : requestAnimationFrame(look);
        look();
      }),
  );
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  const is = await seen;
  say("a table that turns dark is read at once", is.moving === 0 && is.cell === is.page, JSON.stringify(is));
  await context.close();
};
/** A press made twice, as many people do. The first closes a window or opens one; the second fell on what lay there then, and that may be a button that deletes at once. */
const pressesTwice = async ([lang, theme, width]) => {
  const L = (en, ar) => (lang === "ar" ? ar : en),
    who = `[${lang} ${theme} ${width}] pressed twice,`,
    phone = width < 600;
  const context = await browser.newContext({
    viewport: { width, height: phone ? 844 : 768 },
    hasTouch: phone,
    isMobile: phone,
    reducedMotion: "reduce",
  });
  // How long the page itself saw between the end of one press and the beginning of the next.
  await context.addInitScript(() => {
    let ended = 0;
    addEventListener("click", (e) => (ended = e.timeStamp), true);
    window.between = [];
    addEventListener("pointerdown", (e) => window.between.push(e.timeStamp - ended), true);
  });
  const page = await context.newPage();
  page.setDefaultTimeout(4000);
  /** On a machine that is busy with more the second press can come so late that it is one of its own, by the rule: that one shows nothing, and it is made again. `make` calls `begins` before the first press. */
  const inTime = async (make) => {
    for (let n = 1; ; n++) {
      const got = await make();
      if (n === 6 || (await page.evaluate(() => Math.max(...window.between.slice(1)))) < 480) return got;
    }
  };
  const begins = () => page.evaluate(() => (window.between.length = 0));
  const button = (name) => page.getByRole("button", { name, exact: true }).first(),
    middle = async (el) => {
      await el.scrollIntoViewIfNeeded();
      const r = await el.boundingBox();
      return [r.x + r.width / 2, r.y + r.height / 2];
    },
    press = (x, y, n) => (phone ? page.touchscreen.tap(x, y) : page.mouse.click(x, y, { clickCount: n === 2 ? 2 : 1 })),
    question = page.getByRole("alertdialog"),
    ask = () => button(L("Delete order", "حذف الأمر")).click(),
    shows = () => button(L("Save and show a message", "حفظ وإظهار رسالة")).click();
  const ways = {
    "the answer of a question": [
      "overlays",
      async () => {
        await ask();
        return question.getByRole("button", { name: L("Cancel", "إلغاء"), exact: true });
      },
    ],
    "the cross of a dialog": [
      "overlays",
      async () => {
        await button(L("Add a work center", "إضافة مركز عمل")).click();
        return page.locator(".hd-dialog-head button").last();
      },
    ],
    "the cross of a message": [
      "overlays",
      async () => {
        await shows();
        return page.locator(".hd-toast > button").last();
      },
    ],
    "undo in a message": [
      "overlays",
      async () => {
        await shows();
        return page.locator(".hd-toast-undo");
      },
    ],
    "a line of a menu": [
      "buttons",
      async () => {
        await button(L("Actions", "إجراءات")).click();
        return page.getByRole("menuitem").first();
      },
    ],
    "a line of a chooser": [
      "form",
      async () => {
        await page.getByLabel(L("Supplier", "المورد"), { exact: true }).click();
        return page.locator(".hd-options [role=option]").nth(1);
      },
    ],
    "the cross of a side panel": [
      "demo/planning/materials",
      async () => {
        await page.locator(".hd-table tbody .hd-open").first().click();
        return page.locator(".hd-panel-head button").last();
      },
    ],
    "the cross of the assistant": [
      "demo/planning",
      async () => {
        await button(L("Assistant", "المساعد")).click();
        return page.locator(".hd-assistant-head button").last();
      },
    ],
    "the cross of the viewer": [
      "records",
      async () => {
        await button(L("part drawing.svg", "رسم القطعة.svg")).click();
        return page.locator(".hd-viewer-head button").last();
      },
    ],
  };
  const go = async (p) => {
    await page.goto("about:blank");
    await page.goto(`${base}?bare&theme=${theme}&lang=${lang}#/${p}`);
    await page.locator(".hd-root button").first().waitFor();
  };
  for (const [name, [where, open]] of Object.entries(ways))
    try {
      const [x, y, gone, through] = await inTime(async () => {
        await go(where);
        const el = await open();
        await el.waitFor();
        // Later than the press that opened it, which may have been on the same spot.
        await page.waitForTimeout(550);
        const [x, y] = await middle(el);
        // One button over all of the page and under all windows. A side panel is a part of the page: there it comes when the panel goes.
        await page.evaluate(
          (side) => {
            const b = document.createElement("button"),
              panel = side && document.querySelector(".hd-panel,.hd-assistant");
            b.style.cssText = "position:fixed;inset:0;z-index:30;opacity:.1";
            b.setAttribute("aria-label", "x");
            window.pressed = 0;
            b.addEventListener("click", () => window.pressed++);
            const put = () => document.querySelector(".hd-root").append(b);
            if (!panel) return put();
            new MutationObserver(() => !panel.isConnected && !b.isConnected && put()).observe(document.body, {
              subtree: true,
              childList: true,
            });
          },
          /panel|assistant/.test(name),
        );
        await begins();
        await press(x, y);
        await page.waitForTimeout(80);
        const gone = (await el.count()) === 0;
        await press(x + 3, y + 2, 2);
        await page.waitForTimeout(80);
        return [x, y, gone, await page.evaluate(() => window.pressed)];
      });
      await page.waitForTimeout(550);
      await press(x, y);
      await page.waitForTimeout(50);
      const later = (await page.evaluate(() => window.pressed)) - through;
      say(
        `${who} ${name} presses nothing under it, and a later press counts`,
        gone && !through && later === 1,
        JSON.stringify({ gone, through, later }),
      );
    } catch (e) {
      say(`${who} ${name}: could not go on`, false, e.message.slice(0, 200));
    }
  // The other way round: a question that opens under the finger is not answered by the rest of the press that opened it.
  const [opened, left] = await inTime(async () => {
    await go("overlays");
    await ask();
    const [x, y] = await middle(question.getByRole("button", { name: L("Cancel", "إلغاء"), exact: true }));
    await page.keyboard.press("Escape");
    await question.waitFor({ state: "detached" });
    await page.evaluate(
      ([x, y, name]) => {
        const b = document.createElement("button"),
          asks = [...document.querySelectorAll("button")].find((el) => el.textContent.trim() === name);
        b.style.cssText = `position:fixed;left:${x - 20}px;top:${y - 20}px;width:40px;height:40px;z-index:30`;
        b.addEventListener("click", () => asks.click());
        document.querySelector(".hd-root").append(b);
      },
      [x, y, L("Delete order", "حذف الأمر")],
    );
    await begins();
    await press(x, y);
    await page.waitForTimeout(80);
    const opened = await question.count();
    await press(x + 3, y + 2, 2);
    await page.waitForTimeout(80);
    return [opened, await question.count()];
  });
  say(
    `${who} a question that opens under the finger is not answered`,
    opened === 1 && left === 1,
    `${opened} opened, ${left} left`,
  );
  // The bar for saving lay behind the menu at the foot of a phone: a press on "Accept" opened another page, and what was typed was gone.
  if (phone) {
    await go("demo/quality/inspection");
    for (const end of [false, true]) {
      await page.evaluate((end) => scrollTo(0, end ? document.documentElement.scrollHeight : 0), end);
      await page.waitForTimeout(60);
      const bad = await page.evaluate(() => {
        const at = (e) => e.getBoundingClientRect(),
          bar = document.querySelector(".hd-savebar"),
          line = document.createRange(),
          words = (line.selectNodeContents(bar.querySelector(".hd-grow")), at(line)),
          out = document.querySelector(".hd-bottom") ? [] : ["no menu at the foot"];
        for (const b of bar.querySelectorAll("button")) {
          const r = at(b);
          for (const y of [r.top + 3, r.bottom - 3])
            if (!b.contains(document.elementFromPoint(r.left + r.width / 2, y))) out.push(`${b.textContent}: covered`);
          if (r.left < words.right - 1 && r.right > words.left + 1 && r.top < words.bottom && r.bottom > words.top)
            out.push(`${b.textContent}: on the words`);
        }
        return out;
      });
      say(
        `[${lang} ${theme} ${width}] the bar for saving stands above the menu at the foot, ${end ? "end" : "top"} of the page`,
        !bad.length,
        bad.join(", "),
      );
    }
    await page.screenshot({ path: join(out, `use-savebar-${lang}-${theme}-${width}.png`) });
  }
  // The rules one by one, on a window of three buttons that lie on one spot, one after the other.
  const spot = async (kind, swap, attrs = "") => {
    await go("overlays");
    await page.evaluate(
      ([kind, swap, attrs]) => {
        window.pressed = [];
        const root = document.querySelector(".hd-root"),
          make = (n) => {
            const box = document.createElement("div");
            box.innerHTML = `<div class="${kind}" ${attrs} style="position:fixed;inset:auto;margin:0;translate:none;transform:none;animation:none;left:100px;top:300px;width:120px;height:60px;z-index:900;pointer-events:auto"><button type="button" style="width:100%;height:100%">${n}</button></div>`;
            const el = box.firstElementChild;
            el.addEventListener(swap === "down" ? "pointerdown" : "click", () => {
              window.pressed.push(n);
              if (n === 3) return;
              if (swap === "button") return el.replaceChildren(...make(n + 1).childNodes);
              el.remove();
              root.append(make(n + 1));
            });
            return el;
          };
        root.append(make(1));
        // What is under it, for a window that goes while the finger is down.
        const page = document.createElement("button");
        page.style.cssText = "position:fixed;inset:0;z-index:890;opacity:.1";
        page.addEventListener("click", () => window.pressed.push("page"));
        root.append(page);
      },
      [kind, swap, attrs],
    );
  };
  const twiceOn = async (gap = 80) => {
    await begins();
    await press(160, 330);
    await page.waitForTimeout(gap);
    await press(162, 331, 2);
    await page.waitForTimeout(80);
    return page.evaluate(() => window.pressed);
  };
  await spot("hd-panel", "click");
  const next = await twiceOn();
  say(`${who} "next" in a side panel that is drawn anew counts each time`, next.length > 1, `${next}`);
  for (const kind of ["hd-dialog", "hd-savebar", "hd-bulk"]) {
    const other = await inTime(async () => {
      await spot(kind, "click");
      return twiceOn();
    });
    say(`${who} another ${kind} in the same place takes nothing`, `${other}` === "1", `${other}`);
  }
  // A row with a press and a double press of its own: the first opens a panel over the spot, the second opens something else.
  for (const kind of ["hd-panel", "hd-dialog"]) {
    const both = await inTime(async () => {
      await go("overlays");
      await page.evaluate((kind) => {
        window.pressed = [];
        const root = document.querySelector(".hd-root"),
          row = document.createElement("div");
        row.style.cssText = "position:fixed;left:100px;top:300px;width:120px;height:60px;z-index:890;background:#888";
        row.addEventListener("dblclick", () => window.pressed.push("twice"));
        row.addEventListener("click", () => {
          window.pressed.push("once");
          const over = document.createElement("div");
          over.className = kind;
          over.style.cssText =
            "position:fixed;inset:auto;margin:0;translate:none;transform:none;animation:none;left:100px;top:300px;width:120px;height:60px;z-index:900;pointer-events:auto";
          over.innerHTML = '<button type="button" style="width:100%;height:100%">delete</button>';
          over.addEventListener("click", () => window.pressed.push("delete"));
          over.addEventListener("dblclick", () => window.pressed.push("delete twice"));
          root.append(over);
        });
        root.append(row);
      }, kind);
      return `${await twiceOn()}`;
    });
    const want = kind === "hd-panel" ? "once,twice" : "once";
    say(
      `${who} a row keeps its own double press when the first opens a ${kind.slice(3)}, and the ${kind.slice(3)} gets nothing: ${want}`,
      both === want,
      both,
    );
  }
  // The panel came late, after the browser told the double press by itself: a third press makes no second one of it. And a row that the first press draws anew still has its double press.
  for (const [name, late] of [
    ["a panel that comes late", 180],
    ["a row drawn anew", 0],
  ]) {
    const times = await inTime(async () => {
      await go("overlays");
      await page.evaluate((late) => {
        window.pressed = [];
        const root = document.querySelector(".hd-root"),
          row = document.createElement("div");
        row.style.cssText = "position:fixed;left:100px;top:300px;width:120px;height:60px;z-index:890;background:#888";
        row.innerHTML = '<span style="display:block;height:100%">row</span>';
        row.addEventListener("dblclick", () => window.pressed.push("twice"));
        row.addEventListener("click", () => {
          if (!late) row.innerHTML = '<b style="display:block;height:100%">row</b>';
          if (root.querySelector("#late")) return;
          const over = document.createElement("div");
          over.id = "late";
          over.className = "hd-panel";
          over.style.cssText = "position:fixed;inset:auto;left:100px;top:300px;width:120px;height:60px;z-index:900";
          setTimeout(() => root.append(over), late);
          if (!late) root.append(over);
        });
        root.append(row);
      }, late);
      await begins();
      for (let i = 0; i < 3; i++) {
        await press(160, 330, i + 1);
        await page.waitForTimeout(90);
      }
      return page.evaluate(() => window.pressed.length);
    });
    say(`${who} ${name}: one double press, not two`, times === 1, `${times}`);
  }
  const second = await inTime(async () => {
    await spot("hd-dialog", "button", 'role="alertdialog"');
    return twiceOn(420);
  });
  say(`${who} a second question in the window of the first is not answered`, `${second}` === "1", `${second}`);
  // A small window that opens beside the finger, not under it: its first line is wanted, and may be pressed at once.
  await spot("hd-float", "click");
  await page.evaluate(() => {
    const menu = document.querySelector(".hd-float[style]"),
      page = [...document.querySelectorAll(".hd-root > button")].at(-1);
    menu.remove();
    menu.style.top = "340px";
    page.addEventListener("click", () => document.querySelector(".hd-root").append(menu), { once: true });
  });
  await press(160, 330);
  await page.waitForTimeout(80);
  await press(160, 350);
  const line = await page.evaluate(() => window.pressed);
  say(`${who} a line of a menu that opened beside the finger can be pressed at once`, line[1] === 1, `${line}`);
  // Someone who presses on and on is not kept out for good.
  await spot("hd-dialog", "click");
  await page.evaluate(() => {
    const el = document.querySelector(".hd-dialog[style]");
    el.addEventListener("click", (e) => (e.stopImmediatePropagation(), el.remove()), { capture: true });
  });
  for (let i = 0; i < 7; i++) {
    await press(160, 330);
    await page.waitForTimeout(250);
  }
  const on = await page.evaluate(() => window.pressed.length);
  say(`${who} a row of presses counts again after a second`, on > 0 && on < 6, `${on} of 6`);
  if (!phone) {
    await spot("hd-dialog", "click");
    // Held for long, the first press is still followed by the second.
    await page.mouse.move(160, 330);
    await page.mouse.down();
    await page.waitForTimeout(900);
    await page.mouse.up();
    await page.waitForTimeout(150);
    await page.mouse.click(160, 330);
    const long = await page.evaluate(() => window.pressed);
    say(`${who} after a long press the second one is kept too`, `${long}` === "1", `${long}`);
    await spot("hd-dialog", "click");
    await page.evaluate(() => {
      const el = document.querySelector(".hd-dialog[style]");
      el.addEventListener("pointerdown", () => (el.style.display = "none") && el.remove(), { once: true });
      window.pressed = [];
    });
    await page.mouse.move(160, 330);
    await page.mouse.down();
    await page.evaluate(() => {
      const page = [...document.querySelectorAll(".hd-root > button")].at(-1);
      page.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 }));
    });
    const slipped = await page.evaluate(() => window.pressed);
    await page.mouse.up();
    say(`${who} a window that goes while the button is down lets nothing through`, !slipped.length, `${slipped}`);
    // The menu of a right press opens at the pointer.
    await spot("hd-float", "click");
    await page.evaluate(() => {
      const menu = document.querySelector(".hd-float[style]"),
        page = [...document.querySelectorAll(".hd-root > button")].at(-1);
      menu.remove();
      page.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        document.querySelector(".hd-root").append(menu);
      });
    });
    await page.mouse.click(160, 330, { button: "right" });
    await page.waitForTimeout(150);
    await page.mouse.click(162, 331);
    const picked = await page.evaluate(() => window.pressed);
    say(`${who} a line of a right-click menu can be pressed at once`, picked[0] === 1, `${picked}`);
  }
  await context.close();
};
/** Figures that can be read wrong: a total that is not shown, a cell that shows through another, rows that are not on the paper. And what stands above the menu at the foot when its names are long. */
const tables = async ([lang, theme, width]) => {
  const L = (en, ar) => (lang === "ar" ? ar : en),
    who = `[${lang} ${theme} ${width}] tables,`,
    phone = width < 600;
  const context = await browser.newContext({
    viewport: { width, height: phone ? 844 : 768 },
    hasTouch: phone,
    isMobile: phone,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  page.setDefaultTimeout(4000);
  const go = async (p) => {
      await page.goto("about:blank");
      await page.goto(`${base}?bare&theme=${theme}&lang=${lang}#/${p}`);
      await page.evaluate(() => document.fonts.ready);
    },
    shot = (name) => page.screenshot({ path: join(out, `use-${name}-${lang}-${theme}-${width}.png`) });
  await go("table");
  const label = L("Orders by product", "الأوامر حسب المنتج");
  if (phone) {
    const cards = page.getByRole("list", { name: label });
    await cards.scrollIntoViewIfNeeded();
    const seen = await cards.evaluate((ul) => {
      // A code without a space, as many are.
      ul.querySelector("li:not(:first-child) dd").textContent = "LONG_CODE_WITHOUT_ANY_SPACE_0123456789_0123456789";
      const wrap = ul.closest(".hd-table-wrap"),
        at = (e) => e.getBoundingClientRect(),
        figures = (e) => [...e.querySelectorAll("dd")].map((d) => d.textContent.trim()),
        total = wrap.querySelector(".hd-cards-total");
      return {
        wide: ul.scrollWidth - ul.clientWidth,
        scrolls: ul.scrollHeight > ul.clientHeight + 100,
        foot: at(wrap.querySelector(".hd-table-foot")).bottom <= at(wrap).bottom + 1,
        list: ul.clientHeight,
        total: total ? figures(total) : [],
        groups: [...ul.children].filter((li) => li.querySelector("[aria-expanded]") && figures(li).length === 6).length,
      };
    });
    const over = await cards.evaluate((ul) => {
      // Words that do not break by themselves, beside a figure.
      const [one, two] = ul.querySelector("li:not(:first-child) dl").querySelectorAll("dd");
      one.innerHTML = '<span class="hd-status">Waiting for the supplier of the material</span>';
      return one.firstChild.getBoundingClientRect().width - one.clientWidth + (two ? 0 : 999);
    });
    say(`${who} a long state does not lie over the figure beside it`, over <= 1, `${over} px`);
    say(`${who} a long word stays in its card`, seen.wide <= 0, `${seen.wide} px too wide`);
    say(
      `${who} the cards scroll in their frame, with the foot in view`,
      seen.scrolls && seen.foot && seen.list > 150,
      JSON.stringify(seen),
    );
    // The same figures as the table has on a wide screen, reckoned here from the list itself.
    const orders = Array.from({ length: 240 }, (_, i) => ({ qty: 10 + ((i * 7) % 90), i })),
      cut = orders.reduce((n, o) => n + o.qty - (o.i % 4), 0),
      weld = orders.reduce((n, o) => n + Math.max(0, o.qty - (o.i % 6) * 2), 0),
      due = [cut, weld, cut, weld, cut, weld].map((n) => n.toLocaleString("en"));
    say(`${who} the cards show the totals`, `${seen.total}` === `${due}`, `${seen.total} for ${due}`);
    say(`${who} each group of cards shows its totals`, seen.groups === 30, `${seen.groups} of 30`);
    await shot("cards");
    // What stands under a row opens in its card, with its own look and in its own width.
    const card = page
      .getByRole("list", { name: L("Orders in pages", "الأوامر بصفحات"), exact: true })
      .getByRole("listitem")
      .first();
    await card.locator(".hd-card-head button").tap();
    const more = await card.evaluate((li) => {
      const m = li.querySelector(".hd-card-more"),
        b = li.querySelector(".hd-card-head button").getBoundingClientRect(),
        facts = m?.querySelector("dl"),
        like = document.createElement("div");
      if (!m) return { there: false };
      // The same facts outside of a card.
      like.append(facts.cloneNode(true));
      document.querySelector(".hd-root").append(like);
      const look = (e) =>
        ["fontSize", "display", "gridTemplateColumns", "gap", "marginTop"].map((k) => getComputedStyle(e)[k]);
      like.style.cssText = `inline-size:${facts.offsetWidth}px;font-size:${getComputedStyle(m).fontSize}`;
      const same = `${look(facts)}` === `${look(like.firstChild)}`;
      like.remove();
      // Something wide scrolls inside of the details, and widens neither the card nor the page.
      const box = document.createElement("div");
      box.style.cssText = "inline-size:700px;block-size:10px";
      m.append(box);
      const wide = Math.max(li.offsetWidth, document.documentElement.scrollWidth) - innerWidth,
        inside = m.scrollWidth > m.clientWidth + 100;
      box.remove();
      return { there: true, same, wide, inside, press: Math.min(b.width, b.height) };
    });
    say(
      `${who} a card opens what stands under its row`,
      more.there && more.same && more.wide <= 0 && more.inside && more.press >= 44,
      JSON.stringify(more),
    );
    await shot("card-open");
    // The phone is turned with words typed there: they stay, and so does the place for the next ones.
    await card.evaluate((li) => {
      const field = document.createElement("textarea");
      field.className = "typed";
      li.querySelector(".hd-card-more").append(field);
    });
    const typed = page.locator(".typed");
    await typed.fill("not saved yet");
    const turned = [];
    for (const size of [
      { width: 844, height: 390 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(size);
      await page.waitForTimeout(150);
      turned.push(
        (await typed.count()) === 1 &&
          (await typed.inputValue()) === "not saved yet" &&
          (await typed.evaluate(
            (e) => e === document.activeElement && document.documentElement.scrollWidth <= innerWidth,
          )),
      );
      if (size.width > 600) await shot("card-turned");
    }
    say(`${who} what is typed in a card stays when the phone is turned`, turned.every(Boolean), `${turned}`);
    // Long names in the menu at the foot take two lines or more.
    await go("demo/quality/inspection");
    await page.evaluate(() => {
      for (const s of document.querySelectorAll(".hd-bottom a span"))
        s.textContent = "Materials that wait for an answer from the supplier and from the buyer";
    });
    await page.waitForTimeout(100);
    const bar = await page.evaluate(() => {
      const top = document.querySelector(".hd-bottom").getBoundingClientRect(),
        save = document.querySelector(".hd-savebar").getBoundingClientRect();
      return { menu: top.height, over: Math.round(save.bottom - top.top) };
    });
    say(
      `${who} the bar for saving stands above a menu with long names`,
      bar.menu > 60 && bar.over <= 0,
      JSON.stringify(bar),
    );
    await shot("long-menu");
    await page.emulateMedia({ media: "print" });
    const paper = await page.evaluate(() => {
      const bar = document.querySelector(".hd-savebar"),
        at = (e) => e.getBoundingClientRect().height;
      return { words: at(bar.querySelector(".hd-grow")), buttons: [...bar.querySelectorAll("button")].map(at) };
    });
    await page.emulateMedia({ media: null });
    say(
      `${who} on paper the bar for saving is its words alone`,
      paper.words > 0 && !paper.buttons.some((h) => h),
      JSON.stringify(paper),
    );
    // With Tab, a field does not come to stand behind the bar.
    const hidden = [];
    await page.evaluate(() => {
      const box = document.createElement("div");
      box.innerHTML = '<input class="hd-input" style="display:block;margin-block:9px">'.repeat(40);
      document.querySelector(".hd-savebar").before(box);
      scrollTo(0, 0);
      box.firstElementChild.focus();
    });
    for (let i = 0; i < 39; i++) {
      await page.keyboard.press("Tab");
      const bad = await page.evaluate(() => {
        const el = document.activeElement,
          r = el.getBoundingClientRect(),
          top = document.querySelector(".hd-savebar").getBoundingClientRect().top;
        return !el.closest(".hd-main") || el.closest(".hd-savebar") || r.bottom <= top + 1
          ? null
          : `field ${[...el.parentElement.children].indexOf(el) + 1}`;
      });
      if (bad) hidden.push(bad);
    }
    say(`${who} what has the focus is not behind the bar for saving`, !hidden.length, hidden.join(", "));
  } else {
    const wrap = page.locator(".hd-table-wrap", { has: page.getByRole("grid", { name: label }) }).last(),
      table = (await wrap.count()) ? wrap : page.locator(".hd-table-wrap").nth(1);
    await table.scrollIntoViewIfNeeded();
    const through = await table.evaluate(async (el) => {
      const s = el.querySelector(".hd-scroll");
      // Narrow, so that figures come to lie where the ticks were.
      el.style.maxInlineSize = "480px";
      s.scrollLeft = (getComputedStyle(s).direction === "rtl" ? -1 : 1) * 260;
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const out = [s.scrollLeft === 0 ? "did not scroll" : ""].filter(Boolean);
      for (const row of el.querySelectorAll("thead tr,tbody tr[data-row],tfoot tr")) {
        const lead = row.firstElementChild,
          r = lead.getBoundingClientRect(),
          box = s.getBoundingClientRect(),
          rtl = getComputedStyle(s).direction === "rtl",
          x = rtl ? box.right - 20 : box.left + 20,
          y = r.top + r.height / 2;
        if (y < box.top || y > box.bottom - 4 || y > innerHeight - 4 || y < 0) continue;
        const hit = document.elementFromPoint(x, y)?.closest("td,th");
        if (hit?.parentElement === row && hit !== lead) out.push(`${row.parentElement.tagName}: ${hit.textContent}`);
        const clear = getComputedStyle(lead).backgroundColor;
        if (/, 0\)|transparent/.test(clear)) out.push(`${row.parentElement.tagName}: no ground`);
      }
      return out;
    });
    // The ring of what has the focus, in a list whose edge cuts what goes over it.
    await go("demo/business/approvals");
    await page.locator(".hd-queue button").first().focus();
    await page.keyboard.press("Tab");
    const ring = await page.evaluate(() => {
      const s = getComputedStyle(document.activeElement);
      return document.activeElement.closest(".hd-queue")
        ? parseFloat(s.outlineOffset) + parseFloat(s.outlineWidth)
        : 99;
    });
    say(`${who} the ring in a list of requests is whole`, ring <= 0, `${ring} px over the edge`);
    // Who presses beside a menu is done with it: its button does not take the focus.
    await go("buttons");
    await page
      .getByRole("button", { name: L("Actions", "إجراءات"), exact: true })
      .first()
      .click();
    await page.getByRole("menuitem").first().waitFor();
    await page.mouse.click(width - 8, 760);
    await page.waitForTimeout(200);
    const on = await page.evaluate(() => document.activeElement.tagName);
    say(`${who} a press beside a menu leaves the focus alone`, on !== "BUTTON", on);
    say(`${who} nothing shows through before a pinned column`, !through.length, through.slice(0, 5).join(" | "));
    await shot("pinned");
    // A long head: whole on two lines, and past that dots that can be seen. The lines of the figures end where the figures do.
    await go("table");
    const long = page.getByRole("region", { name: L("Orders with long heads", "أوامر برؤوس طويلة") });
    const heads = await long.evaluate(
      (box, narrow) => {
        const all = [...box.querySelectorAll(".hd-th .hd-clip")],
          at = (e) => {
            const r = document.createRange();
            r.selectNodeContents(e);
            return r.getBoundingClientRect();
          },
          rtl = getComputedStyle(box).direction === "rtl",
          end = (r) => (rtl ? r.left : r.right),
          one = parseFloat(getComputedStyle(all[0]).lineHeight),
          // A number's head of two words, in a column too narrow for both.
          figures = all[2],
          cell = box.querySelectorAll("tbody tr td")[1];
        box.querySelectorAll("col")[2].style.width = narrow;
        const two = {
          lines: Math.round(figures.clientHeight / one),
          cut: figures.scrollHeight > figures.clientHeight + 1 || figures.scrollWidth > figures.clientWidth + 1,
          off: Math.abs(end(at(figures)) - end(at(cell))),
        };
        figures.textContent = "one two three four five six seven eight nine ten eleven twelve";
        return { ...two, most: Math.round(figures.clientHeight / one), title: figures.closest("[title]")?.title ?? "" };
        // The Arabic words are shorter, and since the button takes no room from them 76 pixels hold both on one line.
      },
      L("76px", "62px"),
    );
    say(
      `${who} a long head is whole on two lines, over its figures, and never takes three`,
      heads.lines === 2 && !heads.cut && heads.off < 2 && heads.most === 2 && heads.title.length > 5,
      JSON.stringify(heads),
    );
    await shot("heads");
  }
  await context.close();
};
/** A saved view of a page with filters of its own: the tab and the search come back with it. */
const savedView = async ([lang, theme, width]) => {
  const L = (en, ar) => (lang === "ar" ? ar : en),
    who = `[${lang} ${theme} ${width}] a saved view,`,
    phone = width < 600,
    context = await browser.newContext({ viewport: { width, height: 800 }, hasTouch: phone, isMobile: phone }),
    page = await context.newPage();
  page.setDefaultTimeout(4000);
  await page.goto(`${base}?bare&theme=${theme}&lang=${lang}#/demo/planning/materials`);
  const search = page.getByRole("searchbox", { name: L("Search materials", "بحث في المواد") }),
    tab = (en, ar) => page.getByRole("tab", { name: new RegExp(L(en, ar)) }),
    rows = () => page.locator("tr[data-row]").count(),
    views = page.getByRole("button", { name: L("Views", "العروض المحفوظة"), exact: true });
  await tab("Short", "ناقص").click();
  await search.fill("MAT-0");
  await page.waitForTimeout(100);
  const was = await rows();
  await views.click();
  const cut = () =>
    page.getByRole("dialog").evaluate((box) => {
      const { left, right } = box.getBoundingClientRect();
      return [...box.querySelectorAll("button,input")]
        .map((e) => [e, e.getBoundingClientRect()])
        .filter(([, r]) => r.left < left || r.right > right)
        .map(([e]) => e.getAttribute("aria-label") ?? e.textContent)
        .join();
    });
  const first = await cut();
  await page.getByRole("dialog").getByRole("textbox").fill("Mine");
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Mine", exact: true }).waitFor();
  const kept = await cut();
  say(`${who} is saved, picked and deleted by buttons that are whole`, !first && !kept, `${first} | ${kept}`);
  await page.keyboard.press("Escape");
  await tab("All materials", "كل المواد").click();
  await search.fill("");
  await page.waitForTimeout(100);
  const all = await rows();
  // As it is after the page was opened anew, too.
  await page.reload();
  await views.click();
  await page.getByRole("button", { name: "Mine", exact: true }).click();
  await page.waitForTimeout(150);
  const now = [await rows(), await search.inputValue(), await tab("Short", "ناقص").getAttribute("aria-selected")];
  say(
    `${who} brings the page's tab and search back`,
    was > 0 && was < all && `${now}` === `${[was, "MAT-0", "true"]}`,
    `${was} of ${all}, then ${now}`,
  );
  await context.close();
};
/** A long list on paper: only the rows in view were there, with the total of all of them under the last. */
/** Keys, rows of many heights, a finger on a head's edge, the table over the whole window, and a phone that is turned. */
const wholeTable = async ([lang, theme, width]) => {
  const L = (en, ar) => (lang === "ar" ? ar : en),
    who = `[${lang} ${theme} ${width}] whole table,`,
    phone = width < 600,
    full = L("Full screen", "ملء الشاشة"),
    back = L("Back to the page", "الرجوع إلى الصفحة");
  const context = await browser.newContext({
    viewport: { width, height: phone ? 844 : 768 },
    hasTouch: phone,
    isMobile: phone,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  page.setDefaultTimeout(4000);
  const go = async (p, css = "") => {
    await page.goto("about:blank");
    await page.goto(`${base}?bare&theme=${theme}&lang=${lang}#/${p}`);
    await page.evaluate(() => document.fonts.ready);
    if (css) await page.addStyleTag({ content: css });
  };
  /** The table that holds an element: its place, what covers it, and the first row in view. */
  const see = (table) =>
    table.evaluate((w) => {
      const r = w.getBoundingClientRect(),
        box = w.querySelector(".hd-scroll,.hd-cards"),
        from =
          w.querySelector("thead>tr:last-child>*")?.getBoundingClientRect().bottom ?? box.getBoundingClientRect().top,
        first = [...w.querySelectorAll("tbody>[data-row],.hd-cards>li")].find(
          (e) => e.getBoundingClientRect().bottom > from + 2,
        );
      return {
        window: r.left === 0 && r.top === 0 && r.right === innerWidth && r.bottom === innerHeight,
        clear: [
          [r.left + 2, r.top + 2],
          [r.right - 2, r.top + 2],
          [r.left + 2, r.bottom - 2],
          [r.right - 2, r.bottom - 2],
        ].every(([x, y]) => w.contains(document.elementFromPoint(x, y))),
        first: first?.querySelector("th,.hd-grow")?.textContent,
        sort: w.querySelector("[aria-sort=ascending],[aria-sort=descending]")?.textContent ?? "",
        foot: w.querySelector(".hd-table-foot .hd-end")?.textContent,
        page: Math.round(scrollY),
        reach: document.querySelectorAll("[inert]").length,
      };
    });
  await go("demo/planning/materials");
  const materials = page.locator(".hd-table-wrap");
  if (!phone) {
    // Rows of two lines under heads and, in the other table, over totals.
    const hidden = async (table, times) => {
      await table.locator("tbody tr[data-row] td").nth(4).focus();
      const bad = [];
      for (const key of ["ArrowDown", "ArrowUp"])
        for (let i = 0; i < times; i++) {
          await page.keyboard.press(key);
          const at = await table.evaluate((w) => {
            const row = document.activeElement?.closest("tbody>[data-row]"),
              box = w.querySelector(".hd-scroll"),
              r = row?.getBoundingClientRect(),
              top = Math.max(...[...w.querySelectorAll("thead tr>*")].map((e) => e.getBoundingClientRect().bottom)),
              end =
                w.querySelector("tfoot td")?.getBoundingClientRect().top ??
                box.getBoundingClientRect().top + box.clientHeight;
            return !row ? "lost" : r.top < top - 1 ? "under the heads" : r.bottom > end + 1 ? "behind the foot" : "";
          });
          if (at) bad.push(`${key} ${i}: ${at}`);
          if (at === "lost") return bad;
        }
      return bad;
    };
    const one = await hidden(materials, 40);
    say(`${who} the arrow keys keep the row in sight, on rows of two lines`, !one.length, `${one.slice(0, 3)}`);
    await go("table", ".hd-table tbody tr[data-row][data-index$='3']>*{block-size:110px!important}");
    const orders = page.locator(".hd-table-wrap").first();
    const two = await hidden(orders, 40);
    say(`${who} the arrow keys keep the row, on rows of many heights over totals`, !two.length, `${two.slice(0, 3)}`);
    await go("demo/planning/materials");
    const long = [];
    for (let i = 0; i < 12; i++) {
      long.push(await materials.locator(".hd-scroll").evaluate((e) => e.scrollHeight));
      await materials.locator(".hd-scroll").evaluate((e) => (e.scrollTop += 400));
      await page.waitForTimeout(30);
    }
    const drift = Math.max(...long) - Math.min(...long);
    say(`${who} a long list keeps its length while it scrolls`, drift <= 60, `${drift} px`);
  }
  // Over the whole window and back.
  await go("demo/planning/materials");
  await materials.locator(".hd-th-sort").nth(1).click();
  await materials.locator(".hd-scroll").evaluate((e) => (e.scrollTop = 1500));
  await page.waitForTimeout(100);
  const was = await see(materials);
  await page.getByRole("button", { name: full }).click();
  const now = await see(materials);
  say(
    `${who} it fills the window, over all of the page`,
    now.window && now.clear && now.reach > 0,
    JSON.stringify(now),
  );
  const kept = (a, b) => a.first === b.first && a.sort === b.sort && a.foot === b.foot && a.page === b.page;
  say(`${who} the row, the order and the count stay`, kept(was, now), JSON.stringify([was, now]));
  await page.screenshot({ path: join(out, `use-whole-table-${lang}-${theme}-${width}.png`) });
  await page.getByRole("button", { name: L("Columns", "الأعمدة") }).click();
  const menu = await page.locator(".hd-columns").evaluate((m) => {
    const r = m.getBoundingClientRect();
    return m.contains(document.elementFromPoint(r.left + r.width / 2, r.top + 12));
  });
  await page.keyboard.press("Escape");
  await page.locator(".hd-columns").waitFor({ state: "detached" });
  say(`${who} its menus open over it, and Escape closes only them`, menu && (await see(materials)).window);
  await materials.locator("tbody .hd-open").nth(16).click();
  const panel = await page.locator(".hd-panel").evaluate((e) => {
    const r = e.getBoundingClientRect(),
      t = document.querySelector(".hd-table-wrap").getBoundingClientRect();
    return {
      over: e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)),
      tall: r.top === 0 && r.bottom === innerHeight,
      beside: innerWidth <= 900 || r.right <= t.left || t.right <= r.left,
      focus: e.contains(document.activeElement),
    };
  });
  say(`${who} the side panel of a row stands beside it`, Object.values(panel).every(Boolean), JSON.stringify(panel));
  await page.keyboard.press("Escape");
  await page.locator(".hd-panel").waitFor({ state: "detached" });
  // The row that was open comes back in view within a few frames.
  await page.waitForTimeout(200);
  const still = await see(materials);
  await page.keyboard.press("Escape");
  const home = await see(materials);
  say(
    `${who} Escape closes the panel, then goes back to the same place`,
    still.window && !home.window && home.reach === 0 && kept(still, home),
    JSON.stringify([still, home]),
  );
  // A list as long as its page: the page stands where it stood.
  await go("table");
  const pages = page
    .locator(".hd-table-wrap")
    .filter({ has: page.locator('[aria-label="Orders in pages"],[aria-label="الأوامر بصفحات"]') })
    .first();
  await pages.getByRole("button", { name: full }).scrollIntoViewIfNeeded();
  const before = await see(pages);
  await pages.getByRole("button", { name: full }).click();
  const inside = await see(pages);
  await pages.getByRole("button", { name: back }).click();
  const after = await see(pages);
  say(
    `${who} the page under a short list does not move`,
    inside.window && inside.page === before.page && kept(before, after),
    JSON.stringify([before, inside, after]),
  );
  if (phone) {
    // A finger that begins on the edge of a head scrolls, and one that rests there first makes the column wider.
    const orders = page.locator(".hd-table-wrap").first(),
      cdp = await context.newCDPSession(page);
    await orders.scrollIntoViewIfNeeded();
    const size = () =>
      orders.evaluate((w) => [
        w.querySelector("table").offsetWidth,
        Math.abs(w.querySelector(".hd-scroll").scrollLeft),
      ]);
    const swipe = async (by, rest) => {
      const g = await orders.locator(".hd-grip").first().boundingBox(),
        x = g.x + g.width / 2,
        y = g.y + g.height / 2,
        send = (type, dx) =>
          cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: x + dx, y }] });
      await send("touchStart", 0);
      if (rest) await page.waitForTimeout(rest);
      for (let i = 1; i <= 8; i++) {
        await send("touchMove", (by * i) / 8);
        await page.waitForTimeout(16);
      }
      await send("touchEnd");
      await page.waitForTimeout(150);
      return size();
    };
    const f = lang === "ar" ? -1 : 1,
      [w0] = await size(),
      [w1, x1] = await swipe(-60 * f, 0),
      [w2] = await swipe(40 * f, 500);
    say(`${who} a swipe from a head's edge scrolls the table`, w1 === w0 && x1 > 10, `${w0} ${w1} ${x1}`);
    say(`${who} the edge held first makes the column wider`, w2 > w1 + 20, `${w1} ${w2}`);
    // The last open row is closed after the phone was turned: the cards become a table, and the row stays with the person.
    await pages.locator(".hd-cards>li").nth(3).locator("button").first().click();
    await page.setViewportSize({ width: 844, height: 390 });
    await pages.locator(".hd-cards>li").nth(3).locator("button").first().click();
    await pages.locator("table").waitFor();
    const at = await page.evaluate(() => {
      const a = document.activeElement,
        r = a.getBoundingClientRect();
      return { row: a.closest("tr")?.querySelector("th")?.textContent, seen: r.top >= 0 && r.bottom <= innerHeight };
    });
    say(
      `${who} a row closed after turning stays in view with the focus`,
      at.row === "WO-1003" && at.seen,
      JSON.stringify(at),
    );
    await page.setViewportSize({ width, height: 844 });
    // The message and the side menu of the page.
    await go("overlays");
    await page.getByRole("button", { name: L("Save and show a message", "حفظ وإظهار رسالة") }).click();
    await page.locator(".hd-toast").waitFor();
    await page
      .locator(".hd-smallbar button")
      .first()
      .evaluate((b) => b.click());
    await page.locator(".hd-drawer-menu").waitFor();
    await page.waitForTimeout(300);
    const over = await page.evaluate(() => {
      const t = document.querySelector(".hd-toast").getBoundingClientRect(),
        m = document.querySelector(".hd-drawer-menu").getBoundingClientRect();
      return { t: [t.top, t.bottom], m: [m.top, m.bottom], clear: m.bottom <= t.top && t.bottom <= innerHeight };
    });
    say(`${who} a message lies over no line of the side menu`, over.clear, JSON.stringify(over));
  }
  // The words of a point stay in the block of their chart, at both of its ends.
  await go("chart");
  const outside = [];
  for (const chart of await page.locator(".hd-chart:has(.hd-hit)").all())
    for (const hit of [chart.locator(".hd-hit").first(), chart.locator(".hd-hit").last()]) {
      await hit.focus();
      const past = await chart.evaluate((c) => {
        const b = c.getBoundingClientRect(),
          tip = c.querySelector(".hd-plot-tip").getBoundingClientRect();
        return Math.round(Math.max(b.left - tip.left, tip.right - b.right));
      });
      if (past > 0) outside.push(past);
    }
  say(`${who} the words of a point stay in their chart`, !outside.length, `${outside} px outside`);
  await page.emulateMedia({ media: "print" });
  const ink = await page
    .locator(".hd-legend i")
    .first()
    .evaluate((e) => getComputedStyle(e).printColorAdjust);
  say(`${who} the marks of a chart's key are printed`, ink === "exact", ink);
  await context.close();
};
// A row turns out higher in the same breath in which the list is moved far: it stays where it was moved to.
const movedFar = async ([lang, theme]) => {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: "reduce" }),
    page = await context.newPage();
  await page.goto(`${base}?bare&theme=${theme}&lang=${lang}#/table`);
  await page.locator(".hd-table tbody tr[data-row]").first().waitFor();
  const at = await page.evaluate(async () => {
    const box = document.querySelector(".hd-table").closest(".hd-scroll"),
      wait = (ms) => new Promise((r) => setTimeout(r, ms));
    box.scrollTop = 20000;
    await wait(500);
    const row = box.querySelector("tr[data-row]"),
      over = row.getBoundingClientRect().bottom < box.getBoundingClientRect().top;
    await new Promise((r) => requestAnimationFrame(r));
    row.querySelector("td").style.height = `${row.offsetHeight + 24}px`;
    box.scrollTop = 90000;
    await wait(500);
    return { over, top: Math.round(box.scrollTop) };
  });
  say(
    `[${lang} ${theme}] a list that was moved far is not thrown back by a row that grew`,
    at.over && Math.abs(at.top - 90000) < 200,
    JSON.stringify(at),
  );
  await context.close();
};
// Paper is light: what was drawn on a dark screen is not printed in pale letters, in Hadi's own colours and in a look.
const fromTheDark = async ([lang, look]) => {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: "reduce" }),
    page = await context.newPage(),
    who = `[${lang} ${look || "hadi"}] printed from the dark,`;
  page.setDefaultTimeout(8000);
  const open = async (theme) => {
      await page.goto(`${base}?bare&theme=${theme}&lang=${lang}${look && `&look=${look}`}#/demo/planning/materials`);
      await page.locator(".hd-table tbody tr[data-key]").first().waitFor();
      await page.evaluate(() => {
        const see = () => {
          const root = document.querySelector(".hd-root");
          return [root, ...root.querySelectorAll(".hd-status,.hd-table tbody td,.hd-table thead th,.hd-tabs button")]
            .slice(0, 80)
            .map((e) => ((c) => [c.color, c.backgroundColor, c.borderBottomColor, c.colorScheme])(getComputedStyle(e)))
            .concat([[root.dataset.theme]])
            .join(" | ");
        };
        window.see = see;
        // After the listeners of the page, as the browser takes the picture for paper.
        addEventListener("beforeprint", () => (window.paper = see()));
      });
    },
    print = async () => {
      // The browser's own print, which says before and after by itself.
      await page.pdf();
      return page.evaluate(() => window.paper);
    };
  await open("light");
  const light = await print();
  await open("dark");
  const before = await page.evaluate(() => window.see()),
    dark = await print();
  say(`${who} every colour is that of the light`, !!light && dark === light && before !== light, dark.slice(0, 300));
  const back = await comes(() => page.evaluate((was) => window.see() === was, before));
  say(`${who} the screen is dark again after it`, back, "");
  await context.close();
};
const onPaper = async ([lang, theme, width]) => {
  const context = await browser.newContext({ viewport: { width, height: 768 }, reducedMotion: "reduce" }),
    page = await context.newPage(),
    who = `[${lang} ${theme} ${width}] on paper,`;
  page.setDefaultTimeout(8000);
  await page.goto(`${base}?bare&theme=${theme}&lang=${lang}#/table`);
  await page.evaluate(() => document.fonts.ready);
  // The second table of the page: 240 orders under 30 products, ten of them closed. 160 rows and 30 heads of groups.
  const look = () =>
      page.evaluate(() => {
        const at = (e) => e.getBoundingClientRect(),
          t = document.querySelectorAll(".hd-table-wrap")[1],
          is = (q) => getComputedStyle(t.querySelector(q)).display,
          all = [...document.querySelectorAll(".hd-table-wrap")];
        return {
          rows: t.querySelectorAll("tr[data-row]").length,
          foot: is("tfoot"),
          head: is("thead .hd-th-sort"),
          // One list must not lie over the next.
          over: all.some((w, i) => i && at(all[i - 1].querySelector(".hd-table") ?? all[i - 1]).bottom > at(w).top + 1),
        };
      }),
    tell = (name) => page.evaluate((n) => void window.dispatchEvent(new Event(n)), name),
    print = async (seen) => {
      await page.emulateMedia({ media: "print" });
      await tell("beforeprint");
      const is = await seen();
      // As a browser does it: the page is laid out for the screen again before it says that the print is over.
      await page.emulateMedia({ media: "screen" });
      await tell("afterprint");
      await page.waitForTimeout(300);
      return is;
    };
  // The first table: an open row, and words typed in it that are saved nowhere yet.
  await page.locator(".hd-table tbody .hd-lead button").first().click();
  const words = page.locator(".hd-expanded input").first();
  await words.fill("not saved yet");
  const all = await print(() => page.locator(".hd-table-wrap").first().locator("tr[data-row]").count());
  say(
    `${who} what was typed in an open row is still there`,
    all === 5000 && (await words.inputValue()) === "not saved yet",
    `${all} rows, "${await words.inputValue()}"`,
  );
  // What the application keeps out of sight stays out of sight.
  await page.evaluate(
    () =>
      (document.querySelector(".g-frame").style.cssText =
        "display:block;block-size:0;min-block-size:0;overflow:hidden"),
  );
  const shut = await print(() => page.evaluate(() => document.querySelector(".g-frame").offsetHeight));
  say(`${who} a list in a closed section stays closed`, shut < 5, `${shut} high`);
  await page.evaluate(() => (document.querySelector(".g-frame").style.display = "none"));
  // A slow computer draws the screen again a little later than the 300 ms above.
  await comes(async () => (await look()).rows < 100);
  const before = await look(),
    hidden = () =>
      page.evaluate(() => [
        document.querySelector(".g-frame").offsetHeight,
        document.querySelector(".hd-table-wrap").querySelectorAll("tr[data-row]").length,
      ]);
  // The list in a second box of a fixed height, and a page of the application's own that fills the window with a drawing.
  await page.evaluate(() => {
    const box = document.querySelectorAll(".g-frame")[1].parentElement;
    box.id = "box";
    box.style.cssText = "block-size:800px;overflow:auto";
    const own = document.createElement("div");
    own.className = "hd-fillpage";
    own.innerHTML = '<div id="own" style="flex:1;position:relative"></div>';
    document.querySelector(".hd-root").append(own);
    // And a drawing over the list, in what is left of the window.
    const over = document.createElement("div");
    over.id = "over";
    over.style.cssText = "flex:1;position:relative";
    for (const el of box.children) el.style.flex = "none";
    box.style.cssText += ";display:flex;flex-direction:column";
    box.prepend(over);
  });
  const boxes = () => page.evaluate(() => ["box", "own", "over"].map((n) => document.getElementById(n).offsetHeight)),
    [paper, away, [box, own, above]] = await print(async () => [await look(), await hidden(), await boxes()]),
    after = await look(),
    left = await page.evaluate(() => document.querySelectorAll('[style*="print-size"]').length);
  say(`${who} nothing is left on what stands beside the list`, !left, `${left}`);
  say(`${who} a hidden list stays hidden`, away[0] === 0 && away[1] < 100, `${away}`);
  say(`${who} a box of a fixed height lets the list out`, box > 5000, `${box}`);
  say(`${who} a drawing over the list is still there`, above > 100, `${above} high`);
  say(`${who} a page without a list keeps its height`, own > 200, `${own}`);
  say(
    `${who} every row is there`,
    before.rows < 100 && paper.rows === 190,
    `${before.rows} seen, ${paper.rows} on paper`,
  );
  // Chrome repeats a foot on each page, as if the total were that page's, and leaves a button in a repeated head out.
  say(`${who} the total stands once, at the end`, paper.foot === "table-row-group", paper.foot);
  say(`${who} the heads are there on each page`, paper.head === "contents", paper.head);
  say(`${who} one list does not lie over the next`, !paper.over);
  // The heads of figures end where the figures do, one that sorts and one that does not.
  const ends = await print(() =>
    page.evaluate((rtl) => {
      const t = document.querySelector(".hd-table:has(thead .hd-th>.hd-clip)"),
        end = (e) => {
          const r = document.createRange();
          r.selectNodeContents(e);
          return rtl ? r.getBoundingClientRect().left : r.getBoundingClientRect().right;
        },
        row = t.querySelector("tbody tr").children;
      return [...t.querySelectorAll("thead th")].flatMap((h, i) =>
        h.dataset.kind === "number" ? [Math.round(end(h.querySelector(".hd-clip")) - end(row[i]))] : [],
      );
    }, lang === "ar"),
  );
  say(`${who} heads stand over their figures`, ends.length === 3 && ends.every((d) => Math.abs(d) < 2), `${ends}`);
  say(`${who} the screen is as before after it`, after.rows === before.rows, `${after.rows} for ${before.rows}`);
  await context.close();
};
/* The list to choose from: beside its button, and on a phone a sheet from the foot that lets no tap through. */
const lists = async ([lang, theme, width]) => {
  const phone = width < 640,
    context = await browser.newContext({
      viewport: { width, height: 844 },
      ...(phone ? { hasTouch: true, isMobile: true } : {}),
    }),
    page = await context.newPage(),
    L = (en, ar) => (lang === "ar" ? ar : en),
    who = `[${lang} ${theme} ${width} lists]`,
    press = (on, more) => (phone ? on.tap(more) : on.click(more));
  page.setDefaultTimeout(4000);
  await page.goto(`${base}?bare&lang=${lang}&theme=${theme}#/form`);
  const stage = page.locator(".hd-filter").first(),
    button = stage.locator(".hd-choose"),
    sheet = page.locator(".hd-chooser-sheet"),
    clean = async (what) => {
      await page.waitForTimeout(300);
      const bad = [...(await page.evaluate(faults)), ...(await page.evaluate(axe))].filter(
        (b) => !b.startsWith('axe region: <div class="hd-portal"'),
      );
      say(`${who} ${what}: no faults`, bad.length === 0, bad.join(" | ").slice(0, 400));
    };
  await page.addScriptTag({ content: axeSource });
  await button.evaluate((e) => e.scrollIntoView({ block: "center" }));
  const wide = await button.evaluate((e) => e.offsetWidth);
  await clean("a filter that is on");
  const filled = await stage.evaluate((e) => {
    const field = document.createElement("div");
    field.className = "hd-field";
    field.style.inlineSize = "340px";
    field.append(e.cloneNode(true));
    e.closest(".hd-root").append(field);
    const wide = field.firstChild.offsetWidth;
    field.remove();
    return wide;
  });
  say(`${who} a filter in a field is as wide as the field`, filled === 340, `${filled}`);
  await press(button);
  await clean("a short list");
  const at = await sheet.evaluate((e) => {
    const r = e.getBoundingClientRect();
    return [r.left, innerWidth - r.right, innerHeight - r.bottom].map(Math.round);
  });
  if (phone) say(`${who} the list stands on the foot, as wide as the phone`, at.join() === "0,0,0", at.join());
  else say(`${who} the list stands within the window`, at.every((d) => d >= 0) && at[2] > 0, at.join());
  say(`${who} a short list has no search`, (await sheet.locator("input").count()) === 0);
  // Over the filter beside it: on a phone the tap ends at the shade, and only closes the list.
  const presses = await page.evaluate(() => {
    window.pressed = [];
    for (const kind of ["pointerdown", "click"])
      document
        .querySelectorAll(".hd-filter .hd-choose")[1]
        .addEventListener(kind, () => window.pressed.push(kind), { capture: true });
    const r = document.querySelectorAll(".hd-filter .hd-choose")[1].getBoundingClientRect();
    return [r.x + r.width / 2, r.y + r.height / 2];
  });
  if (phone) {
    await page.touchscreen.tap(...presses);
    await sheet.waitFor({ state: "detached" });
    await page.waitForTimeout(400);
    const pressed = await page.evaluate(() => window.pressed.join());
    say(
      `${who} a tap beside the sheet closes it and presses nothing behind it`,
      pressed === "" && (await sheet.count()) === 0,
      pressed,
    );
  } else {
    await page.keyboard.press("Escape");
    await sheet.waitFor({ state: "detached" });
    // The focus comes back a moment after the list is gone, later on a slow machine.
    say(
      `${who} Escape closes it, with the focus on its button`,
      await comes(() => button.evaluate((e) => e === document.activeElement)),
    );
  }
  await press(button);
  await press(page.getByRole("option").last());
  await sheet.waitFor({ state: "detached" });
  const other = await button.evaluate((e) => e.offsetWidth);
  await press(stage.locator(".hd-filter-off"));
  const none = await button.evaluate((e) => [e.offsetWidth, e.textContent, e === document.activeElement]);
  say(
    `${who} the button keeps its width with each choice`,
    wide === other && wide === none[0],
    `${wide} ${other} ${none[0]}`,
  );
  say(`${who} the cross takes the filter off`, none[1] === L("All stages", "كل المراحل") && none[2], none.join());
  const long = page.locator(".hd-filter .hd-choose").nth(1);
  await press(long);
  await clean("a long list");
  const typing = await page.evaluate(() => document.activeElement.tagName);
  // A finger wants to see the choices first, and not the keyboard over them.
  say(
    `${who} the search has the focus with a mouse, and not with a finger`,
    typing === (phone ? "UL" : "INPUT"),
    typing,
  );
  await sheet.locator("input").fill(L("Supplier 12", "المورد 12"));
  await page.keyboard.press("Enter");
  await sheet.waitFor({ state: "detached" });
  say(`${who} a long list is searched`, (await long.textContent()).endsWith("12"), await long.textContent());
  await press(page.locator(".hd-filter .hd-choose").nth(2));
  await clean("a list of several");
  await press(page.getByRole("option").last());
  const ticks = await page.locator('.hd-chooser [aria-selected="true"]').count();
  say(`${who} a list of several stays open`, ticks === 2, `${ticks} ticks`);
  if (phone) await press(page.locator(".hd-chooser-done"));
  else await page.keyboard.press("Escape");
  await sheet.waitFor({ state: "detached" });
  await context.close();
};
/* Thousands of choices, of which those in view are drawn: all that a short list does goes on. */
const thousands = async ([lang, theme, width]) => {
  const phone = width < 640,
    context = await browser.newContext({
      viewport: { width, height: 844 },
      ...(phone ? { hasTouch: true, isMobile: true } : {}),
    }),
    page = await context.newPage(),
    L = (en, ar) => (lang === "ar" ? ar : en),
    who = `[${lang} ${theme} ${width} thousands]`,
    press = (on) => (phone ? on.tap() : on.click());
  page.setDefaultTimeout(4000);
  await page.goto(`${base}?bare&lang=${lang}&theme=${theme}#/form`);
  await page.addScriptTag({ content: axeSource });
  const one = page.locator('[data-try="thousands"] .hd-choose').first(),
    several = page.locator('[data-try="thousands"] .hd-choose').nth(1),
    sheet = page.locator(".hd-chooser-sheet"),
    find = sheet.locator("input"),
    list = sheet.locator(".hd-options"),
    drawing = (n) => L(`Drawing ${n}`, `الرسمة ${n}`),
    /** What a person sees and what is said to one who does not. */
    state = async () => {
      // The sheet of a phone slides in: until it stands, its last lines are under the foot of the window.
      await sheet.evaluate((e) => Promise.all(e.getAnimations().map((a) => a.finished)));
      await page.waitForTimeout(120);
      return list.evaluate((ul) => {
        const box = ul.getBoundingClientRect(),
          said = document.getElementById(ul.getAttribute("aria-activedescendant")),
          r = said?.getBoundingClientRect();
        // A hole is higher than the space under the line for "all".
        const line = (y) => document.elementFromPoint(box.left + box.width / 2, y)?.closest('[role="option"]');
        let empty = 0;
        for (let y = box.top + 14; y < box.bottom - 24; y += 12) if (!line(y) && !line(y + 10)) empty++;
        return {
          at: Number(said?.getAttribute("aria-posinset")),
          of: Number(said?.getAttribute("aria-setsize")),
          words: said?.querySelector(".hd-grow").textContent,
          seen: !!r && r.top >= box.top - 1 && r.bottom <= box.bottom + 1,
          drawn: ul.querySelectorAll('[role="option"]').length,
          ticks: ul.querySelectorAll('[aria-selected="true"]').length,
          wide: Math.round(box.width),
          long: ul.scrollHeight,
          empty,
        };
      });
    },
    good = (s, at) => s.at === at && s.seen && !s.empty && s.drawn < 60,
    tell = (what, ok, s) => say(`${who} ${what}`, ok, JSON.stringify(s));
  await one.evaluate((e) => e.scrollIntoView({ block: "center" }));
  await press(one);
  const first = await state();
  tell("opens on the choice that is on, and says which of how many", good(first, 2001) && first.of === 3001, first);
  tell("the choice that is on is ticked", first.ticks === 1 && first.words.startsWith(drawing(2000)), first);
  const bad = [...(await page.evaluate(faults)), ...(await page.evaluate(axe))].filter(
    (b) => !b.startsWith('axe region: <div class="hd-portal"'),
  );
  say(`${who} no faults while open`, !bad.length, bad.join(" | ").slice(0, 400));
  await page.screenshot({ path: join(out, `use-thousands-${lang}-${theme}-${width}.png`) });
  for (const [key, times, at] of [
    ["ArrowDown", 30, 2031],
    ["ArrowUp", 45, 1986],
    ["PageDown", 3, 2010],
    ["End", 1, 3001],
    ["ArrowDown", 1, 3001],
    ["Home", 1, 1],
    ["ArrowDown", 2, 3],
  ]) {
    for (let i = 0; i < times; i++) await page.keyboard.press(key);
    const s = await state();
    tell(`${key} ${times}: the line is in view, with the list about it`, good(s, at) && s.wide === first.wide, s);
  }
  // Scrolled away from it by hand: the line that is said is still there, and an arrow comes back to it.
  let holes = 0,
    widths = new Set();
  for (const part of [0.2, 0.5, 0.500001, 0.83, 1, 0.4]) {
    await list.evaluate((ul, part) => (ul.scrollTop = (ul.scrollHeight - ul.clientHeight) * part), part);
    const s = await state();
    holes += s.empty;
    widths.add(s.wide);
    if (s.at !== 3 || s.seen) holes += 100;
  }
  say(
    `${who} no holes and one width wherever it is scrolled to`,
    !holes && widths.size === 1,
    `${holes} ${[...widths]}`,
  );
  await page.keyboard.press("ArrowDown");
  tell("an arrow comes back to the line", good(await state(), 4), await state());
  // Letters go to the search, on a phone from the list itself.
  // Playwright has no keys for Arabic letters: it puts them in a field only.
  if (lang === "ar") await find.focus();
  await page.keyboard.type(L("Drawing 299", "الرسمة 299"));
  const typed = [await find.inputValue(), await state()];
  tell(
    "letters are searched, and the first that is found is in view",
    typed[0] === L("Drawing 299", "الرسمة 299") && typed[1].seen && typed[1].drawn === 11,
    typed,
  );
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  await sheet.waitFor({ state: "detached" });
  say(`${who} the last that is found is taken`, (await one.textContent()) === drawing(2999), await one.textContent());
  await press(several);
  await list.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  const end = await state();
  await page.keyboard.press("Home");
  const start = await state();
  tell("a tick stays on a line that was not drawn meanwhile", end.ticks >= 1 && start.ticks >= 1 && good(start, 1), [
    end,
    start,
  ]);
  const said = () => several.textContent();
  say(`${who} both are counted`, /2/.test(await said()), await said());
  await press(sheet.getByRole("button", { name: L("Choose all", "اختيار الكل") }));
  const all = await state();
  say(
    `${who} "all" takes those that are not drawn too`,
    all.ticks === all.drawn && /3[,٬]?000/.test(await said()),
    `${await said()} ${all.ticks} of ${all.drawn}`,
  );
  await page.keyboard.press("Tab");
  await press(sheet.getByRole("button", { name: L("Clear", "مسح"), exact: true }));
  const none = await state();
  say(
    `${who} "clear" takes them all off`,
    none.ticks === 0 && !/\d/.test(await said()),
    `${await said()} ${none.ticks}`,
  );
  if (phone) {
    const foot = await sheet.evaluate((e) => [
      innerWidth - e.offsetWidth,
      Math.round(innerHeight - e.getBoundingClientRect().bottom),
    ]);
    say(`${who} the sheet stands on the foot, as wide as the phone`, foot.join() === "0,0", foot.join());
    await list.evaluate((ul) => (ul.scrollTop = 40000));
    await page.waitForTimeout(150);
    const y = await list.evaluate((ul) => ul.getBoundingClientRect().top + 120);
    const words = await page.evaluate(
      ([x, y]) => document.elementFromPoint(x, y).closest("li").querySelector(".hd-grow").textContent,
      [195, y],
    );
    await page.touchscreen.tap(195, y);
    await page.waitForTimeout(100);
    say(`${who} a tap far down takes the line under it`, (await said()).endsWith(words), `${words}: ${await said()}`);
  }
  await context.close();
};
/* What a finger can press: 44px, and 32px in a cell of a table or a line of a list. */
const fingers = async ([lang, theme]) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }),
    page = await context.newPage(),
    who = `[${lang} ${theme} finger]`,
    go = async (to) => {
      await page.goto(`${base}?bare&lang=${lang}&theme=${theme}#/${to}`);
      await page.locator(".hd-root").waitFor();
    },
    small = async (what, where) => {
      const found = await page.evaluate((where) => {
        const out = [];
        for (const e of document.querySelectorAll(where)) {
          e.scrollIntoView({ block: "center", inline: "center" });
          const r = e.getBoundingClientRect(),
            x = (r.left + r.right) / 2,
            y = (r.top + r.bottom) / 2,
            cell = e.closest("td,th,li"),
            reach = (cell ? 32 : 44) / 2 - 1.5,
            side = cell ? 11 : 14,
            at = (dx, dy) => e.contains(document.elementFromPoint(x + dx, y + dy));
          if (!at(0, -reach) || !at(0, reach) || !at(-side, 0) || !at(side, 0))
            out.push(`${e.getAttribute("aria-label") ?? e.textContent} ${Math.round(r.width)}x${Math.round(r.height)}`);
        }
        return { of: document.querySelectorAll(where).length, out };
      }, where);
      say(
        `${who} a finger reaches ${what}`,
        found.of > 0 && found.out.length === 0,
        found.of ? found.out.slice(0, 4).join("; ") : "none on the page",
      );
    };
  await go("demo/planning/signin");
  await small("the button under the password", ".hd-signin-word>.hd-btn");
  await go("demo/planning/materials");
  await page.locator(".hd-search input").first().fill("MAT");
  await small("the cross of a search", ".hd-search .hd-btn");
  await go("demo/planning/schedule");
  await small("a switch of two views", ".hd-segmented>*");
  await go("flow");
  await small("the button of a banner and of a failed save", ".hd-banner>.hd-btn,.hd-savestate .hd-link");
  await go("form");
  await small("the button that chooses files", ".hd-drop .hd-link");
  await go("assistant");
  await small("the buttons of an answer and of a chip", ".hd-answer-tools .hd-btn,.hd-chip button");
  await small("the buttons beside send", ".hd-askbox-end .hd-btn");
  await go("table");
  await small("the details and the ticks of the rows", ".hd-table tbody .hd-lead :is(.hd-btn,.hd-box)");
  await page
    .getByRole("button", { name: lang === "ar" ? "الأعمدة" : "Columns" })
    .first()
    .click();
  await small("the arrows in the list of columns", ".hd-columns .hd-btn-icon");
  await context.close();
};
await Promise.all(
  [
    ["en", "light", 390],
    ["ar", "dark", 390],
    ["en", "dark", 1366],
  ].map(pressesTwice),
);
await Promise.all(
  [
    ["en", "light", 390],
    ["ar", "dark", 390],
    ["en", "dark", 1000],
    ["ar", "light", 1000],
  ].map(tables),
);
await Promise.all(
  [
    ["en", "light", 390],
    ["ar", "dark", 1280],
  ].map(savedView),
);
await Promise.all(
  [
    ["en", "light", 1366],
    ["ar", "dark", 1000],
  ].map(onPaper),
);
await Promise.all(
  [
    ["ar", ""],
    ["en", "ink"],
  ].map(fromTheDark),
);
await Promise.all(
  [
    ["en", "light"],
    ["ar", "dark"],
  ].map(movedFar),
);
await Promise.all(
  [
    ["en", "light", 1280],
    ["ar", "dark", 1280],
    ["en", "dark", 390],
    ["ar", "light", 390],
  ].map(wholeTable),
);
await Promise.all(
  [
    ["en", "light", 1280],
    ["ar", "dark", 1280],
    ["ar", "light", 390],
    ["en", "dark", 390],
  ].map(thousands),
);
await Promise.all(
  [
    ["en", "light"],
    ["ar", "dark"],
  ].map(fingers),
);
await Promise.all(
  [
    ["en", "light", 390],
    ["ar", "dark", 390],
    ["ar", "light", 1280],
    ["en", "dark", 1280],
  ].map(lists),
);
/* The menu that is always narrow: no button, the kept choice is left alone, a short name is told whole. */
const narrowMenu = async ([lang, theme]) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 768 }, reducedMotion: "reduce" }),
    page = await context.newPage(),
    who = `[${lang} ${theme} narrow menu]`,
    go = async (to) => {
      await page.goto("about:blank");
      await page.goto(`${base}?bare&lang=${lang}&theme=${theme}#/demo-${to}`);
      await page.locator(".hd-side").waitFor();
    },
    side = () =>
      page.locator(".hd-side").evaluate((e) => ({ wide: e.offsetWidth, buttons: e.querySelectorAll("button").length }));
  await context.addInitScript(axeSource);
  page.setDefaultTimeout(4000);
  await go("planning-today");
  await page.locator(".hd-side-foot > .hd-btn").click();
  const widened = await side();
  await go("business-summary");
  const fixed = await side();
  say(
    `${who} stays narrow after another was widened`,
    widened.wide > 200 && fixed.wide === 88 && !fixed.buttons,
    JSON.stringify([widened, fixed]),
  );
  const last = page.locator(".hd-side a").last(),
    tip = page.locator(".hd-tip:not(.hd-plot-tip)"),
    beside = async (how) => {
      await tip.waitFor();
      const words = await tip.textContent(),
        [a, b] = [await tip.boundingBox(), await last.boundingBox()],
        clear = lang === "ar" ? a.x + a.width <= b.x : a.x >= b.x + b.width;
      say(
        `${who} the whole name on ${how}, beside the sign`,
        clear && words.includes(lang === "ar" ? "إعدادات الشركة" : "Settings of the company"),
        `${words} ${JSON.stringify([a, b])}`,
      );
    };
  await last.hover();
  await beside("hover");
  await page.mouse.move(640, 400, { steps: 8 });
  await tip.waitFor({ state: "detached" });
  await page.locator(".hd-side a").nth(1).focus();
  await page.keyboard.press("Tab");
  await beside("focus");
  const bad = [...(await page.evaluate(faults)), ...(await page.evaluate(axe))].filter(
    (b) => !b.startsWith('axe region: <div class="hd-portal"'),
  );
  say(`${who} no faults`, !bad.length, bad.join(" | ").slice(0, 500));
  await page.screenshot({ path: join(out, `use-narrow-menu-${lang}-${theme}.png`) });
  await go("planning-today");
  say(`${who} the kept choice is as it was`, (await side()).wide > 200);
  await context.close();
};
await Promise.all(
  [
    ["en", "light"],
    ["ar", "dark"],
  ].map(narrowMenu),
);
/* A layer of an application's own, as docs/integration.md says it: the marks lead to the thing, in a long list too, and Escape closes the layer alone. */
const layer = async ([lang, theme]) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 768 }, reducedMotion: "reduce" }),
    page = await context.newPage(),
    who = `[${lang} ${theme} a layer of its own]`;
  page.setDefaultTimeout(4000);
  await page.addInitScript(() => {
    window.card = false;
    addEventListener(
      "keydown",
      (e) => {
        if (e.key !== "Escape" || !window.card) return;
        window.card = false;
        e.preventDefault();
        e.stopImmediatePropagation();
      },
      true,
    );
    addEventListener("pointermove", (e) => {
      const cell = e.target.closest?.("[data-column]");
      window.over = [cell?.closest("[data-key]")?.getAttribute("data-key"), cell?.getAttribute("data-column")];
    });
  });
  await page.goto(`${base}?bare&theme=${theme}&lang=${lang}#/demo/planning/materials`);
  const table = page.locator(".hd-table-wrap").first();
  await table.locator(".hd-scroll").evaluate((e) => (e.scrollTop = e.scrollHeight / 2));
  await page.waitForTimeout(250);
  const spot = await table.locator("tbody tr[data-key]").evaluateAll((all) => {
    const row = all[Math.floor(all.length / 2)],
      r = row.children[2].getBoundingClientRect();
    return { key: row.dataset.key, x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2, words: row.textContent };
  });
  await page.mouse.move(spot.x, spot.y, { steps: 3 });
  const [key, column] = await page.evaluate(() => window.over);
  say(
    `${who} the marks lead to the row and the column`,
    key === spot.key && !!column && spot.words.includes(key.split("|")[0]),
    `${key} ${column} ${spot.words.slice(0, 40)}`,
  );
  const escape = async (card) => {
    await page.evaluate((to) => (window.card = to), card);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(120);
  };
  await table.locator("tbody .hd-open").nth(5).click();
  const panel = page.locator(".hd-panel");
  await panel.waitFor();
  await escape(true);
  const stayed = await panel.count();
  await escape(false);
  const closed = await comes(async () => (await panel.count()) === 0);
  say(`${who} Escape leaves the panel, then closes it`, stayed === 1 && closed, `${stayed}`);
  const back = page.getByRole("button", { name: lang === "ar" ? "الرجوع إلى الصفحة" : "Back to the page" });
  await page.getByRole("button", { name: lang === "ar" ? "ملء الشاشة" : "Full screen" }).click();
  await back.waitFor();
  await escape(true);
  const whole = await back.count();
  await escape(false);
  const left = await comes(async () => (await back.count()) === 0);
  say(`${who} and so with a table over the whole window`, whole === 1 && left, `${whole}`);
  await context.close();
};
await Promise.all(
  [
    ["en", "light"],
    ["ar", "dark"],
  ].map(layer),
);
/** The parts of an order in one cell: whole names under a resting mouse and on a press, one line on a phone, and what is not begun drawn apart from what is not there. */
const partBars = async ([lang, theme, width, forced]) => {
  const phone = width < 640,
    context = await browser.newContext({
      viewport: { width, height: 900 },
      ...(forced ? { forcedColors: "active" } : {}),
      ...(phone ? { hasTouch: true, isMobile: true } : {}),
    }),
    page = await context.newPage(),
    who = `[${lang} ${theme} ${width}${forced ? " high contrast" : ""} parts in a cell]`;
  page.setDefaultTimeout(4000);
  await page.goto(`${base}?bare&lang=${lang}&theme=${theme}&density=compact#/production`);
  await page.evaluate(() => document.fonts.ready);
  await page.addScriptTag({ content: axeSource });
  const cell = page.locator(".hd-partbars").first();
  await cell.evaluate((e) => e.scrollIntoView({ block: "center" }));
  const drawn = await page.locator(".hd-partbars").evaluateAll((all) => {
    const lines = all.map(
        (e) =>
          new Set([...e.querySelectorAll("[data-state]")].map((s) => Math.round(s.getBoundingClientRect().bottom)))
            .size,
      ),
      look = (state, held = "") => {
        const s = all.map((e) => e.querySelector(`[data-state="${state}"]${held}>i`)).find(Boolean),
          c = getComputedStyle(s);
        return `${c.borderTopStyle} ${c.borderTopWidth} ${c.borderBottomWidth}`;
      },
      framed = [...all[0].querySelectorAll("[data-state]")].map(
        (s) => parseFloat(getComputedStyle(s.querySelector("b")).borderTopWidth) > 0,
      );
    return {
      lines,
      looks: new Set(["zero", "none", "unknown"].map((s) => look(s))).size,
      framed: framed.join(),
      tall: Math.min(...all.map((e) => e.getBoundingClientRect().height)),
    };
  });
  say(
    `${who} the bars stand in one line`,
    drawn.lines.length === 5 && drawn.lines.every((n) => n === 1),
    `${drawn.lines}`,
  );
  say(`${who} not begun, not there and not known differ without a colour`, drawn.looks === 3, `${drawn.looks}`);
  say(
    `${who} one part is marked, by a frame`,
    drawn.framed === "false,true,false,false,false,false,false",
    drawn.framed,
  );
  if (phone) say(`${who} it can be touched`, drawn.tall >= 44, `${drawn.tall}`);
  const panel = page.locator(".hd-float:has(.hd-stagelist)");
  if (phone) await cell.tap();
  else await cell.hover();
  await panel.waitFor();
  await page.waitForTimeout(250);
  const seen = await panel.evaluate((e) => {
    const r = e.getBoundingClientRect();
    return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && e.querySelectorAll("dt").length === 7;
  });
  say(`${who} the whole names open inside the window`, seen);
  const bad = [...(await page.evaluate(faults)), ...(await page.evaluate(axe))].filter(
    (b) => !b.startsWith('axe region: <div class="hd-portal"'),
  );
  if (!forced) say(`${who} no faults`, bad.length === 0, bad.join(" | ").slice(0, 400));
  if (phone) {
    // The longest words are in the last order: the line of the part that holds it is read whole.
    await page.keyboard.press("Escape");
    await page.locator(".hd-partbars").last().tap();
    await panel.waitFor();
    await page.waitForTimeout(250);
    const [has, needs] = await panel.evaluate((e) => [e.clientWidth, e.scrollWidth]);
    say(`${who} the longest line is whole too`, needs <= has, `${needs} in ${has}`);
  }
  if (!phone) {
    await page.mouse.move(2, 2);
    const gone = await comes(async () => (await panel.count()) === 0);
    await cell.focus();
    await page.keyboard.press("Enter");
    await panel.waitFor();
    await page.keyboard.press("Escape");
    const back = await comes(() => cell.evaluate((e) => e === document.activeElement));
    say(`${who} it closes when the mouse leaves; the keys open it and Escape gives the focus back`, gone && back);
  }
  await context.close();
};
await Promise.all(
  [
    ["en", "light", 1280],
    ["ar", "dark", 1280],
    ["ar", "light", 360],
    ["en", "dark", 375],
    ["en", "light", 360],
    ["en", "light", 1280, true],
  ].map(partBars),
);
/** A table with many columns: first where each part stopped, then every station, with whole heads, lines that stand over each other and the name of the part in view. */
const manyColumns = async ([lang, theme, width]) => {
  const phone = width < 640,
    context = await browser.newContext({
      viewport: { width, height: 900 },
      ...(phone ? { hasTouch: true, isMobile: true } : {}),
    }),
    page = await context.newPage(),
    L = (en, ar) => (lang === "ar" ? ar : en),
    who = `[${lang} ${theme} ${width} many columns]`;
  page.setDefaultTimeout(4000);
  await page.goto(`${base}?bare&lang=${lang}&theme=${theme}&density=compact#/table`);
  await page.evaluate(() => document.fonts.ready);
  await page.addScriptTag({ content: axeSource });
  const region = page.getByRole("region", {
      name: L("Orders by part and station", "الأوامر بالجزء والمحطة"),
      exact: true,
    }),
    clean = async (what) => {
      const bad = [...(await page.evaluate(faults)), ...(await page.evaluate(axe))].filter(
        (b) => !b.startsWith('axe region: <div class="hd-portal"'),
      );
      say(`${who} ${what}: no faults`, bad.length === 0, bad.join(" | ").slice(0, 400));
    };
  // On a phone the first of them is a list of cards.
  const cell = page.locator(".hd-stagestop").nth(phone ? 0 : 3);
  await cell.evaluate((e) => e.scrollIntoView({ block: "center", inline: "center" }));
  await (phone ? cell.tap() : cell.click());
  const panel = page.locator(".hd-float:has(.hd-stagelist)");
  await panel.waitFor();
  await page.waitForTimeout(250);
  const seen = await panel.evaluate((e) => {
    const r = e.getBoundingClientRect();
    return [r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, e.querySelectorAll("dt").length];
  });
  // As narrow as a person can drag a column: the figure is whole, under the name.
  const whole = await cell.evaluate((e) => {
    const box = e.parentElement,
      was = e.style.cssText;
    e.style.inlineSize = "36px";
    const words = e.querySelector("b + span");
    words.textContent = words.textContent.replace(/\d+/, "1,000");
    const fits = words.scrollWidth <= 37 && words.getBoundingClientRect().width <= 37;
    e.style.cssText = was;
    return fits && !!box;
  });
  say(`${who} what is left is whole in the narrowest column`, whole);
  say(`${who} a press shows every stage, inside the window`, seen[0] && seen[1] === 5, `${seen}`);
  await clean("the stages of one cell");
  await page.keyboard.press("Escape");
  const every = page.getByText(L("All stations", "كل المحطات"), { exact: true });
  await (phone ? every.tap() : every.click());
  await region.locator("thead .hd-part-name").first().waitFor();
  await page.waitForTimeout(150);
  const now = await region.evaluate(async (box) => {
    const table = box.querySelector("table"),
      rtl = getComputedStyle(box).direction === "rtl",
      start = (e) => (rtl ? e.getBoundingClientRect().right : e.getBoundingClientRect().left),
      row = (q) => [...table.querySelectorAll(`${q} > [data-part]`)].map((e) => Math.round(start(e))),
      cut = [...table.querySelectorAll("thead .hd-clip")]
        .filter((e) => e.scrollWidth > e.clientWidth + 1)
        .map((e) => e.textContent),
      figures = [...table.querySelectorAll("tbody td, tfoot td")]
        .filter((e) => !e.querySelector(".hd-sr") && e.scrollWidth > e.clientWidth + 1)
        .map((e) => e.textContent),
      lines = [
        row("thead tr:first-child"),
        row("thead tr:last-child"),
        row("tbody tr[data-key]:nth-child(3)"),
        row("tfoot tr"),
      ],
      name = table.querySelectorAll(".hd-part-name")[1],
      head = name.closest("th");
    // Into the middle of the second part.
    const pinned = table.querySelector("thead tr:last-child > [data-pin]").offsetWidth;
    box.scrollLeft +=
      (rtl ? -1 : 1) * (Math.abs(start(head) - start(box)) - (innerWidth < 640 ? 0 : pinned) + head.offsetWidth / 2);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const n = name.getBoundingClientRect(),
      b = box.getBoundingClientRect(),
      top = document.elementFromPoint((n.left + n.right) / 2, (n.top + n.bottom) / 2);
    return { cut, figures, lines, inView: n.left >= b.left && n.right <= b.right && !!top?.closest(".hd-part-name") };
  });
  say(`${who} no head and no figure is cut`, !now.cut.length && !now.figures.length, `${now.cut} / ${now.figures}`);
  say(
    `${who} the line of a part is one from the heads to the foot`,
    now.lines[0].length === 4 && now.lines.every((l) => `${l}` === `${now.lines[0]}`),
    JSON.stringify(now.lines),
  );
  say(`${who} the name of a part stays in view while the part does`, now.inView);
  // Where it stopped, what is done and what has not begun: by weight and ground, in a row that is open too.
  const told = await region.evaluate((box) => {
    const of = (q) => getComputedStyle(box.querySelector(`tbody ${q}`)),
      part = box.querySelector('tbody [data-reach="part"]'),
      row = part.closest("tr");
    row.setAttribute("data-open", "");
    const ground = [getComputedStyle(part).backgroundColor, getComputedStyle(part).backgroundImage];
    row.removeAttribute("data-open");
    return {
      weights: [of('[data-reach="part"]'), of('[data-reach="done"]'), of("[data-empty]")].map((s) => +s.fontWeight),
      drawn: ground[0] !== getComputedStyle(part).backgroundColor && ground[1].includes("gradient"),
    };
  });
  // In places the gallery has none of: a group that holds the pinned column, and a table opened inside this one.
  const kept = await region.evaluate((box) => {
    const table = box.querySelector("table"),
      rtl = getComputedStyle(box).direction === "rtl",
      [, name] = table.querySelectorAll(".hd-part-name"),
      head = name.closest("th"),
      start = (e) => (rtl ? e.getBoundingClientRect().right : e.getBoundingClientRect().left),
      pinned = head.hasAttribute("data-pin");
    head.setAttribute("data-pin", "");
    const off = Math.abs(start(name) - start(head));
    if (!pinned) head.removeAttribute("data-pin");
    const small = [...document.querySelectorAll(".hd-table:not([data-many])")]
      .find((t) => t.querySelector("thead .hd-grip"))
      .cloneNode(true);
    table.querySelector("tbody td").append(small);
    const lines = [...small.querySelectorAll("[data-column]")].filter(
        (e) => parseFloat(getComputedStyle(e).borderInlineStartWidth) > 0,
      ).length,
      grip = getComputedStyle(small.querySelector("thead .hd-grip")).backgroundImage !== "none";
    small.remove();
    // The colour of what is pale against its ground, by the rule of WCAG.
    const draw = document.createElement("canvas").getContext("2d", { willReadFrequently: true }),
      light = (c) => {
        draw.fillStyle = c;
        draw.fillRect(0, 0, 1, 1);
        const [r, g, b] = [...draw.getImageData(0, 0, 1, 1).data].map((v) =>
          v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4,
        );
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      },
      pale = getComputedStyle(table.querySelector("tbody [data-empty]")),
      [a, b] = [light(pale.color), light(pale.backgroundColor)].sort((x, y) => y - x);
    return { off, lines, grip, contrast: (a + 0.05) / (b + 0.05) };
  });
  say(`${who} the name of a pinned group stands at its start`, kept.off <= 30, `${kept.off} px`);
  say(`${who} a table opened inside keeps its own look`, kept.lines === 0 && kept.grip, JSON.stringify(kept));
  say(`${who} what is pale can be read`, kept.contrast >= 4.5, `${kept.contrast}`);
  say(
    `${who} the weight says where it stopped`,
    `${told.weights}` === "700,500,400" && told.drawn,
    JSON.stringify(told),
  );
  await clean("every station");
  await page.screenshot({ path: join(out, `use-many-columns-${lang}-${theme}-${width}.png`) });
  await context.close();
};
await Promise.all(
  [
    ["en", "light", 1880],
    ["ar", "dark", 1880],
    ["ar", "light", 1280],
    ["en", "dark", 390],
    ["ar", "light", 390],
  ].map(manyColumns),
);
// A level in the cell, a colour for each group and the column of now.
const levels = async ([lang, theme, width]) => {
  const phone = width < 640,
    context = await browser.newContext({
      viewport: { width, height: 900 },
      ...(phone ? { hasTouch: true, isMobile: true } : {}),
    }),
    page = await context.newPage(),
    L = (en, ar) => (lang === "ar" ? ar : en),
    who = `[${lang} ${theme} ${width} levels]`;
  page.setDefaultTimeout(4000);
  await page.goto(`${base}?bare&lang=${lang}&theme=${theme}&density=compact#/table`);
  await page.evaluate(() => document.fonts.ready);
  await page.addScriptTag({ content: axeSource });
  const table = page.locator(".hd-table-wrap", { has: page.locator(".hd-level-key") }).first();
  await table.evaluate((e) => e.scrollIntoView({ block: "center" }));
  const seen = await table.evaluate((wrap) => {
    const rtl = getComputedStyle(wrap).direction === "rtl",
      all = [...wrap.querySelectorAll("[data-level]:not(.hd-level-key *)")],
      odd = all.filter((e) => e.dataset.level !== "usual"),
      calm = all.find((e) => e.dataset.level === "usual"),
      look = (e) => [getComputedStyle(e).backgroundImage, getComputedStyle(e).fontWeight].join(),
      // The arrow is clear of the figure, also of one that fills the narrowest column a person can make.
      clear = odd.every((e) => {
        const at = getComputedStyle(e, "::before");
        if (at.position !== "absolute") return true;
        const digits = e.firstChild,
          was = digits.textContent,
          words = document.createRange();
        digits.textContent = "123,456";
        words.selectNodeContents(digits);
        const line = words.getBoundingClientRect(),
          size = parseFloat(getComputedStyle(e).fontSize),
          // The top of the digits in their line.
          top = (line.top + line.bottom) / 2 - size * 0.37;
        digits.textContent = was;
        return e.getBoundingClientRect().top + parseFloat(at.top) + parseFloat(at.height) <= top + 0.5;
      }),
      copied = (() => {
        const mark = getSelection();
        mark.selectAllChildren(odd[0].parentElement);
        const text = mark.toString();
        mark.removeAllRanges();
        return !/usual|المعتاد/.test(text) || !odd[0].closest("table");
      })(),
      heads = [...wrap.querySelectorAll(".hd-group")].map((e) => getComputedStyle(e.firstElementChild).backgroundColor),
      grounds = [...wrap.querySelectorAll(".hd-cards>.hd-group")].map((e) => getComputedStyle(e).backgroundColor);
    return {
      odd: odd.length,
      arrows: odd.every((e) => /[▲▼]/.test(getComputedStyle(e, "::before").content)),
      quiet: getComputedStyle(calm, "::before").content === "none",
      apart: look(odd[0]) !== look(calm),
      clear,
      copied,
      colours: new Set(grounds.length ? grounds : heads).size,
      now: wrap.querySelectorAll("[data-now]").length,
      words: odd.every((e) => e.querySelector(".hd-sr")),
      // In one line, though the pinned column is narrower than its words.
      ahead: [...wrap.querySelectorAll("tr.hd-group")].every((row) => {
        const name = row.querySelector(".hd-group-name").getBoundingClientRect(),
          total = row.querySelector("td:not([data-under],.hd-lead)").getBoundingClientRect();
        return rtl ? name.left >= total.right : name.right <= total.left;
      }),
      oneLine: [...wrap.querySelectorAll("tr.hd-group .hd-group-name>:last-child")].every(
        (e) => e.getClientRects().length === 1 && e.offsetHeight < 1.8 * parseFloat(getComputedStyle(e).fontSize),
      ),
    };
  });
  say(
    `${who} only the unusual speaks: an arrow, another ground and words, beside the figure`,
    seen.odd > 5 && seen.arrows && seen.quiet && seen.apart && seen.clear && seen.words && seen.copied,
    JSON.stringify(seen),
  );
  say(`${who} the name of a group stands in one line, clear of the totals`, seen.oneLine && seen.ahead);
  // Moved sideways, also with a name longer than its room, no row changes its height.
  const still = await table.evaluate(async (wrap) => {
    const box = wrap.querySelector(".hd-scroll"),
      rows = [...wrap.querySelectorAll("tr.hd-group")];
    if (!box) return true;
    const name = rows[0].querySelector(".hd-group-name>:last-child"),
      was = name.innerHTML,
      width = wrap.style.inlineSize;
    name.textContent = "A long name of a hall ".repeat(6);
    wrap.style.inlineSize = "560px";
    const high = async (by) => {
      box.scrollLeft = by;
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      return [wrap.hasAttribute("data-moved"), `${rows.map((r) => r.offsetHeight)}`];
    };
    const rest = await high(0),
      moved = await high(getComputedStyle(box).direction === "rtl" ? -40 : 40);
    await high(0);
    name.innerHTML = was;
    wrap.style.inlineSize = width;
    return !rest[0] && moved[0] && rest[1] === moved[1];
  });
  say(`${who} moved sideways the rows of the groups keep their height`, still);
  say(`${who} each group has its colour, and now is marked`, seen.colours === 3 && seen.now > 5, JSON.stringify(seen));
  // The best of its group: a sign and words at the figure, the figures under each other, the bars held to one scale.
  const best = await page.evaluate(() => {
    const wrap = [...document.querySelectorAll(".hd-table-wrap")].find((w) =>
        w.querySelector(".hd-table-foot .hd-best"),
      ),
      cells = (id) => [...wrap.querySelectorAll(`:is(tr[data-row]>td:not([data-under]),dl>div)[data-column="${id}"]`)],
      rtl = getComputedStyle(wrap).direction === "rtl",
      // Where the last figure ends, or at the start on a card.
      edge = (e) => {
        const words = document.createTreeWalker(e.querySelector("dd") ?? e, NodeFilter.SHOW_TEXT),
          at = [];
        while (words.nextNode()) {
          if (words.currentNode.parentElement.closest(".hd-sr") || !/\d/.test(words.currentNode.data)) continue;
          const range = document.createRange();
          range.selectNodeContents(words.currentNode);
          at.push(range.getBoundingClientRect());
        }
        return at.at(-1);
      },
      used = cells("used"),
      marked = used.filter((e) => e.querySelector(".hd-best>svg")),
      bars = cells("minutes").flatMap((e) => {
        const bar = e.querySelector(".hd-cellbar-line");
        return bar ? [bar.getBoundingClientRect().width / Number(e.textContent.match(/\d+/)[0])] : [];
      }),
      ends = used.map((e) => (rtl ? edge(e).left : edge(e).right));
    return {
      marked: marked.length,
      words: marked.every((e) => /Best of its group|الأفضل في مجموعته/.test(e.querySelector(".hd-sr").textContent)),
      under: !!wrap.querySelector("ul") || Math.max(...ends) - Math.min(...ends) < 1,
      scale: Math.max(...bars) / Math.min(...bars) < 1.03,
    };
  });
  say(
    `${who} the best of each group is marked, in words too, and the bars keep one scale`,
    best.marked === 3 && best.words && best.under && best.scale,
    JSON.stringify(best),
  );
  const bad = [...(await page.evaluate(faults)), ...(await page.evaluate(axe))];
  say(`${who} no faults`, bad.length === 0, bad.join(" | ").slice(0, 400));
  await table.getByText(L("Figures alone", "الأرقام وحدها"), { exact: true }).click();
  const plain = await page
    .getByText(L("Figures alone", "الأرقام وحدها"), { exact: true })
    .evaluate((e) => e.closest(".hd-table-wrap").querySelectorAll("[data-level],[data-hue],[data-now]").length);
  say(`${who} a table that asks for none of it has none`, plain === 0, `${plain}`);
  await context.close();
};
await Promise.all(
  [
    ["en", "light", 1280],
    ["ar", "dark", 1280],
    ["ar", "light", 390],
    ["en", "dark", 390],
  ].map(levels),
);
// Drawings in a table: over a head, before a name, bars, the last days as a line, a mark for each person.
const drawings = async ([lang, theme, width]) => {
  const phone = width < 640,
    context = await browser.newContext({
      viewport: { width, height: 900 },
      ...(phone ? { hasTouch: true, isMobile: true } : {}),
    }),
    page = await context.newPage(),
    L = (en, ar) => (lang === "ar" ? ar : en),
    who = `[${lang} ${theme} ${width} drawings]`;
  page.setDefaultTimeout(4000);
  await page.goto(`${base}?bare&lang=${lang}&theme=${theme}&density=compact#/table`);
  await page.evaluate(() => document.fonts.ready);
  await page.addScriptTag({ content: axeSource });
  const table = page.locator(".hd-table-wrap", { has: page.locator(".hd-cellbar") }).first(),
    fill = () =>
      table.evaluate(
        (wrap) =>
          getComputedStyle(wrap.querySelector("[data-reach]:not([data-reach='none'])")).backgroundImage +
          getComputedStyle(wrap.querySelector(".hd-cellbar[data-own] i")).backgroundColor,
      );
  await table.evaluate((e) => e.scrollIntoView({ block: "center" }));
  const seen = await table.evaluate((wrap) => {
    const near = (all) => Math.max(...all) - Math.min(...all) < 1,
      wide = (e) => e.getBoundingClientRect().width,
      inside = (e) => {
        const a = e.getBoundingClientRect(),
          b = e.closest("td,dd").getBoundingClientRect();
        return a.left >= b.left - 0.5 && a.right <= b.right + 0.5 && a.top >= b.top - 0.5 && a.bottom <= b.bottom + 0.5;
      },
      of = (id) => [...wrap.querySelectorAll(`[data-column="${id}"] .hd-cellbar`)],
      late = wrap.querySelector(".hd-table") ? of("late") : [];
    return {
      // In one column all wholes are as long, and a bar is as long as its figure says.
      tracks: near([...wrap.querySelectorAll(".hd-cellbar[data-own] .hd-cellbar-line")].map(wide)),
      lengths: near(
        late
          .filter((e) => +e.textContent > 1)
          .map((e) => (wide(e.firstElementChild) / +e.textContent) * 10)
          .concat(late.length ? [] : [0]),
      ),
      inside: [...wrap.querySelectorAll(".hd-spark,.hd-tally,.hd-cellbar")].every(inside),
      uncut: [...wrap.querySelectorAll("td:has(>.hd-spark),td:has(>.hd-tally),td:has(>.hd-cellbar)")].every(
        (e) => e.scrollWidth <= e.clientWidth,
      ),
      signs: wrap.querySelectorAll(".hd-marked>.hd-sign").length,
      heads: wrap.querySelectorAll(".hd-th-sign").length,
    };
  });
  say(
    `${who} bars are as long as their figures say, and every drawing stands inside its cell`,
    seen.tracks && seen.lengths && seen.inside && seen.uncut && seen.signs > 5 && (phone || seen.heads === 3),
    JSON.stringify(seen),
  );
  if (!phone) {
    // Long figures in a column a person made narrow: the bars keep their lengths, and no figure is cut into another one.
    const narrow = await table.evaluate((wrap) => {
      const cells = [...wrap.querySelectorAll('[data-column="late"]')].filter((e) => e.querySelector(".hd-cellbar")),
        was = cells.map((e) => e.innerHTML);
      cells.forEach((e, i) => {
        const bar = e.querySelector(".hd-cellbar");
        bar.style.setProperty("--room", "14.5ch");
        bar.style.setProperty("--share", `${1 - i / 10}`);
        bar.lastElementChild.textContent = `EGP ${(12500 - i * 1250).toLocaleString("en")}.00`;
      });
      const long = cells.map((e) => e.querySelector(".hd-cellbar-line").getBoundingClientRect().width),
        whole = cells.every((e) => {
          const a = e.querySelector(".hd-cellbar").lastElementChild;
          return a.scrollWidth <= a.clientWidth + 1 && a.offsetHeight < 1.8 * parseFloat(getComputedStyle(a).fontSize);
        });
      // Narrower than its words: they take another line, and lose no digit.
      const tight = cells.every((e) => {
        const bar = e.querySelector(".hd-cellbar");
        bar.style.inlineSize = "70px";
        const words = document.createRange();
        words.selectNodeContents(bar.lastElementChild);
        const a = words.getBoundingClientRect(),
          b = bar.getBoundingClientRect();
        return a.left >= b.left - 1 && a.right <= b.right + 1;
      });
      cells.forEach((e, i) => (e.innerHTML = was[i]));
      return { long, whole, tight };
    });
    say(
      `${who} long figures leave the bars their lengths`,
      narrow.whole && narrow.tight && narrow.long.every((w, i) => Math.abs(w - narrow.long[0] * (1 - i / 10)) < 1),
      JSON.stringify(narrow),
    );
  }
  const bad = [...(await page.evaluate(faults)), ...(await page.evaluate(axe))];
  say(`${who} no faults`, bad.length === 0, bad.join(" | ").slice(0, 400));
  const first = await fill();
  await table.getByText(L("Line 2", "الخط 2"), { exact: true }).click();
  const second = await fill();
  say(`${who} each line fills in its own colour`, first !== second, `${first} ${second}`);
  await table.getByText(L("A line without orders", "خط بلا أوامر"), { exact: true }).click();
  const none = page.locator(".hd-table-none"),
    alone = (await none.locator("table,ul").count()) === 0 && (await none.evaluate((e) => e.offsetHeight)) < 160;
  await none.getByText(L("Line 1", "الخط 1"), { exact: true }).click();
  await table.waitFor();
  say(`${who} a line without orders is one sentence, with the way back over it`, alone);
  await context.close();
};
await Promise.all(
  [
    ["en", "light", 1280],
    ["ar", "dark", 1280],
    ["ar", "light", 390],
    ["en", "dark", 390],
  ].map(drawings),
);
/** The assistant as the whole of an application on a phone: the keyboard is played, the rest is pressed. */
const assistantAlone = async ([lang, theme, width, height, keys]) => {
  const who = `[${lang} ${theme} ${width}x${height} the assistant alone]`,
    L = (en, ar) => (lang === "ar" ? ar : en),
    context = await browser.newContext({
      viewport: { width, height },
      hasTouch: true,
      isMobile: true,
      reducedMotion: "reduce",
    });
  await context.addInitScript(axeSource);
  await context.addInitScript(() => {
    const seen = Object.assign(new EventTarget(), { width: innerWidth, height: innerHeight, scale: 1, offsetTop: 0 });
    Object.defineProperty(window, "visualViewport", { value: seen });
    window.keyboard = (size) => {
      seen.height = innerHeight - size;
      seen.dispatchEvent(new Event("resize"));
    };
  });
  const page = await context.newPage(),
    button = (name) => page.getByRole("button", { name, exact: true }),
    box = page.getByRole("textbox"),
    send = page.locator(".hd-askbox .hd-end"),
    at = (q) =>
      page.locator(q).evaluate((e) => {
        const r = e.getBoundingClientRect();
        return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, wide: r.width };
      }),
    fromEnd = () => page.locator(".hd-assistant-list").evaluate((e) => e.scrollHeight - e.scrollTop - e.clientHeight);
  await page.goto(`${base}?bare&lang=${lang}&theme=${theme}#demo-planning-ask`);
  await page.locator("main.hd-assistant").waitFor();
  say(`${who} nothing closes it`, (await button(L("Close", "إغلاق")).count()) === 0);
  const own = page.locator(".hd-answer-tools .hd-btn:not(.hd-btn-icon)").first();
  say(`${who} a button with words keeps its width`, await own.evaluate((e) => e.scrollWidth <= e.clientWidth + 1));
  const photo = (name) => ({
    name,
    mimeType: "image/svg+xml",
    buffer: Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"><rect width="9" height="9"/></svg>',
    ),
  });
  const camera = page.locator("input[capture]");
  await camera.setInputFiles(photo("image.svg"));
  await camera.setInputFiles(photo("image.svg"));
  await box.fill(Array(9).fill(L("Is this the right label?", "هل هذه هي الملصقة الصحيحة؟")).join("\n"));
  await button(L("Cut the connection", "اقطع الاتصال")).tap();
  await page.locator(".hd-assistant-line .hd-notice").waitFor();
  for (const [name, size] of [
    ["", 0],
    [" over the keyboard", keys],
  ]) {
    await page.evaluate((x) => keyboard(x), size);
    await page.waitForTimeout(100);
    const [title, foot, go] = [await at(".hd-assistant h1"), await at(".hd-askbox"), await at(".hd-askbox .hd-end")],
      end = height - size;
    say(
      `${who} its name, the box and the button that sends are in sight${name}`,
      title.top >= 0 && foot.bottom <= end && foot.left >= 0 && foot.right <= width && go.bottom <= end,
      JSON.stringify([title, foot, go, end]),
    );
    say(`${who} who is at the end stays there${name}`, (await fromEnd()) < 2, String(await fromEnd()));
  }
  await page.evaluate(() => (document.querySelector(".hd-assistant-list").scrollTop = 0));
  const latest = page.locator(".hd-assistant-down");
  if (await comes(async () => (await latest.count()) === 1))
    say(
      `${who} the button to the newest answer stands on the box`,
      (await at(".hd-assistant-down")).bottom <= (await at(".hd-assistant-foot")).top,
    );
  else say(`${who} the button to the newest answer comes`, false);
  say(
    `${who} that button is a small round sign with a name`,
    (await at(".hd-assistant-down")).wide <= 40 && (await latest.getAttribute("aria-label")) === L("Latest", "الأحدث"),
  );
  await page.evaluate(() => keyboard(0));
  say(`${who} without a connection nothing is sent`, await send.isDisabled());
  const bad = [...(await page.evaluate(faults)), ...(await page.evaluate(axe))];
  say(`${who} no faults`, bad.length === 0, bad.join(" | ").slice(0, 400));
  await button(L("Connect again", "وصّل الاتصال")).tap();
  say(
    `${who} the words and the photos are still there`,
    (await box.inputValue()).split("\n").length === 9 && (await page.locator(".hd-askbox .hd-shot img").count()) === 2,
  );
  const r = await send.boundingBox();
  for (const _ of [1, 2]) await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
  say(
    `${who} a double press sends once and does not stop the answer`,
    (await comes(async () => (await page.locator(".hd-question").count()) === 2)) &&
      !(await page.getByText(L("Stopped", "توقف"), { exact: false }).count()),
  );
  await page.locator("button.hd-shot").last().tap();
  say(`${who} a sent photo opens larger`, await comes(async () => (await page.getByRole("dialog").count()) === 1));
  await context.close();
};
await Promise.all(
  [
    ["en", "light", 390, 780, 300],
    ["ar", "dark", 360, 640, 280],
    ["ar", "light", 320, 568, 230],
  ].map(assistantAlone),
);
// The assistant as a part of a page: a height of its own, the wheel the page's but over the words, over the window and back to its place.
const assistantInPage = async ([lang, theme, width]) => {
  const context = await browser.newContext({ viewport: { width, height: 700 } }),
    page = await context.newPage(),
    L = (en, ar) => (lang === "ar" ? ar : en),
    who = `[${lang} ${theme} ${width} assistant in the page]`;
  page.setDefaultTimeout(4000);
  await page.goto(`${base}?bare&lang=${lang}&theme=${theme}#/assistant`);
  await page.evaluate(() => document.fonts.ready);
  await page.addScriptTag({ content: axeSource });
  const part = page.locator(".hd-assistant[data-inpage]"),
    down = () => page.evaluate(() => scrollY),
    place = () => part.evaluate((e) => Math.round(e.getBoundingClientRect().top + scrollY));
  await part.evaluate((e) => scrollBy(0, e.getBoundingClientRect().top - 80));
  const words = part.locator(".hd-assistant-list");
  const seen = await part.evaluate((e) => {
    const box = e.getBoundingClientRect(),
      foot = e.querySelector(".hd-assistant-foot").getBoundingClientRect(),
      list = e.querySelector(".hd-assistant-list");
    return {
      high: box.height <= innerHeight - 100 && box.height >= 360,
      holds: foot.bottom <= box.bottom + 1 && box.right <= innerWidth && box.left >= 0,
      reads: list.scrollHeight > list.clientHeight,
      focus: !e.contains(document.activeElement),
    };
  });
  say(
    `${who} it stands in the page and its words scroll in it`,
    Object.values(seen).every(Boolean),
    JSON.stringify(seen),
  );
  const head = await part.locator(".hd-assistant-head").boundingBox();
  await words.evaluate((e) => (e.scrollTop = 0));
  await page.mouse.move(head.x + head.width / 2, head.y + 8);
  const was = await down();
  await page.mouse.wheel(0, 40);
  say(
    `${who} the wheel over its head moves the page and not the words`,
    (await comes(async () => (await down()) > was)) && (await words.evaluate((e) => e.scrollTop === 0)),
  );
  const list = await words.boundingBox(),
    still = await down();
  await page.mouse.move(list.x + list.width / 2, list.y + 60);
  await page.mouse.wheel(0, 40);
  say(
    `${who} over the words it reads them`,
    (await comes(() => words.evaluate((e) => e.scrollTop > 0))) && (await down()) === still,
  );
  // On paper: all its answers one under the other, in their place between the other parts, whether or not it lay over the window.
  const paper = async (as) => {
    await page.emulateMedia({ media: "print" });
    const seen = await page.locator("section.hd-assistant").evaluate((e) => {
      const box = e.getBoundingClientRect(),
        said = [...e.querySelectorAll(".hd-assistant-list>:not(.hd-asks)")].map((x) => x.getBoundingClientRect()),
        list = e.querySelector(".hd-assistant-list");
      return {
        said: said.length >= 4 && said.every((r) => r.height > 0 && r.top >= box.top && r.bottom <= box.bottom + 1),
        whole: list.scrollHeight <= list.clientHeight + 1,
        flows: getComputedStyle(e).position !== "fixed",
        noGap: [...document.querySelectorAll(".hd-assistant-place")].every((x) => !x.offsetHeight),
      };
    });
    say(`${who} on paper ${as}`, Object.values(seen).every(Boolean), JSON.stringify(seen));
    await page.emulateMedia({ media: null });
  };
  await paper("from its place");
  if (width > 640) {
    const at = [await place(), await down()],
      long = () => page.evaluate(() => document.documentElement.scrollHeight),
      whole = await long();
    await part.getByRole("textbox").fill("late");
    await part.getByRole("button", { name: L("Full screen", "ملء الشاشة"), exact: true }).click();
    const full = page.locator("section.hd-assistant[data-full]");
    say(`${who} it goes over the window`, await comes(async () => (await full.count()) === 1));
    say(`${who} the page keeps its length under it`, (await long()) === whole, `${whole} ${await long()}`);
    await paper("from the whole window");
    // Drawn for paper, its buttons were hidden and lost the focus; a real print leaves it.
    await full.getByRole("textbox").focus();
    await page.keyboard.press("Escape");
    say(
      `${who} and back to its place, with what was typed`,
      (await comes(async () => (await part.count()) === 1)) &&
        `${[await place(), await down()]}` === `${at}` &&
        (await part.getByRole("textbox").inputValue()) === "late",
      `${at} ${await place()} ${await down()}`,
    );
  }
  const bad = [...(await page.evaluate(faults)), ...(await page.evaluate(axe))];
  say(`${who} no faults`, bad.length === 0, bad.join(" | ").slice(0, 400));
  // `fill` in a part of the page that has a height: on paper that part grows with it, and nothing is printed over it.
  await part.evaluate((e) => {
    e.dataset.inpage = e.dataset.part = "fill";
    e.parentElement.style.cssText =
      "display:flex;flex-direction:column;block-size:300px;min-block-size:0;overflow:hidden";
  });
  const held = await part.evaluate((e) => e.offsetHeight <= 300);
  await page.emulateMedia({ media: "print" });
  say(
    `${who} filling a part of the page it is whole on paper`,
    held &&
      (await part.evaluate((e) => {
        const list = e.querySelector(".hd-assistant-list").getBoundingClientRect(),
          end = e.parentElement.getBoundingClientRect().bottom;
        return list.height > 100 && list.bottom <= end + 1;
      })),
  );
  await context.close();
};
await Promise.all(
  [
    ["en", "light", 1280],
    ["ar", "dark", 1280],
    ["ar", "light", 390],
  ].map(assistantInPage),
);
await turnsDark();
await done();
console.log(`${passed} passed, ${failed.length} failed`);
if (failed.length) {
  console.log(failed.join("\n"));
  process.exitCode = 1;
}
