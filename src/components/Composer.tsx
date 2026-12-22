import { useRef, type ReactNode } from "react";
import { Button } from "./Button";
import { Dropzone } from "./Dropzone";
import { FileButton } from "./FileButton";
import { Progress } from "./Progress";
import { countCharacters, Textarea } from "./Textarea";

export interface ComposerProps {
  label: ReactNode;
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  /** The most characters. The button waits while the text is over it.
   * @default 65536 */
  limit?: number;
  placeholder?: string;
  /** Names the action: "Identify".
   * @default "Run" */
  submitLabel?: string;
  /** What went wrong with the text or the file. */
  error?: ReactNode;
  /** Adds the Open File button, and lets a file be dropped on the text. */
  onFile?: (file: File) => void;
  /** Says what kind of file, next to the button. */
  fileNote?: ReactNode;
  /** The work under way, from 0 to 100. Leave the value out while the end isn’t known. */
  running?: { label: string; value?: number } | null;
  onStop?: () => void;
}

/** The text box of a tool, with its counter, file button, run button and progress. Ctrl or Cmd with Enter runs it, Escape stops it. */
export function Composer({ label, value, onChange, onSubmit, limit = 65536, placeholder, submitLabel = "Run", error, onFile, fileNote, running, onStop }: ComposerProps) {
  const form = useRef<HTMLFormElement>(null);
  const ready = value.trim() !== "" && countCharacters(value) <= limit && !running;
  const text = (
    <Textarea
      label={label}
      value={value}
      limit={limit}
      error={error}
      placeholder={placeholder}
      spellCheck={false}
      autoCapitalize="off"
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          form.current?.requestSubmit();
        } else if (e.key === "Escape" && running) onStop?.();
      }}
    />
  );
  return (
    <form
      ref={form}
      className="tr-composer"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (ready) onSubmit(value);
      }}
    >
      {onFile ? <Dropzone onFile={onFile}>{text}</Dropzone> : text}
      <div className="tr-composer__bar">
        {onFile && <FileButton onFile={onFile} />}
        <span className="tr-composer__note">{fileNote}</span>
        <Button type="submit" variant="primary" icon="search" disabled={!ready} aria-keyshortcuts="Control+Enter Meta+Enter">
          {submitLabel}
        </Button>
      </div>
      {running && (
        <div className="tr-composer__run">
          <Progress label={running.label} value={running.value} />
          {onStop && (
            <Button icon="stop" onClick={onStop} aria-keyshortcuts="Escape">
              Stop
            </Button>
          )}
        </div>
      )}
    </form>
  );
}
