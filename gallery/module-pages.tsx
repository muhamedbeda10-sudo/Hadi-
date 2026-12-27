import { useState } from "react";
import * as H from "../src";
import * as M from "../src/modules/materials";
import * as Mt from "../src/modules/maintenance";
import * as N from "../src/modules/nesting";
import * as P from "../src/modules/production";
import * as Pr from "../src/modules/procurement";
import * as Q from "../src/modules/quality";
import * as S from "../src/modules/scheduling";
import * as D from "./data";
import type { L } from "./data";
import type { Leaf } from "./core-pages";
/** Orders with one small bar for each part: held, not begun, more than asked for, not known, and parts an order does not have. */
function PartOrders({ l }: { l: L }) {
  const parts: [string, string][] = [
    [l("Cover", "الغطاء"), l("Cv", "غط")],
    [l("Frame", "الإطار"), l("Fr", "إط")],
    [l("Base", "القاعدة"), l("Bs", "قا")],
    [l("Side panel", "اللوح الجانبي"), l("Sp", "لو")],
    [l("Door", "الباب"), l("Dr", "با")],
    [l("Hinge", "المفصلة"), l("Hn", "مف")],
    [l("Handle", "المقبض"), l("Hd", "مق")],
  ];
  // False: the order has no such part. Null: nobody has counted yet.
  type Row = { id: string; qty: number; done: (number | null | false)[]; held?: number };
  const list: Row[] = [
    { id: "WO-5101", qty: 40, done: [40, 31, 12, 40, 0, false, false], held: 1 },
    { id: "WO-5102", qty: 24, done: [24, 24, 24, 24, 24, 24, 24] },
    { id: "WO-5103", qty: 60, done: [66, 60, 59, 1, false, 30, null] },
    { id: "WO-5104", qty: 15, done: [0, 0, false, 0, 0, 0, 0] },
    { id: "WO-5105", qty: 0, done: [0, 0, 0, 0, 0, 0, 0] },
    { id: "WO-5106", qty: 1200, done: [1150, false, 800, false, 0, 1200, 640], held: 4 },
  ];
  return (
    <H.DataTable
      label={l("Orders by part", "الأوامر بالأجزاء")}
      noun={l("orders", "أمر")}
      rows={list}
      rowKey={(r) => r.id}
      phone="cards"
      columns={[
        { id: "id", header: l("Order", "الأمر"), value: (r) => r.id, width: 130, pinned: true },
        { id: "qty", header: l("Quantity", "الكمية"), value: (r) => r.qty, kind: "number", width: 100 },
        {
          id: "parts",
          header: l("Parts", "الأجزاء"),
          // What it sorts and filters by, and what a file gets: the part that holds the order.
          value: (r) => (r.held === undefined ? "" : parts[r.held]![0]),
          width: 210,
          cell: (r) => (
            <P.PartBars
              name={r.id}
              quantity={r.qty}
              heldAt={r.held === undefined ? undefined : parts[r.held]![0]}
              parts={parts.map(([name, short], i) => {
                const done = r.done[i];
                return done === false ? { name, short, applies: false } : { name, short, done };
              })}
            />
          ),
        },
      ]}
    />
  );
}
const noop = () => {};
export function Plan({ l, readOnly }: { l: L; readOnly?: boolean }) {
  const [tasks, set] = useState<S.Task[]>(() => startTasks(l)),
    res = resources(l);
  return readOnly ? (
    <S.ProductionTimeline
      label={l("Orders", "الأوامر")}
      resources={res}
      tasks={tasks}
      from="2026-12-20"
      days={28}
      today={D.TODAY}
    />
  ) : (
    <S.WorkCenterSchedule
      label={l("Work centers", "مراكز العمل")}
      resources={res}
      tasks={tasks}
      loads={loads(l)}
      from="2026-12-20"
      days={28}
      today={D.TODAY}
      onMove={(m) => set((all) => all.map((t) => (t.id === m.id ? { ...t, ...m } : t)))}
    />
  );
}
export const resources = (l: L): S.Resource[] => [
  { id: "l1", name: l("Laser 1", "ليزر 1") },
  { id: "pb", name: l("Press brake", "ثناية") },
  { id: "w2", name: l("Welding cell 2", "خلية لحام 2") },
  { id: "pt", name: l("Paint line", "خط الدهان") },
];
export const loads = (l: L): S.Load[] => [
  { id: "l1", name: l("Laser 1", "ليزر 1"), used: 38, available: 45 },
  { id: "pb", name: l("Press brake", "ثناية"), used: 43, available: 45 },
  { id: "w2", name: l("Welding cell 2", "خلية لحام 2"), used: 58, available: 45 },
  { id: "pt", name: l("Paint line", "خط الدهان"), used: 20, available: 40 },
];
export const startTasks = (l: L): S.Task[] => [
  { id: "1", resource: "l1", label: "WO-1061", start: "2026-12-21", end: "2026-12-24", tone: "info", progress: 0.6 },
  { id: "2", resource: "l1", label: "WO-1070", start: "2026-12-26", end: "2026-12-30", tone: "neutral" },
  {
    id: "3",
    resource: "pb",
    label: "WO-1057",
    start: "2026-12-22",
    end: "2026-12-29",
    tone: "warning",
    due: "2026-12-27",
  },
  {
    id: "4",
    resource: "w2",
    label: "WO-1042",
    start: "2026-12-20",
    end: "2026-12-24",
    tone: "danger",
    due: "2026-12-22",
    progress: 0.9,
  },
  { id: "5", resource: "w2", label: "WO-1061", start: "2026-12-23", end: "2027-01-02", tone: "info" },
  {
    id: "6",
    resource: "pt",
    label: l("Closed for cleaning", "مغلق للتنظيف"),
    start: "2027-01-03",
    end: "2027-01-06",
    locked: true,
  },
  { id: "7", resource: "pt", label: "WO-1066", start: "2026-12-20", end: "2026-12-21", tone: "success", progress: 1 },
];
export const sheet = (l: L): N.Sheet => {
  const s = l("Side", "جنب"),
    b = l("Base", "قاعدة"),
    d = l("Door", "باب"),
    r = l("Rib", "دعامة");
  return {
    id: "S-01",
    width: 3000,
    height: 1500,
    material: l("Steel 3 mm", "صلب 3 مم"),
    quantity: 4,
    parts: [
      { id: "1", name: s, x: 10, y: 10, width: 1200, height: 700, order: "WO-1042" },
      { id: "2", name: s, x: 10, y: 720, width: 1200, height: 700, order: "WO-1042" },
      { id: "3", name: b, x: 1220, y: 10, width: 800, height: 800, order: "WO-1057" },
      { id: "4", name: d, x: 2030, y: 10, width: 560, height: 1300, order: "WO-1057" },
      { id: "5", name: r, x: 1220, y: 820, width: 780, height: 190, order: "WO-1061" },
      { id: "6", name: r, x: 1220, y: 1020, width: 780, height: 190, order: "WO-1061" },
      {
        id: "7",
        name: l("Gusset", "مثلث"),
        x: 2600,
        y: 10,
        width: 380,
        height: 380,
        points: [
          [2600, 10],
          [2980, 10],
          [2600, 390],
        ],
        order: "WO-1061",
      },
    ],
  };
};
export const measures = (l: L): Q.Measurement[] => [
  { id: "1", name: l("Length", "الطول"), unit: "mm", nominal: 1200, min: 1198, max: 1202, value: 1200.6 },
  { id: "2", name: l("Width", "العرض"), unit: "mm", nominal: 700, min: 699, max: 701, value: 701.8 },
  { id: "3", name: l("Weld size", "مقاس اللحام"), unit: "mm", nominal: 5, min: 4.5, max: 6, value: 5.2 },
  { id: "4", name: l("Paint thickness", "سمك الدهان"), unit: "µm", nominal: 90, min: 80, max: 120, value: null },
];
export const defects = (l: L) => [
  { name: l("Porosity", "مسامية"), count: 34 },
  { name: l("Wrong size", "مقاس خطأ"), count: 21 },
  { name: l("Scratch", "خدش"), count: 9 },
  { name: l("Missing hole", "ثقب ناقص"), count: 4 },
  { name: l("Other", "أخرى"), count: 3 },
];

export function modulePages(l: L): Leaf[] {
  const group = l("Industry modules", "الموديولات الصناعية");
  const page = (id: string, title: string, ready: Leaf["ready"], items: Leaf["items"]): Leaf => ({
    id,
    title,
    group,
    ready,
    items,
  });
  const res = [
    {
      id: "a",
      name: l("Tonight's run", "تشغيل الليلة"),
      sheets: 14,
      used: 0.862,
      scrapWeight: 214,
      cutMetres: 940,
      minutes: 312,
    },
    {
      id: "b",
      name: l("With remnants", "مع البواقي"),
      sheets: 13,
      used: 0.901,
      scrapWeight: 148,
      cutMetres: 978,
      minutes: 330,
    },
    {
      id: "c",
      name: l("Fastest cut", "أسرع قص"),
      sheets: 15,
      used: 0.811,
      scrapWeight: 302,
      cutMetres: 861,
      minutes: 281,
    },
  ];
  return [
    page("materials", l("Materials", "المواد"), "show", [
      {
        name: "AvailabilityMatrix",
        wide: true,
        node: (
          <div className="g-frame g-tall">
            <M.AvailabilityMatrix fill materials={D.materials(l)} periods={D.periods(l)} onExplain={noop} />
          </div>
        ),
      },
      { name: "ShortageTable", wide: true, node: <M.ShortageTable shortages={D.shortages(l)} /> },
      {
        name: "Coverage",
        node: (
          <div className="hd-cols">
            <M.Coverage label={l("Copper sheet", "لوح نحاس")} days={9} leadDays={21} />
            <M.Coverage label={l("Steel coil", "لفة صلب")} days={34} leadDays={18} />
          </div>
        ),
      },
      {
        name: "AllocationList",
        node: (
          <M.AllocationList
            label={l("Copper sheet by order", "لوح النحاس حسب الأمر")}
            unit={l("kg", "كجم")}
            lines={D.allocations}
            onOpen={noop}
          />
        ),
      },
      {
        name: "DeliveryTimeline, CriticalShortages",
        node: (
          <div className="hd-cols">
            <M.DeliveryTimeline label={l("Deliveries", "التوريدات")} deliveries={D.deliveries(l)} today={D.TODAY} />
            <M.CriticalShortages
              label={l("Hold the most orders", "تعطل أكبر عدد أوامر")}
              shortages={D.shortages(l)}
              onOpen={noop}
            />
          </div>
        ),
      },
    ]),
    page("production", l("Production", "الإنتاج"), "show", [
      {
        name: "ProductionOrders",
        wide: true,
        node: <P.ProductionOrders orders={D.orders(l)} today={D.TODAY} onOpen={noop} />,
      },
      {
        name: "PartBars",
        wide: true,
        note: l(
          "One bar for each part, as high as what is finished of the order. Rest the mouse on it or press it for the whole names.",
          "عمود لكل جزء بارتفاع ما انتهى من الأمر. قف عليه بالماوس أو اضغطه لترى الأسماء كاملة.",
        ),
        node: <PartOrders l={l} />,
      },
      {
        name: "PartGrid",
        wide: true,
        note: l(
          "The parts of one order by the stations they pass. The red cell is the one that holds the order.",
          "أجزاء أمر واحد على المحطات التي تمر بها. الخلية الحمراء هي التي تعطل الأمر.",
        ),
        node: (
          <P.PartGrid
            label={l("Parts of WO-1042", "أجزاء WO-1042")}
            stations={[l("Cutting", "القص"), l("Welding", "اللحام"), l("Paint", "الدهان")]}
            parts={[
              {
                name: l("Frame", "الهيكل"),
                quantity: 40,
                done: { [l("Cutting", "القص")]: 40, [l("Welding", "اللحام")]: 31, [l("Paint", "الدهان")]: 12 },
              },
              {
                name: l("Lid", "الغطاء"),
                quantity: 40,
                done: { [l("Cutting", "القص")]: 9, [l("Paint", "الدهان")]: 0 },
                heldAt: l("Cutting", "القص"),
              },
              {
                name: l("Hinge", "المفصلة"),
                quantity: 80,
                done: { [l("Welding", "اللحام")]: null, [l("Paint", "الدهان")]: 80 },
              },
            ]}
          />
        ),
      },
      {
        name: "WorkCenters",
        node: <P.WorkCenters label={l("Work centers", "مراكز العمل")} centers={D.centers(l)} onOpen={noop} />,
      },
      {
        name: "WipFlow, Bottleneck",
        node: (
          <div className="hd-stack">
            <P.WipFlow
              label={l("Where units wait", "أين تنتظر الوحدات")}
              piles={[
                { station: "cut", label: l("to cut", "تنتظر القص"), count: 42 },
                { station: "weld", label: l("to weld", "تنتظر اللحام"), count: 118 },
                { station: "paint", label: l("to paint", "تنتظر الدهان"), count: 36 },
                { station: "out", label: l("to deliver", "تنتظر التسليم"), count: 13 },
              ]}
              done={{ label: l("delivered", "تم تسليمها"), count: 101 }}
              onOpen={noop}
            />
            <P.Bottleneck
              station={l("Welding", "اللحام")}
              waiting={118}
              reason={l("One of two cells is being set up", "إحدى الخليتين تحت التجهيز")}
              action={<H.Button>{l("Open the schedule", "فتح الجدول الزمني")}</H.Button>}
            />
          </div>
        ),
      },
      {
        name: "PlannedVsActual, ShiftPerformance",
        node: (
          <div className="hd-stack">
            <P.PlannedVsActual
              title={l("Tuesday lost 38 units to one breakdown", "يوم الثلاثاء خسر 38 وحدة بسبب عطل واحد")}
              points={[
                [l("Sun", "الأحد"), 200, 196],
                [l("Mon", "الاثنين"), 200, 204],
                [l("Tue", "الثلاثاء"), 200, 162],
                [l("Wed", "الأربعاء"), 220, 214],
                [l("Thu", "الخميس"), 220, null],
              ].map(([label, planned, actual]) => ({
                label: label as string,
                planned: planned as number,
                actual: actual as number | null,
              }))}
            />
            <P.ShiftPerformance shifts={D.shifts(l)} />
          </div>
        ),
      },
    ]),
    page("scheduling", l("Scheduling", "الجدولة"), "experimental", [
      {
        name: "Gantt, WorkCenterSchedule",
        wide: true,
        note: l("Drag a task, or move it with the arrow keys.", "اسحب المهمة، أو حركها بالأسهم."),
        node: <Plan l={l} />,
      },
      { name: "ProductionTimeline", wide: true, node: <Plan l={l} readOnly /> },
      { name: "Capacity", node: <S.Capacity label={l("Load this week", "حمل هذا الأسبوع")} loads={loads(l)} /> },
      {
        name: "Delay",
        node: (
          <div className="hd-row g-gap">
            <S.Delay due="2026-12-10" end="2026-12-22" onTime={l("On time", "في الموعد")} />
            <S.Delay due="2026-12-24" end="2026-12-22" onTime={l("On time", "في الموعد")} />
          </div>
        ),
      },
    ]),
    page("nesting", l("Nesting and sheet metal", "التعشيق والصاج"), "experimental", [
      { name: "SheetLayout", node: <N.SheetLayout sheet={sheet(l)} onOpen={noop} /> },
      {
        name: "CuttingPattern",
        node: (
          <N.CuttingPattern
            label={l("Bars", "الأعواد")}
            bars={[
              {
                id: "B-01",
                length: 6000,
                quantity: 3,
                cuts: [
                  { name: l("Post", "قائم"), length: 2400 },
                  { name: l("Post", "قائم"), length: 2400 },
                  { name: l("Beam", "عارضة"), length: 1100 },
                ],
              },
              {
                id: "B-02",
                length: 6000,
                cuts: [
                  { name: l("Beam", "عارضة"), length: 1100 },
                  { name: l("Beam", "عارضة"), length: 1100 },
                  { name: l("Post", "قائم"), length: 2400 },
                ],
              },
            ]}
          />
        ),
      },
      { name: "NestFigures", node: <N.NestFigures result={res[1]!} onScrap={noop} /> },
      {
        name: "NestCompare",
        wide: true,
        node: <N.NestCompare results={res} onChoose={() => <H.Button>{l("Use this", "استخدمها")}</H.Button>} />,
      },
    ]),
    page("quality", l("Quality", "الجودة"), "experimental", [
      {
        name: "QualityFigures",
        node: (
          <Q.QualityFigures
            label={l("This month", "هذا الشهر")}
            firstPass={0.934}
            defectRate={0.021}
            openNcrs={6}
            inspected={1240}
            target={0.95}
            onOpen={noop}
          />
        ),
      },
      {
        name: "InspectionStatus, SeverityBadge",
        node: (
          <div className="hd-stack">
            <div className="hd-row g-gap">
              {(["waiting", "open", "passed", "conditional", "failed"] as const).map((s) => (
                <Q.InspectionStatus key={s} state={s} />
              ))}
            </div>
            <div className="hd-row">
              {(["minor", "major", "critical"] as const).map((s) => (
                <Q.SeverityBadge key={s} severity={s} />
              ))}
            </div>
          </div>
        ),
      },
      { name: "InspectionResults", wide: true, node: <Q.InspectionResults measurements={measures(l)} /> },
      { name: "NcrStatus", node: <Q.NcrStatus label={l("Report NCR-118", "تقرير NCR-118")} step="cause" late /> },
      {
        name: "DefectPareto, DefectPhotos",
        node: (
          <div className="hd-cols">
            <Q.DefectPareto label={l("Defects", "العيوب")} defects={defects(l)} onOpen={noop} />
            <Q.DefectPhotos label={l("Evidence", "الأدلة")} photos={D.photos(l)} />
          </div>
        ),
      },
    ]),
    page("maintenance", l("Maintenance", "الصيانة"), "experimental", [
      {
        name: "MachineBoard",
        node: (
          <Mt.MachineBoard
            label={l("Machines", "الماكينات")}
            machines={[
              {
                id: "1",
                name: l("Laser 1", "ليزر 1"),
                state: "running",
                since: "2026-12-22T06:00:00",
                availability: 0.94,
              },
              {
                id: "2",
                name: l("Press brake", "ثناية"),
                state: "down",
                since: "2026-12-22T08:40:00",
                reason: l("Hydraulic leak", "تسريب هيدروليك"),
                availability: 0.71,
              },
              { id: "3", name: l("Compressor", "ضاغط هواء"), state: "service", since: "2026-12-22T09:00:00" },
            ]}
            onOpen={noop}
          />
        ),
      },
      {
        name: "Downtime, MaintenanceSchedule",
        node: (
          <div className="hd-cols">
            <Mt.Downtime
              label={l("Lost minutes", "الدقائق الضائعة")}
              stops={[
                { id: "1", machine: "PB", reason: l("Hydraulic leak", "تسريب هيدروليك"), minutes: 95 },
                { id: "2", machine: "L1", reason: l("Lens change", "تغيير العدسة"), minutes: 40, planned: true },
                { id: "3", machine: "PB", reason: l("No operator", "لا يوجد مشغل"), minutes: 25 },
              ]}
            />
            <Mt.MaintenanceSchedule
              today={D.TODAY}
              services={[
                {
                  id: "1",
                  machine: l("Laser 1", "ليزر 1"),
                  task: l("Clean the optics", "تنظيف البصريات"),
                  due: "2026-12-18",
                  hours: 2,
                },
                {
                  id: "2",
                  machine: l("Compressor", "ضاغط هواء"),
                  task: l("Change the filter", "تغيير الفلتر"),
                  due: "2026-12-26",
                  hours: 1,
                },
                {
                  id: "3",
                  machine: l("Crane", "ونش"),
                  task: l("Yearly test", "الاختبار السنوي"),
                  due: "2027-01-20",
                  hours: 6,
                },
              ]}
              action={() => <H.Button>{l("Done", "تم")}</H.Button>}
            />
          </div>
        ),
      },
      {
        name: "WorkOrders",
        wide: true,
        node: (
          <Mt.WorkOrders
            orders={[
              {
                id: "MWO-301",
                machine: l("Press brake", "ثناية"),
                title: l("Hydraulic leak", "تسريب هيدروليك"),
                priority: "urgent",
                state: "waiting",
                person: l("Sami", "سامي"),
                opened: "2026-12-22",
              },
              {
                id: "MWO-298",
                machine: l("Laser 1", "ليزر 1"),
                title: l("Noise in the fan", "صوت في المروحة"),
                priority: "normal",
                state: "assigned",
                person: l("Mona", "منى"),
                opened: "2026-12-19",
                due: "2026-12-28",
              },
            ]}
          />
        ),
      },
    ]),
    page("procurement", l("Purchasing and stock", "المشتريات والمخزون"), "show", [
      {
        name: "PurchaseOrders",
        wide: true,
        node: (
          <Pr.PurchaseOrders
            today={D.TODAY}
            orders={[
              {
                id: "PO-2201",
                supplier: l("North Cooling", "الشمال للتبريد"),
                state: "confirmed",
                due: "2026-12-10",
                lines: 4,
                linesReceived: 0,
                subject: l("Radiators", "رادياتيرات"),
              },
              {
                id: "PO-2214",
                supplier: l("Ceram", "سيرام"),
                state: "partly",
                due: "2026-12-29",
                lines: 6,
                linesReceived: 4,
                subject: l("Bushings", "عوازل"),
              },
              {
                id: "PO-2220",
                supplier: l("Delta Metals", "دلتا للمعادن"),
                state: "approval",
                due: "2027-01-12",
                lines: 2,
                linesReceived: 0,
                subject: l("Copper", "نحاس"),
              },
            ]}
          />
        ),
      },
      {
        name: "SupplierPerformance",
        wide: true,
        node: (
          <Pr.SupplierPerformance
            suppliers={[
              { id: "1", name: l("Ceram", "سيرام"), onTime: 0.96, quality: 0.99, orders: 48, daysLate: 2 },
              {
                id: "2",
                name: l("North Cooling", "الشمال للتبريد"),
                onTime: 0.71,
                quality: 0.97,
                orders: 31,
                daysLate: 13,
              },
              { id: "3", name: l("New Steel", "الصلب الجديد"), onTime: 0.5, quality: 1, orders: 2, daysLate: 4 },
            ]}
          />
        ),
      },
      {
        name: "StockAvailability",
        wide: true,
        node: (
          <Pr.StockAvailability
            stock={[
              {
                code: "MAT-1042",
                name: l("Copper sheet", "لوح نحاس"),
                unit: l("kg", "كجم"),
                onHand: 120,
                onHold: 35,
                reserved: 60,
                minimum: 100,
                place: "A-04",
              },
              {
                code: "MAT-0655",
                name: l("Steel coil", "لفة صلب"),
                unit: l("kg", "كجم"),
                onHand: 1240,
                reserved: 300,
                minimum: 500,
                place: "C-01",
              },
              { code: "MAT-0311", name: l("Radiator", "رادياتير"), unit: l("pieces", "قطعة"), onHand: 0, minimum: 10 },
              { code: "MAT-0420", name: l("Cork gasket", "جوان فلين"), unit: l("pieces", "قطعة"), onHand: null },
            ]}
          />
        ),
      },
      {
        name: "IncomingMaterials, ReorderList",
        node: (
          <div className="hd-cols">
            <Pr.IncomingMaterials label={l("On the way", "في الطريق")} deliveries={D.deliveries(l)} today={D.TODAY} />
            <Pr.ReorderList
              label={l("Order now", "اطلب الآن")}
              items={[
                {
                  code: "MAT-0311",
                  name: l("Radiator", "رادياتير"),
                  unit: l("pieces", "قطعة"),
                  available: 0,
                  minimum: 10,
                  suggest: 24,
                },
                {
                  code: "MAT-1042",
                  name: l("Copper sheet", "لوح نحاس"),
                  unit: l("kg", "كجم"),
                  available: 25,
                  minimum: 100,
                  suggest: 200,
                },
              ]}
              action={() => <H.Button>{l("Add", "إضافة")}</H.Button>}
            />
          </div>
        ),
      },
    ]),
  ];
}
