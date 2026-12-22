import { StatusDot, Table } from "@bee-san/tron-ui";

const PROGRAMS = [
  { name: "Quorra", wins: 41, disc: 0.97, state: "Riding" },
  { name: "Rinzler", wins: 188, disc: 0.88, state: "Hunting" },
  { name: "Gem", wins: 6, disc: 0.99, state: "Armory" },
];

export default function Demo() {
  return (
    <Table
      caption="Arena standings"
      rows={PROGRAMS}
      rowKey={(p) => p.name}
      rowTone={(p) => (p.state === "Hunting" ? "danger" : undefined)}
      columns={[
        { id: "name", header: "Program", cell: (p) => p.name, sortBy: (p) => p.name },
        { id: "state", header: "State", cell: (p) => <StatusDot tone={p.state === "Hunting" ? "danger" : "ok"}>{p.state}</StatusDot> },
        { id: "wins", header: "Wins", cell: (p) => p.wins, sortBy: (p) => p.wins, align: "end" },
        { id: "disc", header: "Disc", cell: (p) => `${Math.round(p.disc * 100)}%`, sortBy: (p) => p.disc, align: "end" },
      ]}
    />
  );
}
