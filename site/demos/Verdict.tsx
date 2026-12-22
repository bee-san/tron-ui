import { Verdict } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Verdict value={true} title="It’s language">
        English, with a score of 0.94.
      </Verdict>
      <Verdict value={false} title="It’s gibberish">
        No common letter pairs.
      </Verdict>
      <Verdict value={null} title="Type some text" />
    </div>
  );
}
