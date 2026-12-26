import { expect, it } from 'vitest'
import type { Session } from '../db'
import { homeworkPatch, homeworkState, previousHomework } from './homework'

const s = (id: number, date: string, homework = '', more: Partial<Session> = {}) =>
  ({ id, studentId: 1, date, homework, homeworkDone: false, createdAt: id, ...more }) as Session

it('finds the last earlier session with homework, of the same student', () => {
  const all = [s(1, '2026-12-01', 'ex. 1'), s(2, '2026-12-08', 'ex. 2'), s(3, '2026-12-10'), s(4, '2026-12-12', 'alt elev', { studentId: 2 }), s(5, '2026-12-20', 'ex. 5')]
  expect(previousHomework(all, s(6, '2026-12-15'))?.id).toBe(2)
  expect(previousHomework(all, s(6, '2026-12-01'))?.id).toBe(1)
  expect(previousHomework(all, all[0])).toBeUndefined()
})

it('keeps one of three answers, or none', () => {
  for (const state of ['done', 'partial', 'none', undefined] as const) {
    expect(homeworkState({ ...s(1, '2026-12-01', 'x'), ...homeworkPatch(state) })).toBe(state)
  }
})
