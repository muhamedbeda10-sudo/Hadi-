// Old pages with adopt.css and new ones with styles.scoped.css in one document, in a real browser: neither may change the other.
// npm run build && npm run gallery:build && npm run test:beside
import { readFileSync } from "node:fs";
import { browser, done } from "./browser.mjs";

const css = Object.fromEntries(
  ["adopt.css", "styles.css", "styles.scoped.css"].map((f) => [
    f,
    readFileSync(new URL(`../dist/${f}`, import.meta.url), "utf8"),
  ]),
);
const part = `<h1>Orders</h1><p>Text <a href="#x">link</a> <kbd>Ctrl</kbd></p><ul><li>One</li></ul><svg class="lucide" width="24" height="24"></svg>
<button>Plain</button><input value="12"><span data-tone="danger">Late</span><button class="hd-btn hd-btn-main">Save</button><input class="hd-input">
<div class="hd-tabs" role="group"><button aria-pressed="true"><b>5</b>All</button></div><span class="hd-status" data-tone="warning">Waits</span>
<div class="hd-table-wrap"><div class="hd-scroll"><table class="hd-table"><thead><tr><th>Order</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table></div></div>`;
const both = `<main id="old">${part}</main><div class="hd-scope"><div id="new" class="hd-root" data-theme="light" data-density="compact" dir="rtl" lang="ar">${part}</div></div>`;
/** Every value of every element in `id`, with `sheets` in the page. */
const seen = async (theme, id, sheets) => {
  const page = await browser.newPage();
  await page.setContent(
    `<!doctype html><html class="hd-root" data-density="compact" data-theme="${theme}" lang="ar" dir="rtl"><head><style>@layer base,hadi,utilities;@layer base{*{margin:0;padding:0}ul{list-style:none}a{color:inherit;text-decoration:none}}body{font:14px sans-serif;color:var(--hd-text,#000)}</style>${sheets.map((s) => `<style>${css[s]}</style>`).join("")}</head><body>${both}</body></html>`,
  );
  const is = await page.evaluate((id) => {
    const root = document.getElementById(id);
    return [...root.querySelectorAll("*")].map((e) => {
      const c = getComputedStyle(e);
      return [e.tagName, Object.fromEntries([...c].filter((p) => !p.startsWith("--")).map((p) => [p, c[p]]))];
    });
  }, id);
  await page.close();
  return is;
};
const apart = (a, b) =>
  a.flatMap(([tag, x], i) =>
    Object.keys(x)
      .filter((p) => x[p] !== b[i][1][p])
      .map((p) => `${tag} ${p}: ${x[p]} -> ${b[i][1][p]}`),
  );
const failed = [];
const say = (name, ok, more) => {
  console.log(`${ok ? "ok" : "FAILED"}  ${name}`);
  if (!ok) failed.push(`${name}\n     ${more.slice(0, 8).join("\n     ")}`);
};
const [a, s, c] = Object.keys(css);
for (const theme of ["light", "dark"]) {
  const [old, after, before, whole, alone, beside] = await Promise.all([
    seen(theme, "old", [a]),
    seen(theme, "old", [a, c]),
    seen(theme, "old", [c, a]),
    seen(theme, "old", [a, s]),
    seen(theme, "new", [a, s]),
    seen(theme, "new", [a, c]),
  ]);
  const moved = [...apart(old, after), ...apart(old, before)],
    other = apart(alone, beside);
  say(`${theme}: an old page stays as it was, whichever comes first`, !moved.length, moved);
  say(`${theme}: this would tell: the whole stylesheet does change it`, apart(old, whole).length > 0, []);
  say(`${theme}: a new page is drawn as with the whole stylesheet`, !other.length, other);
}
// An application's own colours on such a page: by attribute and by class, and the light ones on paper.
const { lookCss } = await import("../dist/index.js"),
  own = { light: { bg: "#fefefe", text: "#112233" }, dark: { bg: "#010101", text: "#ccddee" } },
  pages = [
    ["adopt.css", 'class="hd-root" data-theme="dark"'],
    ["adopt.css", 'class="hd-root dark"'],
    ["styles.css", 'class="hd-root" data-theme="dark"'],
  ];
for (const [sheet, marks] of pages)
  for (const look of [own, {}]) {
    const page = await browser.newPage(),
      read = async (media) => {
        await page.emulateMedia({ media });
        return page.evaluate(() => {
          const c = getComputedStyle(document.documentElement);
          return [
            ...["--hd-bg", "--hd-text", "--hd-surface", "--hd-sign-steel-top"].map((n) => c.getPropertyValue(n).trim()),
            c.colorScheme === "dark" ? "dark" : "light",
          ].join(" ");
        });
      };
    await page.setContent(
      `<!doctype html><html ${marks}><head><style>${css[sheet]}</style><style>${lookCss(look)}</style></head></html>`,
    );
    const given = look === own,
      seen = [await read("screen"), await read("print")],
      right = [
        `${given ? "#010101 #ccddee" : "#141414 #f2f2f2"} #1e1e1f #e8e8e9 dark`,
        `${given ? "#fefefe #112233" : "#f7f9f8 #13201a"} #ffffff #d5deda light`,
      ];
    say(
      `${sheet}, ${marks}: ${given ? "its own colours" : "Hadi's colours"} in the dark, and the light on paper`,
      seen.join() === right.join(),
      seen.concat(right),
    );
    await page.close();
  }
// The way in on such a page: each part of it lies where it lies with the whole stylesheet.
for (const width of [1366, 390]) {
  const door = async (sheet) => {
      const page = await browser.newPage({ viewport: { width, height: 800 } });
      await page.setContent(
        `<!doctype html><html class="hd-root" data-theme="light" data-density="compact"><head><style>@layer base{*{box-sizing:border-box;margin:0}button,input{font:inherit}}body{font:15px/1.45 sans-serif}</style><style>${css[sheet]}</style></head><body><div class="hd-entrance"><div class="hd-entrance-scene"></div><main class="hd-signin"><div class="hd-signin-box"><span class="hd-logo" style="block-size:40px"><b>P</b></span><div><h1>Plant Desk</h1><p>Sign in</p></div><form><label class="hd-field">Name<input class="hd-input"></label><div class="hd-signin-word"><label class="hd-field">Password<input class="hd-input"></label><button class="hd-btn">Show</button></div><button class="hd-btn hd-btn-main">Sign in</button></form><div class="hd-signin-or">or</div></div></main></div></body></html>`,
      );
      const is = await page.evaluate(() =>
        [...document.querySelectorAll(".hd-signin,.hd-signin *")].map((e) => {
          const { x, y, width, height } = e.getBoundingClientRect(),
            c = getComputedStyle(e);
          return `${e.tagName}.${e.className} ${[x, y, width, height].map(Math.round)} ${c.display} ${c.padding} ${c.gap} ${c.backgroundColor} ${c.borderRadius}`;
        }),
      );
      await page.close();
      return is;
    },
    [own, whole] = [await door(a), await door(s)];
  say(
    `the way in with adopt.css is drawn as with the whole stylesheet, ${width}`,
    own.join() === whole.join(),
    own.flatMap((x, i) => (x === whole[i] ? [] : [`${x} -> ${whole[i]}`])),
  );
}
await done();
if (failed.length) {
  console.log(failed.join("\n"));
  process.exitCode = 1;
}
