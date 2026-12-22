import { Button, ToastProvider, useToast } from "@bee-san/tron-ui";

function Controls() {
  const toast = useToast();
  return (
    <div className="tr-actions">
      <Button onClick={() => toast({ message: "Disc backed up", tone: "ok" })}>Back up the disc</Button>
      <Button onClick={() => toast({ message: "Match cleared from the log.", action: { label: "Undo", onPress: () => toast({ message: "Match restored" }) } })}>Clear the match</Button>
      <Button tone="danger" onClick={() => toast({ message: "Recognizer 04 stopped answering", tone: "danger" })}>
        Lose a recognizer
      </Button>
    </div>
  );
}

export default function Demo() {
  return (
    <ToastProvider>
      <Controls />
    </ToastProvider>
  );
}
