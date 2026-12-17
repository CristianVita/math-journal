// The session as a new event of Google Calendar, filled in; the user presses "Salvează" there. No account is linked
// to the app, and only the name, the day, the hour and the length leave it.
import { localDate, type Session } from '../db'

export function calendarUrl(name: string, s: Pick<Session, 'date' | 'time' | 'durationMin'>): string {
  const day = (d: Date) => localDate(d).replace(/-/g, '')
  const stamp = (d: Date) => `${day(d)}T${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}00`
  const start = new Date(`${s.date}T${s.time || '00:00'}:00`)
  const end = new Date(start)
  // without an hour it is an event of the whole day, which ends on the next one
  if (s.time) end.setMinutes(end.getMinutes() + s.durationMin)
  else end.setDate(end.getDate() + 1)
  const dates = s.time ? `${stamp(start)}/${stamp(end)}` : `${day(start)}/${day(end)}`
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Meditație: ${name}`)}&dates=${dates}`
}
