import { MatchList } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <MatchList
      label="Matches"
      matches={[
        { id: "1", name: "Email address", text: "flynn@encom.example", score: 0.5, color: 2, tags: ["Identifiers", "Credentials"] },
        { id: "2", name: "IPv4 address", text: "10.19.82.7", score: 0.7, color: 1, tags: ["Networking"] },
      ]}
    />
  );
}
