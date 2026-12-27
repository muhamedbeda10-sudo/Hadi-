import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ReactElement, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { HadiProvider, Wizard } from "../src";
import * as M from "../src/modules/materials";
import * as N from "../src/modules/nesting";
import * as P from "../src/modules/procurement";
import * as Pr from "../src/modules/production";
import * as Q from "../src/modules/quality";
import * as S from "../src/modules/scheduling";
import { ApprovalPage } from "../src/templates";

const show = (ui: ReactElement, locale = "en") => render(<HadiProvider locale={locale}>{ui}</HadiProvider>);
const mat = (code: string, ...v: (number | null | [number])[]): M.PlannedMaterial => ({
  code,
  name: code,
  unit: "kg",
  available: 0,
  balances: v.map((x) => (Array.isArray(x) ? { value: x[0], unconfirmed: true } : { value: x })),
});
describe("where the work stopped", () => {
  const stages = (...done: number[]) => done.map((n, i) => ({ name: ["Cut", "Weld", "Blast", "Paint"][i]!, done: n }));
  it("is the first stage that lacks some, with what is left there and not at the end", () => {
    expect(Pr.stoppedAt(30, stages(30, 30, 22, 12))).toEqual({ at: 3, name: "Blast", left: 8 });
    expect(Pr.stoppedAt(30, stages(0, 0, 0, 0))).toEqual({ at: 1, name: "Cut", left: 30 });
    // One piece short is short.
    expect(Pr.stoppedAt(30, stages(30, 30, 30, 29))).toEqual({ at: 4, name: "Paint", left: 1 });
    // A stage before it that lacks some comes first, also where a later one was written down already.
    expect(Pr.stoppedAt(10, stages(10, 4, 10, 0))).toEqual({ at: 2, name: "Weld", left: 6 });
    expect(Pr.stoppedAt(30, stages(30, 30, 30, 31))).toBeNull();
  });
  it("says it in one cell and shows every stage on a press", async () => {
    show(<Pr.StageStop name="WO-1, Cover" quantity={30} stages={stages(30, 30, 22, 12)} />);
    await userEvent.click(screen.getByRole("button", { name: "Blast 8 left" }));
    const panel = screen.getByRole("dialog", { name: "WO-1, Cover" });
    expect(panel).toHaveTextContent("Cut30 of 30Weld30 of 30Blast22 of 308 leftPaint12 of 3018 left");
    expect(panel.querySelector("[data-at]")).toHaveTextContent("Blast");
  });
  it("finished is a word, no stages is a dash, and the application's own place wins", () => {
    show(
      <>
        <Pr.StageStop name="a" quantity={5} stages={stages(5, 5)} />
        <p data-testid="none">
          <Pr.StageStop name="b" quantity={5} stages={[]} />
          <Pr.StageStop name="d" quantity={0} stages={stages(0, 0)} />
        </p>
        <Pr.StageStop name="c" quantity={5} stages={stages(5, 1)} stopped={{ name: "Gate", left: 2 }} />
      </>,
    );
    expect(screen.getByRole("button", { name: "Finished" })).toBeInTheDocument();
    expect(screen.getByTestId("none")).toHaveTextContent("——");
    expect(screen.getByRole("button", { name: "Gate 2 left" })).toBeInTheDocument();
  });
  it("a bar for each part: not begun, not known and not there stay apart, and only the named one holds the order", async () => {
    const part = (short: string, done?: number | null, applies?: boolean) => ({
      name: `Part ${short}`,
      short,
      done,
      applies,
    });
    const all = [
      part("A", 40),
      part("B", 39),
      part("C", 0),
      part("D", null),
      part("E", 5, false),
      part("F", 44),
      part("G", 1),
    ];
    const { container } = show(<Pr.PartBars name="WO-1" quantity={40} parts={all} heldAt="Part B" />);
    const cell = screen.getByRole("button", {
      name: "WO-1: Part A 40 of 40, Part B 39 of 40 (1 left) (holds the order), Part C 0 of 40 (40 left), Part D not known, Part E not in this order, Part F 44 of 40 (4 over), Part G 1 of 40 (39 left)",
    });
    const bars = [...cell.querySelectorAll<HTMLElement>("[data-state]")];
    expect(bars.map((b) => b.dataset.state)).toEqual(["full", "some", "zero", "unknown", "none", "over", "some"]);
    expect(bars.map((b) => "held" in b.dataset)).toEqual([false, true, false, false, false, false, false]);
    // Almost finished is not drawn full, nor begun empty.
    const high = (i: number) => bars[i]!.querySelector<HTMLElement>("i > i")!.style.blockSize;
    expect([high(0), high(1), high(5), high(6)]).toEqual(["100%", "90%", "100%", "12%"]);
    await userEvent.click(cell);
    const panel = screen.getByRole("dialog", { name: "WO-1" });
    expect(panel).toHaveTextContent("B Part B39 of 401 left, holds the order");
    expect(panel).toHaveTextContent("E Part Enot in this order");
    expect(container.querySelectorAll("[data-held]")).toHaveLength(1);
  });
  it("lays the parts of an order over its stations, and the one that holds it is said in words", async () => {
    const open = vi.fn(),
      { container } = show(
        <Pr.PartGrid
          label="Parts of WO-1"
          stations={["Cut", "Weld", "Paint"]}
          onOpen={open}
          parts={[
            { name: "Frame", quantity: 40, done: { Cut: 40, Weld: 39, Paint: 1 } },
            { name: "Lid", quantity: 40, done: { Cut: 9, Paint: null }, heldAt: "Cut" },
            // It does not pass there: no cell is red, and the words still say it.
            { name: "Pin", quantity: 40, done: { Cut: 0 }, heldAt: "Weld" },
          ]}
        />,
      ),
      cells = [...container.querySelectorAll<HTMLElement>("tbody td")];
    expect(cells.map((c) => c.dataset.state)).toEqual([
      ...["full", "some", "some"],
      ...["some", "none", "unknown"],
      ...["zero", "none", "none"],
    ]);
    const high = (i: number) => cells[i]!.querySelector("i")!.style.blockSize;
    expect([high(0), high(1), high(2)]).toEqual(["100%", "90%", "10%"]);
    expect(container.querySelectorAll("td[data-held]")).toHaveLength(1);
    expect(container.querySelector(".hd-partgrid-held")).toHaveTextContent("Lid, Cut: 31 left");
    expect(container.querySelector(".hd-partgrid-held")).toHaveTextContent("Pin, Weld");
    await userEvent.click(screen.getByRole("button", { name: "Lid" }));
    expect(open).toHaveBeenCalledWith("Lid");
  });
  it("takes figures that came as text for figures", () => {
    const text = (n: string) => n as unknown as number;
    expect(Pr.stoppedAt(text("100"), [{ name: "Cut", done: text("9") }])).toEqual({ at: 1, name: "Cut", left: 91 });
    const { container } = show(
      <Pr.PartBars name="a" quantity={text("100")} parts={[{ name: "x", short: "x", done: text("9") }]} />,
    );
    expect(container.querySelector("[aria-hidden][data-state]")).toHaveAttribute("data-state", "some");
    expect(screen.getByRole("button", { name: "a: x 9 of 100 (91 left)" })).toBeInTheDocument();
    // An empty one is no 0.
    show(<Pr.PartBars name="b" quantity={9} parts={[{ name: "x", short: "x", done: text("") }]} />);
    expect(screen.getByRole("button", { name: "b: x not known" })).toBeInTheDocument();
  });
  it("marks no part by itself, nor one the order does not have; nothing asked for is a dash unless something was made", () => {
    const { container } = show(
      <>
        <Pr.PartBars
          name="a"
          quantity={9}
          parts={[
            { name: "x", short: "x", done: 1 },
            { name: "y", short: "y", done: 9 },
          ]}
        />
        <Pr.PartBars
          name="b"
          quantity={9}
          heldAt="y"
          parts={[
            { name: "x", short: "x", done: 1 },
            { name: "y", short: "y", applies: false },
          ]}
        />
        <p data-testid="none">
          <Pr.PartBars name="c" quantity={9} parts={[]} />
          <Pr.PartBars name="d" quantity={0} parts={[{ name: "x", short: "x", done: 0 }]} />
        </p>
        <Pr.PartBars name="e" quantity={0} parts={[{ name: "x", short: "x", done: 3 }]} />
      </>,
    );
    expect(container.querySelector("[data-held]")).toBeNull();
    expect(screen.getByTestId("none")).toHaveTextContent("——");
    expect(screen.getByRole("button", { name: "e: x 3 of 0 (3 over)" })).toBeInTheDocument();
  });
  it("what is left is one figure, in the cell and in what it opens", async () => {
    show(<Pr.StageStop name="a" quantity={10} stages={stages(10, 6)} stopped={{ name: "Weld", left: 2 }} />);
    await userEvent.click(screen.getByRole("button", { name: "Weld 2 left" }));
    expect(screen.getByRole("dialog", { name: "a" })).toHaveTextContent("Cut10 of 10Weld6 of 102 left");
    show(<Pr.StageStop name="b" quantity={10} stages={stages(10, 6)} stopped={null} />);
    await userEvent.click(screen.getByRole("button", { name: "Finished", hidden: true }));
    expect(screen.getByRole("dialog", { name: "b" })).not.toHaveTextContent("left");
  });
});
describe("materials", () => {
  it("below zero is short even when supply is not confirmed; unknown is not zero", () => {
    expect(M.balanceState({ value: -1, unconfirmed: true })).toBe("short");
    expect(M.balanceState({ value: 0 })).toBe("fine");
    expect(M.balanceState({ value: 0, unconfirmed: true })).toBe("unconfirmed");
    expect(M.balanceState({ value: null })).toBe("unknown");
    expect(M.balanceState(undefined)).toBe("unknown");
  });
  it("the first short month leads, not the largest shortage", () => {
    show(
      <M.AvailabilityMatrix
        periods={["Jan", "Feb"]}
        materials={[
          mat("fine", 5, 5),
          mat("later-but-large", 5, -9000),
          mat("unknown", null, null),
          mat("soon", -1, -1),
          mat("ask", [3], 3),
        ]}
      />,
    );
    expect(screen.getAllByRole("rowheader").map((c) => c.textContent!.replace(/(.+?)\1.*/, "$1"))).toEqual([
      "soon",
      "later-but-large",
      "ask",
      "unknown",
      "fine",
    ]);
  });
  it("what is left after all supply is short", () => {
    show(
      <M.AllocationList
        label="x"
        unit="kg"
        lines={[{ order: "WO-1", need: 80, start: "2027-01-08", stock: 25, incoming: 35, unconfirmed: 10 }]}
      />,
    );
    expect(screen.getByText("10 short")).toBeInTheDocument();
  });
});
describe("scheduling", () => {
  const tasks: S.Task[] = [
    { id: "1", resource: "a", label: "One", start: "2027-01-04", end: "2027-01-06", due: "2027-01-05" },
    { id: "2", resource: "a", label: "Two", start: "2027-01-06", end: "2027-01-08" },
    { id: "3", resource: "b", label: "Shut", start: "2027-01-04", end: "2027-01-04", locked: true },
  ];
  const res = [
    { id: "a", name: "Laser" },
    { id: "b", name: "Press" },
  ];
  it("tasks that share a day get their own lanes", () => {
    const l = S.lanes(tasks.slice(0, 2));
    expect(l.get("1")).not.toBe(l.get("2"));
    expect(S.lanes([tasks[0]!, { ...tasks[1]!, start: "2027-01-07" }]).get("2")).toBe(0);
  });
  it("keys move a task a day or a row, and the side follows the language", () => {
    const f = vi.fn();
    const { unmount } = show(
      <S.Gantt label="g" from="2027-01-01" days={14} resources={res} tasks={tasks} onMove={f} />,
    );
    fireEvent.keyDown(screen.getByRole("button", { name: /^One/ }), { key: "ArrowRight" });
    expect(f).toHaveBeenLastCalledWith({ id: "1", resource: "a", start: "2027-01-05", end: "2027-01-07" });
    fireEvent.keyDown(screen.getByRole("button", { name: /^One/ }), { key: "ArrowDown" });
    expect(f).toHaveBeenLastCalledWith(expect.objectContaining({ resource: "b" }));
    unmount();
    show(<S.Gantt label="g" from="2027-01-01" days={14} resources={res} tasks={tasks} onMove={f} />, "ar");
    fireEvent.keyDown(screen.getByRole("button", { name: /^One/ }), { key: "ArrowLeft" });
    expect(f).toHaveBeenLastCalledWith(expect.objectContaining({ start: "2027-01-05" }));
  });
  it("a locked task does not move, and delay and overlap are said", () => {
    const f = vi.fn();
    show(<S.Gantt label="g" from="2027-01-01" days={14} resources={res} tasks={tasks} onMove={f} />);
    fireEvent.keyDown(screen.getByRole("button", { name: /^Shut/ }), { key: "ArrowRight" });
    expect(f).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: /^One.*1 days after.*overlaps/ })).toBeInTheDocument();
  });
});
describe("nesting", () => {
  const p = (id: string, x: number, y: number, w: number, h: number, points?: [number, number][]): N.NestedPart => ({
    id,
    name: id,
    x,
    y,
    width: w,
    height: h,
    points,
  });
  it("works out the share that is used, also for a triangle", () => {
    expect(N.used({ id: "s", width: 100, height: 100, parts: [p("a", 0, 0, 50, 100)] })).toBe(0.5);
    expect(
      N.used({
        id: "s",
        width: 100,
        height: 100,
        parts: [
          p("t", 0, 0, 100, 100, [
            [0, 0],
            [100, 0],
            [0, 100],
          ]),
        ],
      }),
    ).toBe(0.5);
    expect(N.used({ id: "s", width: 0, height: 0, parts: [] })).toBe(0);
  });
  it("finds parts that overlap or leave the sheet, not those that touch", () => {
    expect(
      N.faults({
        id: "s",
        width: 100,
        height: 100,
        parts: [p("a", 0, 0, 50, 50), p("b", 50, 0, 50, 50), p("c", 40, 40, 20, 20), p("d", 90, 90, 20, 5)],
      }).sort(),
    ).toEqual(["a", "b", "c", "d"].sort());
    expect(
      N.faults({ id: "s", width: 100, height: 100, parts: [p("a", 0, 0, 50, 50), p("b", 50, 0, 50, 50)] }),
    ).toEqual([]);
  });
});
describe("purchasing, production, quality", () => {
  it("what is held is not available, and no count is not zero", () => {
    expect(P.available({ code: "a", name: "", unit: "", onHand: 120, onHold: 35, reserved: 60 })).toBe(25);
    expect(P.available({ code: "a", name: "", unit: "", onHand: null })).toBeNull();
  });
  it("a share from few orders says so", () => {
    show(<P.SupplierPerformance suppliers={[{ id: "1", name: "New", onTime: 0.5, quality: 1, orders: 2 }]} />);
    expect(screen.getAllByText("few orders")).toHaveLength(2);
  });
  it("a finished order is not late", () => {
    show(
      <Pr.ProductionOrders
        today="2026-12-22"
        orders={[
          { id: "1", item: "x", quantity: 5, due: "2026-12-01", state: "done", stages: [] },
          { id: "2", item: "y", quantity: 5, due: "2026-12-20", state: "running", stages: [] },
        ]}
      />,
    );
    expect(screen.getAllByText(/days late/)).toHaveLength(1);
  });
  it("the limit itself is inside, and not measured is not a pass", () => {
    const m = { unit: "mm", nominal: 5, min: 4, max: 6 };
    show(
      <Q.InspectionResults
        measurements={[
          { id: "1", name: "a", ...m, value: 6 },
          { id: "2", name: "b", ...m, value: 6.01 },
          { id: "3", name: "c", ...m, value: null },
        ]}
      />,
    );
    expect(screen.getAllByText("Inside")).toHaveLength(1);
    expect(screen.getAllByText("Outside")).toHaveLength(1);
    expect(screen.getAllByText("Not measured")).toHaveLength(1);
  });
});
it("a refusal needs a reason, an approval does not", async () => {
  const f = vi.fn();
  show(
    <ApprovalPage
      title="Q"
      queue={[{ id: "R1" }]}
      line={(r) => r.id}
      detail={() => "d"}
      empty="none"
      onDecide={f}
      words={{ approve: "Yes", refuse: "No", reason: "Reason", needReason: "Say why" }}
    />,
  );
  await userEvent.click(screen.getByRole("button", { name: "No" }));
  expect(f).not.toHaveBeenCalled();
  expect(screen.getByText("Say why")).toBeInTheDocument();
  await userEvent.type(screen.getByLabelText("Reason"), "late");
  await userEvent.click(screen.getByRole("button", { name: "No" }));
  expect(f).toHaveBeenCalledWith({ id: "R1" }, false, "late");
});
it("a double press approves the request that was open, and not the next one unread", () => {
  const f = vi.fn();
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "setTimeout", "performance"] });
  function Queue() {
    const [queue, set] = useState(["R1", "R2", "R3"].map((id) => ({ id })));
    return (
      <ApprovalPage
        title="Q"
        queue={queue}
        line={(r) => r.id}
        detail={() => "d"}
        empty="none"
        onDecide={(r) => {
          f(r.id);
          set((q) => q.filter((x) => x !== r));
        }}
        words={{ approve: "Yes", refuse: "No", reason: "Reason", needReason: "Say why" }}
      />
    );
  }
  show(<Queue />);
  const press = (detail: number, at: number) => {
    const click = new MouseEvent("click", { bubbles: true, cancelable: true, detail });
    Object.defineProperty(click, "timeStamp", { value: at });
    fireEvent(screen.getByRole("button", { name: "Yes" }), click);
  };
  press(1, 1000);
  vi.advanceTimersByTime(20);
  press(2, 1150);
  expect(f.mock.calls).toEqual([["R1"]]);
  // A slow double press, and a phone that counts every tap as a first one.
  press(2, 1600);
  press(1, 1200);
  expect(f).toHaveBeenCalledTimes(1);
  press(1, 1700);
  expect(f.mock.calls).toEqual([["R1"], ["R2"]]);
  vi.useRealTimers();
});
it("does not come back to a request that was answered while a slow server still lists it", () => {
  const f = vi.fn();
  show(
    <ApprovalPage
      title="Q"
      queue={[{ id: "R1" }, { id: "R2" }]}
      line={(r) => r.id}
      detail={() => "d"}
      empty="none"
      onDecide={(r) => f(r.id)}
      words={{ approve: "Yes", refuse: "No", reason: "Reason", needReason: "Say why" }}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Yes" }));
  fireEvent.click(screen.getByRole("button", { name: "Yes" }));
  expect(f.mock.calls).toEqual([["R1"], ["R2"]]);
  expect(screen.queryByRole("button", { name: "Yes" })).toBeNull();
  // Sent back by the server: the person opens it.
  fireEvent.click(screen.getByRole("button", { name: "R1" }));
  fireEvent.click(screen.getByRole("button", { name: "Yes" }));
  expect(f).toHaveBeenCalledTimes(3);
});
it("does not take a press on a request that a busy page had not drawn yet", () => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "setTimeout", "performance"] });
  const f = vi.fn();
  show(
    <ApprovalPage
      title="Q"
      queue={[{ id: "R1" }, { id: "R2" }]}
      line={(r) => r.id}
      detail={() => "d"}
      empty="none"
      onDecide={(r) => f(r.id)}
      words={{ approve: "Yes", refuse: "No", reason: "Reason", needReason: "Say why" }}
    />,
  );
  const press = (at: number) => {
    const click = new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 });
    Object.defineProperty(click, "timeStamp", { value: at });
    fireEvent(screen.getByRole("button", { name: "Yes" }), click);
  };
  vi.advanceTimersByTime(1000);
  const began = performance.now();
  press(began);
  press(began + 600);
  // The page was busy for that long, and draws only now.
  vi.advanceTimersByTime(900);
  press(began + 5);
  expect(f.mock.calls).toEqual([["R1"]]);
  press(began + 950);
  expect(f.mock.calls).toEqual([["R1"], ["R2"]]);
  vi.useRealTimers();
});
it("a double press on Next does not finish a wizard whose last step nobody read", () => {
  const finish = vi.fn();
  function Import() {
    const [at, setAt] = useState(0);
    return (
      <Wizard
        label="Import"
        at={at}
        onStep={setAt}
        onFinish={finish}
        finishLabel="Import 212 rows"
        steps={["Columns", "Check"].map((id) => ({ id, label: id, body: id }))}
      />
    );
  }
  show(<Import />);
  fireEvent.click(screen.getByRole("button", { name: "Next" }), { detail: 1 });
  fireEvent.click(screen.getByRole("button", { name: "Import 212 rows" }), { detail: 2 });
  expect(finish).not.toHaveBeenCalled();
  // From the keyboard it is always meant.
  fireEvent.click(screen.getByRole("button", { name: "Import 212 rows" }));
  expect(finish).toHaveBeenCalledTimes(1);
});
describe("shifts", () => {
  const shifts: Pr.Shift[] = [{ id: "1", name: "Day", planned: 10, made: 5, good: 5, stopMinutes: 0, people: 3 }];
  const foot = () => document.querySelector("tfoot")?.textContent;
  it("a page of shifts from a server has no totals of its own, the share of the plan included", () => {
    const { unmount } = show(<Pr.ShiftPerformance shifts={shifts} />);
    expect(foot()).toContain("50%");
    unmount();
    show(<Pr.ShiftPerformance shifts={shifts} server={{ total: 90, pageSize: 1 }} />);
    expect(foot()).toBeUndefined();
  });
});
