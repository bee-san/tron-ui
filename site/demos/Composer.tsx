import { useEffect, useState } from "react";
import { Composer } from "@bee-san/tron-ui";

export default function Demo() {
  const [text, setText] = useState("All riders: fall back to the Rectifier.");
  const [progress, setProgress] = useState<number | null>(null);
  useEffect(() => {
    if (progress === null) return;
    const timer = setTimeout(() => setProgress(progress >= 100 ? null : progress + 5), 120);
    return () => clearTimeout(timer);
  }, [progress]);
  return (
    <Composer
      label="Message to the patrol"
      value={text}
      onChange={setText}
      submitLabel="Send"
      onSubmit={() => setProgress(0)}
      onStop={() => setProgress(null)}
      running={progress === null ? null : { label: "Sending", value: progress }}
      onFile={async (file) => setText(await file.text())}
      fileNote="Text files, up to 65,536 characters"
    />
  );
}
