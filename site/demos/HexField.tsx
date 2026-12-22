import { HexField } from "@bee-san/tron-ui";

const COLUMNS = 16;
const ROWS = 5;
const DOWN = [22, 38, 39];

export default function Demo() {
  return (
    <HexField
      label="Shield lattice, 3 cells down on the left"
      columns={COLUMNS}
      rows={ROWS}
      ripple={[7, 2]}
      cells={Array.from({ length: COLUMNS * ROWS }, (_, i) => (DOWN.includes(i) ? { level: 1, tone: "danger" } : { level: ((i * 7) % 11) / 16 }))}
    />
  );
}
