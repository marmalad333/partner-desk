import { useEffect, useRef, type KeyboardEvent } from "react"
import { COLUMN_COUNT, DEFAULT_COL_WIDTH, columnLetter, type Sheet } from "./sheets"

export interface CellPos {
  row: number
  col: number
}

interface GridProps {
  sheet: Sheet
  selected: CellPos
  onSelect: (pos: CellPos) => void
}

const cellId = (r: number, c: number) => `ss-cell-${r}-${c}`

export default function Grid({ sheet, selected, onSelect }: GridProps) {
  const gridRef = useRef<HTMLDivElement>(null)
  const cols = Array.from({ length: COLUMN_COUNT }, (_, c) => c)
  const rows = Array.from({ length: sheet.totalRows }, (_, r) => r)
  const width = (c: number) => sheet.colWidths[c] ?? DEFAULT_COL_WIDTH

  useEffect(() => {
    document.getElementById(cellId(selected.row, selected.col))?.scrollIntoView({ block: "nearest", inline: "nearest" })
  }, [selected])

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const moves: Record<string, [number, number]> = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
      Enter: [1, 0],
    }
    const move = moves[e.key]
    if (!move) return
    e.preventDefault()
    const row = Math.min(sheet.totalRows - 1, Math.max(0, selected.row + move[0]))
    const col = Math.min(COLUMN_COUNT - 1, Math.max(0, selected.col + move[1]))
    onSelect({ row, col })
  }

  return (
    <div
      ref={gridRef}
      className="ss-grid-scroll"
      role="grid"
      aria-label={sheet.name}
      aria-rowcount={sheet.totalRows}
      aria-colcount={COLUMN_COUNT}
      tabIndex={0}
      aria-activedescendant={cellId(selected.row, selected.col)}
      onKeyDown={onKeyDown}
    >
      <table className="ss-grid">
        <colgroup>
          <col style={{ width: 36 }} />
          {cols.map((c) => (
            <col key={c} style={{ width: width(c) }} />
          ))}
        </colgroup>
        <thead>
          <tr role="row">
            <th className="ss-corner" aria-hidden="true" />
            {cols.map((c) => (
              <th
                key={c}
                role="columnheader"
                className={c === selected.col ? "ss-colhead ss-head-active" : "ss-colhead"}
              >
                {columnLetter(c)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const style = sheet.rowStyles[r]
            return (
              <tr key={r} role="row" className={style ? `ss-row-${style}` : undefined}>
                <th
                  role="rowheader"
                  className={r === selected.row ? "ss-rowhead ss-head-active" : "ss-rowhead"}
                >
                  {r + 1}
                </th>
                {cols.map((c) => {
                  const isSel = r === selected.row && c === selected.col
                  return (
                    <td
                      key={c}
                      id={cellId(r, c)}
                      role="gridcell"
                      aria-selected={isSel}
                      className={isSel ? "ss-cell ss-selected" : "ss-cell"}
                      onMouseDown={() => {
                        onSelect({ row: r, col: c })
                        gridRef.current?.focus()
                      }}
                    >
                      {sheet.rows[r]?.[c] ?? ""}
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
