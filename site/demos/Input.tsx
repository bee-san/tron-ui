import { useState } from "react";
import { Input } from "@bee-san/tron-ui";

export default function Demo() {
  const [name, setName] = useState("CLU");
  return (
    <Input
      label="Program name"
      hint="Shown over your cycle in the arena."
      value={name}
      onChange={(e) => setName(e.target.value)}
      error={name.trim().toUpperCase() === "CLU" ? "That name is taken. He’s quite firm about it." : undefined}
    />
  );
}
