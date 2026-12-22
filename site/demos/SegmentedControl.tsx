import { useState } from "react";
import { SegmentedControl } from "@bee-san/tron-ui";

export default function Demo() {
  const [arena, setArena] = useState("cycles");
  return (
    <SegmentedControl
      label="Arena"
      value={arena}
      onChange={setArena}
      options={[
        { value: "discs", label: "Disc wars" },
        { value: "cycles", label: "Light cycles" },
        { value: "tanks", label: "Tanks" },
      ]}
    />
  );
}
