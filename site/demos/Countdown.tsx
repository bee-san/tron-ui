import { useState } from "react";
import { Button, Countdown } from "@bee-san/tron-ui";

export default function Demo() {
  const [running, setRunning] = useState(true);
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <Countdown label="Portal closes in" seconds={905} running={running} warnAt={600} dangerAt={60} stages={["Open", "Holding", "Fading", "Closing"]} />
      <div>
        <Button size="s" icon={running ? "stop" : "play"} onClick={() => setRunning(!running)}>
          {running ? "Hold" : "Let it run"}
        </Button>
      </div>
    </div>
  );
}
