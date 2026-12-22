import { Field } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <Field label="Cycle colour" hint="Field wires the label, the hint and the error to a control of your own.">
      {(control) => <input type="color" defaultValue="#6ff7ff" style={{ width: 80, height: 40, background: "none", border: 0, padding: 0 }} {...control} />}
    </Field>
  );
}
