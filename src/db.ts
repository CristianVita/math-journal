import Dexie, { type Table } from 'dexie'
import type { Scene } from './geometry/types'

export interface Student {
  id?: number
  name: string
  grade: string // clasa, ex: "a XI-a"
  goal: string // ex: "Bacalaureat M1"
  contact: string
  notes: string
  createdAt: number
  /** lei per session; new sessions start with it */
  price?: number
  /** the chips chosen in the summary for the parent */
  summaryGood?: string[]
  summaryWork?: string[]
  /** the worksheets made for the student, the latest first */
  sheets?: SavedSheet[]
}

/** A worksheet saved as PDF or Word for the student: the sheet itself, to open and print again. */
export interface SavedSheet {
  /** the same exercises make the same sheet: saving it again (as Word after PDF) replaces it */
  id: string
  title: string
  /** YYYY-MM-DD, the day it was saved */
  date: string
  count: number
  /** the sheet as the Fișe page keeps it, as JSON text */
  data: string
}

export interface Drawing {
  id: string
  title: string
  scene: Scene
}

export interface Session {
  id?: number
  studentId: number
  date: string // YYYY-MM-DD
  durationMin: number
  /** HH:MM, for a session set ahead */
  time?: string
  topics: string[]
  notes: string // markdown + LaTeX ($...$, $$...$$)
  homework: string
  homeworkDone: boolean
  /** looked at and not (all) done; unset when not looked at yet */
  homeworkState?: 'partial' | 'none'
  /** pictures for the homework, as JPEG data URLs, so that the backup carries them */
  photos?: string[]
  /** lei for this session */
  price?: number
  paid?: boolean
  rating: number // 1–5, cât de bine a mers
  drawings: Drawing[]
  createdAt: number
  updatedAt: number
}

/** The notebook, the board and the instruments, each kept whole as the JSON text it is saved as. */
export interface LocalRecord {
  key: string
  value: string
}

class JournalDB extends Dexie {
  students!: Table<Student, number>
  sessions!: Table<Session, number>
  local!: Table<LocalRecord, string>

  constructor() {
    super('math-journal')
    this.version(1).stores({
      students: '++id, name',
      sessions: '++id, studentId, date',
    })
    // version 2: the notebook and the board leave localStorage, where they could run out of room without a word
    this.version(2).stores({
      students: '++id, name',
      sessions: '++id, studentId, date',
      local: 'key',
    })
  }
}

export const db = new JournalDB()

/** A new session of the student, at the price per session set on them. */
export async function addSession(studentId: number, patch: Partial<Session> = {}): Promise<number> {
  const price = (await db.students.get(studentId))?.price
  return db.sessions.add({ ...newSession(studentId), ...(price ? { price } : {}), ...patch })
}

/** Keeps the sheet on the student; one already there with the same exercises is replaced and moved first. */
export async function saveSheetOnStudent(studentId: number, sheet: SavedSheet): Promise<void> {
  await db.transaction('rw', db.students, async () => {
    const student = await db.students.get(studentId)
    if (!student) return
    await db.students.update(studentId, { sheets: [sheet, ...(student.sheets ?? []).filter((x) => x.id !== sheet.id)] })
  })
}

/** YYYY-MM-DD in local time. */
export function localDate(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** A session still ahead: a later day, or today at an hour that has not ended yet. */
export function isUpcoming(s: Session, now = new Date()): boolean {
  const today = localDate(now)
  if (s.date !== today) return s.date > today
  if (!s.time) return false
  const [h, m] = s.time.split(':').map(Number)
  return h * 60 + m + s.durationMin > now.getHours() * 60 + now.getMinutes()
}

/** Earliest first. */
export const byTime = (a: Session, b: Session) => a.date.localeCompare(b.date) || (a.time ?? '').localeCompare(b.time ?? '')

/** What is still to be paid: sessions already held, with a sum and not marked paid. */
export function unpaidTotal(sessions: Session[], now = new Date()): number {
  return sessions.reduce((sum, s) => sum + (!s.paid && !isUpcoming(s, now) ? s.price ?? 0 : 0), 0)
}

export function newSession(studentId: number): Session {
  const now = Date.now()
  return {
    studentId,
    date: localDate(),
    durationMin: 60,
    topics: [],
    notes: '',
    homework: '',
    homeworkDone: false,
    rating: 3,
    drawings: [],
    createdAt: now,
    updatedAt: now,
  }
}

// ---------- the notebook, the board and the instruments ----------
// They are read whole, at once, when the app starts, so that the pages can read them as before, without waiting.
// They are written to the database in the background: always the latest version, one write at a time.
// In localStorage there may be two other things, both looked at once, at the next start:
// - under the old keys, what a version of the app from before the database left there. It is taken only if the
//   database has nothing under that key, and never deleted: an older version opened afterwards still finds it,
//   and whatever it saves there cannot overwrite the newer data in the database.
// - under `SPILL`, what a page closed in the middle of a write could not finish (see `spillLocal`): the newest
//   there is, so it is taken back into the database and then deleted.
// the worksheet being made and the bank of exercises (the Fișe page) are kept the same way, and go into the backup too
// the national evaluation models added by the user, and which model each student did (12 November 2026)
export const LOCAL_KEYS = ['math-journal:notebook', 'math-journal:notebook-2', 'math-journal:board', 'math-journal:board-instruments', 'math-journal:letter-size', 'math-journal:worksheet', 'math-journal:exercises', 'math-journal:en-models', 'math-journal:en-results', 'math-journal:summary-chips']
const SPILL = 'math-journal:unsaved:'

const cache = new Map<string, string>()
const dirty = new Map<string, string>()
// being written right now: until the database says it is done, it is not safe either
const inflight = new Map<string, string>()
// the database refused it: kept for `spillLocal`, until a later version of it is written
const unsaved = new Map<string, string>()
let writing: Promise<void> | null = null
let saveError: unknown = null
// without IndexedDB (a private window in some browsers) everything stays in localStorage, as it used to
let fallback = false

/** Reads them all into memory. Called once, before the app is shown. */
export async function loadLocal(): Promise<void> {
  try {
    for (const row of await db.local.toArray()) cache.set(row.key, row.value)
  } catch (err) {
    console.error('IndexedDB indisponibil, Caietul și Tabla rămân în localStorage', err)
    fallback = true
  }
  const read = (key: string) => {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  }
  for (const key of LOCAL_KEYS) {
    const spilled = read(SPILL + key)
    const old = read(key)
    // in localStorage only, without the database, the old keys are the data itself
    const value = spilled ?? (fallback || !cache.has(key) ? old : null)
    if (value === null) continue
    cache.set(key, value)
    if (fallback) continue
    try {
      await db.local.put({ key, value })
      if (spilled !== null) localStorage.removeItem(SPILL + key)
    } catch (err) {
      console.error('Nu am putut muta în baza de date', key, err)
    }
  }
}

export function readLocal(key: string): string | null {
  return cache.get(key) ?? null
}

// Several windows of the app (or tabs in the browser) share the database: what one writes is told to the others,
// which take it into memory and tell their open pages (`onLocalChange`), so that none writes back an old copy.
const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('math-journal:local')
const listeners = new Map<string, Set<() => void>>()
if (channel) {
  channel.onmessage = (e: MessageEvent<{ key: string; value: string }>) => {
    const { key, value } = e.data
    if (cache.get(key) === value) return
    // the window that wrote it saves it; here it is only taken into memory
    cache.set(key, value)
    dirty.delete(key)
    listeners.get(key)?.forEach((f) => f())
  }
}

/** Calls `f` when another window changed `key`; returns the way to stop. */
export function onLocalChange(key: string, f: () => void): () => void {
  if (!listeners.has(key)) listeners.set(key, new Set())
  listeners.get(key)!.add(f)
  return () => listeners.get(key)?.delete(f)
}

export function writeLocal(key: string, value: string) {
  // the same as it is: nothing to save, nothing to tell (a page writing back what another window sent)
  if (cache.get(key) === value) return
  cache.set(key, value)
  channel?.postMessage({ key, value })
  if (fallback) {
    try {
      localStorage.setItem(key, value)
      saveError = null
    } catch (err) {
      saveError = err
    }
    return
  }
  dirty.set(key, value)
  if (writing) return
  writing = (async () => {
    while (dirty.size) {
      const batch = [...dirty].map(([k, v]) => ({ key: k, value: v }))
      for (const [k, v] of dirty) inflight.set(k, v)
      dirty.clear()
      try {
        await db.local.bulkPut(batch)
        saveError = null
        for (const r of batch) unsaved.delete(r.key)
      } catch (err) {
        saveError = err
        for (const r of batch) unsaved.set(r.key, r.value)
        console.error('Salvarea Caietului sau a Tablei nu a reușit', err)
      }
      inflight.clear()
    }
    writing = null
  })()
}

/** Waits for the writes under way. Afterwards, `localSaveFailed` says whether the last one went wrong. */
export function flushLocal(): Promise<void> {
  return writing ?? Promise.resolve()
}

export const localSaveFailed = () => saveError !== null

/** The page is going away and cannot wait for the database: what is not written yet goes to localStorage. */
export function spillLocal() {
  for (const [key, value] of new Map([...unsaved, ...inflight, ...dirty])) {
    try {
      localStorage.setItem(SPILL + key, value)
    } catch {
      /* no room: this last change is lost, as it would have been before */
    }
  }
}

export async function exportBackup(): Promise<string> {
  const [students, sessions] = await Promise.all([db.students.toArray(), db.sessions.toArray()])
  const local: Record<string, string> = {}
  for (const key of LOCAL_KEYS) {
    const value = readLocal(key)
    if (value !== null) local[key] = value
  }
  return JSON.stringify({ app: 'math-journal', version: 2, exportedAt: new Date().toISOString(), students, sessions, local }, null, 2)
}

export async function importBackup(json: string): Promise<void> {
  const data = JSON.parse(json)
  if (data?.app !== 'math-journal') throw new Error('Fișierul nu este un backup Jurnal Meditații.')
  await db.transaction('rw', db.students, db.sessions, async () => {
    await db.students.clear()
    await db.sessions.clear()
    await db.students.bulkAdd(data.students)
    await db.sessions.bulkAdd(data.sessions)
  })
  // a version 1 backup has no notebook or board: what is on this device stays
  for (const key of LOCAL_KEYS) {
    const value = data.local?.[key]
    if (typeof value === 'string') writeLocal(key, value)
  }
  await flushLocal()
  if (localSaveFailed()) throw new Error('Elevii și ședințele au fost restaurate, dar Caietul sau Tabla nu au putut fi salvate.')
}
