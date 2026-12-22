import { DirectionProvider } from "@radix-ui/react-direction";
import { TooltipProvider } from "@radix-ui/react-tooltip";
import { createContext, type AnchorHTMLAttributes, type ComponentType, type CSSProperties, type ReactNode, useContext, useMemo, useState, useEffect } from "react";
import { type Brand, brandVars } from "./brand";
import { createFormat, type Format } from "./format";
import { STRINGS, type Strings } from "./strings";
import { PROFILES } from "./tokens.mjs";
import { useMedia } from "./hooks";

export type Profile = "hadi" | "modern" | "industrial" | "control";
export type Theme = "light" | "dark" | "system";
export type Density = "comfortable" | "compact" | "board";
export type Tone = "success" | "info" | "warning" | "danger" | "unknown" | "neutral";
export type LinkComponent = ComponentType<AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }>;

export interface HadiConfig {
  /** The look: `modern` (default) for any business tool, `hadi` the same with square corners and lines, `industrial` for planning tables, `control` for wall screens. */
  profile?: Profile;
  theme?: Theme;
  density?: Density;
  /** Language tag, such as `ar-EG` or `en-GB`. The direction follows it. */
  locale?: string;
  /** Overrides the direction of the language. */
  dir?: "ltr" | "rtl";
  /** The application's own colour and fonts. */
  brand?: Brand;
  /** The router's link. Default: a plain anchor. */
  link?: LinkComponent;
  /** Changes some of the built-in words, or adds a language. */
  strings?: Partial<Strings>;
  /** Digits: Latin (1 2 3) by default, `arab` for Arabic-Indic. */
  digits?: "latn" | "arab";
}

interface Ctx extends Required<Pick<HadiConfig, "profile" | "density" | "locale">> { theme: "light" | "dark"; dir: "ltr" | "rtl"; t: Strings; format: Format; link: LinkComponent; portal: HTMLElement | null }
const Plain: LinkComponent = (p) => <a {...p} />;
const HadiContext = createContext<Ctx | null>(null);
const RTL = /^(ar|fa|he|ur)\b/i;

/** Wraps an application, or one part of it. Every look, language and density comes from its props. */
export function HadiProvider({ profile = "modern", theme = "system", density = "comfortable", locale = "en", dir, brand, link = Plain, strings, digits = "latn", fullPage = false, children }: HadiConfig & { /** Fills the window with the profile's ground. */ fullPage?: boolean; children: ReactNode }) {
  const systemDark = useMedia("(prefers-color-scheme: dark)");
  const [portal, setPortal] = useState<HTMLElement | null>(null);
  const shown = profile === "control" ? "dark" : theme === "system" ? (systemDark ? "dark" : "light") : theme;
  const direction = dir ?? (RTL.test(locale) ? "rtl" : "ltr");
  const style = useMemo(() => (brand ? (brandVars(brand, PROFILES[profile][shown], shown === "dark") as CSSProperties) : undefined), [brand, profile, shown]);
  const value = useMemo<Ctx>(() => ({ profile, theme: shown, density, locale, dir: direction, link, portal, t: { ...(locale.toLowerCase().startsWith("ar") ? STRINGS.ar : STRINGS.en), ...strings }, format: createFormat(locale, digits) }), [profile, shown, density, locale, direction, link, portal, strings, digits]);
  // A whole page tells the browser its language and side too, for readers and for the scroll bar.
  useEffect(() => { if (!fullPage) return; const h = document.documentElement, was = [h.lang, h.dir]; h.lang = locale; h.dir = direction; return () => { h.lang = was[0]!; h.dir = was[1]!; }; }, [fullPage, locale, direction]);
  return (
    <HadiContext.Provider value={value}>
      <DirectionProvider dir={direction}>
        <TooltipProvider delayDuration={350}>
          <div className={`hd-root${fullPage ? " hd-full" : ""}`} data-profile={profile} data-theme={shown} data-density={density} dir={direction} lang={locale} style={style}>
            {children}
            <div ref={setPortal} className="hd-portal" />
          </div>
        </TooltipProvider>
      </DirectionProvider>
    </HadiContext.Provider>
  );
}

/** The current look, words, number formats and link. */
export function useHadi(): Ctx {
  const ctx = useContext(HadiContext);
  if (!ctx) throw new Error("Hadi components need a <HadiProvider> above them.");
  return ctx;
}

/** A link through the application's router. */
export function Link({ href, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const { link: To } = useHadi();
  return <To href={href} {...props} />;
}
