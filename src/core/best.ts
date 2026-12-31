/** The rows that have the best figure of their group, or of all where there are no groups. Several that are equal are all in it. None where only one row has a figure or where all are the same: nothing is better there. */
export const bestOf = <T>(
  rows: readonly T[],
  value: (row: T) => unknown,
  better: "more" | "less",
  group?: (row: T) => string,
): ReadonlySet<T> => {
  const all = new Map<string, { top: number; low: number; rows: T[] }>();
  for (const r of rows) {
    const n = value(r);
    if (typeof n !== "number" || !Number.isFinite(n)) continue;
    const key = group?.(r) ?? "",
      so = better === "more" ? n : -n,
      has = all.get(key);
    if (!has) all.set(key, { top: so, low: so, rows: [r] });
    else {
      if (so > has.top) Object.assign(has, { top: so, rows: [r] });
      else if (so === has.top) has.rows.push(r);
      has.low = Math.min(has.low, so);
    }
  }
  return new Set([...all.values()].flatMap((g) => (g.top > g.low ? g.rows : [])));
};
