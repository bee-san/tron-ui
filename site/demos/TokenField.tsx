import { useState } from "react";
import { TokenField } from "@bee-san/tron-ui";

export default function Demo() {
  const [names, setNames] = useState(["Quorra", "Zuse"]);
  return <TokenField label="Watch for these programs" hint="Type a name and press Enter." value={names} onChange={setNames} suggestions={["Castor", "Gem", "Jarvis", "Rinzler", "Tron"]} />;
}
