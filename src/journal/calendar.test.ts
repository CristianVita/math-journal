import { expect, it } from 'vitest'
import { calendarUrl } from './calendar'

it('fills in the name, the hour and the length', () => {
  expect(calendarUrl('Ana & Ion', { date: '2026-12-24', time: '09:00', durationMin: 90 }))
    .toBe('https://calendar.google.com/calendar/render?action=TEMPLATE&text=Medita%C8%9Bie%3A%20Ana%20%26%20Ion&dates=20261224T090000/20261224T103000')
})

it('passes midnight and the end of the year; without an hour, the whole day', () => {
  expect(calendarUrl('A', { date: '2026-12-31', time: '23:30', durationMin: 60 })).toContain('dates=20261231T233000/20270101T003000')
  expect(calendarUrl('A', { date: '2026-12-31', durationMin: 60 })).toContain('dates=20261231/20270101')
})
