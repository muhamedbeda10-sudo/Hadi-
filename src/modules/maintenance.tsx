import type { ReactNode } from "react";
import { Badge, Empty, Status } from "../core/show";
import { DataTable } from "../core/table";
import { type Tone, useHadi } from "../foundation/provider";
import { daysBetween, isoDay, type Noun } from "../foundation/format";
import { type TableRest, Two, useWords } from "./shared";

export type MachineState = "running" | "idle" | "service" | "down";
export interface Machine {
  id: string;
  name: string;
  state: MachineState;
  since?: string;
  reason?: string;
  /** 0 to 1 over the period the application chose. */ availability?: number;
}
const MT: Record<MachineState, Tone> = { running: "success", idle: "neutral", service: "info", down: "danger" };
const W = {
  en: { running: "Running", idle: "Idle", service: "In service", down: "Down", since: "since", up: "available" },
  ar: { running: "تعمل", idle: "بلا عمل", service: "تحت الصيانة", down: "معطلة", since: "منذ", up: "متاحة" },
};
/** Machines by state, the stopped ones first with the reason. */
export function MachineBoard({
  machines,
  onOpen,
  label,
}: {
  machines: Machine[];
  onOpen?: (m: Machine) => void;
  label: string;
}) {
  const w = useWords(W),
    { format, t } = useHadi(),
    rank = { down: 0, service: 1, idle: 2, running: 3 };
  return (
    <ul className="hd-centers" aria-label={label}>
      {[...machines]
        .sort((a, b) => rank[a.state] - rank[b.state])
        .map((m) => (
          <li key={m.id} className="hd-block" data-tone={MT[m.state]}>
            <div className="hd-row">
              {onOpen ? (
                <button type="button" className="hd-link hd-grow" onClick={() => onOpen(m)}>
                  {m.name}
                </button>
              ) : (
                <b className="hd-grow">{m.name}</b>
              )}
              <Status tone={MT[m.state]}>{w[m.state]}</Status>
            </div>
            {m.reason && <div>{m.reason}</div>}
            <div className="hd-note">
              {m.since && `${w.since} ${format.time(m.since)}`}
              {m.since && m.availability !== undefined && t.comma}
              {m.availability !== undefined && `${format.percent(m.availability)} ${w.up}`}
            </div>
          </li>
        ))}
    </ul>
  );
}

export interface Stop {
  id: string;
  machine: string;
  reason: string;
  minutes: number;
  planned?: boolean;
}
const DW = { en: { min: "min", planned: "planned" }, ar: { min: "دقيقة", planned: "مخطط" } };
/** Where the lost minutes went, by reason or machine, the longest first. */
export function Downtime({
  stops,
  by = "reason",
  label,
  onOpen,
}: {
  stops: Stop[];
  by?: "reason" | "machine";
  label: string;
  onOpen?: (name: string) => void;
}) {
  const w = useWords(DW),
    { format } = useHadi(),
    sums = [
      ...stops.reduce((m, s) => {
        const k = s[by],
          v = m.get(k) ?? { n: 0, planned: true };
        m.set(k, { n: v.n + s.minutes, planned: v.planned && !!s.planned });
        return m;
      }, new Map<string, { n: number; planned: boolean }>()),
    ].sort((a, b) => b[1].n - a[1].n),
    top = sums[0]?.[1].n || 1;
  if (!sums.length) return <Empty />;
  return (
    <ol className="hd-pareto" aria-label={label}>
      {sums.map(([name, v]) => (
        <li key={name}>
          <div className="hd-row">
            {onOpen ? (
              <button type="button" className="hd-link" onClick={() => onOpen(name)}>
                {name}
              </button>
            ) : (
              <b>{name}</b>
            )}
            {v.planned && <Badge>{w.planned}</Badge>}
            <span className="hd-end">
              <b>{format.number(v.n)}</b> {w.min}
            </span>
          </div>
          <div className="hd-track" aria-hidden>
            <i data-tone={v.planned ? "neutral" : "danger"} style={{ inlineSize: `${(v.n / top) * 100}%` }} />
          </div>
        </li>
      ))}
    </ol>
  );
}

export interface Service {
  id: string;
  machine: string;
  task: string;
  due: string;
  hours?: number;
  done?: boolean;
}
const SW = {
  en: { late: "Overdue", soon: "This week", later: "Later", done: "Done", h: "h" },
  ar: { late: "فات موعدها", soon: "هذا الأسبوع", later: "لاحقًا", done: "تمت", h: "ساعة" },
};
/** Planned service in four groups: overdue, this week, later, done. */
export function MaintenanceSchedule({
  services,
  today = isoDay(new Date()),
  action,
}: {
  services: Service[];
  today?: string;
  action?: (s: Service) => ReactNode;
}) {
  const w = useWords(SW),
    { format, t } = useHadi(),
    of = (s: Service) => (s.done ? "done" : s.due < today ? "late" : daysBetween(today, s.due) <= 7 ? "soon" : "later");
  return (
    <div className="hd-schedule">
      {(["late", "soon", "later", "done"] as const).map((g) => {
        const own = services.filter((s) => of(s) === g).sort((a, b) => a.due.localeCompare(b.due));
        return (
          own.length > 0 && (
            <section key={g} aria-label={w[g]}>
              <h3 data-tone={g === "late" ? "danger" : undefined}>
                {w[g]} <span className="hd-muted">{format.number(own.length)}</span>
              </h3>
              <ul className="hd-lines">
                {own.map((s) => (
                  <li key={s.id} className="hd-row">
                    <span className="hd-grow">
                      <b>{s.machine}</b>
                      <small className="hd-note hd-blocky">
                        {s.task}
                        {s.hours !== undefined && `${t.comma}${format.number(s.hours)} ${w.h}`}
                      </small>
                    </span>
                    <span data-tone={g === "late" ? "danger" : undefined}>
                      {g === "late" ? t.late(daysBetween(s.due, today)) : format.dateShort(s.due)}
                    </span>
                    {action?.(s)}
                  </li>
                ))}
              </ul>
            </section>
          )
        );
      })}
    </div>
  );
}

export type Priority = "low" | "normal" | "high" | "urgent";
export interface WorkOrder {
  id: string;
  machine: string;
  title: string;
  priority: Priority;
  state: "open" | "assigned" | "working" | "waiting" | "done";
  person?: string;
  opened: string;
  due?: string;
}
const OW = {
  en: {
    id: "Work order",
    machine: "Machine",
    priority: "Priority",
    state: "State",
    person: "Given to",
    opened: "Opened",
    due: "Due",
    low: "Low",
    normal: "Normal",
    high: "High",
    urgent: "Urgent",
    open: "Open",
    assigned: "Assigned",
    working: "Working",
    waiting: "Waiting for a part",
    done: "Done",
    noun: "work orders",
    count: { one: "work order", other: "work orders" } as Noun,
  },
  ar: {
    id: "أمر الصيانة",
    machine: "الماكينة",
    priority: "الأولوية",
    state: "الحالة",
    person: "المسؤول",
    opened: "تاريخ الفتح",
    due: "الموعد",
    low: "منخفضة",
    normal: "عادية",
    high: "عالية",
    urgent: "عاجلة",
    open: "مفتوح",
    assigned: "تم التكليف",
    working: "جاري العمل",
    waiting: "بانتظار قطعة",
    done: "انتهى",
    noun: "أمر صيانة",
    count: { one: "أمر صيانة", few: "أوامر صيانة", many: "أمر صيانة", other: "أمر صيانة" },
  },
};
/** Maintenance work orders. */
export function WorkOrders({ orders, ...rest }: { orders: WorkOrder[] } & TableRest<WorkOrder>) {
  const w = useWords(OW),
    pt: Record<Priority, Tone> = { low: "neutral", normal: "neutral", high: "warning", urgent: "danger" },
    st = { open: "neutral", assigned: "info", working: "info", waiting: "warning", done: "success" } as const;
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
          header: w.id,
          value: (o) => o.id,
          width: 220,
          pinned: true,
          cell: (o) => <Two top={o.id} sub={o.title} />,
        },
        { id: "machine", header: w.machine, value: (o) => o.machine },
        {
          id: "priority",
          header: w.priority,
          value: (o) => w[o.priority],
          width: 110,
          cell: (o) => <Badge tone={pt[o.priority]}>{w[o.priority]}</Badge>,
        },
        {
          id: "state",
          header: w.state,
          value: (o) => w[o.state],
          width: 170,
          cell: (o) => <Status tone={st[o.state]}>{w[o.state]}</Status>,
        },
        { id: "person", header: w.person, value: (o) => o.person },
        { id: "opened", header: w.opened, value: (o) => o.opened, kind: "date", width: 130 },
        { id: "due", header: w.due, value: (o) => o.due, kind: "date", width: 130 },
      ]}
    />
  );
}
