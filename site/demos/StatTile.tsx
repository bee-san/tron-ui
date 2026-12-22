import { Sparkline, StatTile } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))" }}>
      <StatTile label="Disc integrity" value="98.2" unit="%" tone="ok" note="+0.4 this cycle" />
      <StatTile label="Hostiles in sector" value={3} tone="danger" note="1 armed" />
      <StatTile label="Arena load" value={71} unit="%">
        <Sparkline label="Arena load" values={[40, 44, 43, 52, 49, 61, 58, 66, 71]} area />
      </StatTile>
    </div>
  );
}
