import type { ReactNode } from "react";
import { Badge, Progress, Status } from "../core/show";
import { DataTable } from "../core/table";
import { type Tone, useHadi } from "../foundation/provider";
import { daysBetween, isoDay, type Noun } from "../foundation/format";
import { type Delivery, DeliveryTimeline } from "./materials";
import { type TableRest, Two, useWords } from "./shared";

export type PurchaseState = "draft" | "approval" | "sent" | "confirmed" | "partly" | "received" | "cancelled";
const PT: Record<PurchaseState, Tone> = {
  draft: "neutral",
  approval: "warning",
  sent: "info",
  confirmed: "info",
  partly: "warning",
  received: "success",
  cancelled: "neutral",
};
const W = {
  en: {
    draft: "Draft",
    approval: "Waiting for approval",
    sent: "Sent",
    confirmed: "Confirmed",
    partly: "Partly received",
    received: "Received",
    cancelled: "Cancelled",
    order: "Purchase order",
    supplier: "Supplier",
    state: "State",
    in: "Received",
    due: "Expected",
    noun: "purchase orders",
    count: { one: "purchase order", other: "purchase orders" } as Noun,
  },
  ar: {
    draft: "مسودة",
    approval: "بانتظار الموافقة",
    sent: "تم الإرسال",
    confirmed: "مؤكد",
    partly: "استلام جزئي",
    received: "تم الاستلام",
    cancelled: "ملغي",
    order: "أمر الشراء",
    supplier: "المورد",
    state: "الحالة",
    in: "المستلم",
    due: "المتوقع",
    noun: "أمر شراء",
    count: { one: "أمر شراء", few: "أوامر شراء", many: "أمر شراء", other: "أمر شراء" },
  },
};
export function PurchaseStatus({ state }: { state: PurchaseState }) {
  const w = useWords(W);
  return <Status tone={PT[state]}>{w[state]}</Status>;
}
export interface PurchaseOrder {
  id: string;
  supplier: string;
  state: PurchaseState;
  due: string;
  lines: number;
  linesReceived: number;
  subject?: string;
}
/** Purchase orders with what has arrived and how late the rest is. */
export function PurchaseOrders({
  orders,
  today = isoDay(new Date()),
  ...rest
}: { orders: PurchaseOrder[]; today?: string } & TableRest<PurchaseOrder>) {
  const w = useWords(W),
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
          width: 190,
          pinned: true,
          cell: (o) => <Two top={o.id} sub={o.subject} />,
        },
        { id: "supplier", header: w.supplier, value: (o) => o.supplier, width: 180 },
        {
          id: "state",
          header: w.state,
          value: (o) => w[o.state],
          width: 180,
          cell: (o) => <PurchaseStatus state={o.state} />,
        },
        {
          id: "in",
          header: w.in,
          value: (o) => (o.lines ? o.linesReceived / o.lines : 0),
          width: 140,
          filterable: false,
          cell: (o) => <Progress value={o.linesReceived} of={o.lines} label={o.id} />,
        },
        {
          id: "due",
          header: w.due,
          value: (o) => o.due,
          kind: "date",
          width: 150,
          cell: (o) => {
            const n = daysBetween(o.due, today);
            return n > 0 && !["received", "cancelled", "draft"].includes(o.state) ? (
              <span data-tone="danger">{t.late(n)}</span>
            ) : (
              format.date(o.due)
            );
          },
        },
      ]}
    />
  );
}

export interface Supplier {
  id: string;
  name: string;
  onTime: number | null;
  quality: number | null;
  orders: number;
  /** Average days late of the late ones. */ daysLate?: number;
}
const SW = {
  en: {
    supplier: "Supplier",
    onTime: "On time",
    quality: "Accepted",
    orders: "Orders",
    late: "Days late",
    few: "few orders",
    noun: "suppliers",
    count: { one: "supplier", other: "suppliers" } as Noun,
  },
  ar: {
    supplier: "المورد",
    onTime: "في الموعد",
    quality: "المقبول",
    orders: "الأوامر",
    late: "أيام التأخير",
    few: "أوامر قليلة",
    noun: "مورد",
    count: { one: "مورد", few: "موردين", many: "موردًا", other: "مورد" },
  },
};
/** Suppliers by delivery and quality. A share worked out from few orders says so. */
export function SupplierPerformance({
  suppliers,
  target = 0.9,
  enough = 5,
  ...rest
}: {
  suppliers: Supplier[];
  target?: number;
  /** Orders below which a share is not trusted. */ enough?: number;
} & TableRest<Supplier>) {
  const w = useWords(SW),
    { format } = useHadi(),
    share = (v: number | null, s: Supplier) => (
      <Two
        top={
          <span data-tone={v !== null && v < target && s.orders >= enough ? "warning" : undefined}>
            {format.percent(v)}
          </span>
        }
        sub={s.orders < enough ? w.few : undefined}
      />
    );
  return (
    <DataTable
      label={w.noun}
      noun={w.count}
      {...rest}
      rows={suppliers}
      rowKey={(s) => s.id}
      columns={[
        { id: "name", header: w.supplier, value: (s) => s.name, width: 200, pinned: true },
        {
          id: "onTime",
          header: w.onTime,
          value: (s) => s.onTime,
          kind: "number",
          filterable: false,
          cell: (s) => share(s.onTime, s),
        },
        {
          id: "quality",
          header: w.quality,
          value: (s) => s.quality,
          kind: "number",
          filterable: false,
          cell: (s) => share(s.quality, s),
        },
        { id: "late", header: w.late, value: (s) => s.daysLate, kind: "number" },
        { id: "orders", header: w.orders, value: (s) => s.orders, kind: "number" },
      ]}
    />
  );
}

export interface Stock {
  code: string;
  name: string;
  unit: string;
  onHand: number | null;
  onHold?: number;
  reserved?: number;
  minimum?: number;
  place?: string;
}
const TW = {
  en: {
    item: "Item",
    hand: "On hand",
    hold: "On hold",
    reserved: "Reserved",
    free: "Available",
    place: "Place",
    state: "State",
    none: "None left",
    low: "Below minimum",
    fine: "Enough",
    unknown: "No count",
    noun: "items",
    count: { one: "item", other: "items" } as Noun,
  },
  ar: {
    item: "الصنف",
    hand: "الموجود",
    hold: "محجوز للفحص",
    reserved: "محجوز",
    free: "المتاح",
    place: "المكان",
    state: "الحالة",
    none: "نفد",
    low: "تحت الحد الأدنى",
    fine: "كافٍ",
    unknown: "بلا جرد",
    noun: "صنف",
    count: { one: "صنف", few: "أصناف", many: "صنفًا", other: "صنف" },
  },
};
/** On hand less what is on hold and reserved. Null stays unknown, never 0. */
export const available = (s: Stock) => (s.onHand === null ? null : s.onHand - (s.onHold ?? 0) - (s.reserved ?? 0));
/** Stock with what is really available and its state in words. */
export function StockAvailability({ stock, ...rest }: { stock: Stock[] } & TableRest<Stock>) {
  const w = useWords(TW),
    { t } = useHadi(),
    state = (s: Stock): [Tone, string] => {
      const n = available(s);
      return n === null
        ? ["unknown", w.unknown]
        : n <= 0
          ? ["danger", w.none]
          : s.minimum !== undefined && n < s.minimum
            ? ["warning", w.low]
            : ["success", w.fine];
    };
  return (
    <DataTable
      label={w.noun}
      noun={w.count}
      {...rest}
      rows={stock}
      rowKey={(s) => `${s.code}|${s.unit}|${s.place ?? ""}`}
      columns={[
        {
          id: "code",
          header: w.item,
          value: (s) => s.code,
          width: 210,
          pinned: true,
          cell: (s) => <Two top={s.code} sub={`${s.name}${t.comma}${s.unit}`} />,
        },
        { id: "free", header: w.free, value: available, kind: "number" },
        {
          id: "state",
          header: w.state,
          value: (s) => state(s)[1],
          width: 160,
          cell: (s) => <Status tone={state(s)[0]}>{state(s)[1]}</Status>,
        },
        { id: "hand", header: w.hand, value: (s) => s.onHand, kind: "number" },
        { id: "hold", header: w.hold, value: (s) => s.onHold ?? 0, kind: "number", width: 130 },
        { id: "reserved", header: w.reserved, value: (s) => s.reserved ?? 0, kind: "number" },
        { id: "place", header: w.place, value: (s) => s.place, width: 120 },
      ]}
    />
  );
}
/** Deliveries on their way, by date. */
export function IncomingMaterials(p: {
  deliveries: Delivery[];
  today?: string;
  label: string;
  action?: (d: Delivery) => ReactNode;
}) {
  return <DeliveryTimeline {...p} />;
}
export interface Reorder {
  code: string;
  name: string;
  unit: string;
  available: number;
  minimum: number;
  suggest: number;
  needBy?: string;
}
const RW = {
  en: { have: "have", min: "minimum", order: "Order" },
  ar: { have: "المتاح", min: "الحد الأدنى", order: "اطلب" },
};
/** What fell below its minimum, with the quantity the application suggests. */
export function ReorderList({
  items,
  action,
  label,
}: {
  items: Reorder[];
  action?: (r: Reorder) => ReactNode;
  label: string;
}) {
  const w = useWords(RW),
    { format } = useHadi();
  return (
    <ul className="hd-lines" aria-label={label}>
      {[...items]
        .sort((a, b) => a.available / (a.minimum || 1) - b.available / (b.minimum || 1))
        .map((r) => (
          <li key={r.code} className="hd-row">
            <span className="hd-grow">
              <b>{r.code}</b>
              <small className="hd-note hd-blocky">{r.name}</small>
            </span>
            <span>
              <span data-tone={r.available <= 0 ? "danger" : "warning"}>
                {w.have} {format.number(r.available)}
              </span>{" "}
              <span className="hd-muted">
                {w.min} {format.number(r.minimum)}
              </span>
            </span>
            <Badge tone="info">
              {w.order} {format.number(r.suggest)} {r.unit}
            </Badge>
            {action?.(r)}
          </li>
        ))}
    </ul>
  );
}
export type { Delivery };
