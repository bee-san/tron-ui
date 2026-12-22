import { useState } from "react";
import { AlertFlash, Button } from "@bee-san/tron-ui";

export default function Demo() {
  const [active, setActive] = useState(false);
  return (
    <AlertFlash active={active} message="PERIMETER DOWN" rate={1.5}>
      <div style={{ padding: 24, display: "grid", gap: 12, justifyItems: "start" }}>
        <p>Hangar 3 holds the only light jet with fuel in it.</p>
        <Button tone={active ? undefined : "danger"} onClick={() => setActive(!active)}>
          {active ? "Stand down" : "Raise the alarm"}
        </Button>
      </div>
    </AlertFlash>
  );
}
