import { ResultCard } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <ResultCard title="Decoded: English words" value="Greetings, program" onShare={() => {}}>
      Two layers of Base64.
    </ResultCard>
  );
}
