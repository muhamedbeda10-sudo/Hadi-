#!/usr/bin/env node
// Opens an application in a browser and measures the ten remarks a program can measure (skills/hadi/checklist.md).
//   node <the Hadi folder>/bin/hadi-measure.mjs http://localhost:3000 / /orders /stock
//   node <the Hadi folder>/bin/hadi-measure.mjs http://localhost:3000 scripts/measure.mjs --pictures docs/shots
// --pictures keeps two pictures of each view, on a desk and on a phone, under names that stay, and what was found in measures.md beside
// them: committed, GitHub shows each beside the one before. --shots <folder> keeps every window, look and language, to look at here.
// The second form is for an application with a sign-in, a dark look, two languages or views behind a press. The file says how:
//   export const pages = { Orders: "/orders", "Orders, late": async (page) => { await page.goto("/orders"); await page.click("text=Late") } };
//   export const themes = ["light", "dark"], langs = ["en", "ar"];
//   export const start = async (page, { theme, lang }) => { sign in, and set the look and the language };
// It opens each page as a visitor does, scrolls, and moves the focus; it presses only Tab. Once a page is open, whatever is
// not a reading (POST and the like, a message over an open line) is held back, so a field that saves by itself changes nothing. What the file's own steps
// press is theirs. Run it on the temporary version, with rows like the real ones.
// It needs Playwright (or playwright-core with Chrome), from the application's folder or this one.
import { existsSync, mkdirSync, realpathSync, writeFileSync } from "node:fs";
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
/** The two windows whose pictures stay in the repository. */
const KEPT = { "1280×720": "desk", "390×844": "phone" };
const WIDTHS = Array.from({ length: 24 }, (_, i) => 320 + i * 40);
const MEASURED = {
  S01: "the page's name is not written where the menu shows it, and no large place stands empty",
  S02: "the head and the total of a table (its tfoot) stay in sight, and it runs to the foot of the window",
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

/** Runs in the page. Everything that can be seen without touching it. `ran` names what was measured, `skipped` what could not be. */
function look({ need, touch, daily }) {
  const found = [],
    ran = new Set(["S04", "S06", "S15", "S24", "Log"]),
    skipped = [];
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
  // Behind an open window nothing can be used, so only the window is measured.
  const root = window.__root();
  const all = (q, from = root) => [...from.querySelectorAll(q)];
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
  const places = all("body *")
    .filter((e) => e.scrollTop || e.scrollLeft)
    .map((e) => [e, e.scrollTop, e.scrollLeft]);
  const back = () => {
    page.scrollTop = 0;
    for (const [e, y, x] of places) [e.scrollTop, e.scrollLeft] = [y, x];
  };

  // Tables
  const tables = all("table,[role=grid],[role=table],[role=treegrid]").filter(shown);
  const CELL = "td,[role=cell],[role=gridcell]";
  // A row drawn as display: contents has no place of its own: its first cell has.
  const face = (r) => (r.getBoundingClientRect().height ? r : r.querySelector(CELL));
  let rowsOf = 0;
  for (const t of tables) {
    // A row that spans the columns heads a group or holds the place of rows that are not drawn.
    const isRow = (r) =>
      r.querySelector(CELL) &&
      shown(face(r)) &&
      !r.closest("thead,tfoot,[aria-hidden=true]") &&
      ![...r.children].some((c) => c.colSpan > r.children.length);
    const rows = all("tr,[role=row]", t).filter(isRow);
    const total = Math.max(rows.length, Number(t.getAttribute("aria-rowcount")) - 1 || 0);
    rowsOf += total;
    if (total < 5 || !rows.length) continue;
    const cells = rows.map((r) => all("td,th,[role=cell],[role=gridcell],[role=rowheader]", r));
    const heads = all("thead tr:last-child th,[role=columnheader]", t);
    const called = `the table "${(t.getAttribute("aria-label") || words(heads[0] ?? t)).slice(0, 24)}"`;
    const inView = rows.filter((r) => {
      const b = seen(face(r)),
        whole = face(r).getBoundingClientRect().height;
      const at = b.width && top((b.left + b.right) / 2, (b.top + b.bottom) / 2);
      return b.height >= whole * 0.9 && at && r.contains(at);
    }).length;
    // A second table lower on the page is reached by scrolling, and is not held to the rows of the first screen.
    const lower = ran.has("S03") && t.getBoundingClientRect().top > innerHeight;
    if (need) ran.add("S02").add("S03");
    ran.add("S08");
    if (need && !lower && total > need && inView < need)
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
        // To the end of this table, not of all that stands under it.
        if (by === t) by.scrollTop = by.scrollHeight;
        else t.scrollIntoView({ block: "end" });
        const still = (e) => {
          const b = seen(e),
            at = b.height > 4 && b.width > 4 && top((b.left + b.right) / 2, (b.top + b.bottom) / 2);
          return !!at && (e.contains(at) || at.contains(e));
        };
        const head = heads.find((h) => shown(h) && seen(h, false).width);
        if (by.scrollTop > was + 40 && head && !still(head))
          say("S02", `the head of ${called} leaves when it is scrolled`);
        by.scrollTop = was;
        back();
        const sum = all("tfoot td,tfoot th", t).find((c) => shown(c) && words(c));
        if (sum && !lower && !still(sum)) say("S02", `the total of ${called} is out of sight until the last row`);
        if (!sum) skipped.push("S02 for a total that stands in no tfoot");
      }
    }
    heads.forEach((h, i) => {
      if (rows.length < 5 || !words(h) || cells.some((c) => c.length !== heads.length)) return;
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
  const OVER = "S24 for words in a drawing, or over a picture, a gradient or another block";
  /** Does something that the element does not stand in lie behind it? */
  const onOther = (e) => {
    e.scrollIntoView({ block: "center" });
    const b = seen(e),
      under = document.elementsFromPoint((b.left + b.right) / 2, (b.top + b.bottom) / 2);
    return under
      .slice(under.indexOf(e) + 1)
      .some((p) => !p.contains(e) && (style(p).backgroundImage !== "none" || rgba(style(p).backgroundColor)[3]));
  };
  /** Says so when the words of an element are too pale for what lies behind them. */
  const pale = (e, s) => {
    if (e.closest(":disabled,[aria-disabled=true]")) return;
    const back = e.closest("svg") ? null : behind(e);
    if (!back) return skipped.push(OVER);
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
    if (ratio >= (large ? 3 : 4.5) - 0.05) return;
    if (onOther(e)) skipped.push(OVER);
    else like("S24", `${ratio.toFixed(1)} is too little contrast`, s.color + back, e);
  };
  const dates = [
    ["2026-01-31", /\b\d{4}-\d{2}-\d{2}\b/],
    ["31-01-2026", /\b\d{2}-\d{2}-\d{4}\b/],
    ["31/01/2026", /\b\d{1,2}\/\d{1,2}\/\d{4}\b/],
    ["31.01.2026", /\b\d{1,2}\.\d{1,2}\.\d{4}\b/],
    ["31 Jan 2026", /\b\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{4}\b/],
    ["Jan 31, 2026", /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{1,2}, \d{4}\b/],
    [
      "31 يناير 2026",
      /\d{1,2} (?:يناير|فبراير|مارس|أبريل|ابريل|مايو|يونيو|يوليو|أغسطس|اغسطس|سبتمبر|أكتوبر|اكتوبر|نوفمبر|ديسمبر),? \d{4}/,
    ],
  ];
  /** Arabic digits count as the digits they are. */
  const latin = (t) => t.replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660).replace(/[\u200e\u200f]/g, "");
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
    for (const [form, is] of dates) if (is.test(latin(said))) forms[form] ??= name(e);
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
    // Only the words themselves: a badge at the corner of a button may stand out of it.
    const box = e.getBoundingClientRect();
    if (
      !spoken &&
      s.display !== "inline" &&
      s.overflowX === "visible" &&
      e.clientWidth &&
      lines.some((l) => l.right > box.right + 2 || l.left < box.left - 2)
    )
      like("S06", "words run out of their place", `${e.tagName}${e.className}`, e);
    const [first] = lines,
      oneWord =
        /\d/.test(latin(said)) &&
        said.length < 24 &&
        /^[\p{L}\p{Nd}.,:%/+\-–−# ]+$/u.test(said) &&
        !/\p{L}{3,}.* | .*\p{L}{4,}/u.test(said);
    if (oneWord && first && lines.some((l) => l.top > first.top + first.height / 2))
      like("S06", "over two lines", `${e.tagName}${e.className}`, e);
    pale(e, s);
  }
  for (const e of all("input:not([type=checkbox],[type=radio],[type=range],[type=color],[type=file]),textarea,select"))
    if (shown(e) && (e.value || e.placeholder)) pale(e, e.value ? style(e) : getComputedStyle(e, "::placeholder"));
  back();

  // Covered, and two scroll bars
  const controls = all(
    "a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=tab],[role=switch]",
  ).filter(shown);
  const lid = (e) => {
    const b = seen(e);
    if (b.width < 4 || b.height < 4) return null;
    const at = top((b.left + b.right) / 2, (b.top + b.bottom) / 2);
    return at && !e.contains(at) && !at.contains(e) && !at.closest("label")?.contains(e) ? at : null;
  };
  for (const e of controls) {
    if (style(e).pointerEvents === "none" || (seen(e).height > 4 && !lid(e))) continue;
    // What is further down comes into view, and what lies under a bar at the edge can be scrolled out from under it.
    e.scrollIntoView({ block: "center" });
    const at = lid(e);
    if (at) say("S06", `${name(e)} is covered by ${name(at)}`);
    // Each is tried from the top: a bar that is covered there may lie free at the end of the page.
    back();
  }
  back();
  const bars = all("body *").filter((e) => shown(e) && scrolls(e) && seen(e).height > innerHeight * 0.4);
  const inner = bars.find((e) => bars.some((o) => o !== e && o.contains(e)));
  if (page.scrollHeight > innerHeight + 1 && !/hidden|clip/.test(style(document.body).overflowY) && bars.length)
    say("S06", `two scroll bars: the page and ${name(bars[0]).slice(0, 40)}`);
  else if (inner) say("S06", `two scroll bars, one in the other: ${name(inner).slice(0, 40)}`);

  // The page's name, and what stands empty. On a phone the menu is out of sight, and a short page is no waste.
  const main = root === document && need && document.querySelector("main,[role=main]");
  if (main && shown(main)) {
    ran.add("S01");
    const here = [...document.querySelectorAll("nav [aria-current=page],aside [aria-current=page]")].filter(
        // The last step of a path over the page is marked too, and is no menu.
        (e) => shown(e) && !main.contains(e),
      ),
      menu = new Set(
        here
          .flatMap((e) => [e.getAttribute("aria-label"), e.title, ...(e.innerText ?? "").split("\n")])
          .map((w) => w?.trim())
          .filter(Boolean),
      );
    for (const h of all("h1,h2,[role=heading]", main))
      if (shown(h) && menu.has(words(h)) && seen(h).height > 4)
        say("S01", `the page's name is written on the page, and the menu shows it: ${name(h)}`);
    // The largest piece of the page in view that holds nothing, counted in squares.
    const at = seen(main),
      one = 32,
      wide = Math.floor(at.width / one),
      high = Math.floor(at.height / one),
      full = Array.from({ length: high }, () => Array(wide).fill(false)),
      mark = (r) => {
        for (let y = Math.max(0, Math.floor((r.top - at.top) / one)); y < high && at.top + y * one < r.bottom - 1; y++)
          for (
            let x = Math.max(0, Math.floor((r.left - at.left) / one));
            x < wide && at.left + x * one < r.right - 1;
            x++
          )
            full[y][x] = true;
      };
    let parts = 0;
    for (const e of all("*", main)) {
      if (!shown(e)) continue;
      if (e.matches("button,input,select,textarea,tr,[role=row],svg,img,canvas") || own(e).length) parts++;
      if (!e.childNodes.length && (style(e).backgroundImage !== "none" || rgba(style(e).backgroundColor)[3])) {
        // A bar drawn as a plain coloured block.
        mark(seen(e));
        parts++;
      } else if (e.matches("tr,[role=row],button,input,select,textarea,a[href],svg,img,canvas,video,iframe,object"))
        mark(seen(e));
      else
        for (const n of own(e)) {
          const range = document.createRange();
          range.selectNodeContents(n);
          for (const r of range.getClientRects()) mark(r);
        }
    }
    const depth = Array(wide).fill(0);
    let most = { n: 0 };
    for (let y = 0; y < high; y++) {
      for (let x = 0; x < wide; x++) depth[x] = full[y][x] ? 0 : depth[x] + 1;
      for (let x = 0; x < wide; x++)
        for (let to = x, low = Infinity; to < wide && (low = Math.min(low, depth[to])); to++)
          if (low * (to - x + 1) > most.n) most = { n: low * (to - x + 1), w: to - x + 1, h: low };
    }
    // A short list, three figures and a page of settings are right as they are. What is told is a page that has next to nothing
    // on it, or one that waits to be told what to show, in the place of what it could show.
    const waits = parts < 6 || all(".hd-empty:not([role=alert])", main).some(shown);
    // More room is left on the larger window by a page that is right on the smaller.
    const share = most.n / (wide * high || 1);
    if (waits && share >= (innerWidth < 1600 ? 0.5 : 0.65))
      say(
        "S01",
        `${Math.round(share * 100)}% of the page stands empty in one piece of ${most.w * one}×${most.h * one}px: show there what the page is for`,
      );
  }

  // A finger
  if (touch) {
    ran.add("S23");
    for (const e of controls) {
      const box = e.closest("label") ?? e,
        inText =
          e.tagName === "A" && style(e).display === "inline" && e.parentElement && words(e.parentElement) !== words(e),
        // A short word is narrow and still easy to press; a sign of 24px or less is not.
        slimmest = 24,
        least = e.closest("td,th,li,[role=cell],[role=gridcell],[role=columnheader]") ? 32 : 44;
      if (inText || e.closest(".hd-sr,.hd-skip")) continue;
      const { width: w, height: h } = box.getBoundingClientRect();
      if (h >= least - 0.5 && w >= slimmest - 0.5) continue;
      box.scrollIntoView({ block: "center" });
      const r = box.getBoundingClientRect(),
        [x, y] = [(r.left + r.right) / 2, (r.top + r.bottom) / 2],
        reach = least / 2 - 1;
      // Some controls take a finger beyond what is drawn.
      const low = h < least - 0.5 && ![y - reach, y + reach].every((v) => box.contains(top(x, v))),
        slim = w < slimmest - 0.5 && ![x - 11, x + 11].every((v) => box.contains(top(v, y)));
      if (low || slim)
        like(
          "S23",
          `${Math.round(low ? h : w)}px ${low ? "high" : "wide"}, ${low ? least : slimmest} are needed`,
          e.tagName + e.className,
          e,
        );
    }
    back();
  }
  for (const { no, what, e, n } of alike.values())
    say(no, `${what}: ${name(e)}${n > 1 ? ` and ${n - 1} like it` : ""}`);
  if (all("iframe").some((f) => shown(f) && f.clientHeight > 100)) skipped.push("what stands in a frame (iframe)");
  const title = words(root.querySelector("h1") ?? document.createElement("i")) || document.title;
  return {
    found,
    forms,
    ran: [...ran],
    skipped,
    is: `"${title.slice(0, 40)}", ${tables.length} tables, ${rowsOf} rows${root === document ? "" : ", an open window alone"}${all("input[type=password]").some(shown) ? ", a field for a password" : ""}`,
  };
}

/**
 * Runs in the page: how far it goes beyond the window, and what does. Where the page itself does not scroll, the large frame
 * that holds it counts. A phone draws a page smaller that is too wide, so the width comes from outside.
 */
function beyond(width) {
  const css = (e) => getComputedStyle(e);
  const page = document.scrollingElement,
    held = [document.documentElement, document.body].some((e) => /hidden|clip/.test(css(e).overflowX));
  // Where nothing scrolls to the edge, a shape without words and a closed panel that waits outside are no fault.
  const parked = (x) => {
    const use = "a[href],button,input,select,textarea";
    if (!x.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return true;
    if (!window.__words(x) && !x.matches(use) && !x.querySelector(use)) return true;
    if (x.getBoundingClientRect().left < width - 1 && x.getBoundingClientRect().right > 1) return false;
    for (let p = x; p && p !== document.body; p = p.parentElement)
      if (/absolute|fixed/.test(css(p).position)) return true;
    return false;
  };
  const wide = (e, by) => {
    const edge = e === page ? { left: 0, right: width } : e.getBoundingClientRect();
    const out = (x) => {
      const r = x.getBoundingClientRect();
      return r.width > 1 && r.height > 1 && (r.right > edge.right + 1 || r.left < edge.left - 1);
    };
    const who = [...e.querySelectorAll("*")].filter(out).filter((x) => {
      for (let p = x.parentElement; p && p !== e && p !== document.body; p = p.parentElement)
        if (css(p).overflowX !== "visible") return false;
      return ![...x.children].some(out) && !(e === page && held && parked(x));
    });
    // A table or a plan over days may scroll in its own frame.
    if (e !== page && (!who.length || who.every((x) => x.closest("table,[role=grid],[role=table],[role=treegrid]"))))
      return null;
    return { over: by, held: e === page && held, who: who.slice(0, 2).map(window.__name).join(", ") };
  };
  const over = page.scrollWidth - width;
  if (over > 1) {
    const found = wide(page, over);
    if (!held || found.who) return found;
  }
  for (const e of document.querySelectorAll("body *")) {
    if (e.clientHeight < innerHeight * 0.6 || e.clientWidth < width * 0.6 || e.scrollWidth <= e.clientWidth + 1)
      continue;
    const found = /auto|scroll/.test(css(e).overflowX) && wide(e, e.scrollWidth - e.clientWidth);
    if (found) return found;
  }
  return null;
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
  const can = [
    ...window
      .__root()
      .querySelectorAll("a[href],button,input:not([type=hidden]),select,textarea,summary,[tabindex='0']"),
  ];
  const seen = can.filter((e) => {
    const r = e.getBoundingClientRect();
    return (
      !e.disabled &&
      r.width > 4 &&
      r.height > 4 &&
      e.checkVisibility({ opacityProperty: true, visibilityProperty: true })
    );
  });
  document.activeElement?.blur();
  for (const e of seen.slice(0, 200)) {
    e.scrollIntoView({ block: "nearest", inline: "nearest" });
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
  return { bad, more: seen.length > 200 };
}

/** Runs in the page once it stands: what is measured is the end of a movement, not its middle. */
function still() {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(
    "*,*::before,*::after{transition:none!important;animation-duration:0s!important;animation-delay:0s!important;scroll-behavior:auto!important}",
  );
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  window.__still = true;
}

/** Runs before the page: how a thing is named in the report, and what moved by itself. */
function watch() {
  window.__words = (e) => (e.innerText ?? e.textContent ?? "").replace(/\s+/g, " ").trim();
  window.__name = (e) => {
    const said = e.getAttribute("aria-label") || window.__words(e) || e.placeholder || e.name || "";
    return `${e.tagName.toLowerCase()}${e.id ? `#${e.id}` : ""}${said && ` "${said.slice(0, 32)}"`}`;
  };
  window.__root = () =>
    [...document.querySelectorAll("dialog:modal,[aria-modal=true]")]
      .filter((e) => {
        const r = e.getBoundingClientRect();
        return (
          e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
          r.width > 1 &&
          r.height > 1 &&
          r.right > 0 &&
          r.bottom > 0 &&
          r.left < innerWidth &&
          r.top < innerHeight
        );
      })
      .at(-1) ?? document;
  // While it is measured nothing is sent: not when the page is closed, and not over an open line.
  for (const kind of ["pagehide", "visibilitychange", "beforeunload"])
    addEventListener(kind, (e) => window.__still && e.stopImmediatePropagation(), true);
  const send = WebSocket.prototype.send;
  WebSocket.prototype.send = function (...what) {
    if (!window.__still) send.apply(this, what);
  };
  // Whether something was pressed on the way here.
  for (const kind of ["pointerdown", "keydown", "input", "click"])
    addEventListener(kind, () => (window.__pressed = true), true);
  // The letters of the page's own font take another width: that is no late count or row.
  window.__fonts = [];
  document.fonts.addEventListener("loadingdone", () => window.__fonts.push(performance.now()));
  window.__moved = [];
  new PerformanceObserver((list) => {
    for (const shift of list.getEntries())
      for (const { node, previousRect: a, currentRect: b } of shift.sources ?? []) {
        const e = node?.nodeType === 1 ? node : node?.parentElement;
        if (!e?.isConnected || !a.height || !b.height) continue;
        const [down, side] = [Math.round(b.top - a.top), Math.round(b.left - a.left)];
        if (Math.max(Math.abs(down), Math.abs(side)) > 4)
          window.__moved.push([
            window.__name(e),
            Math.abs(down) > 4 ? down : side,
            Math.min(a.top, b.top) + scrollY,
            shift.startTime,
          ]);
      }
  }).observe({ type: "layout-shift", buffered: true });
}

const plainName = (title) => title.replace(/[^\p{L}\d]+/gu, "-").replace(/^-|-$/g, "") || "home";
/** The name of a view's picture. Two views that would share one get a number, in the order they are named. */
export function called(title, pages) {
  const same = pages.map(([t]) => t).filter((t) => plainName(t).toLowerCase() === plainName(title).toLowerCase());
  return plainName(title) + (same.indexOf(title) > 0 ? `-${same.indexOf(title) + 1}` : "");
}

/** Opens every page in every window and gives what was found: Map of "S06 what" to where. */
export async function measure(browser, address, plan, { shots, pictures, late = 400 } = {}) {
  const pages = Object.entries(plan.pages),
    themes = plan.themes ?? ["light"],
    langs = plan.langs ?? [""];
  const found = new Map(),
    forms = new Map(),
    alike = new Map(),
    ran = new Set(),
    unseen = new Map(),
    seen = new Map(),
    base = address.replace(/\/+$/, "");
  let views = 0;
  const add = (map, key, where) => map.set(key, (map.get(key) ?? new Set()).add(where));
  const note = (no, what, where) => add(found, `${no}\t${what}`, where);
  const jobs = Object.keys(SIZES).flatMap((size) =>
    langs.flatMap((lang) =>
      themes.filter((t) => t === themes[0] || size === "1280×720").map((theme) => ({ size, lang, theme })),
    ),
  );
  const one = async ({ size, lang, theme }) => {
    const { width, height, rows, touch = false } = SIZES[size];
    const place = (title) => [title, size, lang, themes.length > 1 && theme].filter(Boolean).join(" ");
    const context = await browser.newContext({
      baseURL: address,
      viewport: { width, height },
      hasTouch: touch,
      isMobile: touch,
      colorScheme: theme === "dark" ? "dark" : "light",
      reducedMotion: "reduce",
      serviceWorkers: "block",
      ...(lang && { locale: lang }),
    });
    await context.addInitScript(watch);
    const first = await context.newPage();
    try {
      if (plan.start) await plan.start(first, { theme, lang, size });
      // A sign-in kept for one tab only is taken along to the next.
      const kept = await first.evaluate(() => [
        location.origin,
        location.origin === "null" ? {} : { ...sessionStorage },
      ]);
      await context.addInitScript(([origin, all]) => {
        if (location.origin === origin) for (const k in all) if (sessionStorage[k] == null) sessionStorage[k] = all[k];
      }, kept);
    } catch (e) {
      for (const [title] of pages) note("Not opened", `start: ${e.message.split("\n")[0].slice(0, 160)}`, place(title));
      return context.close();
    }
    await first.close();
    await context.route("**/*", async (route) => {
      // The answers come late, as on a slow day: what jumps then is seen.
      if (/^(fetch|xhr)$/.test(route.request().resourceType())) await new Promise((r) => setTimeout(r, late));
      await route.fallback().catch(() => {});
    });
    for (const [title, to] of pages) {
      let held = false;
      const page = await context.newPage(),
        where = place(title),
        plain = theme === themes[0];
      page.on("pageerror", (e) => held || note("Log", e.message.split("\n")[0].slice(0, 140), where));
      page.on("console", (m) => held || (m.type() === "error" && note("Log", m.text().slice(0, 140), where)));
      try {
        if (typeof to === "function") await to(page, { theme, lang, size });
        else {
          const answer = await page.goto(to.startsWith("/") ? base + to : to, { waitUntil: "domcontentloaded" });
          if (answer && !answer.ok()) throw new Error(`it answers ${answer.status()}`);
        }
        await page
          .waitForLoadState("networkidle", { timeout: 10_000 })
          .catch(() => add(unseen, "what came later than 10 seconds: the page was still asking the server", title));
        await page.evaluate(() =>
          Promise.race([document.fonts.ready.then(() => {}), new Promise((r) => setTimeout(r, 5000))]),
        );
        await page.waitForTimeout(150);
        if (shots) await page.screenshot({ path: join(shots, `${where.replace(/[^\p{L}\d×]+/gu, "-")}.png`) });
        if (pictures && KEPT[size] && plain && lang === langs[0])
          await page.screenshot({ path: join(pictures, `${called(title, pages)}-${KEPT[size]}.png`) });
        const [moved, pressed] = await page.evaluate(() => [
          window.__moved.filter(([, , , at]) => !window.__fonts.some((f) => Math.abs(f - at) < 150)),
          window.__pressed,
        ]);
        if (!(await page.evaluate(() => window.__words(document.body)))) throw new Error("the page is empty");
        const path = (u) => new URL(u, `${base}/`).pathname.replace(/\/$/, ""),
          led = typeof to === "string" && path(page.url()) !== path(to.startsWith("/") ? base + to : to);
        if (led && (await page.locator("input[type=password]").count()))
          throw new Error(`it leads to the sign-in at ${path(page.url())}`);
        // On the page, so that it goes before what the file's own steps have set.
        await page.route("**/*", (route) => {
          const request = route.request();
          if (/^(GET|HEAD|OPTIONS)$/.test(request.method())) return route.fallback();
          held = true;
          add(
            unseen,
            `what the page sent once it was open, held back: ${request.method()} ${new URL(request.url()).pathname}`,
            title,
          );
          return route.abort();
        });
        await page.evaluate(still);
        const wide = async (w, at) => {
          if (!(await page.evaluate(beyond, w))) return;
          // Not a page in the middle of drawing itself anew.
          await page.waitForTimeout(200);
          const out = await page.evaluate(beyond, w);
          if (out)
            note(
              "S04",
              `${out.held ? "beyond the edge, and nothing scrolls to it" : "the page scrolls sideways"}: ${out.who}`,
              `${at}, by ${out.over}px`,
            );
        };
        await wide(width, where);
        const saw = await page.evaluate(look, { need: rows, touch, daily: size === "1280×720" });
        for (const no of saw.ran) ran.add(no);
        for (const what of saw.skipped) add(unseen, what, title);
        // What a press moved is not told apart from what moved by itself.
        if (pressed) add(unseen, "S07 where the file's own steps press something", title);
        else if (plain) {
          ran.add("S07");
          // Everything under what jumped jumps too: one line for a view, by the first thing on the page.
          const [what, by] = moved.toSorted((a, b) => a[2] - b[2])[0] ?? [];
          if (what) note("S07", `${what} and what is under it moved by itself`, `${where}, by ${by}px`);
        }
        for (const [no, what] of saw.found) if (plain || no === "S24") note(no, what, where);
        const written = forms.get(lang) ?? forms.set(lang, new Map()).get(lang);
        for (const [form, at] of Object.entries(saw.forms)) written.set(form, written.get(form) ?? `${at} on ${title}`);
        if (size === "1280×720") {
          const drawn = await page.evaluate(() => [
            [...document.querySelectorAll("body,body *")]
              .slice(0, 300)
              .map((e) => getComputedStyle(e).color + getComputedStyle(e).backgroundColor)
              .join(),
            window.__words(document.body),
          ]);
          alike.set([title, lang, theme].join("\t"), drawn);
          if (plain) {
            if (lang === langs[0]) seen.set(title, `${led ? `led to ${path(page.url()) || "/"}, ` : ""}${saw.is}`);
            await page.keyboard.press("Tab");
            const { bad, more } = await page.evaluate(rings);
            for (const [no, what] of bad) note(no, what, where);
            if (more) add(unseen, "the ring of the focus after the first 200 controls", title);
            // Between a phone and this one too: a page breaks between the usual sizes.
            for (const w of WIDTHS) {
              await page.setViewportSize({ width: w, height });
              await page.waitForTimeout(50);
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
  for (const [lang, written] of forms)
    if (written.size > 1)
      note(
        "S15",
        `dates in ${written.size} forms: ${[...written].map(([f, at]) => `${f} in ${at}`).join("; ")}`,
        ["all pages", lang].filter(Boolean).join(" "),
      );
  if (themes.length < 2) add(unseen, "the dark look: the file names no themes", "all pages");
  if (langs.length < 2) add(unseen, "a second language: the file names no langs", "all pages");
  for (const [key, [colours, said]] of alike) {
    const [title, lang, theme] = key.split("\t"),
      as = (l, t) => alike.get([title, l, t].join("\t")) ?? [];
    if (theme !== themes[0] && as(lang, themes[0])[0] === colours)
      add(unseen, `the look "${theme}": the same colours as "${themes[0]}", so start did not set it`, title);
    if (lang !== langs[0] && as(langs[0], theme)[1] === said)
      add(unseen, `the language "${lang}": the same words as "${langs[0]}", so start did not set it`, title);
  }
  for (const no of Object.keys(MEASURED))
    if (views && !ran.has(no) && no !== "S07")
      add(unseen, `${no}: no table of five rows or more was found`, "all pages");
  return { found, views, seen, ran, unseen };
}

/** What a person reads: what was opened, what was found by the number of the remark, then what is still to be looked at. */
export function told({ found, views, seen, ran, unseen }) {
  const by = {},
    at = (where) => `[${[...where].slice(0, 2).join("; ")}${where.size > 2 ? `; ${where.size - 2} more` : ""}]`;
  for (const [key, where] of found) {
    const [no, what] = key.split("\t");
    (by[no] ??= []).push(`- ${what} ${at(where)}`);
  }
  const lines = [
    `${views} views were opened. Is each the page that was meant?`,
    ...[...seen].map(([t, is]) => `- ${t}: ${is}`),
  ];
  for (const no of ["Not opened", ...Object.keys(MEASURED)]) {
    if (by[no])
      lines.push(
        "",
        `${no}: ${by[no].length} found${MEASURED[no] ? ` (${MEASURED[no]})` : ""}`,
        ...by[no].slice(0, 15),
      );
    if (by[no]?.length > 15) lines.push(`- and ${by[no].length - 15} more`);
  }
  const clean = Object.keys(MEASURED).filter((no) => !by[no] && ran.has(no));
  if (views) lines.push("", `Measured and nothing found: ${clean.join(" ") || "none"}`);
  if (unseen.size) lines.push("", "Not measured:", ...[...unseen].map(([u, where]) => `- ${u} ${at(where)}`));
  lines.push("", `For the reader, once: ${LEFT}, and what stands under "Not measured".`);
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
    folder = (flag) => {
      const at = args.indexOf(flag);
      return at < 0 ? null : resolve(args.splice(at, 2)[1] ?? "docs/shots");
    },
    shots = folder("--shots"),
    pictures = folder("--pictures"),
    [address, ...rest] = args;
  if (!/^https?:/.test(address ?? "") || !rest.length) {
    console.error(
      "node hadi-measure.mjs http://localhost:3000 <pages, such as / /orders, or a file .mjs> [--pictures <folder>] [--shots <folder>]",
    );
    process.exit(2);
  }
  const file = rest.length === 1 && /\.m?js$/.test(rest[0]);
  if (file && !existsSync(rest[0])) {
    console.error(`There is no file ${rest[0]}`);
    process.exit(2);
  }
  const plan = file
    ? await import(pathToFileURL(resolve(rest[0])))
    : { pages: Object.fromEntries(rest.map((p) => [p, p])) };
  for (const to of [shots, pictures]) if (to) mkdirSync(to, { recursive: true });
  const browser = await chromium();
  try {
    const result = await measure(browser, address, plan, { shots, pictures });
    console.log(told(result));
    if (pictures) writeFileSync(join(pictures, "measures.md"), `# What was measured\n\n${told(result)}\n`);
    const closed = [...result.found.keys()].some((k) => k.startsWith("Not opened"));
    process.exitCode = closed ? 2 : result.found.size ? 1 : 0;
  } finally {
    await browser.close();
  }
}
