import { useState } from "react";
import { StepTree, type StepNode } from "@bee-san/tron-ui";

const ROOT: StepNode = {
  id: "in",
  name: "Input",
  text: "VW1WNlpXUT0=",
  onPath: true,
  children: [
    {
      id: "b1",
      name: "Base64",
      text: "UmV6ZWQ=",
      onPath: true,
      children: [
        { id: "b2", name: "Base64", text: "Rezed", tag: "✓ Decoded", onPath: true, answer: true },
        { id: "r2", name: "Reverse", text: "=QWZ6VmU" },
      ],
    },
    { id: "r1", name: "Reverse", text: "=0TUXplNW1WV" },
    { id: "c", name: "Caesar", text: "", group: [1, 2, 3].map((k) => ({ id: `c${k}`, name: "Caesar", text: "VW1WNlpXUT0=".replace(/[a-z]/gi, (c) => String.fromCharCode(c.charCodeAt(0) + k)), tag: `key ${k}` })) },
  ],
};

export default function Demo() {
  const [selected, setSelected] = useState<string | null>("b2");
  return <StepTree label="Steps" root={ROOT} selected={selected} onSelect={setSelected} />;
}
