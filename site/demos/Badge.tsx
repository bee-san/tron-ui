import { Badge } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <div className="tr-actions">
      <Badge>User</Badge>
      <Badge tone="ok" icon="check">
        Synced
      </Badge>
      <Badge tone="warn">Drifting</Badge>
      <Badge tone="danger" icon="alert" solid>
        Hostile
      </Badge>
      <Badge tone="neutral">Idle</Badge>
    </div>
  );
}
