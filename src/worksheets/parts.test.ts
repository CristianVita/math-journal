import { describe, expect, it } from 'vitest'
import { splitParts } from './parts'

describe('sub-points one under the other', () => {
  it('splits a list written on one line', () => {
    expect(splitParts('Calculați: a) $1 + 2$; b) $3 - 1$.')).toBe('Calculați:\n\na) $1 + 2$;\n\nb) $3 - 1$.')
  })
  it('moves a question for the whole list off a short last item', () => {
    expect(splitParts('Scrieți: a) *caiet*; b) *creion*. Câte elemente are fiecare mulțime?')).toBe('Scrieți:\n\na) *caiet*;\n\nb) *creion*.\n\nCâte elemente are fiecare mulțime?')
  })
  it('leaves mentions, formulas and lists already on their own lines alone', () => {
    for (const t of ['Comparați rezultatele de la a) și b).', 'Aflați $f(a) + f(b)$ și $g(a) b) $.', 'Calculați:\n\na) $1$;\n\nb) $2$.', 'Doar a) un punct.'])
      expect(splitParts(t)).toBe(t)
  })
})
