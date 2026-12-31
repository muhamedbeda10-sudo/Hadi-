import { Download, Mic, Plus, RefreshCw, Volume2, Wifi, WifiOff } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import * as H from "../src";
import * as T from "../src/templates";
import type { Leaf } from "./core-pages";
import { type L, TODAY } from "./data";
import { drawPages } from "./draw-page";
import { CHECKS, DESK, entrancePage } from "./entrance-page";
import { helpPage } from "./help-page";
import { tilesPage } from "./tiles-page";

const noop = () => {};
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const Hold = <V,>({ start, children }: { start: V; children: (v: V, set: (v: V) => void) => ReactNode }) => {
  const [v, set] = useState<V>(start);
  return <>{children(v, set)}</>;
};

/** A drawing of a floor and a drawing of a part, made here so that the gallery needs no picture from outside. */
const svg = (body: string, w: number, h: number) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`)}`;
const FLOOR = svg(
  '<rect width="900" height="420" fill="#eef2f0"/><g fill="none" stroke="#9aa8a0" stroke-width="3"><rect x="12" y="12" width="876" height="396"/><path d="M330 12v250M330 340v68M620 12v120M620 210v198M12 230h180M270 230h60"/></g>',
  900,
  420,
);
const DRAWING = svg(
  '<rect width="800" height="560" fill="#fff"/><g fill="none" stroke="#24332b" stroke-width="3"><path d="M140 120h420l100 100v220H140z"/><circle cx="260" cy="300" r="44"/><circle cx="500" cy="300" r="44"/><path d="M140 480h520M140 470v20M660 470v20" stroke-width="1.5"/></g><text x="375" y="512" font-family="sans-serif" font-size="22" fill="#24332b">520</text>',
  800,
  560,
);

/** The proposal inside the demo conversation, with its own state. */
function Move({
  l,
  start = "waiting",
  order = "WO-1042",
}: {
  l: L;
  start?: "waiting" | "failed" | "old";
  order?: string;
}) {
  const [state, setState] = useState<"waiting" | "busy" | "done" | "discarded" | "failed" | "old">(start);
  return (
    <H.Proposal
      title={l(`Move ${order} to Line B`, `نقل الأمر ${order} إلى الخط ب`)}
      state={state}
      changes={[
        { field: l("Line", "الخط"), before: l("Line A", "الخط أ"), after: l("Line B", "الخط ب") },
        { field: l("Delivery", "التسليم"), before: l("28 Dec", "28 ديسمبر"), after: l("24 Dec", "24 ديسمبر") },
      ]}
      applyLabel={l("Move the order", "نقل الأمر")}
      onApply={() => {
        setState("busy");
        void wait(500).then(() => setState("done"));
      }}
      onEdit={noop}
      onDiscard={() => setState("discarded")}
      result={
        state === "failed"
          ? l("Line B is closed that day. Nothing was changed.", "الخط ب مغلق في ذلك اليوم، ولم يتغير شيء.")
          : undefined
      }
    />
  );
}
export const talk = (l: L): H.Turn[] => [
  { id: "1", from: "person", text: l("Why is WO-1042 late?", "لماذا تأخر الأمر WO-1042؟") },
  {
    id: "2",
    from: "assistant",
    steps: [
      { label: l("Read the order's history", "قراءة سجل الأمر"), state: "done", note: l("14 lines", "14 سطرًا") },
      { label: l("Compared the two lines", "مقارنة الخطين"), state: "done" },
    ],
    text: l(
      "It waits for **welding**. Line A has 9 orders before it, and Line B has 2.\n\n| Line | Before it | Free on |\n|---|---|---|\n| Line A | 9 | 28 Dec |\n| Line B | 2 | 24 Dec |",
      "ينتظر **اللحام**. أمامه 9 أوامر على الخط أ، وأمران على الخط ب.\n\n| الخط | قبله | يتفرغ |\n|---|---|---|\n| الخط أ | 9 | 28 ديسمبر |\n| الخط ب | 2 | 24 ديسمبر |",
    ),
    body: <Move l={l} />,
    sources: [
      { label: l("The order's history", "سجل الأمر"), onOpen: noop },
      {
        label: l("Load of the lines", "حمل الخطوط"),
        href: "#demo-planning-schedule",
        note: l("today 08:10", "اليوم 08:10"),
      },
    ],
    when: "2026-12-22T09:14:00",
  },
];
/** `?moment=8` stands at one second of the scene, for the checks in a browser. */
const second = new URLSearchParams(location.search).get("moment");
export function Door({ l, onIn, of = "transformers" }: { l: L; onIn: () => void; of?: "transformers" | "racks" }) {
  const [wrong, setWrong] = useState(false),
    [name, parts] = of === "racks" ? [l("Quality", "الجودة"), CHECKS] : [l("Plant Desk", "مكتب المصنع"), DESK];
  return (
    <H.Entrance
      scene={() => (of === "racks" ? import("../src/scene/racks") : import("../src/scene/transformers"))}
      logo={<H.Logo name="" parts={parts} />}
      moment={second ? Number(second) : undefined}
    >
      <T.SignInPage
        brand={<H.Logo name="" parts={parts} size={60} />}
        title={name}
        sub={l("Sign in with your work account", "ادخل بحساب العمل")}
        error={wrong ? l("The name or the password is wrong.", "الاسم أو كلمة المرور غير صحيحة.") : undefined}
        onSignIn={(_, word) => (word === "hadi" ? onIn() : setWrong(true))}
        forgot={<H.Link href="#demo-planning-signin">{l("Forgot the password?", "نسيت كلمة المرور؟")}</H.Link>}
        other={<H.Button icon={<Plus />}>{l("Company account", "حساب الشركة")}</H.Button>}
      />
    </H.Entrance>
  );
}
const isPicture = (f: File) => f.type.startsWith("image/");
/** A paper label, as a camera would have taken it. */
const label = (code: string, ground: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" fill="${ground}"/><g transform="rotate(-5 120 120)"><rect x="34" y="58" width="172" height="124" rx="6" fill="#fff"/><path d="M52 78h8v48h-8zm14 0h4v48h-4zm10 0h12v48H76zm18 0h4v48h-4zm10 0h8v48h-8zm14 0h4v48h-4zm8 0h14v48h-14zm20 0h4v48h-4zm10 0h8v48h-8zm14 0h4v48h-4z" fill="#1b1b1b"/><text x="120" y="162" font-family="sans-serif" font-size="26" font-weight="700" text-anchor="middle" fill="#1b1b1b">${code}</text></g></svg>`,
  )}`;
/** The assistant as the whole of an application on a phone. The line can be cut, to see what stays. */
export function AssistantAlone({ l }: { l: L }) {
  const [cut, setCut] = useState(false);
  return (
    <TryAssistant
      l={l}
      offline={cut}
      camera
      extra={() => <H.Button>{l("Open the order", "افتح الأمر")}</H.Button>}
      tools={(box) => (
        <>
          <H.IconButton
            label={cut ? l("Connect again", "وصّل الاتصال") : l("Cut the connection", "اقطع الاتصال")}
            icon={cut ? <Wifi /> : <WifiOff />}
            onClick={() => setCut(!cut)}
          />
          <H.Microphone {...box} />
        </>
      )}
      first={[
        {
          id: "p1",
          from: "person",
          text: l("Are these two for WO-1042?", "هل هاتان للأمر WO-1042؟"),
          pictures: [
            { id: "a", name: "label-1.svg", url: label("CT-28", "#b08a5a") },
            { id: "b", name: "label-2.svg", url: label("CT-35", "#6f8794") },
          ],
        },
        {
          id: "p2",
          from: "assistant",
          text: l(
            "**The first one is, the second is not.** The order takes copper tube CT-28. CT-35 belongs to WO-1050, which starts on Thursday.",
            "**الأولى نعم، والثانية لا.** الأمر يأخذ ماسورة النحاس CT-28. أما CT-35 فللأمر WO-1050 الذي يبدأ الخميس.",
          ),
          sources: [{ label: l("Parts of WO-1042", "أجزاء WO-1042"), href: "#demo-planning-materials" }],
          when: "2026-12-22T08:21:00",
        },
      ]}
    />
  );
}
function InPage({ l }: { l: L }) {
  const [full, setFull] = useState(false);
  return (
    <TryAssistant
      l={l}
      inPage
      name={l("Plan with me", "خطط معي")}
      full={full}
      onFull={setFull}
      first={[
        { id: "1", from: "person", text: l("Plan tomorrow for Line B.", "خطط الغد للخط ب.") },
        {
          id: "2",
          from: "assistant",
          text: l(
            "Line B has 8 hours tomorrow, and 3 orders are ready for it:\n\n1. **WO-1051**, 3 hours. It is due first.\n2. **WO-1047**, 2.5 hours. It has the same tools as the one before it.\n3. **WO-1060**, 2 hours.\n\nThat leaves half an hour free.",
            "للخط ب 8 ساعات غدًا، و3 أوامر جاهزة له:\n\n1. **WO-1051**، 3 ساعات، وموعده أولًا.\n2. **WO-1047**، ساعتان ونصف، وله عدة الأمر الذي قبله.\n3. **WO-1060**، ساعتان.\n\nيبقى نصف ساعة خاليًا.",
          ),
          when: "2026-12-22T09:20:00",
        },
        { id: "3", from: "person", text: l("Why not WO-1042?", "لماذا ليس WO-1042؟") },
        {
          id: "4",
          from: "assistant",
          text: l(
            "Its plates come on 24 December. With them it can start on the morning of the 27th:\n\n- the plates are on the way since Sunday;\n- the drawing is approved;\n- it needs 5 hours, and the 27th has 6 free.",
            "ألواحه تصل يوم 24 ديسمبر، ويمكن أن يبدأ صباح 27:\n\n- الألواح في الطريق منذ الأحد.\n- الرسمة معتمدة.\n- يحتاج 5 ساعات، ويوم 27 فيه 6 ساعات خالية.",
          ),
          when: "2026-12-22T09:22:00",
        },
      ]}
    />
  );
}
/** An assistant that answers with ready words, to try the panel out. */
export function TryAssistant({
  l,
  onClose,
  about,
  blocked,
  first,
  ...more
}: {
  l: L;
  onClose?: () => void;
  about?: string;
  blocked?: ReactNode;
  first?: H.Turn[];
} & Pick<H.AssistantProps, "offline" | "camera" | "tools" | "extra" | "inPage" | "name" | "full" | "onFull">) {
  const [turns, setTurns] = useState(() => first ?? talk(l)),
    [busy, setBusy] = useState(false),
    [seen, setSeen] = useState(true),
    timer = useRef<ReturnType<typeof setInterval>>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);
  const change = (id: string, next: Partial<H.Turn>) =>
    setTurns((all) => all.map((t) => (t.id === id ? { ...t, ...next } : t)));
  const answer = (id: string) => {
    const words = l(
      "This is the gallery, so nobody answers here. In an application the words arrive like this, a few at a time, and the sources follow.",
      "هذا هو المعرض، فلا أحد يجيب هنا. داخل التطبيق تصل الكلمات هكذا، قليلًا قليلًا، ثم تأتي المصادر.",
    ).split(" ");
    let n = 0;
    setBusy(true);
    timer.current = setInterval(() => {
      n += 2;
      const all = n >= words.length;
      change(id, { text: words.slice(0, n).join(" "), state: all ? "done" : "writing" });
      if (all) {
        clearInterval(timer.current);
        setBusy(false);
      }
    }, 60);
  };
  return (
    <H.Assistant
      turns={turns}
      busy={busy}
      blocked={blocked}
      onClose={onClose}
      onStop={() => {
        clearInterval(timer.current);
        setBusy(false);
        change(turns.at(-1)!.id, { state: "stopped" });
      }}
      onSend={(text, files) => {
        const id = String(Date.now());
        setTurns([
          ...turns,
          {
            id: `${id}q`,
            from: "person",
            text,
            files: files.filter((f) => !more.camera || !isPicture(f)).map((f) => f.name),
            pictures: files
              .filter((f) => more.camera && isPicture(f))
              .map((f, i) => ({ id: `${id}${i}`, name: f.name, url: URL.createObjectURL(f) })),
          },
          { id, from: "assistant", state: "writing" },
        ]);
        answer(id);
      }}
      onNew={() => setTurns([])}
      onRetry={(t) => {
        change(t.id, { text: "", body: undefined, sources: undefined, steps: undefined, state: "writing" });
        answer(t.id);
      }}
      onRate={noop}
      accept="image/*,.pdf,.xlsx"
      tools={(box) => (
        <H.IconButton
          label={l("Speak", "تكلم")}
          icon={<Mic />}
          onClick={() => box.add(l("Which orders are late?", "ما الأوامر المتأخرة؟"))}
        />
      )}
      extra={() => <H.IconButton label={l("Read it aloud", "اقرأها بصوت")} icon={<Volume2 />} />}
      about={about && seen ? { label: about, onRemove: () => setSeen(false) } : undefined}
      suggestions={
        turns.length
          ? [l("Which orders could also move?", "ما الأوامر الأخرى التي يمكن نقلها؟")]
          : [
              l("What is stuck today?", "ما المتوقف اليوم؟"),
              l("Which orders will be late this week?", "ما الأوامر التي ستتأخر هذا الأسبوع؟"),
            ]
      }
      talks={[
        { id: "a", title: l("Shortages for January", "نواقص يناير"), when: "2026-12-21T10:00:00" },
        { id: "b", title: l("Scrap on Line C", "هالك الخط ج"), when: "2026-12-19T14:20:00" },
      ]}
      onTalk={noop}
      {...more}
    />
  );
}

interface Task {
  id: string;
  name: string;
  who: string;
  at: string;
}
const tasks = (l: L): Task[] => [
  { id: "T-31", name: l("Check the new valve", "فحص الصمام الجديد"), who: l("Mona Adel", "منى عادل"), at: "open" },
  { id: "T-32", name: l("Order cutting discs", "طلب أقراص القطع"), who: l("Omar Said", "عمر سعيد"), at: "open" },
  { id: "T-29", name: l("Repair the crane light", "إصلاح ضوء الونش"), who: l("Sara Nabil", "سارة نبيل"), at: "going" },
  { id: "T-28", name: l("Count the sheet store", "جرد مخزن الألواح"), who: l("Omar Said", "عمر سعيد"), at: "done" },
];
interface Part {
  code: string;
  name: string;
  count: number;
  unit: string;
  parts?: Part[];
}
const product = (l: L): Part[] => {
  const pc = l("pc", "قطعة"),
    kg = l("kg", "كجم");
  return [
    {
      code: "PR-100",
      name: l("Cooling unit", "وحدة تبريد"),
      count: 1,
      unit: pc,
      parts: [
        {
          code: "AS-210",
          name: l("Frame", "الهيكل"),
          count: 1,
          unit: pc,
          parts: [
            { code: "MAT-0311", name: l("Steel sheet 3 mm", "لوح صلب 3 مم"), count: 42.5, unit: kg },
            { code: "MAT-0870", name: l("Bolt M8", "مسمار M8"), count: 24, unit: pc },
          ],
        },
        {
          code: "AS-220",
          name: l("Coil", "الملف"),
          count: 2,
          unit: pc,
          parts: [{ code: "MAT-1042", name: l("Copper tube", "ماسورة نحاس"), count: 18.2, unit: kg }],
        },
        { code: "MAT-1550", name: l("Fan", "مروحة"), count: 1, unit: pc },
      ],
    },
  ];
};
const papers = (l: L): H.Paper[] => [
  {
    id: "1",
    name: l("part drawing.svg", "رسم القطعة.svg"),
    url: DRAWING,
    size: 48_200,
    who: l("Mona Adel", "منى عادل"),
    when: "2026-12-20T11:00:00",
    onDelete: noop,
  },
  { id: "2", name: l("floor plan.svg", "مخطط الصالة.svg"), url: FLOOR, size: 31_000 },
  { id: "3", name: l("measurements.xlsx", "القياسات.xlsx"), url: "#", size: 18_900 },
];
const fields = (l: L): H.MatchField[] => [
  { id: "code", label: l("Item code", "كود الصنف"), required: true },
  { id: "count", label: l("In stock", "الرصيد"), required: true },
  { id: "place", label: l("Place", "المكان") },
];
const sample = { Item: "MAT-1042", Qty: "85", Shelf: "B-12" };

function Scanning({ l }: { l: L }) {
  const [last, setLast] = useState<H.Scanned>(),
    [seen, setSeen] = useState<string[]>([]);
  return (
    <H.ScanInput
      label={l("Read the label of the piece", "اقرأ ملصق القطعة")}
      hint={l("Try A-100, then A-100 again.", "جرّب A-100 ثم A-100 مرة أخرى.")}
      last={last}
      onCamera={noop}
      onScan={(code) => {
        const twice = seen.includes(code);
        setLast({
          code,
          tone: twice ? "danger" : "success",
          words: twice ? l("Already received", "تم استلامها من قبل") : l("Received", "تم الاستلام"),
        });
        if (!twice) setSeen([...seen, code]);
      }}
    />
  );
}
function Editing({ l }: { l: L }) {
  const [rows, setRows] = useState([
    { id: "WO-1042", part: l("Frame", "الهيكل"), count: 60, line: "a" },
    { id: "WO-1043", part: l("Coil", "الملف"), count: 24, line: "b" },
  ]);
  const lines = [
    { value: "a", label: l("Line A", "الخط أ") },
    { value: "b", label: l("Line B", "الخط ب") },
  ];
  const put = (id: string, next: object) => setRows((all) => all.map((r) => (r.id === id ? { ...r, ...next } : r)));
  return (
    <H.DataTable
      label={l("Orders to correct", "أوامر للتصحيح")}
      rows={rows}
      rowKey={(r) => r.id}
      zoom={false}
      columns={[
        { id: "id", header: l("Order", "الأمر"), width: 120, value: (r) => r.id },
        {
          id: "count",
          header: l("Quantity", "الكمية"),
          kind: "number",
          width: 140,
          value: (r) => r.count,
          cell: (r) => (
            <H.EditCell
              label={`${l("Quantity", "الكمية")}, ${r.id}`}
              kind="number"
              value={r.count}
              check={(v) => (Number(v) > 0 ? null : l("More than zero", "أكبر من صفر"))}
              onSave={async (v) => {
                await wait(250);
                if (Number(v) > 500) throw new Error(l("Only 500 are free", "المتاح 500 فقط"));
                put(r.id, { count: v });
              }}
            />
          ),
        },
        {
          id: "line",
          header: l("Line", "الخط"),
          width: 160,
          value: (r) => r.line,
          cell: (r) => (
            <H.EditCell
              label={`${l("Line", "الخط")}, ${r.id}`}
              value={r.line}
              options={lines}
              onSave={(v) => put(r.id, { line: v })}
            >
              {lines.find((x) => x.value === r.line)?.label}
            </H.EditCell>
          ),
        },
      ]}
    />
  );
}
function Importing({ l }: { l: L }) {
  const [files, setFiles] = useState<File[]>([]),
    [match, setMatch] = useState<Record<string, string>>({ code: "Item", count: "Qty" });
  return (
    <T.ImportPage
      title={l("Import stock", "استيراد المخزون")}
      files={files}
      onFiles={setFiles}
      hint={<H.Link href="#flow">{l("An empty file to fill in", "ملف فارغ للتعبئة")}</H.Link>}
      fields={fields(l)}
      columns={Object.keys(sample)}
      sample={sample}
      match={match}
      onMatch={setMatch}
      good={212}
      refused={[
        {
          row: 18,
          what: "MAT-9O1",
          why: l("No such item: the code has a letter O in it", "لا يوجد صنف بهذا الكود: به حرف O"),
        },
      ]}
      finishLabel={l("Import 212 rows", "استيراد 212 صفًا")}
      onImport={noop}
      onCancel={noop}
    />
  );
}
/** A step that a press on a choice leads out of, and one with a form of its own. */
function Counting({ l }: { l: L }) {
  const [at, setAt] = useState(0),
    [done, setDone] = useState(false);
  const form = (words: string, button: ReactNode) => (
    <form
      className="hd-row"
      onSubmit={(e) => {
        e.preventDefault();
        setDone(true);
      }}
    >
      {button}
      <span>{words}</span>
    </form>
  );
  return (
    <>
      <H.Wizard
        label={l("Count the store", "جرد المخزن")}
        at={at}
        onStep={(to) => {
          setAt(to);
          setDone(false);
        }}
        onFinish={() => setDone(true)}
        finishLabel={l("Save the count", "حفظ الجرد")}
        steps={[
          {
            id: "where",
            label: l("Place", "المكان"),
            body: form(
              l("Shelf 4 is open.", "الرف 4 مفتوح."),
              <H.Button onClick={() => setAt(1)}>{l("Count shelf 4", "جرد الرف 4")}</H.Button>,
            ),
          },
          {
            id: "count",
            label: l("Count", "العدد"),
            body: form(
              l("12 sheets were there last time.", "كان به 12 لوحًا في المرة السابقة."),
              <H.Button type="submit">{l("As last time", "كالمرة السابقة")}</H.Button>,
            ),
          },
        ]}
      />
      <p role="status">{done && l("The count is saved.", "تم حفظ الجرد.")}</p>
    </>
  );
}
function Windows({ l }: { l: L }) {
  const [open, setOpen] = useState<"" | "conflict" | "keys" | "news">(""),
    close = () => setOpen("");
  return (
    <div className="hd-row">
      <H.Button onClick={() => setOpen("conflict")}>{l("Two people, one record", "شخصان وسجل واحد")}</H.Button>
      <H.Button onClick={() => setOpen("keys")}>{l("Keyboard shortcuts", "اختصارات لوحة المفاتيح")}</H.Button>
      <H.Button onClick={() => setOpen("news")}>{l("What is new", "ما الجديد")}</H.Button>
      <H.Conflict
        open={open === "conflict"}
        onClose={close}
        who={l("Mona Adel", "منى عادل")}
        when="2026-12-22T09:12:00"
        onKeep={close}
        fields={[
          { id: "count", label: l("Quantity", "الكمية"), theirs: "64", mine: "60" },
          {
            id: "due",
            label: l("Delivery", "التسليم"),
            theirs: l("24 Dec", "24 ديسمبر"),
            mine: l("28 Dec", "28 ديسمبر"),
          },
        ]}
      />
      <H.Shortcuts
        open={open === "keys"}
        onClose={close}
        items={[
          { keys: "Ctrl+K", label: l("Search", "بحث"), group: l("Everywhere", "في كل مكان") },
          { keys: "Ctrl+Wheel", label: l("Larger and smaller", "تكبير وتصغير"), group: l("Tables", "الجداول") },
          { keys: "Shift+F10", label: l("Menu of a row", "قائمة الصف"), group: l("Tables", "الجداول") },
        ]}
      />
      <H.WhatsNew
        open={open === "news"}
        onClose={close}
        items={[
          {
            id: "1",
            date: "2026-12-20",
            sign: <H.Sign name="plate" />,
            title: l("Tables can be made larger and smaller", "يمكن تكبير الجداول وتصغيرها"),
            body: l("The buttons stand at the foot of each table.", "الأزرار أسفل كل جدول."),
          },
        ]}
      />
    </div>
  );
}

function Explaining({ l }: { l: L }) {
  const kg = l("kg", "كجم");
  const cards: H.Meaning[] = [
    {
      title: l("Still missing", "ما زال ناقصًا"),
      sign: <H.Sign name="gap" />,
      of: l("Copper sheet 2 mm", "لوح نحاس 2 مم"),
      value: { text: "165", unit: kg, tone: "danger" },
      lines: [
        { label: l("Needed", "المطلوب"), amount: 420, tone: "neutral" },
        { label: l("In the store", "في المخزن"), amount: -85, tone: "success" },
        { label: l("On its way", "في الطريق"), amount: -170, tone: "info" },
        { label: l("Still missing", "ما زال ناقصًا"), amount: 165, tone: "danger" },
      ],
      rule: l("Deliveries without a date are not counted.", "التوريدات بدون موعد لا تُحسب."),
      source: l("Stock file, 21 Dec", "ملف المخزن، 21 ديسمبر"),
      press: l("Opens the orders behind it", "يفتح الأوامر التي وراءه"),
    },
    {
      title: l("What is left", "الرصيد المتبقي"),
      sign: <H.Sign name="months" />,
      course: {
        label: l("Balance, kg", "الرصيد، كجم"),
        names: [l("Dec", "ديسمبر"), l("Jan", "يناير"), l("Feb", "فبراير"), l("Mar", "مارس"), l("Apr", "أبريل")],
        values: [120, 40, -60, null, 90],
        tone: "success",
      },
      facts: [
        { label: l("Runs out", "ينفد"), value: l("9 Feb", "9 فبراير"), tone: "danger" },
        {
          label: l("Next delivery", "التوريد القادم"),
          value: l("2 Apr", "2 أبريل"),
          by: l("not confirmed", "غير مؤكد"),
          tone: "unknown",
        },
      ],
    },
    {
      title: l("Late", "متأخر"),
      tone: "danger",
      of: "WO-1042",
      scale: {
        at: 0,
        steps: [
          { label: l("Late", "متأخر"), tone: "danger" },
          { label: l("At risk", "مهدد"), tone: "warning" },
          { label: l("On time", "في موعده"), tone: "success" },
        ],
      },
      shares: [
        {
          label: l("Its 12 units", "وحداته الـ 12"),
          of: [
            { label: l("Finished", "انتهت"), amount: 5, tone: "success" },
            { label: l("In work", "في العمل"), amount: 3, tone: "info" },
            { label: l("Not begun", "لم تبدأ"), amount: 4, tone: "rest" },
          ],
        },
      ],
      facts: [
        { label: l("Late since", "متأخر منذ"), value: l("16 Dec", "16 ديسمبر"), tone: "danger" },
        { label: l("Held by", "ينقصه"), value: l("Copper sheet 2 mm", "لوح نحاس 2 مم") },
        { label: l("Last checked", "آخر مراجعة"), value: l("21 Dec", "21 ديسمبر"), by: l("Mona Adel", "منى عادل") },
      ],
    },
  ];
  return (
    <>
      <H.Explains />
      <p className="hd-row g-gap">
        <span ref={H.explain(() => cards[0])} tabIndex={0}>
          {l("Missing", "الناقص")} <b>165</b> {kg}
        </span>
        <span ref={H.explain(() => cards[2])} tabIndex={0}>
          WO-1042 <H.Status tone="danger">{l("Late", "متأخر")}</H.Status>
        </span>
      </p>
      <div className="g-meanings">
        {cards.map((m) => (
          <div key={m.title} className="hd-meaning">
            <H.MeaningCard of={m} />
          </div>
        ))}
      </div>
    </>
  );
}
export function kitPages(l: L): Leaf[] {
  const group = l("Components", "المكونات"),
    people = { mona: l("Mona Adel", "منى عادل"), omar: l("Omar Said", "عمر سعيد"), sara: l("Sara Nabil", "سارة نبيل") };
  const columns: H.BoardColumn[] = [
    { id: "open", label: l("To do", "للتنفيذ"), tone: "neutral", limit: 1 },
    { id: "going", label: l("Going on", "جارٍ"), tone: "info" },
    { id: "done", label: l("Done", "تم"), tone: "success" },
  ];
  return [
    {
      id: "signs",
      title: l("Signs of the menu", "علامات القائمة"),
      group,
      ready: "experimental",
      items: [
        {
          name: "Sign",
          note: l(
            "Small models in the application's own colour. A page takes the one of its own work, and an application builds its own out of boxes and drums.",
            "نماذج صغيرة بلون التطبيق نفسه. كل صفحة تأخذ علامة من شغلها، ويمكن بناء علامة جديدة من صناديق وأسطوانات.",
          ),
          node: (
            <ul className="g-signs">
              {H.SIGNS.map((n) => (
                <li key={n}>
                  <H.Sign name={n} size={56} />
                  <code>{n}</code>
                </li>
              ))}
              <li>
                <H.Sign size={56} down={1} label={l("A sign of our own", "علامة من عندنا")}>
                  <H.SignBox of="steel" from={[-10, -7, -8]} to={[10, 7, -5]} />
                  <H.SignBox of="main" from={[-8, -5, -5]} to={[0, 5, 4]} />
                  <H.SignDrum of="warm" foot={[5, 0, -5]} r={3.6} high={7} />
                </H.Sign>
                <code>{l("your own", "من عندك")}</code>
              </li>
            </ul>
          ),
        },
        {
          name: "Section",
          note: l(
            "With a sign and a coloured line, where the sections of a page are of different things. Neither says how a thing stands.",
            "بعلامة وخط ملون، عندما تكون أقسام الصفحة عن أشياء مختلفة. لا العلامة ولا الخط يقولان حالة.",
          ),
          node: (
            <div className="hd-stack">
              {(
                [
                  ["tank", l("Tank", "الخزان"), 1, l("Late", "متأخر"), "danger", "12", 5, 3],
                  ["core-frame", l("Core frame", "إطار القلب"), 2, l("On time", "في الموعد"), "success", "20", 0, 0],
                  [
                    "cable-box",
                    l("Cable box", "صندوق الكابلات"),
                    "main",
                    l("On time", "في الموعد"),
                    "success",
                    "17",
                    1,
                    2,
                  ],
                ] as const
              ).map(([sign, title, hue, state, tone, done, cut, weld]) => (
                <H.Section
                  key={sign}
                  title={title}
                  sign={<H.Sign name={sign} />}
                  hue={hue}
                  note={l(`${done} of 20 units`, `${done} من 20 وحدة`)}
                  end={<H.Status tone={tone}>{state}</H.Status>}
                >
                  <H.Facts
                    items={[
                      { label: l("To cut", "تنتظر القص"), value: cut },
                      { label: l("To weld", "تنتظر اللحام"), value: weld },
                    ]}
                  />
                </H.Section>
              ))}
            </div>
          ),
        },
      ],
    },
    {
      id: "explains",
      title: l("The card that explains", "الكارت الذي يشرح"),
      group,
      ready: "experimental",
      items: [
        {
          name: "Explains, MeaningCard",
          note: l(
            "Rest on the figures, the state or the name. With the keyboard: ? on what has the focus.",
            "قف بالمؤشر على الأرقام أو الحالة أو الاسم. وبلوحة المفاتيح: ؟ على ما هو محدد.",
          ),
          node: <Explaining l={l} />,
        },
      ],
    },
    tilesPage(l, group),
    helpPage(l, group),
    entrancePage(l, group),
    ...drawPages(l, group),
    {
      id: "assistant",
      title: l("The assistant", "المساعد الذكي"),
      group,
      ready: "experimental",
      items: [
        {
          name: "Assistant, Answer",
          note: l("Beside the page, opened from the top bar", "بجانب الصفحة، يُفتح من الشريط العلوي"),
          node: (
            <div className="g-assistant">
              <TryAssistant l={l} onClose={noop} about={l("Orders, 9 late", "الأوامر، 9 متأخرة")} />
            </div>
          ),
        },
        {
          name: l("Assistant, in the page", "المساعد جزء من الصفحة"),
          note: l(
            "It stands between the other parts of the page. A button puts it over the whole window, and back to its place.",
            "يقف بين أجزاء الصفحة الأخرى. وزر يفتحه على الشاشة كلها ثم يعيده إلى مكانه.",
          ),
          node: <InPage l={l} />,
        },
        {
          name: "Proposal",
          note: l("Nothing changes until the person presses", "لا يتغير شيء حتى يضغط الشخص"),
          node: (
            <div className="hd-cols">
              <Move l={l} order="WO-1050" />
              <Move l={l} order="WO-1051" start="failed" />
              <Move l={l} order="WO-1052" start="old" />
            </div>
          ),
        },
        {
          name: "Insight",
          node: (
            <Hold start={true}>
              {(on, set) =>
                on ? (
                  <H.Insight
                    sources={[
                      { label: l("stops, last 14 days", "التوقفات، آخر 14 يومًا"), href: "#demo-quality-overview" },
                    ]}
                    onAsk={noop}
                    onHide={() => set(false)}
                  >
                    {l(
                      "Line C stopped 6 times at the start of the night shift, twice as often as the others.",
                      "توقف الخط ج 6 مرات في بداية الوردية الليلية، ضعف الخطوط الأخرى.",
                    )}
                  </H.Insight>
                ) : (
                  <H.Button onClick={() => set(true)}>{l("Show it again", "إظهاره مرة أخرى")}</H.Button>
                )
              }
            </Hold>
          ),
        },
        {
          name: "Suggested, MadeByAi",
          node: (
            <div className="hd-cols">
              <Hold start={{ value: "", asked: true }}>
                {(v, set) => (
                  <div className="hd-field">
                    <H.Field label={l("Cause of the stop", "سبب التوقف")}>
                      <H.TextInput value={v.value} onChange={(e) => set({ ...v, value: e.target.value })} />
                    </H.Field>
                    {v.asked && (
                      <H.Suggested
                        value={l("Worn cutting tip", "تآكل رأس القطع")}
                        why={l("as in 7 of the last 9 stops here", "كما في 7 من آخر 9 توقفات هنا")}
                        onTake={() => set({ value: l("Worn cutting tip", "تآكل رأس القطع"), asked: false })}
                        onLeave={() => set({ ...v, asked: false })}
                      />
                    )}
                  </div>
                )}
              </Hold>
              <div className="hd-stack">
                <H.MadeByAi />
                <H.MadeByAi checkedBy={people.mona} />
              </div>
            </div>
          ),
        },
      ],
    },
    {
      id: "entry",
      title: l("Entry on the floor", "التسجيل في الموقع"),
      group,
      ready: "experimental",
      items: [
        { name: "ScanInput", node: <Scanning l={l} /> },
        {
          name: "NumberPad, Signature",
          node: (
            <div className="hd-cols">
              <Hold<number | null> start={48}>
                {(v, set) => (
                  <H.NumberPad
                    label={l("Pieces made", "القطع المنتجة")}
                    unit={l("pieces", "قطعة")}
                    decimals={false}
                    value={v}
                    onChange={set}
                    onDone={noop}
                    doneLabel={l("Record", "تسجيل")}
                  />
                )}
              </Hold>
              <Hold start="">
                {(v, set) => <H.Signature label={l("Received by", "المستلم")} name={v} onName={set} onChange={noop} />}
              </Hold>
            </div>
          ),
        },
        {
          name: "EditCell",
          note: l("A cell corrected in its place: press, type, Enter", "خلية تُعدّل في مكانها: اضغط واكتب ثم إدخال"),
          node: <Editing l={l} />,
        },
        {
          name: "Switch",
          node: (
            <div className="hd-cols">
              <Hold start={true}>
                {(v, set) => (
                  <H.Switch
                    label={l("Send me late orders", "أرسل لي الأوامر المتأخرة")}
                    hint={l("Every morning at 8", "كل صباح في الثامنة")}
                    checked={v}
                    onChange={set}
                  />
                )}
              </Hold>
              <H.Switch label={l("Night shift", "الوردية الليلية")} checked={false} onChange={noop} disabled />
            </div>
          ),
        },
        {
          name: "Conditions",
          node: (
            <Hold<H.Condition[]>
              start={[
                { field: "line", test: "is", value: "a" },
                { field: "late", test: "more", value: "3" },
              ]}
            >
              {(v, set) => (
                <H.Conditions
                  label={l("Send the alert", "إرسال التنبيه")}
                  value={v}
                  onChange={set}
                  fields={[
                    {
                      value: "line",
                      label: l("Line", "الخط"),
                      kind: "choice",
                      options: [
                        { value: "a", label: l("Line A", "الخط أ") },
                        { value: "b", label: l("Line B", "الخط ب") },
                      ],
                    },
                    { value: "late", label: l("Days late", "أيام التأخير"), kind: "number" },
                    { value: "due", label: l("Delivery", "التسليم"), kind: "date" },
                    { value: "name", label: l("Customer", "العميل"), kind: "text" },
                  ]}
                />
              )}
            </Hold>
          ),
        },
        {
          name: "Permissions",
          node: (
            <Hold<string[]> start={["planner:see", "planner:move", "viewer:see"]}>
              {(v, set) => (
                <H.Permissions
                  label={l("Who may do what", "من يُسمح له بماذا")}
                  roles={[
                    { id: "admin", name: l("Admin", "مدير"), all: true },
                    { id: "planner", name: l("Planner", "مخطط") },
                    { id: "viewer", name: l("Viewer", "مطلع") },
                  ]}
                  groups={[
                    {
                      name: l("Orders", "الأوامر"),
                      acts: [
                        { id: "see", name: l("See orders", "عرض الأوامر") },
                        {
                          id: "move",
                          name: l("Move orders", "نقل الأوامر"),
                          note: l("Between lines and days", "بين الخطوط والأيام"),
                        },
                      ],
                    },
                    {
                      name: l("Stock", "المخزون"),
                      acts: [{ id: "import", name: l("Import stock", "استيراد المخزون") }],
                    },
                  ]}
                  has={(r, a) => v.includes(`${r}:${a}`)}
                  onChange={(r, a, on) => set(on ? [...v, `${r}:${a}`] : v.filter((x) => x !== `${r}:${a}`))}
                />
              )}
            </Hold>
          ),
        },
      ],
    },
    {
      id: "flow",
      title: l("Steps, saving and long work", "الخطوات والحفظ والأعمال الطويلة"),
      group,
      ready: "experimental",
      items: [
        {
          name: "Wizard, ColumnMatch, ImportPage",
          note: l("Bringing a file in", "إدخال ملف"),
          node: (
            <div className="g-inset">
              <Importing l={l} />
            </div>
          ),
        },
        {
          name: "Wizard",
          note: l("A press on a choice leads on", "الضغط على اختيار ينقل للخطوة التالية"),
          node: (
            <div className="g-inset">
              <Counting l={l} />
            </div>
          ),
        },
        {
          name: "SaveState",
          node: (
            <div className="hd-row g-gap">
              <H.SaveState state="changed" />
              <H.SaveState state="saving" />
              <H.SaveState state="saved" when="2026-12-22T09:12:00" />
              <H.SaveState state="failed" onRetry={noop} />
              <H.SaveState state="offline" waiting={3} />
            </div>
          ),
        },
        {
          name: "Banner",
          note: l("One line over the whole application, one at a time", "سطر واحد أعلى التطبيق كله، واحد في كل مرة"),
          node: (
            <div className="hd-stack">
              <H.Banner kind="offline" />
              <H.Banner kind="update" action={<H.Button icon={<RefreshCw />}>{l("Load it", "تحميلها")}</H.Button>} />
              <H.Banner kind="trial" />
              <H.Banner kind="works">
                {l("Closed for work tonight from 22:00 to 23:00.", "متوقف للصيانة الليلة من 22:00 إلى 23:00.")}
              </H.Banner>
            </div>
          ),
        },
        {
          name: "Job",
          node: (
            <div className="hd-stack">
              <H.Job
                title={l("Working out the plan", "حساب الخطة")}
                state="running"
                value={3}
                of={5}
                words={l("Line C, 3 of 5", "الخط ج، 3 من 5")}
                onCancel={noop}
              />
              <H.Job
                title={l("Stock import", "استيراد المخزون")}
                state="failed"
                words={l("The file has no column for the item code.", "لا يوجد في الملف عمود لكود الصنف.")}
                onRetry={noop}
                result={<H.Button>{l("Show the rows", "اعرض السطور")}</H.Button>}
              />
              <H.Job
                title={l("Month report", "تقرير الشهر")}
                state="done"
                result={<H.Button icon={<Download />}>{l("Download", "تنزيل")}</H.Button>}
              />
            </div>
          ),
        },
        { name: "Conflict, Shortcuts, WhatsNew", node: <Windows l={l} /> },
        {
          name: "Fold",
          node: (
            <H.Fold title={l("Closed orders", "الأوامر المغلقة")} count={34}>
              {l("Opened when it is needed.", "يُفتح عند الحاجة.")}
            </H.Fold>
          ),
        },
        {
          name: "StopPage",
          node: (
            <div className="hd-cols">
              {(["missing", "denied", "failed", "works"] as const).map((k) => (
                <H.StopPage
                  key={k}
                  kind={k}
                  code={k === "failed" ? "E-7F31" : undefined}
                  actions={<H.Button>{l("Back to the first page", "العودة إلى أول صفحة")}</H.Button>}
                />
              ))}
            </div>
          ),
        },
      ],
    },
    {
      id: "records",
      title: l("People, papers and boards", "الأشخاص والمستندات واللوحات"),
      group,
      ready: "experimental",
      items: [
        {
          name: "Person",
          node: (
            <div className="hd-row g-gap">
              <H.Person name={people.mona} note={l("Night shift", "الوردية الليلية")} />
              <H.Person name={people.omar} />
              <H.Person name={people.sara} small />
            </div>
          ),
        },
        {
          name: "Board",
          note: l("Drag a card, or use its menu", "اسحب البطاقة أو استخدم قائمتها"),
          node: (
            <Hold start={tasks(l)}>
              {(v, set) => (
                <H.Board
                  label={l("Tasks", "المهام")}
                  columns={columns}
                  items={v}
                  itemKey={(t) => t.id}
                  itemName={(t) => t.name}
                  columnOf={(t) => t.at}
                  onMove={(t, to) => set(v.map((x) => (x.id === t.id ? { ...x, at: to } : x)))}
                  card={(t) => (
                    <>
                      <b>{t.name}</b>
                      <div className="hd-note">
                        {t.id} · {t.who}
                      </div>
                    </>
                  )}
                />
              )}
            </Hold>
          ),
        },
        {
          name: "TreeTable",
          node: (
            <H.TreeTable
              label={l("Parts of the unit", "مكونات الوحدة")}
              rows={product(l)}
              rowKey={(r) => r.code}
              under={(r) => r.parts}
              startOpen={2}
              columns={[
                { id: "name", header: l("Part", "المكوّن"), value: (r) => r.name },
                { id: "code", header: l("Code", "الكود"), value: (r) => r.code },
                { id: "count", header: l("For one unit", "للوحدة الواحدة"), kind: "number", value: (r) => r.count },
                { id: "unit", header: l("Unit", "الوحدة"), width: 90, value: (r) => r.unit },
              ]}
            />
          ),
        },
        {
          name: "MonthView",
          node: (
            <Hold start={TODAY}>
              {(v, set) => (
                <H.MonthView
                  label={l("Deliveries and stops", "التسليمات والتوقفات")}
                  month={v}
                  onMonth={set}
                  today={TODAY}
                  onOpen={noop}
                  onDay={noop}
                  events={[
                    { id: "1", date: "2026-12-08", label: l("Delivery WO-1031", "تسليم WO-1031"), tone: "success" },
                    {
                      id: "2",
                      date: "2026-12-14",
                      end: "2026-12-16",
                      label: l("Crane repair", "إصلاح الونش"),
                      tone: "warning",
                    },
                    { id: "3", date: "2026-12-22", label: l("Delivery WO-1042", "تسليم WO-1042"), tone: "danger" },
                    { id: "4", date: "2026-12-22", label: l("Visit", "زيارة") },
                    { id: "5", date: "2026-12-22", label: l("Stock count", "جرد"), tone: "info" },
                    { id: "6", date: "2026-12-22", label: l("Delivery WO-1045", "تسليم WO-1045"), tone: "success" },
                  ]}
                />
              )}
            </Hold>
          ),
        },
        {
          name: "SignOff, Elapsed",
          node: (
            <>
              <H.SignOff
                label={l("Release of the order", "اعتماد الأمر")}
                action={
                  <div className="hd-row">
                    <H.Button variant="main">{l("Agree", "موافقة")}</H.Button>
                    <H.Button>{l("Refuse", "رفض")}</H.Button>
                  </div>
                }
                steps={[
                  {
                    id: "1",
                    who: people.omar,
                    role: l("Production", "الإنتاج"),
                    state: "done",
                    when: "2026-12-21T15:02:00",
                  },
                  { id: "2", who: people.mona, role: l("Quality", "الجودة"), state: "now" },
                  { id: "3", who: people.sara, role: l("Delivery", "التسليم"), state: "later" },
                ]}
              />
              <p>
                {l("Stopped for", "متوقف منذ")}{" "}
                <H.Elapsed
                  label={l("Time stopped", "مدة التوقف")}
                  since="2026-12-22T08:00:00"
                  until="2026-12-22T09:42:18"
                  tone="danger"
                />
              </p>
            </>
          ),
        },
        {
          name: "Comments, Papers, Viewer",
          node: (
            <div className="hd-cols">
              <Hold<H.Comment[]>
                start={[
                  {
                    id: "1",
                    who: people.omar,
                    when: "2026-12-22T08:20:00",
                    text: l("The sheet came with a scratch.", "وصل اللوح وبه خدش."),
                  },
                ]}
              >
                {(v, set) => (
                  <H.Comments
                    label={l("Comments on WO-1042", "تعليقات WO-1042")}
                    comments={v}
                    onAdd={async (text) => {
                      await wait(200);
                      set([...v, { id: String(v.length + 1), who: people.mona, when: "2026-12-22T09:30:00", text }]);
                    }}
                  />
                )}
              </Hold>
              <H.Papers label={l("Papers of WO-1042", "مستندات WO-1042")} papers={papers(l)} />
            </div>
          ),
        },
        {
          name: "FloorMap, Zoomable",
          node: (
            <H.FloorMap
              label={l("The floor", "أرضية المصنع")}
              plan={FLOOR}
              onOpen={noop}
              spots={[
                { id: "1", label: l("Cutting", "القص"), x: 18, y: 26, tone: "success" },
                {
                  id: "2",
                  label: l("Welding", "اللحام"),
                  x: 52,
                  y: 52,
                  tone: "danger",
                  note: l("stopped 1:42", "متوقف 1:42"),
                },
                { id: "3", label: l("Paint", "الدهان"), x: 83, y: 70, tone: "warning" },
              ]}
            />
          ),
        },
        {
          name: "PrintSheet",
          note: l("A paper to print and sign", "ورقة للطباعة والتوقيع"),
          node: (
            <H.PrintSheet
              title={l("Work order", "أمر شغل")}
              brand={<b>{l("Plant Desk", "مكتب المصنع")}</b>}
              number="WO-1042"
              facts={[
                { label: l("Part", "القطعة"), value: l("Frame", "الهيكل") },
                { label: l("Quantity", "الكمية"), value: "60" },
                { label: l("Delivery", "التسليم"), value: l("24 Dec 2026", "24 ديسمبر 2026") },
              ]}
              sign={[l("Shift leader", "مشرف الوردية"), l("Quality", "الجودة"), l("Store", "المخزن")]}
              printed={l("Printed 22 Dec 09:30 by Mona Adel", "طُبعت 22 ديسمبر 09:30، منى عادل")}
            >
              {l("Cut, weld, paint, then deliver to the store.", "قص ثم لحام ثم دهان، ثم تسليم للمخزن.")}
            </H.PrintSheet>
          ),
        },
      ],
    },
    {
      id: "trend",
      title: l("Small charts", "الرسوم الصغيرة"),
      group,
      ready: "experimental",
      items: [
        {
          name: "Spark",
          node: (
            <div className="hd-row g-gap">
              <span>
                <b>4.7%</b>{" "}
                <H.Spark
                  label={l("Scrap, last 8 weeks", "الهالك، آخر 8 أسابيع")}
                  values={[6.4, 6.6, 6.1, 5.8, null, 5.4, 5.1, 4.7]}
                  limit={5}
                />
              </span>
            </div>
          ),
        },
        {
          name: "Heat",
          node: (
            <H.Heat
              title={l("Night shift stops most between 2 and 4", "الوردية الليلية تتوقف أكثر بين 2 و4")}
              unit={l("stops", "توقف")}
              rows={[l("Cutting", "القص"), l("Welding", "اللحام"), l("Paint", "الدهان")]}
              columns={["22", "00", "02", "04", "06"]}
              values={[
                [1, 2, 6, 3, 0],
                [0, 1, 9, 4, 1],
                [2, null, 3, 1, 0],
              ]}
              onOpen={noop}
            />
          ),
        },
        {
          name: "Bridge",
          node: (
            <H.Bridge
              title={l("Stops took 38 of the 52 units we lost", "التوقفات أخذت 38 من 52 وحدة خسرناها")}
              unit={l("units", "وحدة")}
              from={{ label: l("Plan", "المخطط"), value: 300 }}
              to={{ label: l("Made", "المنتج"), value: 248 }}
              steps={[
                { label: l("Stops", "التوقفات"), value: -38 },
                { label: l("Scrap", "الهالك"), value: -21 },
                { label: l("Extra shift", "وردية إضافية"), value: 12 },
              ]}
            />
          ),
        },
      ],
    },
  ];
}
