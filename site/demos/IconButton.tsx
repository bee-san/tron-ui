import { IconButton } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <div className="tr-actions">
      <IconButton icon="zoom-out" label="Zoom out" />
      <IconButton icon="zoom-in" label="Zoom in" />
      <IconButton icon="settings" label="Disc settings" variant="outline" />
      <IconButton icon="x" label="Eject" variant="outline" tone="danger" />
    </div>
  );
}
