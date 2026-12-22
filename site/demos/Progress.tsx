import { useState } from "react";
import { Button, Progress } from "@bee-san/tron-ui";

export default function Demo() {
  const [value, setValue] = useState(62);
  return (
    <div style={{ display: "grid", gap: 20 }}>
      <Progress label="Copying the disc" value={value} />
      <Progress label="Waiting for the lift" />
      <div>
        <Button size="s" onClick={() => setValue(value >= 100 ? 0 : Math.min(100, value + 19))}>
          {value >= 100 ? "Start over" : "Copy more"}
        </Button>
      </div>
    </div>
  );
}
