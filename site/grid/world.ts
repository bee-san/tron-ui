// The made-up night the dashboard shows. It starts the same every time, so the page's HTML can
// be written ahead, and steps on from there.

import type { MapUnit, TerminalLine, Tone } from "@bee-san/tron-ui";
import { seeded } from "../../src/lib/arena";

export const MODES = [
  { value: "patrol", label: "Patrol", tone: "accent", rate: 1, load: 38, speed: 130 },
  { value: "games", label: "Games", tone: "accent", rate: 1, load: 64, speed: 285 },
  { value: "pursuit", label: "Pursuit", tone: "warn", rate: 24, load: 81, speed: 330 },
  { value: "breach", label: "Breach", tone: "danger", rate: 90, load: 96, speed: 362 },
] as const;
export type Mode = (typeof MODES)[number]["value"];
export const modeOf = (mode: Mode) => MODES.find((m) => m.value === mode) as (typeof MODES)[number];

export const RIDERS = [
  { id: "sam", name: "SAM", tone: "accent" },
  { id: "quorra", name: "QUORRA", tone: "ok" },
  { id: "rinzler", name: "RINZLER", tone: "danger" },
  { id: "sark", name: "SARK II", tone: "danger" },
] as const satisfies readonly { id: string; name: string; tone: Tone }[];

export const STREETS = [10, 6] as const;

interface Walker {
  id: string;
  label: string;
  x: number;
  y: number;
  tone?: Tone;
  route: [number, number][];
}

export interface Sector {
  name: string;
  load: number;
  programs: number;
}

export interface World {
  tick: number;
  integrity: number;
  sync: number;
  memory: number;
  drift: number;
  load: number[];
  speeds: Record<string, number[]>;
  walkers: Walker[];
  sectors: Sector[];
  log: TerminalLine[];
}

const CHATTER: Record<Mode, readonly { text: string; tone?: Tone }[]> = {
  patrol: [
    { text: "RCG-02 passed the armory" },
    { text: "Lift 4 back in service", tone: "ok" },
    { text: "Two programs asked for the way to the club" },
    { text: "Sailer docked at the north pier", tone: "ok" },
    { text: "Bit on channel 9 says yes" },
    { text: "RCG-03 back from the Outlands road" },
    { text: "Armory counted: 212 discs, 212 owners", tone: "ok" },
    { text: "Someone left a cycle on the club steps" },
  ],
  games: [
    { text: "Crowd at the arena: 41,200" },
    { text: "Floor panel 7 replaced between rounds" },
    { text: "Ribbon contact in sector 3", tone: "warn" },
    { text: "Next pair to the lifts" },
    { text: "Disc returned to the armory", tone: "ok" },
    { text: "Blue pair takes the outer lane" },
    { text: "Ramp 2 stuck half up", tone: "warn" },
    { text: "Medal ceremony moved to the balcony" },
    { text: "Spare batons sent to gate 1" },
  ],
  pursuit: [
    { text: "RCG-03 has a visual", tone: "warn" },
    { text: "Target turned north at the arena", tone: "warn" },
    { text: "Bridge 2 raised" },
    { text: "RCG-01 low on charge", tone: "warn" },
    { text: "Light jet asking for clearance" },
    { text: "Two cycles crossed the plaza at 330 kph", tone: "warn" },
    { text: "Tower 9 lost them in the old quarter" },
    { text: "Checkpoint up on the pier road", tone: "ok" },
  ],
  breach: [
    { text: "Outer wall open at gate 6", tone: "danger" },
    { text: "Rectifier running without orders", tone: "danger" },
    { text: "Sector 5 not answering", tone: "danger" },
    { text: "All programs to the towers", tone: "warn" },
    { text: "Beam dropped for 0.4 s", tone: "warn" },
    { text: "Portal light fading over the ridge", tone: "warn" },
    { text: "Gate 6 crew answering again", tone: "ok" },
    { text: "Bit on channel 9 says no" },
  ],
};

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const near = (from: number, to: number, pull: number, noise: number) => from + (to - from) * pull + noise;
/** The night's clock: a cycle and its hundredths. */
export const stamp = (tick: number): string => `${1082 + Math.floor(tick / 100)}.${String(tick % 100).padStart(2, "0")}`;

export const blocksApart = (a: { x: number; y: number }, b: { x: number; y: number }): number => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

export function step(w: World, mode: Mode, random: () => number): World {
  const m = modeOf(mode);
  const noise = (size: number) => (random() - 0.5) * 2 * size;
  const tick = w.tick + 1;
  const hunting = mode === "pursuit" || mode === "breach";
  const prey = w.walkers[0] as Walker;
  const walkers = [...w.walkers];
  w.walkers.forEach((u, i) => {
    // Everyone moves in turn, so the map is never all in motion
    if ((tick + i) % 2) return;
    const ways = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]
      .map(([dx = 0, dy = 0]) => ({ x: u.x + dx, y: u.y + dy }))
      .filter((p) => p.x > 0 && p.y > 0 && p.x < STREETS[0] && p.y < STREETS[1])
      // One to a crossing, counting where the others are about to be
      .filter((p) => !walkers.some((o, j) => j !== i && o.x === p.x && o.y === p.y));
    const back = u.route.at(-2);
    const score = (p: { x: number; y: number }) => {
      const turnBack = back && back[0] === p.x && back[1] === p.y ? 2.5 : 0;
      const distance = blocksApart(p, prey);
      // The hunters close in, but they keep a block between them and a user
      if (i > 0 && hunting) return (distance < 1 ? 9 : distance) + turnBack + random();
      return random() * 3 + turnBack;
    };
    const next = ways.map((p) => ({ p, s: score(p) })).sort((a, b) => a.s - b.s)[0]?.p ?? u;
    walkers[i] = { ...u, ...next, route: [...u.route, [next.x, next.y] as [number, number]].slice(-5) };
  });
  const lines = CHATTER[mode];
  const recent = w.log.slice(-4).map((l) => l.text);
  const fresh = lines.filter((l) => !recent.includes(l.text));
  const line = fresh[Math.floor(random() * fresh.length)];
  return {
    tick,
    integrity: clamp(near(w.integrity, mode === "breach" ? 61 : 97, 0.08, noise(0.6)), 0, 100),
    sync: clamp(near(w.sync, hunting ? 72 : 91, 0.1, noise(2)), 0, 100),
    memory: clamp(w.memory + 0.05, 0, 100),
    drift: clamp(near(w.drift, mode === "breach" ? 6 : mode === "pursuit" ? 2.4 : 0.3, 0.12, noise(0.3)), 0, 9.9),
    load: [...w.load.slice(1), Math.round(clamp(near(w.load.at(-1) ?? 0, m.load, 0.2, noise(5)), 4, 100))],
    speeds: Object.fromEntries(RIDERS.map((r, i) => [r.id, [...(w.speeds[r.id] ?? []).slice(1), Math.round(clamp(near(w.speeds[r.id]?.at(-1) ?? 0, m.speed - i * 9, 0.3, noise(28)), 0, 400))]])),
    walkers,
    sectors: w.sectors.map((s, i) => ({ ...s, load: Math.round(clamp(near(s.load, m.load - 18 + i * 7, 0.12, noise(4)), 2, 100)), programs: Math.max(0, s.programs + Math.round(noise(6))) })),
    log: tick % 4 === 0 && line ? [...w.log, { id: tick, time: stamp(tick), ...line }].slice(-40) : w.log,
  };
}

/** The world after a quiet start. */
export function begin(): World {
  const walker = (id: string, label: string, x: number, y: number, tone?: Tone): Walker => ({ id, label, x, y, tone, route: [[x, y]] });
  let world: World = {
    tick: 0,
    integrity: 97,
    sync: 90,
    memory: 54,
    drift: 0.3,
    load: Array.from({ length: 24 }, () => 40),
    speeds: Object.fromEntries(RIDERS.map((r) => [r.id, Array.from({ length: 20 }, () => 240)])),
    walkers: [walker("quorra", "QUORRA", 3, 4, "ok"), walker("r1", "RCG-01", 7, 1, "danger"), walker("r2", "RCG-02", 9, 4, "danger"), walker("r3", "RCG-03", 5, 2, "danger")],
    sectors: [
      { name: "Tron City", load: 52, programs: 8120 },
      { name: "Game Grid", load: 64, programs: 412 },
      { name: "Sea of Simulation", load: 21, programs: 38 },
      { name: "Rectifier", load: 44, programs: 1960 },
      { name: "Outlands", load: 12, programs: 7 },
    ],
    log: [],
  };
  const random = seeded(7);
  for (let i = 0; i < 48; i++) world = step(world, "games", random);
  return world;
}

export const toMap = (w: World): MapUnit[] => w.walkers.map((u) => ({ ...u, x: u.x / STREETS[0], y: u.y / STREETS[1], route: u.route.map(([x, y]) => [x / STREETS[0], y / STREETS[1]] as const) }));
