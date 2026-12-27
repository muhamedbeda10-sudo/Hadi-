import { ChartColumn, Table2 } from "lucide-react";
import { type ReactNode, useId, useState } from "react";
import { useStored } from "../foundation/hooks";
import { useWords } from "../foundation/provider";
import { DRAWN } from "../words/drawn";
import { Segmented } from "./nav";
import { Side } from "./side";

export type DrawnView = "drawing" | "table";
export interface DrawnFirstProps {
  /** The one question both sides answer: "Which orders are late, and by how much?". Or the answer itself, as a sentence with its figure. */
  question: ReactNode;
  /** One drawing: `Chart`, `LyingBars`, `FlowChart`, `DateRows`. Its own "Show as a table" goes, since the table stands behind. */
  drawing: ReactNode;
  /** The same rows, as a `DataTable`. It is made when it is first asked for, and is kept as it was left. */
  table: ReactNode;
  /** What this person chose is remembered under this name, one for each tab: "orders.late". Without it the drawing is first at every opening. */
  name?: string;
  /** Kept by the page, in its address for a link that is sent. Goes with `onView`. */
  view?: DrawnView;
  onView?: (view: DrawnView) => void;
  /** The level of the question as a heading. */ level?: 2 | 3;
}
const SIDES = ["drawing", "table"] as const;
/** The drawing first, and its table one press behind, always at the same place: at the end of the line that asks. For a tab or a section that answers one question. */
export function DrawnFirst({ question, drawing, table, name, view, onView, level = 2 }: DrawnFirstProps) {
  const t = useWords(DRAWN),
    id = useId(),
    H = `h${level}` as "h2",
    [kept, keep] = useStored<DrawnView>(name && `drawn.${name}`, "drawing"),
    // What is kept may come from another version.
    now = (view ?? kept) === "table" ? "table" : "drawing",
    [opened, setOpened] = useState({ name, drawing: now === "drawing", table: now === "table" });
  // Made once it is asked for, then only hidden: where it was scrolled to and what was typed in it stay.
  // Another name is another tab in the same place of the page: it begins anew.
  if (opened.name !== name) setOpened({ name, drawing: now === "drawing", table: now === "table" });
  else if (!opened[now]) setOpened({ ...opened, [now]: true });
  const inside = { drawing, table };
  return (
    <section className="hd-drawn" aria-labelledby={id}>
      <header>
        <H id={id}>{question}</H>
        <Segmented
          label={t.show}
          value={now}
          onChange={(v) => {
            if (v === now) return;
            if (view === undefined) keep(v as DrawnView);
            onView?.(v as DrawnView);
          }}
          options={[
            { value: "drawing", label: t.drawing, icon: <ChartColumn aria-hidden /> },
            { value: "table", label: t.table, icon: <Table2 aria-hidden /> },
          ]}
        />
      </header>
      {SIDES.map(
        (side) =>
          opened[side] && (
            <Side.Provider key={`${side} ${name}`} value={IN[side][side === now ? "seen" : "hidden"]}>
              <div className="hd-drawn-side" data-side={side} hidden={side !== now}>
                {inside[side]}
              </div>
            </Side.Provider>
          ),
      )}
    </section>
  );
}
/** The table side is the table of the drawing alone: a chart under one of its rows keeps its own. */
const IN = {
  drawing: { seen: { inside: true, seen: true }, hidden: { inside: true, seen: false } },
  table: { seen: { inside: false, seen: true }, hidden: { inside: false, seen: false } },
};
