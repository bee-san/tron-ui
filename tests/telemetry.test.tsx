import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { BarChart, Connectors, Gauge, HexField, IdentityDisc, LightGrid, LineChart, SectorMap, Sparkline, Waveform } from "../src";
import { Arena, corners, freeRow, seeded, type Label } from "../src/lib/arena";
import { compact, niceTicks } from "../src/lib/chart";
import { wavePath } from "../src/components/Waveform";
import { scrollAway, scrollBack } from "./setup";

describe("charts", () => {
  const chart = {
    label: "Speed",
    labels: ["06", "07", "08"],
    series: [
      { id: "b", label: "Blue", values: [10, 20, 30] },
      { id: "o", label: "Orange", values: [5, 15, 40] },
    ],
  };

  it("read out the last point, and any other with the arrow keys", () => {
    render(<LineChart {...chart} />);
    const cursor = screen.getByRole("slider", { name: "Speed" });
    expect(cursor).toHaveAttribute("aria-valuetext", "08: Blue 30, Orange 40");
    fireEvent.change(cursor, { target: { value: "1" } });
    expect(cursor).toHaveAttribute("aria-valuetext", "07: Blue 20, Orange 15");
    expect(screen.getByText("20", { selector: "b" })).toBeInTheDocument();
  });

  it("draw a line for each series and a bar for each value", () => {
    const { container, unmount } = render(<LineChart {...chart} />);
    expect(container.querySelectorAll(".tr-chart__line")).toHaveLength(2);
    unmount();
    const bars = render(<BarChart {...chart} />).container;
    expect(bars.querySelectorAll(".tr-chart__bar")).toHaveLength(6);
  });

  it("have round ticks", () => {
    expect(niceTicks(0, 100)).toEqual([0, 25, 50, 75, 100]);
    expect(niceTicks(0, 340)).toEqual([0, 100, 200, 300]);
    expect(niceTicks(0, 0.9)).toEqual([0, 0.25, 0.5, 0.75]);
    expect(niceTicks(5, 5)).toEqual([5]);
    expect([950, 12_345, 0.126].map(compact)).toEqual(["950", "12.3k", "0.13"]);
  });
});

it("pictures say what they show", () => {
  render(
    <>
      <Sparkline label="Charge" values={[20, 84, 60]} />
      <IdentityDisc label="Quorra" rings={[{ label: "Sync", value: 81.6 }]} />
      <HexField label="Shield whole" columns={3} rows={2} cells={[]} />
      <Waveform label="Beam" channels={[{ id: "a", amplitude: 1, frequency: 2 }]} />
      <SectorMap label="City" units={[{ id: "r", label: "RCG-01", x: 0.5, y: 0.5 }]} />
      <LightGrid label="A match" riders={[{ id: "s", name: "SAM" }]} />
    </>,
  );
  expect(screen.getAllByRole("img").map((i) => i.getAttribute("aria-label"))).toEqual(["Charge: now 60, from 20 to 84", "Quorra. Sync 82%", "Shield whole", "Beam", "City. RCG-01", "A match"]);
});

it("instruments rest while they're off screen", () => {
  const { container } = render(
    <>
      <HexField label="Shield whole" columns={3} rows={2} cells={[]} ripple={[1, 1]} />
      <IdentityDisc label="Quorra" rings={[]} />
      <Connectors label="Couplings" links={[{ id: "a", from: "CORE A", to: "ARENA", state: "live" }]} />
    </>,
  );
  const moving = () => [container.querySelector('.tr-hex[data-ripple="true"]'), container.querySelector('.tr-disc[data-spin="true"]'), container.querySelector(".tr-links__pulse")].map(Boolean);
  expect(moving()).toEqual([true, true, true]);
  act(scrollAway);
  expect(moving()).toEqual([false, false, false]);
  act(scrollBack);
  expect(moving()).toEqual([true, true, true]);
});

it("SectorMap tells hostile units from the others by shape", () => {
  const { container } = render(
    <SectorMap
      label="City"
      units={[
        { id: "q", label: "Quorra", x: 0.2, y: 0.5 },
        { id: "r", label: "RCG-01", x: 0.5, y: 0.5, tone: "danger" },
      ]}
    />,
  );
  const [friend, hostile] = [...container.querySelectorAll(".tr-map__unit > path")].map((p) => p.getAttribute("d"));
  expect(friend).not.toBe(hostile);
});

it("Gauge is a meter", () => {
  render(<Gauge label="Speed" value={287} max={400} unit="kph" />);
  const gauge = screen.getByRole("meter", { name: "Speed" });
  expect(gauge).toHaveAttribute("aria-valuemax", "400");
  expect(gauge).toHaveAttribute("aria-valuetext", "287 kph");
});

describe("Connectors", () => {
  const links = [
    { id: "a", from: "CORE A", to: "ARENA", state: "live" },
    { id: "b", from: "CORE B", to: "CITY", state: "fault" },
  ] as const;

  it("are pressed while they're live, and say where they lead", async () => {
    const toggle = vi.fn();
    render(<Connectors label="Couplings" links={links} onToggle={toggle} />);
    expect(screen.getByRole("button", { name: "CORE A to ARENA, connected" })).toHaveAttribute("aria-pressed", "true");
    const fault = screen.getByRole("button", { name: "CORE B to CITY, fault" });
    expect(fault).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(fault);
    expect(toggle).toHaveBeenCalledWith("b");
  });

  it("are plain text without onToggle", () => {
    render(<Connectors label="Couplings" links={links} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("group", { name: "Couplings" })).toHaveTextContent("CORE A to ARENA, connected");
  });
});

it("a wave starts and ends on the middle line", () => {
  const path = wavePath({ id: "a", amplitude: 1, frequency: 3, noise: 0.4 }, 12.5);
  expect(path.startsWith("M0.0 50.0L")).toBe(true);
  expect(path.endsWith("L100.0 50.0")).toBe(true);
});

describe("the light cycle game", () => {
  const play = (seed: number, steps: number) => {
    const game = new Arena(40, 24, ["a", "b", "c"], seed);
    for (let i = 0; i < steps; i++) game.step();
    return game;
  };

  it("is the same for the same seed", () => {
    expect(play(5, 300).cycles).toEqual(play(5, 300).cycles);
    expect(play(5, 300).cycles).not.toEqual(play(6, 300).cycles);
  });

  it("never lets two cycles hold one cell, or one leave the floor", () => {
    const game = new Arena(40, 24, ["a", "b", "c"], 11);
    for (let i = 0; i < 1500; i++) {
      game.step();
      const cells = game.cycles.flatMap((c) => c.ribbon);
      if (new Set(cells.map(([x, y]) => y * 40 + x)).size !== cells.length) throw new Error(`two in one cell at step ${i}`);
      if (cells.some(([x, y]) => x < 0 || y < 0 || x >= 40 || y >= 24)) throw new Error(`off the floor at step ${i}`);
    }
  });

  it("brings crashed cycles back", () => {
    const game = play(3, 3000);
    expect(game.cycles.reduce((n, c) => n + c.crashes, 0)).toBeGreaterThan(0);
    for (let i = 0; i < 60 && game.cycles.some((c) => c.out); i++) game.step();
    expect(game.cycles.some((c) => c.ribbon.length > 0)).toBe(true);
  });

  it("draws a ribbon from its ends and turns", () => {
    expect(
      corners([
        [0, 0],
        [1, 0],
        [2, 0],
        [2, 1],
        [2, 2],
      ]),
    ).toEqual([
      [0, 0],
      [2, 0],
      [2, 2],
    ]);
  });
});

describe("the riders' names", () => {
  const apart = (a: Label, b: Label) => Math.abs(a.x - b.x) >= a.half + b.half || Math.abs(a.y - b.y) > 17.9;

  it("find a row between two others at mid height, where stepping towards the middle never ended", () => {
    const taken = [
      { x: 50, y: 74, half: 30 },
      { x: 50, y: 92, half: 30 },
    ];
    const y = freeRow(taken, { x: 50, y: 80, half: 30 }, 163);
    for (const t of taken) expect(apart(t, { x: 50, y, half: 30 })).toBe(true);
  });

  it("stay where they are when nothing is in the way", () => {
    expect(freeRow([{ x: 200, y: 80, half: 30 }], { x: 50, y: 80, half: 30 }, 163)).toBe(80);
  });

  it("never cover each other or leave the canvas while there's room", () => {
    const random = seeded(7);
    for (let game = 0; game < 3000; game++) {
      const names: Label[] = [];
      const h = 137 + random() * 300;
      for (let i = 0; i < 4; i++) {
        const name = { x: 40 + random() * 60, y: 14 + random() * (h - 20), half: 32 };
        const y = freeRow(names, name, h);
        expect(y).toBeGreaterThanOrEqual(12);
        expect(y).toBeLessThanOrEqual(h);
        for (const other of names) expect(apart(other, { ...name, y })).toBe(true);
        names.push({ ...name, y });
      }
    }
  });

  it("overlap rather than hang when there's no room", () => {
    const crowd = Array.from({ length: 6 }, (_, i) => ({ x: 20, y: 12 + i * 5, half: 30 }));
    expect(freeRow(crowd, { x: 20, y: 20, half: 30 }, 40)).toBe(20);
  });
});
