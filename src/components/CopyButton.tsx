import { useEffect, useState } from "react";
import { copyText } from "../lib/clipboard";
import { Button, type ButtonProps } from "./Button";

export interface CopyButtonProps extends Omit<ButtonProps, "onClick" | "children" | "icon" | "onCopy"> {
  /** What goes on the clipboard. */
  text: string;
  /** @default "Copy" */
  label?: string;
  /** Called after a press, with whether it worked. */
  onCopied?: (ok: boolean) => void;
}

/** Copies a text, and says so on itself and to screen readers for two seconds. */
export function CopyButton({ text, label = "Copy", onCopied, ...rest }: CopyButtonProps) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  useEffect(() => {
    if (state === "idle") return;
    const timer = window.setTimeout(() => setState("idle"), 2000);
    return () => window.clearTimeout(timer);
  }, [state]);
  return (
    <>
      <Button
        icon={state === "done" ? "check" : state === "failed" ? "alert" : "copy"}
        onClick={async () => {
          const ok = await copyText(text);
          setState(ok ? "done" : "failed");
          onCopied?.(ok);
        }}
        {...rest}
      >
        {state === "done" ? "Copied" : state === "failed" ? "Couldn’t copy" : label}
      </Button>
      <span role="status" className="tr-sr">
        {state === "done" ? "Copied to the clipboard" : state === "failed" ? "Couldn’t copy to the clipboard" : ""}
      </span>
    </>
  );
}
