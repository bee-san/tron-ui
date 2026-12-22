import { useRef, useState, type DragEvent, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "../lib/cx";

export interface DropzoneProps extends Omit<HTMLAttributes<HTMLDivElement>, "onDrop"> {
  /** Gets the dropped file. */
  onFile: (file: File) => void;
  /** Shown over the content while a file is dragged across it.
   * @default "Drop the file here" */
  message?: ReactNode;
}

const hasFiles = (e: DragEvent) => [...e.dataTransfer.types].includes("Files");

/** Lets a file be dropped on whatever is inside. It's a shortcut: put a FileButton nearby for everyone else. */
export function Dropzone({ onFile, message = "Drop the file here", className, children, ...rest }: DropzoneProps) {
  const depth = useRef(0);
  const [dragging, setDragging] = useState(false);
  const leave = (to: number) => {
    depth.current = Math.max(0, to);
    setDragging(depth.current > 0);
  };
  return (
    <div
      className={cx("tr-drop", className)}
      data-dragging={dragging || undefined}
      onDragEnter={(e) => {
        if (!hasFiles(e)) return;
        e.preventDefault();
        leave(depth.current + 1);
      }}
      onDragOver={(e) => hasFiles(e) && e.preventDefault()}
      onDragLeave={() => leave(depth.current - 1)}
      onDrop={(e) => {
        if (!hasFiles(e)) return;
        e.preventDefault();
        leave(0);
        const file = e.dataTransfer.files[0];
        if (file) onFile(file);
      }}
      {...rest}
    >
      {children}
      <div className="tr-drop__over" aria-hidden="true">
        {message}
      </div>
    </div>
  );
}
