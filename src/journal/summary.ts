// The text sent to a parent: only what happened, nothing that sounds like a promise (no plans, no expected marks).
import { isUpcoming, localDate, readLocal, unpaidTotal, writeLocal, type Session } from '../db'
import { HOMEWORK_SAID, homeworkState, previousHomework } from './homework'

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

export type Period = 'last' | 'month' | 'lastMonth' | 'days30'
export const PERIODS: [Period, string][] = [['last', 'Ultima ședință'], ['month', 'Luna aceasta'], ['lastMonth', 'Luna trecută'], ['days30', 'Ultimele 30 de zile']]

/** The first and last day of the period (YYYY-MM-DD) and its name. */
export function periodRange(p: Exclude<Period, 'last'>, now = new Date()): { from: string; to: string; label: string } {
  const y = now.getFullYear()
  const m = now.getMonth()
  if (p === 'days30') return { from: localDate(new Date(y, m, now.getDate() - 29)), to: localDate(now), label: 'ultimele 30 de zile' }
  const first = new Date(y, p === 'month' ? m : m - 1, 1)
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0)
  return { from: localDate(first), to: localDate(last), label: first.toLocaleDateString('ro-RO', { month: 'long' }) }
}

const list = (items: string[]) => (items.length > 1 ? `${items.slice(0, -1).join(', ')} și ${items[items.length - 1]}` : items[0])

/** "de astăzi", "de ieri", "din 18 decembrie" */
function day(date: string, now: Date): string {
  if (date === localDate(now)) return 'de astăzi'
  if (date === localDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1))) return 'de ieri'
  return `din ${new Date(`${date}T12:00`).toLocaleDateString('ro-RO', { day: 'numeric', month: 'long' })}`
}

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
  const range = period === 'last' ? null : periodRange(period, now)
  const past = sessions
    .filter((s) => !isUpcoming(s, now))
    .sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt)
  const held = range ? past.filter((s) => s.date >= range.from && s.date <= range.to) : past.slice(-1)
  // a message ready to send: the first name, and only the parts there is something to say about
  const first = name.trim().split(/\s+/)[0]
  const when = !range
    ? held.length ? `la ședința ${day(held[0].date, now)}` : ''
    : period === 'days30' ? `în ${range.label}` : `în luna ${range.label}`
  const lines = ['Bună ziua!', '', `Vă scriu câteva rânduri despre cum a mers ${first}${when && ` ${when}`}.`]
  const picked = (all: Chip[], ids: string[]) => all.filter(([id]) => ids.includes(id)).map(([, , text]) => text)
  const g = picked(chips.good, good)
  const w = picked(chips.work, work)

  const about: string[] = []
  if (!range && held.length) {
    const [s] = held
    if (s.topics.length) about.push(`Am lucrat: ${s.topics.join(', ')}.`)
    // 3 is what a new session starts with: it says nothing
    if (s.rating >= 4) about.push('Ședința a mers bine.')
    else if (s.rating <= 2) about.push('A fost o ședință mai dificilă.')
  } else if (held.length) {
    const hours = held.reduce((s, x) => s + (x.durationMin || 0), 0) / 60
    about.push(`Am avut ${count(held.length, 'o ședință', 'ședințe')} (${count(hours, 'o oră', 'ore')}).`)
    const topics = [...new Set(held.flatMap((s) => s.topics))]
    if (topics.length) about.push(`Am lucrat: ${topics.join(', ')}.`)
    const how = course(held.map((s) => s.rating))
    if (how) about.push(how)
  } else if (!g.length && !w.length) about.push(range ? 'Nu am avut ședințe în această perioadă.' : 'Încă nu am avut ședințe.')
  if (about.length) lines.push('', ...about)

  const marks: string[] = []
  if (g.length) marks.push(`Ce merge bine: ${list(g)}.`)
  if (w.length) marks.push(`Mai are nevoie de exercițiu la: ${list(w)}.`)
  if (marks.length) lines.push('', ...marks)

  // the homework of the latest session may not be due yet: it counts only once it is done
  const withHw = range ? held.filter((s, i) => s.homework.trim() && (homeworkState(s) || i < held.length - 1)) : []
  const end: string[] = []
  // after one session, how the homework from the time before turned out, and what there is to do at home
  const before = !range && held[0] ? previousHomework(past, held[0]) : undefined
  const turned = before && homeworkState(before)
  if (turned) end.push(`Tema de data trecută: ${HOMEWORK_SAID[turned]}.`)
  if (!range && held[0]?.homework.trim()) end.push(`Temă pentru acasă: ${held[0].homework.trim()}`)
  const partly = withHw.filter((s) => homeworkState(s) === 'partial').length
  if (withHw.length) end.push(`Teme făcute: ${withHw.filter((s) => s.homeworkDone).length} din ${withHw.length}${partly ? ` (și ${partly} parțial)` : ''}.`)
  const owed = money ? unpaidTotal(sessions, now) : 0
  if (owed) end.push(`Rest de plată: ${owed} lei.`)
  if (end.length) lines.push('', ...end)
  lines.push('', 'O zi bună!')
  return lines.join('\n').trim()
}
