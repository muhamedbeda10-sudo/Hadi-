import { fireEvent, render, screen, within } from "@testing-library/react";
import { type ReactElement, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as H from "../src";

const show = (what: ReactElement, more: Partial<H.HadiConfig> = {}) =>
  render(
    <H.HadiProvider theme="light" {...more}>
      {what}
    </H.HadiProvider>,
  );
beforeEach(() => localStorage.clear());

describe("a table on the page of each of many records", () => {
  const ROWS: Record<string, string[]> = { A: ["Steel", "Copper", "Steel"], B: ["Oil", "Steel", "Paper"] };
  const Lines = ({ apart, state }: { apart?: boolean; state?: Partial<H.TableState> }) => {
    const [of, setOf] = useState("A");
    return (
      <>
        <button type="button" onClick={() => setOf(of === "A" ? "B" : "A")}>
          Next record
        </button>
        <H.DataTable
          name="lines"
          label="Lines"
          record={apart ? of : undefined}
          pageSize={state ? 2 : undefined}
          rows={ROWS[of]!.map((kind, i) => ({ id: `${of}${i}`, kind }))}
          rowKey={(r) => r.id}
          columns={[
            { id: "id", header: "Id", value: (r) => r.id },
            { id: "kind", header: "Kind", value: (r) => r.kind },
          ]}
        />
      </>
    );
  };
  const rows = () => document.querySelectorAll("tbody tr[data-row]").length,
    kept = () => JSON.parse(localStorage.getItem("hadi.table.lines") ?? "null") as H.TableState,
    next = () => fireEvent.click(screen.getByRole("button", { name: "Next record" }));
  const only = (kind: string) => {
    fireEvent.click(
      within(screen.getByRole("columnheader", { name: /Kind/ }))
        .getAllByRole("button")
        .at(-1)!,
    );
    fireEvent.click(screen.getByRole("checkbox", { name: new RegExp(kind) }));
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
  };
  const byKind = () =>
    fireEvent.click(within(screen.getByRole("columnheader", { name: /Kind/ })).getAllByRole("button")[0]!);

  it("begins without the filter of the one before, and keeps the order", () => {
    const { unmount } = show(<Lines apart />);
    byKind();
    only("Steel");
    expect(rows()).toBe(2);
    next();
    expect(rows()).toBe(3);
    expect(screen.getByRole("columnheader", { name: /Kind/ })).toHaveAttribute("aria-sort", "ascending");
    expect(kept()).toMatchObject({ sort: [{ id: "kind", desc: false }], filters: {}, page: 1 });
    // Back at the first: that is a new look at it too.
    next();
    expect(rows()).toBe(3);
    only("Steel");
    unmount();
    show(<Lines apart />);
    expect(rows()).toBe(3);
  });
  it("begins on its first page", () => {
    show(<Lines apart state={{}} />);
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(rows()).toBe(1);
    next();
    expect(rows()).toBe(2);
  });
  it("tells an application that fetches the rows itself", () => {
    const heard = vi.fn();
    const Server = ({ of }: { of: string }) => (
      <H.HadiProvider theme="light">
        <H.DataTable
          label="Lines"
          record={of}
          server={{ total: 40, pageSize: 2, choices: { kind: ["Steel", "Oil"] } }}
          onState={heard}
          rows={ROWS[of]!.map((kind, i) => ({ id: `${of}${i}`, kind }))}
          rowKey={(r) => r.id}
          columns={[{ id: "kind", header: "Kind", value: (r) => r.kind }]}
        />
      </H.HadiProvider>
    );
    const { rerender } = render(<Server of="A" />);
    expect(heard).not.toHaveBeenCalled();
    only("Steel");
    expect(heard).toHaveBeenLastCalledWith(expect.objectContaining({ filters: { kind: ["Steel"] } }));
    heard.mockClear();
    rerender(<Server of="B" />);
    expect(heard).toHaveBeenCalledTimes(1);
    expect(heard).toHaveBeenLastCalledWith(expect.objectContaining({ filters: {}, page: 1 }));
    rerender(<Server of="B" />);
    expect(heard).toHaveBeenCalledTimes(1);
  });
  it("keeps the filter as before where no record is named", () => {
    show(<Lines />);
    only("Steel");
    next();
    expect(rows()).toBe(1);
    expect(kept().filters).toEqual({ kind: ["Steel"] });
  });
});

describe("work that went on by itself", () => {
  const job = (state: "running" | "done" | "failed" | "stopped") => {
    const { unmount } = show(<H.Job title="Import" state={state} result={<a href="#rows">The rows that failed</a>} />);
    const there = screen.queryByRole("link", { name: "The rows that failed" }) !== null;
    unmount();
    return there;
  };
  it("shows what it left however it ended, and nothing while it runs", () => {
    expect([job("running"), job("done"), job("failed"), job("stopped")]).toEqual([false, true, true, true]);
  });
});

describe("a day of data that is not there", () => {
  it("is said, in the colour of a warning, and still leads to where the data comes in", () => {
    const { container } = show(
      <H.DataStamp date={null} href="#data">
        Orders
      </H.DataStamp>,
    );
    expect(screen.getByRole("link", { name: /^No data yet/ })).toBeInTheDocument();
    expect(container.querySelector(".hd-stamp")).toHaveAttribute("data-tone", "warning");
  });
  it("is said in Arabic", () => {
    show(<H.DataStamp date={null} />, { locale: "ar" });
    expect(screen.getByText("لا بيانات بعد")).toBeInTheDocument();
  });
});

describe("a task that is due on no day", () => {
  it("stands without one", () => {
    show(<H.Notifications notes={[]} tasks={[{ id: "1", title: "Count the tanks" }]} />);
    fireEvent.click(screen.getByRole("button", { name: "Notifications: 1" }));
    const task = screen.getByText("Count the tanks").closest("li")!;
    expect(task.querySelector("time")).toBeNull();
  });
});

describe("papers over the whole window", () => {
  const papers = ["a", "b", "c"].map((id) => ({
    id,
    name: `${id}.png`,
    url: `${id}.png`,
    ...(id === "b" && { warning: "A newer one has taken its place" }),
  }));
  const Papers = () => {
    const [at, setAt] = useState("a");
    return <H.Viewer papers={papers} at={at} onAt={setAt} onClose={() => {}} />;
  };
  const now = () => screen.getByRole("dialog").querySelector("h2")!.textContent,
    press = (key: string, more = {}, on: Element = screen.getByRole("dialog")) =>
      fireEvent.keyDown(on, { key, ...more });
  it("turns with the arrows, and stops at both ends", () => {
    show(<Papers />);
    press("ArrowLeft");
    expect(now()).toBe("a.png");
    press("ArrowRight");
    press("ArrowRight");
    press("ArrowRight");
    expect(now()).toBe("c.png");
    press("ArrowLeft", { altKey: true });
    expect(now()).toBe("c.png");
  });
  it("turns also once a button that was pressed to its end has left the focus to nobody", () => {
    show(<Papers />);
    press("ArrowRight");
    press("ArrowLeft", {}, document.body);
    expect(now()).toBe("a.png");
    press("ArrowRight", {}, document.body);
    expect(now()).toBe("b.png");
  });
  it("hears nothing while no paper is open, or while another window lies over it", () => {
    const at = vi.fn();
    const Closed = ({ id, over }: { id: string; over?: boolean }) => (
      <H.HadiProvider theme="light">
        <H.Viewer papers={papers} at={id} onAt={at} onClose={() => {}} />
        <H.Dialog open={!!over} onClose={() => {}} title="Sure?">
          Text
        </H.Dialog>
      </H.HadiProvider>
    );
    const { rerender } = render(<Closed id="" />);
    press("ArrowRight", {}, document.body);
    expect(at).not.toHaveBeenCalled();
    rerender(<Closed id="a" />);
    press("ArrowRight", {}, document.body);
    expect(at).toHaveBeenCalledTimes(1);
    rerender(<Closed id="a" over />);
    press("ArrowRight", {}, document.body);
    expect(at).toHaveBeenCalledTimes(1);
  });
  it("turns the other way in Arabic", () => {
    show(<Papers />, { locale: "ar" });
    press("ArrowLeft");
    expect(now()).toBe("b.png");
  });
  it("leaves the arrows to a picture larger than the window", () => {
    show(<Papers />);
    const box = screen.getByRole("region", { name: "a.png" });
    press("ArrowRight", {}, box);
    expect(now()).toBe("b.png");
    const large = screen.getByRole("region", { name: "b.png" });
    vi.spyOn(large, "scrollWidth", "get").mockReturnValue(900);
    vi.spyOn(large, "clientWidth", "get").mockReturnValue(300);
    press("ArrowRight", {}, large);
    expect(now()).toBe("b.png");
  });
  it("says over one what to know first, and over no other", () => {
    show(<Papers />);
    expect(screen.queryByText("A newer one has taken its place")).toBeNull();
    press("ArrowRight");
    expect(screen.getByText("A newer one has taken its place")).toBeInTheDocument();
  });
});

describe("the corner of the frame", () => {
  const frame = (page: ReactElement) =>
    show(
      <H.AppShell
        brand="App"
        nav="side"
        top="corner"
        title="Orders"
        items={[]}
        start={<b>Today</b>}
        onSearch={() => {}}
      >
        {page}
      </H.AppShell>,
    ).container.querySelector(".hd-corner")!;
  it("has a ground on a page without a first line of its own, and none beside one", () => {
    expect(frame(<p>An old page</p>)).toHaveAttribute("data-alone");
    expect(frame(<H.PageBar label="Orders" views={<b>All</b>} />)).not.toHaveAttribute("data-alone");
  });
});

describe("a choice of a few", () => {
  afterEach(() => vi.restoreAllMocks());
  const at = (left: number, right: number) => ({ left, right, top: 0, bottom: 40, width: right - left }) as DOMRect;
  const draw = (last: number) => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      return this.textContent === "Late" && this.role === "radio" ? at(200, last) : at(0, 300);
    });
    show(
      <H.Segmented
        label="Which"
        value="all"
        onChange={() => {}}
        options={[
          { value: "all", label: "All" },
          { value: "late", label: "Late" },
        ]}
      />,
    );
    return screen.getByRole("radiogroup");
  };
  it("takes a second line only when one of them would be cut", () => {
    expect(draw(300)).not.toHaveAttribute("data-lines");
  });
  it("shows the last one whole on a narrow screen", () => {
    expect(draw(420)).toHaveAttribute("data-lines");
  });
});
