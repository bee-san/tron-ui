import { useState } from "react";
import { Dropzone, FileButton, Textarea } from "@bee-san/tron-ui";

export default function Demo() {
  const [text, setText] = useState("");
  const read = async (file: File) => setText(await file.text());
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <Dropzone onFile={read} message="Drop the log to read it">
        <Textarea label="Patrol log" value={text} onChange={(e) => setText(e.target.value)} placeholder="Drag a text file here" />
      </Dropzone>
      <div>
        <FileButton onFile={read} />
      </div>
    </div>
  );
}
