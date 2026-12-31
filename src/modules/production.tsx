import type { ReactNode } from "react";
import { Chart } from "../core/chart";
import { Popover, useLeave } from "../core/overlay";
import { Notice, Progress, Status } from "../core/show";
import { DataTable } from "../core/table";
import { goesWith } from "../foundation/press";
import { type Tone, useHadi } from "../foundation/provider";
import { daysBetween, isoDay, type Noun, UNKNOWN } from "../foundation/format";
import { type TableRest, Two, useWords } from "./shared";

export type OrderState = "planned" | "running" | "held" | "done" | "late";
export interface Stage {
  name: string;
  done: number;
}
export interface ProductionOrder {
  id: string;
  item: string;
  quantity: number;
  due: string;
  state: OrderState;
  stages: Stage[];
  /** Name of the stage that holds it back. */ heldAt?: string;
  line?: string;
}
const TONE: Record<OrderState, Tone> = {
  planned: "neutral",
  running: "info",
  held: "warning",
  done: "success",
  late: "danger",
};
const W = {
  en: {
    planned: "Planned",
    running: "Running",
    held: "Held",
    done: "Finished",
    late: "Late",
    order: "Order",
    quantity: "Ordered",
    progress: "Progress",
    due: "Due",
    state: "State",
    line: "Line",
    noun: "orders",
    count: { one: "order", other: "orders" } as Noun,
    left: (n: string) => `${n} left`,
    all: "Finished",
    of: (n: string, all: string) => `${n} of ${all}`,
    over: (n: string) => `${n} over`,
    holds: "holds the order",
    none: "not in this order",
    passes: "does not pass here",
    unknown: "not known",
  },
  ar: {
    planned: "مخطط",
    running: "شغال",
    held: "متوقف",
    done: "انتهى",
    late: "متأخر",
    order: "الأمر",
    quantity: "المطلوب",
    progress: "التقدم",
    due: "التسليم",
    state: "الحالة",
    line: "الخط",
    noun: "أمر",
    count: { one: "أمر", few: "أوامر", many: "أمرًا", other: "أمر" },
    left: (n: string) => `باقي ${n}`,
    all: "انتهى",
    of: (n: string, all: string) => `${n} من ${all}`,
    over: (n: string) => `زيادة ${n}`,
    holds: "يعطل الأمر",
    none: "ليس في هذا الأمر",
    passes: "لا يمر من هنا",
    unknown: "غير معروف",
  },
};
export function ProductionStatus({ state, words }: { state: OrderState; words?: Partial<(typeof W)["en"]> }) {
  const w = useWords(W, words);
  return <Status tone={TONE[state]}>{w[state]}</Status>;
}

/** One segment for each stage, as full as the stage has come. Hidden from a screen reader where words beside it say it. */
const Segments = ({ quantity, stages, label }: { quantity: number; stages: Stage[]; label?: string }) => (
  <span className="hd-stages" role={label ? "img" : undefined} aria-label={label} aria-hidden={!label || undefined}>
    {stages.map((s) => (
      <i key={s.name}>
        <i style={{ inlineSize: `${quantity ? Math.min(100, (s.done / quantity) * 100) : 0}%` }} />
      </i>
    ))}
  </span>
);
/** Finished of ordered, over one segment per stage. The stage that holds the order is named. */
export function StageCell({ quantity, stages, heldAt }: { quantity: number; stages: Stage[]; heldAt?: string }) {
  const { format, t } = useHadi(),
    last = stages.at(-1)?.done ?? 0;
  return (
    <span className="hd-stagecell" data-held={!!heldAt || undefined}>
      <span>
        <b>{format.number(last)}</b>/{format.number(quantity)}
        {heldAt && <b className="hd-stage-held"> {heldAt}</b>}
      </span>
      <Segments
        quantity={quantity}
        stages={stages}
        label={stages.map((s) => `${s.name} ${format.number(s.done)} ${t.of} ${format.number(quantity)}`).join(t.comma)}
      />
    </span>
  );
}
/** Where the work stopped: the first stage that has not made all of it, and what is left there. `at` is the number of the stage, from 1, so that a column sorts in the order of the work. Null when no stage lacks any, so also where nothing was asked for: leave such a row out with `applies`, or it reads as finished. */
export const stoppedAt = (quantity: number, stages: Stage[]): { at: number; name: string; left: number } | null => {
  // Some databases hand figures over as text, and "9" is not less than "100" there.
  const i = stages.findIndex((s) => Number(s.done) < Number(quantity)),
    s = stages[i];
  return s ? { at: i + 1, name: s.name, left: quantity - s.done } : null;
};
/** One cell in place of a column for each stage: where the work stopped and what is left there, over one segment per stage. A press shows every stage. */
export function StageStop({
  quantity,
  stages,
  name,
  stopped = stoppedAt(quantity, stages),
  words,
}: {
  quantity: number;
  stages: Stage[];
  /** What the stages belong to, in words: the order and its part. It heads what a press opens. */
  name: string;
  /** Where the application says it stands, when that is not the first stage that lacks some. Null: all of it is finished. */
  stopped?: { name: string; left: number } | null;
  words?: Partial<(typeof W)["en"]>;
}) {
  const w = useWords(W, words),
    { format } = useHadi(),
    n = format.number;
  // Nothing asked for, or no way to go: that is not "finished".
  if (!stages.length || !(quantity > 0)) return UNKNOWN;
  const leftAt = (s: Stage) => (!stopped ? 0 : s.name === stopped.name ? stopped.left : quantity - s.done);
  return (
    <Popover
      label={name}
      trigger={
        <button type="button" className="hd-stagestop" data-done={!stopped || undefined}>
          <span>
            {stopped ? (
              <>
                <b title={stopped.name}>{stopped.name}</b> <span>{w.left(n(stopped.left))}</span>
              </>
            ) : (
              w.all
            )}
          </span>
          <Segments quantity={quantity} stages={stages} />
        </button>
      }
    >
      <div className="hd-stagelist">
        <strong>{name}</strong>
        <dl>
          {stages.map((s) => (
            <div key={s.name} data-at={s.name === stopped?.name || undefined}>
              <dt>{s.name}</dt>
              <dd>{w.of(n(s.done), n(quantity))}</dd>
              <dd>{leftAt(s) > 0 && w.left(n(leftAt(s)))}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Popover>
  );
}
export interface OrderPart {
  /** The whole name, for what a press opens and for a screen reader. */ name: string;
  /** Two letters under its bar. The application gives them: cut from the names, two parts often come out alike. */
  short: string;
  /** Units of the order that have this part finished. Null or left out: not known, which is not 0. */
  done?: number | null;
  /** False: the order has no such part. It keeps its place, so that a part stands in the same place in every row. */
  applies?: boolean;
}
/** One small upright bar for each part of an order, as high as its finished units of the quantity. The part that holds the order is marked. */
export function PartBars({
  quantity: asked,
  parts,
  name,
  heldAt,
  words,
}: {
  quantity: number;
  /** The same parts in the same order in every row, up to about seven. */
  parts: OrderPart[];
  /** What the parts belong to, in words: the order. It heads what a press opens. */
  name: string;
  /** Name of the part that holds the order. Left out, none is marked: the shortest bar is not always the one that holds it. */
  heldAt?: string;
  words?: Partial<(typeof W)["en"]>;
}) {
  const w = useWords(W, words),
    { format, t } = useHadi(),
    n = format.number;
  // As in `stoppedAt`: a figure may come as text.
  const quantity = Number(asked);
  const list = parts.map(({ name, short, done: made, applies }) => {
    const done = made == null || String(made).trim() === "" ? null : Number(made);
    const state =
      applies === false
        ? "none"
        : done === null || Number.isNaN(done)
          ? "unknown"
          : done <= 0
            ? "zero"
            : done < quantity
              ? "some"
              : done > quantity
                ? "over"
                : "full";
    const known = state !== "none" && state !== "unknown",
      left = known ? quantity - done! : 0;
    return {
      name,
      short,
      state,
      held: state !== "none" && name === heldAt,
      // Begun is never drawn as empty, nor almost finished as finished.
      high: state === "some" ? Math.min(90, Math.max(12, (done! / quantity) * 100)) : 100,
      made: known ? w.of(n(done), n(quantity)) : w[state as "none" | "unknown"],
      rest: left > 0 ? w.left(n(left)) : left < 0 ? w.over(n(-left)) : "",
    };
  });
  // No parts, or nothing asked for and nothing made: that is not "finished".
  if (!parts.length || (!(quantity > 0) && !list.some((p) => p.state === "over"))) return UNKNOWN;
  return (
    <Popover
      hover
      label={name}
      trigger={
        <button type="button" className="hd-partbars">
          <span className="hd-sr">
            {`${name}: ${list
              .map((p) => [p.name, p.made, p.rest && `(${p.rest})`, p.held && `(${w.holds})`].filter(Boolean).join(" "))
              .join(t.comma)}`}
          </span>
          {list.map((p, i) => (
            <span key={i} data-state={p.state} data-held={p.held || undefined} aria-hidden>
              <i>{p.state === "unknown" ? "?" : <i style={{ blockSize: `${p.high}%` }} />}</i>
              <b>{p.short}</b>
            </span>
          ))}
        </button>
      }
    >
      <div className="hd-stagelist">
        <strong>{name}</strong>
        <dl>
          {list.map((p, i) => (
            <div key={i} data-at={p.held || undefined} data-none={p.state === "none" || undefined}>
              <dt>
                <span className="hd-muted">{p.short}</span> {p.name}
              </dt>
              <dd>{p.made}</dd>
              <dd>{[p.rest, p.held && w.holds].filter(Boolean).join(t.comma)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Popover>
  );
}
export interface GridPart {
  name: string;
  /** Units the order needs of it. */ quantity: number;
  /** Units finished at each station, by its name. Null: not known. A station that is not named: the part does not pass there. */
  done: Record<string, number | null | undefined>;
  /** The station where this part holds the order. The application says it: the emptiest cell is not always the one that holds. */
  heldAt?: string;
}
const doneOf = (raw: unknown) =>
  raw == null || String(raw).trim() === "" || Number.isNaN(Number(raw)) ? null : Number(raw);
/** The parts of one order by the stations they pass: each cell fills as far as its units have come, and the one that holds the order is red and named under the grid. For a side panel or a page of one order. */
export function PartGrid({
  label,
  stations,
  parts,
  onOpen,
  words,
}: {
  /** What the parts belong to: "Parts of WO-1042". */
  label: string;
  /** In the order of the work. */
  stations: string[];
  parts: GridPart[];
  /** Opens one part, in the same side panel with `back` to the order. With typed words in that panel it asks first. */ onOpen?: (
    name: string,
  ) => void;
  words?: Partial<(typeof W)["en"]>;
}) {
  const w = useWords(W, words),
    { format, t } = useHadi(),
    n = format.number;
  const leave = useLeave();
  if (!parts.length) return UNKNOWN;
  // Said also where no cell can be red, as for a station that is not in the grid: a held order never looks free.
  const held = parts.flatMap((p) => {
    if (!p.heldAt) return [];
    const done = doneOf(p.done[p.heldAt]),
      left = done === null ? 0 : Number(p.quantity) - done;
    return [`${p.name}${t.comma}${p.heldAt}${left > 0 ? `: ${w.left(n(left))}` : ""}`];
  });
  return (
    <div className="hd-partgrid">
      <div className="hd-scroll" tabIndex={0} role="region" aria-label={label}>
        <table>
          <caption className="hd-sr">{label}</caption>
          <thead>
            <tr>
              <td />
              {stations.map((s) => (
                <th key={s} scope="col" style={{ inlineSize: `${100 / stations.length}%` }}>
                  {s}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {parts.map((p) => (
              <tr key={p.name}>
                <th scope="row">
                  {onOpen ? (
                    <button type="button" className="hd-open" onClick={goesWith(() => leave(() => onOpen(p.name)))}>
                      {p.name}
                    </button>
                  ) : (
                    p.name
                  )}
                </th>
                {stations.map((s) => {
                  const all = Number(p.quantity),
                    done = doneOf(p.done[s]);
                  if (!(s in p.done))
                    return (
                      <td key={s} data-state="none">
                        <span className="hd-sr">{w.passes}</span>
                      </td>
                    );
                  const known = done !== null,
                    // Begun is never drawn as empty, nor almost finished as finished.
                    high = !known || done <= 0 ? 0 : done >= all ? 100 : Math.min(90, Math.max(10, (done / all) * 100)),
                    holds = p.heldAt === s;
                  return (
                    <td
                      key={s}
                      data-state={!known ? "unknown" : high === 100 ? "full" : high ? "some" : "zero"}
                      data-held={holds || undefined}
                      title={`${p.name}${t.comma}${s}: ${known ? w.of(n(done), n(all)) : w.unknown}`}
                    >
                      <i style={{ blockSize: `${high}%` }} aria-hidden />
                      <b aria-hidden>{known ? n(done) : "?"}</b>
                      <span className="hd-sr">
                        {known ? w.of(n(done), n(all)) : w.unknown}
                        {holds && ` (${w.holds})`}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {held.length > 0 && (
        <p className="hd-partgrid-held">
          <i aria-hidden />
          <span>
            {held.map((h) => (
              <span key={h}>{h}</span>
            ))}
            <small>{w.holds}</small>
          </span>
        </p>
      )}
    </div>
  );
}
/** Production orders with their stages, the late ones marked in words. */
export function ProductionOrders({
  orders,
  today = isoDay(new Date()),
  words,
  ...rest
}: { orders: ProductionOrder[]; today?: string; words?: Partial<(typeof W)["en"]> } & TableRest<ProductionOrder>) {
  const w = useWords(W, words),
    { format, t } = useHadi();
  return (
    <DataTable
      label={w.noun}
      noun={w.count}
      {...rest}
      rows={orders}
      rowKey={(o) => o.id}
      columns={[
        {
          id: "id",
          header: w.order,
          value: (o) => o.id,
          width: 150,
          pinned: true,
          cell: (o) => <Two top={o.id} sub={o.item} />,
        },
        {
          id: "state",
          header: w.state,
          value: (o) => w[o.state],
          width: 115,
          cell: (o) => <ProductionStatus state={o.state} words={words} />,
        },
        {
          id: "stages",
          header: w.progress,
          value: (o) => (o.quantity ? (o.stages.at(-1)?.done ?? 0) / o.quantity : 0),
          width: 180,
          filterable: false,
          cell: (o) => <StageCell quantity={o.quantity} stages={o.stages} heldAt={o.heldAt} />,
        },
        { id: "quantity", header: w.quantity, value: (o) => o.quantity, kind: "number", width: 90 },
        {
          id: "due",
          header: w.due,
          value: (o) => o.due,
          kind: "date",
          width: 135,
          cell: (o) => {
            const n = daysBetween(o.due, today);
            return o.state !== "done" && n > 0 ? <span data-tone="danger">{t.late(n)}</span> : format.date(o.due);
          },
        },
        { id: "line", header: w.line, value: (o) => o.line, width: 90, hidden: true },
      ]}
    />
  );
}

export type CenterState = "running" | "idle" | "setup" | "down";
export interface WorkCenter {
  id: string;
  name: string;
  state: CenterState;
  order?: string;
  /** Made and planned in this shift. */ made?: number;
  planned?: number;
  note?: string;
}
const CT: Record<CenterState, Tone> = { running: "success", idle: "neutral", setup: "info", down: "danger" };
const CW = {
  en: { running: "Running", idle: "Idle", setup: "Setting up", down: "Down" },
  ar: { running: "تعمل", idle: "متوقفة بلا عمل", setup: "تجهيز", down: "معطلة" },
};
/** Every work center with its state, its order and its shift so far. Down ones come first. */
export function WorkCenters({
  centers,
  onOpen,
  label,
}: {
  centers: WorkCenter[];
  onOpen?: (c: WorkCenter) => void;
  label: string;
}) {
  const w = useWords(CW),
    rank = { down: 0, setup: 1, idle: 2, running: 3 };
  return (
    <ul className="hd-centers" aria-label={label}>
      {[...centers]
        .sort((a, b) => rank[a.state] - rank[b.state])
        .map((c) => (
          <li key={c.id} className="hd-block" data-tone={CT[c.state]}>
            <div className="hd-row">
              {onOpen ? (
                <button type="button" className="hd-link hd-grow" onClick={() => onOpen(c)}>
                  {c.name}
                </button>
              ) : (
                <b className="hd-grow">{c.name}</b>
              )}
              <Status tone={CT[c.state]}>{w[c.state]}</Status>
            </div>
            {c.order && <div className="hd-muted">{c.order}</div>}
            {c.planned !== undefined && (
              <Progress
                value={c.made ?? 0}
                of={c.planned}
                label={c.name}
                tone={CT[c.state] === "danger" ? "danger" : "success"}
              />
            )}
            {c.note && <div className="hd-note">{c.note}</div>}
          </li>
        ))}
    </ul>
  );
}
const PW = { en: { planned: "Planned", actual: "Made" }, ar: { planned: "المخطط", actual: "المنفذ" } };
/** Made against planned, by day, shift or line: solid bars in empty outlines. */
export function PlannedVsActual({
  title,
  points,
  unit,
  onOpen,
}: {
  title: string;
  points: { label: string; planned: number; actual: number | null }[];
  unit?: string;
  onOpen?: (label: string) => void;
}) {
  const w = useWords(PW);
  return (
    <Chart
      title={title}
      unit={unit}
      labels={points.map((p) => p.label)}
      onOpen={onOpen}
      series={[
        { name: w.planned, values: points.map((p) => p.planned), plan: true },
        { name: w.actual, values: points.map((p) => p.actual) },
      ]}
    />
  );
}

export interface Shift {
  id: string;
  name: string;
  planned: number;
  made: number;
  good: number;
  stopMinutes: number;
  people?: number;
}
const SW = {
  en: {
    shift: "Shift",
    planned: "Planned",
    made: "Made",
    share: "Of plan",
    good: "Good",
    stop: "Stopped, min",
    people: "People",
    noun: "shifts",
    count: { one: "shift", other: "shifts" } as Noun,
  },
  ar: {
    shift: "الوردية",
    planned: "المخطط",
    made: "المنفذ",
    share: "من الخطة",
    good: "السليم",
    stop: "التوقف بالدقيقة",
    people: "الأفراد",
    noun: "وردية",
    count: { one: "وردية", few: "ورديات", many: "وردية", other: "وردية" },
  },
};
/** Shifts side by side: plan, made, good and minutes stopped. */
export function ShiftPerformance({
  shifts,
  target = 0.9,
  ...rest
}: { shifts: Shift[]; /** Share of the plan below which the figure is marked. */ target?: number } & TableRest<Shift>) {
  const w = useWords(SW),
    { format } = useHadi();
  return (
    <DataTable
      label={w.noun}
      noun={w.count}
      {...rest}
      rows={shifts}
      rowKey={(s) => s.id}
      columns={[
        { id: "name", header: w.shift, value: (s) => s.name, width: 150, pinned: true },
        { id: "planned", header: w.planned, value: (s) => s.planned, kind: "number", total: "sum" },
        { id: "made", header: w.made, value: (s) => s.made, kind: "number", total: "sum" },
        {
          id: "share",
          header: w.share,
          value: (s) => (s.planned ? s.made / s.planned : null),
          kind: "number",
          filterable: false,
          cell: (s) => {
            const v = s.planned ? s.made / s.planned : null;
            return v !== null && v < target ? <span data-tone="warning">{format.percent(v)}</span> : format.percent(v);
          },
          // The rows of one page do not give the share of all of them.
          total: (r) => {
            if (rest.server) return null;
            const p = r.reduce((n, s) => n + s.planned, 0);
            return format.percent(p ? r.reduce((n, s) => n + s.made, 0) / p : null);
          },
        },
        { id: "good", header: w.good, value: (s) => s.good, kind: "number", total: "sum" },
        { id: "stop", header: w.stop, value: (s) => s.stopMinutes, kind: "number", width: 130, total: "sum" },
        { id: "people", header: w.people, value: (s) => s.people, kind: "number", hidden: true },
      ]}
    />
  );
}
export interface Pile {
  station: string;
  /** What the units wait for: "to weld". */ label: string;
  count: number;
  days?: number;
}
/** Where work is piling up: a figure per station and one bar in proportion. The largest pile is marked. */
export function WipFlow({
  piles,
  done,
  label,
  onOpen,
}: {
  piles: Pile[];
  done?: { label: string; count: number };
  label: string;
  onOpen?: (p: Pile) => void;
}) {
  const { format } = useHadi(),
    most = Math.max(...piles.map((p) => p.count));
  return (
    <div className="hd-wip" role="group" aria-label={label}>
      <div className="hd-wip-piles">
        {piles.map((p) => (
          <div key={p.station} style={{ flexGrow: 1 }} data-most={(p.count === most && most > 0) || undefined}>
            {onOpen ? (
              <button type="button" className="hd-open hd-figure" onClick={() => onOpen(p)}>
                {format.number(p.count)}
              </button>
            ) : (
              <span className="hd-figure">{format.number(p.count)}</span>
            )}
            <div>{p.label}</div>
          </div>
        ))}
        {done && (
          <div>
            <span className="hd-figure" data-tone="success">
              {format.number(done.count)}
            </span>
            <div>{done.label}</div>
          </div>
        )}
      </div>
      <div className="hd-bar" aria-hidden>
        {piles
          .filter((p) => p.count > 0)
          .map((p) => (
            <i key={p.station} data-tone={p.count === most ? "warning" : "neutral"} style={{ flexGrow: p.count }} />
          ))}
        {done && done.count > 0 && <i data-tone="success" style={{ flexGrow: done.count }} />}
      </div>
    </div>
  );
}
const BW = {
  en: { holds: (s: string, n: string) => `${s} holds ${n} units` },
  ar: { holds: (s: string, n: string) => `${s} يعطل ${n} وحدة` },
};
/** The station that holds the line, why, and what to do about it. */
export function Bottleneck({
  station,
  waiting,
  reason,
  action,
}: {
  station: string;
  waiting: number;
  reason?: ReactNode;
  action?: ReactNode;
}) {
  const w = useWords(BW),
    { format } = useHadi();
  return (
    <Notice tone="warning" action={action}>
      <b>{w.holds(station, format.number(waiting))}</b>
      {reason && <>. {reason}</>}
    </Notice>
  );
}
