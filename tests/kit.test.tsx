import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type FormEvent, type ReactElement, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as H from "../src";
import { clampZoom, nextZoom } from "../src/core/zoom";

const show = (ui: ReactElement, p: Partial<H.HadiConfig> = {}) =>
  render(
    <H.HadiProvider theme="light" {...p}>
      <H.ToastProvider>{ui}</H.ToastProvider>
    </H.HadiProvider>,
  );
beforeEach(() => localStorage.clear());

describe("larger and smaller", () => {
  it("stops at the usual sizes and never outside its range", () => {
    expect(nextZoom(1, 1, 0.5, 2)).toBe(1.1);
    expect(nextZoom(1, -1, 0.5, 2)).toBe(0.9);
    expect(nextZoom(1.03, -1, 0.5, 2)).toBe(1);
    expect(nextZoom(2, 1, 0.5, 2)).toBe(2);
    expect(clampZoom(Number.NaN, 0.5, 2)).toBe(1);
    expect(clampZoom(9, 0.5, 2)).toBe(2);
  });
  const table = (
    <H.DataTable
      label="Orders"
      name="orders"
      rows={[{ id: "a" }]}
      rowKey={(r) => r.id}
      columns={[{ id: "id", header: "Order", value: (r) => r.id }]}
    />
  );
  it("a table keeps its size under its name", async () => {
    const u = userEvent.setup();
    const { unmount } = show(table);
    await u.click(screen.getByRole("button", { name: "Larger" }));
    expect(screen.getByRole("button", { name: /110%/ })).toBeInTheDocument();
    unmount();
    show(table);
    expect(screen.getByRole("button", { name: /110%/ })).toBeInTheDocument();
  });
});

describe("the frame", () => {
  it("starts narrow, and shows the search, the notifications and the assistant on top", () => {
    show(
      <H.AppShell
        brand="Plant"
        title="Today"
        items={[{ href: "#a", label: "Orders", icon: <i /> }]}
        onSearch={() => {}}
        assistant={<H.AssistantButton open={false} onOpen={() => {}} />}
      >
        x
      </H.AppShell>,
    );
    const bar = screen.getByRole("region", { name: "Top bar" });
    expect(within(bar).getByText(/Search/)).toBeInTheDocument();
    expect(within(bar).getByRole("button", { name: "Assistant" })).toHaveAttribute("aria-expanded", "false");
    expect(document.querySelector(".hd-side")).toHaveAttribute("data-narrow");
  });
  it("widens by its button and keeps that, unless it is always narrow", async () => {
    const u = userEvent.setup(),
      frame = (menu?: H.AppShellProps["menu"]) => (
        <H.AppShell
          brand="Plant"
          title="Today"
          menu={menu}
          items={[
            { href: "#a", label: "Orders", icon: <i /> },
            { href: "#b", label: "Order readiness", short: "Ready", icon: <i /> },
          ]}
        >
          x
        </H.AppShell>
      ),
      side = () => document.querySelector(".hd-side")!,
      first = show(frame());
    await u.click(screen.getByRole("button", { name: "Make the menu wide" }));
    expect(side()).not.toHaveAttribute("data-narrow");
    expect(localStorage.getItem("hadi.menu.narrow")).toBe("false");
    first.unmount();

    // Somebody widened it before: the choice is not read, and stays for whoever takes the button back.
    const read = vi.spyOn(Storage.prototype, "getItem"),
      second = show(frame("always-narrow"));
    expect(side()).toHaveAttribute("data-narrow");
    expect(within(side() as HTMLElement).queryByRole("button")).toBeNull();
    expect(read.mock.calls.flat()).not.toContain("hadi.menu.narrow");
    read.mockRestore();
    expect(localStorage.getItem("hadi.menu.narrow")).toBe("false");
    expect(screen.getByRole("link", { name: "Orders" })).toBeInTheDocument();
    await u.tab();
    await u.tab();
    await u.tab();
    expect(screen.getByRole("link", { name: "Ready" })).toHaveFocus();
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Order readiness");
    second.unmount();

    show(frame());
    expect(side()).not.toHaveAttribute("data-narrow");
  });
  it("with the pages on top shows the day and the pages in the one bar", () => {
    show(
      <H.AppShell
        brand="Plant"
        title="Today"
        nav="top"
        items={[{ href: "#a", label: "Orders", icon: <i /> }]}
        start={<span>Day shift</span>}
      >
        x
      </H.AppShell>,
    );
    const bar = document.querySelector<HTMLElement>(".hd-topbar")!;
    expect(within(bar).getByText("Day shift")).toBeInTheDocument();
    expect(within(bar).getByRole("link", { name: "Orders" })).toBeInTheDocument();
    expect(document.querySelector(".hd-side")).toBeNull();
  });
});

describe("the assistant", () => {
  it("words of a model are never run as HTML, and a dangerous link stays words", () => {
    const { container } = show(
      <H.RichText
        text={'<img src=x onerror="alert(1)"> **late** [here](javascript:alert(1)) [open](https://a.test/)'}
      />,
    );
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("b, strong")).toHaveTextContent("late");
    const links = [...container.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    expect(links).toEqual(["https://a.test/"]);
  });
  it("a numbered list keeps its numbers", () => {
    const { container } = show(<H.RichText text={"1. Stop\n\n2. Call\n- quality\n3. Start again"} />);
    const lists = [...container.querySelectorAll("ol")];
    expect(lists.map((l) => [l.start, l.children.length])).toEqual([
      [1, 2],
      [3, 1],
    ]);
  });
  it("a proposal acts only on a press, and not when it is old", async () => {
    const u = userEvent.setup(),
      apply = vi.fn();
    const p = (state: "waiting" | "old") => (
      <H.HadiProvider theme="light">
        <H.Proposal
          title="Move WO-1 to Line B"
          state={state}
          applyLabel="Move the order"
          onApply={apply}
          onDiscard={() => {}}
        />
      </H.HadiProvider>
    );
    const { rerender } = render(p("waiting"));
    expect(apply).not.toHaveBeenCalled();
    await u.click(screen.getByRole("button", { name: "Move the order" }));
    expect(apply).toHaveBeenCalledOnce();
    rerender(p("old"));
    expect(screen.queryByRole("button", { name: "Move the order" })).toBeNull();
  });
});

describe("entry", () => {
  it("a scan empties the box and hands the code over once", async () => {
    const u = userEvent.setup(),
      scan = vi.fn();
    show(<H.ScanInput label="Label" onScan={scan} />);
    const box = screen.getByRole("textbox", { name: "Label" });
    await u.type(box, " AB-12 {Enter}");
    expect(scan.mock.calls).toEqual([["AB-12"]]);
    expect(box).toHaveValue("");
    await u.type(box, "{Enter}");
    expect(scan).toHaveBeenCalledOnce();
  });
  it("what is read while the last code is being kept stands in line, and none is lost", async () => {
    const u = userEvent.setup(),
      scan = vi.fn();
    const at = (busy: boolean) => (
      <H.HadiProvider theme="light">
        <H.ScanInput label="Label" onScan={scan} busy={busy} />
      </H.HadiProvider>
    );
    const { rerender } = render(at(true));
    await u.type(screen.getByRole("textbox"), "A-101{Enter}A-102{Enter}");
    expect(scan).not.toHaveBeenCalled();
    expect(screen.getByText("2 more waiting")).toBeInTheDocument();
    rerender(at(false));
    expect(scan.mock.calls).toEqual([["A-101"], ["A-102"]]);
  });
  it("a cell that was kept does not take the focus from the next one", async () => {
    const u = userEvent.setup();
    let kept = () => {};
    const second = vi.fn();
    show(
      <>
        <H.EditCell label="First" value={5} kind="number" onSave={() => new Promise<void>((ok) => (kept = ok))} />
        <H.EditCell label="Second" value={6} kind="number" onSave={second} />
      </>,
    );
    await u.click(screen.getByRole("button", { name: /First/ }));
    await u.clear(screen.getByRole("textbox"));
    await u.keyboard("75{Enter}{Escape}");
    expect(screen.getByRole("textbox", { name: "First" })).toHaveValue("75");
    await u.click(screen.getByRole("button", { name: /Second/ }));
    const next = screen.getByRole("textbox", { name: "Second" });
    await u.clear(next);
    await u.type(next, "1");
    await act(async () => {
      kept();
      await new Promise((ok) => setTimeout(ok, 40));
    });
    expect(next).toHaveFocus();
    expect(second).not.toHaveBeenCalled();
  });
  it("a cell keeps what was typed when it could not be kept", async () => {
    const u = userEvent.setup(),
      save = vi.fn().mockRejectedValue(new Error("No connection"));
    show(<H.EditCell label="Count, WO-1" value={5} kind="number" onSave={save} />);
    await u.click(screen.getByRole("button"));
    const box = screen.getByRole("textbox");
    await u.clear(box);
    await u.type(box, "7{Enter}");
    await waitFor(() => expect(screen.getByText(/No connection/)).toBeInTheDocument());
    expect(save).toHaveBeenCalledWith(7);
    expect(screen.getByRole("textbox")).toHaveValue("7");
  });
  describe("a cell whose value somebody else changed while it was open", () => {
    const at = (value: number, save: (v: unknown, version: number) => void, version = 1) => (
      <H.HadiProvider theme="light">
        <H.EditCell label="Count" value={value} kind="number" onSave={(v) => save(v, version)} />
      </H.HadiProvider>
    );
    it("keeps nothing when nothing was written", async () => {
      const u = userEvent.setup(),
        save = vi.fn();
      const { rerender } = render(at(10, save));
      for (const leave of [() => u.tab(), () => u.keyboard("{Enter}")]) {
        rerender(at(10, save));
        await u.click(screen.getByRole("button"));
        rerender(at(20, save, 2));
        await leave();
        expect(save).not.toHaveBeenCalled();
        expect(screen.getByRole("button")).toHaveTextContent("20");
      }
    });
    it("asks before it writes over it, and leaving the cell is no answer", async () => {
      const u = userEvent.setup(),
        save = vi.fn();
      const { rerender } = render(at(10, save));
      const write = async () => {
        await u.click(screen.getByRole("button"));
        await u.clear(screen.getByRole("textbox"));
        await u.type(screen.getByRole("textbox"), "12");
      };
      await write();
      rerender(at(20, save, 2));
      await u.keyboard("{Enter}{Enter}");
      await u.click(document.body);
      expect(save).not.toHaveBeenCalled();
      expect(screen.getByRole("alert")).toHaveTextContent("Changed to 20 while you were writing");
      expect(screen.getByRole("textbox")).toHaveValue("12");
      await u.click(screen.getByRole("button", { name: "Leave 20" }));
      expect(save).not.toHaveBeenCalled();
      expect(screen.getByRole("button")).toHaveTextContent("20");
      rerender(at(10, save, 3));
      await write();
      rerender(at(20, save, 4));
      await u.keyboard("{Enter}");
      await u.click(screen.getByRole("button", { name: "Save 12" }));
      expect(save.mock.calls).toEqual([[12, 4]]);
    });
    it("does not ask when both wrote the same, nor when only the row around it is new", async () => {
      const u = userEvent.setup(),
        save = vi.fn();
      const { rerender } = render(at(10, save));
      await u.click(screen.getByRole("button"));
      await u.clear(screen.getByRole("textbox"));
      await u.type(screen.getByRole("textbox"), "20");
      rerender(at(20, save, 2));
      await u.keyboard("{Enter}");
      expect(save).not.toHaveBeenCalled();
      await u.click(screen.getByRole("button"));
      await u.clear(screen.getByRole("textbox"));
      await u.type(screen.getByRole("textbox"), "30");
      rerender(at(20, save, 3));
      await u.keyboard("{Enter}");
      expect(save.mock.calls).toEqual([[30, 3]]);
    });
    it("does not drop the old figure when it is written again on purpose", async () => {
      const u = userEvent.setup(),
        save = vi.fn();
      const { rerender } = render(at(10, save));
      const write = async (text: string) => {
        await u.clear(screen.getByRole("textbox"));
        await u.type(screen.getByRole("textbox"), text);
      };
      await u.click(screen.getByRole("button"));
      await write("12");
      rerender(at(20, save, 2));
      await u.keyboard("{Enter}");
      await write("10");
      await u.keyboard("{Enter}");
      expect(save).not.toHaveBeenCalled();
      await u.click(screen.getByRole("button", { name: "Save 10" }));
      expect(save.mock.calls).toEqual([[10, 2]]);
    });
    it("stays in the cell when the answer could not be kept, and does not ask the same twice", async () => {
      const u = userEvent.setup(),
        save = vi.fn().mockRejectedValueOnce(new Error("No connection")).mockResolvedValue(undefined);
      const { rerender } = render(at(10, save));
      await u.click(screen.getByRole("button"));
      await u.type(screen.getByRole("textbox"), "12", { initialSelectionStart: 0, initialSelectionEnd: 2 });
      rerender(at(20, save, 2));
      await u.keyboard("{Enter}");
      await u.click(screen.getByRole("button", { name: "Save 12" }));
      await screen.findByText(/No connection/);
      expect(screen.getByRole("textbox")).toHaveFocus();
      await u.keyboard("{Enter}");
      expect(save.mock.calls).toEqual([
        [12, 2],
        [12, 2],
      ]);
    });
    it("takes the same figure in another form for the same, and takes its question back with its reason", async () => {
      const u = userEvent.setup(),
        save = vi.fn(),
        any = (value: string | number) => at(value as number, save);
      const { rerender } = render(any(10));
      await u.click(screen.getByRole("button"));
      await u.type(screen.getByRole("textbox"), "12", { initialSelectionStart: 0, initialSelectionEnd: 9 });
      rerender(any("20.00"));
      await u.keyboard("{Enter}");
      expect(screen.getByRole("alert")).toHaveTextContent("Changed to 20");
      rerender(any("10.00"));
      expect(screen.queryByRole("alert")).toBeNull();
      await u.keyboard("{Enter}");
      expect(save.mock.calls.map((c) => c[0])).toEqual([12]);
    });
    it("asks about another person's value that is the same as one saved from here before", async () => {
      const u = userEvent.setup(),
        save = vi.fn().mockResolvedValue(undefined);
      const { rerender } = render(at(10, save));
      const write = async (text: string) => {
        await u.click(await screen.findByRole("button"));
        await u.type(screen.getByRole("textbox"), text, { initialSelectionStart: 0, initialSelectionEnd: 9 });
      };
      await write("12");
      await u.keyboard("{Enter}");
      await screen.findByRole("button");
      // The 12 is never shown: somebody's 20 came first.
      rerender(at(20, save));
      await write("15");
      rerender(at(12, save));
      await u.keyboard("{Enter}");
      expect(save).toHaveBeenCalledTimes(1);
      expect(screen.getByRole("alert")).toHaveTextContent("Changed to 12");
    });
    it("saves the figure that is shown, while what was saved after it has not come back", async () => {
      for (const first of ["", "12"]) {
        const u = userEvent.setup(),
          save = vi.fn().mockResolvedValue(undefined);
        const { unmount } = render(at(10, save));
        for (const text of [first, "10"]) {
          await u.click(await screen.findByRole("button"));
          await u.clear(screen.getByRole("textbox"));
          if (text) await u.type(screen.getByRole("textbox"), text);
          await u.keyboard("{Enter}");
        }
        await screen.findByRole("button");
        expect(save.mock.calls.map((c) => c[0])).toEqual([first ? 12 : null, 10]);
        unmount();
      }
    });
    it("asks a choice the same, with the names of the choices", async () => {
      const u = userEvent.setup(),
        save = vi.fn(),
        line = (value: string) => (
          <H.HadiProvider theme="light">
            <H.EditCell
              label="Line"
              value={value}
              options={["a", "b", "c"].map((v) => ({ value: v, label: `Line ${v.toUpperCase()}` }))}
              onSave={save}
            />
          </H.HadiProvider>
        );
      const { rerender } = render(line("a"));
      await u.click(screen.getByRole("button"));
      await u.selectOptions(screen.getByRole("combobox"), "b");
      rerender(line("c"));
      await u.tab();
      expect(save).not.toHaveBeenCalled();
      expect(screen.getByRole("alert")).toHaveTextContent("Changed to Line C");
      await u.click(screen.getByRole("button", { name: "Save Line B" }));
      expect(save.mock.calls).toEqual([["b"]]);
    });
  });
  it("a cell refuses what is not a number, and Escape puts the old value back", async () => {
    const u = userEvent.setup(),
      save = vi.fn();
    show(<H.EditCell label="Count" value={5} kind="number" onSave={save} />);
    await u.click(screen.getByRole("button"));
    await u.clear(screen.getByRole("textbox"));
    await u.type(screen.getByRole("textbox"), "x{Enter}");
    expect(save).not.toHaveBeenCalled();
    expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
    await u.keyboard("{Escape}");
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.getByRole("button")).toHaveTextContent("5");
  });
  it("the pad takes the digits of an Arabic keyboard", async () => {
    const seen = vi.fn();
    const Pad = () => {
      const [v, set] = useState<number | null>(null);
      return <H.NumberPad label="Count" value={v} onChange={(n) => (set(n), seen(n))} />;
    };
    show(<Pad />);
    const pad = screen.getByRole("group", { name: "Count" });
    fireEvent.keyDown(pad, { key: "٤" });
    fireEvent.keyDown(pad, { key: "2" });
    expect(seen).toHaveBeenLastCalledWith(42);
  });
  it("a role that holds everything cannot lose anything", () => {
    show(
      <H.Permissions
        label="Permissions"
        roles={[
          { id: "a", name: "Admin", all: true },
          { id: "p", name: "Planner" },
        ]}
        groups={[{ name: "Orders", acts: [{ id: "close", name: "Close an order" }] }]}
        has={() => false}
        onChange={() => {}}
      />,
    );
    const [admin, planner] = screen.getAllByRole("checkbox");
    expect(admin).toBeChecked();
    expect(admin).toBeDisabled();
    expect(planner).not.toBeChecked();
    expect(planner).toBeEnabled();
  });
});

describe("steps and saving", () => {
  it("a step that cannot go on says why after Next, and stays", async () => {
    const u = userEvent.setup(),
      go = vi.fn();
    show(
      <H.Wizard
        label="Import"
        at={0}
        onStep={go}
        onFinish={() => {}}
        finishLabel="Import"
        steps={[
          { id: "f", label: "File", body: <p>file</p>, stop: "Choose a file first" },
          { id: "c", label: "Check", body: <p>check</p> },
        ]}
      />,
    );
    expect(screen.queryByText("Choose a file first")).toBeNull();
    await u.click(screen.getByRole("button", { name: /Next/ }));
    expect(screen.getByText("Choose a file first")).toBeInTheDocument();
    expect(go).not.toHaveBeenCalled();
  });
  it("a button of a step does not send the next one, whose submit button stands in its place", async () => {
    const u = userEvent.setup(),
      sent = vi.fn((e: FormEvent) => e.preventDefault());
    const Import = () => {
      const [at, setAt] = useState(0);
      return (
        <H.Wizard
          label="Import"
          at={at}
          onStep={setAt}
          onFinish={() => {}}
          finishLabel="Import"
          steps={[
            {
              id: "a",
              label: "A",
              body: (
                <form onSubmit={sent}>
                  <input aria-label="Note" />
                  <button type="button" onClick={() => setAt(1)}>
                    On
                  </button>
                </form>
              ),
            },
            {
              id: "b",
              label: "B",
              body: (
                <form onSubmit={sent}>
                  <input aria-label="Note" />
                  <button type="submit">Send</button>
                </form>
              ),
            },
          ]}
        />
      );
    };
    show(<Import />);
    await u.type(screen.getByRole("textbox"), "kept");
    await u.click(screen.getByRole("button", { name: "On" }));
    expect(sent).not.toHaveBeenCalled();
    // What the two steps share keeps what was typed.
    expect(screen.getByRole("textbox")).toHaveValue("kept");
    await u.click(screen.getByRole("button", { name: "Send" }));
    expect(sent).toHaveBeenCalledTimes(1);
  });
  it("a column chosen from an earlier file does not count", () => {
    show(
      <H.ColumnMatch
        label="Columns"
        fields={[{ id: "code", label: "Code", required: true }]}
        columns={["Number"]}
        value={{ code: "Item" }}
        onChange={() => {}}
      />,
    );
    expect(screen.getByRole("row", { name: /Code/ })).toHaveAttribute("data-tone", "danger");
  });
  it("two people's changes: nothing is kept before each field is chosen", async () => {
    const u = userEvent.setup(),
      keep = vi.fn();
    show(
      <H.Conflict
        open
        who="Planner"
        when="2026-01-05T10:00:00"
        fields={[
          { id: "n", label: "Count", mine: "5", theirs: "7" },
          { id: "l", label: "Line", mine: "A", theirs: "B" },
        ]}
        onClose={() => {}}
        onKeep={keep}
      />,
    );
    const box = screen.getByRole("dialog");
    const radios = within(box).getAllByRole("radio");
    expect(radios).toHaveLength(4);
    expect(radios.some((r) => (r as HTMLInputElement).checked)).toBe(false);
    await u.click(radios[0]!);
    const keepButton = within(box)
      .getAllByRole("button")
      .find((b) => b.classList.contains("hd-btn-main") || b.dataset.variant === "main")!;
    expect(keepButton).toBeDisabled();
    await u.click(radios[3]!);
    await u.click(keepButton);
    expect(keep).toHaveBeenCalledWith({ n: "theirs", l: "mine" });
  });
});

describe("records", () => {
  it("a part that stands in two places opens in each by itself, and a loop does not hang", async () => {
    const u = userEvent.setup();
    const bolt = { id: "bolt", name: "Bolt" };
    const frame = { id: "frame", name: "Frame", under: [bolt] };
    const door = { id: "door", name: "Door", under: [frame] };
    const box: { id: string; name: string; under?: unknown[] } = { id: "box", name: "Box", under: [frame, door] };
    show(
      <H.TreeTable
        label="Parts"
        rows={[box]}
        rowKey={(r) => r.id}
        under={(r) => r.under as (typeof box)[] | undefined}
        startOpen={2}
        columns={[{ id: "name", header: "Part", value: (r) => r.name }]}
      />,
    );
    const count = (n: string) => screen.queryAllByText(n).length;
    const before = count("Bolt"),
      keys = [...document.querySelectorAll("tbody tr")].map((r) => r.getAttribute("data-key"));
    // The same part in two places has one key, and each cell its column.
    expect(keys.filter((k) => k === "frame")).toHaveLength(2);
    expect(document.querySelectorAll('tbody [data-column="name"]')).toHaveLength(keys.length);
    await u.click(screen.getAllByRole("button", { name: /Frame/ })[0]!);
    expect(count("Bolt")).not.toBe(before);
    expect(Math.abs(count("Bolt") - before)).toBe(1);
  });
  it("the menu of a card offers only the ways that are allowed", async () => {
    const u = userEvent.setup(),
      move = vi.fn();
    show(
      <H.Board
        label="Tasks"
        columns={[
          { id: "new", label: "New" },
          { id: "work", label: "In work" },
          { id: "done", label: "Done" },
        ]}
        items={[{ id: "1", at: "new" }]}
        itemKey={(i) => i.id}
        itemName={() => "Weld frame"}
        columnOf={(i) => i.at}
        card={() => <b>Weld frame</b>}
        onMove={move}
        mayMove={(_, to) => to === "work"}
      />,
    );
    await u.click(screen.getByRole("button", { name: /Weld frame/ }));
    const ways = screen.getAllByRole("menuitem");
    const open = ways.filter((w) => w.getAttribute("aria-disabled") !== "true");
    expect(open).toHaveLength(1);
    await u.click(open[0]!);
    expect(move).toHaveBeenCalledWith({ id: "1", at: "new" }, "work");
  });
  it("what the causes do not explain is a step of its own", () => {
    show(
      <H.Bridge
        title="Output"
        from={{ label: "Plan", value: 100 }}
        to={{ label: "Actual", value: 80 }}
        steps={[{ label: "Stops", value: -15 }]}
      />,
    );
    expect(screen.getByText("Stops")).toBeInTheDocument();
    expect(screen.getByText(/-5|−5/)).toBeInTheDocument();
  });
});

describe("a remark from the page", () => {
  it("sends the words, the page and the screen, and no picture where the browser cannot make one", async () => {
    const u = userEvent.setup(),
      send = vi.fn().mockResolvedValue(undefined);
    show(<H.ReportProblem title="Orders" onSend={send} picture={async () => null} />);
    await u.click(screen.getByRole("button", { name: "Something is wrong here" }));
    const box = await screen.findByRole("dialog");
    await u.type(within(box).getByRole("textbox"), "The total is wrong");
    await u.click(within(box).getByRole("button", { name: /^Send/ }));
    await waitFor(() => expect(send).toHaveBeenCalledOnce());
    expect(send.mock.calls[0]![0]).toMatchObject({ words: "The total is wrong", title: "Orders", picture: null });
  });
});
describe("the application's own buttons in the assistant", () => {
  const T = (p: Partial<H.AssistantProps>) => (
    <H.Assistant
      turns={[]}
      onSend={() => {}}
      onClose={() => {}}
      tools={(box) => (
        <>
          <button onClick={() => box.add(" two ")}>say</button>
          <button
            onClick={() => {
              box.add("three");
              box.add("four");
            }}
          >
            say twice
          </button>
        </>
      )}
      {...p}
    />
  );
  const box = () => screen.getByRole<HTMLTextAreaElement>("textbox");
  it("put words where the cursor stood, lose nothing that was typed and send nothing", async () => {
    const sent = vi.fn();
    show(<T onSend={sent} />);
    await userEvent.type(box(), "one five");
    box().setSelectionRange(3, 3);
    await userEvent.click(screen.getByRole("button", { name: "say" }));
    expect(box()).toHaveValue("one two five");
    expect(screen.getByRole("button", { name: "say" })).toHaveFocus();
    await userEvent.click(screen.getByRole("button", { name: "say twice" }));
    expect(box()).toHaveValue("one two three four five");
    expect(sent).not.toHaveBeenCalled();
  });
  it("lose no words that were chosen, and go on at the end of a box that was sent or filled by a suggestion", async () => {
    const sent = vi.fn();
    show(<T onSend={sent} suggestions={["What is late?"]} />);
    await userEvent.type(box(), "one");
    box().setSelectionRange(0, 3);
    await userEvent.click(screen.getByRole("button", { name: "say" }));
    expect(box()).toHaveValue("one two");
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(sent).toHaveBeenLastCalledWith("one two", []);
    await userEvent.click(screen.getByRole("button", { name: "say" }));
    expect(box()).toHaveValue("two");
    await userEvent.click(screen.getByRole("button", { name: "What is late?" }));
    await userEvent.click(screen.getByRole("button", { name: "say" }));
    expect(box()).toHaveValue("What is late? two");
  });
  it("take words that arrive while a person types, with the cursor after them", async () => {
    let add = (_: string) => {};
    show(
      <T
        tools={(b) => {
          add = b.add;
          return null;
        }}
      />,
    );
    await userEvent.type(box(), "one three");
    box().setSelectionRange(4, 4);
    act(() => add("two"));
    expect(box()).toHaveValue("one two three");
    expect(box()).toHaveFocus();
    expect(box().selectionStart).toBe(7);
  });
  it("stand under an answer that has ended, and not under one being written", () => {
    const turns: H.Turn[] = [
      { id: "1", from: "assistant", text: "a", state: "done" },
      { id: "2", from: "assistant", text: "b", state: "stopped" },
      { id: "3", from: "assistant", text: "c", state: "writing" },
    ];
    show(<T turns={turns} extra={(x) => <button>{`Read ${x.id}`}</button>} />);
    expect(screen.getAllByRole("button", { name: /^Read/ }).map((b) => b.textContent)).toEqual(["Read 1", "Read 2"]);
  });
  it("are not there when the box is closed", () => {
    show(<T blocked="The month is used up" />);
    expect(screen.queryByRole("button", { name: "say" })).toBeNull();
  });
});
describe("the assistant alone, on a phone", () => {
  const touch = (on: boolean) => {
      const before = window.matchMedia;
      window.matchMedia = ((q: string) => ({
        matches: on && q.includes("coarse"),
        media: q,
        addEventListener() {},
        removeEventListener() {},
      })) as unknown as typeof window.matchMedia;
      return () => {
        window.matchMedia = before;
      };
    },
    photo = (name: string) => new File([name], name, { type: "image/jpeg" }),
    pick = (label: string, files: File[]) =>
      fireEvent.change(document.querySelector(`input[type=file][aria-label="${label}"]`)!, { target: { files } });
  /** Which file each address belongs to: a picture has to be the one of the photo it stands for. */
  const made = new Map<string, Blob>();
  let back = () => {};
  beforeEach(() => {
    let n = 0;
    back = touch(true);
    made.clear();
    URL.createObjectURL = vi.fn((of: Blob) => {
      made.set(`blob:${++n}`, of);
      return `blob:${n}`;
    }) as typeof URL.createObjectURL;
    URL.revokeObjectURL = vi.fn();
  });
  afterEach(() => {
    back();
    Reflect.deleteProperty(URL, "createObjectURL");
    Reflect.deleteProperty(URL, "revokeObjectURL");
  });
  const T = (p: Partial<H.AssistantProps>) => <H.Assistant turns={[]} onSend={() => {}} {...p} />;

  it("is the page itself: nothing closes it, and its keyboard stays down until it is asked for", async () => {
    show(<T onFull={() => {}} />);
    expect(screen.getByRole("main", { name: "Assistant" })).toHaveAttribute("data-alone");
    expect(screen.getByRole("heading", { level: 1, name: "Assistant" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Full screen" })).toBeNull();
    expect(document.body).toHaveFocus();
    await userEvent.type(screen.getByRole("textbox"), "late{Escape}");
    expect(screen.getByRole("textbox")).toHaveValue("late");
  });
  it("leads back from its conversations, by the button and by Escape", async () => {
    show(<T talks={[{ id: "1", title: "First", when: "2026-12-20" }]} onTalk={() => {}} />);
    for (const out of [
      () => userEvent.click(screen.getByRole("button", { name: "Back to the chat" })),
      () => userEvent.keyboard("{Escape}"),
    ]) {
      await userEvent.click(screen.getByRole("button", { name: "Chats" }));
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Your chats");
      await out();
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Assistant");
    }
  });
  it("beside a page stays as it was: a panel with its close button, and the focus in its box", () => {
    show(<T onClose={() => {}} />);
    const panel = screen.getByRole("complementary", { name: "Assistant" });
    expect(panel).not.toHaveAttribute("data-alone");
    expect(panel).not.toHaveAttribute("data-keys");
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
    expect(screen.getByRole("textbox")).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Take a photo" })).toBeNull();
    expect(panel.querySelector('[role="status"]')).toBeNull();
  });
  it("takes photos one after the other, shows them small, and sends those that are left", async () => {
    const sent = vi.fn();
    show(<T camera onSend={sent} />);
    expect(screen.getByRole("button", { name: "Take a photo" })).toBeInTheDocument();
    const [a, b] = [photo("image.jpg"), photo("image.jpg")] as const;
    pick("Take a photo", [a]);
    pick("Take a photo", [b]);
    const small = () => [...document.querySelectorAll(".hd-askbox img")].map((x) => x.getAttribute("src"));
    expect(small()).toEqual(["blob:1", "blob:2"]);
    // A phone calls every photo the same. The first goes, and the picture that stays is the second one's.
    await userEvent.click(screen.getAllByRole("button", { name: "Remove: image.jpg" })[0]!);
    expect(small()).toHaveLength(1);
    expect(made.get(small()[0]!)).toBe(b);
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(sent).toHaveBeenCalledWith("", [b]);
    // Every address that was made is given back.
    expect(vi.mocked(URL.revokeObjectURL)).toHaveBeenCalledTimes(vi.mocked(URL.createObjectURL).mock.calls.length);
  });
  it("keeps each photo its own picture in a list of files too, where two have one name", async () => {
    const [a, b] = [photo("image.jpg"), photo("image.jpg")] as const;
    function Files() {
      const [files, setFiles] = useState<File[]>([a, b]);
      return <H.FileUpload label="Photos" files={files} onChange={setFiles} />;
    }
    show(<Files />);
    await userEvent.click(screen.getAllByRole("button", { name: "Remove image.jpg" })[0]!);
    const left = [...document.querySelectorAll(".hd-files img")].map((x) => made.get(x.getAttribute("src")!));
    expect(left).toEqual([b]);
    expect(left[0]).toBe(b);
  });
  it("names a picture that the browser cannot draw, and a file that is none", () => {
    show(<T camera accept="image/*,.pdf" />);
    pick("Add a file", [photo("a.heic"), new File(["x"], "b.pdf", { type: "application/pdf" })]);
    fireEvent.error(document.querySelector(".hd-askbox img")!);
    expect([...document.querySelectorAll(".hd-askbox .hd-chip bdi")].map((x) => x.textContent)).toEqual([
      "a.heic",
      "b.pdf",
    ]);
    expect(document.querySelector(".hd-askbox img")).toBeNull();
  });
  it("shows a picked picture by its name where nothing else was asked for", () => {
    show(<T accept="image/*" onClose={() => {}} />);
    pick("Add a file", [photo("a.jpg")]);
    expect(document.querySelector(".hd-askbox img")).toBeNull();
    expect(screen.getByText("a.jpg")).toBeInTheDocument();
  });
  it("shows the pictures of a sent question, and opens one larger", async () => {
    const turns: H.Turn[] = [
      { id: "1", from: "person", text: "Right?", pictures: [{ id: "a", name: "one", url: "blob:9" }] },
    ];
    show(<T turns={turns} />);
    await userEvent.click(screen.getByRole("button", { name: "one" }));
    const large = await screen.findByRole("dialog", { name: "one" });
    expect(within(large).getByRole("img", { name: "one" })).toHaveAttribute("src", "blob:9");
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("main")).toBeInTheDocument();
  });
  it.each([
    ["en", "No connection. What you wrote stays here.", "Send"],
    ["ar-EG", "لا يوجد اتصال. ما كتبته باقٍ هنا", "إرسال"],
  ])("keeps what was typed while there is no connection, in %s", async (locale, words, name) => {
    const sent = vi.fn(),
      ui = (offline: boolean) => (
        <H.HadiProvider theme="light" locale={locale}>
          <T
            camera
            offline={offline}
            onSend={sent}
            next={["Which one?"]}
            turns={[{ id: "1", from: "assistant", text: "a" }]}
          />
        </H.HadiProvider>
      ),
      { rerender } = render(ui(false)),
      box = () => screen.getByRole("textbox"),
      go = () => screen.getByRole("button", { name });
    back(); // so that Enter would send
    await userEvent.type(box(), "one");
    expect(go()).toBeEnabled();
    rerender(ui(true));
    expect(screen.getByRole("status")).toHaveTextContent(words);
    await userEvent.type(box(), " two{Enter}");
    expect(box()).toHaveValue("one two");
    expect(go()).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Which one?" })).toBeNull();
    expect(sent).not.toHaveBeenCalled();
    rerender(ui(false));
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    await userEvent.click(go());
    expect(sent).toHaveBeenCalledWith("one two", []);
  });
  it("sends a photo and a file picked in one and the same moment, both", () => {
    show(<T camera accept=".pdf" />);
    act(() => {
      // As a phone does that hands over two answers at once: nothing was drawn in between.
      pick("Add a file", [new File(["x"], "b.pdf")]);
      pick("Take a photo", [photo("a.jpg")]);
    });
    expect(document.querySelectorAll(".hd-askbox-with > *")).toHaveLength(2);
  });
  it("goes to what was just picked, and stays where it is when one is taken out", async () => {
    const to = vi.spyOn(Element.prototype, "scrollIntoView").mockImplementation(() => {});
    show(<T camera />);
    pick("Take a photo", [photo("a.jpg")]);
    pick("Take a photo", [photo("a.jpg")]);
    expect(to).toHaveBeenCalledTimes(2);
    await userEvent.click(screen.getByRole("button", { name: "Remove: a.jpg" }));
    expect(to).toHaveBeenCalledTimes(2);
    to.mockRestore();
  });
  it("opens the camera at the back of a phone, and has no button for it beside a mouse", () => {
    const { unmount } = show(<T camera />);
    expect(document.querySelector("input[capture]")).toHaveAttribute("capture", "environment");
    unmount();
    back();
    show(<T camera />);
    expect(document.querySelector("input[capture]")).toBeNull();
  });
  it("tries the next address of a sent picture that could not be drawn", () => {
    const turns = (url: string): H.Turn[] => [{ id: "1", from: "person", pictures: [{ id: "a", name: "one", url }] }],
      ui = (url: string) => (
        <H.HadiProvider theme="light">
          <T turns={turns(url)} />
        </H.HadiProvider>
      ),
      { rerender } = render(ui("blob:heic"));
    fireEvent.error(screen.getByRole("img", { name: "one" }));
    expect(screen.queryByRole("img", { name: "one" })).toBeNull();
    expect(screen.getByText("one")).toBeInTheDocument();
    rerender(ui("/pictures/one.jpg"));
    expect(screen.getByRole("img", { name: "one" })).toBeInTheDocument();
  });
  it("offers no second try while there is no connection, and takes the side of an empty box from the page", async () => {
    const turns: H.Turn[] = [{ id: "1", from: "assistant", text: "a" }],
      ui = (offline: boolean) => (
        <H.HadiProvider theme="light">
          <T turns={turns} offline={offline} onRetry={() => {}} />
        </H.HadiProvider>
      ),
      { rerender } = render(ui(false));
    expect(screen.getByRole("button", { name: "Answer again" })).toBeInTheDocument();
    rerender(ui(true));
    expect(screen.queryByRole("button", { name: "Answer again" })).toBeNull();
    expect(screen.getByRole("textbox")).not.toHaveAttribute("dir");
    await userEvent.type(screen.getByRole("textbox"), "ما");
    expect(screen.getByRole("textbox")).toHaveAttribute("dir", "auto");
  });

  describe("over the keyboard", () => {
    const heard = new Map<string, () => void>(),
      seen = { height: 768, scale: 1, offsetTop: 0 },
      before = window.visualViewport,
      keyboard = (now: Partial<typeof seen>) => {
        Object.assign(seen, now);
        act(() => heard.get("resize")!());
      };
    beforeEach(() => {
      heard.clear();
      Object.assign(seen, { height: 768, scale: 1, offsetTop: 0 });
      Object.defineProperty(window, "visualViewport", {
        configurable: true,
        value: Object.assign(seen, {
          addEventListener: (k: string, f: () => void) => heard.set(k, f),
          removeEventListener: (k: string) => heard.delete(k),
        }),
      });
    });
    afterEach(() => {
      Object.defineProperty(window, "visualViewport", { configurable: true, value: before });
    });
    const keys = (el: HTMLElement) => ["--hd-keys", "--hd-keys-top"].map((x) => el.style.getPropertyValue(x));

    it("a panel that asks for it ends there, and takes its marks away with it", () => {
      const { unmount } = show(<T onClose={() => {}} aboveKeys />),
        panel = screen.getByRole("complementary");
      expect(panel).not.toHaveAttribute("data-keys-up");
      keyboard({ height: 400, offsetTop: 68 });
      expect(keys(panel)).toEqual(["300px", "68px"]);
      expect(panel).toHaveAttribute("data-keys-up");
      expect(keys(document.documentElement)).toEqual(["", ""]);
      // Two fingers enlarge the page: nothing covers it.
      keyboard({ height: 384, scale: 2, offsetTop: 90 });
      expect(keys(panel)).toEqual(["0px", "0px"]);
      expect(panel).not.toHaveAttribute("data-keys-up");
      unmount();
      expect(heard.size).toBe(0);
    });
    it("one that does not ask for it hears nothing", () => {
      show(<T onClose={() => {}} />);
      expect(heard.size).toBe(0);
    });
    it("one that stands alone always does, also when it was a panel before", () => {
      const ui = (onClose?: () => void) => (
          <H.HadiProvider theme="light">
            <T onClose={onClose} aboveKeys />
          </H.HadiProvider>
        ),
        { rerender, unmount } = render(ui(() => {}));
      rerender(ui());
      keyboard({ height: 468 });
      expect(keys(screen.getByRole("main"))).toEqual(["300px", "0px"]);
      unmount();
      show(<T />);
      keyboard({ height: 568 });
      expect(keys(screen.getByRole("main"))).toEqual(["200px", "0px"]);
    });
  });
});
describe("the words of the assistant", () => {
  const T = (p: Partial<H.AssistantProps>) => (
    <H.Assistant
      turns={[{ id: "1", from: "person", text: "ما هي المواد الناقصة؟" }]}
      onSend={() => {}}
      onClose={() => {}}
      {...p}
    />
  );
  it("stand apart from the hidden ones before a question, which would set its side", () => {
    show(<T />);
    expect(screen.getByText("You:").tagName).toBe("BDI");
  });
  it("say under the box that it can be wrong, unless the application says otherwise", () => {
    show(<T />);
    expect(screen.getByText(/can be wrong/)).toBeInTheDocument();
    show(<T note={false} />);
    expect(document.querySelectorAll(".hd-assistant-foot")[1]!.children).toHaveLength(1);
  });
  it("can be the application's own in an empty panel, as for one that only reads", () => {
    show(<T turns={[]} />, { strings: { askAbout: "Ask about the stock." } });
    expect(screen.getByText("Ask about the stock.")).toBeInTheDocument();
  });
});
