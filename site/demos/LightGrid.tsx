import { useState } from "react";
import { LightGrid } from "@bee-san/tron-ui";

export default function Demo() {
  const [crashes, setCrashes] = useState(0);
  return (
    <>
      <LightGrid
        label="A light cycle match, two against two"
        riders={[
          { id: "sam", name: "SAM" },
          { id: "quorra", name: "QUORRA", tone: "ok" },
          { id: "rinzler", name: "RINZLER", tone: "danger" },
          { id: "guard", name: "GUARD", tone: "danger" },
        ]}
        onCrash={() => setCrashes((n) => n + 1)}
      />
      <p className="tr-muted">Crashes so far: {crashes}</p>
    </>
  );
}
