import { describe, expect, it } from 'vitest'
import { carried, equationText, layoutEquation, moveAcross, parseEquation, partAt, type Part, splitAt, splitFraction, factorAt, factorOut, type Factor, type Term } from './equation'

const eq = (s: string) => parseEquation(s)!
const P = (side: 'l' | 'r', kind: Part['kind'], i: number, j = 0): Part => ({ side, kind, i, j })
const moved = (s: string, part: Part) => {
  const r = moveAcross(eq(s), part)
  if (typeof r === 'string') throw new Error(r)
  return equationText(r)
}

describe('equations whose terms go across the equals sign', () => {
  it('reads equations and writes them back', () => {
    for (const s of ['7x + 3 = 0', '5x = 9', '2x − 4 = 3x + 1', 'x/2 = 3', '−x = 5', '0,5x + 1,25 = 3', 'x² − 4 = 0',
      '3(x + 1) = 2x', '(x + 1)(x − 1) = x² + 2x', '−(x − 2) = 5', '(x + 3)/4 = x/2', 'x/2 + 1/3 = (2x − 1)/6', '3/(x + 1) = 2', '2³ = x'])
      expect(equationText(eq(s)), s).toBe(s)
    expect(equationText(eq('7*x+3=0'))).toBe('7x + 3 = 0')
    expect(equationText(eq('x^2 + y^10 = 2*3'))).toBe('x² + y¹⁰ = 2·3')
    expect(equationText(eq('(5-3)/7 = x'))).toBe('(5 − 3)/7 = x')
    expect(equationText(eq('x = 9 / 5'))).toBe('x = 9/5')
    expect(equationText(eq('x/(2x) = 1'))).toBe('x/(2x) = 1')
    for (const bad of ['7x +', '= 4', 'x = = 2', '3 + = 2', 'x = 5)', '(x + 1 = 2', 'x^ = 2', 'x2 = 4'])
      expect(parseEquation(bad), bad).toBeNull()
  })

  it('a term changes its sign on the other side', () => {
    expect(moved('7x + 3 = 0', P('l', 'term', 1))).toBe('7x = −3')
    expect(moved('7x + 3 = 5', P('l', 'term', 1))).toBe('7x = 5 − 3')
    expect(moved('2x − 4 = 3x + 1', P('r', 'term', 0))).toBe('2x − 4 − 3x = 1')
    expect(moved('x = 4', P('l', 'term', 0))).toBe('0 = 4 − x')
    expect(moved('x² + 3(x − 1) = 5', P('l', 'term', 1))).toBe('x² = 5 − 3(x − 1)')
    // fractions on both sides
    expect(moved('x/2 + 1/3 = x/4', P('r', 'term', 0))).toBe('x/2 + 1/3 − x/4 = 0')
    // after a division, the whole fraction is a term
    expect(moved('x = (5 − 3)/7', P('r', 'term', 0))).toBe('x − (5 − 3)/7 = 0')
  })

  it('a number multiplying the unknown divides the other side, a denominator multiplies it', () => {
    expect(moved('5x = 9', P('l', 'fac', 0, 0))).toBe('x = 9/5')
    expect(moved('−5x = 9', P('l', 'fac', 0, 0))).toBe('x = 9/(−5)')
    expect(moved('−x = 9', P('l', 'fac', 0, -1))).toBe('x = −9')
    expect(moved('−x² = 2 − √19', P('l', 'fac', 0, -1))).toBe('x² = −(2 − √19)')
    expect(moved('−(x − 2) = 5', P('l', 'fac', 0, -1))).toBe('x − 2 = −5')
    expect(moved('7x = 5 − 3', P('l', 'fac', 0, 0))).toBe('x = (5 − 3)/7')
    expect(moved('3(x + 1) = 6', P('l', 'fac', 0, 0))).toBe('x + 1 = 6/3')
    expect(moved('2x² = 18', P('l', 'fac', 0, 0))).toBe('x² = 18/2')
    expect(moved('5x = 9/4', P('l', 'fac', 0, 0))).toBe('x = 9/(4·5)')
    expect(moved('x/2 = 3', P('l', 'den', 0, 0))).toBe('x = 3·2')
    expect(moved('x/2 = 3/4', P('l', 'den', 0, 0))).toBe('x = 3·2/4')
    expect(moved('(x + 3)/4 = 2x − 1', P('l', 'den', 0, 0))).toBe('x + 3 = (2x − 1)·4')
    expect(moved('3/(x + 1) = 2', P('l', 'den', 0, 0))).toBe('3 = 2(x + 1)')
    // with more terms on the side, a number takes its whole term
    expect(moved('7x + 3 = 0', P('l', 'fac', 0, 0))).toBe('3 = −7x')
    // a lone number goes across as a term
    expect(moved('6 = 3x', P('l', 'fac', 0, 0))).toBe('0 = 3x − 6')
  })

  it('reads square roots, written in several ways', () => {
    for (const s of ['√2x = 4', 'x√3 = 6', '√(x + 1) = 3', '2√x − 1 = 5', 'x/√2 = 1'])
      expect(equationText(eq(s)), s).toBe(s)
    for (const [typed, shown] of [['rad(2)x = 4', '√2x = 4'], ['sqrt(x+1) = 3', '√(x + 1) = 3'], ['x^(1/2) = 3', '√x = 3'],
      ['x^0.5 = 3', '√x = 3'], ['x^0,5 = 3', '√x = 3'], ['(x+1)^(1/2) = 2', '√(x + 1) = 2'], ['2^0.5x = 4', '√2x = 4']])
      expect(equationText(eq(typed)), typed).toBe(shown)
    // a root of numbers divides the other side like a number; a root with the unknown in it does not
    expect(moved('√2x = 4', P('l', 'fac', 0, 0))).toBe('x = 4/√2')
    expect(moved('x/√2 = 1', P('l', 'den', 0, 0))).toBe('x = 1√2')
    expect(moved('2√x = 6', P('l', 'fac', 0, 0))).toBe('√x = 6/2')
    expect(moved('2√x = 6', P('l', 'fac', 0, 1))).toBe('0 = 6 − 2√x')
    expect(carried(eq('√2x = 4'), P('l', 'fac', 0, 0), true)).toBe(': √2')
  })

  it('the exponent of a power alone on its side puts the other side under a root', () => {
    expect(moved('x² = 9', P('l', 'exp', 0, 0))).toBe('x = ±√9')
    expect(moved('x³ = 8', P('l', 'exp', 0, 0))).toBe('x = ³√8')
    expect(moved('x⁴ = 16', P('l', 'exp', 0, 0))).toBe('x = ±⁴√16')
    expect(moved('(x + 1)² = 5', P('l', 'exp', 0, 0))).toBe('x + 1 = ±√5')
    expect(moved('x² = 2y + 1', P('l', 'exp', 0, 0))).toBe('x = ±√(2y + 1)')
    expect(moved('x² = 9/4', P('l', 'exp', 0, 0))).toBe('x = ±√(9/4)')
    expect(moved('25 = (x − 3)²', P('r', 'exp', 0, 0))).toBe('±√25 = x − 3')
    // not alone, or with a sign or a number before it: the whole term goes
    expect(moved('2x² = 8', P('l', 'exp', 0, 0))).toBe('0 = 8 − 2x²')
    expect(moved('x² − 4 = 0', P('l', 'exp', 0, 0))).toBe('−4 = −x²')
    expect(carried(eq('x² = 9'), P('l', 'exp', 0, 0), false)).toBe('²')
    expect(carried(eq('x² = 9'), P('l', 'exp', 0, 0), true)).toBe('±√')
    expect(carried(eq('x³ = 8'), P('l', 'exp', 0, 0), true)).toBe('³√')
    // what comes out is read back, and a ± term keeps its sign when it moves again
    for (const s of ['x = ±√9', 'x = ³√8', 'x = ±⁴√16', 'x = 1 ± √5'])
      expect(equationText(eq(s)), s).toBe(s)
    expect(equationText(eq('x = ∛8'))).toBe('x = ³√8')
    expect(moved('±√25 = x − 3', P('r', 'term', 1))).toBe('±√25 + 3 = x')
  })

  it('finds the exponent drawn, before what it raises', () => {
    const measure = (t: string) => t.length * 10
    const l = layoutEquation(eq('x² = 9'), 20, measure)
    const two = l.pieces.find((p) => p.kind === 'text' && p.text === '2')!
    if (two.kind === 'text') expect(partAt(l, 20, two.x + 1, two.y - 4)?.part).toEqual(P('l', 'exp', 0, 0))
    const r = layoutEquation(eq('x = ³√8'), 20, measure)
    expect(r.pieces.some((p) => p.kind === 'text' && p.small && p.text === '3')).toBe(true)
  })

  it('says why a move cannot be made', () => {
    expect(typeof moveAcross(eq('x⁰ = 1'), P('l', 'exp', 0, 0))).toBe('string')
    expect(typeof moveAcross(eq('x¹ = 1'), P('l', 'exp', 0, 0))).toBe('string')
    expect(typeof moveAcross(eq('0x = 4'), P('l', 'fac', 0, 0))).toBe('string')
    expect(typeof moveAcross(eq('1x = 4'), P('l', 'fac', 0, 0))).toBe('string')
  })

  it('shows what is carried, with the opposite operation over the equals sign', () => {
    expect(carried(eq('7x + 3 = 0'), P('l', 'term', 1), false)).toBe('+3')
    expect(carried(eq('7x + 3 = 0'), P('l', 'term', 1), true)).toBe('−3')
    expect(carried(eq('5x = 9'), P('l', 'fac', 0, 0), true)).toBe(': 5')
    expect(carried(eq('−5x = 9'), P('l', 'fac', 0, 0), true)).toBe(': (−5)')
    expect(carried(eq('−x² = 1 − x'), P('l', 'fac', 0, -1), true)).toBe('· (−1)')
    expect(carried(eq('x/2 = 3'), P('l', 'den', 0, 0), true)).toBe('· 2')
  })

  it('lays out fractions and exponents, and finds the parts drawn', () => {
    const measure = (t: string) => t.length * 10
    const l = layoutEquation(eq('x = 9/5'), 20, measure)
    const text = (s: string) => l.pieces.find((p) => p.kind === 'text' && p.text === s)!
    const bar = l.pieces.find((p) => p.kind === 'bar')!
    const nine = text('9'), five = text('5')
    expect(bar.kind === 'bar' && nine.kind === 'text' && five.kind === 'text' && nine.y < bar.y && bar.y < five.y).toBe(true)
    expect(l.eqX).toBeGreaterThan(0)
    expect(l.eqX).toBeLessThan(l.w)
    if (five.kind === 'text') expect(partAt(l, 20, five.x + 2, five.y - 5)?.part).toEqual(P('r', 'den', 0, 0))
    const sq = layoutEquation(eq('x² = 4'), 20, measure)
    const two = sq.pieces.find((p) => p.kind === 'text' && p.text === '2')!, x = sq.pieces.find((p) => p.kind === 'text' && p.text === 'x')!
    expect(two.kind === 'text' && x.kind === 'text' && two.small && two.y < x.y).toBe(true)
    // no brackets around a bracket alone over a fraction bar
    const fr = layoutEquation(eq('(x + 3)/4 = 1'), 20, measure)
    expect(fr.pieces.some((p) => p.kind === 'text' && p.text === '(')).toBe(false)
  })
})


describe('roots typed with letters', () => {
  it.each([
    ['y = x^2*rad2', 'y = x²·√2'],
    ['y = x^2*sqrt2', 'y = x²·√2'],
    ['y = x^2*∛8', 'y = x²·³√8'],
  ])('keeps the exponent when reopening %s', (input, expected) => {
    const original = eq(input)
    const saved = equationText(original)
    expect(saved).toBe(expected)
    const reopened = eq(saved)
    expect(reopened).toEqual(original)
    const layout = layoutEquation(reopened, 20, (text) => text.length * 10)
    expect(layout.pieces).toContainEqual(expect.objectContaining({ kind: 'text', text: '·' }))
  })

  it('reads rad2 and sqrt2 without a bracket, as √2', () => {
    expect(equationText(parseEquation('(x+y)/2=3rad2')!)).toBe('(x + y)/2 = 3√2')
    expect(equationText(parseEquation('x=sqrt2')!)).toBe('x = √2')
    expect(equationText(parseEquation('x+y=2sqrt(3)')!)).toBe('x + y = 2√3')
  })
})

describe('an expression without an equals sign', () => {
  it('is read and written back, and laid out with nothing to drag', () => {
    const e = parseEquation('sqrt6')!
    expect(equationText(e)).toBe('√6')
    expect(equationText(parseEquation('2x+3rad5')!)).toBe('2x + 3√5')
    const l = layoutEquation(e, 20, (t) => t.length * 10)
    expect(l.w).toBeGreaterThan(0)
    expect(partAt(l, 20, l.w - 2, l.h * 0.7)).toBeNull()
    expect(parseEquation('x=1=2')).toBeNull()
  })
})

describe('splitting a fraction', () => {
  const split = (text: string, i = 0, side: 'l' | 'r' = 'l') => {
    const e = splitFraction(parseEquation(text)!, { side, kind: 'term', i, j: 0 })
    return e && equationText(e)
  }
  it('writes a sum over a bar as fractions with the same denominator', () => {
    expect(split('(x + 3)/4 = 5')).toBe('x/4 + 3/4 = 5')
    expect(split('(2x − 6 + y)/2 = 5')).toBe('2x/2 − 6/2 + y/2 = 5')
    expect(split('7 = (x + 1)/3', 0, 'r')).toBe('7 = x/3 + 1/3')
    expect(split('2 − (x − 3)/4 = 0', 1)).toBe('2 − x/4 + 3/4 = 0')
  })
  it('leaves what is not a sum over a bar', () => {
    expect(split('3x/4 = 5')).toBeNull()
    expect(split('2(x + 1)/4 = 5')).toBeNull()
    expect(split('(x + 1) + 2 = 5')).toBeNull()
  })
  it('is asked for by dragging from over the bar to under it', () => {
    const e = parseEquation('(x + 3)/4 = 5')!, size = 20
    const l = layoutEquation(e, size, (t) => t.length * 10)
    const bar = l.pieces.find((p) => p.kind === 'bar')!
    if (bar.kind !== 'bar') throw new Error('no bar')
    const mid = (bar.x1 + bar.x2) / 2
    expect(splitAt(e, l, size, [mid, bar.y - 12], [mid, bar.y + 14])).toMatchObject({ side: 'l', i: 0 })
    expect(splitAt(e, l, size, [mid, bar.y - 12], [mid, bar.y - 10])).toBeNull()
    expect(splitAt(e, l, size, [mid, bar.y + 12], [mid, bar.y + 14])).toBeNull()
    expect(splitAt(e, l, size, [mid, bar.y - 12], [l.w, bar.y + 14])).toBeNull()
  })
})

describe('taking a common factor out', () => {
  const take = (text: string, path: number[] = [], side: 'l' | 'r' = 'l') => {
    const e = factorOut(parseEquation(text)!, { side, path })
    return e && equationText(e)
  }
  it('takes out numbers, letters and brackets', () => {
    expect(take('x² + x = 0')).toBe('x(x + 1) = 0')
    expect(take('(x² + x)', [0, 0])).toBe('x(x + 1)')
    expect(take('(4xy + 2y)', [0, 0])).toBe('2y(2x + 1)')
    expect(take('(8x + 4)', [0, 0])).toBe('4(2x + 1)')
    expect(take('7 = 6x³ − 9x²', [], 'r')).toBe('7 = 3x²(2x − 3)')
    expect(take('−4x − 8 = 0')).toBe('−4(x + 2) = 0')
    expect(take('x(x + 1) + 2(x + 1) = 0')).toBe('(x + 1)(x + 2) = 0')
    expect(take('3(8x + 4) = 1', [0, 1])).toBe('3·4(2x + 1) = 1')
    expect(take('(2x + 4)/6 = 1', [0, 0])).toBe('2(x + 2)/6 = 1')
  })
  it('says nothing is common when it is so', () => {
    expect(take('x + 1 = 0')).toBeNull()
  })
  it('is asked for by dragging in front of the sum', () => {
    const size = 20, measure = (t: string) => t.length * 10
    for (const text of ['(8x + 4)', '8x + 4 = 0', '3 = 8x + 4']) {
      const e = parseEquation(text)!, l = layoutEquation(e, size, measure)
      const box = l.sums.find((s) => s.x2 - s.x1 > 30)!
      const y = box.y - 6
      expect(factorAt(e, l, size, [box.x2 - 5, y], [box.x1 - 3, y])).toEqual(box.at)
      expect(factorAt(e, l, size, [box.x2 - 5, y], [box.x1 + 30, y])).toBeNull()
      expect(factorAt(e, l, size, [box.x2 - 5, y], [box.x1 - 3, y + 60])).toBeNull()
    }
  })
})

describe('common factor, any exponents and like terms', () => {
  const take = (text: string) => {
    const e = factorOut(parseEquation(text)!, { side: 'l', path: [] })
    return e && equationText(e)
  }
  it('reads a bracket that ends in an exponent', () => {
    for (const text of ['(x + x²) = 0', '(x + x^2)', '2(x^10 + x^(12))']) expect(parseEquation(text), text).not.toBeNull()
  })
  it('keeps powers of numbers as powers', () => {
    expect(take('2^10 + 2^8 = 0')).toBe('2⁸(2² + 1) = 0')
    expect(take('2^5 + 8 = 0')).toBe('2³(2² + 1) = 0')
    expect(take('3^7 − 3^6 + 3^5')).toBe('3⁵(3² − 3 + 1)')
    expect(take('5^12·2 + 5^11')).toBe('5¹¹(2·5 + 1)')
  })
  it('takes the smallest power of each letter, and works on like terms', () => {
    expect(take('x^15 + x^12')).toBe('x¹²(x³ + 1)')
    expect(take('4x²y³ − 6x³y')).toBe('2x²y(2y² − 3x)')
    expect(take('3x² + 5x²')).toBe('x²(3 + 5)')
    expect(take('x + x')).toBe('x(1 + 1)')
    expect(take('2x + 4x − 6x')).toBe('2x(1 + 2 − 3)')
    expect(take('x/2 + x/4')).toBe('x(1/2 + 1/4)')
  })
  it('never changes the value: random sums, read back from what is written', () => {
    let seed = 7
    const rnd = (n: number) => { seed = (seed * 48271) % 2147483647; return seed % n }
    const value = (terms: Term[], v: Record<string, number>): number => terms.reduce((sum, t) => {
      const product = (fs: Factor[]) => fs.reduce((p, f) => p * (f.kind === 'num' ? Number(f.n.replace(',', '.')) : f.kind === 'var' ? v[f.v] : f.kind === 'group' ? value(f.terms, v) : Math.sqrt(value(f.terms, v))) ** Number(f.exp ?? 1), 1)
      return sum + (t.neg ? -1 : 1) * product(t.factors) / (t.den ? product(t.den) : 1)
    }, 0)
    const power = (s: string) => (rnd(3) ? s : s + '^' + (2 + rnd(9)))
    const term = () => {
      const parts = [rnd(2) ? String(1 + rnd(24)) : rnd(2) ? [2, 3, 5][rnd(3)] + '^' + (1 + rnd(9)) : '']
      for (const l of ['x', 'y', '(x + 1)']) if (!rnd(3)) parts.push(power(l))
      const top = parts.filter(Boolean).join('·') || String(1 + rnd(9))
      return rnd(6) ? top : top + '/' + (2 + rnd(7))
    }
    let factored = 0
    for (let k = 0; k < 6000; k++) {
      let text = (rnd(4) ? '' : '−') + term()
      for (let i = rnd(3); i >= 0; i--) text += (rnd(2) ? ' + ' : ' − ') + term()
      const before = parseEquation(text)!
      const after = factorOut(before, { side: 'l', path: [] })
      if (!after) continue
      factored++
      const written = parseEquation(equationText(after))!
      expect(written, text + " -> " + equationText(after)).not.toBeNull()
      for (const v of [{ x: 1.3, y: 0.7 }, { x: -0.6, y: 1.9 }]) {
        const want = value(before.l, v), got = value(written.l, v)
        expect(Math.abs(got - want) <= 1e-9 * Math.max(1, Math.abs(want), 1e4), text + ' -> ' + equationText(after)).toBe(true)
      }
    }
    expect(factored).toBeGreaterThan(1000)
  })
})
