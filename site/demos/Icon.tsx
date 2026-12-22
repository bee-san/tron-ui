import { Icon, ICON_NAMES } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <ul style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))", gap: 12, listStyle: "none", padding: 0 }}>
      {ICON_NAMES.map((name) => (
        <li key={name} style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <Icon name={name} /> {name}
        </li>
      ))}
    </ul>
  );
}
