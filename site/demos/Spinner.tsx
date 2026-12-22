import { Spinner } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <div className="tr-actions" style={{ gap: 24 }}>
      <Spinner label="Waiting for the arena" />
      <Spinner size={36} />
      <Spinner size={56} tone="danger" />
    </div>
  );
}
