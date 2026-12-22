import { linePath } from "../lib/chart";
import { ChartFrame, type ChartProps } from "./ChartFrame";

/** Values over time, as lines. */
export function LineChart(props: ChartProps) {
  return (
    <ChartFrame
      {...props}
      draw={({ x, y, cursor }) => (
        <>
          {props.series.map((s, i) => (
            <path key={s.id} className="tr-series tr-chart__line" data-series={i + 1} d={linePath(s.values.map((v, n) => [x(n), y(v)]))} />
          ))}
          {cursor !== null && <ChartCursor {...{ x, y, cursor }} series={props.series} height={props.height ?? 200} />}
        </>
      )}
    />
  );
}

/** The line and the points at the cursor. */
export function ChartCursor({ x, y, cursor, series, height }: Pick<ChartProps, "series"> & { x: (i: number) => number; y: (v: number) => number; cursor: number; height: number }) {
  return (
    <>
      <line className="tr-chart__cursor" x1={x(cursor)} x2={x(cursor)} y1={12} y2={height - 24} />
      {series.map((s, i) => (
        <circle key={s.id} className="tr-series tr-chart__point" data-series={i + 1} cx={x(cursor)} cy={y(s.values[cursor] ?? 0)} r={3.5} />
      ))}
    </>
  );
}
