import { expect, it } from 'vitest'
import { newSession, type Session } from '../db'
import { parentSummary, periodRange } from './summary'

const now = new Date(2026, 11, 17, 12)
const s = (date: string, patch: Partial<Session> = {}): Session => ({ ...newSession(1), date, ...patch })
const base = { name: 'Ana', period: 'month' as const, good: [], work: [], money: false, now }

it('tells the sessions of the period, without plans and without the notes', () => {
  const sessions = [
    s('2026-11-30', { topics: ['vechi'] }),
    s('2026-12-01', { rating: 2, topics: ['fracții'], homework: 'ex. 1', homeworkDone: true, notes: 'secret' }),
    s('2026-12-04', { rating: 3, homework: 'ex. 2' }),
    s('2026-12-08', { rating: 4, topics: ['ecuații', 'fracții'] }),
    s('2026-12-15', { rating: 4, homework: 'ex. 3', price: 150 }),
    s('2026-12-22', { topics: ['programată'] }),
  ]
  const text = parentSummary({ ...base, sessions, good: ['quick', 'calc'], work: ['write'], money: true })
  expect(text).toBe([
    'Bună ziua!',
    '',
    'Vă scriu câteva rânduri despre cum a mers Ana în luna decembrie.',
    '',
    'Am avut 4 ședințe (4 ore).',
    'Am lucrat: fracții, ecuații.',
    'În a doua parte a perioadei lucrurile au mers mai bine decât la început.',
    '',
    'Ce merge bine: calculează corect și înțelege repede noțiunile noi.',
    'Mai are nevoie de exercițiu la: redactarea rezolvărilor.',
    '',
    'Teme făcute: 1 din 2.',
    'Rest de plată: 150 lei.',
    '',
    'O zi bună!',
  ].join('\n'))
})

it('one session, and none at all', () => {
  expect(parentSummary({ ...base, sessions: [s('2026-12-01', { durationMin: 90 })] })).toContain('Am avut o ședință (1,5 ore).')
  expect(parentSummary({ ...base, sessions: [] })).toContain('Nu am avut ședințe')
})

it('says what was ticked even without sessions, by the first name', () => {
  const text = parentSummary({ ...base, name: 'Ana Pop', sessions: [], work: ['formulas'] })
  expect(text).toContain('despre cum a mers Ana în luna')
  expect(text).toContain('Mai are nevoie de exercițiu la: învățarea formulelor.')
  expect(text).not.toContain('ședințe')
})

it('uses the phrases one added', () => {
  const text = parentSummary({ ...base, sessions: [s('2026-12-01')], good: ['own-1'], chips: { good: [['own-1', 'vine pregătit', 'vine pregătit']], work: [] } })
  expect(text).toContain('Ce merge bine: vine pregătit.')
})

it('the last session: its day, topics and homework, not the one still to come', () => {
  const sessions = [
    s('2026-12-10', { topics: ['vechi'] }),
    s('2026-12-17', { time: '10:00', rating: 4, topics: ['fracții'], homework: 'ex. 3' }),
    s('2026-12-22', { topics: ['programată'] }),
  ]
  expect(parentSummary({ ...base, period: 'last', sessions })).toBe([
    'Bună ziua!',
    '',
    'Vă scriu câteva rânduri despre cum a mers Ana la ședința de astăzi.',
    '',
    'Am lucrat: fracții.',
    'Ședința a mers bine.',
    '',
    'Temă pentru acasă: ex. 3',
    '',
    'O zi bună!',
  ].join('\n'))
  expect(parentSummary({ ...base, period: 'last', sessions: [s('2026-12-16')] })).toContain('la ședința de ieri.')
  expect(parentSummary({ ...base, period: 'last', sessions: [s('2026-12-01')] })).toContain('la ședința din 1 decembrie.')
})

it('the periods', () => {
  expect(periodRange('lastMonth', new Date(2027, 0, 5))).toEqual({ from: '2026-12-01', to: '2026-12-31', label: 'decembrie' })
  expect(periodRange('days30', now).from).toBe('2026-11-18')
})

it('says how the homework of the time before turned out', () => {
  const sessions = [s('2026-12-10', { homework: 'ex. 1', homeworkState: 'partial' }), s('2026-12-17')]
  expect(parentSummary({ ...base, period: 'last', sessions })).toContain('Tema de data trecută: făcută parțial.')
})
