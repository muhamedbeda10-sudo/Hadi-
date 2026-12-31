// Shared by look.mjs and use.mjs: serves the built gallery and finds faults in a page.
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const root = fileURLToPath(new URL("../gallery-dist", import.meta.url));
export const out = fileURLToPath(new URL("../look", import.meta.url));
mkdirSync(out, { recursive: true });
export const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const type = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".webp": "image/webp",
};
const server = createServer((q, s) => {
  const p = join(root, new URL(q.url, "http://x").pathname.replace(/\/$/, "/index.html"));
  if (!p.startsWith(root) || !existsSync(p)) return s.writeHead(404).end();
  s.writeHead(200, { "content-type": type[extname(p)] ?? "application/octet-stream" }).end(readFileSync(p));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
export const base = `http://127.0.0.1:${server.address().port}/`;
/** Runs in the page. */
export const faults = () => {
  const bad = [],
    root = document.querySelector(".hd-root"),
    name = (e) =>
      `${e.tagName.toLowerCase()}.${String(e.className?.baseVal ?? e.className).split(" ")[0]} "${(e.textContent || "").trim().slice(0, 30)}"`;
  if (document.documentElement.scrollWidth > innerWidth + 1) {
    const wide = [...root.querySelectorAll("*")]
      .filter((e) => {
        const r = e.getBoundingClientRect();
        return r.width && (r.right > innerWidth + 1 || r.left < -1) && !e.closest(".hd-scroll,.hd-sr,.hd-skip");
      })
      .slice(0, 3);
    bad.push(
      `page scrolls sideways by ${document.documentElement.scrollWidth - innerWidth}: ${wide.map(name).join(" | ")}`,
    );
  }
  for (const e of root.querySelectorAll("button,a,label,h1,h2,h3,p,dt,dd,small,th,.hd-badge,.hd-status,.hd-figure")) {
    const s = getComputedStyle(e),
      r = e.getBoundingClientRect();
    if (!r.width || !r.height || e.closest(".hd-sr,.hd-skip") || s.visibility === "hidden") continue;
    if (
      e.scrollWidth > e.clientWidth + 2 &&
      e.clientWidth &&
      s.overflowX !== "visible" &&
      s.textOverflow !== "ellipsis" &&
      !e.querySelector(".hd-clip,.hd-count")
    )
      bad.push(`cut: ${name(e)}`);
    else if (
      e.scrollWidth > e.clientWidth + 2 &&
      s.overflowX === "visible" &&
      s.display !== "inline" &&
      e.clientWidth &&
      !e.querySelector(".hd-count") &&
      // The name of a group runs on over empty cells; use.mjs holds it to them.
      !e.closest(".hd-gantt,.hd-sheet,[data-runs]")
    )
      bad.push(`spills: ${name(e)} by ${e.scrollWidth - e.clientWidth}`);
  }
  if (matchMedia("(pointer: coarse)").matches)
    for (const e of root.querySelectorAll("button,[role=button],select,input:not([type=hidden])")) {
      const r = e.getBoundingClientRect();
      if (!r.width || e.closest(".hd-sr,.hd-gantt,.hd-sheet,.hd-chart,.hd-table") || e.closest("label")) continue;
      if (r.height < 24 || r.width < 24)
        bad.push(`small target ${Math.round(r.width)}x${Math.round(r.height)}: ${name(e)}`);
    }
  return [...new Set(bad)];
};
export const axe = () =>
  window.axe
    .run(document, {
      resultTypes: ["violations"],
      runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"],
    })
    .then((r) =>
      r.violations.flatMap((v) =>
        v.nodes
          .slice(0, 4)
          .map(
            (n) =>
              `axe ${v.id}: ${n.html.slice(0, 110)} ${v.id === "color-contrast" ? n.any[0]?.message?.slice(0, 110) : ""}`,
          ),
      ),
    );
/** With scroll bars that take room, as on Windows. */
export const browser = await chromium.launch({
  ignoreDefaultArgs: ["--hide-scrollbars"],
  ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : { channel: "chrome" }),
});
export const done = async () => {
  await browser.close();
  server.close();
};
