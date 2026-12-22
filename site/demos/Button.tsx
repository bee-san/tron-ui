import { useState } from "react";
import { Button } from "@bee-san/tron-ui";

export default function Demo() {
  const [docking, setDocking] = useState(false);
  return (
    <div className="tr-actions">
      <Button variant="primary">Enter the Grid</Button>
      <Button>Call a light cycle</Button>
      <Button variant="ghost" icon="history">
        Replay the match
      </Button>
      <Button tone="danger" icon="alert">
        Derez
      </Button>
      <Button loading={docking} onClick={() => { setDocking(true); setTimeout(() => setDocking(false), 1600); }}>
        {docking ? "Docking" : "Dock the sailer"}
      </Button>
      <Button disabled>Portal closed</Button>
    </div>
  );
}
