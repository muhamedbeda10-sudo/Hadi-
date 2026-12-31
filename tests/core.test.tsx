import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ReactElement, useState } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as H from "../src";

const show = (ui: ReactElement, p: Partial<H.HadiConfig> = {}) =>
  render(
    <H.HadiProvider theme="light" {...p}>
      <H.ToastProvider>{ui}</H.ToastProvider>
    </H.HadiProvider>,
  );
interface Row {
  id: string;
  name: string;
  n: number | null;
  line: string;
}
const rows: Row[] = [
  { id: "a", name: "Tank", n: 10, line: "A" },
  { id: "b", name: "Cabinet", n: null, line: "B" },
  { id: "c", name: "Radiator", n: 2, line: "A" },
];
const columns: H.Column<Row>[] = [
  { id: "name", header: "Name", value: (r) => r.name },
  { id: "n", header: "Count", value: (r) => r.n, kind: "number", total: "sum" },
  { id: "line", header: "Line", value: (r) => r.line },
];
const names = () => screen.getAllByRole("rowheader").map((c) => c.textContent);

describe("provider", () => {
  it("sets side and language, and Arabic words", () => {
    const { container } = show(<H.Loading />, { locale: "ar-EG" });
    const root = container.querySelector(".hd-root")!;
    expect(root).toHaveAttribute("dir", "rtl");
    expect(root).toHaveAttribute("lang", "ar-EG");
    expect(screen.getByText("جاري التحميل")).toBeInTheDocument();
  });
  it("two applications' colours can stand in one page", () => {
    const { container } = render(
      <>
        <H.HadiProvider>
          <i />
        </H.HadiProvider>
        <H.HadiProvider brand={{ color: "#c2410c" }}>
          <i />
        </H.HadiProvider>
      </>,
    );
    const [a, b] = container.querySelectorAll<HTMLElement>(".hd-root");
    expect(a!.style.getPropertyValue("--hd-brand")).toBe("");
    expect(b!.style.getPropertyValue("--hd-brand")).not.toBe("");
  });
  it("a part of the page keeps the application's look, and takes its own when it has one", () => {
    const { container } = render(
      <H.HadiProvider look={{ light: { bg: "#fafafa" }, shape: { frame: "2px" } }} theme="light">
        <H.HadiProvider theme="light" density="compact">
          <i />
        </H.HadiProvider>
        <H.HadiProvider theme="light" look={{ shape: { frame: "3px" } }} brand={{ color: "#c2410c" }}>
          <i />
        </H.HadiProvider>
      </H.HadiProvider>,
    );
    const frames = [...container.querySelectorAll<HTMLElement>(".hd-root")].map((r) => [
      r.style.getPropertyValue("--hd-frame"),
      r.style.getPropertyValue("--hd-bg"),
    ]);
    expect(frames).toEqual([
      ["2px", "#fafafa"],
      ["2px", "#fafafa"],
      ["3px", ""],
    ]);
  });
  it("draws on a server", () => {
    expect(
      renderToString(
        <H.HadiProvider>
          <H.Button>Save</H.Button>
          <H.DataTable label="t" rows={rows} columns={columns} rowKey={(r) => r.id} />
        </H.HadiProvider>,
      ),
    ).toContain("Radiator");
  });
  it("uses the application's own link", () => {
    show(<H.Link href="/x">Go</H.Link>, { link: ({ href, ...p }) => <a data-router href={`/app${href}`} {...p} /> });
    expect(screen.getByRole("link")).toHaveAttribute("href", "/app/x");
  });
});
describe("button and field", () => {
  it("a busy button cannot be pressed twice", async () => {
    const f = vi.fn();
    show(
      <H.Button busy onClick={f}>
        Save
      </H.Button>,
    );
    await userEvent.click(screen.getByRole("button"));
    expect(f).not.toHaveBeenCalled();
  });
  it("links the name and the error to the control, also through a wrapper", () => {
    const Wrap = () => (
      <div>
        <H.NumberInput value={1} onChange={() => {}} />
      </div>
    );
    show(
      <H.Field label="Count" error="Only 60 were ordered">
        <Wrap />
      </H.Field>,
    );
    const box = screen.getByLabelText("Count");
    expect(box).toBeInvalid();
    expect(box).toHaveAccessibleDescription("Only 60 were ordered");
  });
  it("an empty number is null", async () => {
    const f = vi.fn();
    const T = () => {
      const [v, s] = useState<number | null>(5);
      return (
        <H.NumberInput
          aria-label="n"
          value={v}
          onChange={(x) => {
            s(x);
            f(x);
          }}
        />
      );
    };
    show(<T />);
    await userEvent.clear(screen.getByLabelText("n"));
    expect(f).toHaveBeenLastCalledWith(null);
  });
  it("a combobox filters and picks by keyboard", async () => {
    const f = vi.fn();
    show(
      <H.Field label="Supplier">
        <H.Combobox
          label="Supplier"
          value={null}
          onChange={f}
          options={[
            { value: "1", label: "Delta" },
            { value: "2", label: "Ceram" },
          ]}
        />
      </H.Field>,
    );
    await userEvent.click(screen.getByLabelText("Supplier"));
    await userEvent.keyboard("cer{Enter}");
    expect(f).toHaveBeenCalledWith("2");
  });
});
describe("a list to choose from", () => {
  const stages = [
    { value: "cut", label: "Cutting", count: 12 },
    { value: "raw", label: "Raw", count: 5 },
    { value: "steel", label: "Raw steel", count: 0 },
    { value: "sheet", label: "Raw sheet metal", count: 3 },
  ];
  const Stage = (p: { f: (v: string | null) => void; all?: string; start?: string | null; options?: H.Option[] }) => {
    const [v, s] = useState(p.start ?? null);
    return (
      <H.Combobox
        look="filter"
        label="Stage"
        all={p.all}
        value={v}
        onChange={(x) => (s(x), p.f(x))}
        options={p.options ?? stages}
      />
    );
  };
  it("a filter that is on has a cross that takes it off, and the focus stays on its button", async () => {
    const f = vi.fn();
    show(<Stage f={f} all="All stages" />);
    expect(screen.queryByRole("button", { name: "Clear: Stage" })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Stage: All stages" }));
    await userEvent.click(screen.getByRole("option", { name: /Cutting/ }));
    expect(f).toHaveBeenLastCalledWith("cut");
    await userEvent.click(screen.getByRole("button", { name: "Clear: Stage" }));
    expect(f).toHaveBeenLastCalledWith(null);
    expect(screen.getByRole("button", { name: "Stage: All stages" })).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Clear: Stage" })).toBeNull();
  });
  it("the line for all takes the choice off, and the choice that is on stays when it is pressed again", async () => {
    const f = vi.fn();
    show(<Stage f={f} all="All stages" start="cut" />);
    await userEvent.click(screen.getByRole("button", { name: "Stage: Cutting" }));
    await userEvent.click(screen.getByRole("option", { name: /Cutting/ }));
    expect(f).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Stage: Cutting" }));
    await userEvent.click(screen.getByRole("option", { name: "All stages" }));
    expect(f).toHaveBeenLastCalledWith(null);
  });
  it("without a line for all a second press takes the choice off, as before", async () => {
    const f = vi.fn();
    show(<Stage f={f} start="cut" />);
    await userEvent.click(screen.getByRole("button", { name: "Stage: Cutting" }));
    await userEvent.click(screen.getByRole("option", { name: /Cutting/ }));
    expect(f).toHaveBeenLastCalledWith(null);
  });
  it("a space in the middle of a name goes on with the name, and chooses nothing", async () => {
    const f = vi.fn();
    show(<Stage f={f} />);
    screen.getByRole("button", { name: "Stage" }).focus();
    await userEvent.keyboard("raw s");
    expect(f).not.toHaveBeenCalled();
    expect(screen.queryByRole("combobox")).toBeNull();
    await userEvent.keyboard("h{Enter}");
    expect(f.mock.calls).toEqual([["sheet"]]);
  });
  it("a long list has a search, where a space is a letter too", async () => {
    const f = vi.fn();
    const parts = Array.from({ length: 12 }, (_, i) => ({
      value: `${i}`,
      label: i === 7 ? "Side plate" : `Side ${i}`,
    }));
    show(<Stage f={f} options={parts} />);
    screen.getByRole("button", { name: "Stage" }).focus();
    await userEvent.keyboard("side pl");
    expect(screen.getByRole("combobox")).toHaveValue("side pl");
    expect(f).not.toHaveBeenCalled();
    await userEvent.keyboard("{Enter}");
    expect(f.mock.calls).toEqual([["7"]]);
  });
  it("of thousands the lines about the choice are drawn, each with its place among all, and all can be reached", async () => {
    const f = vi.fn(),
      parts = Array.from({ length: 5000 }, (_, i) => ({ value: `${i + 1}`, label: `Part ${i + 1}` })),
      Parts = () => {
        const [v, s] = useState(["3000"]);
        return <H.MultiSelect label="Parts" options={parts} value={v} onChange={(x) => (s(x), f(x))} />;
      },
      said = () => document.getElementById(screen.getByRole("listbox").getAttribute("aria-activedescendant")!)!;
    show(<Parts />);
    await userEvent.click(screen.getByRole("button", { name: "Parts: Part 3000" }));
    expect(screen.getAllByRole("option").length).toBeLessThan(60);
    expect(said()).toHaveTextContent("Part 3000");
    expect(said()).toHaveAttribute("aria-posinset", "3000");
    expect(said()).toHaveAttribute("aria-setsize", "5000");
    expect(said()).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{End}{Enter}{Home}{Enter}");
    expect(f).toHaveBeenLastCalledWith(["3000", "5000", "1"]);
    await userEvent.click(screen.getByRole("button", { name: "Choose all" }));
    expect(f.mock.lastCall![0]).toHaveLength(5000);
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(f).toHaveBeenLastCalledWith([]);
  });
  it.each(["several", "one"])(
    "a choice that no row has any more stays under its name, and can be taken off: %s",
    async (many) => {
      const f = vi.fn();
      const Lines = ({ left }: { left: string[] }) => {
        const [v, s] = useState(["b"]),
          take = (x: string[]) => (s(x), f(x)),
          own = { label: "Line", options: left.map((x) => ({ value: x, label: `Line ${x.toUpperCase()}`, count: 3 })) };
        return many === "several" ? (
          <H.MultiSelect {...own} value={v} onChange={take} />
        ) : (
          <H.Combobox {...own} look="filter" value={v[0] ?? null} onChange={(x) => take(x === null ? [] : [x])} />
        );
      };
      const inside = (left: string[]) => (
        <H.HadiProvider theme="light">
          <Lines left={left} />
        </H.HadiProvider>
      );
      const { rerender } = render(inside(["a", "b", "c"]));
      rerender(inside(["a", "c"]));
      await userEvent.click(screen.getByRole("button", { name: "Line: Line B" }));
      const gone = screen.getByRole("option", { selected: true });
      expect(gone).toHaveTextContent("Line B0");
      await userEvent.click(gone);
      expect(f.mock.calls).toEqual([[[]]]);
      expect(screen.getByRole("button", { name: "Line" })).toBeInTheDocument();
    },
  );
  it("an empty value taken from a saved view is a dash, and the page stands", async () => {
    const options = [{ value: "a", label: "Line A" }],
      at = (value: string[]) => (
        <H.HadiProvider theme="light">
          <H.MultiSelect label="Line" options={options} value={value} onChange={() => {}} />
        </H.HadiProvider>
      );
    const { rerender } = render(at([]));
    rerender(at([""]));
    await userEvent.click(screen.getByRole("button", { name: "Line: —" }));
    expect(screen.getByRole("option", { selected: true })).toHaveTextContent("—");
  });
  it("a field says nothing of a value that is not among its choices, as before", async () => {
    show(<H.Combobox label="Line" options={[{ value: "a", label: "Line A" }]} value="old" onChange={() => {}} />);
    await userEvent.click(screen.getByRole("button"));
    expect(screen.getAllByRole("option")).toHaveLength(1);
  });
  it("up to two hundred lines are all drawn", async () => {
    show(
      <Stage f={() => {}} options={Array.from({ length: 200 }, (_, i) => ({ value: `${i}`, label: `Part ${i}` }))} />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Stage" }));
    expect(screen.getAllByRole("option")).toHaveLength(200);
    expect(screen.getAllByRole("option")[0]).not.toHaveAttribute("aria-setsize");
  });
  it("a list that grows short while its search is typed in goes on by the keyboard", async () => {
    const f = vi.fn(),
      parts = Array.from({ length: 12 }, (_, i) => ({ value: `${i}`, label: `Side ${i}` })),
      page = (options: H.Option[]) => (
        <H.HadiProvider theme="light">
          <H.ToastProvider>
            <Stage f={f} options={options} />
          </H.ToastProvider>
        </H.HadiProvider>
      ),
      view = render(page(parts));
    await userEvent.click(screen.getByRole("button", { name: "Stage" }));
    expect(screen.getByRole("combobox")).toHaveFocus();
    view.rerender(page(parts.slice(0, 5)));
    expect(screen.getByRole("listbox")).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(f.mock.calls).toEqual([["1"]]);
  });
  it("a tap beside the sheet closes it, and does not press the row it stands in", async () => {
    const row = vi.fn(),
      f = vi.fn();
    show(
      <div onClick={row}>
        <Stage f={f} />
      </div>,
    );
    screen.getByRole("button", { name: "Stage" }).focus();
    await userEvent.keyboard("{ArrowDown}");
    fireEvent.click(document.querySelector(".hd-chooser-shade")!);
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(row).not.toHaveBeenCalled();
    expect(f).not.toHaveBeenCalled();
  });
  it("the counts are those the page gives, a nought too, also when they change while the list is open", async () => {
    const f = vi.fn(),
      view = show(<Stage f={f} all="All stages" />);
    await userEvent.click(screen.getByRole("button", { name: "Stage: All stages" }));
    const said = () => screen.getAllByRole("option").map((o) => o.textContent);
    expect(said()).toEqual(["All stages", "Cutting12", "Raw5", "Raw steel0", "Raw sheet metal3"]);
    view.rerender(
      <H.HadiProvider theme="light">
        <H.ToastProvider>
          <Stage f={f} all="All stages" options={stages.map((o) => ({ ...o, count: 1 }))} />
        </H.ToastProvider>
      </H.HadiProvider>,
    );
    expect(said()).toEqual(["All stages", "Cutting1", "Raw1", "Raw steel1", "Raw sheet metal1"]);
  });
  it("a choice that is no longer in the list is said by its value, and can be taken off", async () => {
    const f = vi.fn();
    show(<Stage f={f} all="All stages" start="gone" />);
    expect(screen.getByRole("button", { name: "Stage: gone" })).toHaveTextContent("gone");
    await userEvent.click(screen.getByRole("button", { name: "Clear: Stage" }));
    expect(f).toHaveBeenLastCalledWith(null);
  });
});
describe("dates and repeated lines", () => {
  it("the calendar goes to the ends of a week, by the week of the language", async () => {
    const f = vi.fn();
    show(<H.DateInput label="Due" value="2027-01-13" onChange={f} />, { locale: "ar-EG" });
    await userEvent.click(screen.getByRole("button", { name: /Due/ }));
    await userEvent.keyboard("{Home}{Enter}");
    expect(f).toHaveBeenLastCalledWith("2027-01-09");
  });
  it("a new line takes the focus", async () => {
    const T = () => {
      const [v, s] = useState(["a"]);
      return (
        <H.RepeatSection title="Lines" items={v} onChange={s} make={() => ""}>
          {(x, put, i) => <H.TextInput aria-label={`line ${i}`} value={x} onChange={(e) => put(e.target.value)} />}
        </H.RepeatSection>
      );
    };
    show(<T />);
    await userEvent.click(screen.getByRole("button", { name: "Add" }));
    expect(screen.getByLabelText("line 1")).toHaveFocus();
  });
});
describe("windows", () => {
  it("typed words are asked about before a dialog closes", async () => {
    const f = vi.fn();
    show(
      <H.Dialog open dirty title="Add" onClose={f}>
        x
      </H.Dialog>,
    );
    await userEvent.keyboard("{Escape}");
    expect(f).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Discard" }));
    expect(f).toHaveBeenCalledOnce();
  });
  it("an answer goes to the record it was asked about, though the page has another one open by then", async () => {
    const gone = vi.fn();
    const T = ({ open }: { open: Row }) => {
      const [ask, node] = H.useConfirm();
      return (
        <>
          {node}
          <h1>{open.name}</h1>
          <button
            type="button"
            onClick={async () => {
              if (await ask({ title: `Delete ${open.name}?`, confirm: "Delete", danger: true })) gone(open.id);
            }}
          >
            go
          </button>
        </>
      );
    };
    const page = (open: Row) => (
      <H.HadiProvider theme="light">
        <T open={open} />
      </H.HadiProvider>
    );
    const { rerender } = render(page(rows[0]!));
    await userEvent.click(screen.getByText("go"));
    rerender(page(rows[1]!));
    expect(screen.getByText("Cabinet")).toBeInTheDocument();
    expect(screen.getByRole("alertdialog")).toHaveTextContent("Delete Tank?");
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(gone).toHaveBeenCalled());
    expect(gone.mock.calls).toEqual([["a"]]);
  });
  it("a question starts on the safe answer and Escape means no", async () => {
    let said: boolean | undefined;
    const T = () => {
      const [ask, node] = H.useConfirm();
      return (
        <>
          {node}
          <button
            type="button"
            onClick={async () => {
              said = await ask({ title: "Delete?", confirm: "Delete", danger: true });
            }}
          >
            go
          </button>
        </>
      );
    };
    show(<T />);
    await userEvent.click(screen.getByText("go"));
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(said).toBe(false));
  });
  describe("closed, a question gives the focus back", () => {
    const Rows = ({ twice }: { twice?: boolean }) => {
      const [ask, node] = H.useConfirm(),
        [left, setLeft] = useState(["A", "B"]);
      const remove = async (r: string) => {
        if (!(await ask({ title: `Delete ${r}?`, confirm: "Delete" }))) return;
        if (twice && !(await ask({ title: "Really?", confirm: "Yes" }))) return;
        setLeft((x) => x.filter((y) => y !== r));
      };
      return (
        <>
          {node}
          <section tabIndex={-1} aria-label="Files">
            {left.map((r) => (
              <button key={r} type="button" onClick={() => void remove(r)}>
                Delete {r}
              </button>
            ))}
          </section>
          <H.Menu
            trigger={<H.Button>More</H.Button>}
            items={[{ label: "Delete the first", onSelect: () => void remove("A") }]}
          />
          <H.Popover label="Panel" trigger={<H.Button>Tools</H.Button>}>
            <button type="button" onClick={() => void remove("B")}>
              Delete the last
            </button>
          </H.Popover>
        </>
      );
    };
    it("to the button that asked", async () => {
      show(<Rows />);
      await userEvent.click(screen.getByText("Delete B"));
      await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
      await waitFor(() => expect(screen.getByText("Delete B")).toHaveFocus());
    });
    it("to what stands round it when the row went with the answer", async () => {
      show(<Rows />);
      await userEvent.click(screen.getByText("Delete B"));
      await userEvent.click(screen.getByRole("button", { name: "Delete" }));
      await waitFor(() => expect(screen.getByRole("region", { name: "Files" })).toHaveFocus());
      expect(screen.queryByText("Delete B")).toBeNull();
    });
    it("after a second question too", async () => {
      show(<Rows twice />);
      await userEvent.click(screen.getByText("Delete B"));
      await userEvent.click(screen.getByRole("button", { name: "Delete" }));
      await screen.findByText("Really?");
      expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(screen.getByText("Delete B")).toHaveFocus());
    });
    it("and what is left of a double press on the first question does not answer the second", async () => {
      show(<Rows twice />);
      await userEvent.click(screen.getByText("Delete B"));
      await userEvent.click(screen.getByRole("button", { name: "Delete" }));
      const yes = await screen.findByRole("button", { name: "Yes" });
      fireEvent.click(yes, { detail: 2 });
      expect(screen.getByText("Really?")).toBeInTheDocument();
      await userEvent.click(yes);
      await waitFor(() => expect(screen.queryByText("Delete B")).toBeNull());
    });
    it("and quick presses without a place, as programs and tests make them, all count", async () => {
      show(<Rows />);
      for (const row of ["A", "B"]) {
        fireEvent.pointerDown(screen.getByText(`Delete ${row}`), { isPrimary: true });
        fireEvent.click(screen.getByText(`Delete ${row}`), { detail: 1 });
        fireEvent.pointerDown(await screen.findByRole("button", { name: "Cancel" }), { isPrimary: true });
        fireEvent.click(screen.getByRole("button", { name: "Cancel" }), { detail: 1 });
        await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
      }
    });
    it("to the row, when the answer closed the panel it was asked in, and to the title while the panel stands", async () => {
      const Record = ({ stays }: { stays?: boolean }) => {
        const [ask, node] = H.useConfirm(),
          [on, setOn] = useState(false),
          [has, setHas] = useState(true);
        return (
          <main tabIndex={-1}>
            <button type="button" onClick={() => setOn(true)}>
              WO-1
            </button>
            {on && (
              <H.SidePanel title="Order" onClose={() => setOn(false)}>
                {has && (
                  <button
                    type="button"
                    onClick={async () => {
                      if (await ask({ title: "Sure?", confirm: "Yes" })) (stays ? setHas : setOn)(false);
                    }}
                  >
                    remove
                  </button>
                )}
              </H.SidePanel>
            )}
            {node}
          </main>
        );
      };
      const go = async () => {
        await userEvent.click(screen.getByText("WO-1"));
        await userEvent.click(screen.getByText("remove"));
        await userEvent.click(screen.getByRole("button", { name: "Yes" }));
      };
      const first = show(<Record />);
      await go();
      await waitFor(() => expect(screen.getByText("WO-1")).toHaveFocus());
      first.unmount();
      show(<Record stays />);
      await go();
      await waitFor(() => expect(screen.getByRole("heading", { name: "Order" })).toHaveFocus());
    });
    it("to where the first window came from, when a second opened out of it as it closed", async () => {
      const T = () => {
        const [ask, node] = H.useConfirm(),
          [on, setOn] = useState(false);
        return (
          <>
            {node}
            <button type="button" onClick={() => setOn(true)}>
              go
            </button>
            <H.CommandPalette
              open={on}
              onOpen={setOn}
              commands={[
                {
                  id: "a",
                  label: "Close the month",
                  group: "Do",
                  run: () => void ask({ title: "Sure?", confirm: "Yes" }),
                },
              ]}
            />
          </>
        );
      };
      show(<T />);
      await userEvent.click(screen.getByText("go"));
      await userEvent.keyboard("{Enter}");
      await screen.findByRole("alertdialog");
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(screen.getByText("go")).toHaveFocus());
    });
    it("without opening the words of its icon", async () => {
      const T = () => {
        const [ask, node] = H.useConfirm();
        return (
          <>
            {node}
            <H.IconButton label="Remove" icon="x" onClick={() => void ask({ title: "Sure?", confirm: "Yes" })} />
          </>
        );
      };
      show(<T />);
      await userEvent.click(screen.getByRole("button", { name: "Remove" }));
      await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
      await waitFor(() => expect(screen.getByRole("button", { name: "Remove" })).toHaveFocus());
      expect(screen.queryByRole("tooltip")).toBeNull();
    });
    it("to the button of the menu or the panel it was asked from", async () => {
      show(<Rows />);
      await userEvent.click(screen.getByRole("button", { name: "More" }));
      await userEvent.click(await screen.findByRole("menuitem"));
      await screen.findByRole("alertdialog");
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(screen.getByRole("button", { name: "More" })).toHaveFocus());
      await userEvent.click(screen.getByRole("button", { name: "Tools" }));
      await userEvent.click(await screen.findByText("Delete the last"));
      await screen.findByRole("alertdialog");
      await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
      await waitFor(() => expect(screen.getByRole("button", { name: "Tools" })).toHaveFocus());
    });
  });
  it("a question that another takes the place of is answered no, and the second waits for its own answer", async () => {
    const said: string[] = [];
    const T = () => {
      const [ask, node] = H.useConfirm(),
        put = (name: string) => void ask({ title: name, confirm: "Yes" }).then((yes) => said.push(`${name} ${yes}`));
      return (
        <>
          {node}
          <button type="button" onClick={() => (put("first"), put("second"))}>
            go
          </button>
        </>
      );
    };
    show(<T />);
    await userEvent.click(screen.getByText("go"));
    await waitFor(() => expect(said).toEqual(["first false"]));
    expect(screen.getByRole("alertdialog", { name: "second" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Yes" }));
    await waitFor(() => expect(said).toEqual(["first false", "second true"]));
  });
  it("the focus goes back to the row a panel shows now, not to the first one, and opens no words", async () => {
    const T = () => {
      const [on, setOn] = useState<string | null>(null);
      return (
        <>
          {["A", "B"].map((n) => (
            <H.IconButton key={n} label={n} icon="x" onClick={() => setOn(n)} />
          ))}
          {on && (
            <H.SidePanel title={`Order ${on}`} panelKey={on} onClose={() => setOn(null)}>
              x
            </H.SidePanel>
          )}
        </>
      );
    };
    show(<T />);
    await userEvent.click(screen.getByRole("button", { name: "A" }));
    await userEvent.click(screen.getByRole("button", { name: "B" }));
    expect(screen.getByRole("heading", { name: "Order B" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.getByRole("button", { name: "B" })).toHaveFocus());
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
  it("a panel moved on from a question in it goes back to the row, not to nothing", async () => {
    const T = () => {
      const [ask, node] = H.useConfirm(),
        [on, setOn] = useState<string | null>(null);
      return (
        <>
          {node}
          <button type="button" onClick={() => setOn("A")}>
            row
          </button>
          {on && (
            <H.SidePanel title={`Order ${on}`} panelKey={on} onClose={() => setOn(null)}>
              <button type="button" onClick={async () => (await ask({ title: "Sure?", confirm: "Yes" })) && setOn("B")}>
                finish
              </button>
            </H.SidePanel>
          )}
        </>
      );
    };
    show(<T />);
    await userEvent.click(screen.getByText("row"));
    await userEvent.click(screen.getByText("finish"));
    await userEvent.click(screen.getByRole("button", { name: "Yes" }));
    expect(await screen.findByRole("heading", { name: "Order B" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.getByText("row")).toHaveFocus());
  });
  it("a panel opened from a line of a menu goes back to the button of that menu", async () => {
    const T = () => {
      const [on, setOn] = useState(false);
      return (
        <>
          <H.Menu
            trigger={<H.IconButton label="More" icon="x" />}
            items={[{ label: "Open", onSelect: () => setOn(true) }]}
          />
          {on && (
            <H.SidePanel title="Order" onClose={() => setOn(false)}>
              x
            </H.SidePanel>
          )}
        </>
      );
    };
    show(<T />);
    await userEvent.click(screen.getByRole("button", { name: "More" }));
    await userEvent.click(await screen.findByRole("menuitem"));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Order" })).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.getByRole("button", { name: "More" })).toHaveFocus());
  });
  it("a question in a panel that was open from the start goes back to its title", async () => {
    const T = () => {
      const [ask, node] = H.useConfirm(),
        [has, setHas] = useState(true);
      return (
        <>
          {node}
          <H.SidePanel title="Order" onClose={() => {}}>
            {has && (
              <button
                type="button"
                onClick={async () => (await ask({ title: "Sure?", confirm: "Yes" })) && setHas(false)}
              >
                remove
              </button>
            )}
          </H.SidePanel>
        </>
      );
    };
    show(<T />);
    await userEvent.click(screen.getByText("remove"));
    await userEvent.click(screen.getByRole("button", { name: "Yes" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Order" })).toHaveFocus());
  });
  it("a menu closed gives the focus back to its icon and opens no words", async () => {
    show(<H.Menu trigger={<H.IconButton label="More" icon="x" />} items={[{ label: "Copy", onSelect: () => {} }]} />);
    await userEvent.click(screen.getByRole("button", { name: "More" }));
    await screen.findByRole("menuitem");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menuitem")).toBeNull());
    await waitFor(() => expect(screen.getByRole("button", { name: "More" })).toHaveFocus());
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
  it("a question asked from a right-click menu gives the focus back to the row that was pressed", async () => {
    const T = () => {
      const [ask, node] = H.useConfirm();
      return (
        <>
          {node}
          <H.ContextMenu items={[{ label: "Delete", onSelect: () => void ask({ title: "Sure?", confirm: "Yes" }) }]}>
            <div>
              <button type="button">row 1</button>
              <button type="button">row 2</button>
            </div>
          </H.ContextMenu>
        </>
      );
    };
    show(<T />);
    fireEvent.contextMenu(screen.getByText("row 2"));
    await userEvent.click(await screen.findByRole("menuitem"));
    await screen.findByRole("alertdialog");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.getByText("row 2")).toHaveFocus());
  });
  it("a side panel takes the focus to its title and Escape closes it", async () => {
    const f = vi.fn();
    show(
      <H.SidePanel title="WO-1" onClose={f}>
        x
      </H.SidePanel>,
    );
    expect(screen.getByRole("heading", { name: "WO-1" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    expect(f).toHaveBeenCalled();
  });
  it("a message offers undo", async () => {
    const f = vi.fn();
    const T = () => {
      const toast = H.useToast();
      return (
        <button type="button" onClick={() => toast("Deleted", { undo: f })}>
          go
        </button>
      );
    };
    show(<T />);
    await userEvent.click(screen.getByText("go"));
    await userEvent.click(await screen.findByRole("button", { name: "Undo" }));
    expect(f).toHaveBeenCalled();
  });
});
describe("table", () => {
  const table = (p: Partial<H.DataTableProps<Row>> = {}, c: Partial<H.HadiConfig> = {}) =>
    show(<H.DataTable label="Things" noun="things" rows={rows} columns={columns} rowKey={(r) => r.id} {...p} />, c);
  it("sorts numbers as numbers and leaves the unknown last both ways", async () => {
    table();
    const head = screen.getByRole("button", { name: "Count" });
    await userEvent.click(head);
    expect(names()).toEqual(["Radiator", "Tank", "Cabinet"]);
    await userEvent.click(head);
    expect(names()).toEqual(["Tank", "Radiator", "Cabinet"]);
  });
  it("says how it is sorted", async () => {
    table();
    await userEvent.click(screen.getByRole("button", { name: "Name" }));
    expect(screen.getByRole("columnheader", { name: /Name/ })).toHaveAttribute("aria-sort", "ascending");
  });
  it("keeps the person's layout in this browser", async () => {
    const { unmount } = table({ name: "x" });
    await userEvent.click(screen.getByRole("button", { name: "Name" }));
    unmount();
    table({ name: "x" });
    expect(names()).toEqual(["Cabinet", "Radiator", "Tank"]);
  });
  const heads = () => screen.getAllByRole("rowheader").map((c) => c.textContent?.trim());
  it("puts rows under their groups, each with its count and total, in the order of their first rows", async () => {
    table({ groupBy: { key: (r) => `Line ${r.line}` } });
    expect(heads()).toEqual(["Line A 2 things", "Tank", "Radiator", "Line B 1 things", "Cabinet"]);
    expect(screen.getByText("Line A").closest("tr")).toHaveTextContent("12");
    await userEvent.click(screen.getByRole("button", { name: "Name" }));
    expect(heads()).toEqual(["Line B 1 things", "Cabinet", "Line A 2 things", "Radiator", "Tank"]);
  });
  it("closes a group, and starts it closed where the application says so", async () => {
    table({ groupBy: { key: (r) => r.line, closed: (_, of) => of.length === 1 } });
    expect(heads()).toEqual(["A 2 things", "Tank", "Radiator", "B 1 things"]);
    await userEvent.click(screen.getByRole("button", { name: /^A:/ }));
    await userEvent.click(screen.getByRole("button", { name: /^B:/ }));
    expect(heads()).toEqual(["A 2 things", "B 1 things", "Cabinet"]);
    await userEvent.click(screen.getByRole("button", { name: "Open all" }));
    expect(heads()).toHaveLength(5);
    await userEvent.click(screen.getByRole("button", { name: "Close all" }));
    expect(heads()).toHaveLength(2);
  });
  it("a value the table is filtered by stays in the list when no row has it any more", async () => {
    const at = (list: Row[]) => (
      <H.HadiProvider theme="light">
        <H.DataTable label="Orders" rows={list} columns={columns} rowKey={(r) => r.id} />
      </H.HadiProvider>
    );
    const { rerender } = render(at(rows));
    await userEvent.click(screen.getByRole("button", { name: "Filter: Line" }));
    await userEvent.click(screen.getByRole("checkbox", { name: /^A/ }));
    await userEvent.click(screen.getByRole("checkbox", { name: /^B/ }));
    rerender(at(rows.filter((r) => r.line !== "B")));
    const gone = screen.getByRole("checkbox", { name: /^B/ });
    expect(gone).toBeChecked();
    expect(gone.closest("label")).toHaveTextContent("B0");
    await userEvent.click(gone);
    expect(screen.queryByRole("checkbox", { name: /^B/ })).toBeNull();
    expect(screen.getByRole("checkbox", { name: /^A/ })).toBeChecked();
  });
  it("a filter or a change of the rows does not close a group that is open", async () => {
    const T = () => {
      const [all, set] = useState(rows);
      return (
        <>
          <button type="button" onClick={() => set(all.map((r) => ({ ...r, n: 1 })))}>
            finish
          </button>
          <H.DataTable
            label="t"
            rows={all}
            columns={columns}
            rowKey={(r) => r.id}
            groupBy={{ key: (r) => r.line, closed: (_, of) => of.every((r) => r.n !== null && r.n < 5) }}
          />
        </>
      );
    };
    show(<T />);
    await userEvent.click(screen.getByRole("button", { name: "Filter: Count" }));
    await userEvent.click(screen.getByRole("checkbox", { name: /^2/ }));
    await userEvent.keyboard("{Escape}");
    expect(heads()).toEqual(["A 1 row", "Radiator"]);
    await userEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    await userEvent.click(screen.getByText("finish"));
    expect(heads()).toHaveLength(5);
  });
  it("a filter opens the groups that hold what it found, and afterwards each is as it was", async () => {
    table({ groupBy: { key: (r) => r.line, closed: () => true } });
    const filter = async (header: string, value: RegExp) => {
      await userEvent.click(screen.getByRole("button", { name: `Filter: ${header}` }));
      await userEvent.click(screen.getByRole("checkbox", { name: value }));
      await userEvent.keyboard("{Escape}");
    };
    await userEvent.click(screen.getByRole("button", { name: /^B:/ }));
    expect(heads()).toEqual(["A 2 things", "B 1 things", "Cabinet"]);
    await filter("Name", /^Tank/);
    await filter("Name", /^Cabinet/);
    expect(heads()).toEqual(["A 1 things", "Tank", "B 1 things", "Cabinet"]);
    // Closed by hand it stays closed, until the filter is another one: what that finds would be hidden.
    await userEvent.click(screen.getByRole("button", { name: /^A:/ }));
    expect(heads()).toEqual(["A 1 things", "B 1 things", "Cabinet"]);
    await filter("Name", /^Radiator/);
    // All three are chosen, so nothing is held back.
    expect(heads()).toEqual(["A 2 things", "B 1 things", "Cabinet"]);
    await filter("Name", /^Cabinet/);
    expect(heads()).toEqual(["A 2 things", "Tank", "Radiator"]);
    await userEvent.click(screen.getByRole("button", { name: "Close all" }));
    expect(heads()).toEqual(["A 2 things"]);
    await userEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(heads()).toEqual(["A 2 things", "B 1 things", "Cabinet"]);
  });
  it("closed by hand under a filter, a group opens again under the same filter later, and stays open when only its rows are left", async () => {
    const at = (list = rows) => (
      <H.HadiProvider theme="light">
        <H.DataTable
          label="t"
          noun={{ one: "row", other: "rows" }}
          rows={list}
          columns={columns}
          rowKey={(r) => r.id}
          groupBy={{ key: (r) => r.line, closed: () => true }}
        />
      </H.HadiProvider>
    );
    const { rerender } = render(at());
    const tank = async () => {
      await userEvent.click(screen.getByRole("button", { name: "Filter: Name" }));
      await userEvent.click(screen.getByRole("checkbox", { name: /^Tank/ }));
      await userEvent.keyboard("{Escape}");
    };
    await tank();
    await userEvent.click(screen.getByRole("button", { name: "Close all" }));
    expect(heads()).toEqual(["A 1 row"]);
    await userEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(heads()).toEqual(["A 2 rows", "B 1 row"]);
    await tank();
    expect(heads()).toEqual(["A 1 row", "Tank"]);
    rerender(at(rows.slice(0, 1)));
    expect(heads()).toEqual(["A 1 row", "Tank"]);
  });
  it("a row opened under a filter is still in sight when the filter goes, and one that leaves and comes back opens nothing", async () => {
    const seen = vi.fn(),
      was = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = seen;
    try {
      const at = (openKey: string | null, filters: Record<string, string[]>, list = rows) => (
        <H.HadiProvider theme="light">
          <H.DataTable
            label="t"
            noun={{ one: "row", other: "rows" }}
            rows={list}
            columns={columns}
            rowKey={(r) => r.id}
            openKey={openKey}
            state={{ ...H.emptyState, filters }}
            onState={() => {}}
            groupBy={{ key: (r) => r.line, closed: () => true }}
          />
        </H.HadiProvider>
      );
      const { rerender } = render(at(null, { name: ["Tank"] }));
      rerender(at("a", { name: ["Tank"] }));
      rerender(at("a", {}));
      expect(heads()).toEqual(["A 2 rows", "Tank", "Radiator", "B 1 row"]);
      await userEvent.click(screen.getByRole("button", { name: /^A:/ }));
      await act(() => new Promise((r) => setTimeout(r, 300)));
      seen.mockClear();
      rerender(at("a", {}, rows.slice(1)));
      rerender(at("a", {}));
      await act(() => new Promise((r) => setTimeout(r, 300)));
      expect(heads()).toEqual(["A 2 rows", "B 1 row"]);
      expect(seen).not.toHaveBeenCalled();
    } finally {
      Element.prototype.scrollIntoView = was;
    }
  });
  it("a filter of the page's own opens the groups too, from the start as well, and which start closed is asked of all rows", async () => {
    const asked = vi.fn((_: string, of: Row[]) => of.length === 2),
      at = (name: string) => (
        <H.HadiProvider theme="light">
          <H.DataTable
            label="t"
            noun={{ one: "row", other: "rows" }}
            rows={rows.filter((r) => r.name.includes(name))}
            columns={columns}
            rowKey={(r) => r.id}
            groupBy={{ key: (r) => r.line, closed: asked, narrowed: name }}
          />
        </H.HadiProvider>
      );
    const { rerender } = render(at("Tank"));
    expect(heads()).toEqual(["A 1 row", "Tank"]);
    expect(asked).not.toHaveBeenCalled();
    rerender(at(""));
    expect(heads()).toEqual(["A 2 rows", "B 1 row", "Cabinet"]);
    rerender(at("a"));
    expect(heads()).toHaveLength(5);
    await userEvent.click(screen.getByRole("button", { name: /^A:/ }));
    expect(heads()).toEqual(["A 2 rows", "B 1 row", "Cabinet"]);
    rerender(at("Radiator"));
    expect(heads()).toEqual(["A 1 row", "Radiator"]);
    rerender(at(""));
    expect(heads()).toEqual(["A 2 rows", "B 1 row", "Cabinet"]);
  });
  it("the group of the row in the side panel opens with it, also when the rows come later, and can be closed", async () => {
    const at = (openKey: string | null, list = rows) => (
      <H.HadiProvider theme="light">
        <H.DataTable
          label="t"
          noun={{ one: "row", other: "rows" }}
          rows={list}
          columns={columns}
          rowKey={(r) => r.id}
          openKey={openKey}
          groupBy={{ key: (r) => r.line, closed: () => true }}
        />
      </H.HadiProvider>
    );
    const { rerender } = render(at("b", []));
    rerender(at("b"));
    expect(heads()).toEqual(["A 2 rows", "B 1 row", "Cabinet"]);
    await userEvent.click(screen.getByRole("button", { name: /^B:/ }));
    rerender(at("b", [...rows]));
    expect(heads()).toEqual(["A 2 rows", "B 1 row"]);
    rerender(at("c"));
    expect(heads()).toEqual(["A 2 rows", "Tank", "Radiator", "B 1 row"]);
    // The row one comes back to stays in sight.
    rerender(at(null));
    expect(heads()).toHaveLength(4);
  });
  it("the name of a table stands in the page, for a rule of its own", () => {
    const { container } = table({ name: "orders" });
    expect(container.querySelector(".hd-table-wrap")).toHaveAttribute("data-table", "orders");
    cleanup();
    expect(table().container.querySelector("[data-table]")).toBeNull();
  });
  it("rows without a group stand together under a dash, and pages are left aside", () => {
    table({ groupBy: { key: (r) => (r.line === "A" ? (undefined as unknown as string) : r.line) }, pageSize: 1 });
    expect(heads()).toEqual(["— 2 things", "Tank", "Radiator", "B 1 things", "Cabinet"]);
    expect(screen.queryByRole("button", { name: "Next" })).toBeNull();
  });
  it("a pinned column with a total keeps it in the group's row", () => {
    table({ groupBy: { key: (r) => r.line }, columns: columns.map((c) => ({ ...c, pinned: c.id !== "line" })) });
    expect(screen.getByRole("button", { name: /^A:/ }).closest("tr")).toHaveTextContent("12");
  });
  it("the tick in the head leaves closed groups alone, that of a group takes its rows and the bar says so", async () => {
    const f = vi.fn();
    table({
      groupBy: { key: (r) => r.line, closed: (k) => k === "A" },
      bulk: (r) => (
        <button type="button" onClick={() => f(r.map((x) => x.id))}>
          Move
        </button>
      ),
    });
    await userEvent.click(screen.getByRole("checkbox", { name: "Choose all rows" }));
    await userEvent.click(screen.getByText("Move"));
    expect(f).toHaveBeenLastCalledWith(["b"]);
    await userEvent.click(screen.getByRole("checkbox", { name: "Choose the group: A" }));
    expect(screen.getByText("2 of them in closed groups")).toBeInTheDocument();
    await userEvent.click(screen.getByText("Move"));
    expect(f).toHaveBeenLastCalledWith(["a", "b", "c"]);
  });
  it("with a server a group shows no count and no total, since it may go on on the next page", () => {
    table({
      groupBy: { key: (r) => r.line },
      server: { total: 500, pageSize: 3 },
      state: H.emptyState,
      onState: () => {},
    });
    expect(heads()).toEqual(["A", "Tank", "Radiator", "B", "Cabinet"]);
    expect(screen.queryByText("12")).toBeNull();
  });
  it("exports the rows without the heads of their groups, closed ones too", async () => {
    const f = vi.fn();
    table({ groupBy: { key: (r) => r.line, closed: () => true }, onExport: f });
    await userEvent.click(screen.getByRole("button", { name: "Export" }));
    expect(f.mock.calls[0]![0].map((r: Row) => r.id)).toEqual(["a", "c", "b"]);
  });
  it("keeps layout, views and size in the application's store, and nothing in the browser", async () => {
    const kept = new Map<string, unknown>([
      ["table.x", { ...H.emptyState, sort: [{ id: "name", desc: false }] }],
      ["zoom.table.x", 1.25],
      ["views.x", [{ name: "Mine", state: H.emptyState }]],
    ]);
    const store: H.HadiStore = { read: (k) => kept.get(k), write: (k, v) => void kept.set(k, v) };
    table({ name: "x" }, { store });
    expect(names()).toEqual(["Cabinet", "Radiator", "Tank"]);
    expect(screen.getByText("125%")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Name" }));
    expect(kept.get("table.x")).toMatchObject({ sort: [{ id: "name", desc: true }] });
    await userEvent.click(screen.getByRole("button", { name: "Larger" }));
    expect(kept.get("zoom.table.x")).toBeGreaterThan(1.25);
    await userEvent.click(screen.getByRole("button", { name: "Views" }));
    expect(screen.getByRole("button", { name: "Mine" })).toBeInTheDocument();
    await userEvent.type(screen.getByRole("textbox", { name: /view/i }), "Late{Enter}");
    expect(kept.get("views.x")).toMatchObject([{ name: "Mine" }, { name: "Late" }]);
    expect(localStorage).toHaveLength(0);
  });
  it("reads again when the application gives another store, such as once the account has answered", () => {
    const store = (sort: H.Sort[]): H.HadiStore => ({
      read: (k) => (k === "table.x" ? { ...H.emptyState, sort } : undefined),
      write: () => {},
    });
    const T = ({ s }: { s: H.HadiStore }) => (
      <H.HadiProvider store={s}>
        <H.HadiProvider>
          <H.DataTable label="t" name="x" zoom={false} rows={rows} columns={columns} rowKey={(r) => r.id} />
        </H.HadiProvider>
      </H.HadiProvider>
    );
    const { rerender } = render(<T s={store([])} />);
    expect(names()).toEqual(["Tank", "Cabinet", "Radiator"]);
    rerender(<T s={store([{ id: "name", desc: true }])} />);
    expect(names()).toEqual(["Tank", "Radiator", "Cabinet"]);
  });
  it("a page the server drew is taken over without a fault, and then shows what this browser kept", async () => {
    const page = (
      <H.HadiProvider theme="light">
        <H.DataTable label="t" name="x" rows={rows} columns={columns} rowKey={(r) => r.id} />
      </H.HadiProvider>
    );
    const box = document.createElement("div");
    document.body.append(box);
    const kept = localStorage;
    vi.stubGlobal("localStorage", undefined);
    box.innerHTML = renderToString(page);
    vi.stubGlobal("localStorage", kept);
    localStorage.setItem("hadi.zoom.table.x", "1.5");
    const fault = vi.fn();
    const root = await act(async () => hydrateRoot(box, page, { onRecoverableError: fault }));
    expect(fault).not.toHaveBeenCalled();
    expect(within(box).getByText("150%")).toBeInTheDocument();
    await act(async () => root.unmount());
    box.remove();
    vi.unstubAllGlobals();
  });
  it("lets the server sort", async () => {
    const f = vi.fn();
    table({ server: { total: 500, pageSize: 3 }, state: H.emptyState, onState: f });
    await userEvent.click(screen.getByRole("button", { name: "Name" }));
    expect(names()).toEqual(["Tank", "Cabinet", "Radiator"]);
    expect(f).toHaveBeenCalledWith(expect.objectContaining({ sort: [{ id: "name", desc: false }] }));
  });
  it("counts chosen rows and gives them to the action", async () => {
    const f = vi.fn();
    table({
      bulk: (r) => (
        <button type="button" onClick={() => f(r.map((x) => x.id))}>
          Move {r.length}
        </button>
      ),
    });
    await userEvent.click(screen.getAllByRole("checkbox")[1]!);
    await userEvent.click(screen.getByText("Move 1"));
    expect(f).toHaveBeenCalledWith(["a"]);
  });
  it("gives the action every chosen row, those of other pages of a server too, as they were last seen", async () => {
    const f = vi.fn();
    const pages: Record<number, Row[]> = {
      1: [
        { id: "1", name: "One", n: 1, line: "A" },
        { id: "2", name: "Two", n: 2, line: "A" },
      ],
      2: [
        { id: "3", name: "Three", n: 3, line: "A" },
        { id: "4", name: "Four", n: 4, line: "A" },
      ],
    };
    const T = () => {
      const [state, set] = useState(H.emptyState),
        [fresh, turn] = useState(false);
      const at = pages[state.page]!;
      return (
        <>
          <button type="button" onClick={() => turn(true)}>
            newer
          </button>
          <H.DataTable
            label="Things"
            rows={fresh ? at.map((r) => ({ ...r, name: `${r.name} again` })) : at}
            columns={columns}
            rowKey={(r) => r.id}
            server={{ total: 4, pageSize: 2 }}
            state={state}
            onState={set}
            bulk={(r, clear) => (
              <button
                type="button"
                onClick={() => {
                  f(r.map((x) => `${x.id} ${x.name}`));
                  clear();
                }}
              >
                Move {r.length}
              </button>
            )}
          />
        </>
      );
    };
    show(<T />);
    await userEvent.click(screen.getByRole("checkbox", { name: /all/ }));
    expect(screen.queryByText(/not on this page/)).toBeNull();
    await userEvent.click(screen.getByText("newer"));
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("2 of them not on this page")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("checkbox", { name: /Three/ }));
    expect(screen.getByRole("region", { name: /3 chosen/ })).toBeInTheDocument();
    await userEvent.click(screen.getByText("Move 3"));
    expect(f).toHaveBeenCalledWith(["1 One again", "2 Two again", "3 Three again"]);
    expect(screen.queryByText(/chosen/)).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Previous" }));
    for (const box of screen.getAllByRole("checkbox")) expect(box).not.toBeChecked();
  });
  it("a chosen row that is gone is not given to the action, where the table holds all of them", async () => {
    const bulk = (r: Row[]) => <b>Move {r.length}</b>;
    const { rerender } = table({ bulk, pageSize: 2 });
    for (const box of screen.getAllByRole("checkbox").slice(1)) await userEvent.click(box);
    expect(screen.getByText("Move 2")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("2 of them not on this page")).toBeInTheDocument();
    rerender(
      <H.HadiProvider theme="light">
        <H.ToastProvider>
          <H.DataTable label="Things" rows={rows.slice(1)} columns={columns} rowKey={(r) => r.id} bulk={bulk} />
        </H.ToastProvider>
      </H.HadiProvider>,
    );
    expect(screen.getByText("Move 1")).toBeInTheDocument();
  });
  it("shows loading, failure and nothing apart", () => {
    const { rerender } = table({ rows: [], loading: true });
    expect(screen.getByText("Loading: Things")).toBeInTheDocument();
    const again = (p: object) =>
      rerender(
        <H.HadiProvider>
          <H.DataTable label="t" rows={[] as Row[]} columns={columns} rowKey={(r) => r.id} {...p} />
        </H.HadiProvider>,
      );
    again({ error: { title: "No connection" } });
    expect(screen.getByRole("alert")).toHaveTextContent("No connection");
    again({ empty: <b>None yet</b> });
    expect(screen.getByText("None yet")).toBeInTheDocument();
  });
  it("draws only the rows in view of 5,000", () => {
    const many = Array.from({ length: 5000 }, (_, i) => ({ id: String(i), name: `n${i}`, n: i, line: "A" }));
    table({ rows: many, fill: true });
    expect(screen.getAllByRole("row").length).toBeLessThan(120);
  });
  /** jsdom lays nothing out: the box that scrolls gets a height here, and a row that is open one of its own. */
  const tall = (box = 600, open = 200) => {
    vi.spyOn(Element.prototype, "clientHeight", "get").mockImplementation(function (this: Element) {
      return this.classList.contains("hd-scroll") ? box : 0;
    });
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      return { height: this.classList.contains("hd-expanded") ? open : 0, width: 0, top: 0, left: 0 } as DOMRect;
    });
  };
  afterEach(() => void vi.restoreAllMocks());
  it("draws only the rows in view while one of them is open, and keeps the open one", async () => {
    const many = Array.from({ length: 5000 }, (_, i) => ({ id: String(i), name: `n${i}`, n: i, line: "A" }));
    tall();
    table({ rows: many, fill: true, expand: (r) => <p>More about {r.name}</p> });
    const drawn = () => document.querySelectorAll("tbody tr[data-row]").length,
      height = () =>
        [...document.querySelectorAll<HTMLElement>("tbody tr")].reduce(
          (n, r) =>
            n +
            (r.hasAttribute("data-row")
              ? 44
              : r.className === "hd-expanded"
                ? 200
                : Number.parseFloat((r.firstElementChild as HTMLElement).style.blockSize)),
          0,
        );
    expect(drawn()).toBeGreaterThan(10);
    expect(drawn()).toBeLessThan(60);
    expect(height()).toBe(5000 * 44);
    await userEvent.click(screen.getByRole("button", { name: "Details: n3" }));
    expect(screen.getByText("More about n3")).toBeInTheDocument();
    expect(drawn()).toBeLessThan(60);
    expect(height()).toBe(5000 * 44 + 200);
    // Far down the list the open row is still there, so what was typed in it is not lost, and the height is the same.
    const box = document.querySelector<HTMLElement>(".hd-scroll")!;
    box.scrollTop = 100_000;
    fireEvent.scroll(box);
    expect(screen.getByRole("button", { name: "Details: n2270" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Details: n100" })).toBeNull();
    expect(screen.getByText("More about n3")).toBeInTheDocument();
    expect(drawn()).toBeLessThan(60);
    expect(height()).toBe(5000 * 44 + 200);
  });
  it("never adds up one page as if it were all: with a server the totals come from the application", () => {
    const foot = () => document.querySelector("tfoot")?.textContent;
    const server = { total: 500, pageSize: 3 };
    const { unmount } = table({ server });
    expect(foot()).toBeUndefined();
    unmount();
    const second = table({ server: { ...server, totals: { n: 98765 } } });
    expect(foot()).toBe("98,765");
    second.unmount();
    table();
    expect(foot()).toBe("12");
  });
  it("no formula hides behind a space, a sign that cannot be seen, or a wide sign", () => {
    const cell = (name: string) => {
      const line = H.toCsv([{ id: "1", name, n: null, line: "" }], [columns[0]!])
        .split("\r\n")
        .slice(1)
        .join("\r\n");
      return line.replace(/^"|"$/g, "");
    };
    for (const bad of [
      "=1+1",
      "+1+1",
      "-1+1",
      "@SUM(1)",
      " =1+1",
      "\u00a0=1+1",
      "\t=1",
      "\r=1",
      "\n=1",
      "\u200b=1",
      "\ufeff=1",
      "\u0000=1",
      "\u200f+1",
      "\u3164=1",
      "\u2800=1",
      "\u034f=1",
      " \t @a",
      "＝1+1",
      "＋1",
      "－1",
      "＠a",
    ])
      expect(cell(bad), JSON.stringify(bad)).toMatch(/^'/);
    for (const fine of ["Tank", " Tank", "a=b", "-4", "-4.5", "1-2", "", "قطعة", "\u200fقطعة"])
      expect(cell(fine), JSON.stringify(fine)).toBe(fine);
    // A program that parts at the semicolon must not find a cell inside this one.
    expect(H.toCsv([], [{ id: "x", header: "a;=1+1", value: () => "" }])).toContain('"a;=1+1"');
    // The head of a column is a cell too.
    expect(H.toCsv([], [{ id: "x", header: " =1", value: () => "" }])).toContain("' =1");
  });
  it("writes a file a spreadsheet can open, and no formula from a cell", () => {
    const csv = H.toCsv([{ id: "1", name: '=HYPERLINK("x")', n: -4, line: 'a "b", c' }], columns);
    expect(csv).toContain("-4");
    expect(csv).toContain('"a ""b"", c"');
    expect(csv).not.toMatch(/(^|[,\n]|")=HYPER/);
  });
});
describe("a table with many columns", () => {
  interface Part {
    id: string;
    asked: number;
    cut: number | null;
    has: boolean;
  }
  const parts: Part[] = [
    { id: "a", asked: 10, cut: 10, has: true },
    { id: "b", asked: 10, cut: 4, has: true },
    { id: "c", asked: 10, cut: 0, has: true },
    { id: "d", asked: 10, cut: null, has: true },
    { id: "e", asked: 10, cut: 7, has: false },
    { id: "f", asked: 1000, cut: 999, has: true },
  ];
  const cut: H.Column<Part> = {
    id: "cut",
    header: "Cut",
    group: "Frame",
    kind: "number",
    value: (r) => r.cut,
    applies: (r) => r.has,
    of: (r) => r.asked,
    total: "sum",
    about: { counts: "Cut so far" },
  };
  const id: H.Column<Part> = { id: "id", header: "Order", value: (r) => r.id, pinned: true };
  const table = (more: Partial<H.DataTableProps<Part>> = {}) =>
    show(<H.DataTable label="Parts" rows={parts} rowKey={(r) => r.id} columns={[id, cut]} {...more} />);
  const cell = (key: string) => document.querySelector<HTMLElement>(`tr[data-key="${key}"] [data-column="cut"]`)!;
  it("a figure fills its cell as far as it has come, and one that lacks a piece does not look done", () => {
    table();
    expect(["a", "b", "c", "d", "e", "f"].map((k) => cell(k).dataset.reach)).toEqual([
      "done",
      "part",
      undefined,
      undefined,
      undefined,
      "part",
    ]);
    expect(cell("b").style.getPropertyValue("--hd-reach")).toBe("40%");
    expect(cell("f").style.getPropertyValue("--hd-reach")).toBe("85%");
    // 0 is said, what is not known is a dash, and both are pale.
    expect([cell("c"), cell("d")].map((e) => [e.textContent, e.hasAttribute("data-empty")])).toEqual([
      ["0", true],
      ["—", true],
    ]);
  });
  it("what a column does not say of a row is empty and counts nowhere: total, filter, export", async () => {
    const onExport = vi.fn((all: Part[], columns: H.Column<Part>[]) => H.toCsv(all, columns));
    table({ onExport });
    expect(cell("e")).toHaveTextContent(/^Not part of this row$/);
    expect(cell("e").dataset.copy).toBe("");
    expect(document.querySelector('tfoot [data-column="cut"]')).toHaveTextContent(/^1,013$/);
    await userEvent.click(screen.getByRole("button", { name: "Export" }));
    expect(onExport.mock.results[0]!.value).not.toContain("7");
    await userEvent.click(screen.getByRole("button", { name: "Filter: Cut" }));
    const offered = [...document.querySelectorAll(".hd-values label")].map((e) => e.textContent);
    expect(offered).not.toContain("71");
    // Under the dash stands what is not known, and not what does not belong.
    expect(offered).toContain("—1");
  });
  it("a file written with the application's own columns leaves it out too", () => {
    const own: H.Column<Part> = { ...cut, value: (r) => (r.has ? r.cut : Number.parseInt("asked", 10)) };
    expect(H.toCsv(parts, [id, own]).trim().split(/\r?\n/)[5]).toBe("e,");
  });
  it("a total stands only where the column speaks of a row", () => {
    table({ groupBy: { key: (r) => (r.has ? "with" : "without") } });
    const totals = [...document.querySelectorAll('tr.hd-group [data-column="cut"]')].map((e) => e.textContent);
    expect(totals).toEqual(["1,013", ""]);
  });
  const levels = (
    list: [string, number | null, number | null][],
    more: Partial<H.Column<(typeof list)[number]>> = {},
  ) =>
    show(
      <H.DataTable
        label="Machines"
        rows={list}
        rowKey={(r) => r[0]}
        columns={[
          { id: "id", header: "Machine", value: (r) => r[0] },
          { id: "day", header: "Monday", kind: "number", value: (r) => r[1], level: { usual: (r) => r[2] }, ...more },
        ]}
      />,
    );
  const day = (key: string) => document.querySelector<HTMLElement>(`tr[data-key="${key}"] [data-column="day"]`)!;
  it("a figure beside its usual: half and double are still usual, and under and over say so in words", () => {
    levels([
      ["half", 50, 100],
      ["under", 49, 100],
      ["double", 200, 100],
      ["over", 201, 100],
      ["zero", 0, 100],
      ["back", -5, 100],
      ["unknown", null, 100],
      ["no usual", 70, null],
      ["usual 0", 70, 0],
    ]);
    const told = (k: string) => [day(k).dataset.level, day(k).style.getPropertyValue("--hd-level"), day(k).textContent];
    expect(told("half")).toEqual(["usual", "50%", "50"]);
    expect(told("under")).toEqual(["under", "49%", "49, under half of the usual 100"]);
    expect(told("double")).toEqual(["usual", "100%", "200"]);
    expect(told("over")).toEqual(["over", "100%", "201, over double the usual 100"]);
    expect(told("zero").slice(0, 2)).toEqual(["under", "0%"]);
    expect(told("back").slice(0, 2)).toEqual(["under", "0%"]);
    for (const k of ["unknown", "no usual", "usual 0"]) expect(day(k)).not.toHaveAttribute("data-level");
    // What is copied is the figure, without the words.
    expect(day("over").dataset.copy).toBe("201");
    expect(screen.getByText("Full: the usual")).toBeInTheDocument();
  });
  it("only the side that is not the good one has the colour of a warning", () => {
    const list: [string, number, number][] = [
      ["under", 10, 100],
      ["over", 300, 100],
    ];
    const good = () => ["under", "over"].map((k) => day(k).hasAttribute("data-good"));
    levels(list).unmount();
    levels(list, { level: { usual: (r) => r[2], better: "more" } });
    expect(good()).toEqual([false, true]);
    expect(screen.getByText("Over double")).toHaveAttribute("data-good");
    expect(screen.getByText("Under half")).not.toHaveAttribute("data-good");
    cleanup();
    levels(list, { level: { usual: (r) => r[2], better: "less" } });
    expect(good()).toEqual([true, false]);
    cleanup();
    levels(list);
    expect(good()).toEqual([false, false]);
  });
  it("a level gives way to `of`, asks nothing of a row the column does not speak of, and leaves no key without itself", () => {
    const usual = vi.fn(() => 100);
    levels([["a", 10, 100]], { level: { usual }, of: () => 20 });
    expect(day("a")).not.toHaveAttribute("data-level");
    expect(day("a").dataset.reach).toBe("part");
    expect(screen.queryByText("Full: the usual")).toBeNull();
    cleanup();
    levels([["a", 10, 100]], { level: { usual }, applies: () => false });
    expect(day("a")).not.toHaveAttribute("data-level");
    expect(usual).not.toHaveBeenCalled();
  });
  it("the column of now is marked from its head to its cells, and said", () => {
    levels([["a", 10, 100]], { now: true });
    expect(screen.getByRole("columnheader", { name: /Monday/ })).toHaveAttribute("aria-current", "true");
    expect(day("a")).toHaveAttribute("data-now");
  });
  const bars = (list: [string, number | null, number][], bar: H.Bar<(typeof list)[number]>) => {
    cleanup();
    show(
      <H.DataTable
        label="Orders"
        rows={list}
        rowKey={(r) => r[0]}
        columns={[
          { id: "id", header: "Order", value: (r) => r[0] },
          { id: "day", header: "Days late", kind: "number", value: (r) => r[1], bar, paleZero: true },
        ]}
      />,
    );
    return (key: string) => day(key).querySelector<HTMLElement>(".hd-cellbar");
  };
  it("a figure as a bar: held to the largest, to a number, or to the row's own whole", () => {
    const list: [string, number | null, number][] = [
        ["most", 10, 20],
        ["half", 5, 20],
        ["none", 0, 20],
        ["unknown", null, 20],
        ["past", 30, 20],
      ],
      share = (e: HTMLElement | null) => e?.style.getPropertyValue("--share");
    let at = bars(list.slice(0, 4), {});
    expect(["most", "half", "none", "unknown"].map((k) => share(at(k)))).toEqual([
      "1.000",
      "0.500",
      undefined,
      undefined,
    ]);
    expect(day("none")).toHaveAttribute("data-empty");
    expect(day("most").textContent).toBe("10");
    at = bars(list, { to: 20, hue: (r) => (r[1]! > 9 ? "danger" : 2) });
    expect(share(at("half"))).toBe("0.250");
    expect(share(at("past"))).toBe("1.000");
    expect(at("past")!.querySelector("i")).toHaveAttribute("data-hue", "danger");
    expect(at("half")!.querySelector("i")).toHaveAttribute("data-hue", "3");
    // What is left of a whole is drawn, so a 0 of it has its track and nothing in it.
    at = bars(list, { to: (r) => r[2] });
    expect(share(at("none"))).toBe("0.000");
    expect(at("none")!.querySelector("i")).toBeNull();
    expect(at("unknown")).toBeNull();
    // An endless figure is no measure for the others.
    at = bars(
      [
        ["most", 10, 0],
        ["endless", Infinity, 0],
      ],
      {},
    );
    expect(share(at("most"))).toBe("1.000");
  });
  it("the bars leave the room of the longest words of their column", () => {
    const room = (cell?: H.Column<{ id: string; n: number }>["cell"]) => {
      cleanup();
      const { container } = show(
        <H.DataTable
          label="Orders"
          rows={[
            { id: "a", n: 12500 },
            { id: "b", n: 9.25 },
          ]}
          rowKey={(r) => r.id}
          columns={[{ id: "n", header: "Cost", kind: "number", value: (r) => r.n, bar: {}, cell }]}
        />,
      );
      return parseFloat(container.querySelector<HTMLElement>(".hd-cellbar")!.style.getPropertyValue("--room"));
    };
    // "12,500.25" at most, where the figures stand alone.
    expect(room()).toBeCloseTo(9.3);
    expect(room((r) => `EGP ${r.n.toFixed(2)}`)).toBeCloseTo(13.5);
    expect(room((r) => <b>{r.n}</b>)).toBeCloseTo(9.3);
    // One row without words does not end the asking.
    expect(room((r) => (r.id === "a" ? null : `${r.n} hours of work`))).toBeCloseTo(18.3);
    // Not every row of a long list is worded.
    cleanup();
    const cell = vi.fn((r: { id: string; n: number }) => `${r.n} h`);
    show(
      <H.DataTable
        label="Orders"
        rows={Array.from({ length: 2000 }, (_, i) => ({ id: `${i}`, n: i === 1999 ? 1000 : 1 + (i % 7) }))}
        rowKey={(r) => r.id}
        pageSize={5}
        columns={[{ id: "n", header: "Stopped", kind: "number", value: (r) => r.n, bar: {}, cell }]}
      />,
    );
    expect(cell.mock.calls.some(([r]) => r.n === 1000)).toBe(true);
    expect(cell.mock.calls.length).toBeLessThan(1900);
  });
  it("the colour of a table, of its application, and of a group whose row has a state of its own", () => {
    const { container } = show(
      <H.DataTable
        label="Orders"
        hue="main"
        rows={[
          { id: "a", late: true },
          { id: "b", late: false },
        ]}
        rowKey={(r) => r.id}
        rowTone={(r) => (r.late ? "danger" : undefined)}
        groupBy={{ key: () => "Hall", hue: () => 2, mark: () => <H.Sign name="works" /> }}
        columns={[{ id: "id", header: "Order", value: (r) => r.id }]}
      />,
    );
    expect(container.querySelector(".hd-table-wrap")).toHaveAttribute("data-hue", "0");
    expect(container.querySelector(".hd-group-name>.hd-sign")).not.toBeNull();
    const row = (key: string) => container.querySelector<HTMLElement>(`tr[data-key="${key}"]`)!;
    // The line of the row is that of its state, and its bars keep the colour of the group.
    expect(row("a")).not.toHaveAttribute("data-hue");
    expect(row("a").style.getPropertyValue("--row-hue")).toBe("var(--hd-hue-3)");
    expect(row("b")).toHaveAttribute("data-hue", "3");
  });
  it("a drawing stands over the word of a head and before a name, and the word stays the name", () => {
    levels([["a", 10, 100]], {
      sign: <H.Sign name="core" />,
      mark: () => <H.Sign name="reel" />,
      level: undefined,
    });
    const head = screen.getByRole("columnheader", { name: /Monday/ });
    expect(head.querySelector(".hd-th-sign .hd-sign")).toHaveAttribute("aria-hidden", "true");
    expect(day("a").querySelector(".hd-marked>.hd-sign")).not.toBeNull();
    expect(day("a").textContent).toBe("10");
  });
  it("a table without rows is one sentence, but not while it loads, has failed or is only filtered", () => {
    const none = (more: Partial<H.DataTableProps<{ id: string }>>) => {
      cleanup();
      show(
        <H.DataTable
          label="Orders"
          rows={[]}
          rowKey={(r) => r.id}
          columns={[{ id: "id", header: "Order", value: (r) => r.id }]}
          none="No late orders."
          toolbar={<button>Line 2</button>}
          {...more}
        />,
      );
      return !!screen.queryByText("No late orders.") && !screen.queryByRole("table");
    };
    expect(none({})).toBe(true);
    expect(screen.getByRole("button", { name: "Line 2" })).toBeInTheDocument();
    expect(none({ rows: [{ id: "a" }] })).toBe(false);
    expect(none({ loading: true })).toBe(false);
    expect(none({ error: { title: "Not read" } })).toBe(false);
    expect(screen.getByText("Not read")).toBeInTheDocument();
    // An empty page of a list that has others keeps its way to them.
    const server = { pageSize: 20 };
    expect(none({ server: { ...server, total: 60 } })).toBe(false);
    expect(none({ server: { ...server, total: 0 } })).toBe(true);
  });
  it("one sentence without rows does not hide a filter of the heads, nor stand over the window", async () => {
    const user = userEvent.setup();
    const list = (rows: { id: string }[]) => (
      <H.DataTable
        full
        label="Orders"
        rows={rows}
        rowKey={(r) => r.id}
        columns={[{ id: "id", header: "Order", value: (r) => r.id }]}
        none="No late orders."
      />
    );
    cleanup();
    show(
      <H.DataTable
        label="Orders"
        rows={[{ id: "a" }]}
        rowKey={(r) => r.id}
        columns={[{ id: "id", header: "Order", value: (r) => r.id }]}
        none="No late orders."
        state={{ ...H.emptyState, filters: { id: ["b"] } }}
        onState={() => {}}
      />,
    );
    expect(screen.queryByText("No late orders.")).toBeNull();
    expect(screen.getAllByRole("button", { name: "Clear filters" }).length).toBeGreaterThan(0);
    cleanup();
    const { rerender } = show(list([{ id: "a" }]));
    await user.click(screen.getByRole("button", { name: /full screen/i }));
    rerender(
      <H.HadiProvider theme="light">
        <H.ToastProvider>{list([])}</H.ToastProvider>
      </H.HadiProvider>,
    );
    // The table stays, with its way back.
    expect(screen.getByText("No late orders.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Back to the page" }));
    expect(screen.queryByRole("button", { name: /page|Full screen/ })).toBeNull();
    expect(screen.getByText("No late orders.")).toBeInTheDocument();
  });
  it("one mark for each person, said once, and words where there are too many", () => {
    const items = [
      { label: "came", count: 3, hue: "success" as const },
      { label: "on leave", count: 1, hollow: true },
      { label: "absent", count: 0 },
    ];
    show(<H.Tally label="Welding" items={items} />);
    const all = screen.getByRole("img", { name: "Welding: came 3, on leave 1" });
    expect(all.children).toHaveLength(4);
    cleanup();
    show(<H.Tally label="Welding" items={items} figure="3 of 4" />);
    expect(screen.getByText("3 of 4")).toBeInTheDocument();
    cleanup();
    show(<H.Tally label="Welding" items={[{ label: "came", count: 5000 }]} />);
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("came 5,000")).toBeInTheDocument();
    cleanup();
    show(<H.Tally label="Welding" items={[{ label: "came", count: Number.NaN }]} />);
    expect(screen.getByText("—")).toBeInTheDocument();
    cleanup();
    show(<H.Tally label="Welding" items={[{ label: "came", count: 0 }]} figure="0 of 4" />);
    expect(screen.getByText("0 of 4")).toBeInTheDocument();
  });
  it("a day alone among unknown ones is a dot, and only nothing known is a dash", () => {
    const { container } = show(<H.Spark label="Made" values={[1, null, 5, null, 3, 4]} />);
    expect(container.querySelectorAll("circle")).toHaveLength(3);
    cleanup();
    show(<H.Spark label="Made" values={[null, 5, null]} />);
    expect(screen.getByRole("img", { name: "Made: 5" }).querySelectorAll("circle")).toHaveLength(1);
    cleanup();
    show(<H.Spark label="Made" values={[null, null]} />);
    expect(screen.getByText("—")).toBeInTheDocument();
  });
  it("the name of a group runs on over the columns beside a pinned one, up to the first total", () => {
    const list = ["a", "b"].map((id) => ({ id }));
    const runs = (total: number, more: Partial<H.DataTableProps<{ id: string }>> = {}) => {
      show(
        <H.DataTable
          label="Orders"
          rows={list}
          rowKey={(r) => r.id}
          groupBy={{ key: () => "all" }}
          columns={["w", "x", "y", "z"].map((id, i) => ({
            id,
            header: id,
            width: 100,
            pinned: i === 0,
            value: (r: { id: string }) => r.id,
            total: i === total ? () => 1 : undefined,
          }))}
          {...more}
        />,
      );
      const name = document.querySelector<HTMLElement>("tr.hd-group th")!,
        told = [name.style.getPropertyValue("--hd-room"), document.querySelectorAll("[data-under]").length];
      cleanup();
      return told;
    };
    expect(runs(3)).toEqual(["300px", 2]);
    expect(runs(-1)).toEqual(["400px", 3]);
    expect(runs(1)).toEqual(["", 0]);
    // No total is shown for the groups of a page: all of the row is free.
    expect(runs(1, { server: { total: 2, pageSize: 5 } })).toEqual(["400px", 3]);
  });
  it("a group has its colour, its rows the line of it, and a row with a state of its own keeps that", () => {
    const hues: Record<string, number | "danger"> = { one: 1, seven: 7, none: 0, late: "danger" };
    show(
      <H.DataTable
        label="Orders"
        rows={["one", "seven", "none", "late", "one"].map((g, i) => ({ id: `${i}`, g }))}
        rowKey={(r) => r.id}
        groupBy={{ key: (r) => r.g, hue: (k) => hues[k] }}
        rowTone={(r) => (r.id === "4" ? "warning" : undefined)}
        columns={[{ id: "id", header: "Order", value: (r) => r.id }]}
      />,
    );
    const of = (q: string) => [...document.querySelectorAll<HTMLElement>(q)].map((e) => e.dataset.hue);
    expect(of("tr.hd-group")).toEqual(["1", "4", undefined, "danger"]);
    expect(of("tr[data-key]")).toEqual(["1", undefined, "4", undefined, "danger"]);
    expect(document.querySelector<HTMLElement>('tr[data-key="4"]')!.dataset.tone).toBe("warning");
  });
  it("lines come with the tenth column", () => {
    const of = (n: number) =>
      Array.from({ length: n }, (_, i): H.Column<Part> => ({ ...id, id: `c${i}`, pinned: false }));
    const { unmount } = table({ columns: of(9) });
    expect(document.querySelector("table")).not.toHaveAttribute("data-many");
    unmount();
    table({ columns: of(10) });
    expect(document.querySelector("table")).toHaveAttribute("data-many");
  });
  it("nothing is asked about a row the column does not apply to, by a total or a filter either", async () => {
    interface Order {
      id: string;
      part: { asked: number; made: number | null } | null;
    }
    const total = vi.fn((all: Order[]) => all.length),
      list: Order[] = [
        { id: "a", part: { asked: 10, made: 4 } },
        { id: "b", part: null },
        { id: "c", part: { asked: 10, made: null } },
        { id: "d", part: { asked: 10, made: -3 } },
      ];
    show(
      <H.DataTable
        label="Orders"
        rows={list}
        rowKey={(r) => r.id}
        groupBy={{ key: () => "all" }}
        columns={[
          { id: "id", header: "Order", value: (r) => r.id },
          {
            id: "cut",
            header: "Cut",
            kind: "number",
            applies: (r) => !!r.part,
            value: (r) => r.part!.made,
            of: (r) => r.part!.asked,
            total,
          },
        ]}
      />,
    );
    expect(total.mock.calls.every(([all]) => all.every((r) => r.part))).toBe(true);
    // Pieces sent back are neither nothing nor a way gone.
    expect(cell("d").dataset).not.toHaveProperty("empty");
    expect(cell("d").dataset).not.toHaveProperty("reach");
    await userEvent.click(screen.getByRole("button", { name: "Filter: Cut" }));
    await userEvent.click(
      within(document.querySelector<HTMLElement>(".hd-values")!).getByRole("checkbox", { name: /^—/ }),
    );
    expect([...document.querySelectorAll("tr[data-key]")].map((e) => e.getAttribute("data-key"))).toEqual(["c"]);
  });
  it("a card leaves that line out", () => {
    const was = window.matchMedia;
    window.matchMedia = ((q: string) => ({ ...was(q), matches: q.includes("max-width") })) as typeof was;
    try {
      table({ phone: "cards" });
      expect(document.querySelectorAll('.hd-cards [data-key="a"] [data-column="cut"]')).toHaveLength(1);
      expect(document.querySelectorAll('.hd-cards [data-key="e"] [data-column="cut"]')).toHaveLength(0);
    } finally {
      window.matchMedia = was;
    }
  });
  it("a line stands where a group of columns ends, from the heads to the foot, and moves with the columns", () => {
    const of = (name: string, group?: string): H.Column<Part> => ({
      id: name,
      header: name,
      group,
      value: () => 1,
      total: "sum",
    });
    const columns = [id, of("x", "G"), of("y", "G"), of("z", "H"), of("w")];
    const lines = () =>
      ["thead tr:last-child", 'tr[data-key="a"]', "tfoot tr"].map((row) =>
        [...document.querySelectorAll(`${row} > [data-part]`)].map((e) => e.getAttribute("data-column")),
      );
    const { rerender } = render(<H.DataTable label="Parts" rows={parts} rowKey={(r) => r.id} columns={columns} />, {
      wrapper: ({ children }) => <H.HadiProvider>{children}</H.HadiProvider>,
    });
    expect(lines()).toEqual([
      ["x", "z", "w"],
      ["x", "z", "w"],
      ["x", "z", "w"],
    ]);
    expect(document.querySelector("table")).toHaveAttribute("data-many");
    rerender(
      <H.DataTable
        label="Parts"
        rows={parts}
        rowKey={(r) => r.id}
        columns={columns.map((c) => (c.id === "x" ? { ...c, hidden: true } : c))}
      />,
    );
    expect(lines()[1]).toEqual(["y", "z", "w"]);
  });
  it("a small table has no lines", () => {
    show(<H.DataTable label="Parts" rows={parts} rowKey={(r) => r.id} columns={[id, { ...cut, group: undefined }]} />);
    expect(document.querySelector("table")).not.toHaveAttribute("data-many");
    expect(document.querySelector("[data-part]")).toBeNull();
  });
  it("the head of the column under the hand is lit, and one alone", () => {
    table();
    const lit = () => [...document.querySelectorAll("thead [data-at]")].map((e) => e.getAttribute("data-column"));
    fireEvent.pointerOver(cell("a"));
    expect(lit()).toEqual(["cut"]);
    fireEvent.pointerOver(document.querySelector('tr[data-key="b"] [data-column="id"]')!);
    expect(lit()).toEqual(["id"]);
    fireEvent.pointerOver(document.querySelector(".hd-table-foot")!);
    expect(lit()).toEqual([]);
  });
});
describe("a table on a phone and on paper", () => {
  it("the name of a group stays with its pinned column, apart from the rest of the group", () => {
    const of = (id: string, pinned?: boolean): H.Column<Row> => ({
      id,
      header: id,
      group: "G",
      value: (r) => r.name,
      pinned,
    });
    show(<H.DataTable label="Orders" rows={rows} rowKey={(r) => r.id} columns={[of("a", true), of("b"), of("c")]} />);
    const heads = screen.getAllByRole("columnheader", { name: "G" });
    expect(heads.map((h) => [h.getAttribute("colspan"), h.hasAttribute("data-pin")])).toEqual([
      ["1", true],
      ["2", false],
    ]);
  });
  const narrow = (f: () => void) => {
    const was = window.matchMedia;
    window.matchMedia = ((q: string) => ({ ...was(q), matches: q.includes("max-width") })) as typeof was;
    try {
      f();
    } finally {
      window.matchMedia = was;
    }
  };
  it("cards show the totals of the whole list and of each group", () =>
    narrow(() => {
      show(
        <H.DataTable
          label="Orders"
          rows={rows}
          rowKey={(r) => r.id}
          columns={columns}
          groupBy={{ key: (r) => r.line }}
          phone="cards"
        />,
      );
      expect(within(screen.getByRole("region", { name: "Total, Orders" })).getByText("12")).toBeInTheDocument();
      const [first] = within(screen.getByRole("list", { name: "Orders" })).getAllByRole("listitem");
      expect(first).toHaveTextContent(/A.*Count12/);
    }));
  it("the menu of a head sorts its values with one collator, in the order localeCompare gives", async () => {
    const names = ["WO-10", "WO-9", "wo-9", "لوح 12", "لوح 3", "أحمد", "احمد", "", "7", "007", "12", "—", "Zoë", "Zoe"],
      wanted = names
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
        .join();
    show(
      <H.DataTable
        label="Orders"
        rows={names.map((name, i) => ({ id: `${i}`, name }))}
        rowKey={(r) => r.id}
        columns={[{ id: "name", header: "Name", value: (r) => r.name }]}
      />,
    );
    // With options it makes a collator for each pair: thousands of values held the page for a second.
    const slow = vi.spyOn(String.prototype, "localeCompare");
    await userEvent.click(screen.getByRole("button", { name: "Filter: Name" }));
    const said = [...document.querySelectorAll(".hd-values label")].map((e) => e.textContent!.replace(/1$/, ""));
    expect(slow).not.toHaveBeenCalled();
    slow.mockRestore();
    // What is empty stands under a dash of its own, first.
    expect(said[0]).toBe("—");
    expect(said.slice(1).join()).toBe(wanted);
  });
  it("every row and column says its name in the page, moved, hidden or on a card", () => {
    const marks = (all: Iterable<Element>) => [...all].map((e) => e.getAttribute("data-column")),
      table = (p: Partial<H.DataTableProps<(typeof rows)[number]>> = {}) => (
        <H.DataTable
          label="Orders"
          rows={rows}
          rowKey={(r) => r.id}
          columns={columns}
          state={{ ...H.emptyState, order: columns.map((c) => c.id).reverse() }}
          {...p}
        />
      ),
      moved = columns.map((c) => c.id).reverse(),
      wide = show(table());
    expect(marks(document.querySelectorAll("thead th"))).toEqual(moved);
    const drawn = [...document.querySelectorAll("tbody tr")];
    expect(drawn.map((r) => r.getAttribute("data-key"))).toEqual(rows.map((r) => r.id));
    for (const r of drawn) expect(marks(r.children)).toEqual(moved);
    expect(marks(document.querySelectorAll("tfoot td"))).toEqual(moved);
    expect(document.querySelectorAll("thead [title]")).toHaveLength(columns.length);
    wide.unmount();

    const quiet = show(table({ headTitle: false }));
    expect(document.querySelectorAll("thead [title]")).toHaveLength(0);
    quiet.unmount();

    narrow(() => {
      show(table({ phone: "cards" }));
      const cards = [...document.querySelectorAll(".hd-cards > li")];
      expect(cards.map((r) => r.getAttribute("data-key"))).toEqual(rows.map((r) => r.id));
      for (const r of cards) expect(marks(r.querySelectorAll("[data-column]"))).toEqual(moved);
    });
  });
  it("cards show the totals a server sends, and none where it sends none", () =>
    narrow(() => {
      const server = { total: 90, state: { page: 0, sort: null, filters: {} }, onChange: () => {} };
      const T = ({ totals }: { totals?: Record<string, number> }) => (
        <H.DataTable
          label="Orders"
          rows={rows}
          rowKey={(r) => r.id}
          columns={columns}
          server={{ ...server, totals } as never}
          phone="cards"
        />
      );
      const first = show(<T totals={{ n: 4321 }} />);
      expect(screen.getByRole("region", { name: "Total, Orders" })).toHaveTextContent("4,321");
      first.unmount();
      show(<T />);
      expect(screen.queryByRole("region", { name: /Total/ })).toBeNull();
    }));
  it("cards open what stands under a row, and keep what is typed in it while others open", async () => {
    const was = window.matchMedia;
    window.matchMedia = ((q: string) => ({ ...was(q), matches: q.includes("max-width") })) as typeof was;
    show(
      <H.DataTable
        label="Orders"
        rows={rows}
        rowKey={(r) => r.id}
        columns={columns}
        phone="cards"
        expand={(r) => <input aria-label={`Remark ${r.id}`} />}
      />,
    );
    const press = (name: string) => screen.getByRole("button", { name: `Details: ${name}` });
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(press("Tank")).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(press("Tank"));
    expect(document.getElementById(press("Tank").getAttribute("aria-controls")!)).toContainElement(
      screen.getByRole("textbox", { name: "Remark a" }),
    );
    await userEvent.type(screen.getByRole("textbox"), "late");
    await userEvent.click(press("Cabinet"));
    expect(screen.getByRole("textbox", { name: "Remark a" })).toHaveValue("late");
    await userEvent.click(press("Tank"));
    expect(screen.queryByRole("textbox", { name: "Remark a" })).toBeNull();
    window.matchMedia = was;
  });
  it("a list keeps its shape while a row is open, so what is typed there outlives a turn of the phone", async () => {
    const was = window.matchMedia,
      heard = new Set<() => void>();
    let narrow = true;
    window.matchMedia = ((q: string) => ({
      ...was(q),
      matches: narrow && q.includes("max-width"),
      addEventListener: (_: string, f: () => void) => heard.add(f),
      removeEventListener: (_: string, f: () => void) => heard.delete(f),
    })) as unknown as typeof was;
    const turn = (to: boolean) =>
        act(() => {
          narrow = to;
          for (const f of [...heard]) f();
        }),
      details = () => screen.getByRole("button", { name: "Details: Tank" });
    show(
      <H.DataTable
        label="Orders"
        rows={rows}
        rowKey={(r) => r.id}
        columns={columns}
        phone="cards"
        expand={(r) => <input aria-label={`Remark ${r.id}`} />}
      />,
    );
    // Upright, then on its side; and the other way round.
    for (const first of [true, false]) {
      turn(first);
      const table = () => screen.queryByRole("table") !== null;
      expect(table()).toBe(!first);
      await userEvent.click(details());
      const field = screen.getByRole("textbox", { name: "Remark a" });
      await userEvent.type(field, "late");
      turn(!first);
      expect(screen.getByRole("textbox", { name: "Remark a" })).toBe(field);
      expect(field).toHaveValue("late");
      expect(field).toHaveFocus();
      // Closed, it takes the shape of the screen.
      await userEvent.click(details());
      expect(table()).toBe(first);
    }
    window.matchMedia = was;
  });
  it("a saved view holds the page's own filters, and one saved before them leaves the page alone", async () => {
    const old = { name: "Old", state: { ...H.emptyState, sort: [{ id: "name", desc: false }] } },
      kept = new Map<string, unknown>([["views.x", [old]]]),
      store: H.HadiStore = {
        read: (k) => kept.get(k),
        write: (k, v) => void kept.set(k, JSON.parse(JSON.stringify(v))),
      };
    const Page = ({ on = true }: { on?: boolean }) => {
      const [line, setLine] = useState("A");
      return (
        <>
          <button type="button" onClick={() => setLine("B")}>
            Line B
          </button>
          <p>Shows {line}</p>
          <H.DataTable
            label="Orders"
            name="x"
            rows={rows}
            rowKey={(r) => r.id}
            columns={columns}
            pageFilters={on ? { value: { line }, onPick: (v) => setLine(String(v.line)) } : undefined}
          />
        </>
      );
    };
    const { rerender } = render(
      <H.HadiProvider store={store}>
        <Page />
      </H.HadiProvider>,
    );
    const pick = async (name: string) => {
      await userEvent.click(screen.getByRole("button", { name: "Views" }));
      await userEvent.click(screen.getByRole("button", { name }));
    };
    await userEvent.click(screen.getByRole("button", { name: "Views" }));
    await userEvent.type(screen.getByRole("textbox", { name: /view/i }), "Mine{Enter}");
    await userEvent.keyboard("{Escape}");
    // The old view is kept word for word, the new one has one thing more.
    expect(kept.get("views.x")).toEqual([old, { name: "Mine", state: H.emptyState, page: { line: "A" } }]);
    await userEvent.click(screen.getByRole("button", { name: "Line B" }));
    await pick("Old");
    expect(screen.getByText("Shows B")).toBeInTheDocument();
    expect(kept.get("table.x")).toMatchObject({ sort: [{ id: "name", desc: false }] });
    await pick("Mine");
    expect(screen.getByText("Shows A")).toBeInTheDocument();
    expect(kept.get("table.x")).toMatchObject({ sort: [] });
    // A page that hands nothing over takes a view with filters as it takes any other.
    rerender(
      <H.HadiProvider store={store}>
        <Page on={false} />
      </H.HadiProvider>,
    );
    await pick("Old");
    await pick("Mine");
    expect(kept.get("table.x")).toMatchObject({ sort: [] });
  });
  it("paper gets every row of a long list, and the screen only those in view", () => {
    const many = Array.from({ length: 300 }, (_, i) => ({ id: `r${i}`, name: `Tank ${i}`, n: i, line: "A" }));
    show(<H.DataTable fill label="Orders" rows={many} rowKey={(r) => r.id} columns={columns} />);
    const drawn = () => document.querySelectorAll("tr[data-row]").length;
    // Nothing has a height here, and what has none is not in sight.
    const high = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(0);
    window.dispatchEvent(new Event("beforeprint"));
    expect(drawn()).toBeLessThan(300);
    high.mockReturnValue(400);
    expect(drawn()).toBeLessThan(300);
    window.dispatchEvent(new Event("beforeprint"));
    expect(drawn()).toBe(300);
    act(() => void window.dispatchEvent(new Event("afterprint")));
    expect(drawn()).toBeLessThan(300);
    high.mockRestore();
  });
});
describe("chart and navigation", () => {
  it("the open tab is brought into sight in its own row, again when the row gets another width, and not when it was scrolled by hand", () => {
    const watched: (() => void)[] = [],
      scrolled = vi.fn();
    let room = 300;
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(tell: () => void) {
          watched.push(tell);
        }
        observe() {}
        disconnect() {}
      },
    );
    vi.spyOn(Element.prototype, "clientWidth", "get").mockImplementation(() => room);
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      const i = [...(this.parentElement?.children ?? [])].indexOf(this);
      return this.matches("button") ? new DOMRect(i * 100, 0, 100, 40) : new DOMRect(0, 0, room, 40);
    });
    Element.prototype.scrollBy = scrolled as never;
    try {
      const tabs = ["a", "b", "c", "d", "e"].map((value) => ({ value, label: value })),
        at = (value: string) => (
          <H.HadiProvider theme="light">
            <H.Tabs label="Views" tabs={tabs} value={value} />
          </H.HadiProvider>
        ),
        by = () => scrolled.mock.calls.map(([to]) => to.left);
      const { rerender } = render(at("b"));
      expect(by()).toEqual([]);
      rerender(at("d"));
      expect(by()).toEqual([128]);
      // The same width: whoever scrolls the row is left there.
      watched.at(-1)!();
      expect(by()).toEqual([128]);
      room = 200;
      watched.at(-1)!();
      expect(by()).toEqual([128, 228]);
      // Tabs that come after the first drawing.
      scrolled.mockClear();
      const late = (list: H.Tab[]) => (
        <H.HadiProvider theme="light">
          <H.Tabs label="Late" tabs={list} value="d" />
        </H.HadiProvider>
      );
      rerender(late([]));
      expect(by()).toEqual([]);
      rerender(late(tabs));
      expect(by()).toEqual([228]);
    } finally {
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
      delete (Element.prototype as Partial<Element>).scrollBy;
    }
  });
  it("every point has its numbers in words, and there is a table", async () => {
    show(<H.Chart title="Made" labels={["Mon", "Tue"]} unit="pcs" series={[{ name: "Day", values: [4, null] }]} />);
    expect(screen.getByRole("img", { name: "Mon: Day 4 pcs" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Tue: Day —/ })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Show as a table" }));
    expect(within(screen.getByRole("table")).getAllByRole("row")).toHaveLength(3);
  });
  it("actual against plan: the difference with its side, unknown a dash", () => {
    show(
      <H.Against
        title="Day"
        items={[
          { label: "A", actual: 24, plan: 23 },
          { label: "B", actual: 150, plan: 300 },
          { label: "C", actual: null, plan: 4 },
          { label: "D", actual: 310, plan: 120, better: "less" },
          { label: "E", actual: 7, plan: null },
          { label: "F", actual: 0, plan: 4 },
        ]}
      />,
    );
    const rows = screen.getAllByRole("listitem").filter((x) => x.querySelector(".hd-against-words"));
    const gap = (i: number) => rows[i]!.querySelector(".hd-against-gap")!;
    expect(rows.map((_, i) => gap(i).textContent)).toEqual(["+1", "−150", "", "+190", "", "−4"]);
    expect(gap(0)).toHaveAttribute("data-tone", "success");
    expect(gap(3)).toHaveAttribute("data-tone", "danger");
    expect(rows[2]).toHaveTextContent("—");
    expect(rows[4]).toHaveTextContent("no plan");
    expect(rows[3]!.querySelector("[data-over]")).not.toBeNull();
    expect(H.met({ actual: 5, plan: 5 })).toBe(true);
    expect(H.difference(0.3, 0.1)).toBe(0.2);
  });
  it("a chart draws the plan as an outline behind solid bars", () => {
    const { container } = show(
      <H.Chart
        title="Made"
        labels={["Mon", "Tue"]}
        series={[
          { name: "Plan", plan: true, values: [5, 5] },
          { name: "Made", values: [4, null] },
        ]}
      />,
    );
    expect(container.querySelectorAll("rect.hd-plan")).toHaveLength(2);
    expect(container.querySelectorAll('rect[data-hue="ink"]')).toHaveLength(1);
  });
  it("tabs move by arrow, the other way round in Arabic", async () => {
    const T = () => {
      const [v, s] = useState("1");
      return (
        <H.Tabs
          label="t"
          value={v}
          onChange={s}
          tabs={[
            { value: "1", label: "One" },
            { value: "2", label: "Two" },
            { value: "3", label: "Three" },
          ]}
        />
      );
    };
    show(<T />, { locale: "ar" });
    act(() => screen.getByRole("tab", { name: "One" }).focus());
    await userEvent.keyboard("{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "Two" })).toHaveAttribute("aria-selected", "true");
  });
  it("the palette opens by its keys", async () => {
    const run = vi.fn();
    const T = () => {
      const [o, s] = useState(false);
      return <H.CommandPalette open={o} onOpen={s} commands={[{ id: "1", label: "Orders", group: "Pages", run }]} />;
    };
    show(<T />);
    await userEvent.keyboard("{Control>}k{/Control}");
    await userEvent.keyboard("ord{Enter}");
    expect(run).toHaveBeenCalled();
  });
  it("hides what a person may not open", () =>
    expect(H.allowed([{ a: 1 }, { a: 2, need: "admin" }] as { a: number; need?: string }[], ["view"])).toEqual([
      { a: 1 },
    ]));
});
describe("figures", () => {
  it("shows how a figure is worked out when a mouse rests on it, and from its button", async () => {
    show(
      <H.Figure
        value="112"
        label="made"
        how={{
          counts: "Whole units, both shifts",
          lines: [
            { label: "Day", value: "64" },
            { label: "Night", value: "48" },
            { label: "Made", value: "112" },
          ],
        }}
      />,
    );
    const at = screen.getByText("112");
    expect(screen.queryByText("Whole units, both shifts")).toBeNull();
    await userEvent.hover(at);
    expect(await screen.findByText("Whole units, both shifts")).toBeInTheDocument();
    await userEvent.unhover(at);
    await waitFor(() => expect(screen.queryByText("Whole units, both shifts")).toBeNull());
    await userEvent.click(screen.getByRole("button", { name: "How it is worked out: made" }));
    expect(screen.getByText("Whole units, both shifts")).toBeInTheDocument();
    expect(screen.getByText("Night")).toBeInTheDocument();
  });
  it("a figure that explains itself still opens its rows when pressed", async () => {
    const f = vi.fn();
    show(<H.Figure value="42" label="orders running" onOpen={f} how={{ counts: "Released and not finished" }} />);
    await userEvent.click(screen.getByRole("button", { name: "42" }));
    expect(f).toHaveBeenCalledTimes(1);
  });
  it("a press keeps the card of an explained figure open after the mouse leaves", async () => {
    show(
      <H.Explained label="Short" counts="What stock does not cover" lines={[{ label: "Short", value: "-45" }]}>
        -45
      </H.Explained>,
    );
    const at = screen.getByRole("button", { name: "-45" });
    await userEvent.hover(at);
    expect(await screen.findByText("What stock does not cover")).toBeInTheDocument();
    await userEvent.click(at);
    await userEvent.unhover(at);
    await new Promise((r) => setTimeout(r, 350));
    expect(screen.getByText("What stock does not cover")).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByText("What stock does not cover")).toBeNull());
  });
  it("a figure against its plan says the difference with its sign, and knows which side is good", () => {
    show(
      <>
        <H.Figure value="112" label="made" against={{ actual: 112, plan: 120, word: "planned" }} />
        <H.Figure value="4.7" label="scrap" against={{ actual: 4.7, plan: 5, better: "less" }} />
        <H.Figure value="9" label="extra" against={{ actual: 9, plan: null }} />
        <H.Figure value="—" label="not counted" against={{ actual: null, plan: 30 }} />
      </>,
    );
    expect(screen.getByText("of 120 planned")).toBeInTheDocument();
    expect(screen.getByText("−8").closest("b")).toHaveAttribute("data-tone", "danger");
    expect(screen.getByText("−0.3").closest("b")).toHaveAttribute("data-tone", "success");
    expect(screen.getByText("no plan")).toBeInTheDocument();
    expect(screen.getByText("of 30")).toBeInTheDocument();
  });
  it("a menu count that is still being counted keeps its room", () => {
    const { container } = show(
      <H.AppShell
        brand="Plant"
        title="Today"
        menu="wide"
        items={[
          { href: "#a", label: "Orders", icon: <i />, count: null },
          { href: "#b", label: "Records", icon: <i />, count: 3 },
        ]}
      >
        x
      </H.AppShell>,
    );
    expect(container.querySelectorAll(".hd-count-wait")).toHaveLength(1);
    expect(screen.getByText("3")).toBeInTheDocument();
  });
  it("counts rows in Arabic with the right form", () => {
    show(
      <H.DataTable
        label="t"
        noun={{ one: "أمر", few: "أوامر", many: "أمرًا", other: "أمر" }}
        rows={rows}
        columns={columns}
        rowKey={(r) => r.id}
      />,
      { locale: "ar-EG" },
    );
    expect(screen.getByText("3 أوامر")).toBeInTheDocument();
  });
  it("a page's name is heard and not drawn, unless it is a record's", () => {
    const { container, unmount } = show(<H.PageHead title="Orders" />);
    expect(screen.getByRole("heading", { level: 1, name: "Orders" })).toHaveClass("hd-sr");
    expect(container.querySelector(".hd-pagehead")).toBeNull();
    unmount();
    show(<H.PageHead named title="WO-1042" sub="Small tank" />);
    expect(screen.getByRole("heading", { level: 1, name: "WO-1042" })).not.toHaveClass("hd-sr");
  });
  it("the bar above a page keeps one order: views, what narrows, actions", () => {
    show(
      <H.PageBar
        label="Orders: views and filters"
        actions={<H.Button variant="main">Add an order</H.Button>}
        filters={<H.SearchInput label="Search orders" value="" onChange={() => {}} />}
        views={
          <H.Segmented label="View" value="a" onChange={() => {}} options={[{ value: "a", label: "By station" }]} />
        }
      />,
    );
    const bar = screen.getByRole("group", { name: "Orders: views and filters" });
    expect([...bar.children].map((c) => c.className)).toEqual([
      "hd-pagebar-views",
      "hd-pagebar-narrow",
      "hd-pagebar-actions",
    ]);
  });
});
describe("a number that cannot be read", () => {
  const Box = ({ start = null, onSubmit }: { start?: number | null; onSubmit?: (n: number | null) => void }) => {
    const [n, set] = useState<number | null>(start);
    return (
      <H.Form onSubmit={() => onSubmit?.(n)} actions={<button type="submit">Save</button>}>
        <H.Field label="Weight" hint="In kg">
          <H.NumberInput value={n} onChange={set} />
        </H.Field>
        <output>{String(n)}</output>
      </H.Form>
    );
  };
  const box = () => screen.getByLabelText("Weight");
  it("stays in the box with its reason, and the old value does not come back in silence", async () => {
    show(<Box start={15} />);
    await userEvent.clear(box());
    await userEvent.type(box(), "12,50");
    expect(screen.queryByRole("alert")).toBeNull();
    await userEvent.tab();
    expect(box()).toHaveValue("12,50");
    expect(screen.getByRole("alert")).toHaveTextContent(/thousands/);
    expect(box()).toHaveAttribute("aria-invalid", "true");
    expect(box()).toHaveAccessibleDescription(/thousands.*In kg|In kg.*thousands/);
    expect(document.querySelector("output")).toHaveTextContent("null");
    await userEvent.clear(box());
    await userEvent.type(box(), "12.5");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(box()).not.toHaveAttribute("aria-invalid");
    expect(document.querySelector("output")).toHaveTextContent("12.5");
  });
  it("holds the form, by Enter and by the button", async () => {
    const f = vi.fn();
    show(<Box onSubmit={f} />);
    await userEvent.type(box(), "12,50{Enter}");
    expect(f).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toBeInTheDocument();
    await userEvent.click(screen.getByText("Save"));
    expect(f).not.toHaveBeenCalled();
    expect(box()).toHaveFocus();
    await userEvent.clear(box());
    await userEvent.type(box(), "1,250{Enter}");
    expect(f).toHaveBeenCalledWith(1250);
  });
  it("holds a step of a wizard, so it is not taken as left out", async () => {
    const f = vi.fn();
    show(
      <H.Wizard
        label="w"
        at={0}
        onStep={vi.fn()}
        onFinish={f}
        finishLabel="Finish"
        steps={[{ id: "a", label: "A", body: <Box /> }]}
      />,
    );
    await userEvent.type(box(), "12,50");
    await userEvent.click(screen.getByText("Finish"));
    expect(f).not.toHaveBeenCalled();
    expect(box()).toHaveFocus();
    await userEvent.clear(box());
    await userEvent.click(screen.getByText("Finish"));
    expect(f).toHaveBeenCalled();
  });
  it("a step that is gone back from does not lose it either", async () => {
    const f = vi.fn();
    const steps = [
      { id: "a", label: "A", body: null },
      { id: "b", label: "B", body: <Box /> },
    ];
    show(<H.Wizard label="w" at={1} onStep={f} onFinish={f} finishLabel="Finish" steps={steps} />);
    await userEvent.type(box(), "12,50");
    await userEvent.click(screen.getByText("Back"));
    await userEvent.click(screen.getByRole("button", { name: "A" }));
    expect(f).not.toHaveBeenCalled();
    await userEvent.clear(box());
    await userEvent.click(screen.getByText("Back"));
    expect(f).toHaveBeenCalledWith(0);
  });
  it("is typed to its end where the application makes 0 of an empty box, and keeps its reason there", async () => {
    const T = () => {
      const [n, set] = useState(0);
      return (
        <>
          <H.NumberInput aria-label="Pieces" value={n} onChange={(v) => set(v ?? 0)} />
          <output>{n}</output>
        </>
      );
    };
    show(<T />);
    const pieces = screen.getByLabelText("Pieces"),
      type = async (text: string) => {
        await userEvent.tripleClick(pieces);
        await userEvent.keyboard(text);
        await userEvent.tab();
        return document.querySelector("output")!.textContent;
      };
    expect(await type("1,250")).toBe("1250");
    expect(await type("-5")).toBe("-5");
    expect(await type(".5")).toBe("0.5");
    expect(await type("12,50")).toBe("0");
    expect(pieces).toHaveValue("12,50");
    expect(screen.getByRole("alert")).toHaveTextContent(/thousands/);
  });
  it("does not hold a form for a box that is switched off, or for a very small figure nobody typed", async () => {
    const f = vi.fn();
    const T = () => {
      const [n, set] = useState<number | null>(null),
        [off, turn] = useState(false);
      return (
        <H.Form onSubmit={f} actions={<button type="submit">Save</button>}>
          <H.NumberInput aria-label="Pieces" value={n} onChange={set} disabled={off} />
          <H.NumberInput aria-label="Left" value={0.1 + 0.2 - 0.3} onChange={() => {}} />
          <H.Checkbox label="Not known" checked={off} onChange={() => turn(!off)} />
        </H.Form>
      );
    };
    show(<T />);
    expect(screen.getByLabelText<HTMLInputElement>("Left").value).toMatch(/^0\.0+\d+$/);
    await userEvent.type(screen.getByLabelText("Pieces"), "12,50");
    await userEvent.click(screen.getByText("Save"));
    expect(f).not.toHaveBeenCalled();
    await userEvent.click(screen.getByLabelText("Not known"));
    await userEvent.click(screen.getByText("Save"));
    expect(f).toHaveBeenCalledTimes(1);
  });
  it("lets thousands be typed where the application passes over an empty value", async () => {
    const T = () => {
      const [n, set] = useState(1);
      return <H.NumberInput aria-label="Pieces" value={n} onChange={(v) => v !== null && set(v)} />;
    };
    show(<T />);
    await userEvent.type(screen.getByLabelText("Pieces"), ",250");
    await userEvent.tab();
    expect(screen.getByLabelText("Pieces")).toHaveValue("1250");
  });
  it("takes a new value from the application in its place", async () => {
    const T = () => {
      const [n, set] = useState<number | null>(3);
      return (
        <>
          <H.NumberInput aria-label="Pieces" value={n} onChange={set} />
          <button type="button" onClick={() => set(7)}>
            seven
          </button>
        </>
      );
    };
    show(<T />);
    await userEvent.type(screen.getByLabelText("Pieces"), "kg");
    await userEvent.tab();
    expect(screen.getByRole("alert")).toHaveTextContent("Write a number");
    await userEvent.click(screen.getByText("seven"));
    expect(screen.getByLabelText("Pieces")).toHaveValue("7");
    expect(screen.queryByRole("alert")).toBeNull();
  });
  it("says the same reason in a cell of a table", async () => {
    const f = vi.fn();
    show(<H.EditCell label="Quantity" kind="number" value={3} onSave={f} />);
    await userEvent.click(screen.getByRole("button"));
    await userEvent.clear(screen.getByLabelText("Quantity"));
    await userEvent.type(screen.getByLabelText("Quantity"), "1,5{Enter}");
    expect(f).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(/thousands/);
  });
});
describe("shortcut", () => {
  it("one with Shift waits for Shift, and one without does not take it", async () => {
    const plain = vi.fn(),
      shifted = vi.fn();
    const T = () => {
      H.useShortcut("ctrl+k", plain);
      H.useShortcut("ctrl+shift+k", shifted);
      return null;
    };
    show(<T />);
    await userEvent.keyboard("{Control>}k{/Control}");
    expect([plain.mock.calls.length, shifted.mock.calls.length]).toEqual([1, 0]);
    await userEvent.keyboard("{Control>}{Shift>}k{/Shift}{/Control}");
    expect([plain.mock.calls.length, shifted.mock.calls.length]).toEqual([1, 1]);
  });
});
describe("a table over the whole window", () => {
  const T = (p: Partial<H.DataTableProps<Row>>) => (
    <div>
      <button type="button">Behind</button>
      <H.DataTable label="Parts" rows={rows} rowKey={(r) => r.id} columns={columns} {...p} />
    </div>
  );
  const wrap = () => document.querySelector(".hd-table-wrap")!;
  it("has no button for it unless the application asks", () => {
    show(<T name="parts" />);
    expect(screen.queryByText("Full screen")).toBeNull();
  });
  it("fills the window and comes back with its order, its filter, its chosen rows and the same elements", async () => {
    show(<T full bulk={(r) => <b>{r.length} to move</b>} expand={() => <input aria-label="Remark" />} />);
    await userEvent.click(screen.getByRole("button", { name: "Name" }));
    await userEvent.click(screen.getByLabelText("Choose row: Tank"));
    await userEvent.click(screen.getByLabelText("Details: Tank"));
    await userEvent.type(screen.getByLabelText("Remark"), "late");
    const row = screen.getByLabelText("Choose row: Tank").closest("tr"),
      behind = screen.getByText("Behind");
    await userEvent.click(screen.getByText("Full screen"));
    expect(wrap()).toHaveAttribute("data-whole");
    expect(behind.inert).toBe(true);
    expect(document.documentElement.style.overflow).toBe("hidden");
    await userEvent.click(screen.getByText("Back to the page"));
    expect(wrap()).not.toHaveAttribute("data-whole");
    expect(behind.inert).toBe(false);
    expect(document.documentElement.style.overflow).toBe("");
    expect(names()).toEqual(["Cabinet", "Radiator", "Tank"]);
    expect(screen.getByText("1 to move")).toBeInTheDocument();
    expect(screen.getByLabelText("Remark")).toHaveValue("late");
    expect(screen.getByLabelText("Choose row: Tank").closest("tr")).toBe(row);
  });
  it("Escape closes what is open over it first, then leaves", async () => {
    show(<T full />);
    await userEvent.click(screen.getByText("Full screen"));
    await userEvent.click(screen.getByText("Columns"));
    await userEvent.keyboard("{Escape}");
    expect(wrap()).toHaveAttribute("data-whole");
    await userEvent.keyboard("{Escape}");
    expect(wrap()).not.toHaveAttribute("data-whole");
  });
  it("lets a side panel be used that opens in a place of the page put out of reach", async () => {
    const P = () => {
      const [open, set] = useState(false);
      return (
        <>
          <T full onOpen={() => set(true)} />
          <aside>
            <i>Other</i>
            {open && (
              <H.SidePanel title="Tank" onClose={() => set(false)}>
                <button type="button">In the panel</button>
              </H.SidePanel>
            )}
          </aside>
        </>
      );
    };
    show(<P />);
    await userEvent.click(screen.getByText("Full screen"));
    const aside = screen.getByText("Other").parentElement!;
    expect(aside.inert).toBe(true);
    await userEvent.click(screen.getByRole("button", { name: "Tank" }));
    expect(screen.getByText("In the panel").closest("[inert]")).toBeNull();
    expect(screen.getByText("Other").inert).toBe(true);
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByText("In the panel")).toBeNull();
    expect(wrap()).toHaveAttribute("data-whole");
    await userEvent.keyboard("{Escape}");
    expect(wrap()).not.toHaveAttribute("data-whole");
    expect(document.querySelector("[inert]")).toBeNull();
  });
  it("in a dialog, Escape puts the table back and leaves the dialog open", async () => {
    const close = vi.fn();
    show(
      <H.Dialog open title="Choose" onClose={close}>
        <T full toolbar={<H.TextInput aria-label="Batch" defaultValue="12" />} />
      </H.Dialog>,
    );
    await userEvent.click(screen.getByText("Full screen"));
    // A field that has no use for the key does not keep it.
    screen.getByLabelText("Batch").focus();
    await userEvent.keyboard("{Escape}");
    expect(wrap()).not.toHaveAttribute("data-whole");
    expect(close).not.toHaveBeenCalled();
    await userEvent.keyboard("{Escape}");
    expect(close).toHaveBeenCalledTimes(1);
  });
  it("in a dialog over a side panel, a cell that is being changed takes Escape first", async () => {
    const close = vi.fn(),
      save = vi.fn();
    const cell: H.Column<Row> = {
      id: "n",
      header: "Count",
      value: (r) => r.n,
      cell: (r) => <H.EditCell label={`Count of ${r.name}`} kind="number" value={r.n} onSave={save} />,
    };
    show(
      <>
        <H.SidePanel title="Order" onClose={close}>
          x
        </H.SidePanel>
        <H.Dialog open title="Choose" onClose={close}>
          <T full columns={[columns[0]!, cell]} />
        </H.Dialog>
      </>,
    );
    await userEvent.click(screen.getByText("Full screen"));
    await userEvent.click(screen.getByRole("button", { name: /Count of Tank/ }));
    await userEvent.type(screen.getByRole("textbox", { name: /Count of Tank/ }), "77{Escape}");
    expect(screen.queryByRole("textbox", { name: /Count of Tank/ })).toBeNull();
    expect(save).not.toHaveBeenCalled();
    expect(wrap()).toHaveAttribute("data-whole");
    await userEvent.keyboard("{Escape}");
    expect(wrap()).not.toHaveAttribute("data-whole");
    expect(close).not.toHaveBeenCalled();
  });
  it("puts a lone field beside it out of reach, and leaves an empty place for the application's own windows", async () => {
    show(
      <>
        <input aria-label="Beside" />
        <div data-testid="place" />
        <T full />
      </>,
    );
    await userEvent.click(screen.getByText("Full screen"));
    expect(screen.getByLabelText("Beside").inert).toBe(true);
    expect(screen.getByTestId("place").inert).toBeFalsy();
  });
  it("keeps the way back while it loads, and gives the page back when it goes", async () => {
    const { rerender, unmount } = show(<T full />);
    const again = (ui: ReactElement) =>
      rerender(
        <H.HadiProvider theme="light">
          <H.ToastProvider>{ui}</H.ToastProvider>
        </H.HadiProvider>,
      );
    await userEvent.click(screen.getByText("Full screen"));
    again(<T full loading />);
    expect(wrap()).toHaveAttribute("data-whole");
    expect(screen.getByText("Back to the page")).toBeInTheDocument();
    again(<T full rows={[]} />);
    expect(screen.getByText("Back to the page")).toBeInTheDocument();
    unmount();
    expect(document.documentElement.style.overflow).toBe("");
  });
});
describe("a table that stands open under a row of a long one", () => {
  afterEach(() => vi.restoreAllMocks());
  // jsdom lays nothing out: every element is one row high, and the box that scrolls 600 pixels.
  const sizes = () => {
    vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(600);
    vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(600);
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 600, 44));
  };
  const list = (n: number, k: string): Row[] =>
    Array.from({ length: n }, (_, i) => ({ id: `${k}${i}`, name: `${k}${i}`, n: i, line: "A" }));
  const T = ({ inner, full }: { inner: number; full?: boolean }) => (
    <H.DataTable
      fill
      full={full}
      label="Outer"
      rows={list(90, "R")}
      rowKey={(r) => r.id}
      columns={columns}
      expand={() => (
        <H.DataTable full={full} label="Inner" rows={list(inner, "N")} rowKey={(r) => r.id} columns={columns} />
      )}
    />
  );
  it("keeps the arrow keys to its own rows", async () => {
    sizes();
    show(<T inner={4} />);
    await userEvent.click(screen.getByLabelText("Details: R2"));
    const cell = screen.getByText("N3").closest<HTMLElement>("th")!;
    cell.focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(cell).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}");
    expect(screen.getByText("N2").closest("th")).toHaveFocus();
  });
  it("is not taken for rows of the long one when the density changes", async () => {
    sizes();
    const at = (density: H.HadiConfig["density"]) => (
      <H.HadiProvider theme="light" density={density}>
        <T inner={120} />
      </H.HadiProvider>
    );
    const { rerender } = render(at("compact"));
    await userEvent.click(screen.getByLabelText("Details: R2"));
    rerender(at("comfortable"));
    expect(screen.getByText("N119")).toBeInTheDocument();
  });
  it("fills the window over it, and Escape leaves one at a time", async () => {
    sizes();
    show(<T inner={4} full />);
    await userEvent.click(screen.getByLabelText("Details: R2"));
    await userEvent.click(screen.getAllByText("Full screen")[0]!);
    await userEvent.click(screen.getByText("Full screen"));
    const whole = () => document.querySelectorAll("[data-whole]").length;
    expect(whole()).toBe(2);
    await userEvent.keyboard("{Escape}");
    expect(whole()).toBe(1);
    expect(document.documentElement.style.overflow).toBe("hidden");
    await userEvent.keyboard("{Escape}");
    expect(whole()).toBe(0);
    expect(document.documentElement.style.overflow).toBe("");
    expect(document.querySelector("[inert]")).toBeNull();
  });
  it("still goes one at a time after both were printed, with the rest out of reach", async () => {
    sizes();
    show(
      <>
        <button type="button">Behind</button>
        <T inner={4} full />
      </>,
    );
    await userEvent.click(screen.getByLabelText("Details: R2"));
    await userEvent.click(screen.getAllByText("Full screen")[0]!);
    await userEvent.click(screen.getByText("Full screen"));
    act(() => void window.dispatchEvent(new Event("beforeprint")));
    act(() => void window.dispatchEvent(new Event("afterprint")));
    await userEvent.keyboard("{Escape}");
    expect(document.querySelectorAll("[data-whole]")).toHaveLength(1);
    expect(screen.getByText("Behind").inert).toBe(true);
    await userEvent.keyboard("{Escape}");
    expect(document.querySelectorAll("[data-whole]")).toHaveLength(0);
    expect(screen.getByText("Behind").inert).toBe(false);
  });
});
describe("the rows a table shows", () => {
  it("are told once for each change, in their order, those of other pages too", async () => {
    const f = vi.fn();
    const T = () => {
      const [keys, set] = useState<string[]>([]),
        [n, more] = useState(0);
      return (
        <>
          <H.DataTable
            label="Parts"
            rows={rows.map((r) => ({ ...r }))}
            rowKey={(r) => r.id}
            columns={columns}
            pageSize={2}
            onShown={(k) => {
              f(k);
              set(k);
            }}
          />
          <output>{keys.join()}</output>
          <button type="button" onClick={() => more(n + 1)}>
            Draw again
          </button>
        </>
      );
    };
    show(<T />);
    expect(f.mock.calls).toEqual([[["a", "b", "c"]]]);
    await userEvent.click(screen.getByText("Draw again"));
    await userEvent.click(screen.getByText("Next"));
    expect(f).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole("button", { name: "Name" }));
    expect(document.querySelector("output")).toHaveTextContent("b,c,a");
    await userEvent.click(screen.getByLabelText("Filter: Line"));
    await userEvent.click(screen.getByRole("checkbox", { name: /^A/ }));
    expect(document.querySelector("output")).toHaveTextContent("c,a");
  });
  it("are not told while they load", () => {
    const f = vi.fn(),
      T = (p: { loading?: boolean; rows: Row[] }) => (
        <H.DataTable label="Parts" rowKey={(r: Row) => r.id} columns={columns} onShown={f} {...p} />
      );
    const { rerender } = render(<H.HadiProvider theme="light">{<T loading rows={[]} />}</H.HadiProvider>);
    expect(f).not.toHaveBeenCalled();
    rerender(<H.HadiProvider theme="light">{<T rows={[]} />}</H.HadiProvider>);
    expect(f.mock.calls).toEqual([[[]]]);
  });
});
