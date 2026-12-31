import { DirectionProvider } from "@radix-ui/react-direction";
import { TooltipProvider } from "@radix-ui/react-tooltip";
import {
  createContext,
  type AnchorHTMLAttributes,
  type ComponentType,
  type CSSProperties,
  type ReactNode,
  useContext,
  useMemo,
  useState,
  useEffect,
  useInsertionEffect,
} from "react";
import { type Brand, brandVars } from "./brand";
import { type AppLook, lookVars } from "./look";
import { createFormat, type Format } from "./format";
import { STRINGS, type Strings, type Words } from "./strings";
import { LOOK } from "./tokens.mjs";
import { useMedia, usePaper } from "./hooks";
import { guardPresses } from "./press";
import { type HadiStore, StoreContext } from "./store";

export type Theme = "light" | "dark" | "system";
export type Density = "comfortable" | "compact" | "board";
/** The size of the words, as each person has it: `SizeDialog` asks for it. */
export type TextSize = "usual" | "large" | "larger";
export type Tone = "success" | "info" | "warning" | "danger" | "unknown" | "neutral";
export type LinkComponent = ComponentType<AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }>;

export interface HadiConfig {
  theme?: Theme;
  density?: Density;
  /** Larger words and wider columns everywhere, for those who ask for them. A wall screen (`board`) and paper keep their own. */
  textSize?: TextSize;
  /** Language tag, such as `ar-EG` or `en-GB`. The direction follows it. */
  locale?: string;
  /** Overrides the direction of the language. */
  dir?: "ltr" | "rtl";
  /** The style chosen for this application, over Hadi's own. A provider inside another takes its look. */
  look?: AppLook;
  /** The application's own colour and fonts. */
  brand?: Brand;
  /** The router's link. Default: a plain anchor. It calls the `onClick` it is given at once, and goes nowhere when that prevented the press: typed words are asked about there. */
  link?: LinkComponent;
  /** Changes some of the built-in words, or adds a language. */
  strings?: Partial<Strings>;
  /** Digits: Latin (1 2 3) by default, `arab` for Arabic-Indic. */
  digits?: "latn" | "arab";
  /** Keeps what a person set for themselves (tables, their saved views, sizes, the menu) with the application, such as on their account. Default: in this browser. Give the same object from one drawing to the next: another one is read again. A provider inside another takes its store. */
  store?: HadiStore;
}

interface Ctx extends Required<Pick<HadiConfig, "density" | "locale" | "digits">> {
  theme: "light" | "dark";
  dir: "ltr" | "rtl";
  /** The words that every page has. */
  t: Words;
  /** The words that the application gave for itself. */
  own: Partial<Strings> | undefined;
  format: Format;
  link: LinkComponent;
  portal: HTMLElement | null;
  look: AppLook | undefined;
  brand: Brand | undefined;
  /** By how much wider the words are than usual, for a width in pixels that holds words. */
  wider: number;
}
const Plain: LinkComponent = (p) => <a {...p} />;
const HadiContext = createContext<Ctx | null>(null);
const wordsOf = (locale: string) => (locale.toLowerCase().startsWith("ar") ? "ar" : "en");
const RTL = /^(ar|fa|he|ur)\b/i;

/** Wraps an application, or one part of it. The theme, language and density come from its props. */
export function HadiProvider({
  theme = "system",
  density = "comfortable",
  textSize = "usual",
  locale = "en",
  dir,
  look: own,
  brand,
  link = Plain,
  strings,
  digits = "latn",
  store: ownStore,
  fullPage = false,
  children,
}: HadiConfig & { /** Fills the window with the page's ground. */ fullPage?: boolean; children: ReactNode }) {
  const systemDark = useMedia("(prefers-color-scheme: dark)");
  const [portal, setPortal] = useState<HTMLElement | null>(null);
  const wanted = theme === "system" ? (systemDark ? "dark" : "light") : theme,
    paper = usePaper(),
    // Paper is light, whatever the screen has: what is drawn by `theme` too, and a look, whose colours stand on the element.
    shown = paper ? "light" : wanted;
  const direction = dir ?? (RTL.test(locale) ? "rtl" : "ltr");
  const outer = useContext(HadiContext),
    look = own ?? outer?.look;
  const outerStore = useContext(StoreContext),
    store = ownStore ?? outerStore;
  const style = useMemo(() => {
    if (!look && !brand) return undefined;
    const dark = shown === "dark";
    return {
      ...(look && lookVars(look, dark)),
      ...(brand && brandVars(brand, { ...LOOK[shown], ...look?.[shown] }, dark)),
    } as CSSProperties;
  }, [look, brand, shown]);
  const wider = density === "board" ? 1 : { usual: 1, large: 1.154, larger: 1.308 }[textSize];
  const value = useMemo<Ctx>(
    () => ({
      theme: shown,
      density,
      locale,
      dir: direction,
      link,
      portal,
      look,
      brand,
      digits,
      wider,
      t: { ...STRINGS[wordsOf(locale)], ...strings },
      own: strings,
      format: createFormat(locale, digits),
    }),
    [shown, density, locale, direction, link, portal, look, brand, wider, strings, digits],
  );
  // Before any effect of the application, so that a listener it adds in one hears a press after the guard. No layout effect: the server warns of one.
  useInsertionEffect(guardPresses, []);
  // A whole page tells the browser its language and side too, for readers and for the scroll bar.
  useEffect(() => {
    if (!fullPage) return;
    const h = document.documentElement,
      was = [h.lang, h.dir];
    h.lang = locale;
    h.dir = direction;
    return () => {
      h.lang = was[0]!;
      h.dir = was[1]!;
    };
  }, [fullPage, locale, direction]);
  return (
    <HadiContext.Provider value={value}>
      <StoreContext.Provider value={store}>
        <DirectionProvider dir={direction}>
          <TooltipProvider delayDuration={350}>
            <div
              className={`hd-root${fullPage ? " hd-full" : ""}`}
              data-theme={shown}
              data-density={density}
              data-text={wider > 1 ? textSize : undefined}
              dir={direction}
              lang={locale}
              style={style}
            >
              {children}
              <div ref={setPortal} className="hd-portal" />
            </div>
          </TooltipProvider>
        </DirectionProvider>
      </StoreContext.Provider>
    </HadiContext.Provider>
  );
}

/** The current look, words, number formats and link. */
export function useHadi(): Ctx {
  const ctx = useContext(HadiContext);
  if (!ctx) throw new Error("Hadi components need a <HadiProvider> above them.");
  return ctx;
}

/** The words of every page with those of one piece, which come with that piece. What the application gave wins. */
export function useWords<W extends object>(piece: { en: W; ar: W }): Words & W {
  const { t, own, locale } = useHadi();
  return useMemo(() => ({ ...t, ...piece[wordsOf(locale)], ...own }), [t, piece, own, locale]);
}

/** A link through the application's router. */
export function Link({ href, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const { link: To } = useHadi();
  return <To href={href} {...props} />;
}
