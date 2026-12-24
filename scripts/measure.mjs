// Tries bin/hadi-measure.mjs in a real browser on a page with one of each fault, and on a page with none.
// npm run test:measure
import { createServer } from "node:http";
import { chromium } from "playwright-core";
import { measure, told } from "../bin/hadi-measure.mjs";

const rows = (n, cells) =>
  Array.from(
    { length: n },
    (_, i) =>
      `<tr>${cells(i + 1)
        .map((c) => `<td>${c}</td>`)
        .join("")}</tr>`,
  ).join("");
const table = (heads, body, foot = "") =>
  `<table><thead><tr>${heads.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${body}</tbody>${foot}</table>`;
const shell = (
  css,
  body,
) => `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Store</title><style>
*{box-sizing:border-box}html,body{margin:0;height:100%}body{display:flex;flex-direction:column;font:14px sans-serif;background:#fff;color:#222}
nav,form{display:flex;flex-wrap:wrap;gap:8px;padding:8px}button,input,select,nav a{min-height:44px}nav a{display:inline-flex;align-items:center}
.frame{flex:1;min-height:0;overflow:auto}table{border-collapse:collapse;width:100%}td,th{height:32px;padding:4px 6px;text-align:start}td{border-top:1px solid #ddd}thead th{position:sticky;top:0;background:#eee}tfoot td{position:sticky;bottom:0;background:#eee}
@media (prefers-color-scheme:dark){body{background:#111;color:#eee}thead th,tfoot td{background:#333}a{color:#9cf}}${css}</style>${body}</html>`;
const NAV = '<nav><a href="/clean">Orders</a><a href="/faults">Stock</a></nav>';
const total = (n) => `<tfoot><tr><td>Total</td>${"<td>9 PC</td>".repeat(n)}</tr></tfoot>`;

const PAGES = {
  "/clean": shell(
    "",
    `${NAV}<form><input aria-label="Search"><button type="button">Save</button></form><div class="frame">${table(
      ["Part", "Left", "Date"],
      rows(60, (i) => [`BLT-${i}`, i % 7 ? `${i} PC` : "–", `${10 + (i % 18)}-03-2026`]),
      total(2),
    )}</div>`,
  ),
  // The frame ends early, the head and the total go with the rows, and little of it is in view.
  "/table": shell(
    ".frame{flex:none;height:200px}thead th,tfoot td{position:static}table{width:1500px}",
    `${NAV}<div class="frame">${table(
      ["Part", "Place", "Note", "Left"],
      rows(40, (i) => [`BLT-${i}`, "Hall 1", "", i ? `${i} PC` : ""]),
      total(3),
    )}</div>`,
  ),
  "/words": shell(
    `body{display:block}.cut{width:60px;overflow:hidden;white-space:nowrap}.pale{color:#bbb}.narrow{width:50px}.box{position:relative}.lid{position:absolute;inset:0;background:#fff}
     .bar{overflow:hidden;flex:none;padding:0}.bar a{outline-offset:3px}input::placeholder{color:#ccc}.none:focus{outline:none}.long{height:1400px;flex:none}.inner{height:600px;flex:none;overflow:auto}.wide{width:2200px;height:4px}.dim{color:#777}
     @media (prefers-color-scheme:dark){.dim{color:#444}}`,
    `<nav class="bar"><a href="/clean">Orders</a></nav><p class="cut">Words that do not fit here</p><p class="pale">Pale words</p><p class="dim" style="font-size:24px">Dim at night</p><p class="narrow">02-03-2026 14:30</p>
     <p>On 2026-03-02</p><p>Least undefined</p><p style="width:40px">Unbreakable</p><div class="box"><button>Hidden button</button><div class="lid"></div></div><button class="none">No ring</button><button style="min-height:30px">Low button</button><input placeholder="Pale hint">
     <div class="wide"></div><div class="inner"><div class="long">Long</div></div><div class="long"></div>`,
  ),
  // Too wide only between a phone and a desk.
  "/between": shell(
    "@media (min-width:650px) and (max-width:850px){form{flex-wrap:nowrap}form input{flex:none;width:300px}}",
    `${NAV}<form>${'<input aria-label="Part">'.repeat(4)}</form>`,
  ),
  "/late": shell(
    "",
    `<div id="menu"></div><p>What was here first</p><script>fetch("/data").then((r)=>r.text()).then((t)=>{menu.innerHTML="<p>"+t+"</p>";setTimeout(()=>{throw new Error("broken on purpose")})})</script>`,
  ),
};
const FAULTS = {
  "/table": [
    /^S02\t\d+px stand empty/,
    /^S02\tthe head/,
    /^S02\tthe total/,
    /^S03\t.*rows of 40, 7 are needed/,
    /^S03\t.*rows of 40, 13 are needed/,
    /^S04\t.*the table.*scrolls sideways/,
    /^S08\tthe column "Place".*says "Hall 1"/,
    /^S08\tthe column "Note".*is empty/,
    /^S15\t.*empty cells, the first under "Note"/,
  ],
  "/words": [
    /^S04\tthe page scrolls sideways/,
    /^S06\tcut: p "Words that/,
    /^S06\twords run out of their place: p "Unbreakable/,
    /^S06\tover two lines: p "02-03-2026/,
    /^S06\tbutton "Hidden button" is covered/,
    /^S06\ttwo scroll bars/,
    /^S06\tthe ring of the focus is cut/,
    /^S06\tnothing shows the focus on button "No ring"/,
    /^S15\t"undefined"/,
    /^S15\tdates in 2 forms/,
    /^S23\t30px high.*Low button/,
    /^S24\t.*Pale words/,
    /^S24\t.*Dim at night/,
    /^S24\t.*Pale hint/,
  ],
  "/between": [/^S04\tthe page scrolls sideways/],
  "/late": [/^S07\t.*moved by itself/, /^Log\tbroken on purpose/],
};

const server = createServer((q, r) => {
  const body = q.url === "/data" ? "The menu" : PAGES[q.url];
  r.writeHead(body ? 200 : 404, { "content-type": "text/html; charset=utf-8" }).end(body ?? "");
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const browser = await chromium.launch(
  process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : { channel: "chrome" },
);
const wrong = [];
for (const [page, faults] of [["/clean", []], ...Object.entries(FAULTS)]) {
  const result = await measure(browser, `http://127.0.0.1:${server.address().port}`, {
    pages: { [page]: page },
    themes: ["light", "dark"],
    langs: ["en"],
  });
  const keys = [...result.found.keys()];
  for (const f of faults) if (!keys.some((k) => f.test(k))) wrong.push(`${page}: not found: ${f}`);
  for (const k of keys) if (!faults.some((f) => f.test(k))) wrong.push(`${page}: found where there is none: ${k}`);
  if (!told(result).includes("Still by eye")) wrong.push(`${page}: the report does not say what is left`);
}
await browser.close();
server.close();
console.log(
  wrong.length
    ? wrong.join("\n")
    : `${Object.values(FAULTS).flat().length} planted faults found, and none on the clean page`,
);
process.exitCode = wrong.length ? 1 : 0;
