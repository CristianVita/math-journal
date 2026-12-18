// Grade VII algebra after the workbook "Mate 2000+ Consolidare" (photographed by the user, 18 December 2026,
// `m2000/D` = pp. 39–50): lesson 3, operations with real numbers (adding, subtracting, multiplying, dividing, powers,
// brackets) up to the self-assessment test (pp. 49–50). Levels by the stars of the book: * (ex. 1–7) = 1, ** (ex.
// 8–29) = 2, *** (ex. 30–53), **** (ex. 54–56) and the test = 3. The forms are appended to two existing kinds by `joins`:
// `vii-real-add-sub` (sums and differences, abs, compare, equations) and `vii-real-mul-div` (products, quotients,
// powers, brackets, the test's fractions and word problems).
// Left out: p. 39 ex. 16–21 (they belong to lesson 2.4), ex. 18 (proofs), 49–50 ex. 54 and 56 (proofs of an inequality
// and of an identity), the test's II.2 (needs rationalizing) and ex. 22 d) (nested decimal roots). Mistakes in the
// book: none found in the exercises used (answers were not photographed).
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { chain, close, fromTemplates, items, L, lines, split } from './grade7puisor5'
import { gcd, int, pick, shuffle, type Rng } from './tex'
import { q, qAdd, qDec, qMul, qTex, qVal, type Q } from './ratUtil'

const show = (t: string) => `$$${t}$$`
const PRIMES = [2, 3, 5, 7]

// ───────────────────────────── terms c√N ─────────────────────────────

/** a signed term c√N (N = 1: the whole number c) */
interface T { c: number; N: number }
const rootTex = (c: number, N: number) => (N === 1 ? String(c) : `${c === 1 ? '' : c}\\sqrt{${N}}`)
const resTex = (c: number, N: number) => (c === 0 ? '0' : `${c < 0 ? '-' : ''}${rootTex(Math.abs(c), N)}`)
const termsTex = (ts: T[]) => ts.map((t, i) => (i === 0 ? (t.c < 0 ? '-' : '') : t.c < 0 ? ' - ' : ' + ') + rootTex(Math.abs(t.c), t.N)).join('')
const sumC = (ts: T[]) => ts.reduce((s, t) => s + t.c, 0)
const numT = (ts: T[]) => ts.reduce((s, t) => s + t.c * Math.sqrt(t.N), 0)
/** the factors taken out of the root */
const simpT = (t: T): T => {
  const [s, r] = split(t.N)
  return { c: t.c * s, N: r }
}
const simplified = (ts: T[]) => ts.map(simpT)
const par = (t: string) => `\\left(${t}\\right)`
const wrapNeg = (t: string) => (t.startsWith('-') ? par(t) : t)
/** a coefficient bracket (a - b + c)√m */
const coefGroup = (ts: T[]) => `${par(ts.map((t, i) => (i === 0 ? (t.c < 0 ? '-' : '') : t.c < 0 ? ' - ' : ' + ') + Math.abs(t.c)).join(''))}${ts[0].N === 1 ? '' : `\\sqrt{${ts[0].N}}`}`
const qT = (x: Q) => qTex(x)

/** terms of the class √m written with factors under the root: s²m, s up to 12 */
function classTerms(rng: Rng, m: number, count: number, coef: boolean, cap = 600): T[] {
  const S: number[] = []
  for (let s = 2; s * s * m <= cap && s <= 12; s++) S.push(s)
  for (;;) {
    const pool = shuffle(rng, [...S])
    const ts: T[] = []
    for (let i = 0; i < count; i++) {
      const s = i < pool.length ? pool[i] : pick(rng, S)
      const c = coef ? int(rng, 1, 7) : 1
      ts.push({ c: (i === 0 || rng() < 0.5 ? 1 : -1) * c, N: s * s * m })
    }
    if (sumC(simplified(ts)) !== 0) return ts
  }
}
/** whole coefficients of √m, no root to extract (the book's 16√3 − 18√3 + …) */
function plainTerms(rng: Rng, m: number, count: number, lo: number, hi: number): T[] {
  for (;;) {
    const ts = Array.from({ length: count }, (_, i) => ({ c: (i === 0 || rng() < 0.5 ? 1 : -1) * int(rng, lo, hi), N: m }))
    if (sumC(ts) !== 0) return ts
  }
}
/** terms of the class √m with Σ c·s = total (a number given in advance); maxS 1: no root to extract */
function termsFor(rng: Rng, m: number, total: number, count: number, maxS: number): T[] {
  for (let tries = 0; tries < 3000; tries++) {
    const ts: T[] = []
    let sum = 0
    for (let i = 0; i < count - 1; i++) {
      const s = maxS > 1 ? int(rng, 2, maxS) : 1
      const c = pick(rng, [1, 1, 1, 2, 3, -1, -1, -2])
      ts.push({ c, N: s * s * m })
      sum += c * s
    }
    const rem = total - sum
    if (rem === 0) continue
    const cand = (maxS > 1 ? Array.from({ length: maxS - 1 }, (_, i) => i + 2) : [1]).filter((s) => rem % s === 0 && Math.abs(rem / s) <= 9)
    if (!cand.length) continue
    const s = pick(rng, cand)
    ts.push({ c: rem / s, N: s * s * m })
    return shuffle(rng, ts)
  }
  throw new Error('no terms for the total')
}

// ───────────────────────────── expressions with brackets ─────────────────────────────

/** a term (c > 0) or a bracket of terms, with the sign before it */
interface It { s: 1 | -1; g: T | T[] }
const isGrp = (g: T | T[]): g is T[] => Array.isArray(g)
const flatItems = (ts: T[]): It[] => ts.map((t) => ({ s: t.c < 0 ? -1 : 1, g: { c: Math.abs(t.c), N: t.N } }))
/** mode 0: as written; 1: the factors taken out; 2: every bracket worked out */
function fmtItems(xs: It[], mode: 0 | 1 | 2): string {
  return xs.map((x, i) => {
    let g: T | T[] = x.g
    if (mode >= 1) g = isGrp(g) ? simplified(g) : simpT(g)
    if (mode === 2 && isGrp(g)) g = [{ c: sumC(g), N: g[0].N }]
    let body: string
    if (isGrp(g)) body = g.length === 1 ? (g[0].c < 0 && i > 0 ? par(termsTex(g)) : termsTex(g)) : par(termsTex(g))
    else body = termsTex([g])
    return (i === 0 ? (x.s < 0 ? '-' : '') : x.s < 0 ? ' - ' : ' + ') + body
  }).join('')
}
interface Solved { tex: string; steps: string; c: number; N: number; n: number }
function solveItems(xs: It[]): Solved {
  const all = xs.flatMap((x) => (isGrp(x.g) ? x.g : [x.g])).map(simpT)
  const N = all[0].N
  if (!all.every((t) => t.N === N)) throw new Error('mixed classes')
  const gv = xs.map((x) => sumC((isGrp(x.g) ? x.g : [x.g]).map(simpT)))
  const total = xs.reduce((s, x, i) => s + x.s * gv[i], 0)
  const coefLine = xs.length > 1
    ? `${par(gv.map((g, i) => (i === 0 ? (xs[i].s < 0 ? '-' : '') : xs[i].s < 0 ? ' - ' : ' + ') + (g < 0 && i > 0 ? par(String(g)) : g < 0 ? String(g) : String(g))).join(''))}${N === 1 ? '' : `\\sqrt{${N}}`}`
    : ''
  const n = xs.reduce((s, x) => s + x.s * numT(isGrp(x.g) ? x.g : [x.g]), 0)
  return { tex: fmtItems(xs, 0), steps: chain(fmtItems(xs, 0), fmtItems(xs, 1), fmtItems(xs, 2), coefLine, resTex(total, N)), c: total, N, n }
}
const okSolved = (s: Solved) => s.c !== 0 && close(s.n, s.c * Math.sqrt(s.N))

// ───────────────────────────── sums over several radicals ─────────────────────────────

type Mp = Map<number, number>
const mpFrom = (ts: T[]): Mp => {
  const m: Mp = new Map()
  for (const t of simplified(ts)) m.set(t.N, (m.get(t.N) ?? 0) + t.c)
  return m
}
const mpComb = (parts: [number, Mp][]): Mp => {
  const m: Mp = new Map()
  for (const [k, p] of parts) for (const [N, c] of p) m.set(N, (m.get(N) ?? 0) + k * c)
  return m
}
const mpTex = (m: Mp) => {
  const ts = [...m].filter(([, c]) => c !== 0).map(([N, c]) => ({ c, N }))
  return ts.length ? termsTex(ts) : '0'
}
const mpNum = (m: Mp) => [...m].reduce((s, [N, c]) => s + c * Math.sqrt(N), 0)
const mpPar = (m: Mp) => par(mpTex(m))
/** α·a ± β·b written with the values in place */
function combTex(cs: number[], vs: string[]): string {
  return cs.map((k, i) => {
    const v = vs[i].startsWith('-') || vs[i].includes(' + ') || vs[i].includes(' - ') ? par(vs[i]) : vs[i]
    const piece = `${Math.abs(k) === 1 ? '' : `${Math.abs(k)} \\cdot `}${v}`
    return (i === 0 ? (k < 0 ? '-' : '') : k < 0 ? ' - ' : ' + ') + piece
  }).join('')
}
/** 2a − 3b, b − a, a + b */
function lin(a: number, b: number, x: string, y: string): string {
  if (a < 0 && b > 0) return `${b === 1 ? '' : b}${y} - ${a === -1 ? '' : -a}${x}`
  return `${a === 1 ? '' : a === -1 ? '-' : a}${x}${b < 0 ? ' - ' : ' + '}${Math.abs(b) === 1 ? '' : Math.abs(b)}${y}`
}

// ───────────────────────────── numbers with an outer root ─────────────────────────────

/** a number written in the book's way and worked out to c√M */
interface Num { tex: string; lines: string[]; c: number; M: number; n: number }
const twoPrimes = (rng: Rng): [number, number] => {
  const [p, r] = shuffle(rng, [...PRIMES])
  return [p, r]
}
/** name = a sum of like roots, class M */
function sumNum(rng: Rng, name: string, M: number, count: number, coef: boolean): Num {
  const ts = classTerms(rng, M, count, coef, M > 10 ? 1500 : 600)
  const sm = simplified(ts), c = sumC(sm)
  return {
    tex: termsTex(ts),
    lines: [`$${name} = ${chain(termsTex(ts), termsTex(sm), coefGroup(sm), resTex(c, M))}$`],
    c, M, n: numT(ts),
  }
}
/**
 * name = k√(s²t)·(c1√.. ± …) [± e√(..)]: the inner sum of the class m, the outer root of the class t; the result is
 * of the class M = the square-free part of t·m
 */
function outerNum(rng: Rng, name: string, t: number, m: number, count: number, coef: boolean, kOut: boolean, extra = false): Num {
  const [u, M] = split(t * m)
  const ts = classTerms(rng, m, count, coef)
  const sm = simplified(ts), cIn = sumC(sm)
  const s0 = pick(rng, [2, 3, 4, 5, 6].filter((s) => s * s * t <= 300))
  const k = kOut ? int(rng, 2, 5) : 1
  const N0 = s0 * s0 * t
  const outer = `${k === 1 ? '' : k}\\sqrt{${N0}}`
  const C = k * s0 * cIn * u
  let tex = `${outer}${par(termsTex(ts))}`
  const l1 = `$${chain(termsTex(ts), termsTex(sm), coefGroup(sm), resTex(cIn, m))}$`
  const l2 = `$${outer} = ${rootTex(k * s0, t)}$`
  const prod = `${wrapNeg(rootTex(k * s0, t))} \\cdot ${wrapNeg(resTex(cIn, m))}`
  const l3 = `$${name} = ${chain(prod, `${k * s0 * cIn}\\sqrt{${t * m}}`, resTex(C, M))}$`
  let total = C
  let n = k * Math.sqrt(N0) * numT(ts)
  const out = [`${name === '' ? '' : ''}${l1}`, l2, l3]
  if (extra) {
    const [se] = [pick(rng, [2, 3, 4, 5].filter((s) => s * s * M <= 300))]
    const e = pick(rng, [1, 2, 3, 4, -1, -2, -3])
    const Ne = se * se * M
    tex += ` ${e < 0 ? '-' : '+'} ${rootTex(Math.abs(e), Ne)}`
    total = C + e * se
    n += e * Math.sqrt(Ne)
    out.push(`$${rootTex(Math.abs(e), Ne)} = ${rootTex(Math.abs(e) * se, M)}$, deci $${name} = ${resTex(C, M)} ${e < 0 ? '-' : '+'} ${rootTex(Math.abs(e) * se, M)} = ${resTex(total, M)}$`)
  }
  return { tex, lines: out, c: total, M, n }
}
/** one of the book's number shapes, with its result in the class M = p·r */
function numberOfClass(rng: Rng, name: string, p: number, r: number, kind: 'sum' | 'outer' | 'coef' | 'plus'): Num {
  if (kind === 'sum') return sumNum(rng, name, p * r, int(rng, 4, 6), true)
  const [t, m] = rng() < 0.5 ? [p, r] : [r, p]
  if (kind === 'plus') {
    // √(pr)·(… √r …) + e√… : outer pr, inner r, result class p
    const [tt, mm] = rng() < 0.5 ? [p * r, r] : [p * r, p]
    return outerNum(rng, name, tt, mm, int(rng, 4, 5), true, false, true)
  }
  return outerNum(rng, name, t, m, int(rng, 4, 5), true, kind === 'coef')
}

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 40, ex. 1 */
export function likeBrackets(rng: Rng): Made {
  const make = (groups: number): Solved => {
    for (;;) {
      const m = pick(rng, [2, 3, 5, 6, 7, 10, 11])
      const grp = (): It => {
        const ts = Array.from({ length: 3 }, (_, i) => ({ c: (i === 0 || rng() < 0.55 ? 1 : -1) * int(rng, 3, 26), N: m }))
        return { s: rng() < 0.7 ? -1 : 1, g: ts }
      }
      const singles: It[] = Array.from({ length: int(rng, 2, 3) }, (_, i) => ({ s: i === 0 || rng() < 0.4 ? 1 : -1, g: { c: int(rng, 3, 27), N: m } }))
      const xs = [...singles, ...Array.from({ length: groups }, grp)]
      if (xs.some((x) => isGrp(x.g) && sumC(x.g) === 0)) continue
      const s = solveItems(xs)
      if (okSolved(s) && Math.abs(s.c) < 80) return s
    }
  }
  const its = [make(1), make(1), make(2)]
  return {
    text: `Restrângeți termenii: ${items(its.map((x) => x.tex))}.`,
    solution: lines(
      'Termenii care au același radical se adună scăzând sau adunând coeficienții: $a\\sqrt{m} \\pm b\\sqrt{m} = (a \\pm b)\\sqrt{m}$. Calculăm întâi parantezele (coeficienții din ele), apoi restul; un minus în fața unei paranteze se scade din rezultat.',
      ...its.map((x, i) => `${L[i]}) $${x.steps}$`),
    ),
    verify: () => its.every(okSolved),
  }
}

/** p. 40–41, ex. 2 */
export function sumAndDifference(rng: Rng): Made {
  const part = (): { tex: string; lines: string[]; ok: boolean } => {
    for (;;) {
      const m = pick(rng, [2, 3, 5, 6, 7])
      const A = plainTerms(rng, m, 6, 8, 20), B = plainTerms(rng, m, 6, 8, 20)
      const a = sumC(A), b = sumC(B)
      if (a === b || a === -b) continue
      const grp = (ts: T[]) => coefGroup(ts)
      const ok = close(numT(A) + numT(B), (a + b) * Math.sqrt(m)) && close(numT(A) - numT(B), (a - b) * Math.sqrt(m))
      return {
        tex: `A = ${termsTex(A)}, \\; B = ${termsTex(B)}`,
        lines: [
          `$A = ${chain(grp(A), resTex(a, m))}$, $B = ${chain(grp(B), resTex(b, m))}$`,
          `$A + B = ${resTex(a, m)} + ${wrapNeg(resTex(b, m))} = ${resTex(a + b, m)}$, $A - B = ${resTex(a, m)} - ${wrapNeg(resTex(b, m))} = ${resTex(a - b, m)}$`,
        ],
        ok,
      }
    }
  }
  const its = [part(), part()]
  return {
    text: `Calculați $A + B$ și $A - B$, știind că: ${its.map((x, i) => `${L[i]}) $${x.tex}$`).join('; ')}.`,
    solution: lines('Adunăm coeficienții termenilor cu același radical, apoi facem suma și diferența celor două rezultate.', ...its.map((x, i) => `${L[i]}) ${x.lines.join(' ')}`)),
    verify: () => its.every((x) => x.ok),
  }
}

/** p. 41, ex. 3 */
export function threeNumbers(rng: Rng): Made {
  const part = () => {
    const [p, r] = twoPrimes(rng)
    const mk = () => {
      const kinds = shuffle(rng, [p, p, r, r])
      return kinds.map((m, i) => ({ c: (i === 0 || rng() < 0.5 ? 1 : -1) * int(rng, 1, 5), N: pick(rng, [1, 2, 3, 4, 5, 6]) ** 2 * m }))
    }
    const [a, b, c] = [mk(), mk(), mk()]
    const [A, B, C] = [mpFrom(a), mpFrom(b), mpFrom(c)]
    const s1 = mpComb([[1, A], [1, B], [1, C]]), s2 = mpComb([[1, A], [-1, B], [1, C]])
    const nm = (x: T[], X: Mp, n: string) => `$${n} = ${chain(termsTex(x), termsTex(simplified(x)), mpTex(X))}$`
    return {
      tex: `a = ${termsTex(a)}, \\; b = ${termsTex(b)}, \\; c = ${termsTex(c)}`,
      lines: [
        [nm(a, A, 'a'), nm(b, B, 'b'), nm(c, C, 'c')].join('; '),
        `$a + b + c = ${mpPar(A)} + ${mpPar(B)} + ${mpPar(C)} = ${mpTex(s1)}$`,
        `$a - b + c = ${mpPar(A)} - ${mpPar(B)} + ${mpPar(C)} = ${mpTex(s2)}$`,
      ],
      ok: close(numT(a) + numT(b) + numT(c), mpNum(s1)) && close(numT(a) - numT(b) + numT(c), mpNum(s2)),
    }
  }
  const its = [part(), part()]
  return {
    text: `Calculați $a + b + c$ și $a - b + c$, unde: ${its.map((x, i) => `${L[i]}) $${x.tex}$`).join('; ')}.`,
    solution: lines('Scoatem factorii de sub radicali, restrângem termenii cu același radical la fiecare număr, apoi facem sumele cerute.', ...its.map((x, i) => `${L[i]}) ${x.lines.join('\n\n')}`)),
    verify: () => its.every((x) => x.ok),
  }
}

/** p. 41, ex. 4 */
export function signedCombinations(rng: Rng): Made {
  const part = () => {
    const ps = shuffle(rng, [...PRIMES]).slice(0, 3)
    const mk = (): T[] => ps.map((m) => ({ c: (rng() < 0.4 ? -1 : 1) * int(rng, 1, 7), N: m }))
    const [a, b, c] = [mk(), mk(), mk()]
    const [A, B, C] = [mpFrom(a), mpFrom(b), mpFrom(c)]
    const X = mpComb([[-1, A], [1, B], [-1, C]]), Y = mpComb([[1, A], [-1, B], [-1, C]]), Z = mpComb([[-1, A], [-1, B], [1, C]])
    const combos: [string, number[]][] = [['x - y - z', [1, -1, -1]], ['x + y - z', [1, 1, -1]], ['-x - y + z', [-1, -1, 1]]]
    const res = combos.map(([, k]) => mpComb([[k[0], X], [k[1], Y], [k[2], Z]]))
    const val = (k: number[]) => k[0] * mpNum(X) + k[1] * mpNum(Y) + k[2] * mpNum(Z)
    return {
      tex: `a = ${termsTex(a)}, \\; b = ${termsTex(b)}, \\; c = ${termsTex(c)}`,
      lines: [
        `$x = -a + b - c = ${mpTex(X)}$, $y = a - b - c = ${mpTex(Y)}$, $z = -a - b + c = ${mpTex(Z)}$`,
        ...combos.map(([t], i) => `$${t} = ${mpTex(res[i])}$`),
      ],
      ok: close(mpNum(X), -numT(a) + numT(b) - numT(c)) && combos.every(([, k], i) => close(val(k), mpNum(res[i]))),
    }
  }
  const its = [part(), part()]
  return {
    text: `Calculați $x - y - z$, $x + y - z$ și $-x - y + z$, unde $x = -a + b - c$, $y = a - b - c$ și $z = -a - b + c$, iar: ${its.map((x, i) => `${L[i]}) $${x.tex}$`).join('; ')}.`,
    solution: lines('Înlocuim $a$, $b$, $c$, desfacem parantezele (un minus în fața lor schimbă semnele) și restrângem termenii cu același radical; apoi facem combinațiile cerute.', ...its.map((x, i) => `${L[i]}) ${x.lines.join('\n\n')}`)),
    verify: () => its.every((x) => x.ok),
  }
}

/** a fraction of two combinations of a and b, the same root in all: (αa + βb)/(γa + δb) */
function ratioPart(rng: Rng, natural: boolean, maxS: number): { tex: string; sol: string; ok: boolean } {
  for (let tries = 0; ; tries++) {
    if (tries > 5000) throw new Error('no ratio')
    const m = pick(rng, [2, 3, 5, 6, 7])
    const pp = int(rng, -6, 12), qq = int(rng, -6, 12)
    const [al, be, ga, de2] = [int(rng, 1, 5), int(rng, -5, 5), int(rng, 1, 5), int(rng, -5, 5)]
    if (!pp || !qq || !be || !de2 || pp === qq || pp === -qq) continue
    const N = al * pp + be * qq, D = ga * pp + de2 * qq
    if (D === 0 || N === 0) continue
    if (natural && (N % D !== 0 || N / D < 1 || N / D > 20)) continue
    if (!natural && (gcd(N, D) === Math.abs(D) || Math.abs(N) > 60 || Math.abs(D) > 60)) continue
    const a = termsFor(rng, m, pp, int(rng, 5, 6), maxS), b = termsFor(rng, m, qq, int(rng, 5, 6), maxS)
    const res = q(N, D)
    const num = lin(al, be, 'a', 'b'), den = lin(ga, de2, 'a', 'b')
    const aV = resTex(pp, m), bV = resTex(qq, m)
    const sub = (k1: number, k2: number) => combTex([k1, k2], [aV, bV])
    const eq = (x: number) => `${resTex(x, m)}`
    const frac = `\\frac{${num}}{${den}} = \\frac{${sub(al, be)}}{${sub(ga, de2)}} = \\frac{${eq(N)}}{${eq(D)}} = \\frac{${N}}{${D}} = ${qT(res)}`
    const A = termsTex(a), B = termsTex(b)
    const aN = numT(a), bN = numT(b)
    return {
      tex: `n = \\frac{${num}}{${den}}$, unde $a = ${A}, \\; b = ${B}`,
      sol: `$a = ${chain(termsTex(a), termsTex(simplified(a)), coefGroup(simplified(a)), aV)}$, $b = ${chain(termsTex(b), termsTex(simplified(b)), coefGroup(simplified(b)), bV)}$. Atunci $${frac}$${natural ? `, număr natural` : ', număr rațional'}.`,
      ok: close((al * aN + be * bN) / (ga * aN + de2 * bN), qVal(res)),
    }
  }
}
/** p. 41, ex. 5 */
export function rationalRatio(rng: Rng): Made {
  const x = ratioPart(rng, false, 1), y = ratioPart(rng, false, 1)
  return {
    text: `Arătați că numărul $n$ este rațional și calculați-l: a) $${x.tex}$; b) $${y.tex}$.`,
    solution: lines('Restrângem termenii asemenea ca să aflăm $a$ și $b$, apoi dăm radicalul factor comun la numărător și la numitor și îl simplificăm.', `a) ${x.sol}`, `b) ${y.sol}`),
    verify: () => x.ok && y.ok,
  }
}

/** p. 41–42, ex. 6 and 7 */
export function rootOfSquares(rng: Rng): Made {
  type Term = { w: string; sgn: 1 | -1; why: string; line: string; A: number; B: number; n: number }
  const item = (count: number): { tex: string; why: string[]; A: number; B: number; m: number; n: number } => {
    for (;;) {
      const m = pick(rng, [2, 3, 5])
      const tms: Term[] = []
      for (let i = 0; i < count; i++) {
        const al = int(rng, 1, 3), be = int(rng, 1, 7)
        if (al * al * m === be * be) continue
        const sg = (i === 0 ? 1 : pick(rng, [1, -1])) as 1 | -1
        const first = rng() < 0.5
        const x1 = al * Math.sqrt(m) - be
        const dir = x1 > 0 ? 1 : -1
        const e = dir
        const wNeg = (first ? x1 : -x1) < 0
        const w = first ? `${rootTex(al, m)} - ${be}` : `${be} - ${rootTex(al, m)}`
        const X = al * al * m, Y = be * be
        const sq = `\\left(${rootTex(al, m)}\\right)^2 = ${X} ${X > Y ? '>' : '<'} ${Y} = ${be}^2`
                tms.push({
          w, sgn: sg,
          why: `$${sq}$, deci $${rootTex(al, m)} ${X > Y ? '>' : '<'} ${be}$`,
          line: `$\\sqrt{${par(w)}^2} = \\left|${w}\\right| = ${wNeg ? `-${par(w)} = ` : ''}${resTex(e * al, m)}${e * -be > 0 ? ' + ' : ' - '}${Math.abs(be)}$`,
          A: sg * e * al, B: -sg * e * be, n: sg * Math.abs(x1),
        })
      }
      if (tms.length < count) continue
      const A = tms.reduce((s, t) => s + t.A, 0), B = tms.reduce((s, t) => s + t.B, 0)
      if (A === 0 && B === 0) continue
      const tex = tms.map((t, i) => `${i === 0 ? '' : t.sgn < 0 ? ' - ' : ' + '}\\sqrt{${par(t.w)}^2}`).join('')
      const why = tms.map((t) => `${t.why}; ${t.line}`)
      return { tex, why, A, B, m, n: tms.reduce((s, t) => s + t.n, 0) }
    }
  }
  const its = [item(3), item(4)]
  const resOf = (x: { A: number; B: number; m: number }) => (x.A === 0 ? String(x.B) : x.B === 0 ? resTex(x.A, x.m) : `${resTex(x.A, x.m)} ${x.B < 0 ? '-' : '+'} ${Math.abs(x.B)}`)
  return {
    text: `Calculați: ${items(its.map((x) => x.tex))}.`,
    solution: lines(
      'Folosim $\\sqrt{x^2} = |x|$ și aflăm semnul fiecărui număr din modul comparând pătratele: $|x| = x$ dacă $x \\geq 0$ și $|x| = -x$ dacă $x < 0$. Apoi adunăm termenii asemenea.',
      ...its.map((x, i) => `${L[i]}) ${x.why.map((w, j) => `(${j + 1}) ${w}`).join('; ')}. Rezultat: $${resOf(x)}$.`),
    ),
    verify: () => its.every((x) => close(x.n, x.A * Math.sqrt(x.m) + x.B)),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 42, ex. 8, 10, 11, 12 */
export function manyRoots(rng: Rng): Made {
  const its = [0, 1, 2].map((i) => {
    for (;;) {
      const m = shuffle(rng, [2, 3, 5, 6, 7])[i % 5]
      const s = solveItems(flatItems(classTerms(rng, m, int(rng, 6, 8), false)))
      if (okSolved(s)) return s
    }
  })
  const names = shuffle(rng, ['x', 'y', 'z', 't', 'a', 'b', 'c', 'd']).slice(0, 3).sort()
  return {
    text: `Calculați numerele, după ce ați scos factorii de sub radical: ${its.map((x, i) => `${names[i]} = ${x.tex}`).map((t) => `$${t}$`).join('; ')}.`,
    solution: lines('Scriem fiecare număr de sub radical ca produs dintre un pătrat perfect și un număr fără pătrate, $\\sqrt{a^2 b} = a\\sqrt{b}$, apoi adunăm coeficienții termenilor cu același radical.', ...its.map((x, i) => `$${names[i]} = ${x.steps}$`)),
    verify: () => its.every(okSolved),
  }
}

/** p. 42, ex. 9, 13, 14 */
export function bracketsOfRoots(rng: Rng): Made {
  const grp = (m: number, n: number, sign: 1 | -1): It => ({ s: sign, g: classTerms(rng, m, n, false) })
  const shapes: ((m: number) => It[])[] = [
    (m) => [grp(m, 2, 1), grp(m, 2, -1)],
    (m) => [{ s: 1, g: { c: 1, N: classTerms(rng, m, 1, false)[0].N } }, grp(m, 2, -1), { s: -1, g: { c: 1, N: classTerms(rng, m, 1, false)[0].N } }],
    (m) => [grp(m, 4, 1), grp(m, 5, -1)],
    (m) => [grp(m, 4, 1), grp(m, 4, -1)],
  ]
  const its = shuffle(rng, [...shapes]).slice(0, 3).map((sh) => {
    for (;;) {
      const m = pick(rng, [2, 3, 5, 6, 7])
      const xs = sh(m)
      if (xs.some((x) => isGrp(x.g) && sumC(simplified(x.g)) === 0)) continue
      const s = solveItems(xs)
      if (okSolved(s)) return s
    }
  })
  return {
    text: `Calculați, după ce ați scos factorii de sub radical: ${items(its.map((x) => x.tex))}.`,
    solution: lines('Scoatem factorii de sub radicali, calculăm fiecare paranteză (adunând coeficienții), apoi scădem rezultatele; un minus în fața unei paranteze se aplică întregului rezultat.', ...its.map((x, i) => `${L[i]}) $${x.steps}$`)),
    verify: () => its.every(okSolved),
  }
}

/** p. 43, ex. 16–19 */
export function weightedRoots(rng: Rng): Made {
  const flat = (): Solved => {
    for (;;) {
      const s = solveItems(flatItems(classTerms(rng, pick(rng, [2, 3, 5, 6, 7]), int(rng, 6, 8), true)))
      if (okSolved(s)) return s
    }
  }
  const brackets = (): Solved => {
    for (;;) {
      const m = pick(rng, [2, 3, 5, 6, 7])
      const g1 = classTerms(rng, m, int(rng, 4, 5), true), g2 = classTerms(rng, m, int(rng, 4, 5), true)
      const xs: It[] = rng() < 0.5 ? [{ s: 1, g: g1 }, { s: -1, g: g2 }] : [{ s: 1, g: g1.slice(0, 3) }, { s: -1, g: g2.slice(0, 4) }]
      if (xs.some((x) => sumC(simplified(x.g as T[])) === 0)) continue
      const s = solveItems(xs)
      if (okSolved(s)) return s
    }
  }
  const its = [flat(), flat(), brackets()]
  const names = shuffle(rng, ['x', 'y', 'z', 't', 'a', 'b', 'c', 'd']).slice(0, 3).sort()
  return {
    text: `Calculați numerele, după ce ați scos factorii de sub radical: ${its.map((x, i) => `$${names[i]} = ${x.tex}$`).join('; ')}.`,
    solution: lines('Scoatem factorii de sub radical, $k\\sqrt{a^2 b} = ka\\sqrt{b}$, înmulțind coeficientul cu factorul scos; apoi calculăm parantezele și adunăm coeficienții termenilor cu același radical.', ...its.map((x, i) => `$${names[i]} = ${x.steps}$`)),
    verify: () => its.every(okSolved),
  }
}

/** p. 43, ex. 15 */
export function naturalRatio(rng: Rng): Made {
  const x = ratioPart(rng, true, 6), y = ratioPart(rng, true, 6)
  return {
    text: `Arătați că numărul $n$ este natural: a) $${x.tex}$; b) $${y.tex}$.`,
    solution: lines('Scoatem factorii de sub radical și restrângem termenii asemenea ca să aflăm $a$ și $b$ (câte un număr întreg înmulțit cu același radical); apoi radicalul se simplifică în fracție.', `a) ${x.sol}`, `b) ${y.sol}`),
    verify: () => x.ok && y.ok,
  }
}

const MULS = 'Înmulțim coeficienții între ei și radicalii între ei, $a\\sqrt{x} \\cdot b\\sqrt{y} = ab\\sqrt{xy}$, și împărțim la fel, $a\\sqrt{x} : \\left(b\\sqrt{y}\\right) = \\frac{a}{b}\\sqrt{x : y}$; la sfârșit scoatem factorii de sub radical. Regula semnelor e cea de la numerele raționale.'
/** p. 43, ex. 20 */
export function productsOfRoots(rng: Rng): Made {
  return fromTemplates(rng, [
    'r0 * r2',
    'r0 * (-u1)',
    '<-r0/n> . <u0/n>',
    '(-r0) . <-u0/n>',
    '-r0 * u1',
    'r0 * (<-u0/30>)',
    'p . R0 * (-d0) . (-h . R0)',
  ], 3, 'Calculați', MULS)
}
/** p. 44, ex. 21 */
export function quotientsOfRoots(rng: Rng): Made {
  return fromTemplates(rng, [
    'r0 : u0',
    '25 . u0 : R0',
    '70 . u2 : (-35 . u1)',
    '(-h . u2) : (-h . u1)',
    'd2 : (-K1) : (-u0)',
    'p . u2 : d0 : (-r1)',
  ], 3, 'Efectuați', MULS)
}
/** p. 44, ex. 22 */
export function chainsAndPowers(rng: Rng): Made {
  return fromTemplates(rng, [
    '(r0) * (r2) : (r1)',
    '(K0) * (-u1) : (r2)',
    '(-r2) * (h . u1) : (h . u0)',
    '(r0)^3 : (u1)^4',
    '(u0)^2 * (u1)^3 : (u1)^2',
    '(u0)^3 * (u1)^2 : (u0)^2',
  ], 3, 'Efectuați', `${MULS} Pentru puteri: $\\left(a\\sqrt{b}\\right)^n = a^n\\left(\\sqrt{b}\\right)^n$, cu $\\left(\\sqrt{b}\\right)^2 = b$.`)
}

/** p. 44, ex. 23 */
export function rootTimesBracket(rng: Rng): Made {
  const [p, r] = twoPrimes(rng)
  const a = outerNum(rng, 'E', p, p, 4, true, true)
  const b1 = outerNum(rng, 'E_1', p, r, 2, true, false), b2 = outerNum(rng, 'E_2', r, p, 2, true, false)
  const diff = b1.c - b2.c
  return {
    text: `Efectuați calculele: a) $${a.tex}$; b) $${b1.tex} - ${b2.tex}$.`,
    solution: lines(
      'Scoatem factorii de sub radicali, adunăm termenii din paranteză, apoi înmulțim; $\\sqrt{a} \\cdot \\sqrt{a} = a$ și $\\sqrt{a} \\cdot \\sqrt{b} = \\sqrt{ab}$.',
      `a) ${a.lines.join(' ')}`,
      `b) ${b1.lines.join(' ')} ${b2.lines.join(' ')} Deci $E_1 - E_2 = ${resTex(b1.c, b1.M)} - ${wrapNeg(resTex(b2.c, b2.M))} = ${resTex(diff, b1.M)}$.`,
    ),
    verify: () => close(a.n, a.c) && close(b1.n - b2.n, diff * Math.sqrt(b1.M)) && b1.M === b2.M,
  }
}

/** p. 44, ex. 24 */
export function productsOfSums(rng: Rng): Made {
  return fromTemplates(rng, [
    'r0 * u1 - r1 . u0 + r1 * r0 - r1 * r0',
    'r0 * u1 + r2 * u0 - r1 * r0',
    'u2 : u1 - r2 : u0 + n . u1 - r0 : u0',
    'r2 : u1 - r2 : u0 + n . u0 : u0',
  ], 2, 'Efectuați calculele', MULS)
}
/** p. 44, ex. 25 */
export function quotientOfSums(rng: Rng): Made {
  return fromTemplates(rng, [
    '(K0 - K0) : u0',
    '(R0 - R0) : u0 - (R1 - R1) : u1',
    '(K0 + K0 - K0) : u0',
    '(R0 + K0) : u0 - (K1 - R1) : u1',
  ], 2, 'Efectuați calculele', 'Scoatem factorii de sub radicali, adunăm în paranteză, apoi împărțim fiecare termen la împărțitor: $\\left(a\\sqrt{m} - b\\sqrt{m}\\right) : \\sqrt{m} = a - b$.', (s) => s.res.every((t) => t.m === 1))
}

const DISTRIB = 'Înmulțim fiecare termen din paranteză cu factorul din fața ei, $a(b + c) = ab + ac$, apoi adunăm termenii asemenea. Un minus în fața parantezei schimbă semnul fiecărui termen din ea.'
/** p. 44, ex. 26 and 27 */
export function bracketRoots(rng: Rng): Made {
  return fromTemplates(rng, [
    'r0 + n . (u1 - r0) - r1',
    'r1 - n . (u0 + r1) - r0',
    'r0 - n . (r0 + u1) + R1',
    'n . (r0 + u1) - (R1 + K0)',
    'u0 . (r1 - r0) - u1 . (r0 - r1)',
    'r0 - n . (u0 + n) + n . (n - u0)',
  ], 3, 'Efectuați calculele', DISTRIB, (s) => s.res.length >= 1)
}
/** p. 44, ex. 28 */
export function bracketsWithCoefficients(rng: Rng): Made {
  return fromTemplates(rng, [
    'n . (u0 - r1) + n . (r0 - r1) - n . (r0 - u1)',
    'n . (r0 - r1) - n . (r0 + r1) + n . (r0 + r1)',
    'n . (r0 - u1) + n . (n . u0 - r1) - n . (r0 - u1)',
  ], 2, 'Efectuați calculele', DISTRIB, (s) => s.res.length >= 1)
}
/** p. 44–45, ex. 29 */
export function mixedWithRoots(rng: Rng): Made {
  return fromTemplates(rng, [
    'u0 . (n + u2) - (R0 - R1) + (R0 + r2) : u0 - (R1 + n)',
    '(R0 - K0) : u0 + (u1 - n) - R0',
    'u0 . (u1 - n) + (R0 + R0) : u0 - (R0 : u0)',
  ], 2, 'Calculați', `${DISTRIB} Împărțirea unei sume la un radical se face termen cu termen: $\\left(a\\sqrt{m} + b\\sqrt{n}\\right) : \\sqrt{m} = a + b\\sqrt{n : m}$ când $m$ divide $n$.`)
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 45, ex. 30; p. 46, ex. 42: product and ratio of two numbers with an outer root */
export function productAndRatio(rng: Rng): Made {
  const part = () => {
    for (;;) {
      const [p, r] = twoPrimes(rng)
      const coef = rng() < 0.4
      const A = outerNum(rng, 'A', p, r, 4, true, coef), B = outerNum(rng, 'B', r, p, 4, true, coef)
      if (A.c === 0 || B.c === 0 || A.M !== B.M) continue
      const prod = A.c * B.c * A.M, ratio = q(A.c, B.c)
      return {
        tex: `A = ${A.tex}, \\; B = ${B.tex}`,
        lines: [...A.lines, ...B.lines, `$A \\cdot B = ${wrapNeg(resTex(A.c, A.M))} \\cdot ${wrapNeg(resTex(B.c, B.M))} = ${A.c * B.c} \\cdot ${A.M} = ${prod}$, $\\frac{A}{B} = \\frac{${resTex(A.c, A.M)}}{${resTex(B.c, B.M)}} = ${qT(ratio)}$`],
        ok: close(A.n * B.n, prod) && close(A.n / B.n, qVal(ratio)),
      }
    }
  }
  const its = [part(), part()]
  return {
    text: `Calculați produsul $A \\cdot B$ și raportul $\\frac{A}{B}$, dacă: ${its.map((x, i) => `${L[i]}) $${x.tex}$`).join('; ')}.`,
    solution: lines('Calculăm fiecare număr: scoatem factorii de sub radicali din paranteză, adunăm, apoi înmulțim cu rădăcina din față. Cele două numere au același radical, deci $\\sqrt{x} \\cdot \\sqrt{x} = x$ și raportul lor este rațional.', ...its.map((x, i) => `${L[i]})\n\n${x.lines.join('\n\n')}`)),
    verify: () => its.every((x) => x.ok),
  }
}

/** p. 45, ex. 31 */
export function threeRatios(rng: Rng): Made {
  const [p, r] = twoPrimes(rng)
  const A = sumNum(rng, 'A', p, 5, true), B = sumNum(rng, 'B', r, 5, true), C = sumNum(rng, 'C', p * r, 5, true)
  const ac = q(A.c * C.c * p, B.c), bc = q(B.c * C.c * r, A.c)
  return {
    text: `Calculați rapoartele $\\frac{A \\cdot C}{B}$ și $\\frac{B \\cdot C}{A}$ după ce ați scos factorii de sub radical: $A = ${A.tex}$, $B = ${B.tex}$, $C = ${C.tex}$.`,
    solution: lines(
      'Scoatem factorii de sub radicali și adunăm coeficienții:',
      ...[A, B, C].flatMap((x) => x.lines),
      `Atunci $A \\cdot C = ${wrapNeg(resTex(A.c, p))} \\cdot ${wrapNeg(resTex(C.c, p * r))} = ${A.c * C.c}\\sqrt{${p * p * r}} = ${A.c * C.c * p}\\sqrt{${r}}$ și $\\frac{A \\cdot C}{B} = \\frac{${resTex(A.c * C.c * p, r)}}{${resTex(B.c, r)}} = ${qT(ac)}$.`,
      `$B \\cdot C = ${wrapNeg(resTex(B.c, r))} \\cdot ${wrapNeg(resTex(C.c, p * r))} = ${B.c * C.c}\\sqrt{${p * r * r}} = ${B.c * C.c * r}\\sqrt{${p}}$ și $\\frac{B \\cdot C}{A} = \\frac{${resTex(B.c * C.c * r, p)}}{${resTex(A.c, p)}} = ${qT(bc)}$.`,
    ),
    verify: () => close((A.n * C.n) / B.n, qVal(ac)) && close((B.n * C.n) / A.n, qVal(bc)),
  }
}

/** p. 45–47, ex. 32, 33, 37–39, 46, 48–50: combinations of two numbers */
export function combinationsOfTwo(rng: Rng): Made {
  const COMBOS: [number, number][][] = [
    [[1, 1], [1, -1]], [[1, 1], [2, 3]], [[-1, 1], [2, -3]], [[1, 1], [4, 3]], [[-1, 1], [4, 3]], [[1, 2], [1, 4]], [[1, 1], [3, -4]], [[1, 1], [3, 2]], [[1, -1], [3, -2]],
  ]
  const part = () => {
    for (;;) {
      const [p, r] = twoPrimes(rng)
      const kinds = ['outer', 'outer', 'coef', 'sum', 'plus'] as const
      const nm = pick(rng, [['a', 'b'], ['x', 'y']])
      const A = numberOfClass(rng, nm[0], p, r, pick(rng, kinds)), B = numberOfClass(rng, nm[1], p, r, pick(rng, kinds))
      if (A.M !== B.M || A.c === 0 || B.c === 0) continue
      const combos = pick(rng, COMBOS)
      const res = combos.map(([k1, k2]) => k1 * A.c + k2 * B.c)
      if (res.some((x) => x === 0)) continue
      const M = A.M
      return {
        tex: `${nm[0]} = ${A.tex} $ și $ ${nm[1]} = ${B.tex}`,
        head: combos.map(([k1, k2]) => `$${lin(k1, k2, nm[0], nm[1])}$`),
        lines: [
          ...A.lines, ...B.lines,
          ...combos.map(([k1, k2], i) => `$${lin(k1, k2, nm[0], nm[1])} = ${combTex([k1, k2], [resTex(A.c, M), resTex(B.c, M)])} = ${resTex(res[i], M)}$`),
        ],
        ok: combos.every(([k1, k2], i) => close(k1 * A.n + k2 * B.n, res[i] * Math.sqrt(M))),
      }
    }
  }
  const its = [part(), part()]
  return {
    text: its.map((x, i) => `${L[i]}) Calculați ${x.head.join(' și ')}, unde $${x.tex}$.`).join(' '),
    solution: lines('Aducem fiecare număr la forma $c\\sqrt{M}$: scoatem factorii de sub radicali, adunăm termenii din paranteze și înmulțim cu rădăcina din față. Apoi, cu același radical la ambele, facem combinațiile cerute adunând coeficienții.', ...its.map((x, i) => `${L[i]})\n\n${x.lines.join('\n\n')}`)),
    verify: () => its.every((x) => x.ok),
  }
}

/** p. 47–48, ex. 47, 51, 52, 53: αa + βb with plain sums */
export function linearCombination(rng: Rng): Made {
  const PAIRS: [number, number][] = [[9, 5], [7, -3], [4, 5], [5, -3], [2, -5], [8, 3], [4, 9], [3, -5], [5, 2], [6, -7]]
  const parts = shuffle(rng, [...PAIRS]).slice(0, 3).map(([k1, k2]) => {
    for (;;) {
      const m = pick(rng, [2, 3, 5, 6, 7])
      const nm: [string, string] = pick(rng, [['a', 'b'], ['x', 'y']])
      const A = sumNum(rng, nm[0], m, int(rng, 4, 5), true), B = sumNum(rng, nm[1], m, int(rng, 4, 5), true)
      const res = k1 * A.c + k2 * B.c
      if (res === 0 || Math.abs(res) > 150) continue
      return {
        head: `$n = ${lin(k1, k2, nm[0], nm[1])}$, unde $${nm[0]} = ${A.tex}$ și $${nm[1]} = ${B.tex}$`,
        sol: `${A.lines.join(' ')} ${B.lines.join(' ')} $n = ${lin(k1, k2, nm[0], nm[1])} = ${combTex([k1, k2], [resTex(A.c, m), resTex(B.c, m)])} = ${resTex(res, m)}$`,
        ok: close(k1 * A.n + k2 * B.n, res * Math.sqrt(m)),
      }
    }
  })
  return {
    text: `Calculați numărul $n$: ${parts.map((x, i) => `${L[i]}) ${x.head}`).join('; ')}.`,
    solution: lines('Scoatem factorii de sub radical în $a$ și $b$ și adunăm coeficienții; apoi înlocuim în expresia lui $n$ și restrângem.', ...parts.map((x, i) => `${L[i]}) ${x.sol}`)),
    verify: () => parts.every((x) => x.ok),
  }
}

/** p. 45–46, ex. 34, 35, 36, 40, 41 */
export function productOfTwo(rng: Rng): Made {
  const part = () => {
    for (;;) {
      const [p, r] = twoPrimes(rng)
      const style = pick(rng, ['sums', 'outer', 'plus'] as const)
      let A: Num, B: Num, sq: boolean
      if (style === 'sums') {
        A = sumNum(rng, 'a', p, int(rng, 4, 5), true)
        B = sumNum(rng, 'b', r, int(rng, 4, 5), true)
        sq = false
      } else if (style === 'outer') {
        A = outerNum(rng, 'a', p, r, 4, true, rng() < 0.4)
        B = outerNum(rng, 'b', r, p, 4, true, rng() < 0.4)
        sq = true
      } else {
        A = outerNum(rng, 'a', p * r, r, 4, true, false, true)
        B = outerNum(rng, 'b', p * r, r, 4, true, false, true)
        sq = true
      }
      if (A.c === 0 || B.c === 0 || Math.abs(A.c * B.c) > 3000) continue
      const prod = sq ? `${A.c * B.c} \\cdot ${A.M} = ${A.c * B.c * A.M}` : `${A.c * B.c}\\sqrt{${A.M * B.M}}`
      const resStr = sq ? A.c * B.c * A.M : null
      const mixedRes = sq ? String(resStr) : null
      let result = mixedRes ?? ''
      let numeric = resStr ?? 0
      let line = ''
      if (!sq) {
        const [u, M] = split(A.M * B.M)
        result = resTex(A.c * B.c * u, M)
        numeric = A.c * B.c * u * Math.sqrt(M)
        line = `$a \\cdot b = ${wrapNeg(resTex(A.c, A.M))} \\cdot ${wrapNeg(resTex(B.c, B.M))} = ${prod}${u > 1 ? ` = ${result}` : ''}$`
      } else line = `$a \\cdot b = ${wrapNeg(resTex(A.c, A.M))} \\cdot ${wrapNeg(resTex(B.c, B.M))} = ${prod}$`
      if (sq && A.M !== B.M) continue
      return { tex: `a = ${A.tex} $ și $ b = ${B.tex}`, lines: [...A.lines, ...B.lines, line], ok: close(A.n * B.n, numeric) }
    }
  }
  const its = [part(), part()]
  return {
    text: `Calculați produsul $a \\cdot b$: ${its.map((x, i) => `${L[i]}) $${x.tex}$`).join('; ')}.`,
    solution: lines('Calculăm separat $a$ și $b$: scoatem factorii de sub radicali, adunăm termenii asemenea și înmulțim cu rădăcina din față (și adunăm termenul rămas, dacă este). Apoi $c\\sqrt{x} \\cdot d\\sqrt{y} = cd\\sqrt{xy}$, cu factorii scoși la sfârșit.', ...its.map((x, i) => `${L[i]})\n\n${x.lines.join('\n\n')}`)),
    verify: () => its.every((x) => x.ok),
  }
}

/** p. 46, ex. 43–45: nested brackets */
export function nestedBraces(rng: Rng): Made {
  return fromTemplates(rng, [
    'K2 + r1 . (R1 - K0) - r0 . (R0 - R1)',
    'r2 + r1 . [r1 - n . (r1 - r0)]',
    'n + r0 . [r1 - n . (r1 - r0)]',
    'r1 + n . {r0 - n . [r1 - n . (r1 - r0)]}',
    'r0 + n . {-r1 + n . [r0 + n . (r1 - r0)]}',
    'r1 - n . {r0 - n . [r1 + n . (r0 - r1)] : 8}',
    'r1 + n . {r0 + n . [r1 + n . (r1 - r0)] : 5} - <r0/n>',
  ], 2, 'Efectuați calculele', 'Lucrăm din interior spre exterior: întâi parantezele rotunde, apoi cele drepte și acoladele; în fiecare facem întâi înmulțirile și împărțirile, apoi adunările și scăderile.', (s) => s.res.every((t) => t.c[1] <= 8))
}

/** p. 49, test I.3 */
export function fractionsOfBigRoots(rng: Rng): Made {
  return fromTemplates(rng, [
    '<R0 - R0/R0> - <R1 - R1/R1>',
    '<K0 - R0/K0> - <R1 - R1/K1>',
    '<R0 - R0/K0> + <R1 - R1/R1>',
  ], 2, 'Calculați', 'Scoatem factorii de sub radicali la numărător și la numitor; în fiecare fracție radicalul este același sus și jos, deci se simplifică: $\\frac{a\\sqrt{m}}{b\\sqrt{m}} = \\frac{a}{b}$. Apoi aducem fracțiile la același numitor.', (s) => s.res.every((t) => t.m === 1))
}

/** p. 49, test II.1 */
export function fractionsDividedByFraction(rng: Rng): Made {
  const part = () => {
    for (;;) {
      const m = pick(rng, [2, 3, 5])
      const ds = shuffle(rng, [2, 3, 4, 6, 8, 9, 12]).slice(0, 3)
      const ks = ds.map(() => int(rng, 1, 9))
      const sg = [1, pick(rng, [1, -1]), pick(rng, [1, -1])]
      if (ks.some((k, i) => gcd(k, ds[i]) === ds[i])) continue
      let S: Q = q(0)
      ds.forEach((d, i) => { S = qAdd(S, qMul(q(sg[i]), q(ks[i], d))) })
      if (S[0] === 0) continue
      const s = int(rng, 3, 12), e = int(rng, 1, 5)
      const frac = (i: number) => `\\frac{${ks[i]}}{${ds[i]}\\sqrt{${m}}}`
      const sum = ds.map((_, i) => (i === 0 ? '' : sg[i] < 0 ? ' - ' : ' + ') + frac(i)).join('')
      const L0 = ds.reduce((a, b) => (a * b) / gcd(a, b), 1)
      const inner = ds.map((d, i) => `${i === 0 ? '' : sg[i] < 0 ? ' - ' : ' + '}\\frac{${ks[i]}}{${d}}`).join('')
      const numer = ds.map((d, i) => `${i === 0 ? '' : sg[i] < 0 ? ' - ' : ' + '}${(ks[i] * L0) / d}`).join('')
      const Sn = ds.reduce((a, d, i) => a + sg[i] * (ks[i] * L0) / d, 0)
      const quo = qMul(S, q(s, e))
      const tex = `\\left(${sum}\\right) : \\frac{${e}}{\\sqrt{${s * s * m}}}`
      const nv = ds.reduce((a, d, i) => a + sg[i] * ks[i] / (d * Math.sqrt(m)), 0) / (e / Math.sqrt(s * s * m))
      return {
        tex,
        sol: `$${chain(sum, `\\frac{1}{\\sqrt{${m}}}\\left(${inner}\\right)`, `\\frac{1}{\\sqrt{${m}}} \\cdot \\frac{${numer}}{${L0}}`, `\\frac{${qT(S)}}{\\sqrt{${m}}}`)}$. Împărțitorul: $\\frac{${e}}{\\sqrt{${s * s * m}}} = \\frac{${e}}{${s}\\sqrt{${m}}}$. Deci $${chain(`\\frac{${qT(S)}}{\\sqrt{${m}}} : \\frac{${e}}{${s}\\sqrt{${m}}}`, `\\frac{${qT(S)}}{\\sqrt{${m}}} \\cdot \\frac{${s}\\sqrt{${m}}}{${e}}`, qT(quo))}$.`,
        ok: close(nv, qVal(quo)) && Sn / L0 !== undefined,
      }
    }
  }
  const x = part(), y = part()
  return {
    text: `Calculați: a) $${x.tex}$; b) $${y.tex}$.`,
    solution: lines('Dăm factor comun $\\frac{1}{\\sqrt{m}}$ în paranteză, calculăm fracțiile rămase (la același numitor), scoatem factorii de sub radicalul împărțitorului, apoi împărțirea devine înmulțire cu inversul.', `a) ${x.sol}`, `b) ${y.sol}`),
    verify: () => x.ok && y.ok,
  }
}

/** p. 49, test II.4 (and II.3) */
export function telescopingRoot(rng: Rng): Made {
  const kind = rng() < 0.55 ? 'sum' : 'even'
  const N = int(rng, 20, 400)
  const inner = `\\frac{1}{1 \\cdot 2} + \\frac{1}{2 \\cdot 3} + \\frac{1}{3 \\cdot 4} + \\ldots + \\frac{1}{${N} \\cdot ${N + 1}}`
  const head = kind === 'sum' ? `2\\left(1 + 2 + 3 + \\ldots + ${N}\\right)` : `2\\left(2 + 4 + 6 + \\ldots + ${2 * N}\\right)`
  const tex = `a = \\sqrt{${head}\\left(${inner}\\right)}`
  const sumTex = kind === 'sum' ? `1 + 2 + \\ldots + ${N} = \\frac{${N} \\cdot ${N + 1}}{2}` : `2 + 4 + \\ldots + ${2 * N} = 2\\left(1 + 2 + \\ldots + ${N}\\right) = ${N}\\cdot ${N + 1}`
  const res = kind === 'sum' ? `${N}` : `${N}\\sqrt{2}`
  const radicand = kind === 'sum' ? `2 \\cdot \\frac{${N} \\cdot ${N + 1}}{2} \\cdot \\frac{${N}}{${N + 1}}` : `2 \\cdot ${N} \\cdot ${N + 1} \\cdot \\frac{${N}}{${N + 1}}`
  const radSimple = kind === 'sum' ? `${N}^2` : `2 \\cdot ${N}^2`
  return {
    text: `Aflați valoarea numărului $${tex}$.`,
    solution: lines(
      `Suma din prima paranteză: $${sumTex}$.`,
      `Fiecare fracție se descompune, $\\frac{1}{k(k+1)} = \\frac{1}{k} - \\frac{1}{k+1}$, deci suma din a doua paranteză este $1 - \\frac{1}{${N + 1}} = \\frac{${N}}{${N + 1}}$.`,
      show(`a = \\sqrt{${radicand}} = \\sqrt{${radSimple}} = ${res}`),
    ),
    verify: () => {
      let s1 = 0, s2 = 0
      for (let k = 1; k <= N; k++) { s1 += kind === 'sum' ? k : 2 * k; s2 += 1 / (k * (k + 1)) }
      return close(Math.sqrt(2 * s1 * s2), kind === 'sum' ? N : N * Math.SQRT2)
    },
  }
}

/** p. 49, test II.3 */
export function harmonicRoot(rng: Rng): Made {
  const c = pick(rng, [2, 3, 4, 5, 6]), f = pick(rng, [2, 3, 4, 5, 6, 8]), u = pick(rng, [1, 2, 3])
  const n = c * f * u * u
  if (n < 6) return harmonicRoot(rng)
  const w = f * u
  const first = [1, 2, 3, 4, 5].map((k) => `\\frac{${c + k}}{${c * k}}`).join(' + ')
  const second = `1 + \\frac{1}{2} + \\frac{1}{3} + \\frac{1}{4} + \\frac{1}{5}`
  const tex = `\\sqrt{\\left[\\left(${first} + \\ldots + \\frac{${c + n}}{${c * n}}\\right) - \\left(${second} + \\ldots + \\frac{1}{${n}}\\right)\\right] \\cdot ${f}}`
  return {
    text: `Calculați: $${tex}$.`,
    solution: lines(
      `Fiecare fracție din prima sumă se scrie $\\frac{${c} + k}{${c}k} = \\frac{${c}}{${c}k} + \\frac{k}{${c}k} = \\frac{1}{k} + \\frac{1}{${c}}$, pentru $k = 1, 2, \\ldots, ${n}$. Deci prima sumă este $\\left(1 + \\frac{1}{2} + \\ldots + \\frac{1}{${n}}\\right) + ${n} \\cdot \\frac{1}{${c}}$.`,
      `Scăzând a doua sumă rămâne $${n} \\cdot \\frac{1}{${c}} = ${n / c}$.`,
      show(`\\sqrt{${n / c} \\cdot ${f}} = \\sqrt{${(n / c) * f}} = ${w}`),
    ),
    verify: () => {
      let s = 0
      for (let k = 1; k <= n; k++) s += (c + k) / (c * k) - 1 / k
      return close(Math.sqrt(s * f), w)
    },
  }
}

/** p. 49, test III.1 (the width as a periodic decimal part of the length) */
export function rectangleWithPeriodic(rng: Rng): Made {
  for (;;) {
    const d = pick(rng, [6, 9, 12, 15, 18, 30])
    const pnum = int(rng, 1, d - 1)
    if (gcd(pnum, d) !== 1) continue
    const ratio = q(pnum, d)
    const dec = qDec(ratio)
    if (!dec.includes('(')) continue
    const t = int(rng, 2, 9), m = pick(rng, [2, 3, 5, 6, 7])
    const c = d * t, w = pnum * t
    // 0{,}41(6) = (416 - 41)/900
    const mm = dec.match(/^(\d+)\{,\}(\d*)\((\d+)\)$/)!
    const [pre, per] = [mm[2], mm[3]]
    const big = Number(`${mm[1]}${pre}${per}`), small = Number(`${mm[1]}${pre}` || 0)
    const den = Number(`${'9'.repeat(per.length)}${'0'.repeat(pre.length)}`)
    const conv = `${dec} = \\frac{${big} - ${small}}{${den}} = \\frac{${big - small}}{${den}}${qT(ratio) === `\\frac{${big - small}}{${den}}` ? "" : " = " + qT(ratio)}`
    return {
      text: `Lungimea unui dreptunghi este egală cu $${c}\\sqrt{${m}}$ cm, iar lățimea dreptunghiului este $${dec}$ din lungime. Calculați aria dreptunghiului.`,
      solution: lines(
        `Scriem fracția zecimală periodică ca fracție ordinară: $${conv}$.`,
        `Lățimea: $\\ell = ${qT(ratio)} \\cdot ${c}\\sqrt{${m}} = ${w}\\sqrt{${m}}$ cm.`,
        show(`\\mathcal{A} = L \\cdot \\ell = ${c}\\sqrt{${m}} \\cdot ${w}\\sqrt{${m}} = ${c * w} \\cdot ${m} = ${c * w * m} \\text{ cm}^2`),
      ),
      verify: () => close(c * Math.sqrt(m) * (pnum / d) * c * Math.sqrt(m), c * w * m) && close(pnum / d, big / den - small / den) ,
      noFig: true,
    }
  }
}

/** p. 50, test III.2 */
export function nestedRootEquation(rng: Rng): Made {
  for (;;) {
    const c = pick(rng, [2, 3, 5]), k = pick(rng, [1, 2, 3]), a = int(rng, 2, 4), b = pick(rng, [2, 3, 4, 5, 6, 8, 10, 12])
    const x0 = c * k * k, w = c * k, V = b * w
    const [s, r] = split(V)
    if (r === 1) continue
    return {
      text: `Aflați valoarea numărului natural $x$, pentru care $${a}\\sqrt{${b}\\sqrt{${c}x}} = ${rootTex(a * s, r)}$.`,
      solution: lines(
        `Împărțim cu ${a}: $\\sqrt{${b}\\sqrt{${c}x}} = ${rootTex(s, r)}$, deoarece $${rootTex(a * s, r)} = ${a} \\cdot ${rootTex(s, r)}$.`,
        `Ridicăm la pătrat: $${b}\\sqrt{${c}x} = ${s * s} \\cdot ${r} = ${V}$, deci $\\sqrt{${c}x} = ${V} : ${b} = ${w}$.`,
        `Ridicăm din nou la pătrat: $${c}x = ${w * w}$, deci $x = ${w * w} : ${c} = ${x0}$.`,
        `Verificare: $${a}\\sqrt{${b}\\sqrt{${c} \\cdot ${x0}}} = ${a}\\sqrt{${b} \\cdot ${w}} = ${a}\\sqrt{${V}} = ${rootTex(a * s, r)}$.`,
      ),
      verify: () => close(a * Math.sqrt(b * Math.sqrt(c * x0)), a * s * Math.sqrt(r)) && Number.isInteger(x0),
    }
  }
}

/** p. 50, test III.4 */
export function isoscelesWithRoots(rng: Rng): Made {
  for (;;) {
    const m = pick(rng, [2, 3, 5, 6, 7]), a = int(rng, 3, 12)
    const P = int(rng, 2 * a + 1, 4 * a - 1)
    if ((P - a) % 2 || P === 3 * a) continue
    const leg = (P - a) / 2, base = P - 2 * a
    return {
      text: `Un triunghi isoscel are o latură cu lungimea de $${rootTex(a, m)}$ cm și perimetrul egal cu $\\sqrt{${P * P * m}}$ cm. Aflați lungimile celorlalte două laturi.`,
      solution: lines(
        `Perimetrul: $\\sqrt{${P * P * m}} = ${rootTex(P, m)}$ cm. Latura dată poate fi baza sau una din laturile egale.`,
        `Dacă este baza: laturile egale au câte $(${rootTex(P, m)} - ${rootTex(a, m)}) : 2 = ${rootTex(leg, m)}$ cm; triunghiul există, pentru că $${leg} + ${leg} = ${2 * leg} > ${a}$ (în coeficienți).`,
        `Dacă este una din laturile egale: cealaltă latură egală are $${rootTex(a, m)}$ cm, iar baza $${rootTex(P, m)} - 2 \\cdot ${rootTex(a, m)} = ${rootTex(base, m)}$ cm; triunghiul există, pentru că $${base} < ${2 * a}$ (în coeficienți).`,
        `Deci celelalte laturi sunt $${rootTex(leg, m)}$ cm și $${rootTex(leg, m)}$ cm, sau $${rootTex(a, m)}$ cm și $${rootTex(base, m)}$ cm.`,
      ),
      verify: () => close(a * Math.sqrt(m) + 2 * leg * Math.sqrt(m), Math.sqrt(P * P * m)) && close(2 * a * Math.sqrt(m) + base * Math.sqrt(m), Math.sqrt(P * P * m)) && 2 * leg > a && base < 2 * a && base > 0,
      noFig: true,
    }
  }
}

/** p. 49, test I.1 */
export function modulusEquation(rng: Rng): Made {
  const one = () => {
    for (;;) {
      const m = pick(rng, [2, 3, 5, 6, 7]), sb = int(rng, 2, 6), sc = int(rng, 2, 7), a = int(rng, 1, 4)
      if (sb === sc) continue
      const minus = rng() < 0.6
      const Nb = sb * sb * m, Nc = sc * sc * m
      const sign = minus ? -1 : 1
      // |a·x + sign·sb√m| = sc√m  ->  a·x = (−sign·sb ± sc)√m
      const x1 = q(-sign * sb + sc, a), x2 = q(-sign * sb - sc, a)
      if (x1[0] === 0 || x2[0] === 0) continue
      const cf = (c: Q) => (c[0] === 0 ? '0' : `${c[0] < 0 ? '-' : ''}${c[1] === 1 ? rootTex(Math.abs(c[0]), m) : `\\frac{${Math.abs(c[0]) === 1 ? '' : Math.abs(c[0])}\\sqrt{${m}}}{${c[1]}}`}`)
      const lhs = `\\left|${a === 1 ? '' : a}x ${minus ? '-' : '+'} \\sqrt{${Nb}}\\right| = \\sqrt{${Nc}}`
      const ev = (x: Q) => Math.abs(a * qVal(x) * Math.sqrt(m) + sign * sb * Math.sqrt(m)) - sc * Math.sqrt(m)
      return {
        tex: lhs,
        sol: `$\\sqrt{${Nb}} = ${rootTex(sb, m)}$, $\\sqrt{${Nc}} = ${rootTex(sc, m)}$. Din $\\left|${a === 1 ? '' : a}x ${minus ? '-' : '+'} ${rootTex(sb, m)}\\right| = ${rootTex(sc, m)}$ rezultă $${a === 1 ? '' : a}x ${minus ? '-' : '+'} ${rootTex(sb, m)} = ${rootTex(sc, m)}$, deci $x = ${cf(x1)}$, sau $${a === 1 ? '' : a}x ${minus ? '-' : '+'} ${rootTex(sb, m)} = -${rootTex(sc, m)}$, deci $x = ${cf(x2)}$. Mulțimea soluțiilor: $\\left\\{${cf(x1)}, ${cf(x2)}\\right\\}$.`,
        ok: Math.abs(ev(x1)) < 1e-9 && Math.abs(ev(x2)) < 1e-9,
      }
    }
  }
  const x = one(), y = one()
  return {
    text: `Aflați valorile lui $x$ pentru care: a) $${x.tex}$; b) $${y.tex}$.`,
    solution: lines('Un modul egal cu un număr pozitiv dă două cazuri: $|E| = k \\Rightarrow E = k$ sau $E = -k$. Scoatem întâi factorii de sub radicali și rezolvăm cele două ecuații de gradul I.', `a) ${x.sol}`, `b) ${y.sol}`),
    verify: () => x.ok && y.ok,
  }
}

/** p. 49, test I.2 */
export function modulusExpression(rng: Rng): Made {
  const a = pick(rng, [2, 3, 4, 5]), b = int(rng, 2, 12), d = int(rng, 2, 12), e = int(rng, 2, 9), f = int(rng, 3, 9)
  const res = int(rng, 1, 9)
  const g = b + d + e * f - res
  const E = (x: number) => Math.abs(-a * x * x - b) - Math.sqrt(a * a * x ** 4) + d + e * Math.abs(x - f) + e * x - g
  const tex = `E(x) = \\left|-${a}x^2 - ${b}\\right| - \\sqrt{${a * a}x^4} + ${d} + ${e}\\left|x - ${f}\\right| + ${e}x - ${g}`
  return {
    text: `Aflați valoarea expresiei $${tex}$, pentru $0 < x < ${f}$.`,
    solution: lines(
      `Pentru orice $x$, $-${a}x^2 - ${b} < 0$, deci $\\left|-${a}x^2 - ${b}\\right| = ${a}x^2 + ${b}$; $\\sqrt{${a * a}x^4} = \\sqrt{\\left(${a}x^2\\right)^2} = ${a}x^2$; pentru $x < ${f}$, $x - ${f} < 0$, deci $\\left|x - ${f}\\right| = ${f} - x$.`,
      show(`E(x) = ${a}x^2 + ${b} - ${a}x^2 + ${d} + ${e}(${f} - x) + ${e}x - ${g} = ${b} + ${d} + ${e * f} - ${g} = ${res}`),
    ),
    verify: () => [0.4, f / 3, f / 2, f - 0.3].every((x) => close(E(x), res)),
  }
}

/** p. 49, test I.4 */
export function productWithSum(rng: Rng): Made {
  const one = () => {
    for (;;) {
      const [p, r] = twoPrimes(rng)
      if (p * r > 35) continue
      const k2 = int(rng, 2, 9) * pick(rng, [1, -1]), k3 = int(rng, 2, 9) * pick(rng, [1, -1]), k1 = int(rng, 8, 60) * pick(rng, [1, -1])
      const tot = k1 + k2 * k3
      if (tot === 0) continue
      return {
        tex: `a \\cdot b = ${resTex(k1, p * r)}, \\; a = ${resTex(k2, p)} $ și $ c = ${resTex(k3, r)}`,
        sol: `$a(b + c) = ab + ac = ${resTex(k1, p * r)} + ${wrapNeg(resTex(k2, p))} \\cdot ${wrapNeg(resTex(k3, r))} = ${resTex(k1, p * r)} ${k2 * k3 < 0 ? '-' : '+'} ${Math.abs(k2 * k3)}\\sqrt{${p * r}} = ${resTex(tot, p * r)}$`,
        ok: close(k1 * Math.sqrt(p * r) + k2 * Math.sqrt(p) * k3 * Math.sqrt(r), tot * Math.sqrt(p * r)),
      }
    }
  }
  const x = one(), y = one()
  return {
    text: `Dacă: a) $${x.tex}$; b) $${y.tex}$, atunci cât este $a(b + c)$?`,
    solution: lines('Desfacem paranteza, $a(b + c) = ab + ac$, folosim produsul dat și calculăm $ac$ înmulțind coeficienții și radicalii: $\\sqrt{m} \\cdot \\sqrt{n} = \\sqrt{mn}$. Apoi adunăm termenii asemenea.', `a) ${x.sol}`, `b) ${y.sol}`),
    verify: () => x.ok && y.ok,
  }
}

/** p. 49, test I.5 */
export function compareRoots(rng: Rng): Made {
  const one = () => {
    for (;;) {
      const a = int(rng, 2, 9), m = pick(rng, [2, 3, 5, 6, 7, 10]), b = int(rng, 2, 9)
      const X = a * a * m
      const n0 = Math.round(X / (b * b)), n = n0 + pick(rng, [-1, 0, 1])
      const Y = b * b * n
      if (n < 2 || Number.isInteger(Math.sqrt(n)) || X === Y || Math.abs(X - Y) > 8 || a === b) continue
      const bigA = X > Y
      return {
        tex: `${a}\\sqrt{${m}} $ și $ ${b}\\sqrt{${n}}`,
        sol: `$\\left(${a}\\sqrt{${m}}\\right)^2 = ${a * a} \\cdot ${m} = ${X}$ și $\\left(${b}\\sqrt{${n}}\\right)^2 = ${b * b} \\cdot ${n} = ${Y}$. Cum $${X} ${bigA ? '>' : '<'} ${Y}$, numărul mai mare este $${bigA ? `${a}\\sqrt{${m}}` : `${b}\\sqrt{${n}}`}$.`,
        ok: (a * Math.sqrt(m) > b * Math.sqrt(n)) === bigA,
      }
    }
  }
  const x = one(), y = one()
  return {
    text: `Dintre numerele a) $${x.tex}$; b) $${y.tex}$, care este mai mare?`,
    solution: lines('Numerele sunt pozitive, deci le comparăm după pătratele lor: $a\\sqrt{m} > b\\sqrt{n} \\Leftrightarrow a^2 m > b^2 n$.', `a) ${x.sol}`, `b) ${y.sol}`),
    verify: () => x.ok && y.ok,
  }
}

/** p. 49, test I.6 */
export function inverseOfSquareRoot(rng: Rng): Made {
  const one = () => {
    for (;;) {
      const m = pick(rng, [2, 3, 5, 6, 7]), al = int(rng, 1, 3), be = int(rng, 1, 9)
      const X = al * al * m, Y = be * be
      if (X === Y) continue
      const first = rng() < 0.5
      const w = first ? `${rootTex(al, m)} - ${be}` : `${be} - ${rootTex(al, m)}`
      const dir = X > Y ? 1 : -1
      const e = dir * (first ? 1 : -1)
      const res = `${e < 0 ? '-' : ''}${par(w)} = ${e > 0 ? `${rootTex(al, m)} - ${be}` : `${be} - ${rootTex(al, m)}`}`.replace(/^-?\\left\(.*?\\right\) = /, '')
      const val = Math.abs(al * Math.sqrt(m) - be)
      return {
        tex: `\\frac{1}{\\sqrt{${par(w)}^2}}`,
        sol: `$\\sqrt{${par(w)}^2} = \\left|${w}\\right|$; $\\left(${rootTex(al, m)}\\right)^2 = ${X} ${X > Y ? '>' : '<'} ${Y} = ${be}^2$, deci $${rootTex(al, m)} ${X > Y ? '>' : '<'} ${be}$ și $\\left|${w}\\right| = ${res}$. Numărul este $\\frac{1}{${res}}$, iar inversul lui este $${res}$.`,
        ok: close(1 / (1 / val), val),
      }
    }
  }
  const x = one(), y = one()
  return {
    text: `Care este inversul numărului: a) $${x.tex}$; b) $${y.tex}$?`,
    solution: lines('Inversul lui $\\frac{1}{y}$ este $y$. Aici $y = \\sqrt{x^2} = |x|$, iar semnul lui $x$ îl aflăm comparând pătratele termenilor.', `a) ${x.sol}`, `b) ${y.sol}`),
    verify: () => x.ok && y.ok,
  }
}

/** p. 50, test III.3 */
export function zeroSumOfSquares(rng: Rng): Made {
  const m = pick(rng, [2, 3, 5, 6, 7])
  const ss = shuffle(rng, [2, 3, 4, 5, 6, 7, 8].filter((s) => s * s * m <= 600)).slice(0, 3)
  const Ns = ss.map((s) => s * s * m)
  const [nx, ny, nz] = pick(rng, [['x', 'y', 'z'], ['a', 'b', 'c']])
  const names = [nx, ny, nz]
  const signs = pick(rng, [[1, 1, 1], [1, 1, -1], [1, -1, 1]])
  const wanted = names.map((n, i) => `${i === 0 ? '' : signs[i] < 0 ? ' - ' : ' + '}${n}`).join('')
  const total = ss.reduce((s, x, i) => s + signs[i] * x, 0)
  const tex = names.map((n, i) => `${i === 0 ? '' : ' + '}\\sqrt{\\left(${n} - \\sqrt{${Ns[i]}}\\right)^2}`).join('')
  return {
    text: `Fie $${nx}, ${ny}, ${nz} \\in \\mathbb{R}$, astfel încât $${tex} \\leq 0$. Calculați $${wanted}$.`,
    solution: lines(
      `Radicalii de ordinul 2 sunt pozitivi sau nuli, deci suma lor nu poate fi mai mică decât $0$; din $\\leq 0$ rezultă că fiecare termen este $0$: $\\left|${nx} - \\sqrt{${Ns[0]}}\\right| = \\left|${ny} - \\sqrt{${Ns[1]}}\\right| = \\left|${nz} - \\sqrt{${Ns[2]}}\\right| = 0$.`,
      `Deci $${nx} = \\sqrt{${Ns[0]}} = ${rootTex(ss[0], m)}$, $${ny} = \\sqrt{${Ns[1]}} = ${rootTex(ss[1], m)}$, $${nz} = \\sqrt{${Ns[2]}} = ${rootTex(ss[2], m)}$.`,
      show(`${wanted} = ${ss.map((s, i) => `${i === 0 ? '' : signs[i] < 0 ? ' - ' : ' + '}${rootTex(s, m)}`).join('')} = ${resTex(total, m)}`),
    ),
    verify: () => close(ss.reduce((s, _x, i) => s + signs[i] * Math.sqrt(Ns[i]), 0), total * Math.sqrt(m)),
  }
}

/** p. 48, ex. 55 */
export function rationalUnknowns(rng: Rng): Made {
  for (;;) {
    const m = pick(rng, [2, 3, 5]), r = Math.ceil(Math.sqrt(m) + 1e-9) + pick(rng, [0, 1])
    const al = int(rng, 1, 3), be = int(rng, 1, 4), ga = int(rng, 1, 3)
    const A = q(int(rng, -8, 8), 2), B = q(int(rng, -6, 6))
    if (A[0] === 0 || B[0] === 0) continue
    const u = qAdd(qMul(q(al * be), A), qMul(q(-ga * r), B)), v = qAdd(qMul(q(al), A), qMul(q(ga), B))
    if (u[0] === 0 || v[0] === 0) continue
    const vTex = (x: Q) => `${x[0] < 0 ? '-' : '+'} ${x[1] === 1 ? rootTex(Math.abs(x[0]), m) : `\\frac{${Math.abs(x[0]) === 1 ? '' : Math.abs(x[0])}\\sqrt{${m}}}{${x[1]}}`}`
    const rhs = `${qT(u)} ${vTex(v)}`
    const aTex = `${al === 1 ? '' : al}a\\left(${be} + \\sqrt{${m}}\\right) - ${ga === 1 ? '' : ga}b\\left|\\sqrt{${m}} - ${r}\\right| = ${rhs}`
    const aVal = qDiv0(qAdd(u, qMul(q(r), v)), q(al * (be + r)))
    return {
      text: `Determinați numerele raționale $a$ și $b$, pentru care $${aTex}$.`,
      solution: lines(
        `Cum $\\sqrt{${m}} < ${r}$, $\\left|\\sqrt{${m}} - ${r}\\right| = ${r} - \\sqrt{${m}}$. Desfacem parantezele și grupăm partea rațională și pe cea cu $\\sqrt{${m}}$:`,
        show(`${al * be}a + ${al}a\\sqrt{${m}} - ${ga * r}b + ${ga}b\\sqrt{${m}} = \\left(${al * be}a - ${ga * r}b\\right) + \\left(${al}a + ${ga}b\\right)\\sqrt{${m}}`),
        `Deoarece $a$ și $b$ sunt raționale și $\\sqrt{${m}}$ este irațional, părțile rațională și irațională sunt egale respectiv:`,
        show(`\\begin{cases} ${al * be}a - ${ga * r}b = ${qT(u)} \\\\ ${al}a + ${ga}b = ${qT(v)} \\end{cases}`),
        `Din a doua, $${ga === 1 ? '' : ga}b = ${qT(v)} - ${al === 1 ? '' : al}a$; înlocuind în prima: $${al * (be + r)}a = ${qT(u)} + ${r} \\cdot ${wrapNeg(qT(v))}$, deci $a = ${qT(aVal)}$, iar $b = ${qT(B)}$.`,
      ),
      verify: () => {
        const av = qVal(A), bv = qVal(B)
        return close(al * av * (be + Math.sqrt(m)) - ga * bv * Math.abs(Math.sqrt(m) - r), qVal(u) + qVal(v) * Math.sqrt(m)) && close(qVal(aVal), av)
      },
    }
  }
}
const qDiv0 = (a: Q, b: Q): Q => q(a[0] * b[1], a[1] * b[0])

// ───────────────────────────── the kinds ─────────────────────────────

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-d-addsub', label: 'Mate 2000+: operații cu numere reale (adunare, scădere)', topic: 'Algebră', joins: 'vii-real-add-sub',
    forms: {
      1: [likeBrackets, sumAndDifference, threeNumbers, signedCombinations, rationalRatio, rootOfSquares],
      2: [manyRoots, bracketsOfRoots, weightedRoots, naturalRatio],
      3: [combinationsOfTwo, linearCombination, modulusEquation, modulusExpression, compareRoots, inverseOfSquareRoot, zeroSumOfSquares, rationalUnknowns],
    },
  },
  {
    id: 'vii-m2000-d-muldiv', label: 'Mate 2000+: operații cu numere reale (înmulțire, împărțire)', topic: 'Algebră', joins: 'vii-real-mul-div',
    forms: {
      1: [],
      2: [productsOfRoots, quotientsOfRoots, chainsAndPowers, rootTimesBracket, productsOfSums, quotientOfSums, bracketRoots, bracketsWithCoefficients, mixedWithRoots],
      3: [productAndRatio, threeRatios, productOfTwo, nestedBraces, fractionsOfBigRoots, fractionsDividedByFraction, telescopingRoot, harmonicRoot, rectangleWithPeriodic, nestedRootEquation, isoscelesWithRoots, productWithSum],
    },
  },
]
