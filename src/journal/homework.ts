// How the homework given at a session turned out, ticked at the next one (asked for on 26 December 2026)
import type { Session } from '../db'

export type HomeworkState = 'done' | 'partial' | 'none'
export const HOMEWORK_STATES: [HomeworkState, string][] = [['done', 'Făcută'], ['partial', 'Parțial'], ['none', 'Nefăcută']]

/** Nothing when the homework has not been looked at. */
export const homeworkState = (s: Session): HomeworkState | undefined => (s.homeworkDone ? 'done' : s.homeworkState)

export const homeworkPatch = (state: HomeworkState | undefined): Pick<Session, 'homeworkDone' | 'homeworkState'> =>
  ({ homeworkDone: state === 'done', homeworkState: state === 'done' ? undefined : state })

export const HOMEWORK_SAID: Record<HomeworkState, string> = { done: 'făcută', partial: 'făcută parțial', none: 'nefăcută' }

const when = (s: Session) => `${s.date} ${s.time ?? ''}`

/** The last session before this one that left something to do at home. */
export const previousHomework = (sessions: Session[], current: Session): Session | undefined =>
  sessions
    .filter((s) => s !== current && (s.id === undefined || s.id !== current.id) && s.studentId === current.studentId && s.homework.trim()
      && (when(s) < when(current) || (when(s) === when(current) && s.createdAt < current.createdAt)))
    .sort((a, b) => when(b).localeCompare(when(a)) || b.createdAt - a.createdAt)[0]
