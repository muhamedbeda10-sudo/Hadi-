export type Value = number | string | null | undefined;
/** Unknown is a dash, never zero. */
export const UNKNOWN = "—";

const asDate = (v: string | Date) => (v instanceof Date ? v : new Date(v.length === 10 ? `${v}T12:00:00` : v));
export const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const addDays = (iso: string, n: number) => { const d = asDate(iso); d.setDate(d.getDate() + n); return isoDay(d); };
export const daysBetween = (a: string, b: string) => Math.round((asDate(b.slice(0, 10)).getTime() - asDate(a.slice(0, 10)).getTime()) / 864e5);

/** Numbers and dates in the reader's language. Digits stay Latin unless asked. */
export function createFormat(locale: string, digits: "latn" | "arab") {
  const tag = `${locale}-u-nu-${digits}-ca-gregory`;
  const num = new Intl.NumberFormat(tag, { maximumFractionDigits: 2 });
  const pct = new Intl.NumberFormat(tag, { style: "percent", maximumFractionDigits: 1 });
  const day = new Intl.DateTimeFormat(tag, { day: "numeric", month: "short", year: "numeric" });
  const short = new Intl.DateTimeFormat(tag, { day: "numeric", month: "short" });
  const month = new Intl.DateTimeFormat(tag, { month: "long", year: "numeric" });
  const monthShort = new Intl.DateTimeFormat(tag, { month: "short" });
  const time = new Intl.DateTimeFormat(tag, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const weekday = new Intl.DateTimeFormat(tag, { weekday: "short" });
  const guard = (f: Intl.DateTimeFormat) => (v: string | Date | null | undefined) => { if (!v) return UNKNOWN; const d = asDate(v); return Number.isNaN(d.getTime()) ? UNKNOWN : f.format(d); };
  return {
    number: (v: Value) => { if (v === null || v === undefined || v === "") return UNKNOWN; const n = Number(v); return Number.isNaN(n) ? UNKNOWN : num.format(n); },
    percent: (v: number | null | undefined) => (v === null || v === undefined || Number.isNaN(v) ? UNKNOWN : pct.format(v)),
    date: guard(day), dateShort: guard(short), month: guard(month), monthShort: guard(monthShort), time: guard(time), weekday: guard(weekday),
  };
}
export type Format = ReturnType<typeof createFormat>;
