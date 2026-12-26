import { addDays, type Format } from "../foundation/format";

/** How time is cut: whole months, halves (from the 1st and the 16th), weeks (from the 1st, 8th, 15th and 22nd) or days. */
export type Cut = "month" | "half" | "week" | "day";
/** The part of the time that is in sight. */
export interface Sight {
  /** The first day of its first month: `2027-02-01`. */
  first: string;
  months: number;
  cut: Cut;
}
export interface Period {
  first: string;
  last: string;
}
/** From the coarsest cut to the finest. */
export const CUTS: Cut[] = ["month", "half", "week", "day"];
/** So many months stand in sight at each cut, and from so many on it is worth a step of its own: fewer would be two or three bars. */
const STEPS: { cut: Cut; shows: number; from: number }[] = [
  { cut: "half", shows: 4, from: 3 },
  { cut: "week", shows: 2, from: 2 },
  { cut: "day", shows: 1, from: 1 },
];
const BEGINS: Record<Exclude<Cut, "day">, number[]> = { month: [1], half: [1, 16], week: [1, 8, 15, 22] };
const fine = (cut: Cut) => CUTS.indexOf(cut);

export const monthOf = (day: string) => `${day.slice(0, 7)}-01`;
export const afterMonth = (month: string) => monthOf(addDays(month, 31));
export const monthsOf = (s: Sight): string[] => {
  const all = [s.first];
  while (all.length < s.months) all.push(afterMonth(all.at(-1)!));
  return all;
};
export const same = (a: Sight, b: Sight) => a.first === b.first && a.months === b.months && a.cut === b.cut;

/** The first and the last day of each period in sight, for the application to ask the figures of. */
export function periodsOf(s: Sight): Period[] {
  return monthsOf(s).flatMap((month) => {
    const end = addDays(afterMonth(month), -1),
      days = Number(end.slice(8)),
      begins = s.cut === "day" ? Array.from({ length: days }, (_, i) => i + 1) : BEGINS[s.cut];
    return begins.map((d, i) => ({
      first: addDays(month, d - 1),
      last: begins[i + 1] ? addDays(month, begins[i + 1]! - 2) : end,
    }));
  });
}
/** “Feb”, “Feb 1–15”, “12 Feb”: the name of a period under its bar. */
export const periodName = ({ first, last }: Period, cut: Cut, format: Format) =>
  cut === "month"
    ? format.monthShort(first)
    : first === last
      ? format.dateShort(first)
      : `${format.monthShort(first)} ${Number(first.slice(8))}–${Number(last.slice(8))}`;

/** One step further into `month`. Null: it is cut as fine as it can be. `cuts`: those that the application has figures for. */
export function into(now: Sight, month: string, cuts: readonly Cut[] = CUTS): Sight | null {
  const every = monthsOf(now),
    at = every.indexOf(month),
    step = STEPS.find((s) => fine(s.cut) > fine(now.cut) && cuts.includes(s.cut) && now.months >= s.from);
  if (!step || at < 0) return null;
  const shows = Math.min(step.shows, now.months);
  // The month stays about where it stood, so that what is under the pointer stays under it.
  const start = now.months > 1 ? Math.round((at * (now.months - shows)) / (now.months - 1)) : 0;
  return { first: every[start]!, months: shows, cut: step.cut };
}
/** The steps from the whole to `now`, both with them. It follows from where one stands, so that a link and the way back find the same ones. */
export function pathOf(whole: Sight, now: Sight, cuts?: readonly Cut[]): Sight[] {
  const path = [whole],
    middle = monthsOf(now)[Math.floor((now.months - 1) / 2)]!;
  if (same(whole, now)) return path;
  for (let next = into(whole, middle, cuts); next && fine(next.cut) < fine(now.cut); next = into(next, middle, cuts))
    path.push(next);
  path.push(now);
  // Each step holds all of the next one: around the middle alone, one of its two months could stand beside it.
  const every = monthsOf(whole),
    start = (s: Sight) => every.indexOf(s.first);
  for (let i = path.length - 2; i > 0; i--) {
    const s = path[i]!,
      next = path[i + 1]!;
    path[i] = {
      ...s,
      first: every[Math.min(start(next), Math.max(start(s), start(next) + next.months - s.months))]!,
    };
  }
  return path;
}
/** As long a time before it or after it, as far as the whole has it. Null: there is none. */
export function beside(whole: Sight, now: Sight, way: -1 | 1): Sight | null {
  const every = monthsOf(whole),
    at = every.indexOf(now.first),
    start = Math.min(Math.max(0, at + way * now.months), whole.months - now.months);
  return at < 0 || start === at ? null : { ...now, first: every[start]! };
}
/** For an address: `2027-02.1.day`. */
export const written = (s: Sight) => `${s.first.slice(0, 7)}.${s.months}.${s.cut}`;
/** What an address says, where the whole has it. Anything else is the whole. */
export function sightOf(said: string, whole: Sight, cuts: readonly Cut[] = CUTS): Sight {
  const [first = "", count = "", cut = ""] = said.split("."),
    step = STEPS.find((s) => s.cut === cut),
    now = { first: `${first}-01`, months: Number(count), cut: cut as Cut };
  const fits =
    step &&
    /^\d{4}-(0[1-9]|1[0-2])$/.test(first) &&
    cuts.includes(step.cut) &&
    fine(now.cut) > fine(whole.cut) &&
    /^[1-9]$/.test(count) &&
    now.months <= Math.min(step.shows, whole.months);
  if (!fits) return whole;
  const every = monthsOf(whole);
  return monthsOf(now).every((m) => every.includes(m)) ? now : whole;
}
/** “Jan–Apr”, “Feb 2027”, “Dec 2026–May 2027”. */
export function spanOf(s: Sight, format: Format): string {
  const every = monthsOf(s),
    first = every[0]!,
    last = every.at(-1)!,
    full = (m: string) => `${format.monthShort(m)} ${m.slice(0, 4)}`;
  if (first === last) return full(first);
  return first.slice(0, 4) === last.slice(0, 4)
    ? `${format.monthShort(first)}–${full(last)}`
    : `${full(first)}–${full(last)}`;
}
