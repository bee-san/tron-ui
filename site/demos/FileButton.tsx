import { useState } from "react";
import { FileButton } from "@bee-san/tron-ui";

export default function Demo() {
  const [name, setName] = useState("No disc loaded");
  return (
    <div className="tr-actions">
      <FileButton accept=".txt,.log" onFile={(file) => setName(file.name)}>
        Load a disc image…
      </FileButton>
      <span className="tr-muted">{name}</span>
    </div>
  );
}
