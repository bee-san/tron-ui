import { AreaChart } from "@bee-san/tron-ui";

const HOURS = ["06", "07", "08", "09", "10", "11", "12", "13", "14", "15", "16", "17"];

export default function Demo() {
  return (
    <AreaChart
      label="Power drawn from the beam"
      labels={HOURS}
      series={[{ id: "draw", label: "Draw", values: [120, 180, 260, 240, 330, 410, 390, 460, 520, 480, 610, 640] }]}
      limit={{ value: 700, label: "Beam limit" }}
      format={(v) => `${v} kW`}
    />
  );
}
