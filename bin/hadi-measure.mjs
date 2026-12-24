#!/usr/bin/env node
// Opens an application in a browser and measures what can be measured of the list S01 to S24 (skills/hadi/checklist.md).
//   node <the Hadi folder>/bin/hadi-measure.mjs http://localhost:3000 / /orders /stock
//   node <the Hadi folder>/bin/hadi-measure.mjs http://localhost:3000 scripts/measure.mjs --shots docs/shots
// The second form is for an application with a sign-in, a dark look, two languages or views behind a press. The file says how:
//   export const pages = { Orders: "/orders", "Orders, late": async (page) => { await page.goto("/orders"); await page.click("text=Late") } };
//   export const themes = ["light", "dark"], langs = ["en", "ar"];
//   export const start = async (page, { theme, lang }) => { sign in, and set the look and the language };
// It looks and moves the focus, and presses nothing by itself. Run it on the temporary version, with rows like the real ones.
// It needs Playwright (or playwright-core with Chrome), from the application's folder or this one.
import { existsSync, mkdirSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

/** The window, and how many rows S03 asks for in it. */
const SIZES = {
  "360×800": { width: 360, height: 800, touch: true },
  "390×844": { width: 390, height: 844, touch: true },
  "768×1024": { width: 768, height: 1024, touch: true },
  "1280×720": { width: 1280, height: 720, rows: 7 },
  "1890×930": { width: 1890, height: 930, rows: 13 },
};
const WIDTHS = [320, 360, 480, 600, 700, 820, 900, 1024, 1150];
const MEASURED = {
  S02: "the head and the total of a table stay in sight, and it runs to the foot of the window",
  S03: "rows in view",
  S04: "nothing scrolls sideways",
  S06: "nothing cut, covered or broken over two lines, one scroll bar, the ring of the focus",
  S07: "nothing moves when the data comes late",
  S08: "no column that is empty or says the same in every row",
  S15: "no empty cell and no null, one form for dates",
  S23: "controls of 44px on a phone",
  S24: "contrast of 4.5, or 3 for large words",
  Log: "no error on the page",
};
const LEFT = "S01 S05 S09 S10 S11 S12 S13 S14 S16 S17 S18 S19 S20 S21 S22";

/** Runs in the page. Everything that can be seen without touching it. */
function look({ need, touch, daily }) {
  const found = [];
  const say = (no, what) => found.push([no, what]);
  /** Of many alike the first is named, and the rest are counted. */
  const alike = new Map();
  const like = (no, what, kind, e) => {
    const key = `${no}${what}${kind}`;
    if (!alike.has(key)) alike.set(key, { no, what, e, n: 0 });
    alike.get(key).n++;
  };
  const words = window.__words;
  const name = window.__name;
  const all = (q, from = document) => [...from.querySelectorAll(q)];
  const css = new Map();
  const style = (e) => css.get(e) ?? css.set(e, getComputedStyle(e)).get(e);
  const page = document.scrollingElement;
  const above = function* (e) {
    for (let p = e.parentElement; p && p !== document.documentElement; p = p.parentElement) yield p;
  };
  const scrolls = (e, way = "Y") =>
    e !== page &&
    e !== document.body &&
    /auto|scroll/.test(style(e)[`overflow${way}`]) &&
    (way === "Y" ? e.scrollHeight > e.clientHeight + 1 : e.scrollWidth > e.clientWidth + 1);
  /** What of an element is not hidden by what it stands in. */
  const seen = (e, inWindow = true) => {
    const r = e.getBoundingClientRect();
    const box = { top: r.top, bottom: r.bottom, left: r.left, right: r.right };
    const cut = (c) => {
      box.top = Math.max(box.top, c.top);
      box.bottom = Math.min(box.bottom, c.bottom);
      box.left = Math.max(box.left, c.left);
      box.right = Math.min(box.right, c.right);
    };
    for (const p of above(e))
      if (p !== document.body && style(p).overflow !== "visible") cut(p.getBoundingClientRect());
    if (inWindow) cut({ top: 0, left: 0, bottom: innerHeight, right: innerWidth });
    return { ...box, width: Math.max(0, box.right - box.left), height: Math.max(0, box.bottom - box.top) };
  };
  const shown = (e) => {
    const r = e.getBoundingClientRect();
    return r.width > 1 && r.height > 1 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  };
  const top = (x, y) => document.elementFromPoint(x, y);
  const own = (e) => [...e.childNodes].filter((n) => n.nodeType === 3 && n.data.trim());

  // Tables
  const tables = all("table,[role=grid],[role=table],[role=treegrid]").filter(shown);
  for (const t of tables) {
    const isRow = (r) => shown(r) && !r.closest("thead,tfoot") && r.querySelector("td,[role=cell],[role=gridcell]");
    const rows = all("tr,[role=row]", t).filter(isRow);
    const total = Math.max(rows.length, Number(t.getAttribute("aria-rowcount")) - 1 || 0);
    if (total < 5) continue;
    const cells = rows.map((r) => all("td,th,[role=cell],[role=gridcell],[role=rowheader]", r));
    const heads = all("thead tr:last-child th,[role=columnheader]", t);
    const called = `the table "${(t.getAttribute("aria-label") || words(heads[0] ?? t)).slice(0, 24)}"`;
    const inView = rows.filter((r) => {
      const b = seen(r),
        whole = r.getBoundingClientRect().height;
      const at = b.width && top((b.left + b.right) / 2, (b.top + b.bottom) / 2);
      return b.height >= whole * 0.9 && at && r.contains(at);
    }).length;
    if (need && total > need && inView < need)
      say("S03", `${called} shows ${inView} rows of ${total}, ${need} are needed`);
    const side = [t, ...above(t)].find((e) => scrolls(e, "X"));
    if (side && daily) say("S04", `${called} scrolls sideways by ${side.scrollWidth - side.clientWidth}px`);
    if (inView < total) {
      const frame = [t, ...above(t)].find((e) => scrolls(e));
      // A table that scrolls inside ends at the foot of the window, or something stands under it.
      if (frame) {
        const foot = seen(frame).bottom;
        const under = all("body *").some((e) => own(e).length && shown(e) && seen(e).height && seen(e).top >= foot - 1);
        if (innerHeight - foot > 48 && !under)
          say("S02", `${Math.round(innerHeight - foot)}px stand empty under ${called}, which has more rows`);
      }
      if (need) {
        const by = frame ?? page,
          was = by.scrollTop;
        by.scrollTop = by.scrollHeight;
        const still = (e) => {
          const b = seen(e),
            at = b.height > 4 && b.width > 4 && top((b.left + b.right) / 2, (b.top + b.bottom) / 2);
          return !!at && (e.contains(at) || at.contains(e));
        };
        const head = heads.find((h) => shown(h) && seen(h, false).width);
        if (by.scrollTop > was + 40 && head && !still(head))
          say("S02", `the head of ${called} leaves when it is scrolled`);
        by.scrollTop = was;
        const sum = all("tfoot td,tfoot th", t).find((c) => shown(c) && words(c));
        if (sum && !still(sum)) say("S02", `the total of ${called} is out of sight until the last row`);
      }
    }
    heads.forEach((h, i) => {
      if (!words(h) || cells.some((c) => c.length !== heads.length)) return;
      const said = cells.map((c) => (c[i].querySelector("button,a,input,select,svg,img") ? null : words(c[i])));
      if (said.includes(null) || new Set(said).size > 1) return;
      say(
        "S08",
        `the column "${words(h)}" of ${called} ${said[0] ? `says "${said[0].slice(0, 20)}"` : "is empty"} in all ${rows.length} rows`,
      );
    });
    // A column of buttons may have none in a row.
    const acts = new Set(
      cells.flatMap((c) => c.flatMap((x, i) => (x.querySelector("button,a,input,select") ? [i] : []))),
    );
    const empty = cells.flatMap((c) =>
      c.filter((x, i) => !acts.has(i) && !words(x) && !x.querySelector("*") && !x.getAttribute("aria-label")),
    );
    if (empty.length) {
      const at = cells.find((c) => c.includes(empty[0])).indexOf(empty[0]);
      say("S15", `${called} has empty cells, the first under "${heads[at] ? words(heads[at]) : at + 1}"`);
    }
  }

  // Words
  const paint = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const colours = new Map();
  const rgba = (c) => {
    if (!colours.has(c)) {
      paint.clearRect(0, 0, 1, 1);
      paint.fillStyle = c;
      paint.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = paint.getImageData(0, 0, 1, 1).data;
      colours.set(c, [r, g, b, a / 255]);
    }
    return colours.get(c);
  };
  const over = ([r, g, b, a], [R, G, B]) => [r * a + R * (1 - a), g * a + G * (1 - a), b * a + B * (1 - a)];
  const light = (c) => {
    const [r, g, b] = c.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  // The page's own ground: not white where the browser itself draws the dark look.
  const probe = document.body.appendChild(document.createElement("i"));
  probe.style.cssText = "position:fixed;background-color:Canvas";
  const ground = rgba(getComputedStyle(probe).backgroundColor);
  probe.remove();
  /** The colour behind an element, or null where a picture or a gradient lies there. */
  const behind = (e) => {
    const layers = [];
    for (const p of [e, ...above(e), document.documentElement]) {
      if (style(p).backgroundImage !== "none") return null;
      const c = rgba(style(p).backgroundColor);
      if (c[3]) layers.push(c);
      if (c[3] === 1) break;
    }
    return layers.reverse().reduce((under, c) => over(c, under), ground);
  };
  /** Says so when the words of an element are too pale for what lies behind them. */
  const pale = (e, s) => {
    const back = e.closest(":disabled,[aria-disabled=true]") ? null : behind(e);
    if (!back) return;
    const faded = [e, ...above(e)].reduce(
        (o, p) => o * Number(style(p).opacity),
        s === style(e) ? 1 : Number(s.opacity),
      ),
      c = rgba(s.color),
      front = over([c[0], c[1], c[2], c[3] * faded], back),
      [a, b] = [light(front), light(back)].sort((x, y) => y - x),
      ratio = (a + 0.05) / (b + 0.05),
      size = parseFloat(s.fontSize),
      large = size >= 24 || (size >= 18.66 && Number(s.fontWeight) >= 700);
    if (ratio < (large ? 3 : 4.5) - 0.05) like("S24", `${ratio.toFixed(1)} is too little contrast`, s.color + back, e);
  };
  const dates = [
    ["2026-01-31", /\b\d{4}-\d{2}-\d{2}\b/],
    ["31-01-2026", /\b\d{2}-\d{2}-\d{4}\b/],
    ["31/01/2026", /\b\d{1,2}\/\d{1,2}\/\d{4}\b/],
    ["31.01.2026", /\b\d{1,2}\.\d{1,2}\.\d{4}\b/],
    ["31 Jan 2026", /\b\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{4}\b/],
    ["Jan 31, 2026", /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{1,2}, \d{4}\b/],
  ];
  const forms = {},
    broken = /\b(?:null|undefined|NaN|Invalid Date)\b|\[object Object\]/;
  for (const c of all("select")) {
    const o = [...c.options].find((x) => broken.test(x.text));
    if (o) say("S15", `"${o.text.match(broken)[0]}" is written in the choice "${o.text.slice(0, 40)}"`);
  }
  for (const e of all("body *")) {
    const text = own(e);
    if (!text.length || /^(SCRIPT|STYLE|NOSCRIPT|OPTION|TITLE)$/.test(e.tagName) || !shown(e)) continue;
    const s = style(e),
      said = text
        .map((n) => n.data)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
    const bad = said.match(broken);
    if (bad) say("S15", `"${bad[0]}" is written in ${name(e)}`);
    for (const [form, is] of dates) if (is.test(said)) forms[form] ??= name(e);
    const spoken = e.closest("[title],.hd-clip,.hd-sr,textarea");
    const range = document.createRange();
    range.selectNodeContents(text[0]);
    const lines = [...range.getClientRects()].filter((r) => r.width);
    // Cut by itself, or by what it stands in.
    if (!spoken && lines.length) {
      const hides = (p, way) => /hidden|clip/.test(style(p)[`overflow${way}`]);
      if (
        (hides(e, "X") && e.scrollWidth > e.clientWidth + 1) ||
        (hides(e, "Y") && e.scrollHeight > e.clientHeight + 3)
      )
        say("S06", `cut: ${name(e)}`);
      else
        for (const p of above(e)) {
          if (scrolls(p) || scrolls(p, "X")) break;
          const c = p.getBoundingClientRect(),
            [l] = lines,
            all =
              c.width < 2 ||
              c.height < 2 ||
              l.bottom <= c.top ||
              l.top >= c.bottom ||
              l.right <= c.left ||
              l.left >= c.right;
          if (all && hides(p, "X")) break;
          if (
            (hides(p, "X") && (l.right > c.right + 2 || l.left < c.left - 2)) ||
            (hides(p, "Y") && l.bottom > c.bottom + 3)
          ) {
            say("S06", `cut by ${name(p).slice(0, 24)}: ${name(e)}`);
            break;
          }
        }
    }
    if (
      !spoken &&
      s.display !== "inline" &&
      s.overflowX === "visible" &&
      e.clientWidth &&
      e.scrollWidth > e.clientWidth + 2
    )
      like("S06", "words run out of their place", `${e.tagName}${e.className}`, e);
    const [first] = lines,
      oneWord =
        /\d/.test(said) &&
        said.length < 24 &&
        /^[\p{L}\d.,:%/+\-–−# ]+$/u.test(said) &&
        !/\p{L}{3,}.* | .*\p{L}{4,}/u.test(said);
    if (oneWord && first && lines.some((l) => l.top > first.top + first.height / 2))
      like("S06", "over two lines", `${e.tagName}${e.className}`, e);
    pale(e, s);
  }
  for (const e of all("input,textarea"))
    if (e.placeholder && !e.value && shown(e)) pale(e, getComputedStyle(e, "::placeholder"));

  // Covered, and two scroll bars
  const controls = all(
    "a[href],button,input:not([type=hidden]),select,textarea,[role=button],[role=tab],[role=switch]",
  ).filter(shown);
  const lid = (e) => {
    const b = seen(e);
    if (b.width < 4 || b.height < 4) return null;
    const at = top((b.left + b.right) / 2, (b.top + b.bottom) / 2);
    return at && !e.contains(at) && !at.contains(e) && !at.closest("label")?.contains(e) ? at : null;
  };
  for (const e of controls) {
    if (style(e).pointerEvents === "none" || !lid(e)) continue;
    // What lies under a bar at the edge can be scrolled out from under it.
    e.scrollIntoView({ block: "center" });
    const at = lid(e);
    if (at) say("S06", `${name(e)} is covered by ${name(at)}`);
  }
  page.scrollTop = 0;
  if (page.scrollHeight > innerHeight + 1) {
    const inner = all("body *").find((e) => shown(e) && scrolls(e) && seen(e).height > innerHeight * 0.4);
    if (inner) say("S06", `two scroll bars: the page and ${name(inner).slice(0, 40)}`);
  }

  // A finger
  if (touch) {
    for (const e of controls) {
      const box = e.closest("label") ?? e,
        inText =
          e.tagName === "A" && style(e).display === "inline" && e.parentElement && words(e.parentElement) !== words(e),
        least = e.closest("td,th,li,[role=cell],[role=gridcell],[role=columnheader]") ? 32 : 44;
      if (inText || e.closest(".hd-sr,.hd-skip") || box.getBoundingClientRect().height >= least - 0.5) continue;
      box.scrollIntoView({ block: "center" });
      const r = box.getBoundingClientRect(),
        [x, y] = [(r.left + r.right) / 2, (r.top + r.bottom) / 2],
        reach = least / 2 - 1;
      // Some controls take a finger beyond what is drawn.
      if ([y - reach, y + reach].every((h) => box.contains(top(x, h)))) continue;
      like("S23", `${Math.round(r.height)}px high, ${least} are needed`, e.tagName + e.className, e);
    }
    page.scrollTop = 0;
  }
  for (const { no, what, e, n } of alike.values())
    say(no, `${what}: ${name(e)}${n > 1 ? ` and ${n - 1} like it` : ""}`);
  return { found, forms, tables: tables.length };
}

/** Runs in the page: how far it goes beyond the window, and what does. A phone draws a page smaller that is too wide, so the width comes from outside. */
function beyond(width) {
  const over = document.scrollingElement.scrollWidth - width;
  if (over <= 1) return null;
  const out = (e) => {
    const r = e.getBoundingClientRect();
    return r.width > 1 && r.height > 1 && (r.right > width + 1 || r.left < -1);
  };
  const who = [...document.querySelectorAll("body *")].filter(out).filter((e) => {
    for (let p = e.parentElement; p && p !== document.body; p = p.parentElement)
      if (getComputedStyle(p).overflowX !== "visible") return false;
    return ![...e.children].some(out);
  });
  return { over, who: who.slice(0, 2).map(window.__name).join(", ") };
}

/** Runs in the page, after a key was pressed, so that the focus shows as it does on the keyboard. */
function rings() {
  const bad = [];
  const name = window.__name;
  const drawn = (e) => {
    const s = getComputedStyle(e),
      f = getComputedStyle(e, "::after");
    return [
      s.outlineStyle,
      s.outlineWidth,
      s.outlineColor,
      s.boxShadow,
      s.borderColor,
      s.backgroundColor,
      s.textDecorationLine,
      f.outlineStyle,
      f.boxShadow,
    ].join();
  };
  const can = [...document.querySelectorAll("a[href],button,input:not([type=hidden]),select,textarea,[tabindex='0']")];
  const seen = can.filter((e) => {
    const r = e.getBoundingClientRect();
    return (
      !e.disabled &&
      r.width > 4 &&
      r.height > 4 &&
      r.top >= 0 &&
      r.bottom <= innerHeight &&
      e.checkVisibility({ opacityProperty: true, visibilityProperty: true })
    );
  });
  document.activeElement?.blur();
  for (const e of seen.slice(0, 80)) {
    const near = [e, e.parentElement, e.parentElement?.parentElement].filter(Boolean);
    const was = near.map(drawn).join();
    e.focus({ preventScroll: true });
    if (document.activeElement !== e) continue;
    const s = getComputedStyle(e);
    if (near.map(drawn).join() === was) bad.push(["S06", `nothing shows the focus on ${name(e)}`]);
    else if (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 1) {
      const out = parseFloat(s.outlineWidth) + parseFloat(s.outlineOffset),
        r = e.getBoundingClientRect();
      for (let p = e.parentElement; p && p !== document.body && out > 1; p = p.parentElement) {
        const o = getComputedStyle(p);
        if (o.position === "fixed") break;
        if (o.overflow === "visible") continue;
        const c = p.getBoundingClientRect(),
          atStart = Math.abs(p.scrollLeft) < 1,
          atEnd = Math.abs(p.scrollLeft) + p.clientWidth >= p.scrollWidth - 1,
          inside = r.top >= c.top - 1 && r.bottom <= c.bottom + 1 && r.left >= c.left - 1 && r.right <= c.right + 1;
        if (!inside) break;
        const sides = [
          p.scrollTop < 1 && r.top - out < c.top - 0.5 && "above",
          p.scrollTop + p.clientHeight >= p.scrollHeight - 1 && r.bottom + out > c.bottom + 0.5 && "below",
          atStart && atEnd && (r.left - out < c.left - 0.5 || r.right + out > c.right + 0.5) && "beside",
        ].filter(Boolean);
        if (sides.length) {
          bad.push(["S06", `the ring of the focus is cut ${sides.join(" and ")} on ${name(e)}`]);
          break;
        }
      }
    }
    e.blur();
  }
  return bad;
}

/** Runs before the page: how a thing is named in the report, and what moved by itself. */
function watch() {
  window.__words = (e) => (e.innerText ?? e.textContent ?? "").replace(/\s+/g, " ").trim();
  window.__name = (e) => {
    const said = e.getAttribute("aria-label") || window.__words(e) || e.placeholder || e.name || "";
    return `${e.tagName.toLowerCase()}${e.id ? `#${e.id}` : ""}${said && ` "${said.slice(0, 32)}"`}`;
  };
  window.__moved = [];
  new PerformanceObserver((list) => {
    for (const shift of list.getEntries())
      for (const { node, previousRect: a, currentRect: b } of shift.sources ?? []) {
        const e = node?.nodeType === 1 ? node : node?.parentElement;
        if (!e?.isConnected || !a.height || !b.height) continue;
        const [down, side] = [Math.round(b.top - a.top), Math.round(b.left - a.left)];
        if (Math.max(Math.abs(down), Math.abs(side)) > 4)
          window.__moved.push([window.__name(e), Math.abs(down) > 4 ? down : side, Math.min(a.top, b.top) + scrollY]);
      }
  }).observe({ type: "layout-shift", buffered: true });
}

/** Opens every page in every window and gives what was found: Map of "S06 what" to where. */
export async function measure(browser, address, plan, { shots, late = 400 } = {}) {
  const pages = Object.entries(plan.pages),
    themes = plan.themes ?? ["light"],
    langs = plan.langs ?? [""];
  const found = new Map(),
    forms = new Map(),
    alike = new Map();
  let views = 0,
    tables = 0;
  const note = (no, what, where) => {
    const key = `${no}\t${what}`;
    found.set(key, [...new Set([...(found.get(key) ?? []), where])]);
  };
  const jobs = Object.keys(SIZES).flatMap((size) =>
    langs.flatMap((lang) =>
      themes.filter((t) => t === themes[0] || size === "1280×720").map((theme) => ({ size, lang, theme })),
    ),
  );
  const one = async ({ size, lang, theme }) => {
    const { width, height, rows, touch = false } = SIZES[size];
    const context = await browser.newContext({
      baseURL: address,
      viewport: { width, height },
      hasTouch: touch,
      isMobile: touch,
      colorScheme: theme === "dark" ? "dark" : "light",
      reducedMotion: "reduce",
      ...(lang && { locale: lang }),
    });
    await context.addInitScript(watch);
    const first = await context.newPage();
    if (plan.start) await plan.start(first, { theme, lang, size });
    await first.close();
    // The answers come late, as on a slow day: what jumps then is seen.
    await context.route("**/*", async (route) => {
      if (/^(fetch|xhr)$/.test(route.request().resourceType())) await new Promise((r) => setTimeout(r, late));
      await route.continue().catch(() => {});
    });
    for (const [title, to] of pages) {
      const page = await context.newPage(),
        where = [title, size, lang, themes.length > 1 && theme].filter(Boolean).join(" ");
      page.on("pageerror", (e) => note("Log", e.message.split("\n")[0].slice(0, 140), where));
      page.on("console", (m) => m.type() === "error" && note("Log", m.text().slice(0, 140), where));
      try {
        if (typeof to === "function") await to(page, { theme, lang, size });
        else {
          const answer = await page.goto(to, { waitUntil: "load" });
          if (answer && !answer.ok()) throw new Error(`it answers ${answer.status()}`);
        }
        await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(150);
        if (shots) await page.screenshot({ path: join(shots, `${where.replace(/[^\p{L}\d×]+/gu, "-")}.png`) });
        const moved = typeof to === "string" ? await page.evaluate(() => window.__moved) : [];
        const wide = async (w, at) => {
          const out = await page.evaluate(beyond, w);
          if (out) note("S04", `the page scrolls sideways: ${out.who}`, `${at}, by ${out.over}px`);
        };
        await wide(width, where);
        const saw = await page.evaluate(look, { need: rows, touch, daily: size === "1280×720" });
        const plain = theme === themes[0];
        // Everything under what jumped jumps too: one line for a view, by the first thing on the page.
        if (plain && moved.length) {
          const [what, by] = moved.toSorted((a, b) => a[2] - b[2])[0];
          note("S07", `${what} and what is under it moved by itself`, `${where}, by ${by}px`);
        }
        for (const [no, what] of saw.found) if (plain || no === "S24") note(no, what, where);
        for (const [form, at] of Object.entries(saw.forms)) forms.set(form, forms.get(form) ?? `${at} on ${title}`);
        tables += saw.tables;
        if (size === "1280×720") {
          const back = await page.evaluate(() =>
            [...document.querySelectorAll("body,body *")]
              .slice(0, 300)
              .map((e) => getComputedStyle(e).color + getComputedStyle(e).backgroundColor)
              .join(),
          );
          alike.set(`${title} ${lang}`, new Set([...(alike.get(`${title} ${lang}`) ?? []), back]));
          if (plain) {
            await page.keyboard.press("Tab");
            for (const [no, what] of await page.evaluate(rings)) note(no, what, where);
            // Every width between a phone and this one: a page breaks between the usual sizes.
            for (const w of WIDTHS) {
              await page.setViewportSize({ width: w, height });
              await page.waitForTimeout(100);
              await wide(w, `${title} ${w}`);
            }
          }
        }
        views++;
      } catch (e) {
        note("Not opened", e.message.split("\n")[0].slice(0, 160), where);
      }
      await page.close();
    }
    await context.close();
  };
  await Promise.all(
    [1, 2, 3, 4].map(async () => {
      for (let job = jobs.shift(); job; job = jobs.shift()) await one(job);
    }),
  );
  if (forms.size > 1)
    note(
      "S15",
      `dates in ${forms.size} forms: ${[...forms].map(([f, at]) => `${f} in ${at}`).join("; ")}`,
      "all pages",
    );
  const unseen = [];
  if (themes.length < 2) unseen.push("the dark look: the file names no themes");
  else if ([...alike.values()].every((c) => c.size === 1))
    unseen.push("the dark look: the pages came out the same, so start did not set it");
  if (langs.length < 2) unseen.push("a second language: the file names no langs");
  if (!tables) unseen.push("S02 and S03: no table was found");
  return { found, views, unseen };
}

/** What a person reads: what was found, by the number of the remark, then what is still to be looked at. */
export function told({ found, views, unseen }) {
  const by = {};
  for (const [key, where] of found) {
    const [no, what] = key.split("\t");
    (by[no] ??= []).push(
      `- ${what} [${where.slice(0, 2).join("; ")}${where.length > 2 ? `; ${where.length - 2} more` : ""}]`,
    );
  }
  const lines = [`${views} views were opened.`];
  for (const no of ["Not opened", ...Object.keys(MEASURED)]) {
    if (by[no])
      lines.push(
        "",
        `${no}: ${by[no].length} found${MEASURED[no] ? ` (${MEASURED[no]})` : ""}`,
        ...by[no].slice(0, 15),
      );
    if (by[no]?.length > 15) lines.push(`- and ${by[no].length - 15} more`);
  }
  const clean = Object.keys(MEASURED).filter((no) => !by[no]);
  lines.push("", `Measured and nothing found: ${clean.join(" ") || "none"}`);
  if (unseen.length) lines.push(...unseen.map((u) => `Not measured: ${u}`));
  lines.push(`Still by eye or by hand: ${LEFT}, and S02 S06 S08 S15 S23 S24 for what a measure does not see.`);
  return lines.join("\n");
}

/** Playwright from the application, from here, or the one of the machine. */
async function chromium() {
  const places = [
    join(process.cwd(), "x"),
    fileURLToPath(import.meta.url),
    ...(process.env.NODE_PATH ?? "")
      .split(":")
      .filter(Boolean)
      .map((p) => join(p, "x")),
  ];
  for (const place of places)
    for (const kit of ["playwright", "@playwright/test", "playwright-core"])
      try {
        const { chromium: own } = createRequire(place)(kit);
        if (process.env.CHROMIUM) return await own.launch({ executablePath: process.env.CHROMIUM });
        return await own.launch().catch(() => own.launch({ channel: "chrome" }));
      } catch {}
  throw new Error(
    "Playwright was not found, or it has no browser: npm install --no-save playwright && npx playwright install chromium",
  );
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2),
    at = args.indexOf("--shots"),
    shots = at < 0 ? null : resolve(args.splice(at, 2)[1] ?? "shots"),
    [address, ...rest] = args;
  if (!/^https?:/.test(address ?? "") || !rest.length) {
    console.error(
      "node hadi-measure.mjs http://localhost:3000 <pages, such as / /orders, or a file .mjs> [--shots <folder>]",
    );
    process.exit(2);
  }
  const file = rest.length === 1 && /\.m?js$/.test(rest[0]) && existsSync(rest[0]);
  const plan = file
    ? await import(pathToFileURL(resolve(rest[0])))
    : { pages: Object.fromEntries(rest.map((p) => [p, p])) };
  if (shots) mkdirSync(shots, { recursive: true });
  const browser = await chromium();
  try {
    const result = await measure(browser, address, plan, { shots });
    console.log(told(result));
    process.exitCode = result.found.size ? 1 : 0;
  } finally {
    await browser.close();
  }
}
