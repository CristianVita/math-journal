import { expect, it } from 'vitest'
import { isUpcoming, newSession, unpaidTotal } from './db'

it('counts only past, unpaid sessions that have a sum', () => {
  const s = (date: string, price?: number, paid?: boolean) => ({ ...newSession(1), date, price, paid })
  const list = [s('2026-12-01', 100), s('2026-12-10', 120, true), s('2026-12-17', 80, false), s('2026-12-20', 100), s('2026-12-05')]
  expect(unpaidTotal(list, new Date(2026, 11, 17, 12))).toBe(180)
})

it('a session is ahead until its hour has ended', () => {
  const s = (date: string, time?: string) => ({ ...newSession(1), date, time })
  const at = new Date(2026, 11, 17, 16, 30)
  expect(isUpcoming(s('2026-12-18'), at)).toBe(true)
  expect(isUpcoming(s('2026-12-17', '16:00'), at)).toBe(true)
  expect(isUpcoming(s('2026-12-17', '15:00'), at)).toBe(false)
  expect(isUpcoming(s('2026-12-17'), at)).toBe(false)
  expect(isUpcoming(s('2026-12-16', '23:00'), at)).toBe(false)
})
