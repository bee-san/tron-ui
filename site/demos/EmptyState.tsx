import { Button, EmptyState } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <EmptyState title="No programs in this sector" action={<Button icon="search">Scan the Outlands</Button>}>
      <p>The last one crossed into the Outlands 12 cycles ago.</p>
    </EmptyState>
  );
}
