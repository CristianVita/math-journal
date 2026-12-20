// Grade VII algebra after the workbook "Mate 2000+ Consolidare" (Paralela 45), photographed by the user: the review tests
// "Recapitulare și sistematizare prin teste": radicals (pp. 71–74: tests 1–4, pp. 75–76: the self-evaluation test) and the
// equations x² = a (pp. 81–83: tests 1–3). The multiple-choice items (subiectul I and II) are plain exercises here, without
// the answers A–D. Levels: no stars in these tests; subiectul I–II = 2, subiectul III and the self-evaluation test = 3.
// No new kind: the forms are added through `joins` to `vii-real-add-sub` (sums of roots, brackets, moduli, fractions),
// `vii-real-mul-div` (products, quotients, means) and `vii-square-equation` (equations that come down to x² = a).
// Left out: the self-evaluation items 1 and 2 (√0,(3), √0,(2): the same as `periodicRoots` of grade7m2000e.ts), p. 76 ex. 3
// (x from a product of binomials: `productEquation` of grade7m2000e.ts, p. 60 ex. 40), the self-evaluation test II.3
// (a mean of a root of a sum of fractions that only works out for one set of numbers), the answer choices.
// Book mistakes: none found on these pages. Each form names its page, test and subject.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { addExact, exact, exactTex, exactValue, gcd, int, nonZero, pick, poly, rootParts, shuffle, surd, type Exact, type Rng } from './tex'
import { q, qDec } from './ratUtil'

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const show = (t: string) => `$$${t}$$`
const close = (a: number, b: number) => Math.abs(a - b) < 1e-8 * Math.max(1, Math.abs(a), Math.abs(b))
const isqrt = (n: number) => Math.round(Math.sqrt(n))
const isSq = (n: number) => n >= 0 && isqrt(n) ** 2 === n
/** radicands without square factors */
const NS = [2, 3, 5, 6, 7]
const PR = [2, 3, 5, 7]

// ───────────────────────────── exact numbers a + b√2 + c√3 + … ─────────────────────────────

const E0 = (): Exact => new Map()
/** c√N / d, with the factors taken out of the root */
const rtE = (c: number, N: number, d = 1): Exact => {
  const [k, m] = rootParts(N)
  return exact(c * k, d, m)
}
const negE = (a: Exact) => addExact(E0(), a, -1)
const subE = (a: Exact, b: Exact) => addExact(a, b, -1)
const sumE = (xs: Exact[]) => xs.reduce((s, x) => addExact(s, x), E0())
const mulE = (a: Exact, b: Exact): Exact => {
  let out = E0()
  for (const [r1, [p1, q1]] of a) {
    for (const [r2, [p2, q2]] of b) {
      const [k, m] = rootParts(r1 * r2)
      out = addExact(out, exact(p1 * p2 * k, q1 * q2, m))
    }
  }
  return out
}
/** 1 / (c√r) for a single term */
const invMono = (a: Exact): Exact => {
  const [[r, [p, d]]] = [...a]
  return exact(d, p * r, r)
}
const divE = (a: Exact, b: Exact) => mulE(a, invMono(b))
const valE = exactValue

/** the number first with its roots in front, rational part last: 3\sqrt{2} - 6 */
const radFirst = (v: Exact): string => {
  let out = ''
  for (const r of [...v.keys()].sort((a, b) => (a === 1 ? 1 : b === 1 ? -1 : a - b))) {
    const [p, d] = v.get(r)!
    if (p === 0) continue
    const t = surd(p, d, r)
    out += out ? (t.startsWith('-') ? ' - ' + t.slice(1) : ' + ' + t) : t
  }
  return out || '0'
}

/** k√N in LaTeX, k = 1 left out, N = 1 a whole number */
const kr = (k: number, N: number) => (N === 1 ? String(k) : `${k === 1 ? '' : k}\\sqrt{${N}}`)
/** signed pieces with the signs between them */
const sgnTex = (parts: [number, string][]) => parts.map(([s, t], i) => (i ? (s < 0 ? ' - ' : ' + ') : s < 0 ? '-' : '') + t).join('')
/** a sum of terms c√N */
const sumTex = (ts: [number, number][]) => sgnTex(ts.map(([c, N]) => [c, kr(Math.abs(c), N)]))
const bracket = (k: number, inner: string) => `${k === 1 ? '' : k}\\left(${inner}\\right)`

const TRIP: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]
const QUAD: [number, number, number, number][] = [[1, 2, 2, 3], [2, 3, 6, 7], [2, 6, 9, 11], [4, 4, 7, 9], [3, 4, 12, 13], [1, 4, 8, 9], [2, 10, 11, 15]]
/** k·t a perfect square: √(k√(t²)) is a whole number */
const NP: [number, number, number][] = (() => {
  const o: [number, number, number][] = []
  for (let k = 2; k <= 9; k++) for (let t = 2; t <= 15; t++) if (isSq(k * t)) o.push([k, t, isqrt(k * t)])
  return o
})()

// ───────────────────────────── level 2 (subiectul I and II) ─────────────────────────────

/** p. 71, test 1, I.2; p. 72, test 2, I.2; p. 73, test 3, I.2: roots of squares and of powers */
export function rootsOfPowers(rng: Rng): Made {
  type T = { t: string; s: string; v: number; n: number }
  const mk = (kind: number): T => {
    if (kind === 0) {
      const a = int(rng, 2, 9)
      return { t: `\\sqrt{(-${a})^2}`, s: `\\sqrt{(-${a})^2} = |-${a}| = ${a}`, v: a, n: Math.sqrt((-a) ** 2) }
    }
    if (kind === 1) {
      const b = int(rng, 2, 6)
      return { t: `\\sqrt{${b}^4}`, s: `\\sqrt{${b}^4} = \\sqrt{\\left(${b}^2\\right)^2} = ${b * b}`, v: b * b, n: Math.sqrt(b ** 4) }
    }
    if (kind === 2) {
      const b = pick(rng, [4, 9])
      const v = isqrt(b ** 3)
      return { t: `\\sqrt{${b}^3}`, s: `\\sqrt{${b}^3} = \\sqrt{${b ** 3}} = ${v}`, v, n: Math.sqrt(b ** 3) }
    }
    const a = int(rng, 2, 4), c = int(rng, 2, 5)
    return {
      t: `\\sqrt{(-${a})^4 \\cdot (-${c})^2}`,
      s: `\\sqrt{(-${a})^4 \\cdot (-${c})^2} = \\sqrt{\\left(${a}^2 \\cdot ${c}\\right)^2} = ${a * a * c}`,
      v: a * a * c, n: Math.sqrt((-a) ** 4 * (-c) ** 2),
    }
  }
  const ts = shuffle(rng, [0, 1, 2, 3]).slice(0, 3).map(mk)
  const sg = [1, pick(rng, [1, -1]), pick(rng, [1, -1])]
  const total = ts.reduce((s, t, i) => s + sg[i] * t.v, 0)
  return {
    text: `Calculați: $${sgnTex(ts.map((t, i) => [sg[i], t.t]))}$.`,
    solution: lines(
      'Scoatem fiecare radical din pătrat, ținând minte că $\\sqrt{x^2} = |x|$:',
      ...ts.map((t) => `$${t.s}$`),
      show(`${sgnTex(ts.map((t, i) => [sg[i], String(t.v)]))} = ${total}`),
    ),
    verify: () => close(ts.reduce((s, t, i) => s + sg[i] * t.n, 0), total),
  }
}

/** p. 71, test 1, I.5; p. 72, test 2, I.5; p. 73, test 3, I.5: roots of sums and differences of squares (Pythagorean numbers) */
export function pythagoreanRoots(rng: Rng): Made {
  type T = { t: string; s: string; v: number; n: number }
  const mk = (): T => {
    const kind = int(rng, 0, 2)
    if (kind === 2) {
      const [a, b, c, d] = pick(rng, QUAD)
      const xs = shuffle(rng, [a, b, c])
      return {
        t: `\\sqrt{${xs[0]}^2 + ${xs[1]}^2 + ${xs[2]}^2}`,
        s: `\\sqrt{${xs[0]}^2 + ${xs[1]}^2 + ${xs[2]}^2} = \\sqrt{${xs[0] ** 2} + ${xs[1] ** 2} + ${xs[2] ** 2}} = \\sqrt{${d * d}} = ${d}`,
        v: d, n: Math.sqrt(a * a + b * b + c * c),
      }
    }
    const [a0, b0, c0] = pick(rng, TRIP)
    const k = c0 <= 13 ? int(rng, 1, 3) : 1
    const [a, b, c] = [a0 * k, b0 * k, c0 * k]
    if (kind === 0) {
      const [x, y] = rng() < 0.5 ? [a, b] : [b, a]
      return { t: `\\sqrt{${x}^2 + ${y}^2}`, s: `\\sqrt{${x}^2 + ${y}^2} = \\sqrt{${x * x} + ${y * y}} = \\sqrt{${c * c}} = ${c}`, v: c, n: Math.sqrt(x * x + y * y) }
    }
    const [x, y] = rng() < 0.5 ? [a, b] : [b, a]
    return { t: `\\sqrt{${c}^2 - ${x}^2}`, s: `\\sqrt{${c}^2 - ${x}^2} = \\sqrt{${c * c} - ${x * x}} = \\sqrt{${y * y}} = ${y}`, v: y, n: Math.sqrt(c * c - x * x) }
  }
  const ts = [mk(), mk(), mk()]
  const sg = [1, pick(rng, [1, -1]), pick(rng, [1, -1])]
  const total = ts.reduce((s, t, i) => s + sg[i] * t.v, 0)
  return {
    text: `Calculați: $${sgnTex(ts.map((t, i) => [sg[i], t.t]))}$.`,
    solution: lines(
      'Calculăm întâi suma sau diferența de sub fiecare radical, apoi extragem rădăcina:',
      ...ts.map((t) => `$${t.s}$`),
      show(`${sgnTex(ts.map((t, i) => [sg[i], String(t.v)]))} = ${total}`),
    ),
    verify: () => close(ts.reduce((s, t, i) => s + sg[i] * t.n, 0), total),
  }
}

/** p. 71, test 1, I.6; p. 72, test 2, I.6; p. 74, test 4, I.2, I.3: roots under roots, powers of roots, decimals */
export function nestedRoots(rng: Rng): Made {
  type T = { t: string; s: string; v: number; n: number }
  const mk = (kind: number): T => {
    if (kind === 0) {
      const t = int(rng, 2, 12)
      const s = int(rng, Math.ceil(Math.sqrt(t + 2)), Math.ceil(Math.sqrt(t + 2)) + 5)
      const A = s * s - t
      return {
        t: `\\sqrt{${A} + \\sqrt{${t * t}}}`,
        s: `\\sqrt{${A} + \\sqrt{${t * t}}} = \\sqrt{${A} + ${t}} = \\sqrt{${s * s}} = ${s}`,
        v: s, n: Math.sqrt(A + Math.sqrt(t * t)),
      }
    }
    if (kind === 1) {
      const [k, t, u] = pick(rng, NP)
      return {
        t: `\\sqrt{${k}\\sqrt{${t * t}}}`,
        s: `\\sqrt{${k}\\sqrt{${t * t}}} = \\sqrt{${k} \\cdot ${t}} = \\sqrt{${k * t}} = ${u}`,
        v: u, n: Math.sqrt(k * Math.sqrt(t * t)),
      }
    }
    if (kind === 2) {
      const m = int(rng, 2, 5), j = int(rng, 2, 3)
      return {
        t: `\\left(-\\sqrt{${m}}\\right)^{${2 * j}}`,
        s: `\\left(-\\sqrt{${m}}\\right)^{${2 * j}} = \\left(\\sqrt{${m}}^{\\,2}\\right)^{${j}} = ${m}^{${j}} = ${m ** j}`,
        v: m ** j, n: (-Math.sqrt(m)) ** (2 * j),
      }
    }
    if (kind === 3) {
      const d = int(rng, 2, 9)
      return {
        t: `100 \\cdot \\sqrt{0{,}00${String(d * d).padStart(2, '0')}}`,
        s: `100 \\cdot \\sqrt{0{,}00${String(d * d).padStart(2, '0')}} = 100 \\cdot 0{,}0${d} = ${d}`,
        v: d, n: 100 * Math.sqrt((d * d) / 10000),
      }
    }
    const [a0, b0, c0] = pick(rng, TRIP)
    const k = c0 <= 13 ? int(rng, 1, 3) : 1
    const [c, x, y] = [c0 * k, a0 * k, b0 * k]
    return { t: `\\sqrt{${c}^2 - ${x}^2}`, s: `\\sqrt{${c}^2 - ${x}^2} = \\sqrt{${c * c} - ${x * x}} = \\sqrt{${y * y}} = ${y}`, v: y, n: Math.sqrt(c * c - x * x) }
  }
  const ts = shuffle(rng, [0, 1, 2, 3, 4]).slice(0, 3).map(mk)
  const sg = [1, pick(rng, [1, -1]), pick(rng, [1, -1])]
  const total = ts.reduce((s, t, i) => s + sg[i] * t.v, 0)
  return {
    text: `Calculați: $${sgnTex(ts.map((t, i) => [sg[i], t.t]))}$.`,
    solution: lines(
      'Calculăm radicalii din interior spre exterior:',
      ...ts.map((t) => `$${t.s}$`),
      show(`${sgnTex(ts.map((t, i) => [sg[i], String(t.v)]))} = ${total}`),
    ),
    verify: () => close(ts.reduce((s, t, i) => s + sg[i] * t.n, 0), total),
  }
}

/** p. 71, test 1, I.3, I.4, II.1, II.3, II.6; p. 72, test 2, II.1, II.3, II.6: like roots, the factors taken out */
export function likeRootsSum(rng: Rng): Made {
  for (;;) {
    const m = pick(rng, NS), n = int(rng, 3, 4)
    const ts = Array.from({ length: n }, (_, i) => {
      const c = int(rng, 1, 5)
      return { c: i === 0 || rng() < 0.5 ? c : -c, s: int(rng, 1, 6) }
    })
    const total = ts.reduce((s, t) => s + t.c * t.s, 0)
    if (total === 0) continue
    const radicands = ts.map((t) => [t.c, t.s * t.s * m] as [number, number])
    return {
      text: `Calculați: $${sumTex(radicands)}$.`,
      solution: lines(
        'Scoatem factorii de sub radicali:',
        ...ts.filter((t) => t.s > 1).map((t) => `$\\sqrt{${t.s * t.s * m}} = \\sqrt{${t.s * t.s} \\cdot ${m}} = ${t.s}\\sqrt{${m}}$`),
        `Radicalii sunt asemenea, deci adunăm coeficienții:`,
        show(`${sumTex(ts.map((t) => [t.c * t.s, m]))} = ${kr(total, m)}`),
      ),
      verify: () => close(ts.reduce((s, t) => s + t.c * Math.sqrt(t.s * t.s * m), 0), total * Math.sqrt(m)),
    }
  }
}

/** p. 71, test 1, II.2, II.4, II.5; p. 72, II.2, II.4, II.5; p. 73, II.1, II.2, II.4; p. 74, II.2, II.5: brackets with roots */
export function bracketsTwoRoots(rng: Rng): Made {
  for (;;) {
    const two = rng() < 0.6
    const [m1, m2] = shuffle(rng, NS).slice(0, 2)
    const mkB = (): [number, number][] => {
      const s = (): number => int(rng, 1, 4)
      const c1 = int(rng, 1, 3), c2 = pick(rng, [1, -1]) * int(rng, 1, 3)
      return [[c1, s() ** 2 * m1], [c2, s() ** 2 * (two ? m2 : m1)]]
    }
    const b1 = mkB(), b2 = mkB()
    const k1 = int(rng, 1, 4), k2 = pick(rng, [1, -1]) * int(rng, 1, 4)
    const simp = (b: [number, number][]) => b.map(([c, N]) => { const [r, m] = rootParts(N); return [c * r, m] as [number, number] })
    const s1 = simp(b1), s2 = simp(b2)
    const expanded: [number, number][] = [...s1.map(([c, m]) => [k1 * c, m] as [number, number]), ...s2.map(([c, m]) => [k2 * c, m] as [number, number])]
    const res = sumE(expanded.map(([c, m]) => rtE(c, m)))
    if (Math.abs(valE(res)) < 1e-9) continue
    const fl = (b: [number, number][]) => b.reduce((s, [c, N]) => s + c * Math.sqrt(N), 0)
    return {
      text: `Calculați: $${k1 === 1 ? '' : k1}\\left(${sumTex(b1)}\\right) ${k2 < 0 ? '-' : '+'} ${Math.abs(k2) === 1 ? '' : Math.abs(k2)}\\left(${sumTex(b2)}\\right)$.`,
      solution: lines(
        'Scoatem factorii de sub radicali în fiecare paranteză:',
        show(`${bracket(k1, sumTex(s1))} ${k2 < 0 ? '-' : '+'} ${bracket(Math.abs(k2), sumTex(s2))}`),
        'Înmulțim fiecare paranteză cu factorul din fața ei (distributivitatea):',
        show(sumTex(expanded)),
        'Reducem termenii asemenea:',
        show(`${exactTex(res)}`),
      ),
      verify: () => close(k1 * fl(b1) + k2 * fl(b2), valE(res)),
    }
  }
}

/** p. 73, test 3, I.6: sums of products of roots */
export function productsOfRoots(rng: Rng): Made {
  for (;;) {
    const [m, n] = shuffle(rng, PR).slice(0, 2)
    const ts = Array.from({ length: int(rng, 3, 4) }, (_, i) => ({
      a: int(rng, 1, 4), b: int(rng, 1, 4), g: i === 0 ? 1 : pick(rng, [1, -1]), flip: rng() < 0.5,
    }))
    const total = ts.reduce((s, t) => s + t.g * t.a * t.b, 0)
    if (total === 0) continue
    const prod = (t: (typeof ts)[number]) => (t.flip ? `${kr(t.b, n)} \\cdot ${kr(t.a, m)}` : `${kr(t.a, m)} \\cdot ${kr(t.b, n)}`)
    return {
      text: `Calculați: $${sgnTex(ts.map((t) => [t.g, prod(t)]))}$.`,
      solution: lines(
        'Folosim $\\sqrt{a} \\cdot \\sqrt{b} = \\sqrt{a \\cdot b}$ și înmulțim separat numerele din fața radicalilor:',
        ...ts.map((t) => `$${prod(t)} = ${t.a * t.b}\\sqrt{${m * n}}$`),
        show(`${sumTex(ts.map((t) => [t.g * t.a * t.b, m * n]))} = ${kr(total, m * n)}`),
      ),
      verify: () => close(ts.reduce((s, t) => s + t.g * t.a * Math.sqrt(t.flip ? n : m) * t.b * Math.sqrt(t.flip ? m : n), 0), total * Math.sqrt(m * n)),
    }
  }
}

/** p. 73, test 3, II.5, II.6; p. 74, test 4, II.1, II.3: a root times a bracket of roots */
export function rootTimesBracket(rng: Rng): Made {
  for (;;) {
    const m = pick(rng, [2, 3, 5]), p = pick(rng, [2, 3, 5, 6, 7].filter((x) => x !== m))
    const [, qq] = rootParts(m * p)
    const os = int(rng, 1, 3), N0 = os * os * m
    const ts = Array.from({ length: int(rng, 3, 4) }, (_, i) => ({ g: i === 0 ? 1 : pick(rng, [1, -1]), t: int(rng, 1, 7) }))
    const w = int(rng, 1, 6), lastN = w * w * qq, lg = pick(rng, [1, -1])
    const sumT = ts.reduce((s, t) => s + t.g * t.t, 0)
    const res = addExact(mulE(rtE(1, N0), sumE(ts.map((t) => rtE(t.g * t.t, p)))), rtE(lg * w, qq))
    if (Math.abs(valE(res)) < 1e-9) continue
    const inner = sgnTex(ts.map((t) => [t.g, `\\sqrt{${t.t * t.t * p}}`]))
    return {
      text: `Calculați: $\\sqrt{${N0}}\\left(${inner}\\right) ${lg < 0 ? '-' : '+'} \\sqrt{${lastN}}$.`,
      solution: lines(
        `Scoatem factorii de sub radicali: $\\sqrt{${N0}} = ${kr(os, m)}$, iar paranteza devine $${sumTex(ts.map((t) => [t.g * t.t, p]))}$, adică $${kr(sumT, p)}$.`,
        `Produsul: $${kr(os, m)} \\cdot ${sumT < 0 ? `\\left(${kr(sumT, p)}\\right)` : kr(sumT, p)} = ${os * sumT}\\sqrt{${m}} \\cdot \\sqrt{${p}} = ${exactTex(mulE(rtE(1, N0), rtE(sumT, p)))}$.`,
        `Ultimul radical: $\\sqrt{${lastN}} = ${kr(w, qq)}$.`,
        show(`${exactTex(mulE(rtE(1, N0), rtE(sumT, p)))} ${lg < 0 ? '-' : '+'} ${kr(w, qq)} = ${exactTex(res)}`),
      ),
      verify: () => close(Math.sqrt(N0) * ts.reduce((s, t) => s + t.g * Math.sqrt(t.t * t.t * p), 0) + lg * Math.sqrt(lastN), valE(res)),
    }
  }
}

type Op = { c: number; a: number }
/** p. 73, test 3, I.3; p. 74, test 4, I.5: a sum of moduli of differences of roots */
export function moduliSum(rng: Rng): Made {
  const mkOp = (): Op => (rng() < 0.4 ? { c: int(rng, 1, 4), a: 1 } : { c: int(rng, 1, 2), a: pick(rng, [2, 3, 5, 6, 7, 8]) })
  const rad = (o: Op) => o.c * o.c * o.a
  const opTex = (o: Op) => kr(o.c, o.a)
  const opE = (o: Op) => rtE(o.c, o.a)
  const opF = (o: Op) => o.c * Math.sqrt(o.a)
  const pairs: [Op, Op][] = []
  while (pairs.length < 4) {
    const [x, y] = [mkOp(), mkOp()]
    if (rad(x) === rad(y) || (x.a === 1 && y.a === 1)) continue
    pairs.push([x, y])
  }
  const sg = pairs.map((_, i) => (i === 0 ? 1 : pick(rng, [1, -1])))
  const open = (x: Op, y: Op) => (rad(x) < rad(y) ? subE(opE(y), opE(x)) : subE(opE(x), opE(y)))
  const res = sumE(pairs.map(([x, y], i) => (sg[i] < 0 ? negE(open(x, y)) : open(x, y))))
  const openTex = (x: Op, y: Op) => (rad(x) < rad(y) ? `${opTex(y)} - ${opTex(x)}` : `${opTex(x)} - ${opTex(y)}`)
  return {
    text: `Calculați: $${sgnTex(pairs.map(([x, y], i) => [sg[i], `\\left|${opTex(x)} - ${opTex(y)}\\right|`]))}$.`,
    solution: lines(
      'Comparăm numerele din fiecare modul (ridicăm la pătrat) și îl deschidem: $|a - b| = b - a$ dacă $a < b$.',
      ...pairs.map(([x, y]) => `$${opTex(x)} ${rad(x) < rad(y) ? '<' : '>'} ${opTex(y)}$ deoarece $${rad(x)} ${rad(x) < rad(y) ? '<' : '>'} ${rad(y)}$, deci $\\left|${opTex(x)} - ${opTex(y)}\\right| = ${openTex(x, y)}$.`),
      show(`${sgnTex(pairs.map(([x, y], i) => [sg[i], `\\left(${openTex(x, y)}\\right)`]))} = ${exactTex(res)}`),
    ),
    verify: () => close(pairs.reduce((s, [x, y], i) => s + sg[i] * Math.abs(opF(x) - opF(y)), 0), valE(res)),
  }
}

// ───────────────────────────── level 3 (subiectul III, the self-evaluation test) ─────────────────────────────

/** p. 71, test 1, III.1: fractions with the same root under the denominators */
export function fractionsSameRoot(rng: Rng): Made {
  for (;;) {
    const m = pick(rng, PR), ss = shuffle(rng, [1, 2, 3, 4, 5, 6, 7]).slice(0, 4)
    const js = ss.map(() => int(rng, 1, 6)), sg = ss.map((_, i) => (i ? pick(rng, [1, -1]) : 1))
    const tot = js.reduce((s, j, i) => s + sg[i] * j, 0)
    if (tot === 0) continue
    const ts = ss.map((s, i) => ({ a: s * js[i], N: s * s * m, s, j: js[i], g: sg[i] }))
    const res = exact(tot, m, m)
    return {
      text: `Calculați: $${sgnTex(ts.map((t) => [t.g, `\\frac{${t.a}}{\\sqrt{${t.N}}}`]))}$.`,
      solution: lines(
        'Scoatem factorii de sub radical și raționalizăm numitorii:',
        ...ts.map((t) => (t.s > 1
          ? `$\\frac{${t.a}}{\\sqrt{${t.N}}} = \\frac{${t.a}}{${t.s}\\sqrt{${m}}} = \\frac{${t.j}}{\\sqrt{${m}}} = \\frac{${kr(t.j, m)}}{${m}}$`
          : `$\\frac{${t.a}}{\\sqrt{${m}}} = \\frac{${kr(t.a, m)}}{${m}}$`)),
        show(`\\frac{\\left(${sgnTex(ts.map((t) => [t.g, String(t.j)]))}\\right)\\sqrt{${m}}}{${m}} = ${exactTex(res)}`),
      ),
      verify: () => close(ts.reduce((s, t) => s + t.g * t.a / Math.sqrt(t.N), 0), valE(res)),
    }
  }
}

/** p. 72, test 2, III.1; p. 73, test 3, III.1; p. 74, test 4, III.1: a bracket of fractions divided by a fraction with a root */
export function bracketOfFractionsDivided(rng: Rng): Made {
  for (;;) {
    const m = pick(rng, PR)
    const mkT = (): { t: string; e: Exact; f: number } => {
      const kind = int(rng, 0, 2), s = int(rng, 1, 4)
      if (kind === 0) { const a = int(rng, 1, 9); return { t: `\\frac{${a}}{\\sqrt{${s * s * m}}}`, e: exact(a, s * m, m), f: a / Math.sqrt(s * s * m) } }
      if (kind === 1) {
        const a = int(rng, 1, 9), c = int(rng, 2, 6)
        return { t: `\\frac{${a}}{${c}\\sqrt{${s * s * m}}}`, e: exact(a, c * s * m, m), f: a / (c * Math.sqrt(s * s * m)) }
      }
      let c = int(rng, 1, 5), d = int(rng, 2, 9)
      while (gcd(c, d) !== 1) d = int(rng, 2, 9)
      return { t: `\\frac{${kr(c, m)}}{${d}}`, e: exact(c, d, m), f: (c * Math.sqrt(m)) / d }
    }
    const ts = [mkT(), mkT(), mkT()], sg = [1, pick(rng, [1, -1]), pick(rng, [1, -1])]
    const n = pick(rng, PR), u = int(rng, 1, 5), root = rng() < 0.5, v = root ? int(rng, 1, 6) : int(rng, 2, 9)
    if (gcd(u, v) !== 1) continue
    const D = root ? exact(u, v * n, n) : exact(u, v, n)
    const Dt = root ? `\\frac{${u}}{${v === 1 ? '' : v}\\sqrt{${n}}}` : `\\frac{${kr(u, n)}}{${v}}`
    const br = sumE(ts.map((t, i) => (sg[i] < 0 ? negE(t.e) : t.e)))
    const res = divE(br, D)
    if (Math.abs(valE(res)) < 1e-9) continue
    const Df = root ? u / (v * Math.sqrt(n)) : (u * Math.sqrt(n)) / v
    return {
      text: `Calculați: $\\left(${sgnTex(ts.map((t, i) => [sg[i], t.t]))}\\right) : ${Dt}$.`,
      solution: lines(
        'Raționalizăm fiecare fracție din paranteză:',
        ...ts.map((t) => `$${t.t} = ${exactTex(t.e)}$`),
        `Paranteza: $${exactTex(br)}$. Împărțirea la o fracție înseamnă înmulțirea cu inversa ei:`,
        show(`${exactTex(br)} : ${Dt} = ${exactTex(res)}`),
      ),
      verify: () => close(ts.reduce((s, t, i) => s + sg[i] * t.f, 0) / Df, valE(res)),
    }
  }
}

/** p. 72, test 2, III.2; p. 74, test 4, III.2: brackets of fractions multiplied by roots */
export function bracketTimesRoot(rng: Rng): Made {
  for (;;) {
    const [p, qq] = shuffle(rng, [2, 3, 5]).slice(0, 2)
    const mkB = () => {
      const [s, t, u] = [int(rng, 1, 2), int(rng, 1, 2), int(rng, 1, 2)]
      const [a, b] = [int(rng, 1, 6), int(rng, 1, 6)], g = pick(rng, [1, -1])
      const x = s * s * p, y = t * t * qq, z = u * u * p * qq
      const e1 = mulE(rtE(a, z), invMono(rtE(1, x))), e2 = mulE(rtE(b, z), invMono(rtE(1, y)))
      return {
        t: `\\left(\\frac{${a}}{\\sqrt{${x}}} ${g < 0 ? '-' : '+'} \\frac{${b}}{\\sqrt{${y}}}\\right) \\cdot \\sqrt{${z}}`,
        e: g < 0 ? subE(e1, e2) : addExact(e1, e2),
        f: (a / Math.sqrt(x) + g * (b / Math.sqrt(y))) * Math.sqrt(z),
        e1, e2, g, z, x, y, a, b,
      }
    }
    const B1 = mkB(), B2 = mkB(), g = pick(rng, [1, -1])
    const res = g < 0 ? subE(B1.e, B2.e) : addExact(B1.e, B2.e)
    if (Math.abs(valE(res)) < 1e-9) continue
    const part = (B: ReturnType<typeof mkB>) =>
      `$\\frac{${B.a}}{\\sqrt{${B.x}}} \\cdot \\sqrt{${B.z}} = ${exactTex(B.e1)}$, $\\frac{${B.b}}{\\sqrt{${B.y}}} \\cdot \\sqrt{${B.z}} = ${exactTex(B.e2)}$, deci paranteza este $${exactTex(B.e)}$.`
    return {
      text: `Calculați: $${B1.t} ${g < 0 ? '-' : '+'} ${B2.t}$.`,
      solution: lines(
        'Înmulțim fiecare fracție cu radicalul din fața parantezei și simplificăm:',
        part(B1),
        part(B2),
        show(`\\left(${exactTex(B1.e)}\\right) ${g < 0 ? '-' : '+'} \\left(${exactTex(B2.e)}\\right) = ${exactTex(res)}`),
      ),
      verify: () => close(B1.f + g * B2.f, valE(res)),
    }
  }
}

/** p. 73, test 3, III.2: a bracket with a bracket divided by a fraction, all divided by a fraction with a root */
export function nestedBrackets(rng: Rng): Made {
  for (;;) {
    const p = pick(rng, PR)
    const mkF = () => {
      const s = int(rng, 1, 6), a = int(rng, 1, 12)
      return { t: `\\frac{${a}}{\\sqrt{${s * s * p}}}`, e: exact(a, s * p, p), f: a / Math.sqrt(s * s * p) }
    }
    const [F1, F2, F3, F4] = [mkF(), mkF(), mkF(), mkF()]
    const [g2, g4] = [pick(rng, [1, -1]), pick(rng, [1, -1])]
    const k = int(rng, 2, 15), l = int(rng, 2, 9), qq = pick(rng, NS), n = int(rng, 2, 9)
    if (gcd(k, l) !== 1) continue
    const inner = mulE(g4 < 0 ? subE(F3.e, F4.e) : addExact(F3.e, F4.e), exact(l, k))
    const outer = subE(g2 < 0 ? subE(F1.e, F2.e) : addExact(F1.e, F2.e), inner)
    const res = divE(outer, exact(1, n, qq))
    if (Math.abs(valE(res)) < 1e-9) continue
    const innerF = ((F3.f + g4 * F4.f) * l) / k
    return {
      text: `Calculați: $\\left[${F1.t} ${g2 < 0 ? '-' : '+'} ${F2.t} - \\left(${F3.t} ${g4 < 0 ? '-' : '+'} ${F4.t}\\right) : \\frac{${k}}{${l}}\\right] : \\frac{\\sqrt{${qq}}}{${n}}$.`,
      solution: lines(
        'Raționalizăm fracțiile:',
        ...[F1, F2, F3, F4].map((F) => `$${F.t} = ${exactTex(F.e)}$`),
        `Paranteza rotundă împărțită la $\\frac{${k}}{${l}}$: $\\left(${exactTex(g4 < 0 ? subE(F3.e, F4.e) : addExact(F3.e, F4.e))}\\right) \\cdot \\frac{${l}}{${k}} = ${exactTex(inner)}$.`,
        `Paranteza dreaptă: $${exactTex(g2 < 0 ? subE(F1.e, F2.e) : addExact(F1.e, F2.e))} - \\left(${exactTex(inner)}\\right) = ${exactTex(outer)}$.`,
        show(`${exactTex(outer)} : \\frac{\\sqrt{${qq}}}{${n}} = ${exactTex(outer)} \\cdot \\frac{${n}}{\\sqrt{${qq}}} = ${exactTex(res)}`),
      ),
      verify: () => close((F1.f + g2 * F2.f - innerF) / (Math.sqrt(qq) / n), valE(res)),
    }
  }
}

/** a = (p − √m)(√n + q) and the like: the products with p² − m and n − q² a perfect square */
const GM1: [number, number, number, number][] = (() => {
  const o: [number, number, number, number][] = []
  for (let p = 2; p <= 7; p++) for (let m = 2; m < p * p; m++) {
    if (isSq(m)) continue
    for (let qq = 1; qq <= 6; qq++) for (let n = qq * qq + 1; n <= 40; n++) {
      if (!isSq(n) && isSq((p * p - m) * (n - qq * qq))) o.push([p, m, qq, n])
    }
  }
  return o
})()
const GM2: [number, number, number][] = (() => {
  const o: [number, number, number][] = []
  for (let p = 3; p <= 20; p++) {
    if (isSq(p)) continue
    for (let qq = 2; qq < p; qq++) {
      if (isSq(qq)) continue
      for (let r = p + 1; r <= 30; r++) if (!isSq(r) && isSq((p - qq) * (r - p))) o.push([p, qq, r])
    }
  }
  return o
})()
const GM3: [number, number, number][] = (() => {
  const o: [number, number, number][] = []
  for (const m of NS) for (let c = 1; c <= 6; c++) for (let d = 1; d <= 6; d++) if (c !== d && isSq(c * d * m)) o.push([m, c, d])
  return o
})()

/** p. 75, self-evaluation test, I.5 and II.2: the geometric mean of two numbers whose product is a difference of squares twice */
export function geometricMeanProducts(rng: Rng): Made {
  if (rng() < 0.5) {
    const [p, m, qq, n] = pick(rng, GM1)
    const u = p * p - m, v = n - qq * qq
    const w = isqrt(u * v)
    const af = (p - Math.sqrt(m)) * (Math.sqrt(n) + qq), bf = (p + Math.sqrt(m)) * (Math.sqrt(n) - qq)
    return {
      text: `Calculați media geometrică a numerelor $a = (${p} - \\sqrt{${m}})(\\sqrt{${n}} + ${qq})$ și $b = (${p} + \\sqrt{${m}})(\\sqrt{${n}} - ${qq})$.`,
      solution: lines(
        'Media geometrică este $\\sqrt{a \\cdot b}$. Grupăm factorii și folosim $(x - y)(x + y) = x^2 - y^2$:',
        show(`a \\cdot b = (${p} - \\sqrt{${m}})(${p} + \\sqrt{${m}}) \\cdot (\\sqrt{${n}} + ${qq})(\\sqrt{${n}} - ${qq}) = (${p * p} - ${m})(${n} - ${qq * qq}) = ${u} \\cdot ${v} = ${u * v}`),
        show(`m_g = \\sqrt{${u * v}} = ${w}`),
      ),
      verify: () => close(Math.sqrt(af * bf), w),
    }
  }
  const [p, qq, r] = pick(rng, GM2)
  const u = p - qq, v = r - p, w = isqrt(u * v)
  const af = (Math.sqrt(p) - Math.sqrt(qq)) * (Math.sqrt(r) + Math.sqrt(p)), bf = (Math.sqrt(p) + Math.sqrt(qq)) * (Math.sqrt(r) - Math.sqrt(p))
  return {
    text: `Dacă $a = (\\sqrt{${p}} - \\sqrt{${qq}})(\\sqrt{${r}} + \\sqrt{${p}})$ și $b = (\\sqrt{${p}} + \\sqrt{${qq}})(\\sqrt{${r}} - \\sqrt{${p}})$, calculați rădăcina pătrată a numărului $x = a \\cdot b$.`,
    solution: lines(
      'Grupăm factorii și folosim $(x - y)(x + y) = x^2 - y^2$:',
      show(`x = (\\sqrt{${p}} - \\sqrt{${qq}})(\\sqrt{${p}} + \\sqrt{${qq}}) \\cdot (\\sqrt{${r}} + \\sqrt{${p}})(\\sqrt{${r}} - \\sqrt{${p}}) = (${p} - ${qq})(${r} - ${p}) = ${u} \\cdot ${v} = ${u * v}`),
      show(`\\sqrt{x} = \\sqrt{${u * v}} = ${w}`),
    ),
    verify: () => close(Math.sqrt(af * bf), w),
  }
}

/** p. 75, self-evaluation test, II.1: the geometric mean when a sum of roots of squares is at most 0 */
export function geometricMeanZero(rng: Rng): Made {
  const [m, c, d] = pick(rng, GM3)
  const w = isqrt(c * d * m)
  return {
    text: `Dacă $\\sqrt{\\left(a - ${kr(c, m)}\\right)^2} + \\sqrt{\\left(b - ${kr(d, m)}\\right)^2} \\le 0$, calculați media geometrică a numerelor $a$ și $b$.`,
    solution: lines(
      'Fiecare radical este un număr pozitiv sau zero, iar suma lor este cel mult $0$. Deci ambii sunt egali cu $0$:',
      show(`a - ${kr(c, m)} = 0 \\Rightarrow a = ${kr(c, m)}, \\qquad b - ${kr(d, m)} = 0 \\Rightarrow b = ${kr(d, m)}`),
      show(`m_g = \\sqrt{a \\cdot b} = \\sqrt{${kr(c, m)} \\cdot ${kr(d, m)}} = \\sqrt{${c * d * m}} = ${w}`),
    ),
    verify: () => close(Math.sqrt(c * Math.sqrt(m) * d * Math.sqrt(m)), w),
  }
}

/** p. 75, self-evaluation test, I.6: a modulus and the root of a square, then half of their difference */
export function absAndRootMean(rng: Rng): Made {
  for (;;) {
    const m = pick(rng, NS), c = int(rng, 1, 4)
    const kMax = Math.floor(c * Math.sqrt(m))
    const k = int(rng, 1, kMax)
    if (k >= c * Math.sqrt(m)) continue
    const rt = kr(c, m)
    return {
      text: `Dacă $a = \\left|-${rt} - ${k}\\right|$ și $b = \\sqrt{\\left(${k} - ${rt}\\right)^2}$, calculați valoarea numărului $n = \\frac{a - b}{2}$.`,
      solution: lines(
        `Modulul unui număr negativ este opusul lui: $a = \\left|-${rt} - ${k}\\right| = ${rt} + ${k}$.`,
        `Cum $${k} < ${rt}$ (deoarece $${k * k} < ${c * c * m}$), $b = \\left|${k} - ${rt}\\right| = ${rt} - ${k}$.`,
        show(`n = \\frac{\\left(${rt} + ${k}\\right) - \\left(${rt} - ${k}\\right)}{2} = \\frac{${2 * k}}{2} = ${k}`),
      ),
      verify: () => close((Math.abs(-c * Math.sqrt(m) - k) - Math.sqrt((k - c * Math.sqrt(m)) ** 2)) / 2, k),
    }
  }
}

/** p. 76, self-evaluation test, III.1: roots of squares and a product with a bracket of quotients of roots */
export function rootsOfSquaresDifference(rng: Rng): Made {
  const m = pick(rng, [2, 3, 5, 6, 7]), fl = Math.floor(Math.sqrt(m))
  const j = int(rng, 1, fl), k = fl + 1 + int(rng, 0, 1)
  const [p, qq] = shuffle(rng, [2, 3, 5]).slice(0, 2)
  const [r, u] = [int(rng, 1, 3), int(rng, 1, 5)]
  let v = int(rng, 1, 5)
  if (u * p === v * qq) v += 1
  const cV = r * (u * p - v * qq)
  const total = k - j - cV
  const cTex = `${kr(r, p * qq)}\\left(\\frac{${u}\\sqrt{${p}}}{\\sqrt{${qq}}} - \\frac{${v}\\sqrt{${qq}}}{\\sqrt{${p}}}\\right)`
  return {
    text: `Calculați $a + b - c$, unde $a = \\sqrt{\\left(${j} - \\sqrt{${m}}\\right)^2}$, $b = \\sqrt{\\left(\\sqrt{${m}} - ${k}\\right)^2}$, $c = ${cTex}$.`,
    solution: lines(
      `Folosim $\\sqrt{x^2} = |x|$. Cum $\\sqrt{${m}} > ${j}$, $a = \\sqrt{${m}} - ${j}$; cum $\\sqrt{${m}} < ${k}$, $b = ${k} - \\sqrt{${m}}$. Deci $a + b = ${k - j}$.`,
      `Pentru $c$ intrăm cu $\\sqrt{${p * qq}}$ în paranteză: $\\sqrt{${p * qq}} \\cdot \\frac{\\sqrt{${p}}}{\\sqrt{${qq}}} = ${p}$ și $\\sqrt{${p * qq}} \\cdot \\frac{\\sqrt{${qq}}}{\\sqrt{${p}}} = ${qq}$.`,
      show(`c = ${r}\\left(${u} \\cdot ${p} - ${v} \\cdot ${qq}\\right) = ${cV}`),
      show(`a + b - c = ${k - j} - ${cV < 0 ? `(${cV})` : cV} = ${total}`),
    ),
    verify: () => {
      const a = Math.abs(j - Math.sqrt(m)), b = Math.abs(Math.sqrt(m) - k)
      const c = r * Math.sqrt(p * qq) * ((u * Math.sqrt(p)) / Math.sqrt(qq) - (v * Math.sqrt(qq)) / Math.sqrt(p))
      return close(a + b - c, total)
    },
  }
}

/** p. 76, self-evaluation test, III.2: products of binomials with roots, a root of a square */
export function binomialProductsAndRoot(rng: Rng): Made {
  const [m, n] = shuffle(rng, NS).slice(0, 2)
  const [a, b, c, d] = [int(rng, 1, 3), int(rng, 1, 3), int(rng, 1, 3), int(rng, 1, 3)]
  const r = pick(rng, [2, 3, 5]), j = int(rng, 1, Math.floor(Math.sqrt(r))), k = int(rng, 1, 3)
  const prods = 2 * (a * c * m - b * d * n)
  const total = prods + k * j
  const A = kr(a, m), B = kr(b, n), C = kr(c, m), D = kr(d, n)
  return {
    text: `Calculați: $(${A} + ${B})(${C} - ${D}) + (${A} - ${B})(${C} + ${D}) - ${k === 1 ? '' : k}\\sqrt{\\left(${j} - \\sqrt{${r}}\\right)^2} + \\sqrt{${k * k * r}}$.`,
    solution: lines(
      'Efectuăm produsele de binoame; termenii cu $\\sqrt{' + m * n + '}$ se reduc între cele două produse:',
      show(`(${A} + ${B})(${C} - ${D}) = ${a * c * m} - ${kr(a * d, m * n)} + ${kr(b * c, m * n)} - ${b * d * n}`),
      show(`(${A} - ${B})(${C} + ${D}) = ${a * c * m} + ${kr(a * d, m * n)} - ${kr(b * c, m * n)} - ${b * d * n}`),
      `Suma celor două produse: $${2 * a * c * m} - ${2 * b * d * n} = ${prods}$.`,
      `$\\sqrt{\\left(${j} - \\sqrt{${r}}\\right)^2} = \\left|${j} - \\sqrt{${r}}\\right| = \\sqrt{${r}} - ${j}$ (pentru că $\\sqrt{${r}} > ${j}$) și $\\sqrt{${k * k * r}} = ${kr(k, r)}$.`,
      show(`${prods} - ${k === 1 ? '' : k}\\left(\\sqrt{${r}} - ${j}\\right) + ${kr(k, r)} = ${prods} - ${kr(k, r)} + ${k * j} + ${kr(k, r)} = ${total}`),
    ),
    verify: () => {
      const [fm, fn, fr] = [Math.sqrt(m), Math.sqrt(n), Math.sqrt(r)]
      return close((a * fm + b * fn) * (c * fm - d * fn) + (a * fm - b * fn) * (c * fm + d * fn) - k * Math.sqrt((j - fr) ** 2) + Math.sqrt(k * k * r), total)
    },
  }
}

/** p. 76, self-evaluation test, III.4: the product of two numbers given as fractions of roots */
export function binomialFractionsProduct(rng: Rng): Made {
  for (;;) {
    const k = pick(rng, [2, 3, 5]), p = pick(rng, PR.filter((x) => x !== k))
    const mkF = () => {
      const [u, v, c, s] = [int(rng, 1, 6), int(rng, 1, 6), int(rng, 1, 4), int(rng, 1, 3)]
      const num = addExact(rtE(u, p * k), rtE(v, p)), den = rtE(c, s * s * p)
      return {
        t: `\\frac{${kr(u, p * k)} + ${kr(v, p)}}{${kr(c, s * s * p)}}`, e: divE(num, den),
        f: (u * Math.sqrt(p * k) + v * Math.sqrt(p)) / (c * Math.sqrt(s * s * p)),
      }
    }
    const [F1, F2] = [mkF(), mkF()]
    const ts = Array.from({ length: int(rng, 3, 4) }, (_, i) => {
      const [e, c, s] = [int(rng, 1, 9), int(rng, 1, 5), int(rng, 1, 4)]
      return { e, c, s, g: i === 0 ? 1 : pick(rng, [1, -1]) }
    })
    const A = subE(F1.e, F2.e)
    const B = sumE(ts.map((t) => (t.g < 0 ? negE(exact(t.e, t.c * t.s * k, k)) : exact(t.e, t.c * t.s * k, k))))
    const res = mulE(A, B)
    if (Math.abs(valE(A)) < 1e-9 || Math.abs(valE(B)) < 1e-9) continue
    const bt = (t: (typeof ts)[number]) => `\\frac{${t.e}}{${kr(t.c, t.s * t.s * k)}}`
    return {
      text: `Dacă $a = ${F1.t} - ${F2.t}$ și $b = ${sgnTex(ts.map((t) => [t.g, bt(t)]))}$, calculați valoarea produsului $a \\cdot b$.`,
      solution: lines(
        'Simplificăm fiecare fracție din $a$ (scoatem factorii de sub radical, raționalizăm):',
        `$${F1.t} = ${exactTex(F1.e)}$ și $${F2.t} = ${exactTex(F2.e)}$, deci $a = ${exactTex(A)}$.`,
        'La fel pentru $b$:',
        ...ts.map((t) => `$${bt(t)} = ${exactTex(exact(t.e, t.c * t.s * k, k))}$`),
        `Deci $b = ${exactTex(B)}$.`,
        show(`a \\cdot b = \\left(${exactTex(A)}\\right)\\left(${exactTex(B)}\\right) = ${exactTex(res)}`),
      ),
      verify: () => close((F1.f - F2.f) * ts.reduce((s, t) => s + t.g * t.e / (t.c * Math.sqrt(t.s * t.s * k)), 0), valE(res)),
    }
  }
}

// ───────────────────────────── equations x² = a ─────────────────────────────

const setOf = (xs: Exact[]) => {
  const u: Exact[] = []
  for (const x of [...xs].sort((a, b) => valE(a) - valE(b))) if (!u.some((y) => Math.abs(valE(y) - valE(x)) < 1e-9)) u.push(x)
  return u
}
const setTex = (xs: Exact[]) => `S = \\left\\{${setOf(xs).map(exactTex).join('; ')}\\right\\}`
/** the solutions of bx + c = ±w */
const twoRoots = (b: number, c: Exact, w: Exact): [Exact, Exact] => [mulE(subE(w, c), exact(1, b)), mulE(subE(negE(w), c), exact(1, b))]
const plug = (f: (x: number) => number, xs: Exact[]) => xs.every((x) => Math.abs(f(valE(x))) < 1e-7)
const ask = (eq: string) => `Rezolvați în $\\mathbb{R}$ ecuația $${eq}$.`
const dec10 = (n: number) => qDec(q(n, 10))

/** p. 81, test 1, I.1; p. 82, test 2, I.1; p. 83, test 3, I.1: a x² ± b = c */
export function linearInSquare(rng: Rng): Made {
  const a = int(rng, 2, 5), t = int(rng, 2, 9)
  const b = pick(rng, [1, -1]) * int(rng, 2, 20)
  const bb = Math.max(b, -a * t * t)
  const c = a * t * t + bb
  const x = exact(t, 1)
  return {
    text: ask(`${poly([[a, 'x^2'], [bb, '']])} = ${c}`),
    solution: lines(
      `Izolăm termenul cu $x^2$: $${a}x^2 = ${c}${bb < 0 ? ' + ' + -bb : ' - ' + bb}$, adică $${a}x^2 = ${a * t * t}$.`,
      `Împărțim la $${a}$: $x^2 = ${t * t}$, deci $x = \\pm\\sqrt{${t * t}} = \\pm ${t}$.`,
      show(setTex([x, negE(x)])),
    ),
    verify: () => plug((v) => a * v * v + bb - c, [x, negE(x)]),
  }
}

/** p. 83, test 3, I.2: a root as the coefficient of x² */
export function rootCoefficient(rng: Rng): Made {
  const a = pick(rng, NS), t = int(rng, 2, 4)
  const b = a * t ** 4
  const x = exact(t, 1)
  return {
    text: ask(`\\sqrt{${a}}x^2 = \\sqrt{${b}}`),
    solution: lines(
      `Împărțim la $\\sqrt{${a}}$: $x^2 = \\frac{\\sqrt{${b}}}{\\sqrt{${a}}} = \\sqrt{\\frac{${b}}{${a}}} = \\sqrt{${t ** 4}} = ${t * t}$.`,
      `Deci $x = \\pm\\sqrt{${t * t}} = \\pm ${t}$.`,
      show(setTex([x, negE(x)])),
    ),
    verify: () => plug((v) => Math.sqrt(a) * v * v - Math.sqrt(b), [x, negE(x)]),
  }
}

/** p. 81, test 1, I.2; p. 82, test 2, I.2: a proportion with x² in a numerator or in a denominator */
export function proportionWithSquare(rng: Rng): Made {
  const A = int(rng, 2, 5), D = int(rng, 2, 9), t = int(rng, 2, 8)
  const N = A * D * t * t
  const divs: number[] = []
  for (let d = 3; d <= 70; d++) if (N % d === 0) divs.push(d)
  const B = pick(rng, divs), C = N / B
  const x = exact(t, 1)
  const inNum = rng() < 0.5
  const eq = inNum ? `\\frac{${A}x^2}{${B}} = \\frac{${C}}{${D}}` : `\\frac{${A}}{${B}} = \\frac{${C}}{${D}x^2}`
  return {
    text: ask(eq),
    solution: lines(
      inNum ? '' : 'Pentru ca fracția din dreapta să existe, $x \\neq 0$.',
      `Înmulțim în cruce: $${inNum ? `${A}x^2 \\cdot ${D} = ${B} \\cdot ${C}` : `${A} \\cdot ${D}x^2 = ${B} \\cdot ${C}`}$, adică $${A * D}x^2 = ${B * C}$.`,
      `Deci $x^2 = ${t * t}$ și $x = \\pm ${t}$.`,
      show(setTex([x, negE(x)])),
    ),
    verify: () => plug((v) => (inNum ? (A * v * v) / B - C / D : A / B - C / (D * v * v)), [x, negE(x)]),
  }
}

/** p. 81, test 1, II.2, II.3; p. 83, test 3, I.3, I.4: a(bx + c)² ± d = e */
export function outerCoefficient(rng: Rng): Made {
  const a = int(rng, 2, 5), b = int(rng, 1, 3), c = nonZero(rng, -7, 7), t = int(rng, 2, 7)
  const v1 = rng() < 0.5
  const s = pick(rng, [1, -1]), d = int(rng, 3, 40)
  const e2 = int(rng, 3, 40)
  const e = v1 ? a * t * t + s * d : e2
  const dd = a * t * t + e2
  const text = v1 ? `${a}\\left(${poly([[b, 'x'], [c, '']])}\\right)^2 ${s < 0 ? '-' : '+'} ${d} = ${e}` : `${dd} - ${a}\\left(${poly([[b, 'x'], [c, '']])}\\right)^2 = ${e}`
  const lin = poly([[b, 'x'], [c, '']])
  const [x1, x2] = twoRoots(b, exact(c, 1), exact(t, 1))
  return {
    text: ask(text),
    solution: lines(
      v1
        ? `Izolăm pătratul: $${a}\\left(${lin}\\right)^2 = ${e} ${s < 0 ? '+' : '-'} ${d} = ${a * t * t}$, deci $\\left(${lin}\\right)^2 = ${t * t}$.`
        : `Izolăm pătratul: $${a}\\left(${lin}\\right)^2 = ${dd} - ${e} = ${a * t * t}$, deci $\\left(${lin}\\right)^2 = ${t * t}$.`,
      `Extragem rădăcina: $${lin} = ${t}$ sau $${lin} = -${t}$.`,
      `Din prima: $x = ${exactTex(x1)}$; din a doua: $x = ${exactTex(x2)}$.`,
      show(setTex([x1, x2])),
    ),
    verify: () => plug((v) => (v1 ? a * (b * v + c) ** 2 + s * d - e : dd - a * (b * v + c) ** 2 - e), [x1, x2]),
  }
}

/** p. 81, test 1, II.1; p. 82, test 2, I.4, II.1: (k(rx + s)) / m = n / (rx + s) */
export function proportionRational(rng: Rng): Made {
  const k = int(rng, 1, 5), r = int(rng, 1, 3), s = nonZero(rng, -6, 6), m = int(rng, 2, 9)
  const ts = [2, 3, 4, 5, 6, 7, 8, 9].filter((t) => (k * t * t) % m === 0)
  const t = pick(rng, ts)
  const n = (k * t * t) / m
  const u = poly([[r, 'x'], [s, '']])
  const [x1, x2] = twoRoots(r, exact(s, 1), exact(t, 1))
  return {
    text: ask(`\\frac{${poly([[k * r, 'x'], [k * s, '']])}}{${m}} = \\frac{${n}}{${u}}`),
    solution: lines(
      `Condiția de existență: $${u} \\neq 0$. Numărătorul din stânga este $${k === 1 ? '' : k}\\left(${u}\\right)$.`,
      `Înmulțim în cruce: $${k === 1 ? '' : k}\\left(${u}\\right)^2 = ${m} \\cdot ${n} = ${m * n}$, deci $\\left(${u}\\right)^2 = ${t * t}$.`,
      `Atunci $${u} = ${t}$ sau $${u} = -${t}$, adică $x = ${exactTex(x1)}$ sau $x = ${exactTex(x2)}$.`,
      show(setTex([x1, x2])),
    ),
    verify: () => plug((v) => (k * (r * v + s)) / m - n / (r * v + s), [x1, x2]),
  }
}

/** p. 82, test 2, I.5; p. 83, test 3, I.6, II.4: (c(rx + s)) / √m = c'√m / (rx + s) */
export function proportionRoot(rng: Rng): Made {
  const c = int(rng, 1, 3), m = pick(rng, PR), j = int(rng, 1, 2), r = int(rng, 1, 3), s = nonZero(rng, -6, 6)
  const c2 = c * m * j * j, t = m * j
  const u = poly([[r, 'x'], [s, '']])
  const [x1, x2] = twoRoots(r, exact(s, 1), exact(t, 1))
  return {
    text: ask(`\\frac{${c === 1 ? u : `${c}\\left(${u}\\right)`}}{\\sqrt{${m}}} = \\frac{${c2}\\sqrt{${m}}}{${u}}`),
    solution: lines(
      `Condiția de existență: $${u} \\neq 0$. Înmulțim în cruce și folosim $\\sqrt{${m}} \\cdot \\sqrt{${m}} = ${m}$:`,
      show(`${c === 1 ? '' : c}\\left(${u}\\right)^2 = ${c2} \\cdot ${m} = ${c * t * t} \\Rightarrow \\left(${u}\\right)^2 = ${t * t}`),
      `Atunci $${u} = ${t}$ sau $${u} = -${t}$, adică $x = ${exactTex(x1)}$ sau $x = ${exactTex(x2)}$.`,
      show(setTex([x1, x2])),
    ),
    verify: () => plug((v) => (c * (r * v + s)) / Math.sqrt(m) - (c2 * Math.sqrt(m)) / (r * v + s), [x1, x2]),
  }
}

/** p. 83, test 3, I.5: x² on both sides, with a bracket */
export function squaresBothSides(rng: Rng): Made {
  const qq = int(rng, 1, 2), p = qq + int(rng, 1, 3), b = int(rng, 1, 8), c = nonZero(rng, -9, 9), t = int(rng, 2, 7)
  const d = (p - qq) * t * t - p * b + c
  const x = exact(t, 1)
  return {
    text: ask(`${p}\\left(x^2 - ${b}\\right) ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${poly([[qq, 'x^2'], [d, '']])}`),
    solution: lines(
      `Desfacem paranteza: $${p}x^2 - ${p * b} ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${poly([[qq, 'x^2'], [d, '']])}$.`,
      `Grupăm termenii cu $x^2$ în stânga și numerele în dreapta: $${poly([[p - qq, 'x^2']])} = ${(p - qq) * t * t}$.`,
      `Deci $x^2 = ${t * t}$ și $x = \\pm ${t}$.`,
      show(setTex([x, negE(x)])),
    ),
    verify: () => plug((v) => p * (v * v - b) + c - (qq * v * v + d), [x, negE(x)]),
  }
}

/** p. 83, test 3, II.1, II.3: decimals in the denominators of the coefficient of x² */
export function decimalSquare(rng: Rng): Made {
  const cand: [number, number][] = []
  for (let D = 5; D <= 60; D++) for (let t = 2; t <= 9; t++) if (D % 10 !== 0 && (100 * t * t) % D === 0 && (100 * t * t) / D >= 6) cand.push([D, t])
  const [D, t] = pick(rng, cand)
  const V = (100 * t * t) / D
  const x = exact(t, 1)
  const variant = rng() < 0.5
  const kk = int(rng, 2, 3)
  const e = int(rng, 1, V - 3)
  const w = V - e
  const lead = `\\frac{1}{${dec10(D)}}x^2`
  if (variant) {
    const f = w
    return {
      text: ask(`${lead} - ${dec10(e)} = ${dec10(f)}`),
      solution: lines(
        `Izolăm termenul cu $x^2$: $\\frac{1}{${dec10(D)}}x^2 = ${dec10(f)} + ${dec10(e)} = ${dec10(V)}$.`,
        `Înmulțim cu $${dec10(D)}$: $x^2 = ${dec10(D)} \\cdot ${dec10(V)} = ${t * t}$, deci $x = \\pm ${t}$.`,
        show(setTex([x, negE(x)])),
      ),
      verify: () => plug((v) => (v * v * 10) / D - e / 10 - f / 10, [x, negE(x)]),
    }
  }
  const f = int(rng, 1, kk * w - 1), g = kk * w - f
  return {
    text: ask(`${kk}\\left(${lead} - ${dec10(e)}\\right) - ${dec10(g)} = ${dec10(f)}`),
    solution: lines(
      `Izolăm paranteza: $${kk}\\left(${lead} - ${dec10(e)}\\right) = ${dec10(f)} + ${dec10(g)} = ${dec10(f + g)}$, deci $${lead} - ${dec10(e)} = ${dec10(w)}$.`,
      `Atunci $\\frac{1}{${dec10(D)}}x^2 = ${dec10(w)} + ${dec10(e)} = ${dec10(V)}$ și $x^2 = ${dec10(D)} \\cdot ${dec10(V)} = ${t * t}$.`,
      `Deci $x = \\pm ${t}$.`,
      show(setTex([x, negE(x)])),
    ),
    verify: () => plug((v) => kk * ((v * v * 10) / D - e / 10) - g / 10 - f / 10, [x, negE(x)]),
  }
}

/** p. 81, test 1, I.4; p. 82, test 2, I.6; p. 83, test 3, II.2: a x² = (a bracket of roots)², with a root as common factor */
export function rootSquareCoefficient(rng: Rng): Made {
  const a = pick(rng, [1, 2, 3, 5, 6, 7, 10])
  const m = pick(rng, PR.filter((x) => a === 1 || (a % x !== 0)))
  const pp = nonZero(rng, -3, 3), qc = nonZero(rng, -3, 3)
  const w = addExact(exact(pp, 1), rtE(qc, m))
  const u = mulE(rtE(1, a), w)
  const x1 = w, x2 = negE(w)
  const wt = exactTex(w), ut = exactTex(u)
  return {
    text: ask(`${a === 1 ? '' : a}x^2 = \\left(${ut}\\right)^2`),
    solution: lines(
      a === 1
        ? 'Extragem rădăcina pătrată din ambii membri.'
        : `Scoatem factorul comun $\\sqrt{${a}}$ din paranteză: $${ut} = \\sqrt{${a}}\\left(${wt}\\right)$, deci $\\left(${ut}\\right)^2 = ${a}\\left(${wt}\\right)^2$.`,
      a === 1 ? '' : `Ecuația devine $${a}x^2 = ${a}\\left(${wt}\\right)^2$, deci $x^2 = \\left(${wt}\\right)^2$.`,
      `Atunci $x = \\pm\\left(${wt}\\right)$.`,
      show(setTex([x1, x2])),
    ),
    verify: () => plug((v) => a * v * v - (Math.sqrt(a) * (pp + qc * Math.sqrt(m))) ** 2, [x1, x2]),
  }
}

/** p. 81, test 1, I.6, II.4; p. 82, test 2, II.2: (px + q√m)² = s²m */
export function squareOfRootBinomial(rng: Rng): Made {
  const p = int(rng, 1, 3), qc = nonZero(rng, -4, 4), m = pick(rng, [2, 3, 5]), s = int(rng, 2, 6)
  const lin = `${p === 1 ? '' : p}x ${qc < 0 ? '-' : '+'} ${kr(Math.abs(qc), m)}`
  const x1 = exact(s - qc, p, m), x2 = exact(-s - qc, p, m)
  return {
    text: ask(`\\left(${lin}\\right)^2 = ${s * s * m}`),
    solution: lines(
      `Extragem rădăcina: $${lin} = \\pm\\sqrt{${s * s * m}} = \\pm ${kr(s, m)}$.`,
      `Din $${lin} = ${kr(s, m)}$ obținem $${p === 1 ? '' : p}x = ${exactTex(exact(s - qc, 1, m))}$, deci $x = ${exactTex(x1)}$.`,
      `Din $${lin} = -${kr(s, m)}$ obținem $${p === 1 ? '' : p}x = ${exactTex(exact(-s - qc, 1, m))}$, deci $x = ${exactTex(x2)}$.`,
      show(setTex([x1, x2])),
    ),
    verify: () => plug((v) => (p * v + qc * Math.sqrt(m)) ** 2 - s * s * m, [x1, x2]),
  }
}

/** p. 82, test 2, II.3, II.4: k²(x + b)² = (kc)² with roots */
export function squaredProportionalSquares(rng: Rng): Made {
  const k = int(rng, 1, 4), m = pick(rng, [2, 3, 5])
  const beta = nonZero(rng, -2, 2), e = nonZero(rng, -3, 3), r = nonZero(rng, -3, 3)
  const bE = rtE(beta, m), cE = addExact(rtE(e, m), exact(r, 1))
  const kc = radFirst(mulE(cE, exact(k, 1)))
  const x1 = subE(cE, bE), x2 = subE(negE(cE), bE)
  const bt = `x ${beta < 0 ? '-' : '+'} ${kr(Math.abs(beta), m)}`
  return {
    text: ask(`${k === 1 ? '' : k * k}\\left(${bt}\\right)^2 = \\left(${kc}\\right)^2`),
    solution: lines(
      k === 1 ? 'Extragem rădăcina pătrată din ambii membri.' : `Scriem $${k * k}\\left(${bt}\\right)^2 = \\left(${k}\\left(${bt}\\right)\\right)^2$, apoi extragem rădăcina pătrată din ambii membri.`,
      k === 1 ? '' : `$${k}\\left(${bt}\\right) = \\pm\\left(${kc}\\right)$, deci $${bt} = \\pm\\left(${radFirst(cE)}\\right)$.`,
      `Din semnul plus: $x = ${radFirst(cE)} ${beta < 0 ? '+' : '-'} ${kr(Math.abs(beta), m)} = ${exactTex(x1)}$; din semnul minus: $x = ${exactTex(x2)}$.`,
      show(setTex([x1, x2])),
    ),
    verify: () => plug((v) => (k * (v + beta * Math.sqrt(m))) ** 2 - (k * (e * Math.sqrt(m) + r)) ** 2, [x1, x2]),
  }
}

/** p. 82, test 2, I.5: (x + p√m) / a = b / (x + p√m) */
export function rootProportion(rng: Rng): Made {
  const m = pick(rng, [2, 3, 5]), p = nonZero(rng, -3, 3), s = int(rng, 2, 6)
  const divs = [2, 3, 4, 5, 6, 7, 8, 9].filter((d) => (s * s * m) % d === 0)
  const a = pick(rng, divs), b = (s * s * m) / a
  const u = `x ${p < 0 ? '-' : '+'} ${kr(Math.abs(p), m)}`
  const x1 = exact(s - p, 1, m), x2 = exact(-s - p, 1, m)
  return {
    text: ask(`\\frac{${u}}{${a}} = \\frac{${b}}{${u}}`),
    solution: lines(
      `Condiția de existență: $${u} \\neq 0$. Înmulțim în cruce: $\\left(${u}\\right)^2 = ${a} \\cdot ${b} = ${s * s * m}$.`,
      `Extragem rădăcina: $${u} = \\pm\\sqrt{${s * s * m}} = \\pm ${kr(s, m)}$.`,
      `Deci $x = ${exactTex(x1)}$ sau $x = ${exactTex(x2)}$.`,
      show(setTex([x1, x2])),
    ),
    verify: () => plug((v) => (v + p * Math.sqrt(m)) / a - b / (v + p * Math.sqrt(m)), [x1, x2]),
  }
}

/** p. 82, test 2, III.1; p. 81, test 1, III.2; p. 83, test 3, III.1: a(x + b)² = (…)² where a is not a perfect square */
export function coefficientNotSquare(rng: Rng): Made {
  const n = pick(rng, [2, 3, 5]), k = int(rng, 1, 3), a = k * k * n, m = pick(rng, [2, 3, 5])
  const al = nonZero(rng, -3, 3), be = nonZero(rng, -3, 3)
  const w = addExact(exact(al, 1), rtE(be, m))
  const u = mulE(rtE(k, n), w)
  const rad = rng() < 0.5
  const b = rad ? nonZero(rng, -3, 3) : nonZero(rng, -3, 3)
  const bE = rad ? rtE(b, 2) : exact(b, 1)
  const bt = `x ${b < 0 ? '-' : '+'} ${rad ? kr(Math.abs(b), 2) : Math.abs(b)}`
  const x1 = subE(w, bE), x2 = subE(negE(w), bE)
  const ut = radFirst(u), wt = exactTex(w)
  return {
    text: ask(`${a}\\left(${bt}\\right)^2 = \\left(${ut}\\right)^2`),
    solution: lines(
      `Scoatem factorul comun $${kr(k, n)}$ din paranteza din dreapta: $${ut} = ${kr(k, n)}\\left(${wt}\\right)$. Cum $\\left(${kr(k, n)}\\right)^2 = ${a}$, ecuația devine $${a}\\left(${bt}\\right)^2 = ${a}\\left(${wt}\\right)^2$.`,
      `Împărțim la $${a}$: $\\left(${bt}\\right)^2 = \\left(${wt}\\right)^2$, deci $${bt} = \\pm\\left(${wt}\\right)$.`,
      `Din semnul plus: $x = ${exactTex(x1)}$; din semnul minus: $x = ${exactTex(x2)}$.`,
      show(setTex([x1, x2])),
    ),
    verify: () => plug((v) => a * (v + (rad ? b * Math.sqrt(2) : b)) ** 2 - (k * Math.sqrt(n) * (al + be * Math.sqrt(m))) ** 2, [x1, x2]),
  }
}

/** p. 83, test 3, III.2: (ax + b)² equal to a combination of roots of squares */
export function squareEqualsModuli(rng: Rng): Made {
  const m = pick(rng, NS), c = int(rng, 1, 3), w = int(rng, 1, 2), u = c * w
  const z = Math.ceil(w * Math.sqrt(m)) + int(rng, 0, 2), t = int(rng, 1, 5)
  const v = t * t + c * z
  const a = int(rng, 1, 3), b = nonZero(rng, -8, 8)
  const x1 = exact(-b + t, a), x2 = exact(-b - t, a)
  const lin = poly([[a, 'x'], [b, '']])
  return {
    text: ask(`\\left(${lin}\\right)^2 = \\sqrt{\\left(${kr(u, m)} - ${v}\\right)^2} - ${c === 1 ? '' : c}\\sqrt{\\left(${kr(w, m)} - ${z}\\right)^2}`),
    solution: lines(
      `Folosim $\\sqrt{y^2} = |y|$. Cum $${kr(u, m)} < ${v}$ (deoarece $${u * u * m} < ${v * v}$), primul radical este $${v} - ${kr(u, m)}$. Cum $${kr(w, m)} < ${z}$ (deoarece $${w * w * m} < ${z * z}$), al doilea este $${z} - ${kr(w, m)}$.`,
      show(`\\left(${lin}\\right)^2 = ${v} - ${kr(u, m)} - ${c === 1 ? '' : c}\\left(${z} - ${kr(w, m)}\\right) = ${v} - ${kr(u, m)} - ${c * z} + ${kr(u, m)} = ${t * t}`),
      `Atunci $${lin} = ${t}$ sau $${lin} = -${t}$, deci $x = ${exactTex(x1)}$ sau $x = ${exactTex(x2)}$.`,
      show(setTex([x1, x2])),
    ),
    verify: () => plug((val) => (a * val + b) ** 2 - (Math.abs(u * Math.sqrt(m) - v) - c * Math.abs(w * Math.sqrt(m) - z)), [x1, x2]),
  }
}

/** p. 82, test 2, III.2: a product of binomials with roots equal to a sum with x, the terms with x cancel */
export function productEqualsLinear(rng: Rng): Made {
  for (;;) {
    const m = pick(rng, NS), p = nonZero(rng, -4, 4), qc = nonZero(rng, -4, 4), s = p + qc, t = int(rng, 2, 9)
    const r = t * t + p * qc * m
    if (s === 0 || r < 1) continue
    const x = exact(t, 1)
    const lhs = `\\left(x ${p < 0 ? '-' : '+'} ${kr(Math.abs(p), m)}\\right)\\left(x ${qc < 0 ? '-' : '+'} ${kr(Math.abs(qc), m)}\\right)`
    return {
      text: ask(`${lhs} = ${r} ${s < 0 ? '-' : '+'} \\sqrt{${s * s * m}}x`),
      solution: lines(
        `Desfacem parantezele: $x^2 ${s < 0 ? '-' : '+'} ${kr(Math.abs(s), m)}x ${p * qc < 0 ? '-' : '+'} ${Math.abs(p * qc * m)} = ${r} ${s < 0 ? '-' : '+'} \\sqrt{${s * s * m}}x$.`,
        `Cum $\\sqrt{${s * s * m}} = ${kr(Math.abs(s), m)}$, termenii cu $x$ se reduc: $x^2 = ${r} ${p * qc < 0 ? '+' : '-'} ${Math.abs(p * qc * m)} = ${t * t}$.`,
        `Deci $x = \\pm ${t}$.`,
        show(setTex([x, negE(x)])),
      ),
      verify: () => plug((v) => (v + p * Math.sqrt(m)) * (v + qc * Math.sqrt(m)) - (r + s * Math.sqrt(m) * v), [x, negE(x)]),
    }
  }
}

// ───────────────────────────── the kinds ─────────────────────────────

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-h-addsub', label: 'Teste de recapitulare: adunarea și scăderea radicalilor (Mate 2000+)', topic: 'Algebră', joins: 'vii-real-add-sub',
    forms: {
      1: [],
      2: [rootsOfPowers, pythagoreanRoots, nestedRoots, likeRootsSum, bracketsTwoRoots, moduliSum],
      3: [fractionsSameRoot, absAndRootMean, rootsOfSquaresDifference, binomialProductsAndRoot],
    },
  },
  {
    id: 'vii-m2000-h-muldiv', label: 'Teste de recapitulare: produse și câturi de radicali (Mate 2000+)', topic: 'Algebră', joins: 'vii-real-mul-div',
    forms: {
      1: [],
      2: [productsOfRoots, rootTimesBracket],
      3: [bracketOfFractionsDivided, bracketTimesRoot, nestedBrackets, geometricMeanProducts, geometricMeanZero, binomialFractionsProduct],
    },
  },
  {
    id: 'vii-m2000-h-sqeq', label: 'Teste de recapitulare: ecuații de forma x² = a (Mate 2000+)', topic: 'Algebră', joins: 'vii-square-equation',
    forms: {
      1: [],
      2: [rootCoefficient, proportionWithSquare, outerCoefficient, proportionRational, proportionRoot, squaresBothSides, decimalSquare, rootSquareCoefficient, squareOfRootBinomial, squaredProportionalSquares, rootProportion],
      3: [coefficientNotSquare, squareEqualsModuli, productEqualsLinear],
    },
  },
]
