import { useState } from "react";
import { Highlighter } from "@bee-san/tron-ui";

export default function Demo() {
  const [text, setText] = useState("Unit 04 saw flynn@encom.example leave 10.19.82.7 for the End of Line club.");
  const highlights = [
    ...[...text.matchAll(/[\w.]+@[\w.]+\w/g)].map((m) => ({ start: m.index, end: m.index + m[0].length, color: 2 as const })),
    ...[...text.matchAll(/\d+(\.\d+){3}/g)].map((m) => ({ start: m.index, end: m.index + m[0].length, color: 1 as const })),
  ];
  return <Highlighter label="Intercepted message" value={text} onChange={setText} highlights={highlights} rows={3} />;
}
