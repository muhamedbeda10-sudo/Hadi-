export type Value = number | string | null | undefined;
/** Unknown is a dash, never zero. */
export const UNKNOWN = "—";

const asDate = (v: string | Date) => (v instanceof Date ? v : new Date(v.length === 10 ? `${v}T12:00:00` : v));
export const isoDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const addDays = (iso: string, n: number) => {
  const d = asDate(iso);
  d.setDate(d.getDate() + n);
  return isoDay(d);
};
export const daysBetween = (a: string, b: string) =>
  Math.round((asDate(b.slice(0, 10)).getTime() - asDate(a.slice(0, 10)).getTime()) / 864e5);

/** The word for a thing by how many there are: one word, or the forms a language needs. English: `{ one: "order", other: "orders" }`. Arabic: `{ one: "أمر", few: "أوامر", many: "أمرًا", other: "أمر" }`. */
export type Noun = string | { one?: string; two?: string; few?: string; many?: string; other: string };
/** Actual less plan. Null when one of them is not known. */
export const difference = (actual: number | null, plan: number | null) =>
  actual === null || plan === null ? null : Math.round((actual - plan) * 1e6) / 1e6;
/** Whether the plan was met; null when it cannot be said. `better: "less"` for scrap, stops or cost. */
export const met = (i: { actual: number | null; plan: number | null; better?: "more" | "less" }) => {
  const d = difference(i.actual, i.plan);
  return d === null ? null : i.better === "less" ? d <= 0 : d >= 0;
};

/** Numbers and dates in the reader's language. Digits stay Latin unless asked. */
export function createFormat(locale: string, digits: "latn" | "arab") {
  const tag = `${locale}-u-nu-${digits}-ca-gregory`;
  const num = new Intl.NumberFormat(tag, { maximumFractionDigits: 2 }),
    plural = new Intl.PluralRules(locale);
  const pct = new Intl.NumberFormat(tag, { style: "percent", maximumFractionDigits: 1 });
  const day = new Intl.DateTimeFormat(tag, { day: "numeric", month: "short", year: "numeric" });
  const short = new Intl.DateTimeFormat(tag, { day: "numeric", month: "short" });
  const month = new Intl.DateTimeFormat(tag, { month: "long", year: "numeric" });
  const monthShort = new Intl.DateTimeFormat(tag, { month: "short" });
  const time = new Intl.DateTimeFormat(tag, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const weekday = new Intl.DateTimeFormat(tag, { weekday: "short" });
  const guard = (f: Intl.DateTimeFormat) => (v: string | Date | null | undefined) => {
    if (!v) return UNKNOWN;
    const d = asDate(v);
    return Number.isNaN(d.getTime()) ? UNKNOWN : f.format(d);
  };
  return {
    number: (v: Value) => {
      if (v === null || v === undefined || v === "") return UNKNOWN;
      const n = Number(v);
      return Number.isNaN(n) ? UNKNOWN : num.format(n);
    },
    /** A number with the word for what it counts, in the form the language asks for: "5 orders", "5 أوامر". */
    count: (n: number, noun: Noun) =>
      `${num.format(n)} ${typeof noun === "string" ? noun : (noun[plural.select(n) as "one"] ?? noun.other)}`,
    percent: (v: number | null | undefined) =>
      v === null || v === undefined || Number.isNaN(v) ? UNKNOWN : pct.format(v),
    date: guard(day),
    dateShort: guard(short),
    month: guard(month),
    monthShort: guard(monthShort),
    time: guard(time),
    weekday: guard(weekday),
  };
}
export type Format = ReturnType<typeof createFormat>;
/** Why a number that was typed cannot be read. */
export const numberFault = (text: string, t: { notNumber: string; notThousands: string }) =>
  /[\d٠-٩۰-۹].*[,٬،]|[,٬،].*[\d٠-٩۰-۹]/.test(text) ? t.notThousands : t.notNumber;
