import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import * as H from "../src";
import { bestOf } from "../src/core/best";

interface Row {
  id: string;
  group: string;
  used: number | null;
}
const of = (...rows: [string, number | null][]): Row[] =>
  rows.map(([group, used], i) => ({ id: `R${i}`, group, used }));
const names = (set: ReadonlySet<Row>) => [...set].map((r) => r.id).sort();

describe("the best of its group", () => {
  const used = (r: Row) => r.used,
    group = (r: Row) => r.group;
  it("is the largest or the smallest, as the column says", () => {
    const rows = of(["a", 3], ["a", 9], ["a", 5]);
    expect(names(bestOf(rows, used, "more"))).toEqual(["R1"]);
    expect(names(bestOf(rows, used, "less"))).toEqual(["R0"]);
  });
  it("is found in each group", () => {
    expect(names(bestOf(of(["a", 3], ["b", 9], ["a", 5], ["b", 10]), used, "more", group))).toEqual(["R2", "R3"]);
  });
  it("is every one of those that are equal, and none where all are", () => {
    expect(names(bestOf(of(["a", 7], ["a", 7], ["a", 5]), used, "more"))).toEqual(["R0", "R1"]);
    expect(names(bestOf(of(["a", 7], ["a", 7]), used, "more"))).toEqual([]);
  });
  it("is not named where one row alone has a figure, and an unknown one is no 0", () => {
    expect(names(bestOf(of(["a", 7]), used, "more"))).toEqual([]);
    expect(names(bestOf(of(["a", 7], ["a", null], ["a", Number.NaN]), used, "less"))).toEqual([]);
    expect(names(bestOf(of(["a", 7], ["a", null], ["a", 0]), used, "less"))).toEqual(["R2"]);
  });
  it("holds for figures under 0", () => {
    expect(names(bestOf(of(["a", -7], ["a", -2]), used, "more"))).toEqual(["R1"]);
  });
});

describe("a column that marks its best", () => {
  const show = (p: Partial<H.DataTableProps<Row>>, best: H.Column<Row>["best"], more: Partial<H.Column<Row>> = {}) =>
    render(
      <H.HadiProvider theme="light">
        <H.DataTable
          label="Trials"
          rows={of(["a", 3], ["a", 9], ["b", 5], ["b", 4], ["c", 6])}
          rowKey={(r) => r.id}
          columns={[
            { id: "id", header: "Trial", value: (r) => r.id },
            { id: "used", header: "Use", value: (r) => r.used, kind: "number", best, ...more },
          ]}
          {...p}
        />
      </H.HadiProvider>,
    );
  const marked = () =>
    screen
      .getAllByRole("row")
      .filter((r) => r.querySelector("td .hd-best"))
      .map((r) => r.querySelector("th")!.textContent);
  const foot = () => document.querySelector(".hd-table-foot .hd-best")?.textContent;
  it("says it in words too, and at the foot", () => {
    show({}, "more");
    expect(marked()).toEqual(["R1"]);
    expect(within(screen.getByText("R1").closest("tr")!).getByText(/Best/)).toBeTruthy();
    expect(foot()).toBe("Best");
  });
  it("marks one in each group, and none in a group of one", () => {
    show({ groupBy: { key: (r) => r.group } }, "more");
    expect(marked()).toEqual(["R1", "R2"]);
    expect(foot()).toBe("Best of its group");
  });
  it("names no other as the best while a filter hides it", () => {
    show({ state: { ...H.emptyState, filters: { id: ["R0", "R2"] } }, onState: () => {} }, "more");
    expect(marked()).toEqual([]);
    expect(foot()).toBeUndefined();
  });
  it("leaves out a row the column says nothing about", () => {
    show({}, "more", { applies: (r) => r.used !== 9 });
    expect(marked()).toEqual(["R4"]);
  });
  it("does not explain a sign that is not there", () => {
    const { unmount } = show({}, "more", { hidden: true });
    expect(foot()).toBeUndefined();
    unmount();
    const asked = vi.fn(() => true);
    show({}, asked, { applies: () => false });
    expect(marked()).toEqual([]);
    expect(foot()).toBeUndefined();
    expect(asked).not.toHaveBeenCalled();
  });
  it("leaves it to the application with a server, which has the other pages", () => {
    const server = { total: 90, pageSize: 5 };
    const { unmount } = show({ server }, "more");
    expect(marked()).toEqual([]);
    unmount();
    show({ server }, (r) => r.id === "R3");
    expect(marked()).toEqual(["R3"]);
    expect(foot()).toBe("Best");
  });
});
