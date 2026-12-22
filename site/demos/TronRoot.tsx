import { Button, StatusDot, TronRoot } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <TronRoot theme="clu" style={{ padding: 24 }}>
      <StatusDot tone="warn">This panel is CLU’s, whatever the page is</StatusDot>
      <p style={{ margin: "8px 0 16px" }}>Themes nest, so one screen can show both sides of the Grid.</p>
      <Button variant="primary">Rectify</Button>
    </TronRoot>
  );
}
