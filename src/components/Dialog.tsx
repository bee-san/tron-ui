import { useEffect, useId, useRef, type ReactNode, type RefObject } from "react";
import type { Tone } from "../lib/cx";
import { IconButton } from "./IconButton";

export interface DialogProps {
  open: boolean;
  /** Called for Escape, the close button and a press outside. Set `open` to false in it. */
  onClose: () => void;
  title: ReactNode;
  /** A sentence under the title, read out with it. */
  description?: ReactNode;
  children?: ReactNode;
  /** The buttons at the bottom. */
  footer?: ReactNode;
  tone?: Tone;
  /** What gets the focus when it opens. The first control unless set. */
  initialFocus?: RefObject<HTMLElement | null>;
}

export interface ModalProps extends DialogProps {
  role?: "alertdialog";
  /** Whether a press outside closes it, and there is a close button. */
  dismissible?: boolean;
}

/** The native dialog both Dialog and AlertDialog are made of. The browser traps the focus and gives it back. */
export function Modal({ open, onClose, title, description, children, footer, tone, initialFocus, role, dismissible = true }: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const el = dialog.current;
    if (!el || el.open === open) return;
    if (open) {
      el.showModal();
      initialFocus?.current?.focus();
    } else el.close();
  }, [open, initialFocus]);
  return (
    // The pointer handler is the press outside; Escape does the same for the keyboard
    <dialog
      ref={dialog}
      className="tr-dialog"
      data-tone={tone}
      role={role}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-text` : undefined}
      onCancel={(e) => {
        // A file picker inside that's cancelled says so too, and that bubbles up to here
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        onClose();
      }}
      // A form with method="dialog" closes it without asking
      onClose={() => open && onClose()}
      onPointerDown={(e) => {
        if (!dismissible || e.target !== e.currentTarget) return;
        const box = e.currentTarget.getBoundingClientRect();
        if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) onClose();
      }}
    >
      {open && (
        <>
          <div className="tr-dialog__head">
            <h2 className="tr-dialog__title" id={`${id}-title`}>
              {title}
            </h2>
            {dismissible && <IconButton icon="x" label="Close" size="s" tip="left" onClick={onClose} />}
          </div>
          {description && (
            <p className="tr-dialog__text" id={`${id}-text`}>
              {description}
            </p>
          )}
          {children && <div className="tr-dialog__body">{children}</div>}
          {footer && <div className="tr-dialog__foot">{footer}</div>}
        </>
      )}
    </dialog>
  );
}

/** A window over the page. Escape, the close button and a press outside all close it. */
export function Dialog(props: DialogProps) {
  return <Modal {...props} />;
}
