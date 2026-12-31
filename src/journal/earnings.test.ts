import { describe, expect, it } from 'vitest'
import { newSession, type Session, type Student } from '../db'
import { monthEarnings, monthKey } from './earnings'

const session = (studentId: number, date: string, patch: Partial<Session> = {}): Session => ({ ...newSession(studentId), date, ...patch })
const students = [{ id: 1, name: 'Ana' }, { id: 2, name: 'Bogdan' }] as Student[]
const now = new Date(2026, 11, 20, 12, 0)

describe('monthKey', () => {
  it('moves over the year', () => {
    expect(monthKey(0, '2026-12-31')).toBe('2026-12')
    expect(monthKey(1, '2026-12-31')).toBe('2027-01')
    expect(monthKey(-1, '2027-01-31')).toBe('2026-12')
  })
})

describe('monthEarnings', () => {
  const sessions = [
    session(1, '2026-12-01', { price: 100, paid: true }),
    session(1, '2026-12-08', { price: 100, durationMin: 120 }),
    session(2, '2026-12-02', { price: 130, paid: true }),
    session(2, '2026-12-03'),
    session(1, '2026-12-28', { price: 100 }), // still ahead
    session(2, '2026-11-10', { price: 90 }),
    session(2, '2026-11-11', { price: 90, paid: true }),
  ]

  it('adds up what was held, those who owe first', () => {
    const e = monthEarnings(sessions, students, '2026-12', now)
    expect(e.rows.map((r) => r.name)).toEqual(['Ana', 'Bogdan'])
    expect(e).toMatchObject({ count: 4, minutes: 300, paid: 230, due: 100, unpriced: 1, older: 90 })
  })

  it('is empty for a month with nothing', () => {
    expect(monthEarnings(sessions, students, '2026-10', now)).toMatchObject({ rows: [], count: 0, older: 0 })
  })
})
