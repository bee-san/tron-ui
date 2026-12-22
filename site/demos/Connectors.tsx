import { useState } from "react";
import { Connectors, type Connector } from "@bee-san/tron-ui";

const LINKS: Connector[] = [
  { id: "a", from: "CORE A", to: "ARENA", state: "live" },
  { id: "b", from: "CORE B", to: "SAILER", state: "live" },
  { id: "c", from: "CORE C", to: "CITY", state: "fault" },
  { id: "d", from: "CORE D", to: "PORTAL", state: "open" },
];

export default function Demo() {
  const [links, setLinks] = useState(LINKS);
  return (
    <Connectors
      label="Energy couplings"
      links={links}
      outputs={["CITY", "ARENA", "PORTAL", "SAILER"]}
      onToggle={(id) => setLinks(links.map((l) => (l.id === id ? { ...l, state: l.state === "live" ? "open" : "live" } : l)))}
    />
  );
}
