import { Verdict } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Verdict value={true} title="Cleared to ride">
        All 14 checks passed.
      </Verdict>
      <Verdict value={false} title="Not cleared to ride">
        The baton has no charge.
      </Verdict>
      <Verdict value={null} title="Scan a disc" />
    </div>
  );
}
