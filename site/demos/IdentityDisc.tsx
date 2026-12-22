import { IdentityDisc } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <div className="tr-actions" style={{ gap: 32 }}>
      <IdentityDisc
        label="Quorra’s disc"
        rings={[
          { label: "Integrity", value: 97 },
          { label: "Sync", value: 82, tone: "ok" },
          { label: "Memory", value: 54, tone: "neutral" },
        ]}
      >
        97%
        <small>Quorra</small>
      </IdentityDisc>
      <IdentityDisc label="Rinzler’s disc" tone="danger" size={150} rings={[{ label: "Integrity", value: 88 }, { label: "Override", value: 100 }]}>
        88%
      </IdentityDisc>
    </div>
  );
}
