// The one source of every value. scripts/tokens.mjs turns it into CSS and JSON; tests read it for contrast.
const tones = (o) => Object.fromEntries(Object.entries(o).flatMap(([k, [text, tint, fill]]) => [[k, text], [`${k}-tint`, tint], [`${k}-fill`, fill]]));

export const TONES = ["success", "info", "warning", "danger", "unknown"];

const darkTones = tones({ success: ["#5fd6a0", "#12301f", "#2b9470"], info: ["#8cb9ff", "#17283f", "#4d82e0"], warning: ["#ffc95c", "#362a10", "#c98a1e"], danger: ["#ff9a8d", "#3a1d1b", "#d65050"], unknown: ["#c0aefc", "#282140", "#8d7cbc"] });
const controlTones = tones({ success: ["#4ade9a", "#0f2f22", "#2fa377"], info: ["#7cb8ff", "#13283f", "#4f8ae6"], warning: ["#ffc857", "#352a0d", "#d1921f"], danger: ["#ff8b80", "#3d1a1a", "#e05252"], unknown: ["#c3adff", "#282043", "#9280cb"] });
const control = { bg: "#0b1015", surface: "#121921", quiet: "#1b2530", text: "#eef3f7", soft: "#cdd7e0", muted: "#9fb0bf", border: "#26323e", edge: "#6c7d8d", rule: "#6c7d8d", action: "#eef3f7", "on-action": "#0b1015", brand: "#35b37e", "on-brand": "#04150d", "brand-tint": "#12302a", link: "#6fd6a8", scrim: "#000000b3", ...controlTones };

export const PROFILES = {
  hadi: {
    title: "Hadi classic",
    use: "The same with square corners and lines in place of cards.",
    light: { bg: "#ffffff", surface: "#ffffff", quiet: "#f3f6f3", text: "#13201a", soft: "#3b4a41", muted: "#54635a", border: "#d3dbd5", edge: "#7c8a81", rule: "#13201a", action: "#1a8150", "on-action": "#ffffff", brand: "#1a8150", "on-brand": "#ffffff", "brand-tint": "#e4f2ea", link: "#12633c", scrim: "#13201a80",
      ...tones({ success: ["#0f5a37", "#e4f2ea", "#1a8150"], info: ["#1d5aa8", "#e4eefb", "#4a7fdc"], warning: ["#8a5200", "#ffe9bf", "#bb7710"], danger: ["#b3261e", "#fce9e7", "#c8443a"], unknown: ["#5b3fa8", "#efeafb", "#9181c4"] }) },
    dark: { bg: "#111915", surface: "#111915", quiet: "#1a2420", text: "#edf3ef", soft: "#c7d2cb", muted: "#9dada3", border: "#2c3932", edge: "#75867b", rule: "#edf3ef", action: "#4cbf86", "on-action": "#0b1f15", brand: "#4cbf86", "on-brand": "#0b1f15", "brand-tint": "#17301f", link: "#8addb3", scrim: "#000000a6", ...darkTones },
    shape: { "radius-control": "4px", "radius-block": "0px", "radius-badge": "3px", "radius-dialog": "0px", frame: "0px", gutter: "28px", "font-latin": "\"Archivo Variable\", Archivo", "figure-stretch": "75%" },
  },
  modern: {
    title: "Modern",
    use: "Any business tool, SaaS or daily routine. Soft components, light shadows, white cards on a pale page.",
    light: { bg: "#f7f9f8", surface: "#ffffff", quiet: "#f1f5f3", text: "#13201a", soft: "#3b4a41", muted: "#56645c", border: "#e3e9e5", edge: "#7f8d85", rule: "#dfe6e2", action: "#1a8150", "on-action": "#ffffff", brand: "#1a8150", "on-brand": "#ffffff", "brand-tint": "#e5f3eb", link: "#12633c", scrim: "#0f1a1566",
      ...tones({ success: ["#0f5a37", "#e2f4ea", "#1f9460"], info: ["#1d5aa8", "#e6effc", "#4f84e6"], warning: ["#875000", "#fdf0d3", "#bd7a14"], danger: ["#b3261e", "#fdeceb", "#d64f47"], unknown: ["#5b3fa8", "#f0ebfc", "#9181c4"] }) },
    dark: { bg: "#0d1411", surface: "#151d19", quiet: "#1e2823", text: "#edf3ef", soft: "#c7d2cb", muted: "#9dada3", border: "#27322d", edge: "#718278", rule: "#2f3b35", action: "#4cbf86", "on-action": "#0b1f15", brand: "#4cbf86", "on-brand": "#0b1f15", "brand-tint": "#173324", link: "#8addb3", scrim: "#000000a6", ...darkTones },
    shape: { "radius-control": "9px", "radius-block": "14px", "radius-badge": "99px", "radius-dialog": "18px", frame: "1px", gutter: "24px", "font-latin": "\"Archivo Variable\", Archivo", "figure-stretch": "100%" },
  },
  industrial: {
    title: "Industrial",
    use: "Planning, materials and ERP: large tables, several states, high density.",
    light: { bg: "#f5f7f6", surface: "#ffffff", quiet: "#eef2f0", text: "#161b19", soft: "#3a4541", muted: "#586360", border: "#e2e7e4", edge: "#7f8b86", rule: "#7f8b86", action: "#151a18", "on-action": "#ffffff", brand: "#1a8150", "on-brand": "#ffffff", "brand-tint": "#e6f2ec", link: "#167347", scrim: "#0e141173",
      ...tones({ success: ["#046b4e", "#e4f3ee", "#2f9e78"], info: ["#1f5bdd", "#e8effc", "#5b8def"], warning: ["#a04907", "#fbeee2", "#bd7911"], danger: ["#bd1b1b", "#fbe8e8", "#cf3b3b"], unknown: ["#6d32d6", "#f0eafc", "#9784c4"] }) },
    dark: { bg: "#0e1110", surface: "#151918", quiet: "#1f2523", text: "#e8ecea", soft: "#c5cdc9", muted: "#9ba6a1", border: "#29302d", edge: "#6d7a74", rule: "#6d7a74", action: "#e8ecea", "on-action": "#121614", brand: "#3fae78", "on-brand": "#07160e", "brand-tint": "#17291f", link: "#5cc78f", scrim: "#00000099", ...darkTones },
    shape: { "radius-control": "6px", "radius-block": "8px", "radius-badge": "4px", "radius-dialog": "12px", frame: "1px", gutter: "20px", "font-latin": "\"Inter Variable\", Inter", "figure-stretch": "100%" },
  },
  control: {
    title: "Control room",
    use: "Monitoring and wall screens: always dark, strong states, large figures.",
    light: control,
    dark: control,
    shape: { "radius-control": "6px", "radius-block": "6px", "radius-badge": "4px", "radius-dialog": "8px", frame: "1px", gutter: "20px", "font-latin": "\"Inter Variable\", Inter", "figure-stretch": "100%" },
  },
};

export const DENSITY = {
  comfortable: { control: "40px", row: "44px", "cell-y": "9px", "fs-note": "12px", "fs-table": "14px", "fs-body": "14px", "fs-heading": "18px", "fs-title": "24px", "fs-figure": "32px" },
  compact: { control: "32px", row: "34px", "cell-y": "5px", "fs-note": "12px", "fs-table": "13px", "fs-body": "14px", "fs-heading": "16px", "fs-title": "20px", "fs-figure": "24px" },
  board: { control: "56px", row: "64px", "cell-y": "14px", "fs-note": "18px", "fs-table": "24px", "fs-body": "22px", "fs-heading": "30px", "fs-title": "40px", "fs-figure": "72px" },
};

export const SHARED = {
  "space-1": "4px", "space-2": "8px", "space-3": "12px", "space-4": "16px", "space-5": "20px", "space-6": "24px", "space-8": "32px",
  "hue-1": "#5f7fb8", "hue-2": "#b0703a", "hue-3": "#8a6fb3", "hue-4": "#3b888e", "hue-5": "#a85f7d",
  touch: "44px", "z-sticky": "10", "z-panel": "20", "z-menu": "40", "z-dialog": "50", "z-toast": "60",
  time: "140ms", ease: "cubic-bezier(.2,.7,.3,1)",
};

const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
/** WCAG contrast of two #rrggbb colours. */
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
