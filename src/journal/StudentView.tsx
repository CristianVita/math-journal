import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, addSession, byTime, isUpcoming, readLocal, unpaidTotal, writeLocal, type SavedSheet } from '../db'
import { SHEET_KEY } from '../worksheets/WorksheetsPage'
import StudentForm from './StudentForm'
import ParentSummary from './ParentSummary'
import { calendarUrl } from './calendar'
import { openCalendar } from '../platform'
import { usePrompt } from '../components/PromptDialog'
import { HOMEWORK_SAID, homeworkState } from './homework'

const fmtDate = (d: string) =>
  new Date(d + 'T12:00:00').toLocaleDateString('ro-RO', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })

export default function StudentView({ studentId, onOpenSession, onOpenSheet, onDeleted }: {
  studentId: number
  onOpenSession: (id: number) => void
  onOpenSheet: () => void
  onDeleted: () => void
}) {
  const student = useLiveQuery(() => db.students.get(studentId), [studentId])
  const sessions = useLiveQuery(
    () => db.sessions.where('studentId').equals(studentId).toArray().then((l) => l.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt)),
    [studentId],
  ) ?? []
  const [editing, setEditing] = useState(false)
  const [summing, setSumming] = useState(false)
  const [topicFilter, setTopicFilter] = useState('')
  const { askForm, confirm, dialog } = usePrompt()

  if (!student) return null

  // what is set ahead does not count yet, and is listed first, the soonest at the top
  const ahead = sessions.filter((s) => isUpcoming(s)).sort(byTime)
  const held = sessions.filter((s) => !isUpcoming(s))

  const totalMin = held.reduce((s, x) => s + (x.durationMin || 0), 0)
  const withHw = held.filter((s) => s.homework.trim())
  const hwDone = withHw.filter((s) => s.homeworkDone).length
  const avgRating = held.length ? held.reduce((s, x) => s + x.rating, 0) / held.length : 0
  const owed = unpaidTotal(sessions)
  const hasMoney = !!student.price || sessions.some((s) => s.price)
  const topics = [...new Set(sessions.flatMap((s) => s.topics))]
  const shown = topicFilter ? held.filter((s) => s.topics.includes(topicFilter)) : [...ahead, ...held]

  const create = async () => onOpenSession(await addSession(studentId))

  const schedule = async () => {
    const v = await askForm(`Programare: ${student.name}`, [{ label: 'Data', type: 'date' }, { label: 'Ora', type: 'time' }],
      ([date, time]) => (date && time ? null : 'Alege data și ora.'))
    if (!v) return
    const id = await addSession(studentId, { date: v[0], time: v[1] })
    const added = await db.sessions.get(id)
    if (added) await openCalendar(calendarUrl(student.name, added))
  }

  // the sheet goes back where the Fișe page keeps its one sheet; the one there now is asked about first
  const openSheet = async (f: SavedSheet) => {
    let now = 0
    try { now = JSON.parse(readLocal(SHEET_KEY) ?? '{}').items?.length ?? 0 } catch { /* unreadable: nothing to lose */ }
    const current = readLocal(SHEET_KEY)
    if (now && current !== f.data && !(await confirm('Fișa de pe pagina Fișe se înlocuiește cu aceasta. Deschizi?', 'Deschide fișa'))) return
    writeLocal(SHEET_KEY, f.data)
    onOpenSheet()
  }

  const remove = async () => {
    if (!(await confirm(`Ștergi elevul ${student.name} și toate cele ${sessions.length} ședințe ale lui?`, 'Șterge elevul'))) return
    await db.transaction('rw', db.students, db.sessions, async () => {
      await db.sessions.where('studentId').equals(studentId).delete()
      await db.students.delete(studentId)
    })
    onDeleted()
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>{student.name}</h1>
          <div className="muted">{[student.grade && `Clasa ${student.grade}`, student.goal, student.contact].filter(Boolean).join(' · ')}</div>
        </div>
        <div className="actions">
          <button className="btn" onClick={() => setEditing(true)}>Editează</button>
          <button className="btn danger" onClick={remove}>Șterge</button>
          <button className="btn" onClick={() => setSumming(true)}>Rezumat pentru părinte</button>
          <button className="btn" onClick={schedule}>Programează</button>
          <button className="btn primary" onClick={create}>+ Ședință nouă</button>
        </div>
      </div>
      {student.notes && <div className="card note">{student.notes}</div>}

      <div className="stats">
        <div className="stat"><div className="stat-v">{held.length}</div><div className="stat-l">ședințe</div></div>
        <div className="stat"><div className="stat-v">{(totalMin / 60).toFixed(1)}</div><div className="stat-l">ore</div></div>
        <div className="stat"><div className="stat-v">{withHw.length ? Math.round((hwDone / withHw.length) * 100) + '%' : '—'}</div><div className="stat-l">teme făcute</div></div>
        <div className="stat"><div className="stat-v">{held.length ? avgRating.toFixed(1) : '—'}</div><div className="stat-l">evaluare medie</div></div>
        {hasMoney && <div className="stat"><div className="stat-v">{owed} lei</div><div className="stat-l">de încasat</div></div>}
      </div>

      {!!student.sheets?.length && (
        <div className="card student-sheets">
          <b>Fișe</b>
          {student.sheets.map((f) => (
            <div key={f.id} className="sheet-row">
              <span>{f.title} <span className="muted">· {fmtDate(f.date)} · {f.count} exerciții</span></span>
              <span className="actions">
                <button className="btn small" onClick={() => openSheet(f)}>Deschide</button>
                <button className="link danger" onClick={async () => (await confirm(`Scoți fișa „${f.title}” de la elev? Fișierul salvat pe calculator rămâne.`, 'Scoate fișa')) && db.students.update(studentId, { sheets: student.sheets!.filter((x) => x.id !== f.id) })}>Scoate</button>
              </span>
            </div>
          ))}
        </div>
      )}

      {topics.length > 0 && (
        <div className="chips">
          <button className={'chip' + (!topicFilter ? ' active' : '')} onClick={() => setTopicFilter('')}>Toate</button>
          {topics.map((t) => (
            <button key={t} className={'chip' + (t === topicFilter ? ' active' : '')} onClick={() => setTopicFilter(t)}>{t}</button>
          ))}
        </div>
      )}

      <div className="session-list">
        {shown.map((s) => (
          <div key={s.id} className="session-row">
          <button className="session-item" onClick={() => onOpenSession(s.id!)}>
            <div className="session-date">{fmtDate(s.date)} <span className="muted">· {s.time ? `${s.time} · ` : ''}{s.durationMin} min</span></div>
            <div className="session-topics">
              {s.topics.map((t) => <span key={t} className="tag">{t}</span>)}
              {!s.topics.length && <span className="muted">fără subiecte</span>}
            </div>
            <div className="session-preview muted">{s.notes.replace(/\$+/g, '').slice(0, 140) || 'Fără notițe'}</div>
            <div className="session-flags">
              {isUpcoming(s) ? <span className="tag">programată</span> : <span title="Evaluare">{'★'.repeat(s.rating)}{'☆'.repeat(5 - s.rating)}</span>}
              {s.homework.trim() && <span className={'hw ' + (s.homeworkDone ? 'done' : '')}>{homeworkState(s) ? `temă ${HOMEWORK_SAID[homeworkState(s)!]}` : 'temă de verificat'}</span>}
              {!!s.price && !isUpcoming(s) && <span className={'hw ' + (s.paid ? 'done' : '')}>{s.paid ? 'plătit' : 'neplătit'} · {s.price} lei</span>}
              {s.drawings.length > 0 && <span className="muted">{s.drawings.length} desen(e)</span>}
              {!!s.photos?.length && <span className="muted">{s.photos.length === 1 ? '1 poză' : `${s.photos.length} poze`}</span>}
            </div>
          </button>
          {isUpcoming(s) && <button className="btn small to-calendar" onClick={() => openCalendar(calendarUrl(student.name, s))}>Adaugă în calendar</button>}
          </div>
        ))}
        {!sessions.length && <div className="empty muted">Nicio ședință încă. Apasă „Ședință nouă” pentru prima intrare în jurnal.</div>}
      </div>
      {editing && <StudentForm student={student} onClose={() => setEditing(false)} onSaved={() => setEditing(false)} />}
      {summing && <ParentSummary student={student} sessions={sessions} onClose={() => setSumming(false)} />}
      {dialog}
    </div>
  )
}
