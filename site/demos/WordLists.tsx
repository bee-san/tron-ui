import { useState } from "react";
import { WordLists, type WordList } from "@bee-san/tron-ui";

export default function Demo() {
  const [lists, setLists] = useState<WordList[]>([
    { id: "programs", name: "Program names", count: 1204, enabled: true },
    { id: "sectors", name: "Sectors", count: 88, enabled: false },
  ]);
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <WordLists
        lists={lists}
        onToggle={(id, enabled) => setLists(lists.map((l) => (l.id === id ? { ...l, enabled } : l)))}
        onRemove={(id) => setLists(lists.filter((l) => l.id !== id))}
        onAdd={(words) => setLists([...lists, { id: words.join(), name: `Typed: ${words[0]}`, count: words.length, enabled: true }])}
        onFile={() => {}}
      />
    </div>
  );
}
