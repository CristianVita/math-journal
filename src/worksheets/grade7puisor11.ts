// Grade VII algebra after the workbook "cu puișorul", photographed by the user on 5 December 2026
// (`clasa7\Culegerea cu puisorul\Algebra\3 Ecuatii si sisteme de ecuatii liniare (p. 39-48)`): lesson 3.2, equations
// ax + b = 0 and equivalent equations (pp. 40–42). One new kind, `vii-linear-eq`. Levels by the stars: ex. 1–4 have *,
// ex. 5–17 have **, ex. 18–21 have ***. Left out: ex. 8 (a parameter that makes the x² cancel), ex. 17 (exponents in
// N, a lesson of its own) and ex. 20 (x ∈ Z for every a ∈ Z: many answers). Each form names its exercise.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { gcd, int, pick, shuffle, type Rng } from './tex'
import { q, qAdd, qDec, qDiv, qMul, qPar, qSub, qTex, qVal, type Q } from './ratUtil'
import { L, items, lines, polyTex, type Poly } from './grade7puisor5'

// ───────────────────────────── writing ─────────────────────────────

const kx = (k: number) => (k === 1 ? '' : k === -1 ? '-' : `${k}`)
const sgn = (k: number) => (k === 0 ? '' : k < 0 ? ` - ${-k}` : ` + ${k}`)
/** + 3x, - x, nothing for 0 */
const sx = (k: number, v = 'x') => (k === 0 ? '' : `${k < 0 ? ' - ' : ' + '}${Math.abs(k) === 1 ? '' : Math.abs(k)}${v}`)
const lin = (a: number, b: number) => `${kx(a)}x${sgn(b)}`
const par = (n: number) => (n < 0 ? `\\left(${n}\\right)` : `${n}`)
/** k(…), with the parentheses kept when k = 1 (a minus may stand before it) */
const mp = (k: number, inner: string) => `${k === 1 ? '' : k}\\left(${inner}\\right)`
/** 5 - 3 + 2, the zeros left out */
const sumTex = (ns: number[]) => {
  const nz = ns.filter((n) => n !== 0)
  return nz.length ? nz.map((n, i) => (i === 0 ? `${n}` : sgn(n))).join('') : '0'
}
/** the coefficient A of a variable, A rational */
function cx(A: Q, v = 'x'): string {
  const [n, d] = A
  return d === 1 ? `${kx(n)}${v}` : `${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${d}}${v}`
}
/** a ⇒ b ⇒ c, leaving out a step that repeats the one before */
const imp = (...p: string[]) => p.filter((s, i) => i === 0 || s !== p[i - 1]).join(' \\Rightarrow ')
const pm = (rng: Rng, lo: number, hi: number) => int(rng, lo, hi) * (rng() < 0.5 ? -1 : 1)
const lcm = (a: number, b: number) => (a * b) / gcd(a, b)
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b))
/** c√m, 0 when c = 0 */
const rq = (c: Q, m: number) => (c[0] === 0 ? '0' : polyTex([{ c, m }]))
const rn = (n: number, m: number) => rq(q(n), m)
/** + 2√3 after a term, nothing for 0 */
const rt = (c: Q, m: number) => (c[0] === 0 ? '' : polyTex([{ c, m }], false))
const SQF = [2, 3, 5, 6, 7]

// ───────────────────────────── linear equations ─────────────────────────────

type Set = 'R' | 'Q' | 'Z'
/** an equation, the steps down to A·x = B, and its residual (left − right) for verify */
type Lin = { t: string; steps: string[]; A: Q; B: Q; f: (x: number) => number }
type Shape = (rng: Rng, x0?: number) => Lin

function linChain(e: Lin) {
  const x = qDiv(e.B, e.A)
  const all = [...e.steps, `${cx(e.A)} = ${qTex(e.B)}`]
  if (!(e.A[0] === 1 && e.A[1] === 1)) all.push(`x = ${qTex(x)}`)
  return { ch: imp(...all), x }
}
function linEnd(e: Lin, set: Set) {
  const { ch, x } = linChain(e)
  if (set === 'Z' && x[1] !== 1) return { s: `$${ch}$; $${qTex(x)} \\notin \\mathbb{Z}$, deci $S = \\emptyset$.`, ok: false, v: qVal(x) }
  return { s: `$${ch}$, deci $S = \\left\\{${qTex(x)}\\right\\}$.`, ok: true, v: qVal(x) }
}
function linForm(rng: Rng, shapes: Shape[], count: number, set: Set, verb: string, intro: string): Made {
  const its: Lin[] = []
  const order = shuffle(rng, shapes.map((_, i) => i))
  for (let i = 0; its.length < count && i < 60; i++) {
    const e = shapes[order[i % order.length]](rng)
    if (!its.some((y) => y.t === e.t)) its.push(e)
  }
  const ends = its.map((e) => linEnd(e, set))
  return {
    text: `${verb}: ${items(its.map((e) => e.t))}.`,
    solution: lines(intro, ...ends.map((x, i) => `${L[i]}) ${x.s}`)),
    verify: () => its.every((e, i) => Math.abs(e.f(ends[i].v)) < 1e-7 && (ends[i].ok || !Number.isInteger(Math.round(ends[i].v * 1e9) / 1e9))),
  }
}
const x0i = (rng: Rng) => int(rng, -9, 12)

// p. 40, ex. 1: the simple shapes
const L1: Shape = (rng, x0 = x0i(rng)) => {
  const a = int(rng, 2, 9), b = pm(rng, 1, 20), c = a * x0 + b
  return { t: `${a}x${sgn(b)} = ${c}`, steps: [`${a}x = ${sumTex([c, -b])}`], A: q(a), B: q(c - b), f: (x) => a * x + b - c }
}
const L2: Shape = (rng, x0 = x0i(rng)) => {
  const a = int(rng, 2, 9), b = int(rng, 5, 40), c = b - a * x0
  return { t: `${b} - ${a}x = ${c}`, steps: [`-${a}x = ${sumTex([c, -b])}`], A: q(-a), B: q(c - b), f: (x) => b - a * x - c }
}
const L3: Shape = (rng, x0 = x0i(rng)) => {
  const k = int(rng, 2, 5), a = int(rng, 1, 4), b = pm(rng, 1, 9), c = k * (a * x0 + b)
  return {
    t: `${k}\\left(${lin(a, b)}\\right) = ${c}`, steps: [`${lin(k * a, k * b)} = ${c}`, `${k * a}x = ${sumTex([c, -k * b])}`],
    A: q(k * a), B: q(c - k * b), f: (x) => k * (a * x + b) - c,
  }
}
const L4: Shape = (rng, x0 = x0i(rng)) => {
  const k = int(rng, 2, 6), d = pm(rng, 1, 9), e = int(rng, 1, 20), f0 = k * (x0 + d) - e
  return {
    t: `${k}\\left(x${sgn(d)}\\right) - ${e} = ${f0}`, steps: [`${k}x${sgn(k * d)} - ${e} = ${f0}`, `${k}x = ${sumTex([f0, -k * d, e])}`],
    A: q(k), B: q(f0 - k * d + e), f: (x) => k * (x + d) - e - f0,
  }
}
const L5: Shape = (rng, x0 = x0i(rng)) => {
  const k = int(rng, 2, 5), d = pm(rng, 1, 9), e = int(rng, 1, 20), f0 = k * (x0 + d) + e - x0
  return {
    t: `${k}\\left(x${sgn(d)}\\right) + ${e} = x${sgn(f0)}`, steps: [`${k}x${sgn(k * d)} + ${e} = x${sgn(f0)}`, `${k}x - x = ${sumTex([f0, -k * d, -e])}`],
    A: q(k - 1), B: q(f0 - k * d - e), f: (x) => k * (x + d) + e - x - f0,
  }
}

// p. 40, ex. 9 and 10: parentheses and brackets
const M1: Shape = (rng, x0 = x0i(rng)) => {
  const a = int(rng, 1, 6), k = int(rng, 2, 6), d = int(rng, 1, 6)
  let c = int(rng, 1, 9)
  if (a + k - c === 0) c++
  const A = a + k - c, e = A * x0 - k * d
  return {
    t: `${kx(a)}x + ${k}\\left(x - ${d}\\right) = ${kx(c)}x${sgn(e)}`,
    steps: [`${kx(a)}x + ${k}x - ${k * d} = ${kx(c)}x${sgn(e)}`, `${kx(a)}x + ${k}x - ${kx(c)}x = ${sumTex([e, k * d])}`],
    A: q(A), B: q(e + k * d), f: (x) => a * x + k * (x - d) - c * x - e,
  }
}
const M2: Shape = (rng, x0 = x0i(rng)) => {
  const p = int(rng, 1, 9), k = int(rng, 2, 5), m = int(rng, 1, 6), n = int(rng, 1, 5), r = int(rng, 2, 5), t = pm(rng, 1, 6)
  let s = int(rng, 1, 5)
  if (k * n === r * s) s++
  const A = k * n - r * s, e = p - k * m + A * x0 - r * t
  return {
    t: `${p} - ${k}\\left(${m} - ${kx(n)}x\\right) = ${r}\\left(${lin(s, t)}\\right)${sgn(e)}`,
    steps: [`${p} - ${k * m} + ${k * n}x = ${kx(r * s)}x${sgn(r * t)}${sgn(e)}`, `${k * n}x - ${kx(r * s)}x = ${sumTex([r * t, e, -p, k * m])}`],
    A: q(A), B: q(r * t + e - p + k * m), f: (x) => p - k * (m - n * x) - r * (s * x + t) - e,
  }
}
const M3: Shape = (rng, x0 = x0i(rng)) => {
  const k = int(rng, 2, 4), m = int(rng, 2, 4), a = int(rng, 1, 3), b = pm(rng, 1, 5), c = pm(rng, 1, 9)
  const R = k * (m * a * x0 + m * b + c)
  return {
    t: `${k}\\left[${m}\\left(${lin(a, b)}\\right)${sgn(c)}\\right] = ${R}`,
    steps: [`${k}\\left[${lin(m * a, m * b)}${sgn(c)}\\right] = ${R}`, `${k}\\left(${lin(m * a, m * b + c)}\\right) = ${R}`, `${lin(k * m * a, k * (m * b + c))} = ${R}`, `${k * m * a}x = ${sumTex([R, -k * (m * b + c)])}`],
    A: q(k * m * a), B: q(R - k * (m * b + c)), f: (x) => k * (m * (a * x + b) + c) - R,
  }
}
const M4: Shape = (rng, x0 = x0i(rng)) => {
  const p = int(rng, 1, 12), k = int(rng, 2, 5), m = int(rng, 1, 6), r = int(rng, 2, 5), d = int(rng, 1, 9)
  const e = (k + r) * x0 + p - k * m - r * d
  return {
    t: `${p} - ${k}\\left(${m} - x\\right) + ${r}\\left(x - ${d}\\right) = ${e}`,
    steps: [`${p} - ${k * m} + ${k}x + ${r}x - ${r * d} = ${e}`, `${k}x + ${r}x = ${sumTex([e, -p, k * m, r * d])}`],
    A: q(k + r), B: q(e - p + k * m + r * d), f: (x) => p - k * (m - x) + r * (x - d) - e,
  }
}
const M5: Shape = (rng, x0 = x0i(rng)) => {
  const k = int(rng, 2, 5), b = int(rng, 1, 3), c = pm(rng, 1, 6), m = int(rng, 2, 5), n = int(rng, 1, 6), pp = int(rng, 1, 5)
  let a = int(rng, 2, 9)
  if (a - k * b - m * pp === 0) a++
  const A = a - k * b - m * pp, d = A * x0 + m * n - k * c
  return {
    t: `${a}x - ${k}\\left(${lin(b, c)}\\right) = ${d} - ${m}\\left(${n} - ${kx(pp)}x\\right)`,
    steps: [`${a}x - ${k * b}x${sgn(-k * c)} = ${d} - ${m * n} + ${m * pp}x`, `${a}x - ${k * b}x - ${m * pp}x = ${sumTex([d, -m * n, k * c])}`],
    A: q(A), B: q(d - m * n + k * c), f: (x) => a * x - k * (b * x + c) - d + m * (n - pp * x),
  }
}
// p. 40, ex. 6 b): a fraction
const FQ: Shape = (rng, x0 = x0i(rng)) => {
  const k = int(rng, 2, 5), c = int(rng, 1, 3), b = pm(rng, 1, 6), A = 1 - k * c, a = k * b - A * x0
  return {
    t: `\\frac{${lin(1, a)}}{${k}}${sgn(-b)} = ${kx(c)}x`,
    steps: [`${lin(1, a)}${sgn(-k * b)} = ${k * c}x`, `x - ${k * c}x = ${sumTex([k * b, -a])}`],
    A: q(A), B: q(k * b - a), f: (x) => (x + a) / k - b - c * x,
  }
}

const MOVE = 'Trecem termenii cu $x$ într-un membru și pe cei fără $x$ în celălalt, schimbându-le semnul; apoi împărțim la coeficientul lui $x$.'

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 40, ex. 1: in R */
export function linearBasic(rng: Rng): Made {
  return linForm(rng, [L1, L2, L3, L4, L5], 3, 'R', 'Să se rezolve în $\\mathbb{R}$', MOVE)
}

/** p. 40, ex. 2: a division, in Z */
export function divisionZ(rng: Rng): Made {
  const D1: Shape = (rng) => {
    const y = pm(rng, 1, 9), m = pm(rng, 2, 9), n = m * y, a = pm(rng, 1, 9)
    return {
      t: `${n} : \\left(x${sgn(a)}\\right) = ${m}`, steps: [`x${sgn(a)} = ${n} : ${par(m)}`, `x${sgn(a)} = ${y}`, `x = ${sumTex([y, -a])}`],
      A: q(1), B: q(y - a), f: (x) => n / (x + a) - m,
    }
  }
  const D2: Shape = (rng) => {
    const y = pm(rng, 1, 9), m = pm(rng, 2, 9), n = m * y, a = int(rng, 1, 12)
    return {
      t: `${n} : \\left(${a} - x\\right) = ${m}`, steps: [`${a} - x = ${n} : ${par(m)}`, `${a} - x = ${y}`, `-x = ${sumTex([y, -a])}`],
      A: q(-1), B: q(y - a), f: (x) => n / (a - x) - m,
    }
  }
  const D3: Shape = (rng) => {
    const x0 = x0i(rng), a = int(rng, 2, 5), k = int(rng, 2, 6), m = pm(rng, 1, 9), b = k * m - a * x0 + (rng() < 0.3 ? 1 : 0)
    return {
      t: `\\left(${lin(a, b)}\\right) : ${k} = ${m}`, steps: [`${lin(a, b)} = ${m} \\cdot ${k}`, `${a}x = ${sumTex([k * m, -b])}`],
      A: q(a), B: q(k * m - b), f: (x) => (a * x + b) / k - m,
    }
  }
  const D4: Shape = (rng) => {
    const x0 = x0i(rng), b = int(rng, 2, 5), k = int(rng, 2, 6), m = pm(rng, 1, 9)
    let a = b * x0 - k * m + (rng() < 0.3 ? 1 : 0)
    if (a === 0) a += b
    return {
      t: `\\left(${a} - ${b}x\\right) : \\left(-${k}\\right) = ${m}`, steps: [`${a} - ${b}x = ${m} \\cdot \\left(-${k}\\right)`, `-${b}x = ${sumTex([-k * m, -a])}`],
      A: q(-b), B: q(-k * m - a), f: (x) => (a - b * x) / -k - m,
    }
  }
  return linForm(rng, [D1, D2, D3, D4], 3, 'Z', 'Să se rezolve în $\\mathbb{Z}$',
    'Din $n : y = m$ rezultă $y = n : m$, iar din $y : k = m$ rezultă $y = m \\cdot k$. O valoare este soluție doar dacă este număr întreg.')
}

/** p. 40, ex. 3: is the indicated value a solution? */
export function checkSolution(rng: Rng): Made {
  type Chk = { t: string; s: string; ok: boolean; test: () => boolean }
  const decP = (x: Q) => (x[0] < 0 ? `\\left(${qDec(x)}\\right)` : qDec(x))
  const end = (ok: boolean, v: string) => `${ok ? 'membrii sunt egali' : 'membrii sunt diferiți'}, deci $x = ${v}$ ${ok ? 'este' : 'nu este'} soluție.`
  const C1 = (ok: boolean): Chk => {
    const k = pick(rng, [2, 3, 4, 5]), c = int(rng, 1, 4), a = int(rng, 1, k * c - 1), D = k * c - a, b = pm(rng, 1, 9), x0 = q(b, D)
    const v = ok ? x0 : qAdd(x0, pick(rng, [q(1, 2), q(-1, 2), q(1)])), V = qVal(v)
    const Lv = qDiv(qAdd(qMul(q(a), v), q(b)), q(k)), Rv = qMul(q(c), v)
    return {
      t: `\\frac{${lin(a, b)}}{${k}} = ${kx(c)}x; \\; x = ${qDec(v)}`,
      s: `$\\frac{${a} \\cdot ${decP(v)}${sgn(b)}}{${k}} = ${qDec(Lv)}$, iar $${c === 1 ? qDec(v) : `${c} \\cdot ${decP(v)}`} = ${qDec(Rv)}$; ${end(ok, qDec(v))}`,
      ok, test: () => near((a * V + b) / k, c * V),
    }
  }
  const C2 = (ok: boolean): Chk => {
    const c = int(rng, 1, 6), d = pick(rng, [3, 6, 9]), a = c + d, b = pm(rng, 1, 9), x0 = q(-b, d)
    const v = ok ? x0 : pick(rng, [qMul(x0, q(-1)), qAdd(x0, q(1))]), V = qVal(v)
    const Lv = qAdd(qMul(q(a), v), q(b)), Rv = qMul(q(c), v)
    return {
      t: `${a}x${sgn(b)} = ${kx(c)}x; \\; x = ${qDec(v)}`,
      s: `$${a} \\cdot ${decP(v)}${sgn(b)} = ${qDec(Lv)}$, iar $${c === 1 ? qDec(v) : `${c} \\cdot ${decP(v)}`} = ${qDec(Rv)}$; ${end(ok, qDec(v))}`,
      ok, test: () => near(a * V + b, c * V),
    }
  }
  const C3 = (ok: boolean): Chk => {
    const m = pick(rng, SQF), a = int(rng, 2, 6), b = int(rng, 1, a - 1), d = a - b, t0 = pm(rng, 1, 4), c = a + t0 * d
    const kk = ok ? t0 : pick(rng, [-t0, t0 + 1]), R = (n: number) => rn(n, m), RP = (n: number) => (n < 0 ? `\\left(${R(n)}\\right)` : R(n))
    const V = kk * Math.sqrt(m)
    return {
      t: `${a}\\left(x + \\sqrt{${m}}\\right) = ${kx(b)}x${rt(q(c), m)}; \\; x = ${R(kk)}`,
      s: `$${a}\\left(${R(kk)} + \\sqrt{${m}}\\right) = ${R(a * (kk + 1))}$, iar $${b === 1 ? R(kk) : `${b} \\cdot ${RP(kk)}`}${rt(q(c), m)} = ${R(b * kk + c)}$; ${end(ok, R(kk))}`,
      ok, test: () => near(a * (V + Math.sqrt(m)), b * V + c * Math.sqrt(m)),
    }
  }
  const C4 = (ok: boolean): Chk => {
    const m = pick(rng, SQF), b = int(rng, 2, 5)
    let c = pm(rng, 1, 9)
    if (b * c + m === 0) c = -c
    const tr = b * c + m, aa = ok ? tr : tr + (tr > 0 ? 1 : -1) * int(rng, 1, 3), r = Math.sqrt(m)
    return {
      t: `x${sgn(aa)} = ${b}\\left(x${sgn(c)}\\right) - ${kx(b - 1)}x + x\\sqrt{${m}}; \\; x = \\sqrt{${m}}`,
      s: `membrul stâng este $\\sqrt{${m}}${sgn(aa)}$, iar membrul drept $${b}\\sqrt{${m}}${sgn(b * c)} - ${kx(b - 1)}\\sqrt{${m}} + ${m} = \\sqrt{${m}}${sgn(tr)}$; ${end(ok, `\\sqrt{${m}}`)}`,
      ok, test: () => near(r + aa, b * (r + c) - (b - 1) * r + r * r),
    }
  }
  const oks = shuffle(rng, [true, false, rng() < 0.5])
  const its = shuffle(rng, [C1, C2, C3, C4]).slice(0, 3).map((f, i) => f(oks[i]))
  return {
    text: `Să se verifice dacă soluțiile indicate sunt corecte pentru ecuațiile: ${items(its.map((x) => x.t))}.`,
    solution: lines('Înlocuim $x$ cu valoarea indicată și calculăm cei doi membri: valoarea este soluție doar dacă obținem același număr.', ...its.map((x, i) => `${L[i]}) ${x.s}`)),
    verify: () => its.every((x) => x.test() === x.ok),
  }
}

// ───────────────────────────── absolute values ─────────────────────────────

type Abs = { t: string; s: string; vals: number[]; f: (x: number) => number }
/** the end of a solution from |u| = r, u = kx + c */
function absEnd(u: string, k: number, c: number, r: Q, fmt: (x: Q) => string = qTex): { s: string; vals: number[] } {
  const bar = `\\left|${u}\\right|`
  if (r[0] < 0) return { s: `$${bar} = ${fmt(r)} < 0$; modulul unui număr nu poate fi negativ, deci $S = \\emptyset$.`, vals: [] }
  const branch = (sv: Q) => {
    const x = qDiv(qSub(sv, q(c)), q(k))
    return { x, s: imp(`${u} = ${fmt(sv)}`, `${cx(q(k))} = ${fmt(qSub(sv, q(c)))}`, `x = ${fmt(x)}`) }
  }
  if (r[0] === 0) { const b = branch(r); return { s: `$${b.s}$, deci $S = \\left\\{${fmt(b.x)}\\right\\}$.`, vals: [qVal(b.x)] } }
  const bs = [branch(r), branch(qMul(r, q(-1)))]
  const xs = bs.map((b) => b.x).sort((x, y) => qVal(x) - qVal(y))
  return { s: `$${bs[0].s}$ sau $${bs[1].s}$, deci $S = \\left\\{${xs.map(fmt).join('; ')}\\right\\}$.`, vals: xs.map(qVal) }
}
/** no zero of f on a grid: an empty solution set, checked */
const noRoot = (f: (x: number) => number) => Array.from({ length: 400 }, (_, i) => -100 + i * 0.5013).every((x) => Math.abs(f(x)) > 1e-9)
function absForm(text: string, intro: string, its: Abs[]): Made {
  return {
    text: `${text}: ${items(its.map((x) => x.t))}.`,
    solution: lines(intro, ...its.map((x, i) => `${L[i]}) ${x.s}`)),
    verify: () => its.every((x) => (x.vals.length ? x.vals.every((v) => Math.abs(x.f(v)) < 1e-9) : noRoot(x.f))),
  }
}
const ABS = '$|u| = r$, cu $r > 0$, dă $u = r$ sau $u = -r$; $|u| = 0$ dă $u = 0$; dacă $r < 0$, ecuația nu are soluții.'

/** p. 40, ex. 4 */
export function absolute(rng: Rng): Made {
  const A1 = (): Abs => {
    if (rng() < 0.35) {
      const m = pick(rng, [2, 3, 5, 6, 7, 11]), r = Math.sqrt(m)
      return { t: `\\left|x\\right| = \\sqrt{${m}}`, s: `$x = \\sqrt{${m}}$ sau $x = -\\sqrt{${m}}$, deci $S = \\left\\{-\\sqrt{${m}}; \\sqrt{${m}}\\right\\}$.`, vals: [-r, r], f: (x) => Math.abs(x) - r }
    }
    const r = rng() < 0.4 ? q(-int(rng, 1, 9)) : q(int(rng, 1, 99), 10)
    return { t: `\\left|x\\right| = ${qDec(r)}`, ...absEnd('x', 1, 0, r, qDec), f: (x) => Math.abs(x) - qVal(r) }
  }
  const A2 = (): Abs => {
    const k = int(rng, 2, 6), r = q(int(rng, 1, 19), 2), c = qMul(r, q(k)), e = absEnd('x', 1, 0, r, qDec)
    return { t: `${k}\\left|x\\right| = ${qDec(c)}`, s: `$\\left|x\\right| = ${qDec(c)} : ${k} = ${qDec(r)}$; ${e.s}`, vals: e.vals, f: (x) => k * Math.abs(x) - qVal(c) }
  }
  const A3 = (): Abs => {
    const a = pm(rng, 1, 9), b = rng() < 0.2 ? -int(rng, 1, 9) : int(rng, 1, 12)
    return { t: `\\left|x${sgn(a)}\\right| = ${b}`, ...absEnd(`x${sgn(a)}`, 1, a, q(b)), f: (x) => Math.abs(x + a) - b }
  }
  const A4 = (): Abs => {
    const c = pm(rng, 1, 9), k = int(rng, 2, 5), b = int(rng, 1, 12), u = `${c}${sx(k)}`
    return { t: `\\left|${u}\\right| = ${b}`, ...absEnd(u, k, c, q(b)), f: (x) => Math.abs(c + k * x) - b }
  }
  const A5 = (): Abs => {
    if (rng() < 0.5) {
      const k = int(rng, 2, 6), b = int(rng, 1, 9), e = absEnd('x', 1, 0, q(-b, k))
      return { t: `${k}\\left|x\\right| + ${b} = 0`, s: `$${k}\\left|x\\right| = -${b} \\Rightarrow \\left|x\\right| = ${qTex(q(-b, k))}$; ${e.s}`, vals: e.vals, f: (x) => k * Math.abs(x) + b }
    }
    const a = pm(rng, 1, 9), b = int(rng, 1, 12), e = absEnd(`x${sgn(a)}`, 1, a, q(b))
    return { t: `-\\left|x${sgn(a)}\\right| = -${b}`, s: `$\\left|x${sgn(a)}\\right| = ${b}$; ${e.s}`, vals: e.vals, f: (x) => -Math.abs(x + a) + b }
  }
  return absForm('Rezolvați în $\\mathbb{R}$', ABS, shuffle(rng, [A1, A2, A3, A4, A5]).slice(0, 3).map((f) => f()))
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 40, ex. 5: the modulus found first */
export function absTwoStep(rng: Rng): Made {
  const E1 = (): Abs => {
    const m = int(rng, 2, 6), y = int(rng, 1, 9), n = m * y, a = pm(rng, 1, 9), e = absEnd(`x${sgn(a)}`, 1, a, q(y))
    return { t: `${n} : \\left|x${sgn(a)}\\right| = ${m}`, s: `$\\left|x${sgn(a)}\\right| = ${n} : ${m} = ${y}$; ${e.s}`, vals: e.vals, f: (x) => n / Math.abs(x + a) - m }
  }
  const E2 = (): Abs => {
    const k = int(rng, 2, 5), a = int(rng, 2, 4), b = pm(rng, 1, 9), r = int(rng, -3, 10), c = int(rng, 1, 12), d = k * r - c, u = lin(a, b)
    const e = absEnd(u, a, b, q(r))
    return { t: `${k}\\left|${u}\\right| - ${c} = ${d}`, s: `$${k}\\left|${u}\\right| = ${d + c} \\Rightarrow \\left|${u}\\right| = ${r}$; ${e.s}`, vals: e.vals, f: (x) => k * Math.abs(a * x + b) - c - d }
  }
  const E3 = (): Abs => {
    const a = int(rng, 2, 6), b = pm(rng, 1, 9), c = int(rng, 2, 9), w = int(rng, 1, 9), den = pick(rng, [2, 3, 4, 5, 6]), nu = int(rng, 1, den - 1)
    const p = q(w * den + nu, den), fr = q(p[0] - w * p[1], p[1]), mixed = `${w}\\frac{${fr[0]}}{${fr[1]}}`, r = qSub(q(c), p), u = lin(a, b)
    const e = absEnd(u, a, b, r)
    return { t: `\\left|${u}\\right| - ${c} = -${mixed}`, s: `$\\left|${u}\\right| = ${c} - ${mixed} = ${qTex(r)}$; ${e.s}`, vals: e.vals, f: (x) => Math.abs(a * x + b) - c + qVal(p) }
  }
  const E4 = (): Abs => {
    const k = int(rng, 2, 3), mm = int(rng, 2, 3), n = int(rng, 1, 6), p = int(rng, 1, 15), a = int(rng, 2, 4), b = pm(rng, 1, 5), r = int(rng, 0, 6)
    const s0 = k * (mm * r + n) - p, u = lin(a, b), bar = `\\left|${u}\\right|`, e = absEnd(u, a, b, q(r))
    return {
      t: `${k}\\left(${mm}${bar} + ${n}\\right) - ${p} = ${s0}`,
      s: `$${k}\\left(${mm}${bar} + ${n}\\right) = ${s0 + p} \\Rightarrow ${mm}${bar} + ${n} = ${mm * r + n} \\Rightarrow ${mm}${bar} = ${mm * r} \\Rightarrow ${bar} = ${r}$; ${e.s}`,
      vals: e.vals, f: (x) => k * (mm * Math.abs(a * x + b) + n) - p - s0,
    }
  }
  return absForm('Să se rezolve în $\\mathbb{R}$', `Aflăm întâi modulul, ca la o ecuație obișnuită. ${ABS}`, shuffle(rng, [E1, E2, E3, E4]).slice(0, 3).map((f) => f()))
}

/** p. 40, ex. 6: are the two equations equivalent? */
export function equivalent(rng: Rng): Made {
  const shapes = [FQ, L3, L4, L5, M1, M4]
  type It = { e1: Lin; e2: Lin; same: boolean }
  const its: It[] = []
  for (let i = 0; its.length < 2 && i < 20; i++) {
    const [s1, s2] = shuffle(rng, shapes.map((_, j) => j)).slice(0, 2)
    const x1 = int(rng, -6, 9), same = rng() < 0.55, x2 = same ? x1 : x1 + pm(rng, 1, 3)
    const e1 = shapes[s1](rng, x1), e2 = shapes[s2](rng, x2)
    if (!its.some((y) => y.e1.t === e1.t)) its.push({ e1, e2, same })
  }
  const ends = its.map((x) => [linEnd(x.e1, 'R'), linEnd(x.e2, 'R')])
  return {
    text: `Sunt echivalente ecuațiile: ${its.map((x, i) => `${L[i]}) $${x.e1.t}$ și $${x.e2.t}$`).join('; ')}?`,
    solution: lines(
      'Două ecuații sunt echivalente dacă au aceeași mulțime de soluții; le rezolvăm pe fiecare.',
      ...its.map((x, i) => `${L[i]}) Prima: ${ends[i][0].s} A doua: ${ends[i][1].s} ${x.same ? 'Mulțimile de soluții sunt egale, deci ecuațiile sunt echivalente.' : 'Mulțimile de soluții sunt diferite, deci ecuațiile nu sunt echivalente.'}`),
    ),
    verify: () => its.every((x, i) => Math.abs(x.e1.f(ends[i][0].v)) < 1e-7 && Math.abs(x.e2.f(ends[i][1].v)) < 1e-7 && x.same === near(ends[i][0].v, ends[i][1].v)),
  }
}

/** p. 40, ex. 7: the parameter a from the indicated solution */
export function parameter(rng: Rng): Made {
  type It = { t: string; s: string; a: Q; res: (a: number) => number }
  const sA = (c: number) => sx(c, 'a')
  const P1 = (): It => {
    const k = int(rng, 2, 5), x0 = rng() < 0.6 ? q(pm(rng, 1, 6)) : q((2 * int(rng, 0, 4) + 1) * (rng() < 0.5 ? -1 : 1), 2)
    const b = pm(rng, 1, 9), c = int(rng, 2, 9), d = pm(rng, 1, 5), K = qMul(q(k), x0), C1 = qMul(q(c), qAdd(x0, q(d))), Rv = qSub(C1, q(b)), a = qDiv(Rv, K), X = qVal(x0)
    return {
      t: `${k}ax${sgn(b)} = ${c}\\left(x${sgn(d)}\\right); \\; x = ${qTex(x0)}`,
      s: imp(`${k}a \\cdot ${qPar(x0)}${sgn(b)} = ${c}\\left(${qTex(x0)}${sgn(d)}\\right)`, `${cx(K, 'a')}${sgn(b)} = ${qTex(C1)}`, `${cx(K, 'a')} = ${qTex(Rv)}`, `a = ${qTex(a)}`),
      a, res: (A) => k * A * X + b - c * (X + d),
    }
  }
  const P2 = (): It => {
    const tt = int(rng, 2, 7), mq = int(rng, 1, 3), m = tt * mq, n = int(rng, 1, 4), p = pm(rng, 1, 6), a0 = pm(rng, 1, 6), r = mq * (n * a0 + p)
    const in_ = `${kx(n)}a${sgn(p)}`
    return {
      t: `${m}x\\left(${in_}\\right) = ${r}; \\; x = \\frac{1}{${tt}}`,
      s: imp(`${m} \\cdot \\frac{1}{${tt}} \\cdot \\left(${in_}\\right) = ${r}`, mq === 1 ? `${in_} = ${r}` : `${mq}\\left(${in_}\\right) = ${r}`, `${in_} = ${r / mq}`, `${kx(n)}a = ${sumTex([r / mq, -p])}`, `a = ${a0}`),
      a: q(a0), res: (A) => m * (1 / tt) * (n * A + p) - r,
    }
  }
  const P3 = (): It => {
    const b = pm(rng, 1, 6), c = int(rng, 1, 6), a0 = pm(rng, 1, 6)
    let x0 = pm(rng, 1, 6)
    if (x0 === c) x0 = -x0
    const d = a0 * x0 + b * x0 - c * a0
    return {
      t: `ax${sx(b)} - ${kx(c)}a = ${d}; \\; x = ${x0}`,
      s: imp(`${kx(x0)}a${sgn(b * x0)} - ${kx(c)}a = ${d}`, `${cx(q(x0 - c), 'a')} = ${sumTex([d, -b * x0])}`, `${cx(q(x0 - c), 'a')} = ${d - b * x0}`, `a = ${a0}`),
      a: q(a0), res: (A) => A * x0 + b * x0 - c * A - d,
    }
  }
  const P4 = (): It => {
    const b = pm(rng, 1, 5), d = pm(rng, 1, 9)
    let x0 = pm(rng, 1, 5), c = pm(rng, 1, 6)
    if (x0 + b === 0) x0 = -x0
    if (x0 + b + c === 0) c++
    const a = q(b * x0 - d, x0 + b + c), rhs = `${x0 * x0}${sA(c)}${sgn(d)}`
    return {
      t: `\\left(x - a\\right)\\left(x${sgn(b)}\\right) = x^2${sA(c)}${sgn(d)}; \\; x = ${x0}`,
      s: imp(`\\left(${x0} - a\\right) \\cdot ${par(x0 + b)} = ${rhs}`, `${x0 * (x0 + b)}${sA(-(x0 + b))} = ${rhs}`, `${cx(q(-(x0 + b) - c), 'a')} = ${sumTex([x0 * x0, d, -x0 * (x0 + b)])}`, `${cx(q(-(x0 + b) - c), 'a')} = ${x0 * x0 + d - x0 * (x0 + b)}`, `a = ${qTex(a)}`),
      a, res: (A) => (x0 - A) * (x0 + b) - (x0 * x0 + c * A + d),
    }
  }
  const its = shuffle(rng, [P1, P2, P3, P4]).slice(0, 3).map((f) => f())
  return {
    text: `Să se determine $a \\in \\mathbb{R}$ dacă soluțiile ecuațiilor de mai jos sunt cele indicate: ${items(its.map((x) => x.t))}.`,
    solution: lines('Înlocuim $x$ cu valoarea indicată; obținem o ecuație de gradul I cu necunoscuta $a$.', ...its.map((x, i) => `${L[i]}) $${x.s}$.`)),
    verify: () => its.every((x) => Math.abs(x.res(qVal(x.a))) < 1e-9),
  }
}

/** p. 40, ex. 9 and 10: parentheses */
export function brackets(rng: Rng): Made {
  return linForm(rng, [M1, M2, M3, M4, M5, L5], 3, 'R', 'Rezolvați în $\\mathbb{R}$',
    `Desfacem parantezele (un minus în fața parantezei schimbă semnele termenilor din ea), apoi ${MOVE.charAt(0).toLowerCase()}${MOVE.slice(1)}`)
}

/** the free integer c that gives the simplest solution */
function nice(rng: Rng, build: (c: number) => Lin, cs: number[]): Lin {
  const lim = pick(rng, [1, 1, 3])
  let best: Lin | null = null
  for (const c of shuffle(rng, cs)) {
    const e = build(c), x = qDiv(e.B, e.A)
    if (!best || x[1] < qDiv(best.B, best.A)[1]) best = e
    if (x[1] <= lim) break
  }
  return best!
}
const range = (lo: number, hi: number) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)

/** p. 41, ex. 11 and 12: fractions, in Q */
export function fractionsQ(rng: Rng): Made {
  const F1: Shape = (rng) => {
    const k = int(rng, 2, 6), b = pm(rng, 1, 9)
    return nice(rng, (p) => ({
      t: `${p} - \\frac{${lin(1, b)}}{${k}} = x`, steps: [`${k * p} - \\left(${lin(1, b)}\\right) = ${k}x`, `${k}x + x = ${sumTex([k * p, -b])}`],
      A: q(k + 1), B: q(k * p - b), f: (x) => p - (x + b) / k - x,
    }), range(1, 12))
  }
  const F2: Shape = (rng) => {
    const [m, n] = shuffle(rng, [2, 3, 4, 5, 6]).slice(0, 2), D = lcm(m, n), a = pm(rng, 1, 5), c = pm(rng, 1, 5), u = D / m, w = D / n
    let b = int(rng, 1, 4)
    if (u - w * b - 1 === 0) b++
    return nice(rng, (e) => ({
      t: `\\frac{${lin(1, a)}}{${m}} - \\frac{${lin(b, c)}}{${n}} = \\frac{x}{${D}}${sgn(e)}`,
      steps: [`${mp(u, lin(1, a))} - ${mp(w, lin(b, c))} = x${sgn(D * e)}`, `${lin(u, u * a)} - ${kx(w * b)}x${sgn(-w * c)} = x${sgn(D * e)}`, `${kx(u)}x - ${kx(w * b)}x - x = ${sumTex([D * e, -u * a, w * c])}`],
      A: q(u - w * b - 1), B: q(D * e - u * a + w * c), f: (x) => (x + a) / m - (b * x + c) / n - x / D - e,
    }), range(-5, 5))
  }
  const F3: Shape = (rng) => {
    const m = int(rng, 2, 6), k = int(rng, 2, 5), a = pm(rng, 1, 6), c = int(rng, 1, 6)
    return nice(rng, (e) => ({
      t: `\\frac{x}{${m}} + ${k}\\left(${lin(1, a)}\\right) = ${kx(c)}x${sgn(e)}`,
      steps: [`x + ${m * k}\\left(${lin(1, a)}\\right) = ${m * c}x${sgn(m * e)}`, `x + ${m * k}x${sgn(m * k * a)} = ${m * c}x${sgn(m * e)}`, `x + ${m * k}x - ${m * c}x = ${sumTex([m * e, -m * k * a])}`],
      A: q(1 + m * k - m * c), B: q(m * e - m * k * a), f: (x) => x / m + k * (x + a) - c * x - e,
    }), range(-6, 6))
  }
  const F4: Shape = (rng) => {
    const [m, n] = shuffle(rng, [2, 3, 4, 5, 6, 10]).slice(0, 2), D = lcm(m, n), u = D / m, w = D / n, b = pm(rng, 1, 7), c = pm(rng, 1, 7)
    let a = int(rng, 1, 5)
    if (u * a - w === 0) a++
    return nice(rng, (p) => ({
      t: `\\frac{${lin(a, b)}}{${m}}${sgn(p)} = \\frac{${lin(1, c)}}{${n}}`,
      steps: [`${mp(u, lin(a, b))}${sgn(D * p)} = ${mp(w, lin(1, c))}`, `${lin(u * a, u * b)}${sgn(D * p)} = ${lin(w, w * c)}`, `${kx(u * a)}x - ${kx(w)}x = ${sumTex([w * c, -u * b, -D * p])}`],
      A: q(u * a - w), B: q(w * c - u * b - D * p), f: (x) => (a * x + b) / m + p - (x + c) / n,
    }), range(-5, 5))
  }
  return linForm(rng, [F1, F2, F3, F4], 3, 'Q', 'Să se rezolve în $\\mathbb{Q}$',
    `Înmulțim ecuația cu numitorul comun, ca să scăpăm de numitori. Apoi ${MOVE.charAt(0).toLowerCase()}${MOVE.slice(1)}`)
}

/** p. 41, ex. 13 and 14 d): radicals, the solution c√m */
export function radicalEq(rng: Rng): Made {
  type It = { t: string; s: string; c: Q; m: number; f: (x: number) => number }
  const R1 = (m: number): It => {
    const p = int(rng, 1, 3), a = int(rng, 2, 5)
    let b = int(rng, 1, 6)
    if (b === p * a) b++
    const pa = p * a, S = (n: number) => Math.sqrt(n)
    return {
      t: `${kx(p)}\\sqrt{${a * a * m}} + x = \\sqrt{${b * b * m}}`, c: q(b - pa), m,
      s: imp(`${rn(pa, m)} + x = ${rn(b, m)}`, `x = ${rn(b, m)} - ${rn(pa, m)}`, `x = ${rn(b - pa, m)}`),
      f: (x) => p * S(a * a * m) + x - S(b * b * m),
    }
  }
  const R2 = (m: number): It => {
    const a = int(rng, 2, 7)
    let b = int(rng, 1, 7)
    if (b === a) b = a - 1
    return {
      t: `\\sqrt{${a * a * m}} - x = \\sqrt{${b * b * m}}`, c: q(a - b), m,
      s: imp(`${rn(a, m)} - x = ${rn(b, m)}`, `x = ${rn(a, m)} - ${rn(b, m)}`, `x = ${rn(a - b, m)}`),
      f: (x) => Math.sqrt(a * a * m) - x - Math.sqrt(b * b * m),
    }
  }
  const R3 = (m: number): It => {
    const k = int(rng, 2, 4), a = int(rng, 1, 4), p = int(rng, 1, 3), b = int(rng, 1, 5), c = q(p * b - k * a, k - 1)
    return {
      t: `${k}\\left(x + \\sqrt{${a * a * m}}\\right) = x + ${kx(p)}\\sqrt{${b * b * m}}`, c, m,
      s: imp(`${k}x + ${rn(k * a, m)} = x + ${rn(p * b, m)}`, `${k}x - x = ${rn(p * b, m)} - ${rn(k * a, m)}`, `${kx(k - 1)}x = ${rn(p * b - k * a, m)}`, `x = ${rq(c, m)}`),
      f: (x) => k * (x + Math.sqrt(a * a * m)) - x - p * Math.sqrt(b * b * m),
    }
  }
  const R4 = (m: number): It => {
    const k = int(rng, 2, 3), p = pm(rng, 1, 4), a = int(rng, 1, 5)
    let c = int(rng, 1, 9)
    if (k * m === c) c++
    const C = q(a - k * p, k * m - c), r = Math.sqrt(m)
    return {
      t: `${k}\\sqrt{${m}}\\left(x\\sqrt{${m}}${sgn(p)}\\right) = ${kx(c)}x + \\sqrt{${a * a * m}}`, c: C, m,
      s: imp(`${k * m}x${rt(q(k * p), m)} = ${kx(c)}x + ${rn(a, m)}`, `${k * m}x - ${kx(c)}x = ${rn(a, m)}${rt(q(-k * p), m)}`, `${kx(k * m - c)}x = ${rn(a - k * p, m)}`, `x = ${rq(C, m)}`),
      f: (x) => k * r * (x * r + p) - c * x - Math.sqrt(a * a * m),
    }
  }
  const R5 = (m: number): It => {
    const a = int(rng, 1, 4), b = int(rng, 1, 9), C = q(b, a * m - 1), r = Math.sqrt(m)
    return {
      t: `${kx(a)}x\\sqrt{${m}} - ${b} = \\frac{x}{\\sqrt{${m}}}`, c: C, m,
      s: `înmulțim cu $\\sqrt{${m}}$: $${imp(`${a * m}x - ${rn(b, m)} = x`, `${a * m}x - x = ${rn(b, m)}`, `${kx(a * m - 1)}x = ${rn(b, m)}`, `x = ${rq(C, m)}`)}$`,
      f: (x) => a * x * r - b - x / r,
    }
  }
  const its = shuffle(rng, [R1, R2, R3, R4, R5]).slice(0, 3).map((f) => f(pick(rng, SQF)))
  return {
    text: `Rezolvați în $\\mathbb{R}$ ecuațiile: ${items(its.map((x) => x.t))}.`,
    solution: lines(
      'Scoatem factorii de sub radical ($\\sqrt{a^2 b} = a\\sqrt{b}$), apoi rezolvăm ca pe o ecuație de forma $ax + b = 0$.',
      ...its.map((x, i) => `${L[i]}) ${x.s.startsWith('înmulțim') ? x.s : `$${x.s}$`}, deci $S = \\left\\{${rq(x.c, x.m)}\\right\\}$.`),
    ),
    verify: () => its.every((x) => Math.abs(x.f(qVal(x.c) * Math.sqrt(x.m))) < 1e-9),
  }
}

/** p. 41, ex. 16: x from a proportion */
export function proportion(rng: Rng): Made {
  type Pro = Lin & { cond: string; den: (x: number) => number[] }
  const Pr1 = (): Pro => {
    const r = int(rng, 2, 9), p = pick(rng, range(1, 9).filter((v) => gcd(v, r) === 1)), c = int(rng, 1, 5), b = pm(rng, 1, 9), d = pm(rng, 1, 9)
    let a = int(rng, 1, 5)
    if (r * a === p * c) a++
    return {
      t: `\\frac{${lin(a, b)}}{${lin(c, d)}} = \\frac{${p}}{${r}}`, cond: `${lin(c, d)} \\neq 0`, den: (x) => [c * x + d],
      steps: [`${r}\\left(${lin(a, b)}\\right) = ${mp(p, lin(c, d))}`, `${lin(r * a, r * b)} = ${lin(p * c, p * d)}`, `${r * a}x - ${kx(p * c)}x = ${sumTex([p * d, -r * b])}`],
      A: q(r * a - p * c), B: q(p * d - r * b), f: (x) => (a * x + b) / (c * x + d) - p / r,
    }
  }
  const Pr2 = (): Pro => {
    const r = int(rng, 2, 9), a = int(rng, 1, 4), b = pm(rng, 1, 9)
    const p = pick(rng, range(1, 9).filter((v) => gcd(v, r) === 1 && v !== r * a))
    return {
      t: `\\frac{${p}}{${r}} = \\frac{${lin(a, b)}}{x}`, cond: 'x \\neq 0', den: (x) => [x],
      steps: [`${kx(p)}x = ${mp(r, lin(a, b))}`, `${kx(p)}x = ${lin(r * a, r * b)}`, `${kx(p)}x - ${r * a}x = ${r * b}`],
      A: q(p - r * a), B: q(r * b), f: (x) => p / r - (a * x + b) / x,
    }
  }
  const Pr3 = (): Pro => {
    const k = int(rng, 2, 6), a = int(rng, 1, 9), b = pm(rng, 1, 9)
    return {
      t: `\\frac{x^2 + ${a}}{${k}x} = \\frac{x${sgn(b)}}{${k}}`, cond: 'x \\neq 0', den: (x) => [x],
      steps: [`${k}\\left(x^2 + ${a}\\right) = ${k}x\\left(x${sgn(b)}\\right)`, `${k}x^2 + ${k * a} = ${k}x^2${sx(k * b)}`],
      A: q(k * b), B: q(k * a), f: (x) => (x * x + a) / (k * x) - (x + b) / k,
    }
  }
  const Pr4 = (): Pro => {
    const a = int(rng, 1, 9), b = int(rng, 1, 9), c = int(rng, 1, 9)
    let d = pm(rng, 1, 9)
    if (d - a + b + c === 0) d = d === -1 ? 1 : d + 1
    const A = d - a + b + c
    return {
      t: `\\frac{x - ${a}}{${b} - x} = \\frac{${c} - x}{x${sgn(d)}}`, cond: `x \\neq ${b}$ și $x \\neq ${-d}`, den: (x) => [b - x, x + d],
      steps: [`\\left(x - ${a}\\right)\\left(x${sgn(d)}\\right) = \\left(${b} - x\\right)\\left(${c} - x\\right)`, `x^2${sx(d - a)}${sgn(-a * d)} = ${b * c}${sx(-(b + c))} + x^2`],
      A: q(A), B: q(b * c + a * d), f: (x) => (x - a) / (b - x) - (c - x) / (x + d),
    }
  }
  const Pr5 = (): Pro => {
    const a = int(rng, 1, 9), b = pm(rng, 1, 9), bb = b === -a ? a : b
    return {
      t: `\\frac{x^2 - ${a * a}}{x${sgn(bb)}} = x + ${a}`, cond: `x \\neq ${-bb}`, den: (x) => [x + bb],
      steps: [`x^2 - ${a * a} = \\left(x + ${a}\\right)\\left(x${sgn(bb)}\\right)`, `x^2 - ${a * a} = x^2${sx(a + bb)}${sgn(a * bb)}`],
      A: q(-(a + bb)), B: q(a * bb + a * a), f: (x) => (x * x - a * a) / (x + bb) - x - a,
    }
  }
  const its = shuffle(rng, [Pr1, Pr2, Pr3, Pr4, Pr5]).slice(0, 3).map((f) => f())
  const ends = its.map((e) => {
    const { ch, x } = linChain(e), v = qVal(x), ok = e.den(v).every((d) => Math.abs(d) > 1e-9)
    const s = `condiția: $${e.cond}$. $${ch}$` + (ok ? `; valoarea respectă condiția, deci $S = \\left\\{${qTex(x)}\\right\\}$.` : `; pentru această valoare un numitor este 0, deci $S = \\emptyset$.`)
    return { s, ok, v }
  })
  return {
    text: `Să se afle $x$ din proporțiile următoare: ${items(its.map((e) => e.t))}.`,
    solution: lines('Într-o proporție produsul extremilor este egal cu produsul mezilor; numitorii nu pot fi 0.', ...its.map((_, i) => `${L[i]}) ${ends[i].s.charAt(0).toUpperCase()}${ends[i].s.slice(1)}`)),
    verify: () => its.every((e, i) => (ends[i].ok ? Math.abs(e.f(ends[i].v)) < 1e-9 : e.den(ends[i].v).some((d) => Math.abs(d) < 1e-9))),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 41, ex. 18: √(u²) = |u| */
export function sqrtAbs(rng: Rng): Made {
  type It = { t: string; s: string; x: string; v: number; f: (x: number) => number }
  const S = Math.sqrt
  const cmp = (s: number) => (s > 0 ? '>' : '<')
  const Q1 = (): It => {
    const m = pick(rng, SQF), a = int(rng, 1, 4), k = pm(rng, 2, 6), sq = `\\sqrt{${m}} + ${a}`
    return {
      t: `x\\cdot\\sqrt{\\left(${sq}\\right)^2} = ${k < 0 ? '-' : ''}\\sqrt{${k * k * m}}${sgn(k * a)}`, x: `${k}`, v: k,
      s: `$\\sqrt{\\left(${sq}\\right)^2} = ${sq}$ și $\\sqrt{${k * k * m}} = ${rn(Math.abs(k), m)}$, deci $${imp(`x\\left(${sq}\\right) = ${rn(k, m)}${sgn(k * a)}`, `x\\left(${sq}\\right) = ${k}\\left(${sq}\\right)`, `x = ${k}`)}$`,
      f: (x) => x * S((S(m) + a) ** 2) - (k < 0 ? -1 : 1) * S(k * k * m) - k * a,
    }
  }
  const Q2 = (): It => {
    const m = pick(rng, [2, 3, 5, 6, 7, 10, 11]), a = int(rng, 1, 3)
    let b = int(rng, 1, 4)
    if (b === a) b = a === 1 ? 2 : a - 1
    const s1 = a * a > m ? 1 : -1, s2 = b * b > m ? 1 : -1, r = `\\sqrt{${m}}`
    const A1 = s1 > 0 ? `${a} - ${r}` : `${r} - ${a}`, B1 = s2 > 0 ? `${b} - ${r}` : `${r} - ${b}`
    const X: Poly = [{ c: q(s1 * s2), m: 1 }, { c: q(-s1 * s2 * b, m), m }], xt = polyTex(X)
    return {
      t: `x\\cdot\\sqrt{\\left(${a} - ${r}\\right)^2} = \\sqrt{\\left(${b} - ${r}\\right)^2}${s1 > 0 ? ' + ' : ' - '}${kx(a)}x`, x: xt, v: s1 * s2 * (1 - b / S(m)),
      s: `$${a} ${cmp(s1)} ${r}$ (deoarece $${a * a} ${cmp(s1)} ${m}$), deci $\\sqrt{\\left(${a} - ${r}\\right)^2} = ${A1}$; la fel, $\\sqrt{\\left(${b} - ${r}\\right)^2} = ${B1}$. `
        + `$${imp(`x\\left(${A1}\\right) = ${B1}${s1 > 0 ? ' + ' : ' - '}${kx(a)}x`, `${s1 > 0 ? '-' : ''}x${r} = ${B1}`, `x = ${s1 > 0 ? '-' : ''}\\frac{${B1}}{${r}} = ${xt}`)}$`,
      f: (x) => x * S((a - S(m)) ** 2) - S((b - S(m)) ** 2) - s1 * a * x,
    }
  }
  const Q3 = (): It => {
    const m = pick(rng, SQF), a = int(rng, 1, 4), c = int(rng, 2, 3), k = pm(rng, 1, 9)
    let b = int(rng, 1, 6)
    if (b * b === c * c * m) b++
    const s = b * b > c * c * m ? 1 : -1, d = a - s * b, co = 1 + s * c, r = `\\sqrt{${m}}`, sq = `${r} + ${a}`
    const B1 = s > 0 ? `${b} - ${c}${r}` : `${c}${r} - ${b}`, C = q(k, co * m)
    return {
      t: `x\\cdot\\sqrt{\\left(${sq}\\right)^2} = ${k} + x\\cdot\\sqrt{\\left(${b} - ${c}${r}\\right)^2}${sx(d)}`, x: rq(C, m), v: qVal(C) * S(m),
      s: `$${b} ${cmp(s)} ${c}${r}$ (deoarece $${b * b} ${cmp(s)} ${c * c * m}$), deci $\\sqrt{\\left(${b} - ${c}${r}\\right)^2} = ${B1}$, iar $\\sqrt{\\left(${sq}\\right)^2} = ${sq}$. `
        + `$${imp(`x\\left(${sq}\\right) - x\\left(${B1}\\right)${sx(-d)} = ${k}`, `${kx(co)}x${r} = ${k}`, `x = ${rq(C, m)}`)}$`,
      f: (x) => x * S((S(m) + a) ** 2) - k - x * S((b - c * S(m)) ** 2) - d * x,
    }
  }
  const Q4 = (): It => {
    const [m, n] = shuffle(rng, [...SQF]).slice(0, 2), p = int(rng, 1, 4), k = pm(rng, 1, 9), C = q(-k, n)
    const u = `\\sqrt{${m}} + \\sqrt{${n}}`, w = `\\sqrt{${m}} + ${p}`
    return {
      t: `${kx(p)}x + x\\cdot\\sqrt{\\left(${u}\\right)^2} = x\\cdot\\sqrt{\\left(${w}\\right)^2}${sgn(-k)}`, x: rq(C, n), v: qVal(C) * S(n),
      s: `ambele paranteze sunt pozitive, deci $${imp(`${kx(p)}x + x\\left(${u}\\right) = x\\left(${w}\\right)${sgn(-k)}`, `${kx(p)}x + x\\sqrt{${m}} + x\\sqrt{${n}} = x\\sqrt{${m}} + ${kx(p)}x${sgn(-k)}`, `x\\sqrt{${n}} = ${-k}`, `x = ${rq(C, n)}`)}$`,
      f: (x) => p * x + x * S((S(m) + S(n)) ** 2) - x * S((S(m) + p) ** 2) + k,
    }
  }
  const its = shuffle(rng, [Q1, Q2, Q3, Q4]).slice(0, 2).map((f) => f())
  return {
    text: `Să se rezolve în $\\mathbb{R}$: ${items(its.map((x) => x.t))}.`,
    solution: lines(
      'Folosim $\\sqrt{u^2} = |u|$; semnul lui $u$ îl aflăm comparând pătratele termenilor.',
      ...its.map((x, i) => `${L[i]}) ${x.s.charAt(0).toUpperCase()}${x.s.slice(1)}, deci $S = \\left\\{${x.x}\\right\\}$.`),
    ),
    verify: () => its.every((x) => Math.abs(x.f(x.v)) < 1e-9),
  }
}

/** p. 41, ex. 19: a product equal to 0 */
export function zeroProduct(rng: Rng): Made {
  type It = { t: string; s: string; xs: Q[]; f: (x: number) => number }
  const X1 = (): It => {
    const a = pm(rng, 1, 9), b = pm(rng, 1, 9), c = pm(rng, 2, 5), u = `${b}${sx(c)}`
    return { t: `\\left(x${sgn(-a)}\\right)\\left(${u}\\right) = 0`, s: `$x${sgn(-a)} = 0 \\Rightarrow x = ${a}$ sau $${u} = 0 \\Rightarrow x = ${qTex(q(-b, c))}$`, xs: [q(a), q(-b, c)], f: (x) => (x - a) * (b + c * x) }
  }
  const X2 = (): It => {
    const a = pm(rng, 1, 9), b = int(rng, 2, 5), c = pm(rng, 1, 9)
    return { t: `x\\left(x${sgn(a)}\\right)\\left(${b}x${sgn(-c)}\\right) = 0`, s: `$x = 0$ sau $x${sgn(a)} = 0 \\Rightarrow x = ${-a}$ sau $${b}x${sgn(-c)} = 0 \\Rightarrow x = ${qTex(q(c, b))}$`, xs: [q(0), q(-a), q(c, b)], f: (x) => x * (x + a) * (b * x - c) }
  }
  const X3 = (): It => {
    const a = pm(rng, 1, 9), b = pm(rng, 1, 9), k = int(rng, 1, 9)
    return {
      t: `\\left(x${sgn(-a)}\\right)\\left(${k} - \\left|x${sgn(-b)}\\right|\\right) = 0`,
      s: `$x${sgn(-a)} = 0 \\Rightarrow x = ${a}$ sau $\\left|x${sgn(-b)}\\right| = ${k} \\Rightarrow x${sgn(-b)} = \\pm ${k} \\Rightarrow x = ${b - k}$ sau $x = ${b + k}$`,
      xs: [q(a), q(b - k), q(b + k)], f: (x) => (x - a) * (k - Math.abs(x - b)),
    }
  }
  const X4 = (): It => {
    const a = pm(rng, 2, 12)
    return { t: `${a}x - x^2 = 0`, s: `$x\\left(${a} - x\\right) = 0 \\Rightarrow x = 0$ sau $${a} - x = 0 \\Rightarrow x = ${a}$`, xs: [q(0), q(a)], f: (x) => a * x - x * x }
  }
  const X5 = (): It => {
    const a = pm(rng, 1, 9), b = pm(rng, 1, 9)
    return { t: `\\left(x${sgn(-a)}\\right)^2\\left(x${sgn(b)}\\right) = 0`, s: `$\\left(x${sgn(-a)}\\right)^2 = 0 \\Rightarrow x = ${a}$ sau $x${sgn(b)} = 0 \\Rightarrow x = ${-b}$`, xs: [q(a), q(-b)], f: (x) => (x - a) ** 2 * (x + b) }
  }
  const its = shuffle(rng, [X1, X2, X3, X4, X5]).slice(0, 3).map((f) => f())
  const sets = its.map((x) => {
    const out: Q[] = []
    for (const v of [...x.xs].sort((p, r) => qVal(p) - qVal(r))) if (!out.some((w) => w[0] === v[0] && w[1] === v[1])) out.push(v)
    return out
  })
  return {
    text: `Rezolvați ecuațiile: ${items(its.map((x) => x.t))}.`,
    solution: lines('Un produs este $0$ dacă cel puțin un factor este $0$; fiecare factor egal cu $0$ dă o ecuație de gradul I.', ...its.map((x, i) => `${L[i]}) ${x.s}, deci $S = \\left\\{${sets[i].map(qTex).join('; ')}\\right\\}$.`)),
    verify: () => its.every((x, i) => sets[i].every((v) => Math.abs(x.f(qVal(v))) < 1e-9)),
  }
}

/** p. 42, ex. 21: a sum of nonnegative terms equal to 0 */
export function zeroSum(rng: Rng): Made {
  type It = { t: string; s: string; x: string; y: string; xv: number; yv: number; f: (x: number, y: number) => number }
  const S = Math.sqrt
  const Z1 = (): It => {
    const a = pm(rng, 1, 9), b = pm(rng, 1, 9)
    return { t: `\\left(x${sgn(a)}\\right)^2 + \\left|y${sgn(-b)}\\right| = 0`, s: `$x${sgn(a)} = 0$ și $y${sgn(-b)} = 0$`, x: `${-a}`, y: `${b}`, xv: -a, yv: b, f: (x, y) => (x + a) ** 2 + Math.abs(y - b) }
  }
  const Z2 = (): It => {
    const a = pm(rng, 1, 9), k = int(rng, 2, 5), b = pm(rng, 1, 9), y = q(-b, k)
    return { t: `\\left|x${sgn(a)}\\right| + \\left|${k}y${sgn(b)}\\right| = 0`, s: `$x${sgn(a)} = 0$ și $${k}y${sgn(b)} = 0$`, x: `${-a}`, y: qTex(y), xv: -a, yv: qVal(y), f: (x, yy) => Math.abs(x + a) + Math.abs(k * yy + b) }
  }
  const Z3 = (): It => {
    const a = pm(rng, 1, 9), k = int(rng, 2, 5), b = pm(rng, 1, 9), y = q(-b, k)
    return {
      t: `\\sqrt{\\left(x${sgn(-a)}\\right)^2} + \\sqrt{\\left(${k}y${sgn(b)}\\right)^2} = 0`,
      s: `$\\left|x${sgn(-a)}\\right| + \\left|${k}y${sgn(b)}\\right| = 0$, deci $x${sgn(-a)} = 0$ și $${k}y${sgn(b)} = 0$`,
      x: `${a}`, y: qTex(y), xv: a, yv: qVal(y), f: (x, yy) => S((x - a) ** 2) + S((k * yy + b) ** 2),
    }
  }
  const Z4 = (): It => {
    const m = pick(rng, SQF), a = pm(rng, 1, 9), b = pm(rng, 1, 9), X = q(-a, m)
    return {
      t: `\\left(x\\sqrt{${m}}${sgn(a)}\\right)^2 + \\left|y${sgn(-b)}\\right| = 0`,
      s: `$x\\sqrt{${m}}${sgn(a)} = 0 \\Rightarrow x = ${qTex(q(-a))} : \\sqrt{${m}} = ${rq(X, m)}$ și $y${sgn(-b)} = 0$`,
      x: rq(X, m), y: `${b}`, xv: -a / S(m), yv: b, f: (x, y) => (x * S(m) + a) ** 2 + Math.abs(y - b),
    }
  }
  const Z5 = (): It => {
    const [m, n] = shuffle(rng, [...SQF]).slice(0, 2), k = int(rng, 2, 4), c = int(rng, 1, 4), X = q(-1, k)
    return {
      t: `\\left|${k}x + \\sqrt{${m}}\\right| + \\left|y + ${kx(c)}\\sqrt{${n}}\\right| = 0`,
      s: `$${k}x + \\sqrt{${m}} = 0$ și $y + ${kx(c)}\\sqrt{${n}} = 0$`,
      x: rq(X, m), y: rn(-c, n), xv: -S(m) / k, yv: -c * S(n), f: (x, y) => Math.abs(k * x + S(m)) + Math.abs(y + c * S(n)),
    }
  }
  const its = shuffle(rng, [Z1, Z2, Z3, Z4, Z5]).slice(0, 3).map((f) => f())
  return {
    text: `Să se afle $x, y \\in \\mathbb{R}$ dacă: ${items(its.map((x) => x.t))}.`,
    solution: lines('Pătratul, modulul și radicalul unui pătrat sunt numere nenegative; suma lor este $0$ doar dacă fiecare termen este $0$.', ...its.map((x, i) => `${L[i]}) ${x.s}, deci $x = ${x.x}$ și $y = ${x.y}$.`)),
    verify: () => its.every((x) => Math.abs(x.f(x.xv, x.yv)) < 1e-9),
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-linear-eq', label: 'Ecuații de forma ax + b = 0; ecuații echivalente', topic: 'Algebră',
    forms: {
      1: [linearBasic, divisionZ, checkSolution, absolute],
      2: [absTwoStep, equivalent, parameter, brackets, fractionsQ, radicalEq, proportion],
      3: [sqrtAbs, zeroProduct, zeroSum],
    },
  },
]
