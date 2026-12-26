import { addDays, daysBetween } from "../src/foundation/format";
import { type ReactNode, useCallback, useMemo, useState } from "react";
import * as H from "../src";
import type { Leaf } from "./core-pages";
import { type L, TODAY } from "./data";

const YEAR: H.Sight = { first: "2026-12-01", months: 6, cut: "month" };
/** A made-up figure that is the same each time for the same day. */
const some = (day: string, of: number) => {
  let n = 2166136261 ^ of;
  for (const c of day) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
  n = Math.imul(n ^ (n >>> 15), 2246822507);
  return ((n ^ (n >>> 13)) >>> 0) / 2 ** 32;
};

/** Bars with a line over them, and one goes into the time of it. */
function Into({ l }: { l: L }) {
  const { format } = H.useHadi(),
    near = H.useNearer(YEAR),
    periods = H.periodsOf(near.now),
    days = (p: H.Period) => daysBetween(p.first, p.last) + 1,
    all = periods.map((p) =>
      Array.from({ length: days(p) }, (_, i) => addDays(p.first, i)).reduce((n, d) => n + 3 + some(d, 1) * 5, 0),
    );
  return (
    <H.Chart
      title={l("What is needed passes what comes in from February", "المطلوب يتخطى الوارد من فبراير")}
      unit={l("tonnes", "طن")}
      labels={periods.map((p) => H.periodName(p, near.now.cut, format))}
      series={[
        { name: l("Comes in", "الوارد"), values: all.map((v) => Math.round(v * 0.8)) },
        {
          name: l("Is needed", "المطلوب"),
          as: "line",
          tone: "warning",
          values: periods.map((p, i) =>
            Math.round(all[i]! * (p.first < "2027-02" ? 0.55 : 0.95) * (0.9 + some(p.first, 2) * 0.2)),
          ),
        },
      ]}
      time={{ near, days: periods.map((p) => p.first) }}
      note={l(
        "A press goes into a month, and so does Ctrl with the wheel or two fingers.",
        "الضغطة تدخل الشهر، وكذلك كنترول مع العجلة أو إصبعان.",
      )}
    />
  );
}
function Moment({ l }: { l: L }) {
  const [at, setAt] = useState(2),
    waits = [38, 34, 27, 19, 12, 6],
    days = waits.map((_, i) => addDays(TODAY, i * 14)),
    { format } = H.useHadi();
  return (
    <H.Chart
      kind="stacked"
      figures
      title={l(
        `On ${format.date(days[at]!)} ${waits[at]} orders still wait`,
        `يوم ${format.date(days[at]!)} يبقى ${waits[at]} أمرًا منتظرًا`,
      )}
      labels={days.map((d) => format.dateShort(d))}
      series={[
        { name: l("Can start", "يمكن أن يبدأ"), tone: "success", values: waits.map((w) => 50 - w) },
        { name: l("Waits", "منتظر"), tone: "warning", values: waits },
      ]}
      choose={{ at, onChange: setAt, label: l("On which day", "في أي يوم") }}
    />
  );
}
function Balance({ l }: { l: L }) {
  return (
    <H.Chart
      kind="line"
      title={l("Copper tube runs short in week 5", "ماسورة النحاس تنقص من الأسبوع الخامس")}
      unit={l("m", "م")}
      labels={[1, 2, 3, 4, 5, 6, 7, 8].map((n) => l(`Week ${n}`, `أسبوع ${n}`))}
      target={{ value: 60, label: l("Least stock", "أقل رصيد") }}
      series={[{ name: l("Balance", "الرصيد"), as: "area", values: [180, 150, 96, 40, -35, -70, 45, 120] }]}
    />
  );
}

function Forecast({ l }: { l: L }) {
  const day = [0, 6, 13, 19, 27, 33, 40, 48, 55, 61, 68, 74],
    known = 6;
  return (
    <div className="hd-stack">
      <H.Chart
        kind="line"
        title={l("The month ends 6 orders short of its plan", "الشهر ينتهي بنقص 6 أوامر عن خطته")}
        unit={l("orders", "أمر")}
        labels={day.map((_, i) => l(`${i * 2 + 1} Dec`, `${i * 2 + 1} ديسمبر`))}
        target={{ value: 80, label: l("Plan of the month", "خطة الشهر") }}
        series={[
          { name: l("Finished", "المنتهي"), values: day.map((v, i) => (i <= known ? v : null)) },
          { name: l("Expected", "المتوقع"), expected: true, values: day.map((v, i) => (i >= known ? v : null)) },
        ]}
      />
      <H.Chart
        kind="stacked"
        title={l("Two weeks to come are nearly full", "أسبوعان قادمان شبه ممتلئين")}
        unit={l("orders", "أمر")}
        labels={[1, 2, 3, 4, 5].map((n) => l(`Week ${n}`, `الأسبوع ${n}`))}
        series={[
          { name: l("Finished", "المنتهي"), values: [14, 17, 9, null, null] },
          { name: l("Expected", "المتوقع"), expected: true, values: [null, null, 7, 16, 18] },
        ]}
      />
    </div>
  );
}

const range = (from: number, to: number) => Array.from({ length: to - from }, (_, i) => `WO-${1001 + from + i}`);
function Flow({ l }: { l: L }) {
  const [open, setOpen] = useState<string | null>(null),
    [free, setFree] = useState(false);
  const { nodes, links } = useMemo(() => {
    const nodes: H.FlowNode[] = [
      { id: "now", column: 0, name: l("This week", "هذا الأسبوع") },
      { id: "next", column: 0, name: l("Next week", "الأسبوع القادم") },
      { id: "later", column: 0, name: l("Later", "بعد ذلك") },
      { id: "ready", column: 1, name: l("Can start", "يمكن أن يبدأ"), tone: "success" },
      { id: "short", column: 1, name: l("Material short", "خامة ناقصة"), tone: "danger" },
      { id: "date", column: 1, name: l("No delivery date", "بدون موعد توريد"), tone: "warning" },
      { id: "floor", column: 2, name: l("Nobody", "لا أحد"), under: l("Release them", "ابدأ التنفيذ") },
      {
        id: "north",
        column: 2,
        name: l("North Metals", "معادن الشمال"),
        under: l("Ask for the date", "اسأل عن الموعد"),
      },
      { id: "delta", column: 2, name: l("Delta Tubes", "مواسير الدلتا"), under: l("Bring it nearer", "قرّب الموعد") },
      { id: "buy", column: 2, name: l("Buying", "المشتريات"), under: l("Place the order", "أصدر أمر الشراء") },
    ];
    const links: H.FlowLink[] = [
      { from: "now", to: "ready", rows: range(0, 14) },
      { from: "now", to: "short", rows: range(14, 23) },
      { from: "next", to: "ready", rows: range(23, 30) },
      { from: "next", to: "short", rows: range(30, 38) },
      { from: "next", to: "date", rows: range(38, 47) },
      { from: "later", to: "date", rows: range(47, 60) },
      { from: "ready", to: "floor", rows: [...range(0, 14), ...range(23, 30)] },
      { from: "short", to: "delta", rows: [...range(14, 23), ...range(30, 32)] },
      { from: "short", to: "buy", rows: range(32, 38) },
      { from: "date", to: "north", rows: range(38, 55) },
      { from: "date", to: "buy", rows: range(55, 60) },
    ];
    return { nodes, links };
  }, [l]);
  return (
    <div className="hd-stack">
      <H.FlowChart
        title={l("North Metals holds 17 of the 39 orders that wait", "معادن الشمال توقف 17 من 39 أمرًا منتظرًا")}
        columns={[
          l("When they start", "متى تبدأ"),
          l("Where they stand", "أين تقف"),
          l("Whom they wait for", "من تنتظر"),
        ]}
        nodes={nodes}
        links={links}
        noun={l("orders", "أمر")}
        height={400}
        open={open}
        onOpen={(id) => setOpen(open === id ? null : id)}
        marked={
          free
            ? {
                rows: range(38, 50),
                name: l("Free after one answer of North Metals", "تتحرر برد واحد من معادن الشمال"),
              }
            : undefined
        }
      />
      <H.Switch
        checked={free}
        onChange={setFree}
        label={l("Show what one answer would free", "أظهر ما يحرره رد واحد")}
      />
    </div>
  );
}
function Hangs({ l }: { l: L }) {
  const [open, setOpen] = useState<string | null>(null);
  const face = (name: string, says: string, state?: ReactNode) => (
    <>
      <b>{name}</b>
      <small>{says}</small>
      {state}
    </>
  );
  const pieces: H.MapPiece[] = [
    {
      id: "p1",
      column: 0,
      face: face(l("North Metals", "معادن الشمال"), l("PO-3107, no answer", "PO-3107، بلا رد")),
      tone: "danger",
      holds: true,
      worst: true,
    },
    {
      id: "p2",
      column: 0,
      face: face(l("Delta Tubes", "مواسير الدلتا"), l("PO-3112, 29 Dec", "29 ديسمبر، PO-3112")),
      tone: "info",
    },
    { id: "p3", column: 0, face: face(l("Welding", "اللحام"), l("Ready 28 Dec", "جاهز 28 ديسمبر")), tone: "info" },
    {
      id: "m1",
      column: 1,
      face: face(l("Copper sheet 2 mm", "لوح نحاس 2 مم"), l("60 of 120 kg", "60 من 120 كجم")),
      tone: "danger",
      holds: true,
      worst: true,
    },
    {
      id: "m2",
      column: 1,
      face: face(l("Copper tube", "ماسورة نحاس"), l("Comes in time", "تصل في الموعد")),
      tone: "info",
    },
    { id: "m3", column: 1, face: face(l("Frame", "الإطار"), l("In work", "تحت التشغيل")), tone: "info" },
    { id: "m4", column: 1, face: face(l("Pressure valve", "صمام ضغط"), l("In stock", "في المخزن")), tone: "success" },
    {
      id: "end",
      column: 2,
      high: 104,
      holds: true,
      worst: true,
      tone: "danger",
      face: face(
        "WO-1042",
        l("Radiators, start 2 Jan", "رادياتيرات، البدء 2 يناير"),
        <H.Status tone="danger">{l("Cannot start", "لا يمكن أن يبدأ")}</H.Status>,
      ),
    },
  ];
  return (
    <H.LinkMap
      title={l("One answer of North Metals holds WO-1042", "رد واحد من معادن الشمال يوقف WO-1042")}
      columns={[
        { name: l("Who gives it", "من يورّده") },
        { name: l("What is missing or on its way", "الناقص أو القادم") },
        { name: l("The order", "الأمر"), wide: 180 },
      ]}
      pieces={pieces}
      ties={[
        { from: "p1", to: "m1", tone: "danger", holds: true },
        { from: "p2", to: "m2", tone: "info", moves: true },
        { from: "p3", to: "m3", tone: "info", moves: true },
        { from: "m1", to: "end", tone: "danger", holds: true },
        { from: "m2", to: "end", tone: "info", moves: true },
        { from: "m3", to: "end", tone: "info", moves: true },
        { from: "m4", to: "end", tone: "success" },
      ]}
      open={open}
      onOpen={(id) => setOpen(open === id ? null : id)}
      height={360}
      legend={[
        { tone: "danger", name: l("Holds the order", "يوقف الأمر") },
        { tone: "info", name: l("On its way, in time", "في الطريق وفي الموعد") },
        { tone: "success", name: l("Is there", "موجود") },
      ]}
      detail={
        open ? (
          <p className="hd-note">{l("What is known of it stands here.", "ما هو معروف عنه يظهر هنا.")}</p>
        ) : undefined
      }
    />
  );
}

interface Order {
  id: string;
  what: string;
  from: string;
  days: number | null;
  late: number;
  comes: [string, H.Tone, number][];
  /** A stretch of work before this one, with a word of its own. */
  first?: [string, string];
}
const orders = (l: L): Order[] =>
  Array.from({ length: 240 }, (_, i) => {
    const from = addDays("2026-12-03", Math.floor(some(`a${i}`, 3) * 130)),
      days = i % 9 === 4 ? null : 8 + (i % 6) * 5,
      late = i % 5 === 1 && days ? 4 + (i % 7) : 0;
    return {
      id: `WO-${1001 + i}`,
      what: [l("Radiators", "رادياتيرات"), l("Fin panels", "ألواح زعانف"), l("Tanks", "خزانات")][i % 3]!,
      from,
      days,
      late,
      first: late && i % 2 && i % 3 === 2 ? [addDays(from, -45), addDays(from, -22)] : undefined,
      // Of some that are late something comes just after their end, where the word stands.
      comes: [
        ...(i % 4 ? [[addDays(from, -6 - (i % 5)), late ? "warning" : "info", 1 + (i % 3)] as Order["comes"][0]] : []),
        ...(late && i % 2 ? [[addDays(from, days! + 2), "info", 1] as Order["comes"][0]] : []),
      ],
    };
  });
const word = (l: L, n: number) => (n === 1 ? l("1 day late", "متأخر يومًا") : l(`${n} days late`, `متأخر ${n} أيام`));
function Timeline({ l }: { l: L }) {
  const near = H.useNearer(YEAR, { cuts: ["month", "week", "day"] }),
    rows = useMemo(() => orders(l), [l]),
    { format } = H.useHadi(),
    [open, setOpen] = useState<string | null>(null);
  const draw = useCallback(
    (o: Order) => ({
      name: (
        <>
          <b>{o.id}</b>
          <small>{o.what}</small>
        </>
      ),
      says: o.late ? word(l, o.late) : undefined,
      dates: (
        <>
          {o.first && (
            <H.DateSpan from={o.first[0]} to={o.first[1]} tone="warning">
              {word(l, 9)}
            </H.DateSpan>
          )}
          <H.DateSpan
            from={o.from}
            to={o.days === null ? null : addDays(o.from, o.days)}
            tone={o.days === null ? "unknown" : o.late ? "warning" : "success"}
          >
            {o.late > 0 && word(l, o.late)}
          </H.DateSpan>
          {o.comes.map(([day, tone, n]) => (
            <H.DateDot
              key={day}
              day={day}
              tone={tone}
              n={n}
              label={l(`${n} deliveries on ${format.date(day)}`, `${n} توريد يوم ${format.date(day)}`)}
            />
          ))}
          <H.DateStart day={o.from} />
        </>
      ),
      last:
        o.days === null ? (
          <H.Status tone="unknown">{l("No date", "بلا موعد")}</H.Status>
        ) : (
          format.dateShort(addDays(o.from, o.days))
        ),
    }),
    [l, format],
  );
  return (
    <H.DateRows
      label={l("Orders over time", "الأوامر على الزمن")}
      rows={rows}
      rowKey={(o) => o.id}
      time={near.now}
      near={near}
      today={TODAY}
      names={{ head: l("Order", "الأمر"), wide: 170 }}
      last={{ head: l("Ends", "ينتهي"), wide: 104 }}
      draw={draw}
      tell={(o, mark) => (
        <>
          <b>{o.id}</b>
          <span>
            {mark
              ? l(`Delivery on ${format.date(mark)}`, `توريد يوم ${format.date(mark)}`)
              : l(`Starts on ${format.date(o.from)}`, `يبدأ يوم ${format.date(o.from)}`)}
          </span>
        </>
      )}
      onOpen={(o) => setOpen(o.id)}
      openKey={open}
    />
  );
}
function Squares({ l }: { l: L }) {
  const near = H.useNearer(YEAR),
    { format } = H.useHadi(),
    periods = useMemo(() => H.periodsOf(near.now), [near.now]),
    names = [
      l("Copper sheet 2 mm", "لوح نحاس 2 مم"),
      l("Radiator 1600", "رادياتير 1600"),
      l("Pressure valve", "صمام ضغط"),
      l("Steel coil", "لفة صلب"),
      l("Fin strip", "شريط زعانف"),
    ],
    rows = useMemo(() => Array.from({ length: 40 }, (_, i) => i), []);
  const draw = useCallback(
    (i: number) => ({
      name: (
        <>
          <b>{names[i % 5]}</b>
          <small>{`MAT-${String(870 + i * 13).padStart(4, "0")}`}</small>
        </>
      ),
      dates: (
        <H.DateSquares
          items={periods.map((p, at) => {
            const n = Math.round(160 - at * (900 / periods.length) * some(`s${i}`, 5) + some(p.first, i + 9) * 90),
              level: H.DateLevel =
                i % 11 === 7
                  ? "unknown"
                  : n > 60
                    ? "enough"
                    : n >= 0
                      ? "tight"
                      : n > -120
                        ? "less1"
                        : n > -320
                          ? "less2"
                          : "less3";
            return {
              level: level === "enough" && i % 6 === 2 && at === 1 ? "dip" : level,
              says: format.number(level === "unknown" ? null : n),
              label: level === "unknown" ? l("Not known", "غير معروف") : format.number(n),
            };
          })}
        />
      ),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [periods, format, l],
  );
  return (
    <>
      <H.DateRows
        by="periods"
        label={l("What is left of each material", "المتبقي من كل خامة")}
        rows={rows}
        rowKey={(i) => String(i)}
        time={near.now}
        near={near}
        least={56}
        high={38}
        names={{ head: l("Material", "الخامة"), wide: 200 }}
        draw={draw}
        onOpen={() => {}}
      />
      <H.DateLevels
        words={{
          enough: l("Enough", "يكفي"),
          tight: l("Just enough", "بالكاد"),
          dip: l("Short for some days", "ينقص أيامًا"),
          less1: l("Short", "ناقص"),
          less2: l("Much short", "ناقص كثيرًا"),
          less3: l("Nearly all missing", "معظمه ناقص"),
          unknown: l("Not known", "غير معروف"),
        }}
      />
    </>
  );
}
function Two({ l }: { l: L }) {
  const all = [
      { id: "WO-1042", wait: 1, days: 6, cost: 1840 },
      { id: "WO-1050", wait: 3, days: 12, cost: 1620 },
      { id: "WO-1061", wait: 0, days: 0, cost: 2210 },
    ],
    [pick, setPick] = useState(["WO-1042", "WO-1050"]),
    [a, b] = pick.map((id) => all.find((o) => o.id === id)!) as [(typeof all)[0], (typeof all)[0]],
    { format } = H.useHadi();
  const side = (o: (typeof all)[0], i: 0 | 1) => ({
    name: o.id,
    pick: (
      <H.Combobox
        label={i ? l("Second order", "الأمر الثاني") : l("First order", "الأمر الأول")}
        value={o.id}
        onChange={(v) => v && setPick(i ? [pick[0]!, v] : [v, pick[1]!])}
        options={all.map((x) => ({ value: x.id, label: x.id }))}
      />
    ),
    state: (
      <H.Status tone={o.wait ? "warning" : "success"}>
        {o.wait ? l("Waits for material", "ينتظر خامة") : l("Can start", "يمكن أن يبدأ")}
      </H.Status>
    ),
  });
  const first = a.days <= b.days ? a : b;
  return (
    <H.Facing
      label={l("Two orders", "أمران")}
      a={side(a, 0)}
      b={side(b, 1)}
      onSwap={() => setPick([pick[1]!, pick[0]!])}
      verdict={l(
        `${first.id} can start ${Math.abs(a.days - b.days)} days earlier.`,
        `${first.id} يمكن أن يبدأ أبكر بفارق ${Math.abs(a.days - b.days)} أيام.`,
      )}
      facts={[
        {
          name: l("Answers it waits for", "ردود ينتظرها"),
          a: format.number(a.wait),
          b: format.number(b.wait),
          n: [a.wait, b.wait],
          better: "less",
        },
        {
          name: l("Days until it can start", "أيام حتى البدء"),
          a: format.number(a.days),
          b: format.number(b.days),
          n: [a.days, b.days],
          better: "less",
        },
        {
          name: l("Hours of work", "ساعات العمل"),
          a: format.number(a.cost),
          b: format.number(b.cost),
          n: [a.cost, b.cost],
        },
        { name: l("Customer's date", "موعد العميل"), a: format.date("2027-01-14"), b: null },
      ]}
    />
  );
}

const weeks = (l: L) => [1, 2, 3, 4, 5, 6].map((n) => l(`Week ${n}`, `أسبوع ${n}`));
function Mine({ l }: { l: L }) {
  const [rows, setRows] = useState<H.CardRow[]>([
    {
      high: 136,
      cards: [
        ["late", 4],
        ["start", 4],
        ["waits", 4],
      ].map(([of, span]) => ({ id: `${of}.1`, of: of as string, kind: "figure", span: span as number })),
    },
    {
      high: 300,
      cards: [
        { id: "made.1", of: "made", kind: "bars", span: 7 },
        { id: "who.1", of: "who", kind: "lying", span: 5 },
      ],
    },
    {
      high: 300,
      cards: [
        { id: "states.1", of: "states", kind: "ring", span: 5 },
        { id: "made.2", of: "made", kind: "area", span: 7 },
      ],
    },
  ]);
  const orders = l("orders", "أمر"),
    cards: H.ReadyCard[] = [
      {
        id: "late",
        group: l("Orders", "الأوامر"),
        title: l("Late orders", "أوامر متأخرة"),
        about: l("All lines, today", "كل الخطوط، اليوم"),
        tone: "danger",
        figure: {
          value: "23",
          beside: l("2 fewer than yesterday", "أقل باثنين من أمس"),
          trend: [31, 29, 28, 26, 25, 23],
        },
      },
      {
        id: "start",
        group: l("Orders", "الأوامر"),
        title: l("Can start now", "يمكن أن تبدأ الآن"),
        tone: "success",
        figure: { value: "41", beside: l("of 212", "من 212"), trend: [30, 33, 32, 37, 39, 41] },
      },
      {
        id: "waits",
        group: l("Materials", "الخامات"),
        title: l("Without a delivery date", "بلا موعد توريد"),
        tone: "warning",
        figure: { value: "17" },
      },
      {
        id: "made",
        group: l("Orders", "الأوامر"),
        title: l("Finished each week", "المنتهي كل أسبوع"),
        data: {
          labels: weeks(l),
          unit: orders,
          noun: orders,
          series: [{ name: l("Finished", "المنتهي"), values: [18, 22, 20, 27, 31, 29] }],
        },
      },
      {
        id: "who",
        group: l("Materials", "الخامات"),
        title: l("Whom orders wait for", "من تنتظره الأوامر"),
        data: {
          names: true,
          noun: orders,
          labels: [
            l("North Metals", "معادن الشمال"),
            l("Buying", "المشتريات"),
            l("Delta Tubes", "مواسير الدلتا"),
            l("Coastal Coatings", "دهانات الساحل"),
          ],
          series: [{ name: l("Orders", "أوامر"), values: [17, 11, 11, 4] }],
        },
      },
      {
        id: "states",
        group: l("Orders", "الأوامر"),
        title: l("Where orders stand", "أين تقف الأوامر"),
        kind: "ring",
        data: {
          names: true,
          noun: orders,
          labels: [
            l("Can start", "يمكن أن يبدأ"),
            l("In work", "تحت التشغيل"),
            l("Waits", "منتظر"),
            l("Late", "متأخر"),
          ],
          series: [
            { name: l("Orders", "أوامر"), values: [41, 96, 52, 23], tones: ["success", "info", "warning", "danger"] },
          ],
        },
      },
      {
        id: "next",
        group: l("Orders", "الأوامر"),
        title: l("To look at next", "ما يُنظر فيه بعد ذلك"),
        own: () => (
          <ul className="hd-stack">
            {["WO-1042", "WO-1050", "WO-1061"].map((o) => (
              <li key={o}>
                <H.Link href="#demo-works-orders">{o}</H.Link>
              </li>
            ))}
          </ul>
        ),
      },
    ];
  return <H.OwnDashboard cards={cards} value={rows} onChange={setRows} />;
}

/** The large screen, on an address of its own: `#wall`. */
export function WallShow({ l }: { l: L }) {
  return (
    <H.Wall
      name="gallery"
      facts={[{ says: l("Data of 09:40", "بيانات 09:40") }]}
      onLeave={() => {
        location.hash = "own";
      }}
      pages={[
        {
          id: "stand",
          label: l("Where orders stand", "أين تقف الأوامر"),
          means: l("The one figure and what it is against", "الرقم الأهم وما يقابله"),
          show: () => (
            <H.WallStand
              main={{
                name: l("Can start now", "يمكن أن تبدأ الآن"),
                tone: "success",
                figure: "41",
                of: l("of 212 orders", "من 212 أمرًا"),
                than: { says: l("6 more than yesterday", "أكثر بـ 6 من أمس"), tone: "success" },
                children: (
                  <H.Chart
                    bare
                    grow
                    height={120}
                    title={l("Can start, each week", "يمكن أن تبدأ، كل أسبوع")}
                    labels={weeks(l)}
                    series={[{ name: l("Can start", "يمكن أن تبدأ"), as: "area", values: [22, 27, 25, 33, 35, 41] }]}
                  />
                ),
              }}
              others={[
                {
                  name: l("Late", "متأخر"),
                  figure: "23",
                  tone: "danger",
                  says: l("2 fewer than yesterday", "أقل باثنين من أمس"),
                },
                {
                  name: l("Wait for a date", "تنتظر موعدًا"),
                  figure: "17",
                  tone: "warning",
                  says: l("9 of them from one supplier", "9 منها من مورد واحد"),
                },
                { name: l("In work", "تحت التشغيل"), figure: "96", tone: "info" },
              ]}
            />
          ),
        },
        {
          id: "held",
          label: l("Whom we wait for", "من ننتظر"),
          show: () => (
            <H.WallRows
              heads={{
                name: l("Supplier", "المورد"),
                state: l("What to do", "المطلوب"),
                figure: l("Orders held", "أوامر موقوفة"),
                more: [l("Days", "أيام")],
              }}
              rows={[
                [l("North Metals", "معادن الشمال"), 17, 12, "danger", l("Ask for the date", "اسأل عن الموعد")],
                [l("Delta Tubes", "مواسير الدلتا"), 11, 5, "warning", l("Bring it nearer", "قرّب الموعد")],
                [l("Coastal Coatings", "دهانات الساحل"), 4, 3, "warning", l("Bring it nearer", "قرّب الموعد")],
                [l("Upper Valves", "صمامات الصعيد"), 2, 1, "info", l("Comes tomorrow", "يصل غدًا")],
              ].map(([name, figure, days, tone, says]) => ({
                key: String(name),
                name: String(name),
                sub: l("Purchase order PO-3107", "أمر شراء PO-3107"),
                figure: Number(figure),
                more: [days],
                state: <H.Badge tone={tone as H.Tone}>{says}</H.Badge>,
              }))}
              empty={l("Nobody holds an order", "لا أحد يوقف أمرًا")}
              left={l("and 3 more suppliers", "و3 موردين آخرين")}
            />
          ),
        },
      ]}
    />
  );
}

export function drawPages(l: L, group: string): Leaf[] {
  const tall = { display: "flex", flexDirection: "column", blockSize: 460 } as const;
  return [
    {
      id: "drawings",
      title: l("Drawings that answer", "رسومات تجاوب"),
      group,
      ready: "experimental",
      items: [
        {
          name: "Chart: time",
          note: l("A line over bars on one axis, and into a month", "خط فوق أعمدة على محور واحد، والدخول إلى شهر"),
          node: <Into l={l} />,
        },
        {
          name: "Chart: choose",
          node: (
            <div className="hd-cols">
              <Moment l={l} />
              <Balance l={l} />
            </div>
          ),
        },
        {
          name: "Chart: expected",
          note: l("What is known, and where it is going", "المعروف، وإلى أين يتجه"),
          node: <Forecast l={l} />,
        },
        {
          name: "FlowChart",
          note: l("Where orders stand, and whom they wait for", "أين تقف الأوامر، ومن تنتظر"),
          node: <Flow l={l} />,
        },
        { name: "LinkMap", note: l("What one order hangs on", "ما يتوقف عليه أمر واحد"), node: <Hangs l={l} /> },
      ],
    },
    {
      id: "timeline",
      title: l("Over time, and side by side", "على الزمن، وجنبًا إلى جنب"),
      group,
      ready: "experimental",
      items: [
        {
          name: "DateRows",
          note: l(
            "Orders over their dates: 240 rows, and only those in sight are drawn",
            "الأوامر على تواريخها: 240 صفًا، ولا يُرسم إلا الظاهر",
          ),
          node: (
            <div className="hd-block" style={tall}>
              <Timeline l={l} />
            </div>
          ),
        },
        {
          name: "DateSquares",
          note: l("Where it runs short, and when", "أين ينقص ومتى"),
          node: (
            <div className="hd-block" style={tall}>
              <Squares l={l} />
            </div>
          ),
        },
        { name: "Facing", node: <Two l={l} /> },
      ],
    },
    {
      id: "own",
      title: l("My dashboard, and the large screen", "لوحتي، والشاشة الكبيرة"),
      group,
      ready: "experimental",
      items: [
        { name: "OwnDashboard", note: l("A person puts it together", "كل واحد يرتبها لنفسه"), node: <Mine l={l} /> },
        {
          name: "Wall",
          note: l(
            "For a television in the plant: the pages turn by themselves",
            "لتلفزيون في المصنع: الصفحات تتقلب وحدها",
          ),
          node: <H.Link href="#wall">{l("Open the large screen", "افتح الشاشة الكبيرة")}</H.Link>,
        },
      ],
    },
  ];
}
