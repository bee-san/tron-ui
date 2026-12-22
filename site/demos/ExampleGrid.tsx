import { useState } from "react";
import { ExampleGrid } from "@bee-san/tron-ui";

export default function Demo() {
  const [picked, setPicked] = useState("");
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <ExampleGrid
        onPick={(e) => setPicked(e.label)}
        examples={[
          { label: "One program", text: "program:rinzler sector:7" },
          { label: "Alarms since midnight", text: "level:alarm after:00:00" },
          { label: "A light cycle’s route", text: "cycle:LC-04 show:route last:10min" },
        ]}
      />
      <p className="tr-muted">{picked ? `Picked: ${picked}` : "Nothing picked yet"}</p>
    </div>
  );
}
