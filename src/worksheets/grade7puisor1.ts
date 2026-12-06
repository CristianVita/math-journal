// Grade VII algebra after the workbook "cu puișorul", photographed by the user on 6 December 2026
// (`clasa7\Culegerea cu puisorul\Algebra\2 Multimea numerelor reale (p. 14-38)`): lessons 2.1 (the square root of a
// perfect square, pp. 14–15) and 2.2 (the square root of a rational number, p. 15). Levels by the stars of the book
// (* = 1, ** = 2); the hardest ** exercises (nested roots, p. 15 ex. 11; the perfect squares of ex. 12; p. 15, 2.2
// ex. 3) go to level 3, since these pages have no ***. One new kind, `vii-square-roots`. Each form names its page and
// exercise.
import type { Made } from './generators'
import { de, gcd, int, nonZero, pick, poly, shuffle, type Rng } from './tex'
import { q, qAdd, qDec, qDiv, qEq, qMul, qPar, qSub, qTex, qVal, type Q } from './ratUtil'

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
const par = (n: number) => (n < 0 ? `(${n})` : String(n))
/** + 3, − 4, nothing for 0 */
const plus = (n: number) => (n === 0 ? '' : ` ${sgn(n)} ${Math.abs(n)}`)
const isqrt = (n: number) => Math.round(Math.sqrt(n))
const isSquare = (n: number) => n >= 0 && isqrt(n) ** 2 === n
const ratSq = (a: Q) => isSquare(a[0]) && isSquare(a[1])

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 14, ex. 1 */
export function rootSum(rng: Rng): Made {
  for (;;) {
    const [a, b, c] = [int(rng, 1, 12), int(rng, 1, 12), int(rng, 1, 12)]
    if (a === b || b === c || a === c) continue
    const k = int(rng, 2, 3)
    if (rng() < 0.5) {
      const [s1, s2] = [pick(rng, [1, -1]), pick(rng, [1, -1])]
      const total = a + s1 * b + s2 * k * c
      return {
        text: `Calculați: $\\sqrt{${a * a}} ${sgn(s1)} \\sqrt{${b * b}} ${sgn(s2)} ${k} \\cdot \\sqrt{${c * c}}$.`,
        solution: lines(
          `Fiecare număr de sub radical este pătrat perfect: $${a * a} = ${a}^2$, $${b * b} = ${b}^2$, $${c * c} = ${c}^2$.`,
          show(`${a} ${sgn(s1)} ${b} ${sgn(s2)} ${k} \\cdot ${c} = ${total}`),
        ),
        verify: () => Math.sqrt(a * a) + s1 * Math.sqrt(b * b) + s2 * k * Math.sqrt(c * c) === total,
      }
    }
    const total = -(a + b) + k * c
    return {
      text: `Calculați: $-\\left(\\sqrt{${a * a}} + \\sqrt{${b * b}}\\right) + ${k} \\cdot \\sqrt{${c * c}}$.`,
      solution: lines(
        `Fiecare număr de sub radical este pătrat perfect: $${a * a} = ${a}^2$, $${b * b} = ${b}^2$, $${c * c} = ${c}^2$.`,
        show(`-(${a} + ${b}) + ${k} \\cdot ${c} = -${a + b} + ${k * c} = ${total}`),
      ),
      verify: () => -(Math.sqrt(a * a) + Math.sqrt(b * b)) + k * Math.sqrt(c * c) === total,
    }
  }
}

const PRIMES = [2, 3, 5, 7]
const powTex = (b: number, e: number) => (e === 1 ? String(b) : `${b}^{${e}}`)
/** p. 14, ex. 2 */
export function bigRoot(rng: Rng): Made {
  const ns: number[] = []
  const exps: number[][] = []
  while (ns.length < 3) {
    const e = [int(rng, 0, 5), int(rng, 0, 3), int(rng, 0, 2), int(rng, 0, 1)]
    const n = e.reduce((p, x, i) => p * PRIMES[i] ** x, 1)
    if (n < 13 || n > 1100 || ns.includes(n)) continue
    ns.push(n)
    exps.push(e)
  }
  const fac = (e: number[], k: number) => e.flatMap((x, i) => (x ? [powTex(PRIMES[i], k * x)] : [])).join(' \\cdot ')
  return {
    text: `Calculați: ${items(ns.map((n) => `\\sqrt{${n * n}}`))}.`,
    solution: lines(
      'Descompunem numerele în factori primi; toți exponenții sunt pari, iar radicalul îi înjumătățește:',
      ...ns.map((n, i) => `${L[i]}) $\\sqrt{${n * n}} = \\sqrt{${fac(exps[i], 2)}} = ${fac(exps[i], 1)} = ${n}$`),
    ),
    verify: () => ns.every((n, i) => Math.sqrt(n * n) === n && exps[i].reduce((p, x, j) => p * PRIMES[j] ** (2 * x), 1) === n * n),
  }
}

/** p. 15, 2.2 ex. 1 */
export function decimalRoot(rng: Rng): Made {
  const xs: [number, number][] = []
  while (xs.length < 3) {
    const k = pick(rng, [1, 1, 2, 2, 3])
    const m = k === 3 ? int(rng, 101, 250) : int(rng, 11, 99)
    if (m % 10 === 0 || xs.some(([n]) => n === m)) continue
    xs.push([m, k])
  }
  const sq = ([m, k]: [number, number]) => q(m * m, 10 ** (2 * k))
  return {
    text: `Calculați: ${items(xs.map((x) => `\\sqrt{${qDec(sq(x))}}`))}.`,
    solution: lines(
      'Scriem numărul zecimal ca fracție cu numitorul o putere a lui 10, apoi extragem radicalul de la numărător și de la numitor:',
      ...xs.map(([m, k], i) => `${L[i]}) $\\sqrt{${qDec(sq([m, k]))}} = \\sqrt{\\frac{${m * m}}{${10 ** (2 * k)}}} = \\frac{${m}}{${10 ** k}} = ${qDec(q(m, 10 ** k))}$`),
    ),
    verify: () => xs.every(([m, k]) => Math.abs(Math.sqrt((m * m) / 10 ** (2 * k)) - m / 10 ** k) < 1e-12),
  }
}

/** the periodic decimals of p. 15, 2.2 ex. 2 e), h), i), j) */
const PERIODIC: { t: string; s: string; v: Q; r: Q }[] = [
  { t: '0{,}(1)', s: '\\frac{1}{9}', v: q(1, 9), r: q(1, 3) },
  { t: '0{,}(4)', s: '\\frac{4}{9}', v: q(4, 9), r: q(2, 3) },
  { t: '1 + 0{,}(7)', s: '1 + \\frac{7}{9} = \\frac{16}{9}', v: q(16, 9), r: q(4, 3) },
  { t: '2 + 0{,}(7)', s: '2 + \\frac{7}{9} = \\frac{25}{9}', v: q(25, 9), r: q(5, 3) },
  { t: '5 + 0{,}(4)', s: '5 + \\frac{4}{9} = \\frac{49}{9}', v: q(49, 9), r: q(7, 3) },
  { t: '0{,}(3) : 3', s: '\\frac{3}{9} : 3 = \\frac{1}{9}', v: q(1, 9), r: q(1, 3) },
  { t: '\\frac{4}{5} : 0{,}2', s: '\\frac{4}{5} : \\frac{1}{5} = 4', v: q(4), r: q(2) },
  { t: '0{,}(1) \\cdot 4', s: '\\frac{1}{9} \\cdot 4 = \\frac{4}{9}', v: q(4, 9), r: q(2, 3) },
  { t: '0{,}(5) \\cdot 5', s: '\\frac{5}{9} \\cdot 5 = \\frac{25}{9}', v: q(25, 9), r: q(5, 3) },
]
/** p. 15, 2.2 ex. 2 */
export function fractionRoot(rng: Rng): Made {
  const mixed: { t: string; p: number; d: number }[] = []
  while (mixed.length < 2) {
    const d = int(rng, 2, 9), p = int(rng, d + 1, 3 * d)
    const whole = Math.floor((p * p) / (d * d)), rest = p * p - whole * d * d
    if (rest === 0 || mixed.some((x) => x.p * d === p * x.d)) continue
    const t = rng() < 0.7 ? `${whole}\\frac{${rest}}{${d * d}}` : `${whole} + \\frac{${rest}}{${d * d}}`
    mixed.push({ t, p, d })
  }
  const per = pick(rng, PERIODIC)
  const all = shuffle(rng, [
    ...mixed.map((m) => ({ t: m.t, step: `\\sqrt{${m.t}} = \\sqrt{\\frac{${m.p * m.p}}{${m.d * m.d}}} = \\frac{${m.p}}{${m.d}}${gcd(m.p, m.d) > 1 ? ` = ${qTex(q(m.p, m.d))}` : ''}` })),
    { t: per.t, step: `${per.t} = ${per.s}, \\quad \\sqrt{${qTex(per.v)}} = ${qTex(per.r)}` },
  ])
  return {
    text: `Calculați: ${items(all.map((x) => `\\sqrt{${x.t}}`))}.`,
    solution: lines(
      'Scriem fiecare număr ca fracție (întregii introduși în fracție, perioada transformată în fracție ordinară), apoi extragem radicalul:',
      ...all.map((x, i) => `${L[i]}) $${x.step}$`),
    ),
    verify: () => qEq(qMul(per.r, per.r), per.v) && mixed.every((m) => Math.floor((m.p * m.p) / (m.d * m.d)) >= 1),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 14, ex. 3 a), c); ex. 4 a), b) */
export function rootQuotient(rng: Rng): Made {
  for (;;) {
    const r = int(rng, 2, 12), t = nonZero(rng, -9, 9), s = pick(rng, [1, -1]), c = pick(rng, [1, 1, 2, 3]), p = int(rng, 1, 15)
    const b = c * p - t * s * r
    if (b < 1 || b > 20 || b === p) continue
    const e = rng() < 0.5 ? nonZero(rng, -6, 6) : 0
    const cTex = c > 1 ? `${c} \\cdot ` : ''
    return {
      text: `Calculați: $\\left(${cTex}\\sqrt{${p * p}} - \\sqrt{${b * b}}\\right) : \\left(${s < 0 ? '-' : '+'}\\sqrt{${r * r}}\\right)${plus(e)}$.`,
      solution: lines(
        `Numerele de sub radicali sunt pătrate perfecte: $\\sqrt{${p * p}} = ${p}$, $\\sqrt{${b * b}} = ${b}$, $\\sqrt{${r * r}} = ${r}$.`,
        show(`(${cTex}${p} - ${b}) : ${par(s * r)}${plus(e)} = ${c * p - b} : ${par(s * r)}${plus(e)} = ${e ? `${t}${plus(e)} = ` : ''}${t + e}`),
      ),
      verify: () => (c * Math.sqrt(p * p) - Math.sqrt(b * b)) / (s * Math.sqrt(r * r)) + e === t + e,
    }
  }
}

/** p. 14, ex. 3 d), e) */
export function rootPowers(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 2, 6), b = int(rng, 2, 12)
    const [p, r] = shuffle(rng, [2, 3, 5]).slice(0, 2)
    const i = int(rng, 1, 3), j = int(rng, 1, 2), v = p ** i * r ** j
    if (v > 200) continue
    const [s1, s2] = [pick(rng, [1, -1]), pick(rng, [1, -1])]
    const total = a * a + s1 * b + s2 * v
    return {
      text: `Calculați: $\\sqrt{(-${a})^4} ${sgn(s1)} \\sqrt{${b}^2} ${sgn(s2)} \\sqrt{${p}^{${2 * i}} \\cdot ${r}^{${2 * j}}}$.`,
      solution: lines(
        'Folosim $\\sqrt{x^2} = |x|$; fiecare putere pară se scrie ca pătratul unei puteri cu exponentul pe jumătate:',
        show(`\\sqrt{(-${a})^4} = \\sqrt{\\left(${a * a}\\right)^2} = ${a * a}, \\quad \\sqrt{${b}^2} = ${b}, \\quad \\sqrt{${p}^{${2 * i}} \\cdot ${r}^{${2 * j}}} = ${powTex(p, i)} \\cdot ${powTex(r, j)} = ${v}`),
        show(`${a * a} ${sgn(s1)} ${b} ${sgn(s2)} ${v} = ${total}`),
      ),
      verify: () => Math.sqrt((-a) ** 4) + s1 * Math.sqrt(b ** 2) + s2 * Math.sqrt(p ** (2 * i) * r ** (2 * j)) === total,
    }
  }
}

/** p. 14, ex. 5 */
export function rootEquationZ(rng: Rng): Made {
  for (;;) {
    const v = int(rng, 0, 2), x = nonZero(rng, -9, 9), a = int(rng, 2, 6), p = int(rng, 1, 12)
    if (v === 0) {
      const b = a * x + p
      if (b < 1 || b > 20) continue
      return {
        text: `Rezolvați în $\\mathbb{Z}$: $${a}x + \\sqrt{${p * p}} = \\sqrt{${b * b}}$.`,
        solution: lines(show(`${a}x + ${p} = ${b} \\Rightarrow ${a}x = ${b - p} \\Rightarrow x = ${x}`), `Cum $${x} \\in \\mathbb{Z}$, soluția este $x = ${x}$.`),
        verify: () => a * x + Math.sqrt(p * p) === Math.sqrt(b * b),
      }
    }
    if (v === 1) {
      const m = int(rng, 1, 9), b = p - a * x + m
      if (b < 1 || b > 20) continue
      return {
        text: `Rezolvați în $\\mathbb{Z}$: $\\sqrt{${p * p}} - ${a}x = \\sqrt{${b * b}} - ${m}$.`,
        solution: lines(show(`${p} - ${a}x = ${b} - ${m} \\Rightarrow ${p} - ${a}x = ${b - m} \\Rightarrow ${a}x = ${p - b + m} \\Rightarrow x = ${x}`), `Cum $${x} \\in \\mathbb{Z}$, soluția este $x = ${x}$.`),
        verify: () => Math.sqrt(p * p) - a * x === Math.sqrt(b * b) - m,
      }
    }
    const w = int(rng, 1, 5), k = int(rng, 2, 5), b = k * w, y = -w - p
    if (b > 20) continue
    return {
      text: `Rezolvați în $\\mathbb{Z}$: $${k}\\left(x + \\sqrt{${p * p}}\\right) = -\\sqrt{${b * b}}$.`,
      solution: lines(show(`${k}(x + ${p}) = -${b} \\Rightarrow x + ${p} = -${w} \\Rightarrow x = ${y}`), `Cum $${y} \\in \\mathbb{Z}$, soluția este $x = ${y}$.`),
      verify: () => k * (y + Math.sqrt(p * p)) === -Math.sqrt(b * b),
    }
  }
}

/** p. 14, ex. 6 a)–c) */
export function rootProportion(rng: Rng): Made {
  for (;;) {
    const p = int(rng, 1, 20), r = int(rng, 2, 12), m = int(rng, 1, 9)
    if (rng() < 0.5) {
      const d = int(rng, 2, 12)
      if (d === p || (p * r) % d !== 0) continue
      const x = (p * r) / d - m
      return {
        text: `Rezolvați în $\\mathbb{Z}$: $\\frac{\\sqrt{${p * p}}}{\\sqrt{${d * d}}} = \\frac{${m} + x}{\\sqrt{${r * r}}}$.`,
        solution: lines(
          show(`\\frac{${p}}{${d}} = \\frac{${m} + x}{${r}} \\Rightarrow ${m} + x = \\frac{${p} \\cdot ${r}}{${d}} = ${(p * r) / d} \\Rightarrow x = ${x}`),
          `Cum $${x} \\in \\mathbb{Z}$, soluția este $x = ${x}$.`,
        ),
        verify: () => Math.abs(Math.sqrt(p * p) / Math.sqrt(d * d) - (m + x) / Math.sqrt(r * r)) < 1e-12,
      }
    }
    const t = nonZero(rng, -12, 12)
    if ((p * r) % t !== 0 || (p * r) / t === 0) continue
    const x = (p * r) / t - m
    return {
      text: `Rezolvați în $\\mathbb{Z}$: $\\frac{\\sqrt{${p * p}}}{x + ${m}} = \\frac{${t}}{\\sqrt{${r * r}}}$.`,
      solution: lines(
        show(`\\frac{${p}}{x + ${m}} = \\frac{${t}}{${r}} \\Rightarrow ${t}(x + ${m}) = ${p} \\cdot ${r} \\Rightarrow x + ${m} = ${(p * r) / t} \\Rightarrow x = ${x}`),
        `Cum $${x} \\in \\mathbb{Z}$ și $x + ${m} \\ne 0$, soluția este $x = ${x}$.`,
      ),
      verify: () => x + m !== 0 && Math.abs(Math.sqrt(p * p) / (x + m) - t / Math.sqrt(r * r)) < 1e-12,
    }
  }
}

/** p. 14, ex. 7 a); p. 15, ex. 8 */
export function rootFractions(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 2, 6), b = int(rng, 2, 9), c = int(rng, 2, 9), d = int(rng, 2, 10), e = int(rng, 2, 9), f = int(rng, 2, 7)
    if (c === a || gcd(e, f) !== 1) continue
    const s = qAdd(q(1, a), q(b, c)), res = qDiv(qMul(s, q(-d)), q(e, f))
    if (res[1] > 30 || Math.abs(res[0]) > 200 || res[1] === 1) continue
    return {
      text: `Calculați: $\\left(\\frac{1}{${a}} + \\frac{\\sqrt{${b * b}}}{${c}}\\right) \\cdot \\left(-\\sqrt{${d * d}}\\right) : \\frac{\\sqrt{${e * e}}}{${f}}$.`,
      solution: lines(
        `Extragem radicalii: $\\sqrt{${b * b}} = ${b}$, $\\sqrt{${d * d}} = ${d}$, $\\sqrt{${e * e}} = ${e}$.`,
        show(`\\left(\\frac{1}{${a}} + \\frac{${b}}{${c}}\\right) \\cdot (-${d}) : \\frac{${e}}{${f}} = ${qTex(s)} \\cdot (-${d}) \\cdot \\frac{${f}}{${e}} = ${qTex(res)}`),
      ),
      verify: () => Math.abs((1 / a + Math.sqrt(b * b) / c) * -Math.sqrt(d * d) / (Math.sqrt(e * e) / f) - res[0] / res[1]) < 1e-9,
    }
  }
}

/** p. 15, ex. 10 a) */
export function rootRatioProportion(rng: Rng): Made {
  const a = pick(rng, [2, 3, 5, 6, 7]), s = int(rng, 2, 5), r = int(rng, 2, 12), m = nonZero(rng, -9, 9)
  const x = s * r - m
  return {
    text: `Aflați $x$ din proporția $\\frac{\\sqrt{${a * s * s}}}{\\sqrt{${a}}} = \\frac{x${plus(m)}}{\\sqrt{${r * r}}}$.`,
    solution: lines(
      'Câtul a doi radicali este radicalul câtului:',
      show(`\\frac{\\sqrt{${a * s * s}}}{\\sqrt{${a}}} = \\sqrt{${a * s * s} : ${a}} = \\sqrt{${s * s}} = ${s}, \\qquad \\sqrt{${r * r}} = ${r}`),
      show(`${s} = \\frac{x${plus(m)}}{${r}} \\Rightarrow x${plus(m)} = ${s * r} \\Rightarrow x = ${x}`),
    ),
    verify: () => Math.abs(Math.sqrt(a * s * s) / Math.sqrt(a) - (x + m) / Math.sqrt(r * r)) < 1e-12,
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 15, ex. 11 a) */
export function nestedRoot(rng: Rng): Made {
  for (;;) {
    const t = int(rng, 2, 15), m = int(rng, 2, 9), k = int(rng, 2, 5), n = k * (t * t + m * m)
    if (n > 999) continue
    return {
      text: `Calculați: $\\sqrt{\\sqrt{${n * n}} : ${k} - (-${m})^2}$.`,
      solution: lines(
        `Începem cu radicalul din interior: $${n * n} = ${n}^2$, deci $\\sqrt{${n * n}} = ${n}$.`,
        show(`\\sqrt{${n} : ${k} - ${m * m}} = \\sqrt{${t * t + m * m} - ${m * m}} = \\sqrt{${t * t}} = ${t}`),
      ),
      verify: () => Math.sqrt(Math.sqrt(n * n) / k - (-m) ** 2) === t,
    }
  }
}

const TRIPLES = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [7, 24, 25], [9, 12, 15], [12, 16, 20]]
/** p. 15, ex. 12 */
export function perfectSquares(rng: Rng): Made {
  const b = pick(rng, [4, 9, 16, 25, 36, 49]), rb = isqrt(b), e = int(rng, 3, 2031)
  const n = int(rng, 8, 60)
  const [x, y, h] = TRIPLES[int(rng, 0, TRIPLES.length - 1)]
  const [p, r] = rng() < 0.5 ? [x, y] : [y, x]
  const a = int(rng, 2, 19)
  return {
    text: `Arătați că următoarele numere sunt pătrate perfecte: ${items([`${b}^{${e}}`, `1 + 3 + 5 + \\ldots + ${2 * n - 1}`, `${a}^4 \\cdot \\left(${p}^2 + ${r}^2\\right)`])}.`,
    solution: lines(
      `a) $${b}^{${e}} = \\left(${rb}^2\\right)^{${e}} = ${rb}^{${2 * e}} = \\left(${rb}^{${e}}\\right)^2$`,
      `b) Sunt numerele impare de la 1 la ${2 * n - 1}, adică $\\frac{${2 * n - 1} + 1}{2} = ${n}$ termeni. Grupând primul cu ultimul, al doilea cu penultimul ș.a.m.d.:`,
      show(`1 + 3 + \\ldots + ${2 * n - 1} = \\frac{(1 + ${2 * n - 1}) \\cdot ${n}}{2} = ${n * n} = ${n}^2`),
      `c) $${p}^2 + ${r}^2 = ${p * p} + ${r * r} = ${h * h} = ${h}^2$, deci $${a}^4 \\cdot ${h}^2 = \\left(${a}^2 \\cdot ${h}\\right)^2 = ${a * a * h}^2$.`,
    ),
    verify: () => p * p + r * r === h * h && (n * (1 + 2 * n - 1)) / 2 === n * n && isSquare(b),
  }
}

/** p. 15, 2.2 ex. 3 a) */
export function mixedRoots(rng: Rng): Made {
  for (;;) {
    const d = int(rng, 2, 7), p = int(rng, 1, 12), w = int(rng, 1, 3)
    if (gcd(p, d) !== 1 || p === d) continue
    const den = int(rng, 2, 9), num = int(rng, 1, den - 1), whole = int(rng, 1, 2)
    if (gcd(num, den) !== 1) continue
    const u = int(rng, 1, 8), v = int(rng, 2, 9), z = pick(rng, [2, 3])
    if (gcd(u, v) !== 1) continue
    const A = qSub(q(p, d), q(w)), mix = q(whole * den + num, den), B = qMul(A, mix), C = qSub(B, q(u, v)), R = qMul(C, q(z * z))
    if (A[0] === 0 || R[1] > 36 || Math.abs(R[0]) > 300) continue
    const mixTex = `${whole}\\frac{${num}}{${den}}`
    return {
      text: `Calculați: $\\left[\\left(\\sqrt{\\frac{${p * p}}{${d * d}}} - ${w}\\right) \\cdot ${mixTex} + \\left(-\\frac{${u}}{${v}}\\right)\\right] : \\left(-\\frac{1}{${z}}\\right)^2$.`,
      solution: lines(
        show(`\\sqrt{\\frac{${p * p}}{${d * d}}} = \\frac{${p}}{${d}}, \\qquad \\frac{${p}}{${d}} - ${w} = ${qTex(A)}`),
        show(`${qPar(A)} \\cdot \\frac{${whole * den + num}}{${den}} = ${qTex(B)}, \\qquad ${qTex(B)} - \\frac{${u}}{${v}} = ${qTex(C)}`),
        show(`\\left(-\\frac{1}{${z}}\\right)^2 = \\frac{1}{${z * z}}, \\qquad ${qPar(C)} : \\frac{1}{${z * z}} = ${qPar(C)} \\cdot ${z * z} = ${qTex(R)}`),
      ),
      verify: () => ratSq(q(p * p, d * d)) && Math.abs(((p / d - w) * (whole + num / den) - u / v) / (1 / (z * z)) - R[0] / R[1]) < 1e-9,
    }
  }
}

// ───────────────────────────── 2.2, p. 16 ─────────────────────────────

/** a finite decimal as the book writes it, otherwise the fraction */
const finite = (a: Q) => {
  let d = a[1]
  while (d % 2 === 0) d /= 2
  while (d % 5 === 0) d /= 5
  return d === 1
}
const nice = (a: Q) => (finite(a) ? qDec(a) : qTex(a))
/** tenths that are not whole numbers */
const tenths = (rng: Rng, lo: number, hi: number) => {
  for (;;) {
    const m = int(rng, lo, hi)
    if (m % 10 !== 0) return m
  }
}

/** p. 16, ex. 4 a) */
export function ratEquationQ(rng: Rng): Made {
  for (;;) {
    const d = int(rng, 2, 9), p = int(rng, 1, 2 * d), a = int(rng, 2, 6), b = int(rng, 2, 3), c = nonZero(rng, -20, 20)
    if (gcd(p, d) !== 1) continue
    const k = qSub(q(p, d), q(1, a * b))
    if (k[0] === 0) continue
    const x = qDiv(q(c), k)
    if (x[1] > 20) continue
    return {
      text: `Rezolvați în $\\mathbb{Q}$: $x\\sqrt{\\frac{${p * p}}{${d * d}}} - x\\sqrt{\\frac{1}{(-${a})^2 \\cdot ${b * b}}} = ${c}$.`,
      solution: lines(
        show(`\\sqrt{\\frac{${p * p}}{${d * d}}} = \\frac{${p}}{${d}}, \\qquad \\sqrt{\\frac{1}{${a * a} \\cdot ${b * b}}} = \\sqrt{\\frac{1}{${a * a * b * b}}} = \\frac{1}{${a * b}}`),
        show(`x\\left(\\frac{${p}}{${d}} - \\frac{1}{${a * b}}\\right) = ${c} \\Rightarrow ${qTex(k)} \\cdot x = ${c} \\Rightarrow x = ${c} : ${qPar(k)} = ${qTex(x)}`),
      ),
      verify: () => Math.abs(qVal(x) * (Math.sqrt((p * p) / (d * d)) - Math.sqrt(1 / ((-a) ** 2 * b * b))) - c) < 1e-9,
    }
  }
}

/** p. 16, ex. 6 */
export function decimalProportion(rng: Rng): Made {
  const m1 = tenths(rng, 2, 19), m2 = tenths(rng, 2, 19), u = pick(rng, [1, 2, 3, 4, 5, 6])
  const [d1, d2] = [q(m1, 10), q(m2, 10)]
  const x = qDiv(qMul(d1, d2), q(u))
  const [s1, s2] = [qDec(qMul(d1, d1)), qDec(qMul(d2, d2))]
  const first = rng() < 0.5
  return {
    text: first
      ? `Rezolvați în $\\mathbb{Q}$: $\\frac{${u}}{\\sqrt{${s1}}} = \\frac{\\sqrt{${s2}}}{x}$.`
      : `Rezolvați în $\\mathbb{Q}$: $\\frac{x}{\\sqrt{${s1}}} = \\frac{\\sqrt{${s2}}}{${u}}$.`,
    solution: lines(
      show(`\\sqrt{${s1}} = ${qDec(d1)}, \\qquad \\sqrt{${s2}} = ${qDec(d2)}`),
      first
        ? show(`\\frac{${u}}{${qDec(d1)}} = \\frac{${qDec(d2)}}{x} \\Rightarrow ${u} \\cdot x = ${qDec(d1)} \\cdot ${qDec(d2)} = ${qDec(qMul(d1, d2))} \\Rightarrow x = ${nice(x)}`)
        : show(`\\frac{x}{${qDec(d1)}} = \\frac{${qDec(d2)}}{${u}} \\Rightarrow ${u} \\cdot x = ${qDec(d1)} \\cdot ${qDec(d2)} = ${qDec(qMul(d1, d2))} \\Rightarrow x = ${nice(x)}`),
    ),
    verify: () => Math.abs(u * qVal(x) - Math.sqrt(qVal(qMul(d1, d1))) * Math.sqrt(qVal(qMul(d2, d2)))) < 1e-9,
  }
}

const INV = [q(1, 5), q(2, 5), q(1, 2), q(4, 5), q(8, 5), q(5, 2), q(5, 4), q(1, 4), q(6, 5)]
/** p. 16, ex. 5 a) */
export function decimalRootExpr(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 1, 12), b = int(rng, 1, 12), c = pick(rng, INV), [s1, s2] = [pick(rng, [1, -1]), pick(rng, [1, -1])]
    if (a === b) continue
    const inv = q(c[1], c[0]), res = qAdd(q(a + s1 * b), qMul(q(s2), inv))
    return {
      text: `Calculați: $\\sqrt{${a * a}} ${sgn(s1)} \\sqrt{${b * b}} ${sgn(s2)} \\frac{1}{\\sqrt{${qDec(qMul(c, c))}}}$.`,
      solution: lines(
        show(`\\sqrt{${qDec(qMul(c, c))}} = ${qDec(c)}, \\qquad \\frac{1}{${qDec(c)}} = \\frac{1}{${qTex(c)}} = ${nice(inv)}`),
        show(`${a} ${sgn(s1)} ${b} ${sgn(s2)} ${nice(inv)} = ${nice(res)}`),
      ),
      verify: () => Math.abs(a + s1 * b + s2 / Math.sqrt(qVal(qMul(c, c))) - qVal(res)) < 1e-9,
    }
  }
}

/** p. 16, ex. 10 c) */
export function decimalQuotient(rng: Rng): Made {
  const r = int(rng, 1, 5), c = tenths(rng, 2, 15), bb = tenths(rng, 1, 15)
  const C = q(c, 10), b = q(bb, 10), b2 = qMul(b, b), A = qMul(q(2), qAdd(qMul(q(r), C), b2))
  return {
    text: `Calculați: $\\left(\\frac{\\sqrt{${qDec(qMul(A, A))}}}{2} - ${qDec(b)}^2\\right) : \\sqrt{${qDec(qMul(C, C))}}$.`,
    solution: lines(
      show(`\\sqrt{${qDec(qMul(A, A))}} = ${qDec(A)}, \\qquad ${qDec(b)}^2 = ${qDec(b2)}, \\qquad \\sqrt{${qDec(qMul(C, C))}} = ${qDec(C)}`),
      show(`\\left(\\frac{${qDec(A)}}{2} - ${qDec(b2)}\\right) : ${qDec(C)} = (${qDec(qDiv(A, q(2)))} - ${qDec(b2)}) : ${qDec(C)} = ${qDec(qMul(q(r), C))} : ${qDec(C)} = ${r}`),
    ),
    verify: () => Math.abs((Math.sqrt(qVal(qMul(A, A))) / 2 - qVal(b2)) / Math.sqrt(qVal(qMul(C, C))) - r) < 1e-9,
  }
}

/** p. 17, ex. 11 e) */
export function nestedDecimalSum(rng: Rng): Made {
  for (;;) {
    const tt = tenths(rng, 2, 15), k = int(rng, 2, 9), S = k * tt * tt, aa = int(rng, 1, S - 1), bb = S - aa
    if (aa === bb || aa % 10 === 0 || bb % 10 === 0) continue
    const [a, b, t] = [q(aa, 100), q(bb, 100), q(tt, 10)]
    return {
      text: `Calculați: $\\sqrt{\\left(\\sqrt{${qDec(qMul(a, a))}} + \\sqrt{${qDec(qMul(b, b))}}\\right) : ${k}}$.`,
      solution: lines(
        show(`\\sqrt{${qDec(qMul(a, a))}} = ${qDec(a)}, \\qquad \\sqrt{${qDec(qMul(b, b))}} = ${qDec(b)}`),
        show(`\\sqrt{(${qDec(a)} + ${qDec(b)}) : ${k}} = \\sqrt{${qDec(q(S, 100))} : ${k}} = \\sqrt{${qDec(qMul(t, t))}} = ${qDec(t)}`),
      ),
      verify: () => Math.abs(Math.sqrt((Math.sqrt(qVal(qMul(a, a))) + Math.sqrt(qVal(qMul(b, b)))) / k) - qVal(t)) < 1e-9,
    }
  }
}

// ───────────────────────────── 2.3 irrational numbers, pp. 17–19 ─────────────────────────────

const NS = '\\mathbb{N}', ZS = '\\mathbb{Z}', QS = '\\mathbb{Q}', RS = '\\mathbb{R}'
const setTex = (xs: string[]) => (xs.length ? `\\{${xs.join('; ')}\\}` : '\\varnothing')
const NONSQ = [2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 15, 17, 18, 19, 20, 24, 27, 28, 32, 45, 48, 50]

/** p. 17, ex. 1 */
export function oppositeInverse(rng: Rng): Made {
  const n = nonZero(rng, -12, 12)
  let f: Q
  do f = q(nonZero(rng, -9, 9), int(rng, 2, 9))
  while (f[1] === 1)
  const k = pick(rng, NONSQ.filter((x) => x < 20))
  let per: Q
  do per = q(nonZero(rng, -60, 60), pick(rng, [3, 9, 6, 90]))
  while (finite(per))
  let dv: Q
  do dv = q(nonZero(rng, -99, 99), 10)
  while (dv[1] === 1)
  const its: { t: string; opp: string; inv: string }[] = [
    { t: String(n), opp: String(-n), inv: qTex(q(1, n)) },
    { t: qTex(f), opp: qTex(q(-f[0], f[1])), inv: qTex(q(f[1], f[0])) },
    { t: `\\sqrt{${k}}`, opp: `-\\sqrt{${k}}`, inv: `\\frac{1}{\\sqrt{${k}}}` },
    { t: qDec(per), opp: qDec(q(-per[0], per[1])), inv: `${qTex(q(per[1], per[0]))}, \\text{ deoarece } ${qDec(per)} = ${qTex(per)}` },
    { t: qDec(dv), opp: qDec(q(-dv[0], dv[1])), inv: `${qTex(q(dv[1], dv[0]))}, \\text{ deoarece } ${qDec(dv)} = ${qTex(dv)}` },
  ]
  return {
    text: `Scrieți opusul și inversul fiecărui număr: ${items(its.map((x) => x.t))}.`,
    solution: lines(
      'Opusul lui $a$ este $-a$, iar inversul lui $a \\ne 0$ este $\\frac{1}{a}$; numerele zecimale le scriem întâi ca fracții.',
      ...its.map((x, i) => `${L[i]}) opusul: $${x.opp}$; inversul: $${x.inv}$`),
    ),
    verify: () => per[1] !== 1 && f[1] !== 1 && n !== 0,
  }
}

interface El { t: string; v: Q | null; how: string }
/** one element of a set, of a given kind: natural, negative integer, rational non-integer, irrational */
function element(rng: Rng, kind: 'N' | 'Z' | 'Q' | 'I'): El {
  const a = int(rng, 2, 9), d = int(rng, 2, 5)
  switch (kind) {
    case 'N':
      return pick(rng, [
        { t: `\\frac{${a * d}}{${d}}`, v: q(a), how: `\\frac{${a * d}}{${d}} = ${a}` },
        { t: `\\sqrt{${a * a}}`, v: q(a), how: `\\sqrt{${a * a}} = ${a}` },
        { t: `(-${d})^2`, v: q(d * d), how: `(-${d})^2 = ${d * d}` },
        { t: `\\frac{0}{${a}}`, v: q(0), how: `\\frac{0}{${a}} = 0` },
        { t: `(0{,}1)^{-2}`, v: q(100), how: `(0{,}1)^{-2} = 10^2 = 100` },
        { t: `0{,}${d * 2 === 10 ? 5 : 2}^{-1}`, v: q(d * 2 === 10 ? 2 : 5), how: `0{,}${d * 2 === 10 ? 5 : 2}^{-1} = ${d * 2 === 10 ? '\\frac{10}{5} = 2' : '\\frac{10}{2} = 5'}` },
      ])
    case 'Z':
      return pick(rng, [
        { t: `\\frac{-${a * d}}{${d}}`, v: q(-a), how: `\\frac{-${a * d}}{${d}} = -${a}` },
        { t: `-\\sqrt{${a * a}}`, v: q(-a), how: `-\\sqrt{${a * a}} = -${a}` },
        { t: `(-${d})^3`, v: q(-(d ** 3)), how: `(-${d})^3 = -${d ** 3}` },
        { t: String(-a), v: q(-a), how: '' },
      ])
    case 'Q': {
      const w = int(rng, 1, 5), dd = int(rng, 2, 5), p = int(rng, dd + 1, 3 * dd)
      if (p % dd === 0) return element(rng, 'Q')
      const whole = Math.floor((p * p) / (dd * dd)), rest = p * p - whole * dd * dd
      return pick(rng, [
        { t: qDec(q(nonZero(rng, -59, 59), 10)), v: null, how: '' },
        { t: `-\\frac{${a}}{${a + d}}`, v: q(-a, a + d), how: '' },
        { t: `${w}\\frac{1}{${d + 1}}`, v: q(w * (d + 1) + 1, d + 1), how: '' },
        { t: `\\sqrt{0{,}(${pick(rng, [1, 4])})}`, v: null, how: '' },
        { t: `\\sqrt{${whole}\\frac{${rest}}{${dd * dd}}}`, v: q(p, dd), how: `\\sqrt{${whole}\\frac{${rest}}{${dd * dd}}} = \\sqrt{\\frac{${p * p}}{${dd * dd}}} = ${qTex(q(p, dd))}` },
        { t: `(-${d})^{-2}`, v: q(1, d * d), how: `(-${d})^{-2} = \\frac{1}{${d * d}}` },
      ].map((e) => {
        if (e.v) return e
        if (e.t.startsWith('\\sqrt{0{,}(')) {
          const k = Number(e.t[11])
          return { ...e, v: q(isqrt(k), 3), how: `${e.t} = \\sqrt{\\frac{${k}}{9}} = ${qTex(q(isqrt(k), 3))}` }
        }
        const v = q(Math.round(Number(e.t.replace('{,}', '.')) * 10), 10)
        return v[1] === 1 ? { ...e, t: qDec(q(v[0] * 10 + 3, 10)), v: q(v[0] * 10 + 3, 10) } : { ...e, v }
      }))
    }
    default:
      return pick(rng, [
        { t: '\\pi', v: null, how: '' },
        { t: `\\sqrt{${pick(rng, NONSQ)}}`, v: null, how: '' },
        { t: `-\\sqrt{${pick(rng, NONSQ)}}`, v: null, how: '' },
        { t: `${a}\\sqrt{${pick(rng, [2, 3, 5])}}`, v: null, how: '' },
      ])
  }
}
const isNat = (v: Q | null) => !!v && v[1] === 1 && v[0] >= 0
const isInt = (v: Q | null) => !!v && v[1] === 1
const elValue = (e: El) => (e.v ? qTex(e.v) : e.t)

/** p. 17, ex. 2; p. 18, ex. 10–13 */
function setsOfNumbers(rng: Rng, hard: boolean): Made {
  for (;;) {
    const kinds = shuffle<'N' | 'Z' | 'Q' | 'I'>(rng, ['N', 'N', 'Z', 'Q', 'Q', 'I', ...(hard ? (['I', 'Z'] as const) : (['N'] as const))])
    const els = kinds.map((k) => element(rng, k))
    const keys = els.map((e) => (e.v ? qTex(e.v) : e.t))
    if (new Set(keys).size < els.length || new Set(els.map((e) => e.t)).size < els.length) continue
    const parts: [string, (e: El) => boolean][] = hard
      ? [[`A \\cap ${NS}`, (e) => isNat(e.v)], [`A \\cap (${ZS} \\setminus ${NS})`, (e) => isInt(e.v) && !isNat(e.v)], [`A \\cap (${QS} \\setminus ${ZS})`, (e) => !!e.v && !isInt(e.v)], [`A \\cap (${RS} \\setminus ${QS})`, (e) => !e.v]]
      : [[`A \\cap ${NS}`, (e) => isNat(e.v)], [`A \\cap ${ZS}`, (e) => isInt(e.v)], [`A \\cap ${QS}`, (e) => !!e.v]]
    const hows = els.filter((e) => e.how).map((e) => e.how)
    return {
      text: `Fie $A = \\left\\{${els.map((e) => e.t).join('; ')}\\right\\}$. Calculați: ${items(parts.map(([t]) => t))}.`,
      solution: lines(
        hows.length ? 'Simplificăm elementele care se pot scrie mai simplu:' : '',
        ...hows.map((h) => show(h)),
        `Numerele de forma $\\sqrt{n}$, cu $n$ natural care nu este pătrat perfect, și $\\pi$ sunt iraționale.`,
        ...parts.map(([t, f], i) => `${L[i]}) $${t} = ${setTex(els.filter(f).map(elValue))}$`),
      ),
      verify: () => els.every((e) => !e.v || Number.isFinite(qVal(e.v))) && els.some((e) => !e.v),
    }
  }
}
export const setsEasy: Form = (rng) => setsOfNumbers(rng, false)
export const setsHard: Form = (rng) => setsOfNumbers(rng, true)

/** decimal to fraction, with the rule for the periodic ones */
function toFraction(a: Q): string {
  const s = qDec(a)
  const m = /^(-?)(\d+)\{,\}(\d*)(?:\((\d+)\))?$/.exec(s)!
  const [, neg, w, A, P] = m
  if (!P) return `${s} = ${neg}\\frac{${Number(w + A)}}{${10 ** A.length}} = ${qTex(a)}`
  const num = Number(A + P) - Number(A || '0'), den = Number('9'.repeat(P.length) + '0'.repeat(A.length))
  return `${s} = ${neg}${w}\\frac{${A + P}${A ? ` - ${A}` : ''}}{${den}}${A ? ` = ${neg}${w}\\frac{${num}}{${den}}` : ''} = ${qTex(a)}`
}
/** p. 18, ex. 4–5 */
export function decimalsFractions(rng: Rng): Made {
  const fr: Q[] = [], de: Q[] = []
  while (fr.length < 3) {
    const d = pick(rng, [3, 6, 7, 9, 11, 12, 15, 18, 22, 8, 20, 25, 30, 33, 37, 45]), n = int(rng, 1, 3 * d)
    const v = q(n, d)
    if (v[1] === 1 || fr.some((x) => qEq(x, v))) continue
    fr.push(v)
  }
  while (de.length < 3) {
    const d = pick(rng, [4, 5, 20, 25, 9, 90, 99, 900, 990, 11, 3, 6]), n = int(rng, 1, 3 * d)
    const v = q(n, d)
    if (v[1] === 1 || de.some((x) => qEq(x, v)) || fr.some((x) => qEq(x, v))) continue
    de.push(v)
  }
  return {
    text: `a) Transformați în fracții zecimale sau periodice: ${fr.map((v) => `$${qTex(v)}$`).join('; ')}.\nb) Transformați în fracții ordinare ireductibile: ${de.map((v) => `$${qDec(v)}$`).join('; ')}.`,
    solution: lines(
      'a) Împărțim numărătorul la numitor:',
      show(fr.map((v) => `${qTex(v)} = ${qDec(v)}`).join(', \\quad ')),
      'b) La o fracție periodică, numărătorul este numărul de după virgulă minus partea neperiodică, iar numitorul are câte un 9 pentru fiecare cifră a perioadei, urmat de câte un 0 pentru fiecare cifră a părții neperiodice:',
      ...de.map((v) => show(toFraction(v))),
    ),
    verify: () => de.every((v) => toFraction(v).endsWith(qTex(v))),
  }
}

/** p. 18, ex. 8 */
export function rootTruth(rng: Rng): Made {
  const out: { t: string; set: string; truth: boolean; why: string }[] = []
  while (out.length < 6) {
    const kind = int(rng, 0, 5)
    let x: Q, t: string
    if (kind === 0) { const n = int(rng, 2, 20); x = q(rng() < 0.5 ? n * n : pick(rng, NONSQ)); t = String(x[0]) }
    else if (kind === 1) { const m = tenths(rng, 2, 40); x = rng() < 0.5 ? q(m * m, 100) : q(m, 10); t = qDec(x) }
    else if (kind === 2) { const d = int(rng, 2, 6), p = int(rng, 1, 3 * d); x = rng() < 0.5 ? q(p * p, d * d) : q(p, d * d); t = qTex(x) }
    else if (kind === 3) { const d = int(rng, 2, 5), p = int(rng, d + 1, 3 * d); const sq = rng() < 0.6 ? p * p : p * p + 1; const w = Math.floor(sq / (d * d)), r = sq - w * d * d; if (r === 0) continue; x = q(sq, d * d); t = `${w}\\frac{${r}}{${d * d}}` }
    else if (kind === 4) { const k = pick(rng, [1, 4, 2, 5]); x = q(k, 9); t = `0{,}(${k})` }
    else { const c = int(rng, 2, 5), k = pick(rng, [2, 3, 5, 6]); x = q(-1); t = `-${c}\\sqrt{${k}}` }
    const rational = x[0] >= 0 && ratSq(x)
    const root: Q | null = rational ? q(isqrt(x[0]), isqrt(x[1])) : null
    const set = pick(rng, kind === 5 ? [`${RS} \\setminus ${QS}`, QS] : [QS, `${RS} \\setminus ${QS}`, NS])
    const lhs = kind === 5 ? t : `\\sqrt{${t}}`
    if (out.some((o) => o.t === lhs)) continue
    const truth = set === NS ? isNat(root) : set === QS ? !!root : !root
    const why = root ? `$${lhs} = \\sqrt{${qTex(x)}} = ${qTex(root)}$` : kind === 5 ? `$\\sqrt{${t.slice(t.indexOf('{') + 1, -1)}}$ este irațional, deci și $${t}$` : `$${qTex(x)}$ nu este pătratul unui număr rațional, deci $${lhs}$ este irațional`
    out.push({ t: lhs, set, truth, why })
  }
  return {
    text: `Determinați valoarea de adevăr a propozițiilor: ${items(out.map((o) => `${o.t} \\in ${o.set}`))}.`,
    solution: lines(...out.map((o, i) => `${L[i]}) ${o.why}; propoziția este **${o.truth ? 'adevărată' : 'falsă'}**.`)),
    verify: () => out.every((o) => typeof o.truth === 'boolean'),
  }
}

/** p. 18, ex. 9 */
export function primeOrComposite(rng: Rng): Made {
  const a = int(rng, 15, 99), b = int(rng, 2, a - 2)
  return {
    text: `Numărul $${a}^2 - ${b}^2$ este prim sau compus?`,
    solution: lines(
      'Folosim $a^2 - b^2 = (a - b)(a + b)$:',
      show(`${a}^2 - ${b}^2 = (${a} - ${b})(${a} + ${b}) = ${a - b} \\cdot ${a + b}`),
      `Ambii factori sunt mai mari decât 1, deci numărul este **compus**.`,
    ),
    verify: () => a * a - b * b === (a - b) * (a + b) && a - b > 1,
  }
}

/** p. 18, ex. 14 */
export function rationalCoefficient(rng: Rng): Made {
  const m = int(rng, 1, 6), n = nonZero(rng, -9, 9), k = pick(rng, [2, 3, 5, 6, 7]), c = nonZero(rng, -9, 9)
  const a = q(n, m)
  const ma = m === 1 ? 'a' : `${m}a`
  return {
    text: `Aflați $a \\in ${QS}$ dacă $(${ma}${plus(-n)})\\sqrt{${k}}${plus(c)} \\in ${QS}$.`,
    solution: lines(
      `Dacă $${ma}${plus(-n)} \\ne 0$, atunci $(${ma}${plus(-n)})\\sqrt{${k}}$ este produsul dintre un număr rațional nenul și numărul irațional $\\sqrt{${k}}$, deci este irațional, iar adunat cu ${c} rămâne irațional.`,
      'Prin urmare coeficientul radicalului trebuie să fie 0:',
      show(`${ma}${plus(-n)} = 0 \\Rightarrow a = ${qTex(a)}`),
    ),
    verify: () => Math.abs(m * qVal(a) - n) < 1e-12,
  }
}

/** p. 18, ex. 15 */
export function rootExamples(rng: Rng): Made {
  for (;;) {
    const p = int(rng, 3, 12), r = int(rng, 1, p - 1)
    const all = Array.from({ length: 400 }, (_, k) => k)
    const yes = all.filter((k) => isSquare(p * k + r)).slice(0, 3), no = all.filter((k) => !isSquare(p * k + r)).slice(0, 3)
    if (yes.length < 3) continue
    return {
      text: `Fie numărul $x = \\sqrt{${p}k + ${r}}$, $k \\in ${NS}$.\na) Dați 3 exemple de $k \\in ${NS}$ astfel încât $x \\in ${NS}$.\nb) Dați 3 exemple de $k \\in ${NS}$ astfel încât $x \\in ${RS} \\setminus ${QS}$.`,
      solution: lines(
        `a) Căutăm $k$ pentru care $${p}k + ${r}$ este pătrat perfect:`,
        show(yes.map((k) => `k = ${k}: \\ \\sqrt{${p * k + r}} = ${isqrt(p * k + r)}`).join(', \\quad ')),
        `b) Pentru $${p}k + ${r}$ natural care nu este pătrat perfect, radicalul este irațional:`,
        show(no.map((k) => `k = ${k}: \\ x = \\sqrt{${p * k + r}}`).join(', \\quad ')),
        'Sunt și alte răspunsuri corecte.',
      ),
      verify: () => yes.every((k) => isSquare(p * k + r)) && no.every((k) => !isSquare(p * k + r)),
    }
  }
}

const SQM = [9, 12, 18, 20, 27, 32, 36, 45, 48, 50, 72, 75, 80, 96, 98, 108, 128, 147, 150, 180, 200]
/** p. 18, ex. 16–17 */
export function rootFractionN(rng: Rng): Made {
  const M = pick(rng, SQM), sg = pick(rng, [1, -1]), s = pick(rng, [0, 0, 1, -1, 2, -3]), abs = s === 0 && rng() < 0.3
  const ts = Array.from({ length: isqrt(M) }, (_, i) => i + 1).filter((t) => M % (t * t) === 0)
  const den = abs ? '|x|' : `x${plus(s)}`
  const xs = abs ? ts.flatMap((t) => [M / (t * t), -M / (t * t)]).sort((u, v) => u - v) : ts.map((t) => (sg * M) / (t * t) - s).sort((u, v) => u - v)
  const top = abs ? M : sg * M
  return {
    text: `Aflați $x \\in ${ZS}$ astfel încât $\\sqrt{\\frac{${top}}{${den}}} \\in ${NS}$.`,
    solution: lines(
      `Dacă $\\sqrt{\\frac{${top}}{${den}}} = t \\in ${NS}$, atunci $\\frac{${top}}{${den}} = t^2$, deci $t^2$ divide ${M}, iar $t \\ne 0$. Pătratele perfecte nenule care divid ${M} sunt ${ts.map((t) => `$${t * t}$`).join(', ')}.`,
      abs
        ? show(`|x| = \\frac{${M}}{t^2} \\in ${setTex(ts.map((t) => String(M / (t * t))))}`)
        : show(`${den} = \\frac{${top}}{t^2} \\in ${setTex(ts.map((t) => String((sg * M) / (t * t))))}`),
      show(`x \\in ${setTex(xs.map(String))}`),
    ),
    verify: () => xs.every((x) => { const v = top / (abs ? Math.abs(x) : x + s); return v > 0 && isSquare(v) }),
  }
}

/** p. 19, ex. 19 */
export function notSquares(rng: Rng): Made {
  const bad = [2, 3, 7, 8]
  const b = pick(rng, [5, 6]), cb = pick(rng, bad.map((d) => (d - b + 10) % 10).filter((c) => c > 0))
  const m = int(rng, 1, 5), c2 = pick(rng, bad)
  const f = int(rng, 5, 30), c3 = pick(rng, bad)
  let combo: number[]
  do combo = [pick(rng, [1, 5, 6]), pick(rng, [1, 5, 6]), pick(rng, [1, 5, 6])]
  while (!bad.includes(combo.reduce((x, y) => x + y, 0) % 10) || new Set(combo).size < 2)
  const ex = combo.map(() => int(rng, 2, 2030))
  const sum = combo.map((bs, i) => `${bs}^{${ex[i]}}`).join(' + ')
  return {
    text: `Arătați că următoarele numere nu sunt pătrate perfecte, oricare ar fi $n \\in ${NS}^*$: ${items([sum, `${b}^n + ${cb}`, `${10 * m}n + ${c2}`, `1 \\cdot 2 \\cdot 3 \\cdot \\ldots \\cdot ${f} + ${c3}`, 'n(n + 1)'])}.`,
    solution: lines(
      'Ultima cifră a unui pătrat perfect poate fi doar 0, 1, 4, 5, 6 sau 9. Notăm cu $u(x)$ ultima cifră a lui $x$.',
      `a) Orice putere a lui 1 se termină în 1, a lui 5 în 5, a lui 6 în 6, deci $u(${sum}) = u(${combo.join(' + ')}) =${combo.reduce((x, y) => x + y, 0) % 10}$.`,
      `b) $u(${b}^n) = ${b}$, deci $u(${b}^n + ${cb}) = ${(b + cb) % 10}$.`,
      `c) $${10 * m}n$ se termină în 0, deci $${10 * m}n + ${c2}$ se termină în ${c2}.`,
      `d) Produsul conține factorii 2 și 5, deci se termină în 0; numărul se termină în ${c3}.`,
      'e) $n^2 < n(n + 1) < n^2 + 2n + 1 = (n + 1)^2$, deci $n(n+1)$ este cuprins strict între două pătrate perfecte consecutive.',
      'În fiecare caz numărul nu poate fi pătrat perfect.',
    ),
    verify: () => bad.includes((b + cb) % 10) && bad.includes(c2) && bad.includes(c3) && f >= 5,
  }
}

/** p. 19, ex. 20 */
export function powerRootTruth(rng: Rng): Made {
  const e = int(rng, 10, 60), p = pick(rng, [2, 3, 5, 7, 8, 15]), f = int(rng, 15, 40), n = int(rng, 10, 60), m = int(rng, 5, 50), c = pick(rng, [2, 3, 7, 8])
  const its: { t: string; rational: boolean; why: string }[] = [
    { t: `\\sqrt{2^{${2 * e}} + 2^{${e + 1}} + 1}`, rational: true, why: `$2^{${2 * e}} + 2 \\cdot 2^{${e}} + 1 = \\left(2^{${e}} + 1\\right)^2$, deci radicalul este $2^{${e}} + 1$, rațional` },
    { t: `\\sqrt{${p}^{${2 * f}} + ${p}^{${2 * f + 1}}}`, rational: isSquare(p + 1), why: `$${p}^{${2 * f}}(1 + ${p}) = ${p}^{${2 * f}} \\cdot ${p + 1}$, deci radicalul este $${p}^{${f}}\\sqrt{${p + 1}}$, ${isSquare(p + 1) ? `adică $${p}^{${f}} \\cdot ${isqrt(p + 1)}$, rațional` : 'irațional'}` },
    { t: `\\sqrt{1 + 3 + 5 + \\ldots + ${2 * n - 1}}`, rational: true, why: `suma primelor ${de(n)} numere impare este $${n}^2$, deci radicalul este ${n}, rațional` },
    { t: `\\sqrt{1 \\cdot 2 \\cdot \\ldots \\cdot ${m} + ${c}}`, rational: false, why: `produsul se termină în 0, deci numărul de sub radical se termină în ${c} și nu este pătrat perfect; radicalul este irațional` },
  ]
  const claims = its.map(() => pick(rng, [QS, `${RS} \\setminus ${QS}`]))
  return {
    text: `Stabiliți valoarea de adevăr: ${items(its.map((x, i) => `${x.t} \\in ${claims[i]}`))}.`,
    solution: lines(...its.map((x, i) => `${L[i]}) ${x.why}; propoziția este **${x.rational === (claims[i] === QS) ? 'adevărată' : 'falsă'}**.`)),
    verify: () => isSquare(2 ** (2 * 10) + 2 ** 11 + 1) && its[1].rational === [3, 8, 15].includes(p),
  }
}

/** p. 19, ex. 22 */
export function rationalPair(rng: Rng): Made {
  for (;;) {
    const a = nonZero(rng, -6, 6), b = nonZero(rng, -6, 6), k = pick(rng, [2, 3, 5, 6, 7])
    const [p1, q1, p2, q2] = [nonZero(rng, -5, 5), nonZero(rng, -5, 5), nonZero(rng, -5, 5), nonZero(rng, -5, 5)]
    if (p1 * q2 - q1 * p2 === 0) continue
    const r1 = p1 * a + q1 * b, r2 = p2 * a + q2 * b
    const rk = `\\sqrt{${k}}`
    const lhs = poly([[p1, `a${rk}`], [p2, 'a'], [q2, 'b']]), rhs = poly([[-q1, `b${rk}`], [r2, ''], [r1, rk]])
    return {
      text: `Aflați $a, b \\in ${QS}$ dacă $${lhs} = ${rhs}$.`,
      solution: lines(
        `Trecem totul în stânga și grupăm termenii cu $${rk}$:`,
        show(`(${poly([[p1, 'a'], [q1, 'b'], [-r1, '']])})${rk} + (${poly([[p2, 'a'], [q2, 'b'], [-r2, '']])}) = 0`),
        `Cum $a$, $b$ sunt raționale și $${rk}$ este irațional, ambele paranteze sunt 0:`,
        show(`\\begin{cases} ${poly([[p1, 'a'], [q1, 'b']])} = ${r1} \\\\ ${poly([[p2, 'a'], [q2, 'b']])} = ${r2} \\end{cases} \\Rightarrow a = ${a}, \\ b = ${b}`),
      ),
      verify: () => Math.abs(p1 * a * Math.sqrt(k) + p2 * a + q2 * b - (-q1 * b * Math.sqrt(k) + r2 + r1 * Math.sqrt(k))) < 1e-9,
    }
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-square-roots', label: 'Rădăcina pătrată: pătrate perfecte și numere raționale', topic: 'Algebră',
    forms: {
      1: [rootSum, bigRoot, decimalRoot, fractionRoot],
      2: [rootQuotient, rootPowers, rootEquationZ, rootProportion, rootFractions, rootRatioProportion, ratEquationQ, decimalProportion, decimalRootExpr],
      3: [nestedRoot, perfectSquares, mixedRoots, decimalQuotient, nestedDecimalSum],
    },
  },
  {
    id: 'vii-irrational', label: 'Numere iraționale; mulțimea numerelor reale', topic: 'Algebră',
    forms: {
      1: [oppositeInverse, setsEasy, decimalsFractions, rootTruth],
      2: [primeOrComposite, setsHard, rationalCoefficient, rootExamples],
      3: [rootFractionN, notSquares, powerRootTruth, rationalPair],
    },
  },
]
