import { Timeline } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <Timeline
      label="Tonight"
      current="club"
      events={[
        { id: "arcade", time: "21:04", title: "Arcade opened", detail: "The breaker was off, not blown." },
        { id: "arena", time: "21:40", title: "First match", detail: "Won, by breaking the floor.", tone: "warn" },
        { id: "club", time: "22:15", title: "End of Line club", detail: "Ask for Zuse." },
        { id: "portal", time: "05:04", title: "Portal closes", tone: "danger" },
      ]}
    />
  );
}
