import { useRef } from "react";
import { Button, type ButtonProps } from "./Button";

export interface FileButtonProps extends Omit<ButtonProps, "onClick"> {
  /** Gets the chosen file. */
  onFile: (file: File) => void;
  /** File types to offer, as in `<input accept>`. */
  accept?: string;
}

/** A button that opens the file picker. */
export function FileButton({ onFile, accept, icon = "file", children = "Open File…", ...rest }: FileButtonProps) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button icon={icon} onClick={() => input.current?.click()} {...rest}>
        {children}
      </Button>
      <input
        ref={input}
        type="file"
        accept={accept}
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFile(file);
          e.target.value = "";
        }}
      />
    </>
  );
}
