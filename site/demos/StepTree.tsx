import { useState } from "react";
import { StepTree, type StepNode } from "@bee-san/tron-ui";

const ROOT: StepNode = {
  id: "in",
  name: "Fault",
  text: "Beam 7 is dark",
  onPath: true,
  children: [
    {
      id: "feed",
      name: "Check the feed",
      text: "480 V and steady",
      onPath: true,
      children: [
        { id: "lens", name: "Check the lens", text: "Cracked at the rim", tag: "✓ Found", onPath: true, answer: true },
        { id: "clock", name: "Check the clock", text: "Right to 2 ms" },
      ],
    },
    { id: "link", name: "Check the link", text: "No lost packets" },
    { id: "swap", name: "Swap the emitter", text: "", group: [1, 2, 3].map((n) => ({ id: `swap${n}`, name: "Swap the emitter", text: "Still dark", tag: `no. ${n}` })) },
  ],
};

export default function Demo() {
  const [selected, setSelected] = useState<string | null>("lens");
  return <StepTree label="Steps" root={ROOT} selected={selected} onSelect={setSelected} />;
}
