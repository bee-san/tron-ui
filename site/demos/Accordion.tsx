import { Accordion } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <Accordion
      defaultOpen={["disc"]}
      items={[
        { id: "disc", title: "What happens if I lose my disc?", content: "You can be derezzed without it. Ask the armory for a blank and stay out of the arena until it has synced." },
        { id: "portal", title: "How long does the portal stay open?", content: "Eight hours outside, which is a good deal longer in here. Then it closes until someone opens it from the other side." },
        { id: "sea", title: "Is the Sea of Simulation safe to cross?", content: "On the sailer’s beam, yes." },
      ]}
    />
  );
}
