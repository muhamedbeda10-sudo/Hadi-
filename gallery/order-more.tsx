import { useState } from "react";
import * as H from "../src";
import { PartGrid } from "../src/modules/production";
import { TODAY, type L } from "./data";

/** What the drawings of one order are made of. Made up, and the same each time. */
export interface OrderFacts {
  id: string;
  count: number;
  steel: number;
  stock: number;
  coming: number;
  /** Nothing is missing. */ ready: boolean;
}
const DAYS = 10;
export interface PartFacts {
  name: string;
  needs: number;
  /** Units finished at each station at the end of each of the ten days. */ days: Record<string, number>[];
  heldAt?: string;
}
export const stationsOf = (l: L) => [
  l("Cutting", "القص"),
  l("Bending", "الثني"),
  l("Welding", "اللحام"),
  l("Paint", "الدهان"),
];
export const partsOf = (l: L, o: OrderFacts): PartFacts[] => {
  const st = stationsOf(l),
    needs = o.count * 10,
    slow = o.ready ? -1 : Number(o.id.slice(-1)) % 3;
  return [
    { name: l("Frame", "الهيكل"), way: [0, 1, 2, 3], speed: 0.2 },
    { name: l("Cover", "الغطاء"), way: [0, 1, 3], speed: 0.26 },
    { name: l("Base", "القاعدة"), way: [0, 2, 3], speed: 0.22 },
    { name: l("Bracket", "الحامل"), way: [0, 1], speed: 0.3 },
  ].map((p, k) => {
    const holds = k === slow ? p.way[1]! : -1;
    return {
      name: p.name,
      needs,
      heldAt: holds < 0 ? undefined : st[holds],
      days: Array.from({ length: DAYS }, (_, d) =>
        Object.fromEntries(
          p.way.map((s, at) => {
            const share = Math.min(1, Math.max(0, (d + 1) * p.speed - at * 0.45)),
              // It stopped at the fourth day, and nothing went past it since.
              stopped = holds >= 0 && at >= 1 ? (at === 1 ? Math.min(share, 0.3) : 0) : share;
            return [st[s]!, Math.round(needs * stopped)];
          }),
        ),
      ),
    };
  });
};

/** What an order says about itself, in its panel and on its page: one piece in both places, so that they never say two things. */
export function OrderMore({
  l,
  order,
  onPart,
  head: Head = "h3",
}: {
  l: L;
  order: OrderFacts;
  onPart: (name: string) => void;
  /** Under the title of the panel, or of the page. */ head?: "h2" | "h3";
}) {
  const { format } = H.useHadi(),
    [day, setDay] = useState(DAYS - 1),
    stations = stationsOf(l),
    parts = partsOf(l, order),
    dates = Array.from({ length: DAYS }, (_, i) => H.addDays(TODAY, i - DAYS + 1)),
    all = (d: number) =>
      parts.reduce((n, p) => n + (d < 0 ? 0 : Object.values(p.days[d]!).reduce((a, b) => a + b, 0)), 0),
    kg = l("kg", "كجم"),
    plan = Math.round(parts.reduce((n, p) => n + p.needs * Object.keys(p.days[0]!).length, 0) / DAYS);
  return (
    <>
      <section className="hd-stack" aria-label={l("Where it stands", "أين وصل")}>
        <Head className="hd-title-3">{l("Where each part stands", "أين وصل كل جزء")}</Head>
        <PartGrid
          label={l(
            `Parts of ${order.id}, ${format.date(dates[day]!)}`,
            `أجزاء ${order.id}، ${format.date(dates[day]!)}`,
          )}
          stations={stations}
          parts={parts.map((p) => ({
            name: p.name,
            quantity: p.needs,
            done: p.days[day]!,
            heldAt: day >= 3 ? p.heldAt : undefined,
          }))}
          onOpen={onPart}
        />
      </section>
      <H.Chart
        title={l("Pieces finished each day", "القطع المنتهية كل يوم")}
        labels={dates.map((d) => format.date(d))}
        series={[{ name: l("Finished", "المنتهي"), values: dates.map((_, i) => all(i) - all(i - 1)) }]}
        target={{ value: plan, label: l("Plan of a day", "خطة اليوم") }}
        height={170}
        choose={{ at: day, onChange: setDay, label: l("Look at another day", "انظر إلى يوم آخر") }}
      />
      <H.Parts
        label={l("Steel", "الصلب")}
        parts={[
          { label: l("in the store", "في المخزن"), value: Math.min(order.stock, order.steel), tone: "success" },
          { label: l("on its way", "في الطريق"), value: order.coming, tone: "info" },
          {
            label: l("missing", "ناقص"),
            value: Math.max(0, order.steel - order.stock - order.coming),
            tone: "danger",
          },
        ]}
      />
      <H.BeforeAfter
        label={l("Steel for one piece", "الصلب للقطعة الواحدة")}
        unit={kg}
        before={18}
        after={15}
        better="less"
        names={[l("Old drawing", "الرسم القديم"), l("New drawing", "الرسم الجديد")]}
      />
    </>
  );
}
/** One part of it, opened from the order in the same panel. */
export function PartMore({ l, order, part }: { l: L; order: OrderFacts; part: string }) {
  const p = partsOf(l, order).find((x) => x.name === part)!,
    last = p.days[DAYS - 1]!;
  return (
    <>
      <PartGrid
        label={l(`${part} of ${order.id}`, `${part} من ${order.id}`)}
        stations={Object.keys(last)}
        parts={[{ name: part, quantity: p.needs, done: last, heldAt: p.heldAt }]}
      />
      <H.Facts
        items={[
          { label: l("Needed", "المطلوب"), value: String(p.needs) },
          { label: l("Held at", "متوقف عند"), value: p.heldAt ?? l("Nothing holds it", "لا يوقفه شيء") },
        ]}
      />
    </>
  );
}
