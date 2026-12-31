import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Ellipsis,
  FileText,
  Image as Picture,
  RotateCw,
  Trash2,
  X,
} from "lucide-react";
import * as RD from "@radix-ui/react-dialog";
import {
  type CSSProperties,
  Fragment,
  type MouseEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { addDays, isoDay } from "../foundation/format";
import { cx, useEvent, useOverPage, useSwap } from "../foundation/hooks";
import { type Tone, useHadi } from "../foundation/provider";
import { Button, IconButton } from "./button";
import { Textarea } from "./field";
import { Menu, Popover } from "./overlay";
import { Badge, Empty, Notice, Status } from "./show";
import type { Column } from "./table";
import { useZoom, Zoomable, ZoomControl } from "./zoom";

/** Up to two first letters. A joiner of no width keeps Arabic letters apart. */
export const initials = (name: string) => {
  const w = name.trim().split(/\s+/).filter(Boolean);
  return ((w[0]?.[0] ?? "?") + (w.length > 1 ? `\u200c${w.at(-1)![0]!}` : "")).toUpperCase();
};
/** A person: their picture or first letters, with the name beside it unless there is no room. */
export function Person({
  name,
  picture,
  note,
  small,
}: {
  name: string;
  picture?: string | null;
  /** Their job, or what they do here: "Night shift". */ note?: string;
  /** The round sign alone. The name is spoken, and shown when pointed at. */ small?: boolean;
}) {
  return (
    <span className="hd-person" title={small ? name : undefined}>
      <span
        className="hd-avatar"
        role={small ? "img" : undefined}
        aria-label={small ? name : undefined}
        aria-hidden={!small || undefined}
      >
        {picture ? <img src={picture} alt="" /> : initials(name)}
      </span>
      {!small && (
        <span className="hd-person-words">
          <span className="hd-clip">{name}</span>
          {note && <small className="hd-note">{note}</small>}
        </span>
      )}
    </span>
  );
}

export interface BoardColumn {
  id: string;
  label: string;
  tone?: Tone;
  /** The most that may stand here. More is marked. */ limit?: number;
}
/** Things as cards in columns by their state, moved from one to the next: tasks, reports, requests. For work people act on row by row a table is better. */
export function Board<T>({
  label,
  columns,
  items,
  itemKey,
  itemName,
  columnOf,
  card,
  onMove,
  mayMove,
  empty,
}: {
  label: string;
  columns: BoardColumn[];
  items: T[];
  itemKey: (item: T) => string;
  /** Spoken name of a card. */
  itemName: (item: T) => string;
  columnOf: (item: T) => string;
  card: (item: T) => ReactNode;
  /** Without it the board is read only. The application decides and sends the items back. */
  onMove?: (item: T, to: string) => void;
  mayMove?: (item: T, to: string) => boolean;
  empty?: string;
}) {
  const { t, format } = useHadi();
  const [held, setHeld] = useState<T | null>(null),
    [over, setOver] = useState<string | null>(null),
    [said, say] = useState("");
  const may = (item: T, to: string) => columnOf(item) !== to && (mayMove?.(item, to) ?? true);
  const move = (item: T, to: BoardColumn) => {
    onMove!(item, to.id);
    say(`${itemName(item)}: ${to.label}`);
  };
  return (
    <div className="hd-scroll hd-board-scroll" role="region" aria-label={label} tabIndex={0}>
      <span className="hd-sr" role="status">
        {said}
      </span>
      <div className="hd-board">
        {columns.map((c) => {
          const own = items.filter((i) => columnOf(i) === c.id),
            full = c.limit !== undefined && own.length > c.limit;
          return (
            <section
              key={c.id}
              aria-label={c.label}
              data-over={over === c.id || undefined}
              onDragOver={(e) => {
                if (!held || !may(held, c.id)) return;
                e.preventDefault();
                setOver(c.id);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (held && may(held, c.id)) move(held, c);
                setHeld(null);
                setOver(null);
              }}
            >
              <header>
                {c.tone ? <Status tone={c.tone}>{c.label}</Status> : <b>{c.label}</b>}
                <span className="hd-end hd-muted" data-tone={full ? "danger" : undefined}>
                  {format.number(own.length)}
                  {c.limit !== undefined && ` ${t.of} ${format.number(c.limit)}`}
                </span>
              </header>
              <ul>
                {own.map((i) => {
                  const to = columns.filter((x) => may(i, x.id));
                  return (
                    <li
                      key={itemKey(i)}
                      draggable={!!onMove && to.length > 0}
                      data-held={held === i || undefined}
                      onDragStart={(e) => {
                        e.dataTransfer.effectAllowed = "move";
                        e.dataTransfer.setData("text/plain", itemKey(i));
                        setHeld(i);
                      }}
                      onDragEnd={() => {
                        setHeld(null);
                        setOver(null);
                      }}
                    >
                      <div className="hd-grow">{card(i)}</div>
                      {onMove && to.length > 0 && (
                        <Menu
                          trigger={<IconButton tip={false} label={`${t.moveTo}: ${itemName(i)}`} icon={<Ellipsis />} />}
                          items={to.map((x) => ({ label: `${t.moveTo} ${x.label}`, onSelect: () => move(i, x) }))}
                        />
                      )}
                    </li>
                  );
                })}
                {own.length === 0 && <li className="hd-muted hd-board-none">{empty ?? t.nothing}</li>}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

/** Rows inside rows: a product and its parts, a department and its people. Sums and filters across many rows belong in `DataTable`. */
export function TreeTable<T>({
  label,
  columns,
  rows,
  rowKey,
  under,
  startOpen = 1,
  name,
}: {
  label: string;
  /** As in `DataTable`. The first one carries the levels. */
  columns: Pick<Column<T>, "id" | "header" | "value" | "cell" | "kind" | "width">[];
  rows: T[];
  rowKey: (row: T) => string;
  /** The rows inside a row. */
  under: (row: T) => T[] | undefined;
  /** How many levels are open to begin with. */
  startOpen?: number;
  /** Remembers the zoom in this browser under this name. */
  name?: string;
}) {
  const { t, format, dir } = useHadi();
  const [turned, setTurned] = useState<ReadonlySet<string>>(new Set()),
    [base, setBase] = useState(startOpen),
    zoom = useZoom({ name: name && `tree.${name}` });
  const flat: { row: T; key: string; level: number; more: number; open: boolean }[] = [];
  // One part may stand in two places, so a row is known by its whole path.
  const walk = (list: T[], level: number, path: string) => {
    for (const row of list) {
      const key = `${path}/${rowKey(row)}`,
        inside = level < 20 ? (under(row) ?? []) : [],
        open = inside.length > 0 && level < base !== turned.has(key);
      flat.push({ row, key, level, more: inside.length, open });
      if (open) walk(inside, level + 1, key);
    }
  };
  walk(rows, 0, "");
  const all = (levels: number) => {
    setBase(levels);
    setTurned(new Set());
  };
  if (!rows.length) return <Empty />;
  return (
    <div className="hd-table-wrap">
      <div className="hd-scroll" ref={zoom.box} role="region" aria-label={label} tabIndex={0}>
        <table
          className="hd-table hd-tree"
          style={{
            inlineSize: columns.reduce((s, c, i) => s + (c.width ?? (i ? 120 : 280)), 0),
            zoom: zoom.zoom === 1 ? undefined : zoom.zoom,
          }}
        >
          <caption className="hd-sr">{label}</caption>
          <colgroup>
            {columns.map((c, i) => (
              <col key={c.id} style={{ inlineSize: c.width ?? (i ? 120 : 280) }} />
            ))}
          </colgroup>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.id} scope="col" data-column={c.id} data-kind={c.kind}>
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {flat.map(({ row, key, level, more, open }) => (
              <tr key={key} data-key={rowKey(row)}>
                {columns.map((c, i) => {
                  const v = c.value(row),
                    face =
                      c.cell?.(row) ??
                      (c.kind === "number"
                        ? format.number(v)
                        : c.kind === "date"
                          ? format.date(v as string)
                          : (v ?? "—"));
                  if (i > 0)
                    return (
                      <td key={c.id} data-column={c.id} data-kind={c.kind}>
                        {face}
                      </td>
                    );
                  return (
                    <th key={c.id} scope="row" data-column={c.id}>
                      <span className="hd-tree-name" style={{ "--level": level } as CSSProperties}>
                        {more > 0 ? (
                          <IconButton
                            tip={false}
                            label={`${t.level(level + 1)}, ${v}: ${format.number(more)}`}
                            aria-expanded={open}
                            icon={open ? <ChevronDown /> : dir === "rtl" ? <ChevronLeft /> : <ChevronRight />}
                            onClick={() => {
                              const n = new Set(turned);
                              if (!n.delete(key)) n.add(key);
                              setTurned(n);
                            }}
                          />
                        ) : (
                          <i aria-hidden />
                        )}
                        <span className="hd-grow">
                          <span className="hd-sr">{more ? "" : `${t.level(level + 1)}: `}</span>
                          {face}
                        </span>
                      </span>
                    </th>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="hd-table-foot">
        <Button variant="quiet" onClick={() => all(20)}>
          {t.openAll}
        </Button>
        <Button variant="quiet" onClick={() => all(0)}>
          {t.closeAll}
        </Button>
        <span className="hd-end">
          <ZoomControl zoom={zoom} label={label} />
        </span>
      </div>
    </div>
  );
}

export interface DayEvent {
  id: string;
  /** Its first day. */ date: string;
  /** Its last day, when it takes more than one. */ end?: string;
  label: string;
  tone?: Tone;
}
/** A month with what falls on each day: deliveries, maintenance, holidays, visits. For work that takes days on machines use `Gantt`. */
export function MonthView({
  label,
  month,
  onMonth,
  events,
  today = isoDay(new Date()),
  onOpen,
  onDay,
  weekend = [5],
}: {
  label: string;
  /** Any day of the month shown. */
  month: string;
  onMonth: (month: string) => void;
  events: DayEvent[];
  today?: string;
  onOpen?: (event: DayEvent) => void;
  /** Adds something on a day. */
  onDay?: (day: string) => void;
  /** Days without work, 0 Sunday to 6 Saturday. */
  weekend?: number[];
}) {
  const { t, format, locale, dir } = useHadi();
  const first = `${month.slice(0, 7)}-01`,
    starts = locale.toLowerCase().startsWith("ar") ? 6 : 0,
    lead = (new Date(`${first}T12:00:00`).getDay() - starts + 7) % 7;
  const weeks = useMemo(() => {
    const out: string[][] = [];
    for (let d = addDays(first, -lead); d.slice(0, 7) <= first.slice(0, 7); d = addDays(d, 7))
      out.push(Array.from({ length: 7 }, (_, i) => addDays(d, i)));
    return out;
  }, [first, lead]);
  const on = (d: string) => events.filter((e) => e.date <= d && (e.end ?? e.date) >= d);
  const face = (e: DayEvent) =>
    onOpen ? (
      <button
        type="button"
        className="hd-event"
        data-tone={e.tone ?? "neutral"}
        title={e.label}
        onClick={() => onOpen(e)}
      >
        <span className="hd-clip">{e.label}</span>
      </button>
    ) : (
      <span className="hd-event" data-tone={e.tone ?? "neutral"} title={e.label}>
        <span className="hd-clip">{e.label}</span>
      </span>
    );
  const Before = dir === "rtl" ? ChevronRight : ChevronLeft,
    After = dir === "rtl" ? ChevronLeft : ChevronRight;
  return (
    <div className="hd-month hd-block">
      <div className="hd-row">
        <IconButton label={t.previousMonth} icon={<Before />} onClick={() => onMonth(addDays(first, -1))} />
        <strong aria-live="polite">{format.month(first)}</strong>
        <IconButton label={t.nextMonth} icon={<After />} onClick={() => onMonth(addDays(first, 32))} />
        <Button className="hd-end" onClick={() => onMonth(today)}>
          {t.today}
        </Button>
      </div>
      <div className="hd-scroll" role="region" aria-label={label} tabIndex={0}>
        <table>
          <caption className="hd-sr">
            {label}: {format.month(first)}
          </caption>
          <thead>
            <tr>
              {weeks[0]!.map((d) => (
                <th key={d} scope="col">
                  {format.weekday(d)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((w) => (
              <tr key={w[0]}>
                {w.map((d) => {
                  const own = on(d),
                    room = own.length > 3 ? 2 : 3,
                    number = format.number(Number(d.slice(8)));
                  return (
                    <td
                      key={d}
                      data-out={d.slice(0, 7) !== first.slice(0, 7) || undefined}
                      data-off={weekend.includes(new Date(`${d}T12:00:00`).getDay()) || undefined}
                      data-today={d === today || undefined}
                    >
                      {onDay ? (
                        <button
                          type="button"
                          className="hd-month-day"
                          aria-label={`${t.add}: ${format.date(d)}`}
                          onClick={() => onDay(d)}
                        >
                          {number}
                        </button>
                      ) : (
                        <span className="hd-month-day">{number}</span>
                      )}
                      {own.slice(0, room).map((e) => (
                        <Fragment key={e.id}>{face(e)}</Fragment>
                      ))}
                      {own.length > room && (
                        <Popover
                          label={format.date(d)}
                          trigger={
                            <button type="button" className="hd-link hd-month-more">
                              <bdi dir="ltr">+{format.number(own.length - room)}</bdi>
                              <span className="hd-sr"> {format.date(d)}</span>
                            </button>
                          }
                        >
                          <div className="hd-month-all">
                            <strong>{format.date(d)}</strong>
                            {own.map((e) => (
                              <Fragment key={e.id}>{face(e)}</Fragment>
                            ))}
                          </div>
                        </Popover>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export interface Comment {
  id: string;
  who: string;
  picture?: string | null;
  when: string;
  text: string;
  /** Deletes one's own. */ onDelete?: () => void;
}
/** What people wrote about one record, the oldest first, and a box to add to it. What the system did belongs in `History`. */
export function Comments({
  comments,
  onAdd,
  label,
  placeholder,
}: {
  comments: Comment[];
  /** Keeps it. When it fails the words stay in the box. */
  onAdd?: (text: string) => void | Promise<void>;
  label: string;
  placeholder?: string;
}) {
  const { t, format } = useHadi();
  const [text, setText] = useState(""),
    [busy, setBusy] = useState(false),
    [failed, setFailed] = useState(false),
    swap = useSwap();
  const gone = (e: MouseEvent, take: () => void) => {
    if (swap.late(e)) return;
    swap.now(e);
    take();
  };
  const add = async () => {
    if (!text.trim() || busy) return;
    setBusy(true);
    setFailed(false);
    try {
      await onAdd!(text.trim());
      setText("");
    } catch {
      setFailed(true);
    }
    setBusy(false);
  };
  return (
    <div className="hd-comments">
      {comments.length === 0 && <p className="hd-muted">{t.noComments}</p>}
      <ol aria-label={label}>
        {comments.map((c) => (
          <li key={c.id}>
            <Person name={c.who} picture={c.picture} small />
            <div className="hd-grow">
              <div className="hd-row">
                <b>{c.who}</b>
                <time className="hd-note" dateTime={c.when}>
                  {format.time(c.when)}
                </time>
                {c.onDelete && (
                  <IconButton
                    className="hd-end"
                    label={t.delete}
                    icon={<Trash2 />}
                    onClick={(e) => gone(e, c.onDelete!)}
                  />
                )}
              </div>
              <p dir="auto">{c.text}</p>
            </div>
          </li>
        ))}
      </ol>
      {onAdd && (
        <div className="hd-comments-add">
          <Textarea
            aria-label={placeholder ?? t.writeComment}
            placeholder={placeholder ?? t.writeComment}
            dir="auto"
            rows={2}
            value={text}
            readOnly={busy}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                void add();
              }
            }}
          />
          <div className="hd-row">
            {failed && (
              <span className="hd-error" role="alert">
                {t.notSaved}
              </span>
            )}
            <Button className="hd-end" busy={busy} disabled={!text.trim()} onClick={() => void add()}>
              {t.addComment}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export interface Paper {
  id: string;
  name: string;
  /** Where it is opened from. */ url: string;
  /** Default: from the name. */ kind?: "image" | "pdf" | "other";
  size?: number;
  who?: string;
  when?: string;
  onDelete?: () => void;
  /** What whoever opens it has to know first, such as that a newer one has taken its place. It stands over it in `Viewer`. */
  warning?: ReactNode;
}
const kindOf = (p: Paper) =>
  p.kind ?? (/\.(png|jpe?g|webp|gif|avif|svg)$/i.test(p.name) ? "image" : /\.pdf$/i.test(p.name) ? "pdf" : "other");
/** Papers and pictures kept with a record. A picture or a PDF opens in `Viewer`, anything else is downloaded. */
export function Papers({ papers, label }: { papers: Paper[]; label: string }) {
  const { t, format } = useHadi(),
    [open, setOpen] = useState<string | null>(null),
    swap = useSwap();
  const gone = (e: MouseEvent, take: () => void) => {
    if (swap.late(e)) return;
    swap.now(e);
    take();
  };
  const seen = papers.filter((p) => kindOf(p) !== "other");
  if (!papers.length) return <p className="hd-muted">{t.noPapers}</p>;
  return (
    <>
      <ul className="hd-papers" aria-label={label}>
        {papers.map((p) => {
          const kind = kindOf(p),
            words = [
              p.size && `${format.number(Math.max(1, Math.round(p.size / 1024)))} KB`,
              p.who,
              p.when && format.time(p.when),
            ].filter(Boolean);
          return (
            <li key={p.id}>
              {kind === "image" ? <Picture aria-hidden /> : <FileText aria-hidden />}
              <div className="hd-grow">
                {kind === "other" ? (
                  <a href={p.url} download={p.name}>
                    <bdi>{p.name}</bdi>
                  </a>
                ) : (
                  <button type="button" className="hd-link" onClick={() => setOpen(p.id)}>
                    <bdi>{p.name}</bdi>
                  </button>
                )}
                {words.length > 0 && <div className="hd-note">{words.join(" · ")}</div>}
              </div>
              {p.onDelete && (
                <IconButton label={`${t.delete}: ${p.name}`} icon={<Trash2 />} onClick={(e) => gone(e, p.onDelete!)} />
              )}
            </li>
          );
        })}
      </ul>
      {open && <Viewer papers={seen} at={open} onAt={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}
type Held = "ctrlKey" | "metaKey" | "altKey" | "shiftKey";
/** The arrows belong to what is written in, and to a picture that is larger than the window and has them. */
const ownArrows = (el: Element) => {
  const box = el.closest(".hd-scroll");
  return !!el.closest("input,textarea,select,[contenteditable]") || (!!box && box.scrollWidth > box.clientWidth + 1);
};
/** A picture or a paper over the whole window: larger and smaller, turned, the next and the one before, with the arrows too. */
export function Viewer({
  papers,
  at,
  onAt,
  onClose,
}: {
  papers: Paper[];
  /** The id of the one shown. */
  at: string;
  onAt: (id: string) => void;
  onClose: () => void;
}) {
  const { t, portal, dir, format } = useHadi();
  const i = papers.findIndex((p) => p.id === at),
    now = papers[i],
    [turn, setTurn] = useState(0),
    [size, setSize] = useState([1, 1]);
  useEffect(() => {
    setTurn(0);
    setSize([1, 1]);
  }, [at]);
  const overPage = useOverPage(!!now);
  const go = (by: number) => {
    const next = papers[i + by];
    if (next) onAt(next.id);
  };
  const turnTo = useEvent((e: Pick<globalThis.KeyboardEvent, "key" | "target" | "preventDefault" | Held>) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || ownArrows(e.target as Element)) return;
    e.preventDefault();
    go(dir === "rtl" ? -by : by);
  });
  // A button that was pressed to its end is closed, and leaves the focus to nobody. A window over this one hides it from the reader.
  const stands = !!now,
    own = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!stands) return;
    const press = (e: globalThis.KeyboardEvent) => {
      if (e.target === document.body && own.current && !own.current.closest('[aria-hidden="true"]')) turnTo(e);
    };
    document.addEventListener("keydown", press);
    return () => document.removeEventListener("keydown", press);
  }, [stands, turnTo]);
  if (!now) return null;
  const Before = dir === "rtl" ? ChevronRight : ChevronLeft,
    After = dir === "rtl" ? ChevronLeft : ChevronRight;
  return (
    <RD.Root open onOpenChange={(o) => !o && onClose()}>
      <RD.Portal container={portal}>
        <RD.Overlay className="hd-scrim" />
        <RD.Content
          className="hd-dialog hd-viewer"
          aria-describedby={undefined}
          {...overPage}
          ref={(el) => {
            own.current = el;
            overPage.ref(el);
          }}
          onKeyDown={turnTo}
          onOpenAutoFocus={(e) => {
            // The window itself: on a button its words would open too, and take the first Escape.
            e.preventDefault();
            (e.currentTarget as HTMLElement).focus();
          }}
        >
          <div className="hd-viewer-head">
            <RD.Title className="hd-title-2 hd-grow hd-clip">
              <bdi>{now.name}</bdi>
            </RD.Title>
            {papers.length > 1 && (
              <span className="hd-row">
                <IconButton label={t.previous} icon={<Before />} disabled={i === 0} onClick={() => go(-1)} />
                <span className="hd-note">
                  {format.number(i + 1)} {t.of} {format.number(papers.length)}
                </span>
                <IconButton label={t.next} icon={<After />} disabled={i === papers.length - 1} onClick={() => go(1)} />
              </span>
            )}
            {kindOf(now) === "image" && (
              <IconButton label={t.turn} icon={<RotateCw />} onClick={() => setTurn((turn + 90) % 360)} />
            )}
            <a className="hd-btn hd-btn-quiet hd-btn-icon" href={now.url} download={now.name} aria-label={t.download}>
              <Download />
            </a>
            <IconButton label={t.close} icon={<X />} tip={false} onClick={onClose} />
          </div>
          {now.warning && <Notice tone="warning">{now.warning}</Notice>}
          {kindOf(now) === "image" ? (
            <Zoomable key={now.id} label={now.name} min={0.25} max={4}>
              {/* On its side a picture takes another room: its width is the room's height. */}
              <div
                className="hd-viewer-turn"
                data-side={turn % 180 ? true : undefined}
                style={{ "--w": size[0], "--h": size[1] } as CSSProperties}
              >
                <img
                  className="hd-viewer-image"
                  src={now.url}
                  alt={now.name}
                  style={{ rotate: `${turn}deg` }}
                  onLoad={(e) => {
                    const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
                    if (w && h) setSize([w, h]);
                  }}
                />
              </div>
            </Zoomable>
          ) : (
            <iframe className="hd-viewer-paper" src={now.url} title={now.name} />
          )}
        </RD.Content>
      </RD.Portal>
    </RD.Root>
  );
}

export interface SignStep {
  id: string;
  /** Whose turn: a person or a job. */ who: string;
  /** What they answer for: "Quality". */ role?: string;
  state: "done" | "now" | "later" | "refused";
  when?: string;
  /** Why it was refused, or a condition. */ note?: ReactNode;
}
/** Who has to agree, in order: who did, whose turn it is, who comes after. For many requests waiting for one person use `ApprovalPage`. */
export function SignOff({
  steps,
  label,
  action,
}: {
  steps: SignStep[];
  label: string;
  /** For the person whose turn it is. */ action?: ReactNode;
}) {
  const { t, format } = useHadi();
  return (
    <ol className="hd-signoff" aria-label={label}>
      {steps.map((s) => (
        <li key={s.id} aria-current={s.state === "now" ? "step" : undefined}>
          <Status tone={{ done: "success", now: "warning", later: "neutral", refused: "danger" }[s.state] as Tone}>
            {{ done: t.agreed, now: t.waitsFor, later: t.later, refused: t.refused }[s.state]}
          </Status>
          <div className="hd-grow">
            <b>{s.who}</b> {s.role && <span className="hd-muted">{s.role}</span>}
            {s.note && <div className="hd-soft">{s.note}</div>}
          </div>
          {s.when && (
            <time className="hd-note" dateTime={s.when}>
              {format.time(s.when)}
            </time>
          )}
          {s.state === "now" && action}
        </li>
      ))}
    </ol>
  );
}

/** Hours, minutes and seconds since a moment, counting: a stop that is still going on, a job on a machine. */
export function Elapsed({
  since,
  until,
  tone,
  label,
}: {
  since: string;
  /** Stops the count. */ until?: string;
  tone?: Tone;
  label: string;
}) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    if (until) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [until]);
  const end = until ? new Date(until).getTime() : now,
    s = end === null ? null : Math.max(0, Math.floor((end - new Date(since).getTime()) / 1000));
  const two = (n: number) => String(n).padStart(2, "0");
  return (
    <span className="hd-elapsed" role="timer" aria-label={label} data-tone={tone}>
      <bdi dir="ltr">
        {s === null || Number.isNaN(s)
          ? "—"
          : `${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`}
      </bdi>
    </span>
  );
}

export interface Spot {
  id: string;
  label: string;
  /** Where it stands, in percent of the plan from its left and top edge. */ x: number;
  y: number;
  tone?: Tone;
  note?: string;
}
/** Machines or places on a plan of the floor, each with its state. The plan is never mirrored: the floor is not. A list of the same places stands under it for keys and readers. */
export function FloorMap({
  label,
  plan,
  spots,
  onOpen,
  name,
  ratio = 2,
}: {
  label: string;
  /** The address of a picture of the floor. Without it the places stand on an empty ground. */
  plan?: string;
  spots: Spot[];
  onOpen?: (spot: Spot) => void;
  /** Remembers the zoom in this browser under this name. */
  name?: string;
  /** Width to height, when there is no picture. */
  ratio?: number;
}) {
  const face = (s: Spot) => (
    <>
      <Badge tone={s.tone}>{s.label}</Badge>
      {s.note && <small>{s.note}</small>}
    </>
  );
  return (
    <Zoomable label={label} name={name && `map.${name}`} max={4}>
      <div className="hd-floor" dir="ltr" style={{ aspectRatio: plan ? undefined : ratio }}>
        {plan && <img src={plan} alt="" />}
        <ul aria-label={label}>
          {spots.map((s) => (
            <li key={s.id} style={{ left: `${s.x}%`, top: `${s.y}%` }}>
              {onOpen ? (
                <button type="button" onClick={() => onOpen(s)}>
                  {face(s)}
                </button>
              ) : (
                <span>{face(s)}</span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </Zoomable>
  );
}

/** What stands round a printed paper: whose it is, its number and date on top, the names that sign it at the foot. On screen it looks like the paper. */
export function PrintSheet({
  title,
  brand,
  number,
  facts,
  children,
  sign,
  printed,
  className,
}: {
  title: string;
  brand?: ReactNode;
  /** The paper's own number. */ number?: string;
  facts?: { label: string; value: ReactNode }[];
  children: ReactNode;
  /** Who signs it: "Shift leader", "Quality". */ sign?: string[];
  /** When it was printed, and by whom. */ printed?: ReactNode;
  className?: string;
}) {
  return (
    <article className={cx("hd-sheetpaper", className)}>
      <header>
        <div className="hd-grow">
          {brand}
          <h2>{title}</h2>
        </div>
        {number && (
          <strong>
            <bdi>{number}</bdi>
          </strong>
        )}
      </header>
      {facts && (
        <dl className="hd-facts">
          {facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      )}
      <div>{children}</div>
      {sign && (
        <ul className="hd-signlines">
          {sign.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      )}
      {printed && <footer className="hd-note">{printed}</footer>}
    </article>
  );
}
