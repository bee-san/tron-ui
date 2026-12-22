import { useId, useRef, useState, type ReactNode } from "react";
import { compact, niceTicks, useWidth } from "../lib/chart";
import { clamp } from "../lib/cx";

export interface Series {
  id: string;
  label: string;
  /** One number for each of the chart’s labels. */
  values: readonly number[];
}

export interface ChartProps {
  /** What the chart shows. */
  label: ReactNode;
  /** The names of the points along the bottom. */
  labels: readonly string[];
  /** Up to four. The second is dashed and the third dotted, so they differ without colour. */
  series: readonly Series[];
  /** @default 200 */
  height?: number;
  /** The bottom of the scale. The lowest value or 0, whichever is lower, unless set. */
  min?: number;
  /** The top of the scale. */
  max?: number;
  /** How a value reads. */
  format?: (value: number) => string;
  /** A line that shouldn’t be crossed. */
  limit?: { value: number; label: string };
}

export interface Scale {
  x: (index: number) => number;
  y: (value: number) => number;
  /** The room each point has. */
  band: number;
  /** The point under the pointer or chosen with the arrow keys. */
  cursor: number | null;
}

const EDGE = { top: 12, right: 10, bottom: 24 };

/**
 * Axes, legend and cursor for the three charts. An unseen range input over the plot moves the
 * cursor, so the arrow keys work and a screen reader hears each point; the legend shows the
 * values there.
 */
export function ChartFrame({ label, labels, series, height = 200, min, max, format = compact, limit, banded = false, draw }: ChartProps & { banded?: boolean; draw: (scale: Scale) => ReactNode }) {
  const id = useId();
  const plot = useRef<HTMLDivElement>(null);
  const width = useWidth(plot, 640);
  const [cursor, setCursor] = useState<number | null>(null);
  const all = series.flatMap((s) => s.values);
  const lo = min ?? Math.min(0, ...all);
  const hi = max ?? Math.max(...all, limit?.value ?? -Infinity, lo + 1);
  const ticks = niceTicks(lo, hi);
  const left = 10 + Math.max(...ticks.map((t) => format(t).length)) * 6.4;
  const last = labels.length - 1;
  const room = width - left - EDGE.right;
  const band = room / (banded ? labels.length : Math.max(1, last));
  const x = (i: number) => left + band * (banded ? i + 0.5 : i);
  const y = (v: number) => EDGE.top + (1 - (clamp(v, lo, hi) - lo) / (hi - lo)) * (height - EDGE.top - EDGE.bottom);
  const every = Math.ceil(labels.length / Math.max(2, Math.floor(room / 64)));
  const at = clamp(cursor ?? last, 0, Math.max(0, last));
  const read = (s: Series) => format(s.values[at] ?? 0);
  return (
    <figure className="tr-chart">
      <figcaption className="tr-chart__head">
        <span id={id}>{label}</span>
        <ul className="tr-chart__legend">
          {series.map((s, i) => (
            <li className="tr-series" data-series={i + 1} key={s.id}>
              {s.label} <b>{read(s)}</b>
            </li>
          ))}
        </ul>
      </figcaption>
      <div className="tr-chart__plot" ref={plot}>
        <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
          {ticks.map((t) => (
            <g key={t}>
              <line className="tr-chart__rule" x1={left} x2={width - EDGE.right} y1={y(t)} y2={y(t)} />
              <text x={left - 6} y={y(t) + 4} textAnchor="end">
                {format(t)}
              </text>
            </g>
          ))}
          {labels.map(
            (text, i) =>
              (last - i) % every === 0 && (
                <text key={text} x={x(i)} y={height - 6} textAnchor={!banded && i === last ? "end" : !banded && i === 0 ? "start" : "middle"}>
                  {text}
                </text>
              ),
          )}
          {draw({ x, y, band, cursor })}
          {limit && (
            <g>
              <line className="tr-chart__limit" x1={left} x2={width - EDGE.right} y1={y(limit.value)} y2={y(limit.value)} />
              <text className="tr-chart__limit-text" x={left + 4} y={y(limit.value) - 5}>
                {limit.label}
              </text>
            </g>
          )}
        </svg>
        <input
          type="range"
          className="tr-chart__scrub"
          min={0}
          max={Math.max(0, last)}
          value={at}
          aria-labelledby={id}
          aria-valuetext={`${labels[at] ?? ""}: ${series.map((s) => `${s.label} ${read(s)}`).join(", ")}`}
          onChange={(e) => setCursor(e.target.valueAsNumber)}
          onFocus={() => setCursor(at)}
          onBlur={() => setCursor(null)}
          onPointerMove={(e) => {
            const box = e.currentTarget.getBoundingClientRect();
            const px = ((e.clientX - box.left) / box.width) * width - left;
            setCursor(clamp(banded ? Math.floor(px / band) : Math.round(px / band), 0, last));
          }}
          onPointerLeave={(e) => e.currentTarget !== document.activeElement && setCursor(null)}
        />
      </div>
    </figure>
  );
}
