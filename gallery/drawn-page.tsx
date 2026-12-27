import { useState } from "react";
import * as H from "../src";

type L = (en: string, ar: string) => string;
interface Order {
  id: string;
  line: string;
  late: number;
  left: number;
}
const LINES = ["A", "B", "C"];
const ORDERS: Order[] = Array.from({ length: 42 }, (_, i) => ({
  id: `WO-${1101 + i * 7}`,
  line: LINES[i % 3]!,
  late: 1 + ((i * 11) % 23),
  left: 10 + ((i * 37) % 90),
})).sort((a, b) => b.late - a.late);

/** The drawing first and its table behind one press, over the same rows, with the filters above both and the same panel from both: `#/demo/quality/drawn`. Every order is made up. */
export function Drawn({ l }: { l: L }) {
  const [lines, setLines] = useState<string[]>([]),
    [open, setOpen] = useState<string | null>(null);
  const rows = ORDERS.filter((o) => !lines.length || lines.includes(o.line)),
    now = rows.find((o) => o.id === open),
    lineName = (line: string) => `${l("Line", "الخط")} ${line}`,
    days = l("days", "يوم");
  return (
    <div className="hd-fillpage">
      <H.PageHead title={l("Late orders", "الأوامر المتأخرة")} />
      <H.PageBar
        label={l("Late orders: filters", "الأوامر المتأخرة: الفلاتر")}
        on={lines.length ? 1 : 0}
        filters={
          <H.MultiSelect
            label={l("Line", "الخط")}
            value={lines}
            onChange={setLines}
            options={LINES.map((line) => ({
              value: line,
              label: lineName(line),
              count: ORDERS.filter((o) => o.line === line).length,
            }))}
          />
        }
      />
      <H.Beside
        name="drawn"
        panel={
          now && (
            <H.SidePanel panelKey={now.id} title={now.id} sub={lineName(now.line)} onClose={() => setOpen(null)}>
              <H.Facts
                items={[
                  { label: l("Late", "التأخير"), value: `${now.late} ${days}` },
                  { label: l("Left to make", "الباقي"), value: now.left },
                ]}
              />
            </H.SidePanel>
          )
        }
      >
        <H.DrawnFirst
          name="gallery.late"
          question={l(
            `Which orders are the latest? ${rows.length} are behind their day.`,
            `أي الأوامر أكثر تأخيرًا؟ ${rows.length} أمرًا تأخر عن موعده.`,
          )}
          drawing={
            <H.LyingBars
              label={l("Days late, the most first", "أيام التأخير، الأكثر أولًا")}
              unit={days}
              items={rows.map((o) => ({
                label: o.id,
                value: o.late,
                tone: o.late > 14 ? "danger" : "warning",
                onOpen: () => setOpen(o.id),
              }))}
            />
          }
          table={
            <H.DataTable
              name="gallery-late"
              label={l("Late orders", "الأوامر المتأخرة")}
              noun={{ one: l("order", "أمر"), other: l("orders", "أمر") }}
              rows={rows}
              rowKey={(o) => o.id}
              fill
              phone="cards"
              onOpen={(o) => setOpen(o.id)}
              openKey={open}
              columns={[
                { id: "id", header: l("Order", "الأمر"), value: (o) => o.id },
                { id: "line", header: l("Line", "الخط"), value: (o) => lineName(o.line) },
                { id: "late", header: l("Days late", "أيام التأخير"), kind: "number", value: (o) => o.late },
                { id: "left", header: l("Left", "الباقي"), kind: "number", value: (o) => o.left },
              ]}
            />
          }
        />
      </H.Beside>
    </div>
  );
}
