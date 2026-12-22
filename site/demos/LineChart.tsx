import { LineChart } from "@bee-san/tron-ui";

const HOURS = ["06", "07", "08", "09", "10", "11", "12", "13", "14", "15", "16", "17"];

export default function Demo() {
  return (
    <LineChart
      label="Top speed by hour"
      labels={HOURS}
      min={0}
      series={[
        { id: "blue", label: "Blue team", values: [180, 210, 205, 240, 238, 260, 290, 284, 301, 296, 322, 340] },
        { id: "orange", label: "Orange team", values: [200, 204, 230, 228, 251, 249, 262, 281, 279, 305, 298, 311] },
      ]}
    />
  );
}
