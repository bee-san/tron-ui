import { Alert } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Alert title="Match starts at the next cycle">Report to the armory with your disc.</Alert>
      <Alert tone="ok" title="Disc synced">Everything you do or learn is on it.</Alert>
      <Alert tone="warn" title="Beam drifting">The sailer is 4° off its line.</Alert>
      <Alert tone="danger" solid title="Hostile program in the hangar" onDismiss={() => {}}>
        Seal bay 3 before the lift gets there.
      </Alert>
    </div>
  );
}
