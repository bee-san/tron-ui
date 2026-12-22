import { ChartFrame, type ChartProps } from "./ChartFrame";

/** Amounts side by side. More than one series stands in groups. */
export function BarChart(props: ChartProps) {
  const count = props.series.length;
  return (
    <ChartFrame
      {...props}
      banded
      draw={({ x, y, band, cursor }) => {
        const wide = Math.max(1, Math.min(28, (band * 0.72) / count) - 1);
        const floor = y(Math.max(0, props.min ?? 0));
        return props.series.map((s, i) => (
          <g key={s.id}>
            {s.values.map((v, n) => (
              <rect
                key={props.labels[n]}
                className="tr-series tr-chart__bar"
                data-series={i + 1}
                data-active={n === cursor || undefined}
                x={x(n) - ((wide + 1) * count) / 2 + (wide + 1) * i}
                y={Math.min(y(v), floor)}
                width={wide}
                height={Math.abs(floor - y(v))}
              />
            ))}
          </g>
        ));
      }}
    />
  );
}
