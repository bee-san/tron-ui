import { Waveform } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <Waveform
      label="The sailer’s beam: a steady carrier, with a slower, rougher wave under it"
      channels={[
        { id: "carrier", amplitude: 0.8, frequency: 5 },
        { id: "drift", amplitude: 0.5, frequency: 2, speed: -0.12, noise: 0.35 },
      ]}
    />
  );
}
