import {
  Boxes,
  CalendarRange,
  ChartColumn,
  CircleCheck,
  House,
  Settings,
  ShoppingCart,
  TriangleAlert,
  Users,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import * as H from "../src";
import { Drawn } from "./drawn-page";
import * as M from "../src/modules/materials";
import * as P from "../src/modules/production";
import * as Q from "../src/modules/quality";
import * as S from "../src/modules/scheduling";
import * as T from "../src/templates";
import * as D from "./data";
import { CHECKS, DESK } from "./entrance-page";
import { AssistantAlone, Door, TryAssistant } from "./kit-pages";
import type { L } from "./data";
import { Works } from "./works";
import { defects, loads, measures, resources, startTasks } from "./module-pages";

const noop = () => {};
export interface DemoInfo {
  id: string;
  title: string;
  note: string;
  density: H.Density;
  brand?: H.Brand;
  pages: { id: string; template: string; title: string }[];
}
export const demos = (l: L): DemoInfo[] => [
  {
    id: "planning",
    title: l("Materials planning", "تخطيط المواد"),
    note: l("Tables that fill the window", "جداول تملأ الشاشة"),
    density: "compact",
    pages: [
      { id: "signin", template: "SignInPage", title: l("The way in", "الدخول") },
      { id: "today", template: "OperationalDashboard", title: l("A day in the plant", "يوم العمل في المصنع") },
      { id: "materials", template: "DataPage", title: l("200 materials in one table", "200 مادة في جدول واحد") },
      { id: "schedule", template: "PlanningWorkspace", title: l("A plan to move by hand", "خطة تتحرك بالسحب") },
      { id: "ask", template: "Assistant", title: l("The assistant alone, on a phone", "المساعد لوحده على الموبايل") },
    ],
  },
  {
    id: "works",
    title: l("Signs, stories and cards", "العلامات والقصص والكروت"),
    note: l(
      "The menu of small models, a card that explains, a page that tells its story",
      "قائمة من نماذج صغيرة، وكارت يشرح، وصفحة تحكي قصتها",
    ),
    density: "compact",
    pages: [{ id: "orders", template: "AppShell", title: l("The orders of a plant", "أوامر مصنع") }],
  },
  {
    id: "quality",
    title: l("Quality", "الجودة"),
    note: l("Inspection on a tablet or phone, with photos", "فحص على التابلت أو الموبايل، بالصور"),
    density: "comfortable",
    brand: { color: "#0f6f8a" },
    pages: [
      { id: "signin", template: "SignInPage", title: l("The way in", "الدخول") },
      { id: "overview", template: "AnalyticsPage", title: l("Which defects, and why", "أي عيوب ولماذا") },
      { id: "inspection", template: "InspectionWorkspace", title: l("Inspecting one piece", "فحص قطعة واحدة") },
      { id: "report", template: "RecordPage", title: l("One report from start to end", "تقرير واحد من أوله لآخره") },
    ],
  },
  {
    id: "business",
    title: l("Subscriptions", "الاشتراكات"),
    note: l("An ordinary business application, no factory in it", "تطبيق أعمال عادي لا علاقة له بالمصانع"),
    density: "comfortable",
    brand: { color: "#7a3e9d", colorButtons: true },
    pages: [
      { id: "summary", template: "ManagementDashboard", title: l("A summary for a manager", "ملخص للمدير") },
      { id: "approvals", template: "ApprovalPage", title: l("Requests waiting for an answer", "طلبات تنتظر الموافقة") },
      { id: "settings", template: "SettingsPage", title: l("Settings", "الإعدادات") },
    ],
  },
];
const Mark = ({ icon, name }: { icon: ReactNode; name?: string }) => (
  <span className="hd-brand">
    {icon}
    {name && <span>{name}</span>}
  </span>
);
const Notes = ({ l }: { l: L }) => (
  <H.Notifications
    notes={[{ id: "1", title: l("Order WO-1042 is late", "الأمر WO-1042 متأخر"), when: "2026-12-22T08:00:00" }]}
    onReadAll={noop}
  />
);

function Planning({ l, page }: { l: L; page: string }) {
  if (page === "ask") return <AssistantAlone l={l} />;
  return <PlanningPages l={l} page={page} />;
}
function PlanningPages({ l, page }: { l: L; page: string }) {
  const to = (p: string) => `#demo-planning-${p}`,
    names = {
      today: l("Today", "اليوم"),
      materials: l("Materials", "المواد"),
      schedule: l("Schedule", "الجدول الزمني"),
    },
    [palette, setPalette] = useState(false),
    [asking, setAsking] = useState(false);
  if (page === "signin")
    return (
      <Door
        l={l}
        onIn={() => {
          location.hash = to("today");
        }}
      />
    );
  return (
    <H.AppShell
      title={names[page as "today"] ?? names.today}
      brand={<Mark icon={<H.Logo name="" parts={DESK} size={30} />} name={l("Plant Desk", "مكتب المصنع")} />}
      mark={<Mark icon={<H.Logo name={l("Plant Desk", "مكتب المصنع")} parts={DESK} size={30} />} />}
      onSearch={() => setPalette(true)}
      notifications={<Notes l={l} />}
      searchWords={l("Order, part or page", "أمر أو قطعة أو صفحة")}
      start={<H.DataAge date="2026-12-21" today={D.TODAY} />}
      report={<H.ReportProblem title={names[page as "today"] ?? names.today} onSend={async () => {}} />}
      assistant={<H.AssistantButton open={asking} onOpen={setAsking} />}
      panel={
        asking && <TryAssistant l={l} about={names[page as "today"] ?? names.today} onClose={() => setAsking(false)} />
      }
      foot={<H.Person small name={l("Mona Adel", "منى عادل")} />}
      items={[
        { href: to("today"), label: names.today, icon: <House />, current: page === "today" },
        { href: to("materials"), label: names.materials, icon: <Boxes />, count: 6, current: page === "materials" },
        { href: to("schedule"), label: names.schedule, icon: <CalendarRange />, current: page === "schedule" },
      ]}
    >
      <H.CommandPalette
        open={palette}
        onOpen={setPalette}
        commands={Object.entries(names).map(([k, label]) => ({
          id: k,
          label,
          group: l("Pages", "الصفحات"),
          run: () => {
            location.hash = to(k);
          },
        }))}
      />
      {page === "materials" ? <MaterialsPage l={l} /> : page === "schedule" ? <SchedulePage l={l} /> : <Today l={l} />}
    </H.AppShell>
  );
}
function Today({ l }: { l: L }) {
  return (
    <T.OperationalDashboard
      title={l("Today", "اليوم")}
      sub={l("Tuesday 22 December, day shift", "الثلاثاء 22 ديسمبر، الوردية الصباحية")}
      actions={<H.Button>{l("Print for the floor", "طباعة لأرضية المصنع")}</H.Button>}
      stepsLabel={l("Work of the day", "شغل اليوم")}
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
        {
          label: l("Send the plan", "إرسال الخطة"),
          figure: "1",
          detail: l("plan for tomorrow", "خطة الغد"),
          done: false,
        },
      ]}
      main={
        <>
          <H.Section title={l("Where units wait", "أين تنتظر الوحدات")}>
            <P.WipFlow
              label={l("Where units wait", "أين تنتظر الوحدات")}
              piles={[
                { station: "cut", label: l("to cut", "تنتظر القص"), count: 42 },
                { station: "weld", label: l("to weld", "تنتظر اللحام"), count: 118 },
                { station: "paint", label: l("to paint", "تنتظر الدهان"), count: 36 },
                { station: "out", label: l("to deliver", "تنتظر التسليم"), count: 13 },
              ]}
              done={{ label: l("delivered", "تم تسليمها"), count: 101 }}
            />
          </H.Section>
          <H.Section title={l("Orders", "الأوامر")}>
            <P.ProductionOrders phone="cards" orders={D.orders(l)} today={D.TODAY} onOpen={noop} />
          </H.Section>
        </>
      }
      side={
        <>
          <H.Section title={l("Hold the most orders", "تعطل أكبر عدد أوامر")}>
            <M.CriticalShortages label={l("Shortages", "العجز")} shortages={D.shortages(l)} limit={4} onOpen={noop} />
          </H.Section>
          <H.Section title={l("Work centers", "مراكز العمل")}>
            <P.WorkCenters label={l("Work centers", "مراكز العمل")} centers={D.centers(l)} />
          </H.Section>
        </>
      }
    />
  );
}
function MaterialsPage({ l }: { l: L }) {
  const all = D.materials(l),
    months = D.periods(l),
    [tab, setTab] = useState("all"),
    [find, setFind] = useState(""),
    [at, setAt] = useState<{ key: string; i: number } | null>(null);
  // The key is kept and not the row: a refresh changes what is open, and one that is gone closes it.
  const keyOf = (m: M.PlannedMaterial) => `${m.code}|${m.unit}`,
    m = at && all.find((x) => keyOf(x) === at.key),
    open = m ? { m, i: at.i } : null;
  const is = (m: M.PlannedMaterial, s: string) => m.balances.some((b) => M.balanceState(b) === s),
    shown = all.filter(
      (m) =>
        (tab === "short" ? is(m, "short") : tab === "ask" ? is(m, "unconfirmed") && !is(m, "short") : true) &&
        H.fold(`${m.code} ${m.name}`).includes(H.fold(find)),
    );
  return (
    <T.DataPage
      name="gallery-materials"
      title={l("Materials", "المواد")}
      strip={
        <H.Tabs
          label={l("Materials", "المواد")}
          value={tab}
          onChange={setTab}
          tabs={[
            { value: "all", label: l("All materials", "كل المواد"), count: all.length },
            { value: "short", label: l("Short", "ناقص"), count: all.filter((m) => is(m, "short")).length },
            {
              value: "ask",
              label: l("Not confirmed", "غير مؤكد"),
              count: all.filter((m) => is(m, "unconfirmed") && !is(m, "short")).length,
            },
          ]}
        />
      }
      table={
        <M.AvailabilityMatrix
          fill
          full
          materials={shown}
          periods={months}
          onExplain={(m, i) => setAt({ key: keyOf(m), i })}
          onOpen={(m) => setAt({ key: keyOf(m), i: 1 })}
          name="gallery-materials"
          pageFilters={{
            value: { tab, find },
            onPick: (kept) => {
              setTab(kept.tab === "short" || kept.tab === "ask" ? kept.tab : "all");
              setFind(String(kept.find ?? ""));
            },
          }}
          openKey={open && at!.key}
          toolbar={
            <H.SearchInput
              label={l("Search materials", "بحث في المواد")}
              placeholder={l("Code or name", "الكود أو الاسم")}
              value={find}
              onChange={setFind}
            />
          }
          onExport={noop}
        />
      }
      panel={
        open && (
          <H.SidePanel
            panelKey={`${open.m.code}${open.i}`}
            title={open.m.code}
            sub={open.m.name}
            onClose={() => setAt(null)}
            actions={<H.Button variant="main">{l("Ask for a purchase", "طلب شراء")}</H.Button>}
          >
            <H.Section level={3} title={l(`Balance in ${months[open.i]}`, `رصيد ${months[open.i]}`)}>
              <H.Sum
                lines={[
                  { label: l("In stock", "في المخزون"), value: "85" },
                  { label: l("Deliveries", "التوريدات"), value: "+35" },
                  { label: l("Needed", "المطلوب"), value: "-165" },
                  { label: l("Short", "العجز"), value: "-45" },
                ]}
              />
            </H.Section>
            <H.Section level={3} title={l("Orders in turn", "الأوامر بالترتيب")}>
              <M.AllocationList label={l("Orders", "الأوامر")} unit={open.m.unit} lines={D.allocations} />
            </H.Section>
          </H.SidePanel>
        )
      }
    />
  );
}
function SchedulePage({ l }: { l: L }) {
  const [saved, setSaved] = useState(() => startTasks(l)),
    [tasks, set] = useState(saved),
    changes = tasks.filter((t, i) => t.start !== saved[i]!.start || t.resource !== saved[i]!.resource).length,
    toast = H.useToast();
  return (
    <T.PlanningWorkspace
      title={l("Schedule", "الجدول الزمني")}
      actions={
        <H.Segmented
          label={l("Range", "المدى")}
          value="m"
          onChange={noop}
          options={[
            { value: "w", label: l("Week", "أسبوع") },
            { value: "m", label: l("Four weeks", "أربعة أسابيع") },
          ]}
        />
      }
      changes={changes}
      words={{
        changed: (n) => l(`${n} moves not saved`, `نقلات غير محفوظة: ${n}`),
        save: l("Save the plan", "حفظ الخطة"),
        drop: l("Undo the moves", "تراجع عن النقلات"),
      }}
      onSave={() => {
        setSaved(tasks);
        toast(l("Plan saved", "تم حفظ الخطة"));
      }}
      onDrop={() => set(saved)}
      problems={
        <P.Bottleneck
          station={l("Welding cell 2", "خلية لحام 2")}
          waiting={118}
          reason={l("It has 13 hours more work than time", "عليها شغل يزيد عن وقتها بـ 13 ساعة")}
        />
      }
      schedule={
        <S.WorkCenterSchedule
          label={l("Work centers", "مراكز العمل")}
          resources={resources(l)}
          tasks={tasks}
          loads={loads(l)}
          from="2026-12-20"
          days={28}
          today={D.TODAY}
          onMove={(m) => set((a) => a.map((t) => (t.id === m.id ? { ...t, ...m } : t)))}
        />
      }
      load={
        <H.Section title={l("Load this week, hours", "حمل هذا الأسبوع بالساعات")}>
          <S.Capacity label={l("Load", "الحمل")} loads={loads(l)} />
        </H.Section>
      }
    />
  );
}

function Quality({ l, page }: { l: L; page: string }) {
  const to = (p: string) => `#demo-quality-${p}`,
    names = {
      overview: l("Defects", "العيوب"),
      inspection: l("Inspection", "الفحص"),
      report: l("Report NCR-118", "تقرير NCR-118"),
    };
  if (page === "signin")
    return (
      <Door
        l={l}
        of="racks"
        onIn={() => {
          location.hash = to("overview");
        }}
      />
    );
  return (
    <H.AppShell
      bottomBar
      title={names[page as "overview"] ?? names.overview}
      brand={<Mark icon={<H.Logo name="" parts={CHECKS} size={30} />} name={l("Check", "فحص")} />}
      mark={<Mark icon={<H.Logo name={l("Check", "فحص")} parts={CHECKS} size={30} />} />}
      notifications={<Notes l={l} />}
      items={[
        { href: to("overview"), label: names.overview, icon: <ChartColumn />, current: page === "overview" },
        {
          href: to("inspection"),
          label: names.inspection,
          icon: <CircleCheck />,
          count: 3,
          current: page === "inspection",
        },
        { href: to("report"), label: l("Reports", "التقارير"), icon: <TriangleAlert />, current: page === "report" },
      ]}
    >
      {page === "inspection" ? (
        <Inspect l={l} />
      ) : page === "report" ? (
        <Report l={l} />
      ) : page === "round" ? (
        <Round l={l} />
      ) : page.startsWith("drawn") ? (
        <Drawn l={l} steps={page !== "drawn"} long={page === "drawnlong"} />
      ) : (
        <Defects l={l} />
      )}
    </H.AppShell>
  );
}
/** A morning round over a page that has its menu at the foot on a phone: `#demo-quality-round`. The lines in the filter are those that still have a defect. */
function Round({ l }: { l: L }) {
  const toast = H.useToast();
  const [at, setAt] = useState<number | null>(0),
    [view, setView] = useState("late"),
    [lines, setLines] = useState<string[]>([]),
    [open, setOpen] = useState(["WO-1042 A", "WO-1050 B", "WO-1066 A", "WO-1071 C"]);
  const names = [
      l("New defects", "العيوب الجديدة"),
      l("To inspect", "المطلوب فحصه"),
      l("Late reports", "تقارير متأخرة"),
    ],
    lineOf = (row: string) => row.at(-1)!,
    lineName = (line: string) => `${l("Line", "الخط")} ${line}`,
    views = [
      ["new", l("New today", "جديد النهارده"), 4],
      ["wait", l("Waiting for an answer", "مستني رد"), 2],
      ["rework", l("In rework", "في الإصلاح"), 0],
      ["again", l("To measure again", "يتقاس تاني"), 0],
      ["late", l("Late reports", "تقارير متأخرة"), 3],
      ["closed", l("Closed this week", "اتقفل الأسبوع ده"), 0],
    ] as const;
  return (
    <div className="hd-page">
      {at !== null && (
        <H.StepBar
          label={l("My morning", "صباحي")}
          steps={names}
          at={at}
          onStep={(n) => {
            setAt(n < names.length ? n : null);
            if (n < names.length) setView(["new", "again", "late"][n]!);
          }}
          onStop={() => setAt(null)}
        />
      )}
      <H.Tabs
        look="filled"
        label={l("Views", "العروض")}
        value={view}
        onChange={setView}
        tabs={views.map(([value, label, waits]) => ({ value, label, waits }))}
      />
      <div className="hd-toolbar">
        <H.MultiSelect
          label={l("Line", "الخط")}
          value={lines}
          onChange={setLines}
          options={[...new Set(open.map(lineOf))].map((line) => ({
            value: line,
            label: lineName(line),
            count: open.filter((row) => lineOf(row) === line).length,
          }))}
        />
      </div>
      <H.Section title={l("Open defects", "العيوب المفتوحة")}>
        {open
          .filter((row) => !lines.length || lines.includes(lineOf(row)))
          .map((row) => (
            <div className="hd-row" key={row}>
              <span className="hd-grow">
                <bdi>{row.slice(0, -2)}</bdi> · {lineName(lineOf(row))}
              </span>
              <H.Button
                onClick={() => {
                  setOpen(open.filter((x) => x !== row));
                  toast(l("The defect is closed", "العيب اتقفل"), { undo: () => setOpen(open) });
                }}
              >
                {l("Close", "اقفل")}
              </H.Button>
            </div>
          ))}
      </H.Section>
    </div>
  );
}
function Defects({ l }: { l: L }) {
  const [range, setRange] = useState<H.Range | null>({ from: "2026-12-01", to: "2026-12-22" }),
    [lines, setLines] = useState<string[]>([]);
  return (
    <T.AnalyticsPage
      title={l("Defects", "العيوب")}
      filters={
        <>
          <H.DateRange label={l("Period", "الفترة")} value={range} onChange={setRange} />
          <H.MultiSelect
            label={l("Line", "الخط")}
            value={lines}
            onChange={setLines}
            options={[
              { value: "a", label: l("Line A", "الخط أ"), count: 44 },
              { value: "b", label: l("Line B", "الخط ب"), count: 27 },
            ]}
          />
        </>
      }
      finding={l(
        "Porosity and wrong sizes make up 77% of the 71 defects.",
        "المسامية والمقاسات الخطأ تمثل 77% من 71 عيبًا.",
      )}
      charts={
        <>
          <H.Section title={l("By kind", "حسب النوع")}>
            <Q.DefectPareto label={l("Defects by kind", "العيوب حسب النوع")} defects={defects(l)} onOpen={noop} />
          </H.Section>
          <H.Chart
            kind="line"
            title={l("Porosity rose after 14 December", "المسامية زادت بعد 14 ديسمبر")}
            labels={["1", "5", "9", "13", "17", "21"]}
            series={[
              { name: l("Porosity", "مسامية"), values: [3, 4, 3, 5, 9, 10] },
              { name: l("Wrong size", "مقاس خطأ"), values: [4, 3, 5, 3, 3, 3] },
            ]}
          />
        </>
      }
      table={
        <H.Section title={l("This month", "هذا الشهر")}>
          <Q.QualityFigures
            label={l("This month", "هذا الشهر")}
            firstPass={0.934}
            defectRate={0.021}
            openNcrs={6}
            inspected={1240}
            target={0.95}
            onOpen={noop}
          />
        </H.Section>
      }
    />
  );
}
function Inspect({ l }: { l: L }) {
  return (
    <T.InspectionWorkspace
      title={l("Small tank, piece 12", "خزان صغير، القطعة 12")}
      sub="WO-1042"
      facts={[
        { label: l("Stage", "المرحلة"), value: l("After welding", "بعد اللحام") },
        { label: l("Inspector", "الفاحص"), value: l("Mona", "منى") },
        { label: l("State", "الحالة"), value: <Q.InspectionStatus state="open" /> },
      ]}
      checks={
        <H.Section title={l("Measurements", "القياسات")}>
          <Q.InspectionResults phone="cards" measurements={measures(l)} />
        </H.Section>
      }
      evidence={
        <H.Section title={l("Photos", "الصور")} end={<H.Button>{l("Add a photo", "إضافة صورة")}</H.Button>}>
          <Q.DefectPhotos label={l("Photos", "الصور")} photos={D.photos(l)} />
        </H.Section>
      }
      summary={
        <H.Status tone="danger">{l("1 outside its limits, 1 not measured", "1 خارج الحدود، 1 لم يقس")}</H.Status>
      }
      actions={
        <>
          <H.Button>{l("Reject", "رفض")}</H.Button>
          <H.Button variant="main" disabled>
            {l("Accept", "قبول")}
          </H.Button>
        </>
      }
    />
  );
}
function Report({ l }: { l: L }) {
  return (
    <T.RecordPage
      title="NCR-118"
      sub={l("Porosity in the bottom weld", "مسامية في لحام القاع")}
      path={[{ label: l("Reports", "التقارير"), href: "#demo-quality-report" }, { label: "NCR-118" }]}
      actions={<H.Button variant="main">{l("Add the action", "إضافة الإجراء")}</H.Button>}
      notice={
        <H.Notice tone="danger">{l("The action was due 3 days ago.", "الإجراء كان مطلوبًا منذ 3 أيام.")}</H.Notice>
      }
      facts={[
        { label: l("Order", "الأمر"), value: "WO-1042" },
        { label: l("Severity", "الخطورة"), value: <Q.SeverityBadge severity="major" /> },
        { label: l("Pieces", "القطع"), value: "4" },
        { label: l("Owner", "المسؤول"), value: l("Sami", "سامي") },
      ]}
      historyTitle={l("What happened", "ما حدث")}
      history={[
        {
          id: "1",
          who: l("Sami", "سامي"),
          when: "2026-12-18T11:00:00",
          what: l("found the cause", "حدد السبب"),
          field: l("Cause", "السبب"),
          after: l("Damp electrodes", "إلكترودات رطبة"),
        },
        { id: "2", who: l("Mona", "منى"), when: "2026-12-16T09:20:00", what: l("raised the report", "فتحت التقرير") },
      ]}
    >
      <Q.NcrStatus label="NCR-118" step="cause" late />
      <H.Section title={l("Photos", "الصور")}>
        <Q.DefectPhotos label={l("Photos", "الصور")} photos={D.photos(l)} />
      </H.Section>
    </T.RecordPage>
  );
}

function Business({ l, page }: { l: L; page: string }) {
  const to = (p: string) => `#demo-business-${p}`,
    names = {
      summary: l("Summary", "الملخص"),
      approvals: l("Approvals", "الموافقات"),
      settings: l("Settings", "الإعدادات"),
    };
  return (
    <H.AppShell
      menu="always-narrow"
      title={names[page as "summary"] ?? names.summary}
      brand={<Mark icon={<Users />} name={l("Seatly", "سيتلي")} />}
      mark={<Mark icon={<Users />} />}
      items={[
        { href: to("summary"), label: names.summary, icon: <ChartColumn />, current: page === "summary" },
        {
          href: to("approvals"),
          label: names.approvals,
          icon: <ShoppingCart />,
          count: 3,
          current: page === "approvals",
        },
        {
          href: to("settings"),
          label: l("Settings of the company", "إعدادات الشركة"),
          short: names.settings,
          icon: <Settings />,
          current: page === "settings",
          group: "2",
        },
      ]}
    >
      {page === "approvals" ? <Approve l={l} /> : page === "settings" ? <Prefs l={l} /> : <Summary l={l} />}
    </H.AppShell>
  );
}
function Summary({ l }: { l: L }) {
  const m = [
    l("Jul", "يوليو"),
    l("Aug", "أغسطس"),
    l("Sep", "سبتمبر"),
    l("Oct", "أكتوبر"),
    l("Nov", "نوفمبر"),
    l("Dec", "ديسمبر"),
  ];
  return (
    <T.ManagementDashboard
      title={l("Summary", "الملخص")}
      sub={l("December 2026", "ديسمبر 2026")}
      finding={l(
        "Income grew 8% while more customers left than in any month this year.",
        "الدخل زاد 8% مع أن عدد من تركوا الخدمة هو الأعلى هذا العام.",
      )}
      figures={
        <H.Figures>
          <H.Figure value="48,200" unit={l("SAR", "ريال")} label={l("monthly income", "الدخل الشهري")} onOpen={noop} />
          <H.Figure value="612" label={l("customers", "عميل")} onOpen={noop} />
          <H.Figure value="19" label={l("left this month", "تركوا هذا الشهر")} tone="warning" onOpen={noop} />
        </H.Figures>
      }
      charts={
        <>
          <H.Chart
            title={l("Income has grown each month since August", "الدخل يزيد كل شهر منذ أغسطس")}
            labels={m}
            series={[{ name: l("Income, thousand", "الدخل بالألف"), values: [39, 38, 41, 43, 44.6, 48.2] }]}
          />
          <H.Chart
            kind="line"
            title={l("Customers leaving doubled in two months", "من يتركون الخدمة تضاعفوا في شهرين")}
            labels={m}
            series={[{ name: l("Left", "تركوا"), values: [8, 7, 9, 9, 14, 19] }]}
          />
        </>
      }
    />
  );
}
function Approve({ l }: { l: L }) {
  const [q, set] = useState([
      {
        id: "RF-81",
        who: l("Nour Trading", "نور للتجارة"),
        why: l("Refund, charged twice", "استرداد، تم الخصم مرتين"),
        sum: "240",
      },
      {
        id: "RF-82",
        who: l("Blue Clinic", "عيادة بلو"),
        why: l("Refund, left early", "استرداد، إنهاء مبكر"),
        sum: "1,150",
      },
      {
        id: "RF-83",
        who: l("Salma Studio", "استوديو سلمى"),
        why: l("Discount for a year", "خصم لمدة سنة"),
        sum: "600",
      },
    ]),
    toast = H.useToast();
  return (
    <T.ApprovalPage
      title={l("Approvals", "الموافقات")}
      noun={{
        one: l("request", "طلب"),
        few: l("requests", "طلبات"),
        many: l("requests", "طلبًا"),
        other: l("requests", "طلب"),
      }}
      queue={q}
      words={{
        approve: l("Approve", "موافقة"),
        refuse: l("Refuse", "رفض"),
        reason: l("Reason", "السبب"),
        needReason: l("Say why it is refused", "اكتب سبب الرفض"),
      }}
      empty={<H.Empty title={l("Nothing waits for you", "لا يوجد ما ينتظرك")} />}
      onDecide={(r, yes) => {
        set((a) => a.filter((x) => x.id !== r.id));
        toast(`${r.id}: ${yes ? l("approved", "تمت الموافقة") : l("refused", "تم الرفض")}`);
      }}
      line={(r) => (
        <span className="hd-row">
          <span className="hd-grow">
            <b>{r.who}</b>
            <small className="hd-note hd-blocky">
              {r.id}
              {l(", ", "، ")}
              {r.why}
            </small>
          </span>
          <b>{r.sum}</b>
        </span>
      )}
      detail={(r) => (
        <H.Facts
          items={[
            { label: l("Customer", "العميل"), value: r.who },
            { label: l("Request", "الطلب"), value: r.why },
            { label: l("Amount, SAR", "المبلغ بالريال"), value: r.sum },
          ]}
        />
      )}
    />
  );
}
function Prefs({ l }: { l: L }) {
  return (
    <T.SettingsPage
      title={l("Settings", "الإعدادات")}
      save={
        <div>
          <H.Button variant="main">{l("Save the settings", "حفظ الإعدادات")}</H.Button>
        </div>
      }
      groups={[
        {
          id: "company",
          title: l("Company", "الشركة"),
          body: (
            <>
              <H.Field label={l("Name", "الاسم")}>
                <H.TextInput defaultValue={l("Seatly", "سيتلي")} />
              </H.Field>
              <H.Field label={l("Language of invoices", "لغة الفواتير")}>
                <H.Select
                  options={[
                    { value: "ar", label: l("Arabic", "العربية") },
                    { value: "en", label: l("English", "الإنجليزية") },
                  ]}
                  defaultValue="ar"
                />
              </H.Field>
            </>
          ),
        },
        {
          id: "messages",
          title: l("Messages", "الرسائل"),
          note: l("Sent to the account owner.", "تصل إلى صاحب الحساب."),
          body: (
            <>
              <H.Checkbox defaultChecked label={l("A payment fails", "فشل عملية دفع")} />
              <H.Checkbox label={l("A customer leaves", "ترك عميل الخدمة")} />
            </>
          ),
        },
      ]}
    />
  );
}
export function Demo({ id, page, l }: { id: string; page: string; l: L }) {
  return id === "works" ? (
    <Works l={l} page={page} />
  ) : id === "quality" ? (
    <Quality l={l} page={page} />
  ) : id === "business" ? (
    <Business l={l} page={page} />
  ) : (
    <Planning l={l} page={page} />
  );
}
