import { Badge, Button, Card } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
      <Card title="Hangar 3" meta="Level 12" footer="Last opened 4 cycles ago">
        One light jet, fuelled. The baton is in the rack by the door.
      </Card>
      <Card title="Hangar 4" tone="danger" actions={<Badge tone="danger">Sealed</Badge>}>
        <p style={{ marginBottom: 12 }}>Guards on both lifts.</p>
        <Button size="s">Open it anyway</Button>
      </Card>
    </div>
  );
}
