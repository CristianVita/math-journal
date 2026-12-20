// Grade VII algebra after the workbook "Mate 2000+ Consolidare, partea a II-a" (Paralela 45), photographed by the user:
// chapter I, lesson 1 "Ecuatii de gradul I cu o necunoscuta" (pp. 5-16, ex. 1-44) and its tests (pp. 16-20: Testele 1-4 and the
// (Printed answers, pp. 171-172, compared on 20 Dec: no difference; every `verify` stays independent of them.)
// self-evaluation test). Levels by the stars: ex. 1-14 (* Intelegere) = 1, 15-26 (** Aplicare) = 2, 27-39 (*** Aprofundare) and
// 40-44 (**** Supermate) = 3; tests without stars = 3. Answers on pp. 171-172 (compared 20 Dec.); every `verify` solves the
// equation again on its own (the printed text is read back by `texVal`, or the unknown is brute-forced on a grid) and compares.
// No new kind: the equations join `vii-linear-eq` (grade7puisor11.ts), the ones with moduli join `vii-abs-order` (grade7puisor2.ts).
// Level 1: ex. 1 (values of x), 2 (sets of solutions), 3 (elementary, decimals, periodic decimals), 4 and 7 and 9 (equivalent
//   equations, with a parameter), 5 and 6 (the parameter for which a number is a solution), 8, 10-14 (brackets, in R and in N).
// Level 2: ex. 15-16 (nested brackets, in Z and in R), 17-18 (fractions), 19-21 (in Q, mixed numbers), 20 (mixed coefficients),
//   22-24 (brackets and fractions), 25 (radicals), 26 (radicals under a square root with a modulus).
// Level 3: ex. 27 (fractions inside fractions), 28 (geometric sum, telescoping products and sums), 40 (a sum with n terms),
//   41 (1/(1+2+..+k)), 42 and 44 (sums of squares equal to 0), 43 (a sum of square roots of odd sums); the tests: fractions with
//   five terms, big nested brackets, decimals, a proportion with decimals, equivalent equations with a parameter, equations with
//   radicals (p. 16 Test 1 I.1c, Test 2, Test 3 I.1c, p. 18 Test 4 I.4, II.3, II.5, p. 19 test I.2) and the odd-number telescoping sum (p. 19 II.4).
//   Moduli (kind `vii-m2000-s-abs`, all level 3 by the stars): ex. 29, 31 (|ax+b| = c, also without solutions), 29 e) f) (two proportional
//   moduli), 32-33 (||ax+b|-c| = d), 34-35 and 38 (p[q|ax+b|-r]-s = u), 36 (the same in Z), 37 and 39 (with x outside the modulus,
//   the x cancelling), and Test 1-4, test I.3, III.1, III.3.
// Left out: ex. 28 (the powers of 3 with n = 2020, kept as a parameter), p. 7 (the theory), ex. 3 a) as a plain exercise of ex. 1
//   (the same pattern), ex. 5 and 6 with several unknown letters, ex. 12 e) and 15-16 beyond the nested-bracket pattern (all
//   the same pattern), the multiple-choice items of Test 4 and of the self-evaluation test (the same equations as the others),
//   the "Aratati ca a este solutie" items of the tests (the same as `checkSolution` of the host kind).
// Book mistakes: none found (ex. 14 d) and 17 f) have a hard-to-read photo, their patterns were taken from the neighbours).
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { gcd, int, pick, shuffle, type Rng } from './tex'
import { q, qAdd, qDec, qDiv, qEq, qMul, qSub, qTex, qVal, type Q } from './ratUtil'
import { L } from './grade7puisor5'

type Form = (rng: Rng) => Made

// ───────────────────────────── helpers ─────────────────────────────

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const lcm = (a: number, b: number) => (a * b) / gcd(a, b)
const near = (a: number, b: number) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a), Math.abs(b))
const ST = (rng: Rng): 1 | -1 => (rng() < 0.5 ? 1 : -1)
const qabs = (a: Q): Q => [Math.abs(a[0]), a[1]]
const isOne = (a: Q) => a[0] === 1 && a[1] === 1
const par = (n: number) => (n < 0 ? `\\left(${n}\\right)` : `${n}`)
const retry = <T,>(n: number, f: () => T | undefined): T => {
  for (let i = 0; i < n; i++) {
    const r = f()
    if (r !== undefined) return r
  }
  throw new Error('no equation found')
}
/** a signed sum: [sign, magnitude text], the zero-length texts dropped */
const sx = (parts: [number, string][]) =>
  parts.filter(([, t]) => t !== '').map(([s, t], i) => (i === 0 ? (s < 0 ? '-' : '') : s < 0 ? ' - ' : ' + ') + t).join('')
const numSum = (ns: number[]) => sx(ns.map((n) => [n, `${Math.abs(n)}`] as [number, string]))
const cf = (n: number) => (n === 1 ? '' : n === -1 ? '-' : `${n}`)
const mt = (a: number, v = 'x') => (Math.abs(a) === 1 ? v : `${Math.abs(a)}${v}`)
const coefStr = (a: Q, style: 'plain' | 'dec' = 'plain') =>
  isOne(a) ? '' : style === 'dec' ? qDec(a) : a[1] === 1 ? `${a[0]}` : `\\frac{${a[0]}}{${a[1]}}`
const mixTex = (c: Q) => {
  const w = Math.floor(c[0] / c[1]), r = c[0] - w * c[1]
  return r === 0 ? `${w}` : w === 0 ? qTex(c) : `${w}\\frac{${r}}{${c[1]}}`
}
/** ax + b written as the book does */
function linTex(a: Q, b: Q, cf = false): string {
  const xp: [number, string] = [a[0], `${coefStr(qabs(a))}x`]
  const cp: [number, string] = [b[0], qTex(qabs(b))]
  const l2 = [...(a[0] !== 0 ? [xp] : []), ...(b[0] !== 0 ? [cp] : [])]
  if (cf) l2.reverse()
  return l2.length ? sx(l2) : '0'
}
const xcoef = (a: Q) => `${a[0] < 0 ? '-' : ''}${coefStr(qabs(a))}x`
const setTex = (xs: Q[]) => (xs.length ? `\\left\\{${xs.map(qTex).join('; ')}\\right\\}` : '\\varnothing')

/** the value of a printed expression (no moduli) at a number: the text is read back, independently of the builders */
function texVal(tex: string, x: number): number {
  let s = tex.replace(/\s+/g, '').replace(/\{,\}/g, '.').replace(/\\left|\\right/g, '').replace(/\\cdot/g, '*')
  s = s.replace(/\\\{/g, '(').replace(/\\\}/g, ')')
  for (let i = 0; i < 30; i++) {
    const at = s.indexOf('\\sqrt{')
    if (at < 0) break
    let depth = 0, j = at + 5
    for (; j < s.length; j++) {
      if (s[j] === '{') depth++
      else if (s[j] === '}' && --depth === 0) break
    }
    s = `${s.slice(0, at)}(Math.sqrt(${s.slice(at + 6, j)}))${s.slice(j + 1)}`
  }
  s = s.replace(/(\d+)\\frac\{(\d+)\}\{(\d+)\}/g, '($1+$2/$3)')
  for (let i = 0; i < 30 && /\\frac/.test(s); i++) s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))')
  s = s.replace(/\[/g, '(').replace(/\]/g, ')').replace(/:/g, '/').replace(/\^/g, '**')
  s = s.replace(/([\d)x])(?=[(x])/g, '$1*')
  return new Function('x', `"use strict"; return ${s}`)(x) as number
}

// ───────────────────────────── expressions in x, exact ─────────────────────────────

interface E { tex: string; ptex: string; ev: (x: Q) => Q; den: number }
interface T { s: 1 | -1; e: E }
const OPEN = ['(', '[', '\\{'], CLOSE = [')', ']', '\\}']
const radTx = (r?: number) => (r ? `\\sqrt{${r}}` : '')

const sumE = (ts: T[]): E => {
  const j = (f: (e: E) => string) => ts.map((t, i) => (i === 0 ? (t.s < 0 ? '-' : '') : t.s < 0 ? ' - ' : ' + ') + f(t.e)).join('')
  return {
    tex: j((e) => e.tex), ptex: j((e) => e.ptex),
    ev: (x) => ts.reduce((a, t) => (t.s > 0 ? qAdd(a, t.e.ev(x)) : qSub(a, t.e.ev(x))), q(0)),
    den: ts.reduce((a, t) => lcm(a, t.e.den), 1),
  }
}
const numE = (n: number): E => ({ tex: `${n}`, ptex: `${n}`, ev: () => q(n), den: 1 })
const mono = (a: Q, o: { dec?: boolean; rad?: number } = {}): E => {
  const c = coefStr(a, o.dec ? 'dec' : 'plain')
  return { tex: `${c}${radTx(o.rad)}x`, ptex: `${c}x`, ev: (x) => qMul(a, x), den: a[1] }
}
const cst = (c: Q, o: { style?: 'frac' | 'mixed' | 'dec'; rad?: number } = {}): E => {
  const t = o.style === 'dec' ? qDec(c) : o.style === 'mixed' ? mixTex(c) : qTex(c)
  return { tex: o.rad ? (isOne(c) ? radTx(o.rad) : `${t}${radTx(o.rad)}`) : t, ptex: t, ev: () => c, den: c[1] }
}
const qE = (c: Q, style: 'frac' | 'dec' = 'frac'): E => {
  const t = (c[0] < 0 ? '-' : '') + (style === 'dec' ? qDec(qabs(c)) : qTex(qabs(c)))
  return { tex: t, ptex: t, ev: () => c, den: c[1] }
}
const linE = (a: Q, b: Q, cf = false): E => {
  const t = linTex(a, b, cf)
  return { tex: t, ptex: t, ev: (x) => qAdd(qMul(a, x), b), den: lcm(a[1], b[1]) }
}
const fracE = (n: E, d: number): E => ({ tex: `\\frac{${n.tex}}{${d}}`, ptex: `\\frac{${n.ptex}}{${d}}`, ev: (x) => qDiv(n.ev(x), q(d)), den: d * n.den })
const kTex = (k: Q, style: 'plain' | 'mixed' | 'dec') => (isOne(k) ? '' : style === 'mixed' ? mixTex(k) : style === 'dec' ? qDec(k) : qTex(k))
const brE = (k: Q, inner: E, depth: number, o: { style?: 'plain' | 'mixed' | 'dec'; rad?: number } = {}): E => {
  const kt = kTex(k, o.style ?? 'plain')
  return {
    tex: `${kt}${radTx(o.rad)}${OPEN[depth]}${inner.tex}${CLOSE[depth]}`, ptex: `${kt}${OPEN[depth]}${inner.ptex}${CLOSE[depth]}`,
    ev: (x) => qMul(k, inner.ev(x)), den: lcm(k[1], inner.den),
  }
}
const divE = (inner: E, c: number): E => ({ tex: `(${inner.tex}):${c}`, ptex: `(${inner.ptex}):${c}`, ev: (x) => qDiv(inner.ev(x), q(c)), den: c * inner.den })
/** the smallest number that clears every denominator of l = r */
const clearD = (l: E, r: E) => [l, r].reduce((a, e) => lcm(a, lcm(e.ev(q(0))[1], qSub(e.ev(q(1)), e.ev(q(0)))[1])), 1)

/** the equation l = r + (the constant that makes x0 its solution) */
function closeEq(l: E, rTerms: T[], x0: Q, o: { style?: 'frac' | 'mixed' | 'dec'; int?: boolean; rad?: number; max?: number } = {}): { l: E; r: E } | undefined {
  const base = rTerms.length ? sumE(rTerms) : numE(0)
  const g0 = (x: Q) => qSub(l.ev(x), base.ev(x))
  const b0 = g0(q(0)), a = qSub(g0(q(1)), b0)
  if (a[0] === 0) return undefined
  const c = qAdd(qMul(a, x0), b0)
  if (o.int && c[1] !== 1) return undefined
  if (Math.abs(qVal(c)) > (o.max ?? 400)) return undefined
  const ts: T[] = c[0] === 0 ? rTerms : [...rTerms, { s: c[0] < 0 ? -1 : 1, e: cst(qabs(c), { style: o.style, rad: o.rad }) }]
  return { l, r: ts.length ? sumE(ts) : numE(0) }
}
const solveQ = (l: E, r: E): Q => {
  const g = (x: Q) => qSub(l.ev(x), r.ev(x))
  const b = g(q(0)), a = qSub(g(q(1)), b)
  if (a[0] === 0) throw new Error('degenerate')
  return qDiv([-b[0], b[1]], a)
}

// ───────────────────────────── random equations ─────────────────────────────

/** ax ± b in a random order, inside a bracket */
function flat(rng: Rng, maxA: number, maxB: number): E {
  const ts: T[] = [{ s: rng() < 0.85 ? 1 : -1, e: mono(q(int(rng, 1, maxA))) }, { s: ST(rng), e: cst(q(int(rng, 1, maxB))) }]
  if (rng() < 0.3) ts.reverse()
  return sumE(ts)
}
interface EqOpt { nL: number; nR: number; depth: number; depthR?: number; maxK: number; maxA: number; maxB: number; max?: number }
function bracketTerm(rng: Rng, depth: number, o: EqOpt): E {
  const k = int(rng, 1, o.maxK)
  let inner: E
  if (depth === 0) inner = flat(rng, o.maxA, o.maxB)
  else {
    const other: E = rng() < 0.5 ? mono(q(int(rng, 1, o.maxA))) : cst(q(int(rng, 1, o.maxB)))
    const ts: T[] = [{ s: 1, e: bracketTerm(rng, depth - 1, o) }, { s: ST(rng), e: other }]
    if (rng() < 0.45) ts.push({ s: ST(rng), e: bracketTerm(rng, depth - 1, o) })
    inner = sumE(ts)
  }
  return brE(q(k), inner, depth)
}
function sideTerms(rng: Rng, n: number, depth: number, o: EqOpt): T[] {
  const ts: T[] = []
  for (let i = 0; i < n; i++) {
    const r = rng()
    const e = r < 0.65 || i === 0 ? bracketTerm(rng, i === 0 ? depth : int(rng, 0, depth), o) : r < 0.85 ? mono(q(int(rng, 1, o.maxA))) : cst(q(int(rng, 1, o.maxB * 2)))
    ts.push({ s: i === 0 ? (rng() < 0.85 ? 1 : -1) : ST(rng), e })
  }
  return ts
}
function buildEq(rng: Rng, x0: Q, o: EqOpt): { l: E; r: E } {
  return retry(300, () => {
    const l = sumE(sideTerms(rng, o.nL, o.depth, o))
    const res = closeEq(l, o.nR > 0 ? sideTerms(rng, o.nR, o.depthR ?? o.depth, o) : [], x0, { int: true, max: o.max })
    return res && res.l.tex !== res.r.tex ? res : undefined
  })
}

interface FracOpt { nL: number; nR: number; dens: number[]; maxLcm: number; style?: 'frac' | 'mixed'; maxA?: number; bracketNum?: boolean; wholes?: boolean }
function fracTerm(rng: Rng, o: FracOpt): E {
  const r = rng(), d = pick(rng, o.dens), mA = o.maxA ?? 9
  if (r < 0.62) {
    const num = o.bracketNum && rng() < 0.25 ? brE(q(int(rng, 2, 6)), flat(rng, 3, 9), 0) : linE(q(int(rng, 1, mA) * ST(rng)), q(int(rng, 1, 12) * ST(rng)), rng() < 0.2)
    return fracE(num, d)
  }
  if (r < 0.82 || o.wholes === false) return fracE(mono(q(int(rng, 1, 3))), d)
  return cst(q(int(rng, 1, 8)))
}
function fracSide(rng: Rng, n: number, o: FracOpt): T[] {
  return Array.from({ length: n }, (_, i) => ({ s: (i === 0 ? 1 : ST(rng)) as 1 | -1, e: fracTerm(rng, o) }))
}
function buildFracEq(rng: Rng, x0: Q, o: FracOpt): { l: E; r: E } {
  return retry(400, () => {
    const l = sumE(fracSide(rng, o.nL, o))
    const res = closeEq(l, fracSide(rng, o.nR, o), x0, { style: o.style, max: 200 })
    if (!res) return undefined
    const D = clearD(res.l, res.r)
    return D <= o.maxLcm && D > 1 && res.l.tex !== res.r.tex ? res : undefined
  })
}

// ───────────────────────────── items and solutions ─────────────────────────────

interface Item { txt: string; sol: string; ok: () => boolean }
function steps(l: E, r: E, x0: Q): string {
  const D = clearD(l, r), dq = q(D)
  const l0 = qMul(l.ev(q(0)), dq), l1 = qMul(qSub(l.ev(q(1)), l.ev(q(0))), dq)
  const r0 = qMul(r.ev(q(0)), dq), r1 = qMul(qSub(r.ev(q(1)), r.ev(q(0))), dq)
  const a = qSub(l1, r1), b = qSub(r0, l0)
  const head = D > 1 ? `Înmulțim cu $${D}$ (pentru a elimina numitorii), desfacem parantezele și reducem termenii asemenea: ` : 'Desfacem parantezele și reducem termenii asemenea: '
  return `${head}$${linTex(l1, l0)} = ${linTex(r1, r0)}$. Trecem termenii cu $x$ în stânga și numerele în dreapta: $${xcoef(a)} = ${qTex(b)}$${xcoef(a) === 'x' ? '.' : `, deci $x = ${qTex(x0)}$.`}`
}
function eqItem(l: E, r: E, o: { x0?: Q; rad?: number; float?: boolean; extra?: () => boolean } = {}): Item {
  const x0 = o.x0 ?? solveQ(l, r)
  const pre = o.rad ? `Toți termenii conțin factorul $\\sqrt{${o.rad}}$; împărțim ambii membri ai ecuației la $\\sqrt{${o.rad}}$: $${l.ptex} = ${r.ptex}$. ` : ''
  return {
    txt: `$${l.tex} = ${r.tex}$`,
    sol: `${pre}${steps(l, r, x0)} Deci $S = \\{${qTex(x0)}\\}$.`,
    ok: () => {
      const x = qVal(x0)
      const g = (v: Q) => qSub(l.ev(v), r.ev(v))
      const a = qSub(g(q(1)), g(q(0)))
      return a[0] !== 0 && qEq(g(x0), q(0)) && (o.float === false || near(texVal(l.tex, x), texVal(r.tex, x))) && (o.extra ? o.extra() : true)
    },
  }
}
function made(intro: string, its: Item[]): Made {
  return {
    text: `${intro} ${its.length > 1 ? its.map((t, i) => `${L[i]}) ${t.txt}`).join('; ') : its[0].txt}.`,
    solution: lines(...its.map((t, i) => (its.length > 1 ? `${L[i]}) ${t.sol}` : t.sol))),
    verify: () => its.every((t) => t.ok()),
    noFig: true,
  }
}
type EqGen = (rng: Rng) => Item
function eqForm(name: string, intro: string, count: number, gens: EqGen | EqGen[]): Form {
  const f: Form = (rng) => {
    const its = Array.isArray(gens) ? shuffle(rng, gens).slice(0, count).map((g) => g(rng)) : Array.from({ length: count }, () => gens(rng))
    return made(intro, its)
  }
  Object.defineProperty(f, 'name', { value: name })
  return f
}
const x0pm = (rng: Rng, lo: number, hi: number): Q => q(int(rng, lo, hi) * ST(rng))
const IN_R = 'Rezolvați în mulțimea $\\mathbb{R}$ ecuațiile:'

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 8, ex. 1: ax + b = c, the values of x */
export const valuesOfX = eqForm('valuesOfX', 'Determinați valorile reale ale lui $x$ pentru care egalitățile de mai jos sunt adevărate:', 4, (rng) =>
  retry(50, () => {
    const l = linE(q(int(rng, 2, 9) * ST(rng)), q(int(rng, 1, 15) * ST(rng)), rng() < 0.15)
    const res = closeEq(l, [], x0pm(rng, 0, 9))
    return res ? eqItem(res.l, res.r) : undefined
  }))

/** p. 8, ex. 2: ax + b = cx + d, the set of solutions */
export const setOfSolutions = eqForm('setOfSolutions', 'Stabiliți mulțimea soluțiilor pentru fiecare ecuație în parte:', 4, (rng) =>
  retry(50, () => {
    const l = linE(q(int(rng, 1, 7)), q(int(rng, 1, 15) * ST(rng)))
    const res = closeEq(l, [{ s: ST(rng), e: mono(q(int(rng, 1, 7))) }], x0pm(rng, 0, 9))
    return res ? eqItem(res.l, res.r) : undefined
  }))

const elem = (rng: Rng, build: (x0: Q) => { l: E; rt: T[]; int?: boolean }): Item =>
  retry(100, () => {
    const x0 = x0pm(rng, 1, 9), { l, rt, int: i } = build(x0)
    const res = closeEq(l, rt, x0, { int: i ?? true })
    return res ? eqItem(res.l, res.r, { x0 }) : undefined
  })
/** p. 8, ex. 3 a)-m): elementary equations of several shapes */
export const elementaryEq = eqForm('elementaryEq', 'Rezolvați ecuațiile:', 4, [
  (rng) => elem(rng, () => ({ l: sumE([{ s: -1, e: mono(q(int(rng, 2, 9))) }, { s: 1, e: cst(q(int(rng, 1, 20))) }]), rt: [] })),
  (rng) => elem(rng, () => ({ l: brE(q(int(rng, 2, 7)), flat(rng, 4, 9), 0), rt: [] })),
  (rng) => elem(rng, () => ({ l: sumE([{ s: 1, e: cst(q(int(rng, 1, 20))) }, { s: -1, e: brE(q(int(rng, 2, 6)), flat(rng, 4, 8), 0) }]), rt: [] })),
  (rng) => elem(rng, () => ({ l: divE(flat(rng, 4, 9), int(rng, 2, 6)), rt: [] })),
  (rng) => elem(rng, () => ({ l: fracE(brE(q(int(rng, 2, 5)), flat(rng, 3, 7), 0), int(rng, 2, 4)), rt: [{ s: 1, e: mono(q(int(rng, 1, 6))) }] })),
  (rng) => elem(rng, () => ({ l: sumE([{ s: 1, e: brE(q(int(rng, 2, 6)), flat(rng, 4, 8), 0) }, { s: -1, e: cst(q(int(rng, 1, 15))) }]), rt: [{ s: 1, e: mono(q(int(rng, 1, 5))) }] })),
])

/** p. 8, ex. 3 n), p), r): decimals and periodic decimals */
export const decimalEq = eqForm('decimalEq', 'Rezolvați ecuațiile:', 3, [
  // 2,5 - 3(1,5x + 2) = 4,8
  (rng) => retry(100, () => {
    const x0 = x0pm(rng, 1, 8), c = q(int(rng, 11, 49), 10), d = q(int(rng, 11, 29), 10)
    if (c[1] === 1 || d[1] === 1) return undefined
    const l = sumE([{ s: 1, e: cst(c, { style: 'dec' }) }, { s: -1, e: brE(q(int(rng, 2, 5)), sumE([{ s: 1, e: mono(d, { dec: true }) }, { s: 1, e: cst(q(int(rng, 1, 6))) }]), 0) }])
    const res = closeEq(l, [], x0, { style: 'dec' })
    return res ? eqItem(res.l, res.r, { x0 }) : undefined
  }),
  // 2x + 1/3 = -0,(6)
  (rng) => retry(100, () => {
    const k = int(rng, 2, 6), m = int(rng, 2, 6), dq = q(-int(rng, 1, 8), 9)
    const x0 = qDiv(qSub(dq, q(1, m)), q(k))
    if (x0[1] > 40) return undefined
    const l = sumE([{ s: 1, e: mono(q(k)) }, { s: 1, e: cst(q(1, m)) }]), r = qE(dq, 'dec')
    const per = `${qDec(qabs(dq))} = ${qTex(qabs(dq))}`
    const it = eqItem(l, r, { x0, float: false, extra: () => near(k * qVal(x0) + 1 / m, qVal(dq)) })
    return { ...it, sol: `Scriem fracția periodică: $${per}$. ${it.sol}` }
  }),
  // 2x + 1/2 = -0,75 + (1/3)x
  (rng) => retry(100, () => {
    const k = int(rng, 2, 5), m = int(rng, 2, 6), n = int(rng, 2, 6), d = q(int(rng, 1, 9) * 25, 100)
    const l = sumE([{ s: 1, e: mono(q(k)) }, { s: 1, e: cst(q(1, m)) }])
    const r = sumE([{ s: -1, e: cst(d, { style: 'dec' }) }, { s: 1, e: mono(q(1, n)) }])
    const g = (x: Q) => qSub(l.ev(x), r.ev(x))
    if (qSub(g(q(1)), g(q(0)))[0] === 0) return undefined
    const x0 = solveQ(l, r)
    if (x0[1] > 40) return undefined
    return eqItem(l, r, { x0 })
  }),
])

/** p. 8, ex. 4: show that two equations are equivalent */
export const equivalentShow: Form = (rng) => {
  const its: Item[] = Array.from({ length: 3 }, () => {
    const x0 = x0pm(rng, 1, 9)
    const e1 = retry(50, () => closeEq(linE(q(int(rng, 2, 9) * ST(rng)), q(int(rng, 1, 15) * ST(rng))), [], x0))!
    const e2 = rng() < 0.5 ? buildEq(rng, x0, { nL: 1, nR: 1, depth: 0, maxK: 7, maxA: 4, maxB: 9 }) : retry(50, () => closeEq(linE(q(int(rng, 2, 9)), q(int(rng, 1, 9) * ST(rng))), [{ s: ST(rng), e: mono(q(int(rng, 1, 8))) }], x0))!
    const i1 = eqItem(e1.l, e1.r, { x0 }), i2 = eqItem(e2.l, e2.r, { x0 })
    return {
      txt: `$${e1.l.tex} = ${e1.r.tex}$ și $${e2.l.tex} = ${e2.r.tex}$`,
      sol: `Prima ecuație: ${i1.sol} A doua ecuație: ${i2.sol} Ecuațiile au aceeași mulțime de soluții, $S = \\{${qTex(x0)}\\}$, deci sunt echivalente.`,
      ok: () => i1.ok() && i2.ok(),
    }
  })
  return made('Arătați că următoarele ecuații sunt echivalente:', its)
}

/** the equation A(m + B)x + C mx + D = E m + F with the number x0 a solution for m = m0: p. 8, ex. 5 */
export const unknownCoefM: Form = (rng) =>
  retry(200, () => {
    const A = int(rng, 2, 6), B = int(rng, 1, 5) * ST(rng), C = int(rng, 1, 6) * ST(rng), D = int(rng, 1, 15) * ST(rng), E = int(rng, 1, 8) * ST(rng)
    const x0 = int(rng, 1, 6) * ST(rng), m0 = int(rng, 1, 6) * ST(rng)
    const K = A * x0 + C * x0 - E
    if (K === 0) return undefined
    const F = m0 * K + D + A * B * x0
    if (Math.abs(F) > 90) return undefined
    const eq = (xs: string) => `${sx([[1, `${A}(m ${B < 0 ? '-' : '+'} ${Math.abs(B)})${xs}`], [C, `${mt(C, 'm')}${xs}`], [D, `${Math.abs(D)}`]])} = ${sx([[E, mt(E, 'm')], [F, F === 0 ? '' : `${Math.abs(F)}`]])}`
    const rhs = F - D - A * B * x0
    const ev = (m: number, x: number) => A * (m + B) * x + C * m * x + D - E * m - F
    return {
      text: `Determinați valoarea numărului real $m$, știind că $${x0}$ este soluție a ecuației: $${eq('x')}$.`,
      solution: lines(
        `Dacă $${x0}$ este soluție, înlocuind $x = ${x0}$ obținem egalitatea adevărată: $${eq(`\\cdot ${par(x0)}`)}$.`,
        `Desfacem parantezele și grupăm termenii cu $m$ în stânga: $(${numSum([A * x0, C * x0, -E])})m = ${numSum([F, -D, -A * B * x0])}$, adică $${K}m = ${rhs}$.`,
        `Deci $m = ${m0}$.`,
      ),
      verify: () => K !== 0 && ev(m0, x0) === 0 && ev(m0 + 1, x0) !== 0 && rhs === m0 * K,
      noFig: true,
    } as Made
  })

/** p. 8, ex. 6: alpha x + beta + sigma a (px + q) = gamma a x + delta has the solution x0 */
export const unknownCoefA: Form = (rng) =>
  retry(200, () => {
    const al = int(rng, 1, 7) * ST(rng), be = int(rng, 1, 12) * ST(rng), sg = ST(rng), p = int(rng, 1, 3), qq = int(rng, 1, 7) * ST(rng), ga = int(rng, 1, 5) * ST(rng)
    const x0 = int(rng, 1, 7) * ST(rng), a0 = int(rng, 1, 6) * ST(rng)
    const K = sg * (p * x0 + qq) - ga * x0
    if (K === 0) return undefined
    const de = al * x0 + be + a0 * K
    if (Math.abs(de) > 80) return undefined
    const inner = (v: string) => `${p === 1 ? '' : p}${v}${qq < 0 ? ' - ' : ' + '}${Math.abs(qq)}`
    const eq = `${sx([[al, mt(al)], [be, `${Math.abs(be)}`], [sg, `a(${inner('x')})`]])} = ${sx([[ga, `${Math.abs(ga) === 1 ? '' : Math.abs(ga)}ax`], [de, de === 0 ? '' : `${Math.abs(de)}`]])}`
    const ev = (a: number, x: number) => al * x + be + sg * a * (p * x + qq) - ga * a * x - de
    const c0 = al * x0 + be, Lk = sg * (p * x0 + qq)
    return {
      text: `Determinați numărul real $a$ pentru care ecuația $${eq}$ are soluția $${x0}$.`,
      solution: lines(
        `Înlocuim $x = ${x0}$: $${sx([[al, `${Math.abs(al) === 1 ? '' : `${Math.abs(al)}\\cdot `}${par(x0)}`], [be, `${Math.abs(be)}`], [sg, `a(${p === 1 ? '' : `${p}\\cdot `}${par(x0)}${qq < 0 ? ' - ' : ' + '}${Math.abs(qq)})`]])} = ${sx([[ga, `${Math.abs(ga) === 1 ? '' : `${Math.abs(ga)}\\cdot `}a\\cdot ${par(x0)}`], [de, de === 0 ? '' : `${Math.abs(de)}`]])}$.`,
        `Calculăm: $${c0} ${Lk < 0 ? '-' : '+'} ${Math.abs(Lk)}a = ${ga * x0}a ${de < 0 ? '-' : '+'} ${Math.abs(de)}$, deci $${K}a = ${de - c0}$.`,
        `Deci $a = ${a0}$.`,
      ),
      verify: () => K !== 0 && ev(a0, x0) === 0 && ev(a0 + 1, x0) !== 0,
      noFig: true,
    } as Made
  })

/** p. 9, ex. 7 and 9: the values of m for which two equations are equivalent: u mx - (m + v)x + w = t m + z */
export const equivalentParam: Form = (rng) =>
  retry(200, () => {
    const x0 = int(rng, 1, 8) * ST(rng)
    const e1 = buildEq(rng, q(x0), { nL: 2, nR: 1, depth: 0, maxK: 5, maxA: 4, maxB: 9 })
    const u = int(rng, 2, 6), v = int(rng, 1, 9) * ST(rng), w = int(rng, 1, 15) * ST(rng), t = int(rng, 1, 7) * ST(rng), m0 = int(rng, 1, 6) * ST(rng)
    const K = (u - 1) * x0 - t, cx = (u - 1) * m0 - v
    if (K === 0 || cx === 0) return undefined
    const z = cx * x0 + w - t * m0
    if (Math.abs(z) > 90) return undefined
    const eq2 = (m: string, x: string) => `${sx([[1, `${u}${m}${x}`], [-1, `(${m} ${v < 0 ? '-' : '+'} ${Math.abs(v)})${x}`], [w, `${Math.abs(w)}`]])} = ${sx([[t, mt(t, m)], [z, z === 0 ? '' : `${Math.abs(z)}`]])}`
    const f = (m: number, x: number) => u * m * x - (m + v) * x + w - t * m - z
    const rhsK = z - w + v * x0
    return {
      text: `Determinați valoarea reală a numărului $m$, știind că ecuațiile următoare sunt echivalente: $${e1.l.tex} = ${e1.r.tex}$ și $${eq2('m', 'x')}$.`,
      solution: lines(
        `Prima ecuație: ${steps(e1.l, e1.r, q(x0))}`,
        `Ecuațiile sunt echivalente, deci $${x0}$ este soluție și pentru a doua: $${eq2('m', `\\cdot ${par(x0)}`)}$, adică $${K}m = ${rhsK}$ și $m = ${m0}$.`,
        `Verificare: pentru $m = ${m0}$ a doua ecuație are coeficientul lui $x$ egal cu $${cx}$ (nenul), deci are o singură soluție, $x = ${x0}$.`,
      ),
      verify: () => K * m0 === rhsK && f(m0, x0) === 0 && cx !== 0 && f(m0 + 1, x0) !== 0 && eqItem(e1.l, e1.r, { x0: q(x0) }).ok() && near((t * m0 + z - w) / cx, x0),
      noFig: true,
    } as Made
  })

/** p. 9, ex. 8 and 10-11: brackets, in R */
export const bracketsR = eqForm('bracketsR', IN_R, 3, (rng) => {
  const x0 = x0pm(rng, 0, 9), nL = int(rng, 2, 3), nR = int(rng, 1, 2)
  const e = buildEq(rng, x0, { nL, nR, depth: 0, maxK: 7, maxA: 5, maxB: 9 })
  return eqItem(e.l, e.r, { x0 })
})
/** p. 10, ex. 12: brackets, in N */
export const bracketsN = eqForm('bracketsN', 'Rezolvați în mulțimea numerelor naturale ecuațiile:', 2, (rng) => {
  const x0 = q(int(rng, 1, 12)), e = buildEq(rng, x0, { nL: 3, nR: int(rng, 1, 2), depth: 0, maxK: 9, maxA: 6, maxB: 12 })
  return eqItem(e.l, e.r, { x0 })
})

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 10, ex. 15: nested brackets, in Z */
export const nestedZ = eqForm('nestedZ', 'Rezolvați ecuațiile următoare în mulțimea numerelor întregi:', 2, (rng) => {
  const x0 = x0pm(rng, 0, 8), e = buildEq(rng, x0, { nL: 2, nR: 1, depth: 1, maxK: 6, maxA: 4, maxB: 7, max: 600 })
  return eqItem(e.l, e.r, { x0 })
})
/** p. 10, ex. 16: nested brackets of three kinds, in R */
export const nestedR = eqForm('nestedR', 'Rezolvați ecuațiile următoare în mulțimea numerelor reale:', 2, (rng) => {
  const x0 = x0pm(rng, 0, 7), e = buildEq(rng, x0, { nL: int(rng, 1, 2), nR: 1, depth: 2, depthR: 1, maxK: 4, maxA: 4, maxB: 6, max: 900 })
  return eqItem(e.l, e.r, { x0 })
})
/** p. 10-11, ex. 17 and 18: fractions with linear numerators, in R */
export const fractionsSimple = eqForm('fractionsSimple', IN_R, 2, (rng) => {
  const x0 = x0pm(rng, 0, 7), e = buildFracEq(rng, x0, { nL: int(rng, 3, 4), nR: int(rng, 2, 3), dens: [2, 3, 4, 5, 6, 8, 10, 12, 15], maxLcm: 60 })
  return eqItem(e.l, e.r, { x0 })
})
/** p. 11-12, ex. 19-21: the same in Q, the solution a fraction, mixed numbers */
export const fractionsQ = eqForm('fractionsQ', 'Rezolvați în mulțimea $\\mathbb{Q}$ ecuațiile:', 2, (rng) => {
  const x0 = q(int(rng, 1, 13) * ST(rng), pick(rng, [1, 2, 2, 3, 5])), e = buildFracEq(rng, x0, { nL: 3, nR: int(rng, 2, 3), dens: [2, 3, 4, 5, 6, 10, 15], maxLcm: 60, style: 'mixed' })
  return eqItem(e.l, e.r, { x0 })
})
/** p. 11, ex. 20: brackets with whole and mixed number coefficients next to fractions */
export const fractionsMixedCoef = eqForm('fractionsMixedCoef', 'Rezolvați în mulțimea $\\mathbb{Q}$ ecuațiile:', 2, (rng) =>
  retry(300, () => {
    const x0 = q(int(rng, 1, 12) * ST(rng), pick(rng, [1, 1, 2, 3]))
    const d = () => pick(rng, [2, 3, 4, 5, 6, 10])
    const mixedK = (): Q => pick(rng, [q(3, 2), q(4, 3), q(5, 2), q(7, 3), q(5, 3), q(9, 4)])
    const l = sumE([
      { s: 1, e: brE(q(int(rng, 2, 5)), flat(rng, 2, 6), 0) },
      { s: ST(rng), e: fracE(linE(q(int(rng, 1, 7)), q(int(rng, 1, 9) * ST(rng))), d()) },
    ])
    const rt: T[] = [{ s: 1, e: brE(mixedK(), flat(rng, 1, 7), 0, { style: 'mixed' }) }, { s: ST(rng), e: fracE(linE(q(int(rng, 1, 7)), q(int(rng, 1, 9) * ST(rng))), d()) }]
    const res = closeEq(l, rt, x0, { style: 'mixed', max: 200 })
    return res && clearD(res.l, res.r) <= 60 ? eqItem(res.l, res.r, { x0 }) : undefined
  }))
/** p. 12-13, ex. 22-24: fractions inside brackets inside brackets */
export const bracketedFractions = eqForm('bracketedFractions', 'Rezolvați ecuația următoare în mulțimea numerelor reale:', 1, (rng) =>
  retry(500, () => {
    const dn = () => pick(rng, [2, 3, 4, 5, 6, 9])
    const x0 = q(int(rng, 0, 7) * ST(rng))
    const small = (): E => fracE(linE(q(int(rng, 1, 5) * ST(rng)), q(int(rng, 1, 9) * ST(rng)), rng() < 0.25), dn())
    const lvl0 = sumE([{ s: 1, e: small() }, { s: ST(rng), e: fracE(mono(q(1)), dn()) }])
    const lvl1 = sumE([{ s: 1, e: small() }, { s: ST(rng), e: brE(pick(rng, [q(2), q(3), q(1, 2), q(3, 2), q(3, 4)]), lvl0, 0) }])
    const l = sumE([{ s: 1, e: brE(pick(rng, [q(2), q(3), q(1, 2), q(2, 3)]), lvl1, 1) }])
    const res = closeEq(l, [{ s: 1, e: small() }], x0, { max: 120 })
    return res && clearD(res.l, res.r) <= 240 ? eqItem(res.l, res.r, { x0 }) : undefined
  }))

/** p. 13, ex. 25 a), f), g): every term has the same radical */
export const radicalSame = eqForm('radicalSame', IN_R, 2, (rng) =>
  retry(200, () => {
    const r = pick(rng, [2, 3, 5, 6, 7, 10]), x0 = x0pm(rng, 0, 6)
    const l = sumE([
      { s: 1, e: brE(q(int(rng, 1, 5)), flat(rng, 1, 5), 0, { rad: r }) },
      { s: ST(rng), e: rng() < 0.5 ? brE(q(int(rng, 1, 5)), flat(rng, 1, 5), 0, { rad: r }) : mono(q(int(rng, 2, 6)), { rad: r }) },
    ])
    const res = closeEq(l, [{ s: 1, e: brE(q(int(rng, 1, 4)), flat(rng, 1, 4), 0, { rad: r }) }], x0, { rad: r, int: true, max: 100 })
    return res ? eqItem(res.l, res.r, { x0, rad: r }) : undefined
  }))

/** p. 13, ex. 25 b), c), e), g): a root of a product in the constants, the solution is p\sqrt{s}/q */
export const radicalMixed: Form = (rng) =>
  retry(300, () => {
    const [r, s] = shuffle(rng, [2, 3, 5, 7]).slice(0, 2)
    const a = int(rng, 1, 5) * ST(rng), b = int(rng, 1, 5) * ST(rng), c = int(rng, 1, 6) * ST(rng), e = int(rng, 1, 5) * ST(rng), f = int(rng, 1, 5) * ST(rng), g = int(rng, 1, 4) * ST(rng)
    const den = a - e + g, num = f * e - a * b - c
    if (den === 0 || num === 0) return undefined
    const co = q(num, den), rs = r * s
    const ctx = (k: Q) => `${coefStr(qabs(k))}\\sqrt{${s}}`
    const left = sx([[a, `${mt(a, '')}\\sqrt{${r}}(x ${b < 0 ? '-' : '+'} ${mt(b, '')}\\sqrt{${s}})`], [c, `${mt(c, '')}\\sqrt{${rs}}`]])
    const right = sx([[e, `${mt(e, '')}\\sqrt{${r}}(x ${f < 0 ? '-' : '+'} ${mt(f, '')}\\sqrt{${s}})`], [-g, `${mt(g, '')}\\sqrt{${r}}x`]])
    const text = `${left} = ${right}`
    const xval = qVal(co) * Math.sqrt(s)
    const ans = `x = ${co[0] < 0 ? '-' : ''}${co[1] === 1 ? ctx(qabs(co)) : `\\frac{${Math.abs(co[0]) === 1 ? '' : Math.abs(co[0])}\\sqrt{${s}}}{${co[1]}}`}`
    return {
      text: `Rezolvați în mulțimea numerelor reale ecuația $${text}$.`,
      solution: lines(
        `Desfacem parantezele, folosind $\\sqrt{${r}} \\cdot \\sqrt{${s}} = \\sqrt{${rs}}$: $${sx([[a, `${mt(a, '')}\\sqrt{${r}}x`], [a * b, `${mt(a * b, '')}\\sqrt{${rs}}`], [c, `${mt(c, '')}\\sqrt{${rs}}`]])} = ${sx([[e, `${mt(e, '')}\\sqrt{${r}}x`], [e * f, `${mt(e * f, '')}\\sqrt{${rs}}`], [-g, `${mt(g, '')}\\sqrt{${r}}x`]])}$.`,
        `Grupăm termenii cu $x$ în stânga și pe cei cu $\\sqrt{${rs}}$ în dreapta: $${cf(den)}\\sqrt{${r}}x = ${cf(num)}\\sqrt{${rs}}$.`,
        `Împărțim la $${cf(den)}\\sqrt{${r}}$: $${ans}$. Deci $S = \\left\\{${ans.replace('x = ', '')}\\right\\}$.`,
      ),
      verify: () => near(texVal(left, xval), texVal(right, xval)) && !near(texVal(left, xval + 1), texVal(right, xval + 1)),
      noFig: true,
    } as Made
  })

/** p. 13, ex. 26 f)-k): x\sqrt{(\sqrt r - c)^2} + \sqrt{(\sqrt r - c)^2} = x\sqrt{(c + \sqrt r)^2} - \sqrt{(c + \sqrt r)^2} */
export const radicalAbsSq: Form = (rng) =>
  retry(100, () => {
    const r = pick(rng, [2, 3, 5, 6, 7, 10, 11]), c = int(rng, 1, 6)
    const small = c * c < r, sw = rng() < 0.5, k = int(rng, 1, 3)
    const u = `${sw ? `\\sqrt{${r}} - ${c}` : `${c} - \\sqrt{${r}}`}`, v = `${c} + \\sqrt{${r}}`
    const kk = k === 1 ? '' : `${k}`
    const text = `${kk}x\\sqrt{(${u})^2} + ${kk}\\sqrt{(${u})^2} = ${kk}x\\sqrt{(${v})^2} - ${kk}\\sqrt{(${v})^2}`
    const uv = Math.abs(Math.sqrt(r) - c), vv = c + Math.sqrt(r), xv = (uv + vv) / (vv - uv)
    const ans = small ? `\\frac{\\sqrt{${r}}}{${c}}` : `\\frac{${c}\\sqrt{${r}}}{${r}}`
    return {
      text: `Rezolvați în mulțimea numerelor reale ecuația $${text}$.`,
      solution: lines(
        `$\\sqrt{a^2} = |a|$, deci $\\sqrt{(${u})^2} = |${u}| = ${small ? `\\sqrt{${r}} - ${c}` : `${c} - \\sqrt{${r}}`}$, deoarece $\\sqrt{${r}} ${small ? '>' : '<'} ${c}$ (${r} ${small ? '>' : '<'} ${c * c}); iar $\\sqrt{(${v})^2} = ${v}$, un număr pozitiv.`,
        `Notăm $u = |${u}|$ și $v = ${v}$. Ecuația devine $${kk}xu + ${kk}u = ${kk}xv - ${kk}v$, adică $${kk}x(u - v) = -${kk}(u + v)$, deci $x = \\frac{u + v}{v - u}$.`,
        small
          ? `$u + v = \\sqrt{${r}} - ${c} + ${c} + \\sqrt{${r}} = 2\\sqrt{${r}}$ și $v - u = ${c} + \\sqrt{${r}} - \\sqrt{${r}} + ${c} = ${2 * c}$, deci $x = \\frac{2\\sqrt{${r}}}{${2 * c}} = ${ans}$.`
          : `$u + v = ${c} - \\sqrt{${r}} + ${c} + \\sqrt{${r}} = ${2 * c}$ și $v - u = ${c} + \\sqrt{${r}} - ${c} + \\sqrt{${r}} = 2\\sqrt{${r}}$, deci $x = \\frac{${2 * c}}{2\\sqrt{${r}}} = \\frac{${c}}{\\sqrt{${r}}} = ${ans}$.`,
      ),
      verify: () => {
        const f = (x: number) => k * x * Math.abs(Math.sqrt(r) - c) + k * Math.abs(Math.sqrt(r) - c) - k * x * vv + k * vv
        const xs = small ? Math.sqrt(r) / c : c / Math.sqrt(r)
        return near(f(xs), 0) && near(xs, xv) && !near(f(xs + 1), 0)
      },
      noFig: true,
    } as Made
  })

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 14, ex. 27: fractions inside fractions */
export const fractionsInFractions = eqForm('fractionsInFractions', 'Rezolvați în mulțimea $\\mathbb{Q}$ ecuația:', 1, (rng) =>
  retry(500, () => {
    const dn = () => pick(rng, [2, 3, 4, 5, 6, 9, 10])
    const x0 = q(int(rng, 0, 8) * ST(rng), pick(rng, [1, 1, 2]))
    const half = linE(q(1), q(1, 2)), thirds = linE(q(int(rng, 1, 3)), q(int(rng, 1, 5) * ST(rng), 2))
    let l: E, rt: T[]
    if (rng() < 0.5) {
      const inner = sumE([{ s: 1, e: fracE(mono(q(1)), dn()) }, { s: -1, e: fracE(half, dn()) }])
      l = sumE([{ s: 1, e: fracE(mono(q(1)), dn()) }, { s: -1, e: brE(q(1, int(rng, 2, 4)), inner, 0) }])
      rt = [{ s: 1, e: fracE(linE(q(-1), q(1)), dn()) }]
    } else {
      const inner = sumE([{ s: 1, e: mono(q(1)) }, { s: -1, e: fracE(linE(q(1), q(int(rng, 1, 4))), dn()) }])
      l = sumE([{ s: 1, e: cst(q(1)) }, { s: -1, e: brE(q(1, int(rng, 2, 4)), inner, 0) }])
      rt = [{ s: 1, e: fracE(mono(q(1)), 2) }, { s: -1, e: fracE(sumE([{ s: 1, e: mono(q(2)) }, { s: -1, e: fracE(thirds, dn()) }]), dn()) }]
    }
    const res = closeEq(l, rt, x0, { max: 200 })
    return res && clearD(res.l, res.r) <= 400 ? eqItem(res.l, res.r, { x0 }) : undefined
  }))

/** p. 16, test 1 II.2, p. 17 test 2 III.1, p. 18 test 4 III.2, p. 19 I.6: five or six fractions */
export const fractionsLong = eqForm('fractionsLong', IN_R, 1, (rng) => {
  const x0 = x0pm(rng, 0, 6), e = buildFracEq(rng, x0, { nL: 3, nR: 3, dens: [2, 3, 4, 6, 10, 12, 15, 20], maxLcm: 60, bracketNum: true, maxA: 7 })
  return eqItem(e.l, e.r, { x0 })
})
/** p. 20, III.2 and p. 18, III.2: brackets in brackets in brackets */
export const nestedBig = eqForm('nestedBig', 'Rezolvați în mulțimea numerelor reale ecuația:', 1, (rng) => {
  const x0 = x0pm(rng, 0, 6), e = buildEq(rng, x0, { nL: 1, nR: 2, depth: 2, depthR: 1, maxK: 4, maxA: 6, maxB: 9, max: 1500 })
  return eqItem(e.l, e.r, { x0 })
})
/** p. 18, II.3 and the tests: 0,5(2x + 7) - 0,3(3x - 8) = 0,9x - 0,2(3x - 5) + 1,3 */
export const decimalBrackets = eqForm('decimalBrackets', 'Determinați soluția reală a ecuației:', 1, (rng) =>
  retry(300, () => {
    const x0 = x0pm(rng, 0, 12), dc = (): Q => q(int(rng, 1, 9), 10)
    const l = sumE([{ s: 1, e: brE(dc(), flat(rng, 4, 9), 0, { style: 'dec' }) }, { s: -1, e: brE(dc(), flat(rng, 4, 9), 0, { style: 'dec' }) }])
    const res = closeEq(l, [{ s: 1, e: mono(dc(), { dec: true }) }, { s: -1, e: brE(dc(), flat(rng, 4, 9), 0, { style: 'dec' }) }], x0, { style: 'dec', max: 60 })
    return res && res.r.tex.length < 90 ? eqItem(res.l, res.r, { x0 }) : undefined
  }))

/** p. 19, I.5: 8,4/(12 - x) = 1,4/3 */
export const proportionDecimal: Form = (rng) => {
  const dec = (n: number) => (n % 10 === 0 ? `${n / 10}` : `${Math.floor(n / 10)}{,}${n % 10}`)
  const [d, k, f, c] = retry(100, () => {
    const d10 = int(rng, 11, 39), k = int(rng, 2, 9), f = int(rng, 2, 9), c = int(rng, 5, 30)
    return d10 % 10 !== 0 ? [d10, k, f, c] : undefined
  })
  const a10 = k * d, x0 = c - k * f
  return {
    text: `Aflați soluția rațională a ecuației $\\frac{${dec(a10)}}{${c} - x} = \\frac{${dec(d)}}{${f}}$ $(x \\neq ${c})$.`,
    solution: lines(
      `Aplicăm proprietatea proporțiilor: $${dec(a10)} \\cdot ${f} = ${dec(d)} \\cdot (${c} - x)$.`,
      `$${dec(a10)} : ${dec(d)} = ${k}$, deci $${c} - x = ${k} \\cdot ${f} = ${k * f}$.`,
      `$x = ${c} - ${k * f} = ${x0}$, valoare diferită de $${c}$. Deci $S = \\{${x0}\\}$.`,
    ),
    verify: () => c !== x0 && near((a10 / 10) / (c - x0), (d / 10) / f),
    noFig: true,
  }
}

/** p. 17, test 3 I.5: 4x + 7 - 3(x - 2) = ... equivalent to 2mx - 3(m - 3)x + 4 = 3(2m + 3) - 15 */
export const equivalentParamTest: Form = (rng) =>
  retry(300, () => {
    const x0 = int(rng, 1, 8) * ST(rng)
    const e1 = buildEq(rng, q(x0), { nL: 2, nR: 2, depth: 0, maxK: 5, maxA: 4, maxB: 9 })
    const a = int(rng, 2, 6), b = int(rng, 2, 5), c = int(rng, 1, 5) * ST(rng), d = int(rng, 1, 12) * ST(rng), ee = int(rng, 2, 5), ff = int(rng, 1, 3)
    const m0 = int(rng, 1, 6) * ST(rng)
    const K = (a - b) * x0 - ee * ff, cx = (a - b) * m0 + b * c
    if (K === 0 || cx === 0) return undefined
    const g = (m0 * K + b * c * x0 + d) / ee
    if (!Number.isInteger(g) || Math.abs(g) > 20) return undefined
    const f = (m: number, x: number) => a * m * x - b * (m - c) * x + d - ee * (ff * m + g)
    const eq2 = (m: string, x: string) => `${sx([[1, `${a}${m}${x}`], [-1, `${b}(${m} ${c < 0 ? '+' : '-'} ${Math.abs(c)})${x}`], [d, `${Math.abs(d)}`]])} = ${ee}(${mt(ff, m)} ${g < 0 ? '-' : '+'} ${Math.abs(g)})`
    return {
      text: `Determinați valoarea numărului real $m$, pentru care ecuațiile de mai jos sunt echivalente: $${e1.l.tex} = ${e1.r.tex}$ și $${eq2('m', 'x')}$.`,
      solution: lines(
        `Prima ecuație: ${steps(e1.l, e1.r, q(x0))}`,
        `Ecuațiile fiind echivalente, $${x0}$ este soluție și a celei de-a doua: $${eq2('m', `\\cdot ${par(x0)}`)}$.`,
        `Desfacem parantezele: $${K}m ${b * c * x0 + d < 0 ? '-' : '+'} ${Math.abs(b * c * x0 + d)} = ${ee * g}$, deci $${K}m = ${ee * g - b * c * x0 - d}$ și $m = ${m0}$.`,
        `Pentru $m = ${m0}$ coeficientul lui $x$ din a doua ecuație este $${cx}$, nenul: ecuația are o singură soluție, $x = ${x0}$.`,
      ),
      verify: () => f(m0, x0) === 0 && K !== 0 && cx !== 0 && f(m0 + 1, x0) !== 0 && eqItem(e1.l, e1.r, { x0: q(x0) }).ok() && ee * g - b * c * x0 - d === K * m0,
      noFig: true,
    } as Made
  })

/** p. 14, ex. 28 a): x \cdot b^N = (b^N - 1) : (1 + 1/b + ... + 1/b^{N-1}) */
export const geoPowers: Form = (rng) => {
  const b = int(rng, 2, 7), n = int(rng, 6, 16)
  const S = Array.from({ length: n }, (_, i) => b ** -i).reduce((p, c) => p + c, 0)
  return {
    text: `Rezolvați în mulțimea $\\mathbb{Q}$ ecuația $x \\cdot ${b}^{${n}} = \\left(${b}^{${n}} - 1\\right) : \\left(1 + \\frac{1}{${b}} + \\frac{1}{${b}^{2}} + \\frac{1}{${b}^{3}} + \\ldots + \\frac{1}{${b}^{${n - 1}}}\\right)$.`,
    solution: lines(
      `Notăm $S = 1 + \\frac{1}{${b}} + \\ldots + \\frac{1}{${b}^{${n - 1}}}$. Înmulțim cu $${b}^{${n - 1}}$: $${b}^{${n - 1}} \\cdot S = ${b}^{${n - 1}} + ${b}^{${n - 2}} + \\ldots + ${b} + 1 = \\frac{${b}^{${n}} - 1}{${b - 1}}$.`,
      `Deci $S = \\frac{${b}^{${n}} - 1}{${b - 1} \\cdot ${b}^{${n - 1}}}$ și $\\left(${b}^{${n}} - 1\\right) : S = ${b - 1} \\cdot ${b}^{${n - 1}}$.`,
      `Ecuația devine $x \\cdot ${b}^{${n}} = ${b - 1} \\cdot ${b}^{${n - 1}}$, deci $x = \\frac{${b - 1}}{${b}}$.`,
    ),
    verify: () => near((b ** n - 1) / S / b ** n, (b - 1) / b) && !near((b ** n - 1) / S / b ** n, 1),
    noFig: true,
  }
}
/** p. 14, ex. 28 b): x(1 - 1/2)(1 - 1/3)...(1 - 1/n) = k/n */
export const productTelescope: Form = (rng) => {
  const n = int(rng, 9, 99), k = int(rng, 1, 9), x0 = k
  let p = 1
  for (let j = 2; j <= n; j++) p *= 1 - 1 / j
  return {
    text: `Rezolvați în mulțimea $\\mathbb{Q}$ ecuația $x\\left(1 - \\frac{1}{2}\\right)\\left(1 - \\frac{1}{3}\\right)\\left(1 - \\frac{1}{4}\\right) \\cdot \\ldots \\cdot \\left(1 - \\frac{1}{${n}}\\right) = ${qTex(q(k, n))}$.`,
    solution: lines(
      `Fiecare paranteză este $1 - \\frac{1}{j} = \\frac{j - 1}{j}$, deci produsul este $\\frac{1}{2} \\cdot \\frac{2}{3} \\cdot \\frac{3}{4} \\cdot \\ldots \\cdot \\frac{${n - 1}}{${n}} = \\frac{1}{${n}}$ (numărătorii și numitorii se reduc).`,
      `Ecuația devine $x \\cdot \\frac{1}{${n}} = ${qTex(q(k, n))}$, deci $x = ${x0}$.`,
    ),
    verify: () => near(x0 * p, k / n) && near(p, 1 / n),
    noFig: true,
  }
}
/** p. 14, ex. 28 c): x(-1/(1*2) - 1/(2*3) - ... - 1/((n-1)n)) = -k(n-1)/n */
export const sumTelescope: Form = (rng) => {
  const n = int(rng, 8, 60), k = int(rng, 1, 9)
  let S = 0
  for (let j = 1; j < n; j++) S += 1 / (j * (j + 1))
  return {
    text: `Rezolvați în mulțimea $\\mathbb{Q}$ ecuația $x\\left(-\\frac{1}{1 \\cdot 2} - \\frac{1}{2 \\cdot 3} - \\frac{1}{3 \\cdot 4} - \\ldots - \\frac{1}{${n - 1} \\cdot ${n}}\\right) = ${qTex(q(-k * (n - 1), n))}$.`,
    solution: lines(
      `$\\frac{1}{j(j+1)} = \\frac{1}{j} - \\frac{1}{j+1}$, deci $\\frac{1}{1 \\cdot 2} + \\frac{1}{2 \\cdot 3} + \\ldots + \\frac{1}{${n - 1} \\cdot ${n}} = 1 - \\frac{1}{${n}} = \\frac{${n - 1}}{${n}}$.`,
      `Ecuația devine $x \\cdot \\left(-\\frac{${n - 1}}{${n}}\\right) = ${qTex(q(-k * (n - 1), n))}$, deci $x = ${k}$.`,
    ),
    verify: () => near(S, (n - 1) / n) && near(k * -S, -k * (n - 1) / n),
    noFig: true,
  }
}
/** p. 19, II.4: x(1/(1*3) + 1/(3*5) + ... + 1/(61*63)) = 2 - 64/63 */
export const oddTelescope: Form = (rng) =>
  retry(100, () => {
    const m = int(rng, 8, 45), x0 = int(rng, 2, 9), fr = q(x0 * (m + 1), 2 * m + 1)
    if (fr[1] === 1) return undefined
    let S = 0
    for (let j = 1; j <= m; j++) S += 1 / ((2 * j - 1) * (2 * j + 1))
    return {
      text: `Determinați soluția ecuației $x\\left(\\frac{1}{1 \\cdot 3} + \\frac{1}{3 \\cdot 5} + \\frac{1}{5 \\cdot 7} + \\ldots + \\frac{1}{${2 * m - 1} \\cdot ${2 * m + 1}}\\right) = ${x0} - ${qTex(fr)}$.`,
      solution: lines(
        `$\\frac{1}{(2j-1)(2j+1)} = \\frac{1}{2}\\left(\\frac{1}{2j-1} - \\frac{1}{2j+1}\\right)$, deci suma din paranteză este $\\frac{1}{2}\\left(1 - \\frac{1}{${2 * m + 1}}\\right) = \\frac{${m}}{${2 * m + 1}}$.`,
        `Membrul drept: $${x0} - ${qTex(fr)} = ${qTex(q(x0 * m, 2 * m + 1))}$.`,
        `Ecuația devine $x \\cdot \\frac{${m}}{${2 * m + 1}} = ${qTex(q(x0 * m, 2 * m + 1))}$, deci $x = ${x0}$.`,
      ),
      verify: () => near(S, m / (2 * m + 1)) && near(x0 * S, x0 - qVal(fr)),
      noFig: true,
    } as Made
  })
/** p. 15, ex. 41: 1 + 1/(1+2) + ... + 1/(1+2+...+x) = p/q, x natural */
export const sumOneOver: Form = (rng) => {
  const x0 = int(rng, 6, 80), fr = q(2 * x0, x0 + 1)
  const S = (n: number) => Array.from({ length: n }, (_, i) => 2 / ((i + 1) * (i + 2))).reduce((a, b) => a + b, 0)
  return {
    text: `Rezolvați în mulțimea numerelor naturale ecuația $1 + \\frac{1}{1+2} + \\frac{1}{1+2+3} + \\frac{1}{1+2+3+4} + \\ldots + \\frac{1}{1+2+3+\\ldots+x} = ${qTex(fr)}$.`,
    solution: lines(
      `$1 + 2 + \\ldots + k = \\frac{k(k+1)}{2}$, deci $\\frac{1}{1+2+\\ldots+k} = \\frac{2}{k(k+1)} = 2\\left(\\frac{1}{k} - \\frac{1}{k+1}\\right)$.`,
      `Suma din membrul stâng este $2\\left(1 - \\frac{1}{x+1}\\right) = \\frac{2x}{x+1}$.`,
      `$\\frac{2x}{x+1} = ${qTex(fr)} \\Rightarrow ${2 * fr[1]}x = ${fr[0]}(x + 1) \\Rightarrow ${2 * fr[1] - fr[0]}x = ${fr[0]} \\Rightarrow x = ${x0}$.`,
    ),
    verify: () => near(S(x0), qVal(fr)) && !near(S(x0 + 1), qVal(fr)) && !near(S(x0 - 1), qVal(fr)) && (2 * fr[1] - fr[0]) * x0 === fr[0],
    noFig: true,
  }
}
/** p. 15, ex. 40: (cx+1)/2 + (cx+2)/3 + ... + (cx+n)/(n+1) = n */
export const sumSeriesN: Form = (rng) => {
  const c = int(rng, 2, 6), n = int(rng, 6, 40)
  const S = (x: number) => Array.from({ length: n }, (_, i) => (c * x + i + 1) / (i + 2)).reduce((a, b) => a + b, 0)
  return {
    text: `Rezolvați în mulțimea numerelor raționale ecuația $\\frac{${c}x+1}{2} + \\frac{${c}x+2}{3} + \\frac{${c}x+3}{4} + \\frac{${c}x+4}{5} + \\ldots + \\frac{${c}x+${n - 1}}{${n}} + \\frac{${c}x+${n}}{${n + 1}} = ${n}$, unde $n = ${n}$.`,
    solution: lines(
      `Scriem fiecare fracție $\\frac{${c}x+k}{k+1} = \\frac{${c}x - 1}{k+1} + 1$. Cei $${n}$ de $1$ se adună la $${n}$.`,
      `Ecuația devine $(${c}x - 1)\\left(\\frac{1}{2} + \\frac{1}{3} + \\ldots + \\frac{1}{${n + 1}}\\right) + ${n} = ${n}$, adică $(${c}x - 1) \\cdot H = 0$ cu $H > 0$.`,
      `Deci $${c}x - 1 = 0$ și $x = \\frac{1}{${c}}$.`,
    ),
    verify: () => near(S(1 / c), n) && !near(S(1 / c + 0.5), n),
    noFig: true,
  }
}
/** p. 16, ex. 43: sqrt(1) + sqrt(1+3) + ... + sqrt(1+3+...+(2x+3)) = N(N+1)/2 */
export const nestedRootsSum: Form = (rng) => {
  const x0 = int(rng, 18, 220), N = x0 + 2, P = (N * (N + 1)) / 2
  return {
    text: `Rezolvați în mulțimea numerelor naturale ecuația $\\sqrt{1} + \\sqrt{1+3} + \\sqrt{1+3+5} + \\sqrt{1+3+5+7} + \\ldots + \\sqrt{1+3+5+\\ldots+(2x+3)} = ${P}$.`,
    solution: lines(
      `Suma primelor $k$ numere impare este $k^2$, deci $\\sqrt{1+3+\\ldots+(2k-1)} = \\sqrt{k^2} = k$. Ultimul termen are $2x + 3 = 2(x+2) - 1$, deci $k = x + 2$.`,
      `Membrul stâng este $1 + 2 + 3 + \\ldots + (x+2) = \\frac{(x+2)(x+3)}{2}$, deci $(x+2)(x+3) = ${2 * P} = ${N} \\cdot ${N + 1}$.`,
      `Cum $(x+2)(x+3)$ este produsul a două numere consecutive, $x + 2 = ${N}$ și $x = ${x0}$.`,
    ),
    verify: () => {
      let odd = 0, sum = 0
      for (let k = 1; k <= x0 + 2; k++) { odd += 2 * k - 1; sum += Math.sqrt(odd) }
      let odd2 = 0, sum2 = 0
      for (let k = 1; k <= x0 + 1; k++) { odd2 += 2 * k - 1; sum2 += Math.sqrt(odd2) }
      return near(sum, P) && sum2 < P && (2 * x0 + 3) === 2 * N - 1
    },
    noFig: true,
  }
}
/** p. 15, ex. 42: x + y - 2p\sqrt{x - c} - 2q\sqrt{y - d} + K = 0 */
export const squaresSum2: Form = (rng) => {
  const p = int(rng, 1, 5), qq = int(rng, 1, 5), c = int(rng, 1, 6), d = int(rng, 1, 6), K = p * p + qq * qq - c - d
  const x0 = c + p * p, y0 = d + qq * qq
  const text = `x + y - ${2 * p}\\sqrt{x - ${c}} - ${2 * qq}\\sqrt{y - ${d}}${K === 0 ? '' : ` ${K < 0 ? '-' : '+'} ${Math.abs(K)}`} = 0`
  return {
    text: `Determinați numerele reale $x$ și $y$, cu $x \\ge ${c}$ și $y \\ge ${d}$, pentru care $${text}$.`,
    solution: lines(
      `Scriem $${K === 0 ? '0' : K} = ${p * p} + ${qq * qq} - ${c} - ${d}$ și grupăm: $(x - ${c}) - ${2 * p}\\sqrt{x - ${c}} + ${p * p} + (y - ${d}) - ${2 * qq}\\sqrt{y - ${d}} + ${qq * qq} = 0$.`,
      `Adică $\\left(\\sqrt{x - ${c}} - ${p}\\right)^2 + \\left(\\sqrt{y - ${d}} - ${qq}\\right)^2 = 0$.`,
      `O sumă de pătrate este $0$ doar dacă fiecare termen este $0$: $\\sqrt{x - ${c}} = ${p} \\Rightarrow x = ${x0}$ și $\\sqrt{y - ${d}} = ${qq} \\Rightarrow y = ${y0}$.`,
    ),
    verify: () => near(x0 + y0 - 2 * p * Math.sqrt(x0 - c) - 2 * qq * Math.sqrt(y0 - d) + K, 0) && !near(x0 + 1 + y0 - 2 * p * Math.sqrt(x0 + 1 - c) - 2 * qq * Math.sqrt(y0 - d) + K, 0),
    noFig: true,
  }
}
/** p. 16, ex. 44: sqrt(x+a) + sqrt(y+b) + sqrt(z+c) = (x + y + z + K)/m */
export const squaresSum3: Form = (rng) => {
  const m = pick(rng, [2, 4, 6]), h = m / 2, a = int(rng, 10, 200), b = int(rng, 10, 200), c = int(rng, 10, 200), K = a + b + c + 3 * h * h
  const sol = [h * h - a, h * h - b, h * h - c]
  return {
    text: `Determinați numerele reale $x$, $y$, $z$ pentru care egalitatea următoare este adevărată: $\\sqrt{x + ${a}} + \\sqrt{y + ${b}} + \\sqrt{z + ${c}} = \\frac{x + y + z + ${K}}{${m}}$.`,
    solution: lines(
      `Înmulțim cu $${m}$ și trecem totul în dreapta: $x + y + z + ${K} - ${m}\\sqrt{x + ${a}} - ${m}\\sqrt{y + ${b}} - ${m}\\sqrt{z + ${c}} = 0$, unde $${K} = ${a} + ${b} + ${c} + 3 \\cdot ${h * h}$.`,
      `Grupăm: $\\left[(x + ${a}) - ${m}\\sqrt{x + ${a}} + ${h * h}\\right] + \\left[(y + ${b}) - ${m}\\sqrt{y + ${b}} + ${h * h}\\right] + \\left[(z + ${c}) - ${m}\\sqrt{z + ${c}} + ${h * h}\\right] = 0$, adică $\\left(\\sqrt{x + ${a}} - ${h}\\right)^2 + \\left(\\sqrt{y + ${b}} - ${h}\\right)^2 + \\left(\\sqrt{z + ${c}} - ${h}\\right)^2 = 0$.`,
      `Fiecare pătrat este $0$: $x + ${a} = ${h * h}$, $y + ${b} = ${h * h}$, $z + ${c} = ${h * h}$, deci $x = ${sol[0]}$, $y = ${sol[1]}$, $z = ${sol[2]}$.`,
    ),
    verify: () => near(Math.sqrt(sol[0] + a) + Math.sqrt(sol[1] + b) + Math.sqrt(sol[2] + c), (sol[0] + sol[1] + sol[2] + K) / m) && sol.every((v, i) => v + [a, b, c][i] === h * h),
    noFig: true,
  }
}

/** p. 16 Test 1 I.1 c), Test 3 I.1 c), p. 18 I.4: sqrt(A) x = b sqrt(B) */
export const radicalScale: Form = (rng) =>
  retry(100, () => {
    const r = pick(rng, [2, 3, 5, 6, 7]), s = pick(rng, [1, 2, 3, 5, 7, 10]), a = int(rng, 1, 4), c = int(rng, 1, 4), b = int(rng, 1, 6)
    if (gcd(r, s) !== 1 && s !== 1) return undefined
    const A = r * a * a, B = r * s * c * c
    if (B > 400 || (A === r && B === r * s) && b === 1) return undefined
    const co = q(b * c, a), xv = qVal(co) * Math.sqrt(s)
    const ans = `${s === 1 ? qTex(co) : co[1] === 1 ? `${co[0] === 1 ? '' : co[0]}\\sqrt{${s}}` : `\\frac{${co[0] === 1 ? '' : co[0]}\\sqrt{${s}}}{${co[1]}}`}`
    return {
      text: `Rezolvați în mulțimea numerelor reale ecuația $\\sqrt{${A}}x = ${b === 1 ? '' : b}\\sqrt{${B}}$.`,
      solution: lines(
        `Scoatem factorii de sub radical: $\\sqrt{${A}} = ${a === 1 ? '' : a}\\sqrt{${r}}$ și $\\sqrt{${B}} = ${c === 1 ? '' : c}\\sqrt{${r * s}}$.`,
        `Ecuația devine $${a === 1 ? '' : a}\\sqrt{${r}}x = ${b * c === 1 ? '' : b * c}\\sqrt{${r * s}}$, deci $x = \\frac{${b * c === 1 ? '' : b * c}\\sqrt{${r * s}}}{${a === 1 ? '' : a}\\sqrt{${r}}} = ${ans}$.`,
      ),
      verify: () => near(Math.sqrt(A) * xv, b * Math.sqrt(B)) && near(texVal(`\\sqrt{${A}}x`, xv), texVal(`${b}\\sqrt{${B}}`, xv)),
      noFig: true,
    } as Made
  })
/** p. 17 Test 2 I.1 c), p. 18 II.5: sqrt(A)x + c = d - sqrt(B)x, the solution irrational */
export const radicalWithConst: Form = (rng) =>
  retry(100, () => {
    const r = pick(rng, [2, 3, 5, 6, 7]), u = int(rng, 1, 3), v = int(rng, 1, 3), c = int(rng, 1, 12) * ST(rng), d = int(rng, 1, 25)
    const num = d - c
    if (num === 0 || u * u * r > 100 || v * v * r > 100) return undefined
    const co = q(num, (u + v) * r), xv = qVal(co) * Math.sqrt(r)
    const A = r * u * u, B = r * v * v
    const text = `\\sqrt{${A}}x ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${d} - \\sqrt{${B}}x`
    const ans = `${co[0] < 0 ? '-' : ''}${co[1] === 1 ? (Math.abs(co[0]) === 1 ? '' : Math.abs(co[0])) : `\\frac{${Math.abs(co[0]) === 1 ? '' : Math.abs(co[0])}}{${co[1]}}`}\\sqrt{${r}}`
    return {
      text: `Rezolvați în mulțimea numerelor reale ecuația $${text}$.`,
      solution: lines(
        `$\\sqrt{${A}} = ${u === 1 ? '' : u}\\sqrt{${r}}$ și $\\sqrt{${B}} = ${v === 1 ? '' : v}\\sqrt{${r}}$. Trecem termenii cu $x$ în stânga: $${u === 1 ? '' : u}\\sqrt{${r}}x + ${v === 1 ? '' : v}\\sqrt{${r}}x = ${d} ${c < 0 ? '+' : '-'} ${Math.abs(c)}$, adică $${u + v}\\sqrt{${r}}x = ${num}$.`,
        `$x = \\frac{${num}}{${u + v}\\sqrt{${r}}} = \\frac{${num}\\sqrt{${r}}}{${(u + v) * r}} = ${ans}$ (am amplificat cu $\\sqrt{${r}}$).`,
      ),
      verify: () => near(texVal(`\\sqrt{${A}}x${c < 0 ? '-' : '+'}${Math.abs(c)}`, xv), texVal(`${d}-\\sqrt{${B}}x`, xv)) && !near(texVal(`\\sqrt{${A}}x${c < 0 ? '-' : '+'}${Math.abs(c)}`, xv + 1), texVal(`${d}-\\sqrt{${B}}x`, xv + 1)),
      noFig: true,
    } as Made
  })
/** p. 18 II.3, p. 18 I.4, p. 16: sqrt(a^2 r) x + s1 sqrt(b^2 r) + s2 sqrt(c^2 r) = sqrt(d^2 r) */
export const radicalSqrtSums: Form = (rng) =>
  retry(100, () => {
    const r = pick(rng, [2, 3, 5, 6, 7]), a = int(rng, 1, 3), b = int(rng, 1, 5), c = int(rng, 1, 4), s1 = ST(rng), s2 = ST(rng), x0 = int(rng, 1, 6) * ST(rng)
    const dd = a * x0 + s1 * b + s2 * c
    if (dd <= 0 || a * a * r > 120 || b * b * r > 300 || c * c * r > 200 || dd * dd * r > 600) return undefined
    const A = r * a * a, B = r * b * b, C = r * c * c, D = r * dd * dd
    const text = `\\sqrt{${A}}x ${s1 < 0 ? '-' : '+'} \\sqrt{${B}} ${s2 < 0 ? '-' : '+'} \\sqrt{${C}} = \\sqrt{${D}}`
    const cf = (n: number) => (n === 1 ? '' : `${n}`)
    return {
      text: `Rezolvați în mulțimea numerelor reale ecuația $${text}$.`,
      solution: lines(
        `Scoatem factorii de sub radical: $${cf(a)}\\sqrt{${r}}x ${s1 < 0 ? '-' : '+'} ${cf(b)}\\sqrt{${r}} ${s2 < 0 ? '-' : '+'} ${cf(c)}\\sqrt{${r}} = ${cf(dd)}\\sqrt{${r}}$.`,
        `Împărțim la $\\sqrt{${r}}$: $${cf(a)}x ${s1 < 0 ? '-' : '+'} ${b} ${s2 < 0 ? '-' : '+'} ${c} = ${dd}$, deci $${a === 1 ? `x = ${x0}` : `${cf(a)}x = ${dd - s1 * b - s2 * c}$ și $x = ${x0}`}$.`,
      ),
      verify: () => near(texVal(`\\sqrt{${A}}x${s1 < 0 ? '-' : '+'}\\sqrt{${B}}${s2 < 0 ? '-' : '+'}\\sqrt{${C}}`, x0), texVal(`\\sqrt{${D}}`, x0)) && !near(texVal(`\\sqrt{${A}}x${s1 < 0 ? '-' : '+'}\\sqrt{${B}}${s2 < 0 ? '-' : '+'}\\sqrt{${C}}`, x0 + 1), texVal(`\\sqrt{${D}}`, x0 + 1)),
      noFig: true,
    } as Made
  })

// ───────────────────────────── moduli ─────────────────────────────

/** every solution of f(x) = 0 on the grid k/den, |x| <= lim */
function grid(f: (x: number) => number, den: number, lim = 70): number[] {
  const out: number[] = []
  for (let k = -lim * den; k <= lim * den; k++) if (Math.abs(f(k / den)) < 1e-9) out.push(k / den)
  return out
}
const sameSet = (a: number[], b: Q[]) => {
  const bs = b.map(qVal).sort((x, y) => x - y)
  return a.length === bs.length && a.every((v, i) => near(v, bs[i]))
}
const uniq = (xs: Q[]) => {
  const out: Q[] = []
  for (const x of xs) if (!out.some((y) => qEq(x, y))) out.push(x)
  return out.sort((a, b) => qVal(a) - qVal(b))
}
/** the solutions of |ax + b| = t */
const absSols = (a: number, b: number, t: Q): Q[] =>
  t[0] < 0 ? [] : t[0] === 0 ? [qDiv(q(-b), q(a))] : uniq([qDiv(qSub(t, q(b)), q(a)), qDiv(qSub(q(-t[0], t[1]), q(b)), q(a))])
const absTx = (a: number, b: number) => `\\left|${linTex(q(a), q(b))}\\right|`
/** the text of |ax + b| = t */
function absCases(a: number, b: number, t: Q): string {
  const u = linTex(q(a), q(b))
  if (t[0] < 0) return `$|${u}| = ${qTex(t)}$: modulul unui număr real nu este negativ, deci ecuația nu are soluții.`
  if (t[0] === 0) return `$|${u}| = 0 \\Rightarrow ${u} = 0 \\Rightarrow x = ${qTex(absSols(a, b, t)[0])}$.`
  const [s1, s2] = absSols(a, b, t)
  return `$|${u}| = ${qTex(t)} \\Rightarrow ${u} = ${qTex(t)}$ sau $${u} = ${qTex([-t[0], t[1]])}$, deci $x = ${qTex(s1)}$ sau $x = ${qTex(s2)}$.`
}
interface AItem { txt: string; sol: string; f: (x: number) => number; set: Q[]; den: number }
const aMade = (intro: string, its: AItem[], ints = false): Made => ({
  text: `${intro} ${its.length > 1 ? its.map((t, i) => `${L[i]}) ${t.txt}`).join('; ') : its[0].txt}.`,
  solution: lines(...its.map((t, i) => `${its.length > 1 ? `${L[i]}) ` : ''}${t.sol} Deci $S = ${setTex(t.set)}$.`)),
  verify: () => its.every((t) => sameSet(grid(t.f, ints ? 1 : t.den), t.set)),
  noFig: true,
})
const aForm = (name: string, intro: string, count: number, gens: ((rng: Rng) => AItem)[], ints = false): Form => {
  const f: Form = (rng) => aMade(intro, shuffle(rng, gens).slice(0, count).map((g) => g(rng)), ints)
  Object.defineProperty(f, 'name', { value: name })
  return f
}
const coefAB = (rng: Rng, maxA = 4, maxB = 9) => ({ a: int(rng, 1, maxA) * (rng() < 0.2 ? -1 : 1), b: int(rng, 0, maxB) * ST(rng) })

/** p. 14, ex. 29 and 31: |ax + b| = c and its relatives, also without solutions */
export const absBasic = aForm('absBasic', 'Rezolvați în mulțimea $\\mathbb{Q}$ ecuațiile:', 4, [
  (rng) => retry(100, () => {
    const { a, b } = coefAB(rng), c = int(rng, 0, 14)
    const set = absSols(a, b, q(c))
    return { txt: `$${absTx(a, b)} = ${c}$`, sol: absCases(a, b, q(c)), f: (x) => Math.abs(a * x + b) - c, set, den: Math.abs(a) }
  }),
  (rng) => retry(100, () => {
    const { a, b } = coefAB(rng, 4), d = int(rng, 2, 5), c = int(rng, 1, 6), t = q(c * d)
    const set = absSols(a, b, t)
    return { txt: `$\\left|\\frac{${linTex(q(a), q(b))}}{${d}}\\right| = ${c}$`, sol: `$\\left|\\frac{${linTex(q(a), q(b))}}{${d}}\\right| = ${c} \\Rightarrow |${linTex(q(a), q(b))}| = ${c * d}$. ${absCases(a, b, t)}`, f: (x) => Math.abs((a * x + b) / d) - c, set, den: Math.abs(a) }
  }),
  (rng) => retry(100, () => {
    const { a, b } = coefAB(rng), p = int(rng, 3, 16), c = int(rng, 1, 14), t = q(p - c)
    const set = absSols(a, b, t)
    return { txt: `$${p} - ${absTx(a, b)} = ${c}$`, sol: `$${p} - |${linTex(q(a), q(b))}| = ${c} \\Rightarrow |${linTex(q(a), q(b))}| = ${p} - ${c} = ${p - c}$. ${absCases(a, b, t)}`, f: (x) => p - Math.abs(a * x + b) - c, set, den: Math.abs(a) }
  }),
  (rng) => retry(100, () => {
    const { a, b } = coefAB(rng), p = int(rng, 3, 17), c = ST(rng) * int(rng, 1, 9), t = q(p + c)
    const set = absSols(a, b, t)
    return { txt: `$-${p} + ${absTx(a, b)} = ${c}$`, sol: `$-${p} + |${linTex(q(a), q(b))}| = ${c} \\Rightarrow |${linTex(q(a), q(b))}| = ${c} + ${p} = ${p + c}$. ${absCases(a, b, t)}`, f: (x) => -p + Math.abs(a * x + b) - c, set, den: Math.abs(a) }
  }),
  (rng) => retry(100, () => {
    const { a, b } = coefAB(rng), c = int(rng, 1, 9), t = q(-c)
    return { txt: `$-${absTx(a, b)} = ${c}$`, sol: `$-|${linTex(q(a), q(b))}| = ${c} \\Rightarrow |${linTex(q(a), q(b))}| = ${-c}$. ${absCases(a, b, t)}`, f: (x) => -Math.abs(a * x + b) - c, set: [], den: Math.abs(a) }
  }),
])
/** p. 14, ex. 29 e), f): |ax + b| + |k(ax + b)| = c */
export const absSum = aForm('absSum', 'Rezolvați în mulțimea $\\mathbb{Q}$ ecuația:', 1, [
  (rng) => retry(100, () => {
    const a = int(rng, 1, 5), b = int(rng, 1, 9) * ST(rng), k = int(rng, 2, 4), A0 = int(rng, 1, 12), c = (1 + k) * A0, t = q(A0)
    const set = absSols(a, b, t)
    return {
      txt: `$${absTx(a, b)} + ${absTx(k * a, k * b)} = ${c}$`,
      sol: `$|${linTex(q(k * a), q(k * b))}| = ${k}\\cdot|${linTex(q(a), q(b))}|$, deci ecuația este $${1 + k}|${linTex(q(a), q(b))}| = ${c}$, adică $|${linTex(q(a), q(b))}| = ${A0}$. ${absCases(a, b, t)}`,
      f: (x) => Math.abs(a * x + b) + Math.abs(k * a * x + k * b) - c, set, den: a,
    }
  }),
])
/** p. 14-15, ex. 32 and 33: ||ax + b| - c| = d and relatives */
export const absDouble = aForm('absDouble', 'Rezolvați în mulțimea numerelor raționale ecuațiile:', 3, [
  (rng) => retry(100, () => {
    const { a, b } = coefAB(rng, 4, 12), c = int(rng, 2, 14), d = int(rng, 1, 14)
    const set = uniq([...absSols(a, b, q(c + d)), ...absSols(a, b, q(c - d))])
    const u = linTex(q(a), q(b))
    return { txt: `$\\left|${absTx(a, b)} - ${c}\\right| = ${d}$`, sol: `$||${u}| - ${c}| = ${d} \\Rightarrow |${u}| - ${c} = ${d}$ sau $|${u}| - ${c} = -${d}$, adică $|${u}| = ${c + d}$ sau $|${u}| = ${c - d}$. ${absCases(a, b, q(c + d))} ${absCases(a, b, q(c - d))}`, f: (x) => Math.abs(Math.abs(a * x + b) - c) - d, set, den: Math.abs(a) }
  }),
  (rng) => retry(100, () => {
    const { a, b } = coefAB(rng, 4, 12), c = int(rng, 3, 16), d = int(rng, 1, 12)
    const set = uniq([...absSols(a, b, q(c + d)), ...absSols(a, b, q(c - d))])
    const u = linTex(q(a), q(b))
    return { txt: `$\\left|${c} - ${absTx(a, b)}\\right| = ${d}$`, sol: `$|${c} - |${u}|| = ${d} \\Rightarrow ${c} - |${u}| = ${d}$ sau $${c} - |${u}| = -${d}$, adică $|${u}| = ${c - d}$ sau $|${u}| = ${c + d}$. ${absCases(a, b, q(c - d))} ${absCases(a, b, q(c + d))}`, f: (x) => Math.abs(c - Math.abs(a * x + b)) - d, set, den: Math.abs(a) }
  }),
  (rng) => retry(100, () => {
    const { a, b } = coefAB(rng, 3, 10), c = int(rng, 2, 10), p = int(rng, 6, 20), e = int(rng, 1, 5), d = p - e
    const set = uniq([...absSols(a, b, q(c + d)), ...absSols(a, b, q(c - d))])
    const u = linTex(q(a), q(b))
    return { txt: `$${p} - \\left|${absTx(a, b)} - ${c}\\right| = ${e}$`, sol: `$${p} - ||${u}| - ${c}| = ${e} \\Rightarrow ||${u}| - ${c}| = ${d}$, adică $|${u}| = ${c + d}$ sau $|${u}| = ${c - d}$. ${absCases(a, b, q(c + d))} ${absCases(a, b, q(c - d))}`, f: (x) => p - Math.abs(Math.abs(a * x + b) - c) - e, set, den: Math.abs(a) }
  }),
])

/** p[q|ax + b| + r'] + s' = U, with |ax + b| = A0 */
const tripleItem = (rng: Rng, ints: boolean): AItem =>
  retry(200, () => {
    const a = ints ? int(rng, 2, 4) : int(rng, 1, 4), b = int(rng, 1, 9) * ST(rng), p = int(rng, 2, 5), qq = int(rng, 2, 5), r = int(rng, 1, 15) * ST(rng), s = int(rng, 1, 25) * ST(rng)
    const A0 = rng() < 0.1 ? -int(rng, 1, 2) : int(rng, 1, 14)
    const U = p * (qq * A0 + r) + s
    if (Math.abs(U) > 150) return undefined
    const t = q(A0), all = absSols(a, b, t), set = ints ? all.filter((x) => x[1] === 1) : all
    const u = linTex(q(a), q(b))
    const tex = `${p}\\left[${qq}|${u}| ${r < 0 ? '-' : '+'} ${Math.abs(r)}\\right] ${s < 0 ? '-' : '+'} ${Math.abs(s)} = ${U}`
    return {
      txt: `$${tex}$`,
      sol: `$${p}[${qq}|${u}| ${r < 0 ? '-' : '+'} ${Math.abs(r)}] = ${U - s}$, deci $${qq}|${u}| ${r < 0 ? '-' : '+'} ${Math.abs(r)} = ${(U - s) / p}$, apoi $${qq}|${u}| = ${(U - s) / p - r}$ și $|${u}| = ${A0}$. ${absCases(a, b, t)}${ints ? ' Păstrăm doar soluțiile întregi.' : ''}`,
      f: (x) => p * (qq * Math.abs(a * x + b) + r) + s - U, set, den: a,
    }
  })
/** p. 15, ex. 34, 35, 38 and the tests: 2[3|2x - 7| - 8] - 23 = 15 */
export const absTriple = aForm('absTriple', 'Rezolvați în mulțimea numerelor raționale ecuațiile:', 2, [(rng) => tripleItem(rng, false), (rng) => tripleItem(rng, false)])
/** p. 15, ex. 36 a), b): the same in Z */
export const absInZ = aForm('absInZ', 'Rezolvați în mulțimea numerelor întregi ecuațiile:', 2, [(rng) => tripleItem(rng, true), (rng) => tripleItem(rng, true)], true)
/** p. 15, ex. 37 and 39: the x outside the modulus cancels */
const absWithXZ: (rng: Rng) => AItem =
  // 3[2|2x + 3| + 4(x - 8) + 23] = 4(x + 9) + 8x - 21
  (rng) => retry(300, () => {
    const a = int(rng, 2, 4), b = int(rng, 1, 9) * ST(rng), p = int(rng, 2, 4), qq = int(rng, 1, 4), r = int(rng, 1, 5), s = int(rng, 1, 9) * ST(rng), t = int(rng, 1, 30) * ST(rng)
    const u = int(rng, 1, p * r - 1), w = p * r - u, v = int(rng, 1, 12) * ST(rng), A0 = int(rng, 1, 14)
    const z = p * qq * A0 - u * v + p * r * s + p * t
    if (Math.abs(z) > 90 || w === 0) return undefined
    const un = linTex(q(a), q(b)), set = absSols(a, b, q(A0)).filter((x) => x[1] === 1)
    const left = `${p}\\left[${qq === 1 ? '' : qq}|${un}| + ${r === 1 ? '' : r}(x ${s < 0 ? '-' : '+'} ${Math.abs(s)}) ${t < 0 ? '-' : '+'} ${Math.abs(t)}\\right]`
    const right = sx([[1, `${u === 1 ? '' : u}(x ${v < 0 ? '-' : '+'} ${Math.abs(v)})`], [w, `${mt(w)}`], [z, z === 0 ? '' : `${Math.abs(z)}`]])
    return {
      txt: `$${left} = ${right}$`,
      sol: `Desfacem parantezele: $${p * qq}|${un}| + ${p * r}x ${p * r * s + p * t < 0 ? '-' : '+'} ${Math.abs(p * r * s + p * t)} = ${u + w}x ${u * v + z < 0 ? '-' : '+'} ${Math.abs(u * v + z)}$. Termenii cu $x$ se reduc ($${p * r} = ${u} + ${w}$): $${p * qq}|${un}| = ${u * v + z - p * r * s - p * t}$, deci $|${un}| = ${A0}$. ${absCases(a, b, q(A0))} Păstrăm doar soluțiile întregi.`,
      f: (x) => p * (qq * Math.abs(a * x + b) + r * (x + s) + t) - (u * (x + v) + w * x + z), set, den: 1,
    }
  })
const absWithXQ: (rng: Rng) => AItem =
  // 3(4x - 5) - 3|2x + 7| + 32 = 6(2x + 1) - 16
  (rng) => retry(300, () => {
    const a = int(rng, 1, 4), b = int(rng, 1, 9) * ST(rng), p = int(rng, 2, 5), e = int(rng, 1, 5), f = int(rng, 1, 9) * ST(rng), qq = int(rng, 2, 5), g = int(rng, 1, 40) * ST(rng)
    const h = int(rng, 1, p * e), k = (p * e) % h === 0 ? (p * e) / h : 0, l = int(rng, 1, 5) * ST(rng), A0 = int(rng, 1, 12)
    if (k === 0) return undefined
    const m = -qq * A0 - h * l + p * f + g
    if (Math.abs(m) > 90) return undefined
    const un = linTex(q(a), q(b)), set = absSols(a, b, q(A0))
    const left = sx([[1, `${p}(${linTex(q(e), q(f))})`], [-1, `${qq === 1 ? '' : qq}|${un}|`], [g, `${Math.abs(g)}`]])
    const right = sx([[1, `${h === 1 ? '' : h}(${linTex(q(k), q(l))})`], [m, m === 0 ? '' : `${Math.abs(m)}`]])
    return {
      txt: `$${left} = ${right}$`,
      sol: `Desfacem parantezele: $${sx([[p * e, mt(p * e)], [p * f, `${Math.abs(p * f)}`], [-1, `${qq}|${un}|`], [g, `${Math.abs(g)}`]])} = ${sx([[h * k, mt(h * k)], [h * l + m, `${Math.abs(h * l + m)}`]])}$. Termenii cu $x$ se reduc ($${p * e} = ${h * k}$): $-${qq}|${un}| = ${h * l + m - p * f - g}$, deci $|${un}| = ${A0}$. ${absCases(a, b, q(A0))}`,
      f: (x) => p * (e * x + f) - qq * Math.abs(a * x + b) + g - (h * (k * x + l) + m), set, den: Math.abs(a),
    }
  })
export const absWithX = aForm('absWithX', 'Rezolvați ecuațiile în mulțimea numerelor întregi:', 2, [absWithXZ, absWithXZ], true)
export const absWithXRat = aForm('absWithXRat', 'Rezolvați ecuațiile în mulțimea numerelor raționale:', 2, [absWithXQ, absWithXQ])

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-s-linear', label: 'Ecuații de gradul I cu o necunoscută (Mate 2000+)', topic: 'Algebră', joins: 'vii-linear-eq',
    forms: {
      1: [valuesOfX, setOfSolutions, elementaryEq, decimalEq, equivalentShow, unknownCoefM, unknownCoefA, equivalentParam, bracketsR, bracketsN],
      2: [nestedZ, nestedR, fractionsSimple, fractionsQ, fractionsMixedCoef, bracketedFractions, radicalSame, radicalMixed, radicalAbsSq],
      3: [fractionsInFractions, fractionsLong, nestedBig, decimalBrackets, proportionDecimal, equivalentParamTest, geoPowers, productTelescope, sumTelescope, oddTelescope, sumOneOver, sumSeriesN, nestedRootsSum, squaresSum2, squaresSum3, radicalScale, radicalWithConst, radicalSqrtSums],
    },
  },
  {
    id: 'vii-m2000-s-abs', label: 'Ecuații cu module (Mate 2000+)', topic: 'Algebră', joins: 'vii-abs-order',
    forms: { 1: [], 2: [], 3: [absBasic, absSum, absDouble, absTriple, absInZ, absWithX, absWithXRat] },
  },
]
