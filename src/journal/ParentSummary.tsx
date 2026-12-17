import { useState } from 'react'
import { db, type Session, type Student } from '../db'
import { GOOD, WORK, PERIODS, parentSummary, type Period } from './summary'

export default function ParentSummary({ student, sessions, onClose }: {
  student: Student
  sessions: Session[]
  onClose: () => void
}) {
  const [period, setPeriod] = useState<Period>('month')
  // the chips are kept on the student: next month only what changed is touched
  const [good, setGood] = useState(student.summaryGood ?? [])
  const [work, setWork] = useState(student.summaryWork ?? [])
  const [money, setMoney] = useState(false)
  // what was changed by hand, until the period or a choice changes the text again
  const [edited, setEdited] = useState<string | null>(null)
  const [state, setState] = useState<'' | 'copied' | 'failed'>('')

  const text = edited ?? parentSummary({ name: student.name, period, sessions, good, work, money })
  const redo = () => { setEdited(null); setState('') }

  const toggle = (key: 'summaryGood' | 'summaryWork', now: string[], set: (v: string[]) => void, id: string) => {
    const next = now.includes(id) ? now.filter((x) => x !== id) : [...now, id]
    set(next)
    redo()
    db.students.update(student.id!, key === 'summaryGood' ? { summaryGood: next } : { summaryWork: next })
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setState('copied')
    } catch {
      setState('failed')
    }
  }

  const row = (title: string, all: [string, string, string][], now: string[], key: 'summaryGood' | 'summaryWork', set: (v: string[]) => void) => (
    <div>
      <div className="muted">{title}</div>
      <div className="chips">
        {all.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={now.includes(id)} className={'chip' + (now.includes(id) ? ' active' : '')} onClick={() => toggle(key, now, set, id)}>{label}</button>
        ))}
      </div>
    </div>
  )

  return (
    <div className="modal-backdrop" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal parent-summary">
        <div className="modal-title">Rezumat pentru părinte</div>
        <div className="chips">
          {PERIODS.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={id === period} className={'chip' + (id === period ? ' active' : '')} onClick={() => { setPeriod(id); redo() }}>{label}</button>
          ))}
        </div>
        {row('Merge bine', GOOD, good, 'summaryGood', setGood)}
        {row('Mai e de lucrat', WORK, work, 'summaryWork', setWork)}
        <label className="check"><input type="checkbox" checked={money} onChange={(e) => { setMoney(e.target.checked); redo() }} /> Adaugă restul de plată</label>
        <textarea rows={11} value={text} onChange={(e) => { setEdited(e.target.value); setState('') }} />
        <div className="modal-actions">
          {state === 'failed' && <span className="muted">Nu s-a putut copia: selectează textul și apasă Ctrl+C.</span>}
          <button type="button" className="btn" onClick={onClose}>Închide</button>
          <button type="button" className="btn primary" onClick={copy}>{state === 'copied' ? 'Copiat ✓' : 'Copiază'}</button>
        </div>
      </div>
    </div>
  )
}
