// The text sent to a parent: only what happened, nothing that sounds like a promise (no plans, no expected marks).
import { isUpcoming, localDate, readLocal, unpaidTotal, writeLocal, type Session } from '../db'

/** [id, label on the chip, words in the text] */
export type Chip = [string, string, string]
export interface Chips { good: Chip[]; work: Chip[] }

// the lists below are only where one starts from: phrases can be added and removed, for all students alike
export const CHIPS_KEY = 'math-journal:summary-chips'
export function loadChips(): Chips {
  try {
    const saved = JSON.parse(readLocal(CHIPS_KEY) ?? 'null')
    if (saved?.good && saved?.work) return saved
  } catch { /* unreadable: start over */ }
  return { good: GOOD, work: WORK }
}
export const saveChips = (c: Chips) => writeLocal(CHIPS_KEY, JSON.stringify(c))

export const GOOD: Chip[] = [
  ['calc', 'calculul', 'calculează corect'],
  ['quick', 'înțelege repede', 'înțelege repede noțiunile noi'],
  ['draw', 'desenele', 'face desene corecte la geometrie'],
  ['alone', 'lucrează singur', 'rezolvă exerciții fără ajutor'],
  ['focus', 'atenție', 'lucrează cu atenție și implicare'],
]
export const WORK: Chip[] = [
  ['calc', 'calculul', 'calcul'],
  ['read', 'citirea enunțului', 'citirea atentă a enunțului'],
  ['write', 'redactarea', 'redactarea rezolvărilor'],
  ['formulas', 'formulele', 'învățarea formulelor'],
  ['trust', 'încrederea', 'încrederea în propriile rezolvări'],
  ['pace', 'ritmul', 'ritmul de lucru'],
]

export type Period = 'month' | 'lastMonth' | 'days30'
export const PERIODS: [Period, string][] = [['month', 'Luna aceasta'], ['lastMonth', 'Luna trecută'], ['days30', 'Ultimele 30 de zile']]

/** The first and last day of the period (YYYY-MM-DD) and its name. */
export function periodRange(p: Period, now = new Date()): { from: string; to: string; label: string } {
  const y = now.getFullYear()
  const m = now.getMonth()
  if (p === 'days30') return { from: localDate(new Date(y, m, now.getDate() - 29)), to: localDate(now), label: 'ultimele 30 de zile' }
  const first = new Date(y, p === 'month' ? m : m - 1, 1)
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0)
  return { from: localDate(first), to: localDate(last), label: first.toLocaleDateString('ro-RO', { month: 'long' }) }
}

const list = (items: string[]) => (items.length > 1 ? `${items.slice(0, -1).join(', ')} și ${items[items.length - 1]}` : items[0])

/** "o ședință", "4 ședințe", "20 de ședințe" */
function count(n: number, one: string, many: string): string {
  if (n === 1) return one
  const last = n % 100
  const de = Number.isInteger(n) && (last === 0 || last >= 20)
  return `${n.toLocaleString('ro-RO', { maximumFractionDigits: 1 })}${de ? ' de' : ''} ${many}`
}

/** From the ratings of the sessions, oldest first. */
function course(ratings: number[]): string {
  if (ratings.length < 2) return ''
  const avg = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length
  const half = Math.floor(ratings.length / 2)
  const change = avg(ratings.slice(-half)) - avg(ratings.slice(0, half))
  if (ratings.length >= 4 && change >= 0.5) return 'În a doua parte a perioadei lucrurile au mers mai bine decât la început.'
  if (ratings.length >= 4 && change <= -0.5) return 'În a doua parte a perioadei a fost mai greu decât la început.'
  const all = avg(ratings)
  if (all >= 4) return 'Ședințele au mers bine.'
  return all >= 3 ? 'Ședințele au mers în general satisfăcător.' : 'A fost o perioadă mai dificilă.'
}

export function parentSummary({ name, period, sessions, good, work, money, now = new Date(), chips = { good: GOOD, work: WORK } }: {
  name: string
  period: Period
  sessions: Session[]
  good: string[]
  work: string[]
  money: boolean
  now?: Date
  chips?: Chips
}): string {
  const { from, to, label } = periodRange(period, now)
  const held = sessions
    .filter((s) => s.date >= from && s.date <= to && !isUpcoming(s, now))
    .sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt)
  const lines = [`${name}, ${label}`]
  if (!held.length) return `${lines[0]}\nNu au fost ședințe în această perioadă.`

  const hours = held.reduce((s, x) => s + (x.durationMin || 0), 0) / 60
  lines.push(`Am avut ${count(held.length, 'o ședință', 'ședințe')} (${count(hours, 'o oră', 'ore')}).`)
  const topics = [...new Set(held.flatMap((s) => s.topics))]
  if (topics.length) lines.push(`Am lucrat: ${topics.join(', ')}.`)

  const how = [course(held.map((s) => s.rating))]
  const picked = (all: Chip[], ids: string[]) => all.filter(([id]) => ids.includes(id)).map(([, , text]) => text)
  const g = picked(chips.good, good)
  const w = picked(chips.work, work)
  if (g.length) how.push(`Ce merge bine: ${list(g)}.`)
  if (w.length) how.push(`Mai are nevoie de exercițiu la: ${list(w)}.`)
  if (how.some(Boolean)) lines.push('', ...how.filter(Boolean), '')

  // the homework of the latest session may not be due yet: it counts only once it is done
  const withHw = held.filter((s, i) => s.homework.trim() && (s.homeworkDone || i < held.length - 1))
  if (withHw.length) lines.push(`Teme făcute: ${withHw.filter((s) => s.homeworkDone).length} din ${withHw.length}.`)
  const owed = money ? unpaidTotal(sessions, now) : 0
  if (owed) lines.push(`Rest de plată: ${owed} lei.`)
  return lines.join('\n').trim()
}
