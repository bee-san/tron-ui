import { Sparkline } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 20, gridTemplateColumns: "1fr 1fr" }}>
      <Sparkline label="Charge" values={[20, 34, 31, 46, 52, 49, 63, 71, 70, 84]} />
      <Sparkline label="Heat" values={[90, 72, 78, 60, 66, 41, 48, 32, 36, 20]} area tone="danger" />
    </div>
  );
}
