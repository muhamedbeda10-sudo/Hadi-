import { Copy, Download, Factory, Pencil, Plus, Settings, Trash2 } from "lucide-react";
import { type ReactNode, useState } from "react";
import * as H from "../src";
import * as D from "./data";
import type { L } from "./data";
import { StageStop, stoppedAt } from "../src/modules/production";

export interface Specimen {
  name: string;
  note?: string;
  node: ReactNode;
  wide?: boolean;
}
export interface Leaf {
  id: string;
  title: string;
  group: string;
  /** A module only draws, so a settled one is ready to show. */
  ready: "ready" | "show" | "experimental";
  items: Specimen[];
}
function Marked({ l }: { l: L }) {
  const [on, setOn] = useState(true);
  return (
    <div className="hd-row" style={{ alignItems: "start", gap: 32 }}>
      <div>
        <H.Status tone="danger">{l("Missing material", "ينقصه مواد")}</H.Status>
        <H.Was state={l("Ready", "جاهز")} turn="worse" says={l("Its start did not move.", "لم يتغير موعد بدايته.")} />
      </div>
      <div>
        <H.Status tone="success">{l("Ready", "جاهز")}</H.Status>
        <H.Was state={l("Missing material", "ينقصه مواد")} turn="better" />
      </div>
      <div>
        <H.Status tone="info">{l("Waits for a delivery", "ينتظر توريدًا")}</H.Status>
        <H.Was turn="new" />
      </div>
      <div>
        <H.Status tone="neutral">{l("Line B", "الخط ب")}</H.Status>
        <H.Was state={l("Line A", "الخط أ")} />
      </div>
      <span className="hd-row">
        <b>WO-1042</b>
        <H.Was state={l("Ready", "جاهز")} turn="worse" alone />
        <H.Follow name="WO-1042" on={on} onFollow={setOn} />
      </span>
      <H.Follow
        long
        name="WO-1042"
        on={on}
        onFollow={setOn}
        means={l("You hear of it when it changes.", "يصلك خبر عندما يتغير.")}
      />
    </div>
  );
}
const Hold = <T,>({ start, children }: { start: T; children: (v: T, set: (v: T) => void) => ReactNode }) => {
  const [v, set] = useState<T>(start);
  return <>{children(v, set)}</>;
};
const noop = () => {};

function Confirming({ l }: { l: L }) {
  const [ask, node] = H.useConfirm(),
    toast = H.useToast();
  return (
    <>
      {node}
      <H.Button
        variant="danger"
        icon={<Trash2 />}
        onClick={async () => {
          if (
            await ask({
              title: l("Delete order WO-1042?", "حذف الأمر WO-1042؟"),
              body: l("Its 3 stages and history go with it.", "سيتم حذف مراحله الثلاث وسجله معه."),
              confirm: l("Delete order", "حذف الأمر"),
              danger: true,
            })
          )
            toast(l("Order deleted", "تم حذف الأمر"), { undo: noop });
        }}
      >
        {l("Delete order", "حذف الأمر")}
      </H.Button>
    </>
  );
}
function Toasting({ l }: { l: L }) {
  const toast = H.useToast();
  return (
    <H.Button onClick={() => toast(l("Saved", "تم الحفظ"), { undo: noop })}>
      {l("Save and show a message", "حفظ وإظهار رسالة")}
    </H.Button>
  );
}
function Dialogs({ l }: { l: L }) {
  const [open, setOpen] = useState(false),
    [name, setName] = useState(""),
    [from, setFrom] = useState<string | null>(null);
  return (
    <>
      <H.Button onClick={() => setOpen(true)}>{l("Add a work center", "إضافة مركز عمل")}</H.Button>
      <H.Dialog
        open={open}
        onClose={() => setOpen(false)}
        dirty={!!name}
        title={l("Add a work center", "إضافة مركز عمل")}
        actions={
          <>
            <H.Button onClick={() => setOpen(false)}>{l("Cancel", "إلغاء")}</H.Button>
            <H.Button variant="main" onClick={() => setOpen(false)}>
              {l("Add work center", "إضافة المركز")}
            </H.Button>
          </>
        }
      >
        <H.Field label={l("Name", "الاسم")}>
          <H.TextInput value={name} onChange={(e) => setName(e.target.value)} />
        </H.Field>
        <H.DateInput label={l("In use from", "يعمل من")} value={from} onChange={setFrom} />
      </H.Dialog>
    </>
  );
}
function Panels({ l }: { l: L }) {
  const [on, setOn] = useState(true),
    [part, setPart] = useState(false),
    [waiting, setWaiting] = useState(false);
  return (
    <div className="g-frame">
      <H.Beside
        panel={
          on && (
            <H.SidePanel
              title={part ? l("Lid", "الغطاء") : "WO-1042"}
              panelKey={part ? "lid" : "order"}
              sub={l("Small tank", "خزان صغير")}
              onClose={() => setOn(false)}
              full={part ? undefined : "#demo-works-order1042"}
              back={part ? { to: "WO-1042", onBack: () => setPart(false) } : undefined}
              waiting={waiting}
              actions={<H.Button variant="main">{l("Record a delivery", "تسجيل تسليم")}</H.Button>}
            >
              <H.Facts
                items={[
                  { label: l("Ordered", "المطلوب"), value: "60" },
                  { label: l("Finished", "المنتهي"), value: "57" },
                  { label: l("Due", "التسليم"), value: l("10 Dec 2026", "10 ديسمبر 2026") },
                ]}
              />
              {!part && !waiting && (
                <H.BeforeAfter
                  label={l("Days to deliver", "أيام التسليم")}
                  before={14}
                  after={9}
                  better="less"
                  names={[l("Last month", "الشهر الماضي"), l("This month", "هذا الشهر")]}
                />
              )}
              <div className="hd-row">
                {!part && <H.Button onClick={() => setPart(true)}>{l("Open its lid", "فتح الغطاء")}</H.Button>}
                <H.Button onClick={() => setWaiting(!waiting)}>
                  {waiting ? l("It came", "وصلت") : l("Still on its way", "ما زالت في الطريق")}
                </H.Button>
              </div>
            </H.SidePanel>
          )
        }
      >
        <div style={{ padding: 20 }}>
          <H.Button onClick={() => setOn(true)}>{l("Open order WO-1042", "فتح الأمر WO-1042")}</H.Button>
        </div>
      </H.Beside>
    </div>
  );
}
function Palette({ l }: { l: L }) {
  const [open, setOpen] = useState(false),
    go = l("Pages", "الصفحات"),
    act = l("Actions", "أوامر");
  return (
    <>
      <H.Button onClick={() => setOpen(true)}>
        {l("Open the search", "فتح البحث")} <kbd>Ctrl K</kbd>
      </H.Button>
      <H.CommandPalette
        open={open}
        onOpen={setOpen}
        commands={[
          { id: "1", label: l("Orders", "الأوامر"), group: go, run: noop },
          { id: "2", label: l("Materials", "المواد"), group: go, words: "stock", run: noop },
          { id: "3", label: l("New order", "أمر جديد"), group: act, icon: <Plus />, run: noop },
        ]}
      />
    </>
  );
}
function Uploads({ l }: { l: L }) {
  const [files, set] = useState<File[]>([]);
  return (
    <H.FileUpload
      label={l("Drawings", "الرسومات")}
      files={files}
      onChange={set}
      accept=".pdf,.dxf"
      maxBytes={5e6}
      hint={l("PDF or DXF, up to 5 MB each", "ملفات PDF أو DXF حتى 5 ميجابايت")}
    />
  );
}
function Repeats({ l }: { l: L }) {
  return (
    <Hold start={[{ item: "MAT-1042", n: 5 as number | null }]}>
      {(v, set) => (
        <H.RepeatSection
          title={l("Materials", "المواد")}
          items={v}
          onChange={set}
          make={() => ({ item: "", n: null })}
          addLabel={l("Add a material", "إضافة مادة")}
        >
          {(it, put) => (
            <div className="hd-row">
              <H.Field label={l("Code", "الكود")}>
                <H.TextInput value={it.item} onChange={(e) => put({ ...it, item: e.target.value })} />
              </H.Field>
              <H.Field label={l("Quantity", "الكمية")}>
                <H.NumberInput value={it.n} unit={l("kg", "كجم")} onChange={(n) => put({ ...it, n })} />
              </H.Field>
            </div>
          )}
        </H.RepeatSection>
      )}
    </Hold>
  );
}
interface Row {
  id: string;
  item: string;
  qty: number;
  due: string;
  line: string;
}
const rows = (l: L, n: number): Row[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `WO-${1000 + i}`,
    item: [l("Small tank", "خزان صغير"), l("Cabinet", "كابينة"), l("Radiator", "رادياتير")][i % 3]!,
    qty: 10 + ((i * 7) % 90),
    due: H.addDays("2026-12-10", (i * 3) % 60),
    line: "ABC"[i % 3]!,
  }));
const orderNoun = (l: L): H.Noun => ({
  one: l("order", "أمر"),
  few: l("orders", "أوامر"),
  many: l("orders", "أمرًا"),
  other: l("orders", "أمر"),
});
export const orderColumns = (l: L): H.Column<Row>[] => [
  { id: "id", header: l("Order", "الأمر"), value: (r) => r.id, width: 130, pinned: true },
  { id: "item", header: l("Item", "الصنف"), value: (r) => r.item, width: 180 },
  { id: "line", header: l("Line", "الخط"), value: (r) => r.line, width: 90 },
  { id: "due", header: l("Due", "التسليم"), value: (r) => r.due, kind: "date", width: 140 },
  { id: "qty", header: l("Quantity", "الكمية"), value: (r) => r.qty, kind: "number", width: 120, total: "sum" },
];

/** Many columns: each part has what is asked of it and what each station made. */
interface Load {
  id: string;
  item: string;
  week: string;
  /** For each part: how many are asked for, and what each station made. A part that is not there is not in the order. */
  parts: (readonly [asked: number, made: readonly number[]] | null)[];
}
const LOADS: Load[] = Array.from({ length: 36 }, (_, i) => ({
  id: `WO-${3100 + i * 7}`,
  item: `K${10 + (i % 9)}-${200 + i * 3}`,
  week: i < 14 ? "early" : "now",
  parts: [0, 1, 2, 3].map((p) => {
    if (p === 3 ? i % 3 : (i * 5 + p) % 11 === 0) return null;
    const asked = 4 + ((i * 13 + p * 5) % 56),
      reached = (i * 7 + p * 3) % 6;
    return [
      asked,
      [0, 1, 2, 3, 4].map((s) => (s < reached ? asked : s > reached ? 0 : Math.floor((asked * ((i + p) % 4)) / 5))),
    ] as const;
  }),
}));
function Loads({ l }: { l: L }) {
  const [every, setEvery] = useState(false);
  const stations = [l("Cut", "قص"), l("Weld", "لحام"), l("Blast", "رملة"), l("Paint", "دهان"), l("Deliv.", "تسليم")],
    stagesOf = (made: readonly number[]) => stations.map((name, s) => ({ name, done: made[s]! })),
    parts = [l("Frame", "الهيكل"), l("Cover", "الغطاء"), l("Tank", "الخزان"), l("Box", "العلبة")];
  return (
    <div className="g-frame g-tall">
      <H.DataTable
        fill
        full
        label={l("Orders by part and station", "الأوامر بالجزء والمحطة")}
        noun={orderNoun(l)}
        name={every ? "gallery-loads-all" : "gallery-loads"}
        key={`${every}`}
        phone={every ? "scroll" : "cards"}
        toolbar={
          <H.Segmented
            label={l("Show", "عرض")}
            value={every ? "all" : "stop"}
            onChange={(v) => setEvery(v === "all")}
            options={[
              { value: "stop", label: l("Where it stopped", "واقف فين") },
              { value: "all", label: l("All stations", "كل المحطات") },
            ]}
          />
        }
        rows={LOADS}
        rowKey={(r) => r.id}
        groupBy={{
          key: (r) => r.week,
          head: (k, of) => (
            <>
              {k === "early" ? l("Left from earlier weeks", "باقي من أسابيع سابقة") : l("This week", "هذا الأسبوع")}{" "}
              <span className="hd-muted">{of.length}</span>
            </>
          ),
        }}
        columns={[
          {
            id: "id",
            header: l("Order", "الأمر"),
            value: (r) => r.id,
            cell: (r) => (
              <>
                {r.id}
                <small>{r.item}</small>
              </>
            ),
            width: 220,
            pinned: true,
          },
          {
            id: "left",
            header: l("Left to deliver", "باقي للتسليم"),
            value: (r) => r.parts.reduce((n, p) => n + (p ? p[0] - p[1][4]! : 0), 0),
            kind: "number",
            width: 84,
          },
          ...(every
            ? parts.flatMap((group, p): H.Column<Load>[] => [
                {
                  id: `${p}`,
                  header: l("Asked", "المطلوب"),
                  group,
                  kind: "number",
                  width: 76,
                  value: (r) => r.parts[p]?.[0],
                  applies: (r) => (r.parts[p]?.[0] ?? 0) > 0,
                  total: "sum",
                },
                ...stations.map((header, s): H.Column<Load> => ({
                  id: `${p}.${s}`,
                  header,
                  group,
                  kind: "number",
                  width: 68,
                  value: (r) => r.parts[p]?.[1][s],
                  applies: (r) => (r.parts[p]?.[0] ?? 0) > 0,
                  of: (r) => r.parts[p]?.[0],
                  total: "sum",
                })),
              ])
            : parts.map((header, p): H.Column<Load> => ({
                id: `at-${p}`,
                header,
                width: 190,
                value: (r) => {
                  const part = r.parts[p];
                  const at = part && stoppedAt(part[0], stagesOf(part[1]));
                  return at ? `${at.at}. ${at.name}` : `${stations.length + 1}. ${l("Finished", "انتهى")}`;
                },
                applies: (r) => (r.parts[p]?.[0] ?? 0) > 0,
                cell: (r) => (
                  <StageStop
                    name={l(`${r.id}, ${header}`, `${header}، ${r.id}`)}
                    quantity={r.parts[p]![0]}
                    stages={stagesOf(r.parts[p]![1])}
                  />
                ),
              }))),
        ]}
        note={l("Empty: the order has no such part.", "الخانة الفارغة: الأمر ليس فيه هذا الجزء.")}
      />
    </div>
  );
}
/** Machines by day, each figure beside the machine's usual day. All of it is made up. */
interface Machine {
  id: string;
  hall: number;
  usual: number;
  days: (number | null)[];
}
const MACHINES: Machine[] = Array.from({ length: 18 }, (_, i) => {
  const usual = 40 + ((i * 37) % 9) * 20;
  return {
    id: `M-${String(i + 1).padStart(2, "0")}`,
    hall: Math.floor(i / 6) + 1,
    usual,
    days: Array.from({ length: 7 }, (_, d) => {
      const k = (i * 5 + d * 11) % 23;
      if (k === 0) return null;
      const share = k === 7 ? 0.3 : k === 15 ? 2.3 : k === 19 ? 0.45 : 0.72 + ((i * 7 + d * 13) % 10) / 16;
      return Math.round(usual * share);
    }),
  };
});
function Machines({ l }: { l: L }) {
  const [life, setLife] = useState(true);
  const days = ["2026-06-07", "2026-06-08", "2026-06-09", "2026-06-10", "2026-06-11", "2026-06-12", "2026-06-13"],
    { format } = H.useHadi();
  return (
    <H.DataTable
      full
      name="gallery-machines"
      label={l("Machines by day", "الماكينات باليوم")}
      noun={{
        one: l("machine", "ماكينة"),
        two: l("machines", "ماكينتان"),
        few: l("machines", "ماكينات"),
        many: l("machines", "ماكينة"),
        other: l("machines", "ماكينة"),
      }}
      phone="cards"
      toolbar={
        <H.Segmented
          label={l("Show", "عرض")}
          value={life ? "usual" : "plain"}
          onChange={(v) => setLife(v === "usual")}
          options={[
            { value: "usual", label: l("Beside the usual", "بجانب المعتاد") },
            { value: "plain", label: l("Figures alone", "الأرقام وحدها") },
          ]}
        />
      }
      rows={MACHINES}
      rowKey={(r) => r.id}
      groupBy={{ key: (r) => l(`Hall ${r.hall}`, `صالة ${r.hall}`), hue: life ? (_, of) => of[0]!.hall : undefined }}
      columns={[
        { id: "id", header: l("Machine", "الماكينة"), value: (r) => r.id, width: 120, pinned: true },
        { id: "usual", header: l("Usual day", "اليوم المعتاد"), value: (r) => r.usual, kind: "number", width: 96 },
        ...days.map((day, d): H.Column<Machine> => ({
          id: day,
          header: format.date(day).replace(/ 2026$/, ""),
          kind: "number",
          width: 92,
          value: (r) => r.days[d],
          level: life ? { usual: (r) => r.usual } : undefined,
          now: life && d === 5,
          total: "sum",
        })),
      ]}
    />
  );
}
interface Lot {
  id: string;
  kind: string;
  sign: H.SignName;
  plan: number;
  made: number[];
  late: number;
  hours: number | null;
  week: (number | null)[];
}
const KINDS: [string, string, H.SignName][] = [
  ["Transformers", "المحولات", "transformer"],
  ["Boxes", "الصناديق", "works"],
  ["Tools", "العدد", "gauge"],
];
const LOTS: Lot[] = Array.from({ length: 12 }, (_, i) => {
  const plan = 20 + ((i * 7) % 5) * 10;
  return {
    id: `B-${201 + i}`,
    kind: KINDS[Math.floor(i / 4)]![0],
    sign: (["reel", "core", "bolt", "plate"] as const)[i % 4]!,
    plan,
    made: [1, 0.8, 0.5].map((share, k) =>
      Math.round(plan * Math.min(1, Math.max(0, share + 0.3 - ((i * 3 + k) % 5) / 4))),
    ),
    late: [0, 0, 3, 0, 12, 0, 1, 7, 0, 0, 5, 0][i]!,
    hours: i === 9 ? null : ((i * 5) % 9) * 1.5,
    week:
      i === 5
        ? [null, null, null, 4, null, null, null]
        : Array.from({ length: 7 }, (_, d) => (i * i * 3 + d * d * 5 + i * d) % 11),
  };
});
/** Results side by side: the best of each group is marked. */
function Trials({ l }: { l: L }) {
  return (
    <H.DataTable
      label={l("Results of trials", "نتائج التجارب")}
      phone="cards"
      rows={[
        { id: "T-1", kind: 0, used: 82.4, minutes: 46 },
        { id: "T-2", kind: 0, used: 87.1, minutes: 51 },
        { id: "T-3", kind: 0, used: 79.8, minutes: 38 },
        { id: "T-4", kind: 1, used: 91.2, minutes: 64 },
        { id: "T-5", kind: 1, used: 91.2, minutes: null },
        { id: "T-6", kind: 1, used: 88.5, minutes: 57 },
        { id: "T-7", kind: 2, used: 74.6, minutes: 29 },
      ]}
      rowKey={(r) => r.id}
      groupBy={{ key: (r) => [l("Thin", "رفيع"), l("Medium", "متوسط"), l("Thick", "سميك")][r.kind]! }}
      columns={[
        { id: "id", header: l("Trial", "التجربة"), value: (r) => r.id, width: 140, pinned: true },
        {
          id: "used",
          header: l("Use %", "الاستغلال %"),
          value: (r) => r.used,
          kind: "number",
          best: "more",
          width: 130,
        },
        {
          id: "minutes",
          header: l("Minutes", "الدقائق"),
          value: (r) => r.minutes,
          kind: "number",
          best: "less",
          bar: {},
          width: 190,
        },
      ]}
    />
  );
}
/** One line of products, with its own colour and the drawings of its stages. */
function Lots({ l }: { l: L }) {
  const [line, setLine] = useState("1"),
    stages: [string, string, H.SignName][] = [
      ["Windings", "الملفات", "reel"],
      ["Core", "القلب", "core"],
      ["Assembly", "التجميع", "bolt"],
    ];
  const kind = (k: string) => KINDS.find(([en]) => en === k)!;
  return (
    <H.DataTable
      full
      name="gallery-lots"
      label={l("Orders with drawings", "أوامر برسوم")}
      noun={orderNoun(l)}
      phone="cards"
      hue={line === "1" ? "main" : 2}
      none={l("No late orders in this line today.", "لا أوامر متأخرة في هذا الخط اليوم.")}
      toolbar={
        <H.Segmented
          label={l("Show", "عرض")}
          value={line}
          onChange={setLine}
          options={[
            { value: "1", label: l("Line 1", "الخط 1") },
            { value: "2", label: l("Line 2", "الخط 2") },
            { value: "3", label: l("A line without orders", "خط بلا أوامر") },
          ]}
        />
      }
      rows={line === "3" ? [] : LOTS}
      rowKey={(r) => r.id}
      groupBy={{
        key: (r) => r.kind,
        head: (k) => l(k, kind(k)[1]),
        mark: (k) => <H.Sign name={kind(k)[2]} />,
      }}
      columns={[
        {
          id: "id",
          header: l("Order", "الأمر"),
          value: (r) => r.id,
          width: 190,
          pinned: true,
          mark: (r) => <H.Sign name={r.sign} />,
        },
        ...stages.map(([en, ar, sign], k): H.Column<Lot> => ({
          id: en,
          header: l(en, ar),
          sign: <H.Sign name={sign} />,
          kind: "number",
          width: 104,
          value: (r) => r.made[k],
          of: (r) => r.plan,
          paleZero: true,
          total: "sum",
        })),
        {
          id: "whole",
          header: l("Made of the plan", "المنجز من الخطة"),
          kind: "number",
          width: 170,
          value: (r) => r.made[2],
          bar: { to: (r) => r.plan },
        },
        {
          id: "late",
          header: l("Days late", "أيام التأخير"),
          kind: "number",
          width: 150,
          value: (r) => r.late,
          paleZero: true,
          bar: { hue: "danger" },
        },
        {
          id: "hours",
          header: l("Hours stopped", "ساعات التوقف"),
          kind: "number",
          width: 150,
          value: (r) => r.hours,
          paleZero: true,
          bar: { to: 24, hue: (r) => ((r.hours ?? 0) >= 9 ? "warning" : undefined) },
        },
        {
          id: "week",
          header: l("Last 7 days", "آخر 7 أيام"),
          width: 116,
          value: (r) => r.week.at(-1),
          cell: (r) => <H.Spark values={r.week} label={l("Made, last 7 days", "المنجز، آخر 7 أيام")} />,
        },
        {
          id: "people",
          header: l("People", "العمال"),
          width: 156,
          value: (r) => r.plan / 10 + 2,
          cell: (r) => (
            <H.Tally
              label={l("People", "العمال")}
              figure={r.plan / 10 + 2}
              items={[
                { label: l("came", "حضر"), count: r.plan / 10 + 2, hue: "success" },
                { label: l("absent", "غاب"), count: r.late > 4 ? 1 : 0, hue: "danger" },
                { label: l("on leave", "إجازة"), count: r.plan > 40 ? 2 : 0, hollow: true },
              ]}
            />
          ),
        },
      ]}
    />
  );
}
function Grouped({ l }: { l: L }) {
  const list = rows(l, 240).map((r, i) => ({
    ...r,
    product: l(`Product ${Math.floor(i / 8) + 1}`, `المنتج ${Math.floor(i / 8) + 1}`),
    cut: r.qty - (i % 4),
    weld: Math.max(0, r.qty - (i % 6) * 2),
    done: i % 24 < 8,
  }));
  const [behind, setBehind] = useState(false);
  type Order = (typeof list)[number];
  const stage = (part: string, id: "cut" | "weld", header: string): H.Column<Order> => ({
    id: `${part}-${id}`,
    header,
    group: part,
    value: (r) => r[id],
    kind: "number",
    width: 110,
    total: "sum",
  });
  const parts = [l("Body", "الجسم"), l("Cover", "الغطاء"), l("Base", "القاعدة")];
  return (
    <div className="g-frame g-tall" style={{ blockSize: 540 }}>
      <H.DataTable
        fill
        label={l("Orders by product", "الأوامر حسب المنتج")}
        name="gallery-by-product"
        noun={orderNoun(l)}
        rows={behind ? list.filter((r) => r.weld < r.qty) : list}
        rowKey={(r) => r.id}
        toolbar={
          <H.Segmented
            label={l("Show", "عرض")}
            value={behind ? "behind" : "all"}
            onChange={(v) => setBehind(v === "behind")}
            options={[
              { value: "all", label: l("All", "الكل") },
              { value: "behind", label: l("Welding behind", "اللحام متأخر") },
            ]}
          />
        }
        groupBy={{ key: (r) => r.product, closed: (_, of) => of.every((r) => r.done), narrowed: behind }}
        columns={[
          { id: "id", header: l("Order", "الأمر"), value: (r) => r.id, width: 210, pinned: true },
          { id: "due", header: l("Due", "التسليم"), value: (r) => r.due, kind: "date", width: 130 },
          ...parts.flatMap((p) => [stage(p, "cut", l("Cut", "القص")), stage(p, "weld", l("Weld", "اللحام"))]),
        ]}
        bulk={(r) => <H.Button>{l(`Move ${r.length} orders`, `نقل ${r.length} أمر`)}</H.Button>}
        phone="cards"
        full
      />
    </div>
  );
}
/** A figure of the page's own, over the rows the table shows. */
function Paged({ l }: { l: L }) {
  const { format } = H.useHadi(),
    list = rows(l, 23),
    [keys, setKeys] = useState<string[]>([]),
    qty = new Map(list.map((r) => [r.id, r.qty]));
  return (
    <H.DataTable
      phone="cards"
      full
      onShown={setKeys}
      note={`${l("Quantity in these orders", "الكمية في هذه الأوامر")}: ${format.number(keys.reduce((s, k) => s + (qty.get(k) ?? 0), 0))}`}
      label={l("Orders in pages", "الأوامر بصفحات")}
      noun={orderNoun(l)}
      rows={list}
      pageSize={5}
      rowKey={(r) => r.id}
      columns={orderColumns(l)}
      expand={(r) => (
        <H.Facts
          items={[
            { label: l("Line", "الخط"), value: r.line },
            { label: l("Item", "الصنف"), value: r.item },
          ]}
        />
      )}
    />
  );
}

export function corePages(l: L): Leaf[] {
  const opts = [
    { value: "a", label: l("Line A", "الخط أ"), count: 12 },
    { value: "b", label: l("Line B", "الخط ب"), count: 4 },
    { value: "c", label: l("Line C", "الخط ج"), count: 0 },
  ];
  const thousands = Array.from({ length: 3000 }, (_, i) => ({
    value: `${i + 1}`,
    label:
      i % 250 === 249
        ? l(
            `Drawing ${i + 1}, the one with a long name that takes a second line`,
            `الرسمة ${i + 1}، ولها اسم طويل يأخذ سطرًا ثانيًا في القائمة الضيقة`,
          )
        : l(`Drawing ${i + 1}`, `الرسمة ${i + 1}`),
    count: (i * 7) % 90,
  }));
  const many = Array.from({ length: 40 }, (_, i) => ({
    value: `s${i}`,
    label: l(`Supplier ${i + 1}`, `المورد ${i + 1}`),
  }));
  const g = { base: l("Foundation", "الأساس"), core: l("Components", "المكونات") };
  return [
    {
      id: "foundation",
      title: l("Colour, type and space", "الألوان والخط والمسافات"),
      group: g.base,
      ready: "ready",
      items: [
        {
          name: l("States", "الحالات"),
          note: l(
            "Colour never stands alone: each state has a sign and a word.",
            "اللون لا يقف وحده: لكل حالة علامة وكلمة.",
          ),
          node: (
            <div className="hd-row g-gap">
              {(
                [
                  ["success", l("Finished", "انتهى")],
                  ["info", l("Running", "شغال")],
                  ["warning", l("Not confirmed", "غير مؤكد")],
                  ["danger", l("Late", "متأخر")],
                  ["unknown", l("Unknown", "غير معروف")],
                  ["neutral", l("Planned", "مخطط")],
                ] as const
              ).map(([t, w]) => (
                <H.Status key={t} tone={t}>
                  {w}
                </H.Status>
              ))}
            </div>
          ),
        },
        {
          name: l("Grounds and lines", "الخلفيات والخطوط"),
          node: (
            <div className="g-swatches">
              {[
                "bg",
                "surface",
                "quiet",
                "border",
                "edge",
                "rule",
                "muted",
                "soft",
                "text",
                "brand",
                "brand-tint",
                "action",
                "link",
              ].map((v) => (
                <div key={v}>
                  <i style={{ background: `var(--hd-${v})` }} />
                  <code>{v}</code>
                </div>
              ))}
            </div>
          ),
        },
        {
          name: l("Chart hues", "ألوان الرسوم"),
          node: (
            <div className="g-swatches">
              {["brand", "hue-1", "hue-2", "hue-3", "hue-4", "hue-5"].map((v) => (
                <div key={v}>
                  <i style={{ background: `var(--hd-${v})` }} />
                  <code>{v}</code>
                </div>
              ))}
            </div>
          ),
        },
        {
          name: l("Type", "الخط"),
          node: (
            <div className="hd-stack">
              <span className="hd-figure" style={{ fontSize: "var(--hd-fs-figure)" }}>
                1,482
              </span>
              <span style={{ fontSize: "var(--hd-fs-title)", fontWeight: 700 }}>{l("Page title", "عنوان الصفحة")}</span>
              <span style={{ fontSize: "var(--hd-fs-heading)", fontWeight: 700 }}>
                {l("Section heading", "عنوان القسم")}
              </span>
              <span>{l("Body text for reading and forms.", "نص القراءة والنماذج.")}</span>
              <span className="hd-note">{l("A quiet note under a figure.", "ملاحظة هادئة تحت الرقم.")}</span>
            </div>
          ),
        },
      ],
    },
    {
      id: "buttons",
      title: l("Buttons and menus", "الأزرار والقوائم"),
      group: g.core,
      ready: "ready",
      items: [
        {
          name: "Button",
          note: l("One main button on a page.", "زر رئيسي واحد في الصفحة."),
          node: (
            <div className="hd-row">
              <H.Button variant="main" icon={<Plus />}>
                {l("New order", "أمر جديد")}
              </H.Button>
              <H.Button icon={<Download />}>{l("Export", "تصدير")}</H.Button>
              <H.Button variant="quiet">{l("Cancel", "إلغاء")}</H.Button>
              <H.Button variant="danger">{l("Delete", "حذف")}</H.Button>
              <H.Button busy>{l("Saving", "جاري الحفظ")}</H.Button>
              <H.Button disabled>{l("Not allowed", "غير متاح")}</H.Button>
            </div>
          ),
        },
        {
          name: "IconButton",
          node: (
            <div className="hd-row">
              <H.IconButton label={l("Edit", "تعديل")} icon={<Pencil />} />
              <H.IconButton label={l("Copy", "نسخ")} icon={<Copy />} variant="plain" />
            </div>
          ),
        },
        {
          name: "Menu",
          node: (
            <H.Menu
              align="start"
              trigger={<H.Button>{l("Actions", "إجراءات")}</H.Button>}
              items={[
                { label: l("Edit", "تعديل"), icon: <Pencil />, onSelect: noop },
                { label: l("Copy number", "نسخ الرقم"), keys: "Ctrl+C", onSelect: noop },
                { label: l("Move", "نقل"), disabled: true, onSelect: noop },
                "line",
                { label: l("Delete", "حذف"), danger: true, icon: <Trash2 />, onSelect: noop },
              ]}
            />
          ),
        },
        {
          name: "ContextMenu",
          note: l("By right click, or a long press.", "بالزر الأيمن أو بالضغط المطول."),
          node: (
            <H.ContextMenu
              items={[
                { label: l("Open", "فتح"), onSelect: noop },
                { label: l("Copy", "نسخ"), onSelect: noop },
              ]}
            >
              <div className="g-area" tabIndex={0}>
                {l("Right click here", "اضغط بالزر الأيمن هنا")}
              </div>
            </H.ContextMenu>
          ),
        },
      ],
    },
    {
      id: "form",
      title: l("Form fields", "خانات النماذج"),
      group: g.core,
      ready: "ready",
      items: [
        {
          name: "Field, TextInput",
          node: (
            <div className="hd-cols">
              <H.Field
                label={l("Order number", "رقم الأمر")}
                hint={l("As printed on the order", "كما هو مطبوع في الأمر")}
              >
                <H.TextInput defaultValue="WO-1042" />
              </H.Field>
              <H.Field label={l("Customer", "العميل")} error={l("Choose a customer", "اختر العميل")}>
                <H.TextInput />
              </H.Field>
              <H.Field label={l("Closed by", "أغلقه")}>
                <H.TextInput disabled defaultValue={l("Mona", "منى")} />
              </H.Field>
            </div>
          ),
        },
        {
          name: "NumberInput, Select",
          node: (
            <div className="hd-cols">
              <H.Field label={l("Quantity", "الكمية")}>
                <Hold start={60 as number | null}>
                  {(v, s) => <H.NumberInput value={v} onChange={s} unit={l("pieces", "قطعة")} />}
                </Hold>
              </H.Field>
              <H.Field label={l("Line", "الخط")} optional>
                <H.Select options={opts} placeholder={l("Any line", "أي خط")} defaultValue="" />
              </H.Field>
              <H.Field label={l("Start time", "وقت البدء")}>
                <H.TimeInput defaultValue="08:30" />
              </H.Field>
            </div>
          ),
        },
        {
          name: 'Combobox look="filter", MultiSelect',
          note: l(
            "A filter that is on is coloured, and its cross takes it off. From nine lines on there is a search. On a phone the list is a sheet from the foot.",
            "الفلتر المختار ملوّن، وعلامته تلغيه. البحث يظهر من تسعة اختيارات. وعلى الموبايل تفتح القائمة من أسفل الشاشة.",
          ),
          node: (
            <div className="hd-row">
              <Hold start={"weld" as string | null}>
                {(v, s) => (
                  <H.Combobox
                    look="filter"
                    steady
                    label={l("Stage", "المرحلة")}
                    all={l("All stages", "كل المراحل")}
                    value={v}
                    onChange={s}
                    options={[
                      { value: "cut", label: l("Cutting", "القص"), count: 12, tone: "info" },
                      { value: "weld", label: l("Welding", "اللحام"), count: 7, tone: "warning" },
                      {
                        value: "raw",
                        label: l("Raw material on order", "خامات تحت التوريد"),
                        count: 0,
                        tone: "danger",
                      },
                      { value: "done", label: l("Ready to ship", "جاهز للشحن"), count: 31, tone: "success" },
                    ]}
                  />
                )}
              </Hold>
              <Hold start={null as string | null}>
                {(v, s) => (
                  <H.Combobox
                    look="filter"
                    steady
                    label={l("Bought from", "جهة الشراء")}
                    all={l("All suppliers", "كل الموردين")}
                    options={many}
                    value={v}
                    onChange={s}
                  />
                )}
              </Hold>
              <Hold start={["a"]}>
                {(v, s) => <H.MultiSelect label={l("Line", "الخط")} options={opts} value={v} onChange={s} />}
              </Hold>
            </div>
          ),
        },
        {
          name: "Combobox, MultiSelect",
          node: (
            <div className="hd-cols">
              <H.Field label={l("Supplier", "المورد")}>
                <Hold start={null as string | null}>
                  {(v, s) => (
                    <H.Combobox
                      label={l("Supplier", "المورد")}
                      options={many}
                      value={v}
                      onChange={s}
                      placeholder={l("Type to search", "اكتب للبحث")}
                    />
                  )}
                </Hold>
              </H.Field>
              <H.Field label={l("Lines", "الخطوط")}>
                <Hold start={["a", "b"]}>
                  {(v, s) => (
                    <H.MultiSelect look="field" label={l("Lines", "الخطوط")} options={opts} value={v} onChange={s} />
                  )}
                </Hold>
              </H.Field>
            </div>
          ),
        },
        {
          name: "Combobox, MultiSelect: 3,000",
          note: l(
            "Past two hundred choices only those in view are drawn: the list opens at once and works as a short one does.",
            "بعد مئتي اختيار تُرسم السطور الظاهرة فقط: تفتح القائمة فورًا وتعمل كالقائمة القصيرة.",
          ),
          node: (
            <div className="hd-row" data-try="thousands">
              <Hold start={"2000" as string | null}>
                {(v, s) => (
                  <H.Combobox
                    look="filter"
                    label={l("Drawing", "الرسمة")}
                    all={l("All drawings", "كل الرسومات")}
                    options={thousands}
                    value={v}
                    onChange={s}
                  />
                )}
              </Hold>
              <Hold start={[] as string[]}>
                {(v, s) => (
                  <H.MultiSelect label={l("Drawings", "الرسومات")} options={thousands} value={v} onChange={s} />
                )}
              </Hold>
            </div>
          ),
        },
        {
          name: "DateInput, DateRange",
          node: (
            <div className="hd-cols">
              <H.Field label={l("Due date", "تاريخ التسليم")}>
                <Hold start={"2027-01-14" as string | null}>
                  {(v, s) => <H.DateInput label={l("Due date", "تاريخ التسليم")} value={v} onChange={s} />}
                </Hold>
              </H.Field>
              <H.Field label={l("Period", "الفترة")}>
                <Hold start={null as H.Range | null}>
                  {(v, s) => <H.DateRange label={l("Period", "الفترة")} value={v} onChange={s} />}
                </Hold>
              </H.Field>
            </div>
          ),
        },
        {
          name: "Checkbox, RadioGroup",
          node: (
            <div className="hd-cols">
              <div className="hd-stack">
                <H.Checkbox label={l("Send a message when it is done", "إرسال رسالة عند الانتهاء")} defaultChecked />
                <H.Checkbox
                  label={l("Lock the order", "قفل الأمر")}
                  hint={l("Nobody can change it after that", "لا يمكن لأحد تعديله بعد ذلك")}
                />
              </div>
              <Hold start="n">
                {(v, s) => (
                  <H.RadioGroup
                    label={l("Priority", "الأولوية")}
                    value={v}
                    onChange={s}
                    options={[
                      { value: "n", label: l("Normal", "عادية") },
                      {
                        value: "h",
                        label: l("High", "عالية"),
                        hint: l("Goes before other orders", "يسبق بقية الأوامر"),
                      },
                    ]}
                  />
                )}
              </Hold>
            </div>
          ),
        },
        {
          name: "SearchInput",
          node: (
            <Hold start="">
              {(v, s) => (
                <H.SearchInput
                  label={l("Search orders", "بحث في الأوامر")}
                  placeholder={l("Order or item", "أمر أو صنف")}
                  value={v}
                  onChange={s}
                />
              )}
            </Hold>
          ),
        },
        {
          name: "Textarea",
          node: (
            <H.Field label={l("Note", "ملاحظة")}>
              <H.Textarea />
            </H.Field>
          ),
        },
        { name: "RepeatSection", node: <Repeats l={l} /> },
        { name: "FileUpload", node: <Uploads l={l} /> },
      ],
    },
    {
      id: "show",
      title: l("Figures and states", "الأرقام والحالات"),
      group: g.core,
      ready: "ready",
      items: [
        {
          name: "Was, Follow",
          note: l(
            "What a thing was before, under its state, and the star of whoever wants to hear of it.",
            "ما كان عليه الشيء قبل ذلك، تحت حالته، ونجمة من يريد أن يعرف أخباره.",
          ),
          node: <Marked l={l} />,
        },
        {
          name: "Figure",
          node: (
            <H.Figures label={l("Today", "اليوم")}>
              <H.Figure
                value="42"
                label={l("orders running", "أمر شغال")}
                onOpen={noop}
                how={{
                  counts: l(
                    "Orders released to the floor and not finished. Orders on hold are left out.",
                    "الأوامر المُفرج عنها للورشة ولم تنتهِ. الأوامر الموقوفة غير محسوبة.",
                  ),
                  source: l("Order list", "قائمة الأوامر"),
                  updated: "2026-12-22T08:10:00",
                }}
              />
              <H.Figure value="7" label={l("late", "متأخر")} tone="danger" onOpen={noop} />
              <H.Figure
                value="112"
                label={l("units made today", "وحدة صُنعت اليوم")}
                against={{ actual: 112, plan: 120, word: l("planned", "مخطط") }}
                how={{
                  counts: l(
                    "Whole units that passed painting today, both shifts.",
                    "الوحدات الكاملة التي خرجت من الدهان اليوم في الورديتين.",
                  ),
                  lines: [
                    { label: l("Day shift", "الوردية الصباحية"), value: "64" },
                    { label: l("Night shift", "الوردية الليلية"), value: "48" },
                    { label: l("Made", "المنفذ"), value: "112" },
                  ],
                  source: l("Shift papers", "أوراق الورديات"),
                }}
              />
              <H.Figure
                value="4.7"
                unit="%"
                label={l("scrap", "الهالك")}
                against={{ actual: 4.7, plan: 5, word: l("limit", "حد أقصى"), better: "less" }}
              />
              <H.Figure value="—" label={l("scrap, no data", "الهالك، لا بيانات")} />
            </H.Figures>
          ),
        },
        {
          name: "Explained",
          note: l(
            "Rest the mouse on the figure, or press it, to see how it is worked out.",
            "قف بالماوس على الرقم أو اضغط عليه لترى طريقة حسابه.",
          ),
          node: (
            <H.Explained
              label={l("Short in January", "العجز في يناير")}
              counts={l(
                "What January's orders need and stock with confirmed deliveries does not cover.",
                "ما تحتاجه أوامر يناير ولا يغطيه المخزون مع التوريدات المؤكدة.",
              )}
              lines={[
                { label: l("In stock", "في المخزون"), value: "85" },
                { label: l("Deliveries", "التوريدات"), value: "+35" },
                { label: l("Needed", "المطلوب"), value: "-165" },
                { label: l("Short", "العجز"), value: "-45" },
              ]}
              source={l("Stock and open orders", "المخزون والأوامر المفتوحة")}
            >
              -45
            </H.Explained>
          ),
        },
        {
          name: "Badge, Status",
          node: (
            <div className="hd-row g-gap">
              <H.Badge>{l("Draft", "مسودة")}</H.Badge>
              <H.Badge tone="info">{l("Expedite", "استعجال")}</H.Badge>
              <H.Badge tone="warning">{l("Confirm date", "تأكيد الموعد")}</H.Badge>
              <H.Badge tone="danger">{l("Purchase", "شراء")}</H.Badge>
              <H.Badge tone="success">{l("Best", "الأفضل")}</H.Badge>
            </div>
          ),
        },
        {
          name: "Parts, Progress",
          node: (
            <div className="hd-cols">
              <H.Parts
                label={l("Orders", "الأوامر")}
                parts={[
                  { value: 24, label: l("ready", "جاهز"), tone: "success" },
                  { value: 9, label: l("not confirmed", "غير مؤكد"), tone: "warning" },
                  { value: 7, label: l("short", "ناقص"), tone: "danger" },
                ]}
              />
              <H.Progress value={38} of={60} label={l("Finished", "المنتهي")} />
            </div>
          ),
        },
        {
          name: "Notice",
          node: (
            <div className="hd-stack">
              <H.Notice tone="warning" action={<H.Button>{l("Check stock", "مراجعة المخزون")}</H.Button>}>
                {l("The stock is 4 days old.", "المخزون منذ 4 أيام.")}
              </H.Notice>
              <H.Notice tone="danger">
                {l(
                  "The import stopped at row 18: the date is not valid.",
                  "توقف الاستيراد عند الصف 18: التاريخ غير صحيح.",
                )}
              </H.Notice>
              <H.Notice tone="success">{l("212 rows imported.", "تم استيراد 212 صفًا.")}</H.Notice>
            </div>
          ),
        },
        {
          name: "DataAge",
          node: (
            <div className="hd-row g-gap">
              <H.DataAge date="2026-12-21" today={D.TODAY} />
              <H.DataAge date="2026-12-09" today={D.TODAY} />
            </div>
          ),
        },
        {
          name: "Loading, Empty, Failed",
          node: (
            <div className="hd-cols">
              <H.Loading rows={3} />
              <H.Empty
                title={l("No orders yet", "لا توجد أوامر بعد")}
                action={<H.Button icon={<Plus />}>{l("New order", "أمر جديد")}</H.Button>}
              >
                {l("Orders you add show here.", "الأوامر التي تضيفها تظهر هنا.")}
              </H.Empty>
              <H.Failed title={l("Orders did not load", "لم يتم تحميل الأوامر")} onRetry={noop}>
                {l("The connection was lost.", "انقطع الاتصال.")}
              </H.Failed>
            </div>
          ),
        },
        {
          name: "Steps",
          node: (
            <H.Steps
              label={l("Today", "اليوم")}
              steps={[
                {
                  label: l("Import stock", "استيراد المخزون"),
                  figure: "212",
                  detail: l("rows, 08:10", "صفًا، 08:10"),
                  done: true,
                },
                {
                  label: l("Record deliveries", "تسجيل التسليم"),
                  figure: "4",
                  detail: l("orders wait", "أوامر تنتظر"),
                  done: false,
                  action: <H.Button variant="main">{l("Record", "تسجيل")}</H.Button>,
                },
                { label: l("Send the plan", "إرسال الخطة"), figure: "1", detail: l("plan", "خطة"), done: false },
              ]}
            />
          ),
        },
        {
          name: "History",
          node: (
            <H.History
              label={l("Changes", "التغييرات")}
              changes={[
                {
                  id: "1",
                  who: l("Mona", "منى"),
                  when: "2026-12-22T09:14:00",
                  what: l("changed the due date", "غيرت تاريخ التسليم"),
                  field: l("Due", "التسليم"),
                  before: l("10 Jan", "10 يناير"),
                  after: l("14 Jan", "14 يناير"),
                  onUndo: noop,
                },
                {
                  id: "2",
                  who: l("Sami", "سامي"),
                  when: "2026-12-21T15:40:00",
                  what: l("added the order", "أضاف الأمر"),
                },
              ]}
            />
          ),
        },
      ],
    },
    {
      id: "navigation",
      title: l("Navigation", "التنقل"),
      group: g.core,
      ready: "ready",
      items: [
        {
          name: "PageHead, Breadcrumbs",
          node: (
            <H.PageHead
              named
              title="WO-1042"
              sub={l("Small tank, 60 pieces", "خزان صغير، 60 قطعة")}
              path={[
                { label: l("Orders", "الأوامر"), href: "#navigation" },
                { label: l("Line A", "الخط أ"), href: "#navigation" },
                { label: "WO-1042" },
              ]}
              actions={<H.Button variant="main">{l("Record a delivery", "تسجيل تسليم")}</H.Button>}
            />
          ),
        },
        {
          name: "PageBar",
          wide: true,
          note: l(
            "Views first, then what narrows the rows, then the actions. The page's name is not written: the menu shows it.",
            "العروض أولًا، ثم ما يضيّق الصفوف، ثم الأزرار. اسم الصفحة لا يُكتب لأن القائمة تُظهره.",
          ),
          node: (
            <Hold start={{ view: "station", line: "tr", q: "", on: ["late"] as string[] }}>
              {(v, set) => (
                <H.PageBar
                  label={l("Orders: views and filters", "الأوامر: العروض والفلاتر")}
                  on={v.on.length}
                  views={
                    <H.Segmented
                      label={l("View", "العرض")}
                      value={v.view}
                      onChange={(view) => set({ ...v, view })}
                      options={[
                        { value: "station", label: l("By station", "حسب المحطة") },
                        { value: "week", label: l("Weekly plan", "الخطة الأسبوعية") },
                        { value: "delays", label: l("Delays", "التأخيرات") },
                      ]}
                    />
                  }
                  filters={
                    <>
                      <H.Segmented
                        label={l("Line", "الخط")}
                        value={v.line}
                        onChange={(line) => set({ ...v, line })}
                        options={[
                          { value: "tr", label: l("Tanks", "الخزانات") },
                          { value: "lv", label: l("Cabinets", "الكبائن") },
                          { value: "mb", label: l("Boxes", "الصناديق") },
                        ]}
                      />
                      <H.SearchInput
                        label={l("Search orders", "بحث في الأوامر")}
                        placeholder={l("Order or item", "أمر أو صنف")}
                        value={v.q}
                        onChange={(q) => set({ ...v, q })}
                      />
                      <H.CountFilter
                        label={l("Filters", "الفلاتر")}
                        value={v.on}
                        onChange={(on) => set({ ...v, on })}
                        options={[
                          { value: "late", label: l("late", "متأخر"), count: 13 },
                          { value: "noreason", label: l("no reason written", "بلا سبب مكتوب"), count: 9 },
                        ]}
                      />
                    </>
                  }
                  actions={
                    <>
                      <H.Button variant="quiet" icon={<Download />}>
                        {l("Export", "تصدير")}
                      </H.Button>
                      <H.Button variant="main" icon={<Plus />}>
                        {l("Add an order", "إضافة أمر")}
                      </H.Button>
                    </>
                  }
                />
              )}
            </Hold>
          ),
        },
        {
          name: "Tabs",
          node: (
            <Hold start="o">
              {(v, s) => (
                <H.Tabs
                  label={l("Order", "الأمر")}
                  value={v}
                  onChange={s}
                  tabs={[
                    { value: "o", label: l("Overview", "نظرة عامة") },
                    { value: "m", label: l("Materials", "المواد"), count: 3 },
                    { value: "h", label: l("History", "السجل") },
                  ]}
                />
              )}
            </Hold>
          ),
        },
        {
          name: "Segmented, CountFilter",
          node: (
            <div className="hd-stack">
              <Hold start="w">
                {(v, s) => (
                  <H.Segmented
                    label={l("Period", "الفترة")}
                    value={v}
                    onChange={s}
                    options={[
                      { value: "d", label: l("Day", "يوم") },
                      { value: "w", label: l("Week", "أسبوع") },
                      { value: "m", label: l("Month", "شهر") },
                    ]}
                  />
                )}
              </Hold>
              <Hold start={["late"] as string[]}>
                {(v, s) => (
                  <H.CountFilter
                    label={l("State", "الحالة")}
                    value={v}
                    onChange={s}
                    options={[
                      { value: "late", label: l("Late", "متأخر"), count: 7 },
                      { value: "held", label: l("Held", "متوقف"), count: 4 },
                      { value: "run", label: l("Running", "شغال"), count: 42 },
                    ]}
                  />
                )}
              </Hold>
            </div>
          ),
        },
        { name: "CommandPalette", node: <Palette l={l} /> },
        {
          name: "Notifications",
          node: (
            <H.Notifications
              onReadAll={noop}
              notes={[
                {
                  id: "1",
                  title: l("Order WO-1042 is late", "الأمر WO-1042 متأخر"),
                  body: l("12 days after its date", "بعد موعده بـ 12 يومًا"),
                  when: "2026-12-22T08:00:00",
                },
                { id: "2", title: l("Stock imported", "تم استيراد المخزون"), when: "2026-12-21T08:00:00", read: true },
              ]}
            />
          ),
        },
      ],
    },
    {
      id: "overlays",
      title: l("Windows and panels", "النوافذ واللوحات"),
      group: g.core,
      ready: "ready",
      items: [
        {
          name: "Tooltip, Popover",
          node: (
            <div className="hd-row">
              <H.Tooltip words={l("Opens the settings", "يفتح الإعدادات")}>
                <H.Button icon={<Settings />}>{l("Settings", "الإعدادات")}</H.Button>
              </H.Tooltip>
              <H.Popover
                label={l("Legend", "دليل الألوان")}
                trigger={<H.Button>{l("Legend", "دليل الألوان")}</H.Button>}
              >
                <p>{l("Red is short. Amber is not confirmed.", "الأحمر ناقص، والأصفر غير مؤكد.")}</p>
              </H.Popover>
            </div>
          ),
        },
        {
          name: "Dialog",
          note: l(
            "Only for a short task that must end before anything else.",
            "لمهمة قصيرة لازم تنتهي قبل أي شيء آخر.",
          ),
          node: <Dialogs l={l} />,
        },
        { name: "useConfirm", node: <Confirming l={l} /> },
        { name: "Toast", node: <Toasting l={l} /> },
        {
          name: "SidePanel, Beside",
          note: l(
            "Whatever is pressed opens here first, beside the list. The sign with two arrows makes it a page.",
            "أي شيء تضغطه يفتح هنا أولًا بجانب القائمة، والعلامة ذات السهمين تجعله صفحة كاملة.",
          ),
          wide: true,
          node: <Panels l={l} />,
        },
        {
          name: "BeforeAfter",
          note: l(
            "One figure at two moments on one scale, with the difference.",
            "رقم واحد في وقتين على مقياس واحد، ومعه الفرق.",
          ),
          node: (
            <H.BeforeAfter
              label={l("Scrap of the week", "هالك الأسبوع")}
              unit={l("kg", "كجم")}
              before={1240}
              after={860}
              better="less"
            />
          ),
        },
      ],
    },
    {
      id: "table",
      title: l("Data table", "جدول البيانات"),
      group: g.core,
      ready: "ready",
      items: [
        {
          name: "DataTable",
          wide: true,
          note: l(
            "Sort and filter from the column heads. Drag a head's edge to resize.",
            "الترتيب والفلترة من رؤوس الأعمدة، واسحب حافة الرأس لتغيير العرض.",
          ),
          node: (
            <div className="g-frame g-tall">
              <H.DataTable
                fill
                label={l("Orders", "الأوامر")}
                noun={orderNoun(l)}
                name="gallery-5000"
                full
                rows={rows(l, 5000)}
                rowKey={(r) => r.id}
                columns={orderColumns(l)}
                onOpen={noop}
                expand={(r) => (
                  <H.Field label={l("Remark", "ملاحظة")}>
                    <H.TextInput placeholder={r.item} />
                  </H.Field>
                )}
                bulk={(r) => <H.Button>{l(`Move ${r.length} orders`, `نقل ${r.length} أمر`)}</H.Button>}
                onExport={noop}
                note={l("In order of number", "بترتيب الرقم")}
              />
            </div>
          ),
        },
        {
          name: l("Rows in groups, heads in two lines", "صفوف في مجموعات ورؤوس على سطرين"),
          note: l(
            "Each order under its product. What is finished starts closed.",
            "كل أمر تحت منتجه، والمنتهي يبدأ مغلقًا.",
          ),
          wide: true,
          node: <Grouped l={l} />,
        },
        {
          name: l("Many columns: how far each part is", "أعمدة كثيرة: كل جزء وصل لأين"),
          note: l(
            "First where each part stopped and what is left there; a press shows its stations. All stations stand one press away: a line where a part ends, and green as far as the work has come.",
            "أولًا أين وقف كل جزء وكم بقي هناك، والضغطة تعرض محطاته. وكل المحطات على بعد ضغطة: خط عند نهاية كل جزء، والأخضر بقدر ما تم.",
          ),
          wide: true,
          node: <Loads l={l} />,
        },
        {
          name: l("A level in the cell", "مستوى جوه الخانة"),
          note: l(
            "Each day beside the usual day of its machine: full is the usual, and only under half and over double speak, with an arrow. Halls have a colour, and today is marked.",
            "كل يوم بجانب اليوم المعتاد لماكينته: الخانة الممتلئة هي المعتاد، ولا يلفت النظر إلا ما قل عن النصف أو زاد عن الضعف، ومعه سهم. ولكل صالة لون، واليوم الحالي معلَّم.",
          ),
          wide: true,
          node: <Machines l={l} />,
        },
        {
          name: l("Drawings in a table", "رسوم داخل الجدول"),
          note: l(
            "A small drawing over the name of a stage and before an order, a cell filled up to its plan in the colour of the line, bars for days late and hours stopped, the last seven days as a line, one dot for each person. A 0 is pale, and a line without orders is one sentence.",
            "رسمة صغيرة فوق اسم المرحلة وقبل الأمر، وخانة تمتلئ حتى خطتها بلون الخط، وأعمدة لأيام التأخير وساعات التوقف، وآخر سبعة أيام كخط، ونقطة لكل عامل. الصفر باهت، والخط الذي بلا أوامر جملة واحدة.",
          ),
          wide: true,
          node: <Lots l={l} />,
        },
        {
          name: l("The best of its group", "الأفضل في مجموعته"),
          note: l(
            "A sign and the bold figure mark the best result of each group. Equal ones are all marked, a group of one is not.",
            "علامة ورقم عريض لأفضل نتيجة في كل مجموعة. المتساوون كلهم معلَّمون، والمجموعة ذات الصف الواحد بلا علامة.",
          ),
          wide: true,
          node: <Trials l={l} />,
        },
        {
          name: l("Long heads", "رؤوس طويلة"),
          note: l(
            "A head that does not fit takes a second line. Past that it ends in dots, and says all of it on hover.",
            "الرأس الذي لا يكفيه العرض يأخذ سطرًا ثانيًا، وما زاد ينتهي بنقاط ويظهر كاملًا عند الوقوف عليه.",
          ),
          wide: true,
          node: (
            <H.DataTable
              label={l("Orders with long heads", "أوامر برؤوس طويلة")}
              rows={rows(l, 4)}
              rowKey={(r) => r.id}
              columns={[
                { id: "id", header: l("Order", "الأمر"), value: (r) => r.id, width: 120, pinned: true },
                { id: "item", header: l("Item", "الصنف"), value: (r) => r.item, width: 170 },
                ...[
                  l("Quantity ordered", "الكمية المطلوبة"),
                  l("Delivered to date", "المسلم حتى اليوم"),
                  l("Quantity left to deliver to the customer", "الكمية الباقية للتسليم إلى العميل"),
                ].map((header, i): H.Column<Row> => ({
                  id: `q${i}`,
                  header,
                  value: (r) => [r.qty, Math.floor(r.qty / 3), r.qty - Math.floor(r.qty / 3)][i],
                  kind: "number",
                  width: 112,
                  sortable: i !== 1,
                  total: "sum",
                })),
                {
                  id: "due",
                  header: l("Date promised", "التسليم المتفق عليه"),
                  value: (r) => r.due,
                  kind: "date",
                  width: 140,
                  sortable: false,
                },
              ]}
            />
          ),
        },
        {
          name: l("With pages and rows that open", "بصفحات وصفوف تفتح"),
          wide: true,
          node: <Paged l={l} />,
        },
        {
          name: l("Loading, empty, failed", "تحميل، فارغ، خطأ"),
          wide: true,
          node: (
            <div className="hd-stack">
              {[
                { loading: true },
                { empty: <H.Empty title={l("No orders yet", "لا توجد أوامر بعد")} /> },
                { error: { title: l("Orders did not load", "لم يتم تحميل الأوامر"), onRetry: noop } },
              ].map((x, i) => (
                <H.DataTable
                  key={i}
                  label={`${l("State", "حالة")} ${i + 1}`}
                  rows={[] as Row[]}
                  rowKey={(r) => r.id}
                  columns={orderColumns(l)}
                  {...x}
                />
              ))}
            </div>
          ),
        },
      ],
    },
    {
      id: "chart",
      title: l("Charts", "الرسوم"),
      group: g.core,
      ready: "ready",
      items: [
        {
          name: "Against",
          note: l(
            "Solid is what happened, empty is the plan, and the difference is green or red. The same everywhere.",
            "المليان هو ما حدث، والفارغ هو الخطة، والفرق أخضر أو أحمر. نفس الشكل في كل مكان.",
          ),
          node: (
            <div className="hd-cols">
              <H.Against
                title={l("Line B made half its plan; line A passed it", "الخط ب نفذ نصف خطته، والخط أ تجاوزها")}
                items={[
                  { label: l("Line A", "الخط أ"), actual: 24, plan: 23, unit: l("tanks", "خزان"), onOpen: noop },
                  { label: l("Line B", "الخط ب"), actual: 150, plan: 300, unit: l("boxes", "صندوق"), onOpen: noop },
                  {
                    label: l("Line C", "الخط ج"),
                    actual: null,
                    plan: 4,
                    unit: l("cabinets", "خزانة"),
                    note: l("Its paper has not arrived", "ورقته لم تصل بعد"),
                  },
                ]}
              />
              <H.Against
                title={l("Stops passed their limit; scrap stayed under it", "التوقفات تجاوزت حدها، والهالك بقي تحته")}
                words={{ plan: l("Limit", "الحد") }}
                items={[
                  { label: l("Stops", "التوقفات"), actual: 310, plan: 120, unit: l("min", "دقيقة"), better: "less" },
                  { label: l("Scrap", "الهالك"), actual: 4.7, plan: 5, unit: "%", better: "less" },
                  { label: l("Rework", "إعادة العمل"), actual: 12, plan: null },
                ]}
              />
            </div>
          ),
        },
        {
          name: "Chart",
          node: (
            <div className="hd-cols">
              <H.Chart
                title={l("Night shift fell below the plan on Wednesday", "الوردية الليلية نزلت عن الخطة يوم الأربعاء")}
                labels={[
                  l("Sun", "الأحد"),
                  l("Mon", "الاثنين"),
                  l("Tue", "الثلاثاء"),
                  l("Wed", "الأربعاء"),
                  l("Thu", "الخميس"),
                ]}
                target={{ value: 100, label: l("Plan", "الخطة") }}
                series={[
                  { name: l("Day", "الصباحية"), values: [104, 110, 98, 101, 107] },
                  { name: l("Night", "الليلية"), values: [92, 95, 90, 61, 88] },
                ]}
              />
              <H.Chart
                kind="line"
                title={l("Scrap falls for the third month", "الهالك ينخفض للشهر الثالث")}
                unit="%"
                labels={[
                  l("Aug", "أغسطس"),
                  l("Sep", "سبتمبر"),
                  l("Oct", "أكتوبر"),
                  l("Nov", "نوفمبر"),
                  l("Dec", "ديسمبر"),
                ]}
                series={[{ name: l("Scrap", "الهالك"), values: [6.4, 6.6, 5.8, 5.1, 4.7] }]}
              />
              <H.Chart
                kind="stacked"
                title={l("Welding holds most of the late orders", "اللحام يعطل معظم الأوامر المتأخرة")}
                labels={[l("Line A", "الخط أ"), l("Line B", "الخط ب"), l("Line C", "الخط ج")]}
                series={[
                  { name: l("Cut", "قص"), values: [2, 1, 3] },
                  { name: l("Weld", "لحام"), values: [9, 6, 2] },
                  { name: l("Paint", "دهان"), values: [1, 3, 1] },
                ]}
              />
            </div>
          ),
        },
      ],
    },
  ];
}
export const mark = <Factory aria-hidden />;
