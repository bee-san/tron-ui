import { Select } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <Select
      label="Assign to sector"
      hint="Programs keep their disc when they move."
      defaultValue="city"
      options={[
        { value: "city", label: "Tron City" },
        { value: "arena", label: "Game Grid" },
        { value: "sea", label: "Sea of Simulation" },
        { value: "outlands", label: "Outlands", disabled: true },
      ]}
    />
  );
}
