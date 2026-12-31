// Tries bin/hadi-measure.mjs in a real browser on a page with one of each fault, and on a page with none.
// npm run test:measure
import { mkdtempSync, readdirSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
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
  // What looks like a fault and is none: a ring that comes slowly, a badge at a corner, rows that are not drawn, a second
  // table further down, a shape cut at the edge, white words over a coloured bar, a field that saves when it is left.
  "/odd": shell(
    `html{scroll-behavior:smooth}body{display:block;height:auto;overflow-x:hidden}.slow{outline:none;transition:box-shadow .3s}.slow:focus{box-shadow:0 0 0 3px #06c}.badge{position:relative}.badge i{position:absolute;top:-6px;right:-10px}
     .shape{position:absolute;left:90%;width:400px;height:20px;background:#eef}.bar{position:relative;height:30px}.bar b{position:absolute;inset:0;background:#024}.bar span{position:absolute;color:#fff}`,
    `${NAV}<div class="shape"></div><form><button type="button" class="slow">Save</button><button type="button" class="badge">Stock<i>12</i></button><input aria-label="Note" value="Old" onblur="fetch('/save',{method:'POST'})"></form><div class="bar"><b></b><span>Three of five</span></div>
     ${[1, 2].map(() => table(["Part", "Left"], `${rows(30, (i) => [`BLT-${i}`, `${i} PC`])}<tr aria-hidden="true"><td colspan="2" style="height:300px"></td></tr>`)).join("")}`,
  ),
  "/dialog": shell(
    "dialog button{width:80px}",
    `${NAV}<div class="frame">${table(
      ["Part", "Left"],
      rows(60, (i) => [`BLT-${i}`, `${i} PC`]),
    )}</div><dialog><p>Delete this order?</p><button>Delete</button> <button>Keep</button></dialog><script>document.querySelector("dialog").showModal()</script>`,
  ),
  // A closed window left in the page hides nothing of it; a button past the edge where nothing scrolls; a table whose rows
  // have a wide cell; what is sent when the page is left, or in spite of a step's own rule.
  "/left": shell(
    `body{display:block;height:auto;overflow-x:hidden}.gone{position:fixed;inset:0;opacity:0;pointer-events:none}.pale{color:#bbb}.far{margin-left:2000px}.drawer{position:fixed;top:0;right:-320px;width:300px}`,
    `${NAV}<div class="gone" aria-modal="true" role="dialog"><button>Yes</button></div><div class="drawer">Closed panel</div><p class="pale">Pale words</p><button class="far">Save order</button><input aria-label="Note" value="Old" onblur="fetch('/save',{method:'POST'})">
     <table><thead><tr><th>Part</th><th>Left</th></tr></thead><tbody>${'<tr><td>Bolt</td><td colspan="2">4 PC</td></tr>'.repeat(6)}</tbody></table><script>addEventListener("pagehide",()=>navigator.sendBeacon("/bye"))</script>`,
  ),
  // The page writes the name its menu shows, and asks for one thing at the top of an empty page.
  "/name": shell(
    "main{flex:1}",
    `<nav><a href="/clean">Orders</a><a href="/name" aria-current="page">New order</a></nav><main><h1>New order</h1><p>Pick the customer first</p><button>Pick</button></main>`,
  ),
  // Many controls over a page that waits: what could be chosen is not there.
  "/wait": shell(
    "main{flex:1}label{display:inline-block}",
    `<nav><a href="/wait" aria-current="page">New order</a></nav><main><label>Week <input></label><label>Day <input></label><label>Order <input></label><button>More</button><button>Build</button><div class="hd-empty"><p>Pick the week</p><p>Or bring its file</p><button>Bring a file</button></div></main>`,
  ),
  // Right as they are: a few rows, three settings, a path over a record that ends in its name.
  "/short": shell(
    "main{flex:1}.bar{height:20px;background:#06c}",
    `<nav><a href="/short" aria-current="page">Orders</a></nav><main><nav><a href="/short">Orders</a> <span aria-current="page">WO-1042</span></nav><h1>WO-1042</h1><label>Hall <input></label><label>Shift <input></label><label>Day <input></label><div class="bar" style="width:300px"></div><button>Save</button></main>`,
  ),
  // The page itself does not scroll, the frame that holds it does; one button far down lies under another thing.
  "/shell": shell(
    "body{overflow:hidden}main{flex:1;overflow:auto}.wide{width:2200px}.box{position:relative;margin-top:1500px;width:200px}.lid{position:absolute;inset:0;background:#fff}",
    `${NAV}<main><p class="wide">Wide</p><div class="box"><button>Far button</button><div class="lid"></div></div></main>`,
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
  "/odd": [],
  "/dialog": [],
  "/short": [],
  "/left": [
    /^S04\tbeyond the edge, and nothing scrolls to it: button "Save order"/,
    /^S08\tthe column "Part"/,
    /^S08\tthe column "Left"/,
    /^S24\t.*Pale words/,
  ],
  "/name": [
    /^S01\tthe page's name is written on the page, and the menu shows it: h1 "New order"/,
    /^S01\t\d+% of the page stands empty in one piece of \d+×\d+px/,
  ],
  "/wait": [/^S01\t\d+% of the page stands empty/],
  "/shell": [
    /^S01\t\d+% of the page stands empty/,
    /^S04\tthe page scrolls sideways: p "Wide/,
    /^S06\tbutton "Far button" is covered/,
  ],
  "/closed": [/^Not opened\tit leads to the sign-in at \/login/],
  "/empty": [/^Not opened\tthe page is empty/],
  "/gone": [/^Not opened\tit answers 404/, /^Log\tFailed to load/],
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

PAGES["/login"] = shell("", '<form><input type="password" aria-label="Password"><button>Sign in</button></form>');
PAGES["/empty"] = shell("", "<div></div>");
const sent = [];
const server = createServer((q, r) => {
  if (q.method !== "GET") sent.push(q.url);
  if (q.url === "/closed") return r.writeHead(302, { location: "/login" }).end();
  const body = q.url === "/data" ? "The menu" : PAGES[q.url];
  r.writeHead(body ? 200 : 404, { "content-type": "text/html; charset=utf-8" }).end(body ?? "Not here");
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const browser = await chromium.launch(
  process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : { channel: "chrome" },
);
const wrong = [];
for (const [page, faults] of [["/clean", []], ...Object.entries(FAULTS)]) {
  const result = await measure(browser, `http://127.0.0.1:${server.address().port}`, {
    pages: {
      [page]:
        page === "/left"
          ? async (p) => {
              await p.route("**/save", (route) => route.continue());
              await p.goto(page);
            }
          : page,
    },
    themes: ["light", "dark"],
    langs: ["en"],
  });
  const keys = [...result.found.keys()];
  for (const f of faults) if (!keys.some((k) => f.test(k))) wrong.push(`${page}: not found: ${f}`);
  for (const k of keys) if (!faults.some((f) => f.test(k))) wrong.push(`${page}: found where there is none: ${k}`);
  const report = told(result);
  if (!report.includes("For the reader, once: S01")) wrong.push(`${page}: the report does not say what is left`);
  if (!result.views && report.includes("nothing found")) wrong.push(`${page}: called clean, and it was never seen`);
  if (page === "/odd" && !report.includes("held back: POST /save")) wrong.push("/odd: what was held back is not told");
  if (page === "/dialog" && !report.includes("S03: no table")) wrong.push("/dialog: the rows count as measured");
}
// Two pictures of each view under names that stay, whatever the looks and the languages.
const pictures = mkdtempSync(join(tmpdir(), "hadi-pictures-"));
await measure(
  browser,
  `http://127.0.0.1:${server.address().port}`,
  {
    pages: { "/clean": "/clean", clean: "/clean", "Orders, late": "/clean" },
    themes: ["light", "dark"],
    langs: ["en", "ar"],
  },
  { pictures },
);
const kept = readdirSync(pictures).sort().join(" ");
if (
  kept !==
  "Orders-late-desk.png Orders-late-phone.png clean-2-desk.png clean-2-phone.png clean-desk.png clean-phone.png"
)
  wrong.push(`the pictures: ${kept}`);
if (sent.length) wrong.push(`it sent something: ${sent.join()}`);
await browser.close();
server.close();
console.log(
  wrong.length
    ? wrong.join("\n")
    : `${Object.values(FAULTS).flat().length} planted faults found, and none on the four pages without a fault`,
);
process.exitCode = wrong.length ? 1 : 0;
