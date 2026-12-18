import { useState } from 'react'
import { db, type Student } from '../db'

// several can be chosen; they are kept in the one `goal` text, separated by commas, as older students have it
const GOALS = ['Evaluare Națională', 'Bacalaureat M1 (mate-info)', 'Bacalaureat M2 (științele naturii)', 'Olimpiadă', 'Admitere facultate', 'Recuperare / consolidare']
const goalList = (goal: string) => goal.split(',').map((g) => g.trim()).filter(Boolean)

export default function StudentForm({ student, onClose, onSaved }: {
  student?: Student
  onClose: () => void
  onSaved: (id: number) => void
}) {
  const [s, setS] = useState<Student>(
    student ?? { name: '', grade: '', goal: '', contact: '', notes: '', createdAt: Date.now() },
  )
  const set = (k: keyof Student) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setS({ ...s, [k]: e.target.value })

  const goals = goalList(s.goal)
  const picked = goals.filter((g) => GOALS.includes(g))
  // what was typed by hand stays as typed, commas and all, until saving
  const [other, setOther] = useState(goals.filter((g) => !GOALS.includes(g)).join(', '))
  const toggle = (g: string) => setS({ ...s, goal: (picked.includes(g) ? picked.filter((x) => x !== g) : [...picked, g]).join(', ') })

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!s.name.trim()) return
    const id = await db.students.put({ ...s, name: s.name.trim(), goal: [...picked, ...goalList(other)].join(', ') })
    onSaved(id)
  }

  return (
    <div className="modal-backdrop" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal" onSubmit={save}>
        <div className="modal-title">{student ? 'Editează elevul' : 'Elev nou'}</div>
        <label className="field">Nume<input autoFocus value={s.name} onChange={set('name')} required /></label>
        <label className="field">Clasa<input value={s.grade} onChange={set('grade')} placeholder="ex: a XI-a" /></label>
        <div className="field">
          Obiective
          <div className="chips">
            {GOALS.map((g) => (
              <button key={g} type="button" aria-pressed={picked.includes(g)} className={'chip' + (picked.includes(g) ? ' active' : '')} onClick={() => toggle(g)}>{g}</button>
            ))}
          </div>
          <input aria-label="Alt obiectiv" value={other} onChange={(e) => setOther(e.target.value)} placeholder="Alt obiectiv (opțional)" />
        </div>
        <label className="field">Preț pe ședință (lei)<input type="number" min={0} step={10} value={s.price ?? ''} onChange={(e) => setS({ ...s, price: e.target.value ? Number(e.target.value) : undefined })} /></label>
        <label className="field">Contact (părinte / telefon)<input value={s.contact} onChange={set('contact')} /></label>
        <label className="field">Observații<textarea rows={3} value={s.notes} onChange={set('notes')} placeholder="Puncte forte, lacune, stil de învățare…" /></label>
        <div className="modal-actions">
          <button type="button" className="btn" onClick={onClose}>Renunță</button>
          <button type="submit" className="btn primary">Salvează</button>
        </div>
      </form>
    </div>
  )
}
