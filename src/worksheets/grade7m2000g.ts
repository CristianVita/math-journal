// Grade VII algebra after the workbook "Mate 2000+ Consolidare" (Paralela 45), photographed by the user:
// chapter 8, "Ecuații de forma x² = a, a ∈ R" (pp. 77–80, with the solved exercises of p. 77), and chapter 9,
// "Probleme de matematică aplicată în viața cotidiană" (p. 80, ex. 1–6, no stars). Levels by the stars: * Înțelegere
// (ex. 1–13) = 1, ** Aplicare (14–16) = 2, *** Aprofundare (17–21) and **** Supermate (22–24) = 3; the applied
// problems: ex. 3–6 level 2, ex. 1–2 level 3. No new kind in the list: the forms join `vii-square-equation`
// (grade7puisor9.ts) through `joins`; the applied problems are a second kind joined to the same one.
// Left out: p. 79 ex. 15 b) (the same pattern as `shiftedSquare` of lesson 2.11, only with a larger sign choice),
// 15 f) (one special case), 17 (done by `shiftedAffine`, with other numbers); ex. 22 and 23, 24 are proofs/tricks,
// given as numerical variants (`rationalCube`, `completeSquares`); p. 80 ex. 4 depends on a figure, so it is a
// variant without the figure (`stripSquare`). Each form names its page and exercise.
// Book mistakes: none found on these pages.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { gcd, int, paren, pick, rootParts, shuffle, type Rng } from './tex'
import { q, qAdd, qDec, qMul, qSub, qTex, qVal, type Q } from './ratUtil'

type Form = (rng: Rng) => Made
const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const L = 'abcdefghij'
const finite = (d: number) => { while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1 }
/** a rational as the book writes it: a short decimal, else a fraction */
const num = (x: Q) => (finite(x[1]) && qDec(x).length <= 9 ? qDec(x) : qTex(x))
const kx = (k: number) => (k === 1 ? '' : k === -1 ? '-' : `${k}`)
const sgn = (k: number) => (k < 0 ? ` - ${-k}` : ` + ${k}`)
const lin = (b: number, c: number) => `${kx(b)}x${sgn(c)}`
/** k√m in LaTeX, k = 1 left out, m = 1 an integer */
const kr = (k: number, m: number) => (m === 1 ? String(k) : `${k === 1 ? '' : k}\\sqrt{${m}}`)
/** c√m with c = 0 and negative c */
const cr = (c: number, m: number) => (c === 0 ? '0' : c < 0 ? `-${kr(-c, m)}` : kr(c, m))
/** 1 7/9, or the plain fraction when it is under 1 or a whole number */
const mixed = (a: Q) => {
  const w = Math.floor(a[0] / a[1])
  const r = a[0] - w * a[1]
  return w === 0 || r === 0 ? qTex(a) : `${w}\\frac{${r}}{${a[1]}}`
}
const divisors = (n: number, lo: number, hi: number) => Array.from({ length: hi - lo + 1 }, (_, i) => i + lo).filter((d) => n % d === 0)

/** √y for a rational y > 0, factors taken out, no root in the denominator */
function rootInfo(y: Q) {
  const [s, r] = rootParts(y[0] * y[1]), d = y[1]
  const val = (s * Math.sqrt(r)) / d
  if (r === 1) { const rq = q(s, d); return { tex: num(rq), val, rq } }
  const top = `${s === 1 ? '' : s}\\sqrt{${r}}`
  return { tex: d === 1 ? top : `\\frac{${top}}{${d}}`, val, rq: null as Q | null }
}

/** an equation with its solution text, its solutions and its residual g (zero exactly at a solution) */
type Item = { t: string; s: string; vals: number[]; g: (x: number) => number }

/** the end of a solution, from x² = y */
function solveSq(y: Q): { s: string; vals: number[] } {
  const yt = num(y)
  if (y[0] < 0) return { s: `$x^2 = ${yt}$; un pătrat nu poate fi negativ, deci $S = \\emptyset$.`, vals: [] }
  if (y[0] === 0) return { s: '$x^2 = 0 \\Rightarrow x = 0$, deci $S = \\{0\\}$.', vals: [0] }
  const r = rootInfo(y)
  const head = `$x^2 = ${yt} \\Rightarrow x = \\pm\\sqrt{${yt}}${`\\sqrt{${yt}}` === r.tex ? '' : ` = \\pm ${r.tex}`}$`
  return { s: `${head}, deci $S = \\left\\{-${r.tex}; ${r.tex}\\right\\}$.`, vals: [-r.val, r.val] }
}
function sqItem(t: string, pre: string, y: Q, g: (x: number) => number): Item {
  const r = solveSq(y)
  return { t, s: `${pre ? `$${pre}$; ` : ''}${r.s}`, vals: r.vals, g }
}
/** the end of a solution, from (x + c)² = y */
function shiftEnd(c: number, y: Q): { s: string; vals: number[] } {
  const u = `x${sgn(c)}`, yt = num(y)
  if (y[0] < 0) return { s: `$\\left(${u}\\right)^2 = ${yt}$; un pătrat nu poate fi negativ, deci $S = \\emptyset$.`, vals: [] }
  if (y[0] === 0) return { s: `$${u} = 0 \\Rightarrow x = ${-c}$, deci $S = \\{${-c}\\}$.`, vals: [-c] }
  const r = rootInfo(y)
  const head = `$\\left(${u}\\right)^2 = ${yt} \\Rightarrow ${u} = \\pm ${r.tex}$`
  if (r.rq) {
    const x1 = qSub(q(-c), r.rq), x2 = qAdd(q(-c), r.rq)
    return { s: `${head}, deci $S = \\left\\{${num(x1)}; ${num(x2)}\\right\\}$.`, vals: [qVal(x1), qVal(x2)] }
  }
  return { s: `${head}, deci $x = ${-c} \\pm ${r.tex}$ și $S = \\left\\{${-c} - ${r.tex}; ${-c} + ${r.tex}\\right\\}$.`, vals: [-c - r.val, -c + r.val] }
}

const sample = Array.from({ length: 6001 }, (_, i) => -30 + i * 0.01)
/** the solutions satisfy the equation; with none, the residual keeps one sign on the whole sample */
function itemOk(it: Item): boolean {
  if (!it.vals.every((v) => Math.abs(it.g(v)) < 1e-7)) return false
  if (it.vals.length > 0) return true
  const gs = sample.map(it.g)
  return gs.every((v) => v > 1e-9) || gs.every((v) => v < -1e-9)
}
function render(items: Item[], verb: string, intro: string): Made {
  return {
    text: `${verb}: ${items.map((x, i) => `${L[i]}) $${x.t}$`).join('; ')}.`,
    solution: lines(intro, ...items.map((x, i) => `${L[i]}) ${x.s}`)),
    verify: () => items.every(itemOk),
  }
}
function collect(rng: Rng, shapes: (() => Item | null)[], count: number): Item[] {
  const order = shuffle(rng, shapes.map((_, i) => i))
  const its: Item[] = []
  for (let i = 0; its.length < count; i++) {
    if (i > 5000) throw new Error('no item found')
    const it = shapes[order[i % order.length]]()
    if (it && !its.some((x) => x.t === it.t)) its.push(it)
  }
  return its
}
const SQ = 'Ecuația $x^2 = a$ are soluțiile $x = \\pm\\sqrt{a}$ dacă $a > 0$, soluția $x = 0$ dacă $a = 0$ și nicio soluție reală dacă $a < 0$. Aducem întâi ecuația la această formă.'
const R = 'Determinați $x \\in \\mathbb{R}$, astfel încât'

/** k(bx + c)² + d = k·n² + d, with two whole solutions x1 > x2, and the solution written out */
function shiftItem(rng: Rng, k: number, b: number, d: number, jMax: number, expanded = false): Item {
  let x1 = int(rng, -6, 9)
  const j = int(rng, 1, jMax)
  let x2 = x1 - 2 * j
  if (x1 + x2 === 0) { x1 += 2; x2 += 2 }
  const n = b * j, c = -(b * (x1 + x2)) / 2
  const u = lin(b, c), sq = `\\left(${u}\\right)^2`, rhs = k * n * n + d
  const t = expanded ? `${kx(b * b)}x^2${sgn(2 * b * c)}x${sgn(c * c)} = ${n * n}` : `${kx(k)}${sq}${d ? sgn(d) : ''} = ${rhs}`
  const parts: string[] = []
  if (expanded) parts.push(`${sq} = ${n * n}`)
  if (d !== 0) parts.push(`${kx(k)}${sq} = ${k * n * n}`)
  if (k > 1) parts.push(`${sq} = ${n * n}`)
  parts.push(`${u} = ${n} \\text{ sau } ${u} = -${n}`)
  parts.push(b === 1 ? `x = ${n - c} \\text{ sau } x = ${-n - c}` : `${b}x = ${n - c} \\text{ sau } ${b}x = ${-n - c} \\Rightarrow x = ${x1} \\text{ sau } x = ${x2}`)
  return {
    t,
    s: `$${parts.join(' \\Rightarrow ')}$, deci $S = \\left\\{${x2}; ${x1}\\right\\}$.`,
    vals: [x2, x1],
    g: (x) => k * (b * x + c) ** 2 + d - rhs,
  }
}

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 77, ex. 1 and 2: which equations have the given number as a solution */
export function checkSolution(rng: Rng): Made {
  const x0 = pick(rng, [-4, -3, -2, -1, 2, 3, 4, 5])
  type E = { t: string; sub: string; lhs: number; rhs: number; ok: boolean; f: (x: number) => number }
  const flags = shuffle(rng, [true, false, rng() < 0.5, rng() < 0.5])
  const bump = () => pick(rng, [1, 2, 3, 5, 7])
  const makers: ((ok: boolean) => E)[] = [
    (ok) => { const lhs = x0 * x0, rhs = ok ? lhs : lhs + bump(); return { t: `x^2 = ${rhs}`, sub: `${paren(x0)}^2`, lhs, rhs, ok, f: (x) => x * x - rhs } },
    (ok) => {
      const k = int(rng, 2, 7), c = int(rng, 1, 9), lhs = k * x0 * x0 - c, rhs = ok ? lhs : lhs + bump()
      return { t: `${k}x^2 - ${c} = ${rhs}`, sub: `${k} \\cdot ${paren(x0)}^2 - ${c}`, lhs, rhs, ok, f: (x) => k * x * x - c - rhs }
    },
    (ok) => {
      const c = pick(rng, [-5, -4, -3, -2, 1, 2, 3, 4]), lhs = (x0 - c) ** 2, rhs = ok ? lhs : lhs + bump()
      return { t: `\\left(x${sgn(-c)}\\right)^2 = ${rhs}`, sub: `\\left(${paren(x0)}${sgn(-c)}\\right)^2`, lhs, rhs, ok, f: (x) => (x - c) ** 2 - rhs }
    },
    (ok) => {
      const k = int(rng, 2, 3), c = pick(rng, [-5, -3, -1, 1, 3, 5]), lhs = (k * x0 + c) ** 2, rhs = ok ? lhs : lhs + bump()
      return { t: `\\left(${kx(k)}x${sgn(c)}\\right)^2 = ${rhs}`, sub: `\\left(${k} \\cdot ${paren(x0)}${sgn(c)}\\right)^2`, lhs, rhs, ok, f: (x) => (k * x + c) ** 2 - rhs }
    },
    (ok) => {
      const c = int(rng, 1, 9), lhs = x0 ** 3 + c, rhs = ok ? lhs : lhs + bump()
      return { t: `x^3 + ${c} = ${rhs}`, sub: `${paren(x0)}^3 + ${c}`, lhs, rhs, ok, f: (x) => x ** 3 + c - rhs }
    },
  ]
  const its = shuffle(rng, [0, 1, 2, 3, 4]).slice(0, 4).map((m, i) => makers[m](flags[i]))
  return {
    text: `Precizați care dintre ecuațiile următoare admit pe $x = ${x0}$ ca soluție: ${its.map((e, i) => `${L[i]}) $${e.t}$`).join('; ')}.`,
    solution: lines(
      `Înlocuim $x = ${x0}$ în fiecare ecuație și comparăm cele două părți.`,
      ...its.map((e, i) => `${L[i]}) $${e.sub} = ${e.lhs}$; ${e.ok ? `$${e.lhs} = ${e.rhs}$, deci $x = ${x0}$ este soluție.` : `$${e.lhs} \\neq ${e.rhs}$, deci $x = ${x0}$ nu este soluție.`}`),
    ),
    verify: () => its.every((e) => (Math.abs(e.f(x0)) < 1e-9) === e.ok),
  }
}

/** p. 78, ex. 3, 4, 6, 7: coefficients as fractions and decimals */
export function fractionCoefs(rng: Rng): Made {
  const YS = (): Q => pick(rng, [() => q(int(rng, 2, 12) ** 2), () => q(int(rng, 2, 16) ** 2, 100), () => q(int(rng, 1, 9) ** 2, int(rng, 2, 5) ** 2)])()
  const its = collect(rng, [
    // (1/a)x² = c
    () => {
      const a = pick(rng, [4, 9, 16, 25, 36, 64, 100]), c = pick(rng, [q(16), q(25), q(36), q(49, 100), q(64, 100), q(144, 100), q(225, 100), q(256, 100), q(5), q(2), q(32, 5)])
      return sqItem(`\\frac{1}{${a}}x^2 = ${num(c)}`, `x^2 = ${a} \\cdot ${num(c)}`, qMul(q(a), c), (x) => (x * x) / a - qVal(c))
    },
    // (1/a)x² − 1/b = 0
    () => {
      const a = pick(rng, [4, 9, 16, 25, 36, 64, 81, 100]), b = pick(rng, [4, 9, 16, 25, 36, 49, 64, 5, 6])
      return a === b ? null : sqItem(`\\frac{1}{${a}}x^2 - \\frac{1}{${b}} = 0`, `\\frac{1}{${a}}x^2 = \\frac{1}{${b}}`, q(a, b), (x) => (x * x) / a - 1 / b)
    },
    // k x² = c
    () => {
      const k = pick(rng, [2, 3, 4, 9, 16, 25, 36, 49]), y = YS(), c = qMul(y, q(k))
      return sqItem(`${k}x^2 = ${num(c)}`, `x^2 = ${num(c)} : ${k}`, y, (x) => k * x * x - qVal(c))
    },
    // k x² − c = 0
    () => {
      const k = pick(rng, [1, 2, 3, 4, 9, 25, 49]), c = pick(rng, [q(int(rng, 2, 30)), qMul(q(k), q(int(rng, 2, 16) ** 2, 100))])
      return sqItem(`${kx(k)}x^2 - ${num(c)} = 0`, `${kx(k)}x^2 = ${num(c)}`, qMul(c, q(1, k)), (x) => k * x * x - qVal(c))
    },
    // k x² − 0,(d) = 0
    () => {
      const k = int(rng, 2, 9), d = int(rng, 1, 8)
      return sqItem(`${k}x^2 - 0{,}(${d}) = 0`, `0{,}(${d}) = \\frac{${d}}{9} \\Rightarrow ${k}x^2 = \\frac{${d}}{9}`, q(d, 9 * k), (x) => k * x * x - d / 9)
    },
  ], 4)
  return render(its, R, SQ)
}

/** p. 78, ex. 5: a proportion with x in both ratios */
export function proportionBook(rng: Rng): Made {
  const shape = (): Item => {
    const a = int(rng, 2, 9), d = pick(rng, [1, 1, 2, 3, 5, 6]), x0 = int(rng, 2, 12)
    const all = divisors(a * d * x0 * x0, 2, 30)
    const best = all.filter((v) => v !== a && gcd(a, v) === 1)
    const b = pick(rng, best.length ? best : all)
    const c = (a * d * x0 * x0) / b
    const left = `\\frac{${a}x}{${b}}`, right = `\\frac{${c}}{${kx(d)}x}`
    return sqItem(
      rng() < 0.5 ? `${left} = ${right}` : `${right} = ${left}`,
      `${a}x \\cdot ${kx(d)}x = ${b} \\cdot ${c} \\Rightarrow ${a * d}x^2 = ${b * c}`,
      q(b * c, a * d), (x) => (a * x) / b - c / (d * x),
    )
  }
  const its = collect(rng, [shape], 3)
  return render(its, `${R} $(x \\neq 0)$, știind că`, 'Într-o proporție produsul mezilor este egal cu produsul extremilor; obținem o ecuație de forma $x^2 = a$.')
}

/** p. 78, ex. 8 and 9: (x + c)² = n², k(x + c)² = k·n², (2x + c)² = n² */
export function shiftedBasic(rng: Rng): Made {
  const its = collect(rng, [
    () => shiftItem(rng, 1, 1, 0, 8),
    () => shiftItem(rng, pick(rng, [3, 4, 5, 6]), 1, 0, 6),
    () => shiftItem(rng, 1, 2, 0, 4),
  ], 4)
  return render(its, 'Determinați mulțimea soluțiilor fiecărei ecuații', 'Dacă $u^2 = n^2$, atunci $u = n$ sau $u = -n$. Împărțim întâi la factorul din fața parantezei, apoi rezolvăm cele două ecuații de gradul întâi.')
}

/** p. 78, ex. 10 and 11, in Mate 2000+ style: a x² + b = c, a x² − b = 0, a(x + c)² + b = d, powers of −1 */
export function linearInSquare(rng: Rng): Made {
  const its = collect(rng, [
    // a x² + b = c
    () => {
      const a = pick(rng, [2, 3, 5, 6, 8, 16]), m = pick(rng, [a * int(rng, 1, 6) ** 2, int(rng, 1, 30), -int(rng, 1, 9)]), b = pick(rng, [-15, -9, -5, -3, -2, 2, 3, 5, 8, 15])
      return sqItem(`${a}x^2${sgn(b)} = ${m + b}`, `${a}x^2 = ${m + b}${b > 0 ? ` - ${b}` : ` + ${-b}`} = ${m}`, q(m, a), (x) => a * x * x + b - m - b)
    },
    // a x² − b = 0
    () => {
      const a = pick(rng, [2, 3, 5, 6, 8, 9, 12]), b = int(rng, 2, 20)
      return sqItem(`${a}x^2 - ${b} = 0`, `${a}x^2 = ${b}`, q(b, a), (x) => a * x * x - b)
    },
    // −(p/r)x² = rhs
    () => {
      const p = int(rng, 2, 9), r = int(rng, 2, 9), y = pick(rng, [q(4), q(9), q(1), q(16), q(2), q(3), q(25, 4)]), rhs = qMul(q(-p, r), y)
      return sqItem(`-\\frac{${p}}{${r}}x^2 = ${qTex(rhs)}`, `x^2 = ${qTex(rhs)} : \\left(-\\frac{${p}}{${r}}\\right)`, y, (x) => (-p / r) * x * x - qVal(rhs))
    },
    // k x² = 1 − (−1)^n
    () => {
      const k = int(rng, 2, 9), n = pick(rng, [2019, 2020, 2021, 2022, 2023]), v = n % 2 ? 2 : 0
      return sqItem(`${k}x^2 = 1 - \\left(-1\\right)^{${n}}`, `\\left(-1\\right)^{${n}} = ${n % 2 ? -1 : 1} \\Rightarrow ${k}x^2 = ${v}`, q(v, k), (x) => k * x * x - (1 - (-1) ** n))
    },
    // a(x + c)² + b = d
    () => {
      const a = int(rng, 2, 4), c = pick(rng, [-4, -3, -2, -1, 1, 2, 3, 4]), y = pick(rng, [4, 9, 16, 25, 6, 2, 3, 5, 7, 12, -3]), b = pick(rng, [-9, -5, 5, 6, 9, 15]), d = a * y + b
      const end = shiftEnd(c, q(y))
      return { t: `${a}\\left(x${sgn(c)}\\right)^2${sgn(b)} = ${d}`, s: `$${a}\\left(x${sgn(c)}\\right)^2 = ${d} - ${paren(b)} = ${a * y} \\Rightarrow \\left(x${sgn(c)}\\right)^2 = ${y}$; ${end.s}`, vals: end.vals, g: (x) => a * (x + c) ** 2 + b - d }
    },
  ], 4)
  return render(its, 'Determinați mulțimea soluțiilor fiecărei ecuații', SQ)
}

/** p. 78, ex. 11: decimals, fractions and a root of a decimal in the same equation */
export function decimalMix(rng: Rng): Made {
  const its = collect(rng, [
    // k(x² − m) = 0
    () => { const k = int(rng, 2, 9), m = int(rng, 2, 30); return sqItem(`${k}\\left(x^2 - ${m}\\right) = 0`, `x^2 - ${m} = 0`, q(m), (x) => k * (x * x - m)) },
    // 0,a x² + 0,b = c
    () => {
      const a = q(int(rng, 1, 5), 10), b = q(pick(rng, [3, 4, 7, 19, 25, 40, 45]), 100), y = pick(rng, [q(1), q(2), q(4), q(9), q(1, 4), q(1, 10), q(1, 2), q(9, 4), q(16), q(25, 4), q(3)])
      const c = qAdd(qMul(a, y), b)
      if (!finite(c[1]) || qDec(c).length > 8) return null
      const rhs = rng() < 0.5 ? qDec(c) : qTex(c)
      return sqItem(`${qDec(a)}x^2 + ${qDec(b)} = ${rhs}`, `${qDec(a)}x^2 = ${rhs} - ${qDec(b)} = ${num(qMul(a, y))}`, y, (x) => qVal(a) * x * x + qVal(b) - qVal(c))
    },
    // (1/p)x² + b = c
    () => {
      const p = pick(rng, [4, 9, 16, 25, 36]), b = int(rng, 2, 5), y = pick(rng, [q(4), q(9), q(16), q(25), q(36), q(2), q(3)]), yp = qMul(y, q(1, p)), c = qAdd(q(b), yp)
      return sqItem(`\\frac{1}{${p}}x^2 + ${b} = ${qTex(c)}`, `\\frac{1}{${p}}x^2 = ${qTex(c)} - ${b} = ${qTex(yp)}`, y, (x) => (x * x) / p + b - qVal(c))
    },
    // (1/p)x² + 0,b = √(0,dd)
    () => {
      const p = pick(rng, [2, 4, 5, 10]), b = pick(rng, [1, 2, 3, 4]), r10 = pick(rng, [5, 6, 7, 8, 9, 12, 15]) , r = q(r10, 10), bb = q(b, 10)
      if (r10 <= b) return null
      const rad = qMul(r, r), y = qMul(qSub(r, bb), q(p))
      return sqItem(`\\frac{1}{${p}}x^2 + ${qDec(bb)} = \\sqrt{${qDec(rad)}}`, `\\sqrt{${qDec(rad)}} = ${qDec(r)} \\Rightarrow \\frac{1}{${p}}x^2 = ${qDec(r)} - ${qDec(bb)} = ${qDec(qSub(r, bb))}`, y, (x) => (x * x) / p + qVal(bb) - Math.sqrt(qVal(rad)))
    },
  ], 4)
  return render(its, 'Determinați soluțiile ecuațiilor', SQ)
}

/** p. 78–79, ex. 12: x² = a with a a whole number, a fraction, a mixed number or a root */
export function radicalValues(rng: Rng): Made {
  const TRI: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]
  const its = collect(rng, [
    () => { const N = pick(rng, [196, 432, 144, 128, 324, 675, 200, 360, 288, 500, 150, 242, 400, 98]); return sqItem(`x^2 = ${N}`, '', q(N), (x) => x * x - N) },
    () => {
      const d = pick(rng, [3, 4, 5, 6, 7, 9, 16, 25, 49]), p = int(rng, 1, 80), y = q(p, d)
      return y[1] === 1 ? null : sqItem(`x^2 = ${qTex(y)}`, '', y, (x) => x * x - qVal(y))
    },
    () => {
      const d = pick(rng, [3, 4, 5, 9, 16, 25]), r = int(rng, 1, d - 1), w = int(rng, 1, 13), y = q(w * d + r, d)
      return sqItem(`x^2 = ${mixed(y)}`, '', y, (x) => x * x - qVal(y))
    },
    () => { const r = int(rng, 5, 70); return sqItem(`x^2 = \\sqrt{${r * r}}`, `\\sqrt{${r * r}} = ${r}`, q(r), (x) => x * x - r) },
    () => {
      const [a, b, c] = pick(rng, TRI), s = int(rng, 1, 6) + (rng() < 0.5 ? 0 : 3), [A, B, C] = [a * s, b * s, c * s]
      return rng() < 0.5
        ? sqItem(`x^2 = \\sqrt{${A}^2 + ${B}^2}`, `\\sqrt{${A}^2 + ${B}^2} = \\sqrt{${A * A + B * B}} = ${C}`, q(C), (x) => x * x - Math.sqrt(A * A + B * B))
        : sqItem(`x^2 = \\sqrt{${C}^2 - ${B}^2}`, `\\sqrt{${C}^2 - ${B}^2} = \\sqrt{${C * C - B * B}} = ${A}`, q(A), (x) => x * x - Math.sqrt(C * C - B * B))
    },
  ], 4)
  return render(its, 'Rezolvați ecuațiile de forma $x^2 = a$ $(a \\in \\mathbb{R})$', SQ)
}

/** the radical forms of ex. 13 (level 1) and ex. 14 a)–c) (level 2): √m·x² = √N, k x² = √N, periodic decimals */
const radicalCoefForm = (tLo: number, tHi: number, level1: boolean): Form => (rng) => {
  const root = (m: number, t: number) => (rng() < 0.3 && t > 1 ? `${t}\\sqrt{${m}}` : `\\sqrt{${m * t * t}}`)
  const A = () => {
    const m = pick(rng, [2, 3, 5, 7]), t = int(rng, tLo, tHi), N = m * t * t, shown = root(m, t)
    return sqItem(`\\sqrt{${m}}x^2 - ${shown} = 0`, `${shown === `\\sqrt{${N}}` ? `\\sqrt{${N}} = ${t}\\sqrt{${m}} \\Rightarrow ` : ''}\\sqrt{${m}}x^2 = ${t}\\sqrt{${m}}`, q(t), (x) => Math.sqrt(m) * x * x - Math.sqrt(N))
  }
  const B = () => {
    const m = pick(rng, [2, 3, 5, 6, 7]), t = int(rng, tLo, tHi), N = m * t * t
    return sqItem(`\\sqrt{${m}}x^2 = \\sqrt{${N}}`, `x^2 = \\sqrt{${N} : ${m}} = \\sqrt{${t * t}}`, q(t), (x) => Math.sqrt(m) * x * x - Math.sqrt(N))
  }
  const C = () => {
    const k = pick(rng, [4, 9, 16, 25, 36, 5, 7]), r = pick(rng, [21, 27, 15, 12, 18, 24, 30, 35, 45]), N = r * r
    return sqItem(`${k}x^2 - \\sqrt{${N}} = 0`, `\\sqrt{${N}} = ${r} \\Rightarrow ${k}x^2 = ${r}`, q(r, k), (x) => k * x * x - Math.sqrt(N))
  }
  const D = () => {
    const a = pick(rng, [2, 5, 10, 25]), b = int(rng, 2, 9), d = int(rng, 1, 8)
    return sqItem(`\\frac{${a}x^2}{${b}} = 0{,}(${d})`, `0{,}(${d}) = \\frac{${d}}{9} \\Rightarrow ${a}x^2 = ${b} \\cdot \\frac{${d}}{9}`, q(b * d, 9 * a), (x) => (a * x * x) / b - d / 9)
  }
  return render(collect(rng, level1 ? [A, B, C, D] : [A, B], 3), 'Rezolvați ecuațiile', `${SQ} Folosim și $\\sqrt{a} \\cdot \\sqrt{b} = \\sqrt{a \\cdot b}$.`)
}
/** p. 79, ex. 13 b)–f) */
export const radicalCoef: Form = radicalCoefForm(2, 9, true)

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 79, ex. 14 a)–c): √m·x² = √N with larger numbers */
export const sqrtEq: Form = radicalCoefForm(6, 14, false)

/** p. 77 (solved ex. 2); p. 79, ex. 14 d)–k: equations that become x² = a after the terms in x cancel */
export function cancelLinear(rng: Rng): Made {
  const Y = [4, 9, 16, 25, 36, 49, 8, 12, 18, 20, 50, 72, 64, 81]
  const its = collect(rng, [
    // x(x + a) = a(x + b)
    () => {
      const y = pick(rng, Y), a = pick(rng, divisors(y, 2, 9)), b = y / a
      return sqItem(`x\\left(x + ${a}\\right) = ${a}\\left(x + ${b}\\right)`, `x^2 + ${a}x = ${a}x + ${y}`, q(y), (x) => x * (x + a) - a * (x + b))
    },
    // x(x − a) = a(b − x)
    () => {
      const y = pick(rng, Y), a = pick(rng, divisors(y, 2, 9)), b = y / a
      return sqItem(`x\\left(x - ${a}\\right) = ${a}\\left(${b} - x\\right)`, `x^2 - ${a}x = ${y} - ${a}x`, q(y), (x) => x * (x - a) - a * (b - x))
    },
    // k(x² − m) = x² − n
    () => {
      const k = int(rng, 2, 3), y = pick(rng, Y), m = int(rng, 2, 30), n = k * m - (k - 1) * y
      return n === 0 ? null : sqItem(`${k}\\left(x^2 - ${m}\\right) = x^2${sgn(-n)}`, `${k}x^2 - ${k * m} = x^2${sgn(-n)} \\Rightarrow ${kx(k - 1)}x^2 = ${k * m - n}`, q(y), (x) => k * (x * x - m) - (x * x - n))
    },
    // a x² + c1 = b x² + c2
    () => {
      const a = int(rng, 2, 4), b = int(rng, 1, a - 1), y = pick(rng, Y), c1 = pick(rng, [-21, -15, -9, -4, 3, 5, 8]), c2 = c1 + (a - b) * y
      return c2 === 0 ? null : sqItem(`${a}x^2${sgn(c1)} = ${kx(b)}x^2${sgn(c2)}`, `${kx(a - b)}x^2 = ${c2} - ${paren(c1)} = ${(a - b) * y}`, q(y), (x) => a * x * x + c1 - b * x * x - c2)
    },
    // x² + a² = b²,  b² − x² = a²
    () => {
      const a = int(rng, 1, 11), b = int(rng, a + 1, 13), y = b * b - a * a
      return rng() < 0.5
        ? sqItem(`x^2 + ${a}^2 = ${b}^2`, `x^2 = ${b}^2 - ${a}^2 = ${b * b} - ${a * a}`, q(y), (x) => x * x + a * a - b * b)
        : sqItem(`${b}^2 - x^2 = ${a}^2`, `x^2 = ${b}^2 - ${a}^2 = ${b * b} - ${a * a}`, q(y), (x) => b * b - x * x - a * a)
    },
    // a x² − p = b(x + c)(x − c)
    () => {
      const d = int(rng, 1, 3), b = int(rng, 2, 8), c = int(rng, 1, 4), y = pick(rng, [0, 0, 4, 9, 2, 3, 5, 16, -1]), p = b * c * c + d * y
      return p <= 0 ? null : sqItem(`${b + d}x^2 - ${p} = ${b}\\left(x + ${c}\\right)\\left(x - ${c}\\right)`, `${b + d}x^2 - ${p} = ${b}x^2 - ${b * c * c} \\Rightarrow ${kx(d)}x^2 = ${d * y}`, q(y), (x) => (b + d) * x * x - p - b * (x + c) * (x - c))
    },
  ], 4)
  return render(its, 'Determinați mulțimea soluțiilor fiecărei ecuații', 'Desfacem parantezele și reducem termenii asemenea (termenii cu $x$ dispar); ajungem la o ecuație de forma $x^2 = a$.')
}

/** p. 79, ex. 15 a), d): proportions whose cross products leave x² */
export function proportionPoly(rng: Rng): Made {
  const its = collect(rng, [
    // (x² + px)/a = (mx + r)/b
    () => {
      const b = pick(rng, [2, 3, 4]), u = int(rng, 2, 3), a = b * u, m = int(rng, 1, 4), p = u * m, r = int(rng, 1, 12)
      return sqItem(
        `\\frac{x^2 + ${kx(p)}x}{${a}} = \\frac{${kx(m)}x + ${r}}{${b}}`,
        `${b}\\left(x^2 + ${kx(p)}x\\right) = ${a}\\left(${kx(m)}x + ${r}\\right) \\Rightarrow ${kx(b)}x^2 + ${b * p}x = ${a * m}x + ${a * r} \\Rightarrow ${kx(b)}x^2 = ${a * r}`,
        q(a * r, b), (x) => (x * x + p * x) / a - (m * x + r) / b,
      )
    },
    // (x² + px + c1)/a = (x² + qx + c2)/(a + 1)
    () => {
      const a = int(rng, 2, 6), b = a + 1, j = int(rng, 1, 2), p = a * j, qq = b * j, c1 = pick(rng, [-9, -6, -4, -3, -2, -1, 1, 2, 3]), c2 = int(rng, 1, 9), y = a * c2 - b * c1
      if (y <= 0) return null
      return sqItem(
        `\\frac{x^2 + ${kx(p)}x${sgn(c1)}}{${a}} = \\frac{x^2 + ${kx(qq)}x${sgn(c2)}}{${b}}`,
        `${b}\\left(x^2 + ${kx(p)}x${sgn(c1)}\\right) = ${a}\\left(x^2 + ${kx(qq)}x${sgn(c2)}\\right) \\Rightarrow ${b}x^2 + ${b * p}x${sgn(b * c1)} = ${a}x^2 + ${a * qq}x${sgn(a * c2)} \\Rightarrow x^2 = ${y}`,
        q(y), (x) => (x * x + p * x + c1) / a - (x * x + qq * x + c2) / b,
      )
    },
  ], 2)
  return render(its, 'Determinați soluțiile ecuațiilor', 'Înmulțim "pe cruce" (produsul mezilor este egal cu produsul extremilor); termenii în $x$ se reduc și rămâne o ecuație de forma $x^2 = a$.')
}

/** p. 79, ex. 15 c), e): (x ± c√m)/a = b/(x ± c√m) */
export function proportionRadical(rng: Rng): Made {
  const one = (e: number): Item | null => {
    const m = pick(rng, [2, 3, 5]), c = int(rng, 1, 3), k = int(rng, 1, 4), N = k * k * m
    if (k === c) return null
    const a = pick(rng, divisors(N, 2, 9)), b = N / a, u = `x ${e > 0 ? '+' : '-'} ${kr(c, m)}`
    const x1 = -e * c - k, x2 = -e * c + k
    return {
      t: `\\frac{${u}}{${a}} = \\frac{${b}}{${u}}`,
      s: `$\\left(${u}\\right)^2 = ${a} \\cdot ${b} = ${N} \\Rightarrow ${u} = \\pm\\sqrt{${N}} = \\pm ${kr(k, m)} \\Rightarrow x = ${cr(-e * c, m)} \\pm ${kr(k, m)}$, deci $S = \\left\\{${cr(x1, m)}; ${cr(x2, m)}\\right\\}$.`,
      vals: [x1 * Math.sqrt(m), x2 * Math.sqrt(m)],
      g: (x) => (x + e * c * Math.sqrt(m)) / a - b / (x + e * c * Math.sqrt(m)),
    }
  }
  const its = collect(rng, [() => one(1), () => one(-1)], 2)
  return render(its, 'Determinați soluțiile ecuațiilor', 'Produsul mezilor este egal cu produsul extremilor: paranteza la pătrat este egală cu un număr. Apoi $u^2 = N$ dă $u = \\pm\\sqrt{N}$.')
}

/** p. 79, ex. 16: (bx + c)² = n², k(bx + c)² = k·n² with b ≥ 2 */
export function shiftedK(rng: Rng): Made {
  const its = collect(rng, [
    () => shiftItem(rng, 1, pick(rng, [2, 3]), 0, 4),
    () => shiftItem(rng, pick(rng, [2, 3, 4]), pick(rng, [2, 3]), 0, 3),
  ], 4)
  return render(its, 'Rezolvați ecuațiile', 'Dacă $u^2 = n^2$, atunci $u = n$ sau $u = -n$. Împărțim întâi la factorul din fața parantezei, apoi rezolvăm cele două ecuații de gradul întâi.')
}

/** p. 77, solved ex. 4: x² + 6x + 9 = 16, a perfect square on the left */
export function trinomialSquare(rng: Rng): Made {
  const plain = (): Item => {
    const p = pick(rng, [-7, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]), N = pick(rng, [4, 9, 16, 25, 36, 49, 2, 3, 5, 6, 7, 8, 10, 12, 18, 20, 50]), end = shiftEnd(p, q(N))
    return { t: `x^2${sgn(2 * p)}x${sgn(p * p)} = ${N}`, s: `$x^2${sgn(2 * p)}x${sgn(p * p)} = \\left(x${sgn(p)}\\right)^2$; ${end.s}`, vals: end.vals, g: (x) => x * x + 2 * p * x + p * p - N }
  }
  const its = [plain(), shiftItem(rng, 1, pick(rng, [2, 3]), 0, 3, true)]
  return render(its, 'Rezolvați ecuațiile', 'Recunoaștem pătratul unei sumei sau diferenței: $a^2 \\pm 2ab + b^2 = \\left(a \\pm b\\right)^2$. Ecuația devine de forma $u^2 = n$.')
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 79, ex. 17: a(bx + c)² + d = e */
export function shiftedAffine(rng: Rng): Made {
  const one = () => shiftItem(rng, int(rng, 2, 6), pick(rng, [1, 1, 2]), pick(rng, [-38, -31, -27, -21, -13, -5, 5, 13, 21, 22, 29]), 5)
  return render(collect(rng, [one], 3), 'Determinați mulțimea soluțiilor fiecăreia din ecuațiile de mai jos', 'Mutăm termenul liber în partea dreaptă, împărțim la factorul din fața parantezei și obținem $u^2 = n^2$, deci $u = n$ sau $u = -n$.')
}

/** p. 79, ex. 18 and 19: (bx ± c√m)² = N */
export function radicalSquare(rng: Rng): Made {
  const one = (): Item => {
    const b = pick(rng, [1, 1, 2]), m = pick(rng, [2, 3]), j = int(rng, 2, 9), e = pick(rng, [1, -1])
    let c = int(rng, 1, 6)
    if (b === 2 && (c - j) % 2 !== 0) c = c === 6 ? 5 : c + 1
    const N = j * j * m, u = `${kx(b)}x ${e > 0 ? '+' : '-'} ${kr(c, m)}`
    const x1 = (-e * c - j) / b, x2 = (-e * c + j) / b
    return {
      t: `\\left(${u}\\right)^2 = ${N}`,
      s: `$\\left(${u}\\right)^2 = ${N} \\Rightarrow ${u} = \\pm\\sqrt{${N}} = \\pm ${kr(j, m)} \\Rightarrow ${kx(b)}x = ${cr(-e * c, m)} \\pm ${kr(j, m)}$, deci $S = \\left\\{${cr(x1, m)}; ${cr(x2, m)}\\right\\}$.`,
      vals: [x1 * Math.sqrt(m), x2 * Math.sqrt(m)],
      g: (x) => (b * x + e * c * Math.sqrt(m)) ** 2 - N,
    }
  }
  return render(collect(rng, [one], 3), 'Rezolvați ecuațiile', 'Din $u^2 = N$ rezultă $u = \\pm\\sqrt{N}$. Scoatem factorii de sub radical și rezolvăm cele două ecuații de gradul întâi, cu radicalul dat ca factor.')
}

/** p. 80, ex. 20: k(x ± √(c²m))² = N, with the radical not yet simplified */
export function kRadicalSquare(rng: Rng): Made {
  const one = (): Item => {
    const k = int(rng, 2, 3), m = pick(rng, [2, 3]), c = int(rng, 1, 3), j = int(rng, 1, 8), e = pick(rng, [1, -1])
    const flip = e < 0 && rng() < 0.5, R2 = c * c * m, N = j * j * m, rhs = k * N
    const u = flip ? `\\sqrt{${R2}} - x` : `x ${e > 0 ? '+' : '-'} \\sqrt{${R2}}`
    const simple = flip ? `${kr(c, m)} - x` : `x ${e > 0 ? '+' : '-'} ${kr(c, m)}`
    const x1 = -e * c - j, x2 = -e * c + j
    return {
      t: `${k}\\left(${u}\\right)^2 = ${rhs}`,
      s: `$\\sqrt{${R2}} = ${kr(c, m)}$; $${k}\\left(${simple}\\right)^2 = ${rhs} \\Rightarrow \\left(${simple}\\right)^2 = ${N} \\Rightarrow ${simple} = \\pm ${kr(j, m)}$, deci $S = \\left\\{${cr(x1, m)}; ${cr(x2, m)}\\right\\}$.`,
      vals: [x1 * Math.sqrt(m), x2 * Math.sqrt(m)],
      g: (x) => k * ((flip ? Math.sqrt(R2) - x : x + e * Math.sqrt(R2))) ** 2 - rhs,
    }
  }
  return render(collect(rng, [one], 3), 'Rezolvați ecuațiile', 'Scoatem factorii de sub radical, împărțim la factorul din fața parantezei și folosim $u^2 = N \\Rightarrow u = \\pm\\sqrt{N}$.')
}

/** p. 80, ex. 21: a(x ± c√m)² + d = e */
export function radicalAffine(rng: Rng): Made {
  const one = (): Item => {
    const a = int(rng, 2, 5), m = pick(rng, [2, 3]), c = int(rng, 1, 6), j = int(rng, 2, 9), e = pick(rng, [1, -1]), d = pick(rng, [-82, -62, -41, -25, -8, 25, 39, 43, 49])
    const N = j * j * m, rhs = a * N + d, u = `x ${e > 0 ? '+' : '-'} ${kr(c, m)}`
    const x1 = -e * c - j, x2 = -e * c + j
    return {
      t: `${a}\\left(${u}\\right)^2${sgn(d)} = ${rhs}`,
      s: `$${a}\\left(${u}\\right)^2 = ${rhs} - ${paren(d)} = ${a * N} \\Rightarrow \\left(${u}\\right)^2 = ${N} \\Rightarrow ${u} = \\pm ${kr(j, m)}$, deci $S = \\left\\{${cr(x1, m)}; ${cr(x2, m)}\\right\\}$.`,
      vals: [x1 * Math.sqrt(m), x2 * Math.sqrt(m)],
      g: (x) => a * (x + e * c * Math.sqrt(m)) ** 2 + d - rhs,
    }
  }
  return render(collect(rng, [one], 2), 'Determinați mulțimea soluțiilor fiecăreia din ecuațiile de mai jos', 'Mutăm termenul liber în partea dreaptă, împărțim la factorul din fața parantezei și rezolvăm $u^2 = N$.')
}

/** p. 77, solved ex. 5: k·x² = A + B√m with the right side a perfect square */
export function denestSquare(rng: Rng): Made {
  const one = (): Item => {
    const u = int(rng, 1, 4), v = int(rng, 1, 3), m = pick(rng, [2, 3, 5]), k = pick(rng, [1, 2, 3, 4, 9]), A = k * (u * u + m * v * v), B = 2 * k * u * v
    const rt = kr(v, m)
    return {
      t: `${kx(k)}x^2 = ${A} + ${B}\\sqrt{${m}}`,
      s: `$x^2 = ${u * u + m * v * v} + ${2 * u * v}\\sqrt{${m}} = ${u}^2 + 2 \\cdot ${u} \\cdot ${rt} + \\left(${rt}\\right)^2 = \\left(${u} + ${rt}\\right)^2 \\Rightarrow \\left|x\\right| = ${u} + ${rt}$, deci $S = \\left\\{-${u} - ${rt}; ${u} + ${rt}\\right\\}$.`,
      vals: [-(u + v * Math.sqrt(m)), u + v * Math.sqrt(m)],
      g: (x) => k * x * x - A - B * Math.sqrt(m),
    }
  }
  return render(collect(rng, [one], 2), 'Rezolvați în $\\mathbb{R}$ ecuațiile', 'Împărțim la coeficientul lui $x^2$ și scriem partea dreaptă ca pătratul unei sume: $a^2 + 2ab + b^2 = \\left(a + b\\right)^2$. Apoi $x^2 = n^2$ dă $\\left|x\\right| = n$.')
}

/** p. 80, ex. 22 in numbers: x + y + z = 2 and n = √((xy + 2z)(yz + 2x)(zx + 2y)) */
export function rationalCube(rng: Rng): Made {
  const a = int(rng, 1, 6), b = int(rng, 1, 6), c = int(rng, 1, 6), D = a + b + c
  const x = q(2 * a, D), y = q(2 * b, D), z = q(2 * c, D), two = q(2)
  const fx = qSub(two, x), fy = qSub(two, y), fz = qSub(two, z), n = qMul(qMul(fx, fy), fz)
  const t1 = qAdd(qMul(x, y), qMul(two, z)), t2 = qAdd(qMul(y, z), qMul(two, x)), t3 = qAdd(qMul(z, x), qMul(two, y))
  return {
    text: `Numerele reale pozitive $x$, $y$, $z$ verifică relația $x + y + z = 2$. Arătați că numărul $n = \\sqrt{\\left(xy + 2z\\right)\\left(yz + 2x\\right)\\left(zx + 2y\\right)}$ este rațional și calculați-l pentru $x = ${qTex(x)}$, $y = ${qTex(y)}$, $z = ${qTex(z)}$.`,
    solution: lines(
      'Cum $2 = x + y + z$, avem $xy + 2z = xy + z\\left(x + y + z\\right) = xy + xz + yz + z^2 = \\left(x + z\\right)\\left(y + z\\right)$, și analog $yz + 2x = \\left(y + x\\right)\\left(z + x\\right)$, $zx + 2y = \\left(z + y\\right)\\left(x + y\\right)$.',
      'Produsul celor trei este $\\left[\\left(x + y\\right)\\left(y + z\\right)\\left(z + x\\right)\\right]^2$, deci $n = \\left(x + y\\right)\\left(y + z\\right)\\left(z + x\\right) = \\left(2 - z\\right)\\left(2 - x\\right)\\left(2 - y\\right)$, un număr rațional.',
      `Pentru valorile date: $n = ${qTex(fz)} \\cdot ${qTex(fx)} \\cdot ${qTex(fy)} = ${qTex(n)}$.`,
    ),
    verify: () => {
      const X = qVal(x), Y = qVal(y), Z = qVal(z)
      return Math.abs(X + Y + Z - 2) < 1e-12 && Math.abs(Math.sqrt(qVal(t1) * qVal(t2) * qVal(t3)) - qVal(n)) < 1e-9
    },
  }
}

/** p. 80, ex. 23: x + y + z + K = 2(α√(x − p) + β√(y − q) + γ√(z − r)), a sum of squares equal to zero */
export function completeSquares23(rng: Rng): Made {
  const al = int(rng, 1, 3), be = int(rng, 1, 3), ga = int(rng, 1, 4), p = int(rng, 1, 4), qq = int(rng, 1, 4), r = int(rng, 1, 5)
  const K = al * al + be * be + ga * ga - (p + qq + r)
  const [x, y, z] = [al * al + p, be * be + qq, ga * ga + r]
  return {
    text: `Rezolvați ecuația $x + y + z${K !== 0 ? sgn(K) : ''} = 2\\left(${kx(al)}\\sqrt{x - ${p}} + ${kx(be)}\\sqrt{y - ${qq}} + ${kx(ga)}\\sqrt{z - ${r}}\\right)$, unde $x, y, z \\in \\mathbb{R}$, cu $x \\geq ${p}$, $y \\geq ${qq}$, $z \\geq ${r}$.`,
    solution: lines(
      `Trecem totul în partea stângă și grupăm: $\\left(x - ${p} - ${2 * al}\\sqrt{x - ${p}} + ${al * al}\\right) + \\left(y - ${qq} - ${2 * be}\\sqrt{y - ${qq}} + ${be * be}\\right) + \\left(z - ${r} - ${2 * ga}\\sqrt{z - ${r}} + ${ga * ga}\\right) = 0$, pentru că $${al * al} + ${be * be} + ${ga * ga} - ${p + qq + r} = ${K}$.`,
      `Fiecare paranteză este un pătrat: $\\left(\\sqrt{x - ${p}} - ${al}\\right)^2 + \\left(\\sqrt{y - ${qq}} - ${be}\\right)^2 + \\left(\\sqrt{z - ${r}} - ${ga}\\right)^2 = 0$. O sumă de pătrate este zero doar dacă fiecare termen este zero.`,
      `Rezultă $\\sqrt{x - ${p}} = ${al}$, $\\sqrt{y - ${qq}} = ${be}$, $\\sqrt{z - ${r}} = ${ga}$, adică $x = ${x}$, $y = ${y}$, $z = ${z}$.`,
    ),
    verify: () => {
      const lhs = x + y + z + K, rhs = 2 * (al * Math.sqrt(x - p) + be * Math.sqrt(y - qq) + ga * Math.sqrt(z - r))
      return Math.abs(lhs - rhs) < 1e-9 && x >= p && y >= qq && z >= r
    },
  }
}

/** p. 80, ex. 24: √(x + p1) + √(y + p2) + √(z + p3) = (x + y + z + K)/(2t) */
export function completeSquares24(rng: Rng): Made {
  const t = int(rng, 2, 5), [p1, p2, p3] = [int(rng, 2, 15) * 10, int(rng, 2, 15) * 10, int(rng, 2, 15) * 10], K = p1 + p2 + p3 + 3 * t * t
  const [x, y, z] = [t * t - p1, t * t - p2, t * t - p3]
  return {
    text: `Determinați numerele reale $x$, $y$, $z$ pentru care $\\sqrt{x + ${p1}} + \\sqrt{y + ${p2}} + \\sqrt{z + ${p3}} = \\frac{x + y + z + ${K}}{${2 * t}}$, unde $x \\geq -${p1}$, $y \\geq -${p2}$, $z \\geq -${p3}$.`,
    solution: lines(
      `Înmulțim cu $${2 * t}$ și trecem totul în partea stângă: $x + y + z + ${K} - ${2 * t}\\left(\\sqrt{x + ${p1}} + \\sqrt{y + ${p2}} + \\sqrt{z + ${p3}}\\right) = 0$. Cum $${K} = ${p1} + ${p2} + ${p3} + 3 \\cdot ${t * t}$, grupăm în pătrate.`,
      `$\\left(\\sqrt{x + ${p1}} - ${t}\\right)^2 + \\left(\\sqrt{y + ${p2}} - ${t}\\right)^2 + \\left(\\sqrt{z + ${p3}} - ${t}\\right)^2 = 0$. O sumă de pătrate este zero doar dacă fiecare termen este zero.`,
      `Rezultă $\\sqrt{x + ${p1}} = \\sqrt{y + ${p2}} = \\sqrt{z + ${p3}} = ${t}$, deci $x + ${p1} = ${t * t}$, $y + ${p2} = ${t * t}$, $z + ${p3} = ${t * t}$, adică $x = ${x}$, $y = ${y}$, $z = ${z}$.`,
    ),
    verify: () => {
      const lhs = Math.sqrt(x + p1) + Math.sqrt(y + p2) + Math.sqrt(z + p3), rhs = (x + y + z + K) / (2 * t)
      return Math.abs(lhs - rhs) < 1e-9 && x >= -p1 && y >= -p2 && z >= -p3
    },
  }
}

// ───────────────────────── chapter 9, applied problems ─────────────────────────

/** p. 80, ex. 1: a rectangular yard, the length k times the width, a fence of several rows of wire */
export function fenceWire(rng: Rng): Made {
  const k = int(rng, 2, 5), W = int(rng, 8, 40), rows = int(rng, 3, 5), A = k * W * W, Lg = k * W, P = 2 * (Lg + W)
  const times = ['', '', 'de două ori', 'de trei ori', 'de patru ori', 'de cinci ori'][k], rw = ['', '', '', 'trei', 'patru', 'cinci'][rows]
  return {
    text: `Suprafața unei curți de formă dreptunghiulară, cu lungimea ${times} mai mare decât lățimea, este de $${A}$ m$^2$. Știind că se împrejmuiește terenul cu un gard format din ${rw} rânduri de sârmă, ce lungime are colacul de sârmă care trebuie folosit?`,
    solution: lines(
      `Dacă lățimea este $\\ell$, lungimea este $${k}\\ell$, iar aria $${k}\\ell \\cdot \\ell = ${k}\\ell^2$.`,
      `$${k}\\ell^2 = ${A} \\Rightarrow \\ell^2 = ${A / k} \\Rightarrow \\ell = ${W}$ m (o lungime este pozitivă); lungimea este $${Lg}$ m.`,
      `Perimetrul este $P = 2\\left(${Lg} + ${W}\\right) = ${P}$ m, iar gardul are ${rw} rânduri de sârmă, deci sârma are lungimea $${rows} \\cdot ${P} = ${rows * P}$ m.`,
    ),
    verify: () => {
      const w = Math.sqrt(A / k)
      return Number.isInteger(w) && Math.abs(w * k * w - A) < 1e-9 && Math.abs(rows * 2 * (k * w + w) - rows * P) < 1e-9
    },
  }
}

/** p. 80, ex. 2: a square window with a given percent of the area of a wall */
const WINDOWS: [number, number, number, number][] = []
for (let a10 = 30; a10 <= 60; a10++) {
  for (let b10 = 20; b10 <= 35; b10++) {
    for (const p of [20, 25, 30, 36, 40, 45, 50, 60, 64, 75]) {
      const v = a10 * b10 * p
      if (v % 100 !== 0) continue
      const s10 = Math.round(Math.sqrt(v / 100))
      if (s10 * s10 === v / 100 && s10 >= 5 && s10 < b10 && a10 > b10) WINDOWS.push([a10, b10, p, s10])
    }
  }
}
export function windowSquare(rng: Rng): Made {
  const [a10, b10, p, s10] = pick(rng, WINDOWS)
  const a = q(a10, 10), b = q(b10, 10), s = q(s10, 10), wall = qMul(a, b), win = qMul(wall, q(p, 100))
  return {
    text: `Pe un perete cu dimensiunile de $${num(a)}$ m lungime și $${num(b)}$ m lățime trebuie amplasată o fereastră în formă de pătrat, care are suprafața egală cu $${p}\\%$ din suprafața peretelui. Care trebuie să fie dimensiunile ferestrei?`,
    solution: lines(
      `Aria peretelui este $${num(a)} \\cdot ${num(b)} = ${num(wall)}$ m$^2$.`,
      `Aria ferestrei este $${p}\\%$ din aceasta: $\\frac{${p}}{100} \\cdot ${num(wall)} = ${num(win)}$ m$^2$.`,
      `Latura $\\ell$ a pătratului verifică $\\ell^2 = ${num(win)} \\Rightarrow \\ell = \\sqrt{${num(win)}} = ${num(s)}$ m (o lungime este pozitivă). Fereastra are dimensiunile $${num(s)}$ m $\\times$ $${num(s)}$ m.`,
    ),
    verify: () => Math.abs(qVal(s) ** 2 - (p / 100) * qVal(a) * qVal(b)) < 1e-9 && qVal(s) < qVal(b),
  }
}

/** p. 80, ex. 3: by how much the side of a square must grow for the area to grow by D */
export function squareGrow(rng: Rng): Made {
  const s1 = int(rng, 6, 30), j = int(rng, 3, 20), s2 = s1 + j, A1 = s1 * s1, D = s2 * s2 - s1 * s1
  return {
    text: `Un teren de sport are aria de $${A1}$ m$^2$ și formă de pătrat. Cu cât trebuie să se mărească latura terenului pentru ca aria să se mărească cu $${D}$ m$^2$?`,
    solution: lines(
      `Latura inițială: $\\ell_1^2 = ${A1} \\Rightarrow \\ell_1 = ${s1}$ m.`,
      `Aria nouă este $${A1} + ${D} = ${A1 + D}$ m$^2$, deci latura nouă este $\\ell_2 = \\sqrt{${A1 + D}} = ${s2}$ m.`,
      `Latura trebuie să se mărească cu $${s2} - ${s1} = ${j}$ m.`,
    ),
    verify: () => Math.abs(Math.sqrt(A1 + D) - Math.sqrt(A1) - j) < 1e-9,
  }
}

/** p. 80, ex. 4 without the figure: a square with a strip cut along two sides, what is left */
export function stripSquare(rng: Rng): Made {
  const s = int(rng, 10, 40), w = int(rng, 2, Math.floor(s / 2)), A = s * s
  return {
    text: `Dintr-un pătrat cu aria de $${A}$ cm$^2$ se taie, de-a lungul a două laturi alăturate, câte o fâșie cu lățimea de $${w}$ cm. Care este aria pătratului rămas? Dar latura lui?`,
    solution: lines(
      `Latura pătratului inițial: $\\ell^2 = ${A} \\Rightarrow \\ell = ${s}$ cm.`,
      `Pătratul rămas are latura $${s} - ${w} = ${s - w}$ cm.`,
      `Aria lui este $${s - w}^2 = ${(s - w) ** 2}$ cm$^2$.`,
    ),
    verify: () => Math.sqrt(A) - w === s - w && (s - w) ** 2 === (Math.sqrt(A) - w) ** 2,
  }
}

/** p. 80, ex. 5: a square room as big as two square bedrooms together */
export function sumOfSquares(rng: Rng): Made {
  const [t0, t1, t2] = pick(rng, [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15]] as [number, number, number][]), sc = pick(rng, [5, 10, 10, 15, 20])
  const a = q(t0 * sc, 10), b = q(t1 * sc, 10), c = q(t2 * sc, 10), A = qAdd(qMul(a, a), qMul(b, b))
  return {
    text: `Suprafața unei sufragerii în formă de pătrat este egală cu suma suprafețelor a două dormitoare în formă de pătrat cu latura de $${num(a)}$ m și, respectiv, de $${num(b)}$ m. Pentru a acoperi sufrageria cu mochetă, ce suprafață de mochetă trebuie cumpărată? Ce latură are sufrageria?`,
    solution: lines(
      `Aria dormitoarelor: $${num(a)}^2 + ${num(b)}^2 = ${num(qMul(a, a))} + ${num(qMul(b, b))} = ${num(A)}$ m$^2$; atât are și sufrageria, deci trebuie cumpărați $${num(A)}$ m$^2$ de mochetă.`,
      `Latura sufrageriei: $\\ell^2 = ${num(A)} \\Rightarrow \\ell = \\sqrt{${num(A)}} = ${num(c)}$ m.`,
    ),
    verify: () => Math.abs(qVal(c) ** 2 - qVal(a) ** 2 - qVal(b) ** 2) < 1e-9 && Math.abs(qVal(A) - qVal(c) ** 2) < 1e-9,
  }
}

/** p. 80, ex. 6: a square room with the area of a rectangle, covered with square tiles */
const TILES: [number, number, number, number][] = []
for (let s = 4; s <= 16; s++) {
  for (const b of [2, 4, 5, 8, 10, 16, 20, 25]) {
    if ((s * s * 10) % b !== 0 || (s * s * 10) / b === b * 10) continue
    for (const t100 of [20, 25, 40, 50, 80]) if ((s * 100) % t100 === 0) TILES.push([s, b, (s * s * 10) / b, t100])
  }
}
export function tilesCount(rng: Rng): Made {
  const [s, b, a10, t100] = pick(rng, TILES), a = q(a10, 10), t = q(t100, 100), n = (s * 100) / t100
  return {
    text: `O încăpere în formă de pătrat are aria egală cu cea a unui teren dreptunghiular având dimensiunile $${num(a)}$ m și $${b}$ m. Ea trebuie acoperită cu dale pătrate având latura de $${num(t)}$ m. Câte dale trebuie cumpărate pentru a acoperi podeaua încăperii?`,
    solution: lines(
      `Aria terenului dreptunghiular este $${num(a)} \\cdot ${b} = ${s * s}$ m$^2$, deci încăperea are $\\ell^2 = ${s * s} \\Rightarrow \\ell = ${s}$ m.`,
      `Pe o latură încap $${s} : ${num(t)} = ${n}$ dale, iar în total $${n}^2 = ${n * n}$ dale.`,
    ),
    verify: () => Math.abs(qVal(a) * b - s * s) < 1e-9 && Math.abs(((s * s) / (qVal(t) ** 2)) - n * n) < 1e-6,
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-g-square-eq', label: 'Ecuații de forma x² = a (Mate 2000+)', topic: 'Algebră', joins: 'vii-square-equation',
    forms: {
      1: [checkSolution, fractionCoefs, proportionBook, shiftedBasic, linearInSquare, decimalMix, radicalValues, radicalCoef],
      2: [sqrtEq, cancelLinear, proportionPoly, proportionRadical, shiftedK, trinomialSquare],
      3: [shiftedAffine, radicalSquare, kRadicalSquare, radicalAffine, denestSquare, rationalCube, completeSquares23, completeSquares24],
    },
  },
  {
    id: 'vii-m2000-g-applied', label: 'Probleme cu pătrate și arii (Mate 2000+)', topic: 'Algebră', joins: 'vii-square-equation',
    forms: {
      1: [],
      2: [squareGrow, stripSquare, sumOfSquares, tilesCount],
      3: [fenceWire, windowSquare],
    },
  },
]
