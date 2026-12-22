import { useEffect, useMemo, useRef } from "react";
import { Arena, corners, type Point } from "../lib/arena";
import type { Tone, Vars } from "../lib/cx";
import { useFrames, useOnScreen, useReducedMotion } from "../lib/motion";

export interface Rider {
  id: string;
  /** Drawn over the cycle, so riders differ by more than colour. */
  name: string;
  /** @default "accent" */
  tone?: Tone;
}

export interface LightGridProps {
  /** What is going on, for screen readers. */
  label: string;
  riders: readonly Rider[];
  /** @default true */
  running?: boolean;
  /** Cells a second.
   * @default 16 */
  speed?: number;
  /** The same seed plays the same game.
   * @default 1982 */
  seed?: number;
  /** A CSS aspect ratio.
   * @default "16 / 9" */
  ratio?: string;
  /** Called when a rider hits something. */
  onCrash?: (id: string) => void;
}

const COLUMNS = 64;
const ROWS = 34;
const FAR = 0.8;
/** How high a ribbon stands, in cells */
const WALL = 1.5;

interface Shard {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  color: string;
}

/** A light cycle match that plays itself. It’s one canvas, it rests off screen, and with reduced motion it’s a still. */
export function LightGrid({ label, riders, running = true, speed = 16, seed = 1982, ratio, onCrash }: LightGridProps) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const shards = useRef<Shard[]>([]);
  const clock = useRef({ last: 0, owed: 0 });
  const seen = useOnScreen(root);
  const calm = useReducedMotion();
  const ids = riders.map((r) => r.id).join("|");
  const arena = useMemo(() => {
    const game = new Arena(COLUMNS, ROWS, ids.split("|"), seed);
    // Start with ribbons on the floor instead of an empty one
    for (let i = 0; i < 70; i++) game.step();
    return game;
  }, [ids, seed]);

  const draw = (between: number) => {
    const el = canvas.current;
    const g = el?.getContext("2d");
    if (!el || !g || !el.clientWidth) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const [w, h] = [el.clientWidth, el.clientHeight];
    if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) {
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const css = getComputedStyle(el);
    const token = (name: string) => css.getPropertyValue(`--tr-${name}`).trim();
    const glow = Number(token("glow")) || 0;
    const color = (tone: Tone = "accent") => token(tone === "neutral" ? "muted" : tone);
    const ink = token("ink");

    // The camera stands over the near edge: the far edge is FAR further away
    const drop = (0.85 * h) / (1 - 1 / (1 + FAR));
    const at = (x: number, y: number, z = 0): Point => {
      const near = 1 / (1 + FAR * (1 - y / ROWS));
      return [w / 2 + (x - COLUMNS / 2) * (w / COLUMNS) * near, 0.98 * h - drop + drop * near - z * (w / COLUMNS) * near];
    };
    const line = (a: Point, b: Point) => {
      g.moveTo(a[0], a[1]);
      g.lineTo(b[0], b[1]);
    };

    g.clearRect(0, 0, w, h);
    g.lineWidth = 1;
    g.strokeStyle = token("hairline");
    g.beginPath();
    for (let x = 0; x <= COLUMNS; x += 4) line(at(x, 0), at(x, ROWS));
    for (let y = 0; y <= ROWS; y += 4) line(at(0, y), at(COLUMNS, y));
    line(at(0, ROWS), at(COLUMNS, ROWS));
    g.stroke();

    // Walls, from the far end to the near one
    const walls: { a: Point; b: Point; color: string; near: number; hostile: boolean }[] = [];
    const heads: { p: Point; rider: Rider }[] = [];
    arena.cycles.forEach((c, i) => {
      const rider = riders[i];
      const [from, to] = [c.ribbon.at(-2), c.ribbon.at(-1)];
      if (!rider || !to) return;
      const head: Point = from ? [from[0] + (to[0] - from[0]) * between, from[1] + (to[1] - from[1]) * between] : to;
      const points = corners(c.ribbon);
      points[points.length - 1] = head;
      for (let n = 1; n < points.length; n++) {
        const [a, b] = [points[n - 1] as Point, points[n] as Point];
        walls.push({ a, b, color: color(rider.tone), near: Math.max(a[1], b[1]), hostile: rider.tone === "danger" });
      }
      heads.push({ p: head, rider });
    });
    walls.sort((a, b) => a.near - b.near);
    for (const { a, b, color: c, hostile } of walls) {
      const [a0, b0, b1, a1] = [at(...a), at(...b), at(...b, WALL), at(...a, WALL)];
      g.beginPath();
      line(a0, b0);
      g.lineTo(b1[0], b1[1]);
      g.lineTo(a1[0], a1[1]);
      g.closePath();
      g.fillStyle = c;
      g.globalAlpha = 0.24;
      g.fill();
      g.strokeStyle = c;
      if (glow) {
        g.globalAlpha = 0.16 * glow;
        g.lineWidth = 6;
        g.beginPath();
        line(a1, b1);
        g.stroke();
      }
      g.globalAlpha = 1;
      g.lineWidth = 1.5;
      // A hostile ribbon is broken, for eyes and themes that don't tell the colours apart
      if (hostile) g.setLineDash([8, 4]);
      g.beginPath();
      line(a1, b1);
      g.stroke();
      g.setLineDash([]);
      g.globalAlpha = 0.4;
      g.lineWidth = 1;
      g.beginPath();
      line(a0, b0);
      g.stroke();
    }
    g.globalAlpha = 1;

    for (const s of shards.current) {
      const [x, y] = at(s.x, s.y, s.z);
      const size = 1.5 + 4 * s.life;
      g.globalAlpha = s.life;
      g.fillStyle = s.color;
      g.fillRect(x - size / 2, y - size / 2, size, size);
    }
    g.globalAlpha = 1;

    g.font = `600 12px ${token("font-ui") || "sans-serif"}`;
    g.textAlign = "center";
    const names: [x: number, y: number, half: number][] = [];
    for (const { p, rider } of heads) {
      const [x, y] = at(...p, WALL / 2);
      const c = color(rider.tone);
      if (glow) {
        const halo = g.createRadialGradient(x, y, 0, x, y, 26);
        halo.addColorStop(0, c);
        halo.addColorStop(1, "transparent");
        g.globalAlpha = 0.5 * glow;
        g.fillStyle = halo;
        g.fillRect(x - 26, y - 26, 52, 52);
        g.globalAlpha = 1;
      }
      g.fillStyle = ink;
      g.beginPath();
      // A square for a friend, a diamond for the others
      const r = rider.tone === "danger" ? 6 : 4;
      if (r === 6) for (const [dx, dy] of [[0, -r], [r, 0], [0, r], [-r, 0]] as const) g.lineTo(x + dx, y + dy);
      else g.rect(x - r, y - r, 2 * r, 2 * r);
      g.fill();
      const half = g.measureText(rider.name).width / 2 + 5;
      const tx = Math.max(half, Math.min(w - half, x));
      let ty = y < 34 ? y + 26 : y - 17;
      while (names.some(([nx, ny, nh]) => Math.abs(nx - tx) < nh + half && Math.abs(ny - ty) < 18)) ty += ty > h / 2 ? -18 : 18;
      names.push([tx, ty, half]);
      g.fillStyle = token("sunken");
      g.globalAlpha = 0.78;
      g.fillRect(tx - half, ty - 12, half * 2, 17);
      g.globalAlpha = 1;
      g.fillStyle = c;
      g.fillText(rider.name, tx, ty);
    }
  };

  const moving = running && seen && !calm;
  useFrames(
    (seconds) => {
      const t = clock.current;
      const passed = Math.min(0.25, seconds - (t.last || seconds));
      t.last = seconds;
      t.owed += passed * speed;
      while (t.owed >= 1) {
        t.owed--;
        const before = new Map(arena.cycles.map((c) => [c.id, c.ribbon.at(-1)]));
        for (const id of arena.step()) {
          const p = before.get(id);
          const css = canvas.current && getComputedStyle(canvas.current);
          const tone = riders.find((r) => r.id === id)?.tone ?? "accent";
          if (p && css) {
            const c = css.getPropertyValue(`--tr-${tone === "neutral" ? "muted" : tone}`).trim();
            for (let i = 0; i < 26; i++) {
              const angle = Math.random() * 2 * Math.PI;
              const push = 2 + Math.random() * 7;
              shards.current.push({ x: p[0], y: p[1], z: 0.6, vx: Math.cos(angle) * push, vy: Math.sin(angle) * push, vz: 3 + Math.random() * 9, life: 1, color: c });
            }
          }
          onCrash?.(id);
        }
      }
      shards.current = shards.current.filter((s) => {
        s.x += s.vx * passed;
        s.y += s.vy * passed;
        s.z = Math.max(0, s.z + s.vz * passed);
        s.vz -= 20 * passed;
        s.life -= passed * 0.9;
        return s.life > 0;
      });
      draw(t.owed);
    },
    moving,
    40,
  );

  // Without the clock: once now, and again when the size or the theme changes
  const still = useRef(draw);
  useEffect(() => {
    still.current = draw;
  });
  useEffect(() => {
    clock.current.last = 0;
    if (moving || !root.current) return;
    const redraw = () => still.current(1);
    redraw();
    const size = new ResizeObserver(redraw);
    const theme = new MutationObserver(redraw);
    size.observe(root.current);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => {
      size.disconnect();
      theme.disconnect();
    };
  }, [moving, arena]);

  return (
    <div className="tr-arena" ref={root} role="img" aria-label={label} style={{ "--tr-ratio": ratio } as Vars}>
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
