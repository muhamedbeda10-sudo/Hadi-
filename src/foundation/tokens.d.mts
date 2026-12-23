export type Colors = Record<string, string>;
export const TONES: readonly ["success", "info", "warning", "danger", "unknown"];
export const LOOK: { light: Colors; dark: Colors; shape: Record<string, string> };
export const DENSITY: Record<"comfortable" | "compact" | "board", Record<string, string>>;
export const SHARED: Record<string, string>;
export function contrast(a: string, b: string): number;
