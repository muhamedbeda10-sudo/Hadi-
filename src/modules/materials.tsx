import type { ReactNode } from "react";
import { Badge, Empty, type Part, Parts, Status } from "../core/show";
import { type Column, DataTable } from "../core/table";
import { type Tone, useHadi } from "../foundation/provider";
import { daysBetween, isoDay, type Noun } from "../foundation/format";
import { type TableRest, Two, useWords } from "./shared";

export interface Action {
  label: string;
  tone: Tone;
}
export interface Balance {
  /** At the end of the period. Null when it cannot be worked out. */ value: number | null;
  /** Met only by supply nobody has confirmed. */ unconfirmed?: boolean;
}
export interface PlannedMaterial {
  code: string;
  name: string;
  unit: string;
  available: number | null;
  balances: Balance[];
  action?: Action;
  orders?: number;
}
export type BalanceState = "short" | "unconfirmed" | "unknown" | "fine";
/** The state of one balance. Below zero is short, whatever else is true. */
export const balanceState = (b: Balance | undefined): BalanceState =>
  !b || b.value === null ? "unknown" : b.value < 0 ? "short" : b.unconfirmed ? "unconfirmed" : "fine";
/** Lower is more urgent: short rows by their first short period, then unconfirmed, unknown and fine ones. */
export function urgency(m: PlannedMaterial): number {
  const n = m.balances.length,
    i = (s: BalanceState) => m.balances.findIndex((b) => balanceState(b) === s);
  const short = i("short"),
    un = i("unconfirmed"),
    no = i("unknown");
  return short >= 0 ? short : un >= 0 ? n + un : no >= 0 ? 2 * n + no : 3 * n;
}

const W = {
  en: {
    material: "Material",
    available: "Available",
    firstShort: "First short",
    action: "Action",
    materials: "materials",
    count: { one: "material", other: "materials" } as Noun,
    note: "Short first, then not confirmed.",
  },
  ar: {
    material: "المادة",
    available: "المتاح",
    firstShort: "أول عجز",
    action: "المطلوب",
    materials: "مادة",
    count: { one: "مادة", few: "مواد", many: "مادة", other: "مادة" },
    note: "الناقص أولًا، ثم غير المؤكد.",
  },
};
/** One row per material and one balance per period. The words stand once, in the first period of a run. */
export function AvailabilityMatrix({
  materials,
  periods,
  onExplain,
  words,
  ...rest
}: {
  materials: PlannedMaterial[];
  /** Names of the periods, in order. */ periods: string[];
  /** Opens the sum behind a balance. */ onExplain?: (material: PlannedMaterial, period: number) => void;
  words?: Partial<(typeof W)["en"]>;
} & TableRest<PlannedMaterial>) {
  const w = useWords(W, words),
    { t, format } = useHadi();
  const columns: Column<PlannedMaterial>[] = [
    {
      id: "code",
      header: w.material,
      value: (m) => m.code,
      width: 210,
      pinned: true,
      cell: (m) => <Two top={m.code} sub={`${m.name}${t.comma}${m.unit}`} />,
    },
    { id: "available", header: w.available, value: (m) => m.available, kind: "number", width: 100 },
    {
      id: "first",
      header: w.firstShort,
      value: (m) => periods[m.balances.findIndex((b) => balanceState(b) === "short")] ?? null,
      width: 110,
    },
    {
      id: "action",
      header: w.action,
      value: (m) => m.action?.label,
      width: 140,
      cell: (m) => (m.action ? <Badge tone={m.action.tone}>{m.action.label}</Badge> : ""),
    },
    ...periods.map((p, i): Column<PlannedMaterial> => ({
      id: `p${i}`,
      header: p,
      kind: "number",
      width: 108,
      filterable: false,
      value: (m) => m.balances[i]?.value,
      cell: (m) => (
        <BalanceCell
          balance={m.balances[i]}
          before={m.balances[i - 1]}
          onOpen={onExplain && (() => onExplain(m, i))}
          label={`${m.code}${t.comma}${p}: ${format.number(m.balances[i]?.value)}`}
        />
      ),
    })),
  ];
  return (
    <DataTable
      label={w.material}
      noun={w.count}
      note={w.note}
      {...rest}
      columns={columns}
      rows={[...materials].sort((a, b) => urgency(a) - urgency(b) || (b.orders ?? 0) - (a.orders ?? 0))}
      rowKey={(m) => `${m.code}|${m.unit}`}
      loading={rest.loading}
      empty={rest.empty ?? <Empty title={t.nothing} />}
    />
  );
}
/** A balance with its state in words. Never shows an unconfirmed balance as a plain number. */
export function BalanceCell({
  balance,
  before,
  onOpen,
  label,
}: {
  balance?: Balance;
  before?: Balance;
  onOpen?: () => void;
  label?: string;
}) {
  const { t, format } = useHadi(),
    s = balanceState(balance),
    first = balanceState(before) !== s || !before;
  const face = <bdi dir="ltr">{format.number(balance?.value)}</bdi>;
  return (
    <span className="hd-balance" data-state={s} data-first={first || undefined}>
      {onOpen && s !== "unknown" ? (
        <button type="button" className="hd-balance-open" aria-label={label} onClick={onOpen}>
          {face}
        </button>
      ) : (
        face
      )}
      {first && (s === "short" || s === "unconfirmed") && <small>{s === "short" ? t.short : t.notConfirmed}</small>}
    </span>
  );
}

export interface Shortage {
  code: string;
  name: string;
  unit: string;
  short: number;
  needBy: string;
  orders: number;
  action: Action;
  supplier?: string;
}
const S = {
  en: {
    material: "Material",
    short: "Short",
    needBy: "Needed by",
    orders: "Orders held",
    action: "Action",
    supplier: "Supplier",
    noun: "shortages",
    count: { one: "shortage", other: "shortages" } as Noun,
  },
  ar: {
    material: "المادة",
    short: "العجز",
    needBy: "مطلوب قبل",
    orders: "أوامر متوقفة",
    action: "المطلوب",
    supplier: "المورد",
    noun: "عجز",
    count: { one: "حالة عجز", few: "حالات عجز", many: "حالة عجز", other: "حالة عجز" },
  },
};
/** What is short, when it is needed, how many orders wait, and what to do. */
export function ShortageTable({
  shortages,
  words,
  ...rest
}: { shortages: Shortage[]; words?: Partial<(typeof S)["en"]> } & TableRest<Shortage>) {
  const w = useWords(S, words),
    { format } = useHadi();
  return (
    <DataTable
      label={w.noun}
      noun={w.count}
      {...rest}
      rows={shortages}
      rowKey={(s) => `${s.code}|${s.unit}`}
      columns={[
        {
          id: "code",
          header: w.material,
          value: (s) => s.code,
          width: 220,
          pinned: true,
          cell: (s) => <Two top={s.code} sub={s.name} />,
        },
        {
          id: "short",
          header: w.short,
          value: (s) => s.short,
          kind: "number",
          width: 130,
          cell: (s) => (
            <span className="hd-balance" data-state="short">
              {format.number(s.short)} <small className="hd-inline">{s.unit}</small>
            </span>
          ),
        },
        { id: "need", header: w.needBy, value: (s) => s.needBy, kind: "date", width: 130 },
        { id: "orders", header: w.orders, value: (s) => s.orders, kind: "number", width: 120 },
        {
          id: "action",
          header: w.action,
          value: (s) => s.action.label,
          width: 140,
          cell: (s) => <Badge tone={s.action.tone}>{s.action.label}</Badge>,
        },
        { id: "supplier", header: w.supplier, value: (s) => s.supplier, width: 170 },
      ]}
    />
  );
}

const C = {
  en: {
    lasts: (d: string) => `lasts ${d} days`,
    lead: (d: string) => `new stock takes ${d} days`,
    below: "Order now",
    fine: "Enough",
  },
  ar: {
    lasts: (d: string) => `يكفي ${d} يومًا`,
    lead: (d: string) => `التوريد يحتاج ${d} يومًا`,
    below: "اطلب الآن",
    fine: "كافٍ",
  },
};
/** Days the stock lasts against the days a new delivery takes. */
export function Coverage({ days, leadDays, label }: { days: number; leadDays: number; label: string }) {
  const w = useWords(C),
    { format, t } = useHadi(),
    top = Math.max(days, leadDays, 1) * 1.1,
    low = days < leadDays;
  return (
    <div className="hd-coverage">
      <div className="hd-row">
        <b>{label}</b>
        <Status tone={low ? "danger" : "success"}>{low ? w.below : w.fine}</Status>
      </div>
      <div
        className="hd-coverage-bar"
        role="img"
        aria-label={`${label}: ${w.lasts(format.number(days))}${t.comma}${w.lead(format.number(leadDays))}`}
      >
        <i data-tone={low ? "danger" : "success"} style={{ inlineSize: `${(days / top) * 100}%` }} />
        <em style={{ insetInlineStart: `${(leadDays / top) * 100}%` }} />
      </div>
      <div className="hd-note">
        {w.lasts(format.number(days))}
        {t.comma}
        {w.lead(format.number(leadDays))}
      </div>
    </div>
  );
}

export interface Allocation {
  order: string;
  need: number;
  start: string;
  stock: number;
  incoming: number;
  unconfirmed?: number;
}
const A = {
  en: { stock: "from stock", incoming: "from deliveries", unconfirmed: "not confirmed", short: "short" },
  ar: { stock: "من المخزون", incoming: "من التوريدات", unconfirmed: "غير مؤكد", short: "ناقص" },
};
/** Which supply goes to which order, in the order it is given out. */
export function AllocationList({
  lines,
  unit,
  label,
  onOpen,
}: {
  lines: Allocation[];
  unit: string;
  label: string;
  onOpen?: (order: string) => void;
}) {
  const w = useWords(A),
    { format } = useHadi();
  return (
    <ol className="hd-lines" aria-label={label}>
      {lines.map((l) => {
        const short = Math.max(0, l.need - l.stock - l.incoming - (l.unconfirmed ?? 0));
        const parts: Part[] = [
          { value: l.stock, label: w.stock, tone: "success" as const },
          { value: l.incoming, label: w.incoming, tone: "info" as const },
          { value: l.unconfirmed ?? 0, label: w.unconfirmed, tone: "warning" as const },
          { value: short, label: w.short, tone: "danger" as const },
        ].filter((p) => p.value > 0);
        return (
          <li key={l.order}>
            <div className="hd-row">
              {onOpen ? (
                <button type="button" className="hd-link" onClick={() => onOpen(l.order)}>
                  {l.order}
                </button>
              ) : (
                <b>{l.order}</b>
              )}
              <span className="hd-muted">{format.date(l.start)}</span>
              <span className="hd-end">
                {format.number(l.need)} {unit}
              </span>
            </div>
            <Parts parts={parts} label={l.order} />
          </li>
        );
      })}
    </ol>
  );
}

export interface Delivery {
  id: string;
  title: string;
  date: string;
  quantity: number;
  unit: string;
  supplier?: string;
  confirmed: boolean;
  received?: boolean;
}
const D = {
  en: { late: "Late, no new date", soon: "Confirmed", ask: "Not confirmed", in: "Received" },
  ar: { late: "متأخر بلا موعد جديد", soon: "مؤكد", ask: "غير مؤكد", in: "تم الاستلام" },
};
/** Deliveries by date, the late ones first. */
export function DeliveryTimeline({
  deliveries,
  today = isoDay(new Date()),
  label,
  action,
}: {
  deliveries: Delivery[];
  today?: string;
  label: string;
  action?: (d: Delivery) => ReactNode;
}) {
  const w = useWords(D),
    { format, t } = useHadi();
  if (!deliveries.length) return <Empty />;
  return (
    <ol className="hd-timeline" aria-label={label}>
      {[...deliveries]
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((d) => {
          const late = !d.received && d.date < today,
            tone: Tone = d.received ? "success" : late ? "danger" : d.confirmed ? "info" : "warning";
          return (
            <li key={d.id} data-tone={tone}>
              <time dateTime={d.date}>{format.dateShort(d.date)}</time>
              <div className="hd-grow">
                <b>{d.title}</b>{" "}
                <span className="hd-muted">
                  {format.number(d.quantity)} {d.unit}
                  {d.supplier && `${t.comma}${d.supplier}`}
                </span>
                <div>
                  <Status tone={tone}>
                    {d.received ? w.in : late ? `${t.late(daysBetween(d.date, today))}` : d.confirmed ? w.soon : w.ask}
                  </Status>
                </div>
              </div>
              {action?.(d)}
            </li>
          );
        })}
    </ol>
  );
}
/** The few shortages that hold the most orders, each with its next step. */
export function CriticalShortages({
  shortages,
  limit = 5,
  onOpen,
  label,
}: {
  shortages: Shortage[];
  limit?: number;
  onOpen?: (s: Shortage) => void;
  label: string;
}) {
  const w = useWords(S),
    { format } = useHadi();
  return (
    <ol className="hd-lines" aria-label={label}>
      {[...shortages]
        .sort((a, b) => b.orders - a.orders || a.needBy.localeCompare(b.needBy))
        .slice(0, limit)
        .map((s) => (
          <li key={s.code} className="hd-row">
            <span className="hd-grow">
              {onOpen ? (
                <button type="button" className="hd-link" onClick={() => onOpen(s)}>
                  {s.code}
                </button>
              ) : (
                <b>{s.code}</b>
              )}
              <small className="hd-note hd-blocky">{s.name}</small>
            </span>
            <span>
              <b>{format.number(s.orders)}</b> <span className="hd-muted">{w.orders}</span>
            </span>
            <Badge tone={s.action.tone}>{s.action.label}</Badge>
          </li>
        ))}
    </ol>
  );
}
