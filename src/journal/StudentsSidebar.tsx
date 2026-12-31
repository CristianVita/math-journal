import { useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, byTime, exportBackup, importBackup, isUpcoming, localDate } from '../db'
import StudentForm from './StudentForm'
import { saveFile } from '../platform'
import { usePrompt } from '../components/PromptDialog'
import { noteBackup } from '../backup'
import BackupPanel, { BackupStatus } from './BackupPanel'
import EarningsPanel from './EarningsPanel'

export default function StudentsSidebar({ selected, onSelect, onOpenSession }: {
  selected?: number
  onSelect: (id: number) => void
  onOpenSession: (id: number) => void
}) {
  const students = useLiveQuery(() => db.students.orderBy('name').toArray(), []) ?? []
  const counts = useLiveQuery(async () => {
    const m = new Map<number, number>()
    await db.sessions.each((s) => m.set(s.studentId, (m.get(s.studentId) ?? 0) + 1))
    return m
  }, []) ?? new Map()
  const ahead = useLiveQuery(async () => (await db.sessions.toArray()).filter((s) => isUpcoming(s)).sort(byTime).slice(0, 5), []) ?? []
  const [query, setQuery] = useState('')
  const [adding, setAdding] = useState(false)
  const [backups, setBackups] = useState(false)
  const [earnings, setEarnings] = useState(false)
  const { ask, confirm, dialog } = usePrompt()
  const fileRef = useRef<HTMLInputElement>(null)

  const filtered = students.filter((s) => s.name.toLowerCase().includes(query.toLowerCase()))

  const doExport = async () => {
    if (await saveFile(`jurnal-meditatii-${localDate()}.json`, await exportBackup())) noteBackup()
  }

  const doImport = async (f: File) => {
    if (!(await confirm('Importul înlocuiește toate datele actuale cu cele din backup. Continui?', 'Importă'))) return
    try {
      await importBackup(await f.text())
      // the open app still holds the old board and notebook in memory and would save them over the restored ones
      location.reload()
    } catch (e) {
      await ask((e as Error).message, '', true)
    }
  }

  return (
    <aside className="sidebar">
      {!!ahead.length && (
        <div className="upcoming">
          <div className="sidebar-title">Urmează</div>
          {ahead.map((s) => (
            <button key={s.id} className="upcoming-item" onClick={() => onOpenSession(s.id!)}>
              <span className="muted small">{new Date(s.date + 'T12:00:00').toLocaleDateString('ro-RO', { weekday: 'short', day: 'numeric', month: 'short' })}{s.time && `, ${s.time}`}</span>
              <span className="student-name">{students.find((x) => x.id === s.studentId)?.name}</span>
            </button>
          ))}
        </div>
      )}
      <div className="sidebar-head">
        <div className="sidebar-title">Elevi</div>
        <button className="btn primary small" onClick={() => setAdding(true)}>+ Elev</button>
      </div>
      <input className="search" placeholder="Caută elev…" value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="student-list">
        {filtered.map((s) => (
          <button key={s.id} className={'student-item' + (s.id === selected ? ' active' : '')} onClick={() => onSelect(s.id!)}>
            <span className="avatar">{s.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()}</span>
            <span className="student-meta">
              <span className="student-name">{s.name}</span>
              <span className="muted small">{[s.grade && `cls. ${s.grade}`, s.goal].filter(Boolean).join(' · ') || '—'}</span>
            </span>
            <span className="count">{counts.get(s.id!) ?? 0}</span>
          </button>
        ))}
        {!students.length && <div className="empty muted">Niciun elev încă. Adaugă primul elev ca să începi jurnalul.</div>}
      </div>
      <button className="btn small earnings-open" onClick={() => setEarnings(true)}>Încasări pe lună</button>
      <BackupStatus onOpen={() => setBackups(true)} />
      <div className="sidebar-foot">
        <button className="btn small" onClick={doExport} title="Salvează toate datele într-un fișier JSON">Backup</button>
        <button className="btn small" onClick={() => fileRef.current?.click()} title="Restaurează dintr-un fișier JSON">Restaurare</button>
        <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && doImport(e.target.files[0])} />
      </div>
      {adding && (
        <StudentForm
          onClose={() => setAdding(false)}
          onSaved={(id) => {
            setAdding(false)
            onSelect(id)
          }}
        />
      )}
      {backups && <BackupPanel onClose={() => setBackups(false)} onBackupNow={doExport} />}
      {earnings && <EarningsPanel onClose={() => setEarnings(false)} onSelect={onSelect} />}
      {dialog}
    </aside>
  )
}
