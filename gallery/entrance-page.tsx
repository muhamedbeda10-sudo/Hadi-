import { useState } from "react";
import * as H from "../src";
import type { Leaf } from "./core-pages";
import type { L } from "./data";

/** Two made-up logos in their parts: what leaves its place, and where to. */
const bar = (d: string, light: string, dark: string, to?: [number, number]): H.LogoPart => ({
  draw: <path d={d} fill={light} />,
  dark: <path d={d} fill={dark} />,
  to,
});
export const DESK: H.LogoPart[] = [
  bar("M9 13h14v4H9zM9 23h14v4H9z", "#d9834a", "#eda06c", [0, 0.9]),
  bar("M4 3h5v26H4z", "#0b6e4f", "#35a37c", [-0.9, 0]),
  bar("M23 3h5v26h-5z", "#0b6e4f", "#35a37c", [0.9, 0]),
  bar("M9 4h14v4H9z", "#d9834a", "#eda06c", [0, -0.9]),
];
export const CHECKS: H.LogoPart[] = [
  bar("M16 2l12 7v14l-12 7-12-7V9z", "#0f6f8a", "#2f9dbb"),
  bar("M9 15.5l3-3 3.5 3.5-3 3z", "#ffffff", "#ffffff", [-0.8, 0.5]),
  bar("M12.5 19L22 9.5l3 3L15.500 22z", "#ffffff", "#ffffff", [0.8, -0.5]),
];
/** A word as a logo, letter by letter, with movements of its own: they stand in gallery.css. */
export const WORD: H.LogoPart[] = [
  ...[
    "M2 4h5v20H2z",
    "M11 4h5v8h6V4h5v20h-5v-7h-6v7h-5z",
    "M31 4h15v5H36v3h8v5h-8v2h10v5H31z",
    "M50 4h5v15h9v5H50z",
  ].map((d) => ({ draw: <path d={d} fill="#1f5fbf" />, dark: <path d={d} fill="#7fb0ff" /> })),
  { draw: <path d="M2 28h62v2H2z" fill="#d9834a" />, stays: true },
];
export const FITS: H.LogoMotion = {
  opens: "g-beam-in .55s calc(var(--n) * 110ms) cubic-bezier(.3,1.4,.5,1) both",
  lives: "g-wave 5.5s calc(var(--n) * 120ms) ease-in-out infinite",
  works: "g-rise 1.1s calc(var(--n) * 90ms) ease-in-out infinite",
};
/** The first one as a file, for the logo whose drawing cannot be had. */
const FILE = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M9 4h14v4H9zM9 13h14v4H9zM9 23h14v4H9z" fill="#d9834a"/><path d="M4 3h5v26H4zM23 3h5v26h-5z" fill="#0b6e4f"/></svg>')}`;

const Over = ({ l }: { l: L }) => {
  const [n, setN] = useState(0);
  return (
    <>
      <H.Button onClick={() => setN(n + 1)}>{l("Open it again", "افتحه مرة أخرى")}</H.Button>
      {n > 0 && <H.LogoOpens key={n} over name={l("Plant Desk", "مكتب المصنع")} parts={DESK} />}
    </>
  );
};
export function entrancePage(l: L, group: string): Leaf {
  return {
    id: "entrance",
    group,
    ready: "experimental",
    title: l("The way in and the logo", "الدخول واللوجو"),
    items: [
      {
        name: "Logo",
        note: l(
          "Calm all the time, strong while something is awaited, still on paper, and as one picture",
          "هادئ طول الوقت، وأقوى أثناء الانتظار، وثابت على الورق، وكصورة واحدة",
        ),
        node: (
          <div className="hd-row" style={{ gap: 40, flexWrap: "wrap" }}>
            <H.Logo name={l("Calm", "هادئ")} parts={DESK} size={72} />
            <H.Logo name={l("At work", "يعمل")} parts={DESK} size={72} moves="works" />
            <H.Logo name={l("Still", "ثابت")} parts={DESK} size={72} moves="still" />
            <H.Logo name={l("Another one", "لوجو آخر")} parts={CHECKS} size={72} />
            <H.Logo name={l("A word", "كلمة")} parts={WORD} box="0 0 66 32" size={48} motion={FITS} opens />
            <H.Logo
              name={l("A word at work", "كلمة تعمل")}
              parts={WORD}
              box="0 0 66 32"
              size={48}
              motion={FITS}
              moves="works"
            />
            <H.Logo name={l("As one picture", "كصورة واحدة")} src={FILE} size={72} />
          </div>
        ),
      },
      {
        name: "Entrance",
        note: l(
          "What the factory makes, being made, behind the way in. The scene is fetched after the form.",
          "ما يصنعه المصنع وهو يُصنع، خلف صفحة الدخول. المنظر يصل بعد النموذج.",
        ),
        node: (
          <ul className="hd-lines">
            <li>
              <H.Link href="#demo-planning-signin">{l("Transformers", "محولات")}</H.Link>
            </li>
            <li>
              <H.Link href="#demo-quality-signin">{l("Racks and roll forming", "راكات ورول فورمنج")}</H.Link>
            </li>
          </ul>
        ),
      },
      {
        name: "LogoOpens",
        note: l("Over the first second of an application", "فوق أول ثانية من التطبيق"),
        node: <Over l={l} />,
      },
    ],
  };
}
