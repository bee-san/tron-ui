import { useState } from "react";
import { AlertDialog, Button } from "@bee-san/tron-ui";

export default function Demo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button tone="danger" onClick={() => setOpen(true)}>
        Derez Rinzler
      </Button>
      <AlertDialog
        open={open}
        title="Derez Rinzler?"
        description="His disc and everything on it are gone for good."
        confirmLabel="Derez"
        cancelLabel="Let him ride"
        onConfirm={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}
