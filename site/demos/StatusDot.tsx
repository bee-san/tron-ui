import { StatusDot } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <div className="tr-actions" style={{ gap: 24 }}>
      <StatusDot>On patrol</StatusDot>
      <StatusDot tone="warn">Low charge</StatusDot>
      <StatusDot tone="danger" pulse>
        In pursuit
      </StatusDot>
      <StatusDot tone="neutral">Docked</StatusDot>
    </div>
  );
}
