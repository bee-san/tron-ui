export interface GridFloorProps {
  /** Keeps the floor from moving.
   * @default false */
  still?: boolean;
}

/** The Grid’s floor, running to the horizon. It fills its parent, which needs a position. */
export function GridFloor({ still = false }: GridFloorProps) {
  return <div className="tr-floor" data-still={still || undefined} aria-hidden="true" />;
}
