import { Gauge } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <div className="tr-actions" style={{ gap: 32 }}>
      <Gauge label="Cycle speed" value={287} max={400} unit="kph" />
      <Gauge label="Engine heat" value={91} unit="%" tone="danger" />
    </div>
  );
}
