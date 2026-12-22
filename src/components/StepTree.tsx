import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { clamp, cx } from "../lib/cx";
import { layoutTree, treeLines, type StepNode } from "../lib/tree";
import { Button } from "./Button";
import { IconButton } from "./IconButton";

export interface StepTreeProps {
  /** Names the tree for screen readers. */
  label: string;
  root: StepNode;
  /** The id of the chosen box. */
  selected?: string | null;
  onSelect?: (id: string) => void;
  /** The most boxes off the path at first. Show More adds as many again.
   * @default 12 */
  limit?: number;
  /** The tallest the pane gets before it scrolls, in any CSS unit.
   * @default "420px" */
  height?: string;
}

/** Everything that was tried, as boxes joined by lines, with the way to the answer lit. Arrow keys go from box to box. */
export function StepTree({ label, root, selected = null, onSelect, limit = 12, height }: StepTreeProps) {
  const [pathOnly, setPathOnly] = useState(false);
  const [extra, setExtra] = useState(0);
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const [current, setCurrent] = useState(root.id);
  const [zoom, setZoom] = useState(1);
  const pane = useRef<HTMLDivElement>(null);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const tree = useMemo(() => layoutTree(root, { pathOnly, limit: limit + extra, open }), [root, pathOnly, limit, extra, open]);
  const lines = useMemo(() => treeLines(tree.boxes), [tree]);
  // The box Tab goes to may have been filtered out
  const tabStop = tree.boxes.some((b) => b.node.id === current) ? current : root.id;

  const press = (node: StepNode) => {
    setCurrent(node.id);
    if (!node.group) {
      onSelect?.(node.id);
      return;
    }
    setOpen(new Set([...open, node.id]));
    setExtra(extra + node.group.length);
    const first = node.group[0];
    if (first) {
      setCurrent(first.id);
      requestAnimationFrame(() => buttons.current.get(first.id)?.focus());
    }
  };
  const move = (e: KeyboardEvent) => {
    const at = tree.boxes.find((b) => b.node.id === tabStop);
    if (!at || e.altKey || e.ctrlKey || e.metaKey) return;
    const column = tree.boxes.filter((b) => b.x === at.x);
    const i = column.indexOf(at);
    const to = {
      ArrowLeft: tree.boxes.find((b) => b.node.id === at.parent),
      ArrowRight: tree.boxes.find((b) => b.parent === at.node.id),
      ArrowUp: column[i - 1],
      ArrowDown: column[i + 1],
    }[e.key];
    if (e.key.startsWith("Arrow")) e.preventDefault();
    if (!to) return;
    setCurrent(to.node.id);
    buttons.current.get(to.node.id)?.focus();
  };
  const fit = () => {
    if (!pane.current) return;
    const { clientWidth, clientHeight } = pane.current;
    setZoom(clamp(Math.min((clientWidth - 36) / tree.width, (clientHeight - 36) / tree.height), 0.3, 1));
    pane.current.scrollTo(0, 0);
  };
  return (
    <div className="tr-tree">
      <div className="tr-tree__bar">
        <p className="tr-tree__hint">
          Select a box to continue from it.
          {tree.left > 0 && (
            <>
              {" "}
              {tree.left.toLocaleString("en")} more tried.{" "}
              <button type="button" className="tr-link-btn" onClick={() => setExtra(extra + limit)}>
                Show More
              </button>
            </>
          )}
        </p>
        <div className="tr-actions">
          <Button size="s" variant="ghost" icon={pathOnly ? "tree" : "filter"} onClick={() => setPathOnly(!pathOnly)}>
            {pathOnly ? "Show All Texts" : "Show Path Only"}
          </Button>
          <IconButton size="s" icon="zoom-out" label="Zoom Out" onClick={() => setZoom(clamp(zoom / 1.25, 0.3, 2))} />
          <Button size="s" variant="ghost" aria-label={`Zoom: ${Math.round(zoom * 100)}%. Reset Zoom`} onClick={() => setZoom(1)}>
            {Math.round(zoom * 100)}%
          </Button>
          <IconButton size="s" icon="zoom-in" label="Zoom In" onClick={() => setZoom(clamp(zoom * 1.25, 0.3, 2))} />
          <IconButton size="s" icon="fit" label="Fit to View" tip="end" onClick={fit} />
        </div>
      </div>
      <div className="tr-tree__pane" ref={pane} role="group" aria-label={`${label}. Arrow keys move between boxes`} style={{ "--tr-height": height } as React.CSSProperties}>
        <div style={{ width: tree.width * zoom, height: tree.height * zoom }}>
          <div className="tr-tree__canvas" style={{ width: tree.width, height: tree.height, transform: zoom === 1 ? undefined : `scale(${zoom})` }}>
            <svg width={tree.width} height={tree.height} aria-hidden="true">
              <path className="tr-tree__line" d={lines.other} />
              <path className="tr-tree__line tr-tree__line--path" d={lines.path} />
            </svg>
            {tree.boxes.map(({ node, x, y }) => (
              <button
                key={node.id}
                ref={(el) => {
                  if (el) buttons.current.set(node.id, el);
                  else buttons.current.delete(node.id);
                }}
                type="button"
                className={cx("tr-node", node.onPath && "tr-node--path", node.answer && "tr-node--answer", node.group && "tr-node--group")}
                style={{ left: x, top: y }}
                tabIndex={node.id === tabStop ? 0 : -1}
                aria-pressed={node.group ? undefined : node.id === selected}
                onClick={() => press(node)}
                onKeyDown={move}
              >
                <span className="tr-node__head">
                  <span className="tr-node__name">{node.name}</span>{" "}
                  <span className="tr-node__tag">{node.group ? `×${node.group.length}` : node.tag}</span>
                </span>{" "}
                <span className="tr-node__text">{node.group ? "Show all" : node.text}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
