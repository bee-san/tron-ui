import { Tabs } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <Tabs
      label="Disc contents"
      items={[
        { id: "memory", label: "Memory", content: "Every match since the first one, in order." },
        { id: "skills", label: "Skills", content: "Disc throw, wall run, cycle handling." },
        { id: "sealed", label: "Sealed", content: "", disabled: true },
        { id: "code", label: "Code", content: "Unlike any other on the Grid. Nobody wrote this one." },
      ]}
    />
  );
}
