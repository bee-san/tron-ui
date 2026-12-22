import { linePath } from "../lib/chart";
import type { Tone, Vars } from "../lib/cx";

export interface SparklineProps {
  /** What the line shows, for screen readers. They also hear the latest, lowest and highest value. */
  label: string;
  values: readonly number[];
  /** Pixels tall.
   * @default 32 */
  height?: number;
  /** Fills the space under the line.
   * @default false */
  area?: boolean;
  tone?: Tone;
}

/** A line small enough to sit in a table or under a number. */
export function Sparkline({ label, values, height = 32, area = false, tone }: SparklineProps) {
  const lo = Math.min(...values);
  const span = Math.max(...values) - lo || 1;
  const line = linePath(values.map((v, i) => [(i / Math.max(1, values.length - 1)) * 100, 29 - ((v - lo) / span) * 26]));
  return (
    <svg
      className="tr-spark"
      viewBox="0 0 100 32"
      preserveAspectRatio="none"
      data-tone={tone}
      style={{ "--tr-height": `${height}px` } as Vars}
      role="img"
      aria-label={`${label}: now ${values.at(-1)}, from ${lo} to ${lo + span}`}
    >
      {area && <path className="tr-spark__area" d={`${line}V32H0Z`} />}
      <path d={line} />
    </svg>
  );
}
