// The one source of every value. scripts/tokens.mjs turns it into CSS and JSON; tests read it for contrast.
const tones = (o) =>
  Object.fromEntries(
    Object.entries(o).flatMap(([k, [text, tint, fill]]) => [
      [k, text],
      [`${k}-tint`, tint],
      [`${k}-fill`, fill],
    ]),
  );

export const TONES = ["success", "info", "warning", "danger", "unknown"];

const darkTones = tones({
  success: ["#5fd6a0", "#133321", "#2b9470"],
  info: ["#8cb9ff", "#182b43", "#4d82e0"],
  warning: ["#ffc95c", "#392d11", "#c98a1e"],
  danger: ["#ff9a8d", "#3e1f1d", "#d65050"],
  unknown: ["#c0aefc", "#2b2344", "#8d7cbc"],
});
/** The one look: its colours in the light and in the dark, and its shape. */
export const LOOK = {
  light: {
    bg: "#f7f9f8",
    surface: "#ffffff",
    quiet: "#f1f5f3",
    text: "#13201a",
    soft: "#3b4a41",
    muted: "#56645c",
    border: "#e3e9e5",
    track: "#e3e9e5",
    edge: "#7f8d85",
    rule: "#dfe6e2",
    action: "#1a8150",
    "on-action": "#ffffff",
    brand: "#1a8150",
    "on-brand": "#ffffff",
    "brand-tint": "#e5f3eb",
    link: "#12633c",
    scrim: "#0f1a1566",
    ...tones({
      success: ["#0f5a37", "#e2f4ea", "#1f9460"],
      info: ["#1d5aa8", "#e6effc", "#4f84e6"],
      warning: ["#875000", "#fdf0d3", "#bd7a14"],
      danger: ["#b3261e", "#fdeceb", "#d64f47"],
      unknown: ["#5b3fa8", "#f0ebfc", "#9181c4"],
    }),
  },
  dark: {
    // Greys without a colour of their own: in the dark a green one is seen as green. Ground, card and head of a table lie a clear step apart.
    bg: "#141414",
    surface: "#1e1e1f",
    quiet: "#2a2a2b",
    text: "#e6e6e6",
    soft: "#cdcdce",
    muted: "#b4b4b5",
    border: "#383839",
    track: "#383839",
    edge: "#8b8b8c",
    rule: "#48484a",
    action: "#4cbf86",
    "on-action": "#0b1f15",
    brand: "#4cbf86",
    "on-brand": "#0b1f15",
    "brand-tint": "#183626",
    link: "#8addb3",
    scrim: "#000000a6",
    ...darkTones,
  },
  shape: {
    "radius-control": "10px",
    "radius-block": "16px",
    "radius-badge": "99px",
    "radius-dialog": "20px",
    frame: "1px",
    gutter: "24px",
    "font-latin": '"Archivo Variable", Archivo',
  },
};

export const DENSITY = {
  comfortable: {
    control: "40px",
    row: "44px",
    "cell-y": "9px",
    "fs-note": "12px",
    "fs-table": "14px",
    "fs-body": "14px",
    "fs-heading": "18px",
    "fs-title": "24px",
    "fs-figure": "32px",
  },
  compact: {
    control: "32px",
    row: "34px",
    "cell-y": "5px",
    "fs-note": "12px",
    "fs-table": "13px",
    "fs-body": "14px",
    "fs-heading": "16px",
    "fs-title": "20px",
    "fs-figure": "24px",
  },
  board: {
    control: "56px",
    row: "64px",
    "cell-y": "14px",
    "fs-note": "18px",
    "fs-table": "24px",
    "fs-body": "22px",
    "fs-heading": "30px",
    "fs-title": "40px",
    "fs-figure": "72px",
  },
};

export const SHARED = {
  "space-1": "4px",
  "space-2": "8px",
  "space-3": "12px",
  "space-4": "16px",
  "space-5": "20px",
  "space-6": "24px",
  "space-8": "32px",
  "hue-1": "#5f7fb8",
  "hue-2": "#b0703a",
  "hue-3": "#8a6fb3",
  "hue-4": "#3b888e",
  "hue-5": "#a85f7d",
  touch: "44px",
  "z-sticky": "10",
  "z-panel": "20",
  // One layer: what was opened last lies on top, a menu in a dialog and a dialog out of a menu alike.
  "z-menu": "50",
  "z-dialog": "50",
  "z-toast": "60",
  time: "140ms",
  ease: "cubic-bezier(.2,.7,.3,1)",
};

const lum = (h) => {
  const c = [1, 3, 5]
    .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
/** WCAG contrast of two #rrggbb colours. */
export const contrast = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
