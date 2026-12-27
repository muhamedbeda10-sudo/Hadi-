import {
  ArrowDown,
  ArrowUp,
  ChartArea,
  ChartBarBig,
  ChartColumn,
  ChartColumnStacked,
  ChartLine,
  ChartPie,
  Check,
  Ellipsis,
  GripVertical,
  Hash,
  LayoutDashboard,
  List,
  Plus,
  Table2,
  X,
} from "lucide-react";
import {
  type CSSProperties,
  type PointerEvent as Press,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import type { Noun } from "../foundation/format";
import { useRoom } from "../foundation/hooks";
import { movedUnder } from "../foundation/press";
import { Link, type Tone, useHadi, useWords } from "../foundation/provider";
import { MINE } from "../words/mine";
import {
  addCard,
  BESIDE_MOST,
  type CardKind,
  type CardRow,
  cardsOf,
  type CardSpot,
  heighten,
  HEIGHTS,
  moveCard,
  type PlacedCard,
  stepCard,
  takeOff,
  turnCard,
  WIDE,
  widenAt,
  widerCard,
} from "./arranged";
import { Button, IconButton } from "./button";
import { Chart, type Series } from "./chart";
import { Dialog, Menu, type MenuEntry } from "./overlay";
import { LyingBars, RingChart } from "./shapes";
import { Empty } from "./show";
import { useToast } from "./toast";
import { Spark } from "./trend";

export interface CardData {
  labels: string[];
  series: Series[];
  unit?: string;
  /** What is counted, for the middle of a ring. */ noun?: Noun;
  /** The labels are names and no periods: no line is drawn through them. */ names?: boolean;
  /** Opens the rows behind a label. */ onOpen?: (at: number) => void;
}
/** One card that the application can show. It holds a figure, or `data` that can be drawn in several ways, or `own` for a list or a drawing of the application. */
export interface ReadyCard {
  id: string;
  title: string;
  /** Of what and of when: “This month, all lines”. */ about?: string;
  /** Cards of one group stand together when one is chosen. */ group?: string;
  tone?: Tone;
  figure?: { value: ReactNode; beside?: ReactNode; trend?: (number | null)[]; href?: string };
  data?: CardData;
  /** Which way it is drawn at first. */ kind?: CardKind;
  own?: () => ReactNode;
  /** In place of what stands in it: it is read, it failed, there is nothing. */ instead?: ReactNode;
  /** The way to what it counts. */ foot?: ReactNode;
}
const ICON: Record<CardKind, ReactNode> = {
  figure: <Hash />,
  bars: <ChartColumn />,
  stacked: <ChartColumnStacked />,
  lying: <ChartBarBig />,
  line: <ChartLine />,
  area: <ChartArea />,
  ring: <ChartPie />,
  table: <Table2 />,
  own: <List />,
};
/** Another way to draw it is offered only where it tells the truth: no line through names, no ring of what can be below zero. */
const kindsOf = ({ series, names }: CardData): CardKind[] =>
  series.length > 1
    ? ["bars", "stacked", ...(names ? [] : (["line"] as const)), "table"]
    : [
        "bars",
        "lying",
        ...(names ? [] : (["line", "area"] as const)),
        ...(series[0]?.values.every((v) => v !== null && v >= 0) ? (["ring"] as const) : []),
        "table",
      ];
const kindOf = (c: ReadyCard): CardKind =>
  c.kind ?? (c.figure ? "figure" : c.data ? (c.data.names ? "lying" : "bars") : "own");

/** A dashboard that a person makes: ready cards side by side in rows that always fill the width. In `Arrange` a card is pulled by its head, the line between two shares their width, the line under a row sets its height; the same is in each card's menu for the keyboard and for a phone. Each card can be drawn in the ways that fit its figures. Every change can be taken back. The application keeps `value`, and reads what was kept through `rowsOf`. */
export function OwnDashboard({
  cards,
  value,
  onChange,
  tools,
  readOnly,
}: {
  cards: ReadyCard[];
  value: CardRow[];
  onChange: (rows: CardRow[]) => void;
  /** Over the cards: the filters that go through all of them, and sharing. */
  tools?: ReactNode;
  /** Somebody else's: it is looked at. */
  readOnly?: boolean;
}) {
  const t = useWords(MINE),
    toast = useToast(),
    page = useRef<HTMLDivElement>(null),
    small = useRoom(page, { w: 1200, h: 800 }).w < 760,
    [arrange, setArrange] = useState(false),
    [adding, setAdding] = useState(false),
    [fresh, setFresh] = useState<string | null>(null),
    [live, setLive] = useState<CardRow[] | null>(null),
    of = new Map(cards.map((c) => [c.id, c])),
    rows = live ?? value,
    on = new Set(cardsOf(value).map((c) => c.of));
  useEffect(() => {
    if (!fresh) return;
    const el = page.current?.querySelector<HTMLElement>(`[data-card="${CSS.escape(fresh)}"]`);
    el?.scrollIntoView({ block: "nearest" });
    const timer = setTimeout(() => setFresh(null), 2500);
    return () => clearTimeout(timer);
  }, [fresh]);
  const change = (next: CardRow[], sure = true) => {
    setLive(sure ? null : next);
    if (sure && next !== value) onChange(next);
  };
  const add = (c: ReadyCard) => {
    let n = 1;
    const ids = new Set(cardsOf(value).map((x) => x.id));
    while (ids.has(`${c.id}.${n}`)) n++;
    const next = addCard(value, { id: `${c.id}.${n}`, of: c.id, kind: kindOf(c) });
    if (next === value) return toast(t.cardFull);
    change(next);
    setFresh(`${c.id}.${n}`);
    setAdding(false);
  };
  const off = (id: string, title: string) => {
    const was = value;
    // The next card comes to stand where this one lay.
    movedUnder();
    change(takeOff(value, id));
    toast(t.cardGone(title), { undo: () => onChange(was) });
  };
  const gallery = <Gallery cards={cards} on={on} onAdd={add} />;
  return (
    <div className="hd-mine" ref={page} data-small={small || undefined} data-arrange={arrange || undefined}>
      {(tools || !readOnly) && (
        <div className="hd-mine-top">
          <div className="hd-mine-tools">{tools}</div>
          {!readOnly && value.length > 0 && (
            <>
              <Button icon={<Plus />} onClick={() => setAdding(true)}>
                {t.cardAdd}
              </Button>
              <Button
                variant={arrange ? "main" : "plain"}
                icon={arrange ? <Check /> : <LayoutDashboard />}
                onClick={() => setArrange(!arrange)}
              >
                {arrange ? t.done : t.arrange}
              </Button>
            </>
          )}
        </div>
      )}
      {!value.length ? (
        readOnly ? (
          <Empty title={t.cardNone} />
        ) : (
          <>
            <Empty title={t.cardNone}>{t.cardBegin}</Empty>
            {gallery}
          </>
        )
      ) : (
        <Rows
          rows={rows}
          arrange={arrange}
          small={small}
          titleOf={(c) => of.get(c.of)?.title ?? ""}
          onChange={change}
          card={(c, row, drawn) => {
            const ready = of.get(c.of);
            return (
              ready && (
                <CardFace
                  {...{ c, ready, arrange, small, drawn }}
                  fresh={fresh === c.id}
                  doing={
                    readOnly
                      ? undefined
                      : {
                          turn: (kind) => change(turnCard(value, c.id, kind)),
                          step: (by) => change(stepCard(value, c.id, by)),
                          wider: value[row]!.cards.length > 1 ? (by) => change(widerCard(value, c.id, by)) : undefined,
                          higher: (by) => change(heighten(value, row, value[row]!.high + by * 40)),
                          off: () => off(c.id, ready.title),
                        }
                  }
                />
              )
            );
          }}
        />
      )}
      <Dialog open={adding} onClose={() => setAdding(false)} title={t.cardAdd} wide>
        {gallery}
      </Dialog>
    </div>
  );
}

// ------------------------------------------------------------------ the rows, and arranging them by hand

interface Drawn {
  pulled: boolean;
  line?: "before" | "after";
  onGrab: (e: Press) => void;
}
/** Over the upper and the lower fifth of a card another one goes over or under its whole row. */
const EDGE = 0.22;
const boxOf = (e: Press) => e.currentTarget.closest(".hd-mine-rows")!;

function Rows({
  rows,
  arrange,
  small,
  titleOf,
  card,
  onChange,
}: {
  rows: CardRow[];
  arrange: boolean;
  small: boolean;
  titleOf: (card: PlacedCard) => string;
  card: (card: PlacedCard, row: number, drawn: Drawn) => ReactNode;
  /** `sure`: the hand has let go, so it is kept. */ onChange: (rows: CardRow[], sure: boolean) => void;
}) {
  const t = useWords(MINE),
    [pull, setPull] = useState<{ id: string; spot: CardSpot | null } | null>(null);

  const spotAt = (box: Element, id: string, x: number, y: number): CardSpot | null => {
    const under = document
      .elementsFromPoint(x, y)
      .map((e) => e.closest<HTMLElement>("[data-place]"))
      .find((e) => e && box.contains(e));
    if (!under) return null;
    const [row, at] = under.dataset.place!.split(" ").map(Number) as [number, number],
      r = under.getBoundingClientRect(),
      rtl = getComputedStyle(box).direction === "rtl",
      across = (rtl ? r.right - x : x - r.left) / r.width,
      down = (y - r.top) / r.height,
      goal = rows[row]!;
    if (down < EDGE || down > 1 - EDGE) return { row, at: null, after: down > 0.5 };
    return goal.cards.length >= BESIDE_MOST && !goal.cards.some((c) => c.id === id)
      ? null
      : { row, at, after: across > 0.5 };
  };
  /** Follows the hand until it lets go. Escape, or a hand that is taken away, leaves all as it was. */
  const follow = (e: Press, at: (x: number, y: number) => void, end: (sure: boolean) => void) => {
    if (e.button) return;
    e.preventDefault();
    const off = new AbortController(),
      hear = { signal: off.signal },
      done = (sure: boolean) => {
        off.abort();
        end(sure);
      };
    window.addEventListener("pointermove", (m) => at(m.clientX, m.clientY), hear);
    window.addEventListener("pointerup", () => done(true), hear);
    window.addEventListener("pointercancel", () => done(false), hear);
    window.addEventListener(
      "keydown",
      (k) => {
        if (k.key !== "Escape") return;
        k.preventDefault();
        k.stopPropagation();
        done(false);
      },
      { ...hear, capture: true },
    );
  };
  const grab = (id: string, e: Press) => {
    const box = boxOf(e),
      // What follows the hand moves by itself: the cards are drawn again only when another place is under it.
      ghost = () => box.querySelector<HTMLElement>(".hd-mine-ghost");
    let spot: CardSpot | null = null;
    follow(
      e,
      (x, y) => {
        const next = spotAt(box, id, x, y);
        if (!ghost() || next?.row !== spot?.row || next?.at !== spot?.at || next?.after !== spot?.after)
          flushSync(() => setPull({ id, spot: next }));
        spot = next;
        ghost()?.style.setProperty("translate", `${x + 12}px ${y + 12}px`);
      },
      (sure) => {
        setPull(null);
        const next = sure && spot ? moveCard(rows, id, spot) : rows;
        if (next !== rows) onChange(next, true);
      },
    );
  };
  /** Of a line that is pulled: every step is seen, and the last one is kept. */
  const pullLine = (e: Press, next: (x: number, y: number) => CardRow[]) => {
    let last = rows;
    follow(
      e,
      (x, y) => {
        const now = next(x, y);
        if (JSON.stringify(now) === JSON.stringify(last)) return;
        last = now;
        onChange(last, false);
      },
      (sure) => onChange(sure ? last : rows, true),
    );
  };
  const share = (row: number, at: number) => (e: Press) => {
    const box = boxOf(e),
      frame = box.getBoundingClientRect(),
      before = rows[row]!.cards.slice(0, at).reduce((n, c) => n + c.span, 0),
      rtl = getComputedStyle(box).direction === "rtl";
    pullLine(e, (x) =>
      widenAt(rows, row, at, ((rtl ? frame.right - x : x - frame.left) / frame.width) * WIDE - before),
    );
  };
  const tall = (row: number) => (e: Press) => {
    const y0 = e.clientY,
      { high } = rows[row]!;
    pullLine(e, (_, y) => heighten(rows, row, high + y - y0));
  };

  const spot = pull?.spot,
    name = pull && cardsOf(rows).find((c) => c.id === pull.id);
  return (
    <div className="hd-mine-rows" data-pulling={pull ? "" : undefined}>
      {rows.map((r, row) => (
        <div
          // By its cards, so that a row that goes elsewhere takes its lists with it.
          key={r.cards
            .map((c) => c.id)
            .sort()
            .join(" ")}
          className="hd-mine-row"
          data-line={spot?.row === row && spot.at === null ? (spot.after ? "under" : "over") : undefined}
          style={
            small
              ? undefined
              : ({
                  gridTemplateColumns: r.cards.map((c) => `minmax(0,${c.span}fr)`).join(" "),
                  "--high": `${r.high}px`,
                } as CSSProperties)
          }
        >
          {r.cards.map((c, at) => (
            <div
              key={c.id}
              className="hd-mine-cell"
              data-place={`${row} ${at}`}
              style={
                small
                  ? ({
                      "--high": `${c.kind === "figure" ? HEIGHTS.figure : Math.max(300, Math.min(r.high, 440))}px`,
                    } as CSSProperties)
                  : undefined
              }
            >
              {card(c, row, {
                pulled: pull?.id === c.id,
                line: spot?.row === row && spot.at === at ? (spot.after ? "after" : "before") : undefined,
                onGrab: (e) => grab(c.id, e),
              })}
              {arrange && !small && at < r.cards.length - 1 && (
                <span className="hd-mine-x" title={t.cardPull} onPointerDown={share(row, at)} />
              )}
            </div>
          ))}
          {arrange && !small && <span className="hd-mine-y" title={t.cardHeight} onPointerDown={tall(row)} />}
        </div>
      ))}
      {name && (
        <div className="hd-mine-ghost" aria-hidden>
          <GripVertical /> {titleOf(name)}
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ a card

interface Doing {
  turn: (kind: CardKind) => void;
  step: (by: 1 | -1) => void;
  wider?: (by: 1 | -1) => void;
  higher: (by: 1 | -1) => void;
  off: () => void;
}
function CardFace({
  c,
  ready,
  arrange,
  small,
  fresh,
  doing,
  drawn,
}: {
  c: PlacedCard;
  ready: ReadyCard;
  arrange: boolean;
  small: boolean;
  fresh: boolean;
  doing?: Doing;
  drawn: Drawn;
}) {
  const t = useWords(MINE),
    id = useId(),
    kinds = ready.data && kindsOf(ready.data),
    kind = kinds && !kinds.includes(c.kind) ? kinds[0]! : c.kind,
    { series } = ready.data ?? {},
    items: MenuEntry[] = !doing
      ? []
      : [
          ...(kinds ?? []).map((k) => ({
            label: t.cardKinds[k],
            icon: k === kind ? <Check /> : ICON[k],
            onSelect: () => doing.turn(k),
          })),
          ...(kinds ? (["line"] as const) : []),
          { label: t.cardUp, onSelect: () => doing.step(-1) },
          { label: t.cardDown, onSelect: () => doing.step(1) },
          ...(doing.wider && !small
            ? [
                { label: t.cardWider, onSelect: () => doing.wider!(1) },
                { label: t.cardNarrower, onSelect: () => doing.wider!(-1) },
              ]
            : []),
          ...(small
            ? []
            : [
                { label: t.cardHigher, onSelect: () => doing.higher(1) },
                { label: t.cardLower, onSelect: () => doing.higher(-1) },
              ]),
          "line",
          { label: t.cardOff, danger: true, onSelect: doing.off },
        ];
  const legend = series && series.length > 1 && kind !== "table";
  return (
    <article
      className="hd-mine-card"
      data-card={c.id}
      data-fresh={fresh || undefined}
      data-pulled={drawn.pulled || undefined}
      data-line={drawn.line}
      aria-labelledby={id}
    >
      <header onPointerDown={arrange && !small ? drawn.onGrab : undefined}>
        {arrange && !small && <GripVertical className="hd-mine-grip" aria-hidden />}
        <div>
          <h2 id={id} title={ready.title}>
            {ready.tone && <i data-hue={ready.tone} aria-hidden />}
            <span>{ready.title}</span>
          </h2>
          {ready.about && <span className="hd-note">{ready.about}</span>}
        </div>
        {doing && (
          <span className="hd-mine-acts" onPointerDown={(e) => e.stopPropagation()}>
            {arrange && small && (
              <>
                <IconButton label={`${ready.title}: ${t.cardUp}`} icon={<ArrowUp />} onClick={() => doing.step(-1)} />
                <IconButton
                  label={`${ready.title}: ${t.cardDown}`}
                  icon={<ArrowDown />}
                  onClick={() => doing.step(1)}
                />
              </>
            )}
            <Menu trigger={<IconButton label={t.cardMore(ready.title)} icon={<Ellipsis />} />} items={items} />
            {arrange && <IconButton label={t.cardOffOf(ready.title)} icon={<X />} onClick={doing.off} />}
          </span>
        )}
      </header>
      <div className="hd-mine-body">
        {ready.instead ??
          (ready.figure ? (
            <FigureOf of={ready.figure} title={ready.title} />
          ) : ready.data ? (
            <Charted of={ready.data} kind={kind} title={ready.title} />
          ) : (
            ready.own?.()
          ))}
      </div>
      {(legend || ready.foot) && (
        <footer>
          {legend && (
            <ul className="hd-legend">
              {series.map((s, i) => (
                <li key={s.name}>
                  <i data-hue={s.plan ? "plan" : (s.tone ?? String(i % 6))} data-as={s.as} aria-hidden />
                  {s.name}
                </li>
              ))}
            </ul>
          )}
          {ready.foot && <span className="hd-mine-foot">{ready.foot}</span>}
        </footer>
      )}
    </article>
  );
}
function FigureOf({ of, title }: { of: NonNullable<ReadyCard["figure"]>; title: string }) {
  const value = <strong>{of.value}</strong>;
  return (
    <div className="hd-mine-figure">
      <p>
        {of.href ? <Link href={of.href}>{value}</Link> : value}
        {of.beside && <span className="hd-note">{of.beside}</span>}
      </p>
      {of.trend && of.trend.length > 1 && <Spark values={of.trend} label={title} />}
    </div>
  );
}
function Charted({ of, kind, title }: { of: CardData; kind: CardKind; title: string }) {
  const { format } = useHadi(),
    { labels, series, unit, names, onOpen, noun } = of,
    one = () =>
      labels.map((label, i) => ({
        label,
        value: series[0]!.values[i] ?? null,
        tone: series[0]!.tones?.[i] ?? series[0]!.tone,
        onOpen: onOpen && (() => onOpen(i)),
      }));
  if (kind === "ring") return <RingChart label={title} noun={noun ?? unit} items={one()} />;
  if (kind === "lying") return <LyingBars label={title} unit={unit} items={one()} />;
  if (kind === "table")
    return (
      <div className="hd-scroll" tabIndex={0} role="region" aria-label={title}>
        <table className="hd-table hd-table-auto">
          <thead>
            <tr>
              <th scope="col">
                <span className="hd-sr">{title}</span>
              </th>
              {series.map((s) => (
                <th key={s.name} scope="col" data-kind="number">
                  {unit ? `${s.name} (${unit})` : s.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {labels.map((l, i) => (
              <tr key={`${l} ${i}`}>
                <th scope="row">
                  {onOpen ? (
                    <button type="button" className="hd-open" onClick={() => onOpen(i)}>
                      {l}
                    </button>
                  ) : (
                    l
                  )}
                </th>
                {series.map((s) => (
                  <td key={s.name} data-kind="number">
                    {format.number(s.values[i])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  return (
    <Chart
      bare
      grow
      height={90}
      title={title}
      unit={unit}
      names={names}
      figures={kind === "bars" || kind === "stacked"}
      labels={labels}
      kind={kind === "stacked" ? "stacked" : kind === "bars" ? "bars" : "line"}
      series={kind === "area" ? series.map((s) => ({ ...s, as: "area" as const })) : series}
      sees={0}
      onOpen={onOpen && ((_, __, i) => onOpen(i))}
    />
  );
}

// ------------------------------------------------------------------ choosing one

function Gallery({ cards, on, onAdd }: { cards: ReadyCard[]; on: ReadonlySet<string>; onAdd: (c: ReadyCard) => void }) {
  const t = useWords(MINE),
    groups = [...new Set(cards.map((c) => c.group ?? ""))];
  return (
    <div className="hd-stack">
      {groups.map((g) => (
        <section key={g} className="hd-gallery">
          {g && <h3>{g}</h3>}
          <ul>
            {cards
              .filter((c) => (c.group ?? "") === g)
              .map((c) => (
                <li key={c.id}>
                  <button type="button" onClick={() => onAdd(c)}>
                    <Thumb of={c} />
                    <span>
                      <b>{c.title}</b>
                      {(on.has(c.id) || c.about) && <small>{on.has(c.id) ? t.cardOn : c.about}</small>}
                    </span>
                    {on.has(c.id) ? <Check aria-hidden /> : <Plus aria-hidden />}
                  </button>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
/** Its own figures in small, so that a card is known before it is chosen. */
function Thumb({ of }: { of: ReadyCard }) {
  if (of.figure)
    return (
      <span className="hd-thumb" aria-hidden>
        <strong>{of.figure.value}</strong>
      </span>
    );
  if (!of.data)
    return (
      <span className="hd-thumb" aria-hidden>
        {ICON.own}
      </span>
    );
  const kind = kindOf(of),
    sums = of.data.labels
      .map((_, i) => of.data!.series.reduce((n, s) => n + Math.max(0, s.values[i] ?? 0), 0))
      .slice(0, 12),
    most = Math.max(1, ...sums),
    n = sums.length;
  return (
    <span className="hd-thumb" aria-hidden>
      <svg viewBox="0 0 120 60" preserveAspectRatio="none">
        {kind === "line" || kind === "area" ? (
          <polyline
            points={sums.map((v, i) => `${(120 * (i + 0.5)) / n},${58 - (v / most) * 52}`).join(" ")}
            vectorEffect="non-scaling-stroke"
          />
        ) : kind === "lying" || kind === "ring" ? (
          sums
            .slice(0, 5)
            .map((v, i) => <rect key={i} x={0} y={i * 12 + 2} width={(v / most) * 120} height={8} rx={2} />)
        ) : (
          sums.map((v, i) => (
            <rect
              key={i}
              x={(120 * (i + 0.18)) / n}
              width={(120 * 0.64) / n}
              y={58 - (v / most) * 56}
              height={(v / most) * 56}
              rx={2}
            />
          ))
        )}
      </svg>
    </span>
  );
}
