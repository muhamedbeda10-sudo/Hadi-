import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import * as H from "../src";

const talks = [{ id: "1", title: "First", when: "2026-12-20" }];
const T = (p: Partial<H.AssistantProps>) => (
  <H.HadiProvider theme="light">
    <button type="button">Before</button>
    <H.Assistant inPage turns={[]} onSend={() => {}} {...p} />
  </H.HadiProvider>
);

describe("an assistant that is a part of a page", () => {
  it("is a part with a name, takes no focus, and has nothing to close it", () => {
    render(<T name="Plan with me" />);
    const part = screen.getByRole("region", { name: "Plan with me" });
    expect(part).toHaveAttribute("data-inpage");
    expect(part).not.toHaveAttribute("data-alone");
    expect(screen.getByRole("heading", { level: 2, name: "Plan with me" })).toBeInTheDocument();
    expect(screen.queryByRole("main")).toBeNull();
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
    expect(document.body).toHaveFocus();
  });
  it("leaves Escape to the page, but for the way back from the conversations", async () => {
    const heard = vi.fn((e: KeyboardEvent) => e.defaultPrevented);
    document.addEventListener("keydown", heard);
    render(<T talks={talks} onTalk={() => {}} onClose={() => {}} />);
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Escape" });
    expect(heard).toHaveLastReturnedWith(false);
    await userEvent.click(screen.getByRole("button", { name: "Chats" }));
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Your chats");
    await userEvent.keyboard("{Escape}");
    expect(heard).toHaveLastReturnedWith(true);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Assistant");
    document.removeEventListener("keydown", heard);
  });
  it("closes by its button where the page gives it one", async () => {
    const closed = vi.fn();
    render(<T onClose={closed} />);
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(closed).toHaveBeenCalledTimes(1);
  });
  it("goes over the whole window and back to its place, with what was typed", async () => {
    const Page = () => {
      const [full, setFull] = useState(false);
      return <T full={full} onFull={setFull} inPage="fill" />;
    };
    render(<Page />);
    const part = screen.getByRole("region", { name: "Assistant" });
    expect(part).toHaveAttribute("data-inpage", "fill");
    await userEvent.type(screen.getByRole("textbox"), "late");
    await userEvent.click(screen.getByRole("button", { name: "Full screen" }));
    expect(part).toHaveAttribute("data-full");
    expect(part).not.toHaveAttribute("data-inpage");
    expect(screen.getByText("Before").inert).toBe(true);
    await userEvent.keyboard("{Escape}");
    expect(part).toHaveAttribute("data-inpage", "fill");
    expect(screen.getByText("Before").inert).toBe(false);
    expect(screen.getByRole("textbox")).toHaveValue("late");
  });
  it("is whole again when a page moves it between a panel and a part of the page", () => {
    const see = render(<T onClose={() => {}} inPage={false} />);
    expect(screen.getByRole("complementary")).toBeInTheDocument();
    see.rerender(<T onClose={() => {}} />);
    expect(screen.getByRole("region", { name: "Assistant" })).toBeInTheDocument();
    // The box is a new one: it has been measured anew.
    expect(screen.getByRole("textbox").style.blockSize).not.toBe("");
  });
  it("opened over the whole window it takes the focus", () => {
    render(<T full onFull={() => {}} />);
    expect(screen.getByRole("textbox")).toHaveFocus();
  });
});
