import { useState } from "react";
import { Button, Dialog, Input, Switch } from "@bee-san/tron-ui";

export default function Demo() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Set up the cycle</Button>
      <Dialog open={open} onClose={close} title="Light cycle" description="It takes this shape when you pull the baton." footer={<Button variant="primary" onClick={close}>Save</Button>}>
        <div style={{ display: "grid", gap: 16 }}>
          <Input label="Rider" defaultValue="Sam" />
          <Switch label="Start with the ribbon on" defaultChecked />
        </div>
      </Dialog>
    </>
  );
}
