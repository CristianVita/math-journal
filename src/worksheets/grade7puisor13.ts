// Grade VII algebra after the workbook "cu puișorul", photographed by the user on 5 December 2026
// (`clasa7\Culegerea cu puisorul\Algebra\3 Ecuatii si sisteme de ecuatii liniare (p. 39-48)`): lesson 3.4, word
// problems solved with equations or systems of linear equations (pp. 44–47). One new kind, `vii-eq-problems`.
// Levels by the stars: ex. 1–2 have *, ex. 3–36 have **, ex. 37–46 have ***. Ex. 36 (the nuts) shares its form with
// ex. 38 and 40 at level 3. Left out: ex. 7, 13–16, 20, 21 (other number puzzles, squares, digits) and the geometry
// with radicals (ex. 27, 28, 30), which belong to the geometry lessons. Each form names its exercises; the numbers
// are drawn from lists of good answers, built once, so no loop can run forever.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { de, int, pick, shuffle, type Rng } from './tex'
import { q, qAdd, qDec, qDiv, qMul, qSub, qTex, qVal, type Q } from './ratUtil'
import { close, lines } from './grade7puisor5'

// ───────────────────────────── helpers ─────────────────────────────

/** a list computed on first use */
const memo = <T,>(f: () => T[]): (() => T[]) => { let c: T[] | undefined; return () => (c ??= f()) }
const range = (a: number, b: number, step = 1) => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, i) => a + i * step)
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
/** the coefficient before a letter: 1 → "", −1 → "-" */
const cf = (k: number) => (k === 1 ? '' : k === -1 ? '-' : String(k))
/** a term after another: " + 3", " - 3", "" */
const sg = (k: number) => (k === 0 ? '' : k > 0 ? ` + ${k}` : ` - ${-k}`)
const finite = (d: number) => { while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1 }
/** a rational as a short decimal when it has one, else as a fraction */
const num = (x: Q) => (finite(x[1]) ? qDec(x) : qTex(x))
/** a fraction before a letter: 1 → "" */
const cfQ = (x: Q) => (x[0] === x[1] ? '' : qTex(x))
const isInt = (x: Q) => x[1] === 1
const ani = (n: number) => (n === 1 ? '1 an' : `${de(n)} ani`)
const ore = (n: number) => (n === 1 ? 'o oră' : `${de(n)} ore`)
const lei = (x: Q | number) => {
  const v: Q = typeof x === 'number' ? q(x) : x
  if (!isInt(v)) return `$${qDec(v)}$ lei`
  return v[0] === 1 ? '1 leu' : `${de(v[0])} lei`
}
const minute = (x: Q) => (isInt(x) ? (x[0] === 1 ? 'un minut' : `${de(x[0])} minute`) : `$${qDec(x)}$ minute`)
/** a duration in whole minutes, in words: "o oră și 20 de minute" */
function duration(min: number): string {
  const h = Math.floor(min / 60), m = min % 60
  const hs = h === 0 ? '' : h === 1 ? 'o oră' : `${de(h)} ore`
  const ms = m === 0 ? '' : m === 1 ? 'un minut' : `${de(m)} minute`
  return hs && ms ? `${hs} și ${ms}` : hs || ms
}
const WORD: Record<number, string> = { 2: 'două', 3: 'trei', 4: 'patru', 5: 'cinci', 6: 'șase', 7: 'șapte', 8: 'opt', 9: 'nouă', 10: 'zece' }
const MULT: Record<number, string> = { 2: 'dublul', 3: 'triplul', 4: 'împătritul' }
/** "x = 36 : 4 = 9" or "x = 36 · 8/9 = 32", from coef·x = rhs */
function divide(v: string, coef: Q, rhs: Q, dec = false): string {
  const res = qDiv(rhs, coef)
  if (isInt(coef) || (dec && finite(coef[1]) && finite(rhs[1]) && finite(res[1]))) {
    const c = qDec(coef)
    return `${v} = ${qDec(rhs)} : ${coef[0] < 0 ? `\\left(${c}\\right)` : c} = ${qDec(res)}`
  }
  return `${v} = ${num(rhs)} \\cdot ${qTex(q(coef[1], coef[0]))} = ${num(res)}`
}
/** x + y = N, ax + by = S, solved by substitution (a < b), for two kinds of things */
function sumSystem(a: number, b: number, N: number, S: number, x: number, y: number): string {
  return lines(
    `$$\\begin{cases} x + y = ${N} \\\\ ${cf(a)}x + ${cf(b)}y = ${S} \\end{cases}$$`,
    `Din prima ecuație $x = ${N} - y$. Înlocuim în a doua: $${cf(a)}(${N} - y) + ${cf(b)}y = ${S} \\Rightarrow ${a * N} - ${cf(a)}y + ${cf(b)}y = ${S} \\Rightarrow ${cf(b - a)}y = ${S - a * N}${b - a === 1 ? '' : ` \\Rightarrow y = ${y}`}$, iar $x = ${N} - ${y} = ${x}$.`,
  )
}

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 44, ex. 1: double and triple of a number */
export function multiplesDiff(rng: Rng): Made {
  const [a, b] = pick(rng, [[2, 3], [2, 4], [3, 4]] as const)
  const x = int(rng, 2, 60), d = (b - a) * x
  const A = MULT[a], B = MULT[b]
  const text = pick(rng, [
    `Să se afle un număr natural dacă ${A} lui este cu ${d} mai mic decât ${B} său.`,
    `Să se afle un număr natural dacă ${B} lui este cu ${d} mai mare decât ${A} său.`,
    `Să se afle un număr natural știind că, dacă adunăm ${d} la ${A} lui, obținem ${B} său.`,
  ])
  return {
    text,
    solution: lines(
      `Fie $x$ numărul căutat. ${cap(A)} lui este $${a}x$, iar ${B} său este $${b}x$.`,
      `$${a}x + ${d} = ${b}x \\Rightarrow ${b}x - ${a}x = ${d} \\Rightarrow ${cf(b - a)}x = ${d}${b - a === 1 ? '' : ` \\Rightarrow x = ${x}`}$.`,
      `Numărul este ${x}. Verificare: $${b} \\cdot ${x} - ${a} \\cdot ${x} = ${b * x} - ${a * x} = ${d}$.`,
    ),
    verify: () => b * x - a * x === d && x > 0,
  }
}

/** p. 44, ex. 2: consecutive (odd, even) numbers with a given sum */
export function consecutiveSum(rng: Rng): Made {
  const kind = pick(rng, ['impare', 'pare', 'naturale'] as const)
  const n = int(rng, 3, 5), step = kind === 'naturale' ? 1 : 2
  let x0 = int(rng, 1, 120)
  if (kind === 'impare' && x0 % 2 === 0) x0 += 1
  if (kind === 'pare' && x0 % 2 === 1) x0 += 1
  const xs = Array.from({ length: n }, (_, i) => x0 + i * step)
  const S = xs.reduce((s, v) => s + v, 0), c = (step * n * (n - 1)) / 2
  const terms = xs.map((_, i) => (i === 0 ? 'x' : `x + ${i * step}`))
  return {
    text: `Suma a ${WORD[n]} numere ${kind} consecutive este ${S}. Să se afle numerele.`,
    solution: lines(
      `Fie $x$ cel mai mic dintre numere. Numerele ${kind} consecutive sunt $${terms.join(', ')}$.`,
      `$${terms.map((t, i) => (i === 0 ? t : `(${t})`)).join(' + ')} = ${S} \\Rightarrow ${n}x + ${c} = ${S} \\Rightarrow ${n}x = ${S - c} \\Rightarrow x = ${x0}$.`,
      `Numerele sunt ${xs.slice(0, -1).join(', ')} și ${xs[n - 1]}. Verificare: $${xs.join(' + ')} = ${S}$.`,
    ),
    verify: () => xs.reduce((s, v) => s + v, 0) === S && xs.every((v, i) => i === 0 || v - xs[i - 1] === step)
      && xs.every((v) => (kind === 'impare' ? v % 2 === 1 : kind === 'pare' ? v % 2 === 0 : true)),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

const PART: [number, number, string][] = [[1, 2, 'jumătate din el'], [1, 4, 'un sfert din el'], [1, 5, 'o cincime din el'], [1, 3, 'o treime din el'], [3, 4, 'trei sferturi din el']]
const FR: [number, number][] = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [3, 8], [5, 8], [5, 6], [1, 6]]
const lcm = (a: number, b: number) => { let x = a, y = b; while (y) [x, y] = [y, x % y]; return (a * b) / x }

/** p. 44, ex. 3 and 4; p. 45, ex. 18 and 19: an unknown number */
export function numberConditions(rng: Rng): Made {
  const story = pick(rng, ['pct', 'frac', 'chain', 'back'] as const)
  if (story === 'pct') {
    const [fn, fd, fw] = pick(rng, PART)
    const p = pick(rng, [20, 25, 30, 40, 60, 70, 75, 80, 90].filter((v) => v * fd > 100 * fn))
    const P = q(p, 100), f = q(fn, fd), D = qSub(P, f)
    const step = lcm(P[1], fd), x = step * int(rng, 1, Math.max(1, Math.floor(400 / step)))
    const d = qVal(qMul(D, q(x)))
    return {
      text: `Să se afle un număr dacă $${p}\\%$ din el este cu ${d} mai mare decât ${fw}.`,
      solution: lines(
        `Fie $x$ numărul. $${p}\\%$ din $x$ înseamnă $\\frac{${p}}{100}x = ${cfQ(P) || '1'}x$, iar ${fw} înseamnă $${qTex(f)}x$.`,
        `$${qTex(P)}x - ${qTex(f)}x = ${d} \\Rightarrow ${qTex(D)}x = ${d} \\Rightarrow ${divide('x', D, q(d))}$.`,
        `Numărul este ${x}. Verificare: $${qTex(P)} \\cdot ${x} - ${qTex(f)} \\cdot ${x} = ${qVal(qMul(P, q(x)))} - ${qVal(qMul(f, q(x)))} = ${d}$.`,
      ),
      verify: () => close((p / 100) * x - (fn / fd) * x, d),
    }
  }
  if (story === 'frac') {
    const [f1, f2] = shuffle(rng, [...FR]).slice(0, 2).map(([a, b]) => q(a, b))
    const S = qAdd(f1, f2), step = lcm(f1[1], f2[1])
    const x = step * int(rng, 1, Math.max(1, Math.floor(200 / step)))
    const N = qVal(qMul(S, q(x))), y = qVal(qMul(f1, q(x)))
    return {
      text: `Să se afle un număr știind că dacă îl înmulțim cu $${qTex(f1)}$ se obține același rezultat ca atunci când scădem din ${N} $${qTex(f2)}$ din număr.`,
      solution: lines(
        'Fie $x$ numărul.',
        `$${qTex(f1)}x = ${N} - ${qTex(f2)}x \\Rightarrow ${qTex(f1)}x + ${qTex(f2)}x = ${N} \\Rightarrow ${cfQ(S)}x = ${N}${qVal(S) === 1 ? '' : ` \\Rightarrow ${divide('x', S, q(N))}`}$.`,
        `Numărul este ${x}. Verificare: $${qTex(f1)} \\cdot ${x} = ${y}$ și $${N} - ${qTex(f2)} \\cdot ${x} = ${N} - ${N - y} = ${y}$.`,
      ),
      verify: () => close(qVal(f1) * x, N - qVal(f2) * x),
    }
  }
  if (story === 'chain') {
    const k = int(rng, 2, 4), a = int(rng, 1, 9), m = int(rng, 2, 6), b = int(rng, 1, 9), c = int(rng, 2, 9), x = int(rng, 1, 20)
    const R = m * (k * x + a) + b, N = c * R
    return {
      text: `${cap(MULT[k])} unui număr a fost mărit cu ${a}, rezultatul obținut a fost înmulțit cu ${m} și apoi adunat cu ${b}. Împărțind ${N} la acest rezultat se obține câtul ${c}. Să se afle numărul necunoscut.`,
      solution: lines(
        `Fie $x$ numărul. Rezultatul este $${m}(${k}x + ${a}) + ${b}$, deci $${N} : [${m}(${k}x + ${a}) + ${b}] = ${c}$.`,
        `$${m}(${k}x + ${a}) + ${b} = ${N} : ${c} = ${R} \\Rightarrow ${m}(${k}x + ${a}) = ${R - b} \\Rightarrow ${k}x + ${a} = ${(R - b) / m} \\Rightarrow ${k}x = ${k * x} \\Rightarrow x = ${x}$.`,
        `Numărul este ${x}. Verificare: $${N} : (${m} \\cdot ${k * x + a} + ${b}) = ${N} : ${R} = ${c}$.`,
      ),
      verify: () => N / (m * (k * x + a) + b) === c,
    }
  }
  const k = int(rng, 2, 3), x = int(rng, 4, 30), a = int(rng, 1, Math.min(9, k * x - 1)), m = int(rng, 2, 9), r = int(rng, 2, 9)
  const base = m * (k * x - a)
  const b = ((base % r) || r) + r * int(rng, 0, 1)
  const T = base - b, R = T / r
  return {
    text: `${cap(MULT[k])} unui număr natural a fost micșorat cu ${a}, iar rezultatul obținut a fost mărit de ${m} ori. Scăzând ${b} din acest rezultat și apoi împărțind totul la ${r} se obține ${R}. Să se afle numărul.`,
    solution: lines(
      `Fie $x$ numărul. Obținem $[${m}(${k}x - ${a}) - ${b}] : ${r} = ${R}$.`,
      `$${m}(${k}x - ${a}) - ${b} = ${R * r} \\Rightarrow ${m}(${k}x - ${a}) = ${R * r + b} \\Rightarrow ${k}x - ${a} = ${k * x - a} \\Rightarrow ${k}x = ${k * x} \\Rightarrow x = ${x}$.`,
      `Numărul este ${x}. Verificare: $(${m} \\cdot ${k * x - a} - ${b}) : ${r} = ${T} : ${r} = ${R}$.`,
    ),
    verify: () => T > 0 && Number.isInteger(R) && (m * (k * x - a) - b) / r === R,
  }
}

const FAMILY = [
  { par: 'mamei', parN: 'mama', ch: 'fiului', chN: 'fiul' },
  { par: 'mamei', parN: 'mama', ch: 'fiicei', chN: 'fiica' },
  { par: 'tatălui', parN: 'tatăl', ch: 'fiului', chN: 'fiul' },
  { par: 'tatălui', parN: 'tatăl', ch: 'fiicei', chN: 'fiica' },
]
const AGES8 = memo(() => range(2, 4).flatMap((k) => range(1, 12).flatMap((s) => range(1, 15).map((n) => ({ k, s, n, M: k * (s + n) - n }))))
  .filter((c) => c.M >= 24 && c.M <= 50 && c.M - c.s >= 18))
const AGES23 = memo(() => range(1, 15).flatMap((f) => range(1, 5).flatMap((n) => range(3, 10).map((k) => ({ f, n, k, d: (k - 1) * (f + n) }))))
  .filter((c) => c.d >= 18 && c.d <= 40))
const AGES29 = memo(() => {
  const out: { F: number; a: number; b: number; k1: number; k2: number; M: number }[] = []
  for (const F of range(1, 15)) for (const a of range(1, 5)) for (const b of range(a + 1, 12)) for (const k1 of range(3, 9)) for (const k2 of range(2, k1 - 1)) {
    const M = k1 * (F + a) - a
    if (F * (k1 - k2) === (k2 - 1) * b - (k1 - 1) * a && M >= 22 && M <= 50 && M - F >= 18) out.push({ F, a, b, k1, k2, M })
  }
  return out
})

/** p. 45, ex. 8; p. 46, ex. 23 and 29: ages */
export function ages(rng: Rng): Made {
  const P = pick(rng, FAMILY)
  const story = pick(rng, [8, 23, 29] as const)
  if (story === 8) {
    const { k, s, n, M } = pick(rng, AGES8())
    return {
      text: `Peste câți ani vârsta ${P.par} va fi de ${WORD[k]} ori mai mare decât vârsta ${P.ch}, dacă în prezent au vârstele de ${ani(M)}, respectiv ${ani(s)}?`,
      solution: lines(
        `Fie $x$ numărul de ani căutat. Peste $x$ ani ${P.parN} va avea $${M} + x$ ani, iar ${P.chN} $${s} + x$ ani.`,
        `$${M} + x = ${k}(${s} + x) \\Rightarrow ${M} + x = ${k * s} + ${k}x \\Rightarrow ${M - k * s} = ${cf(k - 1)}x${k - 1 === 1 ? '' : ` \\Rightarrow x = ${n}`}$.`,
        `Peste ${ani(n)}. Verificare: $${M + n} = ${k} \\cdot ${s + n}$.`,
      ),
      verify: () => M + n === k * (s + n) && n > 0,
    }
  }
  if (story === 23) {
    const { f, n, k, d } = pick(rng, AGES23()), M = f + d
    return {
      text: `Vârsta ${P.par} este cu ${ani(d)} mai mare decât vârsta ${P.ch}. Peste ${ani(n)} ${P.chN} va avea vârsta de ${k} ori mai mică decât vârsta ${P.par}. Ce vârstă are fiecare?`,
      solution: lines(
        `Fie $x$ vârsta ${P.ch}; ${P.parN} are $x + ${d}$ ani. Peste ${ani(n)}, ${P.chN} va avea $x + ${n}$ ani, iar ${P.parN} $x + ${d + n}$ ani.`,
        `$x + ${d + n} = ${k}(x + ${n}) \\Rightarrow x + ${d + n} = ${k}x + ${k * n} \\Rightarrow ${d + n - k * n} = ${k - 1}x \\Rightarrow x = ${f}$.`,
        `${cap(P.chN)} are ${ani(f)}, iar ${P.parN} ${ani(M)}. Verificare: $${M} - ${f} = ${d}$ și $${M + n} = ${k} \\cdot ${f + n}$.`,
      ),
      verify: () => M - f === d && M + n === k * (f + n),
    }
  }
  const { F, a, b, k1, k2, M } = pick(rng, AGES29())
  const c1 = (k1 - 1) * a, c2 = (k2 - 1) * b
  return {
    text: `Să se afle vârsta ${P.par} și vârsta ${P.ch} știind că peste ${ani(a)} vârsta ${P.par} va fi de ${k1} ori mai mare, iar peste ${ani(b)} vârsta ${P.par} va fi de ${k2} ori mai mare decât vârsta ${P.ch}.`,
    solution: lines(
      `Fie $x$ vârsta ${P.par} și $y$ vârsta ${P.ch}.`,
      `$$\\begin{cases} x + ${a} = ${k1}(y + ${a}) \\\\ x + ${b} = ${k2}(y + ${b}) \\end{cases}$$`,
      `Din prima ecuație $x = ${k1}y + ${c1}$, din a doua $x = ${k2}y + ${c2}$.`,
      `$${k1}y + ${c1} = ${k2}y + ${c2} \\Rightarrow ${cf(k1 - k2)}y = ${c2 - c1}${k1 - k2 === 1 ? '' : ` \\Rightarrow y = ${F}`}$, iar $x = ${k1} \\cdot ${F} + ${c1} = ${M}$.`,
      `${cap(P.parN)} are ${ani(M)}, iar ${P.chN} ${ani(F)}. Verificare: $${M + a} = ${k1} \\cdot ${F + a}$ și $${M + b} = ${k2} \\cdot ${F + b}$.`,
    ),
    verify: () => M + a === k1 * (F + a) && M + b === k2 * (F + b),
  }
}

const VENUES = ['la delfinariu', 'la circ', 'la teatrul de păpuși', 'la grădina zoologică']
/** p. 46, ex. 24, 25, 26, 34 and 35: two kinds of things */
export function twoKinds(rng: Rng): Made {
  const story = pick(rng, ['flat', 'fruit', 'ticket', 'test', 'price'] as const)
  if (story === 'price') {
    const m = int(rng, 2, 15), p = int(rng, 2, 15)
    const a1 = int(rng, 1, 9), b1 = int(rng, 1, 9)
    const a2 = pick(rng, range(1, 9).filter((v) => v !== a1)), b2 = pick(rng, range(1, 9).filter((v) => v * a1 !== b1 * a2 && v !== b1))
    const S1 = a1 * m + b1 * p, S2 = a2 * m + b2 * p
    const D = b1 * a2 - b2 * a1, R = S1 * a2 - S2 * a1
    const [hi, lo] = D > 0 ? [[b1 * a2, S1 * a2], [b2 * a1, S2 * a1]] : [[b2 * a1, S2 * a1], [b1 * a2, S1 * a2]]
    const kg = (n: number) => `${n} kg`
    return {
      text: `Să se afle prețul unui kilogram de mere și al unui kilogram de pere dacă ${kg(a1)} de mere și ${kg(b1)} de pere costă ${lei(S1)}, iar ${kg(a2)} de mere și ${kg(b2)} de pere costă ${lei(S2)}.`,
      solution: lines(
        'Fie $x$ prețul unui kilogram de mere și $y$ prețul unui kilogram de pere, în lei.',
        `$$\\begin{cases} ${cf(a1)}x + ${cf(b1)}y = ${S1} \\\\ ${cf(a2)}x + ${cf(b2)}y = ${S2} \\end{cases}$$`,
        `Înmulțim prima ecuație cu $${a2}$ și a doua cu $${a1}$, ca $x$ să aibă același coeficient: $${a1 * a2}x + ${b1 * a2}y = ${S1 * a2}$ și $${a1 * a2}x + ${b2 * a1}y = ${S2 * a1}$.`,
        `Scădem: $${hi[0] - lo[0] === 1 ? '' : hi[0] - lo[0]}y = ${hi[1] - lo[1]}${Math.abs(D) === 1 ? '' : ` \\Rightarrow y = ${p}`}$; apoi $${cf(a1)}x + ${b1 * p} = ${S1} \\Rightarrow ${cf(a1)}x = ${S1 - b1 * p}${a1 === 1 ? '' : ` \\Rightarrow x = ${m}`}$.`,
        `Un kilogram de mere costă ${lei(m)}, iar unul de pere ${lei(p)}.`,
      ),
      verify: () => a1 * m + b1 * p === S1 && a2 * m + b2 * p === S2 && D !== 0 && Math.abs(R) === Math.abs(D) * p,
    }
  }
  if (story === 'test') {
    const N = int(rng, 10, 30), a = int(rng, 3, 10), b = int(rng, 1, 3)
    const x = pick(rng, range(1, N).filter((v) => a * v - b * (N - v) > 0)), P = a * x - b * (N - x)
    const pts = (n: number) => (n === 1 ? 'un punct' : `${de(n)} puncte`)
    return {
      text: `Un test are ${de(N)} probleme. Pentru o problemă rezolvată corect, un elev primește ${pts(a)}, iar pentru o problemă rezolvată greșit pierde ${pts(b)}. Câte probleme a rezolvat corect un elev care a primit ${pts(P)} la test, dacă a lucrat toate problemele?`,
      solution: lines(
        `Fie $x$ numărul problemelor rezolvate corect; cele greșite sunt $${N} - x$.`,
        `$${a}x - ${cf(b)}(${N} - x) = ${P} \\Rightarrow ${a}x - ${b * N} + ${cf(b)}x = ${P} \\Rightarrow ${a + b}x = ${P + b * N} \\Rightarrow x = ${x}$.`,
        `Elevul a rezolvat corect ${de(x)} ${x === 1 ? 'problemă' : 'probleme'}. Verificare: $${a} \\cdot ${x} - ${b} \\cdot ${N - x} = ${P}$.`,
      ),
      verify: () => a * x - b * (N - x) === P && x >= 0 && x <= N,
    }
  }
  if (story === 'flat') {
    const [a, b] = pick(rng, [[2, 3], [2, 4], [3, 4], [1, 3]] as const)
    const x = int(rng, 3, 50), y = int(rng, 3, 50), N = x + y, C = a * x + b * y
    return {
      text: `Într-un bloc sunt ${de(N)} apartamente. Știind că sunt doar apartamente de ${a} și de ${b} camere și că în bloc sunt ${de(C)} camere, să se afle câte apartamente de fiecare tip sunt.`,
      solution: lines(
        `Fie $x$ numărul apartamentelor cu ${a === 1 ? 'o cameră' : `${a} camere`} și $y$ al celor cu ${b} camere.`,
        sumSystem(a, b, N, C, x, y),
        `Sunt ${de(x)} apartamente de ${a === 1 ? 'o cameră' : `${a} camere`} și ${de(y)} apartamente de ${b} camere. Verificare: $${a} \\cdot ${x} + ${b} \\cdot ${y} = ${C}$.`,
      ),
      verify: () => x + y === N && a * x + b * y === C,
    }
  }
  if (story === 'fruit') {
    const a = int(rng, 2, 9), b = int(rng, a + 1, 12), x = int(rng, 2, 30), y = int(rng, 2, 30), N = x + y, S = a * x + b * y
    return {
      text: `Pe ${N} kg de fructe de două calități s-a plătit suma de ${lei(S)}. Ce cantități din fiecare calitate s-au cumpărat dacă prima calitate costă ${a} lei/kg, iar a doua costă ${b} lei/kg?`,
      solution: lines(
        'Fie $x$ cantitatea din prima calitate și $y$ cantitatea din a doua, în kilograme.',
        sumSystem(a, b, N, S, x, y),
        `S-au cumpărat ${x} kg din prima calitate și ${y} kg din a doua. Verificare: $${a} \\cdot ${x} + ${b} \\cdot ${y} = ${S}$.`,
      ),
      verify: () => x + y === N && a * x + b * y === S,
    }
  }
  const a = int(rng, 3, 15), b = int(rng, a + 2, 40), x = int(rng, 2, 25), y = int(rng, 1, 15), N = x + y, S = a * x + b * y
  const place = pick(rng, VENUES)
  return {
    text: `Pentru vizionarea unui spectacol ${place} un copil plătește ${lei(a)}, iar un adult ${lei(b)}. Un grup de ${de(N)} persoane a plătit ${lei(S)}. Câți adulți și câți copii erau în grup?`,
    solution: lines(
      'Fie $x$ numărul copiilor și $y$ numărul adulților.',
      sumSystem(a, b, N, S, x, y),
      `În grup erau ${y === 1 ? 'un adult' : `${de(y)} adulți`} și ${de(x)} copii. Verificare: $${a} \\cdot ${x} + ${b} \\cdot ${y} = ${S}$.`,
    ),
    verify: () => x + y === N && a * x + b * y === S,
  }
}

const ITEMS = [
  { ind: 'o carte', def: 'cartea' }, { ind: 'un stilou', def: 'stiloul' }, { ind: 'o minge', def: 'mingea' },
  { ind: 'un ghiozdan', def: 'ghiozdanul' }, { ind: 'o geacă', def: 'geaca' }, { ind: 'un fular', def: 'fularul' },
  { ind: 'o lampă', def: 'lampa' }, { ind: 'un penar', def: 'penarul' },
]
const GOODS = [
  { gen: 'unui telefon', def: 'telefonul', of: 'telefonului' }, { gen: 'unei biciclete', def: 'bicicleta', of: 'bicicletei' },
  { gen: 'unui televizor', def: 'televizorul', of: 'televizorului' }, { gen: 'unei tablete', def: 'tableta', of: 'tabletei' },
  { gen: 'unui frigider', def: 'frigiderul', of: 'frigiderului' },
]
const PRICES33 = memo(() => [5, 10, 20, 25].flatMap((p) => [5, 10, 20, 25].flatMap((r) => range(100, 3000, 10).map((P) => ({ p, r, P }))))
  .filter(({ p, r, P }) => (P * (100 + p) * (100 - r)) % 10000 === 0 && (100 + p) * (100 - r) !== 10000))

/** p. 46, ex. 31, 32 and 33: percents */
export function percentChanges(rng: Rng): Made {
  const story = pick(rng, [31, 32, 33] as const)
  if (story === 31) {
    const [A, B] = shuffle(rng, [...ITEMS]).slice(0, 2)
    const c = int(rng, 5, 80), s = pick(rng, range(5, 80).filter((v) => v !== c))
    const p = pick(rng, [10, 20, 25, 30, 50]), r = pick(rng, [10, 20, 25, 50])
    const kp = q(100 + p, 100), kr = q(100 - r, 100), T = c + s
    const T2 = qAdd(qMul(q(c), kp), qMul(q(s), kr)), rest = qSub(T2, qMul(kr, q(T))), K = q(p + r, 100)
    return {
      text: `${cap(A.ind)} și ${B.ind} costau împreună ${lei(T)}. După ce ${A.def} s-a scumpit cu $${p}\\%$ și ${B.def} s-a ieftinit cu $${r}\\%$, costă împreună ${lei(T2)}. Cât costau fiecare?`,
      solution: lines(
        `Fie $x$ cât costa ${A.def} și $y$ cât costa ${B.def}, în lei. După schimbări, prețurile sunt $${qDec(kp)}x$ și $${qDec(kr)}y$.`,
        `$$\\begin{cases} x + y = ${T} \\\\ ${qDec(kp)}x + ${qDec(kr)}y = ${qDec(T2)} \\end{cases}$$`,
        `Din prima ecuație $y = ${T} - x$; înlocuind: $${qDec(kp)}x + ${qDec(kr)}(${T} - x) = ${qDec(T2)} \\Rightarrow ${qDec(kp)}x + ${qDec(qMul(kr, q(T)))} - ${qDec(kr)}x = ${qDec(T2)} \\Rightarrow ${qDec(K)}x = ${qDec(rest)} \\Rightarrow ${divide('x', K, rest, true)}$, iar $y = ${T} - ${c} = ${s}$.`,
        `${cap(A.def)} costa ${lei(c)}, iar ${B.def} ${lei(s)}.`,
      ),
      verify: () => close(c + s, T) && close(c * (1 + p / 100) + s * (1 - r / 100), qVal(T2)),
    }
  }
  if (story === 33) {
    const G = pick(rng, GOODS), { p, r, P } = pick(rng, PRICES33())
    const kp = q(100 + p, 100), kr = q(100 - r, 100), k = qMul(kp, kr), F = qMul(q(P), k), P1 = qMul(q(P), kp)
    return {
      text: `Prețul ${G.gen} a crescut cu $${p}\\%$. După o lună noul preț s-a micșorat cu $${r}\\%$ și acum ${G.def} costă ${lei(F)}. Care a fost prețul inițial al ${G.of}?`,
      solution: lines(
        `Fie $x$ prețul inițial, în lei. După creștere prețul devine $x + \\frac{${p}}{100}x = ${qDec(kp)}x$, iar după micșorare $${qDec(kr)} \\cdot ${qDec(kp)}x = ${qDec(k)}x$.`,
        `$${qDec(k)}x = ${qDec(F)} \\Rightarrow ${divide('x', k, F, true)}$.`,
        `Prețul inițial a fost ${lei(P)}. Verificare: $${P} \\cdot ${qDec(kp)} = ${qDec(P1)}$ și $${qDec(P1)} \\cdot ${qDec(kr)} = ${qDec(F)}$.`,
      ),
      verify: () => close(P * (1 + p / 100) * (1 - r / 100), qVal(F)),
    }
  }
  const [p, r] = shuffle(rng, [10, 20, 25, 30, 40, 50]).slice(0, 2).sort((u, v) => v - u)
  const ua = 100 / gcdN(p, 100), ub = 100 / gcdN(r, 100)
  const cands = range(1, Math.floor(120 / ua)).flatMap((i) => range(1, Math.floor(120 / ub)).map((j) => [i * ua, j * ub]))
    .filter(([a, b]) => a !== b && (a + b) % 2 === 0 && (a * (100 + p) + b * (100 + r)) % 200 === 0)
  const [a, b] = pick(rng, cands)
  const m = (a + b) / 2, m2 = (a * (100 + p) + b * (100 + r)) / 200
  const kp = q(100 + p, 100), kr = q(100 + r, 100), K = q(p - r, 100), rest = qSub(q(2 * m2), qMul(kr, q(2 * m)))
  return {
    text: `Media aritmetică a două numere este ${m}. Dacă primul număr se mărește cu $${p}\\%$, iar al doilea se mărește cu $${r}\\%$, media aritmetică devine ${m2}. Să se afle numerele.`,
    solution: lines(
      `Fie $x$ și $y$ numerele. Suma lor este $2 \\cdot ${m} = ${2 * m}$, iar după mărire numerele devin $${qDec(kp)}x$ și $${qDec(kr)}y$, cu suma $2 \\cdot ${m2} = ${2 * m2}$.`,
      `$$\\begin{cases} x + y = ${2 * m} \\\\ ${qDec(kp)}x + ${qDec(kr)}y = ${2 * m2} \\end{cases}$$`,
      `Din prima ecuație $y = ${2 * m} - x$; înlocuind: $${qDec(kp)}x + ${qDec(kr)}(${2 * m} - x) = ${2 * m2} \\Rightarrow ${qDec(K)}x = ${2 * m2} - ${qDec(qMul(kr, q(2 * m)))} \\Rightarrow ${qDec(K)}x = ${qDec(rest)} \\Rightarrow ${divide('x', K, rest, true)}$, iar $y = ${2 * m} - ${a} = ${b}$.`,
      `Numerele sunt ${a} și ${b}.`,
    ),
    verify: () => (a + b) / 2 === m && close((a * (1 + p / 100) + b * (1 + r / 100)) / 2, m2),
  }
}
const gcdN = (a: number, b: number): number => (b === 0 ? a : gcdN(b, a % b))

const F9: [number, number][] = [[3, 2], [2, 3], [1, 2], [3, 4], [4, 5], [2, 5], [3, 5], [5, 6], [4, 3], [5, 4]]
const ISO = memo(() => range(4, 30).flatMap((l) => range(3, 30).flatMap((B) => F9.map(([a, b]) => ({ l, B, f1: q(a, b), f2: qMul(q(a, b), q(l, B)) }))))
  .filter(({ l, B, f1, f2 }) => l !== B && B < 2 * l && 2 * l + B <= 80 && f2[1] > 1 && f2[1] <= 12 && f2[0] <= 12 && !(f1[0] === f2[0] && f1[1] === f2[1])))
const F11: [number, number][] = [[4, 5], [2, 3], [3, 4], [1, 2], [3, 5], [5, 6], [2, 5], [1, 3], [5, 4], [3, 2]]
const ANG = memo(() => range(20, 120).flatMap((B) => F11.map(([a, b]) => ({ B, f: q(a, b), A: (B * a) / b })))
  .filter(({ B, A }) => Number.isInteger(A) && 180 - A - B - A >= 5))

/** p. 45, ex. 9, 11 and 12: sides and angles */
export function geometryEquation(rng: Rng): Made {
  const story = pick(rng, [9, 11, 12] as const)
  if (story === 9) {
    const { l, B, f1, f2 } = pick(rng, ISO()), P = 2 * l + B
    const r = qDiv(f2, f1), c = qAdd(qMul(q(2), r), q(1))
    return {
      text: `Să se afle laturile unui triunghi isoscel cu perimetrul de ${P} cm dacă $${qTex(f1)}$ din una din laturile congruente este cât $${qTex(f2)}$ din bază.`,
      solution: lines(
        'Fie $l$ lungimea laturilor congruente și $b$ lungimea bazei, în centimetri.',
        `$${qTex(f1)}l = ${qTex(f2)}b \\Rightarrow l = ${qTex(f2)} : ${qTex(f1)} \\cdot b = ${cfQ(r)}b$.`,
        `$2l + b = ${P} \\Rightarrow 2 \\cdot ${cfQ(r) || '1'}b + b = ${P} \\Rightarrow ${cfQ(c)}b = ${P} \\Rightarrow ${divide('b', c, q(P))}$, iar $l = ${qTex(r)} \\cdot ${B} = ${l}$.`,
        `Laturile triunghiului sunt ${l} cm, ${l} cm și ${B} cm. Verificare: $${l} + ${l} + ${B} = ${P}$.`,
      ),
      verify: () => 2 * l + B === P && close(qVal(f1) * l, qVal(f2) * B) && B < 2 * l,
    }
  }
  if (story === 11) {
    const { B, f, A } = pick(rng, ANG()), C = 180 - A - B, d = C - A
    const [nA, nB, nC] = shuffle(rng, ['A', 'B', 'C'])
    const c = qAdd(q(1), qMul(q(2), f))
    const all = { [nA]: A, [nB]: B, [nC]: C }
    return {
      text: `Să se afle unghiurile $A$, $B$ și $C$ ale unui triunghi știind că măsura unghiului $${nA}$ reprezintă $${qTex(f)}$ din măsura unghiului $${nB}$, iar măsura unghiului $${nC}$ este cu $${d}^\\circ$ mai mare decât măsura unghiului $${nA}$.`,
      solution: lines(
        `Fie $m(\\angle ${nB}) = x$. Atunci $m(\\angle ${nA}) = ${qTex(f)}x$ și $m(\\angle ${nC}) = ${qTex(f)}x + ${d}^\\circ$.`,
        `Suma unghiurilor unui triunghi este $180^\\circ$: $x + ${qTex(f)}x + ${qTex(f)}x + ${d} = 180 \\Rightarrow ${cfQ(c)}x = ${180 - d} \\Rightarrow ${divide('x', c, q(180 - d))}$.`,
        `$m(\\angle A) = ${all.A}^\\circ$, $m(\\angle B) = ${all.B}^\\circ$, $m(\\angle C) = ${all.C}^\\circ$. Verificare: $${all.A} + ${all.B} + ${all.C} = 180$.`,
      ),
      verify: () => A + B + C === 180 && close(A, qVal(f) * B) && C - A === d,
    }
  }
  const b = int(rng, 2, 30), B = b + 2 * int(rng, 1, 10), m = (B + b) / 2, d = B - b
  return {
    text: `Să se afle bazele unui trapez dacă linia mijlocie are lungimea de ${m} cm și diferența dintre baze este de ${d} cm.`,
    solution: lines(
      'Fie $B$ baza mare și $b$ baza mică, în centimetri. Linia mijlocie este semisuma bazelor.',
      `$$\\begin{cases} \\frac{B + b}{2} = ${m} \\\\ B - b = ${d} \\end{cases} \\Rightarrow \\begin{cases} B + b = ${2 * m} \\\\ B - b = ${d} \\end{cases}$$`,
      `Adunând ecuațiile: $2B = ${2 * m + d} \\Rightarrow B = ${B}$, iar $b = ${B} - ${d} = ${b}$.`,
      `Baza mare are ${B} cm, iar baza mică ${b} cm.`,
    ),
    verify: () => (B + b) / 2 === m && B - b === d && b > 0,
  }
}

const MEAN10 = memo(() => range(5, 40).flatMap((x) => range(1, 15).flatMap((a) => range(1, 15).map((b) => ({ x, a, b }))))
  .filter(({ x, a, b }) => x - b >= 1 && (4 * x + a - b) % 3 === 0))
const RATIO22 = memo(() => {
  const out: { c: number; r: number; u: number; v: number; k: number; n: number }[] = []
  for (const c of range(2, 4)) for (const r of range(1, 6)) for (const u of range(1, 20)) for (const v of range(1, 5)) for (const k of range(c + 1, 15)) {
    const n = (r + u + k * v) / (k - c)
    if (Number.isInteger(n) && n > r && n > v && n <= 30) out.push({ c, r, u, v, k, n })
  }
  return out
})

/** p. 45, ex. 5, 6, 10 and 17; p. 46, ex. 22: two or three numbers */
export function twoNumbers(rng: Rng): Made {
  const story = pick(rng, [5, 6, 10, 17, 22] as const)
  if (story === 5) {
    const c = int(rng, 2, 6), r = int(rng, 1, 9), na = int(rng, r + 1, 30), nb = int(rng, r + 1, 30)
    const S = (c + 1) * na + r, D = (c - 1) * nb + r
    return {
      text: `Să se afle două numere naturale $m$ și $n$ știind că dacă împărțim pe $m$ la $n$ se obține câtul ${c} și restul ${r}, iar: a) suma lor este ${S}; b) diferența lor este ${D}.`,
      solution: lines(
        `Din teorema împărțirii cu rest, $m = ${c}n + ${r}$, cu $n > ${r}$.`,
        `a) $${c}n + ${r} + n = ${S} \\Rightarrow ${c + 1}n = ${S - r} \\Rightarrow n = ${na}$, iar $m = ${c} \\cdot ${na} + ${r} = ${c * na + r}$.`,
        `b) $${c}n + ${r} - n = ${D} \\Rightarrow ${cf(c - 1)}n = ${D - r}${c - 1 === 1 ? '' : ` \\Rightarrow n = ${nb}`}$, iar $m = ${c} \\cdot ${nb} + ${r} = ${c * nb + r}$.`,
      ),
      verify: () => (c * na + r) + na === S && (c * nb + r) - nb === D && na > r && nb > r,
    }
  }
  if (story === 6) {
    const k = int(rng, 2, 6), d = int(rng, 1, 15), y = k * d, x = (k + 1) * d, S = x + y
    return {
      text: `Să se afle două numere naturale știind că suma lor este ${S} și cel mai mic este de ${WORD[k]} ori mai mare decât diferența lor.`,
      solution: lines(
        `Fie $d$ diferența numerelor. Cel mai mic număr este $${k}d$, iar cel mai mare $${k}d + d = ${k + 1}d$.`,
        `$${k}d + ${k + 1}d = ${S} \\Rightarrow ${2 * k + 1}d = ${S} \\Rightarrow d = ${d}$.`,
        `Numerele sunt ${y} și ${x}. Verificare: $${x} + ${y} = ${S}$ și $${y} = ${k} \\cdot (${x} - ${y})$.`,
      ),
      verify: () => x + y === S && y === k * (x - y),
    }
  }
  if (story === 10) {
    const { x, a, b } = pick(rng, MEAN10()), y = 2 * x + a, z = x - b, m = (x + y + z) / 3
    return {
      text: `Media aritmetică a trei numere este ${m}. Să se afle numerele dacă al doilea este cu ${a} mai mare decât dublul primului, iar primul este cu ${b} mai mare decât al treilea.`,
      solution: lines(
        `Fie $x$ primul număr. Al doilea este $2x + ${a}$, iar al treilea $x - ${b}$. Suma lor este $3 \\cdot ${m} = ${3 * m}$.`,
        `$x + 2x + ${a} + x - ${b} = ${3 * m} \\Rightarrow 4x${sg(a - b)} = ${3 * m}${a === b ? '' : ` \\Rightarrow 4x = ${4 * x}`} \\Rightarrow x = ${x}$.`,
        `Numerele sunt ${x}, ${y} și ${z}. Verificare: $(${x} + ${y} + ${z}) : 3 = ${m}$.`,
      ),
      verify: () => (x + y + z) / 3 === m && y === 2 * x + a && x === z + b,
    }
  }
  if (story === 17) {
    const k = int(rng, 2, 3), x = int(rng, 2, 20), a = int(rng, 1, 9)
    const t = pick(rng, range(1, 9).filter((v) => k * x + a - x - v >= 1)), s = k * x + a - x - t
    const den = k * x + a
    return {
      text: `Numitorul unei fracții este cu ${a} mai mare decât ${MULT[k]} numărătorului. Dacă scădem ${s} de la numitor și adunăm ${t} la numărător, fracția devine echiunitară. Să se afle fracția.`,
      solution: lines(
        `Fie $x$ numărătorul; numitorul este $${k}x + ${a}$.`,
        `$\\frac{x + ${t}}{${k}x + ${a} - ${s}} = 1 \\Rightarrow x + ${t} = ${k}x${sg(a - s)} \\Rightarrow ${t - (a - s)} = ${cf(k - 1)}x${k - 1 === 1 ? '' : ` \\Rightarrow x = ${x}`}$.`,
        `Fracția este $\\frac{${x}}{${den}}$. Verificare: $\\frac{${x} + ${t}}{${den} - ${s}} = \\frac{${x + t}}{${den - s}} = 1$.`,
      ),
      verify: () => x + t === den - s && den === k * x + a,
    }
  }
  const { c, r, u, v, k, n } = pick(rng, RATIO22()), m = c * n + r
  return {
    text: `Împărțind un număr la alt număr se obține câtul ${c} și restul ${r}. Crescând numărul mai mare cu ${u} și micșorând numărul mai mic cu ${v}, raportul lor devine ${k}. Să se afle numerele.`,
    solution: lines(
      `Fie $n$ împărțitorul (numărul mai mic); deîmpărțitul este $${c}n + ${r}$, cu $n > ${r}$.`,
      `$\\frac{${c}n + ${r} + ${u}}{n - ${v}} = ${k} \\Rightarrow ${c}n + ${r + u} = ${k}(n - ${v}) \\Rightarrow ${c}n + ${r + u} = ${k}n - ${k * v} \\Rightarrow ${r + u + k * v} = ${cf(k - c)}n${k - c === 1 ? '' : ` \\Rightarrow n = ${n}`}$.`,
      `Numerele sunt ${m} și ${n}. Verificare: $${m} = ${c} \\cdot ${n} + ${r}$ și $(${m} + ${u}) : (${n} - ${v}) = ${m + u} : ${n - v} = ${k}$.`,
    ),
    verify: () => m === c * n + r && r < n && (m + u) / (n - v) === k,
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

const WORK37 = memo(() => {
  const out: { t1: number; t2: number; d: number; r: number }[] = []
  for (const t1 of range(3, 10)) for (const t2 of range(t1 + 1, t1 + 4)) for (const d of range(1, 6)) {
    const r = (d * t2) / (t2 - t1)
    if (Number.isInteger(r) && r <= 40 && r - d >= 2) out.push({ t1, t2, d, r })
  }
  return out
})
const CAR41 = memo(() => {
  const out: { t1: number; t2: number; d: number; v: number }[] = []
  for (const t1 of range(3, 8)) for (const t2 of range(2, t1 - 1)) for (const d of range(5, 30, 5)) {
    const v = (d * t2) / (t1 - t2)
    if (Number.isInteger(v) && v >= 30 && v <= 100) out.push({ t1, t2, d, v })
  }
  return out
})

/** p. 46, ex. 37; p. 47, ex. 41: the same work in another time */
export function rateChange(rng: Rng): Made {
  if (rng() < 0.5) {
    const { t1, t2, d, r } = pick(rng, WORK37()), N = r * t1
    const pcs = (n: number) => (n === 1 ? 'o piesă' : `${de(n)} piese`)
    return {
      text: `Un muncitor trebuia să facă un număr de piese în ${ore(t1)}. El a făcut cu ${pcs(d)} pe oră mai puțin și și-a terminat norma în ${ore(t2)}. Câte piese are norma și câte piese pe oră trebuia să facă?`,
      solution: lines(
        `Fie $x$ numărul de piese pe care trebuia să le facă într-o oră. Norma este de $${t1}x$ piese; el a făcut $x - ${d}$ piese pe oră, deci norma este și $${t2}(x - ${d})$.`,
        `$${t1}x = ${t2}(x - ${d}) \\Rightarrow ${t1}x = ${t2}x - ${t2 * d} \\Rightarrow ${cf(t2 - t1)}x = ${t2 * d}${t2 - t1 === 1 ? '' : ` \\Rightarrow x = ${r}`}$.`,
        `Trebuia să facă ${pcs(r)} pe oră, iar norma are ${pcs(N)}. Verificare: $${t2} \\cdot ${r - d} = ${N}$.`,
      ),
      verify: () => t1 * r === N && t2 * (r - d) === N,
    }
  }
  const { t1, t2, d, v } = pick(rng, CAR41()), D = v * t1
  return {
    text: `Un automobil trebuia să ajungă dintr-o localitate în alta în ${ore(t1)}. Mărind viteza cu ${d} km/h, a ajuns în ${ore(t2)}. Cu ce viteză a mers și care este distanța dintre localități?`,
    solution: lines(
      `Fie $v$ viteza cu care trebuia să meargă, în km/h. Distanța este $${t1}v$, dar și $${t2}(v + ${d})$.`,
      `$${t1}v = ${t2}(v + ${d}) \\Rightarrow ${t1}v = ${t2}v + ${t2 * d} \\Rightarrow ${cf(t1 - t2)}v = ${t2 * d}${t1 - t2 === 1 ? '' : ` \\Rightarrow v = ${v}`}$.`,
      `Automobilul a mers cu ${v + d} km/h (trebuia să meargă cu ${v} km/h), iar distanța dintre localități este de $${t1} \\cdot ${v} = ${D}$ km.`,
    ),
    verify: () => t1 * v === D && t2 * (v + d) === D,
  }
}

const BENCH38 = memo(() => range(1, 9).flatMap((e) => range(1, 6).map((f) => ({ e, f, b: e + 3 * f })))
  .filter(({ e, b }) => b <= 20 && 2 * b + e >= 12 && 2 * b + e <= 34))
const OBJECTS = ['o minge de fotbal', 'un tort', 'un cadou pentru învățătoare', 'o minge de baschet', 'un joc de societate']

/** p. 46, ex. 36; p. 47, ex. 38 and 40: sharing out */
export function sharing(rng: Rng): Made {
  const story = pick(rng, [36, 38, 40] as const)
  if (story === 38) {
    const { e, f, b } = pick(rng, BENCH38()), S = 2 * b + e
    return {
      text: `Dacă așezăm elevii unei clase câte 2 în bancă, ${e === 1 ? 'rămâne un elev' : `rămân ${e} elevi`} în picioare, iar dacă îi așezăm câte 3 în bancă, ${f === 1 ? 'rămâne o bancă liberă' : `rămân ${f} bănci libere`}. Câți elevi și câte bănci sunt în clasă?`,
      solution: lines(
        `Fie $x$ numărul băncilor. Așezați câte 2, elevii sunt $2x + ${e}$; așezați câte 3, ocupă $x - ${f}$ bănci, deci sunt $3(x - ${f})$.`,
        `$2x + ${e} = 3(x - ${f}) \\Rightarrow 2x + ${e} = 3x - ${3 * f} \\Rightarrow x = ${e} + ${3 * f} = ${b}$.`,
        `În clasă sunt ${de(S)} elevi și ${de(b)} bănci. Verificare: $2 \\cdot ${b} + ${e} = ${S}$ și $3 \\cdot ${b - f} = ${S}$.`,
      ),
      verify: () => 2 * b + e === S && 3 * (b - f) === S,
    }
  }
  if (story === 40) {
    const a = int(rng, 5, 20), s = int(rng, 1, 3), b = a + s, n = int(rng, 5, 30)
    const u = int(rng, 1, Math.min(10, s * n - 1)), w = s * n - u, P = a * n + u
    const lack = u === 1 ? 'le lipsește 1 leu' : `le lipsesc ${lei(u)}`
    const left = w === 1 ? 'le mai rămâne 1 leu' : `le mai rămân ${lei(w)}`
    return {
      text: `Mai mulți copii vor să-și cumpere ${pick(rng, OBJECTS)}. Dacă dă fiecare copil câte ${lei(a)}, ${lack}, iar dacă dă fiecare câte ${lei(b)}, ${left}. Câți copii sunt și ce sumă este necesară?`,
      solution: lines(
        `Fie $x$ numărul copiilor. Suma necesară este $${a}x + ${u}$, dar și $${b}x - ${w}$.`,
        `$${a}x + ${u} = ${b}x - ${w} \\Rightarrow ${u} + ${w} = ${b}x - ${a}x \\Rightarrow ${cf(s)}x = ${u + w}${s === 1 ? '' : ` \\Rightarrow x = ${n}`}$.`,
        `Sunt ${de(n)} copii, iar suma necesară este de $${a} \\cdot ${n} + ${u} = ${P}$ lei. Verificare: $${b} \\cdot ${n} - ${w} = ${P}$.`,
      ),
      verify: () => a * n + u === P && b * n - w === P && w > 0,
    }
  }
  const n = int(rng, 5, 25), c = int(rng, 2, 8), b = int(rng, c + 1, 12)
  const a = pick(rng, range(1, 6).filter((v) => v !== b && (b - c) * n - b + v >= 1)), r = (b - c) * n - b + a
  const T = a + b * (n - 1)
  const nuci = (k: number) => (k === 1 ? 'o nucă' : `${de(k)} nuci`)
  return {
    text: `Vreau să împart un număr de nuci unui grup de copii. Dacă unui copil îi dau ${nuci(a)}, celorlalți le revin câte ${nuci(b)}. Dacă le dau tuturor câte ${nuci(c)}, ${r === 1 ? 'îmi rămâne o nucă' : `îmi rămân ${de(r)} nuci`}. Câți copii sunt în grup?`,
    solution: lines(
      `Fie $x$ numărul copiilor. Numărul nucilor este $${a} + ${b}(x - 1)$, dar și $${c}x + ${r}$.`,
      `$${a} + ${b}x - ${b} = ${c}x + ${r} \\Rightarrow ${b}x - ${c}x = ${r} + ${b} - ${a} \\Rightarrow ${cf(b - c)}x = ${r + b - a}${b - c === 1 ? '' : ` \\Rightarrow x = ${n}`}$.`,
      `În grup sunt ${de(n)} copii (și ${de(T)} nuci). Verificare: $${a} + ${b} \\cdot ${n - 1} = ${T}$ și $${c} \\cdot ${n} + ${r} = ${T}$.`,
    ),
    verify: () => a + b * (n - 1) === T && c * n + r === T,
  }
}

const CHASE42 = memo(() => range(3, 6).flatMap((v1) => range(10, 24).flatMap((v2) => [10, 15, 20, 30, 40, 45, 60].map((m) => ({ v1, v2, m, t: (v2 * m) / (v2 - v1) }))))
  .filter(({ v1, t }) => Number.isInteger(t) && finite(q(v1 * t, 60)[1]) && qDec(q(v1 * t, 60)).length <= 7))
const MEET43 = memo(() => range(10, 25).flatMap((v1) => range(40, 100, 10).flatMap((v2) => [15, 20, 30, 40, 45, 60, 90, 120].map((t) => ({ v1, v2, t }))))
  .filter(({ v1, v2, t }) => ((v1 + v2) * t) % 60 === 0 && finite(q(v1 * t, 60)[1]) && qDec(q(v1 * t, 60)).length <= 7))
const PASS45 = memo(() => range(40, 100, 10).flatMap((v1) => [100, 120, 150, 180, 200, 240, 250, 300].flatMap((L) => range(10, 80, 5).map((r) => ({ v1, L, r, s: (36 * L) / (10 * r) }))))
  .filter(({ s }) => Number.isInteger(s) && s >= 6 && s <= 90))
const BACK46 = memo(() => range(10, 25).flatMap((v1) => range(40, 200, 10).flatMap((v2) => range(1, 5).map((t) => ({ v1, v2, t }))))
  .filter(({ v1, v2, t }) => ((v1 + v2) * t) % 2 === 0))

/** p. 47, ex. 42, 43, 45 and 46: motion */
export function motion(rng: Rng): Made {
  const story = pick(rng, [42, 43, 45, 46] as const)
  if (story === 42) {
    const { v1, v2, m, t } = pick(rng, CHASE42()), th = q(t, 60), dist = q(v1 * t, 60), mh = q(m, 60)
    return {
      text: `Un turist pleacă din localitatea A spre B cu ${v1} km/h. Peste ${de(m)} minute pleacă și un biciclist din A spre B cu ${v2} km/h. După cât timp de când a plecat turistul și la ce distanță de localitatea A este ajuns din urmă de biciclist?`,
      solution: lines(
        `Fie $t$ timpul, în ore, de la plecarea turistului până la întâlnire. ${m === 60 ? 'O oră' : `${cap(de(m))} minute`} înseamnă $${qTex(mh)}$ h, deci biciclistul merge $t - ${qTex(mh)}$ ore. Cei doi parcurg aceeași distanță.`,
        `$${v1}t = ${v2}\\left(t - ${qTex(mh)}\\right) \\Rightarrow ${v1}t = ${v2}t - ${num(qMul(q(v2), mh))} \\Rightarrow ${v2 - v1}t = ${num(qMul(q(v2), mh))} \\Rightarrow t = ${qTex(th)}$ h.`,
        `Biciclistul îl ajunge pe turist după ${duration(t)} de la plecarea turistului, la $${v1} \\cdot ${qTex(th)} = ${qDec(dist)}$ km de localitatea A.`,
      ),
      verify: () => close(v1 * qVal(th), v2 * (qVal(th) - m / 60)) && close(qVal(dist), v1 * t / 60),
    }
  }
  if (story === 43) {
    const { v1, v2, t } = pick(rng, MEET43()), th = q(t, 60), D = ((v1 + v2) * t) / 60, dist = q(v1 * t, 60)
    return {
      text: `Din localitățile A și B pleacă unul spre altul, în același moment, un biciclist din A cu ${v1} km/h și un autoturism din B cu ${v2} km/h. Știind că distanța dintre localități este de ${D} km, să se afle după cât timp și la ce distanță de localitatea A se întâlnesc.`,
      solution: lines(
        `Fie $t$ timpul până la întâlnire, în ore. Biciclistul parcurge $${v1}t$ km, autoturismul $${v2}t$ km, iar împreună parcurg distanța dintre localități.`,
        `$${v1}t + ${v2}t = ${D} \\Rightarrow ${v1 + v2}t = ${D} \\Rightarrow t = ${qTex(th)}$ h.`,
        `Se întâlnesc după ${duration(t)}, la $${v1} \\cdot ${qTex(th)} = ${qDec(dist)}$ km de localitatea A.`,
      ),
      verify: () => close((v1 + v2) * qVal(th), D) && close(qVal(dist), v1 * qVal(th)),
    }
  }
  if (story === 45) {
    const { v1, L, r, s } = pick(rng, PASS45()), v = v1 + r
    const sm = q(s, 60), inMin = finite(sm[1]) && qDec(sm).length <= 6 && s % 60 !== 0
    const shown = inMin ? `$${qDec(sm)}$ minute` : `${de(s)} secunde`
    return {
      text: `Un tren personal merge cu viteza de ${v1} km/h. Pe lângă el trece în aceeași direcție un accelerat lung de ${L} m. Dacă un călător din personal vede acceleratul timp de ${shown}, să se afle viteza acceleratului.`,
      solution: lines(
        `Fie $v$ viteza acceleratului, în km/h. Față de călător, acceleratul se deplasează cu $v - ${v1}$ km/h și parcurge lungimea lui, $${L}$ m $= ${qDec(q(L, 1000))}$ km, în ${inMin ? `$${qDec(sm)}$ minute $= ${s}$ s` : `${s} s`} $= ${qTex(q(s, 3600))}$ h.`,
        `$(v - ${v1}) \\cdot ${qTex(q(s, 3600))} = ${qDec(q(L, 1000))} \\Rightarrow v - ${v1} = ${qDec(q(L, 1000))} \\cdot ${qTex(q(3600, s))} = ${r} \\Rightarrow v = ${v}$.`,
        `Acceleratul merge cu ${v} km/h.`,
      ),
      verify: () => close(((v - v1) / 3.6) * s, L),
    }
  }
  const { v1, v2, t } = pick(rng, BACK46()), D = ((v1 + v2) * t) / 2, dist = v1 * t
  return {
    text: `Un biciclist și un automobil pleacă în același moment din localitatea A spre localitatea B. Știind că distanța dintre localități este de ${D} km, viteza biciclistului este de ${v1} km/h, iar a automobilului de ${v2} km/h, să se afle după cât timp și la ce distanță de localitatea A se întâlnește biciclistul cu automobilul, care a ajuns în localitatea B și se întoarce spre localitatea A.`,
    solution: lines(
      `Fie $t$ timpul până la întâlnire, în ore. Biciclistul parcurge $${v1}t$ km, iar automobilul $${v2}t$ km: drumul până în B și înapoi până la biciclist. Împreună parcurg de două ori distanța AB.`,
      `$${v1}t + ${v2}t = 2 \\cdot ${D} \\Rightarrow ${v1 + v2}t = ${2 * D} \\Rightarrow t = ${t}$ h.`,
      `Se întâlnesc după ${ore(t)}, la $${v1} \\cdot ${t} = ${dist}$ km de localitatea A. (Automobilul ajunsese în B după $${qTex(q(D, v2))}$ h $< ${t}$ h.)`,
    ),
    verify: () => v1 * t + v2 * t === 2 * D && D / v2 < t && dist < D,
  }
}

const BANK39 = memo(() => range(1000, 20000, 500).flatMap((S) => [2, 3, 4, 5, 6, 8, 10, 12].flatMap((p) => [[2, 4], [3, 6], [4, 8], [6, 12], [2, 6], [3, 9], [4, 6]].map(([m1, m2]) => ({ S, p, m1, m2 }))))
  .filter(({ S, p, m1, m2 }) => (S * p * m1) % 1200 === 0 && (S * p * m2) % 1200 === 0 && finite(q(S * p, 1200)[1])))
const TAPS: [number, number][] = [[3, 2], [2, 1], [2, 3], [3, 1], [1, 2], [1, 3], [4, 1], [4, 3]]
const POOL44 = memo(() => {
  const out: { a: number; b: number; X: Q; Y: number; T1: number; T2: number }[] = []
  for (const [a, b] of TAPS) for (const Y of range(6, 150)) for (const X2 of range(4, 2 * Y - 1)) {
    const X = q(X2, 2)
    const r1 = qAdd(qDiv(q(a), X), q(b, Y)), r2 = qAdd(qDiv(q(1), X), q(1, Y))
    if (r1[0] === 1 && r2[0] === 1 && r1[1] <= 60 && r2[1] !== r1[1]) out.push({ a, b, X, Y, T1: r1[1], T2: r2[1] })
  }
  return out
})
const TAPW: Record<number, string> = { 1: 'un robinet mare', 2: 'două robinete mari', 3: 'trei robinete mari', 4: 'patru robinete mari' }
const TAPS_SMALL: Record<number, string> = { 1: 'un robinet mic', 2: 'două robinete mici', 3: 'trei robinete mici' }

/** p. 47, ex. 39 and 44: bank interest and pools */
export function interestAndPools(rng: Rng): Made {
  if (rng() < 0.5) {
    const { S, p, m1, m2 } = pick(rng, BANK39()), d = (S * p) / 1200, A = S + m1 * d, B = S + m2 * d
    const dm = q(S * p, 1200)
    return {
      text: `Să se afle ce sumă de bani și cu ce dobândă anuală a depus o persoană la o bancă, știind că după ${m1} luni avea ${lei(A)}, iar după ${m2} luni avea ${lei(B)}.`,
      solution: lines(
        `Fie $S$ suma depusă și $d$ dobânda pe o lună, în lei (dobânda nu se adaugă la sumă pe parcursul anului).`,
        `$$\\begin{cases} S + ${m1}d = ${A} \\\\ S + ${m2}d = ${B} \\end{cases}$$`,
        `Scădem prima ecuație din a doua: $${m2 - m1}d = ${B - A} \\Rightarrow d = ${num(dm)}$, iar $S = ${A} - ${m1} \\cdot ${num(dm)} = ${S}$.`,
        `Dobânda pe un an este $12 \\cdot ${num(dm)} = ${12 * qVal(dm)}$ lei, adică $\\frac{${12 * qVal(dm)}}{${S}} = \\frac{${p}}{100}$ din sumă.`,
        `Persoana a depus ${lei(S)}, cu o dobândă anuală de $${p}\\%$.`,
      ),
      verify: () => close(S * (1 + (p / 100) * (m1 / 12)), A) && close(S * (1 + (p / 100) * (m2 / 12)), B),
    }
  }
  const { a, b, X, Y, T1, T2 } = pick(rng, POOL44())
  const x = qDiv(q(1), X), y = q(1, Y), two = qDiv(X, q(2))
  // eliminate the variable with the smaller coefficient in the first equation
  const mul = (k: number) => (k === 1 ? 'Scădem a doua ecuație din prima' : `Înmulțim a doua ecuație cu $${k}$ și o scădem din prima`)
  const elim = a > b
    ? `${mul(b)}: $${cf(a - b)}x = \\frac{1}{${T1}} - ${qTex(q(b, T2))} = ${qTex(qMul(x, q(a - b)))}${a - b === 1 ? '' : ` \\Rightarrow x = ${qTex(x)}`}$, deci $y = \\frac{1}{${T2}} - ${qTex(x)} = ${qTex(y)}$.`
    : `${mul(a)}: $${cf(b - a)}y = \\frac{1}{${T1}} - ${qTex(q(a, T2))} = ${qTex(qMul(y, q(b - a)))}${b - a === 1 ? '' : ` \\Rightarrow y = ${qTex(y)}`}$, deci $x = \\frac{1}{${T2}} - ${qTex(y)} = ${qTex(x)}$.`
  return {
    text: `Un bazin poate fi umplut de două feluri de robinete. ${cap(TAPW[a])} și ${TAPS_SMALL[b]}, curgând împreună, umplu bazinul în ${minute(q(T1))}. Un robinet mare și unul mic umplu bazinul în ${minute(q(T2))}. În câte minute se umple bazinul dacă curge doar un robinet mic? Dar dacă curg două robinete mari?`,
    solution: lines(
      'Fie $x$ partea din bazin umplută într-un minut de un robinet mare și $y$ cea umplută de un robinet mic.',
      `$$\\begin{cases} ${cf(a)}x + ${cf(b)}y = \\frac{1}{${T1}} \\\\ x + y = \\frac{1}{${T2}} \\end{cases}$$`,
      elim,
      `Un robinet mic umple bazinul în ${minute(q(Y))}. Două robinete mari umplu într-un minut $2 \\cdot ${qTex(x)} = ${qTex(qMul(q(2), x))}$ din bazin, deci îl umplu în ${minute(two)}.`,
    ),
    verify: () => close(a / qVal(X) + b / Y, 1 / T1) && close(1 / qVal(X) + 1 / Y, 1 / T2) && close(qVal(two), qVal(X) / 2),
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-eq-problems', label: 'Probleme cu ecuații și sisteme', topic: 'Algebră',
    forms: {
      1: [multiplesDiff, consecutiveSum],
      2: [numberConditions, ages, twoKinds, percentChanges, geometryEquation, twoNumbers],
      3: [rateChange, sharing, motion, interestAndPools],
    },
  },
]
