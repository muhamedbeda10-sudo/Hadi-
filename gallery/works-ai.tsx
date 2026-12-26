import {
  Copy,
  Eye,
  ListPlus,
  Maximize2,
  PackageX,
  Search,
  Settings2,
  Sparkles,
  Sun,
  Truck,
  Workflow,
} from "lucide-react";
import { useRef, useState } from "react";
import * as H from "../src";
import { TODAY, type L } from "./data";

/** What a model was asked to write: the answer first, its figures, why, a table and the first step. */
const said = (l: L) =>
  l(
    `**WO-1042** cannot start on 16 Dec: copper tube is missing.
= Needed | 120 m
= In the store | 45 m
= Missing | 75 m | one delivery is late
Why:
- The delivery of 60 m was due on 12 Dec and has not come.
- Two orders before it take what is in the store.
- No other delivery is on its way.
| Order | Start | Tube, m |
|---|---|---|
| WO-1039 | 11 Dec | 30 |
| WO-1040 | 14 Dec | 45 |
| WO-1042 | 16 Dec | 45 |
First step: Ask the supplier when the 60 m will come. Nothing is sent before you read it.`,
    `**WO-1042** لا يمكن أن يبدأ يوم 16 ديسمبر: ماسورة النحاس ناقصة.
= المطلوب | 120 م
= في المخزن | 45 م
= الناقص | 75 م | توريد واحد متأخر
السبب:
- توريد 60 م كان موعده 12 ديسمبر ولم يصل.
- أمران قبله يأخذان الموجود في المخزن.
- لا يوجد توريد آخر في الطريق.
| الأمر | البداية | الماسورة، م |
|---|---|---|
| WO-1039 | 11 ديسمبر | 30 |
| WO-1040 | 14 ديسمبر | 45 |
| WO-1042 | 16 ديسمبر | 45 |
أول خطوة: اسأل المورد متى تصل الـ60 م. لن يُرسل شيء قبل أن تقرأه.`,
  );
interface Page {
  l: L;
  /** The page, as a person would use it. */
  show: (state: string) => void;
  open: (id: string | null) => void;
  walk: H.Walk;
}
const steps = ({ l, show, open }: Page): H.WalkStep[] => [
  {
    label: l("Show only orders with missing material", "أظهر الأوامر الناقصة المواد فقط"),
    at: () => document.querySelectorAll(".hd-pagebar [role=tab]")[3],
    run: () => show("held"),
  },
  {
    label: l("Open the first of them", "افتح أولها"),
    at: () => document.querySelector("tbody .hd-open"),
    run: async ({ until }) => {
      open(document.querySelector("tbody tr[data-key]")?.getAttribute("data-key") ?? null);
      return (await until(() => !!document.querySelector(".hd-panel"))) ? undefined : l("It did not open.", "لم يُفتح.");
    },
  },
  {
    label: l("Give a task about it", "أضف مهمة عنه"),
    at: () => document.querySelector(".hd-panel .hd-btn-main"),
    run: async ({ person }) => {
      await person(
        new Promise((done) => {
          document.querySelector(".hd-panel .hd-btn-main")?.addEventListener("click", () => done(true), { once: true });
        }),
      );
    },
  },
];

export function WorksAssistant({ onClose, ...page }: Page & { onClose: () => void }) {
  const { l, walk } = page,
    toast = H.useToast();
  const [full, setFull] = useState(false),
    [length, setLength] = useState<"short" | "detailed">("short"),
    [sharing, setSharing] = useState(false),
    [talk, setTalk] = useState("a"),
    [talks, setTalks] = useState<H.Talk[]>([
      {
        id: "a",
        title: l("What holds WO-1042?", "ما الذي يوقف WO-1042؟"),
        when: `${TODAY}T08:20:00`,
        says: l("Copper tube is missing", "ماسورة النحاس ناقصة"),
        about: l("About WO-1042", "عن WO-1042"),
      },
      {
        id: "b",
        title: l("Shortages for January", "نواقص يناير"),
        when: "2026-12-21T10:00:00",
        says: l("Four materials run short", "أربع مواد ستنقص"),
        pinned: true,
      },
      {
        id: "c",
        title: l("Who is late this week?", "من المتأخر هذا الأسبوع؟"),
        when: "2026-12-20T09:00:00",
        by: l("Sara Nabil", "سارة نبيل"),
      },
      {
        id: "d",
        title: l("Scrap on Line C", "هالك الخط ج"),
        when: "2026-12-19T14:20:00",
        says: l("It went up twice", "زاد مرتين"),
      },
    ]);
  const parts = H.readAnswer(said(l)),
    answer: H.AnswerParts = {
      ...parts,
      tone: "danger",
      state: l("Missing material", "ينقصه مواد"),
      shows: [
        <H.Chart
          key="a"
          kind="line"
          title={l("Copper tube in the store, m", "ماسورة النحاس في المخزن، م")}
          labels={["12", "13", "14", "15", "16", "17"]}
          series={[{ name: l("Balance", "الرصيد"), values: [120, 90, 45, 45, 0, 0] }]}
        />,
      ],
      step: {
        ...parts.step!,
        ways: [
          {
            label: l("Open the message", "افتح الرسالة"),
            onPress: () => toast(l("The message opens.", "تُفتح الرسالة.")),
          },
          { label: l("Open the order", "افتح الأمر"), onPress: () => page.open("WO-1042") },
        ],
      },
    };
  const [turns, setTurns] = useState<H.Turn[]>([
    { id: "1", from: "person", text: l("What holds WO-1042?", "ما الذي يوقف WO-1042؟") },
    {
      id: "2",
      from: "assistant",
      answer,
      basis: l("Files of 21 Dec", "ملفات 21 ديسمبر"),
      sources: [
        { label: l("Orders", "الأوامر"), href: "#demo-works-orders", note: l("6 months", "6 شهور") },
        { label: l("Buying", "المشتريات"), href: "#demo-works-buying" },
      ],
      when: `${TODAY}T08:21:00`,
    },
  ]);
  const works = turns.some((x) => x.id === "4");
  const drawn = turns.map((x) =>
    x.id === "4"
      ? {
          ...x,
          body: (
            <H.WalkCard
              title={l("Show me what is held, and give a task", "أرني الناقص، وأضف مهمة")}
              steps={steps(page).map((s) => s.label)}
              mode={walk.mode}
              at={walk.at}
              said={walk.said}
              onBegin={() => {
                setFull(false);
                walk.begin(l("What is held", "الناقص"), steps(page), () => {
                  page.open(null);
                  page.show("all");
                });
              }}
            />
          ),
        }
      : x,
  );
  return (
    <>
      <H.Assistant
        name={l("Ask AI", "اسأل الذكاء")}
        title={turns.length ? talks.find((x) => x.id === talk)?.title : undefined}
        turns={drawn}
        onClose={onClose}
        full={full}
        onFull={setFull}
        length={length}
        onLength={setLength}
        about={{ label: l("Orders", "الأوامر"), onRemove: () => {} }}
        suggestions={turns.length ? [] : [l("What is stuck today?", "ما المتوقف اليوم؟")]}
        next={
          works
            ? []
            : [
                l("Show me what is held, and give a task", "أرني الناقص، وأضف مهمة"),
                l("Which supplier is late?", "أي مورد متأخر؟"),
              ]
        }
        onSend={(text) =>
          setTurns([
            ...turns.filter((x) => x.id < "3"),
            { id: "3", from: "person", text },
            {
              id: "4",
              from: "assistant",
              answer: { says: l("Three steps on this page do that.", "ثلاث خطوات في هذه الصفحة تكفي.") },
            },
          ])
        }
        onNew={() => {
          setTurns([]);
          setTalk("");
        }}
        talks={talks}
        talk={talk}
        onTalk={setTalk}
        onPinTalk={(x, pinned) => setTalks(talks.map((y) => (y.id === x.id ? { ...y, pinned } : y)))}
        onNameTalk={(x, title) => setTalks(talks.map((y) => (y.id === x.id ? { ...y, title } : y)))}
        onRemoveTalk={(x) => setTalks(talks.filter((y) => y.id !== x.id))}
        onRetry={() => {}}
        onRate={() => {}}
        onShare={() => setSharing(true)}
        tools={(box) => <H.Microphone {...box} />}
        extra={(turn) => <H.ReadAloud text={H.plainAnswer(turn.answer ?? turn.text ?? "")} />}
      />
      {sharing && (
        <H.ShareDialog
          title={l("Share this answer", "شارك هذه الإجابة")}
          says={H.plainAnswer(parts.says)}
          people={[
            { id: "1", name: l("Sara Nabil", "سارة نبيل") },
            { id: "2", name: l("Omar Hany", "عمر هاني"), has: true },
          ]}
          means={l(
            "They see this question and this answer alone. Files stay with you.",
            "يرون هذا السؤال وهذه الإجابة فقط. الملفات تبقى معك.",
          )}
          onSave={() => setSharing(false)}
          onClose={() => setSharing(false)}
        />
      )}
    </>
  );
}

/** What stands in the ring of an order and of the page. The places never change. */
export function WorksRing({
  l,
  show,
  open,
  stateOf,
  onAsk,
}: Omit<Page, "walk"> & { stateOf: (id: string) => { label: string; held: boolean } | undefined; onAsk: () => void }) {
  const toast = H.useToast(),
    [round, setRound] = useState<number | null>(null),
    [making, setMaking] = useState(false),
    [choosing, setChoosing] = useState(false),
    done = (what: string) => () => toast(what);
  const names = [
    l("Late deliveries", "توريدات متأخرة"),
    l("Orders that can start", "أوامر يمكن أن تبدأ"),
    l("What to buy", "المطلوب شراؤه"),
  ];
  const ask: H.RingItem = {
    id: "ai",
    label: l("Ask AI", "اسأل الذكاء"),
    icon: <Sparkles />,
    says: l(
      "Opens the assistant about this. Nothing is asked before you write",
      "يفتح المساعد عن هذا. لن يُسأل شيء قبل أن تكتب",
    ),
    run: onAsk,
  };
  const page: H.RingItem[] = [
    ask,
    {
      id: "morning",
      label: l("My morning", "صباحي"),
      icon: <Sun />,
      says: l("Three pages, one after the other", "ثلاث صفحات واحدة بعد الأخرى"),
      run: () => setRound(0),
    },
    {
      id: "show",
      label: l("Show", "اعرض"),
      icon: <Settings2 />,
      says: l("Orders by their state", "الأوامر حسب حالتها"),
      items: [
        {
          id: "all",
          label: l("All", "الكل"),
          icon: <Eye />,
          says: l("Every order", "كل الأوامر"),
          run: () => show("all"),
        },
        {
          id: "held",
          label: l("Missing material", "ينقصه مواد"),
          icon: <PackageX />,
          says: l("Only what is held", "المتوقف فقط"),
          run: () => show("held"),
        },
        {
          id: "ready",
          label: l("Ready", "جاهز"),
          icon: <H.Sign name="core" size={20} />,
          says: l("Only what can start", "ما يمكن أن يبدأ فقط"),
          run: () => show("ready"),
        },
      ],
    },
    {
      id: "full",
      label: l("Full screen", "ملء الشاشة"),
      icon: <Maximize2 />,
      says: l("The list over the whole window", "القائمة على الشاشة كلها"),
      off: l("Close the side panel first", "أغلق اللوحة الجانبية أولًا"),
    },
    {
      id: "search",
      label: l("Search", "بحث"),
      icon: <Search />,
      says: l("Finds an order or a material. The same as Ctrl and K", "يجد أمرًا أو مادة، مثل Ctrl مع K"),
      run: done(l("The search opens.", "يُفتح البحث.")),
    },
    {
      id: "macros",
      label: l("My rounds", "جولاتي"),
      icon: <Workflow />,
      says: l("Rounds of pages, and what stands in this ring", "جولات الصفحات، وما يوجد في هذه الدائرة"),
      items: [
        {
          id: "new",
          label: l("New round", "جولة جديدة"),
          icon: <ListPlus />,
          says: l("Go from page to page and keep each one", "تنقّل بين الصفحات واحفظ كل واحدة"),
          run: () => setMaking(true),
        },
        {
          id: "choose",
          label: l("Choose my ring", "اختر دائرتي"),
          icon: <H.RingIcon />,
          says: l("Which actions stand where", "أي إجراء في أي مكان"),
          run: () => setChoosing(true),
        },
      ],
    },
  ];
  const find = (el: Element | null): H.RingOf => {
    const row = el?.closest("[data-key]"),
      panel = el?.closest(".hd-panel"),
      id = row?.getAttribute("data-key") ?? panel?.querySelector("h2")?.textContent,
      is = id ? stateOf(id) : undefined;
    if (!id || !is) return { kind: l("Page", "صفحة"), name: l("Orders", "الأوامر"), items: page };
    return {
      kind: l("Order", "أمر"),
      name: id,
      state: is.label,
      mark: row ?? panel,
      items: [
        ask,
        {
          id: "open",
          label: l("Open it", "افتحه"),
          icon: <Eye />,
          says: l("Opens the order beside the list", "يفتح الأمر بجانب القائمة"),
          run: () => open(id),
        },
        {
          id: "why",
          label: l("What holds it", "ما يوقفه"),
          icon: <PackageX />,
          says: l("Opens the material that is missing", "يفتح المادة الناقصة"),
          off: is.held ? undefined : l("Nothing holds it", "لا شيء يوقفه"),
          run: done(l("The material opens.", "تُفتح المادة.")),
        },
        {
          id: "ask",
          label: l("Ask the supplier", "اسأل المورد"),
          icon: <Truck />,
          says: l("Opens the message. You read it and send it yourself", "يفتح الرسالة. تقرؤها وترسلها بنفسك"),
          off: is.held ? undefined : l("It waits for no supplier", "لا ينتظر أي مورد"),
          run: done(l("The message opens.", "تُفتح الرسالة.")),
        },
        {
          id: "copy",
          label: l("Copy number", "انسخ الرقم"),
          icon: <Copy />,
          says: l(`Copies ${id}`, `ينسخ ${id}`),
          run: done(l(`${id} is copied.`, `تم نسخ ${id}.`)),
        },
        {
          id: "task",
          label: l("Give a task", "أضف مهمة"),
          icon: <ListPlus />,
          says: l(`Opens the form of a task about ${id}`, `يفتح نموذج مهمة عن ${id}`),
          run: () => open(id),
        },
        {
          id: "page",
          label: l("The page", "الصفحة"),
          icon: <H.RingIcon />,
          says: l("The ring of the whole page", "دائرة الصفحة كلها"),
          items: page,
        },
      ],
    };
  };
  const count = useRef(0);
  return (
    <>
      <H.ActionRing find={find} />
      {round !== null && (
        <H.StepBar
          label={l("My morning", "صباحي")}
          steps={names}
          at={round}
          onStep={(n) => {
            show(["held", "ready", "dated"][n] ?? "all");
            setRound(n < names.length ? n : null);
          }}
          onStop={() => setRound(null)}
        />
      )}
      {making && (
        <H.StepMaker
          page={() => ({ label: names[count.current++ % 3]! })}
          onKeep={(name) => {
            setMaking(false);
            toast(l(`${name} is kept.`, `تم حفظ ${name}.`));
          }}
          onClose={() => setMaking(false)}
        />
      )}
      {choosing && (
        <H.RingPlaces
          places={page.map((x) => x.id)}
          usual={page.map((x) => x.id)}
          all={[...page, { id: "buy", label: l("What to buy", "المطلوب شراؤه") }]}
          onSave={() => setChoosing(false)}
          onClose={() => setChoosing(false)}
        />
      )}
    </>
  );
}
