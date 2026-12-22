/** The light cycle game behind LightGrid: no drawing, no clock, and the same game for the same seed. */

export type Point = readonly [x: number, y: number];
const TURNS: readonly Point[] = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];

export interface Cycle {
  id: string;
  /** The cells it holds, oldest first. The last is where it is. */
  ribbon: Point[];
  heading: number;
  /** Steps until it comes back, or 0 while it rides. */
  out: number;
  /** Rides ended against a wall or a ribbon. */
  crashes: number;
}

/** A small seeded random number generator (mulberry32). */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Arena {
  readonly cycles: Cycle[];
  private readonly held = new Set<number>();
  private readonly random: () => number;

  constructor(
    readonly columns: number,
    readonly rows: number,
    ids: readonly string[],
    seed = 1982,
    private readonly longest = 150,
  ) {
    this.random = seeded(seed);
    this.cycles = ids.map((id) => ({ id, ribbon: [], heading: 0, out: 0, crashes: 0 }));
    for (const c of this.cycles) this.enter(c);
  }

  private key(x: number, y: number): number {
    return y * this.columns + x;
  }

  isFree(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.columns && y < this.rows && !this.held.has(this.key(x, y));
  }

  /** Free cells ahead, up to 14. */
  private ahead([x, y]: Point, heading: number): number {
    const [dx, dy] = TURNS[heading % 4] as Point;
    let n = 0;
    while (n < 14 && this.isFree(x + dx * (n + 1), y + dy * (n + 1))) n++;
    return n;
  }

  private enter(c: Cycle): void {
    for (let tries = 0; tries < 40; tries++) {
      const at: Point = [Math.floor(this.random() * this.columns), Math.floor(this.random() * this.rows)];
      const heading = [0, 1, 2, 3].reduce((best, h) => (this.ahead(at, h) > this.ahead(at, best) ? h : best), 0);
      if (!this.isFree(...at) || this.ahead(at, heading) < 5) continue;
      c.ribbon = [at];
      c.heading = heading;
      c.out = 0;
      this.held.add(this.key(...at));
      return;
    }
    c.out = 10;
  }

  /** Moves every cycle one cell. Returns the ids of those that crashed. */
  step(): string[] {
    const crashed: string[] = [];
    for (const c of this.cycles) {
      if (c.out > 0) {
        c.out--;
        if (c.out === 0) this.enter(c);
        continue;
      }
      const at = c.ribbon.at(-1) as Point;
      const straight = this.ahead(at, c.heading);
      if (straight === 0 || straight < 3 || this.random() < 0.05) {
        const [left, right] = [(c.heading + 3) % 4, (c.heading + 1) % 4];
        const [l, r] = [this.ahead(at, left), this.ahead(at, right)];
        const best = l === r ? (this.random() < 0.5 ? left : right) : l > r ? left : right;
        // A turn into a dead end is worse than running on
        if (Math.max(l, r) > straight || (straight > 0 && Math.max(l, r) > 8 && this.random() < 0.6)) c.heading = best;
      }
      const [dx, dy] = TURNS[c.heading] as Point;
      const next: Point = [at[0] + dx, at[1] + dy];
      if (!this.isFree(...next)) {
        for (const p of c.ribbon) this.held.delete(this.key(...p));
        c.ribbon = [];
        c.out = 28;
        c.crashes++;
        crashed.push(c.id);
        continue;
      }
      c.ribbon.push(next);
      this.held.add(this.key(...next));
      if (c.ribbon.length > this.longest) this.held.delete(this.key(...(c.ribbon.shift() as Point)));
    }
    return crashed;
  }
}

/** The ends and the turns of a ribbon: the points needed to draw it. */
export function corners(ribbon: readonly Point[]): Point[] {
  return ribbon.filter((_, i) => {
    const a = ribbon[i - 1];
    const b = ribbon[i + 1];
    return !a || !b || (a[0] !== b[0] && a[1] !== b[1]);
  });
}

/** Where a name is written: its middle, its baseline and half its width. */
export interface Label {
  x: number;
  y: number;
  half: number;
}
const LINE = 18;

/**
 * The free baseline nearest to where a name wants to be. It can only be there, or right above
 * or below a name already written, so there's a short list to choose from. With no room at all
 * the names overlap.
 */
export function freeRow(names: readonly Label[], { x, y, half }: Label, height: number): number {
  const near = names.filter((n) => Math.abs(n.x - x) < n.half + half);
  return (
    [y, ...near.flatMap((n) => [n.y - LINE, n.y + LINE])]
      .filter((row) => row >= 12 && row <= height && near.every((n) => Math.abs(n.y - row) > LINE - 0.01))
      .sort((a, b) => Math.abs(a - y) - Math.abs(b - y))[0] ?? y
  );
}
