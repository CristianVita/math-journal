import { useState } from 'react'
import { db, type Session, type Student } from '../db'
import { PERIODS, loadChips, parentSummary, saveChips, type Chips, type Period } from './summary'
import { usePrompt } from '../components/PromptDialog'

export default function ParentSummary({ student, sessions, onClose }: {
  student: Student
  sessions: Session[]
  onClose: () => void
}) {
  const [period, setPeriod] = useState<Period>('month')
  // the chips are kept on the student: next month only what changed is touched
  const [good, setGood] = useState(student.summaryGood ?? [])
  const [work, setWork] = useState(student.summaryWork ?? [])
  const [chips, setChips] = useState(loadChips)
  const [managing, setManaging] = useState(false)
  const { askForm, dialog } = usePrompt()
  const [money, setMoney] = useState(false)
  // what was changed by hand, until the period or a choice changes the text again
  const [edited, setEdited] = useState<string | null>(null)
  const [state, setState] = useState<'' | 'copied' | 'failed'>('')

  const text = edited ?? parentSummary({ name: student.name, period, sessions, good, work, money, chips })
  const redo = () => { setEdited(null); setState('') }

  const toggle = (key: 'summaryGood' | 'summaryWork', now: string[], set: (v: string[]) => void, id: string) => {
    const next = now.includes(id) ? now.filter((x) => x !== id) : [...now, id]
    set(next)
    redo()
    db.students.update(student.id!, key === 'summaryGood' ? { summaryGood: next } : { summaryWork: next })
  }

  const keep = (next: Chips) => { setChips(next); saveChips(next); redo() }
  /** The phrase as it goes into the text, without a full stop: the sentence has its own. */
  const askPhrase = async (side: keyof Chips, value = '') => {
    const v = await askForm(side === 'good' ? 'Merge bine' : 'Mai e de lucrat', [{ label: 'Expresia, cum să apară în text', value }],
      ([t]) => (t.trim() ? null : 'Scrie expresia.'))
    return v ? v[0].trim().replace(/\.+$/, '') : null
  }
  const add = async (side: keyof Chips) => {
    const t = await askPhrase(side)
    if (!t) return
    const id = `own-${Date.now()}`
    keep({ ...chips, [side]: [...chips[side], [id, t, t]] })
    // whoever adds it means it for this student: ticked at once
    if (side === 'good') toggle('summaryGood', good, setGood, id)
    else toggle('summaryWork', work, setWork, id)
  }
  // the id stays, so whoever had it ticked keeps it; a changed phrase shows on the chip as it was written
  const change = async (side: keyof Chips, id: string, value: string) => {
    const t = await askPhrase(side, value)
    if (t && t !== value) keep({ ...chips, [side]: chips[side].map((c) => (c[0] === id ? [id, t, t] : c)) })
  }
  const remove = (side: keyof Chips, id: string) => keep({ ...chips, [side]: chips[side].filter(([x]) => x !== id) })

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setState('copied')
    } catch {
      setState('failed')
    }
  }

  const row = (title: string, side: keyof Chips, now: string[], key: 'summaryGood' | 'summaryWork', set: (v: string[]) => void) => (
    <div>
      <div className="muted">{title}</div>
      <div className="chips">
        {chips[side].map(([id, label, text]) => managing ? (
          <span key={id} className="chip split">
            <button type="button" title="Modifică" onClick={() => change(side, id, text)}>{label} ✎</button>
            <button type="button" title="Șterge" aria-label={`Șterge: ${label}`} onClick={() => remove(side, id)}>✕</button>
          </span>
        ) : (
          <button key={id} type="button" aria-pressed={now.includes(id)} className={'chip' + (now.includes(id) ? ' active' : '')} onClick={() => toggle(key, now, set, id)}>{label}</button>
        ))}
        <button type="button" className="chip" title="Adaugă o expresie" onClick={() => add(side)}>+</button>
      </div>
    </div>
  )

  return (
    <>
    <div className="modal-backdrop" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal parent-summary">
        <div className="modal-title">Rezumat pentru părinte</div>
        <div className="chips">
          {PERIODS.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={id === period} className={'chip' + (id === period ? ' active' : '')} onClick={() => { setPeriod(id); redo() }}>{label}</button>
          ))}
        </div>
        {row('Merge bine', 'good', good, 'summaryGood', setGood)}
        {row('Mai e de lucrat', 'work', work, 'summaryWork', setWork)}
        <button type="button" className="btn small" style={{ alignSelf: 'flex-start' }} onClick={() => setManaging(!managing)}>{managing ? 'Gata' : 'Modifică lista'}</button>
        <label className="check"><input type="checkbox" checked={money} onChange={(e) => { setMoney(e.target.checked); redo() }} /> Adaugă restul de plată</label>
        <textarea rows={11} spellCheck={false} value={text} onChange={(e) => { setEdited(e.target.value); setState('') }} />
        <div className="modal-actions">
          {state === 'failed' && <span className="muted">Nu s-a putut copia: selectează textul și apasă Ctrl+C.</span>}
          <button type="button" className="btn" onClick={onClose}>Închide</button>
          <button type="button" className="btn primary" onClick={copy}>{state === 'copied' ? 'Copiat ✓' : 'Copiază'}</button>
        </div>
      </div>
    </div>
    {dialog}
    </>
  )
}
