import { useState } from "react";
import { HistoryList } from "@bee-san/tron-ui";

const DAYS = [
  { label: "Today", entries: [
    { id: "1", title: "Greetings, program", status: "Base64 → Base64", time: "14:58" },
    { id: "2", title: "5f4dcc3b5aa765d61d8327deb882cf99", status: "MD5 hash", time: "14:31" },
  ] },
  { label: "Yesterday", entries: [{ id: "3", title: "End of line.", status: "Morse code", time: "22:06" }] },
];

export default function Demo() {
  const [days, setDays] = useState(DAYS);
  const [current, setCurrent] = useState("1");
  return (
    <HistoryList
      searchable
      days={days}
      current={current}
      onOpen={setCurrent}
      onRemove={(id) => setDays(days.map((d) => ({ ...d, entries: d.entries.filter((e) => e.id !== id) })))}
    />
  );
}
