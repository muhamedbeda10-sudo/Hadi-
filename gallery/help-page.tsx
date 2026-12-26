import { useState } from "react";
import * as H from "../src";
import type { Leaf } from "./core-pages";
import type { L } from "./data";

function Morning({ l }: { l: L }) {
  const [of, setOf] = useState(1),
    link = (words: string) => <H.Link href="#demo-works-orders">{words}</H.Link>;
  return (
    <div className="hd-stack">
      <H.Brief
        name="gallery"
        of={of}
        onMore={() => {}}
        items={[
          {
            name: l("Changed", "تغيّر"),
            says: l("6 orders can start now, ", "6 أوامر يمكن أن تبدأ الآن، "),
          },
          { name: l("Worst", "الأسوأ"), says: l("copper tube holds ", "ماسورة النحاس توقف ") },
          { name: l("Begin with", "ابدأ بـ"), says: "" },
        ].map((x, i) => ({
          ...x,
          says: (
            <>
              {x.says}
              {link([l("2 fewer are late", "والمتأخر أقل باثنين"), l("23 orders", "23 أمرًا"), "WO-1042"][i]!)}
            </>
          ),
        }))}
      />
      <H.Brief name="gallery-waits" title={l("While it is worked out", "أثناء حسابه")} of={1} items={null} />
      <H.Button onClick={() => setOf(of + 1)}>{l("New files arrive", "وصول ملفات جديدة")}</H.Button>
    </div>
  );
}
function Rounds({ l }: { l: L }) {
  const [open, setOpen] = useState<"bar" | "make" | "ring" | null>(null),
    [at, setAt] = useState(0),
    names = [
      l("Late deliveries", "توريدات متأخرة"),
      l("What can start", "ما يمكن أن يبدأ"),
      l("To buy", "المطلوب شراؤه"),
    ];
  const places = ["ai", "morning", "show", "full", "search", "tasks"],
    all = [
      { id: "ai", label: l("Ask AI", "اسأل الذكاء") },
      { id: "morning", label: l("My morning", "صباحي") },
      { id: "show", label: l("Show", "اعرض") },
      { id: "full", label: l("Full screen", "ملء الشاشة") },
      { id: "search", label: l("Search", "بحث") },
      { id: "tasks", label: l("My tasks", "مهامي") },
      { id: "buying", label: l("Buying", "المشتريات") },
    ];
  return (
    <div className="hd-row">
      <H.Button onClick={() => setOpen("bar")}>{l("Begin a round", "ابدأ جولة")}</H.Button>
      <H.Button onClick={() => setOpen("make")}>{l("Make a round", "اعمل جولة")}</H.Button>
      <H.Button onClick={() => setOpen("ring")}>{l("Choose my ring", "اختر دائرتي")}</H.Button>
      {open === "bar" && (
        <H.StepBar
          label={l("My morning", "صباحي")}
          steps={names}
          at={at}
          reads={l("4 of 9", "4 من 9")}
          onStep={(n) => {
            if (n < names.length) setAt(n);
            else setOpen(null);
          }}
          onStop={() => setOpen(null)}
        />
      )}
      {open === "make" && (
        <H.StepMaker
          page={() => ({ label: l("What waits for me", "ما ينتظرني") })}
          onKeep={() => setOpen(null)}
          onClose={() => setOpen(null)}
        />
      )}
      {open === "ring" && (
        <H.RingPlaces
          places={places}
          usual={places}
          all={all}
          own={[{ id: "r1", label: l("Before the meeting", "قبل الاجتماع"), says: l("3 pages", "3 صفحات") }]}
          onSave={() => setOpen(null)}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  );
}

/** What helps a person to begin and to do: the morning, an answer in its parts, rounds, and work the assistant shows on the page. */
export function helpPage(l: L, group: string): Leaf {
  const steps = [
    l("Show only late orders", "أظهر المتأخر فقط"),
    l("Open the first", "افتح أولها"),
    l("Give a task about it", "أضف مهمة عنه"),
  ];
  return {
    id: "help",
    title: l("Morning, rounds, work on the page", "الصباح والجولات والتنفيذ على الصفحة"),
    group,
    ready: "experimental",
    items: [
      {
        name: "Brief",
        note: l(
          "The application works the sentences out from its own figures. Folded, it says when new files came.",
          "التطبيق يكتب الجمل من أرقامه. وهو مطوي يقول إن ملفات جديدة وصلت.",
        ),
        node: <Morning l={l} />,
      },
      {
        name: "Said",
        note: l("The parts of an answer, wherever it is shown", "أجزاء الإجابة، في أي مكان تُعرض فيه"),
        node: (
          <H.Said
            of={{
              says: l("Line C will finish **2 days** late.", "الخط ج سينتهي متأخرًا **يومين**."),
              tone: "warning",
              state: l("At risk", "في خطر"),
              figures: [
                { label: l("Planned", "المخطط"), value: l("18 Dec", "18 ديسمبر") },
                { label: l("Expected", "المتوقع"), value: l("20 Dec", "20 ديسمبر") },
              ],
              step: {
                text: l("Move WO-1050 to Line B.", "انقل WO-1050 إلى الخط ب."),
                ways: [{ label: l("Open the order", "افتح الأمر"), href: "#demo-works-orders" }],
              },
            }}
          />
        ),
      },
      {
        name: "WalkCard",
        note: l(
          "The steps before they run, while they run, and after. On the page itself: the orders of the works demo, Ask AI.",
          "الخطوات قبل التنفيذ وأثناءه وبعده. وعلى الصفحة نفسها: أوامر تجربة المصنع، زر اسأل الذكاء.",
        ),
        node: (
          <div className="hd-cols">
            <H.WalkCard title={l("Before", "قبل")} steps={steps} mode="ready" onBegin={() => {}} />
            <H.WalkCard title={l("While it runs", "أثناء التنفيذ")} steps={steps} mode="runs" at={1} />
            <H.WalkCard title={l("The person's press", "ضغطة الشخص")} steps={steps} mode="waits" at={2} />
            <H.WalkCard title={l("Done", "تم")} steps={steps} mode="done" at={3} />
          </div>
        ),
      },
      {
        name: "StepBar, StepMaker, RingPlaces",
        note: l(
          "A round of pages, how one is made, and what stands in the ring",
          "جولة صفحات، وكيف تُعمل، وما يوجد في الدائرة",
        ),
        node: <Rounds l={l} />,
      },
    ],
  };
}
