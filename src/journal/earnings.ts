import { isUpcoming, localDate, type Session, type Student } from '../db'

export interface EarningsRow {
  studentId: number
  name: string
  count: number
  minutes: number
  paid: number
  due: number
  /** sessions with no sum on them */
  unpriced: number
}

export interface Earnings {
  rows: EarningsRow[]
  count: number
  minutes: number
  paid: number
  due: number
  unpriced: number
  /** still to be paid from the months before this one */
  older: number
}

/** "2026-12" of a day, moved by some months. */
export function monthKey(shift = 0, from = localDate()): string {
  const [y, m] = from.split('-').map(Number)
  return localDate(new Date(y, m - 1 + shift, 1)).slice(0, 7)
}

/** The sessions held in a month (not those still ahead), student by student, those who owe first. */
export function monthEarnings(sessions: Session[], students: Student[], month: string, now = new Date()): Earnings {
  const rows = new Map<number, EarningsRow>()
  let older = 0
  for (const s of sessions) {
    if (isUpcoming(s, now)) continue
    const m = s.date.slice(0, 7)
    if (m < month && !s.paid) older += s.price ?? 0
    if (m !== month) continue
    let row = rows.get(s.studentId)
    if (!row) {
      const name = students.find((x) => x.id === s.studentId)?.name ?? '?'
      rows.set(s.studentId, (row = { studentId: s.studentId, name, count: 0, minutes: 0, paid: 0, due: 0, unpriced: 0 }))
    }
    row.count++
    row.minutes += s.durationMin
    if (!s.price) row.unpriced++
    else if (s.paid) row.paid += s.price
    else row.due += s.price
  }
  const list = [...rows.values()].sort((a, b) => b.due - a.due || a.name.localeCompare(b.name, 'ro'))
  const sum = (k: 'count' | 'minutes' | 'paid' | 'due' | 'unpriced') => list.reduce((t, r) => t + r[k], 0)
  return { rows: list, count: sum('count'), minutes: sum('minutes'), paid: sum('paid'), due: sum('due'), unpriced: sum('unpriced'), older }
}
