/** The page of cards a person makes: rows whose cards share the whole width, so that no hole can be made. Every change gives new rows and leaves those before as they were, so Undo is those. */
export interface PlacedCard {
  id: string;
  /** The ready card it shows. */ of: string;
  kind: CardKind;
  /** Of the twelve parts of a row. */ span: number;
}
export interface CardRow {
  high: number;
  cards: PlacedCard[];
}
/** The kinds with the height each begins with. */
export const HEIGHTS = {
  figure: 136,
  bars: 300,
  stacked: 320,
  line: 280,
  area: 300,
  lying: 320,
  ring: 300,
  table: 320,
  own: 340,
} as const;
export type CardKind = keyof typeof HEIGHTS;
export const WIDE = 12,
  NARROWEST = 2,
  BESIDE_MOST = 4,
  CARDS_MOST = 24,
  ROWS_MOST = 12,
  LOW = 120,
  HIGH = 760;
/** What the application draws itself, such as a list, needs the whole width. */
const alone = (c: PlacedCard) => c.kind === "own";
export interface CardSpot {
  row: number;
  /** Beside this card. Null: in a row of its own, over or under that row. */ at: number | null;
  after: boolean;
}
export const cardsOf = (rows: CardRow[]) => rows.flatMap((r) => r.cards);
const placeOf = (rows: CardRow[], id: string) => {
  const row = rows.findIndex((r) => r.cards.some((c) => c.id === id));
  return { row, at: row < 0 ? -1 : rows[row]!.cards.findIndex((c) => c.id === id) };
};
const without = <T>(all: T[], at: number) => all.filter((_, i) => i !== at);
/** The whole width again, each with the share it had. */
function shared(cards: PlacedCard[]): PlacedCard[] {
  const sum = cards.reduce((n, c) => n + c.span, 0);
  let left = WIDE;
  return cards.map((c, i) => {
    const after = cards.length - 1 - i,
      span = Math.max(NARROWEST, Math.min(after ? Math.round((c.span / sum) * WIDE) : left, left - after * NARROWEST));
    left -= span;
    return { ...c, span };
  });
}
const even = (cards: PlacedCard[]) => shared(cards.map((c) => ({ ...c, span: 1 })));
const put = (rows: CardRow[], at: number, cards: PlacedCard[]) =>
  rows.map((r, i) => (i === at ? { ...r, cards } : r)).filter((r) => r.cards.length);

/** Beside the last cards of its height where there is room, and under all of them otherwise. The same rows come back where it has no place. */
export function addCard(rows: CardRow[], card: Omit<PlacedCard, "span">): CardRow[] {
  const one = { ...card, span: WIDE },
    low = one.kind === "figure",
    fits = (r: CardRow) =>
      r.cards.length < (low ? BESIDE_MOST : 2) && r.cards.every((c) => (c.kind === "figure") === low && !alone(c));
  let at = -1;
  if (!alone(one)) rows.forEach((r, i) => fits(r) && (at = i));
  if (cardsOf(rows).length >= CARDS_MOST || (at < 0 && rows.length >= ROWS_MOST)) return rows;
  return at < 0 ? [...rows, { high: HEIGHTS[one.kind], cards: [one] }] : put(rows, at, even([...rows[at]!.cards, one]));
}
export function takeOff(rows: CardRow[], id: string): CardRow[] {
  const { row, at } = placeOf(rows, id);
  return row < 0 ? rows : put(rows, row, shared(without(rows[row]!.cards, at)));
}
/** Another way to draw it: its place stays. */
export const turnCard = (rows: CardRow[], id: string, kind: CardKind): CardRow[] =>
  rows.map((r) =>
    r.cards.some((c) => c.id === id) ? { ...r, cards: r.cards.map((c) => (c.id === id ? { ...c, kind } : c)) } : r,
  );
/** Beside another card, or in a row of its own over or under a row. The same rows come back where it cannot go. */
export function moveCard(rows: CardRow[], id: string, to: CardSpot): CardRow[] {
  const from = placeOf(rows, id),
    goal = rows[to.row];
  if (from.row < 0 || !goal) return rows;
  const card = rows[from.row]!.cards[from.at]!,
    here = from.row === to.row,
    left = shared(without(rows[from.row]!.cards, from.at));
  if (to.at === null) {
    if ((here && goal.cards.length === 1) || (rows.length >= ROWS_MOST && rows[from.row]!.cards.length > 1))
      return rows;
    const own = { high: rows[from.row]!.high, cards: [{ ...card, span: WIDE }] };
    return rows.flatMap((r, i) => {
      const cards = i === from.row ? left : r.cards,
        row = cards.length ? [{ ...r, cards }] : [];
      return i !== to.row ? row : to.after ? [...row, own] : [own, ...row];
    });
  }
  const beside = goal.cards[to.at];
  if (
    !beside ||
    beside.id === id ||
    (!here && (goal.cards.length >= BESIDE_MOST || alone(card) || goal.cards.some(alone)))
  )
    return rows;
  const rest = goal.cards.filter((c) => c.id !== id),
    place = rest.indexOf(beside) + (to.after ? 1 : 0),
    cards = [...rest.slice(0, place), card, ...rest.slice(place)];
  if (here) return put(rows, to.row, cards);
  return rows
    .map((r, i) => (i === to.row ? { ...r, cards: even(cards) } : i === from.row ? { ...r, cards: left } : r))
    .filter((r) => r.cards.length);
}
/** One step on the page, for the keyboard and on a phone. */
export function stepCard(rows: CardRow[], id: string, by: 1 | -1): CardRow[] {
  const { row, at } = placeOf(rows, id),
    after = by > 0;
  if (row < 0) return rows;
  if (rows[row]!.cards[at + by]) return moveCard(rows, id, { row, at: at + by, after });
  const next = rows[row + by];
  if (!next) return moveCard(rows, id, { row, at: null, after });
  const beside = moveCard(rows, id, {
    row: row + by,
    at: after ? 0 : next.cards.length - 1,
    after: !after,
  });
  // Where it cannot stand beside them it goes past them, or out of its own row first.
  if (beside !== rows) return beside;
  return moveCard(rows, id, { row: rows[row]!.cards.length > 1 ? row : row + by, at: null, after });
}
/** The card at `at` takes `span` of what it shares with the next one. */
export function widenAt(rows: CardRow[], row: number, at: number, span: number): CardRow[] {
  const one = rows[row]?.cards[at],
    two = rows[row]?.cards[at + 1];
  if (!one || !two) return rows;
  const both = one.span + two.span,
    next = Math.max(NARROWEST, Math.min(both - NARROWEST, Math.round(span)));
  return next === one.span
    ? rows
    : put(
        rows,
        row,
        rows[row]!.cards.map((c) => (c === one ? { ...c, span: next } : c === two ? { ...c, span: both - next } : c)),
      );
}
/** By the keyboard: a twelfth more or less, taken from the one beside it. */
export function widerCard(rows: CardRow[], id: string, by: 1 | -1): CardRow[] {
  const { row, at } = placeOf(rows, id);
  if (row < 0) return rows;
  const cards = rows[row]!.cards;
  if (at < cards.length - 1) return widenAt(rows, row, at, cards[at]!.span + by);
  return at > 0 ? widenAt(rows, row, at - 1, cards[at - 1]!.span - by) : rows;
}
export const heighten = (rows: CardRow[], row: number, to: number): CardRow[] => {
  const high = Math.max(LOW, Math.min(HIGH, Math.round(to / 10) * 10));
  return rows[row]?.high === high ? rows : rows.map((r, i) => (i === row ? { ...r, high } : r));
};
/** What was kept, held to the same measures: anything that does not fit any more is left out, and never breaks the page. */
export function rowsOf(kept: unknown, known: (of: string) => boolean): CardRow[] {
  if (!Array.isArray(kept)) return [];
  const seen = new Set<string>();
  return kept.slice(0, ROWS_MOST).flatMap((r: Partial<CardRow> | null) => {
    if (!r || !Array.isArray(r.cards)) return [];
    const cards = r.cards
      .filter(
        (c) =>
          c &&
          typeof c.id === "string" &&
          !seen.has(c.id) &&
          known(c.of) &&
          Object.hasOwn(HEIGHTS, c.kind) &&
          c.span > 0 &&
          !!seen.add(c.id),
      )
      .slice(0, BESIDE_MOST);
    if (!cards.length) return [];
    const high = Number(r.high);
    return [
      {
        high: Number.isFinite(high) ? Math.max(LOW, Math.min(HIGH, high)) : HEIGHTS[cards[0]!.kind],
        cards: shared(cards),
      },
    ];
  });
}
