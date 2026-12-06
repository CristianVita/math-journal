// Grade VII algebra after the workbook "cu puișorul", photographed by the user on 6 December 2026
// (`clasa7\Culegerea cu puisorul\Algebra\2 Multimea numerelor reale (p. 14-38)`): lesson 2.5, taking factors out of a
// square root and putting them in (pp. 23–24). Levels by the stars of the book (* = 1, ** = 2); the page has no ***, so
// the hardest ** exercises (ex. 2, the roots of products of roots; ex. 3, the literal roots) go to level 3. One new kind,
// `vii-factor-root`. Left out: ex. 5–7 (comparing and ordering by putting the factors in), the same as `compareReals`
// and `orderReals` of lesson 2.4; ex. 8 c), f), g) (one-off fractions under the root). Each form names its exercise.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { gcd, int, pick, rootParts, shuffle, type Rng } from './tex'
import { q, qAdd, qDec, qMul, qSub, qTex, qVal, type Q } from './ratUtil'

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const show = (t: string) => `$$${t}$$`
const L = 'abcdefghij'
const items = (xs: string[]) => xs.map((t, i) => `${L[i]}) $${t}$`).join('; ')
const isqrt = (n: number) => Math.floor(Math.sqrt(n) + 1e-9)
const isSquare = (n: number) => n >= 0 && isqrt(n) ** 2 === n
const close = (a: number, b: number) => Math.abs(a - b) < 1e-9
const SF = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15]
/** k√m in LaTeX, k = 1 left out, m = 1 an integer */
const kr = (k: number, m: number) => (m === 1 ? String(k) : `${k === 1 ? '' : k}\\sqrt{${m}}`)
const finite = (a: Q) => {
  let d = q(a[0], a[1])[1]
  while (d % 2 === 0) d /= 2
  while (d % 5 === 0) d /= 5
  return d === 1
}
const dec = (n: number, places: number) => qDec(q(n, 10 ** places))

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 23, ex. 1 */
export function extractFactors(rng: Rng): Made {
  const ns: number[] = []
  while (ns.length < 8) {
    const k = int(rng, 2, 12), m = pick(rng, SF), n = k * k * m
    if (n > 600 || ns.includes(n)) continue
    ns.push(n)
  }
  const why = (n: number) => {
    const [k, m] = rootParts(n)
    return `$\\sqrt{${n}} = \\sqrt{${k * k} \\cdot ${m}} = ${kr(k, m)}$`
  }
  return {
    text: `Scoateți factorii de sub radical: $${ns.map((n) => `\\sqrt{${n}}`).join('; \\ ')}$.`,
    solution: lines('Scriem numărul ca produs dintre cel mai mare pătrat perfect care îl divide și un număr fără factori pătrați: $\\sqrt{a^2 b} = a\\sqrt{b}$.', ns.map(why).join('; ') + '.'),
    verify: () => ns.every((n) => { const [k, m] = rootParts(n); return k > 1 && m > 1 && close(Math.sqrt(n), k * Math.sqrt(m)) }),
  }
}

/** p. 23, the basic notions: a√b = √(a²b) */
export function insertFactors(rng: Rng): Made {
  const its: { k: number; m: number; s: number }[] = []
  while (its.length < 6) {
    const k = int(rng, 2, 12), m = pick(rng, [...SF, 1]), s = pick(rng, [1, 1, -1])
    if (k * k * m > 700 || its.some((x) => x.k === k && x.m === m)) continue
    its.push({ k, m, s })
  }
  const t = (x: (typeof its)[0]) => `${x.s < 0 ? '-' : ''}${kr(x.k, x.m)}`
  return {
    text: `Introduceți factorii sub radical: ${items(its.map(t))}.`,
    solution: lines(
      'Pentru $a > 0$: $a = \\sqrt{a^2}$ și $a\\sqrt{b} = \\sqrt{a^2 b}$; semnul minus rămâne în fața radicalului.',
      ...its.map((x, i) => `${L[i]}) $${t(x)} = ${x.s < 0 ? '-' : ''}\\sqrt{${x.k}^2${x.m > 1 ? ` \\cdot ${x.m}` : ''}} = ${x.s < 0 ? '-' : ''}\\sqrt{${x.k * x.k * x.m}}$`),
    ),
    verify: () => its.every((x) => close(x.s * x.k * Math.sqrt(x.m), x.s * Math.sqrt(x.k * x.k * x.m))),
  }
}

/** p. 24, ex. 11 a)–f) */
export function squareProducts(rng: Rng): Made {
  type It = { t: string; s: string; v: Q }
  const tenths = (lo: number, hi: number) => { for (;;) { const t = int(rng, lo, hi); if (t % 10) return t } }
  const ints = (): It => {
    const a = int(rng, 2, 15), b = int(rng, 2, 20)
    return { t: `\\sqrt{${a * a} \\cdot ${b * b}}`, s: `\\sqrt{${a * a}} \\cdot \\sqrt{${b * b}} = ${a} \\cdot ${b} = ${a * b}`, v: q(a * b) }
  }
  const mixed = (): It => {
    const a = int(rng, 2, 12), t = tenths(11, 25), d = q(t, 10), v = qMul(q(a), d)
    return { t: `\\sqrt{${a * a} \\cdot ${dec(t * t, 2)}}`, s: `\\sqrt{${a * a}} \\cdot \\sqrt{${dec(t * t, 2)}} = ${a} \\cdot ${qDec(d)} = ${qDec(v)}`, v }
  }
  const decs = (): It => {
    const t = tenths(11, 19), u = int(rng, 2, 9), v = qMul(q(t, 10), q(u, 10))
    return { t: `\\sqrt{${dec(t * t, 2)} \\cdot ${dec(u * u, 2)}}`, s: `\\sqrt{${dec(t * t, 2)}} \\cdot \\sqrt{${dec(u * u, 2)}} = ${dec(t, 1)} \\cdot ${dec(u, 1)} = ${qDec(v)}`, v }
  }
  const its = shuffle(rng, [ints(), ints(), mixed(), decs()])
  return {
    text: `Calculați: ${items(its.map((x) => x.t))}.`,
    solution: lines('Folosim $\\sqrt{a \\cdot b} = \\sqrt{a} \\cdot \\sqrt{b}$:', ...its.map((x, i) => `${L[i]}) $${x.t} = ${x.s}$`)),
    verify: () => its.every((x) => {
      const inside = x.t.slice(6, -1).replace(/\{,\}/g, '.').split(' \\cdot ').map(Number)
      return close(Math.sqrt(inside[0] * inside[1]), qVal(x.v)) && x.s.endsWith(qDec(x.v))
    }),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

type It = { t: string; s: string; v: Q; n: number }
const PROD: ((rng: Rng) => It)[] = [
  (rng) => {
    const m = pick(rng, SF), s = int(rng, 1, 3), t = s + int(rng, 1, 2)
    return { t: `\\sqrt{${m * s * s}} \\cdot \\sqrt{${m * t * t}}`, s: `\\sqrt{${m * s * s * m * t * t}} = ${m * s * t}`, v: q(m * s * t), n: Math.sqrt(m * s * s) * Math.sqrt(m * t * t) }
  },
  (rng) => {
    const k = int(rng, 2, 5), m = pick(rng, SF), t = int(rng, 2, 3)
    return { t: `${k}\\sqrt{${m}} \\cdot \\sqrt{${m * t * t}}`, s: `${k}\\sqrt{${m * m * t * t}} = ${k} \\cdot ${m * t} = ${k * m * t}`, v: q(k * m * t), n: k * Math.sqrt(m) * Math.sqrt(m * t * t) }
  },
  (rng) => {
    const [m1, m2] = shuffle(rng, [...SF]).slice(0, 2), t1 = int(rng, 2, 3), t2 = int(rng, 2, 3), v = m1 * t1 - m2 * t2
    return { t: `\\sqrt{${m1}} \\cdot \\sqrt{${m1 * t1 * t1}} - \\sqrt{${m2}} \\cdot \\sqrt{${m2 * t2 * t2}}`, s: `\\sqrt{${m1 * m1 * t1 * t1}} - \\sqrt{${m2 * m2 * t2 * t2}} = ${m1 * t1} - ${m2 * t2} = ${v}`, v: q(v), n: Math.sqrt(m1) * Math.sqrt(m1 * t1 * t1) - Math.sqrt(m2) * Math.sqrt(m2 * t2 * t2) }
  },
  (rng) => {
    const b = pick(rng, SF), s = int(rng, 2, 6)
    return { t: `\\sqrt{${b * s * s}} : \\sqrt{${b}}`, s: `\\sqrt{${b * s * s} : ${b}} = \\sqrt{${s * s}} = ${s}`, v: q(s), n: Math.sqrt(b * s * s) / Math.sqrt(b) }
  },
  (rng) => {
    const b = pick(rng, SF), s = int(rng, 2, 5), c = int(rng, 1, 9)
    return { t: `\\frac{\\sqrt{${b * s * s}}}{\\sqrt{${b}}} - ${c}`, s: `\\sqrt{${s * s}} - ${c} = ${s} - ${c} = ${s - c}`, v: q(s - c), n: Math.sqrt(b * s * s) / Math.sqrt(b) - c }
  },
  (rng) => {
    for (;;) {
      const m = pick(rng, SF), r = int(rng, 1, 4), d = int(rng, 2, 5), c = int(rng, 1, 2 * d)
      if (gcd(r, d) !== 1 || r === d) continue
      const v = qSub(q(r, d), q(c, 3 * d))
      return { t: `\\frac{\\sqrt{${m * r * r}}}{\\sqrt{${m * d * d}}} - ${qTex(q(c, 3 * d))}`, s: `\\sqrt{\\frac{${r * r}}{${d * d}}} - ${qTex(q(c, 3 * d))} = ${qTex(q(r, d))} - ${qTex(q(c, 3 * d))} = ${qTex(v)}`, v, n: Math.sqrt(m * r * r) / Math.sqrt(m * d * d) - c / (3 * d) }
    }
  },
]
/** p. 24, ex. 11 g)–r) */
export function rootProducts(rng: Rng): Made {
  const its = shuffle(rng, [...PROD]).slice(0, 4).map((f) => f(rng))
  return {
    text: `Calculați: ${items(its.map((x) => x.t))}.`,
    solution: lines('Folosim $\\sqrt{a} \\cdot \\sqrt{b} = \\sqrt{a \\cdot b}$ și $\\sqrt{a} : \\sqrt{b} = \\sqrt{a : b}$:', ...its.map((x, i) => `${L[i]}) $${x.t} = ${x.s}$`)),
    verify: () => its.every((x) => close(x.n, qVal(x.v))),
  }
}

/** s1·t1 + s2·t2, one of them a root, written as in the book */
type Two = { tex: string; v: number; abs: string; why: string }
function twoTerms(rng: Rng): Two {
  for (;;) {
    let t1: { tex: string; sq: number }, t2: { tex: string; sq: number }
    if (rng() < 0.75) {
      const b = int(rng, 2, 9), c = pick(rng, SF), a = Math.max(1, Math.round(b * Math.sqrt(c)) + int(rng, -2, 2))
      ;[t1, t2] = shuffle(rng, [{ tex: String(a), sq: a * a }, { tex: kr(b, c), sq: b * b * c }])
    } else {
      const [m, n] = shuffle(rng, [...SF]).slice(0, 2), p = int(rng, 2, 9), r = int(rng, 2, 9)
      if (p * p * m === r * r * n || Math.abs(p * p * m - r * r * n) > 60) continue
      t1 = { tex: kr(p, m), sq: p * p * m }
      t2 = { tex: kr(r, n), sq: r * r * n }
    }
    if (t1.sq === t2.sq) continue
    const [s1, s2] = pick(rng, [[1, -1], [1, -1], [-1, 1], [1, 1], [-1, -1]])
    const v = s1 * Math.sqrt(t1.sq) + s2 * Math.sqrt(t2.sq)
    const tex = `${s1 < 0 ? '-' : ''}${t1.tex} ${s2 < 0 ? '-' : '+'} ${t2.tex}`
    const big = t1.sq > t2.sq ? t1 : t2, small = t1.sq > t2.sq ? t2 : t1
    let abs: string, why: string
    if (s1 === s2) {
      abs = `${t1.tex} + ${t2.tex}`
      why = s1 > 0 ? 'numărul este pozitiv' : 'numărul este negativ, deci modulul este opusul lui'
    } else {
      abs = `${big.tex} - ${small.tex}`
      const sq = (t: string) => (/^\d+\\sqrt/.test(t) ? `(${t})^2` : `${t}^2`)
      why = `$${sq(big.tex)} = ${big.sq} > ${small.sq} = ${sq(small.tex)}$, deci $${big.tex} > ${small.tex}$ și numărul este ${v > 0 ? 'pozitiv' : 'negativ'}`
    }
    return { tex, v, abs, why }
  }
}
/** p. 24, ex. 9 */
export function absRadical(rng: Rng): Made {
  const its = Array.from({ length: 4 }, () => twoTerms(rng))
  return {
    text: `Calculați valoarea absolută (modulul): ${items(its.map((x) => `|${x.tex}|`))}.`,
    solution: lines('Comparăm termenii după pătratele lor, ca să aflăm semnul numărului din modul.', ...its.map((x, i) => `${L[i]}) ${x.why}: $|${x.tex}| = ${x.abs}$.`)),
    verify: () => its.every((x) => close(Math.abs(x.v), evalTex(x.abs))),
  }
}
/** p. 24, ex. 10 */
export function sqrtOfSquare(rng: Rng): Made {
  const its = Array.from({ length: 4 }, () => twoTerms(rng))
  return {
    text: `Calculați: ${items(its.map((x) => `\\sqrt{\\left(${x.tex}\\right)^2}`))}.`,
    solution: lines('Folosim $\\sqrt{a^2} = |a|$; semnul lui $a$ îl aflăm comparând termenii după pătratele lor.', ...its.map((x, i) => `${L[i]}) ${x.why}: $\\sqrt{\\left(${x.tex}\\right)^2} = |${x.tex}| = ${x.abs}$.`)),
    verify: () => its.every((x) => close(Math.abs(x.v), evalTex(x.abs))),
  }
}
/** the value of a sum like 2\sqrt{5} - 4 (for verify) */
function evalTex(t: string): number {
  return t.split(/ (?=[+-] )/).reduce((s, part) => {
    const neg = part.startsWith('- ') || part.startsWith('-')
    const body = part.replace(/^[+-] ?/, '')
    const m = body.match(/^(\d*)(?:\\sqrt\{(\d+)\})?$/)!
    const k = m[1] ? Number(m[1]) : 1
    return s + (neg ? -1 : 1) * k * (m[2] ? Math.sqrt(Number(m[2])) : 1)
  }, 0)
}

/** p. 23, ex. 4 */
export function negativePowerRoot(rng: Rng): Made {
  const a = int(rng, 2, 15), b = int(rng, 2, 20)
  let s1 = 0, a1 = 0, b1 = 0
  for (;;) {
    a1 = int(rng, 3, 15); s1 = int(rng, a1 + 1, a1 + 12); b1 = s1 * s1 - a1 * a1
    if (b1 > 0 && b1 !== a1 * a1) break
  }
  let s2 = 0, a2 = 0, b2 = 0
  for (;;) {
    a2 = int(rng, 6, 30); s2 = int(rng, 2, a2 - 1); b2 = a2 * a2 - s2 * s2
    if (b2 % 10 === 0 || rng() < 0.3) break
  }
  const its = [
    { t: `\\sqrt{(${a} + ${b})^{-2}}`, s: `\\sqrt{${a + b}^{-2}} = \\sqrt{\\frac{1}{${a + b}^2}} = \\frac{1}{${a + b}}`, v: 1 / (a + b), n: Math.sqrt((a + b) ** -2) },
    { t: `\\sqrt{(${a1}^2 + ${b1})^{-1}}`, s: `\\sqrt{(${a1 * a1} + ${b1})^{-1}} = \\sqrt{\\frac{1}{${s1 * s1}}} = \\frac{1}{${s1}}`, v: 1 / s1, n: Math.sqrt((a1 ** 2 + b1) ** -1) },
    { t: `\\sqrt{(${a2}^2 - ${b2})^{-1}}`, s: `\\sqrt{(${a2 * a2} - ${b2})^{-1}} = \\sqrt{\\frac{1}{${s2 * s2}}} = \\frac{1}{${s2}}`, v: 1 / s2, n: Math.sqrt((a2 ** 2 - b2) ** -1) },
  ]
  return {
    text: `Calculați: ${items(its.map((x) => x.t))}.`,
    solution: lines('Folosim $x^{-n} = \\frac{1}{x^n}$, apoi extragem radicalul de la numitor.', ...its.map((x, i) => `${L[i]}) $${x.t} = ${x.s}$`)),
    verify: () => its.every((x) => close(x.v, x.n)),
  }
}

/** p. 24, ex. 8 a), b), d), e) */
export function decimalRoots(rng: Rng): Made {
  const r1 = int(rng, 1, 9), A = q(10 * r1 * r1, 100)
  const first = { t: `\\sqrt{${qDec(A)} : 10}`, s: `\\sqrt{${dec(r1 * r1, 2)}} = ${dec(r1, 1)}`, n: Math.sqrt(qVal(A) / 10), v: r1 / 10 }
  let second: typeof first
  for (;;) {
    const r = int(rng, 1, 9), m = pick(rng, [2, 4, 5, 20, 25, 50]), n = pick(rng, [2, 5, 10, 20]), d = qMul(q(r * r * n, 100), q(1, m))
    if (!finite(d) || qDec(d).length > 9 || d[0] === 0) continue
    second = { t: `\\sqrt{${m} \\cdot ${qDec(d)} : ${n}}`, s: `\\sqrt{${dec(r * r, 2)}} = ${dec(r, 1)}`, n: Math.sqrt((m * qVal(d)) / n), v: r / 10 }
    break
  }
  let third: typeof first
  for (;;) {
    const r = int(rng, 3, 9), bh = int(rng, 101, 199), c = int(rng, 2, 3), a = qSub(q(r * r, 10), qMul(q(bh, 100), q(c)))
    if (a[0] <= 0) continue
    third = { t: `\\sqrt{\\frac{${qDec(a)} + ${dec(bh, 2)} \\cdot ${c}}{10}}`, s: `\\sqrt{\\frac{${qDec(q(r * r, 10))}}{10}} = \\sqrt{${dec(r * r, 2)}} = ${dec(r, 1)}`, n: Math.sqrt((qVal(a) + (bh / 100) * c) / 10), v: r / 10 }
    break
  }
  const s = int(rng, 6, 15), k = int(rng, 2, 9), e = int(rng, 3, 9), N = s * s + k
  const fourth = { t: `\\sqrt{${N} + (-${k})^{${e + 1}} : (-${k})^{${e}}}`, s: `\\sqrt{${N} + (-${k})} = \\sqrt{${s * s}} = ${s}`, n: Math.sqrt(N + (-k) ** (e + 1) / (-k) ** e), v: s }
  const its = shuffle(rng, [first, second, third, fourth]).slice(0, 3)
  return {
    text: `Calculați: ${items(its.map((x) => x.t))}.`,
    solution: lines('Efectuăm calculele de sub radical, apoi extragem rădăcina pătrată.', ...its.map((x, i) => `${L[i]}) $${x.t} = ${x.s}$`)),
    verify: () => its.every((x) => close(x.n, x.v)),
  }
}

/** p. 24, ex. 8 h)–l) */
export function fractionRoots(rng: Rng): Made {
  const terms: { t: string; r: Q; c: number; mid: string }[] = []
  while (terms.length < 3) {
    const p = int(rng, 1, 11), d = int(rng, 2, 10), k = pick(rng, [1, 1, 2, 3, 5]), r = q(p, d)
    if (r[1] === 1 || terms.some((x) => x.r[0] === r[0] && x.r[1] === r[1])) continue
    const style = int(rng, 0, 2)
    const t = style === 0 ? `\\frac{${p * p * k}}{${d * d * k}}` : style === 1 ? `\\frac{-${p * p * k}}{-${d * d * k}}` : `\\frac{(-${p})^2}{${d * d}}`
    const c = terms.length === 0 ? 1 : pick(rng, [1, 1, -1, 2, -2])
    terms.push({ t, r, c, mid: qTex(q(r[0] * r[0], r[1] * r[1])) })
  }
  const total = terms.reduce((s, x) => qAdd(s, qMul(q(x.c), x.r)), q(0))
  const coef = (c: number, i: number) => (i === 0 ? '' : c < 0 ? ` - ${c === -1 ? '' : -c}` : ` + ${c === 1 ? '' : c}`)
  const expr = terms.map((x, i) => `${coef(x.c, i)}${i > 0 && Math.abs(x.c) > 1 ? '\\cdot ' : ''}\\sqrt{${x.t}}`).join('')
  const vals = terms.map((x, i) => `${coef(x.c, i)}${i > 0 && Math.abs(x.c) > 1 ? '\\cdot ' : ''}${qTex(x.r)}`).join('')
  return {
    text: `Calculați: $${expr}$.`,
    solution: lines(
      'Simplificăm fiecare fracție de sub radical; numărătorul și numitorul devin pătrate perfecte:',
      terms.map((x) => `$\\sqrt{${x.t}} = \\sqrt{${x.mid}} = ${qTex(x.r)}$`).join('; ') + '.',
      show(`${vals} = ${qTex(total)}`),
    ),
    verify: () => close(terms.reduce((s, x) => {
      const m = x.t.match(/^\\frac\{(?:\(-(\d+)\)\^2|(-?\d+))\}\{(-?\d+)\}$/)!
      const num = m[1] ? Number(m[1]) ** 2 : Number(m[2])
      return s + x.c * Math.sqrt(num / Number(m[3]))
    }, 0), qVal(total)),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 23, ex. 2 a)–c) */
export function nestedRootProduct(rng: Rng): Made {
  let A: { t: string; s: string; v: number; n: number }
  for (;;) {
    const m = pick(rng, [2, 3, 5, 6, 7]), t = int(rng, 2, 3), a = int(rng, 2, 12), b = int(rng, 2, 50), inside = a * b * m * t
    if (!isSquare(inside) || inside > 10000 || isSquare(a)) continue
    A = {
      t: `\\sqrt{${a}\\sqrt{${m}} \\cdot ${b} \\cdot \\sqrt{${m * t * t}}}`,
      s: `\\sqrt{${a} \\cdot ${b} \\cdot \\sqrt{${m} \\cdot ${m * t * t}}} = \\sqrt{${a * b} \\cdot ${m * t}} = \\sqrt{${inside}} = ${isqrt(inside)}`,
      v: isqrt(inside), n: Math.sqrt(a * Math.sqrt(m) * b * Math.sqrt(m * t * t)),
    }
    break
  }
  let B: typeof A
  for (;;) {
    const [m, qq] = shuffle(rng, [2, 3, 5, 7]).slice(0, 2), b = int(rng, 2, 5), u = int(rng, 1, 6), a = b * u, c = int(rng, 2, 130), t = int(rng, 2, 3)
    const inside = u * c * t * qq
    if (!isSquare(inside) || inside > 10000) continue
    B = {
      t: `\\sqrt{${a}\\sqrt{${m * qq}} : \\left(${b}\\sqrt{${m}}\\right) \\cdot ${c}\\sqrt{${qq * t * t}}}`,
      s: `\\sqrt{${kr(u, qq)} \\cdot ${c} \\cdot ${t}\\sqrt{${qq}}} = \\sqrt{${u * c * t} \\cdot ${qq}} = \\sqrt{${inside}} = ${isqrt(inside)}`,
      v: isqrt(inside), n: Math.sqrt(((a * Math.sqrt(m * qq)) / (b * Math.sqrt(m))) * c * Math.sqrt(qq * t * t)),
    }
    break
  }
  const its = [A, B]
  return {
    text: `Calculați: ${items(its.map((x) => x.t))}.`,
    solution: lines('Calculăm întâi sub radicalul mare: produsele și câturile de radicali se fac sub un singur radical, iar $\\sqrt{a} \\cdot \\sqrt{a} = a$.', ...its.map((x, i) => `${L[i]}) $${x.t} = ${x.s}$`)),
    verify: () => its.every((x) => close(x.n, x.v)),
  }
}

const pw = (v: string, h: number) => (h === 0 ? '' : h === 1 ? v : `${v}^{${h}}`)
/** p. 23, ex. 3 */
export function literalRoots(rng: Rng): Made {
  type Lit = { t: string; cond: string; res: string; f: (x: number, y: number) => [number, number]; x: number }
  const mk = (kind: number): Lit => {
    let a = int(rng, 1, 6)
    const m = pick(rng, [1, 1, 2, 3, 5])
    if (a === 1 && m === 1) a = int(rng, 2, 6)
    const N = a * a * m
    if (kind === 0) {
      // x > 0, y > 0: √(N x^e / (d² y^f))
      const e = int(rng, 2, 7), d = pick(rng, [1, 2, 3, 5, 7, 8].filter((z) => gcd(z, a) === 1)), f = pick(rng, [0, 2]), h = Math.floor(e / 2), odd = e % 2
      const top = `${N}x^{${e}}`, bot = `${d * d > 1 ? d * d : ''}${f ? 'y^2' : ''}`
      const rad = `${m > 1 ? m : ''}${odd ? 'x' : ''}`
      const num = `${a > 1 || (!rad && !h) ? a : ''}${pw('x', h)}${rad ? `\\sqrt{${rad}}` : ''}`
      const den = `${d > 1 ? d : ''}${f ? 'y' : ''}`
      return {
        t: bot ? `\\sqrt{\\frac{${top}}{${bot}}}` : `\\sqrt{${top}}`, cond: f ? 'x > 0, \\ y > 0' : 'x > 0', x: 1.7,
        res: den ? `\\frac{${num}}{${den}}` : num,
        f: (x, y) => [Math.sqrt((N * x ** e) / (d * d * (f ? y * y : 1))), (a * x ** h * Math.sqrt(m * (odd ? x : 1))) / (d * (f ? y : 1))],
      }
    }
    if (kind === 1) {
      // x < 0, even power: √(N x^(2h)) = a|x^h|√m
      const h = pick(rng, [1, 3, 5]), neg = h % 2 === 1
      return {
        t: `\\sqrt{${N}x^{${2 * h}}}`, cond: 'x < 0', x: -1.7,
        res: `${neg ? '-' : ''}${a > 1 || m === 1 ? a : ''}${pw('x', h)}${m > 1 ? `\\sqrt{${m}}` : ''}`,
        f: (x) => [Math.sqrt(N * x ** (2 * h)), (neg ? -1 : 1) * a * x ** h * Math.sqrt(m)],
      }
    }
    // x < 0, odd power under a minus: √(−N x^(2h+1) / d²) = a|x^h|√(−m x) / d
    const h = int(rng, 1, 3), d = pick(rng, [1, 3, 5, 7].filter((z) => gcd(z, a) === 1)), neg = h % 2 === 1
    const num = `${neg ? '-' : ''}${a > 1 ? a : ''}${pw('x', h)}\\sqrt{-${m > 1 ? m : ''}x}`
    return {
      t: d > 1 ? `\\sqrt{\\frac{-${N}x^{${2 * h + 1}}}{${d * d}}}` : `\\sqrt{-${N}x^{${2 * h + 1}}}`, cond: 'x < 0', x: -1.7,
      res: d > 1 ? (neg ? `-\\frac{${num.slice(1)}}{${d}}` : `\\frac{${num}}{${d}}`) : num,
      f: (x) => [Math.sqrt((-N * x ** (2 * h + 1)) / (d * d)), ((neg ? -1 : 1) * a * x ** h * Math.sqrt(-m * x)) / d],
    }
  }
  const its = [mk(0), mk(0), mk(rng() < 0.5 ? 1 : 2), mk(0)]
  return {
    text: `Scoateți factorii de sub radical: ${its.map((x, i) => `${L[i]}) $${x.t}$, $${x.cond}$`).join('; ')}.`,
    solution: lines(
      'Scriem fiecare putere ca pătrat înmulțit, eventual, cu $x$: $x^{2k} = (x^k)^2$, $x^{2k+1} = (x^k)^2 \\cdot x$, apoi $\\sqrt{a^2 b} = |a|\\sqrt{b}$. Pentru $x < 0$: $|x^k| = x^k$ dacă $k$ este par și $|x^k| = -x^k$ dacă $k$ este impar.',
      ...its.map((x, i) => `${L[i]}) $${x.t} = ${x.res}$`),
    ),
    verify: () => its.every((it) => { const [l, r] = it.f(it.x, 2.3); return close(l, r) }),
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-factor-root', label: 'Scoaterea și introducerea factorilor sub radical', topic: 'Algebră',
    forms: {
      1: [extractFactors, insertFactors, squareProducts],
      2: [rootProducts, absRadical, sqrtOfSquare, negativePowerRoot, decimalRoots, fractionRoots],
      3: [nestedRootProduct, literalRoots],
    },
  },
]
