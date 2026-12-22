import { BarChart } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <BarChart
      label="Matches a day"
      labels={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]}
      series={[
        { id: "won", label: "Won", values: [12, 18, 9, 22, 31, 44, 38] },
        { id: "lost", label: "Lost", values: [8, 7, 14, 10, 12, 21, 19] },
      ]}
    />
  );
}
