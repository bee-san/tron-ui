import { ThemeSwitcher } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 20 }}>
      <div>
        <ThemeSwitcher />
      </div>
      <ThemeSwitcher look="cards" />
    </div>
  );
}
