import { AppShell, Button } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <AppShell
      brand="Grid Control"
      mainId="shell-demo"
      nav={[
        { href: "#city", label: "City", current: true },
        { href: "#arena", label: "Arena" },
      ]}
      actions={<Button size="s">New</Button>}
      footer="Built from 7f3a19c"
    >
      <p style={{ padding: 20 }}>The page goes here.</p>
    </AppShell>
  );
}
