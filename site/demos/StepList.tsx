import { StepList } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <StepList
      label="How the fault was found"
      steps={[
        { id: "in", name: "Fault", text: "Beam 7 is dark" },
        { id: "feed", name: "Check the feed", text: "480 V and steady" },
        { id: "lens", name: "Check the lens", text: "Cracked at the rim", status: "Found", tone: "ok" },
      ]}
    />
  );
}
