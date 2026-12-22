import { useRef } from "react";
import { linePath } from "../lib/chart";
import type { Vars } from "../lib/cx";
import { useFrames, useOnScreen, useReducedMotion } from "../lib/motion";

export interface WaveChannel {
  id: string;
  /** Half its height, from 0 to 1. */
  amplitude: number;
  /** Waves across the width. */
  frequency: number;
  /** Widths of the scope it travels each second. Negative goes left.
   * @default 0.25 */
  speed?: number;
  /** Roughness, from 0 to 1.
   * @default 0 */
  noise?: number;
}

export interface WaveformProps {
  /** What the scope shows. */
  label: string;
  /** Up to four, in the chart colours. */
  channels: readonly WaveChannel[];
  /** @default true */
  running?: boolean;
  /** Pixels tall.
   * @default 120 */
  height?: number;
}

const POINTS = 160;

/** One channel at a moment, in a box 100 wide and 100 high. The ends are drawn in, like a plucked string. */
export function wavePath({ amplitude, frequency, speed = 0.25, noise = 0 }: WaveChannel, seconds: number): string {
  const points: [number, number][] = [];
  for (let i = 0; i <= POINTS; i++) {
    const at = i / POINTS;
    const turn = 2 * Math.PI * frequency * (at - seconds * speed);
    const rough = noise * (Math.sin(turn * 7.3 + seconds * 5) * 0.5 + Math.sin(turn * 13.7 - seconds * 3) * 0.3);
    points.push([at * 100, 50 - 47 * amplitude * Math.sin(Math.PI * at) ** 0.6 * Math.max(-1, Math.min(1, Math.sin(turn) + rough))]);
  }
  return linePath(points);
}

/** Moving waves, as on a scope. It rests when it’s off screen. */
export function Waveform({ label, channels, running = true, height = 120 }: WaveformProps) {
  const root = useRef<HTMLDivElement>(null);
  const paths = useRef<(SVGPathElement | null)[]>([]);
  const seen = useOnScreen(root);
  const calm = useReducedMotion();
  useFrames((seconds) => channels.forEach((c, i) => paths.current[i]?.setAttribute("d", wavePath(c, seconds))), running && seen && !calm);
  return (
    <div className="tr-wave" ref={root} role="img" aria-label={label} style={{ "--tr-height": `${height}px` } as Vars}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {channels.map((c, i) => (
          <path
            key={c.id}
            className="tr-series"
            data-series={i + 1}
            d={wavePath(c, 0)}
            ref={(el) => {
              paths.current[i] = el;
            }}
          />
        ))}
      </svg>
    </div>
  );
}
