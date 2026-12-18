import { useState } from "react"
import { Link } from "react-router-dom"
import Grid, { type CellPos } from "./before/Grid"
import { columnLetter, sheets } from "./before/sheets"
import "./before/before.css"

const MENU = ["File", "Edit", "View", "Insert", "Format", "Data", "Help"]

export default function Before() {
  const [active, setActive] = useState(0)
  const [selected, setSelected] = useState<CellPos>({ row: 0, col: 0 })
  const sheet = sheets[active]
  const address = `${columnLetter(selected.col)}${selected.row + 1}`
  const value = sheet.rows[selected.row]?.[selected.col] ?? ""

  return (
    <div className="ss-root">
      <div className="ss-banner" role="note">
        <span>Recreation of a no-tool workflow. Fictional data.</span>
        <Link to="/">← Back</Link>
      </div>

      <header className="ss-titlebar">
        <div className="ss-filename">PRS Partner Tracker FINAL (2)</div>
        <div className="ss-menu" aria-hidden="true">
          {MENU.map((m) => (
            <span key={m}>{m}</span>
          ))}
        </div>
      </header>

      <div className="ss-formula">
        <output className="ss-namebox" aria-label="Selected cell">
          {address}
        </output>
        <span className="ss-fx" aria-hidden="true">
          fx
        </span>
        <input className="ss-formula-input" readOnly value={value} aria-label={`Contents of ${address}`} />
      </div>

      <Grid sheet={sheet} selected={selected} onSelect={setSelected} />

      <nav className="ss-tabs" aria-label="Sheets">
        {sheets.map((s, i) => (
          <button
            key={s.name}
            type="button"
            className={i === active ? "ss-tab ss-tab-active" : "ss-tab"}
            aria-current={i === active ? "page" : undefined}
            onClick={() => {
              setActive(i)
              setSelected({ row: 0, col: 0 })
            }}
          >
            {s.name}
          </button>
        ))}
      </nav>
    </div>
  )
}
