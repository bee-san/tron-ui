import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { AppShell, Composer, ExampleGrid, HistoryList, layoutTree, MatchList, ResultCard, type StepNode, StepTree, treeLines, Verdict, WordLists } from "../src";

it("AppShell has its landmarks, and a way past the header", () => {
  render(
    <AppShell brand="Ciphey" nav={[{ href: "/a", label: "Identify", current: true }]} actions={<button type="button">New</button>} footer="MIT">
      Page
    </AppShell>,
  );
  expect(screen.getByRole("link", { name: "Skip to main content" })).toHaveAttribute("href", `#${screen.getByRole("main").id}`);
  expect(screen.getByRole("banner")).toContainElement(screen.getByRole("button", { name: "New" }));
  expect(screen.getByRole("link", { name: "Identify" })).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("contentinfo")).toHaveTextContent("MIT");
});

describe("Composer", () => {
  function Tool({ submit, stop, running = null }: { submit?: (v: string) => void; stop?: () => void; running?: { label: string; value?: number } | null }) {
    const [value, setValue] = useState("");
    return <Composer label="Text" value={value} onChange={setValue} limit={5} submitLabel="Identify" onSubmit={submit ?? (() => {})} running={running} onStop={stop} />;
  }

  it("runs with the button and with Ctrl+Enter, once there is a text", async () => {
    const submit = vi.fn();
    render(<Tool submit={submit} />);
    const button = screen.getByRole("button", { name: "Identify" });
    expect(button).toBeDisabled();
    await userEvent.type(screen.getByLabelText("Text"), "abc");
    await userEvent.click(button);
    await userEvent.type(screen.getByLabelText("Text"), "{Control>}{Enter}{/Control}");
    expect(submit.mock.calls).toEqual([["abc"], ["abc"]]);
  });

  it("waits while the text is too long", async () => {
    render(<Tool />);
    await userEvent.type(screen.getByLabelText("Text"), "abcdef");
    expect(screen.getByRole("button", { name: "Identify" })).toBeDisabled();
    expect(screen.getByLabelText("Text")).toBeInvalid();
  });

  it("shows the progress, and stops with the button and Escape", async () => {
    const stop = vi.fn();
    render(<Tool running={{ label: "Trying decoders", value: 40 }} stop={stop} />);
    expect(screen.getByRole("progressbar", { name: "Trying decoders" })).toHaveAttribute("aria-valuetext", "40%");
    await userEvent.click(screen.getByRole("button", { name: "Stop" }));
    screen.getByLabelText("Text").focus();
    await userEvent.keyboard("{Escape}");
    expect(stop).toHaveBeenCalledTimes(2);
  });
});

it("ExampleGrid hands over the example", async () => {
  const pick = vi.fn();
  const example = { label: "A hash", text: "5f4d" };
  render(<ExampleGrid examples={[example]} onPick={pick} />);
  await userEvent.click(screen.getByRole("button", { name: /A hash/ }));
  expect(pick).toHaveBeenCalledWith(example);
});

it("ResultCard copies its value and can be shared", async () => {
  const user = userEvent.setup();
  const share = vi.fn();
  render(<ResultCard title="Decoded" value="End of line" onShare={share} />);
  expect(screen.getByRole("group", { name: "Answer" })).toHaveTextContent("End of line");
  await user.click(screen.getByRole("button", { name: "Copy" }));
  expect(await navigator.clipboard.readText()).toBe("End of line");
  await user.click(screen.getByRole("button", { name: "Share…" }));
  expect(share).toHaveBeenCalledOnce();
});

describe("StepTree", () => {
  const node = (id: string, more: Partial<StepNode> = {}): StepNode => ({ id, name: `N${id}`, text: `text ${id}`, ...more });
  const root = node("in", {
    onPath: true,
    children: [node("x1"), node("p", { onPath: true, children: [node("end", { onPath: true, answer: true, tag: "✓ Decoded" }), node("x2")] }), node("x3"), node("g", { name: "Caesar", group: [node("g1"), node("g2"), node("g3")] })],
  });
  const names = () => screen.getAllByRole("button").filter((b) => b.classList.contains("tr-node")).map((b) => b.querySelector(".tr-node__name")?.textContent);

  it("puts the way to the answer in one row, whatever order it comes in", () => {
    const { boxes } = layoutTree(root);
    const row = boxes.filter((b) => b.node.onPath);
    expect(row.map((b) => b.node.id)).toEqual(["in", "p", "end"]);
    expect(new Set(row.map((b) => b.y)).size).toBe(1);
    const spots = boxes.map((b) => `${b.x},${b.y}`);
    expect(new Set(spots).size).toBe(spots.length);
  });

  it("draws one line for each box but the first", () => {
    const { boxes } = layoutTree(root);
    const { path, other } = treeLines(boxes);
    expect(path.match(/M/g)).toHaveLength(2);
    expect((path + other).match(/M/g)).toHaveLength(boxes.length - 1);
  });

  it("goes from box to box with the arrow keys", async () => {
    render(<StepTree label="Steps" root={root} />);
    const box = (name: string) => screen.getAllByRole("button", { name: new RegExp(name) }).find((b) => b.classList.contains("tr-node"));
    box("Nin")?.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(box("Np")).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    expect(box("Nx1")).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}{ArrowRight}");
    expect(box("Nend")).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(box("Nin")).toHaveFocus();
    expect(screen.getAllByRole("button").filter((b) => b.classList.contains("tr-node") && b.tabIndex === 0)).toHaveLength(1);
  });

  it("selects a box", async () => {
    const select = vi.fn();
    render(<StepTree label="Steps" root={root} selected="end" onSelect={select} />);
    expect(screen.getByRole("button", { name: /Nend ✓ Decoded/ })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(screen.getByRole("button", { name: /Nx1/ }));
    expect(select).toHaveBeenCalledWith("x1");
  });

  it("can show only the path, and all of it again", async () => {
    render(<StepTree label="Steps" root={root} />);
    await userEvent.click(screen.getByRole("button", { name: "Show Path Only" }));
    expect(names()).toEqual(["Nin", "Np", "Nend"]);
    await userEvent.click(screen.getByRole("button", { name: "Show All Texts" }));
    expect(names()).toHaveLength(7);
  });

  it("says how many more were tried, and shows them", async () => {
    render(<StepTree label="Steps" root={root} limit={1} />);
    expect(screen.getByText(/more tried/)).toHaveTextContent("3 more tried.");
    await userEvent.click(screen.getByRole("button", { name: "Show More" }));
    expect(screen.getByText(/more tried/)).toHaveTextContent("2 more tried.");
  });

  it("opens a group in its place, and moves into it", async () => {
    render(<StepTree label="Steps" root={root} />);
    const group = screen.getByRole("button", { name: /Caesar ×3 Show all/ });
    expect(group).not.toHaveAttribute("aria-pressed");
    await userEvent.click(group);
    expect(screen.queryByRole("button", { name: /Caesar/ })).toBeNull();
    await waitFor(() => expect(screen.getByRole("button", { name: /Ng1/ })).toHaveFocus());
    expect(screen.getByRole("button", { name: /Ng3/ })).toBeInTheDocument();
  });

  it("zooms, and says how much", async () => {
    render(<StepTree label="Steps" root={root} />);
    await userEvent.click(screen.getByRole("button", { name: "Zoom In" }));
    const reset = screen.getByRole("button", { name: "Zoom: 125%. Reset Zoom" });
    await userEvent.click(reset);
    expect(screen.getByRole("button", { name: "Zoom: 100%. Reset Zoom" })).toBeInTheDocument();
  });
});

describe("HistoryList", () => {
  const days = [
    { label: "Today", entries: [{ id: "1", title: "Greetings", status: "Base64", time: "14:58" }] },
    { label: "Yesterday", entries: [{ id: "2", title: "End of line", status: "Morse code", time: "22:06" }] },
  ];

  it("groups by day, opens and removes", async () => {
    const open = vi.fn();
    const remove = vi.fn();
    render(<HistoryList days={days} current="1" onOpen={open} onRemove={remove} />);
    const today = screen.getByRole("region", { name: "Today" });
    expect(within(today).getByRole("button", { name: /^Greetings/ })).toHaveAttribute("aria-current", "true");
    await userEvent.click(screen.getByRole("button", { name: /^End of line/ }));
    expect(open).toHaveBeenCalledWith("2");
    await userEvent.click(screen.getByRole("button", { name: "Remove Greetings" }));
    expect(remove).toHaveBeenCalledWith("1");
  });

  it("finds by title and by status, and drops empty days", async () => {
    render(<HistoryList days={days} onOpen={() => {}} searchable />);
    await userEvent.type(screen.getByRole("searchbox"), "morse");
    expect(screen.queryByRole("region", { name: "Today" })).toBeNull();
    expect(screen.getByRole("region", { name: "Yesterday" })).toBeInTheDocument();
    await userEvent.type(screen.getByRole("searchbox"), "zzz");
    expect(screen.getByText("No matches.")).toBeInTheDocument();
  });
});

it("MatchList lights up the match under the pointer or the focus", () => {
  const point = vi.fn();
  render(<MatchList label="Matches" matches={[{ id: "m", name: "Email", text: "a@b.example", score: 0.5 }]} onPoint={point} />);
  const item = screen.getByRole("heading", { name: "Email" }).closest("li") as HTMLElement;
  expect(item).toHaveTextContent("Rarity 0.50");
  fireEvent.pointerEnter(item);
  fireEvent.pointerLeave(item);
  fireEvent.focus(within(item).getByRole("button"));
  expect(point.mock.calls).toEqual([["m"], [null], ["m"]]);
});

it("Verdict is announced, in words", () => {
  const { rerender } = render(<Verdict value={null} title="Type some text" />);
  expect(screen.getByRole("status")).toHaveAttribute("data-state", "empty");
  rerender(<Verdict value={false} title="Gibberish" />);
  expect(screen.getByRole("status")).toHaveTextContent("Gibberish");
  expect(screen.getByRole("status")).toHaveAttribute("data-state", "no");
});

it("WordLists adds what was typed, without empty and repeated lines", async () => {
  const add = vi.fn();
  const toggle = vi.fn();
  const remove = vi.fn();
  render(<WordLists lists={[{ id: "n", name: "Names", count: 1204, enabled: true }]} onAdd={add} onToggle={toggle} onRemove={remove} />);
  expect(screen.getByRole("button", { name: "Add Words" })).toBeDisabled();
  await userEvent.type(screen.getByLabelText("New words"), "tron{Enter}{Enter} clu {Enter}tron");
  await userEvent.click(screen.getByRole("button", { name: "Add Words" }));
  expect(add).toHaveBeenCalledWith(["tron", "clu"]);
  expect(screen.getByLabelText("New words")).toHaveValue("");
  await userEvent.click(screen.getByRole("switch", { name: "Names" }));
  expect(toggle).toHaveBeenCalledWith("n", false);
  await userEvent.click(screen.getByRole("button", { name: "Remove Names" }));
  expect(remove).toHaveBeenCalledWith("n");
});
