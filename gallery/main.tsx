import { Blocks, Factory, LayoutTemplate, Palette, PanelsTopLeft } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-400.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-600.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-700.css";
import "../src/styles/index.css";
import "./gallery.css";
import * as H from "../src";
import { corePages, type Leaf } from "./core-pages";
import { Demo, demos } from "./demos";
import { kitPages } from "./kit-pages";
import { WallShow } from "./draw-page";
import { INK } from "./looks";
import { modulePages } from "./module-pages";

/** For the checks in a browser, `scripts/use.mjs`. */
Object.assign(window, { takePicture: H.takePicture });

const query = new URLSearchParams(location.search);
const pick = <T extends string>(k: string, all: readonly T[], d: T): T => {
  const v = query.get(k) as T;
  return all.includes(v) ? v : d;
};
/** `#demo-planning-today`: plain names, which a page inside another page can also use. */
const route = () => location.hash.replace(/^#\/?/, "").replaceAll("/", "-");
const useHash = () => {
  const [h, set] = useState(route);
  useEffect(() => {
    const on = () => {
      set(route());
      window.scrollTo(0, 0);
    };
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  return h;
};

function App() {
  const hash = useHash(),
    [kind, id = "", sub = ""] = hash.split("-");
  const [lang, setLang] = useState(pick("lang", ["en", "ar"], document.documentElement.lang === "ar" ? "ar" : "en")),
    [theme, setTheme] = useState<H.Theme>(pick("theme", ["system", "light", "dark"], "light")),
    [density, setDensity] = useState<H.Density | "">(pick("density", ["", "comfortable", "compact", "board"], "")),
    [color, setColor] = useState(/^[0-9a-f]{6}$/i.test(query.get("brand") ?? "") ? `#${query.get("brand")}` : "");
  const [ink, setInk] = useState(query.get("look") === "ink");
  const l = useMemo(() => (en: string, ar: string) => (lang === "ar" ? ar : en), [lang]);
  const leaves = useMemo(() => [...corePages(l), ...kitPages(l), ...modulePages(l)], [l]),
    shows = useMemo(() => demos(l), [l]),
    demo = kind === "demo" ? shows.find((d) => d.id === id) : undefined;
  const now = demo ? undefined : (leaves.find((x) => x.id === kind) ?? (kind === "templates" ? undefined : leaves[0]));
  const own = demo?.brand;
  const brand = useMemo(() => (color ? { color, colorButtons: true } : own), [color, own]);
  const look = (
    <div className="g-look">
      <H.Segmented
        label={l("Theme", "الإضاءة")}
        value={theme === "dark" ? "dark" : "light"}
        onChange={(v) => setTheme(v as H.Theme)}
        options={[
          { value: "light", label: l("Light", "فاتح") },
          { value: "dark", label: l("Dark", "غامق") },
        ]}
      />
      <H.Segmented
        label={l("Density", "الكثافة")}
        value={density || demo?.density || "comfortable"}
        onChange={(v) => setDensity(v as H.Density)}
        options={[
          { value: "comfortable", label: l("Roomy", "مريح") },
          { value: "compact", label: l("Tight", "مضغوط") },
          { value: "board", label: l("Wall", "شاشة حائط") },
        ]}
      />
      <H.Segmented
        label={l("Language", "اللغة")}
        value={lang}
        onChange={(v) => setLang(v as "en")}
        options={[
          { value: "en", label: "English" },
          { value: "ar", label: "العربية" },
        ]}
      />
      <H.Segmented
        label={l("Style", "الستايل")}
        value={ink ? "ink" : "hadi"}
        onChange={(v) => setInk(v === "ink")}
        options={[
          { value: "hadi", label: l("Hadi", "هادي") },
          { value: "ink", label: l("Another", "ستايل تاني") },
        ]}
      />
      <label className="g-color">
        {l("Your colour", "لونك")}
        <input type="color" value={color || "#0b6e4f"} onChange={(e) => setColor(e.target.value)} />
      </label>
    </div>
  );
  return (
    <H.HadiProvider
      fullPage
      theme={theme}
      density={density || demo?.density || "comfortable"}
      locale={lang === "ar" ? "ar-EG" : "en-GB"}
      look={ink ? INK : undefined}
      brand={brand}
    >
      <H.ToastProvider>
        {kind === "wall" ? (
          <WallShow l={l} />
        ) : demo ? (
          <>
            <Demo key={`${demo.id}${lang}`} id={demo.id} page={sub} l={l} />
            {!query.has("bare") && (
              <div className="g-back">
                <H.Link href="#templates">{l("Back to the gallery", "رجوع للمعرض")}</H.Link>
              </div>
            )}
          </>
        ) : (
          <H.AppShell
            menu="wide"
            title={now?.title ?? l("Templates and demos", "القوالب والعروض")}
            brand={
              <span className="hd-brand">
                <Blocks />
                <span>{l("Hadi", "هادي")}</span>
              </span>
            }
            mark={
              <span className="hd-brand">
                <Blocks />
              </span>
            }
            items={[
              ...leaves.map((x) => ({
                href: `#${x.id}`,
                label: x.title,
                group: x.group,
                current: x === now,
                icon:
                  x.id === "foundation" ? <Palette /> : x.group === leaves[1]!.group ? <PanelsTopLeft /> : <Factory />,
              })),
              {
                href: "#templates",
                label: l("Templates and demos", "القوالب والعروض"),
                group: "t",
                current: !now,
                icon: <LayoutTemplate />,
              },
            ]}
          >
            <T l={l} leaf={now} look={look} shows={shows} />
          </H.AppShell>
        )}
      </H.ToastProvider>
    </H.HadiProvider>
  );
}
function T({
  l,
  leaf,
  look,
  shows,
}: {
  l: (en: string, ar: string) => string;
  leaf?: Leaf;
  look: import("react").ReactNode;
  shows: ReturnType<typeof demos>;
}) {
  return (
    <div className="hd-page">
      {look}
      {leaf ? (
        <>
          <H.PageHead
            title={leaf.title}
            sub={leaf.group}
            actions={
              <H.Badge tone={leaf.ready === "experimental" ? "warning" : "success"}>
                {leaf.ready === "ready"
                  ? l("Ready", "جاهز")
                  : leaf.ready === "show"
                    ? l("Ready to show", "جاهز للعرض")
                    : l("Experimental", "تجريبي")}
              </H.Badge>
            }
          />
          {leaf.items.map((s) => (
            <H.Section key={s.name} title={s.name} note={s.note}>
              <div className="g-item">{s.node}</div>
            </H.Section>
          ))}
        </>
      ) : (
        <>
          <H.PageHead
            title={l("Templates and demos", "القوالب والعروض")}
            sub={l(
              "Three small applications built only from this system. The page that brings a file in stands under Steps, saving and long work.",
              "ثلاثة تطبيقات صغيرة مبنية بالكامل من هذا النظام، وصفحة إدخال ملف موجودة في الخطوات والحفظ.",
            )}
          />
          {shows.map((d) => (
            <H.Section key={d.id} title={d.title} note={d.note}>
              <ul className="hd-lines">
                {d.pages.map((p) => (
                  <li key={p.id} className="hd-row">
                    <H.Link href={`#demo-${d.id}-${p.id}`}>{p.title}</H.Link>
                    <span className="hd-end hd-note">{p.template}</span>
                  </li>
                ))}
              </ul>
            </H.Section>
          ))}
        </>
      )}
    </div>
  );
}
createRoot(document.getElementById("app")!).render(<App />);
