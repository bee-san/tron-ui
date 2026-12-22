import { useState } from "react";
import { Checklist } from "@bee-san/tron-ui";

export default function Demo() {
  const [done, setDone] = useState(["disc"]);
  return (
    <Checklist
      label="Before the jump"
      done={done}
      onChange={setDone}
      items={[
        { id: "disc", label: "Disc on your back", detail: "Without it the portal won’t take you" },
        { id: "beam", label: "Beam locked", detail: "Within 1° for ten seconds" },
        { id: "bridge", label: "Bridge clear" },
      ]}
    />
  );
}
