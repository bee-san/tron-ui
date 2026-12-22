import { useState } from "react";
import { RadioGroup } from "@bee-san/tron-ui";

export default function Demo() {
  const [route, setRoute] = useState("sailer");
  return (
    <RadioGroup
      label="Route to the portal"
      value={route}
      onChange={setRoute}
      options={[
        { value: "sailer", label: "Solar sailer", hint: "Slow, on the beam, no guards" },
        { value: "jet", label: "Light jet", hint: "Fast, and everyone sees you" },
        { value: "foot", label: "Through the Outlands", hint: "No roads this cycle", disabled: true },
      ]}
    />
  );
}
