import { useMemo, useState, type ReactNode } from "react";
import type { Tone } from "../lib/cx";

export interface Column<Row> {
  id: string;
  header: string;
  /** What the cell shows. */
  cell: (row: Row) => ReactNode;
  /** Makes the column sortable by this value. */
  sortBy?: (row: Row) => string | number;
  /** Numbers go at the end. */
  align?: "start" | "end";
}

export interface TableProps<Row> {
  /** Says what the table is, above it. */
  caption: ReactNode;
  /** Keeps the caption for screen readers only.
   * @default false */
  hideCaption?: boolean;
  columns: readonly Column<Row>[];
  rows: readonly Row[];
  rowKey: (row: Row) => string;
  /** Lights the edge of a row. Say the same thing in a cell. */
  rowTone?: (row: Row) => Tone | undefined;
}

/** Rows of data. The first column names the row, headers with a sort button say how they're sorted, and a wide table scrolls by itself. */
export function Table<Row>({ caption, hideCaption = false, columns, rows, rowKey, rowTone }: TableProps<Row>) {
  const [sort, setSort] = useState<{ id: string; down: boolean } | null>(null);
  const sorted = useMemo(() => {
    const by = columns.find((c) => c.id === sort?.id)?.sortBy;
    if (!by || !sort) return rows;
    const way = sort.down ? -1 : 1;
    return [...rows].sort((a, b) => {
      const [x, y] = [by(a), by(b)];
      return way * (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y)));
    });
  }, [columns, rows, sort]);
  return (
    // Focusable, so the arrow keys can scroll it when it's wider than the page
    <div className="tr-table-wrap" tabIndex={0} role="group" aria-label={typeof caption === "string" ? caption : "Table"}>
      <table className="tr-table">
        <caption className={hideCaption ? "tr-sr" : undefined}>{caption}</caption>
        <thead>
          <tr>
            {columns.map((c) => {
              const on = sort?.id === c.id;
              return (
                <th key={c.id} scope="col" data-align={c.align} aria-sort={c.sortBy ? (on ? (sort.down ? "descending" : "ascending") : "none") : undefined}>
                  {c.sortBy ? (
                    <button type="button" className="tr-table__sort" onClick={() => setSort({ id: c.id, down: on ? !sort.down : false })}>
                      {c.header}
                    </button>
                  ) : (
                    c.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => (
            <tr key={rowKey(row)} data-tone={rowTone?.(row)}>
              {columns.map((c) => (
                <td key={c.id} data-align={c.align}>
                  {c.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
