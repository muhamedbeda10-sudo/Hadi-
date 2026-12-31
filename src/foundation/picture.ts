/** Everything here happens in the browser: nothing leaves it, and the page is put back as it was before it can be drawn. */

const XHTML = "http://www.w3.org/1999/xhtml";
const asData = (b: Blob) =>
  new Promise<string>((ok, no) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result));
    r.onerror = () => no(r.error);
    r.readAsDataURL(b);
  });
/** All rules of the page as text. The fonts in use travel inside it, because a picture may not fetch anything. */
async function styles(): Promise<string> {
  const used = [...(document.fonts ?? [])].filter((f) => f.status === "loaded"),
    out: Promise<string>[] = [];
  const bare = (x: string) => x.replace(/["'\s]/g, "").toLowerCase();
  const font = async (rule: CSSFontFaceRule, from: string) => {
    const s = rule.style,
      family = bare(s.getPropertyValue("font-family")),
      range = bare(s.getPropertyValue("unicode-range"));
    if (!used.some((f) => bare(f.family) === family && (!range || bare(f.unicodeRange) === range))) return "";
    const url = /url\(["']?([^"')]+)["']?\)/.exec(s.getPropertyValue("src"))?.[1];
    if (!url) return "";
    const data = url.startsWith("data:")
      ? url
      : await fetch(new URL(url, from))
          .then((r) => (r.ok ? r.blob() : Promise.reject(new Error())))
          .then(asData);
    return `@font-face{font-family:${s.getPropertyValue("font-family")};font-weight:${s.getPropertyValue("font-weight") || "normal"};font-style:${s.getPropertyValue("font-style") || "normal"};font-stretch:${s.getPropertyValue("font-stretch") || "normal"};${range ? `unicode-range:${s.getPropertyValue("unicode-range")};` : ""}src:url(${data})}`;
  };
  const read = (sheet: CSSStyleSheet) => {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      return; // A sheet from another address may not be read.
    }
    const walk = (list: CSSRuleList) => {
      for (const rule of list) {
        if (rule instanceof CSSFontFaceRule) out.push(font(rule, sheet.href ?? document.baseURI).catch(() => ""));
        else if (rule instanceof CSSImportRule) {
          if (rule.styleSheet) read(rule.styleSheet);
        } else {
          if ("cssRules" in rule && /@font-face/.test(rule.cssText)) walk(rule.cssRules as CSSRuleList);
          out.push(Promise.resolve(rule.cssText.replace(/@font-face\s*\{[^}]*\}/g, "")));
        }
      }
    };
    walk(rules);
  };
  for (const s of [...document.styleSheets, ...(document.adoptedStyleSheets ?? [])]) read(s);
  // The page's own `html` and `body` stand in the picture as boxes of these names.
  return (await Promise.all(out)).join("\n").replace(/(^|[\s,}>])(html|body)(?=[\s,{.:[>])/gm, "$1.hd-shot-$2");
}
/** The pictures among the signs, as data, by what the page names them. One that cannot be read is left out. */
async function pictures(): Promise<Map<string, string>> {
  const named = new Set(
      [...document.querySelectorAll("svg.hd-sign[data-part]")].map((e) => getComputedStyle(e).backgroundImage),
    ),
    read = async (name: string) => {
      const url = /^url\(["']?(.+?)["']?\)$/.exec(name)?.[1];
      if (!url) return null;
      const data = await fetch(url)
        .then((r) => (r.ok ? r.blob() : Promise.reject(new Error())))
        .then(asData)
        .catch(() => null);
      return data && ([name, data] as const);
    };
  return new Map((await Promise.all([...named].map(read))).filter((x) => !!x));
}
// The menu of a small screen too: the way to send a remark stands in it, and it would cover what the remark is about.
const hidden =
  ".hd-drawer-menu,.hd-scrim:has(+.hd-drawer-menu),script,noscript,style,link,meta,title,iframe,video,audio,object,embed";

/** A password, also while it is being shown. */
const secret = (e: HTMLInputElement) => e.type === "password" || /password|one-time-code/.test(e.autocomplete);

/** A picture of the page as the person sees it now, or null when the browser cannot make one. Passwords and whatever stands inside `data-private` are left out. */
export async function takePicture(): Promise<Blob | null> {
  try {
    const html = document.documentElement,
      w = html.clientWidth,
      h = window.innerHeight;
    if (!w || !h || !document.createElement("canvas").getContext("2d")) return null;
    const parts = await pictures(),
      real = [...document.body.querySelectorAll<HTMLElement>("*")];
    // How far each sticky part has been carried from its own place. Measured and put back before anything is painted.
    const sticky = real.filter((e) => getComputedStyle(e).position === "sticky"),
      now = sticky.map((e) => e.getBoundingClientRect()),
      was = sticky.map((e) => e.getAttribute("style"));
    for (const e of sticky) {
      e.style.setProperty("position", "relative", "important");
      e.style.setProperty("inset", "auto", "important");
    }
    const home = sticky.map((e) => e.getBoundingClientRect());
    sticky.forEach((e, i) => {
      if (was[i] === null) e.removeAttribute("style");
      else e.setAttribute("style", was[i]!);
    });
    const carried = new Map(
      sticky.map((e, i) => [e, [now[i]!.left - home[i]!.left, now[i]!.top - home[i]!.top] as const] as const),
    );
    const body = document.body.cloneNode(true) as HTMLElement,
      copy = [...body.querySelectorAll<HTMLElement>("*")];
    for (const [e, [x, y]] of carried) {
      const c = copy[real.indexOf(e)]!;
      // One that stands in another is carried along with it.
      let up = e.parentElement;
      while (up && !carried.has(up)) up = up.parentElement;
      const [px, py] = (up && carried.get(up)) ?? [0, 0];
      c.style.setProperty("position", "relative", "important");
      c.style.setProperty("inset", "auto", "important");
      c.style.translate = `${x - px}px ${y - py}px`;
    }
    real.forEach((e, i) => {
      const c = copy[i]!;
      if (e.hasAttribute("data-private")) {
        const r = e.getBoundingClientRect();
        // A picture or a field shows itself and not its children: an empty box takes its place.
        const cover = e.matches("img,svg,canvas,video,iframe,object,embed,input,textarea,select")
          ? (document.createElementNS(XHTML, "span") as HTMLElement)
          : c;
        if (cover !== c) {
          cover.setAttribute("class", c.getAttribute("class") ?? "");
          cover.style.cssText = c.style.cssText;
          c.replaceWith(cover);
        }
        cover.replaceChildren();
        cover.style.cssText += `;display:inline-block;inline-size:${r.width}px;block-size:${r.height}px;background:currentColor;opacity:.25`;
        return;
      }
      const part = e.matches("svg.hd-sign[data-part]") && parts.get(getComputedStyle(e).backgroundImage);
      if (part) c.style.backgroundImage = `url("${part}")`;
      if (e instanceof HTMLInputElement) {
        if (e.type === "checkbox" || e.type === "radio") c.toggleAttribute("checked", e.checked);
        else c.setAttribute("value", secret(e) ? "•".repeat(Math.min(8, e.value.length)) : e.value);
      } else if (e instanceof HTMLTextAreaElement) c.textContent = e.value;
      else if (e instanceof HTMLSelectElement)
        [...(c as HTMLSelectElement).options].forEach((o, j) => o.toggleAttribute("selected", j === e.selectedIndex));
      else if (e instanceof HTMLCanvasElement || e instanceof HTMLImageElement) {
        const r = e.getBoundingClientRect(),
          as = c instanceof HTMLImageElement ? c : document.createElement("img");
        let data = "";
        try {
          const small = document.createElement("canvas");
          small.width = Math.max(1, Math.min(1600, Math.round(r.width * 1.5)));
          small.height = Math.max(1, Math.round((small.width * r.height) / Math.max(1, r.width)));
          small.getContext("2d")!.drawImage(e, 0, 0, small.width, small.height);
          data = small.toDataURL("image/png");
        } catch {
          // A picture from another address may not be read: its place stays empty.
        }
        as.removeAttribute("srcset");
        as.setAttribute("src", data);
        if (as !== c) {
          as.className = c.className;
          as.style.cssText = c.style.cssText;
          c.replaceWith(as);
        }
      }
      if (e.scrollTop || e.scrollLeft) {
        c.style.overflow = "hidden";
        for (const child of c.children) {
          const own = (child as HTMLElement).style;
          if (own && !own.translate) own.translate = `${-e.scrollLeft}px ${-e.scrollTop}px`;
        }
      }
    });
    for (const e of body.querySelectorAll(hidden)) e.remove();
    const box = (name: string, from: HTMLElement) => {
      const d = document.createElementNS(XHTML, "div") as HTMLElement;
      for (const a of from.attributes)
        if (/^(class|style|dir|lang|data-[\w-]+)$/.test(a.name)) d.setAttribute(a.name, a.value);
      d.classList.add(name);
      return d;
    };
    const page = box("hd-shot-html", html),
      inside = box("hd-shot-body", document.body);
    page.style.cssText += `;position:absolute;inset:0 auto auto 0;inline-size:${w}px;margin:0`;
    page.style.top = `${-window.scrollY}px`;
    page.style.left = `${-window.scrollX}px`;
    page.dir = getComputedStyle(html).direction;
    inside.append(...body.childNodes);
    const sheet = document.createElementNS(XHTML, "style");
    sheet.textContent = await styles();
    page.append(sheet, inside);
    const ground = [document.querySelector(".hd-root"), document.body, html]
      .map((e) => e && getComputedStyle(e).backgroundColor)
      .find((c) => c && !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(c));
    const text = new XMLSerializer().serializeToString(page).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
    const image = new Image();
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><foreignObject width="100%" height="100%">${text}</foreignObject></svg>`,
    )}`;
    await Promise.race([
      image.decode(),
      new Promise((_, no) => {
        setTimeout(() => no(new Error("late")), 8000);
      }),
    ]);
    // The fonts inside it are read after the picture says it is ready.
    await new Promise((ok) => setTimeout(ok, 250));
    const scale = Math.min(window.devicePixelRatio || 1, 1920 / w, 2),
      out = document.createElement("canvas");
    out.width = Math.round(w * scale);
    out.height = Math.round(h * scale);
    const pen = out.getContext("2d")!;
    pen.fillStyle = ground ?? "#ffffff";
    pen.fillRect(0, 0, out.width, out.height);
    pen.drawImage(image, 0, 0, out.width, out.height);
    return await new Promise((ok) => out.toBlob(ok, "image/jpeg", 0.88));
  } catch {
    return null;
  }
}

/** Draws a ring on a picture at a place given in shares of its width and height. */
export async function markPicture(picture: Blob, x: number, y: number): Promise<Blob> {
  const image = await createImageBitmap(picture),
    out = document.createElement("canvas");
  out.width = image.width;
  out.height = image.height;
  const pen = out.getContext("2d");
  if (!pen) return picture;
  pen.drawImage(image, 0, 0);
  const r = Math.max(18, image.width * 0.03);
  for (const [colour, width] of [
    ["#ffffff", r * 0.34],
    ["#c4281f", r * 0.2],
  ] as const) {
    pen.strokeStyle = colour;
    pen.lineWidth = width;
    pen.beginPath();
    pen.arc(x * image.width, y * image.height, r, 0, Math.PI * 2);
    pen.stroke();
  }
  return (await new Promise<Blob | null>((ok) => out.toBlob(ok, "image/jpeg", 0.88))) ?? picture;
}
