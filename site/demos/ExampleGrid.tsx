import { useState } from "react";
import { ExampleGrid } from "@bee-san/tron-ui";

export default function Demo() {
  const [picked, setPicked] = useState("");
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <ExampleGrid
        onPick={(e) => setPicked(e.label)}
        examples={[
          { label: "A hash", text: "5f4dcc3b5aa765d61d8327deb882cf99" },
          { label: "Morse code", text: ". -. -.. / --- ..-. / .-.. .. -. ." },
          { label: "Base64", text: "RW5kIG9mIGxpbmUu" },
        ]}
      />
      <p className="tr-muted">{picked ? `Picked: ${picked}` : "Nothing picked yet"}</p>
    </div>
  );
}
