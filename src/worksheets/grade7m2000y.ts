// Grade VII, Mate 2000+ Consolidare, part II (semester 2), geometry, chapter I "Asemănarea triunghiurilor" (photographed by the
// user, 19-20 Dec. 2026): lesson 1.1 "Raportul a două segmente" (pp. 62-65, ex. 1-20), lesson 1.2 "Teorema lui Thales" (pp. 65-70,
// ex. 1-45) and the self-evaluation test 1 (pp. 71-72). The forms join the kinds of the workbook "cu puișorul" (`joins`):
// `vii-thales-book` (ratios, Thales, bisector theorem), `vii-trapezoid-midline` and `vii-midline-centroid`; they are appended to
// the end of the host's lists, so the numbering of the saved worksheets does not change. Compared with the printed answers
// (pp. 181-185; the test has none): 1.1 ex. 14 takes P on the line AB (two cases). Every `verify` rebuilds the figure in
// coordinates (or recomputes the lengths) and compares.
// Levels by the stars: Înțelegere * (1.1 ex. 1-10, 1.2 ex. 1-10) = 1, Aplicare ** (1.1 ex. 11-14, 1.2 ex. 11-32) = 2, Aprofundare *** and
// Supermate **** (1.1 ex. 15-20, 1.2 ex. 33-45) = 3, the test (no stars) = 3 (but easy exercises of it are still level 3 by the rule).
// Proofs ("arătați", "demonstrați") became questions with numbers wherever the answer is sure (a length, a ratio, a yes/no); the
// solution carries the reasoning. Exercises "desenați"/"construiți" (1.1 ex. 1, 7) have no figure: the drawing is the student's task.
// Left out (no number to ask, or the same as a form of the earlier files): 1.1 ex. 2 (congruent segments: 1), 16, 17, 19 (pure proofs);
// 1.2 ex. 9 (trapezoid diagonals, = `trapezoidDiagonals` of grade7puisor29.ts), 12, 14, 16, 17, 19, 21, 23 b), 24-25, 26-30, 33-36, 38-42, 45
// (proofs of parallelism or of an equality of products, no number), and of the test III.1 (= `trapezoidDiagonals`), I.1-I.6, II.1-II.4 and
// III.3, III.4 are asked as numbers; test III.2 (MN ∥ AD in the quadrilateral) is a pure proof and was left out.
// Possible mistakes in the book (not "repaired" there): 1.2 ex. 11 b) p. 68 (the point F with CF = 1,(6)·BF does not occur in
// the questions); test p. 71 III.1 does not say that AB ∥ CD (taken so).
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { frac, gcd, int, pick, shuffle, type Rng } from './tex'
import { lines } from './grade7puisor5'
import { along, meet, mid, plane, type Fig, type Pt } from '../models/figure'

type Pts = Record<string, Pt>
/** a number as the book writes it: 3,5 */
const n = (x: number) => String(Math.round(x * 1e4) / 1e4).replace('.', '{,}')
const T = (s: string) => `\\triangle ${s}`
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
const near = (a: number, b: number) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a), Math.abs(b))
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b
const cross = (a: Pt, b: Pt, c: Pt, d: Pt) => (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0])
const parallel = (a: Pt, b: Pt, c: Pt, d: Pt) => Math.abs(cross(a, b, c, d)) < 1e-7 * dist(a, b) * dist(c, d)
/** 3k, but k instead of 1k */
const co = (c: number, v: string) => (c === 1 ? v : `${c}${v}`)
/** the same for the coefficients already written into a solution */
const tidy = (make: (rng: Rng) => Made) => {
  const out = (rng: Rng): Made => {
    const m = make(rng)
    return { ...m, solution: m.solution.replace(/(?<![\d}])1([kuxm])(?![a-z])/g, '$1') }
  }
  return Object.defineProperty(out, 'name', { value: make.name })
}
/** a/b as written, with its reduced value when it differs: \frac{6}{4} = \frac{3}{2} */
const rat = (a: number, b: number) => {
  const raw = `\\frac{${a}}{${b}}`, f = frac(a, b)
  return f === raw ? raw : `${raw} = ${f}`
}
/** a) ...; b) ... */
const lst = (xs: string[]) => xs.map((x, i) => `${'abcdefgh'[i]}) ${x}`).join('; ')

/** a plane figure about 125 px high at most and 210 px wide */
function draw(p: Pts, more: Omit<Fig, 'w' | 'h' | 'p'> = {}): Fig {
  const xs = Object.values(p).map((q) => q[0]), ys = Object.values(p).map((q) => q[1])
  const aspect = (Math.max(...ys) - Math.min(...ys) || 1) / (Math.max(...xs) - Math.min(...xs) || 1)
  return plane(p, Math.round(clamp(20 + 125 / aspect, 120, 210)), more)
}
/** the vertices of a triangle with BC = a, CA = b, AB = c: B and C on the bottom line */
function tri(a: number, b: number, c: number): Pts {
  const x = (c * c - b * b + a * a) / (2 * a)
  return { A: [x, Math.sqrt(Math.max(c * c - x * x, 0))], B: [0, 0], C: [a, 0] }
}
const fair = (a: number, b: number, c: number) => a + b > 1.3 * c && a + c > 1.3 * b && b + c > 1.3 * a && Math.max(a, b, c) <= 2.5 * Math.min(a, b, c)
/** a pleasant triangle, when the statement gives no lengths */
const SHAPE = (): Pts => ({ A: [2.2, 4], B: [0, 0], C: [6, 0] })
/** two coprime whole numbers in lo..hi, different */
function coprime(rng: Rng, lo: number, hi: number): [number, number] {
  let p: number, q: number
  do { [p, q] = [int(rng, lo, hi), int(rng, lo, hi)] } while (p === q || gcd(p, q) !== 1)
  return [p, q]
}
/** the parallel through X to UV, cut with the line YZ */
const par = (X: Pt, U: Pt, V: Pt, Y: Pt, Z: Pt): Pt => meet(X, [X[0] + V[0] - U[0], X[1] + V[1] - U[1]], Y, Z)
/** the angle at v between va and vb in degrees */
function angleAt(v: Pt, a: Pt, b: Pt): number {
  const u = [a[0] - v[0], a[1] - v[1]], w = [b[0] - v[0], b[1] - v[1]]
  return (Math.atan2(Math.abs(u[0] * w[1] - u[1] * w[0]), u[0] * w[0] + u[1] * w[1]) * 180) / Math.PI
}

// ═════════════════════════════ lesson 1.1: the ratio of two segments ═════════════════════════════

/** p. 63, ex. 1: three segments, the values of some of their ratios */
export function ratiosOfSegments(rng: Rng): Made {
  const v = shuffle(rng, [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 16, 18, 20]).slice(0, 3)
  const nm = pick(rng, [['AB', 'CD', 'EF'], ['MN', 'PQ', 'RS'], ['XY', 'ZT', 'UV']])
  const pairs = shuffle(rng, [[0, 1], [1, 2], [0, 2], [2, 1], [1, 0], [2, 0]]).slice(0, int(rng, 3, 4))
  return {
    text: `Se dau segmentele $${nm[0]}$, $${nm[1]}$ și $${nm[2]}$, cu $${nm[0]} = ${v[0]}$ cm, $${nm[1]} = ${v[1]}$ cm și $${nm[2]} = ${v[2]}$ cm. Calculați valoarea rapoartelor: ${lst(pairs.map(([i, j]) => `$\\frac{${nm[i]}}{${nm[j]}}$`))}.`,
    solution: lines('Raportul a două segmente este raportul lungimilor lor, exprimate cu aceeași unitate de măsură.',
      ...pairs.map(([i, j], k) => `${'abcd'[k]}) $\\frac{${nm[i]}}{${nm[j]}} = ${rat(v[i], v[j])}$`)),
    verify: () => pairs.every(([i, j]) => near(v[i] / v[j], dist([v[i], 0], [0, 0]) / dist([v[j], 0], [0, 0]))),
    noFig: true,
  }
}

/** p. 63, ex. 3: A, B, C collinear in this order, a sum of two ratios of the segments */
export function ratioSumCollinear(rng: Rng): Made {
  const nm = pick(rng, ['ABC', 'MNP', 'XYZ']).split('')
  const a = int(rng, 3, 20)
  let b = int(rng, 3, 20)
  if (b === a) b++
  const s: Record<string, number> = { [nm[0] + nm[1]]: a, [nm[1] + nm[2]]: b, [nm[0] + nm[2]]: a + b }
  const keys = Object.keys(s)
  const [k1, k2] = shuffle(rng, keys.flatMap((x) => keys.filter((y) => y !== x).map((y) => [x, y] as const)).filter(([x, y]) => x < y)).slice(0, 1)[0]
  const t = (x: string, y: string) => [[x, y], [y, x]][int(rng, 0, 1)]
  const [[x1, y1], [x2, y2]] = [t(k1, k2), t(k2, k1)]
  const [p1, q1] = [s[x1], s[y1]], [p2, q2] = [s[x2], s[y2]]
  const num = p1 * q2 + p2 * q1, den = q1 * q2
  const f = (u: number, w: number) => frac(u, w)
  return {
    text: `Fie $${nm.join(', ')}$ puncte coliniare, în această ordine, cu $${nm[0]}${nm[1]} = ${a}$ cm și $${nm[1]}${nm[2]} = ${b}$ cm. Calculați $\\frac{${x1}}{${y1}} + \\frac{${x2}}{${y2}}$.`,
    solution: lines(`Cum $${nm[1]}$ este între $${nm[0]}$ și $${nm[2]}$: $${nm[0]}${nm[2]} = ${nm[0]}${nm[1]} + ${nm[1]}${nm[2]} = ${a} + ${b} = ${a + b}$ cm.`,
      `$\\frac{${x1}}{${y1}} = ${rat(p1, q1)}$ și $\\frac{${x2}}{${y2}} = ${rat(p2, q2)}$.`,
      `$\\frac{${x1}}{${y1}} + \\frac{${x2}}{${y2}} = ${f(p1, q1)} + ${f(p2, q2)} = ${f(num, den)}$.`),
    verify: () => {
      const P: Pt[] = [[0, 0], [a, 0], [a + b, 0]]
      const d = (key: string) => dist(P[nm.indexOf(key[0])], P[nm.indexOf(key[1])])
      return near(d(x1) / d(y1) + d(x2) / d(y2), num / den)
    },
    noFig: true,
  }
}

interface Place { tex: string; num: number; den: number }
/** the position of a point P of [AB] given by one ratio, as num/den of AB */
function place(rng: Rng, A: string, B: string, P: string): Place {
  const [p, q] = coprime(rng, 1, 8)
  const kind = int(rng, 0, 2)
  if (kind === 0) return { tex: `\\frac{${A}${P}}{${P}${B}} = \\frac{${p}}{${q}}`, num: p, den: p + q }
  if (kind === 1) { const [a, b] = p < q ? [p, q] : [q, p]; return { tex: `\\frac{${A}${P}}{${A}${B}} = \\frac{${a}}{${b}}`, num: a, den: b } }
  return { tex: `\\frac{${P}${B}}{${A}${P}} = \\frac{${p}}{${q}}`, num: q, den: p + q }
}
/** two points E, F of the segment AB given by ratios, and some ratios of the segments they make */
function onSegment(rng: Rng, A: string, B: string, E: string, F: string, count: number) {
  let pe: Place, pf: Place
  do { pe = place(rng, A, B, E); pf = place(rng, A, B, F) } while (pe.num * pf.den === pf.num * pe.den)
  const D = lcm(pe.den, pf.den), ae = (pe.num * D) / pe.den, af = (pf.num * D) / pf.den
  const lens: Record<string, number> = { [A + B]: D, [A + E]: ae, [A + F]: af, [E + B]: D - ae, [F + B]: D - af, [E + F]: Math.abs(af - ae) }
  const base = [A + B, A + E, A + F, E + B, F + B]
  const asks: [string, string][] = []
  const withEF = shuffle(rng, base).slice(0, 1)[0]
  asks.push(rng() < 0.5 ? [E + F, withEF] : [withEF, E + F])
  while (asks.length < count) {
    const [x, y] = shuffle(rng, base).slice(0, 2)
    if (!asks.some(([u, w]) => u === x && w === y)) asks.push([x, y])
  }
  const steps = lines(
    `Notăm $${A}${B} = ${D}k$.`,
    `Din $${pe.tex}$: $${A}${E} = ${ae}k$ și $${E}${B} = ${D - ae}k$.`,
    `Din $${pf.tex}$: $${A}${F} = ${af}k$ și $${F}${B} = ${D - af}k$.`,
    `Atunci $${E}${F} = |${af}k - ${ae}k| = ${Math.abs(af - ae)}k$.`,
  )
  const answers = asks.map(([x, y]) => `$\\frac{${x}}{${y}} = \\frac{${lens[x]}k}{${lens[y]}k} = ${frac(lens[x], lens[y])}$`)
  const verify = () => {
    const pos: Record<string, number> = { [A]: 0, [B]: 1, [E]: pe.num / pe.den, [F]: pf.num / pf.den }
    const d = (s: string) => Math.abs(pos[s[0]] - pos[s[1]])
    return asks.every(([x, y]) => near(d(x) / d(y), lens[x] / lens[y])) && near(d(A + E) / d(E + B), ae / (D - ae)) && near(d(A + F) / d(F + B), af / (D - af))
  }
  return { pe, pf, steps, answers, asks, verify }
}

/** p. 63, ex. 5 and p. 64, ex. 8: two points on [AB] given by ratios, two ratios asked */
export function ratiosOnSegment(rng: Rng): Made {
  const nm = pick(rng, [['A', 'B', 'E', 'F'], ['M', 'N', 'P', 'Q'], ['C', 'D', 'X', 'Y']])
  const o = onSegment(rng, nm[0], nm[1], nm[2], nm[3], 3)
  return {
    text: `Fie punctele $${nm[2]}$ și $${nm[3]}$ situate pe segmentul $${nm[0]}${nm[1]}$, astfel încât $${o.pe.tex}$ și $${o.pf.tex}$. Determinați valorile rapoartelor: ${lst(o.asks.map(([x, y]) => `$\\frac{${x}}{${y}}$`))}.`,
    solution: lines(o.steps, ...o.answers.map((a, i) => `${'abc'[i]}) ${a}`)),
    verify: o.verify,
    noFig: true,
  }
}

/** p. 63, ex. 4: EF is a midline, some ratios */
export function midlineRatios(rng: Rng): Made {
  const all: [string, number][] = [['AE}{EB', 1], ['AF}{AC', 0.5], ['AB}{EB', 2], ['AC}{FC', 2], ['EF}{BC', 0.5], ['AE}{AB', 0.5], ['FC}{AC', 0.5], ['AB}{AE', 2], ['BC}{EF', 2], ['AF}{FC', 1]]
  const asks = shuffle(rng, all).slice(0, 4)
  const p: Pts = SHAPE()
  const E = along(p.A, p.B, 0.5), F = along(p.A, p.C, 0.5)
  const val = (s: string) => {
    const [x, y] = s.split('}{'), P: Pts = { ...p, E, F }
    return dist(P[x[0]], P[x[1]]) / dist(P[y[0]], P[y[1]])
  }
  const given = rng() < 0.5
    ? `În triunghiul $ABC$, segmentul $EF$ este linie mijlocie, $E \\in AB$ și $F \\in AC$.`
    : `Fie $E$ și $F$ mijloacele laturilor $AB$ și, respectiv, $AC$ ale triunghiului $ABC$.`
  return {
    text: `${given} Calculați valoarea rapoartelor: ${lst(asks.map(([s]) => `$\\frac{${s}}$`))}.`,
    solution: lines('Punctele $E$ și $F$ sunt mijloacele laturilor $AB$ și $AC$, deci $AE = EB = \\frac{AB}{2}$, $AF = FC = \\frac{AC}{2}$, iar linia mijlocie $EF = \\frac{BC}{2}$.',
      ...asks.map(([s, v], i) => `${'abcd'[i]}) $\\frac{${s}} = ${v === 1 ? '1' : v === 2 ? '2' : '\\frac{1}{2}'}$`)),
    verify: () => asks.every(([s, v]) => near(val(s), v)) && parallel(E, F, p.B, p.C),
    fig: draw({ ...p, E, F }, { s: 'A-B-C-A E-F' }),
  }
}

/** p. 63, ex. 6: AB, BC/AB given, A, B, C collinear: two positions of C */
export function thirdSegmentTwoCases(rng: Rng): Made {
  const [p, q] = coprime(rng, 1, 9), u = int(rng, 1, 7), AB = q * u, BC = p * u
  const sum = AB + BC, dif = Math.abs(AB - BC)
  return {
    text: `Dacă $A$, $B$, $C$ sunt puncte coliniare, $AB = ${AB}$ cm și $\\frac{BC}{AB} = \\frac{${p}}{${q}}$, aflați $AC$.`,
    solution: lines(
      `$\\frac{BC}{AB} = \\frac{${p}}{${q}}$, deci $BC = \\frac{${p}}{${q}} \\cdot ${AB} = ${BC}$ cm.`,
      'Punctele sunt coliniare, dar ordinea lor nu este dată, așa că $C$ poate fi de o parte sau de cealaltă a lui $B$.',
      `Dacă $B$ este între $A$ și $C$: $AC = AB + BC = ${AB} + ${BC} = ${sum}$ cm.`,
      `Dacă $C$ este de aceeași parte cu $A$ față de $B$: $AC = |AB - BC| = ${dif}$ cm.`,
      `Deci $AC = ${sum}$ cm sau $AC = ${dif}$ cm.`,
    ),
    verify: () => {
      const cands = [AB + BC, AB - BC].map((c) => Math.abs(c)).sort((x, y) => x - y)
      return near(cands[0], dif) && near(cands[1], sum) && near(BC * q, p * AB) && BC > 0 && dif !== sum
    },
    noFig: true,
  }
}

/** p. 64, ex. 10: the sides proportional to three numbers, the longest one given: the perimeter */
export function proportionalToLongest(rng: Rng): Made {
  let a: number, b: number, c: number
  do { [a, b, c] = [int(rng, 2, 18), int(rng, 2, 18), int(rng, 2, 18)] } while (new Set([a, b, c]).size < 3 || a + b + c <= 2 * Math.max(a, b, c) + 1)
  const [x, y, z] = shuffle(rng, [a, b, c]), m = Math.max(a, b, c), k = int(rng, 2, 9), M = k * m
  const s = a + b + c
  return {
    text: `Laturile unui triunghi sunt proporționale cu numerele $${x}$, $${y}$, $${z}$. Calculați perimetrul triunghiului, știind că cea mai mare latură este egală cu $${M}$ cm.`,
    solution: lines(
      `Laturile sunt $${x}k$, $${y}k$, $${z}k$. Cea mai mare este $${m}k = ${M}$, deci $k = ${M} : ${m} = ${k}$.`,
      `Laturile: $${x * k}$ cm, $${y * k}$ cm, $${z * k}$ cm; perimetrul este $${x * k} + ${y * k} + ${z * k} = ${s * k}$ cm.`,
    ),
    verify: () => {
      const L3 = [x * k, y * k, z * k]
      return near(Math.max(...L3), M) && L3.every((l, i) => l < L3[(i + 1) % 3] + L3[(i + 2) % 3]) && near(L3[0] + L3[1] + L3[2], s * k)
    },
    noFig: true,
  }
}

/** p. 64, ex. 9: a point on a segment, MA : MB given, the two parts */
export function dividePointOne(rng: Rng): Made {
  const [p, q] = coprime(rng, 1, 7), u = int(rng, 1, 12), AB = (p + q) * u
  const [S, P] = pick(rng, [['AB', 'M'], ['MN', 'P'], ['EF', 'K']])
  const [s0, s1] = [S[0], S[1]]
  return {
    text: `Se consideră segmentul $${S}$ cu $${S} = ${AB}$ cm și $${P} \\in [${S}]$, astfel încât $\\frac{${s0}${P}}{${s1}${P}} = \\frac{${p}}{${q}}$. Calculați $${s0}${P}$ și $${s1}${P}$.`,
    solution: lines(
      `Din $\\frac{${s0}${P}}{${s1}${P}} = \\frac{${p}}{${q}}$: $${s0}${P} = ${p}k$ și $${s1}${P} = ${q}k$.`,
      `$${s0}${P} + ${s1}${P} = ${S}$, deci $${p + q}k = ${AB}$ și $k = ${u}$.`,
      `$${s0}${P} = ${p * u}$ cm și $${s1}${P} = ${q * u}$ cm.`,
    ),
    verify: () => near(p * u + q * u, AB) && near((p * u) * q, (q * u) * p),
    noFig: true,
  }
}

/** the segment divided in parts proportional to three numbers (the construction of p. 66) */
export function divideProportional(rng: Rng): Made {
  const v = [int(rng, 1, 8), int(rng, 1, 8), int(rng, 1, 8)], s = v[0] + v[1] + v[2], u = int(rng, 1, 9), AB = s * u
  const nm = pick(rng, [['A', 'B', 'N', 'P'], ['M', 'Q', 'R', 'S'], ['C', 'D', 'E', 'F']])
  const [A, B, N, P] = nm
  return {
    text: `Segmentul $${A}${B}$ are lungimea de $${AB}$ cm. Pe el se iau punctele $${N}$ și $${P}$ (în această ordine de la $${A}$), astfel încât $\\frac{${A}${N}}{${v[0]}} = \\frac{${N}${P}}{${v[1]}} = \\frac{${P}${B}}{${v[2]}}$. Calculați lungimile segmentelor $${A}${N}$, $${N}${P}$ și $${P}${B}$.`,
    solution: lines(
      `Notăm raportul comun cu $k$: $${A}${N} = ${v[0]}k$, $${N}${P} = ${v[1]}k$, $${P}${B} = ${v[2]}k$.`,
      `$${A}${N} + ${N}${P} + ${P}${B} = ${A}${B}$, deci $${s}k = ${AB}$ și $k = ${u}$.`,
      `$${A}${N} = ${v[0] * u}$ cm, $${N}${P} = ${v[1] * u}$ cm, $${P}${B} = ${v[2] * u}$ cm.`,
    ),
    verify: () => near(v[0] * u + v[1] * u + v[2] * u, AB) && near((v[0] * u) * v[1], (v[1] * u) * v[0]) && near((v[1] * u) * v[2], (v[2] * u) * v[1]),
    noFig: true,
  }
}

// ─────────────── level 2 ───────────────

/** pairs of ratios whose four answers are whole for a small AB: [p1, q1, p2, q2, smallest AB] */
const TWO_RATIOS: [number, number, number, number, number][] = []
{
  const r: [number, number][] = []
  for (let p = 1; p <= 7; p++) for (let q = 1; q <= 7; q++) if (p !== q && gcd(p, q) === 1) r.push([p, q])
  for (const [p1, q1] of r) for (const [p2, q2] of r) {
    const L = lcm(lcm(p1 + q1, Math.abs(p1 - q1)), lcm(p2 + q2, Math.abs(p2 - q2)))
    if ((p1 !== p2 || q1 !== q2) && L <= 180) TWO_RATIOS.push([p1, q1, p2, q2, L])
  }
}

/** p. 64, ex. 14: a point of the line AB with AP : PB given: inside the segment and outside it (the book gives both) */
export function dividePointTwo(rng: Rng): Made {
  const [p1, q1, p2, q2, L] = pick(rng, TWO_RATIOS)
  const AB = L * int(rng, 1, 3)
  const [A, B, P] = pick(rng, [['A', 'B', 'P'], ['M', 'N', 'Q'], ['C', 'D', 'E']])
  const part = (p: number, q: number) => {
    const s = p + q, d = Math.abs(q - p)
    return lines(
      `Cazul I, $${P}$ între $${A}$ și $${B}$: $${A}${P} = ${p}k$, $${P}${B} = ${q}k$, $${s}k = ${AB}$, deci $k = ${AB / s}$; $${A}${P} = ${(p * AB) / s}$ cm și $${P}${B} = ${(q * AB) / s}$ cm.`,
      `Cazul II, $${P}$ în afara segmentului, ${p < q ? `cu $${A}$ între $${P}$ și $${B}$: $${P}${B} - ${A}${P} = ${A}${B}$` : `cu $${B}$ între $${A}$ și $${P}$: $${A}${P} - ${P}${B} = ${A}${B}$`}, deci $${d === 1 ? '' : d}k = ${AB}$${d === 1 ? '' : ` și $k = ${AB / d}$`}; $${A}${P} = ${(p * AB) / d}$ cm și $${P}${B} = ${(q * AB) / d}$ cm.`)
  }
  /** P on the line with A = 0, B = AB: inside and outside */
  const check = (p: number, q: number) => [(p * AB) / (p + q), (p * AB) / (p - q)].every((x) => Number.isInteger(x) && near(Math.abs(x) * q, Math.abs(AB - x) * p))
  return {
    text: `Fie segmentul $${A}${B}$ de lungime $${AB}$ cm și punctul $${P}$ pe dreapta $${A}${B}$. Calculați $${A}${P}$ și $${P}${B}$ (analizați ambele cazuri: $${P}$ pe segment și în afara lui), dacă: ${lst([`$\\frac{${A}${P}}{${P}${B}} = \\frac{${p1}}{${q1}}$`, `$\\frac{${A}${P}}{${P}${B}} = \\frac{${p2}}{${q2}}$`])}.`,
    solution: lines(`a) ${part(p1, q1)}`, `b) ${part(p2, q2)}`),
    verify: () => check(p1, q1) && check(p2, q2),
    noFig: true,
  }
}

const UNITS: [string, number][] = [['mm', 1], ['cm', 10], ['dm', 100], ['m', 1000], ['dam', 10000], ['hm', 100000], ['km', 1000000]]

/** p. 64, ex. 11 a), b): the ratio of two segments given in different units */
export function unitsRatio(rng: Rng): Made {
  const item = () => {
    for (;;) {
      const i = int(rng, 0, 6), j = pick(rng, [i, i, Math.max(0, i - 1), Math.min(6, i + 1), Math.max(0, i - 2)]), x = int(rng, 2, 90), y = int(rng, 2, 90)
      const [fa, fb] = [UNITS[i][1], UNITS[j][1]], g = gcd(x * fa, y * fb), [num, den] = [(x * fa) / g, (y * fb) / g]
      if (Math.max(num, den) > 300 || x === y && i === j) continue
      const fs = Math.min(fa, fb), us = UNITS.find(([, f]) => f === fs)![0], X = (x * fa) / fs, Y = (y * fb) / fs
      return { i, j, x, y, num, den, us, X, Y, fs }
    }
  }
  const a = item(), b = item()
  const [m, w] = pick(rng, [['MN', 'PQ'], ['AB', 'CD'], ['EF', 'GH']])
  const show = (t: typeof a) => `$${m} = ${t.x}$ ${UNITS[t.i][0]}, $${w} = ${t.y}$ ${UNITS[t.j][0]}`
  const sol = (t: typeof a) => `${t.i === t.j ? '' : `Exprimăm ambele lungimi în ${t.us}: $${m} = ${t.X}$ ${t.us}, $${w} = ${t.Y}$ ${t.us}. `}$\\frac{${m}}{${w}} = ${rat(t.X, t.Y)}$.`
  return {
    text: `Calculați raportul segmentelor $${m}$ și $${w}$, știind că: ${lst([show(a), show(b)])}.`,
    solution: lines(`a) ${sol(a)}`, `b) ${sol(b)}`),
    verify: () => [a, b].every((t) => near((t.x * UNITS[t.i][1]) / (t.y * UNITS[t.j][1]), t.num / t.den) && near(t.X / t.Y, t.num / t.den)),
    noFig: true,
  }
}

interface Per { tex: string; conv: string; n: number; d: number }
const PERIODIC: Per[] = [
  { tex: '0{,}(3)', conv: '\\frac{3}{9}', n: 1, d: 3 }, { tex: '0{,}(6)', conv: '\\frac{6}{9}', n: 2, d: 3 }, { tex: '1{,}(3)', conv: '\\frac{13 - 1}{9} = \\frac{12}{9}', n: 4, d: 3 },
  { tex: '1{,}(6)', conv: '\\frac{16 - 1}{9} = \\frac{15}{9}', n: 5, d: 3 }, { tex: '2{,}(3)', conv: '\\frac{23 - 2}{9} = \\frac{21}{9}', n: 7, d: 3 }, { tex: '0{,}1(6)', conv: '\\frac{16 - 1}{90} = \\frac{15}{90}', n: 1, d: 6 },
  { tex: '2{,}1(3)', conv: '\\frac{213 - 21}{90} = \\frac{192}{90}', n: 32, d: 15 }, { tex: '0{,}(2)', conv: '\\frac{2}{9}', n: 2, d: 9 }, { tex: '0{,}(5)', conv: '\\frac{5}{9}', n: 5, d: 9 },
]

/** 0,(3) = 3/9 = 1/3, without writing the same fraction twice */
const written = (x: Per) => (x.conv === frac(x.n, x.d) ? `${x.tex} = ${x.conv}` : `${x.tex} = ${x.conv} = ${frac(x.n, x.d)}`)

/** p. 64, ex. 11 c), d): lengths given as periodic decimals, possibly in different units */
export function periodicRatio(rng: Rng): Made {
  const item = () => {
    const a = pick(rng, PERIODIC)
    let b = pick(rng, PERIODIC)
    if (b === a) b = PERIODIC[(PERIODIC.indexOf(a) + 3) % PERIODIC.length]
    const i = int(rng, 0, 3), j = rng() < 0.5 ? i : int(rng, 0, 3)
    return { a, b, i, j }
  }
  const U = ['m', 'dam', 'hm', 'km'], F = [1, 10, 100, 1000]
  const [m, w] = pick(rng, [['MN', 'PQ'], ['AB', 'CD']])
  const items = [item(), item()]
  const show = (t: ReturnType<typeof item>) => `$${m} = ${t.a.tex}$ ${U[t.i]}, $${w} = ${t.b.tex}$ ${U[t.j]}`
  const sol = (t: ReturnType<typeof item>) => {
    const fs = Math.min(F[t.i], F[t.j]), m1 = F[t.i] / fs, m2 = F[t.j] / fs, us = U[F.indexOf(fs)]
    const num = t.a.n * m1 * t.b.d, den = t.a.d * t.b.n * m2
    return lines(
      `$${written(t.a)}$ și $${written(t.b)}$.`,
      t.i === t.j ? '' : `Exprimăm ambele lungimi în ${us}: $${m} = ${frac(t.a.n * m1, t.a.d)}$ ${us}, $${w} = ${frac(t.b.n * m2, t.b.d)}$ ${us}.`,
      `$\\frac{${m}}{${w}} = ${frac(t.a.n * m1, t.a.d)} : ${frac(t.b.n * m2, t.b.d)} = ${frac(t.a.n * m1, t.a.d)} \\cdot \\frac{${t.b.d}}{${t.b.n * m2}} = ${frac(num, den)}$.`)
  }
  return {
    text: `Calculați raportul segmentelor $${m}$ și $${w}$, știind că: ${lst(items.map(show))}.`,
    solution: lines(`a) ${sol(items[0])}`, `b) ${sol(items[1])}`),
    // the periodic decimal written out to 12 places must be close to its fraction
    verify: () => {
      const approx = (tex: string) => {
        const [ip, rest] = tex.replace('{,}', '.').split('.'), [pre, per] = rest.split('(')
        return Number(ip) + Number('0.' + pre + per.replace(')', '').repeat(12))
      }
      return items.every((t) => {
        const fs = Math.min(F[t.i], F[t.j]), m1 = F[t.i] / fs, m2 = F[t.j] / fs
        const x = approx(t.a.tex) * F[t.i], y = approx(t.b.tex) * F[t.j]
        return Math.abs(x / y / ((t.a.n * m1 * t.b.d) / (t.a.d * t.b.n * m2)) - 1) < 1e-9
      })
    },
    noFig: true,
  }
}

/** p. 64, ex. 13: are four segments proportional (AB/BC = DE/CD)? lengths in different units */
export function proportionalSegments(rng: Rng): Made {
  const [p, q] = coprime(rng, 1, 8), yes = rng() < 0.5
  const s = int(rng, 1, 9), t = int(rng, 1, 9)
  let ab = p * s * 10, bc = q * s * 10, de = p * t * 10, cd = q * t * 10
  if (!yes) { const bump = 10 * pick(rng, [-2, -1, 1, 2, 3]); if (de + bump > 0) de += bump; else de += 20 }
  // the lengths are kept in mm and written in cm, dm or mm
  const show = (name: string, v: number) => {
    const k = pick(rng, [0, 1, 2])
    const [x, unit] = k === 0 ? [n(v / 10), 'cm'] : k === 1 && v % 10 === 0 ? [n(v / 100), 'dm'] : [String(v), 'mm']
    return `$${name} = ${x}$ ${unit}`
  }
  const given = [show('AB', ab), show('BC', bc), show('CD', cd), show('DE', de)]
  const same = ab * cd === bc * de
  return {
    text: `Stabiliți dacă segmentele $AB$, $BC$, $CD$, $DE$ sunt proporționale (adică $\\frac{AB}{BC} = \\frac{DE}{CD}$), știind că ${given[0]}, ${given[1]}, ${given[2]} și ${given[3]}.`,
    solution: lines(
      `Exprimăm toate lungimile în milimetri: $AB = ${ab}$ mm, $BC = ${bc}$ mm, $CD = ${cd}$ mm, $DE = ${de}$ mm.`,
      `$\\frac{AB}{BC} = ${rat(ab, bc)}$ și $\\frac{DE}{CD} = ${rat(de, cd)}$.`,
      same ? 'Rapoartele sunt egale, deci segmentele sunt proporționale.' : 'Rapoartele sunt diferite, deci segmentele nu sunt proporționale.',
    ),
    verify: () => same === yes && (ab / bc === de / cd) === same,
    noFig: true,
  }
}

/** p. 64, ex. 12: a segment divided in n congruent parts, ratios of segments between division points */
export function divisionPoints(rng: Rng): Made {
  const N = int(rng, 10, 30)
  const [i, j, k] = shuffle(rng, Array.from({ length: N - 1 }, (_, x) => x + 1)).slice(0, 3).sort((x, y) => x - y)
  const pos: Record<string, number> = { A: 0, M: i, N: j, P: k, B: N }
  const cand = ['AN}{AB', 'AM}{AB', 'AP}{AB', 'MN}{AB', 'NP}{AB', 'MN}{NP', 'MP}{AB', 'AN}{NP', 'AM}{MP']
  const asks = shuffle(rng, cand).slice(0, 4)
  const len = (s: string) => Math.abs(pos[s[0]] - pos[s[1]])
  const ordinal = (v: number) => `al ${v}-lea`
  return {
    text: `Fie $AB$ un segment împărțit în $${N}$ părți congruente. Notăm cu $M$, $N$ și, respectiv, $P$ ${ordinal(i)}, ${ordinal(j)} și ${ordinal(k)} punct de diviziune (numărate de la $A$). Calculați valoarea rapoartelor: ${lst(asks.map((s) => `$\\frac{${s}}$`))}.`,
    solution: lines(
      `Fie $u$ lungimea unei părți: $AB = ${N}u$, $AM = ${i}u$, $AN = ${j}u$, $AP = ${k}u$.`,
      `Atunci $MN = ${j - i}u$, $NP = ${k - j}u$, $MP = ${k - i}u$.`,
      ...asks.map((s, x) => `${'abcd'[x]}) $\\frac{${s}} = \\frac{${len(s)}u}{${len(s.split('}{')[1])}u} = ${frac(len(s), len(s.split('}{')[1]))}$`)),
    verify: () => asks.every((s) => { const [x, y] = s.split('}{'); return len(x) > 0 && len(y) > 0 && near(len(x) / len(y), (Math.abs(pos[x[0]] - pos[x[1]]) / N) / (Math.abs(pos[y[0]] - pos[y[1]]) / N)) }),
    noFig: true,
  }
}

// ─────────────── level 3 ───────────────

/** p. 65, ex. 20: E, F on AB by ratios, M the midpoint: AM/EM and AF/FM */
export function midpointRatios(rng: Rng): Made {
  let pe: Place, pf: Place, D: number
  for (;;) {
    pe = place(rng, 'A', 'B', 'E'); pf = place(rng, 'A', 'B', 'F')
    D = lcm(lcm(pe.den, pf.den), 2)
    const ae = (pe.num * D) / pe.den, af = (pf.num * D) / pf.den
    if (ae !== D / 2 && af !== D / 2 && ae !== af) break
  }
  const ae = (pe.num * D) / pe.den, af = (pf.num * D) / pf.den, am = D / 2, em = Math.abs(am - ae), fm = Math.abs(am - af)
  return {
    text: `Fie segmentul $AB$ și punctele $E, F \\in AB$, astfel încât $${pe.tex}$ și $${pf.tex}$. Dacă $M$ este mijlocul segmentului $AB$, aflați $\\frac{AM}{EM}$ și $\\frac{AF}{FM}$.`,
    solution: lines(
      `Notăm $AB = ${D}k$. Atunci $AM = ${am}k$, $AE = ${ae}k$, $AF = ${af}k$ (din rapoartele date).`,
      `$EM = |AM - AE| = |${am}k - ${ae}k| = ${em}k$ și $FM = |AM - AF| = |${am}k - ${af}k| = ${fm}k$.`,
      `$\\frac{AM}{EM} = \\frac{${am}k}{${em}k} = ${frac(am, em)}$ și $\\frac{AF}{FM} = \\frac{${af}k}{${fm}k} = ${frac(af, fm)}$.`,
    ),
    verify: () => {
      const e = pe.num / pe.den, f = pf.num / pf.den
      return near(0.5 / Math.abs(0.5 - e), am / em) && near(f / Math.abs(0.5 - f), af / fm)
    },
    noFig: true,
  }
}

/** p. 65, ex. 18: points on a line, each the midpoint of a segment of the earlier ones */
export function chainRatios(rng: Rng): Made {
  const u = int(rng, 2, 15), pts: Record<string, number> = { O: 0, A: u, B: 2 * u, C: 3 * u, D: 5 * u, E: 8 * u, F: 13 * u }
  const d = (s: string) => Math.abs(pts[s[0]] - pts[s[1]])
  const sum = d('AC') / d('BE') + d('BC') / d('CD') + d('AB') / d('AD'), last = d('BF') / d('AF')
  return {
    text: `Pe dreapta $d$ se consideră punctele $O, A, B, C, D, E, F$, în această ordine, astfel încât $OA = AB = ${u}$ cm, $B$ este mijlocul lui $AC$, $C$ este mijlocul lui $AD$, $D$ este mijlocul lui $BE$ și $E$ este mijlocul lui $CF$. Calculați $OF$, apoi valorile sumei $\\frac{AC}{BE} + \\frac{BC}{CD} + \\frac{AB}{AD}$ și ale raportului $\\frac{BF}{AF}$ și precizați care dintre ele este mai mare.`,
    solution: lines(
      `Luăm $u = ${u}$ cm. $OA = AB = u$, $B$ este mijlocul lui $AC$, deci $BC = u$ și $AC = 2u$. $C$ este mijlocul lui $AD$: $CD = 2u$, $AD = 4u$. $D$ este mijlocul lui $BE$: $DE = BD = 3u$, $BE = 6u$. $E$ este mijlocul lui $CF$: $EF = CE = 5u$, $CF = 10u$.`,
      `Așadar $OF = OA + AB + BC + CD + DE + EF = u + u + u + 2u + 3u + 5u = 13u = ${13 * u}$ cm, $BF = 11u$ și $AF = 12u$.`,
      `$\\frac{AC}{BE} + \\frac{BC}{CD} + \\frac{AB}{AD} = \\frac{2u}{6u} + \\frac{u}{2u} + \\frac{u}{4u} = \\frac{1}{3} + \\frac{1}{2} + \\frac{1}{4} = \\frac{13}{12}$ și $\\frac{BF}{AF} = \\frac{11u}{12u} = \\frac{11}{12}$.`,
      `Deoarece $\\frac{13}{12} > \\frac{11}{12}$, suma este mai mare.`,
    ),
    verify: () => near(d('BC'), d('AB')) && near(pts.B, (pts.A + pts.C) / 2) && near(pts.C, (pts.A + pts.D) / 2) && near(pts.D, (pts.B + pts.E) / 2) && near(pts.E, (pts.C + pts.F) / 2)
      && near(sum, 13 / 12) && near(last, 11 / 12) && d('OF') === 13 * u && sum > last,
    noFig: true,
  }
}

/** test p. 71, I.3-I.5: points of AB given by ratios, one ratio asked (as a fill-in answer) */
export function testPointsRatio(rng: Rng): Made {
  const nm = pick(rng, [['A', 'B', 'M', 'P'], ['A', 'B', 'M', 'N'], ['A', 'B', 'E', 'F']])
  const o = onSegment(rng, nm[0], nm[1], nm[2], nm[3], 1)
  const intro = rng() < 0.5
    ? `În interiorul unui segment $${nm[0]}${nm[1]}$ se consideră punctele $${nm[2]}$ și $${nm[3]}$, astfel încât $${o.pe.tex}$ și $${o.pf.tex}$.`
    : `Punctele $${nm[2]}$ și $${nm[3]}$ sunt situate pe segmentul $${nm[0]}${nm[1]}$ astfel încât $${o.pe.tex}$ și $${o.pf.tex}$.`
  return {
    text: `${intro} Valoarea raportului $\\frac{${o.asks[0][0]}}{${o.asks[0][1]}}$ este egală cu...`,
    solution: lines(o.steps, o.answers[0]),
    verify: o.verify,
    noFig: true,
  }
}

/** test p. 71, I.1 and I.2: AB from AP/AB and PB, or AP from PB/AP and AB */
export function testSegmentFromPart(rng: Rng): Made {
  if (rng() < 0.5) {
    let p: number, q: number
    do { [p, q] = coprime(rng, 1, 9) } while (p > q)
    const u = int(rng, 1, 9), PB = (q - p) * u, AB = q * u
    return {
      text: `Dacă $P \\in [AB]$ astfel încât $\\frac{AP}{AB} = \\frac{${p}}{${q}}$ și $PB = ${PB}$ cm, atunci lungimea segmentului $AB$ este egală cu...`,
      solution: lines(`Fie $AB = ${q}k$; atunci $AP = ${p}k$ și $PB = AB - AP = ${q - p}k = ${PB}$, deci $k = ${u}$.`, `$AB = ${q} \\cdot ${u} = ${AB}$ cm.`),
      verify: () => near(PB, AB - (p * AB) / q) && near(PB * q, (q - p) * AB),
      noFig: true,
    }
  }
  const [p, q] = coprime(rng, 2, 9), u = int(rng, 1, 9), AB = (p + q) * u * 2, AP = (q * AB) / (p + q)
  return {
    text: `Fie $P \\in [AB]$ astfel încât $\\frac{PB}{AP} = \\frac{${p}}{${q}}$. Dacă $AB = ${AB}$ cm, lungimea segmentului $AP$ este egală cu...`,
    solution: lines(`$PB = ${p}k$ și $AP = ${q}k$, deci $AB = ${p + q}k = ${AB}$ și $k = ${AB / (p + q)}$.`, `$AP = ${q} \\cdot ${AB / (p + q)} = ${AP}$ cm.`),
    verify: () => near(AP + (p * AB) / (p + q), AB) && near(((p * AB) / (p + q)) * q, AP * p),
    noFig: true,
  }
}

// ═════════════════════════════ lesson 1.2: Thales ═════════════════════════════

/** p. 67, ex. 1: EF ∥ BC from AE/AB, ratios, then lengths */
export function triangleParallelFrom(rng: Rng): Made {
  const [p, q] = coprime(rng, 1, 9)
  if (p > q) return triangleParallelFrom(rng)
  const s = int(rng, 2, 6), t = int(rng, 2, 6), AB = q * s, AF = p * t, AC = q * t
  const all: [string, number, number][] = [['AE}{EB', p, q - p], ['AF}{AC', p, q], ['AF}{FC', p, q - p], ['FC}{AC', q - p, q], ['AB}{EB', q, q - p], ['AC}{FC', q, q - p]]
  const asks = shuffle(rng, all).slice(0, 3)
  const P = SHAPE(), E = along(P.A, P.B, clamp(p / q, 0.2, 0.8)), F = par(E, P.B, P.C, P.A, P.C)
  return {
    text: `În triunghiul $ABC$, $E \\in AB$, $F \\in AC$, astfel încât $\\frac{AE}{AB} = \\frac{${p}}{${q}}$ și $EF \\parallel BC$. a) Calculați valorile rapoartelor: ${asks.map(([s]) => `$\\frac{${s}}$`).join(', ')}. b) Dacă $AB = ${AB}$ cm și $AF = ${AF}$ cm, determinați $AE$, $EB$, $AC$, $FC$.`,
    solution: lines(
      `Notăm $AE = ${p}k$, $AB = ${q}k$; atunci $EB = AB - AE = ${q - p}k$. Din teorema lui Thales ($EF \\parallel BC$): $\\frac{AE}{AB} = \\frac{AF}{AC}$, deci $AF = ${p}m$, $AC = ${q}m$ și $FC = ${q - p}m$.`,
      `a) ${asks.map(([s, x, y]) => `$\\frac{${s}} = ${rat(x, y)}$`).join('; ')}.`,
      `b) $${q}k = ${AB}$, deci $k = ${s}$: $AE = ${p * s}$ cm, $EB = ${(q - p) * s}$ cm. $${p}m = ${AF}$, deci $m = ${t}$: $AC = ${AC}$ cm, $FC = ${(q - p) * t}$ cm.`,
    ),
    verify: () => {
      const e = along(P.A, P.B, p / q), f = par(e, P.B, P.C, P.A, P.C)
      return parallel(e, f, P.B, P.C) && near(dist(P.A, f) / dist(P.A, P.C), p / q) && asks.every(([s, x, y]) => {
        const [u, w] = s.split('}{'), Q: Pts = { ...P, E: e, F: f }
        return near(dist(Q[u[0]], Q[u[1]]) / dist(Q[w[0]], Q[w[1]]), x / y)
      }) && AF * q === p * AC && (q - p) * s + p * s === AB
    },
    fig: draw({ ...P, E, F }, { s: 'A-B-C-A E-F' }),
  }
}

/** p. 67, ex. 2: RQ ∥ MP in the triangle MNP, three lengths given, three asked */
export function triangleParallelSix(rng: Rng): Made {
  const [p, q] = coprime(rng, 1, 6), s = int(rng, 1, 5), t = int(rng, 1, 5)
  const [X, Y, Z, R, Q] = pick(rng, [['N', 'M', 'P', 'R', 'Q'], ['A', 'B', 'C', 'E', 'F'], ['S', 'T', 'U', 'V', 'W']])
  const v: Record<string, number> = { XR: p * s, RY: q * s, XY: (p + q) * s, XQ: p * t, QZ: q * t, XZ: (p + q) * t }
  const nm = (k: string) => (k === 'XR' ? X + R : k === 'RY' ? R + Y : k === 'XY' ? X + Y : k === 'XQ' ? X + Q : k === 'QZ' ? Q + Z : X + Z)
  const pat = int(rng, 0, 3)
  const spec = [
    { g: ['XR', 'XY', 'XZ'], a: ['XQ', 'RY', 'QZ'], sol: [`$\\frac{${X}${R}}{${X}${Y}} = \\frac{${X}${Q}}{${X}${Z}}$, deci $${X}${Q} = ${v.XR} \\cdot ${v.XZ} : ${v.XY} = ${v.XQ}$ cm.`, `$${R}${Y} = ${X}${Y} - ${X}${R} = ${v.RY}$ cm; $${Q}${Z} = ${X}${Z} - ${X}${Q} = ${v.QZ}$ cm.`] },
    { g: ['XQ', 'RY', 'XY'], a: ['XR', 'XZ', 'QZ'], sol: [`$${X}${R} = ${X}${Y} - ${R}${Y} = ${v.XY} - ${v.RY} = ${v.XR}$ cm.`, `$\\frac{${X}${R}}{${X}${Y}} = \\frac{${X}${Q}}{${X}${Z}}$, deci $${X}${Z} = ${v.XQ} \\cdot ${v.XY} : ${v.XR} = ${v.XZ}$ cm și $${Q}${Z} = ${X}${Z} - ${X}${Q} = ${v.QZ}$ cm.`] },
    { g: ['XQ', 'QZ', 'RY'], a: ['XR', 'XY', 'XZ'], sol: [`$${X}${Z} = ${X}${Q} + ${Q}${Z} = ${v.XZ}$ cm.`, `$\\frac{${X}${R}}{${R}${Y}} = \\frac{${X}${Q}}{${Q}${Z}}$, deci $${X}${R} = ${v.RY} \\cdot ${v.XQ} : ${v.QZ} = ${v.XR}$ cm și $${X}${Y} = ${X}${R} + ${R}${Y} = ${v.XY}$ cm.`] },
    { g: ['XR', 'RY', 'XQ'], a: ['QZ', 'XY', 'XZ'], sol: [`$\\frac{${X}${R}}{${R}${Y}} = \\frac{${X}${Q}}{${Q}${Z}}$, deci $${Q}${Z} = ${v.RY} \\cdot ${v.XQ} : ${v.XR} = ${v.QZ}$ cm.`, `$${X}${Y} = ${X}${R} + ${R}${Y} = ${v.XY}$ cm; $${X}${Z} = ${X}${Q} + ${Q}${Z} = ${v.XZ}$ cm.`] },
  ][pat]
  const th = `Din $${R}${Q} \\parallel ${Y}${Z}$, teorema lui Thales în $${T([X, Y, Z].sort().join(''))}$ dă rapoartele egale.`
  return {
    text: `Se consideră triunghiul $${[X, Y, Z].sort().join('')}$ și punctele $${R} \\in ${X}${Y}$ și $${Q} \\in ${X}${Z}$, astfel încât $${R}${Q} \\parallel ${Y}${Z}$. Dacă ${spec.g.map((k) => `$${nm(k)} = ${v[k]}$ cm`).join(', ')}, calculați ${spec.a.map((k) => `$${nm(k)}$`).join(', ')}.`,
    solution: lines(th, ...spec.sol),
    verify: () => {
      const th2 = 1.2, Pp: Pts = { [X]: [0, 0], [Y]: [Math.cos(th2), Math.sin(th2)].map((c) => c * v.XY) as Pt, [Z]: [Math.cos(0.3), Math.sin(0.3)].map((c) => c * v.XZ) as Pt }
      const Rp = along(Pp[X], Pp[Y], v.XR / v.XY), Qp = along(Pp[X], Pp[Z], v.XQ / v.XZ)
      return parallel(Rp, Qp, Pp[Y], Pp[Z]) && near(dist(Rp, Pp[Y]), v.RY) && near(dist(Qp, Pp[Z]), v.QZ) && v.XR + v.RY === v.XY && v.XQ + v.QZ === v.XZ
        && spec.g.every((k) => v[k] > 0) && v.XR * v.XZ === v.XQ * v.XY && v.XR * v.QZ === v.XQ * v.RY
    },
    noFig: true,
  }
}

/** p. 67, ex. 4: show that EF ∥ BC from lengths (always true) */
export function reciprocalShow(rng: Rng): Made {
  const [p, q] = coprime(rng, 1, 7), s = int(rng, 1, 6), t = int(rng, 1, 6)
  const AE = p * s, EB = q * s, AF = p * t, FC = q * t, AB = AE + EB, AC = AF + FC
  const pat = int(rng, 0, 2)
  const data = [`$AE = ${AE}$ cm, $EB = ${EB}$ cm, $AF = ${AF}$ cm, $FC = ${FC}$ cm`, `$AE = ${AE}$ cm, $AB = ${AB}$ cm, $AC = ${AC}$ cm, $FC = ${FC}$ cm`, `$AB = ${AB}$ cm, $EB = ${EB}$ cm, $AF = ${AF}$ cm, $FC = ${FC}$ cm`][pat]
  const first = [`$\\frac{AE}{EB} = ${rat(AE, EB)}$ și $\\frac{AF}{FC} = ${rat(AF, FC)}$.`, `$AF = AC - FC = ${AF}$ cm, deci $\\frac{AE}{AB} = ${rat(AE, AB)}$ și $\\frac{AF}{AC} = ${rat(AF, AC)}$.`, `$AE = AB - EB = ${AE}$ cm, deci $\\frac{AE}{EB} = ${rat(AE, EB)}$ și $\\frac{AF}{FC} = ${rat(AF, FC)}$.`][pat]
  return {
    text: `Fie $ABC$ un triunghi oarecare, $E \\in AB$ și $F \\in AC$. Arătați că $EF \\parallel BC$, dacă ${data}.`,
    solution: lines(first, `Rapoartele sunt egale, deci, din reciproca teoremei lui Thales, $EF \\parallel BC$.`),
    verify: () => {
      const P: Pts = { A: [0, 0], B: [AB, 0], C: [AC * Math.cos(1), AC * Math.sin(1)] }
      return parallel(along(P.A, P.B, AE / AB), along(P.A, P.C, AF / AC), P.B, P.C) && AE * FC === EB * AF
    },
    noFig: true,
  }
}

/** p. 67, ex. 3: is RT ∥ NP? (sometimes not) */
export function reciprocalWhich(rng: Rng): Made {
  const [p, q] = coprime(rng, 1, 7), s = int(rng, 2, 6), t = int(rng, 2, 6), yes = rng() < 0.5
  let MR = p * s, RN = q * s, MT = p * t, TP = q * t
  if (!yes) MT += pick(rng, [-1, 1, 2])
  if (MT < 1) MT = 1
  const MN = MR + RN, MP = MT + TP
  const same = MR * MP === MT * MN
  const pat = int(rng, 0, 3)
  const data = [`$MN = ${MN}$ cm, $NR = ${RN}$ cm, $MP = ${MP}$ cm, $MT = ${MT}$ cm`, `$MR = ${MR}$ cm, $RN = ${RN}$ cm, $MT = ${MT}$ cm, $MP = ${MP}$ cm`, `$MP = ${MP}$ cm, $TP = ${TP}$ cm, $MR = ${MR}$ cm, $RN = ${RN}$ cm`, `$MN = ${MN}$ cm, $MP = ${MP}$ cm, $MR = ${MR}$ cm, $MT = ${MT}$ cm`][pat]
  const first = [`$MR = MN - NR = ${MR}$ cm.`, `$MN = MR + RN = ${MN}$ cm.`, `$MT = MP - TP = ${MT}$ cm și $MN = MR + RN = ${MN}$ cm.`, ''][pat]
  const verdict = yes
    ? 'Rapoartele sunt egale, deci, din reciproca teoremei lui Thales, $RT \\parallel NP$.'
    : 'Rapoartele sunt diferite. Dacă $RT$ ar fi paralelă cu $NP$, din teorema lui Thales rapoartele ar fi egale; deci $RT$ nu este paralelă cu $NP$.'
  return {
    text: `Pe laturile triunghiului $MNP$ se consideră punctele $R \\in MN$ și $T \\in MP$. Verificați dacă $RT \\parallel NP$, în cazul: ${data}.`,
    solution: lines(first, `$\\frac{MR}{MN} = ${rat(MR, MN)}$ și $\\frac{MT}{MP} = ${rat(MT, MP)}$.`, verdict),
    verify: () => {
      const P: Pts = { M: [0, 0], N: [MN, 0], P: [MP * Math.cos(1.05), MP * Math.sin(1.05)] }
      return parallel(along(P.M, P.N, MR / MN), along(P.M, P.P, MT / MP), P.N, P.P) === same && same === yes
    },
    noFig: true,
  }
}

/** p. 67, ex. 5: RT ∥ NP, one sum or ratio given */
export function tpSum(rng: Rng): Made {
  if (rng() < 0.5) {
    let a: number, b: number
    do { [a, b] = [int(rng, 6, 30), int(rng, 2, 25)] } while (b >= a || gcd(a - b, a) !== 1 || a > 28)
    const t = int(rng, 1, 5), MP = a * t, MT = (a - b) * t, S = MT + MP
    return {
      text: `În triunghiul $MNP$, $R \\in MN$ și $RT \\parallel NP$, $T \\in MP$. Calculați $MP$, dacă $MT + MP = ${S}$ cm, $MN = ${a}$ cm și $RN = ${b}$ cm.`,
      solution: lines(`$MR = MN - RN = ${a} - ${b} = ${a - b}$ cm. Din teorema lui Thales: $\\frac{MT}{MP} = \\frac{MR}{MN} = \\frac{${a - b}}{${a}}$, deci $MT = ${a - b}x$ și $MP = ${a}x$.`,
        `$MT + MP = ${2 * a - b}x = ${S}$, deci $x = ${t}$ și $MP = ${a} \\cdot ${t} = ${MP}$ cm.`),
      verify: () => near(MT / MP, (a - b) / a) && MT + MP === S && MP === a * t,
      noFig: true,
    }
  }
  const [p, q] = coprime(rng, 2, 14)
  if (p < q) return tpSum(rng)
  const u = int(rng, 1, 9), TP = (p - q) * u, MT = q * u
  return {
    text: `În triunghiul $MNP$, $R \\in MN$, $T \\in MP$ și $RT \\parallel NP$. Calculați $MT$, dacă $\\frac{MN}{MR} = \\frac{${p}}{${q}}$ și $TP = ${TP}$ cm.`,
    solution: lines(`Din teorema lui Thales: $\\frac{MT}{MP} = \\frac{MR}{MN} = \\frac{${q}}{${p}}$, deci $MT = ${q}k$, $MP = ${p}k$ și $TP = MP - MT = ${p - q}k$.`,
      `$${p - q}k = ${TP}$, deci $k = ${u}$ și $MT = ${q} \\cdot ${u} = ${MT}$ cm.`),
    verify: () => near(MT / (MT + TP), q / p) && near(MT + TP, p * u),
    noFig: true,
  }
}

/** p. 67, ex. 6: a trapezoid, a parallel to the bases, DM/AM given and BC: NB and NC */
export function trapezoidParallel(rng: Rng): Made {
  const [p, q] = coprime(rng, 1, 9), u = int(rng, 1, 9), BC = (p + q) * u
  const P: Pts = { A: [0, 0], B: [7.6, 0], C: [5.6, 3.2], D: [1.4, 3.2] }
  const M = along(P.A, P.D, clamp(q / (p + q), 0.2, 0.8)), N = along(P.B, P.C, clamp(q / (p + q), 0.2, 0.8))
  return {
    text: `În trapezul $ABCD$, cu $AB \\parallel CD$, $AB > CD$, se consideră $M \\in AD$ și $N \\in BC$, astfel încât $\\frac{DM}{AM} = \\frac{${p}}{${q}}$ și $MN \\parallel AB$. Dacă $BC = ${BC}$ cm, calculați lungimile segmentelor $NB$ și $NC$.`,
    solution: lines(
      `Dreptele paralele $AB$, $MN$, $CD$ determină pe secantele $AD$ și $BC$ segmente proporționale: $\\frac{CN}{NB} = \\frac{DM}{MA} = \\frac{${p}}{${q}}$.`,
      `$NC = ${p}k$, $NB = ${q}k$ și $NC + NB = BC$: $${p + q}k = ${BC}$, deci $k = ${u}$.`, `$NC = ${p * u}$ cm și $NB = ${q * u}$ cm.`),
    verify: () => {
      const m = along(P.A, P.D, q / (p + q)), nn = along(P.B, P.C, q / (p + q))
      return parallel(m, nn, P.A, P.B) && near(dist(nn, P.C) / dist(nn, P.B), p / q) && near((BC * p) / (p + q), p * u) && near(dist(m, P.D) / dist(m, P.A), p / q)
    },
    fig: draw({ ...P, M, N }, { s: 'A-B-C-D-A M-N' }),
  }
}

/** p. 67, ex. 8: right triangle with C = 30°, EF ∥ AB, EF given and AE/AC */
export function rightTriangleParallel(rng: Rng): Made {
  const [p, q] = coprime(rng, 1, 8)
  if (p > q) return rightTriangleParallel(rng)
  const u = int(rng, 1, 6), EF = (q - p) * u, AB = q * u, BC = 2 * AB, FC = 2 * (q - p) * u
  const P: Pts = { A: [0, 0], C: [Math.sqrt(3), 0], B: [0, 1] }
  const E = along(P.A, P.C, clamp(p / q, 0.15, 0.85)), F = meet(E, [E[0], 1], P.B, P.C)
  return {
    text: `În triunghiul dreptunghic $ABC$, $\\sphericalangle A = 90^\\circ$ și $\\sphericalangle C = 30^\\circ$, se consideră punctele $E \\in AC$ și $F \\in BC$ astfel încât $EF \\parallel AB$ și $EF = ${EF}$ cm, iar $\\frac{AE}{AC} = \\frac{${p}}{${q}}$. Calculați lungimile segmentelor $FC$, $BC$ și $AB$.`,
    solution: lines(
      `$EC = AC - AE$, deci $\\frac{EC}{AC} = 1 - \\frac{${p}}{${q}} = \\frac{${q - p}}{${q}}$. Din teorema lui Thales ($EF \\parallel AB$): $\\frac{EF}{AB} = \\frac{CE}{CA} = \\frac{FC}{BC} = \\frac{${q - p}}{${q}}$.`,
      `$AB = ${EF} \\cdot ${q} : ${q - p} = ${AB}$ cm.`,
      `În triunghiul dreptunghic $ABC$, cateta $AB$ se opune unghiului de $30^\\circ$, deci $AB = \\frac{BC}{2}$ și $BC = 2 \\cdot ${AB} = ${BC}$ cm.`,
      `$FC = BC \\cdot \\frac{${q - p}}{${q}} = ${FC}$ cm.`),
    verify: () => {
      const e = along(P.A, P.C, p / q), f = meet(e, [e[0], 1], P.B, P.C), k = AB / dist(P.A, P.B)
      return parallel(e, f, P.A, P.B) && near(dist(e, f) * k, EF) && near(dist(f, P.C) * k, FC) && near(dist(P.B, P.C) * k, BC) && near(angleAt(P.C, P.A, P.B), 30)
    },
    fig: draw({ ...P, E, F }, { s: 'A-B-C-A E-F', ra: ['BAC', 'AEF'] }),
  }
}

/** p. 67, ex. 10: rectangle, E ∈ AB with AE/EB, EF ∥ AC, F ∈ BD: BG/BC and BF/BD */
export function rectangleParallel(rng: Rng): Made {
  const [p, q] = coprime(rng, 1, 9), w = 4.4, h = 2.6
  const R: Pts = { A: [0, 0], B: [w, 0], C: [w, h], D: [0, h] }
  const E = along(R.A, R.B, clamp(p / (p + q), 0.15, 0.85)), F = par(E, R.A, R.C, R.B, R.D), G = meet(E, F, R.B, R.C)
  return {
    text: `Fie $ABCD$ un dreptunghi ($AB > BC$) și punctul $E \\in AB$, astfel încât $\\frac{AE}{EB} = \\frac{${p}}{${q}}$. Dacă $EF \\parallel AC$, $F \\in BD$, iar $EF \\cap BC = \\{G\\}$, calculați valoarea rapoartelor $\\frac{BG}{BC}$ și $\\frac{BF}{BD}$.`,
    solution: lines(
      `$\\frac{BE}{BA} = \\frac{${q}}{${p + q}}$, pentru că $AE = ${p}k$, $EB = ${q}k$.`,
      `În $${T('ABC')}$, $EG \\parallel AC$, deci $\\frac{BG}{BC} = \\frac{BE}{BA} = \\frac{${q}}{${p + q}}$.`,
      `Fie $O$ intersecția diagonalelor. În $${T('ABO')}$, $EF \\parallel AO$, deci $\\frac{BF}{BO} = \\frac{BE}{BA} = \\frac{${q}}{${p + q}}$. Cum $BD = 2BO$: $\\frac{BF}{BD} = \\frac{1}{2} \\cdot \\frac{${q}}{${p + q}} = ${frac(q, 2 * (p + q))}$.`),
    verify: () => {
      const e = along(R.A, R.B, p / (p + q)), f = par(e, R.A, R.C, R.B, R.D), g = meet(e, f, R.B, R.C)
      return near(dist(R.B, g) / dist(R.B, R.C), q / (p + q)) && near(dist(R.B, f) / dist(R.B, R.D), q / (2 * (p + q))) && parallel(e, g, R.A, R.C)
    },
    fig: draw({ ...R, E, F, G }, { s: 'A-B-C-D-A A-C B-D E-G', ra: ['DAB'] }),
  }
}

// ─────────────── level 2 ───────────────

/** where the bisector from V meets the segment UW */
function bisectorFoot(V: Pt, U: Pt, W: Pt): Pt {
  const [vu, vw] = [dist(V, U), dist(V, W)]
  return meet(V, [V[0] + (U[0] - V[0]) / vu + (W[0] - V[0]) / vw, V[1] + (U[1] - V[1]) / vu + (W[1] - V[1]) / vw], U, W)
}

/** p. 68, ex. 15: AC = r·BC (decimal), AB: the bisector from C divides AB */
export function bisectorRatioGiven(rng: Rng): Made {
  const [num, den, dec] = pick(rng, [[3, 8, '0{,}375'], [3, 5, '0{,}6'], [1, 4, '0{,}25'], [4, 5, '0{,}8'], [2, 5, '0{,}4'], [5, 8, '0{,}625'], [3, 4, '0{,}75']] as [number, number, string][])
  const u = int(rng, 2, 8), AB = (num + den) * u
  const tt = 1.5
  const P = tri(den * tt * u, num * tt * u, AB) // BC = den·w, AC = num·w
  const M = bisectorFoot(P.C, P.A, P.B)
  return {
    text: `În triunghiul $ABC$ avem $AC = ${dec} \\cdot BC$ și $AB = ${AB}$ cm. Dacă $CM$ este bisectoarea unghiului $ACB$, $M \\in AB$, calculați $AM$ și $BM$.`,
    solution: lines(
      `$AC = ${dec} \\cdot BC = \\frac{${num}}{${den}} \\cdot BC$, deci $\\frac{AC}{BC} = \\frac{${num}}{${den}}$.`,
      `Din teorema bisectoarei: $\\frac{AM}{BM} = \\frac{AC}{BC} = \\frac{${num}}{${den}}$, deci $AM = ${num}k$, $BM = ${den}k$ și $${num + den}k = ${AB}$, $k = ${u}$.`,
      `$AM = ${num * u}$ cm și $BM = ${den * u}$ cm.`),
    verify: () => near(dist(P.A, P.C) / dist(P.B, P.C), num / den) && near(dist(P.A, M), num * u * (dist(P.A, P.B) / AB)) && near(angleAt(P.C, P.A, M), angleAt(P.C, M, P.B)),
    fig: draw({ ...P, M }, { s: 'A-B-C-A C-M', ang: ['ACM', 'MCB'] }),
  }
}

/** a triangle with M the midpoint of BC, A at distance m from M: the bisectors of AMB and AMC meet AB, AC in N, P */
function medianBisectors(m: number, h: number) {
  const th = 1.15, B: Pt = [-h, 0], C: Pt = [h, 0], A: Pt = [m * Math.cos(th), m * Math.sin(th)], M: Pt = [0, 0]
  const N = along(A, B, m / (m + h)), P = along(A, C, m / (m + h))
  return { A, B, C, M, N, P }
}
const MB_PAIRS: [number, number][] = []
for (let m = 2; m <= 30; m++) for (let h = 2; h <= 30; h++) if (m !== h && (2 * m * h) % (m + h) === 0) MB_PAIRS.push([m, h])

/** p. 68, ex. 14 and 16: M the midpoint of BC, the bisectors of AMB and AMC: NP ∥ BC, the ratio NP/BC */
export function medianBisectorsRatio(rng: Rng): Made {
  const m = int(rng, 3, 20), h = int(rng, 2, 16)
  const g = medianBisectors(m, h)
  return {
    text: `Fie $M$ mijlocul laturii $BC$ a triunghiului $ABC$. Bisectoarea unghiului $AMB$ intersectează latura $AB$ în $N$, iar bisectoarea unghiului $AMC$ intersectează latura $AC$ în $P$. Dacă $AM = ${m}$ cm și $BC = ${2 * h}$ cm, arătați că $NP \\parallel BC$ și calculați $\\frac{NP}{BC}$.`,
    solution: lines(
      `$MB = MC = ${h}$ cm. În $${T('AMB')}$, $MN$ este bisectoare: $\\frac{AN}{NB} = \\frac{MA}{MB} = \\frac{${m}}{${h}}$. În $${T('AMC')}$, $MP$ este bisectoare: $\\frac{AP}{PC} = \\frac{MA}{MC} = \\frac{${m}}{${h}}$.`,
      `Rapoartele sunt egale, deci, din reciproca teoremei lui Thales în $${T('ABC')}$, $NP \\parallel BC$.`,
      `$\\frac{AN}{AB} = \\frac{${m}}{${m + h}}$, deci (Thales) $\\frac{NP}{BC} = \\frac{AN}{AB} = ${frac(m, m + h)}$.`),
    verify: () => near(angleAt(g.M, g.A, g.N), angleAt(g.M, g.N, g.B)) && near(angleAt(g.M, g.A, g.P), angleAt(g.M, g.P, g.C)) && parallel(g.N, g.P, g.B, g.C) && near(dist(g.N, g.P) / dist(g.B, g.C), m / (m + h)),
    fig: draw({ A: g.A, B: g.B, C: g.C, M: g.M, N: g.N, P: g.P }, { s: 'A-B-C-A A-M N-P', ang: ['AMN', 'NMB', 'AMP', 'PMC'] }),
  }
}

/** p. 68, ex. 22: the three parallels through E and F in a triangle, six lengths */
export function triangleThreeParallels(rng: Rng): Made {
  let q: number, p: number, a: number, b: number, c: number
  do {
    q = pick(rng, [3, 4, 5, 6]); p = int(rng, 1, q - 1); a = int(rng, 3, 8); b = int(rng, 3, 8); c = int(rng, 3, 8)
  } while (gcd(p, q) !== 1 || 2 * p === q || !fair(a, b, c))
  const AB = q * a, BC = q * b, AC = q * c, BE = p * a
  const AH = c * p, GC = c * p, AG = c * (q - p), HG = Math.abs(AG - AH), EF = c * p, FH = a * (q - p), EG = b * (q - p)
  const P = tri(BC, AC, AB)
  const E = along(P.B, P.A, p / q), F = par(E, P.A, P.C, P.B, P.C), G = par(E, P.B, P.C, P.A, P.C), H = par(F, P.A, P.B, P.A, P.C)
  return {
    text: `Triunghiul $ABC$ are laturile $AB = ${AB}$ cm, $BC = ${BC}$ cm și $AC = ${AC}$ cm. Pe latura $AB$ se ia punctul $E$ astfel încât $BE = ${BE}$ cm. Prin $E$ se duc $EF \\parallel AC$, $F \\in BC$ și $EG \\parallel BC$, $G \\in AC$, iar prin $F$ se duce $FH \\parallel AB$, $H \\in AC$. Aflați lungimile segmentelor: $AH$, $HG$, $GC$, $EF$, $FH$, $EG$.`,
    solution: lines(
      `$\\frac{BE}{AB} = \\frac{${BE}}{${AB}} = ${frac(p, q)}$ și $\\frac{AE}{AB} = ${frac(q - p, q)}$.`,
      `$EF \\parallel AC$: $\\frac{BF}{BC} = \\frac{EF}{AC} = \\frac{BE}{BA} = ${frac(p, q)}$, deci $EF = ${AC} \\cdot ${frac(p, q)} = ${EF}$ cm, $BF = ${(BC * p) / q}$ cm și $FC = ${BC - (BC * p) / q}$ cm.`,
      `$EG \\parallel BC$: $\\frac{AG}{AC} = \\frac{EG}{BC} = \\frac{AE}{AB} = ${frac(q - p, q)}$, deci $AG = ${AG}$ cm, $GC = ${GC}$ cm, $EG = ${EG}$ cm.`,
      `$FH \\parallel AB$: $\\frac{CH}{CA} = \\frac{FH}{AB} = \\frac{CF}{CB} = ${frac(q - p, q)}$, deci $FH = ${FH}$ cm, $CH = ${AG}$ cm, $AH = ${AC} - ${AG} = ${AH}$ cm.`,
      `$H$ și $G$ sunt pe $AC$, la $${AH}$ cm și $${AG}$ cm de $A$: $HG = |${AG} - ${AH}| = ${HG}$ cm.`),
    verify: () => {
      const k = AB / dist(P.A, P.B)
      return near(dist(P.B, E) * k, BE) && near(dist(E, F) * k, EF) && near(dist(F, H) * k, FH) && near(dist(E, G) * k, EG) && near(dist(P.A, H) * k, AH)
        && near(dist(H, G) * k, HG) && near(dist(G, P.C) * k, GC) && near(dist(P.A, G) * k, AG)
    },
    fig: draw({ ...P, E, F, G, H }, { s: 'A-B-C-A E-F E-G F-H' }),
  }
}

/** p. 68, ex. 11: AD/AB and AE/AC from BD/AB and aEC = bAE: DE ∥ BC, DE and the perimeter of ADE */
export function parallelFromRatios(rng: Rng): Made {
  let a: number, b: number, s: number, t: number, w: number
  do { [a, b] = coprime(rng, 1, 7); [s, t, w] = [int(rng, 2, 8), int(rng, 2, 8), int(rng, 2, 8)] } while (a > b || !fair(s, t, w))
  const AB = b * s, AC = b * t, BC = b * w
  const AD = a * s, AE = a * t, DE = a * w, per = AD + AE + DE
  const P = tri(BC, AC, AB), D = along(P.A, P.B, a / b), E = along(P.A, P.C, a / b)
  return {
    text: `În triunghiul $ABC$ se dau $AB = ${AB}$ cm, $AC = ${AC}$ cm și $BC = ${BC}$ cm, iar punctul $D$ aparține laturii $AB$ astfel încât $\\frac{BD}{AB} = \\frac{${b - a}}{${b}}$ și punctul $E$ aparține laturii $AC$ pentru care $${co(a, 'EC')} = ${co(b - a, 'AE')}$. a) Arătați că dreapta $DE$ este paralelă cu latura $BC$. b) Calculați lungimea segmentului $DE$. c) Calculați perimetrul triunghiului $ADE$.`,
    solution: lines(
      `a) $BD = \\frac{${b - a}}{${b}} \\cdot ${AB} = ${AB - AD}$ cm, deci $AD = ${AB} - ${AB - AD} = ${AD}$ cm și $\\frac{AD}{AB} = ${frac(a, b)}$. Din $${co(a, 'EC')} = ${co(b - a, 'AE')}$: $\\frac{AE}{EC} = \\frac{${a}}{${b - a}}$, deci $AE = ${a}x$, $EC = ${b - a}x$, $AC = ${b}x$ și $\\frac{AE}{AC} = ${frac(a, b)}$.`,
      `Rapoartele $\\frac{AD}{AB}$ și $\\frac{AE}{AC}$ sunt egale, deci, din reciproca teoremei lui Thales, $DE \\parallel BC$.`,
      `b) $AE = ${AC} \\cdot ${frac(a, b)} = ${AE}$ cm. Cum $DE \\parallel BC$, triunghiurile $ADE$ și $ABC$ sunt asemenea, deci $\\frac{DE}{BC} = \\frac{AD}{AB} = ${frac(a, b)}$ și $DE = ${BC} \\cdot ${frac(a, b)} = ${DE}$ cm.`,
      `c) $\\mathcal{P}_{ADE} = AD + AE + DE = ${AD} + ${AE} + ${DE} = ${per}$ cm.`),
    verify: () => {
      const k = AB / dist(P.A, P.B), d2 = along(P.B, P.A, (b - a) / b), e2 = along(P.C, P.A, (b - a) / b)
      return parallel(d2, e2, P.B, P.C) && near(dist(d2, e2) * k, DE) && near((dist(P.A, d2) + dist(P.A, e2) + dist(d2, e2)) * k, per) && a * (AC - AE) === (b - a) * AE
    },
    fig: draw({ ...P, D, E }, { s: 'A-B-C-A D-E' }),
  }
}

/** p. 68, ex. 20: parallelogram, M the midpoint of DC: EF = AB/3 */
export function parallelogramMidpointEF(rng: Rng): Made {
  const AB = 3 * int(rng, 2, 14)
  const P: Pts = { A: [0, 0], B: [6, 0], C: [8, 3], D: [2, 3] }
  const M = mid(P.D, P.C), E = meet(P.A, M, P.B, P.D), F = meet(P.B, M, P.A, P.C)
  return {
    text: `În paralelogramul $ABCD$ se notează cu $M$ mijlocul laturii $DC$. Știind că $AM \\cap BD = \\{E\\}$ și $BM \\cap AC = \\{F\\}$, arătați că $EF \\parallel AB$ și calculați lungimea segmentului $EF$, dacă $AB = ${AB}$ cm.`,
    solution: lines(
      `$DM = \\frac{DC}{2} = \\frac{AB}{2}$ și $DM \\parallel AB$, deci triunghiurile $MDE$ și $ABE$ au laturile paralele: $\\frac{ME}{EA} = \\frac{DM}{AB} = \\frac{1}{2}$, adică $ME = \\frac{MA}{3}$.`,
      `La fel, $CM \\parallel AB$ și $CM = \\frac{AB}{2}$ dau $\\frac{MF}{FB} = \\frac{CM}{AB} = \\frac{1}{2}$, deci $MF = \\frac{MB}{3}$.`,
      `Cum $\\frac{ME}{MA} = \\frac{MF}{MB} = \\frac{1}{3}$, din reciproca teoremei lui Thales în $${T('MAB')}$ rezultă $EF \\parallel AB$ și $\\frac{EF}{AB} = \\frac{1}{3}$.`,
      `$EF = \\frac{${AB}}{3} = ${AB / 3}$ cm.`),
    verify: () => parallel(E, F, P.A, P.B) && near(dist(E, F), dist(P.A, P.B) / 3) && near(dist(P.A, P.B), dist(P.D, P.C)),
    fig: draw({ ...P, M, E, F }, { s: 'A-B-C-D-A A-M B-M B-D A-C' }),
  }
}

/** p. 68, ex. 13: parallelogram, E ∈ AC with AE:EC, the parallels EF ∥ AB, EG ∥ BC */
export function parallelogramEG(rng: Rng): Made {
  const [p, q] = coprime(rng, 1, 6), u = int(rng, 1, 5), v = int(rng, 1, 5), AD = (p + q) * u, DC = (p + q) * v
  const P: Pts = { A: [0, 0], B: [6, 0], C: [8, 3], D: [2, 3] }
  const E = along(P.A, P.C, p / (p + q)), F = meet(E, [E[0] + 1, E[1]], P.A, P.D), G = meet(E, [E[0] + 2, E[1] + 3], P.D, P.C)
  const FD = q * u, DG = p * v
  return {
    text: `În paralelogramul $ABCD$, $E \\in AC$, $F \\in AD$ și $G \\in DC$, astfel încât $EF \\parallel AB$ și $EG \\parallel BC$. Dacă $\\frac{AE}{EC} = \\frac{${p}}{${q}}$, $AD = ${AD}$ cm și $DC = ${DC}$ cm, calculați $FD$, $DG$ și valoarea sumei $\\frac{FD}{AD} + \\frac{DG}{DC}$.`,
    solution: lines(
      `În $${T('ADC')}$, $EF \\parallel DC$ (deoarece $EF \\parallel AB$ și $AB \\parallel DC$), deci $\\frac{AF}{AD} = \\frac{AE}{AC} = \\frac{${p}}{${p + q}}$ și $\\frac{FD}{AD} = \\frac{${q}}{${p + q}}$, $FD = ${FD}$ cm.`,
      `În același triunghi, $EG \\parallel AD$, deci $\\frac{CG}{CD} = \\frac{CE}{CA} = \\frac{${q}}{${p + q}}$ și $\\frac{DG}{DC} = \\frac{${p}}{${p + q}}$, $DG = ${DG}$ cm.`,
      `$\\frac{FD}{AD} + \\frac{DG}{DC} = \\frac{${q}}{${p + q}} + \\frac{${p}}{${p + q}} = 1$.`),
    verify: () => {
      const e = along(P.A, P.C, p / (p + q)), f = meet(e, [e[0] + 1, e[1]], P.A, P.D), g = meet(e, [e[0] + 2, e[1] + 3], P.D, P.C)
      return parallel(e, f, P.A, P.B) && parallel(e, g, P.B, P.C) && near(dist(f, P.D) / dist(P.A, P.D), q / (p + q)) && near(dist(g, P.D) / dist(P.D, P.C), p / (p + q)) && FD * (p + q) === q * AD && DG * (p + q) === p * DC
    },
    fig: draw({ ...P, E, F, G }, { s: 'A-B-C-D-A A-C E-F E-G' }),
  }
}

/** p. 68, ex. 23: M on AB, MN ∥ AC, MP ∥ BC: BN/BC + AP/AC = 1 */
export function triangleTwoParallels(rng: Rng): Made {
  const [p, q] = coprime(rng, 1, 7), u = int(rng, 1, 6), v = int(rng, 1, 6), BC = (p + q) * u, AC = (p + q) * v
  const P = SHAPE(), M = along(P.A, P.B, clamp(p / (p + q), 0.2, 0.8)), N = par(M, P.A, P.C, P.B, P.C), Pp = par(M, P.B, P.C, P.A, P.C)
  const BN = q * u, AP = p * v
  return {
    text: `Pe latura $AB$ a triunghiului $ABC$ se ia punctul $M$, astfel încât $\\frac{AM}{MB} = \\frac{${p}}{${q}}$. Prin $M$ se duc dreptele $MN \\parallel AC$ ($N \\in BC$) și $MP \\parallel BC$ ($P \\in AC$). Dacă $BC = ${BC}$ cm și $AC = ${AC}$ cm, calculați $BN$, $AP$ și valoarea sumei $\\frac{BN}{BC} + \\frac{AP}{AC}$.`,
    solution: lines(
      `$AM = ${p}k$, $MB = ${q}k$, deci $AB = ${p + q}k$.`,
      `$MN \\parallel AC$: $\\frac{BN}{BC} = \\frac{BM}{BA} = \\frac{${q}}{${p + q}}$, deci $BN = ${BN}$ cm.`,
      `$MP \\parallel BC$: $\\frac{AP}{AC} = \\frac{AM}{AB} = \\frac{${p}}{${p + q}}$, deci $AP = ${AP}$ cm.`,
      `$\\frac{BN}{BC} + \\frac{AP}{AC} = \\frac{${q}}{${p + q}} + \\frac{${p}}{${p + q}} = 1$.`),
    verify: () => {
      const m = along(P.A, P.B, p / (p + q)), nn = par(m, P.A, P.C, P.B, P.C), pp = par(m, P.B, P.C, P.A, P.C)
      return parallel(m, nn, P.A, P.C) && parallel(m, pp, P.B, P.C) && near(dist(P.B, nn) / dist(P.B, P.C), q / (p + q)) && near(dist(P.A, pp) / dist(P.A, P.C), p / (p + q))
        && near(dist(P.B, nn) / dist(P.B, P.C) + dist(P.A, pp) / dist(P.A, P.C), 1) && BN * (p + q) === q * BC && AP * (p + q) === p * AC
    },
    fig: draw({ ...P, M, N, P: Pp }, { s: 'A-B-C-A M-N M-P' }),
  }
}

/** p. 68, ex. 18: M ∈ AO, N ∈ BO in a trapezoid: is MN ∥ DC? */
export function diagonalParallelCheck(rng: Rng): Made {
  const [p, q] = coprime(rng, 1, 7), yes = rng() < 0.5
  let r: number, s: number
  if (yes) { r = p; s = p + q } else {
    do { s = int(rng, 3, 15); r = int(rng, 1, s - 1) } while (gcd(r, s) !== 1 || r * (p + q) === p * s)
  }
  const nbno = frac(r, s - r)
  return {
    text: `În trapezul $ABCD$, cu $AB \\parallel CD$, $AB > CD$ și $AC \\cap BD = \\{O\\}$, se iau punctele $M \\in AO$ și $N \\in BO$ astfel încât $\\frac{AM}{MO} = \\frac{${p}}{${q}}$ și $\\frac{BN}{BO} = \\frac{${r}}{${s}}$. Stabiliți dacă $MN \\parallel DC$.`,
    solution: lines(
      `$\\frac{BN}{BO} = \\frac{${r}}{${s}}$ dă $BN = ${r}k$, $BO = ${s}k$ și $NO = ${s - r}k$, deci $\\frac{BN}{NO} = ${nbno}$, iar $\\frac{AM}{MO} = ${frac(p, q)}$.`,
      yes
        ? `Rapoartele $\\frac{AM}{MO}$ și $\\frac{BN}{NO}$ sunt egale, deci, din reciproca teoremei lui Thales în $${T('OAB')}$, $MN \\parallel AB$. Cum $AB \\parallel DC$, rezultă $MN \\parallel DC$.`
        : `Rapoartele $\\frac{AM}{MO}$ și $\\frac{BN}{NO}$ sunt diferite, deci $MN$ nu este paralelă cu $AB$. Cum $AB \\parallel DC$, nici $DC$ nu este paralelă cu $MN$.`),
    verify: () => {
      const P: Pts = { A: [0, 0], B: [7, 0], C: [5, 3], D: [1.5, 3] }
      const O = meet(P.A, P.C, P.B, P.D), M = along(P.A, O, p / (p + q)), N = along(P.B, O, r / s)
      return parallel(M, N, P.D, P.C) === yes && ((p * (s - r) === q * r) === yes)
    },
    noFig: true,
  }
}

// ─────────────── level 3 ───────────────

/** p. 64, ex. 15: the median CM, the points D, E, F dividing BC in four, parallels to AB meeting CM */
export function quarterPoints(rng: Rng): Made {
  const a = int(rng, 2, 10), m = int(rng, 3, 20), AB = 8 * a, CM = 4 * m
  const P: Pts = { A: [0, 0], B: [8, 0], C: [2.8, 5.6] }
  const M = mid(P.A, P.B), D = along(P.B, P.C, 0.25), E = along(P.B, P.C, 0.5), F = along(P.B, P.C, 0.75)
  const hz = (X: Pt) => meet(X, [X[0] + 1, X[1]], P.C, M)
  const D1 = hz(D), E1 = hz(E), F1 = hz(F)
  const val = [2 * a, a, 2 * m, 3 * m, 3 * m, 3 * a] // EE', FF', ME', D'C, MF', DD'
  return {
    text: `În triunghiul $ABC$, cu $AB = ${AB}$ cm, considerăm mediana $CM$, $CM = ${CM}$ cm. Dacă $D, E, F \\in BC$ astfel încât $BD = DE = EF = FC$ și $D', E', F' \\in CM$ astfel încât $DD' \\parallel EE' \\parallel FF' \\parallel AB$, calculați lungimile segmentelor $EE'$, $FF'$, $ME'$, $D'C$, $MF'$, $DD'$.`,
    solution: lines(
      `$M$ este mijlocul lui $AB$, deci $MB = ${AB / 2}$ cm. Punctele $D, E, F$ împart $BC$ în patru părți egale: $CD = \\frac{3}{4}BC$, $CE = \\frac{1}{2}BC$, $CF = \\frac{1}{4}BC$.`,
      `În $${T('CBM')}$ (paralelele la $BM$ prin $D$, $E$, $F$): $\\frac{DD'}{BM} = \\frac{CD'}{CM} = \\frac{CD}{CB} = \\frac{3}{4}$, $\\frac{EE'}{BM} = \\frac{CE'}{CM} = \\frac{1}{2}$, $\\frac{FF'}{BM} = \\frac{CF'}{CM} = \\frac{1}{4}$.`,
      `$DD' = \\frac{3}{4} \\cdot ${AB / 2} = ${3 * a}$ cm, $EE' = ${2 * a}$ cm, $FF' = ${a}$ cm.`,
      `$D'C = \\frac{3}{4} \\cdot ${CM} = ${3 * m}$ cm, $CE' = ${2 * m}$ cm, $CF' = ${m}$ cm, deci $ME' = CM - CE' = ${CM} - ${2 * m} = ${2 * m}$ cm și $MF' = CM - CF' = ${CM} - ${m} = ${3 * m}$ cm.`),
    verify: () => {
      const k = AB / 8, kc = CM / dist(P.C, M)
      return [dist(E, E1) * k, dist(F, F1) * k, dist(M, E1) * kc, dist(D1, P.C) * kc, dist(M, F1) * kc, dist(D, D1) * k].every((x, i) => near(x, val[i]))
        && parallel(D, D1, P.A, P.B) && parallel(E, E1, P.A, P.B) && parallel(F, F1, P.A, P.B) && near(dist(P.B, D), dist(F, P.C))
    },
    fig: draw({ ...P, M, D, E, F, 'D′': D1, 'E′': E1, 'F′': F1 }, { s: 'A-B-C-A C-M D-D′ E-E′ F-F′' }),
  }
}

const ISOS: [number, number][] = [[2, 3], [2, 5], [2, 6], [3, 2], [3, 4], [3, 6], [4, 3], [4, 6], [4, 9], [5, 2], [5, 4], [5, 6], [5, 8]]

/** p. 70, ex. 43: isosceles trapezoid with B = 45°, AB = k·CD, the heights, G and H */
export function isoscelesTrapezoidG(rng: Rng): Made {
  const [k, h] = pick(rng, ISOS), c = (2 * h) / (k - 1)
  const P: Pts = { A: [0, 0], B: [2 * h + c, 0], C: [h + c, h], D: [h, h], E: [h + c, 0], F: [h, 0], G: [h, h + c] }
  const H = meet(P.A, P.G, P.D, P.C)
  const ratio = frac(c, h + c)
  return {
    text: `În trapezul isoscel $ABCD$ cu $AB \\parallel CD$, se știe că $\\sphericalangle B = 45^\\circ$ și $AB = ${k} \\cdot CD$. Fie $CE \\perp AB$, $DF \\perp AB$, $E, F \\in AB$. Dacă $CE = DF = ${h}$ cm, atunci: a) calculați lungimile bazelor trapezului; b) dacă $BC \\cap DF = \\{G\\}$ și $AG \\cap CD = \\{H\\}$, calculați valoarea raportului $\\frac{GH}{GA}$.`,
    solution: lines(
      `a) În triunghiul dreptunghic $CEB$, $\\sphericalangle B = 45^\\circ$, deci este isoscel: $EB = CE = ${h}$ cm. La fel $AF = DF = ${h}$ cm. $FECD$ este dreptunghi, deci $FE = CD$. Notăm $CD = x$: $AB = AF + FE + EB = ${2 * h} + x$.`,
      `Din $AB = ${k} \\cdot CD$: $${2 * h} + x = ${k}x$, deci $x = \\frac{${2 * h}}{${k - 1}} = ${n(c)}$. Baza mică $CD = ${n(c)}$ cm, baza mare $AB = ${n(k * c)}$ cm.`,
      `b) $\\sphericalangle GFB = 90^\\circ$ și $\\sphericalangle B = 45^\\circ$, deci $FG = FB = ${n(h + c)}$ cm, iar $DG = FG - DF = ${n(c)}$ cm. $DH \\parallel AF$ (ambele sunt perpendiculare pe $DF$), deci din teorema lui Thales în $${T('GAF')}$: $\\frac{GH}{GA} = \\frac{GD}{GF} = \\frac{${n(c)}}{${n(h + c)}} = ${ratio}$.`),
    verify: () => {
      const gh = dist(P.G, H) / dist(P.G, P.A)
      return near(dist(P.A, P.B), k * dist(P.D, P.C)) && near(dist(P.B, P.C), dist(P.A, P.D)) && near(angleAt(P.B, P.C, P.E), 45)
        && near(gh, c / (h + c)) && near(angleAt(P.A, P.D, P.F), 45) && near(dist(P.D, P.C), c)
    },
    fig: draw({ ...P, H }, { s: 'A-B-C-D-A C-E F-D-G B-C-G A-G', ra: ['CEA', 'DFB'] }),
  }
}

const EXT: [number, number, number][] = []
for (let b = 3; b <= 24; b++) for (let c = 2; c < b; c++) for (let a = Math.max(2, b - c + 1); a < b + c && a <= 24; a++) if ((a * c) % (b - c) === 0 && (a * c) / (b - c) <= 60) EXT.push([a, b, c])

/** p. 70, ex. 44: the exterior bisector of A meets the line BC in E: EB and EC */
export function exteriorBisector(rng: Rng): Made {
  const [a, b0, c0] = pick(rng, EXT), swap = rng() < 0.5
  const [b, c] = swap ? [c0, b0] : [b0, c0]
  const x = (a * Math.min(b, c)) / Math.abs(b - c), y = x + a
  const near1 = b < c ? 'C' : 'B', small = Math.min(b, c), big = Math.max(b, c)
  const [EB, EC] = near1 === 'B' ? [x, y] : [y, x]
  return {
    text: `În triunghiul $ABC$, $AB = ${c}$ cm, $AC = ${b}$ cm și $BC = ${a}$ cm. Bisectoarea exterioară a unghiului $BAC$ intersectează dreapta $BC$ în $E$. Calculați lungimile segmentelor $EB$ și $EC$.`,
    solution: lines(
      `Bisectoarea exterioară împarte latura opusă (în exterior) în segmente proporționale cu celelalte două laturi: $\\frac{EB}{EC} = \\frac{AB}{AC} = \\frac{${c}}{${b}}$.`,
      `Cum $${b < c ? 'AC' : 'AB'}$ este latura mai mică, $E$ se află pe prelungirea lui $BC$, de partea lui $${near1}$; deci $E${near1 === 'B' ? 'C' : 'B'} = E${near1} + ${a}$.`,
      `Notăm $E${near1} = x$: $\\frac{x}{x + ${a}} = \\frac{${small}}{${big}}$, deci $${big}x = ${small}x + ${small * a}$, ${big - small === 1 ? `deci $x = ${x}$` : `$${big - small}x = ${small * a}$ și $x = ${x}$`}.`,
      `$EB = ${EB}$ cm și $EC = ${EC}$ cm.`),
    verify: () => {
      const P = tri(a, b, c), u1: Pt = [(P.B[0] - P.A[0]) / c, (P.B[1] - P.A[1]) / c], u2: Pt = [(P.C[0] - P.A[0]) / b, (P.C[1] - P.A[1]) / b]
      const E = meet(P.A, [P.A[0] + u1[0] - u2[0], P.A[1] + u1[1] - u2[1]], P.B, P.C)
      return near(dist(E, P.B), EB) && near(dist(E, P.C), EC) && near(EB * b, EC * c)
    },
    noFig: true,
  }
}

/** p. 68, ex. 37: as the ratio form, but the length of NP asked (level 3) */
export function medianBisectorsLength(rng: Rng): Made {
  const [m, h] = pick(rng, MB_PAIRS), NP = (2 * m * h) / (m + h)
  const g = medianBisectors(m, h)
  return {
    text: `Fie $M$ mijlocul laturii $BC$ a triunghiului $ABC$. Bisectoarea unghiului $AMB$ intersectează $AB$ în $N$, iar bisectoarea unghiului $AMC$ intersectează $AC$ în $P$. Arătați că $NP \\parallel BC$ și calculați lungimea lui $NP$, dacă $AM = ${m}$ cm și $BC = ${2 * h}$ cm.`,
    solution: lines(
      `$MB = MC = ${h}$ cm. Teorema bisectoarei în $${T('AMB')}$ și $${T('AMC')}$: $\\frac{AN}{NB} = \\frac{MA}{MB} = \\frac{${m}}{${h}}$ și $\\frac{AP}{PC} = \\frac{MA}{MC} = \\frac{${m}}{${h}}$.`,
      `Rapoartele sunt egale, deci $NP \\parallel BC$ (reciproca teoremei lui Thales).`,
      `$\\frac{AN}{AB} = \\frac{${m}}{${m + h}}$ și, din Thales, $\\frac{NP}{BC} = \\frac{AN}{AB}$, deci $NP = ${2 * h} \\cdot \\frac{${m}}{${m + h}} = ${NP}$ cm.`),
    verify: () => parallel(g.N, g.P, g.B, g.C) && near(angleAt(g.M, g.A, g.N), angleAt(g.M, g.N, g.B)) && near(dist(g.N, g.P), NP) && near(dist(g.B, g.C), 2 * h),
    fig: draw({ A: g.A, B: g.B, C: g.C, M: g.M, N: g.N, P: g.P }, { s: 'A-B-C-A A-M N-P', ang: ['AMN', 'NMB', 'AMP', 'PMC'] }),
  }
}

/** test p. 71, I.6: AM, MN ∥ BC: CN */
export function testParallelCN(rng: Rng): Made {
  const [p, q] = coprime(rng, 1, 9)
  if (p > q) return testParallelCN(rng)
  const s = int(rng, 1, 6), t = int(rng, 1, 6), AB = q * s, AC = q * t, AM = p * s, CN = (q - p) * t
  const P = SHAPE(), M = along(P.A, P.B, clamp(p / q, 0.2, 0.8)), N = par(M, P.B, P.C, P.A, P.C)
  return {
    text: `Se consideră triunghiul $ABC$ cu $AB = ${AB}$ cm și $AC = ${AC}$ cm, iar $M$ un punct pe latura $AB$ astfel încât $AM = ${AM}$ cm și paralela prin $M$ la latura $BC$ intersectează latura $AC$ în punctul $N$. Lungimea segmentului $CN$ este egală cu... cm.`,
    solution: lines(`Din teorema lui Thales ($MN \\parallel BC$): $\\frac{AN}{AC} = \\frac{AM}{AB} = \\frac{${AM}}{${AB}} = ${frac(p, q)}$.`, `$AN = ${AC} \\cdot ${frac(p, q)} = ${p * t}$ cm, deci $CN = AC - AN = ${AC} - ${p * t} = ${CN}$ cm.`),
    verify: () => {
      const m = along(P.A, P.B, AM / AB), nn = par(m, P.B, P.C, P.A, P.C), k = AC / dist(P.A, P.C)
      return parallel(m, nn, P.B, P.C) && near(dist(nn, P.C) * k, CN)
    },
    fig: draw({ ...P, M, N }, { s: 'A-B-C-A M-N' }),
  }
}

/** test p. 72, III.3: M the midpoint of the hypotenuse, MD ⊥ AB, ME ⊥ AC */
export function testRightMidpoint(rng: Rng): Made {
  const AB = 2 * int(rng, 2, 12), AC = 2 * int(rng, 2, 12)
  if (AB === AC) return testRightMidpoint(rng)
  const P: Pts = { A: [0, 0], B: [AB, 0], C: [0, AC] }
  const M = mid(P.B, P.C), D: Pt = [M[0], 0], E: Pt = [0, M[1]]
  return {
    text: `Din punctul $M$, mijlocul ipotenuzei $BC$ a unui triunghi dreptunghic $ABC$ ($\\sphericalangle A = 90^\\circ$), construim perpendicularele pe laturile $AB$ și $AC$, care se intersectează cu laturile respective în punctele $D$ și, respectiv, $E$. Dacă $AB = ${AB}$ cm și $AC = ${AC}$ cm, calculați $MD$, $ME$ și raportul $\\frac{ME}{MD}$.`,
    solution: lines(
      `$MD \\perp AB$ și $AC \\perp AB$, deci $MD \\parallel AC$; $M$ este mijlocul lui $BC$, deci (reciproca teoremei lui Thales) $D$ este mijlocul lui $AB$ și $MD$ este linie mijlocie: $MD = \\frac{AC}{2} = ${AC / 2}$ cm.`,
      `La fel, $ME \\parallel AB$ și $ME = \\frac{AB}{2} = ${AB / 2}$ cm.`,
      `$\\frac{ME}{MD} = ${rat(AB / 2, AC / 2)}$, adică raportul $\\frac{AB}{AC}$.`),
    verify: () => near(dist(M, D), AC / 2) && near(dist(M, E), AB / 2) && near(dist(M, E) / dist(M, D), AB / AC) && near(angleAt(D, M, P.A), 90) && near(angleAt(E, M, P.A), 90),
    fig: draw({ ...P, M, D, E }, { s: 'A-B-C-A M-D M-E', ra: ['BAC', 'MDA', 'MEA'] }),
  }
}

/** test p. 72, III.4: M on AC, MP ∥ BC, MN ∥ AB: NB/BC + PB/AB = 1 */
export function trianglePairParallelsTest(rng: Rng): Made {
  const [p, q] = coprime(rng, 1, 7), u = int(rng, 1, 6), v = int(rng, 1, 6), AB = (p + q) * u, BC = (p + q) * v
  const NB = (p * BC) / (p + q), PB = (q * AB) / (p + q)
  const P = SHAPE(), M = along(P.A, P.C, clamp(p / (p + q), 0.2, 0.8)), Pp = par(M, P.B, P.C, P.A, P.B), N = par(M, P.A, P.B, P.B, P.C)
  return {
    text: `În triunghiul $ABC$ se ia punctul $M$ pe latura $AC$, astfel încât $\\frac{AM}{MC} = \\frac{${p}}{${q}}$. Fie $MP \\parallel BC$, cu $P \\in AB$, și $MN \\parallel AB$, cu $N \\in BC$. Dacă $AB = ${AB}$ cm și $BC = ${BC}$ cm, calculați $NB$, $PB$ și arătați că $\\frac{NB}{BC} + \\frac{PB}{AB} = 1$.`,
    solution: lines(
      `$AM = ${p}k$, $MC = ${q}k$, $AC = ${p + q}k$.`,
      `$MN \\parallel AB$: $\\frac{CN}{CB} = \\frac{CM}{CA} = \\frac{${q}}{${p + q}}$, deci $\\frac{NB}{BC} = 1 - \\frac{${q}}{${p + q}} = \\frac{${p}}{${p + q}}$ și $NB = ${NB}$ cm.`,
      `$MP \\parallel BC$: $\\frac{AP}{AB} = \\frac{AM}{AC} = \\frac{${p}}{${p + q}}$, deci $\\frac{PB}{AB} = \\frac{${q}}{${p + q}}$ și $PB = ${PB}$ cm.`,
      `$\\frac{NB}{BC} + \\frac{PB}{AB} = \\frac{${p}}{${p + q}} + \\frac{${q}}{${p + q}} = 1$.`),
    verify: () => {
      const m = along(P.A, P.C, p / (p + q)), pp = par(m, P.B, P.C, P.A, P.B), nn = par(m, P.A, P.B, P.B, P.C)
      return parallel(m, pp, P.B, P.C) && parallel(m, nn, P.A, P.B) && near(dist(nn, P.B) / dist(P.B, P.C) + dist(pp, P.B) / dist(P.A, P.B), 1) && near(dist(nn, P.B) / dist(P.B, P.C), p / (p + q))
    },
    fig: draw({ ...P, M, N, P: Pp }, { s: 'A-B-C-A M-N M-P' }),
  }
}

// ═════════════════════════════ trapezoid and centroid forms ═════════════════════════════

/** p. 67, ex. 7 and test p. 71, II.1: the bases of a trapezoid from the midline and the segment between the midpoints of the diagonals */
export function trapezoidBases(rng: Rng): Made {
  if (rng() < 0.5) {
    const d = int(rng, 2, 14), m = d + int(rng, 2, 30)
    return {
      text: `Un trapez are lungimea liniei mijlocii egală cu $${m}$ cm, iar lungimea segmentului care unește mijloacele diagonalelor este de $${d}$ cm. Calculați lungimile bazelor trapezului.`,
      solution: lines('Notăm bazele cu $a$ și $b$, $a > b$. Linia mijlocie este $\\frac{a + b}{2}$, iar segmentul care unește mijloacele diagonalelor este $\\frac{a - b}{2}$.',
        `$a + b = ${2 * m}$ și $a - b = ${2 * d}$. Adunând: $2a = ${2 * m + 2 * d}$, deci $a = ${m + d}$ cm, iar $b = ${2 * m} - ${m + d} = ${m - d}$ cm.`),
      verify: () => near(((m + d) + (m - d)) / 2, m) && near(((m + d) - (m - d)) / 2, d) && m - d > 0,
      noFig: true,
    }
  }
  const d = int(rng, 2, 9), big = 2 * d + int(rng, 2, 30) * 2, delta = (big - (big - 2 * d)) / 2, small = big - 2 * delta, mm = big - delta
  return {
    text: `Într-un trapez lungimea bazei mari este de $${big}$ cm. Dacă diferența dintre lungimea bazei mari și lungimea liniei mijlocii este de $${delta}$ cm, atunci lungimea bazei mici este...`,
    solution: lines(`Linia mijlocie este $${big} - ${delta} = ${mm}$ cm.`, `Linia mijlocie este media bazelor: $\\frac{${big} + b}{2} = ${mm}$, deci $${big} + b = ${2 * mm}$ și $b = ${small}$ cm.`),
    verify: () => near((big + small) / 2, mm) && big - mm === delta && small > 0,
    noFig: true,
  }
}

/** test p. 71, II.2 and more: AB, CD given, the three parts of the midline cut by the diagonals */
export function trapezoidMidlineDiagonals(rng: Rng): Made {
  const b = 2 * int(rng, 2, 9), a = b + 2 * int(rng, 1, 9)
  const P: Pts = { A: [0, 0], B: [a, 0], D: [a * 0.12, a * 0.55], C: [a * 0.12 + b, a * 0.55] }
  const M = mid(P.A, P.D), N = mid(P.B, P.C), X = meet(M, N, P.A, P.C), Y = meet(M, N, P.B, P.D)
  return {
    text: `Un trapez $ABCD$, cu $AB \\parallel CD$, are $AB = ${a}$ cm și $CD = ${b}$ cm. Fie $M$ și $N$ mijloacele laturilor neparalele $AD$ și $BC$. Diagonalele $AC$ și $BD$ taie linia mijlocie $MN$ în $X$ și, respectiv, $Y$. Calculați lungimea liniei mijlocii și lungimile segmentelor $MX$, $XY$ și $YN$.`,
    solution: lines(
      `Linia mijlocie: $MN = \\frac{${a} + ${b}}{2} = ${(a + b) / 2}$ cm.`,
      `În $${T('ADC')}$, $MX$ este linie mijlocie ($M$ mijlocul lui $AD$, $MX \\parallel DC$), deci $MX = \\frac{DC}{2} = ${b / 2}$ cm. La fel, în $${T('BCD')}$: $YN = \\frac{DC}{2} = ${b / 2}$ cm.`,
      `$XY = MN - MX - YN = ${(a + b) / 2} - ${b / 2} - ${b / 2} = ${(a - b) / 2}$ cm (este și segmentul care unește mijloacele diagonalelor, $\\frac{AB - CD}{2}$).`),
    verify: () => parallel(M, N, P.A, P.B) && near(dist(M, N), (a + b) / 2) && near(dist(M, X), b / 2) && near(dist(Y, N), b / 2) && near(dist(X, Y), (a - b) / 2)
      && near(dist(P.A, X), dist(X, P.C)) && near(dist(P.B, Y), dist(Y, P.D)),
    fig: draw({ ...P, M, N, X, Y }, { s: 'A-B-C-D-A M-N A-C B-D' }),
  }
}

/** p. 68, ex. 19 and p. 70, ex. 40: the centroids of two triangles of a quadrilateral: G1G2 = AB/3 */
export function centroidsSegment(rng: Rng): Made {
  const w = int(rng, 2, 14) * 3
  const v = int(rng, 0, 1)
  const Q: Pts = { A: [0, 0], B: [6.2, 0.6], C: [5.2, 4.2], D: [0.8, 3.6] }
  const cen = (...ps: Pt[]): Pt => [ps.reduce((s, q) => s + q[0], 0) / ps.length, ps.reduce((s, q) => s + q[1], 0) / ps.length]
  if (v === 0) {
    const G1 = cen(Q.A, Q.D, Q.C), G2 = cen(Q.B, Q.C, Q.D)
    return {
      text: `În patrulaterul $ABCD$ se notează cu $G_1$ centrul de greutate al triunghiului $ADC$ și cu $G_2$ centrul de greutate al triunghiului $BCD$. Arătați că $G_1G_2 \\parallel AB$ și calculați lungimea lui $G_1G_2$, dacă $AB = ${w}$ cm.`,
      solution: lines(
        'Fie $O$ mijlocul lui $DC$. Centrul de greutate al unui triunghi se află pe mediană, la o treime de latură: $O$ este mijlocul lui $DC$, deci $G_1 \\in AO$ și $G_2 \\in BO$, cu $\\frac{OG_1}{OA} = \\frac{OG_2}{OB} = \\frac{1}{3}$.',
        `Din reciproca teoremei lui Thales în $${T('OAB')}$: $G_1G_2 \\parallel AB$ și $\\frac{G_1G_2}{AB} = \\frac{1}{3}$.`,
        `$G_1G_2 = \\frac{${w}}{3} = ${w / 3}$ cm.`),
      verify: () => parallel(G1, G2, Q.A, Q.B) && near(dist(G1, G2), dist(Q.A, Q.B) / 3),
      fig: draw({ ...Q, 'G1': G1, 'G2': G2 }, { s: 'A-B-C-D-A G1-G2', dot: 'G1 G2' }),
    }
  }
  const G1 = cen(Q.A, Q.B, Q.D), G2 = cen(Q.B, Q.C, Q.D) // M, N, P, Q are A, B, C, D of the drawing
  return {
    text: `Fie $MNPQ$ un patrulater convex. Dacă $G_1$ este centrul de greutate al triunghiului $MNQ$ și $G_2$ este centrul de greutate al triunghiului $NPQ$, arătați că $G_1G_2 \\parallel MP$ și calculați lungimea lui $G_1G_2$, dacă $MP = ${w}$ cm.`,
    solution: lines(
      'Fie $O$ mijlocul diagonalei $NQ$. $G_1$ se află pe mediana $MO$ și $G_2$ pe mediana $PO$, la o treime de $O$: $\\frac{OG_1}{OM} = \\frac{OG_2}{OP} = \\frac{1}{3}$.',
      `Din reciproca teoremei lui Thales în $${T('OMP')}$: $G_1G_2 \\parallel MP$ și $\\frac{G_1G_2}{MP} = \\frac{1}{3}$.`,
      `$G_1G_2 = \\frac{${w}}{3} = ${w / 3}$ cm.`),
    verify: () => parallel(G1, G2, Q.A, Q.C) && near(dist(G1, G2), dist(Q.A, Q.C) / 3),
    fig: draw({ M: Q.A, N: Q.B, P: Q.C, Q: Q.D, 'G1': G1, 'G2': G2 }, { s: 'M-N-P-Q-M N-Q G1-G2', dot: 'G1 G2' }),
  }
}

/** p. 68, ex. 21: E, F the centroids of ABD and ABC, M, N midpoints of BC and BD: EF and MN against CD */
export function centroidMidpoints(rng: Rng): Made {
  const CD = 6 * int(rng, 1, 8)
  const Q: Pts = { A: [0, 0], B: [6.4, 0.5], C: [5.4, 4.4], D: [0.6, 3.8] }
  const cen = (...ps: Pt[]): Pt => [ps.reduce((s, q) => s + q[0], 0) / ps.length, ps.reduce((s, q) => s + q[1], 0) / ps.length]
  const M = mid(Q.B, Q.C), N = mid(Q.B, Q.D), E = cen(Q.A, Q.B, Q.D), F = cen(Q.A, Q.B, Q.C)
  return {
    text: `În patrulaterul $ABCD$ se notează cu $M$ mijlocul laturii $BC$ și cu $N$ mijlocul lui $BD$. Fie $E$ centrul de greutate al triunghiului $ABD$ și $F$ centrul de greutate al triunghiului $ABC$. Arătați că $EF \\parallel MN$ și $EF \\parallel CD$, apoi calculați $EF$, $MN$ și raportul $\\frac{EF}{MN}$, dacă $CD = ${CD}$ cm.`,
    solution: lines(
      `Fie $O$ mijlocul lui $AB$. $E \\in OD$ și $F \\in OC$ (medianele din $D$ și $C$ în $${T('ABD')}$, $${T('ABC')}$), cu $\\frac{OE}{OD} = \\frac{OF}{OC} = \\frac{1}{3}$. Din reciproca teoremei lui Thales în $${T('OCD')}$: $EF \\parallel CD$ și $EF = \\frac{CD}{3} = ${CD / 3}$ cm.`,
      `$MN$ este linie mijlocie în $${T('BCD')}$ ($M$, $N$ mijloacele lui $BC$ și $BD$): $MN \\parallel CD$ și $MN = \\frac{CD}{2} = ${CD / 2}$ cm. Deci $EF \\parallel MN$.`,
      `$\\frac{EF}{MN} = \\frac{${CD / 3}}{${CD / 2}} = \\frac{2}{3}$.`),
    verify: () => parallel(E, F, Q.C, Q.D) && parallel(M, N, Q.C, Q.D) && near(dist(E, F), dist(Q.C, Q.D) / 3) && near(dist(M, N), dist(Q.C, Q.D) / 2) && near(dist(E, F) / dist(M, N), 2 / 3),
    fig: draw({ ...Q, M, N, E, F }, { s: 'A-B-C-D-A B-D E-F M-N' }),
  }
}

/** test p. 71, II.4: the centroid G, D = BG ∩ AC: AC from CD (or other lengths) */
export function testCentroid(rng: Rng): Made {
  const nm = pick(rng, ['ABC', 'MNP', 'XYZ']).split(''), [A, B, C] = nm
  const style = int(rng, 0, 2), u = int(rng, 2, 12)
  const D = 'D'
  /** the triangle with D = the foot of the median, BD = 3u and AC = width */
  const check = (width: number) => {
    const A0: Pt = [-width / 2, 0], C0: Pt = [width / 2, 0], B0: Pt = [1.8 * u, 2.4 * u]
    const G: Pt = [(A0[0] + B0[0] + C0[0]) / 3, (A0[1] + B0[1] + C0[1]) / 3], D0 = meet(B0, G, A0, C0)
    return { AC: dist(A0, C0), DC: dist(D0, C0), BD: dist(B0, D0), BG: dist(B0, G), GD: dist(G, D0) }
  }
  const base = `Fie $G$ centrul de greutate al triunghiului $${nm.join('')}$, iar $${B}G \\cap ${A}${C} = \\{${D}\\}$.`
  if (style === 0) {
    return {
      text: `${base} Dacă $${C}${D} = ${u}$ cm, atunci lungimea laturii $${A}${C}$ este egală cu... cm.`,
      solution: lines(`$${B}G$ este mediană, deci $${D}$ este mijlocul lui $${A}${C}$ și $${A}${C} = 2 \\cdot ${C}${D} = ${2 * u}$ cm.`),
      verify: () => { const c = check(2 * u); return near(c.DC, u) && near(c.AC, 2 * u) },
      noFig: true,
    }
  }
  if (style === 1) {
    return {
      text: `${base} Dacă $${B}${D} = ${3 * u}$ cm, calculați lungimile segmentelor $${B}G$ și $G${D}$.`,
      solution: lines(`$${B}G$ este mediană, iar centrul de greutate se află la două treimi de vârf: $${B}G = \\frac{2}{3} \\cdot ${B}${D} = ${2 * u}$ cm.`, `$G${D} = ${B}${D} - ${B}G = ${3 * u} - ${2 * u} = ${u}$ cm.`),
      verify: () => { const c = check(4 * u); return near(c.BD, 3 * u) && near(c.BG, 2 * u) && near(c.GD, u) },
      noFig: true,
    }
  }
  return {
    text: `${base} Dacă $G${D} = ${u}$ cm și $${A}${C} = ${4 * u}$ cm, calculați $${B}${D}$, $${B}G$ și $${D}${C}$.`,
    solution: lines(`$G${D}$ este o treime din mediana $${B}${D}$: $${B}${D} = 3 \\cdot ${u} = ${3 * u}$ cm și $${B}G = 2 \\cdot ${u} = ${2 * u}$ cm.`, `$${D}$ este mijlocul lui $${A}${C}$, deci $${D}${C} = \\frac{${4 * u}}{2} = ${2 * u}$ cm.`),
    verify: () => { const c = check(4 * u); return near(c.GD, u) && near(c.BD, 3 * u) && near(c.BG, 2 * u) && near(c.DC, 2 * u) },
    noFig: true,
  }
}

// ═════════════════════════════ the kinds ═════════════════════════════

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-y-ratio', label: 'Raportul a două segmente (Mate 2000+)', topic: 'Geometrie', joins: 'vii-thales-book',
    forms: {
      1: [tidy(ratiosOfSegments), tidy(ratioSumCollinear), tidy(ratiosOnSegment), tidy(midlineRatios), tidy(thirdSegmentTwoCases), tidy(proportionalToLongest), tidy(dividePointOne), tidy(divideProportional)],
      2: [tidy(dividePointTwo), tidy(unitsRatio), tidy(periodicRatio), tidy(proportionalSegments), tidy(divisionPoints)],
      3: [tidy(midpointRatios), tidy(chainRatios), tidy(testPointsRatio), tidy(testSegmentFromPart)],
    },
  },
  {
    id: 'vii-m2000-y-thales', label: 'Teorema lui Thales, reciproca și teorema bisectoarei (Mate 2000+)', topic: 'Geometrie', joins: 'vii-thales-book',
    forms: {
      1: [tidy(triangleParallelFrom), tidy(triangleParallelSix), tidy(reciprocalShow), tidy(reciprocalWhich), tidy(tpSum), tidy(trapezoidParallel), tidy(rightTriangleParallel), tidy(rectangleParallel)],
      2: [tidy(bisectorRatioGiven), tidy(medianBisectorsRatio), tidy(triangleThreeParallels), tidy(parallelFromRatios), tidy(parallelogramMidpointEF), tidy(parallelogramEG), tidy(triangleTwoParallels), tidy(diagonalParallelCheck)],
      3: [tidy(quarterPoints), tidy(isoscelesTrapezoidG), tidy(exteriorBisector), tidy(medianBisectorsLength), tidy(testParallelCN), tidy(testRightMidpoint), tidy(trianglePairParallelsTest)],
    },
  },
  {
    id: 'vii-m2000-y-trapezoid', label: 'Trapezul: linia mijlocie și mijloacele diagonalelor (Mate 2000+)', topic: 'Geometrie', joins: 'vii-trapezoid-midline',
    forms: { 1: [tidy(trapezoidBases)], 2: [], 3: [tidy(trapezoidMidlineDiagonals)] },
  },
  {
    id: 'vii-m2000-y-centroid', label: 'Centrul de greutate și linia mijlocie (Mate 2000+)', topic: 'Geometrie', joins: 'vii-midline-centroid',
    forms: { 1: [], 2: [tidy(centroidsSegment)], 3: [tidy(centroidMidpoints), tidy(testCentroid)] },
  },
]
