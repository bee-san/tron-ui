import { Switch } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Switch label="Light ribbon" hint="Leaves a wall behind the cycle" defaultChecked />
      <Switch label="Rectifier" hint="Turns stray programs into soldiers" tone="danger" />
      <Switch label="Outside line" disabled />
    </div>
  );
}
