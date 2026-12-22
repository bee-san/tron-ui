import { Skeleton } from "@bee-san/tron-ui";

export default function Demo() {
  return (
    <div aria-busy="true">
      <Skeleton lines={4} />
    </div>
  );
}
