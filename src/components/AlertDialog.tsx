import { useRef, type ReactNode } from "react";
import type { Tone } from "../lib/cx";
import { Button } from "./Button";
import { Modal } from "./Dialog";

export interface AlertDialogProps {
  open: boolean;
  /** The question. */
  title: ReactNode;
  /** What happens on yes. */
  description: ReactNode;
  /** Names the action: "Derez", not "OK". */
  confirmLabel: string;
  /** @default "Cancel" */
  cancelLabel?: string;
  onConfirm: () => void;
  /** Called for the cancel button and Escape. */
  onCancel: () => void;
  /** @default "danger" */
  tone?: Tone;
}

/** Asks before something that can't be undone. The focus starts on Cancel, and a press outside does nothing. */
export function AlertDialog({ open, title, description, confirmLabel, cancelLabel = "Cancel", onConfirm, onCancel, tone = "danger" }: AlertDialogProps) {
  const cancel = useRef<HTMLButtonElement>(null);
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      description={description}
      tone={tone}
      role="alertdialog"
      dismissible={false}
      initialFocus={cancel}
      footer={
        <>
          <Button ref={cancel} tone="neutral" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant="primary" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    />
  );
}
