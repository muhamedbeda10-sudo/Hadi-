import { ListPlus, Sparkles, UserRound } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import * as H from "../src";
import { TODAY, type L } from "./data";
import { OrderMore, PartMore } from "./order-more";
import { WorksAssistant, WorksRing } from "./works-ai";

type State = "ready" | "dated" | "held" | "unsure";
interface Order {
  id: string;
  product: string;
  line: string;
  start: string;
  count: number;
  done: number;
  state: State;
  holds: string;
  steel: number;
  stock: number;
  coming: number;
  /** How it stood in the files before these. */
  was?: State;
  turn?: H.WasProps["turn"];
}
const TONE = { ready: "success", dated: "info", held: "danger", unsure: "unknown" } as const;
const names = (l: L): Record<State, string> => ({
  ready: l("Ready", "جاهز"),
  dated: l("Waits for a delivery", "ينتظر توريدًا"),
  held: l("Missing material", "ينقصه مواد"),
  unsure: l("Date not confirmed", "موعد غير مؤكد"),
});
/** Made up, and the same each time. */
const orders = (l: L): Order[] => {
  const products = [
      l("Cooling unit 40 kW", "وحدة تبريد 40 ك.و"),
      l("Pump frame, welded", "هيكل مضخة ملحوم"),
      l("Control cabinet, two doors", "لوحة تحكم ببابين"),
      l("Air duct 600 x 400", "مجرى هواء 600 × 400"),
    ],
    holds = [l("Steel sheet 3 mm", "لوح صلب 3 مم"), l("Copper tube", "ماسورة نحاس"), l("Fan 400 mm", "مروحة 400 مم")];
  return Array.from({ length: 240 }, (_, i) => {
    const state = (["held", "ready", "dated", "ready", "unsure", "ready", "held"] as const)[(i * 5) % 7]!,
      steel = 40 + ((i * 37) % 160),
      stock = state === "ready" ? steel + 20 : Math.round(steel * 0.4),
      count = 2 + ((i * 7) % 9);
    return {
      id: `WO-${1042 + i}`,
      product: products[(i * 3) % 4]!,
      line: [l("Line A", "الخط أ"), l("Line B", "الخط ب"), l("Line C", "الخط ج")][i % 3]!,
      start: H.addDays(TODAY, Math.floor(i / 6) - 6),
      count,
      done: state === "ready" ? Math.min(count, (i * 3) % 5) : 0,
      state,
      holds: state === "ready" ? "" : holds[(i * 2) % 3]!,
      steel,
      stock,
      coming: state === "dated" ? steel - stock : 0,
      ...(i % 11 === 4
        ? { turn: "new" as const }
        : i % 6 === 1 && state === "ready"
          ? { was: "held" as const, turn: "better" as const }
          : i % 6 === 2 && state !== "ready"
            ? { was: "ready" as const, turn: "worse" as const }
            : {}),
    };
  });
};
/** The states, the worst first. */
const STEPS = ["held", "unsure", "dated", "ready"] as const;
/** For the choices and the names of colours outside the list. In it each state has its own card, `since`. */
const words = (l: L): Record<string, H.Meaning> => {
  const n = names(l),
    all = ["held", "unsure", "dated"] as const,
    of = (s: State, counts: string): H.Meaning => ({
      tone: TONE[s],
      counts,
      scale: {
        steps: STEPS.map((x) => ({ label: n[x], tone: TONE[x] })),
        at: STEPS.indexOf(s),
      },
    });
  return Object.fromEntries(
    all.map((s) => [
      n[s],
      {
        dated: of(
          "dated",
          l("What is missing is ordered, and its day is known.", "الناقص تم طلبه، وموعد وصوله معروف."),
        ),
        held: of(
          "held",
          l(
            "At least one material is neither in the store nor on its way.",
            "مادة واحدة على الأقل ليست في المخزن ولا في الطريق.",
          ),
        ),
        unsure: of(
          "unsure",
          l(
            "What is missing is ordered, but its supplier has not said when it comes.",
            "الناقص تم طلبه، لكن المورد لم يحدد موعد وصوله.",
          ),
        ),
      }[s],
    ]),
  );
};

/** The file of news of this application, in both languages. */
const released = (l: L): H.News[] => [
  {
    id: "follow",
    date: "2026-12-20",
    title: l("Follow an order and hear when it changes", "تابع أمرًا واعرف عندما يتغير"),
    body: l(
      "Press the star beside the order. The bell tells you when its state changes.",
      "اضغط النجمة بجانب الأمر، ويخبرك الجرس عندما تتغير حالته.",
    ),
    sign: <H.Sign name="core" />,
    href: "#/demo/works/orders",
  },
  {
    id: "was",
    date: "2026-12-20",
    title: l("Each state says what it was before", "كل حالة تقول ما كانت عليه"),
    sign: <H.Sign name="card" />,
  },
  {
    id: "shortages",
    date: "2026-12-06",
    title: l("Shortages show the day the material comes", "النواقص تعرض يوم وصول المواد"),
    body: l("It is read from the purchase file.", "يُقرأ من ملف المشتريات."),
    sign: <H.Sign name="gap" />,
    href: "#/demo/works/shortages",
  },
];

export function Works({ l, page }: { l: L; page: string }) {
  const { format } = H.useHadi(),
    n = names(l),
    rows = useMemo(() => orders(l), [l]),
    meanings = useMemo(() => words(l), [l]),
    toast = H.useToast();
  // Another page: nothing stands open in it yet.
  useEffect(() => setPart(null), [page]);
  const [state, setState] = useState<State | "all">("all"),
    [q, setQ] = useState(""),
    [open, setRow] = useState<string | null>(null),
    [part, setPart] = useState<string | null>(null),
    setOpen = (id: string | null) => {
      setRow(id);
      setPart(null);
    },
    [keys, setKeys] = useState<string[]>([]),
    [stars, setStars] = useState<ReadonlySet<string>>(new Set(["WO-1043", "WO-1047"])),
    [story, setStory] = useState(false),
    [tour, setTour] = useState(false),
    [asking, setAsking] = useState(false),
    walk = H.useWalk(),
    asked = new URLSearchParams(location.search).get("news"),
    // `?news=long`: as after some months away.
    cameOut = useMemo(
      () =>
        released(l).flatMap((n) =>
          asked === "long" ? [1, 2, 3, 4, 5].map((i) => ({ ...n, id: `${n.id}${i}`, body: n.body ?? n.title })) : n,
        ),
      [l, asked],
    ),
    // In the gallery it comes only where it is asked for: `?news`.
    news = H.useNews({
      items: cameOut,
      since: "2026-06-01",
      hold: asked === null,
    });
  const of = (s: State) => rows.filter((r) => r.state === s),
    shown = rows.filter(
      (r) => (state === "all" || r.state === state) && H.fold(`${r.id} ${r.product}`).includes(H.fold(q)),
    ),
    now = rows.find((r) => r.id === open),
    alone = page.startsWith("order1") ? rows.find((r) => r.id === `WO-${page.slice(5)}`) : undefined,
    facts = (r: Order) => ({ ...r, ready: r.state === "ready" }),
    held = of("held"),
    kg = l("kg", "كجم");
  const follow = (r: Order, long = false) => (
    <H.Follow
      name={r.id}
      long={long}
      on={stars.has(r.id)}
      onFollow={(on) =>
        setStars((was) => {
          const now = new Set(was);
          if (on) now.add(r.id);
          else now.delete(r.id);
          return now;
        })
      }
    />
  );
  /** How far this very order has come: what its row does not show. */
  const whole = (r: Order): H.Meaning => ({
    title: r.id,
    sign: <H.Sign name="core" />,
    shares: [
      {
        label: l("Its units", "وحداته"),
        of: [
          { label: l("Finished", "انتهت"), amount: r.done, tone: "success" },
          { label: l("Left", "الباقي"), amount: r.count - r.done },
        ],
      },
    ],
    facts: [
      {
        label: l("Last entry", "آخر تسجيل"),
        value: r.done ? format.date(H.addDays(TODAY, -(Number(r.id.slice(3)) % 3))) : l("None yet", "لا يوجد بعد"),
        by: r.done ? l("Karim Nabil", "كريم نبيل") : undefined,
      },
    ],
    press: l("Opens the order", "يفتح الأمر"),
  });
  /** What happened to this very order, and not what its state means. */
  const since = (r: Order): H.Meaning => {
    const no = Number(r.id.slice(3)),
      short = r.steel - r.stock - r.coming;
    return {
      title: n[r.state],
      tone: TONE[r.state],
      of: r.id,
      scale: {
        steps: STEPS.map((x) => ({ label: n[x], tone: TONE[x] })),
        at: STEPS.indexOf(r.state),
      },
      facts: [
        { label: l("So since", "كذلك منذ"), value: format.date(H.addDays(TODAY, -2 - (no % 9))) },
        ...(short > 0
          ? [
              {
                label: l("Steel still missing", "الصلب الناقص"),
                value: `${format.number(short)} ${kg}`,
                tone: "danger" as const,
              },
            ]
          : r.coming
            ? [{ label: l("Steel arrives", "وصول الصلب"), value: format.date(H.addDays(TODAY, 1 + (no % 5))) }]
            : []),
        {
          label: l("Last checked", "آخر مراجعة"),
          value: format.date(H.addDays(TODAY, -(no % 2))),
          by: no % 3 ? l("Mona Adel", "منى عادل") : l("Karim Nabil", "كريم نبيل"),
        },
      ],
    };
  };
  const need = (r: Order): H.Meaning => ({
    title: l("Steel it needs", "الصلب المطلوب"),
    sign: <H.Sign name="reel" />,
    of: `${r.id}${l(", ", "، ")}${r.product}`,
    value: { text: format.number(r.steel), unit: kg },
    lines: [
      { label: l("Needed", "المطلوب"), amount: r.steel, tone: "neutral" },
      { label: l("In the store", "في المخزن"), amount: -Math.min(r.stock, r.steel), tone: "success" },
      ...(r.coming ? [{ label: l("On its way", "في الطريق"), amount: -r.coming, tone: "info" as const }] : []),
      {
        label: l("Still missing", "ما زال ناقصًا"),
        amount: r.steel - Math.min(r.stock, r.steel) - r.coming,
        tone: "danger",
      },
    ],
    source: l("Stock file, 21 Dec", "ملف المخزن، 21 ديسمبر"),
    press: r.state === "held" ? l("Opens what is to be bought", "يفتح المطلوب شراؤه") : undefined,
  });
  const to = (p: string) => `#demo-works-${p}`,
    item = (id: string, label: string, sign: H.SignName, more: Partial<H.NavItem> = {}): H.NavItem => ({
      href: to(id),
      label,
      icon: <H.Sign name={sign} />,
      current: page === id,
      ...more,
    });
  const title = l("Orders", "الأوامر");
  const head = (r: Order) => (
    <>
      <div>
        <span ref={H.explain(() => since(r))}>
          <H.Status tone={TONE[r.state]}>{n[r.state]}</H.Status>
        </span>
        <H.Was state={r.was && n[r.was]} turn={r.turn} />
      </div>
      <H.Facts
        items={[
          { label: l("Line", "الخط"), value: r.line },
          { label: l("Start", "البداية"), value: format.date(r.start) },
          { label: l("Held by", "ينقصه"), value: r.holds || l("Nothing", "لا شيء") },
        ]}
      />
    </>
  );
  // The same order as a page of its own: what the panel's button opens, and what a link to it leads to.
  const own = alone && (
    <div className="hd-fillpage">
      <H.Beside
        name="work"
        panel={
          part && (
            <H.SidePanel panelKey={part} title={part} sub={alone.id} onClose={() => setPart(null)}>
              <PartMore l={l} order={facts(alone)} part={part} />
            </H.SidePanel>
          )
        }
      >
        <div className="g-whole">
          <H.PageHead
            named
            title={alone.id}
            sub={alone.product}
            path={[{ label: title, href: to("orders") }, { label: alone.id }]}
          />
          {head(alone)}
          <OrderMore l={l} order={facts(alone)} onPart={setPart} head="h2" />
        </div>
      </H.Beside>
    </div>
  );
  return (
    <H.AppShell
      title={title}
      top="corner"
      menu="always-narrow"
      brand={
        <span className="hd-brand">
          <H.Sign name="works" size={34} />
          <span>{l("Plant Desk", "مكتب المصنع")}</span>
        </span>
      }
      mark={<H.Sign name="works" size={34} />}
      onSearch={() => {}}
      start={
        <H.DataStamp date="2026-12-21" today={TODAY} sign={<H.Sign name="files" />} href={to("data")}>
          {l("Stock and purchase files", "ملفات المخزن والمشتريات")}
        </H.DataStamp>
      }
      story={<H.StoryButton open={story} onOpen={() => setStory(true)} />}
      assistant={<H.AssistantButton open={asking} onOpen={setAsking} name={l("Ask AI", "اسأل الذكاء")} />}
      panel={
        asking && (
          <WorksAssistant
            l={l}
            walk={walk}
            show={(x) => setState(x as State)}
            open={setOpen}
            onClose={() => setAsking(false)}
          />
        )
      }
      notifications={
        <H.Notifications
          tasks={[
            {
              id: "t1",
              title: l("Ask the supplier of the copper tube", "سؤال مورد ماسورة النحاس"),
              when: "2026-12-20",
              late: true,
            },
            { id: "t2", title: l("Count the fans in store 2", "جرد المراوح في مخزن 2"), when: "2026-12-23" },
          ]}
          notes={[
            {
              id: "1",
              title: l("Order WO-1042 is late", "الأمر WO-1042 متأخر"),
              when: "2026-12-22T08:00:00",
              read: true,
            },
          ]}
          onReadAll={() => {}}
        />
      }
      foot={
        <>
          <H.RingButton />
          <H.Menu
            trigger={<H.IconButton label={l("Account of Mona Adel", "حساب منى عادل")} icon={<UserRound />} />}
            items={[{ label: l("What is new", "ما الجديد"), icon: <Sparkles />, onSelect: news.again }]}
          />
        </>
      }
      items={[
        item("today", l("Today", "اليوم"), "calendar"),
        item("orders", title, "core", { count: held.length }),
        item("lines", l("Lines", "الخطوط"), "line"),
        item("materials", l("Materials", "المواد"), "reel"),
        item("shortages", l("Shortages", "النواقص"), "gap"),
        item("buying", l("Buying", "المشتريات"), "lift"),
        item("reports", l("Reports", "التقارير"), "plate"),
        item("tasks", l("Tasks", "المهام"), "card", { count: 2 }),
        item("data", l("Data", "البيانات"), "files", { group: "end" }),
        item("settings", l("Settings", "الإعدادات"), "dial", { group: "end" }),
      ]}
    >
      {own || (
        <div className="hd-fillpage">
          <H.PageHead title={l("Orders", "الأوامر")} />
          <H.PageBar
            label={l("Orders: views and filters", "الأوامر: طرق العرض والفلاتر")}
            views={
              <H.Tabs
                label={l("State", "الحالة")}
                value={state}
                onChange={(v) => setState(v as State)}
                tabs={[
                  { value: "all", label: l("All", "الكل"), count: rows.length },
                  ...(Object.keys(n) as State[]).map((s) => ({ value: s, label: n[s], count: of(s).length })),
                ]}
              />
            }
          />
          <H.Beside
            name="works"
            width={760}
            panel={
              now && (
                <H.SidePanel
                  panelKey={part ? `${now.id} ${part}` : now.id}
                  title={part ?? now.id}
                  sub={
                    part ? (
                      now.product
                    ) : (
                      <>
                        {now.product}
                        {follow(now, true)}
                      </>
                    )
                  }
                  back={part ? { to: now.id, onBack: () => setPart(null) } : undefined}
                  full={part ? undefined : to(`order${now.id.slice(3)}`)}
                  onClose={() => setOpen(null)}
                  steps={part ? undefined : { keys, now: now.id, onGo: setOpen }}
                  actions={
                    <H.Button variant="main" icon={<ListPlus />}>
                      {l("Give a task", "إضافة مهمة")}
                    </H.Button>
                  }
                >
                  {part ? (
                    <PartMore l={l} order={facts(now)} part={part} />
                  ) : (
                    <>
                      {head(now)}
                      <OrderMore l={l} order={facts(now)} onPart={setPart} />
                    </>
                  )}
                </H.SidePanel>
              )
            }
          >
            <H.DataTable
              name="works"
              label={title}
              noun={{ one: l("order", "أمر"), other: l("orders", "أمر") }}
              rows={shown}
              rowKey={(r) => r.id}
              fill
              full
              phone="cards"
              onShown={setKeys}
              onOpen={(r) => setOpen(r.id)}
              openKey={open}
              onExport={(all) =>
                new Promise<void>((done) => {
                  setTimeout(done, 700);
                }).then(() =>
                  toast(
                    format.count(all.length, { one: l("order written", "أمر"), other: l("orders written", "أمر") }),
                  ),
                )
              }
              note={l("The earliest start first.", "الأقرب بداية أولًا.")}
              toolbar={
                <H.SearchInput
                  value={q}
                  onChange={setQ}
                  label={l("Order or product", "أمر أو منتج")}
                  placeholder={l("Order or product", "أمر أو منتج")}
                />
              }
              bulk={(picked) => (
                <>
                  <H.Sums
                    items={[
                      {
                        label: l("Steel", "الصلب"),
                        amounts: picked.map((r) => ({ value: r.steel, unit: kg })),
                      },
                      {
                        label: l("Missing", "الناقص"),
                        tone: "danger",
                        amounts: picked.map((r) => ({ value: Math.max(0, r.steel - r.stock - r.coming), unit: kg })),
                      },
                    ]}
                  />
                  <H.Button icon={<ListPlus />}>{l("One task for these", "مهمة واحدة لهذه")}</H.Button>
                </>
              )}
              columns={[
                {
                  id: "id",
                  header: title,
                  width: 130,
                  pinned: true,
                  value: (r) => r.id,
                  about: (r) =>
                    !r ? { counts: l("Every open order of the plant.", "كل أوامر المصنع المفتوحة.") } : whole(r),
                },
                {
                  id: "follow",
                  header: l("Following", "المتابعة"),
                  width: 96,
                  value: (r) => (stars.has(r.id) ? l("Following", "تتابعه") : ""),
                  cell: (r) => follow(r),
                },
                { id: "product", header: l("Product", "المنتج"), width: 230, value: (r) => r.product },
                { id: "line", header: l("Line", "الخط"), width: 110, value: (r) => r.line },
                { id: "start", header: l("Start", "البداية"), kind: "date", width: 130, value: (r) => r.start },
                {
                  id: "state",
                  header: l("State", "الحالة"),
                  width: 210,
                  value: (r) => n[r.state],
                  about: (r) =>
                    !r
                      ? {
                          counts: l(
                            "Whether what the order needs is in the store, or on its way with a day.",
                            "هل ما يحتاجه الأمر في المخزن، أم في الطريق وله موعد.",
                          ),
                        }
                      : since(r),
                  cell: (r) => (
                    <>
                      <H.Status tone={TONE[r.state]}>{n[r.state]}</H.Status>
                      <H.Was state={r.was && n[r.was]} turn={r.turn} />
                    </>
                  ),
                },
                { id: "holds", header: l("Held by", "ينقصه"), width: 180, value: (r) => r.holds },
                {
                  id: "count",
                  header: l("To make", "المطلوب"),
                  kind: "number",
                  width: 110,
                  value: (r) => r.count,
                  total: "sum",
                  about: (r) =>
                    r
                      ? null
                      : {
                          counts: l(
                            "Pieces the order asks for, finished ones included.",
                            "كل قطع الأمر، ومنها ما انتهى.",
                          ),
                        },
                },
                {
                  id: "steel",
                  header: l("Steel, kg", "الصلب، كجم"),
                  kind: "number",
                  width: 130,
                  value: (r) => r.steel,
                  total: "sum",
                  about: (r) =>
                    r
                      ? need(r)
                      : {
                          sign: <H.Sign name="reel" />,
                          counts: l(
                            "Steel that the order takes, scrap included.",
                            "الصلب الذي يأخذه الأمر شاملًا الهالك.",
                          ),
                          source: l("Bills of material", "قوائم المواد"),
                        },
                },
                {
                  id: "stock",
                  header: l("In the store, kg", "في المخزن، كجم"),
                  kind: "number",
                  width: 140,
                  value: (r) => r.stock,
                },
                {
                  id: "coming",
                  header: l("On its way, kg", "في الطريق، كجم"),
                  kind: "number",
                  width: 140,
                  value: (r) => r.coming,
                },
              ]}
            />
          </H.Beside>
        </div>
      )}
      <H.Explains words={meanings} />
      <H.WhatsNew {...news.window} />
      <WorksRing
        l={l}
        show={(x) => setState(x as State)}
        open={setOpen}
        stateOf={(id) => {
          const r = rows.find((x) => x.id === id);
          return r && { label: n[r.state], held: r.state === "held" };
        }}
        onAsk={() => setAsking(true)}
      />
      <H.WalkBar walk={walk} name={l("Ask AI", "اسأل الذكاء")} />
      <button type="button" className="hd-sr" id="g-tour" onClick={() => setTour(true)}>
        {l("Show me round", "جولة سريعة")}
      </button>
      {tour && (
        <H.Tour
          onEnd={() => setTour(false)}
          again={l("It can be seen again from Settings.", "يمكن رؤيتها مرة أخرى من الإعدادات.")}
          stops={[
            {
              id: "menu",
              sign: <H.Sign name="works" />,
              lit: [".hd-side", ".hd-smallbar"],
              title: l("Every page has its sign", "لكل صفحة علامتها"),
              text: l(
                "The order of the menu is the order of the work: what happens today, the orders, what they need.",
                "ترتيب القائمة هو ترتيب الشغل: ما يحدث اليوم، ثم الأوامر، ثم ما تحتاجه.",
              ),
            },
            {
              id: "views",
              sign: <H.Sign name="core" />,
              lit: [".hd-pagebar .hd-tabs"],
              title: l("Orders by where they stand", "الأوامر حسب وضعها"),
              text: l("Press a state to see only those orders.", "اضغط على حالة لترى أوامرها فقط."),
            },
            {
              id: "corner",
              sign: <H.Sign name="card" />,
              lit: [".hd-corner", ".hd-smallbar"],
              far: true,
              title: l("Help is always in this corner", "المساعدة دائمًا في هذا الركن"),
              text: l(
                "The story of the page, the assistant, and what waits for you.",
                "قصة الصفحة، والمساعد، وما ينتظرك.",
              ),
            },
          ]}
        />
      )}
      {story && (
        <H.Story
          page={title}
          sign={<H.Sign name="core" />}
          chapter={{ n: 2, of: 8 }}
          onClose={() => setStory(false)}
          next={{ page: l("Lines", "الخطوط"), onGo: () => {} }}
          parts={{
            question: {
              title: l(
                "Which orders can start, and what holds the others?",
                "أي الأوامر يمكن أن يبدأ، وما الذي يوقف الباقي؟",
              ),
              text: l(
                "Every open order stands here once, by the day it should start.",
                "كل أمر مفتوح يظهر هنا مرة واحدة، حسب يوم بدايته.",
              ),
              lit: [".hd-pagebar .hd-tabs"],
            },
            now: {
              title: l(
                `${of("ready").length} of ${rows.length} orders can start today`,
                `${of("ready").length} من ${rows.length} أمر يمكن أن يبدأ اليوم`,
              ),
              lit: [".hd-table-wrap"],
              body: (
                <H.Parts
                  label={title}
                  parts={(Object.keys(n) as State[]).map((s) => ({ label: n[s], value: of(s).length, tone: TONE[s] }))}
                />
              ),
            },
            meaning: {
              title: l("Three materials hold them all", "ثلاث مواد توقفها كلها"),
              text: l("Orders each material holds:", "عدد الأوامر التي توقفها كل مادة:"),
              body: (
                <H.StoryRows
                  rows={[...new Set(rows.map((r) => r.holds).filter(Boolean))]
                    .map((h) => ({
                      id: h,
                      label: h,
                      value: rows.filter((r) => r.holds === h).length,
                      tone: "danger" as const,
                    }))
                    .sort((a, b) => b.value - a.value)}
                />
              ),
            },
            decide: {
              title: l("Two things to decide today", "قراران مطلوبان اليوم"),
              body: (
                <H.Decisions
                  label={l("To decide", "المطلوب قراره")}
                  items={[
                    {
                      id: "buy",
                      figure: held.length,
                      tone: "danger",
                      says: l("Buy what is missing", "شراء الناقص"),
                      why: l("Neither in the store nor on its way", "ليس في المخزن ولا في الطريق"),
                      href: to("buying"),
                    },
                    {
                      id: "ask",
                      figure: of("unsure").length,
                      tone: "unknown",
                      says: l("Ask for a date", "طلب موعد التوريد"),
                      why: l("Ordered, and nobody knows when it comes", "تم طلبه ولا أحد يعرف متى يصل"),
                      onGo: () => setState("unsure"),
                    },
                  ]}
                />
              ),
            },
          }}
        />
      )}
    </H.AppShell>
  );
}
