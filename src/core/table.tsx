import { defaultRangeExtractor, elementScroll, type Range, useVirtualizer } from "@tanstack/react-virtual";
import {
  ArrowDown,
  ArrowUp,
  Award,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Columns3,
  EllipsisVertical,
  FileSpreadsheet,
  Filter,
  Maximize2,
  Minimize2,
  Save,
  Trash2,
} from "lucide-react";
import {
  type CSSProperties,
  type FocusEvent,
  Fragment,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { type Noun, UNKNOWN } from "../foundation/format";
import { useEvent, useMedia, usePrinting, useStored } from "../foundation/hooks";
import { goesWith, movedUnder } from "../foundation/press";
import { useHadi } from "../foundation/provider";
import { bestOf } from "./best";
import { Button, IconButton } from "./button";
import { fold } from "./choose";
import { Checkbox, SearchInput, TextInput } from "./field";
import { type Hue, hueOf } from "./hue";
import { type Meaning, tellTable } from "./meaning";
import { Popover, useOpenBeside } from "./overlay";
import { Empty, Failed, Loading } from "./show";
import { Side } from "./side";
import { firstInSight, useWhole } from "./whole";
import { useZoom, ZoomControl } from "./zoom";

type Plain = string | number | null | undefined;
export interface Column<T> {
  id: string;
  header: string;
  /** Plain value: sorting, filtering, copying and export read it. */
  value: (row: T) => Plain;
  /** What the cell shows. Default: the value, formatted. A row that stays in view is not asked again while the list scrolls, and is once it rests. */
  cell?: (row: T) => ReactNode;
  /** `number` lines up at the end. */
  kind?: "text" | "number" | "date";
  width?: number;
  /** Stays in place while the table scrolls sideways. Give it to the first column. */
  pinned?: boolean;
  hidden?: boolean;
  /** Set to false to switch off what does not make sense for this column. */
  sortable?: boolean;
  filterable?: boolean;
  /** Columns under one heading, such as a month. */
  group?: string;
  /** `sum` adds the column up at the foot. Only where the units are the same. With `server` nothing is added up here, since the table holds one page: the figure comes from `server.totals`, and a function gets the rows of that page only. */
  total?: "sum" | ((rows: T[]) => ReactNode);
  /** For the card of `Explains`. A function gets the row and gives news of that very row that is not in sight, such as what its figure is made of, its last days, who checked it last, what holds it; for the head and the total it gets null, and gives what the column means. Over a cell what would stand over any row (`rule`, `source`, the sentence of the head) opens nothing by itself, so plain words stand on the head alone. Null opens no card. */
  about?: Meaning | ((row: T | null) => Meaning | null);
  /** Whether the column has anything to say about this row. Where it gives false the cell is empty, a card leaves the line out, and the row counts nowhere for this column: not in the filters, the total or the export, and in the sort it comes last. A `total` that is a function gets the other rows alone, and where there is none no total is shown. For a part an order does not have; what is not known yet stays a dash. */
  applies?: (row: T) => boolean;
  /** What the figure is held to, such as what was asked for beside what a station made. The cell fills up as the figure comes near it: full when it is reached, bold where it stopped on the way, pale at 0. Null leaves the cell as it is. */
  of?: (row: T) => number | null | undefined;
  /** Shows how the figure stands to what is usual for its row, such as a machine's day beside its usual day: the cell fills from its foot, up to the top at the usual. Under half of the usual and over double it, an arrow and a colour say so; all between stays calm. The foot of the table says how to read it. Not together with `of`, which goes before it. */
  level?: Level<T>;
  /** Marks the best figure of its group, or of the whole table without `groupBy`: a small sign before it, bold and in the colour of what is good, and the foot says what the sign means. Say which side is the good one. Rows that are equal at the top are all marked, as `value` has them: round there what is shown rounded. Nothing is marked where one row alone has a figure or where all are the same, and what is not known is left out. It is worked out from all the table's rows, those a filter of the heads hides too, so nothing else becomes the best because the best is not in sight. Only numbers are held against each other, not a figure given as text. A function says itself which rows are the best: with `server` it has to, since the table knows one page alone. */
  best?: "more" | "less" | ((row: T) => boolean);
  /** The column of now, such as today among the days: its head and a line at its two sides mark it. */
  now?: boolean;
  /** A small drawing over the word in the head, such as the `Sign` of the part the column is about. It says nothing by itself: the word stays. */
  sign?: ReactNode;
  /** A small drawing before what the cell shows, such as the `Sign` of the machine of the row. */
  mark?: (row: T) => ReactNode;
  /** Draws the figure as a bar beside it: days late, hours stopped. `value` has to be a number. */
  bar?: Bar<T>;
  /** Draws a 0 pale, where most rows have none and the others are what counts. */
  paleZero?: boolean;
}
export interface Bar<T> {
  /** What a full bar is. A function for a whole of each row's own, such as its plan: the rest of it is then drawn too. Left out, the longest bar is the largest figure of all the table's rows. With `server` give it, since the table knows one page alone. */
  to?: number | ((row: T) => number | null | undefined);
  /** Its colour. Left out: that of the row's group, or else that of the table. */
  hue?: Hue | ((row: T) => Hue | undefined);
}
export interface Level<T> {
  /** What is usual for the row. Null where that is not known, or where nothing is expected, such as a day off: the cell stays as it is. */
  usual: (row: T) => number | null | undefined;
  /** Which side is the good one: only the other one then has the colour of a warning. Left out, both have it, for figures where either may be a mistake. */
  better?: "more" | "less";
}
export interface Sort {
  id: string;
  desc: boolean;
}
/** Everything a person changed in a table. Keep it in the address, a saved view or this browser. */
export interface TableState {
  sort: Sort[];
  filters: Record<string, string[]>;
  hidden: Record<string, boolean>;
  order: string[];
  widths: Record<string, number>;
  page: number;
}
export const emptyState: TableState = { sort: [], filters: {}, hidden: {}, order: [], widths: {}, page: 1 };
/** What the page itself narrows its rows by, such as its search, its line and its day. Plain values only: a view is kept as JSON. */
export type PageFilters = Record<string, string | number | boolean | null | readonly string[]>;
interface View {
  name: string;
  state: TableState;
  /** Not there in a view saved before the page handed over its filters. */
  page?: PageFilters;
}

/** Rows that stand under the group they belong to, such as orders under their product. */
export interface Grouping<T> {
  /** The group of a row, in words: it is what the group is called, also for a screen reader. */
  key: (row: T) => string;
  /** What the group's row says in place of its name and count. */
  head?: (key: string, rows: T[]) => ReactNode;
  /** Which groups are closed to begin with, such as those that are finished. Asked once for each group, with all of its rows, those a filter hides too. While the heads' filters hold rows back, every group with a row that is left stands open, and afterwards each is as it was. The group of the row in `openKey` is opened with it. */
  closed?: (key: string, rows: T[]) => boolean;
  /** While filters of the page's own hold rows back, which the table cannot know: the closed groups open then too, and go back as they were when it is empty or `false`. Best the filter itself as a text, such as `line`: a group closed by hand opens again when that becomes another one. The filters of the heads need nothing here. */
  narrowed?: boolean | string;
  /** A colour for the group's row, with a line in it down the side of its rows: a number from 1 on for a group that is only one of several (four colours, none of them that of a warning, then again from the first), `"main"` for the colour of the application, or a tone where the group itself is a state, such as what is late. 0 leaves the group as it is. Tie the number to the group, not to its place in the list, which moves with the sort. A row with `rowTone` keeps the line of its state. `rows` are those that pass the filters, and with `server` those of the page: a tone worked out of them may change with a filter. */
  hue?: (key: string, rows: T[]) => Hue | undefined;
  /** A small drawing before the name of the group, such as a `Sign`. */
  mark?: (key: string) => ReactNode;
}

export interface DataTableProps<T> {
  /** Spoken name of the table. */
  label: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** Noun after the count: orders, materials. */
  noun?: Noun;
  /** Remembers the person's layout and views in this browser under this name. It stands in the page as `data-table`, for a rule of the application's own on this table alone. */
  name?: string;
  /** Which record these rows belong to, where the same table stands on the page of each of many, such as the parts of an order: its id. Widths, order and hidden columns stay the person's for all of them under `name`; filters and the page begin anew with each record, and are not kept. Without it a filter of one record is on in the next too. `onState` hears it, for rows that come from a server. Nothing of it holds with `state`. Rows that are ticked stay ticked: a `key` per record takes the ticks off, but the table is then a new one and `onState` hears nothing, so with `server` begin your own filters anew yourself. */
  record?: string;
  /** Controlled state. With `server`, sort, filter and page are the application's work. */
  state?: TableState;
  onState?: (state: TableState) => void;
  /** The page's own filters, so that a saved view holds them beside the table's. `onPick` gets what was kept when a person picks a view: set all of them from it at once, and hold each to what the page knows today, since a view may be older than the page. A view that was saved without them leaves the page as it stands. */
  pageFilters?: { value: PageFilters; onPick: (kept: PageFilters) => void };
  /** Rows arrive sorted, filtered and paged. `total` is the count of all of them; `choices` fills the column filters; `totals` holds the foot by the column's id, worked out over all the rows that pass the filters. A column without one shows no total. */
  server?: {
    total: number;
    pageSize: number;
    choices?: Record<string, string[]>;
    totals?: Record<string, ReactNode>;
  };
  /** Rows a page when the table pages by itself. Default: all of them, on one page. */
  pageSize?: number;
  loading?: boolean;
  /** Newer rows are on their way: the old ones stay. */
  busy?: boolean;
  error?: { title: string; body?: ReactNode; onRetry?: () => void };
  empty?: ReactNode;
  /** One plain sentence in place of the whole table, its heads too, while there are no rows: for one of several tables on a page. `toolbar` stays over it. */
  none?: string;
  /** A colour of the table's own, for one of several on a page, such as a line of products: under its heads, and in what `of`, `level` and `bar` fill. */
  hue?: Hue;
  /** Adds a tick to each row. `bulk` gets all the chosen rows, those of other pages too, and the bar says how many are not in sight. With `server` a row of another page is as it was last seen: send the server the keys, and let it read the rows again and refuse what has changed or gone. Call `clear` when the action is done, and give a table that gets another list another `key`. */
  bulk?: (rows: T[], clear: () => void) => ReactNode;
  /** Opens a row, such as in the side panel. */
  onOpen?: (row: T) => void;
  openKey?: string | null;
  /** Puts the rows under a row for each group, which opens and closes. Sorting and filters go on working on the rows: groups follow each other by their first row. A column with `total`, but not the first, shows it for each group too. All groups stand on one page: `pageSize` is left aside, so give a long list `fill`. With `server` the groups are made of the page's rows alone, so they come sorted by group, and no count or total is shown. */
  groupBy?: Grouping<T>;
  /** More about a row, under it, on a phone's card too. */
  expand?: (row: T) => ReactNode;
  /** Colours a row's edge. */
  rowTone?: (row: T) => "danger" | "warning" | undefined;
  /** At the start of the bar over the table: search and filters. */
  toolbar?: ReactNode;
  /** One quiet line at the foot: what the order is, what overlaps. */
  note?: ReactNode;
  /** On a phone: `scroll` keeps the table, `cards` turns each row into a card. */
  phone?: "scroll" | "cards";
  /** Fills the height of its parent, which must have one, and scrolls inside. Over 80 rows it then draws only those in view. Without it every row is drawn: give a long list `fill` or `pageSize`. */
  fill?: boolean;
  /** Adds a button to the bar over the table: the table takes the whole window, for a list with many columns, and the same button or Escape puts it back. Filters, order, chosen rows, what is open and the row in view stay, and a side panel opened from a row stands beside it. Off by default. None of the table's parents may have a `transform` or a `filter`: the browser then takes that parent for the window. */
  full?: boolean;
  /** Gets the keys of the rows that pass the filters, in the order they stand in, each time those change: for figures of the page's own over the same rows. Rows on other pages and in closed groups are among them. With `server` they are the rows of the page. It is not called while the table loads or shows an error. */
  onShown?: (keys: string[]) => void;
  /** Adds Export at the foot, beside the number of what it writes. Give back a promise while the file is being made: the button waits for it. */
  onExport?: (rows: T[], columns: Column<T>[]) => unknown;
  /** The browser's own words on hover over a head, which say a name whole that was cut. Set to false only where the application shows a card of its own there, and says the name in it. */
  headTitle?: boolean;
  /** Smaller and larger, at the foot of the table: the buttons, Ctrl and the wheel, or two fingers. Kept under `name`. On by default; set to false for a table of a few rows inside something else. */
  zoom?: boolean;
}
const BLANK = "\u0000",
  VIRTUAL = 80,
  // From so many columns on, a thin line between them keeps the eye in one.
  MANY = 10,
  MIN = 56;
const NONE_TURNED: ReadonlyMap<string, boolean> = new Map();
/** A group with its rows: all that pass the filters, or with a server those of the page. */
interface Group<T> {
  key: string;
  hue?: string;
  rows: T[];
  closed: boolean;
}
const gather = <T,>(rows: T[], key: (row: T) => string) => {
  const all = new Map<string, T[]>();
  for (const r of rows) {
    // What came without a group stands together under a dash.
    const k = key(r) || UNKNOWN,
      of = all.get(k);
    if (of) of.push(r);
    else all.set(k, [r]);
  }
  return all;
};
/** What a line of the body holds: a row, or the head of a group. */
type Line<T> = { r: T; g?: undefined; hue?: string } | { g: Group<T>; r?: undefined };
const missing = <T,>(c: Column<T>, r: T) => !!c.applies && !c.applies(r);
/** How far a figure has come to what it is held to, from 0 to 1. A figure under 0, such as pieces sent back, is on no such way. */
const reachOf = <T,>(c: Column<T>, r: T) => {
  if (!c.of || missing(c, r)) return undefined;
  const n = c.value(r),
    of = c.of(r);
  return typeof n === "number" && typeof of === "number" && of > 0 && n >= 0 ? Math.min(1, n / of) : undefined;
};
/** How a figure stands to the usual of its row. Half and double are still usual. */
const levelOf = <T,>(c: Column<T>, r: T) => {
  if (!c.level || c.of || missing(c, r)) return undefined;
  const n = c.value(r),
    usual = c.level.usual(r);
  if (typeof n !== "number" || !Number.isFinite(n) || typeof usual !== "number" || !(usual > 0)) return undefined;
  const side = n < usual / 2 ? "under" : n > usual * 2 ? "over" : "usual",
    good = side === (c.level.better === "more" ? "over" : c.level.better === "less" ? "under" : "");
  return { side, usual, good, share: Math.min(1, Math.max(0, n / usual)) } as const;
};
/** The same colour as a value, for a row whose own mark is that of its state. */
const fillOf = (hue: string | undefined) =>
  hue && `var(--hd-${hue === "0" ? "brand" : /^\d$/.test(hue) ? `hue-${hue}` : `${hue}-fill`})`;
/** What a cell says of itself for the css: that it is empty, how far its figure has come, and how it stands to the usual. One that has only begun, or lacks one piece, looks neither empty nor done. */
const marksOf = <T,>(c: Column<T>, r: T, body: ReactNode, level: ReturnType<typeof levelOf<T>>) => {
  if (level)
    return {
      "data-level": level.side,
      "data-good": level.good || undefined,
      style: { "--hd-level": `${Math.round(level.share * 100)}%` } as CSSProperties,
    };
  const at = reachOf(c, r);
  return {
    "data-empty":
      at === 0 || (c.paleZero && c.value(r) === 0) || (typeof body === "string" && /^[-–—]$/.test(body)) || undefined,
    "data-reach": at ? (at < 1 ? "part" : "done") : undefined,
    style:
      at && at < 1
        ? ({ "--hd-reach": `${Math.round(Math.min(85, Math.max(12, at * 100)))}%` } as CSSProperties)
        : undefined,
  };
};
const textOf = (v: Plain) => (v === null || v === undefined || v === "" ? BLANK : String(v));

/** What a card says besides the words and names that would stand over any row. */
const FACTS = ["states", "stages", "lines", "shares", "course", "days", "scale", "facts", "body"] as const;
/** Whether what is said over a cell tells of its own row: a fact, or a sentence that its head does not have. */
const tellsOf = (said: Meaning, head: Meaning | null) =>
  FACTS.some((k) => (Array.isArray(said[k]) ? said[k].length > 0 : !!said[k])) ||
  (!!said.counts && said.counts !== head?.counts);

/** The cells of the rows of this drawing, and, while the list moves, of the one before it. */
interface Made<T> {
  now: Map<T, ReactNode[]>;
  before: Map<T, ReactNode[]> | null;
}
/** Made out here: a function made in the table holds all of that drawing for as long as its cell lives. */
const openOf =
  <T,>(now: { current: (r: T) => void }, r: T) =>
  () =>
    now.current(r);

/** The data table: sorts, filters from its heads, resizes, moves and hides columns, picks rows, pages, and keeps views. */
export function DataTable<T>(p: DataTableProps<T>) {
  const hadi = useHadi(),
    { t, format, dir, density, wider } = hadi;
  // What a column does not say about a row counts nowhere.
  const columns = useMemo(
    () =>
      p.columns.some((c) => c.applies)
        ? p.columns.map((c) => (c.applies ? { ...c, value: (r: T) => (c.applies!(r) ? c.value(r) : null) } : c))
        : p.columns,
    [p.columns],
  );
  const [kept, keep] = useStored<TableState>(p.name && `table.${p.name}`, emptyState);
  // What narrows the rows of one record says nothing of the next: half of its rows would be missing there.
  const [lastOwn, setOwn] = useState({ record: p.record, filters: emptyState.filters, page: 1 }),
    apart = p.record !== undefined;
  let own = lastOwn;
  if (own.record !== p.record) setOwn((own = { record: p.record, filters: emptyState.filters, page: 1 }));
  const state = p.state ?? { ...emptyState, ...kept, ...(apart && { filters: own.filters, page: own.page }) };
  const set = (next: Partial<TableState>) => {
    const s = { ...state, page: 1, ...next };
    if (p.onState) p.onState(s);
    if (p.state) return;
    if (apart) setOwn({ record: p.record, filters: s.filters, page: s.page });
    keep(apart ? { ...s, filters: {}, page: 1 } : s);
  };
  // An application that fetches the rows by the filters hears that they are off for the next record.
  const tell = useEvent(() => {
    if (!p.state) p.onState?.(state);
  });
  const toldOf = useRef(p.record);
  useEffect(() => {
    if (toldOf.current === p.record) return;
    toldOf.current = p.record;
    tell();
  }, [p.record, tell]);
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set()),
    [opened, setOpened] = useState<ReadonlySet<string>>(new Set()),
    [turned, setTurned] = useState<ReadonlyMap<string, boolean>>(NONE_TURNED),
    // Under the filters that are on: whether they have held rows back, and what was opened and closed by hand.
    [under, setUnder] = useState({ filters: "", narrow: false, of: NONE_TURNED }),
    /** The `openKey` whose row has been here: it is brought into sight once, not each time it comes back. */
    [met, setMet] = useState<string | null>(null),
    [starts] = useState(() => new Map<string, boolean>()),
    [said, say] = useState(""),
    [writing, setWriting] = useState(false);
  const noun = p.noun ?? t.rows;
  const phone = useMedia("(max-width: 640px)"),
    id = useId(),
    scroller = useRef<HTMLDivElement | null>(null),
    cards = useRef<HTMLUListElement>(null),
    // One for the table: `localeCompare` with options makes a new one for each pair it compares.
    collator = useMemo(() => new Intl.Collator(undefined, { numeric: true }), []);

  const place = (c: Column<T>) => {
    const i = state.order.indexOf(c.id);
    return i < 0 ? state.order.length + columns.indexOf(c) : i;
  };
  const ordered = [...columns].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || place(a) - place(b));
  const shown = ordered.filter((c) => !(state.hidden[c.id] ?? c.hidden));
  const width = (c: Column<T>) =>
    state.widths[c.id] ?? Math.round((c.width ?? (c.kind === "number" ? (c.best ? 132 : 110) : 160)) * wider);

  const sorted = useMemo(() => {
    if (p.server) return p.rows;
    const on = Object.entries(state.filters)
      .filter(([, v]) => v.length)
      .map(([k, v]) => [columns.find((c) => c.id === k), new Set(v)] as const);
    let rows = on.length
      ? p.rows.filter((r) => on.every(([c, v]) => !c || (!missing(c, r) && v.has(textOf(c.value(r))))))
      : p.rows;
    if (state.sort.length) {
      const by = state.sort.map((s) => [columns.find((c) => c.id === s.id), s.desc ? -1 : 1] as const);
      rows = [...rows].sort((a, b) => {
        for (const [c, f] of by) {
          if (!c) continue;
          const x = c.value(a),
            y = c.value(b),
            ex = x === null || x === undefined || x === "",
            ey = y === null || y === undefined || y === "";
          if (ex || ey) {
            if (ex !== ey) return ex ? 1 : -1;
            continue;
          }
          const d = typeof x === "number" && typeof y === "number" ? x - y : collator.compare(String(x), String(y));
          if (d) return d * f;
        }
        return 0;
      });
    }
    return rows;
  }, [p.rows, columns, p.server, state.filters, state.sort, collator]);
  const groupOf = p.groupBy?.key;
  const grouped = useMemo(() => (groupOf ? gather(sorted, groupOf) : null), [sorted, groupOf]);
  const passed = useMemo(() => (grouped ? [...grouped.values()].flat() : sorted), [grouped, sorted]);
  const fromServer = !!p.server,
    size = p.server?.pageSize ?? (grouped ? undefined : p.pageSize),
    count = p.server?.total ?? passed.length,
    pages = size ? Math.max(1, Math.ceil(count / size)) : 1,
    page = Math.min(state.page, pages);
  const rows = useMemo(
    () => (size && !fromServer ? passed.slice((page - 1) * size, page * size) : passed),
    [passed, size, fromServer, page],
  );
  const startsClosed = p.groupBy?.closed,
    groupHue = p.groupBy?.hue;
  const filtersOn = Object.values(state.filters).some((f) => f.length),
    byPage = p.groupBy?.narrowed || false,
    filters = filtersOn || byPage ? JSON.stringify([state.filters, byPage]) : "",
    sameFilters = under.filters === filters,
    byHand = sameFilters ? under.of : NONE_TURNED,
    // A row that was looked for and lies in a closed group reads as if there were none. It stays so when only such rows are left.
    narrowed =
      !!grouped &&
      (!!byPage || (filtersOn && (fromServer || sorted.length < p.rows.length || (sameFilters && under.narrow))));
  if (!sameFilters || under.narrow !== narrowed) setUnder({ filters, narrow: narrowed, of: byHand });
  const turnGroups = (keys: Iterable<string>, closed: boolean) => {
    const turn = (was: ReadonlyMap<string, boolean>) =>
      new Map([...was, ...[...keys].map((k) => [k, closed] as const)]);
    if (narrowed) setUnder({ filters, narrow: true, of: turn(byHand) });
    else setTurned(turn(turned));
  };
  // Fetched later than the page was opened, the row is met once it is there.
  const { seen } = useContext(Side),
    openKey = p.openKey ?? null,
    openRow = openKey !== null && met !== openKey ? passed.find((r) => p.rowKey(r) === openKey) : undefined;
  if (openRow) {
    setMet(openKey);
    // Its group opens with it, and stays so when a filter is taken off.
    const group = groupOf && (groupOf(openRow) || UNKNOWN);
    if (group !== undefined) {
      setTurned(new Map(turned).set(group, false));
      if (byHand.get(group)) setUnder({ filters, narrow: narrowed, of: new Map(byHand).set(group, false) });
    }
  } else if (met !== null && met !== openKey) setMet(null);
  const lines = useMemo((): Line<T>[] => {
    if (!grouped || !groupOf) return rows.map((r) => ({ r }));
    // Settled once for a group, by all of its rows: a filter, or a row that was just finished, does not close it under the person's hands.
    // Of the rows that a filter of the page leaves, it is not asked.
    if (startsClosed && !byPage && [...grouped.keys()].some((k) => !starts.has(k)))
      for (const [k, all] of gather(p.rows, groupOf)) if (!starts.has(k)) starts.set(k, startsClosed(k, all));
    return [...grouped].flatMap(([key, rows]): Line<T>[] => {
      const closed = narrowed ? (byHand.get(key) ?? false) : (turned.get(key) ?? starts.get(key) ?? false);
      const hue = hueOf(groupHue?.(key, rows));
      return [{ g: { key, hue, rows, closed } }, ...(closed ? [] : rows.map((r) => ({ r, hue })))];
    });
  }, [rows, grouped, groupOf, groupHue, startsClosed, starts, turned, narrowed, byPage, byHand, p.rows]);

  // A phone that is turned does not change the list under an open row: what was typed there would be gone. It changes once the row is closed.
  const wantsCards = phone && p.phone === "cards",
    held = !!p.expand && opened.size > 0 && lines.some((l) => !l.g && opened.has(p.rowKey(l.r))),
    [asCards, setAsCards] = useState(wantsCards);
  if (!held && asCards !== wantsCards) setAsCards(wantsCards);
  const headSize = useSizeIn("--hd-head-size"),
    footSize = useSizeIn("--hd-foot-size");
  const zoom = useZoom({ name: p.name && `table.${p.name}`, on: p.zoom !== false && !asCards }),
    z = zoom.zoom,
    { box } = zoom;
  const inBox = useCallback(
    (n: HTMLDivElement | null) => {
      scroller.current = n;
      box(n);
    },
    [box],
  );
  // The height the table had in the page, while it fills the window.
  const [room, setRoom] = useState<number | null>(null),
    whole = !!p.full && room !== null && seen;
  // The page went to the drawing meanwhile, by the browser's Back: the window is the page's again, now and when the table comes back.
  if (!seen && room !== null) setRoom(null);
  const rowHeight = { comfortable: 44, compact: 34, board: 64 }[density];
  const virtual = lines.length > VIRTUAL && !!p.fill,
    wrap = useRef<HTMLDivElement>(null),
    printing = usePrinting(!!p.fill || whole, wrap);
  const inView = useRef<{ row: Element; off: number; page?: Element } | null>(null);
  /** Where the rows begin in view: under the heads, or at the top of the cards. */
  const linesFrom = () =>
    scroller.current?.querySelector("thead>tr:last-child>*")?.getBoundingClientRect().bottom ??
    cards.current?.getBoundingClientRect().top ??
    0;
  const fillWindow = (on: boolean) => {
    // A row comes to lie where the button was.
    movedUnder(true);
    const row = firstInSight(cards.current ? [...cards.current.children] : rowsDrawn(scroller.current));
    inView.current = row && {
      row,
      off: p.fill ? row.getBoundingClientRect().top - linesFrom() : 0,
      page: on ? row : inView.current?.page,
    };
    setRoom(on ? (wrap.current?.offsetHeight ?? 0) : null);
  };
  useWhole(wrap, whole, () => fillWindow(false));
  // The row that was the first in view is so again. A list that is as long as its page stands where it stood, unless another row was reached meanwhile.
  useLayoutEffect(() => {
    const was = inView.current,
      box = cards.current ?? scroller.current;
    if (!was || !box || !seen || !was.row.isConnected) return;
    if (whole || p.fill) box.scrollTop += was.row.getBoundingClientRect().top - linesFrom() - was.off;
    else if (was.row !== was.page && !firstInSight([was.row])) was.row.scrollIntoView({ block: "center" });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once each way
  }, [whole]);
  const { rowKey } = p;
  const lineKey = useCallback((l: Line<T>) => (l.g ? `${BLANK}${l.g.key}` : rowKey(l.r)), [rowKey]);
  // The rows that are open, and the height of what stands under each, as it is at 100%.
  const open = useMemo(
    () => (virtual && opened.size ? lines.flatMap((l, i) => (opened.has(lineKey(l)) ? [i] : [])) : []),
    [virtual, lines, opened, lineKey],
  );
  const heights = useRef(new Map<string, number>());
  // Rows may be taller than the standard, with a second line in a cell. Each keeps the height it was drawn with, at 100%, and the others count as the usual one of those: the list keeps its length while it scrolls.
  const tall = useRef(new Map<string, number>()),
    usual = useRef({ height: rowHeight, of: 0 });
  // The row that has the focus, or is about to get it: it stays drawn too, so that the arrow keys go on from it.
  const at = useRef<{ i: number; key: string } | null>(null),
    [asked, setAsked] = useState<{ i: number; col: number; far?: boolean } | null>(null),
    answered = useRef<typeof asked>(null);
  const v = useVirtualizer<HTMLDivElement, HTMLTableRowElement>({
    count: lines.length,
    getScrollElement: () => scroller.current,
    getItemKey: useCallback((i: number) => (lines[i] ? lineKey(lines[i]) : i), [lines, lineKey]),
    estimateSize: (i) => {
      const k = lineKey(lines[i]!);
      return (
        ((tall.current.get(k) ?? usual.current.height) +
          (opened.has(k) ? (heights.current.get(k) ?? rowHeight * 2) : 0)) *
        z
      );
    },
    // The row itself, or what stands open under it with the row before it.
    measureElement: (el) => {
      const k = lineKey(lines[Number(el.dataset.index)]!),
        more = el.hasAttribute("data-row") ? null : el.getBoundingClientRect().height,
        row = (more === null ? el : el.previousElementSibling)?.getBoundingClientRect().height;
      if (row) tall.current.set(k, row / z);
      if (more) heights.current.set(k, more / z);
      return (row || usual.current.height * z) + (more ?? 0);
    },
    // An open row stays drawn wherever the table is scrolled to, so what was typed in it is not lost.
    rangeExtractor: useCallback(
      (range: Range) => {
        const near = defaultRangeExtractor(range),
          has = at.current,
          i = !has
            ? -1
            : lines[has.i] && lineKey(lines[has.i]!) === has.key
              ? has.i
              : lines.findIndex((l) => lineKey(l) === has.key);
        return open.length || i >= 0
          ? [...new Set([...near, ...open, ...(i >= 0 ? [i] : [])])].sort((a, b) => a - b)
          : near;
      },
      // eslint-disable-next-line react-hooks/exhaustive-deps -- `asked` stands for `at`, which is no state: moving the focus does not draw the table again
      [open, lines, lineKey, asked],
    ),
    // A row that is not as high as was thought moves the list by the difference, from where the list was when it was last heard of. Two turns of the wheel in one breath have moved it far since: then from where it stands, or it is thrown back.
    scrollToFn: (offset, by, list) => {
      const box = list.scrollElement,
        lost = !!by.adjustments && !!box && Math.abs(box.scrollTop - offset) > box.clientHeight;
      elementScroll(lost ? box.scrollTop : offset, by, list);
    },
    overscan: 12,
    enabled: virtual,
  });
  // Before anything is painted, so the place under the pointer can be found in the new height, and a row that was closed gives its height back.
  useLayoutEffect(() => {
    v.measure();
  }, [v, z, rowHeight, opened]);
  // Once for each size of rows, from the first that are drawn.
  useLayoutEffect(() => {
    if (!virtual || usual.current.of === rowHeight) return;
    const seen = rowsDrawn(scroller.current),
      sizes = seen.map((el) => el.getBoundingClientRect().height / z);
    if (!sizes.some(Boolean)) return;
    tall.current = new Map(seen.map((el, n) => [lineKey(lines[Number(el.dataset.index)]!), sizes[n]!]));
    usual.current = { height: sizes.reduce((a, b) => a + b, 0) / sizes.length, of: rowHeight };
    v.measure();
  });
  // Once the line is drawn: the list may have changed between cards and table, or the line stood far away.
  useLayoutEffect(() => {
    if (!asked || answered.current === asked) return;
    const cell = asCards
      ? cards.current?.children[asked.i]?.querySelector<HTMLElement>(".hd-card-head")
      : cellAt(
          rowsDrawn(scroller.current).find((el) => el.dataset.index === `${asked.i}`),
          asked.col,
        );
    if (!cell) return;
    answered.current = asked;
    enter(cell);
    // A long list has just been drawn anew: the rows before this one get their heights in the next frames.
    const settle = (frames: number) => {
      if (!cell.isConnected) return;
      cell.scrollIntoView?.({ block: "center" });
      if (frames) requestAnimationFrame(() => settle(frames - 1));
    };
    if (asked.far) settle(6);
  });
  const drawn = virtual ? v.getVirtualItems().filter((d) => d.index < lines.length) : [];
  // `gap` is the height of the rows left out before this one.
  // Paper shows every row, not only those in view. The rest of it stands as it was, so that an open row keeps what was typed in it.
  const visible =
    virtual && !printing
      ? drawn.map((d, n) => ({ l: lines[d.index]!, i: d.index, gap: (d.start - (drawn[n - 1]?.end ?? 0)) / z }))
      : lines.map((l, i) => ({ l, i, gap: 0 }));
  const after = virtual && !printing ? (v.getTotalSize() - (drawn.at(-1)?.end ?? 0)) / z : 0;
  useEffect(() => {
    (cards.current ?? scroller.current)?.scrollTo?.({ top: 0 });
  }, [page]);

  // With a server the rows of other pages are not here: each chosen one is kept as it was last seen.
  const lastSeen = useRef(new Map<string, T>());
  useEffect(() => {
    const kept = lastSeen.current;
    for (const k of kept.keys()) if (!chosen.has(k)) kept.delete(k);
    if (fromServer && chosen.size) for (const r of p.rows) if (chosen.has(rowKey(r))) kept.set(rowKey(r), r);
  }, [p.rows, chosen, rowKey, fromServer]);
  // Kept while the table scrolls, which draws it again for every few rows.
  const here = useMemo(() => lines.flatMap((l) => (l.g ? [] : [rowKey(l.r)])), [lines, rowKey]);
  const { picked, away, folded, someHere, allHere } = useMemo(() => {
    const now = new Map(p.rows.flatMap((r) => (chosen.has(rowKey(r)) ? [[rowKey(r), r] as const] : [])));
    const picked = fromServer
      ? [...chosen].flatMap((k) => now.get(k) ?? lastSeen.current.get(k) ?? [])
      : [...now.values()];
    const chosenHere = here.filter((k) => chosen.has(k)).length,
      onPage = grouped ? rows.filter((r) => chosen.has(rowKey(r))).length : chosenHere;
    return {
      picked,
      away: picked.length - onPage,
      folded: onPage - chosenHere,
      someHere: chosenHere > 0,
      allHere: here.length > 0 && chosenHere === here.length,
    };
  }, [p.rows, rows, grouped, here, chosen, rowKey, fromServer]);
  // Kept while the table scrolls: a closed group may hold thousands of rows.
  const chosenIn = useMemo(() => {
    const n = new Map<string, number>();
    if (grouped && chosen.size) for (const [k, of] of grouped) n.set(k, of.filter((r) => chosen.has(rowKey(r))).length);
    return n;
  }, [grouped, chosen, rowKey]);
  const addUp = useCallback(
    (c: Column<T>, all: T[]): ReactNode => {
      const of = c.applies ? all.filter(c.applies) : all;
      // Rows, and not one that the column speaks of: no total, and not a 0 or an average of nothing.
      if (all.length && !of.length) return null;
      return c.total === "sum" ? format.number(of.reduce((s, r) => s + (Number(c.value(r)) || 0), 0)) : c.total?.(of);
    },
    [format],
  );
  const groupTotals = useMemo(() => {
    if (!grouped || fromServer) return null;
    const cols = columns.filter((c) => c.total);
    return new Map([...grouped].map(([k, of]) => [k, new Map(cols.map((c) => [c.id, addUp(c, of)]))]));
  }, [grouped, fromServer, columns, addUp]);
  const toggle = (set0: ReadonlySet<string>, k: string) => {
    const n = new Set(set0);
    if (!n.delete(k)) n.add(k);
    return n;
  };
  const sortBy = (c: Column<T>, add: boolean) => {
    const now = state.sort.find((s) => s.id === c.id),
      next = !now ? { id: c.id, desc: false } : now.desc ? null : { id: c.id, desc: true };
    const rest = add ? state.sort.filter((s) => s.id !== c.id) : [];
    set({ sort: next ? [...rest, next] : rest });
    say(next ? `${c.header}: ${next.desc ? t.sortDown : t.sortUp}` : "");
  };
  const shift = (c: Column<T>, by: number) => {
    const free = ordered.filter((x) => !x.pinned).map((x) => x.id),
      i = free.indexOf(c.id),
      j = i + by;
    if (i < 0 || j < 0 || j >= free.length) return;
    [free[i], free[j]] = [free[j]!, free[i]!];
    // The buttons go with the column: those of the one it changed places with lie under the hand.
    movedUnder(true);
    set({ order: [...ordered.filter((x) => x.pinned).map((x) => x.id), ...free], page });
  };
  const resize = (c: Column<T>, w: number) =>
    set({ widths: { ...state.widths, [c.id]: Math.max(MIN, Math.round(w)) }, page });
  const face = (c: Column<T>, r: T) =>
    missing(c, r) ? (
      <span className="hd-sr">{t.notApplicable}</span>
    ) : (
      (c.cell?.(r) ??
      (c.kind === "number"
        ? format.number(c.value(r))
        : c.kind === "date"
          ? format.date(c.value(r) as string)
          : (c.value(r) ?? "—")))
    );

  // Of each column of bars: what its longest stands for where the column does not say it, and the room its figures take, so that all its bars begin and end alike.
  const bars = useMemo(
    () =>
      new Map(
        columns
          .filter((c) => c.bar)
          .map((c) => {
            let longest = 0,
              part = 0,
              // The longest words of the column's own, such as "12,500.00 EGP", as long as they are words. A capital is wider than a digit.
              said = 0,
              words = !!c.cell,
              asked = 0;
            for (const r of p.rows) {
              const n = missing(c, r) ? 0 : Number(c.value(r)) || 0;
              const most = n > longest && n < Infinity;
              if (most) longest = n;
              if (!part) part = n % 1;
              // In a long list the first rows and the largest figures speak for the others: to word every one of them would be slow.
              if (!words || !n || (asked >= 300 && !most)) continue;
              asked++;
              const own = c.cell!(r);
              if (typeof own === "string")
                said = Math.max(said, own.length + 0.4 * (own.match(/[A-Z%]/g)?.length ?? 0));
              else if (own !== null && own !== undefined) words = false;
            }
            return [
              c.id,
              {
                longest,
                room: Math.max(said, format.number(longest).length, format.number(Math.floor(longest) + part).length),
              },
            ];
          }),
      ),
    [columns, p.rows, format],
  );
  const best = useMemo(
    () =>
      new Map(
        columns.flatMap((c) =>
          typeof c.best === "string" && !fromServer
            ? [[c.id, bestOf(p.rows, c.value, c.best, groupOf && ((r) => groupOf(r) || UNKNOWN))] as const]
            : [],
        ),
      ),
    [columns, p.rows, fromServer, groupOf],
  );
  const isBest = (c: Column<T>, r: T) =>
    !missing(c, r) && (typeof c.best === "function" ? c.best(r) : !!best.get(c.id)?.has(r));
  /** The columns that mark a row in this page of the list: the foot explains the sign only while one of them is there. */
  const withBest = useMemo(
    () => new Set(columns.flatMap((c) => (c.best && rows.some((r) => isBest(c, r)) ? [c.id] : []))),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `isBest` reads `best` and the column alone
    [columns, rows, best],
  );
  /** What a cell shows, with its drawing before it and its bar. */
  const dress = (c: Column<T>, r: T, body: ReactNode) => {
    if (missing(c, r)) return body;
    const mark = c.mark?.(r);
    let shown = body;
    if (isBest(c, r))
      shown = (
        <span className="hd-best">
          <Award aria-hidden />
          {body}
          <span className="hd-sr">
            {t.comma}
            {grouped ? t.bestOfGroup : t.best}
          </span>
        </span>
      );
    if (c.bar) {
      const n = c.value(r),
        { to, hue } = c.bar,
        own = typeof to === "function",
        full = own ? to(r) : (to ?? bars.get(c.id)?.longest),
        known = typeof n === "number" && Number.isFinite(n) && typeof full === "number" && full > 0;
      if (known && (own || n > 0))
        shown = (
          <span
            className="hd-cellbar"
            data-own={own || undefined}
            style={
              {
                "--share": Math.min(1, Math.max(0, n / full)).toFixed(3),
                // The sign of the best takes its room in every row: bars of one column are held against each other.
                "--room": `${(bars.get(c.id)?.room ?? 1) + (c.best ? 3 : 0.3)}ch`,
              } as CSSProperties
            }
          >
            <span className="hd-cellbar-line" aria-hidden>
              {n > 0 && <i data-hue={hueOf(typeof hue === "function" ? hue(r) : hue)} />}
            </span>
            <span>{shown}</span>
          </span>
        );
    }
    return mark ? (
      <span className="hd-marked">
        {mark}
        <span>{shown}</span>
      </span>
    ) : (
      shown
    );
  };
  /** What the arrow of a cell says, for who does not see it. */
  const levelWords = (l: ReturnType<typeof levelOf<T>>) =>
    l && l.side !== "usual" ? (
      <span className="hd-sr">
        {t.comma}
        {(l.side === "under" ? t.underUsual : t.overUsual)(format.number(l.usual))}
      </span>
    ) : null;
  const nameOf = (c: Column<T>) => (c.group ? `${c.group}${t.comma}${c.header}` : c.header);

  /** Puts the focus in a column of a line, which need not be drawn yet. */
  const goTo = (i: number, col: number, far?: boolean) => {
    at.current = { i, key: lineKey(lines[i]!) };
    setAsked({ i, col, far });
  };
  const watch = {
    onFocus: (e: FocusEvent<HTMLElement>) => {
      const i = [...e.currentTarget.children].find((el) => el.contains(e.target))?.getAttribute("data-index");
      if (i && lines[Number(i)]) at.current = { i: Number(i), key: lineKey(lines[Number(i)]!) };
    },
    onBlur: (e: FocusEvent<HTMLElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget)) at.current = null;
    },
  };
  const beside = useOpenBeside();
  /** With typed words in the panel beside it the panel asks first, at the open row too: a press on it may close the panel, or lead back from a part of it. */
  const opens = (r: T) => beside(() => p.onOpen!(r)),
    opensNow = useRef(opens);
  useLayoutEffect(() => {
    opensNow.current = opens;
  });
  /** The cells of the rows that were drawn last. While the list scrolls, a row that stays keeps them as they are. All that they are made of stands here: with any of it changed they are made anew. */
  // eslint-disable-next-line react-hooks/exhaustive-deps -- not read inside: they say how long it holds
  const made = useMemo((): Made<T> => ({ now: new Map(), before: null }), [p, hadi, kept, phone]);
  // arrow keys between cells, Enter opens, Ctrl+C copies the cell
  const key = (e: KeyboardEvent<HTMLTableElement>) => {
    // Those of the panel beside it: the row before and the one after.
    if (e.altKey && (e.key === "ArrowDown" || e.key === "ArrowUp")) return;
    const cell = (e.target as HTMLElement).closest<HTMLElement>("td,tbody th");
    if (!cell || (e.target as HTMLElement).matches("input,select,textarea")) return;
    const row = cell.parentElement as HTMLTableRowElement,
      f = dir === "rtl" ? -1 : 1,
      i = [...row.children].indexOf(cell as HTMLTableCellElement);
    if ((e.ctrlKey || e.metaKey) && e.code === "KeyC" && !String(getSelection?.() ?? "")) {
      void navigator.clipboard?.writeText(cell.dataset.copy ?? cell.innerText ?? "");
      say(t.copy);
      return;
    }
    const by = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0,
      n = Number(row.dataset.index) + by;
    // Not from a table that stands open under a row: its rows are not of this list.
    if (by && virtual && row.closest("table") === e.currentTarget && !sibling(row, by) && lines[n]) {
      // The next row is not drawn: the list goes there first.
      e.preventDefault();
      goTo(n, columnOf(row, i));
      return;
    }
    const next =
      e.key === "ArrowRight"
        ? row.children[i + f]
        : e.key === "ArrowLeft"
          ? row.children[i - f]
          : by
            ? cellAt(sibling(row, by), columnOf(row, i))
            : null;
    if (next instanceof HTMLElement) {
      e.preventDefault();
      enter(next);
    }
  };
  // A cell is looked up when somebody rests on it, so columns may move and hide as they like.
  useEffect(() => {
    const has = columns.some((c) => c.about);
    tellTable(
      wrap.current,
      has
        ? (id, k) => {
            const c = columns.find((x) => x.id === id);
            if (!c?.about) return null;
            const r = k === null ? null : p.rows.find((x) => rowKey(x) === k);
            if (r && missing(c, r)) return null;
            const about = c.about,
              said = typeof about !== "function" ? about : r === undefined ? null : about(r);
            if (!said || (r && !tellsOf(said, typeof about === "function" ? about(null) : about))) return null;
            return { title: c.header, ...said };
          }
        : undefined,
    );
  });
  const heldSize =
    !phone && shown.some((c) => c.pinned)
      ? (p.bulk ? 40 : 0) + (p.expand ? 40 : 0) + shown.reduce((n, c) => n + (c.pinned ? width(c) : 0), 0)
      : 0;
  useEdge(wrap, heldSize * z);
  useColumnAt(wrap);
  useOpened({
    openKey: p.openKey,
    seen,
    known: openKey !== null && met === openKey,
    find: (k) => lines.findIndex((l) => !l.g && lineKey(l) === k),
    drawn: (i) =>
      asCards
        ? (cards.current?.children[i] as HTMLElement | undefined)
        : rowsDrawn(scroller.current).find((el) => el.dataset.index === `${i}`),
    go: (i) => virtual && v.scrollToIndex(i, { align: "center" }),
    turn: (k) => {
      const i = size && !fromServer ? passed.findIndex((r) => rowKey(r) === k) : -1;
      if (i >= 0) set({ page: Math.floor(i / size!) + 1 });
    },
  });
  // Told once for each change of the rows, not each time the page draws the table again.
  const { onShown } = p,
    told = useRef<string[] | null>(null),
    ready = !p.loading && !p.error;
  useEffect(() => {
    if (!onShown || !ready) return;
    const keys = passed.map(rowKey),
      was = told.current;
    if (was?.length === keys.length && keys.every((k, i) => k === was[i])) return;
    told.current = keys;
    onShown(keys);
  }, [onShown, ready, passed, rowKey]);
  const turnAll = (closed: boolean) => turnGroups(grouped?.keys() ?? [], closed);
  const span = shown.length + (p.bulk ? 1 : 0) + (p.expand ? 1 : 0),
    leads = (p.bulk ? 40 : 0) + (p.expand ? 40 : 0);
  let edge = leads;
  // What stands before a pinned column stays with it: other cells would show through there.
  const pinLeads = !phone && shown.some((c) => c.pinned),
    leadPin = (from: number) => (pinLeads ? { "data-pin": true, style: { insetInlineStart: from } } : undefined),
    openPin = leadPin(0),
    tickPin = leadPin(p.expand ? 40 : 0);
  const pin = new Map<string, number>();
  for (const c of shown)
    if (c.pinned) {
      pin.set(c.id, edge);
      edge += width(c);
    }
  const stick = (c: Column<T>) => (pin.has(c.id) && !phone ? { insetInlineStart: pin.get(c.id) } : undefined),
    twoHeads = shown.some((c) => c.group);
  // Where one group of columns ends and the next thing begins: a line runs there from the heads to the foot.
  const parts = new Set(
      shown.filter((c, i) => i > 0 && (c.group ?? "") !== (shown[i - 1]!.group ?? "")).map((c) => c.id),
    ),
    partOf = (c: Column<T>) => parts.has(c.id) || undefined;
  /** Opens what `expand` says about a row: `more` is the id it stands under. */
  const opener = (r: T, more: string) => {
    const k = p.rowKey(r),
      is = opened.has(k);
    return (
      <IconButton
        tip={false}
        label={`${t.details}: ${textOf(shown[0]!.value(r))}`}
        aria-expanded={is}
        aria-controls={is ? more : undefined}
        icon={is ? <ChevronDown /> : dir === "rtl" ? <ChevronLeft /> : <ChevronRight />}
        onClick={() => {
          setOpened(toggle(opened, k));
          // The last one that was open held the list as it was before the phone was turned: it changes now, and this row stays in view.
          if (is && asCards !== wantsCards && !lines.some((l) => !l.g && lineKey(l) !== k && opened.has(lineKey(l))))
            goTo(
              lines.findIndex((l) => lineKey(l) === k),
              0,
              true,
            );
        }}
      />
    );
  };
  /** The cells of a row: while the list moves, those it had, or new ones. Once it rests all are made anew, as at any other drawing: a row that the application changed without drawing the page shows it then. Only the rows in view are kept, however long the list: both lists stand in `made` and nowhere else. A `const` of this drawing would be held by every function made in it, and so each drawing by the next. */
  made.before = virtual && v.isScrolling ? made.now : null;
  made.now = new Map();
  const cellsOf = (r: T) => {
    const cells =
      made.now.get(r) ??
      made.before?.get(r) ??
      shown.map((c, j) => {
        const Cell = j === 0 ? "th" : "td",
          body = face(c, r),
          level = levelOf(c, r),
          { style, ...marks } = marksOf(c, r, body, level);
        return (
          <Cell
            key={c.id}
            scope={j === 0 ? "row" : undefined}
            data-column={c.id}
            data-kind={c.kind}
            data-part={partOf(c)}
            data-pin={pin.has(c.id) || undefined}
            data-now={c.now || undefined}
            {...marks}
            style={{ ...style, ...stick(c) }}
            tabIndex={-1}
            data-copy={String(c.value(r) ?? "")}
          >
            {j === 0 && p.onOpen ? (
              <button type="button" className="hd-open" onClick={openOf(opensNow, r)}>
                {dress(c, r, body)}
              </button>
            ) : (
              dress(c, r, body)
            )}
            {levelWords(level)}
          </Cell>
        );
      });
    made.now.set(r, cells);
    return cells;
  };
  const bar = (p.toolbar || p.name || p.onExport || p.full || filtersOn) && (
    <div className="hd-toolbar">
      {p.toolbar}
      {filtersOn && (
        <Button variant="quiet" onClick={goesWith(() => set({ filters: {} }))}>
          {t.clearFilters}
          <b className="hd-pagebar-on" aria-hidden>
            {Object.values(state.filters).filter((f) => f.length).length}
          </b>
        </Button>
      )}
      <div className="hd-end hd-row">
        <Views name={p.name} state={state} page={p.pageFilters} onPick={(s) => set(s)} />
        <Popover
          label={t.columns}
          align="end"
          trigger={
            <Button variant="quiet" icon={<Columns3 />}>
              {t.columns}
            </Button>
          }
        >
          <div className="hd-columns">
            {ordered.map((c) => (
              <div key={c.id}>
                <Checkbox
                  label={c.header}
                  checked={shown.includes(c)}
                  disabled={c.pinned || (shown.length === 1 && shown[0] === c)}
                  onChange={() => set({ hidden: { ...state.hidden, [c.id]: shown.includes(c) }, page })}
                />
                {!c.pinned && (
                  <span className="hd-row">
                    <IconButton
                      tip={false}
                      label={`${t.moveStart}: ${c.header}`}
                      icon={<ArrowUp />}
                      onClick={() => shift(c, -1)}
                    />
                    <IconButton
                      tip={false}
                      label={`${t.moveEnd}: ${c.header}`}
                      icon={<ArrowDown />}
                      onClick={() => shift(c, 1)}
                    />
                  </span>
                )}
              </div>
            ))}
            <Button variant="quiet" onClick={() => set({ ...emptyState, filters: state.filters })}>
              {t.resetTable}
            </Button>
          </div>
        </Popover>
        {p.full && (
          <Button variant="quiet" icon={whole ? <Minimize2 /> : <Maximize2 />} onClick={() => fillWindow(!whole)}>
            {whole ? t.unfull : t.full}
          </Button>
        )}
      </div>
    </div>
  );
  const frame = (inside: ReactNode) => (
    <>
      <div
        className="hd-table-wrap"
        data-table={p.name || undefined}
        data-fill={p.fill || undefined}
        data-whole={whole || undefined}
        data-print={printing || undefined}
        data-hue={hueOf(p.hue)}
        ref={wrap}
      >
        {bar}
        {inside}
      </div>
      {/* Its place in the page, so that the page under it keeps its length and where it was scrolled to. */}
      {whole && <div className="hd-table-place" aria-hidden style={{ blockSize: room }} />}
    </>
  );
  if (p.error)
    return frame(
      <Failed title={p.error.title} onRetry={p.error.onRetry}>
        {p.error.body}
      </Failed>,
    );
  if (p.loading) return frame(<Loading rows={8} label={`${t.loading}: ${p.label}`} />);
  const none =
    rows.length === 0 &&
    (p.empty && !filtersOn ? (
      p.empty
    ) : p.none && !filtersOn && !(fromServer && count > 0) ? (
      <Empty title={p.none} />
    ) : (
      <Empty
        title={t.noMatch}
        action={filtersOn ? <Button onClick={() => set({ filters: {} })}>{t.clearFilters}</Button> : undefined}
      />
    ));
  // Not over the window, where the way back stands in the table, nor on an empty page of a list that has others.
  if (none && p.none && !filtersOn && !whole && !(fromServer && count > 0))
    return (
      <>
        <div className="hd-table-none" data-table={p.name || undefined} ref={wrap}>
          {p.toolbar && <div className="hd-toolbar">{p.toolbar}</div>}
          <p>{p.none}</p>
        </div>
        {false}
      </>
    );
  // The good side of all of them, where they agree on one.
  const levelled = shown.filter((c) => c.level && !c.of),
    better = levelled.every((c) => c.level!.better === levelled[0]!.level!.better) && levelled[0]?.level!.better;
  const foot = (p.note || count > 0) && (
    <div className="hd-table-foot">
      <span>{p.note}</span>
      {rows.length > 0 && levelled.length > 0 && (
        <span className="hd-level-key">
          <span>
            <i aria-hidden />
            {t.levelFull}
          </span>
          <span data-level="under" data-good={better === "less" || undefined}>
            {t.levelUnder}
          </span>
          <span data-level="over" data-good={better === "more" || undefined}>
            {t.levelOver}
          </span>
        </span>
      )}
      {shown.some((c) => withBest.has(c.id)) && (
        <span className="hd-best">
          <Award aria-hidden />
          {grouped ? t.bestOfGroup : t.best}
        </span>
      )}
      {grouped && rows.length > 0 && (
        <span className="hd-row">
          <Button variant="quiet" onClick={() => turnAll(false)}>
            {t.openAll}
          </Button>
          <Button variant="quiet" onClick={() => turnAll(true)}>
            {t.closeAll}
          </Button>
        </span>
      )}
      <span className="hd-end">
        {size
          ? t.rowsOf((page - 1) * size + (count ? 1 : 0), Math.min(count, page * size), format.count(count, noun))
          : !p.server && count !== p.rows.length
            ? `${format.number(count)} ${t.of} ${format.count(p.rows.length, noun)}`
            : format.count(count, noun)}
      </span>
      {p.onExport && (
        <Button
          variant="quiet"
          className="hd-export"
          icon={<FileSpreadsheet />}
          busy={writing}
          disabled={!count}
          onClick={() => {
            const made = p.onExport!(passed, shown);
            if (!(made instanceof Promise)) return;
            setWriting(true);
            void made.finally(() => setWriting(false)).catch(() => {});
          }}
        >
          {t.export}
        </Button>
      )}
      {pages > 1 && (
        <span className="hd-row">
          <Button disabled={page <= 1} onClick={() => set({ page: page - 1 })}>
            {t.previous}
          </Button>
          <Button disabled={page >= pages} onClick={() => set({ page: page + 1 })}>
            {t.next}
          </Button>
        </span>
      )}
      {p.zoom !== false && !asCards && rows.length > 0 && <ZoomControl zoom={zoom} label={p.label} />}
    </div>
  );
  const totalOf = (c: Column<T>): ReactNode => {
    const own = p.server?.totals?.[c.id];
    if (own !== undefined) return typeof own === "number" ? format.number(own) : own;
    return c.total === "sum" && p.server ? null : addUp(c, passed);
  };
  const totals = none ? [] : shown.map(totalOf);
  const totalLines = (of: (c: Column<T>, i: number) => ReactNode) => {
    const has = shown.map((c, i) => [c, of(c, i)] as const).filter(([, n]) => n !== null && n !== undefined);
    return (
      has.length > 0 && (
        <dl>
          {has.map(([c, n]) => (
            <div key={c.id} data-column={c.id}>
              <dt>{nameOf(c)}</dt>
              <dd>{n}</dd>
            </div>
          ))}
        </dl>
      )
    );
  };
  // The name of a group takes the columns up to the first that has a total, and of pinned columns no more than those.
  const nameTo = (!phone && pin.size) || shown.length,
    nameEnd = shown.findIndex((c, i) => i > 0 && (c.total || i >= nameTo)),
    nameSpan = nameEnd < 0 ? shown.length : nameEnd,
    // Beside a pinned name the columns up to the first total are empty in a group's row: the name runs on over them.
    firstTotal = shown.findIndex((c, i) => i > 0 && c.total && !fromServer),
    nameRoom = firstTotal < 0 ? shown.length : firstTotal,
    runsOn = nameRoom > nameSpan;
  const groupName = (g: Group<T>) => {
    // With a server the rows of a group may go on on the next page: no count, and no totals.
    const many = fromServer ? null : format.count(g.rows.length, noun);
    return (
      <span className="hd-group-name">
        <IconButton
          tip={false}
          label={many ? `${g.key}: ${many}` : g.key}
          aria-expanded={!g.closed}
          icon={g.closed ? dir === "rtl" ? <ChevronLeft /> : <ChevronRight /> : <ChevronDown />}
          onClick={() => turnGroups([g.key], !g.closed)}
        />
        {p.groupBy!.mark?.(g.key)}
        <span>
          {p.groupBy!.head?.(g.key, g.rows) ?? (
            <>
              {g.key} {many && <span className="hd-muted">{many}</span>}
            </>
          )}
        </span>
      </span>
    );
  };
  /** One tick for several rows: on, off, or in between. */
  const tickBox = (label: string, keys: () => string[], some: boolean, all: boolean) => (
    <input
      type="checkbox"
      className="hd-box"
      aria-label={label}
      checked={all}
      ref={(el) => {
        if (el) el.indeterminate = some && !all;
      }}
      onChange={() => {
        const n = new Set(chosen);
        for (const k of keys())
          if (all) n.delete(k);
          else n.add(k);
        setChosen(n);
      }}
    />
  );
  const groupBox = (g: Group<T>) => {
    const n = chosenIn.get(g.key) ?? 0;
    return tickBox(`${t.selectGroup}: ${g.key}`, () => g.rows.map(rowKey), n > 0, n === g.rows.length);
  };
  // On paper the rows have other heights.
  const sized = virtual && !printing ? v.measureElement : undefined;
  const groupRow = (g: Group<T>, i: number) => (
    <tr
      className="hd-group"
      data-hue={g.hue}
      aria-rowindex={virtual ? i + 2 : undefined}
      data-row
      data-index={i}
      ref={sized}
    >
      {p.expand && <td className="hd-lead" tabIndex={-1} {...openPin} />}
      {p.bulk && (
        <td className="hd-lead" {...tickPin}>
          {groupBox(g)}
        </td>
      )}
      <th
        scope="row"
        colSpan={nameSpan}
        data-pin={pin.size > 0 || undefined}
        data-runs={runsOn || undefined}
        style={
          {
            ...stick(shown[0]!),
            "--hd-room": runsOn ? `${shown.slice(0, nameRoom).reduce((n, c) => n + width(c), 0)}px` : undefined,
          } as CSSProperties
        }
        tabIndex={-1}
        data-copy={g.key}
      >
        {groupName(g)}
      </th>
      {shown.slice(nameSpan).map((c, i) => (
        <td
          key={c.id}
          data-under={nameSpan + i < nameRoom || undefined}
          data-column={c.id}
          data-kind={c.kind}
          data-part={partOf(c)}
          data-now={c.now || undefined}
          data-pin={pin.has(c.id) || undefined}
          style={stick(c)}
          tabIndex={-1}
        >
          {groupTotals?.get(g.key)?.get(c.id)}
        </td>
      ))}
    </tr>
  );
  return frame(
    <>
      {picked.length > 0 && p.bulk && (
        <div className="hd-bulk" role="region" aria-label={t.selected(picked.length)}>
          <strong>{t.selected(picked.length)}</strong>
          {away > 0 && <span>{t.notHere(away)}</span>}
          {folded > 0 && <span>{t.inClosed(folded)}</span>}
          {p.bulk(picked, () => setChosen(new Set()))}
          <Button variant="quiet" onClick={() => setChosen(new Set())}>
            {t.clear}
          </Button>
        </div>
      )}
      <span className="hd-sr" role="status">
        {said}
      </span>
      {none ||
        (asCards ? (
          <ul className="hd-cards" aria-label={p.label} ref={cards} tabIndex={p.fill || whole ? 0 : undefined}>
            {lines.map((l, i) => {
              if (l.g)
                return (
                  <li key={lineKey(l)} className="hd-group" data-hue={l.g.hue}>
                    <div className="hd-card-head">
                      {p.bulk && groupBox(l.g)}
                      {groupName(l.g)}
                    </div>
                    {totalLines((c) => groupTotals?.get(l.g!.key)?.get(c.id))}
                  </li>
                );
              const { r } = l,
                tone = p.rowTone?.(r),
                is = !!p.expand && opened.has(p.rowKey(r)),
                more = `${id}-${i}`;
              return (
                <li
                  key={p.rowKey(r)}
                  data-key={p.rowKey(r)}
                  data-tone={tone}
                  data-hue={tone ? undefined : l.hue}
                  style={tone && l.hue ? ({ "--row-hue": fillOf(l.hue) } as CSSProperties) : undefined}
                >
                  <div className="hd-card-head">
                    {p.expand && opener(r, more)}
                    {p.bulk && (
                      <input
                        type="checkbox"
                        className="hd-box"
                        aria-label={`${t.selectRow}: ${textOf(shown[0]!.value(r))}`}
                        checked={chosen.has(p.rowKey(r))}
                        onChange={() => setChosen(toggle(chosen, p.rowKey(r)))}
                      />
                    )}
                    <div className="hd-grow" data-column={shown[0]!.id}>
                      {dress(shown[0]!, r, face(shown[0]!, r))}
                    </div>
                    {p.onOpen && (
                      <Button variant="quiet" onClick={() => opens(r)}>
                        {t.details}
                      </Button>
                    )}
                  </div>
                  <dl>
                    {shown.slice(1).map((c) => {
                      if (missing(c, r)) return null;
                      const body = face(c, r),
                        level = levelOf(c, r);
                      return (
                        <div key={c.id} data-column={c.id} data-now={c.now || undefined}>
                          <dt>{nameOf(c)}</dt>
                          <dd {...marksOf(c, r, body, level)}>
                            {dress(c, r, body)}
                            {levelWords(level)}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                  {is && (
                    <div className="hd-card-more" id={more}>
                      {p.expand!(r)}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <div
            className="hd-scroll"
            ref={inBox}
            tabIndex={0}
            role="region"
            aria-label={p.label}
            aria-busy={p.busy || undefined}
          >
            <table
              className="hd-table"
              data-many={twoHeads || shown.length >= MANY || undefined}
              style={
                {
                  inlineSize: shown.reduce((s, c) => s + width(c), leads),
                  zoom: z === 1 ? undefined : z,
                  "--hd-pin-size": pinLeads ? `${edge}px` : undefined,
                } as CSSProperties
              }
              onKeyDown={key}
              aria-rowcount={virtual ? lines.length + 1 : undefined}
            >
              <caption className="hd-sr">{p.label}</caption>
              <colgroup>
                {p.expand && <col style={{ inlineSize: 40 }} />}
                {p.bulk && <col style={{ inlineSize: 40 }} />}
                {shown.map((c) => (
                  <col key={c.id} style={{ inlineSize: width(c) }} />
                ))}
              </colgroup>
              <thead className={twoHeads ? "hd-heads" : undefined} ref={headSize}>
                {twoHeads && (
                  <tr className="hd-groups">
                    {p.expand && <td {...openPin} />}
                    {p.bulk && <td {...tickPin} />}
                    {shown
                      .reduce<{ g: string; n: number; first: Column<T> }[]>((a, c) => {
                        const last = a.at(-1);
                        // A group with a pinned column in it goes in two: that part stays with the column.
                        if (last && last.g === (c.group ?? "") && last.g && pin.has(last.first.id) === pin.has(c.id))
                          last.n++;
                        else a.push({ g: c.group ?? "", n: 1, first: c });
                        return a;
                      }, [])
                      .map((g) =>
                        g.g ? (
                          <th
                            key={g.first.id}
                            colSpan={g.n}
                            scope="colgroup"
                            data-pin={pin.has(g.first.id) || undefined}
                            data-part={partOf(g.first)}
                            style={stick(g.first)}
                          >
                            <span className="hd-part-name">{g.g}</span>
                          </th>
                        ) : (
                          <td
                            key={g.first.id}
                            data-pin={pin.has(g.first.id) || undefined}
                            data-part={partOf(g.first)}
                            style={stick(g.first)}
                          />
                        ),
                      )}
                  </tr>
                )}
                <tr data-signs={shown.some((c) => c.sign) || undefined}>
                  {p.expand && (
                    <th scope="col" className="hd-lead" {...openPin}>
                      <span className="hd-sr">{t.details}</span>
                    </th>
                  )}
                  {p.bulk && (
                    <th scope="col" className="hd-lead" {...tickPin}>
                      {tickBox(t.selectAll, () => here, someHere, allHere)}
                    </th>
                  )}
                  {shown.map((c) => {
                    const headTitle = p.headTitle === false ? undefined : c.header,
                      s = state.sort.find((x) => x.id === c.id),
                      on = (state.filters[c.id]?.length ?? 0) > 0;
                    return (
                      <th
                        key={c.id}
                        scope="col"
                        data-column={c.id}
                        data-kind={c.kind}
                        data-part={partOf(c)}
                        data-pin={pin.has(c.id) || undefined}
                        data-now={c.now || undefined}
                        aria-current={c.now || undefined}
                        style={stick(c)}
                        aria-sort={
                          s ? (s.desc ? "descending" : "ascending") : c.sortable === false ? undefined : "none"
                        }
                      >
                        {c.sign && <span className="hd-th-sign">{c.sign}</span>}
                        <div className="hd-th">
                          {c.sortable === false ? (
                            <span className="hd-clip" title={headTitle}>
                              {c.header}
                            </span>
                          ) : (
                            <button
                              type="button"
                              className="hd-th-sort"
                              title={headTitle}
                              onClick={(e) => sortBy(c, e.shiftKey)}
                            >
                              <span className="hd-clip">{c.header}</span>
                              {s && (s.desc ? <ArrowDown aria-hidden /> : <ArrowUp aria-hidden />)}
                            </button>
                          )}
                          <Popover
                            label={`${c.header}`}
                            align="end"
                            className="hd-headmenu"
                            trigger={
                              <button
                                type="button"
                                className="hd-th-menu"
                                data-on={on || undefined}
                                aria-label={`${t.filter}: ${c.header}`}
                              >
                                {on ? <Filter /> : <EllipsisVertical />}
                              </button>
                            }
                          >
                            {(close) => (
                              <HeadMenu
                                column={c}
                                rows={c.applies ? p.rows.filter(c.applies) : p.rows}
                                choices={p.server?.choices?.[c.id]}
                                server={!!p.server}
                                value={state.filters[c.id] ?? []}
                                sorted={s}
                                collator={collator}
                                show={(x) =>
                                  x === BLANK
                                    ? "—"
                                    : c.kind === "number"
                                      ? format.number(x)
                                      : c.kind === "date"
                                        ? format.date(x)
                                        : x
                                }
                                onSort={(desc) => {
                                  set({ sort: [{ id: c.id, desc }] });
                                  close();
                                }}
                                onFilter={(f) => set({ filters: { ...state.filters, [c.id]: f } })}
                                onHide={
                                  c.pinned
                                    ? undefined
                                    : () => {
                                        set({ hidden: { ...state.hidden, [c.id]: true }, page });
                                        close();
                                      }
                                }
                                onMove={c.pinned ? undefined : (by) => shift(c, by)}
                              />
                            )}
                          </Popover>
                        </div>
                        <Grip
                          label={`${t.resize} ${c.header}`}
                          width={width(c)}
                          zoom={z}
                          onWidth={(w) => resize(c, w)}
                          onReset={() => {
                            const w = { ...state.widths };
                            delete w[c.id];
                            set({ widths: w, page });
                          }}
                        />
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody {...(virtual && watch)}>
                {visible.map(({ l, i, gap }) => {
                  const space = gap > 0.5 && <Gap span={span} size={gap} />;
                  if (l.g)
                    return (
                      <Fragment key={lineKey(l)}>
                        {space}
                        {groupRow(l.g, i)}
                      </Fragment>
                    );
                  const r = l.r,
                    k = p.rowKey(r),
                    tone = p.rowTone?.(r),
                    is = opened.has(k),
                    more = `${id}-${i}`;
                  return (
                    <Fragment key={k}>
                      {space}
                      <tr
                        aria-selected={p.bulk ? chosen.has(k) : undefined}
                        data-open={p.openKey === k || undefined}
                        data-tone={tone}
                        data-hue={tone ? undefined : l.hue}
                        aria-rowindex={virtual ? i + 2 : undefined}
                        data-row
                        data-key={k}
                        data-index={i}
                        style={tone && l.hue ? ({ "--row-hue": fillOf(l.hue) } as CSSProperties) : undefined}
                        ref={is ? undefined : sized}
                      >
                        {p.expand && (
                          <td className="hd-lead" {...openPin}>
                            {opener(r, more)}
                          </td>
                        )}
                        {p.bulk && (
                          <td className="hd-lead" {...tickPin}>
                            <input
                              type="checkbox"
                              className="hd-box"
                              aria-label={`${t.selectRow}: ${textOf(shown[0]!.value(r))}`}
                              checked={chosen.has(k)}
                              onChange={() => setChosen(toggle(chosen, k))}
                            />
                          </td>
                        )}
                        {cellsOf(r)}
                      </tr>
                      {is && (
                        <tr className="hd-expanded" id={more} data-index={i} ref={sized}>
                          <td colSpan={span}>{p.expand!(r)}</td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
                {after > 0.5 && <Gap span={span} size={after} />}
              </tbody>
              {totals.some((f) => f !== null && f !== undefined) && (
                <tfoot ref={footSize}>
                  <tr>
                    {p.expand && <td {...openPin} />}
                    {p.bulk && <td {...tickPin} />}
                    {shown.map((c, i) => (
                      <td
                        key={c.id}
                        data-column={c.id}
                        data-kind={c.kind}
                        data-part={partOf(c)}
                        data-now={c.now || undefined}
                        data-pin={pin.has(c.id) || undefined}
                        style={stick(c)}
                      >
                        {totals[i]}
                      </td>
                    ))}
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        ))}
      {asCards && totals.some((n) => n !== null && n !== undefined) && (
        <section
          tabIndex={p.fill || whole ? 0 : undefined}
          className="hd-cards-total"
          aria-label={`${t.total}${t.comma}${p.label}`}
        >
          <strong>{t.total}</strong>
          {totalLines((_, i) => totals[i])}
        </section>
      )}
      {foot}
    </>,
  );
}
/** Keeps the height of a part of the table, at 100%, on the table itself, for the css. */
function useSizeIn(name: string) {
  const end = useRef(() => {});
  return useCallback(
    (el: HTMLElement | null) => {
      end.current();
      end.current = () => {};
      const table = el?.closest("table");
      if (!el || !table || typeof ResizeObserver === "undefined") return;
      const see = new ResizeObserver(() =>
        table.style.setProperty(name, `${el.getBoundingClientRect().height / (Number(table.style.zoom) || 1)}px`),
      );
      see.observe(el);
      end.current = () => {
        see.disconnect();
        table.style.removeProperty(name);
      };
    },
    [name],
  );
}
/** How long a finger rests on the edge of a head before it moves it, and how far it may stray until then. */
const HOLD = 350,
  STRAY = 8;
/** The edge of a head: dragging it makes the column wider. A finger holds it for a moment first, since a swipe that begins there scrolls the table. */
function Grip({
  label,
  width,
  zoom,
  onWidth,
  onReset,
}: {
  label: string;
  width: number;
  zoom: number;
  onWidth: (width: number) => void;
  onReset: () => void;
}) {
  const { dir } = useHadi(),
    f = dir === "rtl" ? -1 : 1,
    el = useRef<HTMLSpanElement>(null),
    finger = useRef(false),
    [held, hold] = useState(false),
    stop = useRef(() => {}),
    now = useRef(onWidth);
  useLayoutEffect(() => {
    now.current = onWidth;
  });
  useEffect(() => {
    const grip = el.current!;
    // Not React's own handler: that may not keep the browser from scrolling.
    const still = (e: TouchEvent) => {
      if (grip.dataset.held) e.preventDefault();
    };
    grip.addEventListener("touchmove", still, { passive: false });
    return () => {
      grip.removeEventListener("touchmove", still);
      stop.current();
    };
  }, []);
  const press = (e: PointerEvent<HTMLElement>) => {
    stop.current();
    finger.current = e.pointerType === "touch" || e.pointerType === "pen";
    // A second finger: both make the table larger.
    if (finger.current && !e.isPrimary) return;
    if (!finger.current) e.preventDefault();
    const grip = e.currentTarget,
      from = e.clientX,
      top = e.clientY,
      base = width;
    let on = !finger.current;
    if (on) grip.setPointerCapture?.(e.pointerId);
    const timer = on
      ? undefined
      : setTimeout(() => {
          on = true;
          hold(true);
        }, HOLD);
    const move = (ev: globalThis.PointerEvent) => {
      if (on) now.current(base + ((ev.clientX - from) * f) / zoom);
      else if (Math.hypot(ev.clientX - from, ev.clientY - top) > STRAY) stop.current();
    };
    const end = () => {
      clearTimeout(timer);
      hold(false);
      for (const name of ["pointerup", "pointercancel"] as const) grip.removeEventListener(name, end);
      grip.removeEventListener("pointermove", move);
      stop.current = () => {};
    };
    stop.current = end;
    grip.addEventListener("pointermove", move);
    for (const name of ["pointerup", "pointercancel"] as const) grip.addEventListener(name, end);
  };
  return (
    <span
      ref={el}
      className="hd-grip"
      data-held={held || undefined}
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={width}
      aria-valuemin={MIN}
      tabIndex={0}
      onPointerDown={press}
      onContextMenu={(e) => finger.current && e.preventDefault()}
      onDoubleClick={onReset}
      onKeyDown={(e) => {
        const d = { ArrowRight: 16 * f, ArrowLeft: -16 * f }[e.key];
        if (d) {
          e.preventDefault();
          e.stopPropagation();
          onWidth(width + d);
        }
      }}
    />
  );
}
/** Says on the table whether there is more behind its far edge, and whether something lies under the columns that stay: a fade says it, so that a figure cut there is not read as another one. */
function useEdge(wrap: RefObject<HTMLElement | null>, held: number) {
  useEffect(() => {
    const list = wrap.current,
      box = list?.querySelector<HTMLElement>(".hd-scroll"),
      table = box?.querySelector("table");
    if (!list || !box || !table) {
      list?.removeAttribute("data-more");
      list?.removeAttribute("data-moved");
      return;
    }
    const more = () => {
      const by = Math.abs(box.scrollLeft);
      list.toggleAttribute("data-moved", by > 1);
      list.toggleAttribute("data-more", box.scrollWidth - box.clientWidth - by > 1);
    };
    const measure = () => {
      const seen = box.getBoundingClientRect(),
        outer = list.getBoundingClientRect(),
        rtl = getComputedStyle(box).direction === "rtl",
        // Beside a scroll bar that takes room.
        far = rtl ? seen.left - outer.left : outer.right - seen.left - box.clientLeft - box.clientWidth;
      more();
      list.style.setProperty("--hd-edge-top", `${seen.top - outer.top}px`);
      list.style.setProperty("--hd-edge-high", `${box.clientHeight}px`);
      list.style.setProperty("--hd-edge-end", `${far}px`);
      list.style.setProperty("--hd-edge-held", `${held}px`);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const see = new ResizeObserver(measure);
    for (const el of [list, box, table]) see.observe(el);
    box.addEventListener("scroll", more, { passive: true });
    return () => {
      see.disconnect();
      box.removeEventListener("scroll", more);
    };
  });
}
/** Lights the head of the column that the pointer or the focus is in: down a long table the eye loses which one it is. Written past React, which would draw every row again for it. */
function useColumnAt(wrap: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const list = wrap.current;
    if (!list) return;
    const light = (e: Event) => {
      const cell = e.type === "pointerleave" ? null : (e.target as Element).closest<HTMLElement>("tbody [data-column]"),
        table = cell?.closest("table"),
        head =
          table && table.parentElement?.closest("table") === null
            ? [...table.querySelectorAll<HTMLElement>("thead [data-column]")].find(
                (th) => th.dataset.column === cell!.dataset.column,
              )
            : undefined;
      for (const was of list.querySelectorAll("thead [data-at]")) if (was !== head) was.removeAttribute("data-at");
      head?.setAttribute("data-at", "");
    };
    const on = ["pointerover", "pointerleave", "focusin"] as const;
    for (const name of on) list.addEventListener(name, light);
    return () => {
      for (const name of on) list.removeEventListener(name, light);
    };
  }, [wrap]);
}
/** Brings the row that a page opened into view, such as with the steps of the side panel, and no further than it takes. Again when it closes on a phone, where the panel stood in place of the list. */
function useOpened(p: {
  openKey?: string | null;
  /** The table is in sight, not behind the drawing of `DrawnFirst`: a row opened there is brought into view once it is. */
  seen: boolean;
  known: boolean;
  find: (key: string) => number;
  drawn: (i: number) => HTMLElement | undefined;
  go: (i: number) => void;
  turn: (key: string) => void;
}) {
  const now = useRef(p),
    last = useRef<string | null>(null),
    /** What was open while the table was last in sight, and, from when it was hidden, what was open then. */
    before = useRef<{ in?: string; left?: string }>({});
  useLayoutEffect(() => {
    now.current = p;
  });
  useLayoutEffect(() => {
    const at = `${p.known} ${p.openKey ?? ""}`,
      { left } = before.current;
    if (!p.seen) {
      // Something else was open meanwhile: also the same row, closed and opened again.
      const was = left ?? before.current.in;
      before.current.left = at === was ? was : "other";
      return;
    }
    before.current = { in: at };
    // Back from the drawing with the same row open: the list stays where the person left it.
    if (left === at) return;
    const closed = !p.openKey,
      key = p.openKey ?? last.current;
    last.current = p.openKey ?? null;
    if (!key || (closed && !window.matchMedia?.("(max-width: 900px)").matches)) return;
    let frame = 0,
      asked = false;
    // A long list draws only what is in view: it goes there first, and then the rows before this one get their heights.
    const look = (left: number) => {
      const i = now.current.find(key),
        row = i < 0 ? undefined : now.current.drawn(i);
      if (i < 0 && !asked) {
        asked = true;
        now.current.turn(key);
      }
      if (row) row.scrollIntoView?.({ block: "nearest", inline: "nearest" });
      else if (i >= 0) now.current.go(i);
      if (left) frame = requestAnimationFrame(() => look(left - 1));
    };
    look(8);
    return () => cancelAnimationFrame(frame);
  }, [p.openKey, p.known, p.seen]);
}
/** The height of the rows that are not drawn. */
const Gap = ({ span, size }: { span: number; size: number }) => (
  <tr aria-hidden>
    <td colSpan={span} style={{ blockSize: size, padding: 0, border: 0 }} />
  </tr>
);
/** The rows of a table that are drawn, without those of a table that stands open under one of them. */
const rowsDrawn = (box: Element | null) =>
  [...(box?.querySelector("table")?.tBodies[0]?.children ?? [])].filter(
    (el): el is HTMLElement => el instanceof HTMLElement && el.hasAttribute("data-row"),
  );
/** The next row, past what is open under this one. Rows left out in between are not jumped over. */
const sibling = (row: Element, by: 1 | -1) => {
  const step = (r: Element) => (by > 0 ? r.nextElementSibling : r.previousElementSibling);
  let r = step(row);
  while (r?.classList.contains("hd-expanded")) r = step(r);
  return r?.hasAttribute("data-row") ? r : null;
};

/** The columns before a cell. The head of a group spans several. */
const columnOf = (row: Element, i: number) =>
  ([...row.children] as HTMLTableCellElement[]).slice(0, i).reduce((s, c) => s + c.colSpan, 0);
/** The cell of a row that stands in a column. */
const cellAt = (row: Element | null | undefined, col: number) =>
  ([...(row?.children ?? [])] as HTMLTableCellElement[]).find((c) => (col -= c.colSpan) < 0);
/** The focus goes to what can be pressed in a cell, or to the cell. All of the cell comes in view with it. */
const enter = (cell: HTMLElement) => {
  (cell.querySelector<HTMLElement>("a,button,input") ?? cell).focus({ preventScroll: true });
  cell.scrollIntoView?.({ block: "nearest", inline: "nearest" });
};

function HeadMenu<T>({
  column: c,
  rows,
  choices,
  server,
  value,
  sorted,
  collator,
  show,
  onSort,
  onFilter,
  onHide,
  onMove,
}: {
  column: Column<T>;
  rows: T[];
  choices?: string[];
  server: boolean;
  value: string[];
  sorted?: Sort;
  collator: Intl.Collator;
  show: (v: string) => string;
  onSort: (desc: boolean) => void;
  onFilter: (value: string[]) => void;
  onHide?: () => void;
  onMove?: (by: number) => void;
}) {
  const { t, format } = useHadi();
  const [text, setText] = useState("");
  const all = useMemo(() => {
    if (server) return [...new Set([...(choices ?? []), ...value])].map((x) => [x, null] as const);
    const n = new Map<string, number>();
    for (const r of rows) {
      const v = textOf(c.value(r));
      n.set(v, (n.get(v) ?? 0) + 1);
    }
    // Chosen, and no row has it any more: it still holds the table back, so it can be taken off.
    for (const v of value) if (!n.has(v)) n.set(v, 0);
    return [...n].sort((a, b) => collator.compare(a[0], b[0]));
  }, [rows, c, choices, server, collator, value]);
  const wanted = fold(text),
    found = wanted ? all.filter(([v]) => fold(show(v)).includes(wanted)) : all,
    on = new Set(value);
  return (
    <div className="hd-headmenu-in">
      {c.sortable !== false && (
        <div className="hd-headmenu-top">
          <Button
            variant="quiet"
            icon={<ArrowUp />}
            aria-pressed={!!sorted && !sorted.desc}
            onClick={() => onSort(false)}
          >
            {t.sortUp}
          </Button>
          <Button variant="quiet" icon={<ArrowDown />} aria-pressed={!!sorted?.desc} onClick={() => onSort(true)}>
            {t.sortDown}
          </Button>
        </div>
      )}
      {c.filterable !== false && all.length > 0 && (
        <div>
          <SearchInput value={text} onChange={setText} label={`${t.search}: ${c.header}`} placeholder={t.search} />
          <div className="hd-values">
            {found.slice(0, 200).map(([v, n]) => (
              <label key={v} className="hd-check">
                <input
                  type="checkbox"
                  checked={on.has(v)}
                  onChange={() => {
                    // In no row any more: its line goes with it, and another comes under the hand.
                    if (on.has(v) && (server ? !choices?.includes(v) : n === 0)) movedUnder();
                    onFilter(on.has(v) ? value.filter((x) => x !== v) : [...value, v]);
                  }}
                />
                <span className="hd-grow hd-clip">{show(v)}</span>
                {n !== null && <span className="hd-muted">{format.number(n)}</span>}
              </label>
            ))}
            {found.length === 0 && <p className="hd-muted">{t.noResults}</p>}
          </div>
          <div className="hd-row">
            <Button
              variant="quiet"
              // The line of filters that comes over the table moves the menu with it.
              onClick={goesWith(() => onFilter([...new Set([...value, ...found.map(([v]) => v)])]))}
            >
              {t.all}
            </Button>
            <Button variant="quiet" disabled={!value.length} onClick={goesWith(() => onFilter([]))}>
              {t.clear}
            </Button>
          </div>
        </div>
      )}
      {(onHide || onMove) && (
        <div>
          {onMove && (
            <>
              <Button variant="quiet" onClick={() => onMove(-1)}>
                {t.moveStart}
              </Button>
              <Button variant="quiet" onClick={() => onMove(1)}>
                {t.moveEnd}
              </Button>
            </>
          )}
          {onHide && (
            <Button variant="quiet" onClick={onHide}>
              {t.hide}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
function Views({
  name,
  state,
  page,
  onPick,
}: {
  name?: string;
  state: TableState;
  page: DataTableProps<unknown>["pageFilters"];
  onPick: (state: TableState) => void;
}) {
  const { t } = useHadi();
  const [views, setViews] = useStored<View[]>(name && `views.${name}`, []),
    [text, setText] = useState("");
  if (!name) return null;
  const save = () => {
    const n = text.trim();
    if (n) {
      const view: View = { name: n, state: { ...state, page: 1 }, ...(page && { page: page.value }) };
      setViews([...views.filter((v) => v.name !== n), view]);
      setText("");
    }
  };
  return (
    <Popover
      label={t.views}
      align="end"
      trigger={
        <Button variant="quiet" icon={<Save />}>
          {t.views}
        </Button>
      }
    >
      {(close) => (
        <div className="hd-views">
          {views.map((v) => (
            <div key={v.name} className="hd-row">
              <Button
                variant="quiet"
                className="hd-grow"
                onClick={() => {
                  if (v.page) page?.onPick(v.page);
                  onPick(v.state);
                  close();
                }}
              >
                {v.name}
              </Button>
              <IconButton
                tip={false}
                label={`${t.deleteView}: ${v.name}`}
                icon={<Trash2 />}
                onClick={goesWith(() => setViews(views.filter((x) => x !== v)))}
              />
            </div>
          ))}
          <div className="hd-row">
            <TextInput
              aria-label={t.viewName}
              placeholder={t.viewName}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && save()}
            />
            <Button disabled={!text.trim()} onClick={save}>
              {t.saveView}
            </Button>
          </div>
        </div>
      )}
    </Popover>
  );
}
/** The rows and columns on screen as text a spreadsheet opens. Cells that start like a formula are made safe. */
export function toCsv<T>(rows: T[], columns: Column<T>[]): string {
  const q = (v: Plain) => {
    let s = String(v ?? "");
    // Some programs pass over spaces and signs that cannot be seen, and read the wide signs of an Asian keyboard as the plain ones.
    const start = s.replace(/^[\s\p{Cc}\p{Cf}\p{Default_Ignorable_Code_Point}\u2800]+/u, "");
    if (/^[\t\r\n]/.test(s) || /^[=+@＝＋＠]/.test(start) || (/^[-－]/.test(start) && Number.isNaN(Number(start))))
      s = `'${s}`;
    return /[",;\t\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return `\ufeff${[columns.map((c) => q(c.group ? `${c.group} ${c.header}` : c.header)), ...rows.map((r) => columns.map((c) => q(missing(c, r) ? null : c.value(r))))].map((l) => l.join(",")).join("\r\n")}`;
}
