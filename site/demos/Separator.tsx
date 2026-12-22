import { Separator } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 20 }}>
      <Separator />
      <Separator>Edge of the city</Separator>
      <span style={{ display: "flex", gap: 14 }}>
        Tron City <Separator orientation="vertical" /> Outlands <Separator orientation="vertical" /> Portal
      </span>
    </div>
  );
}
