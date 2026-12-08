// Grade VII algebra after the workbook "cu puișorul", photographed by the user on 5 December 2026
// (`clasa7\Culegerea cu puisorul\Algebra\2 Multimea numerelor reale (p. 14-38)`): lesson 2.8, rationalizing a
// denominator a√b (pp. 29–32). One new kind, `vii-rationalize`. Levels by the stars of the book: ex. 1 has *, ex. 2–8
// have **, ex. 9–16 have ***. Each form names its exercise.
//
// The exercises are solved by the engine of lesson 2.7 (grade7puisor5.ts), with `rat` on: a root may stay in a
// denominator, a fraction with one is amplified by it (2√3 over √15 = 6√5 over 15 = 2√5 over 5), a division by c√m
// is a product with √m over c·m, and (√m)⁻ⁿ = 1 over (√m)ⁿ.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { gcd, int, pick, shuffle, type Rng } from './tex'
import { q, qTex, qVal } from './ratUtil'
import {
  Bad, L, bigRoot, chain, close, draw, evalSum, fromTemplates, items, lines, render, solve,
  type Leaf, type Node, type Solved,
} from './grade7puisor5'

/** square-free radicands: 0, 1 and 3 three primes, 2 = 0·1, 4 = 0·3 */
function pool5(rng: Rng): number[] {
  const [p, r, s] = shuffle(rng, [2, 3, 5, 7]).slice(0, 3)
  return [p, r, p * r, s, p * s]
}
const isSq = (n: number) => Number.isInteger(Math.sqrt(n))
/** c√A as a leaf of the engine; a square under the root is written as its root */
function leaf(c: number, A: number): Leaf {
  if (isSq(A)) { const v = c * Math.sqrt(A); return { k: 'leaf', c: q(v), A: q(1), w: `${v}` } }
  return { k: 'leaf', c: q(c), A: q(A), w: `${c === 1 ? '' : c === -1 ? '-' : c}\\sqrt{${A}}` }
}
const frac = (a: Node, b: Node): Node => ({ k: 'frac', a, b })
/** no fraction in the statement that could be simplified (4√2 over 8) */
const clean = (s: Solved) => ![...s.tex.matchAll(/\\frac\{-?(\d+)(?:\\sqrt\{\d+\})?\}\{(\d+)\}/g)].some((m) => gcd(Number(m[1]), Number(m[2])) > 1)
const rats = (s: Solved) => s.rats > 0 && clean(s)
const RAT = 'Raționalizăm numitorul amplificând fracția cu radicalul de la numitor: $\\frac{a}{b\\sqrt{c}} = \\frac{a\\sqrt{c}}{b \\cdot c}$; înainte scoatem factorii de sub radicali, iar la sfârșit simplificăm.'
const ORDER = 'Scoatem factorii de sub radicali și raționalizăm numitorii, $\\frac{a}{\\sqrt{b}} = \\frac{a\\sqrt{b}}{b}$; facem întâi parantezele, apoi înmulțirile și împărțirile, la sfârșit adunările și scăderile, aducând fracțiile la același numitor.'

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 29, ex. 1 a)–g), k)–p) */
export function rationalizeBasic(rng: Rng): Made {
  return fromTemplates(rng, [
    '<n/u0>',
    '<-n/u1>',
    '<-1/r0>',
    '<r0/u2>',
    '<r2/r4>',
    '<r0/K1>',
    '<-r0/R2>',
    '<r0/R4>',
    '<n - u0/R1>',
    '<n - u0/r1>',
    '<R2 - R0/r1>',
    '<r0/u3>',
  ], 4, 'Să se raționalizeze', RAT, rats, pool5, true)
}

/** p. 29, ex. 1 h)–j): the root of a fraction and a quotient of roots */
export function rootQuotient(rng: Rng): Made {
  type It = { t: string; steps: string; res: string; n: number }
  const fracRoot = (k: number): It => {
    for (;;) {
      const a = int(rng, 1, 9), b = pick(rng, [2, 3, 5, 6, 7, 10]), g = int(rng, 2, 6)
      if (a === b || gcd(a, b) !== 1) continue
      const kk = k === 1 ? '' : `${k}`
      const s = solve(frac(leaf(k, a), leaf(1, b)), true)
      const t = `${kk}\\sqrt{\\frac{${a * g}}{${b * g}}}`
      return { t, steps: [t, `${kk}\\sqrt{\\frac{${a}}{${b}}}`, s.steps].join(' = '), res: s.result, n: k * Math.sqrt(a / b) }
    }
  }
  const quotient = (): It => {
    const s = draw(rng, pick(rng, ['R0 : R4', 'u2 : R4', 'R0 : R1']), rats, pool5, true)
    return { t: s.tex, steps: s.steps, res: s.result, n: s.n }
  }
  const its = shuffle(rng, [() => fracRoot(1), () => fracRoot(int(rng, 2, 6)), quotient]).map((f) => f())
  return {
    text: `Să se raționalizeze: ${items(its.map((x) => x.t))}.`,
    solution: lines('Radicalul unei fracții este câtul radicalilor, $\\sqrt{\\frac{a}{b}} = \\frac{\\sqrt{a}}{\\sqrt{b}}$, iar $\\sqrt{a} : \\sqrt{b} = \\frac{\\sqrt{a}}{\\sqrt{b}}$; simplificăm fracția, scoatem factorii de sub radicali, apoi raționalizăm numitorul.', ...its.map((x, i) => `${L[i]}) $${x.steps}$`)),
    verify: () => its.every((x) => close(x.n, evalSum(x.res))),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 29, ex. 2; p. 30, ex. 8; p. 31, ex. 12 a) */
export function rationalizeSums(rng: Rng): Made {
  return fromTemplates(rng, [
    '<n/u0> + <n/R0> - R0^-1',
    'r0 * u1^-1 + <r2/u1>',
    'R2 * R0^-1 + r1^-1',
    '<u0 - 1/u0> + <u1 - u0/u2>',
    'R2 * (<n/u0> + <n/u1>) - (<n/R0> + <n/u1>) * r2',
    '<n/u2 : u1> + <n/u0 * u1>',
  ], 2, 'Să se calculeze', ORDER, rats, pool5, true)
}

/** p. 30, ex. 3 */
export function bracketsWithFractions(rng: Rng): Made {
  return fromTemplates(rng, [
    '(<n/u0> - <n/u1>) * (<n/u2> + n)',
    '(R0 + <1/u0>) : R0',
    '<n/u0> + r0 * (r0 + 1) - n',
    '(n + r0) * (<1/u0> + 1)',
    '<n/u0> + R0 : (<n/u0> - <1/R0>)',
    '(<n/R0> + <1/R1>) * u0^-1',
  ], 2, 'Să se calculeze', ORDER, rats, pool5, true)
}

/** p. 30, ex. 4: <, = or > */
export function compareSigns(rng: Rng): Made {
  const PAIRS: [string, string][] = [
    ['R0', '<n/u0>'], ['K2', '<n/R2>'], ['<n/R0>', '-r0'], ['<t/u0>', 'r0^-1'], ['<-n/u0>', '-R0'], ['<n/R0>', '<n/u0>'],
  ]
  type It = { l: Solved; r: Solved; sign: string }
  const mk = ([a, b]: [string, string]): It => {
    for (let tries = 0; ; tries++) {
      if (tries > 400) throw new Error(`no numbers for ${a} ? ${b}`)
      const pool = pool5(rng)
      // both sides drawn on the same radicands, each a single term
      const l = draw(rng, a, () => true, () => pool, true), r = draw(rng, b, () => true, () => pool, true)
      if (l.res.length !== 1 || r.res.length !== 1 || l.res[0].m !== r.res[0].m) continue
      if (!rats(l) && !rats(r)) continue
      const sign = close(l.n, r.n) ? '=' : l.n < r.n ? '<' : '>'
      return { l, r, sign }
    }
  }
  const its = shuffle(rng, [...PAIRS]).slice(0, 3).map(mk)
  return {
    text: `Puneți semnele „<”, „=” sau „>”, după caz: ${items(its.map((x) => `${x.l.tex} \\; \\square \\; ${x.r.tex}`))}.`,
    solution: lines('Aducem ambii membri la forma $a\\sqrt{b}$ (raționalizând numitorii) și comparăm coeficienții radicalului comun.',
      ...its.map((x, i) => `${L[i]}) $${x.l.steps}$ și $${x.r.steps}$, deci $${x.l.tex} ${x.sign} ${x.r.tex}$.`)),
    verify: () => its.every((x) => close(x.l.n, evalSum(x.l.result)) && close(x.r.n, evalSum(x.r.result)) && (x.sign === '=') === close(x.l.n, x.r.n)),
  }
}

/** p. 30, ex. 6 and 7 */
export function rationalEquations(rng: Rng): Made {
  type E = { t: string; s: string; x: number; xt: string; f: (x: number) => number }
  const shapes: (() => E)[] = [
    // a·x√A = b√B
    () => {
      for (;;) {
        const [m, n] = shuffle(rng, [2, 3, 5, 6, 7]).slice(0, 2), a = int(rng, 2, 6), b = int(rng, 2, 9)
        const A = rng() < 0.5 ? m : bigRoot(rng, m), B = rng() < 0.5 ? n : bigRoot(rng, n)
        try {
          const s = solve(frac(leaf(b, B), leaf(a, A)), true)
          if (s.res.length !== 1 || s.res[0].c[1] > 30) continue
          return { t: `${a}x\\sqrt{${A}} = ${b}\\sqrt{${B}}`, s: `x = ${s.steps}`, x: s.n, xt: s.result, f: (x) => a * x * Math.sqrt(A) - b * Math.sqrt(B) }
        } catch (e) { if (!(e instanceof Bad)) throw e }
      }
    },
    // x + n/√m = √(s²m)
    () => {
      const m = pick(rng, [2, 3, 5, 6, 7]), n = int(rng, 1, 9), A = bigRoot(rng, m)
      const fr = frac(leaf(n, 1), leaf(1, m)), R = leaf(1, A)
      const s = solve({ k: 'sum', items: [{ s: 1, n: R }, { s: -1, n: fr }] }, true)
      return { t: `x + ${render(fr)} = ${render(R)}`, s: `x = ${s.steps}`, x: s.n, xt: s.result, f: (x) => x + n / Math.sqrt(m) - Math.sqrt(A) }
    },
    // k√m·(x + √m) = n
    () => {
      for (;;) {
        const m = pick(rng, [2, 3, 5, 6, 7]), k = int(rng, 1, 4), n = int(rng, 2, 12)
        const fr = frac(leaf(n, 1), leaf(k, m))
        const s = solve({ k: 'sum', items: [{ s: 1, n: fr }, { s: -1, n: leaf(1, m) }] }, true)
        if (s.res.length !== 1 || s.res[0].c[1] > 30) continue
        const km = `${k === 1 ? '' : k}\\sqrt{${m}}`
        return { t: `${km} \\cdot \\left(x + \\sqrt{${m}}\\right) = ${n}`, s: `x + \\sqrt{${m}} = ${render(fr)} \\Rightarrow x = ${s.steps}`, x: s.n, xt: s.result, f: (x) => k * Math.sqrt(m) * (x + Math.sqrt(m)) - n }
      }
    },
    // x/√m − k·x√m = c√m
    () => {
      const m = pick(rng, [2, 3, 5]), k = int(rng, 1, 5), c = int(rng, 1, 6)
      const x = q(c * m, 1 - k * m), xt = qTex(x)
      return {
        t: `\\frac{x}{\\sqrt{${m}}} - ${k === 1 ? '' : k}x\\sqrt{${m}} = ${c === 1 ? '' : c}\\sqrt{${m}}`,
        s: `${chain(`x - ${k * m}x = ${c * m}`, `${1 - k * m}x = ${c * m}`)} \\Rightarrow x = ${xt}`,
        x: qVal(x), xt, f: (v) => v / Math.sqrt(m) - k * v * Math.sqrt(m) - c * Math.sqrt(m),
      }
    },
  ]
  const its = shuffle(rng, [...shapes]).slice(0, 2).map((f) => f())
  return {
    text: `Să se rezolve în $\\mathbb{R}$: ${items(its.map((x) => x.t))}.`,
    solution: lines(
      'Izolăm necunoscuta; când ea ajunge împărțită la un radical, raționalizăm numitorul. O ecuație cu $\\frac{x}{\\sqrt{m}}$ o înmulțim întâi cu $\\sqrt{m}$.',
      ...its.map((x, i) => `${L[i]}) $${x.s}$, deci $S = \\left\\{${x.xt}\\right\\}$.`),
    ),
    verify: () => its.every((x) => Math.abs(x.f(x.x)) < 1e-9 && close(x.x, evalSum(x.xt))),
  }
}

/** p. 30, ex. 5: the root of a sum */
export function rootOfSums(rng: Rng): Made {
  type It = { t: string; steps: string; res: string; n: number }
  const mk = (): It => {
    for (;;) {
      const b = pick(rng, [2, 3, 5, 6, 8, 10, 12, 18, 20, 24, 27]), N = rng() < 0.6 ? int(rng, 2, 9) ** 2 : int(rng, 10, 90)
      const n = Math.floor(N / b), a = N % b
      if (n < 1 || a === 0 || gcd(a, b) !== 1 || isSq(b)) continue
      const dec = [2, 5, 10].includes(b) && rng() < 0.5
      const part = dec ? `${n} + ${`0{,}${(a * 10) / b}`}` : `${n} + \\frac{${a}}{${b}}`
      try {
        const s = solve(frac(leaf(1, N), leaf(1, b)), true)
        if (s.res.length !== 1 || s.res[0].c[1] > 60) continue
        const t = `\\sqrt{${part}}`
        return { t, steps: [t, `\\sqrt{\\frac{${N}}{${b}}}`, s.steps].join(' = '), res: s.result, n: Math.sqrt(n + a / b) }
      } catch (e) { if (!(e instanceof Bad)) throw e }
    }
  }
  const its = [mk(), mk(), mk()]
  return {
    text: `Să se calculeze: ${items(its.map((x) => x.t))}.`,
    solution: lines('Facem întâi adunarea de sub radical, scriind rezultatul ca fracție; apoi $\\sqrt{\\frac{a}{b}} = \\frac{\\sqrt{a}}{\\sqrt{b}}$ și raționalizăm numitorul.', ...its.map((x, i) => `${L[i]}) $${x.steps}$`)),
    verify: () => its.every((x) => close(x.n, evalSum(x.res))),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 30, ex. 9; p. 31, ex. 10: powers of roots, also negative */
export function negativePowers(rng: Rng): Made {
  return fromTemplates(rng, [
    '(<r0/n>)^2 + (<r1/n>)^2',
    'u0^-3 + <n/r0> + <u0/n>',
    'u1^-3 + u1^-5',
    'u1^-3 * [R1 + u1^-1]',
    '[<1/u1> + u1^-2] : u1^-3',
    '(R0 - R2) * [R0^-1 + <1/R2>]',
  ], 2, 'Calculați', 'O putere cu exponent negativ este inversul puterii: $\\left(\\sqrt{a}\\right)^{-n} = \\frac{1}{\\left(\\sqrt{a}\\right)^n}$, cu $\\left(\\sqrt{a}\\right)^2 = a$; apoi raționalizăm numitorii și facem operațiile în ordine.', clean, pool5, true)
}

/** p. 31, ex. 11, 12, 14, 16 */
export function longRational(rng: Rng): Made {
  return fromTemplates(rng, [
    '[<n/u0> - <n/R0> - R0^-1] * R0',
    '(<n/u0> + <1/R0>) : t - R0',
    '(<r0 - R0/u0> - <r0 - 1/R0>) * u0',
    '<1/u0> * (<1/u1> + u1) + <u1/u2>',
    '(<n/u0> + <n/u1>) * (<1/u1> - <u0/n>) : u0',
  ], 2, 'Să se calculeze', ORDER, rats, pool5, true)
}

/** p. 31, ex. 13 and 15: is the number whole, or natural? */
export function isWhole(rng: Rng): Made {
  const TPL = [
    '(<n/r0> - R0^-1 - <1/r0>) * R0',
    '<n/r0> + <n - u0/u0> - <n/R0>',
    '(<n/u0> + <n/R0>) * r0',
    '(<r0/u1> - <r1/u0>) * u2',
    '(<n/u0> - <1/R0>) * u0 - n',
  ]
  const tp = pick(rng, TPL), set = pick(rng, ['N', 'Z'] as const)
  const s = draw(rng, tp, rats, pool5, true)
  const t = s.res[0]
  const whole = s.res.length === 1 && t.m === 1 && t.c[1] === 1
  const yes = whole && (set === 'Z' || t.c[0] >= 0)
  const why = !whole
    ? (s.res.length === 1 && t.m === 1 ? 'nu este întreg' : 'este irațional')
    : set === 'N' && t.c[0] < 0 ? 'este negativ' : `este ${set === 'N' ? 'natural' : 'întreg'}`
  return {
    text: `Să se stabilească dacă $a \\in \\mathbb{${set}}$, unde $a = ${s.tex}$.`,
    solution: lines(ORDER, `$a = ${s.steps}$.`, `Numărul ${why}, deci $a ${yes ? '\\in' : '\\notin'} \\mathbb{${set}}$.`),
    verify: () => close(s.n, evalSum(s.result)) && yes === (Math.abs(s.n - Math.round(s.n)) < 1e-9 && (set === 'Z' || s.n > -1e-9)),
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-rationalize', label: 'Raționalizarea numitorului de forma a√b', topic: 'Algebră',
    forms: {
      1: [rationalizeBasic, rootQuotient],
      2: [rationalizeSums, bracketsWithFractions, compareSigns, rationalEquations, rootOfSums],
      3: [negativePowers, longRational, isWhole],
    },
  },
]
