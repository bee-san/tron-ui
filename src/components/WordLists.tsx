import { useState } from "react";
import { Button } from "./Button";
import { FileButton } from "./FileButton";
import { IconButton } from "./IconButton";
import { Switch } from "./Switch";
import { Textarea } from "./Textarea";

export interface WordList {
  id: string;
  name: string;
  /** How many words it has. */
  count: number;
  enabled: boolean;
}

export interface WordListsProps {
  lists: readonly WordList[];
  onToggle: (id: string, enabled: boolean) => void;
  onRemove: (id: string) => void;
  /** Gets the words typed, without the empty and repeated lines. */
  onAdd: (words: string[]) => void;
  /** Adds the Open Word List button. */
  onFile?: (file: File) => void;
}

/** Word lists to switch on and off, and a box to type a new one in. */
export function WordLists({ lists, onToggle, onRemove, onAdd, onFile }: WordListsProps) {
  const [draft, setDraft] = useState("");
  const words = [...new Set(draft.split("\n").map((w) => w.trim()))].filter(Boolean);
  return (
    <>
      {lists.length > 0 && (
        <ul className="tr-rows" aria-label="Saved word lists">
          {lists.map((l) => (
            <li className="tr-rows__row" key={l.id}>
              <Switch label={l.name} checked={l.enabled} onChange={(e) => onToggle(l.id, e.target.checked)} />
              <span className="tr-rows__meta">{l.count.toLocaleString("en")} words</span>
              <IconButton icon="x" size="s" tip="left" label={`Remove ${l.name}`} onClick={() => onRemove(l.id)} />
            </li>
          ))}
        </ul>
      )}
      <Textarea label="New words" hint="One per line." rows={3} value={draft} onChange={(e) => setDraft(e.target.value)} spellCheck={false} />
      <div className="tr-actions">
        <Button
          icon="add"
          disabled={!words.length}
          onClick={() => {
            onAdd(words);
            setDraft("");
          }}
        >
          Add Words
        </Button>
        {onFile && <FileButton onFile={onFile}>Open Word List…</FileButton>}
      </div>
    </>
  );
}
