// Grade VII algebra after the workbook "Mate 2000+ Consolidare" (photographed by the user, `m2000\A`, pp. 14–28):
// lesson 1 (the square root of a perfect square, pp. 14–20) and lesson 2 (the square root of a non-negative
// rational number, pp. 21–28). Levels by the stars of the book: * = 1, ** = 2, *** and **** = 3. The forms are
// appended to the existing kinds `vii-square-roots` and `vii-irrational` (`joins`), so no kind is new.
// Skipped: the tables to copy (p. 15, ex. 1 is a calculation here), the self-evaluation tests (pp. 19–20, 27–28, they
// repeat the exercises above), the proofs with long sums of powers (p. 16 ex. 13, 14; p. 25 ex. 22, 23), the
// cryptarithms of p. 25 ex. 22–23 and p. 26 ex. 27, the telescoping fractions of p. 24 ex. 15 and p. 26 ex. 36.
// Mistake in the book: p. 25, ex. 25 b), for n = 0 the root of x is 11, an odd number.
import type { Made } from './generators'
import { gcd, int, nonZero, pick, poly, shuffle, type Rng } from './tex'
import { q, qAdd, qDec, qDiv, qEq, qKind, qMul, qPar, qTex, qVal, type Q } from './ratUtil'

type Form = (rng: Rng) => Made
export interface GradeKind {
  id: string
  /** Romanian, shown in the interface (ignored when joining) */
  label: string
  topic: 'Algebră' | 'Geometrie'
  /** an existing kind the forms are appended to */
  joins?: string
  /** level 1 easy, 2 medium, 3 hard */
  forms: Record<1 | 2 | 3, Form[]>
}

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const show = (t: string) => `$$${t}$$`
const L = 'abcdefghij'
const items = (xs: string[]) => xs.map((t, i) => `${L[i]}) $${t}$`).join('; ')
const sgn = (s: number) => (s < 0 ? '-' : '+')
const plus = (n: number) => (n === 0 ? '' : ` ${sgn(n)} ${Math.abs(n)}`)
const isqrt = (n: number) => Math.round(Math.sqrt(n))
const isSquare = (n: number) => n >= 0 && isqrt(n) ** 2 === n
const NS = '\\mathbb{N}'
const ZS = '\\mathbb{Z}'
const B = (n: number) => BigInt(n)
const bpow = (b: number, e: number) => B(b) ** B(e)
const bsqrt = (n: bigint): bigint => {
  if (n < 2n) return n
  let x = 1n << BigInt((n.toString(2).length + 1) >> 1)
  for (;;) {
    const y = (x + n / x) >> 1n
    if (y >= x) return x
    x = y
  }
}
const bIsSquare = (n: bigint) => n >= 0n && bsqrt(n) ** 2n === n
const setTex = (xs: string[]) => (xs.length ? `\\left\\{${xs.join('; ')}\\right\\}` : '\\varnothing')
const distinct = <T,>(rng: Rng, pool: T[], n: number) => shuffle(rng, pool).slice(0, n)
const pw = (b: number, e: number) => (e === 1 ? String(b) : `${b}^{${e}}`)
/** a rational above 1 as a mixed number: 2\frac{1}{2} */
const mixTex = (v: Q) => {
  const w = Math.floor(v[0] / v[1]), r = v[0] - w * v[1]
  return w > 0 && r > 0 ? `${w}\\frac{${r}}{${v[1]}}` : qTex(v)
}
const fixed = (x: number, k: number) => x.toFixed(k).replace('.', '{,}')
/** primitive and scaled Pythagorean triples: legs, then hypotenuse */
const TRI: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37]]
const triple = (rng: Rng, k: number): [number, number, number] => {
  const [a, b, h] = pick(rng, TRI)
  return rng() < 0.5 ? [a * k, b * k, h * k] : [b * k, a * k, h * k]
}

const fact = (n: number) => {
  const m = new Map<number, number>()
  for (let p = 2; p * p <= n; p++) while (n % p === 0) { m.set(p, (m.get(p) ?? 0) + 1); n /= p }
  if (n > 1) m.set(n, (m.get(n) ?? 0) + 1)
  return m
}
const fTex = (m: Map<number, number>, half = false) => [...m].sort((a, b) => a[0] - b[0]).map(([p, e]) => pw(p, half ? e / 2 : e)).join(' \\cdot ')

// ───────────────────────────── lesson 1, level 1 ─────────────────────────────

/** p. 15, ex. 1 */
export function squareTable(rng: Rng): Made {
  const xs = distinct(rng, [-9, -8, -7, -6, -5, -4, -3, -2, 0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 4)
  const rs = distinct(rng, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], 3).map((r) => r * r)
  return {
    text: `Completați ($x \\in ${ZS}$): a) calculați $x^2$ pentru $x \\in \\left\\{${xs.join('; ')}\\right\\}$; b) aflați $x$ știind că $x^2 \\in \\left\\{${rs.join('; ')}\\right\\}$.`,
    solution: lines(
      `a) ${xs.map((x) => `$(${x})^2 = ${x * x}$`).join('; ')}.`,
      `b) Un pătrat perfect nenul este pătratul a două numere opuse: ${rs.map((r) => `$x^2 = ${r} \\Rightarrow x \\in \\{-${isqrt(r)}; ${isqrt(r)}\\}$`).join('; ')}.`,
    ),
    verify: () => rs.every((r) => Array.from({ length: 41 }, (_, i) => i - 20).filter((x) => x * x === r).length === 2),
  }
}

/** p. 15, ex. 2 */
export function squaresRange(rng: Rng): Made {
  let n1 = int(rng, 40, 150)
  while (isSquare(n1)) n1++
  let lo = int(rng, 100, 250)
  while (isSquare(lo)) lo++
  let hi = lo + int(rng, 100, 160)
  while (isSquare(hi)) hi++
  let m = int(rng, 200, 700)
  while (isSquare(m)) m++
  const ks = (pred: (n: number) => boolean) => Array.from({ length: 32 }, (_, k) => k).filter((k) => pred(k * k))
  const a = ks((n) => n < n1), b = ks((n) => n > lo && n < hi), c = ks((n) => n > m && n >= 100 && n <= 999)
  const sq = (k: number[]) => k.map((x) => x * x).join('; ')
  return {
    text: lines(
      `a) Scrieți toate pătratele perfecte mai mici decât ${n1}.`,
      `b) Scrieți toate numerele pătrate perfecte cuprinse între ${lo} și ${hi}.`,
      `c) Scrieți pătratele perfecte de trei cifre, mai mari ca ${m}.`,
    ),
    solution: lines(
      `a) Pătratele perfecte sunt $0^2, 1^2, 2^2, \\ldots$ iar $${a[a.length - 1]}^2 = ${a[a.length - 1] ** 2} < ${n1} < ${(a[a.length - 1] + 1) ** 2}$. Sunt: $${sq(a)}$.`,
      `b) De la $${b[0]}^2 = ${b[0] ** 2}$ la $${b[b.length - 1]}^2 = ${b[b.length - 1] ** 2}$: $${sq(b)}$.`,
      `c) De la $${c[0]}^2 = ${c[0] ** 2}$ până la $${c[c.length - 1]}^2 = ${c[c.length - 1] ** 2}$ (următorul, $${c[c.length - 1] + 1}^2$, are patru cifre): $${sq(c)}$.`,
    ),
    verify: () => {
      const all = Array.from({ length: 1000 }, (_, i) => i).filter((i) => Number.isInteger(Math.sqrt(i)))
      return a.length === all.filter((i) => i < n1).length && b.length === all.filter((i) => i > lo && i < hi).length && c.length === all.filter((i) => i > m && i >= 100).length
    },
  }
}

/** p. 15, ex. 3 */
export function squareEqNumbers(rng: Rng): Made {
  const [a, b] = distinct(rng, [4, 5, 6, 7, 8, 9, 11, 12, 13, 15, 16, 20, 25, 30, 36], 2)
  const p = pick(rng, [2, 3, 4, 5, 7, 8]), s = pick(rng, [3, 5, 6, 7, 9, 10, 11].filter((x) => gcd(x, p) === 1))
  const m = pick(rng, [3, 4, 6, 7, 9, 12, 13, 15, 16, 18, 21])
  const its = shuffle(rng, [
    { t: String(a * a), r: q(a), v: a * a },
    { t: String(b * b), r: q(b), v: b * b },
    { t: qTex(q(p * p, s * s)), r: q(p, s), v: (p * p) / (s * s) },
    { t: qDec(q(m * m, 100)), r: q(m, 10), v: (m * m) / 100 },
  ])
  return {
    text: `Determinați numerele raționale care au pătratul egal cu: ${items(its.map((x) => x.t))}.`,
    solution: lines(
      'Numărul $x$ cu $x^2 = c$ este $\\pm\\sqrt{c}$:',
      ...its.map((x, i) => `${L[i]}) $x^2 = ${x.t} \\Rightarrow x \\in \\left\\{-${qTex(x.r).replace(/^-/, '')}; ${qTex(x.r)}\\right\\}$`),
    ),
    verify: () => its.every((x) => Math.abs(qVal(x.r) ** 2 - x.v) < 1e-12),
  }
}

const PBASES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16, 25, 27, 36, 49, 121, 169]
/** p. 15, ex. 4 */
export function primeSquares(rng: Rng): Made {
  type Part = [number, number, boolean]
  const its: { t: string; parts: Part[] }[] = []
  // a plain number
  for (;;) {
    const ps = distinct(rng, [2, 3, 5, 7, 11, 13], int(rng, 2, 3))
    const parts: Part[] = ps.map((p) => [p, 2 * int(rng, 1, 3), false] as Part)
    const n = parts.reduce((acc, [p, e]) => acc * p ** e, 1)
    if (n < 100 || n > 5000) continue
    its.push({ t: String(n), parts })
    break
  }
  while (its.length < 3) {
    const bs = distinct(rng, PBASES, 2)
    const e1 = int(rng, 2, 7), e2 = int(rng, 2, 7)
    const neg = rng() < 0.4 && e2 % 2 === 0
    const parts: Part[] = [[bs[0], e1, false], [bs[1], e2, neg]]
    const f = new Map<number, number>()
    for (const [b, e] of parts) for (const [p, k] of fact(b)) f.set(p, (f.get(p) ?? 0) + k * e)
    if ([...f.values()].some((k) => k % 2) || [...f.values()].some((k) => k > 16)) continue
    its.push({ t: parts.map(([b, e, ng]) => `${ng ? `(-${b})` : b}^{${e}}`).join(' \\cdot '), parts })
  }
  const maps = its.map(({ parts }) => {
    const f = new Map<number, number>()
    for (const [b, e] of parts) for (const [p, k] of fact(b)) f.set(p, (f.get(p) ?? 0) + k * e)
    return f
  })
  return {
    text: `Descompuneți în factori primi numerele următoare și arătați că sunt pătrate perfecte: ${items(its.map((x) => x.t))}.`,
    solution: lines(
      'Descompunem în factori primi; un număr este pătrat perfect când toți exponenții sunt pari.',
      ...its.map((x, i) => `${L[i]}) $${x.t} = ${fTex(maps[i])} = \\left(${fTex(maps[i], true)}\\right)^2$`),
    ),
    verify: () =>
      its.every((x, i) => {
        const val = x.parts.reduce((acc, [b, e]) => acc * bpow(b, e), 1n)
        const root = [...maps[i]].reduce((acc, [p, e]) => acc * bpow(p, e / 2), 1n)
        return root * root === val
      }),
  }
}

/** p. 15, ex. 5 */
export function whichSquares(rng: Rng): Made {
  const nonSq = [2, 3, 5, 6, 7, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24, 26, 28]
  const a = distinct(rng, nonSq, 4).map((b) => ({ b, neg: rng() < 0.5, e: int(rng, 2, 14) }))
  const pa = a.map((x) => ({ ...x, t: `${x.neg ? `(-${x.b})` : x.b}^{${x.e}}`, ok: x.e % 2 === 0 }))
  const exps: { t: string; f: (n: number) => number; why: string }[] = []
  const k = pick(rng, [2, 4, 6, 8, 10, 12]), b2 = pick(rng, [2, 4, 6, 8])
  const pool = [
    { t: `${k}n`, f: (n: number) => k * n, why: `exponentul $${k}n$ este par pentru orice $n$` },
    { t: `${k}n + ${b2}`, f: (n: number) => k * n + b2, why: `exponentul $${k}n + ${b2}$ este par pentru orice $n$` },
    { t: `${k}n + ${b2 + 1}`, f: (n: number) => k * n + b2 + 1, why: `exponentul $${k}n + ${b2 + 1}$ este impar pentru orice $n$ (de exemplu pentru $n = 0$ este ${b2 + 1})` },
    { t: `${pick(rng, [3, 5, 7])}n + ${b2}`, f: () => 0, why: '' },
    { t: 'n^2 + n', f: (n: number) => n * n + n, why: 'exponentul $n^2 + n = n(n + 1)$ este produs de două numere consecutive, deci par' },
    { t: `n^2 + n + ${b2 + 1}`, f: (n: number) => n * n + n + b2 + 1, why: `$n(n + 1)$ este par, deci exponentul $n^2 + n + ${b2 + 1}$ este impar` },
  ]
  // the fourth entry needs its own coefficient in f and in the reason
  const odd = pick(rng, [3, 5, 7])
  pool[3] = { t: `${odd}n + ${b2}`, f: (n: number) => odd * n + b2, why: `pentru $n = 1$ exponentul este ${odd + b2}, impar` }
  exps.push(...distinct(rng, pool, 3))
  const bases = distinct(rng, [5, 7, 11, 13, 15, 28], 3)
  const pb = exps.map((e, i) => ({ ...e, base: bases[i], ok: Array.from({ length: 10 }, (_, n) => n).every((n) => e.f(n) % 2 === 0) }))
  return {
    text: lines(
      `a) Stabiliți care dintre următoarele numere sunt pătrate perfecte: ${pa.map((x) => `$${x.t}$`).join('; ')}.`,
      `b) Stabiliți pentru care dintre numerele următoare avem pătrat perfect oricare ar fi $n \\in ${NS}$: ${pb.map((x) => `$${x.base}^{${x.t}}$`).join('; ')}.`,
    ),
    solution: lines(
      ...pa.map((x, i) => `a${i + 1}) $${x.t}$: exponentul ${x.e} este ${x.ok ? `par, deci este pătrat perfect ($= (${x.b}^{${x.e / 2}})^2$)` : x.neg ? 'impar, iar numărul este negativ' : 'impar, iar baza nu este pătrat perfect'}${x.ok ? '' : `; nu este pătrat perfect`}.`),
      ...pb.map((x, i) => `b${i + 1}) $${x.base}^{${x.t}}$: ${x.ok ? `${x.why}, deci este pătrat perfect pentru orice $n$` : `${x.why}; baza nu este pătrat, deci numărul nu este pătrat perfect pentru orice $n$`}.`),
    ),
    verify: () =>
      pa.every((x) => {
        const v = (x.neg && x.e % 2 ? -1n : 1n) * bpow(x.b, x.e)
        return bIsSquare(v) === x.ok
      }) &&
      pb.every((x) => Array.from({ length: 10 }, (_, n) => n).every((n) => bIsSquare(bpow(x.base, x.f(n)))) === x.ok),
  }
}

/** p. 15, ex. 6 */
export function setSquares(rng: Rng): Made {
  const lo = int(rng, 2, 5), hi = int(rng, 2, 6)
  const A = Array.from({ length: lo + hi + 1 }, (_, i) => i - lo)
  const Bs = [...new Set(A.map((x) => x * x))].sort((x, y) => x - y)
  const C = Bs.map((y) => Math.round(Math.sqrt(y)))
  return {
    text: `Fie $A = \\left\\{${A.join('; ')}\\right\\}$ și $B = \\left\\{y \\mid y = x^2, x \\in A\\right\\}$.\n\na) Determinați elementele mulțimii $B$.\n\nb) Determinați elementele mulțimii $C = \\left\\{z \\mid z = \\sqrt{y}, y \\in B\\right\\}$.`,
    solution: lines(
      `a) Ridicăm la pătrat fiecare element al lui $A$ ($x$ și $-x$ dau același pătrat): $B = ${setTex(Bs.map(String))}$.`,
      `b) Radicalul unui pătrat perfect este numărul nenegativ cu acel pătrat: $C = ${setTex(C.map(String))}$.`,
    ),
    verify: () => Bs.length === new Set(A.map((x) => Math.abs(x))).size && C.every((z, i) => z * z === Bs[i]),
  }
}

/** p. 15, ex. 7 */
export function truthSquare(rng: Rng): Made {
  const m = int(rng, 3, 20), m2 = int(rng, 5, 30), c = int(rng, 2, 12), e = pick(rng, [4, 8]), k = int(rng, 2, 9)
  const sa = pick(rng, [-1, 1]), sb = pick(rng, [-1, 1]), cl = () => pick(rng, [1, -1])
  type P = { t: string; ok: boolean; why: string; lhs: number; claim: number | 'pm' }
  const c1 = cl(), c2 = cl(), c4 = cl(), c5 = cl(), c6 = cl()
  const a = 2.5 * sa, b = 3 * sb
  const props: P[] = [
    { t: `\\sqrt{${m * m}} = ${c1 * m}`, ok: c1 > 0, why: `$\\sqrt{${m * m}} = ${m}$`, lhs: m, claim: c1 * m },
    { t: `\\sqrt{(-${m2})^2} = ${c2 * m2}`, ok: c2 > 0, why: `$\\sqrt{(-${m2})^2} = |-${m2}| = ${m2}$`, lhs: m2, claim: c2 * m2 },
    { t: `\\sqrt{${c * c * c * c}} = \\pm ${c * c}`, ok: false, why: `radicalul este un număr nenegativ, $\\sqrt{${c ** 4}} = ${c * c}$`, lhs: c * c, claim: 'pm' },
    { t: `\\sqrt{${c * c}a^2} = ${c4 * c}a, \\ a ${sa < 0 ? '<' : '>'} 0`, ok: c4 * sa > 0, why: `$\\sqrt{${c * c}a^2} = ${c}|a|$, iar $|a| = ${sa < 0 ? '-a' : 'a'}$, deci este $${sa < 0 ? `-${c}a` : `${c}a`}$`, lhs: c * Math.abs(a), claim: c4 * c * a },
    { t: `\\sqrt{${k * k}a^{${e}}b^2} = ${c5 * k}a^{${e / 2}}b, \\ b ${sb < 0 ? '<' : '>'} 0`, ok: c5 * sb > 0, why: `$a^{${e / 2}} \\ge 0$ (exponent par), deci $\\sqrt{${k * k}a^{${e}}b^2} = ${k}a^{${e / 2}}|b|$, iar $|b| = ${sb < 0 ? '-b' : 'b'}$`, lhs: k * a ** (e / 2) * Math.abs(b), claim: c5 * k * a ** (e / 2) * b },
    { t: `\\sqrt{(-${k}a)^4} = ${c6 * k * k}a^2`, ok: c6 > 0, why: `$\\sqrt{(-${k}a)^4} = \\sqrt{\\left(${k * k}a^2\\right)^2} = ${k * k}a^2$`, lhs: k * k * a * a, claim: c6 * k * k * a * a },
  ]
  const ps = shuffle(rng, props)
  return {
    text: `Stabiliți valoarea de adevăr a propozițiilor: ${items(ps.map((p) => p.t))}.`,
    solution: lines(...ps.map((p, i) => `${L[i]}) ${p.why}; propoziția este **${p.ok ? 'adevărată' : 'falsă'}**.`)),
    verify: () => ps.every((p) => p.ok === (p.claim !== 'pm' && Math.abs(p.lhs - p.claim) < 1e-9)),
  }
}

/** p. 15, ex. 8 */
export function squareEquations(rng: Rng): Made {
  type Eq = { t: string; chk: (x: number) => boolean; sols: number[]; step: string }
  const make = (kind: number): Eq => {
    const s = int(rng, 2, 18)
    switch (kind) {
      case 0:
        return { t: `x^2 = ${s * s}`, chk: (x) => x * x === s * s, sols: [-s, s], step: `$x^2 = ${s * s} = ${s}^2$, deci $x = \\pm ${s}$` }
      case 1: {
        const a = nonZero(rng, -7, 7), t = pick(rng, [2, 3, 4, 5, 6, 7])
        const aa = a > 0 ? t : -t
        return { t: `${aa}x^2 = ${aa * s * s}`, chk: (x) => aa * x * x === aa * s * s, sols: [-s, s], step: `$x^2 = ${aa * s * s} : (${aa}) = ${s * s}$, deci $x = \\pm ${s}$` }
      }
      case 2: {
        const b = nonZero(rng, -40, 40)
        return { t: `x^2${plus(b)} = ${s * s + b}`, chk: (x) => x * x + b === s * s + b, sols: [-s, s], step: `$x^2 = ${s * s + b} ${b < 0 ? '+' : '-'} ${Math.abs(b)} = ${s * s}$, deci $x = \\pm ${s}$` }
      }
      case 3: {
        const d = nonZero(rng, -9, 9), r = int(rng, 2, 8)
        const sols = [-d - r, -d + r].sort((x, y) => x - y)
        return { t: `(x${plus(d)})^2 = ${r * r}`, chk: (x) => (x + d) ** 2 === r * r, sols, step: `$x${plus(d)} = \\pm ${r}$, deci $x \\in \\{${sols.join('; ')}\\}$` }
      }
      default: {
        const a = pick(rng, [-3, -2, 2, 3, 4, 5]), b = nonZero(rng, -60, 60)
        const rr = int(rng, 2, 12)
        const c = a * rr * rr + b
        return { t: `${a}x^2${plus(b)} = ${c}`, chk: (x) => a * x * x + b === c, sols: [-rr, rr], step: `$${a}x^2 = ${c - b}$, $x^2 = ${rr * rr}$, deci $x = \\pm ${rr}$` }
      }
    }
  }
  const kinds = distinct(rng, [0, 1, 2, 3, 4], 3)
  const eqs = kinds.map(make)
  const nat = (e: Eq) => e.sols.filter((x) => x >= 0)
  return {
    text: `Rezolvați ecuațiile: ${items(eqs.map((e) => e.t))}, (i) în mulțimea numerelor naturale; (ii) în mulțimea numerelor întregi.`,
    solution: lines(...eqs.map((e, i) => `${L[i]}) ${e.step}. (i) în $${NS}$: $x \\in ${setTex(nat(e).map(String))}$; (ii) în $${ZS}$: $x \\in ${setTex(e.sols.map(String))}$.`)),
    verify: () =>
      eqs.every((e) => {
        const found = Array.from({ length: 801 }, (_, i) => i - 400).filter(e.chk)
        return found.length === e.sols.length && found.every((x, i) => x === e.sols[i])
      }),
  }
}

/** p. 15, ex. 9 */
export function geoRoot(rng: Rng): Made {
  const b = pick(rng, [2, 3, 4, 5, 6, 7, 8, 9]), n = 2 * int(rng, 5, 150) + 1, c = b - 1
  const h = (n + 1) / 2
  return {
    text: `Folosind formula $1 + a + a^2 + \\ldots + a^n = \\frac{a^{n+1} - 1}{a - 1}$, unde $a \\neq 1$ și $n \\in ${NS}^*$, calculați $\\sqrt{${c === 1 ? '' : c}x + 1}$, unde $x = 1 + ${b} + ${b}^2 + ${b}^3 + \\ldots + ${b}^{${n}}$.`,
    solution: lines(
      `Cu $a = ${b}$: $x = \\frac{${b}^{${n + 1}} - 1}{${b} - 1} = \\frac{${b}^{${n + 1}} - 1}{${c}}$.`,
      show(`${c === 1 ? '' : c}x + 1 = ${b}^{${n + 1}} - 1 + 1 = ${b}^{${n + 1}}`),
      `Exponentul ${n + 1} este par, deci $\\sqrt{${c === 1 ? '' : c}x + 1} = \\sqrt{(${b}^{${h}})^2} = ${b}^{${h}}$.`,
    ),
    verify: () => {
      let x = 0n
      for (let k = 0; k <= n; k++) x += bpow(b, k)
      const v = B(c) * x + 1n
      return bsqrt(v) === bpow(b, h) && bsqrt(v) ** 2n === v
    },
  }
}

/** p. 16, ex. 10, 11, 17 */
export function squareBySum(rng: Rng): Made {
  const variant = int(rng, 0, 4)
  let text = '', solution = '', root = 0, calc: () => number
  if (variant === 0) {
    let n = 0, mm = 0, c = 0
    for (;;) {
      n = int(rng, 20, 120)
      const T = (n * (n + 1)) / 2
      mm = Math.ceil(Math.sqrt(T))
      c = mm * mm - T
      if (c >= 1 && c <= 90) break
    }
    const T = (n * (n + 1)) / 2
    text = `$x = (1 + 2 + 3 + \\ldots + ${n}) + ${c}$`
    solution = lines(show(`1 + 2 + \\ldots + ${n} = \\frac{${n} \\cdot ${n + 1}}{2} = ${T}`), show(`x = ${T} + ${c} = ${mm * mm} = ${mm}^2`))
    root = mm
    calc = () => { let s = 0; for (let k = 1; k <= n; k++) s += k; return s + c }
  } else if (variant === 1) {
    const n = int(rng, 20, 120)
    text = `$x = 2(1 + 2 + 3 + \\ldots + ${n}) + ${n + 1}$`
    solution = lines(show(`x = 2 \\cdot \\frac{${n} \\cdot ${n + 1}}{2} + ${n + 1} = ${n} \\cdot ${n + 1} + ${n + 1} = ${n + 1}(${n} + 1) = ${n + 1}^2`))
    root = n + 1
    calc = () => { let s = 0; for (let k = 1; k <= n; k++) s += k; return 2 * s + n + 1 }
  } else if (variant === 2) {
    const kk = int(rng, 5, 30), m = kk * kk
    text = `$x = 2 + 4 + 6 + \\ldots + ${2 * m} - ${m}^2$`
    solution = lines(show(`2 + 4 + \\ldots + ${2 * m} = 2(1 + 2 + \\ldots + ${m}) = ${m}(${m} + 1)`), show(`x = ${m}(${m} + 1) - ${m}^2 = ${m} = ${kk}^2`))
    root = kk
    calc = () => { let s = 0; for (let k = 1; k <= m; k++) s += 2 * k; return s - m * m }
  } else if (variant === 3) {
    const n = int(rng, 20, 120) * 5 + 4
    text = `$x = ${n + 1} + 2 + 4 + 6 + \\ldots + ${2 * n}$`
    solution = lines(show(`2 + 4 + \\ldots + ${2 * n} = ${n}(${n} + 1)`), show(`x = ${n + 1} + ${n}(${n} + 1) = ${n + 1}(1 + ${n}) = ${n + 1}^2`))
    root = n + 1
    calc = () => { let s = n + 1; for (let k = 1; k <= n; k++) s += 2 * k; return s }
  } else {
    const k = int(rng, 2, 5), n = int(rng, 30, 1500)
    text = `$x = ${k}(1 + 3 + 5 + \\ldots + ${2 * n - 1}) - ${(k - 1) * n} \\cdot ${n}$`
    solution = lines(show(`1 + 3 + \\ldots + ${2 * n - 1} = ${n}^2`), show(`x = ${k} \\cdot ${n}^2 - ${k - 1} \\cdot ${n}^2 = ${n}^2`))
    root = n
    calc = () => { let s = 0; for (let j = 1; j <= n; j++) s += 2 * j - 1; return k * s - (k - 1) * n * n }
  }
  return {
    text: `Calculați numărul natural $x$ și arătați că este pătratul unui număr natural, după care calculați $\\sqrt{x}$: ${text}.`,
    solution: lines(solution, `Deci $\\sqrt{x} = ${root}$.`),
    verify: () => calc() === root * root,
  }
}

/** p. 16, ex. 12 */
export function geoSumPower(rng: Rng): Made {
  const b = int(rng, 2, 7), a = b * b, m = int(rng, 3, 12)
  return {
    text: `Calculați numărul natural $x$ și arătați că este pătratul unui număr natural, după care calculați $\\sqrt{x}$: $x - ${a} = ${a - 1}\\left(${a} + ${a}^2 + ${a}^3 + \\ldots + ${a}^{${m}}\\right)$.`,
    solution: lines(
      `Cu $S = ${a} + ${a}^2 + \\ldots + ${a}^{${m}}$ avem $${a - 1}S = ${a}^{${m + 1}} - ${a}$ (formula $a + a^2 + \\ldots + a^n = \\frac{a^{n+1} - a}{a - 1}$).`,
      show(`x = ${a} + ${a}^{${m + 1}} - ${a} = ${a}^{${m + 1}} = (${b}^{${m + 1}})^2`),
      `Deci $\\sqrt{x} = ${b}^{${m + 1}}$.`,
    ),
    verify: () => {
      let s = 0n
      for (let k = 1; k <= m; k++) s += bpow(a, k)
      const x = B(a) + B(a - 1) * s
      return bsqrt(x) === bpow(b, m + 1) && bsqrt(x) ** 2n === x
    },
  }
}

const ARITH_SQ: [number, number][] = []
for (let k = 2; k <= 12; k++) for (let n = 8; n <= 90; n++) if (isSquare((k * n * (n + 1)) / 2)) ARITH_SQ.push([k, n])
/** p. 16, ex. 15 */
export function arithMultiple(rng: Rng): Made {
  const [k, n] = pick(rng, ARITH_SQ)
  const x = (k * n * (n + 1)) / 2, r = isqrt(x)
  return {
    text: `Arătați că numărul $x = ${k} + ${2 * k} + ${3 * k} + \\ldots + ${n * k}$ este pătrat perfect, după care calculați $\\sqrt{x}$.`,
    solution: lines(
      show(`x = ${k}(1 + 2 + 3 + \\ldots + ${n}) = ${k} \\cdot \\frac{${n} \\cdot ${n + 1}}{2} = ${x} = ${r}^2`),
      `Deci $x$ este pătrat perfect și $\\sqrt{x} = ${r}$.`,
    ),
    verify: () => { let s = 0; for (let j = 1; j <= n; j++) s += k * j; return s === x && r * r === x },
  }
}

/** p. 16, ex. 16 */
export function notSquareSum(rng: Rng): Made {
  const a = pick(rng, [2, 3]), n = int(rng, 30, 400)
  const sol =
    a === 2
      ? lines(
          show(`x = 2 + 2^2 + \\ldots + 2^{${n}} = 2\\left(1 + 2 + \\ldots + 2^{${n - 1}}\\right) = 2\\left(2^{${n}} - 1\\right)`),
          `Numărul $2^{${n}} - 1$ este impar, deci $x$ conține factorul 2 la puterea 1 (exponent impar). Un pătrat perfect are toți exponenții pari în descompunerea în factori primi, deci $x$ nu este pătrat perfect.`,
        )
      : lines(
          show(`x = 3 + 3^2 + \\ldots + 3^{${n}} = 3\\left(1 + 3 + \\ldots + 3^{${n - 1}}\\right)`),
          `Suma $1 + 3 + \\ldots + 3^{${n - 1}}$ are primul termen 1 și ceilalți divizibili cu 3, deci dă restul 1 la împărțirea cu 3. Atunci $x$ se divide cu 3, dar nu cu 9: factorul 3 apare la puterea 1 (exponent impar), deci $x$ nu este pătrat perfect.`,
        )
  return {
    text: `Arătați că numărul $x = ${a} + ${a}^2 + ${a}^3 + \\ldots + ${a}^{${n}}$ nu poate fi pătrat perfect.`,
    solution: sol,
    verify: () => {
      let s = 0n
      for (let k = 1; k <= n; k++) s += bpow(a, k)
      return !bIsSquare(s)
    },
  }
}

// ───────────────────────────── lesson 1, level 2 ─────────────────────────────

/** p. 17, ex. 18 */
export function notSquaresN(rng: Rng): Made {
  type It = { t: string; f: (n: number) => bigint; why: string }
  const lin = (): It => {
    const a0 = pick(rng, [5, 10, 15, 20, 25, 30, 35, 40, 45, 50])
    const sub = rng() < 0.4
    // 5n - 7 is negative for n = 1: the last-digit argument needs positive numbers
    const a = sub && a0 === 5 ? 10 : a0
    const b = pick(rng, sub ? [2, 3, 7, 8] : [2, 3, 7, 8, 12, 13, 17, 18, 23, 27])
    const digs = sub ? [(10 - (b % 10)) % 10, (5 - (b % 10) + 10) % 10] : [b % 10, (b + 5) % 10]
    return {
      t: `${a}n ${sub ? '-' : '+'} ${b}`,
      f: (n) => B(a * n) + B(sub ? -b : b),
      why: `${a}n se termină în 0 sau 5, deci numărul se termină în ${digs[0]} sau ${digs[1]}`,
    }
  }
  const pwr = (): It => {
    const base = pick(rng, [5, 6, 10, 15, 16, 20, 25, 26, 30, 35, 36])
    const u = base % 10 === 6 ? 6 : base % 10
    const ds = u === 6 ? [6, 7, 11, 12, 21, 32] : [2, 3, 7, 8, 12, 13, 17, 18, 22, 23, 27, 28, 33, 37]
    const d = pick(rng, ds)
    return { t: `${base}^n + ${d}`, f: (n) => bpow(base, n) + B(d), why: `pentru $n \\ge 1$, $${base}^n$ se termină în ${u}, deci numărul se termină în ${(u + d) % 10}` }
  }
  const its = [lin(), lin(), pwr(), pwr()]
  const claims = its.map((x, i) => ({ ...x, ex: i }))
  return {
    text: `Arătați că, pentru orice $n \\in ${NS}^*$, numerele următoare nu sunt pătrate perfecte: ${items(claims.map((x) => `x = ${x.t}`))}.`,
    solution: lines(
      'Un pătrat perfect se termină în una din cifrele 0, 1, 4, 5, 6, 9. Calculăm ultima cifră:',
      ...claims.map((x, i) => `${L[i]}) ${x.why}; cifra nu poate fi ultima cifră a unui pătrat perfect, deci numărul nu este pătrat perfect.`),
    ),
    verify: () => claims.every((x) => Array.from({ length: 60 }, (_, i) => i + 1).every((n) => !bIsSquare(x.f(n)))),
  }
}

/** p. 17, ex. 19 */
export function digitProduct(rng: Rng): Made {
  const a = int(rng, 3, 9), x0 = int(rng, 1, 9)
  void x0
  return {
    text: `Arătați că numărul $n = \\sqrt{\\overline{x${a}} \\cdot \\overline{x${a - 2}} + 1}$ este număr natural, pentru orice cifră nenulă $x$.`,
    solution: lines(
      `Scriem $\\overline{x${a}} = 10x + ${a}$ și $\\overline{x${a - 2}} = 10x + ${a - 2}$. Atunci:`,
      show(`(10x + ${a})(10x + ${a - 2}) + 1 = 100x^2 + ${20 * a - 20}x + ${a * (a - 2) + 1} = (10x + ${a - 1})^2`),
      `Deci $n = \\sqrt{(10x + ${a - 1})^2} = 10x + ${a - 1} \\in ${NS}$.`,
    ),
    verify: () => Array.from({ length: 9 }, (_, i) => i + 1).every((x) => (10 * x + a) * (10 * x + a - 2) + 1 === (10 * x + a - 1) ** 2),
  }
}

/** p. 17, ex. 20 */
export function powerSumRoot(rng: Rng): Made {
  const p = pick(rng, [2, 3, 5]), qq = pick(rng, [2, 3, 5, 7].filter((x) => x !== p))
  const s = int(rng, p + 1, p + 4), m = s * s - p * p
  return {
    text: `Arătați că numărul $A = \\sqrt{${p}^{4n+2} \\cdot ${qq * qq}^{n+1} + ${p * p}^{2n} \\cdot ${qq}^{2n+2} \\cdot ${m}}$ este natural, oricare ar fi numărul natural $n$.`,
    solution: lines(
      `Scriem $${qq * qq}^{n+1} = ${qq}^{2n+2}$ și $${p * p}^{2n} = ${p}^{4n}$, apoi dăm factor comun $${p}^{4n} \\cdot ${qq}^{2n+2}$:`,
      show(`A = \\sqrt{${p}^{4n} \\cdot ${qq}^{2n+2}\\left(${p}^2 + ${m}\\right)} = \\sqrt{${p}^{4n} \\cdot ${qq}^{2n+2} \\cdot ${s * s}}`),
      show(`A = ${p}^{2n} \\cdot ${qq}^{n+1} \\cdot ${s} \\in ${NS}`),
    ),
    verify: () => [0, 1, 2, 3, 4].every((n) => {
      const v = bpow(p, 4 * n + 2) * bpow(qq * qq, n + 1) + bpow(p * p, 2 * n) * bpow(qq, 2 * n + 2) * B(m)
      const r = bpow(p, 2 * n) * bpow(qq, n + 1) * B(s)
      return r * r === v
    }),
  }
}

/** p. 17, ex. 21, 22 */
export function pythagoreanPowerRoot(rng: Rng): Made {
  const [x, y, z] = triple(rng, pick(rng, [1, 1, 1, 2]))
  return {
    text: `Fie numărul natural $a = ${x}^{2n} \\cdot ${y * y}^{n+1} + ${y}^{2n} \\cdot ${x * x}^{n+1}$, unde $n \\in ${NS}^*$. Arătați că $\\sqrt{a}$ este număr natural par, pentru orice $n \\in ${NS}^*$.`,
    solution: lines(
      `Scriem $${y * y}^{n+1} = ${y}^{2n+2}$ și $${x * x}^{n+1} = ${x}^{2n+2}$:`,
      show(`a = ${x}^{2n} \\cdot ${y}^{2n+2} + ${y}^{2n} \\cdot ${x}^{2n+2} = ${x}^{2n} \\cdot ${y}^{2n}\\left(${y}^2 + ${x}^2\\right) = (${x} \\cdot ${y})^{2n} \\cdot ${z * z}`),
      show(`\\sqrt{a} = (${x * y})^n \\cdot ${z}`),
      `Numărul $${x * y}$ este par, deci $(${x * y})^n \\cdot ${z}$ este număr natural par.`,
    ),
    verify: () => [1, 2, 3, 4].every((n) => {
      const v = bpow(x, 2 * n) * bpow(y * y, n + 1) + bpow(y, 2 * n) * bpow(x * x, n + 1)
      const r = bsqrt(v)
      return r * r === v && r % 2n === 0n
    }),
  }
}

/** p. 17, ex. 23–25 */
export function signedPowerRoots(rng: Rng): Made {
  const [a, b, c, d] = distinct(rng, [2, 3, 5, 6, 7, 11, 13, 14, 15, 17, 19, 23], 4)
  const e1 = int(rng, 1, 4), e2 = int(rng, 1, 3), e3 = int(rng, 1, 3), E = int(rng, 200, 1100)
  const sa = rng() < 0.5 ? `(-${a})` : String(a), sb = rng() < 0.5 ? `(-${b})` : String(b), sc = rng() < 0.5 ? `(-${c})` : String(c), sd = rng() < 0.5 ? `(-${d})` : String(d)
  const v1 = a ** e1
  const v2 = b ** e2 * c ** e3
  return {
    text: `Efectuați: ${items([`\\sqrt{${sa}^{${2 * e1}}}`, `\\sqrt{${sb}^{${2 * e2}} \\cdot ${sc}^{${2 * e3}}}`, `\\sqrt{${d}^{${2 * E}}}`, `\\sqrt{${sd}^{${2 * E + 2}}}`])}.`,
    solution: lines(
      'Folosim $\\sqrt{x^2} = |x|$: radicalul unei puteri cu exponent par este baza (în modul) la jumătate din exponent.',
      `a) $\\sqrt{${sa}^{${2 * e1}}} = \\sqrt{\\left(${sa}^{${e1}}\\right)^2} = \\left|${sa}^{${e1}}\\right| = ${a}^{${e1}} = ${v1}$`,
      `b) $\\sqrt{${sb}^{${2 * e2}} \\cdot ${sc}^{${2 * e3}}} = \\left|${sb}^{${e2}} \\cdot ${sc}^{${e3}}\\right| = ${b}^{${e2}} \\cdot ${c}^{${e3}} = ${v2}$`,
      `c) $\\sqrt{${d}^{${2 * E}}} = ${d}^{${E}}$`,
      `d) $\\sqrt{${sd}^{${2 * E + 2}}} = \\left|${sd}^{${E + 1}}\\right| = ${d}^{${E + 1}}$`,
    ),
    verify: () => {
      const val = (base: number, neg: boolean, e: number) => (neg && e % 2 ? -1n : 1n) * bpow(base, e)
      const [na, nb, nc, nd] = [sa, sb, sc, sd].map((s) => s.startsWith('('))
      const t1 = val(a, na, 2 * e1), t2 = val(b, nb, 2 * e2) * val(c, nc, 2 * e3), t4 = val(d, nd, 2 * E + 2)
      return bsqrt(t1) === B(v1) && bsqrt(t1) ** 2n === t1 && bsqrt(t2) === B(v2) && bsqrt(t2) ** 2n === t2 && bsqrt(bpow(d, 2 * E)) === bpow(d, E) && bsqrt(t4) === bpow(d, E + 1)
    },
  }
}

/** p. 17, ex. 28 */
export function bigSquareRoots(rng: Rng): Made {
  const rs = distinct(rng, Array.from({ length: 700 }, (_, i) => i + 100).filter((x) => x % 10 !== 0), 3)
  const s2 = pick(rng, [1, -1]), s3 = pick(rng, [1, -1])
  const total = rs[0] + s2 * rs[1] + s3 * rs[2]
  return {
    text: `Calculați: $\\sqrt{${rs[0] ** 2}} ${sgn(s2)} \\sqrt{${rs[1] ** 2}} ${sgn(s3)} \\sqrt{${rs[2] ** 2}}$.`,
    solution: lines(
      'Extragem fiecare radical cu algoritmul de extragere a rădăcinii pătrate (grupăm cifrele câte două, de la dreapta la stânga) și verificăm prin ridicare la pătrat:',
      show(`\\sqrt{${rs[0] ** 2}} = ${rs[0]} \\ (${rs[0]}^2 = ${rs[0] ** 2}), \\quad \\sqrt{${rs[1] ** 2}} = ${rs[1]}, \\quad \\sqrt{${rs[2] ** 2}} = ${rs[2]}`),
      show(`${rs[0]} ${sgn(s2)} ${rs[1]} ${sgn(s3)} ${rs[2]} = ${total}`),
    ),
    verify: () => Math.sqrt(rs[0] ** 2) + s2 * Math.sqrt(rs[1] ** 2) + s3 * Math.sqrt(rs[2] ** 2) === total,
  }
}

/** p. 18, ex. 29–31 */
export function pythagoreanSums(rng: Rng): Made {
  const [l1, l2, h1] = triple(rng, int(rng, 1, 6))
  const [m1, m2, h2] = triple(rng, int(rng, 1, 6))
  let ra = 0, rb = 0, rc = 0, rs = 0
  for (;;) {
    ra = int(rng, 10, 30)
    rb = int(rng, 5, ra - 1)
    rc = int(rng, 4, 24)
    rs = ra * ra - rb * rb + rc * rc
    if (isSquare(rs)) break
  }
  let cc = 0, bb = 0, t = 0, d = 0
  for (;;) {
    cc = int(rng, 8, 30)
    bb = int(rng, 2, cc - 1)
    d = cc * cc - bb * bb
    let w = d
    for (let f = 2; f * f <= w; f++) while (w % (f * f) === 0) w /= f * f
    t = w * pick(rng, [1, 4, 9])
    if (isSquare(d * t) && t < 200) break
  }
  const its = [
    { t: `\\sqrt{${l1}^2 + ${l2}^2}`, v: h1, how: `${l1 * l1} + ${l2 * l2} = ${h1 * h1} = ${h1}^2` },
    { t: `\\sqrt{${h2}^2 - ${m1}^2}`, v: m2, how: `${h2 * h2} - ${m1 * m1} = ${m2 * m2} = ${m2}^2` },
    { t: `\\sqrt{${ra}^2 - ${rb}^2 + ${rc}^2}`, v: isqrt(rs), how: `${ra * ra} - ${rb * rb} + ${rc * rc} = ${rs} = ${isqrt(rs)}^2` },
    { t: `\\sqrt{${t}\\left(${cc}^2 - ${bb}^2\\right)}`, v: isqrt(d * t), how: `${t} \\cdot (${cc * cc} - ${bb * bb}) = ${t} \\cdot ${d} = ${d * t} = ${isqrt(d * t)}^2` },
  ]
  return {
    text: `Efectuați calculele: ${items(its.map((x) => x.t))}.`,
    solution: lines('Calculăm numărul de sub radical și îl scriem ca pătrat perfect:', ...its.map((x, i) => `${L[i]}) $${x.t} = \\sqrt{${x.how}} = ${x.v}$`)),
    verify: () => Math.abs(Math.sqrt(l1 * l1 + l2 * l2) - h1) < 1e-9 && Math.abs(Math.sqrt(h2 * h2 - m1 * m1) - m2) < 1e-9 && Math.abs(Math.sqrt(rs) - isqrt(rs)) < 1e-9 && Math.abs(Math.sqrt(t * (cc * cc - bb * bb)) - isqrt(d * t)) < 1e-9,
  }
}

/** p. 25, ex. 24 (the even natural number) */
export function oddPowerEven(rng: Rng): Made {
  const s = 2 * int(rng, 5, 15), Bc = int(rng, 1, 25)
  const A = s * s - 64 - 8 * Bc
  if (A < 1) return oddPowerEven(rng)
  return {
    text: `Arătați că numărul $a = \\sqrt{${A} \\cdot 2^n \\cdot 8^n + ${Bc} \\cdot 2^n \\cdot 8^{n+1} + 2^n \\cdot 8^{n+2}}$ este natural par, pentru orice $n \\in ${NS}$.`,
    solution: lines(
      'Dăm factor comun $2^n \\cdot 8^n$ și folosim $2^n \\cdot 8^n = 16^n$:',
      show(`a = \\sqrt{2^n \\cdot 8^n\\left(${A} + ${Bc} \\cdot 8 + 8^2\\right)} = \\sqrt{16^n \\cdot ${A + 8 * Bc + 64}} = \\sqrt{\\left(4^n \\cdot ${s}\\right)^2} = ${s} \\cdot 4^n`),
      `Numărul $${s} \\cdot 4^n$ este natural și par (${s} este par).`,
    ),
    verify: () => [0, 1, 2, 3, 4].every((n) => {
      const v = B(A) * bpow(2, n) * bpow(8, n) + B(Bc) * bpow(2, n) * bpow(8, n + 1) + bpow(2, n) * bpow(8, n + 2)
      const r = B(s) * bpow(4, n)
      return r * r === v && r % 2n === 0n
    }),
  }
}

// ───────────────────────────── lesson 1, level 3 ─────────────────────────────

/** p. 18, ex. 33 a), b); ex. 34 */
export function nestedRoots3(rng: Rng): Made {
  for (;;) {
    const m1 = int(rng, 30, 99), m2 = int(rng, 100, 400), c = int(rng, 100, 900)
    const s1 = pick(rng, [1, -1]), s2 = pick(rng, [1, -1])
    const Bn = m2 * m2 - s2 * c, A = m1 * m1 - s1 * m2
    if (Bn < 1 || A < 1) continue
    return {
      text: `Calculați: $\\sqrt{${A} ${sgn(s1)} \\sqrt{${Bn} ${sgn(s2)} \\sqrt{${c * c}}}}$.`,
      solution: lines(
        'Calculăm radicalii începând din interior:',
        show(`\\sqrt{${c * c}} = ${c}`),
        show(`\\sqrt{${Bn} ${sgn(s2)} ${c}} = \\sqrt{${m2 * m2}} = ${m2}`),
        show(`\\sqrt{${A} ${sgn(s1)} ${m2}} = \\sqrt{${m1 * m1}} = ${m1}`),
      ),
      verify: () => Math.abs(Math.sqrt(A + s1 * Math.sqrt(Bn + s2 * Math.sqrt(c * c))) - m1) < 1e-9,
    }
  }
}

/** p. 18, ex. 32 b) */
export function twoNestedSum(rng: Rng): Made {
  for (;;) {
    const [m1, m2] = [int(rng, 20, 60), int(rng, 20, 60)]
    const [c1, c2] = [int(rng, 15, 60), int(rng, 15, 60)]
    const [s1, s2] = [pick(rng, [1, -1]), pick(rng, [1, -1])]
    const A1 = m1 * m1 - s1 * c1, A2 = m2 * m2 - s2 * c2
    if (m1 === m2 || A1 < 1 || A2 < 1) continue
    return {
      text: `Calculați: $\\sqrt{${A1} ${sgn(s1)} \\sqrt{${c1 * c1}}} + \\sqrt{${A2} ${sgn(s2)} \\sqrt{${c2 * c2}}}$.`,
      solution: lines(
        show(`\\sqrt{${A1} ${sgn(s1)} ${c1}} = \\sqrt{${m1 * m1}} = ${m1}, \\qquad \\sqrt{${A2} ${sgn(s2)} ${c2}} = \\sqrt{${m2 * m2}} = ${m2}`),
        show(`${m1} + ${m2} = ${m1 + m2}`),
      ),
      verify: () => Math.abs(Math.sqrt(A1 + s1 * c1) + Math.sqrt(A2 + s2 * c2) - m1 - m2) < 1e-9,
    }
  }
}

const sqfree = (n: number) => { let w = n; for (let f = 2; f * f <= w; f++) while (w % (f * f) === 0) w /= f * f; return w }
/** p. 18, ex. 33 d) */
export function nestedChain(rng: Rng): Made {
  for (;;) {
    const b = pick(rng, [2, 3, 5, 6, 7, 8, 12, 18, 20, 27, 48, 50, 72, 75])
    const sf = sqfree(b), u = Math.round(Math.sqrt(b / sf)), k = int(rng, 1, 8)
    const r2 = sf * k * k, r3 = sf * u * k
    const divs = Array.from({ length: 59 }, (_, i) => i + 2).filter((c) => (r2 * r2) % c === 0 && (r2 * r2) / c <= 3000)
    if (!divs.length) continue
    const c = pick(rng, divs), r1 = (r2 * r2) / c
    if (r1 > 3000 || b * r2 !== r3 * r3) continue
    const s = Math.ceil(Math.sqrt(r3 + 1)) + int(rng, 0, 5), a = s * s - r3
    if (a < 1) continue
    return {
      text: `Calculați: $\\sqrt{${a} + \\sqrt{${b}\\sqrt{${c}\\sqrt{${r1 * r1}}}}}$.`,
      solution: lines(
        'Calculăm din interior spre exterior:',
        show(`\\sqrt{${r1 * r1}} = ${r1}`),
        show(`\\sqrt{${c} \\cdot ${r1}} = \\sqrt{${c * r1}} = ${r2}`),
        show(`\\sqrt{${b} \\cdot ${r2}} = \\sqrt{${b * r2}} = ${r3}`),
        show(`\\sqrt{${a} + ${r3}} = \\sqrt{${s * s}} = ${s}`),
      ),
      verify: () => Math.abs(Math.sqrt(a + Math.sqrt(b * Math.sqrt(c * Math.sqrt(r1 * r1)))) - s) < 1e-9,
    }
  }
}

/** p. 18, ex. 35 a), c), e) */
export function powerSumEq(rng: Rng): Made {
  const a = pick(rng, [3, 5, 7, 13]), c = a - 1
  const variant = int(rng, 0, 1)
  if (variant === 0) {
    const n = 2 * int(rng, 5, 150) + 1, x = (n + 1) / 2
    return {
      text: `Determinați $x \\in ${NS}$, știind că $\\sqrt{1 + ${c} + ${c} \\cdot ${a} + ${c} \\cdot ${a}^2 + \\ldots + ${c} \\cdot ${a}^{${n}}} = ${a}^x$.`,
      solution: lines(
        show(`1 + ${c}\\left(1 + ${a} + ${a}^2 + \\ldots + ${a}^{${n}}\\right) = 1 + ${c} \\cdot \\frac{${a}^{${n + 1}} - 1}{${a} - 1} = 1 + ${a}^{${n + 1}} - 1 = ${a}^{${n + 1}}`),
        `Ecuația devine $\\sqrt{${a}^{${n + 1}}} = ${a}^x$, adică $${a}^{${(n + 1) / 2}} = ${a}^x$, deci $x = ${x}$.`,
      ),
      verify: () => {
        let s = 1n
        for (let k = 0; k <= n; k++) s += B(c) * bpow(a, k)
        return bsqrt(s) === bpow(a, x) && bsqrt(s) ** 2n === s
      },
    }
  }
  const n = 4 * int(rng, 3, 99) + 3, x = (n + 1) / 4
  return {
    text: `Determinați $x \\in ${NS}$, știind că $\\sqrt{${a} + ${c} \\cdot ${a} + ${c} \\cdot ${a}^2 + \\ldots + ${c} \\cdot ${a}^{${n}}} = ${a}^{2x}$.`,
    solution: lines(
      show(`${a} + ${c}\\left(${a} + ${a}^2 + \\ldots + ${a}^{${n}}\\right) = ${a} + ${c} \\cdot \\frac{${a}^{${n + 1}} - ${a}}{${a} - 1} = ${a} + ${a}^{${n + 1}} - ${a} = ${a}^{${n + 1}}`),
      `Ecuația devine $${a}^{${(n + 1) / 2}} = ${a}^{2x}$, deci $2x = ${(n + 1) / 2}$ și $x = ${x}$.`,
    ),
    verify: () => {
      let s = B(a)
      for (let k = 1; k <= n; k++) s += B(c) * bpow(a, k)
      return bsqrt(s) === bpow(a, 2 * x) && bsqrt(s) ** 2n === s
    },
  }
}

/** p. 18, ex. 35 d); ex. 37 */
export function subtractPowers(rng: Rng): Made {
  const a = pick(rng, [2, 3, 4, 5]), c = a - 1
  const M = 2 * int(rng, 3, 60), N = M + int(rng, 5, 40) + int(rng, 0, 300)
  const coef = c === 1 ? '' : `${c} \\cdot `
  return {
    text: `Calculați $x \\in ${NS}$, știind că $\\sqrt{${a}^{${N}} - ${coef}${a}^{${N - 1}} - ${coef}${a}^{${N - 2}} - \\ldots - ${coef}${a}^{${M}}} = ${a}^x$.`,
    solution: lines(
      `Scădem $${c}\\left(${a}^{${M}} + ${a}^{${M + 1}} + \\ldots + ${a}^{${N - 1}}\\right) = ${a}^{${N}} - ${a}^{${M}}$ (formula $a^M + \\ldots + a^{N-1} = \\frac{a^N - a^M}{a - 1}$):`,
      show(`${a}^{${N}} - \\left(${a}^{${N}} - ${a}^{${M}}\\right) = ${a}^{${M}}`),
      `Ecuația devine $\\sqrt{${a}^{${M}}} = ${a}^x$, adică $${a}^{${M / 2}} = ${a}^x$, deci $x = ${M / 2}$.`,
    ),
    verify: () => {
      let v = bpow(a, N)
      for (let k = M; k < N; k++) v -= B(c) * bpow(a, k)
      return v === bpow(a, M) && bsqrt(v) === bpow(a, M / 2)
    },
  }
}

/** p. 18, ex. 38 */
export function countSquares(rng: Rng): Made {
  const N = int(rng, 100, 600), M = int(rng, 100, 900)
  const nA = Math.floor(Math.sqrt(N)) + 1, nB = Math.floor(Math.sqrt(M - 1)) + 1
  return {
    text: `Câte pătrate perfecte conțin mulțimile $A = \\left\\{x \\in ${NS} \\mid 0 \\le x \\le ${N}\\right\\}$ și $B = \\left\\{x \\in ${ZS} \\mid |x| < ${M}\\right\\}$?`,
    solution: lines(
      `$A$: pătratele perfecte $0^2, 1^2, \\ldots, ${nA - 1}^2$ (fiindcă $${nA - 1}^2 = ${(nA - 1) ** 2} \\le ${N} < ${nA}^2 = ${nA * nA}$), adică **${nA}** pătrate perfecte.`,
      `$B$ conține numerele întregi de la $-${M - 1}$ la $${M - 1}$; doar cele nenegative pot fi pătrate perfecte: $0^2, 1^2, \\ldots, ${nB - 1}^2$ (fiindcă $${nB - 1}^2 = ${(nB - 1) ** 2} \\le ${M - 1} < ${nB}^2 = ${nB * nB}$), adică **${nB}** pătrate perfecte.`,
    ),
    verify: () => {
      let a = 0, b = 0
      for (let x = 0; x <= N; x++) if (Number.isInteger(Math.sqrt(x))) a++
      for (let x = -(M - 1); x < M; x++) if (x >= 0 && Number.isInteger(Math.sqrt(x))) b++
      return a === nA && b === nB
    },
  }
}

// ───────────────────────────── lesson 2, level 1 ─────────────────────────────

interface El { t: string; v: Q }
function elements(rng: Rng, n: number): El[] {
  const out: El[] = []
  for (let guard = 0; out.length < n && guard < 400; guard++) {
    const kind = pick(rng, ['frac', 'dec', 'per', 'per', 'pow', 'abs'])
    let e: El | null = null
    if (kind === 'frac') {
      const v = q(nonZero(rng, -12, 12), pick(rng, [5, 7, 8, 9, 11, 13]))
      if (v[1] !== 1) e = { t: qTex(v), v }
    } else if (kind === 'dec') {
      const v = q(nonZero(rng, -40, 40), pick(rng, [2, 4, 5, 8, 10, 20, 25]))
      if (v[1] !== 1) e = { t: qDec(v), v }
    } else if (kind === 'per') {
      const v = q(nonZero(rng, -40, 40), pick(rng, [3, 6, 9, 12, 15, 18, 30, 90, 11]))
      if (v[1] !== 1 && qKind(v) !== 'finita') e = { t: qDec(v), v }
    } else if (kind === 'pow') {
      const b = int(rng, 1, 3), ex = int(rng, 2, 3)
      e = { t: `-${b}^{${ex}}`, v: q(-(b ** ex)) }
    } else {
      const d = pick(rng, [3, 5, 7, 9]), v = q(int(rng, 1, 8), d)
      if (v[1] !== 1) e = { t: `\\left|${qTex(q(-v[0], v[1]))}\\right|`, v }
    }
    if (e && !out.some((o) => qEq(qMul(o.v, o.v), qMul(e!.v, e!.v)))) out.push(e)
  }
  return shuffle(rng, out)
}

/** p. 22, ex. 1; ex. 2 a) */
export function squaresOfRationals(rng: Rng): Made {
  const A = elements(rng, 6)
  const sqs = A.map((x) => qMul(x.v, x.v))
  return {
    text: `Fie mulțimea $A = \\left\\{${A.map((x) => x.t).join('; ')}\\right\\}$. Determinați elementele mulțimii $B = \\left\\{a^2 \\mid a \\in A\\right\\}$.`,
    solution: lines(
      'Aducem fiecare element la o fracție și îl ridicăm la pătrat (pătratul unui număr nenul este pozitiv):',
      ...A.map((x, i) => `$\\left(${x.t}\\right)^2 = ${qTex(x.v) === x.t ? '' : `${qPar(x.v)}^2 = `}${qTex(sqs[i])}$`),
      `$B = ${setTex(sqs.map(qTex))}$.`,
    ),
    verify: () => A.every((x, i) => Math.abs(qVal(sqs[i]) - (x.v[0] / x.v[1]) ** 2) < 1e-12 && qVal(sqs[i]) > 0),
  }
}

/** p. 22, ex. 3 */
export function rootOfSquareSet(rng: Rng): Made {
  const A = elements(rng, 6)
  const abs = A.map((x) => q(Math.abs(x.v[0]), x.v[1]))
  return {
    text: `Fie mulțimea $A = \\left\\{${A.map((x) => x.t).join('; ')}\\right\\}$. Determinați elementele mulțimii $B = \\left\\{y \\mid y = \\sqrt{x^2}, x \\in A\\right\\}$.`,
    solution: lines(
      'Folosim $\\sqrt{x^2} = |x|$, pentru orice număr rațional $x$:',
      ...A.map((x, i) => `$\\sqrt{\\left(${x.t}\\right)^2} = \\left|${x.t}\\right| = ${qTex(abs[i])}$`),
      `$B = ${setTex(abs.map(qTex))}$.`,
    ),
    verify: () => A.every((x, i) => Math.abs(Math.sqrt((x.v[0] / x.v[1]) ** 2) - qVal(abs[i])) < 1e-12),
  }
}

/** p. 22, ex. 2 b), 5, 6 */
export function rootsTable(rng: Rng): Made {
  type It = { t: string; r: Q; step: string }
  const frac = (): It => {
    let p = 0, s = 0
    do { p = int(rng, 2, 25); s = int(rng, 2, 30) } while (gcd(p, s) !== 1 || p === s)
    return { t: `\\frac{${p * p}}{${s * s}}`, r: q(p, s), step: `\\sqrt{\\frac{${p * p}}{${s * s}}} = \\frac{${p}}{${s}}` }
  }
  const dec = (): It => {
    const m = pick(rng, [11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 23, 24, 25, 27, 32, 36, 45, 51]), k = pick(rng, [1, 2])
    const v = q(m * m, 100 ** k)
    return { t: qDec(v), r: q(m, 10 ** k), step: `\\sqrt{${qDec(v)}} = \\sqrt{\\frac{${m * m}}{${100 ** k}}} = \\frac{${m}}{${10 ** k}} = ${qDec(q(m, 10 ** k))}` }
  }
  const mixed = (): It => {
    let p = 0, d = 0, whole = 0, rest = 0
    do { d = int(rng, 2, 9); p = int(rng, d + 1, 3 * d); whole = Math.floor((p * p) / (d * d)); rest = p * p - whole * d * d } while (rest === 0 || gcd(p, d) !== 1)
    return { t: `${whole}\\frac{${rest}}{${d * d}}`, r: q(p, d), step: `\\sqrt{${whole}\\frac{${rest}}{${d * d}}} = \\sqrt{\\frac{${p * p}}{${d * d}}} = \\frac{${p}}{${d}}` }
  }
  const power = (): It => {
    const b = int(rng, 2, 9), e = int(rng, 1, 3)
    return { t: `(-${b})^{${2 * e}}`, r: q(b ** e), step: `\\sqrt{(-${b})^{${2 * e}}} = \\sqrt{\\left(${b}^{${e}}\\right)^2} = ${b ** e}` }
  }
  const its = shuffle(rng, [frac(), frac(), dec(), mixed(), power(), frac()])
  return {
    text: `Calculați $\\sqrt{a}$ pentru fiecare valoare a lui $a$: ${items(its.map((x) => `a = ${x.t}`))}.`,
    solution: lines('Scriem fiecare număr ca fracție, apoi extragem radicalul de la numărător și de la numitor:', ...its.map((x, i) => `${L[i]}) $${x.step}$`)),
    verify: () => its.every((x) => qVal(x.r) > 0),
  }
}

/** p. 22, ex. 4 */
export function truthRational(rng: Rng): Made {
  const m = int(rng, 3, 15)
  let p = 0, s = 0
  do { p = int(rng, 2, 12); s = int(rng, 3, 13) } while (gcd(p, s) !== 1)
  const k = int(rng, 2, 9), r = int(rng, 3, 14), dm = pick(rng, [11, 12, 13, 14, 15, 16, 17, 18, 19, 23, 28]), dd = pick(rng, [10, 100])
  type P = { t: string; ok: boolean; why: string; lhs: number; claim: number | 'pm' }
  const fl = (n: number) => (n > 0 ? n : -n)
  void fl
  const cA = pick(rng, [0, 1, 2]), cB = pick(rng, [0, 1, 2]), cC = pick(rng, [0, 1, 2]), cD = pick(rng, [0, 1])
  const props: P[] = []
  props.push(cA === 0 ? { t: `\\sqrt{${m * m}} = ${m}`, ok: true, why: `$\\sqrt{${m * m}} = ${m}$`, lhs: m, claim: m } : cA === 1 ? { t: `\\sqrt{${m * m}} = -${m}`, ok: false, why: `radicalul este nenegativ: $\\sqrt{${m * m}} = ${m}$`, lhs: m, claim: -m } : { t: `\\sqrt{${m * m}} = \\pm ${m}`, ok: false, why: `$\\sqrt{${m * m}} = ${m}$, nu $\\pm ${m}$`, lhs: m, claim: 'pm' })
  const frac = `\\sqrt{\\frac{${p * p}}{${s * s}}}`
  props.push(cB === 0 ? { t: `${frac} = \\frac{${p}}{${s}}`, ok: true, why: `$${frac} = \\frac{${p}}{${s}}$`, lhs: p / s, claim: p / s } : cB === 1 ? { t: `${frac} = \\frac{${s}}{${p}}`, ok: false, why: `$${frac} = \\frac{${p}}{${s}}$, nu $\\frac{${s}}{${p}}$`, lhs: p / s, claim: s / p } : { t: `${frac} = \\frac{${p}}{${s * s}}`, ok: false, why: `se extrage radicalul și de la numitor: $${frac} = \\frac{${p}}{${s}}$`, lhs: p / s, claim: p / (s * s) })
  const dv = qDec(q(dm * dm, dd * dd))
  props.push(cC === 0 ? { t: `\\sqrt{${dv}} = ${qDec(q(dm, dd))}`, ok: true, why: `$\\sqrt{${dv}} = \\sqrt{\\frac{${dm * dm}}{${dd * dd}}} = ${qDec(q(dm, dd))}$`, lhs: dm / dd, claim: dm / dd } : cC === 1 ? { t: `\\sqrt{${dv}} = \\pm ${qDec(q(dm, dd))}`, ok: false, why: `radicalul este nenegativ: $\\sqrt{${dv}} = ${qDec(q(dm, dd))}$`, lhs: dm / dd, claim: 'pm' } : { t: `\\sqrt{${dv}} = ${qDec(q(dm, dd * 10))}`, ok: false, why: `$\\sqrt{${dv}} = \\sqrt{\\frac{${dm * dm}}{${dd * dd}}} = ${qDec(q(dm, dd))}$`, lhs: dm / dd, claim: dm / (dd * 10) })
  props.push(cD === 0 ? { t: `\\sqrt{\\frac{${k * r * r}}{${k}}} = ${r}`, ok: true, why: `$\\frac{${k * r * r}}{${k}} = ${r * r}$, deci radicalul este ${r}`, lhs: r, claim: r } : { t: `\\sqrt{\\frac{${k * r * r}}{${k}}} = ${r * r}`, ok: false, why: `$\\frac{${k * r * r}}{${k}} = ${r * r}$, iar $\\sqrt{${r * r}} = ${r}$, nu ${r * r}`, lhs: r, claim: r * r })
  const dn = int(rng, 11, 29)
  props.push({ t: `\\sqrt{${dn * dn}} = ${dn}`, ok: true, why: `$${dn}^2 = ${dn * dn}$`, lhs: dn, claim: dn })
  const ps = shuffle(rng, props)
  return {
    text: `Stabiliți valoarea de adevăr a propozițiilor: ${items(ps.map((x) => x.t))}.`,
    solution: lines(...ps.map((x, i) => `${L[i]}) ${x.why}; propoziția este **${x.ok ? 'adevărată' : 'falsă'}**.`)),
    verify: () => ps.every((x) => x.ok === (x.claim !== 'pm' && Math.abs(x.lhs - x.claim) < 1e-9)),
  }
}

// ───────────────────────────── lesson 2, level 2 ─────────────────────────────

/** p. 23, ex. 9 */
export function bigDecimalRoot(rng: Rng): Made {
  const ks = shuffle(rng, [1, 2, 3, 2, 3, 1]).slice(0, 4)
  const ms = ks.map((k) => (k === 1 ? int(rng, 100, 399) : k === 2 ? int(rng, 100, 999) : int(rng, 11, 199)))
  const fixedMs = ms.map((m, i) => (m % 10 === 0 ? m + 1 : m) + (i === 0 ? 0 : 0))
  const xs = fixedMs.map((m, i) => ({ m, k: ks[i], v: q(m * m, 100 ** ks[i]) }))
  return {
    text: `Efectuați: ${items(xs.map((x) => `\\sqrt{${qDec(x.v)}}`))}.`,
    solution: lines(
      'Extragem rădăcina pătrată cu algoritmul (grupăm cifrele câte două, de la virgulă spre stânga și spre dreapta) sau scriem numărul ca fracție zecimală:',
      ...xs.map((x, i) => `${L[i]}) $\\sqrt{${qDec(x.v)}} = \\sqrt{\\frac{${x.m * x.m}}{${100 ** x.k}}} = \\frac{${x.m}}{${10 ** x.k}} = ${qDec(q(x.m, 10 ** x.k))}$, căci $${qDec(q(x.m, 10 ** x.k))}^2 = ${qDec(x.v)}$`),
    ),
    verify: () => xs.every((x) => Math.abs(Math.sqrt(qVal(x.v)) - x.m / 10 ** x.k) < 1e-9),
  }
}

/** p. 23, ex. 10 */
export function mixedDecimalExpr(rng: Rng): Made {
  const coefMixed = (): { t: string; v: Q } => {
    const d = pick(rng, [2, 3, 5, 7]), v = q(int(rng, 1, 3) * d + int(rng, 1, d - 1), d)
    return { t: mixTex(v), v }
  }
  const dec = () => { const m = pick(rng, [3, 12, 14, 17, 15, 12, 18, 21, 11, 13]), k = pick(rng, [1, 2]); return { m, k, x: q(m * m, 100 ** k) } }
  const c1 = coefMixed(), c2 = coefMixed(), d1 = dec(), d2 = dec()
  const cp = pick(rng, [1, 2, 4, 5, 7, 8]), pv = q(cp, 9), s = int(rng, 12, 30)
  const [s2, s3] = [pick(rng, [1, -1]), pick(rng, [1, -1])]
  const r1 = q(d1.m, 10 ** d1.k), r2 = q(d2.m, 10 ** d2.k)
  const t1 = qMul(c1.v, r1), t2 = qMul(c2.v, r2), t3 = qMul(pv, q(s))
  const total = qAdd(qAdd(t1, qMul(q(s2), t2)), qMul(q(s3), t3))
  return {
    text: `Efectuați: $${c1.t} \\cdot \\sqrt{${qDec(d1.x)}} ${sgn(s2)} ${c2.t} \\cdot \\sqrt{${qDec(d2.x)}} ${sgn(s3)} 0{,}(${cp}) \\cdot \\sqrt{${s * s}}$.`,
    solution: lines(
      show(`\\sqrt{${qDec(d1.x)}} = ${qDec(r1)}, \\quad \\sqrt{${qDec(d2.x)}} = ${qDec(r2)}, \\quad \\sqrt{${s * s}} = ${s}, \\quad 0{,}(${cp}) = \\frac{${cp}}{9}`),
      show(`${c1.t} = ${qTex(c1.v)}, \\quad ${c2.t} = ${qTex(c2.v)}`),
      show(`${qTex(c1.v)} \\cdot ${qTex(r1)} ${sgn(s2)} ${qTex(c2.v)} \\cdot ${qTex(r2)} ${sgn(s3)} \\frac{${cp}}{9} \\cdot ${s} = ${qTex(t1)} ${sgn(s2)} ${qTex(t2)} ${sgn(s3)} ${qTex(t3)} = ${qTex(total)}`),
    ),
    verify: () => Math.abs(qVal(c1.v) * Math.sqrt(qVal(d1.x)) + s2 * qVal(c2.v) * Math.sqrt(qVal(d2.x)) + s3 * (cp / 9) * Math.sqrt(s * s) - qVal(total)) < 1e-9,
  }
}

/** p. 23, ex. 10 e), g) */
export function trinomialRoot(rng: Rng): Made {
  const d = pick(rng, [2, 3, 4, 5]), a = q(int(rng, 1, 2) * d + int(rng, 1, d - 1), d)
  const d2 = pick(rng, [2, 3, 4, 5].filter((x) => x !== d)), b = q(int(rng, 1, 2) * d2 + int(rng, 1, d2 - 1), d2)
  const s1 = pick(rng, [1, -1])
  const r1 = qAdd(a, qMul(q(s1), b)), r1abs = q(Math.abs(r1[0]), r1[1])
  const da = q(int(rng, 1, 9), 10), db = q(int(rng, 1, 49), 100)
  const s2 = pick(rng, [1, -1])
  const r2 = qAdd(da, qMul(q(s2), db)), r2abs = q(Math.abs(r2[0]), r2[1])
  return {
    text: `Efectuați: ${items([
      `\\sqrt{\\left(${mixTex(a)}\\right)^2 ${sgn(s1)} 2 \\cdot ${mixTex(a)} \\cdot ${mixTex(b)} + \\left(${mixTex(b)}\\right)^2}`,
      `\\sqrt{(${qDec(da)})^2 ${sgn(s2)} 2 \\cdot ${qDec(da)} \\cdot ${qDec(db)} + (${qDec(db)})^2}`,
    ])}.`,
    solution: lines(
      'Numărul de sub radical este dezvoltarea pătratului unei sume sau a unei diferențe, $\\sqrt{(u \\pm v)^2} = |u \\pm v|$:',
      `a) $\\sqrt{\\left(${mixTex(a)} ${sgn(s1)} ${mixTex(b)}\\right)^2} = \\left|${qTex(a)} ${sgn(s1)} ${qTex(b)}\\right| = \\left|${qTex(r1)}\\right| = ${qTex(r1abs)}$`,
      `b) $\\sqrt{(${qDec(da)} ${sgn(s2)} ${qDec(db)})^2} = \\left|${qDec(r2)}\\right| = ${qDec(r2abs)}$`,
    ),
    verify: () => {
      const A = qVal(a), Bv = qVal(b)
      return Math.abs(Math.sqrt(A * A + s1 * 2 * A * Bv + Bv * Bv) - qVal(r1abs)) < 1e-9 && Math.abs(Math.sqrt(qVal(da) ** 2 + s2 * 2 * qVal(da) * qVal(db) + qVal(db) ** 2) - qVal(r2abs)) < 1e-9
    },
  }
}

/** p. 24, ex. 12 */
export function pythagorasFraction(rng: Rng): Made {
  const mk = (variant: number) => {
    const [l1, l2, h1] = triple(rng, int(rng, 1, 5)), [m1, m2, h2] = triple(rng, int(rng, 1, 5))
    if (variant === 0) {
      // (h1^2 - l1^2) / (m1^2 + m2^2): square roots l2 and h2
      return { t: `\\frac{${h1}^2 - ${l1}^2}{${m1}^2 + ${m2}^2}`, num: `${h1 * h1} - ${l1 * l1} = ${l2 * l2}`, den: `${m1 * m1} + ${m2 * m2} = ${h2 * h2}`, r: q(l2, h2), a: l2 * l2, b: h2 * h2, rn: l2, rd: h2 }
    }
    return { t: `\\frac{${l1}^2 + ${l2}^2}{${h2}^2 - ${m1}^2}`, num: `${l1 * l1} + ${l2 * l2} = ${h1 * h1}`, den: `${h2 * h2} - ${m1 * m1} = ${m2 * m2}`, r: q(h1, m2), a: h1 * h1, b: m2 * m2, rn: h1, rd: m2 }
  }
  const its = shuffle(rng, [mk(0), mk(1)])
  return {
    text: `Efectuați: ${items(its.map((x) => `\\sqrt{${x.t}}`))}.`,
    solution: lines(...its.map((x, i) => `${L[i]}) Numărătorul: $${x.num}$; numitorul: $${x.den}$. Deci $\\sqrt{${x.t}} = \\sqrt{\\frac{${x.a}}{${x.b}}} = \\frac{${x.rn}}{${x.rd}}${gcd(x.rn, x.rd) > 1 ? ` = ${qTex(x.r)}` : ''}$`)),
    verify: () => its.every((x) => Math.abs(Math.sqrt(x.a / x.b) - qVal(x.r)) < 1e-12 && isSquare(x.a) && isSquare(x.b)),
  }
}

/** p. 24, ex. 13 */
export function fractionPythagoras(rng: Rng): Made {
  type It = { t: string; r: Q; step: string }
  const k1 = (): It => {
    const [c, b, h] = pick(rng, [[3, 4, 5], [5, 12, 13], [4, 3, 5], [12, 5, 13], [6, 8, 10], [8, 15, 17]] as [number, number, number][])
    const a = int(rng, 2, 9)
    return { t: `${a}^2 + \\frac{${a}^2 \\cdot ${b}^2}{${c}^2}`, r: q(a * h, c), step: `${a}^2\\left(1 + \\frac{${b * b}}{${c * c}}\\right) = ${a}^2 \\cdot \\frac{${h * h}}{${c * c}} = \\left(\\frac{${a * h}}{${c}}\\right)^2` }
  }
  const k2 = (): It => {
    const [c, b, h] = pick(rng, [[3, 4, 5], [5, 12, 13], [4, 3, 5], [12, 5, 13], [6, 8, 10], [8, 15, 17]] as [number, number, number][])
    const a = int(rng, 2, 9)
    return { t: `\\frac{${a}^2 \\cdot ${h}^2}{${c}^2} - ${a}^2`, r: q(a * b, c), step: `${a}^2\\left(\\frac{${h * h}}{${c * c}} - 1\\right) = ${a}^2 \\cdot \\frac{${b * b}}{${c * c}} = \\left(\\frac{${a * b}}{${c}}\\right)^2` }
  }
  const its = shuffle(rng, [k1(), k2(), k1()])
  return {
    text: `Efectuați calculele: ${items(its.map((x) => `\\sqrt{${x.t}}`))}.`,
    solution: lines('Dăm factor comun $a^2$ și aducem la același numitor:', ...its.map((x, i) => `${L[i]}) $\\sqrt{${x.t}} = \\sqrt{${x.step}} = ${qTex(x.r)}$`)),
    verify: () => its.every((x) => qVal(x.r) > 0),
  }
}

/** p. 24, ex. 14 a) */
export function sqrtApprox(rng: Rng): Made {
  const k = pick(rng, [1, 2])
  const nonSq = (lo: number, hi: number) => { for (;;) { const n = int(rng, lo, hi); if (!isSquare(n)) return n } }
  const num = (): { t: string; N: number } => {
    if (rng() < 0.3) { const N = nonSq(100, 3000); return { t: qDec(q(N, 100)), N } }
    const n = nonSq(2, 300)
    return { t: String(n), N: 100 * n }
  }
  const lack = [num(), num(), num()], excess = [num(), num(), num()]
  const approx = (N: number) => bsqrt(B(N) * bpow(100, k - 1))
  const lo = (N: number) => Number(approx(N)) / 10 ** k
  const row = (x: { t: string; N: number }, up: boolean) => {
    const l = Number(approx(x.N))
    return `$\\sqrt{${x.t}} \\approx ${fixed(up ? (l + 1) / 10 ** k : l / 10 ** k, k)}$ ($${fixed(l / 10 ** k, k)} < \\sqrt{${x.t}} < ${fixed((l + 1) / 10 ** k, k)}$)`
  }
  return {
    text: `Calculați rădăcina pătrată cu aproximație de o ${k === 1 ? 'zecime' : 'sutime'}: (i) prin lipsă pentru: ${lack.map((x) => `$${x.t}$`).join('; ')}; (ii) prin adaos pentru: ${excess.map((x) => `$${x.t}$`).join('; ')}.`,
    solution: lines(
      `Aflăm două numere cu ${k} ${k === 1 ? 'zecimală' : 'zecimale'} consecutive între care se află radicalul (cu algoritmul de extragere); aproximația prin lipsă este cel mai mic, prin adaos cel mai mare.`,
      `(i) ${lack.map((x, i) => `${L[i]}) ${row(x, false)}`).join('; ')}.`,
      `(ii) ${excess.map((x, i) => `${L[i]}) ${row(x, true)}`).join('; ')}.`,
    ),
    verify: () => [...lack, ...excess].every((x) => lo(x.N) <= Math.sqrt(x.N / 100) && Math.sqrt(x.N / 100) < lo(x.N) + 10 ** -k + 1e-12 && !isSquare(x.N)),
  }
}

/** p. 24, ex. 14 b), c) */
export function sqrtBounds(rng: Rng): Made {
  type It = { t: string; r: Q; neg: boolean }
  const rad = (): Q => {
    for (;;) {
      const kind = int(rng, 0, 2)
      const r = kind === 0 ? q(int(rng, 2, 700)) : kind === 1 ? q(int(rng, 12, 99), 10) : q(int(rng, 3, 99) * 2 + 1, 2)
      if (isSquare(r[0] * r[1])) continue
      return r
    }
  }
  const mk = (): It => { const r = rad(); return { t: `\\sqrt{${r[1] === 1 ? r[0] : r[1] === 10 ? qDec(r) : qTex(r)}}`, r, neg: rng() < 0.5 } }
  const b = [mk(), mk()], c = [mk(), mk()]
  const val = (x: It) => (x.neg ? -1 : 1) * Math.sqrt(qVal(x.r))
  const txt = (x: It) => (x.neg ? `-${x.t}` : x.t)
  const expl = (x: It) => {
    const k = Math.floor(Math.sqrt(qVal(x.r)))
    return `$${k}^2 < ${qDec(x.r) === qTex(x.r) ? qTex(x.r) : qDec(x.r)} < ${k + 1}^2 \\Rightarrow ${k} < ${x.t} < ${k + 1}${x.neg ? ` \\Rightarrow -${k + 1} < ${txt(x)} < -${k}` : ''}$`
  }
  return {
    text: lines(
      `a) Aflați cel mai mare număr întreg mai mic sau egal decât fiecare dintre numerele: ${b.map((x) => `$${txt(x)}$`).join('; ')}.`,
      `b) Găsiți cel mai mic număr întreg mai mare sau egal decât fiecare dintre numerele: ${c.map((x) => `$${txt(x)}$`).join('; ')}.`,
    ),
    solution: lines(
      ...b.map((x, i) => `a${i + 1}) ${expl(x)}, deci cel mai mare întreg $\\le ${txt(x)}$ este **${Math.floor(val(x))}**.`),
      ...c.map((x, i) => `b${i + 1}) ${expl(x)}, deci cel mai mic întreg $\\ge ${txt(x)}$ este **${Math.ceil(val(x))}**.`),
    ),
    verify: () => [...b, ...c].every((x) => !Number.isInteger(val(x))),
  }
}

/** p. 24, ex. 16, 17 */
export function periodicRootSum(rng: Rng): Made {
  const pairs: [number, number][] = []
  for (let c = 1; c <= 9; c++) for (let t = 1; t <= 6; t++) if (c * t * t <= 40) pairs.push([c, t])
  const [c, t] = pick(rng, pairs), k = c * t * t, m = pick(rng, [3, 4])
  const terms = [`\\sqrt{${k} \\cdot 0{,}(${c})}`, `\\sqrt{${10 * k} \\cdot 0{,}0(${c})}`, `\\sqrt{${100 * k} \\cdot 0{,}00(${c})}`, `\\sqrt{${1000 * k} \\cdot 0{,}000(${c})}`].slice(0, m)
  const val = q(c * t, 3)
  return {
    text: `Calculați $a = ${terms.join(' + ')}$.`,
    solution: lines(
      show(`0{,}(${c}) = \\frac{${c}}{9}, \\quad 0{,}0(${c}) = \\frac{${c}}{90}, \\quad 0{,}00(${c}) = \\frac{${c}}{900}${m === 4 ? `, \\quad 0{,}000(${c}) = \\frac{${c}}{9000}` : ''}`),
      `Fiecare termen este egal: $\\sqrt{${k} \\cdot \\frac{${c}}{9}} = \\sqrt{\\frac{${k * c}}{9}} = \\sqrt{\\left(\\frac{${c * t}}{3}\\right)^2} = ${qTex(val)}$.`,
      show(`a = ${m} \\cdot ${qTex(val)} = ${qTex(qMul(q(m), val))}`),
    ),
    verify: () => {
      let sum = 0
      for (let j = 0; j < m; j++) sum += Math.sqrt(k * 10 ** j * (c / 9 / 10 ** j))
      return Math.abs(sum - m * ((c * t) / 3)) < 1e-9
    },
  }
}

/** p. 24, ex. 18 */
export function periodicSum(rng: Rng): Made {
  const b = int(rng, 2, 6), m = int(rng, 4, 8)
  const term = (i: number) => `\\sqrt{\\frac{${9 * b + i}}{${b}{,}(${i})}}`
  return {
    text: `Arătați că numărul $a = ${term(1)} + ${term(2)} + ${term(3)} + \\ldots + ${term(m)}$ este natural și calculați-l.`,
    solution: lines(
      `Avem $${b}{,}(i) = ${b} + \\frac{i}{9} = \\frac{${9 * b} + i}{9}$, deci fiecare termen este:`,
      show(`\\sqrt{\\frac{${9 * b} + i}{\\frac{${9 * b} + i}{9}}} = \\sqrt{9} = 3`),
      `Suma are ${m} termeni, deci $a = ${m} \\cdot 3 = ${3 * m} \\in ${NS}$.`,
    ),
    verify: () => Array.from({ length: m }, (_, j) => j + 1).reduce((s, i) => s + Math.sqrt((9 * b + i) / (b + i / 9)), 0) - 3 * m < 1e-9,
  }
}

/** p. 25, ex. 19 a), b) */
export function oddSumRatio(rng: Rng): Made {
  const n = int(rng, 5, 40), mm = n + int(rng, 2, 40)
  const variant = int(rng, 0, 1)
  const top = variant === 0 ? `1 + 3 + 5 + \\ldots + ${2 * mm - 1}` : `1 + 3 + 5 + \\ldots + ${2 * mm - 3} + ${2 * mm - 1}`
  const bot = variant === 0 ? `1 + 3 + 5 + \\ldots + ${2 * n - 1}` : `1 + 3 + 5 + \\ldots + ${2 * n - 3} + ${2 * n - 1}`
  const r = q(mm, n)
  return {
    text: `Calculați: $\\sqrt{\\dfrac{${top}}{${bot}}}$.`,
    solution: lines(
      `Suma primelor $k$ numere impare este $k^2$. Numărătorul are $${mm}$ termeni ($${2 * mm - 1} = 2 \\cdot ${mm} - 1$), iar numitorul $${n}$ termeni:`,
      show(`\\sqrt{\\frac{${mm}^2}{${n}^2}} = \\frac{${mm}}{${n}}${gcd(mm, n) > 1 ? ` = ${qTex(r)}` : ''}`),
    ),
    verify: () => {
      let a = 0, bsum = 0
      for (let j = 1; j <= 2 * mm - 1; j += 2) a += j
      for (let j = 1; j <= 2 * n - 1; j += 2) bsum += j
      return Math.abs(Math.sqrt(a / bsum) - qVal(r)) < 1e-12
    },
  }
}

/** p. 25, ex. 20 */
export function telescopingRoot(rng: Rng): Made {
  const m = int(rng, 20, 60), e = m + 3 + int(rng, 0, m), r = int(rng, 1, 3)
  const D = qAdd(q(m - 1, m + 1), q(1, e))
  const K = qDiv(q(r * r), D)
  const first = `\\frac{1}{1 \\cdot 2} + \\frac{1}{2 \\cdot 3} + \\frac{1}{3 \\cdot 4} + \\ldots + \\frac{1}{${m} \\cdot ${m + 1}}`
  const second = `\\frac{1}{${m + 1} \\cdot ${m + 2}} + \\frac{1}{${m + 2} \\cdot ${m + 3}} + \\ldots + \\frac{1}{${e - 1} \\cdot ${e}}`
  return {
    text: `Calculați: $\\sqrt{${qTex(K)} \\cdot \\left[\\left(${first}\\right) - \\left(${second}\\right)\\right]}$.`,
    solution: lines(
      'Folosim $\\frac{1}{k(k+1)} = \\frac{1}{k} - \\frac{1}{k+1}$; sumele se reduc telescopic:',
      show(`${first} = 1 - \\frac{1}{${m + 1}} = \\frac{${m}}{${m + 1}}`),
      show(`${second} = \\frac{1}{${m + 1}} - \\frac{1}{${e}}`),
      show(`\\text{paranteza} = \\frac{${m}}{${m + 1}} - \\frac{1}{${m + 1}} + \\frac{1}{${e}} = ${qTex(D)}`),
      show(`\\sqrt{${qTex(K)} \\cdot ${qTex(D)}} = \\sqrt{${r * r}} = ${r}`),
    ),
    verify: () => {
      let s1 = 0, s2 = 0
      for (let k = 1; k <= m; k++) s1 += 1 / (k * (k + 1))
      for (let k = m + 1; k < e; k++) s2 += 1 / (k * (k + 1))
      return Math.abs(Math.sqrt(qVal(K) * (s1 - s2)) - r) < 1e-9
    },
  }
}

// ───────────────────────────── lesson 2, level 3 ─────────────────────────────

/** p. 25, ex. 21 c); ex. 28 a) */
export function periodicDigits(rng: Rng): Made {
  const variant = int(rng, 0, 1)
  if (variant === 0) {
    const pairs: string[] = []
    const ok: [number, number][] = []
    for (let x = 1; x <= 8; x++) for (let y = 1; y <= 8; y++) if (x !== y && (x + y) % 9 === 0 && isSquare((x + y) / 9)) ok.push([x, y])
    ok.forEach(([x, y]) => pairs.push(`(${x}; ${y})`))
    return {
      text: `Determinați cifrele nenule $x$ și $y$ ($x \\neq y$) pentru care $a = \\sqrt{0{,}x(y) + 0{,}y(x)}$ este număr natural.`,
      solution: lines(
        show(`0{,}x(y) = \\frac{\\overline{xy} - x}{90} = \\frac{9x + y}{90}, \\qquad 0{,}y(x) = \\frac{9y + x}{90}`),
        show(`a = \\sqrt{\\frac{10x + 10y}{90}} = \\sqrt{\\frac{x + y}{9}} = \\frac{\\sqrt{x + y}}{3}`),
        `$a$ este natural când $x + y$ este multiplu de 9 și pătrat perfect; cum $x + y \\le 15$, avem $x + y = 9$ (și atunci $a = 1$). Perechile $(x; y)$: $${pairs.join('; ')}$.`,
      ),
      verify: () => ok.length === 8 && ok.every(([x, y]) => Number.isInteger(Math.sqrt((9 * x + y) / 90 + (9 * y + x) / 90))),
    }
  }
  let a = 0, b = 0, ok: [number, number][] = []
  for (;;) {
    a = int(rng, 1, 5); b = int(rng, 1, 5)
    ok = []
    for (let x = 1; x <= 9; x++) for (let y = 1; y <= 9; y++) if (x !== y && isSquare(9 * (a + b) + x + y)) ok.push([x, y])
    if (ok.length >= 2 && ok.length <= 8) break
  }
  const sums = [...new Set(ok.map(([x, y]) => x + y))]
  return {
    text: `Determinați cifrele nenule $x$ și $y$ ($x \\neq y$) pentru care numărul $\\sqrt{${a}{,}(x) + ${b}{,}(y)}$ este rațional.`,
    solution: lines(
      show(`${a}{,}(x) + ${b}{,}(y) = ${a + b} + \\frac{x + y}{9} = \\frac{${9 * (a + b)} + x + y}{9}`),
      `Radicalul este rațional când $${9 * (a + b)} + x + y$ este pătrat perfect. Cum $${9 * (a + b) + 3} \\le ${9 * (a + b)} + x + y \\le ${9 * (a + b) + 17}$, obținem $x + y \\in \\{${sums.join('; ')}\\}$ și perechile $(x; y)$: $${ok.map(([x, y]) => `(${x}; ${y})`).join('; ')}$.`,
    ),
    verify: () => {
      const got: string[] = []
      for (let x = 1; x <= 9; x++) for (let y = 1; y <= 9; y++) if (x !== y) { const r = Math.sqrt(a + b + (x + y) / 9) * 3; if (Math.abs(r - Math.round(r)) < 1e-9) got.push(`${x},${y}`) }
      return got.length === ok.length && got.every((g, i) => g === `${ok[i][0]},${ok[i][1]}`)
    },
  }
}

/** p. 26, ex. 26 */
export function harmonicRoot(rng: Rng): Made {
  const p = pick(rng, [3, 5, 7, 11]), s = int(rng, 2, 5), K = p * s * s
  return {
    text: `Calculați: $x = \\sqrt{\\frac{${p + 1}}{${p}} + \\frac{${p + 2}}{${2 * p}} + \\frac{${p + 3}}{${3 * p}} + \\ldots + \\frac{${p + K}}{${K * p}} - \\left(1 + \\frac{1}{2} + \\frac{1}{3} + \\ldots + \\frac{1}{${K}}\\right)}$.`,
    solution: lines(
      `Termenul general este $\\frac{${p} + k}{${p}k} = \\frac{1}{k} + \\frac{1}{${p}}$, pentru $k = 1, 2, \\ldots, ${K}$. Suma lor este $\\left(1 + \\frac{1}{2} + \\ldots + \\frac{1}{${K}}\\right) + ${K} \\cdot \\frac{1}{${p}}$.`,
      show(`x = \\sqrt{\\frac{${K}}{${p}}} = \\sqrt{${s * s}} = ${s}`),
    ),
    verify: () => {
      let sum = 0
      for (let k = 1; k <= K; k++) sum += (p + k) / (p * k) - 1 / k
      return Math.abs(Math.sqrt(sum) - s) < 1e-9
    },
  }
}

/** p. 26, ex. 29 */
export function setsOfRoots(rng: Rng): Made {
  for (;;) {
    const inQ = rng() < 0.5
    const a = int(rng, 10, 45), b = int(rng, 2, 5), c = inQ ? int(rng, 2, 4) : pick(rng, [2, 3, 5]), d = inQ ? int(rng, 1, 5) : 0
    const rows: { n: number; rad: Q; root: Q | null }[] = []
    const found: Q[] = []
    for (let n = 0; a - b * n >= 0; n++) {
      const rad = inQ ? q(a - b * n, c * n + d) : q(a - b * n, c)
      let root: Q | null = null
      if (isSquare(rad[0]) && isSquare(rad[1])) root = q(isqrt(rad[0]), isqrt(rad[1]))
      if (root && (inQ || root[1] === 1)) { if (!found.some((f) => qEq(f, root!))) found.push(root) }
      rows.push({ n, rad, root })
    }
    if (!found.length || found.length > 2 || rows.length > 12) continue
    const den = inQ ? `${c}n + ${d}` : String(c)
    const radT = `\\frac{${a} - ${b}n}{${den}}`
    return {
      text: `Determinați mulțimea $${inQ ? 'B' : 'A'} = \\left\\{x \\in ${inQ ? '\\mathbb{Q}' : NS} \\mid x = \\sqrt{${radT}}, n \\in ${NS}\\right\\}$.`,
      solution: lines(
        `Radicalul există când $${a} - ${b}n \\ge 0$, adică $n \\le ${Math.floor(a / b)}$. Verificăm fiecare $n \\in \\{0; 1; \\ldots; ${rows.length - 1}\\}$ (numărul de sub radical, în formă ireductibilă, trebuie să fie pătratul unui ${inQ ? 'număr rațional' : 'număr natural'}):`,
        ...rows.map((r) => `$n = ${r.n}$: $${qTex(r.rad)}$ ${r.root && (inQ || r.root[1] === 1) ? `$ = ${qTex(q(r.root[0] ** 2, r.root[1] ** 2))}$, deci $x = ${qTex(r.root)}$` : r.root ? '(rădăcina nu este număr natural)' : '(nu este pătrat perfect)'}`),
        `Mulțimea este $${inQ ? 'B' : 'A'} = ${setTex(found.map(qTex))}$.`,
      ),
      verify: () => {
        const got = new Set<string>()
        for (let n = 0; a - b * n >= 0; n++) {
          const v = Math.sqrt((a - b * n) / (inQ ? c * n + d : c))
          // a rational number: its square times the (possibly large) denominator is an integer square
          for (let den2 = 1; den2 <= 400; den2++) {
            const t = v * den2
            if (Math.abs(t - Math.round(t)) < 1e-9) { if (inQ || den2 === 1) got.add(qTex(q(Math.round(t), den2))); break }
          }
        }
        return got.size === found.length && found.every((f) => got.has(qTex(f)))
      },
    }
  }
}

/** p. 26, ex. 30–34 */
function absSum(rng: Rng, nTerms: 3 | 4): Made {
  const [vx, vy] = nTerms === 3 ? ['x', 'y'] : ['a', 'b']
  for (;;) {
    const x1 = int(rng, -3, 3), x2 = x1 + int(rng, 2, 4), y1 = int(rng, -4, 1), y2 = y1 + int(rng, 3, 5)
    const s = Array.from({ length: nTerms }, (_, i) => (i === 0 ? 1 : pick(rng, [1, -1])))
    const v: [number, number][] = []
    for (let i = 0; i < nTerms - 1; i++) v.push([nonZero(rng, -3, 3), int(rng, -3, 3)])
    let ax = 0, ay = 0
    for (let i = 0; i < nTerms - 1; i++) { ax += s[i] * v[i][0]; ay += s[i] * v[i][1] }
    v.push([-s[nTerms - 1] * ax, -s[nTerms - 1] * ay])
    if (v.some(([p, r]) => (p === 0 && r === 0) || Math.abs(p) > 6 || Math.abs(r) > 6)) continue
    const minOf = ([p, r]: [number, number]) => Math.min(p * x1, p * x2) + Math.min(r * y1, r * y2)
    const maxOf = ([p, r]: [number, number]) => Math.max(p * x1, p * x2) + Math.max(r * y1, r * y2)
    const c = v.map((w) => -minOf(w) + pick(rng, [0, 0, 1, 2]))
    const sigma = v.map(() => pick(rng, [1, -1]))
    const asRoot = v.map(() => rng() < 0.5)
    const total = c.reduce((acc, ci, i) => acc + s[i] * ci, 0)
    if (Math.abs(total) > 30) continue
    const E = (i: number) => poly([[sigma[i] * v[i][0], vx], [sigma[i] * v[i][1], vy], [sigma[i] * c[i], '']])
    const U = (i: number) => poly([[v[i][0], vx], [v[i][1], vy], [c[i], '']])
    const expr = v.map((_, i) => `${i === 0 ? '' : ` ${sgn(s[i])} `}${asRoot[i] ? `\\sqrt{(${E(i)})^2}` : `\\left|${E(i)}\\right|`}`).join('')
    const dom = `${x1} \\le ${vx} \\le ${x2}$ și $${y1} \\le ${vy} \\le ${y2}`
    return {
      text: `Fie $${vx}$ și $${vy}$ două numere raționale pentru care $${dom}$. Arătați că valoarea numărului $E = ${expr}$ nu depinde de $${vx}$ și $${vy}$ și aflați-o.`,
      solution: lines(
        'Folosim $\\sqrt{u^2} = |u|$ și stabilim semnul fiecărei expresii din modul, evaluând-o în colțurile domeniului:',
        ...v.map((_, i) => {
          const lo = sigma[i] * (sigma[i] > 0 ? minOf(v[i]) : maxOf(v[i])) + sigma[i] * 0, hi = sigma[i] > 0 ? minOf(v[i]) + c[i] : 0
          void lo; void hi
          const lo2 = sigma[i] > 0 ? minOf(v[i]) + c[i] : -(maxOf(v[i]) + c[i]), hi2 = sigma[i] > 0 ? maxOf(v[i]) + c[i] : -(minOf(v[i]) + c[i])
          return `$${E(i)} \\in [${lo2}; ${hi2}]$, deci este ${sigma[i] > 0 ? 'pozitivă' : 'negativă'} și $|${E(i)}| = ${sigma[i] > 0 ? '' : '-'}(${E(i)}) = ${U(i)}$.`
        }),
        show(`E = ${v.map((_, i) => `${i === 0 ? '' : ` ${sgn(s[i])} `}(${U(i)})`).join('')} = ${total}`),
        `Termenii în $${vx}$ și $${vy}$ se reduc, deci $E = ${total}$, o constantă.`,
      ),
      verify: () => {
        for (let px = x1; px <= x2; px += 0.5) for (let py = y1; py <= y2; py += 0.5) {
          let sum = 0
          for (let i = 0; i < nTerms; i++) sum += s[i] * Math.abs(sigma[i] * (v[i][0] * px + v[i][1] * py + c[i]))
          if (Math.abs(sum - total) > 1e-9) return false
        }
        return true
      },
    }
  }
}
export const absSum3: Form = (rng) => absSum(rng, 3)
export const absSum4: Form = (rng) => absSum(rng, 4)

/** p. 26, ex. 35 */
export function sumSquaresRelation(rng: Rng): Made {
  let p = 0, r = 0
  do { p = int(rng, 1, 6); r = int(rng, 1, 6) } while (p === r)
  const k = p * p + r * r
  return {
    text: `Arătați că, dacă numerele raționale $a$ și $b$ ($a \\neq b$) verifică relația $a^2 + b^2 = ${k}$, atunci $\\sqrt{a^4 + ${2 * k}b^2 - ${k * k}} + \\sqrt{b^4 + ${2 * k}a^2 - ${k * k}} = ${k}$.`,
    solution: lines(
      `Din $b^2 = ${k} - a^2$: $a^4 + ${2 * k}b^2 - ${k * k} = a^4 + ${2 * k}(${k} - a^2) - ${k * k} = a^4 - ${2 * k}a^2 + ${k * k} = \\left(a^2 - ${k}\\right)^2 = \\left(-b^2\\right)^2 = b^4$.`,
      `La fel, $b^4 + ${2 * k}a^2 - ${k * k} = a^4$ (se schimbă rolurile lui $a$ și $b$).`,
      show(`\\sqrt{b^4} + \\sqrt{a^4} = b^2 + a^2 = ${k}`),
    ),
    verify: () => {
      const a = p, b = r
      return Math.abs(Math.sqrt(a ** 4 + 2 * k * b * b - k * k) + Math.sqrt(b ** 4 + 2 * k * a * a - k * k) - k) < 1e-9
    },
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-a-square-roots', label: 'Rădăcina pătrată (Mate 2000+)', topic: 'Algebră', joins: 'vii-square-roots',
    forms: {
      1: [squareTable, squaresRange, squareEqNumbers, primeSquares, whichSquares, setSquares, truthSquare, squareEquations, geoRoot, squareBySum, geoSumPower, arithMultiple, notSquareSum, rootsTable, truthRational],
      2: [notSquaresN, digitProduct, powerSumRoot, pythagoreanPowerRoot, signedPowerRoots, bigSquareRoots, pythagoreanSums, oddPowerEven,
        bigDecimalRoot, mixedDecimalExpr, trinomialRoot, pythagorasFraction, fractionPythagoras, sqrtApprox, sqrtBounds, periodicRootSum, periodicSum, oddSumRatio, telescopingRoot],
      3: [nestedRoots3, twoNestedSum, nestedChain, powerSumEq, subtractPowers, countSquares, periodicDigits, harmonicRoot, setsOfRoots, absSum3, absSum4, sumSquaresRelation],
    },
  },
  {
    id: 'vii-m2000-a-sets', label: 'Mulțimi de numere raționale: pătrate și radicali (Mate 2000+)', topic: 'Algebră', joins: 'vii-irrational',
    forms: {
      1: [squaresOfRationals, rootOfSquareSet],
      2: [],
      3: [],
    },
  },
]
