import { Slider } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 20 }}>
      <Slider label="Ribbon length" defaultValue={140} max={300} format={(v) => `${v} m`} scale={["None", "Half the arena", "All of it"]} />
      <Slider label="Arena gravity" defaultValue={0.6} min={0} max={1} step={0.1} tone="warn" />
    </div>
  );
}
