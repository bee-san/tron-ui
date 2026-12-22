import { useState } from "react";
import { Checkbox } from "@bee-san/tron-ui";

const UNITS = ["Recognizer 01", "Recognizer 02", "Recognizer 03"];

export default function Demo() {
  const [on, setOn] = useState([UNITS[0]]);
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <Checkbox label="Whole patrol" checked={on.length === UNITS.length} indeterminate={on.length > 0 && on.length < UNITS.length} onChange={(e) => setOn(e.target.checked ? UNITS : [])} />
      {UNITS.map((unit) => (
        <Checkbox key={unit} label={unit} checked={on.includes(unit)} onChange={(e) => setOn(e.target.checked ? [...on, unit] : on.filter((u) => u !== unit))} />
      ))}
    </div>
  );
}
