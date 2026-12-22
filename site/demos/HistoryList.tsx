import { useState } from "react";
import { HistoryList } from "@bee-san/tron-ui";

const DAYS = [
  { label: "Today", entries: [
    { id: "1", title: "Beam 7 is dark", status: "Cracked lens", time: "14:58" },
    { id: "2", title: "Arena 2 loses power twice a cycle", status: "Loose relay", time: "14:31" },
  ] },
  { label: "Yesterday", entries: [{ id: "3", title: "The portal opens late", status: "Slow clock", time: "22:06" }] },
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
