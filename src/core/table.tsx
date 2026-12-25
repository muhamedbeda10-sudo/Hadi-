import { defaultRangeExtractor, type Range, useVirtualizer } from "@tanstack/react-virtual";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Columns3,
  EllipsisVertical,
  Filter,
  Save,
  Trash2,
} from "lucide-react";
import {
  Fragment,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { type Noun, UNKNOWN } from "../foundation/format";
import { useMedia, usePrinting, useStored } from "../foundation/hooks";
import { useHadi } from "../foundation/provider";
import { Button, IconButton } from "./button";
import { fold } from "./choose";
import { Checkbox, SearchInput, TextInput } from "./field";
import { Popover } from "./overlay";
import { Empty, Failed, Loading } from "./show";
import { useZoom, ZoomControl } from "./zoom";

type Plain = string | number | null | undefined;
export interface Column<T> {
  id: string;
  header: string;
  /** Plain value: sorting, filtering, copying and export read it. */
  value: (row: T) => Plain;
  /** What the cell shows. Default: the value, formatted. */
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
  /** Which groups are closed to begin with, such as those that are finished. Asked once for each group, with all of its rows, those a filter hides too. */
  closed?: (key: string, rows: T[]) => boolean;
}

export interface DataTableProps<T> {
  /** Spoken name of the table. */
  label: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** Noun after the count: orders, materials. */
  noun?: Noun;
  /** Remembers the person's layout and views in this browser under this name. */
  name?: string;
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
  onExport?: (rows: T[], columns: Column<T>[]) => void;
  /** Smaller and larger, at the foot of the table: the buttons, Ctrl and the wheel, or two fingers. Kept under `name`. On by default; set to false for a table of a few rows inside something else. */
  zoom?: boolean;
}
const BLANK = "\u0000",
  VIRTUAL = 80,
  MIN = 56;
/** A group with its rows: all that pass the filters, or with a server those of the page. */
interface Group<T> {
  key: string;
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
type Line<T> = { r: T; g?: undefined } | { g: Group<T>; r?: undefined };
const textOf = (v: Plain) => (v === null || v === undefined || v === "" ? BLANK : String(v));

/** The data table: sorts, filters from its heads, resizes, moves and hides columns, picks rows, pages, and keeps views. */
export function DataTable<T>(p: DataTableProps<T>) {
  const { t, format, dir, density } = useHadi();
  const [kept, keep] = useStored<TableState>(p.name && `table.${p.name}`, emptyState);
  const state = p.state ?? { ...emptyState, ...kept };
  const set = (next: Partial<TableState>) => {
    const s = { ...state, page: 1, ...next };
    if (p.onState) p.onState(s);
    if (!p.state) keep(s);
  };
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set()),
    [opened, setOpened] = useState<ReadonlySet<string>>(new Set()),
    [turned, setTurned] = useState<ReadonlyMap<string, boolean>>(new Map()),
    [starts] = useState(() => new Map<string, boolean>()),
    [said, say] = useState("");
  const noun = p.noun ?? t.rows;
  const phone = useMedia("(max-width: 640px)"),
    id = useId(),
    scroller = useRef<HTMLDivElement | null>(null),
    cards = useRef<HTMLUListElement>(null),
    collator = useMemo(() => new Intl.Collator(undefined, { numeric: true }), []);

  const place = (c: Column<T>) => {
    const i = state.order.indexOf(c.id);
    return i < 0 ? state.order.length + p.columns.indexOf(c) : i;
  };
  const ordered = [...p.columns].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || place(a) - place(b));
  const shown = ordered.filter((c) => !(state.hidden[c.id] ?? c.hidden));
  const width = (c: Column<T>) => state.widths[c.id] ?? c.width ?? (c.kind === "number" ? 110 : 160);

  const sorted = useMemo(() => {
    if (p.server) return p.rows;
    const on = Object.entries(state.filters)
      .filter(([, v]) => v.length)
      .map(([k, v]) => [p.columns.find((c) => c.id === k), new Set(v)] as const);
    let rows = on.length ? p.rows.filter((r) => on.every(([c, v]) => !c || v.has(textOf(c.value(r))))) : p.rows;
    if (state.sort.length) {
      const by = state.sort.map((s) => [p.columns.find((c) => c.id === s.id), s.desc ? -1 : 1] as const);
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
  }, [p.rows, p.columns, p.server, state.filters, state.sort, collator]);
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
  const startsClosed = p.groupBy?.closed;
  const lines = useMemo((): Line<T>[] => {
    if (!grouped || !groupOf) return rows.map((r) => ({ r }));
    // Settled once for a group, by all of its rows: a filter, or a row that was just finished, does not close it under the person's hands.
    if (startsClosed && [...grouped.keys()].some((k) => !starts.has(k)))
      for (const [k, all] of gather(p.rows, groupOf)) if (!starts.has(k)) starts.set(k, startsClosed(k, all));
    return [...grouped].flatMap(([key, rows]): Line<T>[] => {
      const closed = turned.get(key) ?? starts.get(key) ?? false;
      return [{ g: { key, rows, closed } }, ...(closed ? [] : rows.map((r) => ({ r })))];
    });
  }, [rows, grouped, groupOf, startsClosed, starts, turned, p.rows]);

  // A phone that is turned does not change the list under an open row: what was typed there would be gone. It changes once the row is closed.
  const wantsCards = phone && p.phone === "cards",
    held = opened.size > 0 && lines.some((l) => !l.g && opened.has(p.rowKey(l.r))),
    [asCards, setAsCards] = useState(wantsCards);
  if (!held && asCards !== wantsCards) setAsCards(wantsCards);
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
  const rowHeight = { comfortable: 44, compact: 34, board: 64 }[density];
  const virtual = lines.length > VIRTUAL && !!p.fill,
    wrap = useRef<HTMLDivElement>(null),
    printing = usePrinting(!!p.fill, wrap);
  const { rowKey } = p;
  const lineKey = useCallback((l: Line<T>) => (l.g ? `${BLANK}${l.g.key}` : rowKey(l.r)), [rowKey]);
  // The rows that are open, and the height of what stands under each, as it is at 100%.
  const open = useMemo(
    () => (virtual && opened.size ? lines.flatMap((l, i) => (opened.has(lineKey(l)) ? [i] : [])) : []),
    [virtual, lines, opened, lineKey],
  );
  const heights = useRef(new Map<string, number>());
  const v = useVirtualizer<HTMLDivElement, HTMLTableRowElement>({
    count: lines.length,
    getScrollElement: () => scroller.current,
    getItemKey: useCallback((i: number) => (lines[i] ? lineKey(lines[i]) : i), [lines, lineKey]),
    estimateSize: (i) => {
      const k = lineKey(lines[i]!);
      return (rowHeight + (opened.has(k) ? (heights.current.get(k) ?? rowHeight * 2) : 0)) * z;
    },
    measureElement: (el) => {
      const more = el.getBoundingClientRect().height;
      if (more) heights.current.set(lineKey(lines[Number(el.dataset.index)]!), more / z);
      return rowHeight * z + more;
    },
    // An open row stays drawn wherever the table is scrolled to, so what was typed in it is not lost.
    rangeExtractor: useCallback(
      (range: Range) => {
        const near = defaultRangeExtractor(range);
        return open.length ? [...new Set([...near, ...open])].sort((a, b) => a - b) : near;
      },
      [open],
    ),
    overscan: 12,
    enabled: virtual,
  });
  // Before anything is painted, so the place under the pointer can be found in the new height, and a row that was closed gives its height back.
  useLayoutEffect(() => {
    v.measure();
  }, [v, z, rowHeight, opened]);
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
    (c: Column<T>, of: T[]): ReactNode =>
      c.total === "sum" ? format.number(of.reduce((s, r) => s + (Number(c.value(r)) || 0), 0)) : c.total?.(of),
    [format],
  );
  const groupTotals = useMemo(() => {
    if (!grouped || fromServer) return null;
    const cols = p.columns.filter((c) => c.total);
    return new Map([...grouped].map(([k, of]) => [k, new Map(cols.map((c) => [c.id, addUp(c, of)]))]));
  }, [grouped, fromServer, p.columns, addUp]);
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
    set({ order: [...ordered.filter((x) => x.pinned).map((x) => x.id), ...free], page });
  };
  const resize = (c: Column<T>, w: number) =>
    set({ widths: { ...state.widths, [c.id]: Math.max(MIN, Math.round(w)) }, page });
  const drag = (c: Column<T>) => (e: PointerEvent<HTMLElement>) => {
    e.preventDefault();
    const from = e.clientX,
      base = width(c),
      f = dir === "rtl" ? -1 : 1,
      el = e.currentTarget;
    el.setPointerCapture?.(e.pointerId);
    const move = (ev: globalThis.PointerEvent) => resize(c, base + ((ev.clientX - from) * f) / z);
    const stop = () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", stop);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", stop);
  };
  const face = (c: Column<T>, r: T) =>
    c.cell?.(r) ??
    (c.kind === "number"
      ? format.number(c.value(r))
      : c.kind === "date"
        ? format.date(c.value(r) as string)
        : (c.value(r) ?? "—"));

  const nameOf = (c: Column<T>) => (c.group ? `${c.group}${t.comma}${c.header}` : c.header);

  // arrow keys between cells, Enter opens, Ctrl+C copies the cell
  const key = (e: KeyboardEvent<HTMLTableElement>) => {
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
    const next =
      e.key === "ArrowRight"
        ? row.children[i + f]
        : e.key === "ArrowLeft"
          ? row.children[i - f]
          : e.key === "ArrowDown"
            ? under(row, i, sibling(row, 1))
            : e.key === "ArrowUp"
              ? under(row, i, sibling(row, -1))
              : null;
    if (next instanceof HTMLElement) {
      e.preventDefault();
      (next.querySelector<HTMLElement>("a,button,input") ?? next).focus();
    }
  };
  const turnAll = (closed: boolean) => {
    const n = new Map(turned);
    for (const k of grouped?.keys() ?? []) n.set(k, closed);
    setTurned(n);
  };
  const filtersOn = Object.values(state.filters).some((f) => f.length);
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
        onClick={() => setOpened(toggle(opened, k))}
      />
    );
  };
  const bar = (p.toolbar || p.name || p.onExport || filtersOn) && (
    <div className="hd-toolbar">
      {p.toolbar}
      {filtersOn && (
        <Button variant="quiet" onClick={() => set({ filters: {} })}>
          {t.clearFilters}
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
        {p.onExport && <Button onClick={() => p.onExport!(passed, shown)}>{t.export}</Button>}
      </div>
    </div>
  );
  if (p.error)
    return (
      <div className="hd-table-wrap">
        {bar}
        <Failed title={p.error.title} onRetry={p.error.onRetry}>
          {p.error.body}
        </Failed>
      </div>
    );
  if (p.loading)
    return (
      <div className="hd-table-wrap">
        {bar}
        <Loading rows={8} label={`${t.loading}: ${p.label}`} />
      </div>
    );
  const none =
    rows.length === 0 &&
    (p.empty && !filtersOn ? (
      p.empty
    ) : (
      <Empty
        title={t.noMatch}
        action={filtersOn ? <Button onClick={() => set({ filters: {} })}>{t.clearFilters}</Button> : undefined}
      />
    ));
  const foot = (p.note || count > 0) && (
    <div className="hd-table-foot">
      <span>{p.note}</span>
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
            <div key={c.id}>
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
    nameSpan = nameEnd < 0 ? shown.length : nameEnd;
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
          onClick={() => setTurned(new Map(turned).set(g.key, !g.closed))}
        />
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
  const groupRow = (g: Group<T>, i: number) => (
    <tr className="hd-group" aria-rowindex={virtual ? i + 2 : undefined} data-row>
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
        style={stick(shown[0]!)}
        tabIndex={-1}
        data-copy={g.key}
      >
        {groupName(g)}
      </th>
      {shown.slice(nameSpan).map((c) => (
        <td key={c.id} data-kind={c.kind} data-pin={pin.has(c.id) || undefined} style={stick(c)} tabIndex={-1}>
          {groupTotals?.get(g.key)?.get(c.id)}
        </td>
      ))}
    </tr>
  );
  return (
    <div className="hd-table-wrap" data-fill={p.fill || undefined} data-print={printing || undefined} ref={wrap}>
      {bar}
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
          <ul className="hd-cards" aria-label={p.label} ref={cards} tabIndex={p.fill ? 0 : undefined}>
            {lines.map((l, i) => {
              if (l.g)
                return (
                  <li key={lineKey(l)} className="hd-group">
                    <div className="hd-card-head">
                      {p.bulk && groupBox(l.g)}
                      {groupName(l.g)}
                    </div>
                    {totalLines((c) => groupTotals?.get(l.g!.key)?.get(c.id))}
                  </li>
                );
              const { r } = l,
                is = !!p.expand && opened.has(p.rowKey(r)),
                more = `${id}-${i}`;
              return (
                <li key={p.rowKey(r)} data-tone={p.rowTone?.(r)}>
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
                    <div className="hd-grow">{face(shown[0]!, r)}</div>
                    {p.onOpen && (
                      <Button variant="quiet" onClick={() => p.onOpen!(r)}>
                        {t.details}
                      </Button>
                    )}
                  </div>
                  <dl>
                    {shown.slice(1).map((c) => (
                      <div key={c.id}>
                        <dt>{nameOf(c)}</dt>
                        <dd>{face(c, r)}</dd>
                      </div>
                    ))}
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
              style={{ inlineSize: shown.reduce((s, c) => s + width(c), leads), zoom: z === 1 ? undefined : z }}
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
              <thead className={twoHeads ? "hd-heads" : undefined}>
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
                            style={stick(g.first)}
                          >
                            {g.g}
                          </th>
                        ) : (
                          <td key={g.first.id} data-pin={pin.has(g.first.id) || undefined} style={stick(g.first)} />
                        ),
                      )}
                  </tr>
                )}
                <tr>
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
                    const s = state.sort.find((x) => x.id === c.id),
                      on = (state.filters[c.id]?.length ?? 0) > 0;
                    return (
                      <th
                        key={c.id}
                        scope="col"
                        data-kind={c.kind}
                        data-pin={pin.has(c.id) || undefined}
                        style={stick(c)}
                        aria-sort={
                          s ? (s.desc ? "descending" : "ascending") : c.sortable === false ? undefined : "none"
                        }
                      >
                        <div className="hd-th">
                          {c.sortable === false ? (
                            <span className="hd-clip" title={c.header}>
                              {c.header}
                            </span>
                          ) : (
                            <button
                              type="button"
                              className="hd-th-sort"
                              title={c.header}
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
                                rows={p.rows}
                                choices={p.server?.choices?.[c.id]}
                                server={!!p.server}
                                value={state.filters[c.id] ?? []}
                                sorted={s}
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
                        <span
                          className="hd-grip"
                          role="separator"
                          aria-orientation="vertical"
                          aria-label={`${t.resize} ${c.header}`}
                          aria-valuenow={width(c)}
                          aria-valuemin={MIN}
                          tabIndex={0}
                          onPointerDown={drag(c)}
                          onDoubleClick={() => {
                            const w = { ...state.widths };
                            delete w[c.id];
                            set({ widths: w, page });
                          }}
                          onKeyDown={(e) => {
                            const f = dir === "rtl" ? -1 : 1,
                              d = { ArrowRight: 16 * f, ArrowLeft: -16 * f }[e.key];
                            if (d) {
                              e.preventDefault();
                              e.stopPropagation();
                              resize(c, width(c) + d);
                            }
                          }}
                        />
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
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
                    is = opened.has(k),
                    more = `${id}-${i}`;
                  return (
                    <Fragment key={k}>
                      {space}
                      <tr
                        aria-selected={p.bulk ? chosen.has(k) : undefined}
                        data-open={p.openKey === k || undefined}
                        data-tone={p.rowTone?.(r)}
                        aria-rowindex={virtual ? i + 2 : undefined}
                        data-row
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
                        {shown.map((c, j) => {
                          const Cell = j === 0 ? "th" : "td",
                            body = face(c, r);
                          return (
                            <Cell
                              key={c.id}
                              scope={j === 0 ? "row" : undefined}
                              data-kind={c.kind}
                              data-pin={pin.has(c.id) || undefined}
                              style={stick(c)}
                              tabIndex={-1}
                              data-copy={String(c.value(r) ?? "")}
                            >
                              {j === 0 && p.onOpen ? (
                                <button type="button" className="hd-open" onClick={() => p.onOpen!(r)}>
                                  {body}
                                </button>
                              ) : (
                                body
                              )}
                            </Cell>
                          );
                        })}
                      </tr>
                      {is && (
                        <tr
                          className="hd-expanded"
                          id={more}
                          data-index={i}
                          ref={virtual ? v.measureElement : undefined}
                        >
                          <td colSpan={span}>{p.expand!(r)}</td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
                {after > 0.5 && <Gap span={span} size={after} />}
              </tbody>
              {totals.some((f) => f !== null && f !== undefined) && (
                <tfoot>
                  <tr>
                    {p.expand && <td {...openPin} />}
                    {p.bulk && <td {...tickPin} />}
                    {shown.map((c, i) => (
                      <td key={c.id} data-kind={c.kind} data-pin={pin.has(c.id) || undefined} style={stick(c)}>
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
          tabIndex={p.fill ? 0 : undefined}
          className="hd-cards-total"
          aria-label={`${t.total}${t.comma}${p.label}`}
        >
          <strong>{t.total}</strong>
          {totalLines((_, i) => totals[i])}
        </section>
      )}
      {foot}
    </div>
  );
}
/** The height of the rows that are not drawn. */
const Gap = ({ span, size }: { span: number; size: number }) => (
  <tr aria-hidden>
    <td colSpan={span} style={{ blockSize: size, padding: 0, border: 0 }} />
  </tr>
);
/** The next row, past what is open under this one. Rows left out in between are not jumped over. */
const sibling = (row: Element, by: 1 | -1) => {
  const step = (r: Element) => (by > 0 ? r.nextElementSibling : r.previousElementSibling);
  let r = step(row);
  while (r?.classList.contains("hd-expanded")) r = step(r);
  return r?.hasAttribute("data-row") ? r : null;
};

/** The cell of another row in the same column. The head of a group spans several. */
const under = (row: Element, i: number, to: Element | null) => {
  const cells = (r: Element) => [...r.children] as HTMLTableCellElement[];
  let col = cells(row)
    .slice(0, i)
    .reduce((s, c) => s + c.colSpan, 0);
  return to && cells(to).find((c) => (col -= c.colSpan) < 0);
};

function HeadMenu<T>({
  column: c,
  rows,
  choices,
  server,
  value,
  sorted,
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
  show: (v: string) => string;
  onSort: (desc: boolean) => void;
  onFilter: (value: string[]) => void;
  onHide?: () => void;
  onMove?: (by: number) => void;
}) {
  const { t, format } = useHadi();
  const [text, setText] = useState("");
  const all = useMemo(() => {
    if (server) return (choices ?? []).map((x) => [x, null] as const);
    const n = new Map<string, number>();
    for (const r of rows) {
      const v = textOf(c.value(r));
      n.set(v, (n.get(v) ?? 0) + 1);
    }
    return [...n].sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true }));
  }, [rows, c, choices, server]);
  const found = all.filter(([v]) => fold(show(v)).includes(fold(text))),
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
                  onChange={() => onFilter(on.has(v) ? value.filter((x) => x !== v) : [...value, v])}
                />
                <span className="hd-grow hd-clip">{show(v)}</span>
                {n !== null && <span className="hd-muted">{format.number(n)}</span>}
              </label>
            ))}
            {found.length === 0 && <p className="hd-muted">{t.noResults}</p>}
          </div>
          <div className="hd-row">
            <Button variant="quiet" onClick={() => onFilter([...new Set([...value, ...found.map(([v]) => v)])])}>
              {t.all}
            </Button>
            <Button variant="quiet" disabled={!value.length} onClick={() => onFilter([])}>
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
                onClick={() => setViews(views.filter((x) => x !== v))}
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
  return `\ufeff${[columns.map((c) => q(c.group ? `${c.group} ${c.header}` : c.header)), ...rows.map((r) => columns.map((c) => q(c.value(r))))].map((l) => l.join(",")).join("\r\n")}`;
}
