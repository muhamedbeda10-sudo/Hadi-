import {
  AlarmClock,
  ClipboardCheck,
  Eye,
  Factory as Machines,
  FileText,
  ListChecks,
  Users,
  Wrench,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import * as H from "../src";

type L = (en: string, ar: string) => string;
const Kept = ({ start, children }: { start: string; children: (v: string, set: (v: string) => void) => ReactNode }) => {
  const [v, set] = useState(start);
  return children(v, set);
};

const DAYS = ["16", "17", "18", "19", "20", "21", "22", "23"],
  DONE = [31, 28, 34, 26, 22, 33, 24, 36];

/** The cards at the top of a page and the filled tabs, with made-up figures. */
export const tilesPage = (l: L, group: string) => ({
  id: "tiles",
  title: l("Cards at the top", "كروت أول الصفحة"),
  group,
  ready: "experimental" as const,
  items: [
    {
      name: "Tabs, look=filled",
      note: l(
        "The open one is a filled button; a figure only where work waits",
        "المفتوح زر ممتلئ، والرقم فقط حيث ينتظر عمل",
      ),
      node: (
        <div className="hd-stack">
          <Kept start="look">
            {(v, set) => (
              <H.Tabs
                look="filled"
                label={l("Records", "السجلات")}
                value={v}
                onChange={set}
                tabs={[
                  { value: "look", label: l("To look at", "للمراجعة"), icon: <Eye />, waits: 7 },
                  { value: "rows", label: l("All rows", "كل الصفوف"), icon: <ListChecks />, count: 180 },
                  {
                    value: "papers",
                    label: l("Papers", "الأوراق"),
                    icon: <FileText />,
                    waits: l("2 missing", "ناقص 2"),
                  },
                  { value: "machines", label: l("Machines", "الماكينات"), icon: <Machines />, waits: 0 },
                  { value: "people", label: l("People", "الأفراد"), icon: <Users /> },
                  { value: "stops", label: l("Stops", "التوقفات"), icon: <Wrench /> },
                ]}
              />
            )}
          </Kept>
          <H.Tabs
            look="filled"
            label={l("Plans", "الخطط")}
            value="week"
            tabs={[
              { value: "week", label: l("This week", "هذا الأسبوع"), icon: <AlarmClock />, href: "#tiles" },
              { value: "month", label: l("Month", "الشهر"), icon: <ClipboardCheck />, href: "#tiles", waits: 3 },
            ]}
          />
        </div>
      ),
    },
    { name: "Tiles, Tile, Gauges, Slots", node: <Cards l={l} /> },
    {
      name: "DrawnFirst",
      note: l(
        "The drawing first, the table one press behind, at one place in every page",
        "الرسم أولًا، والجدول وراءه بضغطة، في مكان واحد في كل الصفحات",
      ),
      node: (
        <H.DrawnFirst
          level={3}
          question={l("Did we finish what was needed each day?", "هل أنهينا المطلوب كل يوم؟")}
          drawing={
            <H.Chart
              title={l("Finished each day", "المنتهي كل يوم")}
              labels={DAYS}
              series={[{ name: l("Finished", "المنتهي"), values: DONE }]}
              target={{ value: 30, label: l("Needed", "المطلوب") }}
            />
          }
          table={
            <H.DataTable
              name="gallery-finished"
              label={l("Finished each day", "المنتهي كل يوم")}
              noun={{ one: l("day", "يوم"), other: l("days", "يوم") }}
              rows={DAYS.map((name, i) => ({ name, done: DONE[i]! }))}
              rowKey={(r) => r.name}
              columns={[
                { id: "day", header: l("Day", "اليوم"), value: (r) => r.name },
                { id: "done", header: l("Finished", "المنتهي"), kind: "number", value: (r) => r.done },
              ]}
            />
          }
        />
      ),
    },
    {
      name: "About, Figure about",
      note: l("Rest on the figure, the name or the link", "قف بالمؤشر على الرقم أو الاسم أو الرابط"),
      node: <Told l={l} />,
    },
  ],
});

const day = (n: number) => String(n);
function pace(l: L): NonNullable<H.Meaning["course"]> {
  return {
    label: l("Finished each day, last 8 days", "المنتهي كل يوم، آخر 8 أيام"),
    names: [16, 17, 18, 19, 20, 21, 22, 23].map(day),
    values: [31, 28, 34, null, 22, 19, 24, 18],
    held: { value: 40, label: l("Needed 40", "المطلوب 40") },
    bars: true,
  };
}
function Told({ l }: { l: L }) {
  const order = (): H.Meaning => ({
    title: "WO-1042",
    of: l("Panel B, 60 pieces", "لوحة ب، 60 قطعة"),
    sign: <H.Sign name="works" />,
    stages: {
      names: [
        l("Cutting", "القص"),
        l("Bending", "الثني"),
        l("Welding", "اللحام"),
        l("Painting", "الدهان"),
        l("Packing", "التعبئة"),
      ],
      at: 2,
    },
    facts: [
      { label: l("Stands there since", "واقف هناك منذ"), value: l("4 days", "4 أيام"), tone: "warning" },
      { label: l("Checked last", "آخر مراجعة"), value: l("3 Dec", "3 ديسمبر"), by: l("Quality", "الجودة") },
    ],
    press: l("Opens the order", "يفتح الأمر"),
  });
  return (
    <div className="hd-row g-gap">
      <H.Figure
        value="342"
        label={l("finished this month", "انتهى هذا الشهر")}
        about={() => ({
          title: l("This month", "هذا الشهر"),
          course: pace(l),
          facts: [{ label: l("Days left", "الأيام الباقية"), value: "6" }],
        })}
      />
      <p>
        {l("Cutting waits for ", "القص ينتظر ")}
        <H.About of={order}>
          <H.Link href="#tiles">WO-1042</H.Link>
        </H.About>
        .
      </p>
      <H.Explains />
      <div className="g-meanings">
        <div className="hd-meaning">
          <H.MeaningCard of={order()} />
        </div>
        <div className="hd-meaning">
          <H.MeaningCard of={{ title: l("This month", "هذا الشهر"), course: pace(l) }} />
        </div>
      </div>
    </div>
  );
}

function Cards({ l }: { l: L }) {
  const see = (en: string, ar: string, main = false) => (
    <H.Button variant={main ? "main" : undefined}>{l(en, ar)}</H.Button>
  );
  return (
    <H.Tiles label={l("Decide first", "قرر أولاً")}>
      <H.Tile
        level={3}
        size="tall"
        title={l("12 orders are late", "12 أمرًا متأخرًا")}
        note={l("The oldest 21 days", "أقدمها 21 يومًا")}
        sign={<H.Sign name="core" />}
        figure={{ value: "160", label: l("units left", "وحدة باقية"), tone: "danger", href: "#tiles" }}
        foot={
          <>
            <b>{l("Cutting holds 8 of them", "القص يعطل 8 منها")}</b>
            <br />
            {l("300 parts wait there", "300 جزء ينتظر هناك")}
          </>
        }
        action={see("See who to call", "من تتصل به", true)}
      >
        <H.LyingBars
          label={l("Late orders by size", "الأوامر المتأخرة حسب المقاس")}
          items={[
            { label: l("Large", "كبير"), value: 5, tone: "danger" },
            { label: l("Medium", "متوسط"), value: 4, tone: "danger" },
            { label: l("Small", "صغير"), value: 2, tone: "danger" },
            { label: l("Special orders", "طلبات خاصة"), value: 1, tone: "danger" },
          ]}
        />
      </H.Tile>
      <H.Tile
        level={3}
        size="wide"
        title={l("This month will not finish at this pace", "هذا الشهر لن ينتهي بهذا المعدل")}
        note={l("6 working days left", "باقي 6 أيام عمل")}
      >
        <H.Gauges
          label={l("Finished of the month's plan", "المنتهي من خطة الشهر")}
          items={[
            {
              label: l("Cores", "القلوب"),
              done: 342,
              of: 600,
              sign: <H.Sign name="core" />,
              note: (
                <>
                  {l("Needs 43 a day", "المطلوب 43 في اليوم")}
                  <br />
                  <b data-tone="danger">{l("Makes 25", "المنتج 25")}</b>
                </>
              ),
            },
            {
              label: l("Panels", "اللوحات"),
              done: 90,
              of: 250,
              hue: 1,
              sign: <H.Sign name="plate" />,
              note: (
                <>
                  {l("Needs 27 a day", "المطلوب 27 في اليوم")}
                  <br />
                  <b data-tone="danger">{l("Makes 6", "المنتج 6")}</b>
                </>
              ),
            },
            {
              label: l("Reels", "البكرات"),
              done: 80,
              of: 500,
              hue: 3,
              sign: <H.Sign name="reel" />,
              note: (
                <>
                  {l("Needs 70 a day", "المطلوب 70 في اليوم")}
                  <br />
                  <b data-tone="danger">{l("Makes 5", "المنتج 5")}</b>
                </>
              ),
            },
          ]}
        />
      </H.Tile>
      <H.Tile
        level={3}
        title={l("1 paper of 24 is missing", "ورقة ناقصة من 24")}
        note={l("Bending, day", "الثني، نهار")}
        action={see("See the papers", "عرض الأوراق")}
      >
        <H.Slots
          label={l("Papers of 23 December", "أوراق 23 ديسمبر")}
          items={Array.from({ length: 24 }, (_, i) => ({
            label: l(`Paper ${i + 1}`, `ورقة ${i + 1}`),
            done: i !== 17,
          }))}
        />
      </H.Tile>
      <H.Tile
        level={3}
        title={l("900 pieces wait for a part", "900 قطعة تنتظر جزءًا")}
        note={l("The largest: the front plate", "الأكبر: اللوح الأمامي")}
        sign={<H.Sign name="gap" />}
        action={see("See its orders", "عرض أوامرها")}
      >
        <H.LyingBars
          label={l("Pieces that wait", "القطع المنتظرة")}
          items={[
            { label: l("Panels", "اللوحات"), value: 840, tone: "warning" },
            { label: l("Cores", "القلوب"), value: 60, tone: "warning" },
          ]}
        />
      </H.Tile>
      <H.Tile
        level={3}
        title={l("2 machines stood long", "ماكينتان توقفتا طويلاً")}
        note={l("20.5 hours in 7 days", "20.5 ساعة في 7 أيام")}
        action={see("See their stops", "عرض توقفاتهما")}
      >
        <H.LyingBars
          label={l("Hours stopped", "ساعات التوقف")}
          unit={l("h", "س")}
          items={[
            { label: l("Press 2", "مكبس 2"), value: 12.5, tone: "warning" },
            { label: l("Saw", "المنشار"), value: 8, tone: "warning" },
          ]}
        />
      </H.Tile>
      <H.Tile
        level={3}
        title={l("Scrap is going down", "الهالك ينخفض")}
        note={l("Last 8 weeks, the limit is 5%", "آخر 8 أسابيع، والحد 5%")}
        action={see("See the causes", "عرض الأسباب")}
      >
        <H.Spark
          label={l("Scrap, last 8 weeks", "الهالك، آخر 8 أسابيع")}
          values={[6.4, 6.6, 6.1, 5.8, null, 5.4, 5.1, 4.7]}
          limit={5}
        />
      </H.Tile>
      <H.Tile
        level={3}
        title={l("9 orders to hand over", "9 أوامر للتسليم")}
        note={l("Painted, still with us", "مدهونة وما زالت عندنا")}
        sign={<H.Sign name="files" />}
        figure={{ value: "212", label: l("parts", "جزء") }}
        action={see("Hand them over", "تسليمها")}
      />
    </H.Tiles>
  );
}
