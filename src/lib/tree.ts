/** Where the boxes of a StepTree go. Copy it with the component, or use it to draw the same tree without React. */

export interface StepNode {
  id: string;
  /** What was done: "Check the feed". */
  name: string;
  /** What came out. */
  text: string;
  /** A word at the right of the name: a number, or "✓ Found". */
  tag?: string;
  /** On the way to the answer. */
  onPath?: boolean;
  /** The answer itself. */
  answer?: boolean;
  children?: readonly StepNode[];
  /** Makes this a closed group of similar steps, shown as ×N. Opening it puts these in its place. */
  group?: readonly StepNode[];
}

export interface PlacedNode {
  node: StepNode;
  parent: string | null;
  x: number;
  y: number;
}

export const NODE = { width: 198, height: 56, gapX: 36, gapY: 16 };

const size = (n: StepNode): number => 1 + (n.children ?? []).reduce((sum, c) => sum + size(c), 0);

/**
 * Places each node in the column of its depth, and its first child in the same row, so the
 * path to the answer is one straight line. `limit` counts only the boxes off that path;
 * `left` is how many it kept out.
 */
export function layoutTree(root: StepNode, { pathOnly = false, limit = Infinity, open = new Set<string>() }: { pathOnly?: boolean; limit?: number; open?: ReadonlySet<string> } = {}) {
  const boxes: PlacedNode[] = [];
  let row = 0;
  let room = limit;
  let left = 0;
  const place = (node: StepNode, parent: string | null, column: number) => {
    boxes.push({ node, parent, x: column * (NODE.width + NODE.gapX), y: row * (NODE.height + NODE.gapY) });
    const children = (node.children ?? []).flatMap((c) => (c.group && open.has(c.id) ? c.group : [c]));
    let first = true;
    for (const child of [...children].sort((a, b) => Number(b.onPath ?? false) - Number(a.onPath ?? false))) {
      if (!child.onPath) {
        if (pathOnly) continue;
        if (room <= 0) {
          left += size(child);
          continue;
        }
        room--;
      }
      if (!first) row++;
      first = false;
      place(child, node.id, column + 1);
    }
  };
  place(root, null, 0);
  return {
    boxes,
    left,
    width: Math.max(...boxes.map((b) => b.x)) + NODE.width,
    height: Math.max(...boxes.map((b) => b.y)) + NODE.height,
  };
}

/** The lines between the boxes, as two SVG paths: the way to the answer, and the rest. */
export function treeLines(boxes: readonly PlacedNode[]): { path: string; other: string } {
  const at = new Map(boxes.map((b) => [b.node.id, b]));
  const lines = { path: "", other: "" };
  for (const b of boxes) {
    const from = b.parent === null ? undefined : at.get(b.parent);
    if (!from) continue;
    const [x, y] = [from.x + NODE.width, from.y + NODE.height / 2];
    lines[b.node.onPath ? "path" : "other"] += `M${x} ${y}H${x + NODE.gapX / 2}V${b.y + NODE.height / 2}H${b.x}`;
  }
  return lines;
}
