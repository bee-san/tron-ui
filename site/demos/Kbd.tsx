import { Kbd } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <p>
      Run with <Kbd keys={["Ctrl", "Enter"]} />, stop with <Kbd keys="Esc" />.
    </p>
  );
}
