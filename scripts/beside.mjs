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
await done();
if (failed.length) {
  console.log(failed.join("\n"));
  process.exitCode = 1;
}
