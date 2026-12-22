import { SectorMap } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <SectorMap
      label="Tron City, east side"
      units={[
        { id: "q", label: "Quorra", x: 0.3, y: 0.667, route: [[0.1, 0.833], [0.1, 0.667], [0.3, 0.667]] },
        { id: "r1", label: "RCG-01", x: 0.6, y: 0.333, tone: "danger", route: [[0.6, 0.333], [0.3, 0.333], [0.3, 0.667]] },
        { id: "r2", label: "RCG-02", x: 0.9, y: 0.5, tone: "danger" },
      ]}
    />
  );
}
