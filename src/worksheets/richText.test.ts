import { describe, expect, it } from 'vitest'
import { fromPieces, toPieces } from './richText'

describe('an exercise as text and formulas, for the visual editor', () => {
  const samples = [
    'Fie $ABCD$ un trapez isoscel, $AB \\parallel CD$, $AB = 6$ cm.\na) Calculați înălțimea.\nb) Aflați aria $\\triangle AOB$.',
    'Calculați:\n$$\\frac{1}{2} + \\sqrt{3}$$\nși scrieți rezultatul.',
    'Fără formule, doar text.',
    '$x^2 = 49$',
    'Un preț de 25 lei (5\\$ în dolari) crește.',
  ]
  it('comes back unchanged when nothing is edited', () => {
    for (const s of samples) expect(fromPieces(toPieces(s))).toBe(s)
  })
  it('tells the formulas from the text', () => {
    const p = toPieces('Rezolvați $x^2 = 49$ în:\n$$\\mathbb{Z}$$')
    expect(p.map((x) => x.kind)).toEqual(['text', 'math', 'text', 'math'])
    expect(p[3]).toEqual({ kind: 'math', tex: '\\mathbb{Z}', display: true })
  })
  it('keeps two formulas side by side apart (not a $$…$$ formula)', () => {
    const t = fromPieces([{ kind: 'math', tex: 'm(\\measuredangle X) = 95^\\circ', display: false }, { kind: 'math', tex: '\\triangle DEX', display: false }])
    expect(t).toBe('$m(\\measuredangle X) = 95^\\circ$ $\\triangle DEX$')
    expect(toPieces(t).filter((p) => p.kind === 'math')).toHaveLength(2)
  })
  it('drops a formula left empty', () => {
    expect(fromPieces([{ kind: 'text', text: 'a ' }, { kind: 'math', tex: ' ', display: false }, { kind: 'text', text: 'b' }])).toBe('a b')
  })
})
