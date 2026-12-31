import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import { monthEarnings, monthKey } from './earnings'

const lei = (n: number) => `${n.toLocaleString('ro-RO')} lei`
const hours = (min: number) => (min === 60 ? '1 oră' : `${(min / 60).toLocaleString('ro-RO', { maximumFractionDigits: 1 })} ore`)

export default function EarningsPanel({ onClose, onSelect }: { onClose: () => void; onSelect: (id: number) => void }) {
  const [month, setMonth] = useState(() => monthKey())
  const data = useLiveQuery(async () => ({ sessions: await db.sessions.toArray(), students: await db.students.toArray() }), [])
  const e = monthEarnings(data?.sessions ?? [], data?.students ?? [], month)
  const title = new Date(month + '-15T12:00:00').toLocaleDateString('ro-RO', { month: 'long', year: 'numeric' })
  const shift = (by: number) => setMonth(monthKey(by, month + '-01'))

  return (
    <div className="modal-backdrop" onPointerDown={(ev) => ev.target === ev.currentTarget && onClose()}>
      <div className="modal earnings">
        <div className="modal-title">Încasări</div>
        <div className="earnings-month">
          <button className="btn small" onClick={() => shift(-1)} title="Luna dinainte">◀</button>
          <strong>{title}</strong>
          <button className="btn small" onClick={() => shift(1)} disabled={month >= monthKey()} title="Luna următoare">▶</button>
        </div>
        <div className="earnings-totals">
          <div><b>{lei(e.paid)}</b><span className="muted small">încasat</span></div>
          <div className={e.due ? 'due' : ''}><b>{lei(e.due)}</b><span className="muted small">de încasat</span></div>
          <div><b>{e.count}</b><span className="muted small">{e.count === 1 ? 'ședință' : 'ședințe'} · {hours(e.minutes)}</span></div>
        </div>
        {e.rows.length ? (
          <table className="earnings-table">
            <thead><tr><th>Elev</th><th>Ședințe</th><th>Încasat</th><th>De încasat</th></tr></thead>
            <tbody>
              {e.rows.map((r) => (
                <tr key={r.studentId}>
                  <td><button className="link" onClick={() => { onSelect(r.studentId); onClose() }}>{r.name}</button></td>
                  <td>{r.count}</td>
                  <td>{lei(r.paid)}</td>
                  <td className={r.due ? 'due' : ''}>{r.due ? lei(r.due) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="muted">Nicio ședință ținută în luna aceasta.</div>
        )}
        {!!e.older && <div className="due">Din lunile dinainte: {lei(e.older)} de încasat.</div>}
        {!!e.unpriced && <div className="muted small">Ședințe fără preț: {e.unpriced} (nu intră în sume).</div>}
        <div className="modal-actions">
          <button className="btn" onClick={onClose}>Închide</button>
        </div>
      </div>
    </div>
  )
}
