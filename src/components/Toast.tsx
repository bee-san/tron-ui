import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Tone } from "../lib/cx";
import { TONE_ICON } from "./Alert";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { IconButton } from "./IconButton";

export interface ToastOptions {
  message: string;
  /** @default "accent" */
  tone?: Tone;
  /** One button, such as Undo. */
  action?: { label: string; onPress: () => void };
  /** Milliseconds on screen. 0 keeps it until it's closed. It never goes while the pointer or the focus is on it.
   * @default 6000 */
  duration?: number;
}

interface Shown extends ToastOptions {
  id: number;
}

const ToastContext = createContext<((options: ToastOptions) => void) | null>(null);

export interface ToastProviderProps {
  children: ReactNode;
  /** The most at once. The oldest goes first.
   * @default 3 */
  max?: number;
}

/** Put it once around the app, inside the TronRoot. */
export function ToastProvider({ children, max = 3 }: ToastProviderProps) {
  const [toasts, setToasts] = useState<Shown[]>([]);
  const next = useRef(0);
  const [said, setSaid] = useState<Shown | null>(null);
  const show = useCallback(
    (options: ToastOptions) => {
      const toast = { ...options, id: next.current++ };
      setToasts((all) => [...all, toast].slice(-max));
      setSaid(toast);
    },
    [max],
  );
  const close = useCallback((id: number) => setToasts((all) => all.filter((t) => t.id !== id)), []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      {toasts.length > 0 && (
        <div className="tr-toasts" role="region" aria-label="Notifications">
          {toasts.map((t) => (
            <ToastItem key={t.id} toast={t} onClose={close} />
          ))}
        </div>
      )}
      <span className="tr-sr" role="status">
        {said && said.tone !== "danger" && <span key={said.id}>{said.message}</span>}
      </span>
      <span className="tr-sr" role="alert">
        {said?.tone === "danger" && <span key={said.id}>{said.message}</span>}
      </span>
    </ToastContext.Provider>
  );
}

function ToastItem({ toast, onClose }: { toast: Shown; onClose: (id: number) => void }) {
  const { id, message, tone = "accent", action, duration = 6000 } = toast;
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (!duration || held) return;
    const timer = window.setTimeout(() => onClose(id), duration);
    return () => window.clearTimeout(timer);
  }, [duration, held, id, onClose]);
  return (
    <div className="tr-toast" data-tone={tone} onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
      <p className="tr-toast__text">
        <Icon name={TONE_ICON[tone]} />
        {message}
      </p>
      {action && (
        <Button
          size="s"
          onClick={() => {
            onClose(id);
            action.onPress();
          }}
        >
          {action.label}
        </Button>
      )}
      <IconButton icon="x" label="Close" size="s" tip="left" onClick={() => onClose(id)} />
    </div>
  );
}

/** Returns a function that shows a toast: `toast({ message: "Copied" })`. */
export function useToast(): (options: ToastOptions) => void {
  const show = useContext(ToastContext);
  if (!show) throw new Error("useToast needs a <ToastProvider> around it");
  return useMemo(() => show, [show]);
}
