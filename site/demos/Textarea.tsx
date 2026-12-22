import { Textarea } from "@bee-san/tron-ui";

export default function Demo() {
  return <Textarea label="Message for the outside" limit={80} rows={3} defaultValue="The arcade’s still there. So is the door behind the cabinet." />;
}
