import { StepList } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <StepList
      label="How it was decoded"
      steps={[
        { id: "in", name: "Input", text: "VW1WNlpXUT0=" },
        { id: "b1", name: "Base64", text: "UmV6ZWQ=" },
        { id: "b2", name: "Base64", text: "Rezed", status: "Decoded", tone: "ok" },
      ]}
    />
  );
}
