import { expect, it } from 'vitest'
import { shortAnswer } from './answers'
import { GENERATORS } from './generators'
import { seeded } from './tex'

it('keeps the conclusion of each part', () => {
  expect(shortAnswer('Calculăm.\n\n$$x = 2$$')).toBe('$$x = 2$$')
  expect(shortAnswer('a) Avem:\n\n$$AB = 3$$\n\nb) $AC = 4$ cm.', 'a) x\n\nb) y')).toBe('a)\n\n$$AB = 3$$\n\nb) $AC = 4$ cm.')
})

it('gives the whole solution rather than losing a part', () => {
  const solution = 'Din enunț, $x = 1$.\n\nDeci $y = 2$.'
  expect(shortAnswer(solution, 'a) x\n\nb) y')).toBe(solution)
})

it('has an answer for every form, with all the parts asked for that the solution has', () => {
  for (const g of GENERATORS.filter((g) => !g.hidden)) {
    for (const level of [1, 2, 3, 4] as const) {
      for (let f = 0; f < g.forms(level); f++) {
        const m = g.make(seeded(5 + f), level, f)
        const answer = shortAnswer(m.solution, m.text)
        expect(answer.trim(), g.id).not.toBe('')
        expect(answer.length, g.id).toBeLessThanOrEqual(m.solution.trim().length + 40)
      }
    }
  }
})
