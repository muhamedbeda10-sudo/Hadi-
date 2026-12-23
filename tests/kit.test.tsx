import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ReactElement, useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
// @ts-expect-error a script without types
import { look } from "../bin/hadi-check.mjs";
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
    const before = count("Bolt");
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

describe("hadi-check", () => {
  const app = (files: Record<string, string>) => {
    const root = mkdtempSync(join(tmpdir(), "hadi-"));
    for (const [f, text] of Object.entries(files)) {
      mkdirSync(join(root, f, ".."), { recursive: true });
      writeFileSync(join(root, f), text);
    }
    return root;
  };
  it("finds what leaves the rules, and where", () => {
    const root = app({
      "src/a.css": ".a { color: #123456; }\n.b { margin-left: 4px; }\n.c { outline: none; }\n",
      "src/a.tsx":
        'const A = () => <table><tr /></table>;\nconst b = () => confirm("Sure?");\n<AppShell nav="top" />\n',
      "package.json": '{"dependencies":{"antd":"5"}}',
    });
    expect(
      look(root)
        .map((f: { rule: string; file: string; line: number }) => `${f.rule} ${f.file}:${f.line}`)
        .sort(),
    ).toEqual([
      "colour src/a.css:1",
      "focus src/a.css:3",
      "kit package.json:1",
      "side src/a.css:2",
      "table src/a.tsx:1",
      "window src/a.tsx:2",
    ]);
  });
  it("a sign of a comment inside quotes hides nothing, and what follows a comment is read", () => {
    const root = app({
      "src/a.tsx": '<input accept="image/*" />\n<table />\n/* one\n<table />\ntwo */ <select />\n{/* <table /> */}\n',
    });
    expect(look(root).map((f: { rule: string; line: number }) => `${f.rule}:${f.line}`)).toEqual([
      "table:2",
      "field:5",
    ]);
  });
  it("leaves alone what is right, and a line that says why", () => {
    const root = app({
      "src/a.css":
        ".a { color: var(--hd-ink); margin-inline-start: 4px; }\n/* hadi-ok: the colours of a customer's logo */\n.b { color: #123456; }\n",
      "src/a.tsx": 'const ask = useConfirm();\nconst ok = await ask({ title: "Sure?" });\n<a href="#abc">Go</a>\n',
      "tests/x.css": ".a { color: #123456; }\n",
    });
    expect(look(root)).toEqual([]);
  });
});
