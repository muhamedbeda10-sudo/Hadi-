import type { PlannedMaterial, Shortage, Delivery, Allocation } from "../src/modules/materials";
import type { ProductionOrder, WorkCenter, Shift } from "../src/modules/production";
export const TODAY = "2026-12-22";
/** English or Arabic. */
export type L = (en: string, ar: string) => string;
export const periods = (l: L) => [l("Dec", "ديسمبر"), l("Jan", "يناير"), l("Feb", "فبراير"), l("Mar", "مارس")];
export function materials(l: L): PlannedMaterial[] {
  const kg = l("kg", "كجم"),
    pc = l("pieces", "قطعة"),
    buy = { label: l("Purchase", "شراء"), tone: "danger" as const },
    push = { label: l("Expedite", "استعجال"), tone: "info" as const },
    ask = { label: l("Confirm date", "تأكيد الموعد"), tone: "warning" as const };
  const b = (...v: (number | null | [number])[]) =>
    v.map((x) => (Array.isArray(x) ? { value: x[0], unconfirmed: true } : { value: x }));
  const named: PlannedMaterial[] = [
    {
      code: "MAT-0870",
      name: l("Pressure valve", "صمام ضغط"),
      unit: pc,
      available: 52,
      balances: b(30, 22, 0, 0),
      orders: 3,
    },
    {
      code: "MAT-1042",
      name: l("Copper sheet 2 mm", "لوح نحاس 2 مم"),
      unit: kg,
      available: 85,
      balances: b(120, -45, -60, -60),
      action: buy,
      orders: 14,
    },
    {
      code: "MAT-0311",
      name: l("Radiator 1600", "رادياتير 1600"),
      unit: pc,
      available: 0,
      balances: b([0], [0], 14, 14),
      action: ask,
      orders: 8,
    },
    {
      code: "MAT-0655",
      name: l("Steel coil", "لفة صلب"),
      unit: kg,
      available: 1240,
      balances: b(310, -18, -18, -18),
      action: buy,
      orders: 9,
    },
    {
      code: "MAT-2210",
      name: l("Porcelain bushing", "عازل بورسلين"),
      unit: pc,
      available: 9,
      balances: b(9, 4, -12, 30),
      action: push,
      orders: 5,
    },
    {
      code: "MAT-0420",
      name: l("Cork gasket", "جوان فلين"),
      unit: pc,
      available: null,
      balances: b(null, null, null, null),
      action: { label: l("Verify", "مراجعة"), tone: "unknown" },
      orders: 2,
    },
    {
      code: "MAT-1187",
      name: l("Press board", "ورق عازل"),
      unit: kg,
      available: 402,
      balances: b(402, 260, 95, -70),
      action: buy,
      orders: 6,
    },
  ];
  const rest = Array.from({ length: 193 }, (_, i): PlannedMaterial => {
    const n = 60 + ((i * 37) % 900);
    return {
      code: `MAT-${String(3000 + i)}`,
      name: l(`Fitting ${i + 1}`, `وصلة ${i + 1}`),
      unit: pc,
      available: n,
      balances: b(n, n - 8, n - 14, n - 14),
      orders: i % 5,
    };
  });
  return [...named, ...rest];
}
export const shortages = (l: L): Shortage[] => [
  {
    code: "MAT-1042",
    name: l("Copper sheet 2 mm", "لوح نحاس 2 مم"),
    unit: l("kg", "كجم"),
    short: 60,
    needBy: "2027-01-08",
    orders: 14,
    action: { label: l("Purchase", "شراء"), tone: "danger" },
    supplier: l("Delta Metals", "دلتا للمعادن"),
  },
  {
    code: "MAT-0655",
    name: l("Steel coil", "لفة صلب"),
    unit: l("kg", "كجم"),
    short: 18,
    needBy: "2027-01-15",
    orders: 9,
    action: { label: l("Purchase", "شراء"), tone: "danger" },
  },
  {
    code: "MAT-0311",
    name: l("Radiator 1600", "رادياتير 1600"),
    unit: l("pieces", "قطعة"),
    short: 8,
    needBy: "2026-12-28",
    orders: 8,
    action: { label: l("Confirm date", "تأكيد الموعد"), tone: "warning" },
    supplier: l("North Cooling", "الشمال للتبريد"),
  },
  {
    code: "MAT-2210",
    name: l("Porcelain bushing", "عازل بورسلين"),
    unit: l("pieces", "قطعة"),
    short: 12,
    needBy: "2027-02-03",
    orders: 5,
    action: { label: l("Expedite", "استعجال"), tone: "info" },
    supplier: l("Ceram", "سيرام"),
  },
];
export const deliveries = (l: L): Delivery[] => [
  {
    id: "1",
    title: l("Radiator 1600", "رادياتير 1600"),
    date: "2026-12-10",
    quantity: 8,
    unit: l("pieces", "قطعة"),
    supplier: l("North Cooling", "الشمال للتبريد"),
    confirmed: false,
  },
  {
    id: "2",
    title: l("Porcelain bushing", "عازل بورسلين"),
    date: "2026-12-29",
    quantity: 40,
    unit: l("pieces", "قطعة"),
    supplier: l("Ceram", "سيرام"),
    confirmed: true,
  },
  {
    id: "3",
    title: l("Copper sheet", "لوح نحاس"),
    date: "2027-01-12",
    quantity: 500,
    unit: l("kg", "كجم"),
    confirmed: false,
  },
  {
    id: "4",
    title: l("Steel coil", "لفة صلب"),
    date: "2026-12-18",
    quantity: 1200,
    unit: l("kg", "كجم"),
    confirmed: true,
    received: true,
  },
];
export const allocations: Allocation[] = [
  { order: "WO-1042", need: 60, start: "2027-01-04", stock: 60, incoming: 0 },
  { order: "WO-1057", need: 80, start: "2027-01-08", stock: 25, incoming: 35, unconfirmed: 10 },
  { order: "WO-1061", need: 60, start: "2027-01-11", stock: 0, incoming: 0 },
];
const st = (l: L, ...d: number[]) =>
  [l("Cut", "قص"), l("Weld", "لحام"), l("Paint", "دهان"), l("Delivered", "تسليم")].map((name, i) => ({
    name,
    done: d[i] ?? 0,
  }));
export const orders = (l: L): ProductionOrder[] => [
  {
    id: "WO-1042",
    item: l("Small tank", "خزان صغير"),
    quantity: 60,
    due: "2026-12-10",
    state: "late",
    stages: st(l, 60, 60, 57, 57),
    heldAt: l("Paint", "دهان"),
    line: "A",
  },
  {
    id: "WO-1057",
    item: l("Cabinet", "كابينة"),
    quantity: 20,
    due: "2027-01-14",
    state: "held",
    stages: st(l, 12, 4, 0, 0),
    heldAt: l("Cut", "قص"),
    line: "B",
  },
  {
    id: "WO-1061",
    item: l("Radiator", "رادياتير"),
    quantity: 140,
    due: "2027-01-16",
    state: "running",
    stages: st(l, 140, 96, 60, 44),
    line: "A",
  },
  {
    id: "WO-1066",
    item: l("Cover", "غطاء"),
    quantity: 80,
    due: "2026-12-20",
    state: "done",
    stages: st(l, 80, 80, 80, 80),
    line: "A",
  },
  {
    id: "WO-1070",
    item: l("Cabinet", "كابينة"),
    quantity: 24,
    due: "2027-01-21",
    state: "planned",
    stages: st(l),
    line: "B",
  },
];
export const centers = (l: L): WorkCenter[] => [
  { id: "1", name: l("Laser 1", "ليزر 1"), state: "running", order: "WO-1061", made: 38, planned: 60 },
  {
    id: "2",
    name: l("Press brake", "ثناية"),
    state: "down",
    note: l("Hydraulic leak, 40 min", "تسريب هيدروليك، 40 دقيقة"),
    made: 12,
    planned: 45,
  },
  { id: "3", name: l("Welding cell 2", "خلية لحام 2"), state: "setup", order: "WO-1057" },
  {
    id: "4",
    name: l("Paint line", "خط الدهان"),
    state: "idle",
    note: l("Waits for welded tanks", "في انتظار خزانات ملحومة"),
  },
];
export const shifts = (l: L): Shift[] => [
  { id: "d", name: l("Day", "الصباحية"), planned: 120, made: 112, good: 109, stopMinutes: 35, people: 24 },
  { id: "n", name: l("Night", "الليلية"), planned: 100, made: 78, good: 76, stopMinutes: 90, people: 18 },
];
const svg = (c: string, s: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="${c}"/>${s}</svg>`)}`;
export const photos = (l: L) => [
  {
    id: "1",
    url: svg(
      "#8d979c",
      '<path d="M0 160h400" stroke="#5d676c" stroke-width="16"/><circle cx="250" cy="160" r="14" fill="#3b4246"/>',
    ),
    caption: l("Pore in the weld", "مسام في اللحام"),
    severity: "major" as const,
    when: "2026-12-22T09:20:00",
    mark: { x: 62, y: 53 },
  },
  {
    id: "2",
    url: svg("#b9c0b4", '<path d="M60 40l210 200" stroke="#7b8377" stroke-width="6"/>'),
    caption: l("Scratch on the paint", "خدش في الدهان"),
    severity: "minor" as const,
    when: "2026-12-22T09:32:00",
    mark: { x: 41, y: 45 },
  },
];
