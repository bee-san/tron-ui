import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Accordion, Card, Checklist, Collapsible, Countdown, Table, Tabs, Terminal, timeInWords, Timeline } from "../src";
import { prefer } from "./setup";

afterEach(() => {
  vi.useRealTimers();
});

describe("Tabs", () => {
  const items = [
    { id: "a", label: "Memory", content: "matches" },
    { id: "b", label: "Sealed", content: "secret", disabled: true },
    { id: "c", label: "Code", content: "unlike any other" },
  ];

  it("ties each tab to its panel", () => {
    render(<Tabs label="Disc" items={items} />);
    const tab = screen.getByRole("tab", { name: "Memory" });
    expect(tab).toHaveAttribute("aria-selected", "true");
    const panel = screen.getByRole("tabpanel", { name: "Memory" });
    expect(panel).toHaveTextContent("matches");
    expect(tab).toHaveAttribute("aria-controls", panel.id);
  });

  it("moves with the arrows, Home and End, round the ends and past what's disabled", async () => {
    render(<Tabs label="Disc" items={items} />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Code" })).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("unlike any other");
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Memory" })).toHaveFocus();
    await userEvent.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "Code" })).toHaveFocus();
    await userEvent.keyboard("{Home}");
    expect(screen.getByRole("tab", { name: "Memory" })).toHaveFocus();
  });

  it("puts one tab in the Tab order", () => {
    render(<Tabs label="Disc" items={items} defaultValue="c" />);
    expect(screen.getAllByRole("tab").map((t) => t.tabIndex)).toEqual([-1, -1, 0]);
  });
});

describe("Accordion", () => {
  const items = [
    { id: "a", title: "Disc", content: "Don't lose it" },
    { id: "b", title: "Portal", content: "Eight hours" },
  ];

  it("opens one at a time, and says which", async () => {
    render(<Accordion items={items} defaultOpen={["a"]} />);
    const [disc, portal] = screen.getAllByRole("button") as [HTMLElement, HTMLElement];
    expect(disc).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(portal);
    expect(portal).toHaveAttribute("aria-expanded", "true");
    expect(disc).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("region", { name: "Portal" })).toHaveTextContent("Eight hours");
    expect(screen.queryByRole("region", { name: "Disc" })).toBeNull();
    portal.focus();
    await userEvent.keyboard("{Enter}");
    expect(portal).toHaveAttribute("aria-expanded", "false");
  });

  it("can keep several open", async () => {
    render(<Accordion items={items} multiple defaultOpen={["a"]} />);
    await userEvent.click(screen.getByRole("button", { name: "Portal" }));
    expect(screen.getAllByRole("region")).toHaveLength(2);
  });
});

it("Collapsible opens from its summary", async () => {
  render(<Collapsible summary="Filters">Rarity</Collapsible>);
  const details = screen.getByRole("group");
  expect(details).not.toHaveAttribute("open");
  await userEvent.click(screen.getByText("Filters"));
  expect(details).toHaveAttribute("open");
});

it("Card is a region named by its title", () => {
  render(
    <Card title="Hangar" level={2}>
      One jet
    </Card>,
  );
  expect(screen.getByRole("region", { name: "Hangar" })).toHaveTextContent("One jet");
  expect(screen.getByRole("heading", { level: 2, name: "Hangar" })).toBeInTheDocument();
});

describe("Table", () => {
  const rows = [
    { name: "Quorra", wins: 41 },
    { name: "Rinzler", wins: 188 },
    { name: "Gem", wins: 6 },
  ];
  const names = () => screen.getAllByRole("row").slice(1).map((r) => within(r).getAllByRole("cell")[0]?.textContent);

  it("sorts numbers as numbers, both ways, and says so", async () => {
    render(
      <Table
        caption="Standings"
        rows={rows}
        rowKey={(r) => r.name}
        columns={[
          { id: "name", header: "Program", cell: (r) => r.name },
          { id: "wins", header: "Wins", cell: (r) => r.wins, sortBy: (r) => r.wins },
        ]}
      />,
    );
    const header = screen.getByRole("columnheader", { name: "Wins" });
    expect(screen.getByRole("columnheader", { name: "Program" })).not.toHaveAttribute("aria-sort");
    expect(header).toHaveAttribute("aria-sort", "none");
    await userEvent.click(screen.getByRole("button", { name: "Wins" }));
    expect(header).toHaveAttribute("aria-sort", "ascending");
    expect(names()).toEqual(["Gem", "Quorra", "Rinzler"]);
    await userEvent.click(screen.getByRole("button", { name: "Wins" }));
    expect(header).toHaveAttribute("aria-sort", "descending");
    expect(names()).toEqual(["Rinzler", "Quorra", "Gem"]);
  });
});

it("Checklist counts what's done", async () => {
  function Launch() {
    const [done, setDone] = useState<string[]>([]);
    return (
      <Checklist
        label="Launch"
        done={done}
        onChange={setDone}
        items={[
          { id: "disc", label: "Disc" },
          { id: "beam", label: "Beam" },
        ]}
      />
    );
  }
  render(<Launch />);
  expect(screen.getByRole("progressbar", { name: "Launch" })).toHaveAttribute("aria-valuetext", "0 of 2");
  await userEvent.click(screen.getByRole("checkbox", { name: "Beam" }));
  expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "1 of 2");
  await userEvent.click(screen.getByRole("checkbox", { name: "Beam" }));
  expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "0 of 2");
});

describe("Countdown", () => {
  it("runs out once, changing its tone on the way", () => {
    vi.useFakeTimers();
    const end = vi.fn();
    const { container } = render(<Countdown label="Portal" seconds={10} warnAt={6} dangerAt={3} onEnd={end} />);
    const root = container.firstElementChild;
    expect(root).not.toHaveAttribute("data-tone");
    act(() => vi.advanceTimersByTime(5000));
    expect(root).toHaveAttribute("data-tone", "warn");
    act(() => vi.advanceTimersByTime(3000));
    expect(root).toHaveAttribute("data-tone", "danger");
    expect(end).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(9000));
    expect(end).toHaveBeenCalledOnce();
    expect(screen.getByRole("timer", { name: "0 seconds left" })).toBeInTheDocument();
  });

  it("holds, and starts again from a new number", () => {
    vi.useFakeTimers();
    const { rerender } = render(<Countdown label="Portal" seconds={3700} running={false} />);
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.getByRole("timer")).toHaveAccessibleName("1 hour 1 minute left");
    rerender(<Countdown label="Portal" seconds={45} running={false} />);
    expect(screen.getByRole("timer")).toHaveAccessibleName("45 seconds left");
  });

  it("drops the tenths with reduced motion", () => {
    prefer({ less: true });
    const { container } = render(<Countdown label="Portal" seconds={10} />);
    expect(container.querySelector(".tr-count__small")).toBeNull();
  });

  it("says times in words", () => {
    expect([0, 1, 59, 60, 3600, 27739].map(timeInWords)).toEqual(["0 seconds", "1 second", "59 seconds", "1 minute", "1 hour", "7 hours 42 minutes"]);
  });
});

describe("Terminal", () => {
  it("is a log, takes commands, and brings back old ones", async () => {
    const run = vi.fn();
    render(<Terminal label="Basement" lines={[{ id: 1, text: "ready" }]} onCommand={run} />);
    expect(screen.getByRole("log", { name: "Basement" })).toHaveTextContent("ready");
    const input = screen.getByRole("textbox", { name: "Basement: command" });
    await userEvent.type(input, "whoami{Enter}");
    await userEvent.type(input, "exit{Enter}");
    expect(run.mock.calls).toEqual([["whoami"], ["exit"]]);
    expect(input).toHaveValue("");
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    expect(input).toHaveValue("whoami");
    await userEvent.keyboard("{ArrowDown}");
    expect(input).toHaveValue("exit");
  });

  it("can keep quiet", () => {
    render(<Terminal label="Watch" lines={[]} announce={false} />);
    expect(screen.getByRole("log")).toHaveAttribute("aria-live", "off");
    expect(screen.queryByRole("textbox")).toBeNull();
  });
});

it("Timeline marks what's happening now", () => {
  render(
    <Timeline
      label="Tonight"
      current="b"
      events={[
        { id: "a", time: "21:04", title: "Arcade" },
        { id: "b", time: "22:15", title: "Club" },
      ]}
    />,
  );
  const items = within(screen.getByRole("list", { name: "Tonight" })).getAllByRole("listitem");
  expect(items.map((i) => i.getAttribute("aria-current"))).toEqual([null, "step"]);
});

it("fires no change for a disabled tab", () => {
  const change = vi.fn();
  render(<Tabs label="x" onChange={change} items={[{ id: "a", label: "A", content: "" }, { id: "b", label: "B", content: "", disabled: true }]} />);
  fireEvent.click(screen.getByRole("tab", { name: "B" }));
  expect(change).not.toHaveBeenCalled();
});
