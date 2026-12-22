import { useState } from "react";
import { Terminal, type TerminalLine } from "@bee-san/tron-ui";

const ANSWERS: Record<string, string> = {
  help: "whoami, uptime, portal, exit",
  whoami: "flynn",
  uptime: "7,640 cycles",
  portal: "closed from this side",
  exit: "End of line.",
};

export default function Demo() {
  const [lines, setLines] = useState<TerminalLine[]>([
    { id: 0, text: "Basement terminal, last used 20 years ago", tone: "neutral" },
    { id: 1, text: "Type help for the commands.", tone: "ok" },
  ]);
  return (
    <Terminal
      label="Basement terminal"
      height="9rem"
      lines={lines}
      onCommand={(command) =>
        setLines((all) => [
          ...all,
          { id: all.length, text: `> ${command}`, tone: "accent" },
          { id: all.length + 1, text: ANSWERS[command] ?? `${command}: no such program`, tone: ANSWERS[command] ? undefined : "danger" },
        ])
      }
    />
  );
}
