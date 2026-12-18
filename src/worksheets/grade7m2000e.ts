// Grade VII algebra after the workbook "Matematică 2000+ Consolidare" (Mate 2000+, clasa a VII-a), photographed by the
// user (`m2000\E`, pp. 51–64): lesson 4, rationalizing the denominator of a fraction (pp. 51–60), and the review
// "Operații cu numere reale. Raționalizarea numitorilor" (pp. 60–64). Levels by the stars of the book: * (Înțelegere,
// "activități de învățare", ex. 1–18) = 1, ** (Aplicare, ex. 19–30) = 2, *** (Aprofundare, ex. 31–39) and **** (Supermate,
// ex. 40–41) = 3; the review has no stars, its long calculations go to 2–3.
//
// The forms are added to the existing kinds by `joins`: the lesson ones to `vii-rationalize` (grade7puisor6.ts), the
// review ones to `vii-real-add-sub`. Most exercises are solved by the engine of grade7puisor5.ts (`solve`, with `rat`
// on, so that a root may stay in a denominator and is rationalized); the ones with a modulus, a power of a binomial or
// an unknown are worked out by hand below, each with its own steps.
// Left out: ex. 20 (√((−2)⁴), 0,75, (√0,(3))⁻²: one-off mixes), ex. 24 a)/b), ex. 30 a) (a root of a long product),
// ex. 36–37 as such (the long calculations are covered by the templates of level 3), ex. 38 c) (the conjugate in the
// divisor is lesson 5), recap ex. 8 (periodic roots with a modulus), ex. 10 b) and 11 b) (inequalities and "is a square"
// proofs: the book gives the values only for these).
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { gcd, int, pick, shuffle, type Rng } from './tex'
import { q, qMul, type Q } from './ratUtil'
import {
  Bad, L, close, collect, draw, evalSum, fromTemplates, items, lines, mulT, polyTex, radPool, solve, split, value,
  type Leaf, type Node, type Poly, type Solved,
} from './grade7puisor5'

// ───────────────────────────── helpers ─────────────────────────────

const show = (t: string) => `$$${t}$$`
const isSq = (n: number) => Number.isInteger(Math.sqrt(n))
/** c√m written with c = 1 left out */
const cs = (c: number, r: string) => `${c === 1 ? '' : c}${r}`
const sqr = (n: number) => `\\sqrt{${n}}`
/** √N simplified: 12 → 2\sqrt{3}, 16 → 4 */
function sqrtTex(N: number): string {
  const [s, r] = split(N)
  return r === 1 ? `${s}` : s === 1 ? sqr(r) : `${s}${sqr(r)}`
}
/** c√A as a leaf of the engine; a square under the root is written as its value */
function leaf(c: number, A: number): Leaf {
  if (isSq(A)) {
    const v = c * Math.sqrt(A)
    return { k: 'leaf', c: q(v), A: q(1), w: `${v}` }
  }
  return { k: 'leaf', c: q(c), A: q(A), w: `${c === 1 ? '' : c === -1 ? '-' : c}${sqr(A)}` }
}
const num = (n: number): Node => leaf(n, 1)
const fr = (a: Node, b: Node): Node => ({ k: 'frac', a, b })
/** n over k√A */
const rf = (n: number, k: number, A: number): Node => fr(num(n), leaf(k, A))
const sum = (xs: [number, Node][], br?: '(' | '[' | '{'): Node => ({
  k: 'sum', items: xs.map(([s, n]) => ({ s: (s < 0 ? -1 : 1) as 1 | -1, n })), br,
})
const prod = (...fs: ['*' | ':' | 'j', Node][]): Node => ({ k: 'prod', fs: fs.map(([op, n]) => ({ op, n })) })
const scale = (p: Poly, k: Q): Poly => p.map((t) => ({ ...t, c: qMul(t.c, k) }))
const term = (c: number, m: number, d = 1) => ({ c: q(c, d), m })

const BASE5 = [2, 3, 5, 6, 7]
const PAIRS: [number, number][] = [[2, 3], [3, 2], [2, 5], [5, 2], [3, 5], [5, 3], [2, 7], [3, 7], [7, 2]]
/** denominators whose least common multiple stays small */
const KSETS = [[2, 3, 6], [2, 3, 4, 6], [2, 4, 6, 12], [3, 4, 6, 12], [2, 3, 6, 12], [2, 4, 5, 10]]

/** the engine, with fresh numbers until the result is short */
function attempt(label: string, mk: () => Node, ok: (s: Solved) => boolean = () => true): Solved {
  for (let t = 0; t < 3000; t++) {
    try {
      const s = solve(mk(), true)
      const fine = s.res.length > 0 && s.res.length <= 3 && s.res.every((x) => Math.abs(x.c[0]) <= 600 && x.c[1] <= 150)
      if (fine && ok(s) && close(s.n, value(s.res))) return s
    } catch (e) {
      if (!(e instanceof Bad)) throw e
    }
  }
  throw new Error(`no numbers for ${label}`)
}
/** n different items */
function many<T extends { tex: string }>(n: number, gen: (i: number) => T): T[] {
  const out: T[] = []
  for (let guard = 0; out.length < n; guard++) {
    if (guard > 300) throw new Error('no distinct items')
    const x = gen(out.length)
    if (!out.some((y) => y.tex === x.tex)) out.push(x)
  }
  return out
}
function made(verb: string, its: Solved[], intro: string): Made {
  return {
    text: `${verb}: ${items(its.map((x) => x.tex))}.`,
    solution: lines(intro, ...its.map((x, i) => `${L[i]}) $${x.steps}$`)),
    verify: () => its.every((x) => close(x.n, evalSum(x.result))),
  }
}

const RAT = 'Raționalizăm numitorul amplificând fracția cu radicalul de la numitor: $\\frac{a}{b\\sqrt{c}} = \\frac{a\\sqrt{c}}{b \\cdot c}$; scoatem înainte factorii de sub radicali și simplificăm la sfârșit.'
const ORDER = 'Scoatem factorii de sub radicali și raționalizăm numitorii, $\\frac{a}{b\\sqrt{c}} = \\frac{a\\sqrt{c}}{bc}$; facem întâi parantezele, apoi înmulțirile și împărțirile, la sfârșit adunările și scăderile, aducând fracțiile la același numitor.'

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 51, ex. 1 a)–d), g); p. 52, ex. 2: a whole number over k√m */
export function wholeOverRoot(rng: Rng): Made {
  const kinds = shuffle(rng, [0, 1, 1, 2, 2, 3])
  const its = many(6, (i) => {
    const kind = kinds[i]
    const m = pick(rng, BASE5)
    const k = kind === 0 ? 1 : int(rng, 2, 8)
    const n = kind === 2 ? k * int(rng, 3, 14) : k * m * int(rng, 1, 7)
    const f = fr(num(n), leaf(k, m))
    return attempt('wholeOverRoot', () => (kind === 3 ? sum([[-1, f]]) : f), (s) => s.res.length === 1)
  })
  return made('Raționalizați numitorii fracțiilor', its, RAT)
}

/** p. 52, ex. 3: the factors taken out of the root of the denominator first */
export function squareFactorsDenominator(rng: Rng): Made {
  const its = many(6, () => {
    return attempt('squareFactorsDenominator', () => {
      const m = pick(rng, BASE5), s = int(rng, 2, 6), k = pick(rng, [1, 1, 2, 3, 4])
      return fr(num(int(rng, 10, 90) * (rng() < 0.25 ? -1 : 1)), leaf(k, s * s * m))
    }, (x) => x.res.length === 1 && x.res[0].c[1] <= 25)
  })
  return made('Scoateți factorii de sub radicalii numitorilor fracțiilor următoare, simplificați fracțiile dacă este cazul, apoi raționalizați numitorii', its,
    'Scriem $\\sqrt{a^2 b} = a\\sqrt{b}$ la numitor, simplificăm fracția cu numărul de la numitor dacă se poate, apoi amplificăm cu radicalul rămas: $\\frac{a}{b\\sqrt{c}} = \\frac{a\\sqrt{c}}{bc}$.')
}

/** p. 51, ex. 1 e), f): the root of a mixed number */
export function rootOfMixedNumber(rng: Rng): Made {
  type It = { t: string; steps: string; res: string; n: number }
  const mk = (): It => {
    for (let g = 0; g < 500; g++) {
      const b = pick(rng, [2, 3, 5, 6, 7, 10]), a = int(rng, 1, b - 1), w = int(rng, 2, 16)
      if (gcd(a, b) !== 1) continue
      const N = w * b + a
      try {
        const s = solve(fr(leaf(1, N), leaf(1, b)), true)
        if (s.res.length !== 1 || s.res[0].c[1] > 30) continue
        const t = `\\sqrt{${w}\\frac{${a}}{${b}}}`
        return { t, steps: [t, `\\sqrt{\\frac{${N}}{${b}}}`, s.steps].join(' = '), res: s.result, n: Math.sqrt(w + a / b) }
      } catch (e) {
        if (!(e instanceof Bad)) throw e
      }
    }
    throw new Error('no numbers for rootOfMixedNumber')
  }
  const its = many(4, () => { const x = mk(); return { ...x, tex: x.t } })
  return {
    text: `Raționalizați numitorii: ${items(its.map((x) => x.t))}.`,
    solution: lines('Scriem numărul mixt ca fracție, $w\\frac{a}{b} = \\frac{w \\cdot b + a}{b}$, apoi $\\sqrt{\\frac{x}{y}} = \\frac{\\sqrt{x}}{\\sqrt{y}}$; scoatem factorii de sub radicali și raționalizăm numitorul.', ...its.map((x, i) => `${L[i]}) $${x.steps}$`)),
    verify: () => its.every((x) => Math.abs(x.n - evalSum(x.res)) < 1e-9),
  }
}

/** p. 52, ex. 4, 5, 6: four fractions with the same root in the denominator */
export function sameRootSums(rng: Rng): Made {
  const its = many(2, () => {
    const m = pick(rng, BASE5), K = pick(rng, KSETS)
    return attempt('sameRootSums', () => {
      const sg = [1, ...shuffle(rng, [1, -1, -1])]
      return sum(sg.map((s) => [s, rf(int(rng, 1, 9), pick(rng, K), m)] as [number, Node]))
    }, (s) => s.res.length === 1)
  })
  return made('Calculați', its, 'Raționalizăm fiecare numitor, $\\frac{a}{b\\sqrt{c}} = \\frac{a\\sqrt{c}}{bc}$, apoi adunăm și scădem fracțiile cu același radical, aducându-le la același numitor.')
}

const bigK = (rng: Rng, m: number, K: number[], big: boolean) =>
  rf(int(rng, 1, 20), pick(rng, [1, ...K]), big ? pick(rng, [1, 4, 9]) * m : m)

/** p. 53, ex. 7–10; p. 54, ex. 11, 12; p. 55, ex. 16–18: brackets of fractions with the same root */
export function bracketsOfFractions(rng: Rng): Made {
  const shapes = shuffle(rng, [0, 1, 2]).slice(0, 2)
  const its = shapes.map((shape, i) => {
    const m = pick(rng, BASE5), K = pick(rng, KSETS), big = i === 0 ? rng() < 0.5 : rng() < 0.3
    return attempt('bracketsOfFractions', () => {
      const t = () => bigK(rng, m, K, big)
      const sg = () => pick(rng, [1, -1])
      if (shape === 0) return sum([[1, sum([[1, t()], [-1, t()]], '(')], [-1, sum([[1, t()], [sg(), t()], [sg(), t()]], '(')]])
      if (shape === 1) {
        return sum([[1, prod(['*', num(int(rng, 2, 5))], ['j', sum([[1, t()], [-1, t()]], '(')])], [-1, sum([[1, t()], [-1, t()]], '(')]])
      }
      return sum([[1, sum([[1, t()], [sg(), t()], [-1, t()]], '(')], [-1, sum([[1, t()], [-1, t()]], '(')], [-1, sum([[1, t()], [sg(), t()]], '(')]])
    }, (s) => s.res.length === 1)
  })
  return made('Calculați', its, 'Facem întâi parantezele: raționalizăm numitorii, $\\frac{a}{b\\sqrt{c}} = \\frac{a\\sqrt{c}}{bc}$ (după ce scoatem factorii de sub radicali), apoi desfacem parantezele și adunăm fracțiile cu același radical.')
}

/** a term x√p over y√r, n over y√(pr), x√r over y√p or x√p over y√(4r) */
function mixedTerm(rng: Rng, p: number, r: number, K: number[], type: number): Node {
  const x = int(rng, 1, 9), y = pick(rng, K)
  switch (type) {
    case 0: return fr(leaf(x, p), leaf(y, r))
    case 1: return fr(num(x), leaf(y, p * r))
    case 2: return fr(leaf(x, r), leaf(y, p))
    default: return fr(leaf(x, p), leaf(y, 4 * r))
  }
}

/** p. 54, ex. 13, 14; p. 55, ex. 15: roots in the numerators and in the denominators */
export function mixedRadicalFractions(rng: Rng): Made {
  const its = many(2, (i) => {
    const [p, r] = pick(rng, PAIRS), K = pick(rng, KSETS)
    return attempt('mixedRadicalFractions', () => {
      const ty = Array.from({ length: 4 }, () => pick(rng, [0, 1, 2, 3]))
      if (new Set(ty).size < 3) throw new Bad('too alike')
      const t = ty.map((x) => mixedTerm(rng, p, r, K, x))
      return i === 0
        ? sum([[1, t[0]], [1, t[1]], [-1, t[2]], [-1, t[3]]])
        : sum([[1, t[0]], [-1, t[1]], [-1, sum([[1, t[2]], [-1, t[3]]], '(')]])
    }, (s) => s.res.length === 1)
  })
  return made('Calculați', its, 'Raționalizăm fiecare fracție: scoatem factorii de sub radicali și amplificăm cu radicalul de la numitor, $\\frac{a\\sqrt{b}}{c\\sqrt{d}} = \\frac{a\\sqrt{bd}}{cd}$; apoi adunăm termenii cu același radical.')
}

// ───────────────────────────── level 2 ─────────────────────────────

const coprimePair = (rng: Rng): [number, number] => {
  for (;;) {
    const a = int(rng, 1, 9), b = pick(rng, [2, 3, 5, 6, 7, 8, 9, 12, 16, 18, 27])
    if (gcd(a, b) === 1 && a !== b) return [a, b]
  }
}
const rootQ = (a: number, b: number): Leaf => ({ k: 'leaf', c: q(1), A: q(a, b), w: `\\sqrt{\\frac{${a}}{${b}}}` })

/** p. 55, ex. 19: a power of the root of a fraction, a product of roots of fractions, a bracket divided by a fraction */
export function rootsOfFractionsPowers(rng: Rng): Made {
  const first = attempt('rootsOfFractionsPowers 1', () => {
    const m = pick(rng, [2, 3, 5, 7]), a = pick(rng, [2, 3, 5, 7, 11].filter((x) => x !== m))
    const [b, c] = coprimePair(rng), [d, e] = coprimePair(rng)
    return sum([
      [1, prod(['*', leaf(1, m)], ['j', { k: 'pow', n: rootQ(a, m), e: 3 }])],
      [-1, prod(['*', rootQ(b, c)], ['*', rootQ(d, e)])],
    ])
  })
  const second = attempt('rootsOfFractionsPowers 2', () => {
    const m = pick(rng, [2, 3, 5]), s = () => pick(rng, [1, 2, 3, 4]), k = () => pick(rng, [1, 2, 4])
    const t = () => rf(int(rng, 1, 9), k(), s() ** 2 * m)
    return prod(['*', sum([[1, t()], [1, t()], [-1, t()]], '(')], [':', fr(num(int(rng, 3, 15)), leaf(k(), s() ** 2 * m))])
  })
  return made('Calculați', [first, second],
    'Radicalul unei fracții este câtul radicalilor, $\\sqrt{\\frac{a}{b}} = \\frac{\\sqrt{a}}{\\sqrt{b}}$, iar $\\left(\\sqrt{x}\\right)^3 = x\\sqrt{x}$; raționalizăm numitorii, facem înmulțirile și împărțirile, apoi adunările.')
}

/** p. 56, ex. 21, 22: brackets of fractions times a root, written √(uv) */
export function distributiveRoots(rng: Rng): Made {
  const first = attempt('distributiveRoots', () => {
    const [a, b, c] = shuffle(rng, [2, 3, 5, 7]).slice(0, 3)
    const pairs = shuffle(rng, [[a, b], [b, c], [a, c]])
    const terms = pairs.map(([u, v], i) => {
      const [x, y] = rng() < 0.5 ? [u, v] : [v, u]
      const br = sum([[1, fr(num(int(rng, 2, 9)), leaf(1, x))], [pick(rng, [1, -1]), fr(num(int(rng, 2, 9)), leaf(1, y))]], '(')
      return [i === 0 ? 1 : pick(rng, [1, -1]), prod(['*', br], ['*', leaf(1, x * y)])] as [number, Node]
    })
    return sum(terms)
  })
  const second = draw(rng, 'u0 + (<1/u0> + <1/u1>) * u2 - (<1/R1> - <1/R0>) * r2 - r1', (s) => s.rats > 0, radPool, true)
  return made('Calculați', [first, second],
    'Înmulțim fiecare paranteză cu radicalul din fața ei și raționalizăm numitorii: $\\frac{a}{\\sqrt{x}} \\cdot \\sqrt{xy} = a\\sqrt{y}$; apoi adunăm termenii cu același radical.')
}

/** p. 57, ex. 27: fractions with a binomial in the numerator */
export function binomialNumerators(rng: Rng): Made {
  const its = many(2, () => {
    const [p, r] = pick(rng, PAIRS), K = pick(rng, [[2, 3, 4, 6], [2, 3, 6], [2, 4, 6]]), pr = p * r
    return attempt('binomialNumerators', () => {
      const t = (i: number): Node => {
        const a = int(rng, 2, 6), b = int(rng, 1, 9), sg = pick(rng, [1, -1]), k = pick(rng, K)
        const top = sum(i < 2 ? [[1, leaf(a, pr)], [sg, num(b)]] : [[1, num(b)], [sg, leaf(a, pr)]])
        return fr(top, leaf(k, i % 2 === 0 ? p : r))
      }
      return sum([[1, t(0)], [-1, t(1)], [1, t(2)], [-1, t(3)]])
    })
  })
  return made('Calculați', its, 'Amplificăm fiecare fracție cu radicalul de la numitor, $\\frac{a\\sqrt{xy} + b}{c\\sqrt{x}} = \\frac{a x\\sqrt{y} + b\\sqrt{x}}{cx}$, apoi adunăm termenii cu același radical.')
}

/** p. 57, ex. 28: the unknown over a root */
export function unknownOverRoot(rng: Rng): Made {
  type It = { tex: string; steps: string; result: string; x: number; chk: (x: number) => number }
  const mk = (shape: number): It => {
    for (let g = 0; g < 600; g++) {
      const a = pick(rng, [2, 3, 5, 6, 7, 10]), c = pick(rng, [2, 3, 5, 7].filter((z) => a % z !== 0))
      const A1 = int(rng, 1, 3) ** 2 * a * c, A2 = int(rng, 1, 3) ** 2 * a * c
      if (A1 > 600 || A2 > 600) continue
      const p = int(rng, 1, 9), r = int(rng, 1, 9), qd = pick(rng, [2, 3, 4, 5, 6, 10, 15]), td = pick(rng, [2, 3, 4, 5, 6, 10, 15])
      if (p === qd || r === td) continue
      const T1 = fr(leaf(p, A1), num(qd)), T2 = fr(leaf(r, A2), num(td))
      let s: Solved
      try {
        s = solve(prod(['*', leaf(1, a)], ['j', sum(shape === 0 ? [[1, T1], [1, T2]] : [[1, T2], [1, T1]], '(')]), true)
      } catch (e) {
        if (e instanceof Bad) continue
        throw e
      }
      if (s.res.length !== 1 || s.res[0].c[1] > 60 || Math.abs(s.res[0].c[0]) > 600) continue
      const t1 = `\\frac{${leaf(p, A1).w}}{${qd}}`, t2 = `\\frac{${leaf(r, A2).w}}{${td}}`
      const tex = shape === 0 ? `\\frac{x}{${sqr(a)}} = ${t1} + ${t2}` : `\\frac{x}{${sqr(a)}} - ${t1} = ${t2}`
      const v1 = (p * Math.sqrt(A1)) / qd, v2 = (r * Math.sqrt(A2)) / td
      return { tex, steps: `x = ${s.steps}`, result: s.result, x: s.n, chk: (x) => x / Math.sqrt(a) - v1 - v2 }
    }
    throw new Error('no numbers for unknownOverRoot')
  }
  const its = many(2, () => mk(int(rng, 0, 1)))
  return {
    text: `Aflați-l pe $x$ din egalitățile: ${items(its.map((x) => x.tex))}.`,
    solution: lines(
      'Trecem termenii cunoscuți în membrul drept și înmulțim egalitatea cu $\\sqrt{a}$ (radicalul de la numitorul lui $x$); apoi calculăm, raționalizând numitorii.',
      ...its.map((x, i) => `${L[i]}) $${x.steps}$.`),
    ),
    verify: () => its.every((x) => Math.abs(x.chk(x.x)) < 1e-9 && close(x.x, evalSum(x.result))),
  }
}

/** p. 57, ex. 25: x² equal to a bracket of roots */
export function squareEqualsExpression(rng: Rng): Made {
  type It = { tex: string; steps: string; N: number; n: number }
  const mk = (): It => {
    for (let g = 0; g < 4000; g++) {
      const m = pick(rng, [2, 3, 5]), nT = int(rng, 4, 5)
      const terms: [number, Node][] = []
      for (let i = 0; i < nT; i++) {
        const kind = pick(rng, [0, 1, 2]), sg = i === 0 ? 1 : pick(rng, [1, -1])
        terms.push([sg, kind === 0 ? leaf(1, int(rng, 2, 7) ** 2 * m) : kind === 1 ? leaf(int(rng, 2, 9), m) : fr(num(int(rng, 2, 24)), leaf(1, m))])
      }
      const S = int(rng, 2, 6)
      let s: Solved
      try {
        s = solve(prod(['*', sum(terms, '(')], ['*', leaf(1, S * S * m)]), true)
      } catch (e) {
        if (e instanceof Bad) continue
        throw e
      }
      const t = s.res[0]
      if (s.res.length === 1 && t.m === 1 && t.c[1] === 1 && t.c[0] > 0 && t.c[0] < 600 && isSq(t.c[0]) && close(s.n, t.c[0])) {
        return { tex: `x^2 = ${s.tex}`, steps: `x^2 = ${s.steps}`, N: t.c[0], n: s.n }
      }
    }
    throw new Error('no numbers for squareEqualsExpression')
  }
  const its = many(2, mk)
  return {
    text: `Determinați valorile reale ale lui $x$ pentru care: ${items(its.map((x) => x.tex))}.`,
    solution: lines(
      'Calculăm membrul drept (scoatem factorii de sub radicali, raționalizăm numitorii, apoi înmulțim), după care rezolvăm ecuația $x^2 = N$: are soluțiile $x = \\pm\\sqrt{N}$.',
      ...its.map((x, i) => `${L[i]}) $${x.steps}$, deci $x = \\pm\\sqrt{${x.N}} = \\pm ${sqrtTex(x.N)}$, adică $S = \\left\\{-${sqrtTex(x.N)}, ${sqrtTex(x.N)}\\right\\}$.`),
    ),
    verify: () => its.every((x) => close(Math.sqrt(x.N) ** 2, x.n)),
  }
}

/** p. 57, ex. 26 b): the sum telescopes */
export function telescopingRoots(rng: Rng): Made {
  const a = int(rng, 2, 7), count = int(rng, 3, 6), b = a + count
  const rt = (n: number) => (isSq(n) ? String(Math.sqrt(n)) : sqr(n))
  const terms: string[] = []
  const parts: string[] = []
  let v = 0
  for (let n = a; n < b; n++) {
    terms.push(`\\frac{${sqr(n)} - ${sqr(n + 1)}}{${sqr(n * (n + 1))}}`)
    parts.push(`\\left(\\frac{1}{${rt(n + 1)}} - \\frac{1}{${rt(n)}}\\right)`)
    v += (Math.sqrt(n) - Math.sqrt(n + 1)) / Math.sqrt(n * (n + 1))
  }
  const s = solve(sum([[1, fr(num(1), leaf(1, b))], [-1, fr(num(1), leaf(1, a))]]), true)
  return {
    text: lines('Calculați:', show(terms.join(' + '))),
    solution: lines(
      'Descompunem fiecare termen: $\\frac{\\sqrt{n} - \\sqrt{n+1}}{\\sqrt{n(n+1)}} = \\frac{\\sqrt{n}}{\\sqrt{n(n+1)}} - \\frac{\\sqrt{n+1}}{\\sqrt{n(n+1)}} = \\frac{1}{\\sqrt{n+1}} - \\frac{1}{\\sqrt{n}}$.',
      show(`${parts.join(' + ')}`),
      `Termenii din mijloc se reduc doi câte doi, rămân primul și ultimul: $\\frac{1}{${rt(b)}} - \\frac{1}{${rt(a)}}$.`,
      show(s.steps),
    ),
    verify: () => close(v, evalSum(s.result)) && close(v, 1 / Math.sqrt(b) - 1 / Math.sqrt(a)),
  }
}

const PER: [string, Q, number][] = [
  ['0{,}(3)', q(1, 3), 3], ['0{,}(6)', q(2, 3), 6], ['0{,}1(6)', q(1, 6), 6],
  ['0{,}(2)', q(2, 9), 2], ['0{,}(5)', q(5, 9), 5], ['0{,}(8)', q(8, 9), 2],
]
/** (√0,(3) + a√m / b) · √(s²m): the periodic root times the root of the factor is rational */
function periodPart(rng: Rng, [tex, A, m]: [string, Q, number], sg: number): Node {
  const a = int(rng, 1, 9), b = pick(rng, [2, 3, 4, 6]), s = pick(rng, [1, 1, 2])
  const f = rng() < 0.5 ? fr(leaf(a, m), num(b)) : fr(num(a), leaf(b, m))
  const p: Leaf = { k: 'leaf', c: q(1), A, w: `\\sqrt{${tex}}` }
  return prod(['*', sum([[1, p], [sg, f]], '(')], ['*', leaf(1, s * s * m)])
}

/** p. 56, ex. 23: periodic decimals under the root */
export function periodicRoots(rng: Rng): Made {
  const its = many(2, () => {
    const [p1, p2] = shuffle(rng, PER)
    return attempt('periodicRoots', () => sum([[1, periodPart(rng, p1, pick(rng, [1, -1]))], [pick(rng, [1, -1]), periodPart(rng, p2, pick(rng, [1, -1]))]]),
      (s) => s.res.length === 1 && s.res[0].m === 1)
  })
  return made('Efectuați calculele', its,
    'Scriem fracția zecimală periodică ca fracție ordinară: $0{,}(3) = \\frac{1}{3}$, $0{,}(6) = \\frac{2}{3}$, $0{,}(2) = \\frac{2}{9}$, $0{,}1(6) = \\frac{1}{6}$; apoi $\\sqrt{\\frac{a}{b}} = \\frac{\\sqrt{a}}{\\sqrt{b}}$, raționalizăm numitorii, înmulțim și adunăm.')
}

/** p. 58, ex. 29: a bracket times a bracket */
export function bracketTimesBracket(rng: Rng): Made {
  const its = many(2, () => {
    const [p, r] = pick(rng, PAIRS), K = pick(rng, [[2, 3, 4, 6], [2, 3, 6]])
    return attempt('bracketTimesBracket', () => {
      const [c1, c2] = [pick(rng, K), pick(rng, K)]
      const b1 = sum([
        [1, fr(sum([[1, num(int(rng, 1, 9))], [1, leaf(c1, p)]]), leaf(c1, p))],
        [-1, fr(sum([[1, num(int(rng, 1, 9))], [1, leaf(c2, p)]]), leaf(c2, p))],
      ], '(')
      const t = Array.from({ length: 4 }, () => mixedTerm(rng, p, r, K, pick(rng, [0, 1, 2])))
      return prod(['*', b1], ['*', sum([[1, t[0]], [-1, t[1]], [1, t[2]], [-1, t[3]]], '(')])
    }, (s) => s.res.length === 1)
  })
  return made('Efectuați calculele', its,
    'Calculăm fiecare paranteză: raționalizăm numitorii, $\\frac{a + b\\sqrt{c}}{b\\sqrt{c}} = \\frac{a\\sqrt{c}}{bc} + 1$, apoi înmulțim cele două rezultate și scoatem factorii de sub radical.')
}

/** one term c·√((a√p − b√r)²) or c·√((a√p − b)²), which is c times a modulus */
function squareTerm(rng: Rng, P: number, R: number, c: number) {
  const kind = pick(rng, [0, 1]), a = int(rng, 2, 5), b = int(rng, 2, kind === 0 ? 5 : 9)
  const A = a * a * P, B = kind === 0 ? b * b * R : b * b
  const pos = A > B
  const aT = cs(a, sqr(P)), bT = kind === 0 ? cs(b, sqr(R)) : String(b)
  const inner = `${aT} - ${bT}`, sorted = pos ? inner : `${bT} - ${aT}`
  const sg = pos ? 1 : -1
  const poly: Poly = [term(sg * c * a, P), term(-sg * c * b, kind === 0 ? R : 1)]
  const rel = pos ? '>' : '<'
  const why = `$${aT} = ${sqr(A)}$ și $${bT} = ${kind === 0 ? sqr(B) : sqr(B)}$, iar $${A} ${rel} ${B}$, deci $${aT} ${rel} ${bT}$ și $\\left|${inner}\\right| = ${sorted}$.`
  const val = c * Math.abs(a * Math.sqrt(P) - (kind === 0 ? b * Math.sqrt(R) : b))
  const cc = c === 1 ? '' : String(c)
  return {
    tex: `${cc}\\sqrt{\\left(${inner}\\right)^{2}}`,
    mod: `${cc}\\left|${inner}\\right|`,
    sorted: `${cc}\\left(${sorted}\\right)`,
    poly, why, val,
  }
}
const TPL_B = ['r2.(<n/u0> - <n/u1>)', 'u2.(<n/R0> + <n/R1>)', 'u2.(<n/R0> + <n/R1>) - R2.(<n/R0> + <n/R1>)', '(R0 - <n/u0>) * u2 + r2.(<n/u1> - <1/u0>)']

/** a root of a square (a modulus) next to a bracket of fractions: p. 57, ex. 24 c); p. 58, ex. 33; p. 61, ex. 4, 6 c), 9 */
function moduliAndBrackets(rng: Rng, nA: number): Made {
  for (let g = 0; g < 4000; g++) {
    const [P, R] = pick(rng, PAIRS)
    const As = Array.from({ length: nA }, () => squareTerm(rng, P, R, int(rng, 1, 3)))
    const sgn = (i: number) => (i === 0 ? 1 : -1)
    let B: Solved
    try {
      B = draw(rng, pick(rng, TPL_B), (s) => s.res.length <= 2, () => [P, R, P * R], true)
    } catch (e) {
      if (e instanceof Error && /no numbers/.test(e.message)) continue
      throw e
    }
    const total = collect([...As.flatMap((a, i) => scale(a.poly, q(sgn(i)))), ...B.res])
    if (!total.length || total.length > 3 || total.some((t) => Math.abs(t.c[0]) > 600 || t.c[1] > 60)) continue
    const aExpr = As.map((a, i) => (i === 0 ? a.tex : ` - ${a.tex}`)).join('')
    const expr = rng() < 0.5 ? `${aExpr} + ${B.tex}` : `${B.tex} + ${aExpr}`
    const aMod = As.map((a, i) => (i === 0 ? a.mod : ` - ${a.mod}`)).join('')
    const aSorted = As.map((a, i) => (i === 0 ? a.sorted : ` - ${a.sorted}`)).join('')
    const res = polyTex(total)
    const n = As.reduce((s, a, i) => s + sgn(i) * a.val, 0) + B.n
    return {
      text: `Calculați: $${expr}$.`,
      solution: lines(
        'Radicalul unui pătrat este modulul numărului: $\\sqrt{x^2} = |x|$. Stabilim semnul diferenței de sub modul comparând numerele aduse sub radical.',
        ...As.map((a) => a.why),
        `Partea cu modul: $${aExpr} = ${aMod} = ${aSorted} = ${polyTex(collect(As.flatMap((a, i) => scale(a.poly, q(sgn(i))))))}$.`,
        `Partea cu paranteze: $${B.steps}$.`,
        `Adunăm: $${res}$.`,
      ),
      verify: () => close(n, evalSum(res)),
    }
  }
  throw new Error('no numbers for moduliAndBrackets')
}
/** p. 57, ex. 24 c); p. 58, ex. 33 */
export function oneModulusAndBrackets(rng: Rng): Made { return moduliAndBrackets(rng, 1) }
/** p. 61, ex. 4, 6 c), 9: two moduli */
export function twoModuliAndBrackets(rng: Rng): Made { return moduliAndBrackets(rng, 2) }

const RECAP_T = ['(<n/R0> - <n/R0> + <n/R0> - <n/R0>) : <u2/n>', '[<n/R0> + <n/R0> + (<n/R0> - <n/R0>) : n] * <n/u2>', '(<n/R0> + <n/R0> - <n/R0>) : <u2/n> + R0']
/** p. 60, ex. 1 a), 2; p. 61, ex. 5, 6, 7: a bracket of fractions with roots of the same prime, then a quotient or a product */
export function recapBracketDivided(rng: Rng): Made {
  return fromTemplates(rng, shuffle(rng, RECAP_T), 2, 'Calculați', ORDER, undefined, radPool, true)
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 58, ex. 31: a bracket of roots divided by a fraction with a root */
export function divideByRootFraction(rng: Rng): Made {
  return fromTemplates(rng, shuffle(rng, ['(<n/u0> - R0 + R0) : <r2/n>', '(<n/r0> - R0 + R0) : <u2/n>', '(R0 - <n/u0> + R0) : <r2/n>']), 2, 'Calculați',
    ORDER, undefined, radPool, true)
}

/** p. 58, ex. 32 */
export function bracketsWithRootFactors(rng: Rng): Made {
  return fromTemplates(rng, shuffle(rng, ['(r0 + <n/u2>) * u1 - (r1 + <n/u2>) * u0 + n.(R1 - u0)', '(<n/u2> - r1) * u0 + (r0 - <n/u2>) * u1 - n.(R0 - u1)']), 2,
    'Efectuați calculele', ORDER, undefined, radPool, true)
}

/** p. 59, ex. 38 a), b): sums of moduli, divided by a fraction */
export function absSums(rng: Rng): Made {
  type It = { tex: string; lines: string[]; result: string; n: number }
  const mk = (): It => {
    for (let g = 0; g < 2000; g++) {
      const m = pick(rng, [2, 3, 5, 6, 7])
      const ts = Array.from({ length: 3 }, (_, i) => ({ a: int(rng, 1, 4), b: int(rng, 1, 12), d: pick(rng, [2, 3, 4, 6]), e: i === 0 ? 1 : pick(rng, [1, 1, -1]) }))
      const s = pick(rng, [2, 3, 4, 5]), n = int(rng, 1, 7)
      const radT = (a: number) => cs(a, sqr(m))
      const pieces = ts.map((t) => {
        const pos = t.a * t.a * m > t.b * t.b, sg = pos ? 1 : -1
        const inner = `${radT(t.a)} - ${t.b}`, sorted = pos ? inner : `${t.b} - ${radT(t.a)}`
        return {
          mod: `\\frac{\\left|${inner}\\right|}{${t.d}}`, plain: `\\frac{${sorted}}{${t.d}}`, e: t.e,
          why: `$${radT(t.a)} = ${sqr(t.a * t.a * m)}$ și $${t.b} = ${sqr(t.b * t.b)}$, iar $${t.a * t.a * m} ${pos ? '>' : '<'} ${t.b * t.b}$, deci $\\left|${inner}\\right| = ${sorted}$.`,
          poly: scale([term(sg * t.a, m), term(-sg * t.b, 1)], q(t.e, t.d)),
          val: (t.e * Math.abs(t.a * Math.sqrt(m) - t.b)) / t.d,
        }
      })
      const S = collect(pieces.flatMap((p) => p.poly))
      const result = scale(S, q(s, n))
      if (!result.length || result.some((t) => Math.abs(t.c[0]) > 600 || t.c[1] > 60)) continue
      const join = (f: (p: (typeof pieces)[number]) => string) => pieces.map((p, i) => (i === 0 ? '' : p.e < 0 ? ' - ' : ' + ') + f(p)).join('')
      const div = solve(fr(leaf(n, m), leaf(1, s * s * m)), true)
      const D = `\\frac{${leaf(n, m).w}}{${sqr(s * s * m)}}`
      const tex = `\\left(${join((p) => p.mod)}\\right) : ${D}`
      return {
        tex,
        lines: [
          ...pieces.map((p) => p.why),
          `$\\left(${join((p) => p.plain)}\\right) : ${D} = \\left(${polyTex(S)}\\right) : ${D}$.`,
          `$${div.steps}$.`,
          `$\\left(${polyTex(S)}\\right) : \\frac{${n}}{${s}} = \\left(${polyTex(S)}\\right) \\cdot \\frac{${s}}{${n}} = ${polyTex(result)}$.`,
        ],
        result: polyTex(result),
        n: (pieces.reduce((x, p) => x + p.val, 0) * s) / n,
      }
    }
    throw new Error('no numbers for absSums')
  }
  const its = many(2, mk)
  return {
    text: `Efectuați calculele: ${items(its.map((x) => x.tex))}.`,
    solution: lines('Stabilim semnul fiecărei diferențe de sub modul, comparând numerele aduse sub radical ($a\\sqrt{m} = \\sqrt{a^2 m}$), apoi calculăm.', ...its.flatMap((x, i) => [`${L[i]})`, ...x.lines])),
    verify: () => its.every((x) => close(x.n, evalSum(x.result))),
  }
}

/** p. 60, ex. 39: (A ± B)²·(A ∓ B) with the formula for a difference of squares */
export function conjugatePowers(rng: Rng): Made {
  for (let g = 0; g < 4000; g++) {
    const [m, n] = shuffle(rng, [2, 3, 5, 7]).slice(0, 2)
    const a = int(rng, 1, 6), b = int(rng, 1, 6), D = a * a * m - b * b * n
    if (D <= 0) continue
    const d = pick(rng, [2, 3, 6]), e = pick(rng, [2, 3, 5, 10]), f = pick(rng, [2, 3, 6])
    const sq = pick(rng, [1, -1]), se = pick(rng, [1, -1]), s2 = pick(rng, [1, -1])
    const u = int(rng, 1, 6), w = int(rng, 1, 6)
    const A = cs(a, sqr(m)), B = cs(b, sqr(n))
    const firstPoly: Poly = [term(a * D, m, d * d * e), term(sq * b * D, n, d * d * e)]
    const extraPoly = scale([term(u, m), term(s2 * w, n)], q(se, f))
    const total = collect([...firstPoly, ...extraPoly])
    if (!total.length || total.some((t) => Math.abs(t.c[0]) > 600 || t.c[1] > 60)) continue
    const inSq = `${A} ${sq < 0 ? '-' : '+'} ${B}`, other = `${A} ${sq < 0 ? '+' : '-'} ${B}`
    const first = `\\left(\\frac{${inSq}}{${d}}\\right)^2 \\cdot \\frac{${other}}{${e}}`
    const extra = `\\frac{${cs(u, sqr(m))} ${s2 < 0 ? '-' : '+'} ${cs(w, sqr(n))}}{${f}}`
    const res = polyTex(total)
    const Av = a * Math.sqrt(m), Bv = b * Math.sqrt(n)
    const v = ((Av + sq * Bv) / d) ** 2 * ((Av - sq * Bv) / e) + (se * (u * Math.sqrt(m) + s2 * w * Math.sqrt(n))) / f
    return {
      text: `Efectuați calculele: $${first} ${se < 0 ? '-' : '+'} ${extra}$.`,
      solution: lines(
        `Scriem $\\left(\\frac{${inSq}}{${d}}\\right)^2 \\cdot \\frac{${other}}{${e}} = \\frac{\\left(${inSq}\\right)\\cdot\\left(${inSq}\\right)\\left(${other}\\right)}{${d * d} \\cdot ${e}}$ și folosim formula $(x + y)(x - y) = x^2 - y^2$.`,
        show(`\\left(${A}\\right)^2 - \\left(${B}\\right)^2 = ${a * a * m} - ${b * b * n} = ${D}`),
        `Primul termen devine $\\frac{${D}\\left(${inSq}\\right)}{${d * d * e}} = ${polyTex(firstPoly)}$.`,
        `Adunăm cu al doilea termen, $${se < 0 ? '-' : ''}${extra}$, și reducem termenii asemenea: $${res}$.`,
      ),
      verify: () => close(v, evalSum(res)),
    }
  }
  throw new Error('no numbers for conjugatePowers')
}

/** p. 60, ex. 40: x from a product of binomials with roots */
export function unknownInProducts(rng: Rng): Made {
  for (let g = 0; g < 500; g++) {
    const [a, b] = shuffle(rng, [2, 3, 5]).slice(0, 2), k = int(rng, 1, 3), l = int(rng, 1, 3), m = a * b
    const lead = k * a + l * b
    const u = int(rng, -3, 4), v = pick(rng, [-2, -1, 0, 1, 2])
    const alpha = lead * u + (a - b), beta = lead * v - (k + l)
    if (alpha === 0 || beta === 0) continue
    const rhs = polyTex([term(alpha, 1), term(beta, m)])
    const x0 = polyTex(collect([term(u, 1), term(v, m)]))
    const ra = sqr(a), rb = sqr(b)
    const lhs = `\\left(x${ra} - ${rb}\\right)\\left(${rb} + ${cs(k, ra)}\\right) - \\left(${ra} - x${rb}\\right)\\left(${cs(l, rb)} - ${ra}\\right)`
    const xv = u + v * Math.sqrt(m)
    const f = (x: number) => (x * Math.sqrt(a) - Math.sqrt(b)) * (Math.sqrt(b) + k * Math.sqrt(a)) - (Math.sqrt(a) - x * Math.sqrt(b)) * (l * Math.sqrt(b) - Math.sqrt(a))
    const rv = alpha + beta * Math.sqrt(m)
    return {
      text: `Aflați-l pe $x$ din egalitatea: $${lhs} = ${rhs}$.`,
      solution: lines(
        'Desfacem parantezele, folosind $\\sqrt{a} \\cdot \\sqrt{b} = \\sqrt{ab}$ și $\\sqrt{a} \\cdot \\sqrt{a} = a$.',
        show(`\\left(x${ra} - ${rb}\\right)\\left(${rb} + ${cs(k, ra)}\\right) = x${sqr(m)} + ${k * a}x - ${b} - ${cs(k, sqr(m))}`),
        show(`\\left(${ra} - x${rb}\\right)\\left(${cs(l, rb)} - ${ra}\\right) = ${cs(l, sqr(m))} - ${a} - ${l * b}x + x${sqr(m)}`),
        show(`${lhs} = ${lead}x + ${a - b < 0 ? `(${a - b})` : a - b} - ${cs(k + l, sqr(m))}`),
        `Egalitatea devine $${lead}x ${a - b < 0 ? '-' : '+'} ${Math.abs(a - b)} - ${cs(k + l, sqr(m))} = ${rhs}$, adică $${lead}x = ${polyTex(collect([term(alpha - (a - b), 1), term(beta + k + l, m)]))}$.`,
        `Împărțim la $${lead}$: $x = ${x0}$.`,
      ),
      verify: () => close(f(xv), rv),
    }
  }
  throw new Error('no numbers for unknownInProducts')
}

/** p. 60, ex. 41: rational a and b from an equality with roots */
export function rationalCoefficients(rng: Rng): Made {
  const shape = int(rng, 0, 2)
  const a = pick(rng, [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7]), b = pick(rng, [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6])
  if (shape === 0) {
    const [p, r] = pick(rng, PAIRS), c = a + b, d = b - a
    if (c === 0 || d === 0) return rationalCoefficients(rng)
    const rhs = polyTex([term(c, p), term(d, r)])
    return {
      text: `Determinați numerele raționale $a$ și $b$ din egalitatea: $a\\left(${sqr(p)} - ${sqr(r)}\\right) + b\\left(${sqr(p)} + ${sqr(r)}\\right) = ${rhs}$.`,
      solution: lines(
        `Desfacem parantezele și grupăm: $(a + b)${sqr(p)} + (b - a)${sqr(r)} = ${rhs}$.`,
        `Numerele $${sqr(p)}$ și $${sqr(r)}$ sunt iraționale și $a$, $b$ sunt raționale, deci coeficienții trebuie să fie egali: $a + b = ${c}$ și $b - a = ${d}$.`,
        `Adunând cele două relații, $2b = ${c + d}$, deci $b = ${b}$; apoi $a = ${c} - ${b < 0 ? `(${b})` : b} = ${a}$.`,
      ),
      verify: () => a + b === c && b - a === d && close(a * (Math.sqrt(p) - Math.sqrt(r)) + b * (Math.sqrt(p) + Math.sqrt(r)), c * Math.sqrt(p) + d * Math.sqrt(r)),
    }
  }
  if (shape === 1) {
    const p = pick(rng, [2, 3, 5, 6, 7]), c = b - a, d = a + b
    if (c === 0 || d === 0) return rationalCoefficients(rng)
    const rhs = polyTex([term(c, 1), term(d, p)])
    return {
      text: `Determinați numerele raționale $a$ și $b$ din egalitatea: $a\\left(${sqr(p)} - 1\\right) + b\\left(${sqr(p)} + 1\\right) = ${rhs}$.`,
      solution: lines(
        `Desfacem parantezele și grupăm: $(a + b)${sqr(p)} + (b - a) = ${rhs}$.`,
        `Partea irațională și partea rațională trebuie să fie egale în cei doi membri: $a + b = ${d}$ și $b - a = ${c}$.`,
        `Adunând cele două relații, $2b = ${c + d}$, deci $b = ${b}$; apoi $a = ${d} - ${b < 0 ? `(${b})` : b} = ${a}$.`,
      ),
      verify: () => a + b === d && b - a === c && close(a * (Math.sqrt(p) - 1) + b * (Math.sqrt(p) + 1), c + d * Math.sqrt(p)),
    }
  }
  const p = pick(rng, [2, 3, 5, 6, 7]), s = int(rng, 1, 3), u = int(rng, 1, 4), v = int(rng, 2, 6), w = int(rng, 1, 2)
  const c = s * u * a - v * b, d = s * a + w * b
  const det = s * (u * w + v)
  const rhs = polyTex([term(c, 1), term(d, p)])
  if (c === 0 || d === 0) return rationalCoefficients(rng)
  return {
    text: `Determinați numerele raționale $a$ și $b$ din egalitatea: $${s === 1 ? '' : s}a\\left(${u} + ${sqr(p)}\\right) - b\\left(${v} - ${cs(w, sqr(p))}\\right) = ${rhs}$.`,
    solution: lines(
      `Desfacem parantezele și grupăm: $(${s * u}a - ${v}b) + (${s === 1 && false ? '' : s}a + ${w === 1 ? '' : w}b)${sqr(p)} = ${rhs}$.`,
      `Termenii raționali și cei cu $${sqr(p)}$ trebuie să fie egali: $${s * u}a - ${v}b = ${c}$ și $${s === 1 ? '' : s}a + ${w === 1 ? '' : w}b = ${d}$.`,
      `Înmulțim prima relație cu $${w}$, a doua cu $${v}$ și le adunăm: $${s * u * w + s * v}a = ${c * w + v * d}$, deci $a = ${a}$.`,
      `Din a doua relație, $${w === 1 ? '' : w}b = ${d} - ${s * a} = ${d - s * a}$, deci $b = ${b}$.`,
    ),
    verify: () => det * a === c * w + v * d && close(s * a * (u + Math.sqrt(p)) - b * (v - w * Math.sqrt(p)), c + d * Math.sqrt(p)),
  }
}

/** p. 62, ex. 12: a and b are whole, and √(a + b) is a natural number */
export function periodicNatural(rng: Rng): Made {
  for (let g = 0; g < 4000; g++) {
    const ps = shuffle(rng, PER)
    const side = (x: [string, Q, number], y: [string, Q, number]) =>
      sum([[1, periodPart(rng, x, pick(rng, [1, -1]))], [pick(rng, [1, -1]), periodPart(rng, y, pick(rng, [1, -1]))]])
    let sa: Solved, sb: Solved
    try {
      sa = solve(side(ps[0], ps[1]), true)
      sb = solve(side(ps[2], ps[3]), true)
    } catch (e) {
      if (e instanceof Bad) continue
      throw e
    }
    const whole = (s: Solved) => s.res.length === 1 && s.res[0].m === 1 && s.res[0].c[1] === 1
    if (!whole(sa) || !whole(sb) || sa.tex === sb.tex) continue
    const N = sa.res[0].c[0] + sb.res[0].c[0]
    if (N < 1 || !isSq(N)) continue
    const t = Math.sqrt(N)
    return {
      text: `Se consideră numerele reale $a = ${sa.tex}$ și $b = ${sb.tex}$. a) Calculați valorile lui $a$ și $b$. b) Dacă $x = \\sqrt{a + b}$, arătați că $x$ este număr natural.`,
      solution: lines(
        'Scriem fracțiile zecimale periodice ca fracții ordinare, $0{,}(3) = \\frac{1}{3}$, $0{,}(6) = \\frac{2}{3}$, $0{,}(2) = \\frac{2}{9}$, $0{,}1(6) = \\frac{1}{6}$, apoi raționalizăm numitorii și calculăm.',
        `a) $a = ${sa.steps}$.`,
        `$b = ${sb.steps}$.`,
        `b) $a + b = ${sa.result} + ${sb.result.startsWith('-') ? `(${sb.result})` : sb.result} = ${N}$, deci $x = \\sqrt{${N}} = ${t} \\in \\mathbb{N}$.`,
      ),
      verify: () => close(sa.n, sa.res[0].c[0]) && close(sb.n, sb.res[0].c[0]) && close(Math.sqrt(sa.n + sb.n), t),
    }
  }
  throw new Error('no numbers for periodicNatural')
}

const mulPoly = (a: Poly, b: Poly): Poly => collect(a.flatMap((x) => b.map((y) => mulT(x, y))))
const par = (t: string) => (t.startsWith('-') ? `\\left(${t}\\right)` : t)

/** p. 62–63, ex. 13–16: two long numbers a and b, each a multiple of the same root; then a − b, a·b, (a·b) : k, pa − qb */
export function twoLongNumbers(rng: Rng): Made {
  const m = pick(rng, [2, 3, 5]), t = pick(rng, [2, 3, 5, 7].filter((x) => x !== m)), K = pick(rng, KSETS)
  const term_ = () => fr(num(int(rng, 1, 15)), leaf(pick(rng, [1, ...K]), pick(rng, [1, 4, 9, 16]) * m))
  const brk = (n: number) => sum(Array.from({ length: n }, (_, i) => [i === 0 ? 1 : pick(rng, [1, -1]), term_()] as [number, Node]), '(')
  const single = (s: Solved) => s.res.length === 1 && s.res[0].m === t && s.res[0].c[1] <= 48 && Math.abs(s.res[0].c[0]) <= 80
  const A = attempt('twoLongNumbers a', () => prod(['*', brk(4)], ['*', leaf(1, pick(rng, [1, 4, 9, 16]) * m * t)]), single)
  const B = attempt('twoLongNumbers b', () => sum([
    [1, prod(['*', leaf(pick(rng, [2, 3, 4]), m * t)], ['j', brk(2)])],
    [-1, prod(['*', brk(2)], [':', fr(num(1), leaf(pick(rng, [1, 2, 3]), m * t))])],
  ]), single)
  const pa = A.res, pb = B.res
  const k = pick(rng, [2, 3, 4, 6]), x = int(rng, 2, 6), y = pick(rng, [3, 4, 5, 6].filter((z) => z !== x))
  const kind = int(rng, 0, 1)
  type Cmb = { ask: string; steps: string; res: string; n: number }
  const aSb: Cmb = (() => {
    const r = collect([...pa, ...scale(pb, q(-1))])
    return { ask: 'a - b', steps: `a - b = ${polyTex(pa)} - ${par(polyTex(pb))} = ${polyTex(r)}`, res: polyTex(r), n: A.n - B.n }
  })()
  const aTb: Cmb = (() => {
    const r = mulPoly(pa, pb)
    return { ask: 'a \\cdot b', steps: `a \\cdot b = \\left(${polyTex(pa)}\\right) \\cdot \\left(${polyTex(pb)}\\right) = ${polyTex(r)}`, res: polyTex(r), n: A.n * B.n }
  })()
  const abK: Cmb = (() => {
    const r = scale(mulPoly(pa, pb), q(1, k))
    return { ask: `(a \\cdot b) : ${k}`, steps: `(a \\cdot b) : ${k} = \\left(${polyTex(mulPoly(pa, pb))}\\right) : ${k} = ${polyTex(r)}`, res: polyTex(r), n: (A.n * B.n) / k }
  })()
  const lin: Cmb = (() => {
    const r = collect([...scale(pa, q(x)), ...scale(pb, q(-y))])
    return { ask: `${x}a - ${y}b`, steps: `${x}a - ${y}b = ${x} \\cdot ${par(polyTex(pa))} - ${y} \\cdot ${par(polyTex(pb))} = ${polyTex(r)}`, res: polyTex(r), n: x * A.n - y * B.n }
  })()
  const cm = kind === 0 ? [aSb, aTb] : [abK, lin]
  return {
    text: `Se consideră numerele reale $a = ${A.tex}$ și $b = ${B.tex}$. Calculați $${cm[0].ask}$ și $${cm[1].ask}$.`,
    solution: lines(
      ORDER,
      `$a = ${A.steps}$.`,
      `$b = ${B.steps}$.`,
      ...cm.map((c) => `$${c.steps}$.`),
    ),
    verify: () => close(A.n, evalSum(A.result)) && close(B.n, evalSum(B.result)) && cm.every((c) => close(c.n, evalSum(c.res))),
  }
}

// ───────────────────────────── the kinds ─────────────────────────────

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-e-rationalize', label: 'Raționalizarea numitorului (Mate 2000+)', topic: 'Algebră', joins: 'vii-rationalize',
    forms: {
      1: [wholeOverRoot, squareFactorsDenominator, rootOfMixedNumber, sameRootSums, bracketsOfFractions, mixedRadicalFractions],
      2: [rootsOfFractionsPowers, distributiveRoots, binomialNumerators, unknownOverRoot, squareEqualsExpression, telescopingRoots, periodicRoots, bracketTimesBracket, oneModulusAndBrackets],
      3: [divideByRootFraction, bracketsWithRootFactors, absSums, conjugatePowers, unknownInProducts, rationalCoefficients, twoModuliAndBrackets],
    },
  },
  {
    id: 'vii-m2000-e-recap', label: 'Calcule lungi cu radicali, recapitulare (Mate 2000+)', topic: 'Algebră', joins: 'vii-real-add-sub',
    forms: { 1: [], 2: [recapBracketDivided], 3: [periodicNatural, twoLongNumbers] },
  },
]
