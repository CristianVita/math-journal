// Grade VII algebra after the workbook "cu puișorul", photographed by the user on 5 December 2026
// (`clasa7\Culegerea cu puisorul\Algebra\3 Ecuatii si sisteme de ecuatii liniare (p. 39-48)`): lesson 3.1, the
// transformation of an equality into an equivalent one; identities (p. 39). One new kind, `vii-equality-transform`.
// The page has no stars, so the levels follow the difficulty: ex. 1–3 at level 1, ex. 5–8 and 13 at level 2, ex. 9,
// 11, 12 and 14 at level 3. Left out: ex. 4 (the identities of ex. 3 with radicals) and ex. 10 (integer solutions by
// divisors, a later lesson). Each form names its exercise.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { gcd, int, pick, shuffle, type Rng } from './tex'
import { q, qAdd, qDiv, qMul, qTex, qVal, type Q } from './ratUtil'
import { L, close, lines } from './grade7puisor5'

type T = [number, string]
/** a linear expression from [coefficient, variable] pairs ('' = the constant), zero terms left out */
function lin(ts: T[]): string {
  let s = ''
  for (const [c, v] of ts) {
    if (c === 0) continue
    const a = Math.abs(c), body = v === '' ? `${a}` : `${a === 1 ? '' : a}${v}`
    s += s === '' ? (c < 0 ? `-${body}` : body) : c < 0 ? ` - ${body}` : ` + ${body}`
  }
  return s || '0'
}
/** a negative number after an operator, in parentheses */
const par = (n: number) => (n < 0 ? `(${n})` : `${n}`)
const signed = (n: number) => (n < 0 ? ` - ${-n}` : ` + ${n}`)
/** c(e), as the first term or after another one */
function fac(c: number, e: string, first: boolean): string {
  const a = Math.abs(c), body = `${a === 1 ? '' : a}\\left(${e}\\right)`
  return first ? (c < 0 ? `-${body}` : body) : c < 0 ? ` - ${body}` : ` + ${body}`
}
/** x + b, for the factors (x + b) */
const xp = (b: number) => lin([[1, 'x'], [b, '']])
/** a rational coefficient of y: y, -y, \frac{3}{2}y */
const qPar = (c: Q) => (c[0] < 0 ? `\\left(${qTex(c)}\\right)` : qTex(c))
const nonZero = (rng: Rng, a: number, b: number) => { const n = int(rng, a, b - 1); return n >= 0 ? n + 1 : n }

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 39, ex. 1: x + by = k, the value of expressions in x + by */
export function givenDifference(rng: Rng): Made {
  const bb = pick(rng, [2, 3, 4, 5, -2, -3, -4, -5])
  const k = nonZero(rng, -12, 12), E = lin([[1, 'x'], [bb, 'y']])
  const m1 = int(rng, 2, 9), m2 = int(rng, 2, 9), m4 = int(rng, 2, 9), c3 = int(rng, 1, 20), c4 = int(rng, 1, 20)
  const its: { t: string; s: string; v: number; f: (x: number, y: number) => number }[] = [
    { t: lin([[m1, 'x'], [m1 * bb, 'y']]), s: `${m1}\\left(${E}\\right) = ${m1} \\cdot ${par(k)} = ${m1 * k}`, v: m1 * k, f: (x, y) => m1 * x + m1 * bb * y },
    { t: lin([[-m2 * bb, 'y'], [-m2, 'x']]), s: `-${m2}\\left(${E}\\right) = -${m2} \\cdot ${par(k)} = ${-m2 * k}`, v: -m2 * k, f: (x, y) => -m2 * bb * y - m2 * x },
    { t: lin([[c3, ''], [-1, 'x'], [-bb, 'y']]), s: `${c3} - \\left(${E}\\right) = ${c3} - ${par(k)} = ${c3 - k}`, v: c3 - k, f: (x, y) => c3 - x - bb * y },
    { t: lin([[-m4 * bb, 'y'], [-m4, 'x'], [c4, '']]), s: `-${m4}\\left(${E}\\right) + ${c4} = ${-m4 * k} + ${c4} = ${-m4 * k + c4}`, v: c4 - m4 * k, f: (x, y) => -m4 * bb * y - m4 * x + c4 },
  ]
  return {
    text: `Dacă $${E} = ${k}$, calculați: ${its.map((x, i) => `${L[i]}) $${x.t}$`).join('; ')}.`,
    solution: lines(`Scriem fiecare expresie cu ajutorul lui $${E}$, apoi înlocuim $${E} = ${k}$.`, ...its.map((x, i) => `${L[i]}) $${x.t} = ${x.s}$.`)),
    verify: () => [1.7, -2.3].every((x) => { const y = (k - x) / bb; return its.every((it) => close(it.f(x, y), it.v)) }),
  }
}

/** p. 39, ex. 2: x + by = s and z = t */
export function givenSumAndValue(rng: Rng): Made {
  const b = pick(rng, [2, 3, 4, 5, -2, -3, -4]), s = nonZero(rng, -9, 9), t = nonZero(rng, -6, 6), E = lin([[1, 'x'], [b, 'y']])
  const m = int(rng, 2, 6), p = int(rng, 2, 6), c = int(rng, 1, 20), m2 = int(rng, 2, 5), p2 = int(rng, 2, 7), c2 = int(rng, 1, 15)
  type I = { t: string; s: string; v: number; f: (x: number, y: number, z: number) => number }
  const all: I[] = [
    { t: lin([[c, ''], [-m, 'x'], [-m * b, 'y']]), s: `${c} - ${m}\\left(${E}\\right) = ${c} - ${m} \\cdot ${par(s)} = ${c - m * s}`, v: c - m * s, f: (x, y) => c - m * x - m * b * y },
    { t: lin([[p, 'z'], [m2, 'x'], [m2 * b, 'y']]), s: `${p}z + ${m2}\\left(${E}\\right) = ${p} \\cdot ${par(t)} + ${m2} \\cdot ${par(s)} = ${p * t + m2 * s}`, v: p * t + m2 * s, f: (x, y, z) => p * z + m2 * x + m2 * b * y },
    { t: lin([[m, 'x'], [m * b, 'y'], [-p2, 'z']]), s: `${m}\\left(${E}\\right) - ${p2}z = ${m} \\cdot ${par(s)} - ${p2} \\cdot ${par(t)} = ${m * s - p2 * t}`, v: m * s - p2 * t, f: (x, y, z) => m * x + m * b * y - p2 * z },
    { t: lin([[1, 'xz'], [b, 'yz'], [c2, '']]), s: `z\\left(${E}\\right) + ${c2} = ${par(t)} \\cdot ${par(s)} + ${c2} = ${t * s + c2}`, v: t * s + c2, f: (x, y, z) => x * z + b * y * z + c2 },
    { t: lin([[m2, 'xz'], [m2 * b, 'yz'], [-p, 'z']]), s: `z\\left(${m2}\\left(${E}\\right) - ${p}\\right) = ${par(t)} \\cdot \\left(${m2} \\cdot ${par(s)} - ${p}\\right) = ${par(t)} \\cdot ${par(m2 * s - p)} = ${t * (m2 * s - p)}`, v: t * (m2 * s - p), f: (x, y, z) => m2 * x * z + m2 * b * y * z - p * z },
  ]
  const drop = int(rng, 0, 4), its = all.filter((_, i) => i !== drop)
  return {
    text: `Știind că $${E} = ${s}$ și $z = ${t}$, calculați: ${its.map((x, i) => `${L[i]}) $${x.t}$`).join('; ')}.`,
    solution: lines(`Grupăm termenii în $x$ și $y$ ca să apară $${E}$ (dând factor comun), apoi înlocuim $${E} = ${s}$ și $z = ${t}$.`, ...its.map((x, i) => `${L[i]}) $${x.t} = ${x.s}$.`)),
    verify: () => [0.4, -3.1].every((x) => { const y = (s - x) / b; return its.every((it) => close(it.f(x, y, t), it.v)) }),
  }
}

/** p. 39, ex. 3: identities with products of x + a */
export function identities(rng: Rng): Made {
  // a) x(x + B + C) = (x + B)(x + C) − BC, with B, C of the same sign
  const sg = rng() < 0.6 ? 1 : -1, B = sg * int(rng, 1, 7), C = sg * int(rng, 1, 7), a = B + C, d = B * C
  // b) e + (x + B2)(x + C2) = (x + P)(x + R), with B2 < P < R < C2 and the same sum
  const P = int(rng, 2, 7), R = int(rng, P + 1, 9), S = P + R, B2 = int(rng, 1, P - 1), C2 = S - B2, e = P * R - B2 * C2
  const ta = `x\\left(${xp(a)}\\right) = \\left(${xp(B)}\\right)\\left(${xp(C)}\\right) - ${d}`
  const tb = `${e} + \\left(${xp(B2)}\\right)\\left(${xp(C2)}\\right) = \\left(${xp(P)}\\right)\\left(${xp(R)}\\right)`
  const sq = (ts: T[]) => lin([[1, 'x^2'], ...ts])
  return {
    text: `Arătați că următoarele egalități sunt adevărate oricare ar fi $x \\in \\mathbb{R}$: a) $${ta}$; b) $${tb}$.`,
    solution: lines(
      'Desfacem parantezele în fiecare membru și reducem termenii asemenea; dacă obținem aceeași expresie, egalitatea este o identitate.',
      `a) $x\\left(${xp(a)}\\right) = ${sq([[a, 'x']])}$; $\\left(${xp(B)}\\right)\\left(${xp(C)}\\right) - ${d} = ${sq([[C, 'x'], [B, 'x'], [d, '']])} - ${d} = ${sq([[a, 'x']])}$. Membrii sunt egali pentru orice $x$.`,
      `b) $${e} + \\left(${xp(B2)}\\right)\\left(${xp(C2)}\\right) = ${e} + ${sq([[C2, 'x'], [B2, 'x'], [B2 * C2, '']])} = ${sq([[S, 'x'], [P * R, '']])}$; $\\left(${xp(P)}\\right)\\left(${xp(R)}\\right) = ${sq([[R, 'x'], [P, 'x'], [P * R, '']])} = ${sq([[S, 'x'], [P * R, '']])}$. Membrii sunt egali pentru orice $x$.`,
    ),
    verify: () => [-2.5, 0, 1.3, 4].every((x) => close(x * (x + a), (x + B) * (x + C) - d) && close(e + (x + B2) * (x + C2), (x + P) * (x + R))) && e > 0,
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 39, ex. 5: two relations, expressions that are combinations of them */
export function twoRelations(rng: Rng): Made {
  const p = int(rng, 2, 4), qq = int(rng, 2, 4), A = nonZero(rng, -9, 9), Bv = nonZero(rng, -9, 9)
  const E1 = lin([[1, 'x'], [p, 'y']]), E2 = lin([[qq, 'y'], [-1, 'z']])
  const pairs: [number, number][] = []
  for (let al = 1; al <= 4; al++) for (let be = -5; be <= 5; be++) if (be !== 0) pairs.push([al, be])
  const chosen = shuffle(rng, pairs).slice(0, 4).sort((u, v) => u[0] - v[0] || v[1] - u[1])
  const its = chosen.map(([al, be]) => {
    const cy = al * p + be * qq
    return { t: lin([[al, 'x'], [cy, 'y'], [-be, 'z']]), al, be, cy, v: al * A + be * Bv }
  })
  return {
    text: `Folosind relațiile $${E1} = ${A}$ și $${E2} = ${Bv}$, să se calculeze: ${its.map((x, i) => `${L[i]}) $${x.t}$`).join('; ')}.`,
    solution: lines(
      `Scriem fiecare expresie ca $\\alpha\\left(${E1}\\right) + \\beta\\left(${E2}\\right)$, potrivind coeficienții lui $x$ și $z$.`,
      ...its.map((x, i) => `${L[i]}) $${x.t} = ${fac(x.al, E1, true)}${fac(x.be, E2, false)} = ${x.al * A}${signed(x.be * Bv)} = ${x.v}$.`),
    ),
    verify: () => [0.6, -1.9].every((y) => { const x = A - p * y, z = qq * y - Bv; return its.every((it) => close(it.al * x + it.cy * y - it.be * z, it.v)) }),
  }
}

/** p. 39, ex. 6: px = sy, the values of x/y and of fractions in x and y */
export function ratioFromLinear(rng: Rng): Made {
  const [p, r] = pick(rng, [[2, 3], [3, 2], [2, 5], [5, 2], [3, 4], [4, 3], [3, 5], [5, 3], [2, 7], [7, 2], [4, 5], [5, 4], [3, 7], [7, 3], [5, 6], [6, 5], [4, 7], [7, 4]])
  const s = rng() < 0.6 ? -r : r, t = q(s, p)
  const notMul = (xs: number[]) => xs.filter((v) => v % p !== 0)
  const m = int(rng, 2, 4), al = pick(rng, notMul([1, 2, 3, 4])), be = nonZero(rng, -5, 5)
  const al2 = nonZero(rng, -5, 5), be2 = pick(rng, notMul([-4, -3, -2, -1, 1, 2, 3, 4])), ga = nonZero(rng, -3, 3)
  const n3 = qAdd(qMul(q(al), t), q(be)), v3 = qDiv(n3, t)
  const n4 = qAdd(q(al2), qMul(q(be2), t)), d4 = qAdd(t, q(ga)), v4 = qDiv(n4, d4)
  const ta = lin([[m * p, 'x'], [-m * s, 'y']]), num3 = lin([[al, 'x'], [be, 'y']]), num4 = lin([[al2, 'y'], [be2, 'x']]), den4 = lin([[1, 'x'], [ga, 'y']])
  const rel = `${p}x = ${s < 0 ? '-' : ''}${r}y`
  /** c·y, after amplifying by p and writing px as sy */
  const ky = (c: number) => (c === 0 ? '0' : lin([[c, 'y']]))
  return {
    text: `Știind că $${rel}$, să se afle: a) $${ta}$; b) $\\frac{x}{y}$; c) $\\frac{${num3}}{x}$; d) $\\frac{${num4}}{${den4}}$.`,
    solution: lines(
      `Din $${rel}$ rezultă $${lin([[p, 'x'], [-s, 'y']])} = 0$ și, pentru $y \\neq 0$, $\\frac{x}{y} = ${qTex(t)}$. La fracții amplificăm cu $${p}$ și înlocuim $${p}x$ cu $${lin([[s, 'y']])}$, apoi simplificăm prin $y$.`,
      `a) $${ta} = ${m}\\left(${lin([[p, 'x'], [-s, 'y']])}\\right) = ${m} \\cdot 0 = 0$.`,
      `b) $\\frac{x}{y} = ${qTex(t)}$.`,
      `c) $\\frac{${num3}}{x} = \\frac{${ky(al * s + be * p)}}{${ky(s)}} = ${qTex(v3)}$.`,
      `d) $\\frac{${num4}}{${den4}} = \\frac{${ky(al2 * p + be2 * s)}}{${ky(s + ga * p)}} = ${qTex(v4)}$.`,
    ),
    verify: () => [1.3, -0.7].every((y) => {
      const x = (s * y) / p
      return close(p * x, s * y) && close(m * p * x - m * s * y, 0) && close(x / y, qVal(t)) && close((al * x + be * y) / x, qVal(v3)) && close((al2 * y + be2 * x) / (x + ga * y), qVal(v4))
    }),
  }
}

/** p. 39, ex. 7 and 8: (ax + by)/(cx + dy) = m/n */
export function ratioFromProportion(rng: Rng): Made {
  let a = 2, b = 1, c = 1, d = 3, t: Q = q(1), R: Q = q(3, 4)
  for (let i = 0; i < 300; i++) {
    const a0 = int(rng, 1, 4), b0 = nonZero(rng, -6, 6), c0 = int(rng, 1, 4), d0 = nonZero(rng, -6, 6)
    const t0 = rng() < 0.6 ? q(nonZero(rng, -12, 12)) : q(nonZero(rng, -7, 7), int(rng, 2, 3))
    const den = qAdd(qMul(q(c0), t0), q(d0)), nu = qAdd(qMul(q(a0), t0), q(b0))
    if (den[0] === 0 || nu[0] === 0 || a0 * d0 === b0 * c0) continue
    const R0 = qDiv(nu, den)
    if (R0[0] <= 0 || R0[1] === 1 || R0[0] > 12 || R0[1] > 12) continue
    ;[a, b, c, d, t, R] = [a0, b0, c0, d0, t0, R0]
    break
  }
  const [m, n] = R
  let A1 = n * a - m * c, B1 = m * d - n * b
  if (A1 < 0) { A1 = -A1; B1 = -B1 }
  const [u, v] = t, k = int(rng, 2, 5), al = int(rng, 1, 5), be = int(rng, 1, 3)
  const numT = lin([[a, 'x'], [b, 'y']]), denT = lin([[c, 'x'], [d, 'y']])
  const tb = lin([[al, 'y'], [be, 'x']]), vb = qAdd(qMul(q(be), t), q(al))
  const tc = lin([[k * v, 'x'], [-k * u, 'y']]), rel = `${lin([[v, 'x']])} = ${lin([[u, 'y']])}`
  return {
    text: `Știind că $\\frac{${numT}}{${denT}} = \\frac{${m}}{${n}}$, aflați: a) $\\frac{x}{y}$; b) $\\frac{${tb}}{y}$; c) $${tc}$.`,
    solution: lines(
      'Într-o proporție produsul extremilor este egal cu produsul mezilor; aducem egalitatea la forma $ax = by$.',
      `a) $${fac(n, numT, true)} = ${fac(m, denT, true)} \\Rightarrow ${lin([[n * a, 'x'], [n * b, 'y']])} = ${lin([[m * c, 'x'], [m * d, 'y']])} \\Rightarrow ${lin([[A1, 'x']])} = ${lin([[B1, 'y']])}$, deci $\\frac{x}{y} = ${qTex(t)}$.`,
      `b) $\\frac{${tb}}{y} = ${be === 1 ? '' : `${be} \\cdot `}\\frac{x}{y} + ${al} = ${be === 1 ? '' : `${be} \\cdot `}${qPar(t)} + ${al} = ${qTex(vb)}$.`,
      `c) Din a), $${rel}$, deci $${tc} = ${k}\\left(${lin([[v, 'x'], [-u, 'y']])}\\right) = ${k} \\cdot 0 = 0$.`,
    ),
    verify: () => [1.3, -2.2].every((y) => {
      const x = qVal(t) * y
      return close((a * x + b * y) / (c * x + d * y), m / n) && close((al * y + be * x) / y, qVal(vb)) && close(k * v * x - k * u * y, 0)
    }),
  }
}

/** p. 39, ex. 13: a + b, a + c, b + c given */
export function threeSums(rng: Rng): Made {
  const [l1, l2, l3] = pick(rng, [['a', 'b', 'c'], ['x', 'y', 'z'], ['m', 'n', 'p']])
  const a = int(rng, -9, 9), b = int(rng, -9, 9), c = int(rng, -9, 9)
  const s1 = a + b, s2 = a + c, s3 = b + c, T2 = s1 + s2 + s3, S = T2 / 2
  const A = S - s3, B = S - s2, C = S - s1
  return {
    text: `Se dau relațiile $${l1} + ${l2} = ${s1}$, $${l1} + ${l3} = ${s2}$ și $${l2} + ${l3} = ${s3}$. Aflați: a) $${l1} + ${l2} + ${l3}$; b) $${l1}$; c) $${l2}$; d) $${l3}$.`,
    solution: lines(
      'Adunăm cele trei relații membru cu membru; fiecare literă apare de două ori.',
      `a) $2\\left(${l1} + ${l2} + ${l3}\\right) = ${s1} + ${par(s2)} + ${par(s3)} = ${T2}$, deci $${l1} + ${l2} + ${l3} = ${S}$.`,
      `b) $${l1} = \\left(${l1} + ${l2} + ${l3}\\right) - \\left(${l2} + ${l3}\\right) = ${S} - ${par(s3)} = ${A}$.`,
      `c) $${l2} = \\left(${l1} + ${l2} + ${l3}\\right) - \\left(${l1} + ${l3}\\right) = ${S} - ${par(s2)} = ${B}$.`,
      `d) $${l3} = \\left(${l1} + ${l2} + ${l3}\\right) - \\left(${l1} + ${l2}\\right) = ${S} - ${par(s1)} = ${C}$.`,
    ),
    verify: () => A + B === s1 && A + C === s2 && B + C === s3 && A + B + C === S,
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 39, ex. 9: x in terms of y */
export function expressX(rng: Rng): Made {
  type S = { t: string; s: string; N: [number, number]; D: [number, number]; f: (x: number, y: number) => number }
  const shapes: (() => S)[] = [
    () => {
      const a = int(rng, 2, 6), b = nonZero(rng, -7, 7), c = int(rng, -9, 9)
      return { t: `${lin([[a, 'x'], [b, 'y']])} = ${c}`, s: `${a}x = ${lin([[-b, 'y'], [c, '']])}`, N: [-b, c], D: [0, a], f: (x, y) => a * x + b * y - c }
    },
    () => {
      const k = int(rng, 2, 5), m = nonZero(rng, -3, 4)
      return { t: `${k}\\left(${lin([[1, 'x'], [-m, 'y']])}\\right) + x = y`, s: `${lin([[k, 'x'], [-k * m, 'y']])} + x = y \\Rightarrow ${k + 1}x = ${lin([[k * m + 1, 'y']])}`, N: [k * m + 1, 0], D: [0, k + 1], f: (x, y) => k * (x - m * y) + x - y }
    },
    () => {
      const k = int(rng, 2, 5), m = nonZero(rng, -3, 4), c = int(rng, 1, 9)
      return { t: `${c} - ${k}\\left(${lin([[1, 'x'], [-m, 'y']])}\\right) = x`, s: `${lin([[c, ''], [-k, 'x'], [k * m, 'y']])} = x \\Rightarrow ${k + 1}x = ${lin([[k * m, 'y'], [c, '']])}`, N: [k * m, c], D: [0, k + 1], f: (x, y) => c - k * (x - m * y) - x }
    },
    () => {
      const a = nonZero(rng, -6, 6), b = int(rng, 2, 7)
      return { t: `xy${signed(a)}x = ${b}y`, s: `x\\left(${lin([[1, 'y'], [a, '']])}\\right) = ${b}y`, N: [b, 0], D: [1, a], f: (x, y) => x * y + a * x - b * y }
    },
    () => {
      const a = int(rng, 2, 6)
      return { t: `${a}x + y = xy`, s: `y = xy - ${a}x = x\\left(y - ${a}\\right)`, N: [1, 0], D: [1, -a], f: (x, y) => a * x + y - x * y }
    },
    () => {
      const a = int(rng, 2, 4), b = int(rng, 1, 6), c = int(rng, 1, 9)
      return { t: `${a}xy - ${lin([[b, 'y']])} = ${a}x + ${c}`, s: `${a}xy - ${a}x = ${lin([[b, 'y'], [c, '']])} \\Rightarrow ${a}x\\left(y - 1\\right) = ${lin([[b, 'y'], [c, '']])}`, N: [b, c], D: [a, -a], f: (x, y) => a * x * y - b * y - a * x - c }
    },
    () => {
      const a = int(rng, 1, 5), c = (a + int(rng, 0, 3)) % 5 + 1, b = int(rng, 2, 5), d = int(rng, 2, 6)
      return {
        t: `\\frac{x + ${a}}{${b}y} = \\frac{x + ${c}}{${d}}`,
        s: `${d}\\left(x + ${a}\\right) = ${b}y\\left(x + ${c}\\right) \\Rightarrow ${d}x + ${d * a} = ${b}xy + ${b * c}y \\Rightarrow x\\left(${d} - ${b}y\\right) = ${b * c}y - ${d * a}`,
        N: [b * c, -d * a], D: [-b, d], f: (x, y) => (x + a) / (b * y) - (x + c) / d,
      }
    },
  ]
  const idx = shuffle(rng, shapes.map((_, i) => i)).slice(0, 3).sort((u, v) => u - v)
  const its = idx.map((i) => {
    const e = shapes[i]()
    let [n1, n0] = e.N, [d1, d0] = e.D
    const g = [n1, n0, d1, d0].filter((v) => v !== 0).reduce((u, v) => gcd(u, Math.abs(v)), 0) || 1
    ;[n1, n0, d1, d0] = [n1 / g, n0 / g, d1 / g, d0 / g]
    if (d1 < 0 || (d1 === 0 && d0 < 0)) { n1 = -n1; n0 = -n0; d1 = -d1; d0 = -d0 }
    const N = n1 < 0 && n0 > 0 ? lin([[n0, ''], [n1, 'y']]) : lin([[n1, 'y'], [n0, '']])
    const X = d1 === 0 ? (d0 === 1 ? N : `\\frac{${N}}{${d0}}`) : `\\frac{${N}}{${lin([[d1, 'y'], [d0, '']])}}`
    const cond = d1 === 0 ? '' : `, pentru $y \\neq ${qTex(q(-d0, d1))}$`
    return { ...e, X, cond, n: [n1, n0], d: [d1, d0] }
  })
  return {
    text: `Să se exprime $x$ în funcție de $y$ în următoarele situații: ${its.map((x, i) => `${L[i]}) $${x.t}$`).join('; ')}.`,
    solution: lines('Trecem termenii cu $x$ într-un membru și pe ceilalți în celălalt, dăm factor comun pe $x$ și împărțim prin coeficientul lui $x$ (când acesta nu este zero).', ...its.map((x, i) => `${L[i]}) $${x.s} \\Rightarrow x = ${x.X}$${x.cond}.`)),
    verify: () => its.every((it) => [0.37, 2.9, -1.45].every((y) => {
      const D = it.d[0] * y + it.d[1]
      if (Math.abs(D) < 1e-6) return true
      const x = (it.n[0] * y + it.n[1]) / D
      return Math.abs(it.f(x, y)) < 1e-9
    })),
  }
}

/** p. 39, ex. 11: two relations in x, y, z; the combinations that leave out one variable */
export function threeVarCombos(rng: Rng): Made {
  let p = [1, 2, 3], r = [2, 1, 1]
  for (let i = 0; i < 50; i++) {
    const p0 = [int(rng, 1, 4), int(rng, 1, 4), int(rng, 1, 4)], r0 = [int(rng, 1, 4), int(rng, 1, 4), int(rng, 1, 4)]
    if (p0[0] * r0[1] !== p0[1] * r0[0] && p0[1] * r0[2] !== p0[2] * r0[1] && p0[0] * r0[2] !== p0[2] * r0[0]) { p = p0; r = r0; break }
  }
  const A = int(rng, -9, 12), B = int(rng, -9, 12), V = ['x', 'y', 'z']
  const E1 = lin(p.map((c, i) => [c, V[i]] as T)), E2 = lin(r.map((c, i) => [c, V[i]] as T))
  const its = shuffle(rng, [0, 1, 2]).map((i) => {
    const g = gcd(r[i], p[i]), sg = rng() < 0.5 ? 1 : -1, al = (sg * r[i]) / g, be = (-sg * p[i]) / g
    const co = p.map((c, j) => al * c + be * r[j])
    return { t: lin(co.map((c, j) => [c, V[j]] as T)), al, be, co, v: al * A + be * B }
  })
  return {
    text: `Cunoscând că $${E1} = ${A}$ și $${E2} = ${B}$, calculați: ${its.map((x, i) => `${L[i]}) $${x.t}$`).join('; ')}.`,
    solution: lines(
      'Fiecare expresie lipsește de o necunoscută; o scriem ca $\\alpha\\left(' + E1 + '\\right) + \\beta\\left(' + E2 + '\\right)$, alegând $\\alpha$ și $\\beta$ astfel încât acea necunoscută să se reducă.',
      ...its.map((x, i) => `${L[i]}) $${x.t} = ${fac(x.al, E1, true)}${fac(x.be, E2, false)} = ${x.al * A}${signed(x.be * B)} = ${x.v}$.`),
    ),
    verify: () => {
      // a point with z (or y, x) fixed, the other two from the two relations
      for (const [i, j, k] of [[0, 1, 2], [0, 2, 1], [1, 2, 0]]) {
        const det = p[i] * r[j] - p[j] * r[i]
        if (det === 0) continue
        const w = 0.73, e1 = A - p[k] * w, e2 = B - r[k] * w, pt = [0, 0, 0]
        pt[k] = w; pt[i] = (e1 * r[j] - p[j] * e2) / det; pt[j] = (p[i] * e2 - e1 * r[i]) / det
        return close(p[0] * pt[0] + p[1] * pt[1] + p[2] * pt[2], A) && its.every((it) => close(it.co[0] * pt[0] + it.co[1] * pt[1] + it.co[2] * pt[2], it.v))
      }
      return false
    },
  }
}

/** p. 39, ex. 14: ac, bc, ab given */
export function productThree(rng: Rng): Made {
  const a = int(rng, 1, 9), b = int(rng, 1, 9), c = int(rng, 1, 9), P1 = a * c, P2 = b * c, P3 = a * b, K = a * b * c, Sq = P1 * P2 * P3
  return {
    text: `Dacă $ac = ${P1}$, $bc = ${P2}$ și $ab = ${P3}$, aflați: a) $abc$; b) $a$; c) $b$; d) $c$.`,
    solution: lines(
      'Înmulțim cele trei relații: fiecare literă apare de două ori, deci obținem $(abc)^2$.',
      `a) $(abc)^2 = ac \\cdot bc \\cdot ab = ${P1} \\cdot ${P2} \\cdot ${P3} = ${Sq}$, deci $abc = ${K}$ sau $abc = -${K}$.`,
      `b) $a = abc : bc$: $a = ${K} : ${P2} = ${a}$ sau $a = -${K} : ${P2} = -${a}$.`,
      `c) $b = abc : ac$: $b = ${K} : ${P1} = ${b}$ sau $b = -${b}$.`,
      `d) $c = abc : ab$: $c = ${K} : ${P3} = ${c}$ sau $c = -${c}$.`,
      `Așadar $a = ${a}$, $b = ${b}$, $c = ${c}$ (când $abc = ${K}$) sau $a = -${a}$, $b = -${b}$, $c = -${c}$ (când $abc = -${K}$).`,
    ),
    verify: () => [1, -1].every((sg) => {
      const x = (sg * K) / P2, y = (sg * K) / P1, z = (sg * K) / P3
      return close(x * z, P1) && close(y * z, P2) && close(x * y, P3) && close((x * y * z) ** 2, Sq)
    }),
  }
}

/** p. 39, ex. 12: kx − xy − xz = N */
export function factorRelation(rng: Rng): Made {
  const k = int(rng, 2, 6), N = pick(rng, [6, 8, 10, 12, 14, 15, 18, 20, 21, 24, 28, 30]) * (rng() < 0.7 ? 1 : -1)
  const divs = Array.from({ length: Math.abs(N) }, (_, i) => i + 1).filter((v) => N % v === 0 && v !== 1).flatMap((v) => [v, -v])
  const x0 = pick(rng, divs), d = pick(rng, divs.filter((v) => v !== x0)), s = k - d, yz = k - N / x0
  const z0 = pick(rng, [-5, -4, -3, -2, -1, ...Array.from({ length: k - 1 }, (_, i) => i + 1)]), m = k - z0
  const rel = `${k}x - xy - xz = ${N}`
  return {
    text: `Se știe că $${rel}$. a) Dacă $x = ${x0}$, aflați $y + z$. b) Dacă $y + z = ${s}$, aflați $x$. c) Dacă $y = ${k}$, aflați $xz$. d) Dacă $z = ${z0}$, aflați $x\\left(${m} - y\\right)$.`,
    solution: lines(
      `Dăm factor comun pe $x$: $x\\left(${k} - y - z\\right) = ${N}$, adică $x\\left(${k} - (y + z)\\right) = ${N}$.`,
      `a) $${par(x0)} \\cdot \\left(${k} - (y + z)\\right) = ${N} \\Rightarrow ${k} - (y + z) = ${N / x0} \\Rightarrow y + z = ${yz}$.`,
      `b) $x\\left(${k} - ${par(s)}\\right) = ${N} \\Rightarrow ${lin([[d, 'x']])} = ${N} \\Rightarrow x = ${N / d}$.`,
      `c) $${k}x - ${k}x - xz = ${N} \\Rightarrow -xz = ${N} \\Rightarrow xz = ${-N}$.`,
      `d) $${k}x - xy - x \\cdot ${par(z0)} = ${N} \\Rightarrow ${m}x - xy = ${N} \\Rightarrow x\\left(${m} - y\\right) = ${N}$.`,
    ),
    verify: () => {
      const f = (x: number, y: number, z: number) => k * x - x * y - x * z - N
      const y1 = 0.8, x2 = N / d, y2 = -1.6, x3 = 2.5, x4 = -1.7, y4 = m - N / x4
      return Math.abs(f(x0, y1, yz - y1)) < 1e-9 && Math.abs(f(x2, y2, s - y2)) < 1e-9 && Math.abs(f(x3, k, -N / x3)) < 1e-9 && Math.abs(f(x4, y4, z0)) < 1e-9 && close(x4 * (m - y4), N)
    },
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-equality-transform', label: 'Transformarea unei egalități; identități', topic: 'Algebră',
    forms: {
      1: [givenDifference, givenSumAndValue, identities],
      2: [twoRelations, ratioFromLinear, ratioFromProportion, threeSums],
      3: [expressX, threeVarCombos, factorRelation, productThree],
    },
  },
]
