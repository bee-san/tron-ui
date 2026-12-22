import { linePath } from "../lib/chart";
import { ChartFrame, type ChartProps } from "./ChartFrame";
import { ChartCursor } from "./LineChart";

/** Values over time, filled down to the bottom of the scale. */
export function AreaChart(props: ChartProps) {
  const height = props.height ?? 200;
  return (
    <ChartFrame
      {...props}
      draw={({ x, y, cursor }) => (
        <>
          {props.series.map((s, i) => {
            const line = linePath(s.values.map((v, n) => [x(n), y(v)]));
            return (
              <g key={s.id}>
                <path className="tr-series tr-chart__area" data-series={i + 1} d={`${line}V${height - 24}H${x(0).toFixed(1)}Z`} />
                <path className="tr-series tr-chart__line" data-series={i + 1} d={line} />
              </g>
            );
          })}
          {cursor !== null && <ChartCursor {...{ x, y, cursor, height }} series={props.series} />}
        </>
      )}
    />
  );
}
