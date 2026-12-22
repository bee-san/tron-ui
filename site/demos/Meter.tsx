import { Meter } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 20 }}>
      <Meter label="Baton charge" value={71} format={(v) => `${v}%`} />
      <Meter label="Rectifier heat" value={93} format={(v) => `${v}%`} toneFor={(v) => (v > 90 ? "danger" : v > 75 ? "warn" : "ok")} />
      <Meter
        label="Reads as language"
        value={0.82}
        max={1}
        format={(v) => v.toFixed(2)}
        marks={[
          { at: 0.5, label: "High" },
          { at: 0.75, label: "Medium", current: true },
          { at: 0.9, label: "Low" },
        ]}
      />
    </div>
  );
}
