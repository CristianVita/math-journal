// Grade VII after the workbook "Mate 2000+ Consolidare, partea a II-a" (Art Klett), photographed by the user: the final
// revision "Recapitulare si evaluare finala" (pp. 154-169): Algebra A and B (ex. 1-30, pp. 154-164) and Geometry A and B (ex. 1-20,
// pp. 164-169). Sets A and B have the same plan with other numbers, so one parametrised form covers both exercises. No printed answers:
// every exercise was solved again independently and each `verify` recomputes the answer from numbers or coordinates. All level 3
// (revision without stars), except the plainly simple ones (level 2: negative powers, altitude of the right triangle from two sides,
// the rhombus, the triangle with whole sides, the right trapezoid with its distances). New file, so the numbering of saved worksheets
// does not change.
// Algebra: almost every exercise repeats a type already written in grade7m2000a-i, s-w (equations with brackets and fractions, moduli,
//   systems, Cartesian product, midpoint, symmetric point, AB = sqrt(c) with unknowns, rationalising, means of conjugate products,
//   roots of squares): NOT duplicated. New here: ex. 1 (negative powers next to radicals; `negPowersTerms`, `negPowersBrackets`),
//   ex. 12 (a radical times a bracket of two reciprocal roots; `rootTimesReciprocals`), ex. 21 (three points are collinear and the
//   ratio of the segments; `collinearRatio`).
// Geometry: `rightAltitudeSides`, `rightAltitudeRatios` (A1-3, B1-5), `isoTrapezoid60` (A4), `rightTrapAcPerp` (A5, A16),
//   `isoTrapPerpDiagonals` (A6), `angleAltitudeMedian` (A7), `rectangleAMperp` (A8), `rightTrapBisector` (A9),
//   `rightTrapPerpDiagonals` (A10), `rectangleDPperp` (A11), `rhombusRecap` (A12), `isoscelesInscribed` (A13),
//   `isoscelesCircum` (A13, A14), `isoscelesFootDistance` (A14, A20), `halfHexagonTrapezoid` (A15), `rightTrapezoid60` (A17),
//   `rightTrapezoidABright` (A18), `mediansPerpendicular` (A19), `heronTriangle` (B17), `triangle3045` (B6),
//   `isoTrapDiagonalLeg` (B18), `isoTrapLegsMeet` (B7), `rightTrapDistances` (B8), `rhombus60` (B9), `scaleneTrapezoid` (B10),
//   `isoscelesApexAngle` (B11), `rightTrapMidpoint` (B14), `tangentialTrapezoid` (B15). B12, B13 and B16 are covered by `isoTrapPerpDiagonals`,
//   `rectangleDPperp` and `rightTrapPerpDiagonals`.
// Left out: B19 (a triangle from two sides and the angle of 60 degrees) and B20 (the angle of 45 degrees and tg B = 7), the periodic decimals
//   0,08(3) and 0,0(6) of B18 are replaced by "directly proportional with p and r" (same ratio), and radical data of the book
//   (12 sqrt 2, 20 sqrt 3) by whole numbers or simple radicals so that the answers stay clean.
// Possible mistake in the book: A19, p. 166 (medians AD and BE perpendicular, AD = 18, BE = 24): then BG = 16, GD = 6 and BC = 2 sqrt(292),
//   which does not give a whole BC; if the book prints BC = 24 or 30 the data are inconsistent. The photo is hard to read there.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { addExact, exact, exactTex, exactValue, frac, gcd, int, pick, root, rootParts, surd, type Rng } from './tex'
import { plane, type Pt } from '../models/figure'

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const near = (a: number, b: number) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a), Math.abs(b))
const rt = (n: number) => Math.round(Math.sqrt(n))
const isSq = (n: number) => n >= 0 && rt(n) * rt(n) === n
/** (num/den)·√t, with any t */
const qr = (num: number, den: number, t: number) => { const [k, m] = rootParts(t); return surd(num * k, den, m) }
/** base + coef·√n, simplified, coef > 0 */
const addRoot = (base: number, coef: number, n: number) => {
  const [k, m] = rootParts(n)
  return m === 1 ? String(base + coef * k) : `${base} + ${surd(coef * k, 1, m)}`
}
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
const area = (...p: Pt[]) => Math.abs(p.reduce((s, q, i) => s + q[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * q[1], 0)) / 2
const distLine = (p: Pt, a: Pt, b: Pt) => Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / dist(a, b)
const dotp = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[0] - o[0]) + (a[1] - o[1]) * (b[1] - o[1])
const angle = (v: Pt, a: Pt, b: Pt) => (Math.acos(dotp(v, a, b) / (dist(v, a) * dist(v, b))) * 180) / Math.PI
const onLine = (p: Pt, a: Pt, b: Pt) => distLine(p, a, b) < 1e-7
const ft = (p: Pt, a: Pt, b: Pt): Pt => {
  const t = dotp(a, p, b) / (dist(a, b) ** 2)
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}
const cross2 = (a: Pt, b: Pt, c: Pt, d: Pt): Pt => {
  const den = (a[0] - b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] - d[0])
  const t = ((a[0] - c[0]) * (c[1] - d[1]) - (a[1] - c[1]) * (c[0] - d[0])) / den
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}
const fr = (p: number, q: number) => frac(p, q)
/** a narrower drawing for a figure taller than it is wide */
const wid = (pts: Pt[]) => {
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1])
  const k = (Math.max(...xs) - Math.min(...xs)) / (Math.max(...ys) - Math.min(...ys))
  return Math.round(Math.max(120, Math.min(240, 230 * k)))
}
const ab = (a: string) => `\\mathcal{A}_{${a}}`
const an = (s: string) => `\\sphericalangle ${s}`
const parts = (intro: string, ...items: string[]) => lines(intro, ...items.map((t, i) => `${'abc'[i]}) ${t}`))

// ───────────────────────────── algebra ─────────────────────────────

const SQFREE = [2, 3, 5, 7]
/** 1x is written x */
const kx = (n: number) => (n === 1 ? 'x' : `${n}x`)

/** ex. 1 a), b): negative powers next to roots, all the terms multiples of one root */
export function negPowersTerms(rng: Rng): Made {
  const r = pick(rng, SQFREE)
  const b1 = pick(rng, [10, 5, 2, 3]), s1 = int(rng, 1, 4)
  const m = int(rng, 1, 6)
  const s3 = int(rng, 2, 10)
  const b4 = pick(rng, [2, 3, 4, 5]), k4 = int(rng, 1, 4), s4 = b4 * k4
  const res = b1 * s1 - m + s3 - k4
  return {
    text: `Calculați: $\\sqrt{${r * s1 * s1}} : ${b1}^{-1} - \\frac{${m * r}}{\\sqrt{${r}}} + \\sqrt{${r * s3 * s3}} - ${b4}^{-1} \\cdot \\sqrt{${r * s4 * s4}}$.`,
    solution: lines(
      `$a^{-1} = \\frac{1}{a}$, deci împărțirea la $${b1}^{-1}$ înseamnă înmulțire cu $${b1}$, iar $${b4}^{-1} = \\frac{1}{${b4}}$.`,
      `$\\sqrt{${r * s1 * s1}} : ${b1}^{-1} = ${surd(s1, 1, r)} \\cdot ${b1} = ${surd(b1 * s1, 1, r)}$ și $\\frac{${m * r}}{\\sqrt{${r}}} = \\frac{${m * r}\\sqrt{${r}}}{${r}} = ${surd(m, 1, r)}$.`,
      `$\\sqrt{${r * s3 * s3}} = ${surd(s3, 1, r)}$ și $${b4}^{-1} \\cdot \\sqrt{${r * s4 * s4}} = \\frac{${surd(s4, 1, r)}}{${b4}} = ${surd(k4, 1, r)}$.`,
      `Rezultatul: $${surd(b1 * s1, 1, r)} - ${surd(m, 1, r)} + ${surd(s3, 1, r)} - ${surd(k4, 1, r)} = ${surd(res, 1, r)}$.`,
    ),
    verify: () => near(Math.sqrt(r * s1 * s1) / (1 / b1) - (m * r) / Math.sqrt(r) + Math.sqrt(r * s3 * s3) - (1 / b4) * Math.sqrt(r * s4 * s4), res * Math.sqrt(r)),
    noFig: true,
  }
}

/** ex. 1 c): b^{-1} : 1/√N + (u/√2 − √(2g²))·√6 + k√(3s²) − √(3t²) */
export function negPowersBrackets(rng: Rng): Made {
  const b = pick(rng, [2, 3, 4, 5, 6]), q = int(rng, 1, 4), u = 2 * int(rng, 2, 9), g = int(rng, 1, 5)
  const k = int(rng, 2, 4), s = int(rng, 1, 4)
  let t = int(rng, 1, 6)
  if (t === s) t = s + 1
  const N = 3 * (b * q) * (b * q)
  const res = q + (u - 2 * g) + k * s - t
  return {
    text: `Calculați: $${b}^{-1} : \\frac{1}{\\sqrt{${N}}} + \\left(\\frac{${u}}{\\sqrt{2}} - \\sqrt{${2 * g * g}}\\right) \\cdot \\sqrt{6} + ${k} \\cdot \\sqrt{${3 * s * s}} - \\sqrt{${3 * t * t}}$.`,
    solution: lines(
      `$${b}^{-1} : \\frac{1}{\\sqrt{${N}}} = \\frac{1}{${b}} \\cdot \\sqrt{${N}} = \\frac{${qr(1, 1, N)}}{${b}} = ${surd(q, 1, 3)}$.`,
      `$\\frac{${u}}{\\sqrt{2}} = ${surd(u / 2, 1, 2)}$ și $\\sqrt{${2 * g * g}} = ${surd(g, 1, 2)}$, deci paranteza este $${surd(u / 2 - g, 1, 2)}$, iar $${surd(u / 2 - g, 1, 2)} \\cdot \\sqrt{6} = ${surd(u - 2 * g, 1, 3)}$.`,
      `$${k} \\cdot \\sqrt{${3 * s * s}} = ${surd(k * s, 1, 3)}$ și $\\sqrt{${3 * t * t}} = ${surd(t, 1, 3)}$.`,
      `Adunăm coeficienții lui $\\sqrt{3}$: rezultatul este $${surd(res, 1, 3)}$.`,
    ),
    verify: () => near((1 / b) / (1 / Math.sqrt(N)) + (u / Math.sqrt(2) - Math.sqrt(2 * g * g)) * Math.sqrt(6) + k * Math.sqrt(3 * s * s) - Math.sqrt(3 * t * t), res * Math.sqrt(3)),
    noFig: true,
  }
}

/** ex. 12: a√3 + c1·√6·(1/√3 ± 1/√2) ∓ c2·√6·(1/√8 ± 1/√12) + b√2 */
export function rootTimesReciprocals(rng: Rng): Made {
  const a = int(rng, 1, 6), b = int(rng, 1, 6), c1 = int(rng, 1, 5), c2 = 2 * int(rng, 1, 4)
  const s1 = rng() < 0.5 ? 1 : -1, s2 = rng() < 0.5 ? 1 : -1, sm = rng() < 0.5 ? 1 : -1, sb = rng() < 0.5 ? 1 : -1
  const op = (x: number) => (x < 0 ? '-' : '+')
  const k = (x: number) => (x === 1 ? '' : String(x))
  // √6/√3 = √2, √6/√2 = √3, √6/√8 = √3/2, √6/√12 = √2/2
  const two = c1 + (sm * s2 * c2) / 2 + sb * b
  const three = a + s1 * c1 + (sm * c2) / 2
  const value = addExact(exact(two, 1, 2), exact(three, 1, 3))
  return {
    text: `Calculați: $${k(a)}\\sqrt{3} + ${k(c1)}\\sqrt{6}\\left(\\frac{1}{\\sqrt{3}} ${op(s1)} \\frac{1}{\\sqrt{2}}\\right) ${op(sm)} ${k(c2)}\\sqrt{6}\\left(\\frac{1}{\\sqrt{8}} ${op(s2)} \\frac{1}{\\sqrt{12}}\\right) ${op(sb)} ${k(b)}\\sqrt{2}$.`,
    solution: lines(
      `Înmulțim $\\sqrt{6}$ cu fiecare termen din paranteză: $\\frac{\\sqrt{6}}{\\sqrt{3}} = \\sqrt{2}$, $\\frac{\\sqrt{6}}{\\sqrt{2}} = \\sqrt{3}$, $\\frac{\\sqrt{6}}{\\sqrt{8}} = \\frac{\\sqrt{3}}{2}$, $\\frac{\\sqrt{6}}{\\sqrt{12}} = \\frac{\\sqrt{2}}{2}$.`,
      `Prima paranteză dă $${k(c1)}\\sqrt{2} ${op(s1)} ${k(c1)}\\sqrt{3}$, iar a doua, luată cu semnul din față, dă $${sm < 0 ? '-' : ''}${k(c2 / 2)}\\sqrt{3} ${op(sm * s2)} ${k(c2 / 2)}\\sqrt{2}$.`,
      `Adunăm radicalii asemenea și obținem $${exactTex(value)}$.`,
    ),
    verify: () => near(
      a * Math.sqrt(3) + c1 * Math.sqrt(6) * (1 / Math.sqrt(3) + s1 / Math.sqrt(2)) + sm * c2 * Math.sqrt(6) * (1 / Math.sqrt(8) + s2 / Math.sqrt(12)) + sb * b * Math.sqrt(2),
      exactValue(value),
    ),
    noFig: true,
  }
}

/** ex. 21: three points are collinear; the ratio of the segments */
export function collinearRatio(rng: Rng): Made {
  const [dx, dy] = pick(rng, [[1, 2], [1, -2], [2, 1], [2, -1], [1, 3], [3, -1], [2, 3], [1, -1], [1, 1]])
  const x0 = int(rng, -4, 4), y0 = int(rng, -4, 4)
  const tc = int(rng, 1, 2), tb = tc + int(rng, 1, 4)
  // A at 0, C at tc, B at tb on the direction, then moved so that the numbers stay small
  const sh = -int(rng, 0, tb)
  const A: Pt = [x0 + sh * dx, y0 + sh * dy]
  const P = (t: number): Pt => [A[0] + t * dx, A[1] + t * dy]
  const C = P(tc), B = P(tb)
  const w = dx * dx + dy * dy
  const pt = (n: string, p: Pt) => `$${n}(${p[0]}; ${p[1]})$`
  const len = (t: number) => qr(t, 1, w)
  return {
    text: `Arătați că punctele ${pt('A', A)}, ${pt('B', B)} și ${pt('C', C)} sunt coliniare și calculați raportul $\\frac{AC}{CB}$.`,
    solution: lines(
      `Calculăm distanțele cu formula $d = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$: $AC = ${len(tc)}$, $CB = ${len(tb - tc)}$, $AB = ${len(tb)}$.`,
      `$AC + CB = ${len(tc)} + ${len(tb - tc)} = ${len(tb)} = AB$, deci punctele $A$, $C$, $B$ sunt coliniare, cu $C$ între $A$ și $B$.`,
      `$\\frac{AC}{CB} = \\frac{${len(tc)}}{${len(tb - tc)}} = ${fr(tc, tb - tc)}$.`,
    ),
    verify: () => near(dist(A, C) + dist(C, B), dist(A, B)) && near(dist(A, C) / dist(C, B), tc / (tb - tc)) && near(dist(A, B), tb * Math.sqrt(w)),
    noFig: true,
  }
}

// ───────────────────────────── the right triangle with the altitude (A1-3, B1-5) ─────────────────────────────

interface Tri { p: number; q: number; r: number; u: number; AB: number; AC: number; BC: number; BD: number; CD: number; AD: number }
function altTri(rng: Rng): Tri {
  const [a, b, r, um] = pick(rng, [[3, 4, 5, 6], [3, 4, 5, 6], [5, 12, 13, 1], [8, 15, 17, 1]])
  const [p, q] = rng() < 0.6 ? [a, b] : [b, a]
  const u = int(rng, 1, um)
  return { p, q, r, u, AB: p * r * u, AC: q * r * u, BC: r * r * u, BD: p * p * u, CD: q * q * u, AD: p * q * u }
}
const altFig = (t: { BD: number; CD: number; AD: number }) =>
  plane({ A: [0, t.AD], B: [-t.BD, 0], C: [t.CD, 0], D: [0, 0] }, 240, { s: 'A-B-C-A A-D', ra: ['BAC', 'ADC'] })
function altCheck(t: Tri): boolean {
  const A: Pt = [0, t.AD], B: Pt = [-t.BD, 0], C: Pt = [t.CD, 0], D: Pt = [0, 0]
  return near(dist(A, B), t.AB) && near(dist(A, C), t.AC) && near(dist(B, C), t.BC) && near(dotp(A, B, C), 0) && near(area(A, B, C), (t.AB * t.AC) / 2)
    && near(area(A, D, B) / area(C, D, A), t.BD / t.CD)
}
const altHead = 'În triunghiul dreptunghic $ABC$, cu $' + an('A') + ' = 90^\\circ$ și $AD \\perp BC$, $D \\in BC$,'
const perim = (t: Tri) => [
  `$P_{ABC} = AB + AC + BC = ${t.AB} + ${t.AC} + ${t.BC} = ${t.AB + t.AC + t.BC}$ cm și $${ab('ABC')} = \\frac{AB \\cdot AC}{2} = \\frac{${t.AB} \\cdot ${t.AC}}{2} = ${fr(t.AB * t.AC, 2)}$ cm².`,
]

/** A1-3, B1, B2: two of the sides of the small triangles are given */
export function rightAltitudeSides(rng: Rng): Made {
  const t = altTri(rng), mode = int(rng, 0, 2)
  const given = [
    `avem $AB = ${t.AB}$ cm și $BD = ${t.BD}$ cm`,
    `avem $AC = ${t.AC}$ cm și $AD = ${t.AD}$ cm`,
    `avem $BD = ${t.BD}$ cm și $CD = ${t.CD}$ cm`,
  ][mode]
  const first = [
    `Din teorema catetei, $AB^2 = BD \\cdot BC$, deci $BC = \\frac{${t.AB}^2}{${t.BD}} = ${t.BC}$ cm, iar din teorema lui Pitagora $AC = \\sqrt{${t.BC}^2 - ${t.AB}^2} = ${t.AC}$ cm.`,
    `În triunghiul $ADC$ dreptunghic în $D$: $CD = \\sqrt{${t.AC}^2 - ${t.AD}^2} = ${t.CD}$ cm. Din teorema catetei, $AC^2 = CD \\cdot BC$, deci $BC = \\frac{${t.AC}^2}{${t.CD}} = ${t.BC}$ cm, iar $AB = \\sqrt{${t.BC}^2 - ${t.AC}^2} = ${t.AB}$ cm.`,
    `$BC = BD + CD = ${t.BC}$ cm. Din teorema catetei, $AB = \\sqrt{BD \\cdot BC} = \\sqrt{${t.BD} \\cdot ${t.BC}} = ${t.AB}$ cm și $AC = \\sqrt{CD \\cdot BC} = \\sqrt{${t.CD} \\cdot ${t.BC}} = ${t.AC}$ cm.`,
  ][mode]
  const bd = t.BC - t.CD
  const third = t.r === 5
    ? `$\\frac{${ab('ADB')}}{${ab('ABC')}} = \\frac{BD}{BC} = \\frac{${bd}}{${t.BC}} = ${fr(t.p * t.p, 25)} = ${4 * t.p * t.p}\\%$.`
    : `$\\frac{${ab('ADB')}}{${ab('ABC')}} = \\frac{BD}{BC} = ${fr(t.p * t.p, t.r * t.r)}$.`
  return {
    text: parts(`${altHead} ${given}. Calculați:`,
      `perimetrul și aria triunghiului $ABC$;`,
      `raportul $\\frac{${ab('ADB')}}{${ab('CDA')}}$;`,
      t.r === 5 ? `cât la sută reprezintă aria triunghiului $ADB$ din aria triunghiului $ABC$.` : `raportul dintre aria triunghiului $ADB$ și aria triunghiului $ABC$.`),
    solution: lines(
      first,
      ...perim(t),
      `b) Triunghiurile $ADB$ și $CDA$ au aceeași înălțime $AD$, deci $\\frac{${ab('ADB')}}{${ab('CDA')}} = \\frac{BD}{CD} = \\frac{${t.BD}}{${t.CD}}${gcd(t.BD, t.CD) === 1 ? '' : ` = ${fr(t.BD, t.CD)}`}$.`,
      `c) ${third}`,
    ),
    verify: () => altCheck(t) && (t.r !== 5 || near((100 * t.BD) / t.BC, 4 * t.p * t.p)),
    fig: altFig(t),
  }
}

/** A-type and B3-B5: the ratio of the legs with the altitude, the perimeter or the difference of the projections */
export function rightAltitudeRatios(rng: Rng): Made {
  const t = altTri(rng), mode = int(rng, 0, 2)
  const { p, q, r, u } = t
  const ratio = `\\frac{AB}{AC} = \\frac{${p}}{${q}}`
  const P = t.AB + t.AC + t.BC
  const asked = ['perimetrul și aria triunghiului $ABC$', 'lungimile laturilor triunghiului $ABC$ și a înălțimii $AD$', 'lungimile proiecțiilor $BD$ și $CD$ și perimetrul triunghiului $ABC$'][mode]
  const given = [
    `$${ratio}$ și $AD = ${t.AD}$ cm`,
    `$${ratio}$ și perimetrul egal cu $${P}$ cm`,
    q > p ? `$\\frac{AC}{AB} = \\frac{${q}}{${p}}$ și $CD - BD = ${t.CD - t.BD}$ cm` : `$\\frac{AC}{AB} = \\frac{${q}}{${p}}$ și $BD - CD = ${t.BD - t.CD}$ cm`,
  ][mode]
  const k = r * u
  const sol = [
    [
      `$\\triangle DBA \\sim \\triangle DAC$, deci $\\frac{BD}{AD} = \\frac{AD}{CD} = \\frac{AB}{AC} = \\frac{${p}}{${q}}$. Rezultă $BD = ${t.AD} \\cdot \\frac{${p}}{${q}} = ${t.BD}$ cm și $CD = ${t.AD} \\cdot \\frac{${q}}{${p}} = ${t.CD}$ cm.`,
      `$BC = ${t.BC}$ cm, $AB = \\sqrt{BD \\cdot BC} = ${t.AB}$ cm și $AC = \\sqrt{CD \\cdot BC} = ${t.AC}$ cm.`,
      ...perim(t),
    ],
    [
      `Fie $AB = ${p}k$, $AC = ${q}k$; din teorema lui Pitagora $BC = ${r}k$. Perimetrul: $${p + q + r}k = ${P}$, deci $k = ${k}$.`,
      `$AB = ${t.AB}$ cm, $AC = ${t.AC}$ cm, $BC = ${t.BC}$ cm și $AD = \\frac{AB \\cdot AC}{BC} = \\frac{${t.AB} \\cdot ${t.AC}}{${t.BC}} = ${t.AD}$ cm.`,
    ],
    [
      `$\\frac{BD}{CD} = \\frac{AB^2}{AC^2} = \\frac{${p * p}}{${q * q}}$, deci $BD = ${p * p}m$, $CD = ${q * q}m$ și $${Math.abs(q * q - p * p)}m = ${Math.abs(t.CD - t.BD)}$, de unde $m = ${u}$.`,
      `$BD = ${t.BD}$ cm, $CD = ${t.CD}$ cm, $BC = ${t.BC}$ cm, $AB = \\sqrt{BD \\cdot BC} = ${t.AB}$ cm și $AC = \\sqrt{CD \\cdot BC} = ${t.AC}$ cm.`,
      `$P_{ABC} = ${t.AB} + ${t.AC} + ${t.BC} = ${P}$ cm.`,
    ],
  ][mode]
  return {
    text: `${altHead} se știe că ${given}. Calculați ${asked}.`,
    solution: lines(...sol),
    verify: () => altCheck(t) && near(t.AB / t.AC, p / q) && near(t.BC, r * r * u) && (mode !== 1 || near(P, (p + q + r) * k)),
    fig: altFig(t),
  }
}

// ───────────────────────────── trapezoids ─────────────────────────────

/** isosceles trapezoid with angle C = 60°, short base AB and leg 2a, with whole diagonals */
const ISO60: [number, number][] = []
for (let a = 1; a <= 14; a++) for (let s = 1; s <= 45; s++) if (isSq((s + a) ** 2 + 3 * a * a)) ISO60.push([s, a])

/** A4: AB < CD, ∢C = 60°, the long base, the diagonals and the distance from C to BD */
export function isoTrapezoid60(rng: Rng): Made {
  const [s, a] = pick(rng, ISO60)
  const CD = s + 2 * a, d = rt((s + a) ** 2 + 3 * a * a), h = a * Math.sqrt(3)
  const D: Pt = [0, 0], C: Pt = [CD, 0], A: Pt = [a, h], B: Pt = [a + s, h]
  const ask = pick(rng, ['lungimea bazei mari $CD$;', 'lungimea bazei $CD$ a trapezului;'])
  return {
    text: parts(`În trapezul isoscel $ABCD$, $AB \\parallel CD$, $AB < CD$, $${an('C')} = 60^\\circ$, $AB = ${s}$ cm și $BC = AD = ${2 * a}$ cm. Calculați:`,
      ask, 'lungimile diagonalelor $AC$ și $BD$;', 'distanța de la punctul $C$ la dreapta $BD$.'),
    solution: lines(
      `a) Ducem $BF \\perp CD$, $F \\in CD$. În triunghiul $BFC$, $${an('C')} = 60^\\circ$, deci $FC = \\frac{BC}{2} = ${a}$ cm și $BF = ${surd(a, 1, 3)}$ cm. Cum trapezul e isoscel, $CD = AB + 2 \\cdot FC = ${CD}$ cm.`,
      `b) $DF = CD - FC = ${CD - a}$ cm, deci $BD = \\sqrt{DF^2 + BF^2} = \\sqrt{${(CD - a) ** 2} + ${3 * a * a}} = ${d}$ cm și $AC = BD = ${d}$ cm.`,
      `c) Aria triunghiului $BCD$ se scrie în două moduri: $CD \\cdot BF = BD \\cdot d(C, BD)$, deci $d(C, BD) = \\frac{${CD} \\cdot ${surd(a, 1, 3)}}{${d}} = ${surd(CD * a, d, 3)}$ cm.`,
    ),
    verify: () => near(dist(A, B), s) && near(dist(B, C), 2 * a) && near(angle(C, D, B), 60) && near(dist(A, C), d) && near(dist(B, D), d)
      && near(distLine(C, B, D), ((CD * a) / d) * Math.sqrt(3)),
    fig: plane({ A, B, C, D }, 240, { s: 'A-B-C-D-A A-C B-D' }),
  }
}

/** A5, A16: right trapezoid with AC ⊥ BC, the bases in the ratio m : n */
export function rightTrapAcPerp(rng: Rng): Made {
  const [m, n] = pick(rng, [[4, 6], [6, 8], [3, 4], [2, 5], [1, 3], [2, 3], [4, 5], [3, 5]])
  const k = int(rng, 1, 7), K = m * (n - m)
  const CD = m * k, AB = n * k, h = k * Math.sqrt(K)
  const hT = qr(k, 1, K)
  const A: Pt = [0, 0], B: Pt = [AB, 0], C: Pt = [CD, h], D: Pt = [0, h]
  const [kk, mm] = rootParts(K)
  const areaT = surd((m + n) * k * k * kk, 2, mm)
  return {
    text: parts(`În trapezul $ABCD$, $${an('A')} = ${an('D')} = 90^\\circ$, $AB \\parallel CD$, $AB > CD$, bazele $CD$ și $AB$ sunt direct proporționale cu $${m}$ și $${n}$, $AC \\perp BC$ și $AD = ${hT}$ cm. Calculați:`,
      'lungimile bazelor $AB$ și $CD$;', 'aria trapezului $ABCD$;', 'lungimile diagonalelor $AC$ și $BD$.'),
    solution: lines(
      `a) Fie $CD = ${kx(m)}$, $AB = ${kx(n)}$. Ducem $CE \\perp AB$: $AE = CD = ${kx(m)}$, $EB = ${kx(n - m)}$, $CE = AD$. Triunghiul $ACB$ este dreptunghic în $C$, deci din teorema înălțimii $CE^2 = AE \\cdot EB = ${kx(K)}^2$, adică $AD = x\\sqrt{${K}}$. Rezultă $x = ${k}$, $CD = ${CD}$ cm și $AB = ${AB}$ cm.`,
      `b) $${ab('ABCD')} = \\frac{(AB + CD) \\cdot AD}{2} = \\frac{${AB + CD} \\cdot ${hT}}{2} = ${areaT}$ cm².`,
      `c) $AC = \\sqrt{AD^2 + CD^2} = \\sqrt{${k * k * K} + ${CD * CD}} = ${qr(1, 1, k * k * K + CD * CD)}$ cm și $BD = \\sqrt{AD^2 + AB^2} = \\sqrt{${k * k * K} + ${AB * AB}} = ${qr(1, 1, k * k * K + AB * AB)}$ cm.`,
    ),
    verify: () => near(dotp(C, A, B), 0) && near(dist(A, D), k * Math.sqrt(K)) && near(area(A, B, C, D), ((m + n) * k * k * Math.sqrt(K)) / 2)
      && near(dist(A, C) ** 2, k * k * K + CD * CD) && near(dist(B, D) ** 2, k * k * K + AB * AB),
    fig: plane({ A, B, C, D }, 240, { s: 'A-B-C-D-A A-C B-D', ra: ['BAD', 'ADC', 'ACB'] }),
  }
}

/** A6: isosceles trapezoid with perpendicular diagonals */
export function isoTrapPerpDiagonals(rng: Rng): Made {
  const a = 2 * int(rng, 2, 14), b = a + 2 * int(rng, 2, 12)
  const h = (a + b) / 2, e = (b - a) / 2, L2 = e * e + h * h
  const D: Pt = [0, 0], C: Pt = [b, 0], A: Pt = [e, h], B: Pt = [e + a, h]
  const what = pick(rng, ['aria trapezului;', 'aria trapezului $ABCD$;'])
  return {
    text: parts(`Se consideră trapezul isoscel $ABCD$, cu $AB \\parallel CD$, $AB < CD$, având diagonalele perpendiculare. Știind că $AB = ${a}$ cm și $CD = ${b}$ cm, calculați:`,
      what, 'perimetrul trapezului;', 'lungimile diagonalelor $AC$ și $BD$.'),
    solution: lines(
      `Fie $O$ intersecția diagonalelor. Trapezul fiind isoscel, $OA = OB$ și $OC = OD$, iar $AC \\perp BD$, deci triunghiurile $AOB$ și $COD$ sunt dreptunghice isoscele. Înălțimile lor sunt $\\frac{${a}}{2}$ și $\\frac{${b}}{2}$, deci înălțimea trapezului este $h = \\frac{${a} + ${b}}{2} = ${h}$ cm.`,
      `a) $${ab('ABCD')} = \\frac{(${a} + ${b}) \\cdot ${h}}{2} = ${h * h}$ cm².`,
      `b) $BC = AD = \\sqrt{h^2 + \\left(\\frac{CD - AB}{2}\\right)^2} = \\sqrt{${h * h} + ${e * e}} = ${qr(1, 1, L2)}$ cm, deci $P = ${addRoot(a + b, 2, L2)}$ cm.`,
      `c) $AC = BD = h\\sqrt{2} = ${surd(h, 1, 2)}$ cm.`,
    ),
    verify: () => near(dotp([b / 2, b / 2], A, D), 0) && near(dist(A, D) ** 2, L2) && near(dist(A, C), h * Math.SQRT2) && near(area(A, B, C, D), h * h)
      && near((A[0] - C[0]) * (B[0] - D[0]) + (A[1] - C[1]) * (B[1] - D[1]), 0),
    fig: plane({ A, B, C, D }, 240, { s: 'A-B-C-D-A A-C B-D' }),
  }
}

/** A9: right trapezoid where the diagonal BD bisects the angle B */
export function rightTrapBisector(rng: Rng): Made {
  const m = int(rng, 2, 20), h = m * Math.sqrt(3)
  const A: Pt = [0, 0], B: Pt = [3 * m, 0], D: Pt = [0, h], C: Pt = [2 * m, h]
  const lead = pick(rng, ['se dau', 'se cunosc'])
  return {
    text: parts(`În trapezul dreptunghic $ABCD$, cu $AB \\parallel CD$, $AB > CD$ și $${an('A')} = ${an('D')} = 90^\\circ$, ${lead} $AD = ${surd(m, 1, 3)}$ cm și $AB = ${3 * m}$ cm, iar diagonala $BD$ este bisectoarea unghiului $B$. Calculați:`,
      'lungimile diagonalelor $AC$ și $BD$;', 'perimetrul trapezului;', 'aria trapezului și aria triunghiului $BCD$.'),
    solution: lines(
      `$${an('CDB')} = ${an('DBA')}$ (alterne interne) și $${an('DBA')} = ${an('DBC')}$ (bisectoare), deci $\\triangle BCD$ este isoscel, $CD = CB$.`,
      `$BD = \\sqrt{AB^2 + AD^2} = \\sqrt{${9 * m * m} + ${3 * m * m}} = ${surd(2 * m, 1, 3)}$ cm, deci $AD = \\frac{BD}{2}$ și $${an('ABD')} = 30^\\circ$, iar $${an('ABC')} = 60^\\circ$. Din $CE \\perp AB$: $CE = AD$, $BC = \\frac{CE}{\\sin 60^\\circ} = ${2 * m}$ cm, deci $CD = ${2 * m}$ cm.`,
      `a) $BD = ${surd(2 * m, 1, 3)}$ cm și $AC = \\sqrt{AD^2 + CD^2} = \\sqrt{${3 * m * m} + ${4 * m * m}} = ${surd(m, 1, 7)}$ cm.`,
      `b) $P = ${3 * m} + ${2 * m} + ${2 * m} + ${surd(m, 1, 3)} = ${addRoot(7 * m, m, 3)}$ cm.`,
      `c) $${ab('ABCD')} = \\frac{(${3 * m} + ${2 * m}) \\cdot ${surd(m, 1, 3)}}{2} = ${surd(5 * m * m, 2, 3)}$ cm² și $${ab('BCD')} = \\frac{CD \\cdot AD}{2} = ${surd(m * m, 1, 3)}$ cm².`,
    ),
    verify: () => near(angle(B, A, D), angle(B, D, C)) && near(dist(C, D), dist(C, B)) && near(dist(A, C) ** 2, 7 * m * m) && near(dist(B, D) ** 2, 12 * m * m)
      && near(area(A, B, C, D), (5 * m * m * Math.sqrt(3)) / 2) && near(area(B, C, D), m * m * Math.sqrt(3)),
    fig: plane({ A, B, C, D }, 240, { s: 'A-B-C-D-A A-C B-D', ra: ['BAD', 'ADC'] }),
  }
}

/** A10: right trapezoid with perpendicular diagonals: the area, a distance and the distances from the intersection of the legs */
export function rightTrapPerpDiagonals(rng: Rng): Made {
  const [p, q] = pick(rng, [[1, 2], [1, 3], [2, 3], [1, 4], [2, 5], [3, 4], [1, 5], [3, 5]])
  const u = int(rng, 1, Math.max(2, Math.floor(60 / (q * q))))
  const CD = u * p * p, AB = u * q * q, h = u * p * q
  const e = AB - CD, BC2 = e * e + h * h
  const md = (h * CD) / e
  const A: Pt = [0, 0], B: Pt = [AB, 0], C: Pt = [CD, h], D: Pt = [0, h]
  const M: Pt = [0, h + md]
  return {
    text: parts(`Trapezul dreptunghic $ABCD$, cu $${an('A')} = ${an('D')} = 90^\\circ$ și $AB \\parallel CD$, are $CD = ${CD}$ cm, $AB = ${AB}$ cm și diagonalele perpendiculare. Calculați:`,
      'aria trapezului $ABCD$;', 'distanța de la punctul $A$ la dreapta $BC$;', 'distanțele de la punctul $M$ la bazele $CD$ și $AB$, unde $\\{M\\} = AD \\cap BC$.'),
    solution: lines(
      `Diagonalele perpendiculare dau $\\triangle ADC \\sim \\triangle BAD$, deci $AD^2 = CD \\cdot AB = ${CD * AB}$ și $AD = ${h}$ cm.`,
      `a) $${ab('ABCD')} = \\frac{(${AB} + ${CD}) \\cdot ${h}}{2} = ${fr((AB + CD) * h, 2)}$ cm².`,
      `b) $BC = \\sqrt{(AB - CD)^2 + AD^2} = \\sqrt{${e * e} + ${h * h}} = ${qr(1, 1, BC2)}$ cm. Din aria triunghiului $ABC$, $d(A, BC) = \\frac{AB \\cdot AD}{BC} = \\frac{${AB * h}}{${qr(1, 1, BC2)}} = ${qr(AB * h, BC2, BC2)}$ cm.`,
      `c) Din $CD \\parallel AB$, $\\triangle MCD \\sim \\triangle MBA$, deci $\\frac{MD}{MA} = \\frac{CD}{AB}$, iar $MA = MD + ${h}$. Rezultă $MD = ${fr(h * CD, e)}$ cm și $MA = ${fr(h * AB, e)}$ cm.`,
    ),
    verify: () => near((C[0] - A[0]) * (D[0] - B[0]) + (C[1] - A[1]) * (D[1] - B[1]), 0) && onLine(M, B, C) && near(distLine(A, B, C), (AB * h) / Math.sqrt(BC2))
      && near(dist(M, D), (h * CD) / e) && near(dist(M, A), (h * AB) / e) && near(area(A, B, C, D), ((AB + CD) * h) / 2),
    fig: plane({ A, B, C, D, M }, 240, { s: 'A-B-C-D-A A-C B-D D-M-C', ra: ['BAD', 'ADC'] }),
  }
}

/** A15: isosceles trapezoid with AC ⊥ BC, the short base equal to a leg, the altitude known */
export function halfHexagonTrapezoid(rng: Rng): Made {
  const m = int(rng, 2, 25), h = m * Math.sqrt(3)
  const A: Pt = [0, 0], B: Pt = [4 * m, 0], D: Pt = [m, h], C: Pt = [3 * m, h]
  return {
    text: parts(`Într-un trapez isoscel $ABCD$, cu $AB \\parallel CD$, $AB > CD$, diagonala $AC$ este perpendiculară pe latura neparalelă $BC$, iar înălțimea este egală cu $${surd(m, 1, 3)}$ cm. Știind că $CD = BC$, calculați:`,
      'perimetrul trapezului;', 'aria trapezului;', 'lungimile diagonalelor.'),
    solution: lines(
      `$CD = BC = AD$, deci $\\triangle ADC$ este isoscel: $${an('DAC')} = ${an('DCA')} = ${an('CAB')}$. Atunci $${an('A')} = 2 \\cdot ${an('CAB')}$ și $${an('B')} = ${an('A')}$. Din $${an('CAB')} + ${an('B')} = 90^\\circ$ rezultă $3 \\cdot ${an('CAB')} = 90^\\circ$, deci $${an('CAB')} = 30^\\circ$ și $${an('B')} = 60^\\circ$.`,
      `Fie $l = BC$. Din $\\sin 60^\\circ = \\frac{h}{l}$ rezultă $l = \\frac{2h}{\\sqrt{3}} = ${2 * m}$ cm, iar $AB = 2l = ${4 * m}$ cm.`,
      `a) $P = 3 \\cdot ${2 * m} + ${4 * m} = ${10 * m}$ cm.`,
      `b) $${ab('ABCD')} = \\frac{(${4 * m} + ${2 * m}) \\cdot ${surd(m, 1, 3)}}{2} = ${surd(3 * m * m, 1, 3)}$ cm².`,
      `c) $AC = BD = AB \\cdot \\sin 60^\\circ = ${surd(2 * m, 1, 3)}$ cm.`,
    ),
    verify: () => near(dotp(C, A, B), 0) && near(dist(C, D), dist(B, C)) && near(area(A, B, C, D), 3 * m * m * Math.sqrt(3)) && near(dist(A, C), 2 * m * Math.sqrt(3))
      && near(dist(A, B) + dist(B, C) + dist(C, D) + dist(D, A), 10 * m),
    fig: plane({ A, B, C, D }, 240, { s: 'A-B-C-D-A A-C', ra: ['ACB'] }),
  }
}

/** A17: right trapezoid with angle B = 60° */
export function rightTrapezoid60(rng: Rng): Made {
  const c = int(rng, 3, 30), e = 2 * int(rng, 2, 10), b = c + e, h = e * Math.sqrt(3)
  const A: Pt = [0, 0], B: Pt = [b, 0], C: Pt = [c, h], D: Pt = [0, h]
  return {
    text: parts(`Trapezul dreptunghic $ABCD$ are $${an('A')} = ${an('D')} = 90^\\circ$, $${an('B')} = 60^\\circ$, $AB \\parallel CD$, $AB > CD$, $AB = ${b}$ cm și $CD = ${c}$ cm. Calculați:`,
      'perimetrul și aria trapezului;', 'lungimile diagonalelor $AC$ și $BD$;', 'distanța de la punctul $A$ la dreapta $BC$.'),
    solution: lines(
      `Ducem $CE \\perp AB$: $EB = AB - CD = ${e}$ cm. În triunghiul $CEB$, $${an('B')} = 60^\\circ$, deci $BC = 2 \\cdot EB = ${2 * e}$ cm și $CE = AD = ${surd(e, 1, 3)}$ cm.`,
      `a) $P = ${b} + ${2 * e} + ${c} + ${surd(e, 1, 3)} = ${addRoot(b + c + 2 * e, e, 3)}$ cm și $${ab('ABCD')} = \\frac{(${b} + ${c}) \\cdot ${surd(e, 1, 3)}}{2} = ${surd((b + c) * e, 2, 3)}$ cm².`,
      `b) $AC = \\sqrt{CD^2 + AD^2} = \\sqrt{${c * c} + ${3 * e * e}} = ${qr(1, 1, c * c + 3 * e * e)}$ cm și $BD = \\sqrt{AB^2 + AD^2} = \\sqrt{${b * b} + ${3 * e * e}} = ${qr(1, 1, b * b + 3 * e * e)}$ cm.`,
      `c) $d(A, BC) = AB \\cdot \\sin 60^\\circ = ${surd(b, 2, 3)}$ cm.`,
    ),
    verify: () => near(angle(B, A, C), 60) && near(dist(B, C), 2 * e) && near(area(A, B, C, D), ((b + c) * e * Math.sqrt(3)) / 2)
      && near(dist(A, C) ** 2, c * c + 3 * e * e) && near(dist(B, D) ** 2, b * b + 3 * e * e) && near(distLine(A, B, C), (b * Math.sqrt(3)) / 2),
    fig: plane({ A, B, C, D }, 240, { s: 'A-B-C-D-A A-C B-D', ra: ['BAD', 'ADC'] }),
  }
}

/** right trapezoids with AD ∥ BC and ∢A = 90°: [AB, BC, AC, DC, AD − BC] with whole lengths */
const ABRIGHT: [number, number, number, number, number][] = []
for (let h = 6; h <= 40; h++) for (let p = 5; p <= 45; p++) for (let e = 3; e <= 30; e++) {
  const x = h * h + p * p, y = h * h + e * e
  if (isSq(x) && isSq(y) && e !== p) ABRIGHT.push([h, p, rt(x), rt(y), e])
}

/** A18: right trapezoid with the altitude AB, a diagonal and a leg */
export function rightTrapezoidABright(rng: Rng): Made {
  const [h, p, ac, leg, e] = pick(rng, ABRIGHT)
  const AD = p + e
  const A: Pt = [0, 0], B: Pt = [0, h], C: Pt = [p, h], D: Pt = [AD, 0]
  const P = cross2(A, B, D, C)
  return {
    text: parts(`Trapezul dreptunghic $ABCD$ are $${an('A')} = ${an('B')} = 90^\\circ$, $AD \\parallel BC$, $AD > BC$, $AB = ${h}$ cm, $AC = ${ac}$ cm și $CD = ${leg}$ cm. Calculați:`,
      'perimetrul trapezului $ABCD$;', 'aria trapezului $ABCD$;', 'distanțele de la punctul $P$ la dreptele $BC$ și $AD$, unde $\\{P\\} = AB \\cap DC$.'),
    solution: lines(
      `$BC = \\sqrt{AC^2 - AB^2} = \\sqrt{${ac * ac} - ${h * h}} = ${p}$ cm. Ducem $CE \\perp AD$: $CE = AB = ${h}$ și $ED = \\sqrt{CD^2 - CE^2} = ${e}$, deci $AD = ${AD}$ cm.`,
      `a) $P = ${h} + ${p} + ${leg} + ${AD} = ${h + p + leg + AD}$ cm.`,
      `b) $${ab('ABCD')} = \\frac{(${AD} + ${p}) \\cdot ${h}}{2} = ${fr((AD + p) * h, 2)}$ cm².`,
      `c) $BC \\parallel AD$, deci $\\frac{PB}{PA} = \\frac{BC}{AD} = \\frac{${p}}{${AD}}$, iar $PA = PB + ${h}$. Cum $AB \\perp BC$ și $AB \\perp AD$, distanțele sunt $PB = ${fr(h * p, e)}$ cm și $PA = ${fr(h * AD, e)}$ cm.`,
    ),
    verify: () => near(dist(A, C), ac) && near(dist(C, D), leg) && near(dist(P, B), (h * p) / e) && near(dist(P, A), (h * AD) / e) && near(area(A, B, C, D), ((AD + p) * h) / 2),
    fig: plane({ A, B, C, D, P }, 240, { s: 'A-B-C-D-A A-C B-P-C', ra: ['BAD', 'ABC'] }),
  }
}

/** B7: isosceles trapezoid whose legs meet at P; the height and the area of PCD from PAB */
export function isoTrapLegsMeet(rng: Rng): Made {
  const u = int(rng, 1, 9)
  const [m, n] = pick(rng, [[2, 5], [1, 2], [3, 5], [4, 5]])
  const s = (6 * u) / (n - m)
  const CD = m * s, AB = n * s, h = 4 * u, leg = 5 * u, e = 3 * u
  const hp = (h * CD) / (AB - CD)
  const A: Pt = [0, 0], B: Pt = [AB, 0], D: Pt = [e, h], C: Pt = [e + CD, h]
  const P = cross2(A, D, B, C)
  const pct = (100 * CD * CD) / (AB * AB)
  return {
    text: parts(`În trapezul isoscel $ABCD$, cu $AB \\parallel CD$, $AB = ${AB}$ cm, $CD = ${CD}$ cm și $BC = ${leg}$ cm, fie $\\{P\\} = AD \\cap BC$. Calculați:`,
      'aria trapezului $ABCD$;', 'aria triunghiului $PCD$;', 'cât la sută reprezintă aria triunghiului $PCD$ din aria triunghiului $PAB$.'),
    solution: lines(
      `Ducem $CF \\perp AB$: $FB = \\frac{AB - CD}{2} = ${e}$ și $CF = \\sqrt{BC^2 - FB^2} = ${h}$ cm.`,
      `a) $${ab('ABCD')} = \\frac{(${AB} + ${CD}) \\cdot ${h}}{2} = ${fr((AB + CD) * h, 2)}$ cm².`,
      `b) $CD \\parallel AB$, deci $\\triangle PCD \\sim \\triangle PAB$ cu raportul $\\frac{CD}{AB} = ${fr(CD, AB)}$. Dacă $x$ este înălțimea din $P$ a triunghiului $PCD$, atunci $\\frac{x}{x + ${h}} = ${fr(CD, AB)}$, deci $x = ${fr(h * CD, AB - CD)}$ cm și $${ab('PCD')} = \\frac{${CD} \\cdot x}{2} = ${fr(CD * h * CD, 2 * (AB - CD))}$ cm².`,
      `c) $\\frac{${ab('PCD')}}{${ab('PAB')}} = \\left(\\frac{CD}{AB}\\right)^2 = ${fr(CD * CD, AB * AB)} = ${pct}\\%$.`,
    ),
    verify: () => near(dist(B, C), leg) && near(distLine(P, D, C), hp) && near(area(P, C, D) / area(P, A, B), pct / 100) && near(area(A, B, C, D), ((AB + CD) * h) / 2),
    fig: plane({ A, B, C, D, P }, 240, { s: 'A-B-C-D-A D-P-C' }),
  }
}

/** B8: right trapezoid with BC, the distance from A to BC and from B to AC */
export function rightTrapDistances(rng: Rng): Made {
  const [e0, h0, l0] = pick(rng, [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17]])
  const u = l0 === 5 ? int(rng, 1, 5) : 1
  const e = e0 * u, h = h0 * u, leg = l0 * u, CD = int(rng, 4, 30), AB = CD + e
  const A: Pt = [0, 0], B: Pt = [AB, 0], C: Pt = [CD, h], D: Pt = [0, h]
  const AC2 = CD * CD + h * h
  return {
    text: parts(`În trapezul dreptunghic $ABCD$, $AB \\parallel CD$ și $${an('A')} = ${an('D')} = 90^\\circ$, se dau $AB = ${AB}$ cm, $CD = ${CD}$ cm și $AD = ${h}$ cm. Calculați:`,
      'lungimea laturii $BC$;', 'distanța de la punctul $A$ la dreapta $BC$;', 'distanța de la punctul $B$ la dreapta $AC$.'),
    solution: lines(
      `a) Ducem $CE \\perp AB$: $CE = AD = ${h}$, $EB = AB - CD = ${e}$, deci $BC = \\sqrt{${h * h} + ${e * e}} = ${leg}$ cm.`,
      `b) $${ab('ABC')} = \\frac{AB \\cdot AD}{2} = \\frac{BC \\cdot d(A, BC)}{2}$, deci $d(A, BC) = \\frac{${AB} \\cdot ${h}}{${leg}} = ${fr(AB * h, leg)}$ cm.`,
      `c) $AC = \\sqrt{${CD * CD} + ${h * h}} = ${qr(1, 1, AC2)}$ cm, deci $d(B, AC) = \\frac{AB \\cdot AD}{AC} = \\frac{${AB * h}}{${qr(1, 1, AC2)}} = ${qr(AB * h, AC2, AC2)}$ cm.`,
    ),
    verify: () => near(dist(B, C), leg) && near(distLine(A, B, C), (AB * h) / leg) && near(distLine(B, A, C), (AB * h) / Math.sqrt(AC2)),
    fig: plane({ A, B, C, D }, 240, { s: 'A-B-C-D-A A-C', ra: ['BAD', 'ADC'] }),
  }
}

/** B18: isosceles trapezoid with AC ⊥ BC, CE : BC = p : r and the diagonal AC known */
export function isoTrapDiagonalLeg(rng: Rng): Made {
  const [p, q, r] = pick(rng, [[4, 3, 5], [4, 3, 5], [4, 3, 5], [12, 5, 13], [15, 8, 17], [24, 7, 25]])
  const t = r === 5 ? 5 * int(rng, 1, 6) : r
  const AC = p * t, BC = q * t, AB = r * t, CE = (p * q * t) / r, BE = (q * q * t) / r, CD = AB - 2 * BE
  const A: Pt = [0, 0], B: Pt = [AB, 0], C: Pt = [AB - BE, CE], D: Pt = [BE, CE]
  const e = AB - CD
  const md = (CE * CD) / e
  return {
    text: parts(`În trapezul isoscel $ABCD$, $AB \\parallel CD$, $AB > CD$, se știe că $AC \\perp BC$, $CE \\perp AB$, $E \\in AB$, lungimile $CE$ și $BC$ sunt direct proporționale cu $${p}$ și $${r}$, iar $AC = ${AC}$ cm. Calculați:`,
      'lungimile bazelor $AB$ și $CD$;', 'aria trapezului $ABCD$;', 'distanțele de la punctul $M$ la bazele trapezului, unde $\\{M\\} = AD \\cap BC$.'),
    solution: lines(
      `În $\\triangle ACB$, dreptunghic în $C$, $CE = \\frac{AC \\cdot BC}{AB}$, deci $\\frac{CE}{BC} = \\frac{AC}{AB} = \\frac{${p}}{${r}}$.`,
      `a) $AB = \\frac{${r}}{${p}} \\cdot AC = ${AB}$ cm, $BC = \\sqrt{AB^2 - AC^2} = ${BC}$ cm, $BE = \\frac{BC^2}{AB} = ${BE}$ cm și $CD = AB - 2 \\cdot BE = ${CD}$ cm.`,
      `b) $CE = \\sqrt{BC^2 - BE^2} = ${CE}$ cm, deci $${ab('ABCD')} = \\frac{(${AB} + ${CD}) \\cdot ${CE}}{2} = ${fr((AB + CD) * CE, 2)}$ cm².`,
      `c) $\\triangle MDC \\sim \\triangle MAB$, deci $\\frac{d(M, CD)}{d(M, CD) + ${CE}} = \\frac{CD}{AB} = ${fr(CD, AB)}$. Rezultă $d(M, CD) = ${fr(CE * CD, e)}$ cm și $d(M, AB) = ${fr(CE * AB, e)}$ cm.`,
    ),
    verify: () => near(dotp(C, A, B), 0) && near(dist(A, C), AC) && near(dist(B, C), BC) && near(distLine(cross2(A, D, B, C), D, C), md) && near(distLine(cross2(A, D, B, C), A, B), (CE * AB) / e)
      && near(distLine(C, A, B) / dist(B, C), p / r),
    fig: plane({ A, B, C, D, E: [C[0], 0] }, 260, { s: 'A-B-C-D-A A-C C-E', ra: ['ACB', 'CEA'] }),
  }
}

// ───────────────────────────── triangles, rectangle, rhombus ─────────────────────────────

/** A7: the right triangle with the angle of 30° between the altitude and the median */
export function angleAltitudeMedian(rng: Rng): Made {
  const a = 2 * int(rng, 2, 16)
  const B: Pt = [0, 0], C: Pt = [2 * a * Math.sqrt(3), 0], A: Pt = [(a * Math.sqrt(3)) / 2, (3 * a) / 2]
  const D: Pt = [A[0], 0], M: Pt = [C[0] / 2, 0]
  return {
    text: parts(`Triunghiul dreptunghic $ABC$, $${an('A')} = 90^\\circ$, are cateta $AB = ${surd(a, 1, 3)}$ cm, iar unghiul dintre înălțimea $AD$ și mediana $AM$ ($D, M \\in BC$) are măsura de $30^\\circ$. Știind că $AB < AC$, calculați:`,
      'perimetrul triunghiului;', 'aria triunghiului.'),
    solution: lines(
      `$AM$ este mediana din unghiul drept, deci $MA = MB$ și $${an('MAB')} = ${an('B')}$. Cum $${an('BAD')} = 90^\\circ - ${an('B')}$, avem $${an('DAM')} = ${an('B')} - (90^\\circ - ${an('B')}) = 30^\\circ$, deci $${an('B')} = 60^\\circ$.`,
      `$BC = 2 \\cdot AB = ${surd(2 * a, 1, 3)}$ cm și $AC = BC \\cdot \\sin 60^\\circ = ${3 * a}$ cm.`,
      `a) $P = ${surd(a, 1, 3)} + ${surd(2 * a, 1, 3)} + ${3 * a} = ${addRoot(3 * a, 3 * a, 3)}$ cm.`,
      `b) $${ab('ABC')} = \\frac{AB \\cdot AC}{2} = ${surd(3 * a * a, 2, 3)}$ cm².`,
    ),
    verify: () => near(dotp(A, B, C), 0) && near(dist(A, B), a * Math.sqrt(3)) && near(angle(A, D, M), 30) && near(dist(A, B) + dist(A, C) + dist(B, C), 3 * a + 3 * a * Math.sqrt(3))
      && near(area(A, B, C), (3 * a * a * Math.sqrt(3)) / 2),
    fig: plane({ A, B, C, D, M }, 240, { s: 'A-B-C-A A-D A-M', ra: ['BAC', 'ADC'] }),
  }
}

/** rectangles with AM ⊥ BD: AD = a, DM = x, BM = y with a² = x(x + y), y > x (so AD < AB) */
const AMPERP: [number, number, number][] = []
for (let x = 2; x <= 20; x++) for (let y = x + 1; y <= 60; y++) if (isSq(x * (x + y)) && x * (x + y) <= 900) AMPERP.push([rt(x * (x + y)), x, y])

/** A8: rectangle with AM ⊥ BD and AM ∩ CD = N */
export function rectangleAMperp(rng: Rng): Made {
  const [a, x, y] = pick(rng, AMPERP)
  const bd = x + y, W = Math.sqrt(y * bd)
  const [s, t] = rootParts(y * bd)
  const A: Pt = [0, 0], B: Pt = [W, 0], C: Pt = [W, a], D: Pt = [0, a]
  const M = ft(A, B, D), N = cross2(A, M, D, C)
  const lead = pick(rng, ['Dacă', 'Știind că'])
  return {
    text: parts(`În dreptunghiul $ABCD$, $AD < AB$, $AM \\perp BD$, $M \\in BD$, și $AM \\cap CD = \\{N\\}$. ${lead} $AD = ${a}$ cm și $BM = ${y}$ cm, calculați:`,
      'lungimea diagonalei $BD$;', 'lungimea segmentului $MN$;', 'aria patrulaterului $BCNM$.'),
    solution: lines(
      `a) Fie $DM = x$. În $\\triangle ABD$ (dreptunghic în $A$), din teorema catetei, $AD^2 = DM \\cdot DB$: $${a * a} = x(x + ${y})$, deci $x = ${x}$ și $BD = ${bd}$ cm.`,
      `b) $AB = \\sqrt{BD^2 - AD^2} = ${qr(1, 1, y * bd)}$ cm și $AM = \\frac{AB \\cdot AD}{BD}$. Din $\\triangle ADN \\sim \\triangle BAD$ avem $AN = \\frac{AD \\cdot BD}{AB}$, deci $MN = AN - AM = \\frac{AD^3}{AB \\cdot BD} = ${surd(a * a * a, bd * s * t, t)}$ cm.`,
      `c) $DN = \\frac{AD^2}{AB}$ și $${ab('BCNM')} = ${ab('BCD')} - ${ab('DNM')} = ${surd(a * (y * bd - x * x), 2 * s * t, t)}$ cm².`,
    ),
    verify: () => near(dist(B, M), y) && near(dist(B, D), bd) && near(dist(M, N), (a * a * a) / (bd * W)) && near(area(B, C, N, M), (a * (y * bd - x * x)) / (2 * W)),
    fig: plane({ A, B, C, D, M, N }, 240, { s: 'A-B-C-D-A B-D A-N', ra: ['AMD', 'BAD'] }),
  }
}

/** A11: rectangle with DP ⊥ AC, DP ∩ BC = M; [AB², BC²] */
export function rectangleDPperp(rng: Rng): Made {
  const m = int(rng, 1, 9)
  const [al, be] = pick(rng, [[3, 9], [9, 16], [1, 4], [1, 3]]).map((v) => v * m * m)
  const a = Math.sqrt(al), b = Math.sqrt(be)
  const pct = (100 * al) / (al + be)
  const A: Pt = [0, 0], B: Pt = [a, 0], C: Pt = [a, b], D: Pt = [0, b]
  const P = ft(D, A, C), M = cross2(D, P, B, C)
  return {
    text: parts(`Dreptunghiul $ABCD$ are $AB = ${root(al)}$ cm și $BC = ${root(be)}$ cm. Știind că $DP \\perp AC$, $P \\in AC$, și $DP \\cap BC = \\{M\\}$, calculați:`,
      'lungimea diagonalei $AC$;', 'lungimea segmentului $MC$;', 'cât la sută reprezintă aria triunghiului $DPC$ din aria triunghiului $CBA$.'),
    solution: lines(
      `a) $AC = \\sqrt{AB^2 + BC^2} = \\sqrt{${al} + ${be}} = ${root(al + be)}$ cm.`,
      `b) $${an('MDC')} = ${an('CAD')}$ (au același complement, $${an('ACD')}$), deci $\\triangle MCD \\sim \\triangle CDA$ și $\\frac{MC}{CD} = \\frac{CD}{DA}$. Rezultă $MC = \\frac{CD^2}{BC} = \\frac{${al}}{${root(be)}} = ${qr(al, be, be)}$ cm.`,
      `c) $\\triangle DPC \\sim \\triangle ADC$ cu raportul $\\frac{CD}{AC}$, iar $${ab('ADC')} = ${ab('CBA')}$, deci $\\frac{${ab('DPC')}}{${ab('CBA')}} = \\frac{CD^2}{AC^2} = \\frac{${al}}{${al + be}} = ${pct}\\%$.`,
    ),
    verify: () => near(dist(A, C) ** 2, al + be) && near(dist(M, C), al / Math.sqrt(be)) && near(area(D, P, C) / area(C, B, A), pct / 100) && M[1] > 0 && M[1] < b,
    fig: plane({ A, B, C, D, P, M }, b > a ? 160 : 240, { s: 'A-B-C-D-A A-C D-M', ra: ['DPC', 'ABC'] }),
  }
}

/** A12: rhombus from a side and a diagonal */
export function rhombusRecap(rng: Rng): Made {
  const [p0, q0, r] = pick(rng, [[3, 4, 5], [5, 12, 13], [8, 15, 17]])
  const [p, q] = rng() < 0.5 ? [p0, q0] : [q0, p0]
  const u = r === 5 ? int(rng, 1, 12) : r === 13 ? int(rng, 1, 3) : int(rng, 1, 2)
  const side = r * u, BD = 2 * p * u, AC = 2 * q * u, S = 2 * p * q * u * u
  const A: Pt = [-q * u, 0], B: Pt = [0, -p * u], C: Pt = [q * u, 0], D: Pt = [0, p * u]
  const what = pick(rng, ['distanța de la punctul $B$ la dreapta $CD$;', 'distanța dintre punctul $B$ și dreapta $CD$;'])
  return {
    text: lines(`În rombul $ABCD$ se dau $AB = ${side}$ cm și diagonala $BD = ${BD}$ cm. Calculați:`, 'a) lungimea diagonalei $AC$;', 'b) aria rombului $ABCD$;', `c) ${what}`, 'd) sinusul unghiului $BAD$.'),
    solution: lines(
      `a) Diagonalele rombului sunt perpendiculare și se înjumătățesc: $AO = \\sqrt{AB^2 - BO^2} = \\sqrt{${side * side} - ${(p * u) ** 2}} = ${q * u}$ cm, deci $AC = ${AC}$ cm.`,
      `b) $${ab('ABCD')} = \\frac{AC \\cdot BD}{2} = \\frac{${AC} \\cdot ${BD}}{2} = ${S}$ cm².`,
      `c) $${ab('ABCD')} = CD \\cdot d(B, CD)$, deci $d(B, CD) = \\frac{${S}}{${side}} = ${fr(S, side)}$ cm.`,
      `d) $${ab('ABCD')} = AB \\cdot AD \\cdot \\sin(${an('BAD')})$, deci $\\sin(${an('BAD')}) = \\frac{${S}}{${side * side}} = ${fr(S, side * side)}$.`,
    ),
    verify: () => near(dist(A, B), side) && near(dist(B, D), BD) && near(dist(A, C), AC) && near(area(A, B, C, D), S) && near(distLine(B, C, D), S / side)
      && near(Math.sin((angle(A, B, D) * Math.PI) / 180), S / (side * side)),
    fig: plane({ A, B, C, D }, wid([A, B, C, D]), { s: 'A-B-C-D-A A-C B-D' }),
  }
}

/** [BC/2, h, leg] with whole lengths */
const ISOS: [number, number, number][] = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]]
function isos(rng: Rng) {
  const [m0, h0, l0] = pick(rng, ISOS)
  const u = l0 === 5 ? int(rng, 1, 8) : int(rng, 1, 2)
  return { m: m0 * u, h: h0 * u, L: l0 * u }
}
const isoHead = (m: number, L: number) => `Fie $ABC$ un triunghi isoscel cu baza $BC = ${2 * m}$ cm și $AB = AC = ${L}$ cm`
const isoArea = (m: number, h: number, L: number) => `Fie $AD \\perp BC$; $D$ este mijlocul lui $BC$ și $AD = \\sqrt{AB^2 - BD^2} = \\sqrt{${L * L} - ${m * m}} = ${h}$ cm, deci $${ab('ABC')} = \\frac{BC \\cdot AD}{2} = ${m * h}$ cm².`

/** A13: the area, the inradius and the parallel to BC through the incentre */
export function isoscelesInscribed(rng: Rng): Made {
  const { m, h, L } = isos(rng)
  const A: Pt = [0, h], B: Pt = [-m, 0], C: Pt = [m, 0]
  const r = (m * h) / (L + m)
  const I: Pt = [0, r]
  const M = cross2(A, B, I, [1, r]), N = cross2(A, C, I, [1, r])
  return {
    text: parts(`${isoHead(m, L)}. Calculați:`, 'aria triunghiului $ABC$;', 'raza cercului înscris în triunghiul $ABC$;', 'lungimea segmentului $MN$, unde $M \\in AB$, $N \\in AC$, $MN \\parallel BC$ și $MN$ trece prin centrul $I$ al cercului înscris.'),
    solution: lines(
      `a) ${isoArea(m, h, L)}`,
      `b) $r = \\frac{${ab('ABC')}}{p}$, cu semiperimetrul $p = ${L + m}$ cm, deci $r = ${fr(m * h, L + m)}$ cm.`,
      `c) $\\triangle AMN \\sim \\triangle ABC$, iar raportul este cel al înălțimilor din $A$: $\\frac{MN}{BC} = \\frac{AD - r}{AD}$. Obținem $MN = ${fr(2 * m * L, L + m)}$ cm.`,
    ),
    verify: () => near(dist(A, B), L) && near(distLine(I, A, B), r) && near(distLine(I, B, C), r) && near(dist(M, N), (2 * m * L) / (L + m)) && near(area(A, B, C), m * h),
    fig: plane({ A, B, C, M, N, I }, 240, { s: 'A-B-C-A M-N', dot: 'I' }),
  }
}

/** A13 c), A14: the circumradius and cos OBC */
export function isoscelesCircum(rng: Rng): Made {
  const { m, h, L } = isos(rng)
  const A: Pt = [0, h], B: Pt = [-m, 0], C: Pt = [m, 0]
  const O: Pt = [0, (h * h - m * m) / (2 * h)]
  const R = (L * L) / (2 * h)
  return {
    text: parts(`${isoHead(m, L)}, iar $O$ centrul cercului circumscris. Calculați:`, 'aria triunghiului $ABC$;', 'raza cercului circumscris triunghiului;', '$\\cos(\\sphericalangle OBC)$.'),
    solution: lines(
      `a) ${isoArea(m, h, L)}`,
      `b) $R = \\frac{AB \\cdot AC \\cdot BC}{4 \\cdot ${ab('ABC')}} = \\frac{${L} \\cdot ${L} \\cdot ${2 * m}}{4 \\cdot ${m * h}} = ${fr(L * L, 2 * h)}$ cm.`,
      `c) $O$ este pe mediatoarea lui $BC$ (dreapta $AD$), deci în triunghiul $ODB$, dreptunghic în $D$, $\\cos(${an('OBC')}) = \\frac{BD}{OB} = \\frac{${m}}{R} = ${fr(2 * h * m, L * L)}$.`,
    ),
    verify: () => near(dist(O, A), R) && near(dist(O, B), R) && near(dist(O, C), R) && near(Math.cos((angle(B, O, C) * Math.PI) / 180), (2 * h * m) / (L * L)),
    fig: plane({ A, B, C, O }, 220, { s: 'A-B-C-A O-B', dot: 'O', c: [{ at: 'O', r: R }] }),
  }
}

/** A14, A20: the base and the distance from the foot of the altitude to a leg */
export function isoscelesFootDistance(rng: Rng): Made {
  const { m, h, L } = isos(rng)
  const A: Pt = [0, h], B: Pt = [-m, 0], C: Pt = [m, 0], D: Pt = [0, 0]
  const d = (m * h) / L
  const who = pick(rng, ['AB', 'AC'])
  return {
    text: parts(`Se consideră un triunghi isoscel $ABC$ cu $AB \\equiv AC$, baza $BC = ${2 * m}$ cm și $AD \\perp BC$, $D \\in BC$. Dacă distanța de la punctul $D$ la dreapta $${who}$ este egală cu $${fr(m * h, L)}$ cm, calculați:`,
      'perimetrul și aria triunghiului $ABC$;', `lungimea înălțimii din $B$ pe dreapta $AC$.`),
    solution: lines(
      `$D$ este mijlocul lui $BC$, deci $BD = DC = ${m}$ cm. Fie $DE \\perp ${who}$, $DE = ${fr(m * h, L)}$ și $AD = x$. În triunghiul dreptunghic $AD${who === 'AB' ? 'B' : 'C'}$: $DE = \\frac{AD \\cdot ${m}}{${who}}$, unde $${who} = \\sqrt{x^2 + ${m * m}}$.`,
      `Ridicând la pătrat: $x^2 \\cdot ${m * m} = \\left(${fr(m * h, L)}\\right)^2 (x^2 + ${m * m})$, de unde $x = ${h}$ cm și $${who} = ${L}$ cm.`,
      `a) $P = 2 \\cdot ${L} + ${2 * m} = ${2 * L + 2 * m}$ cm și $${ab('ABC')} = \\frac{${2 * m} \\cdot ${h}}{2} = ${m * h}$ cm².`,
      `b) $BF = \\frac{2 \\cdot ${ab('ABC')}}{AC} = ${fr(2 * m * h, L)}$ cm.`,
    ),
    verify: () => near(distLine(D, A, who === 'AB' ? B : C), d) && near(dist(A, B), L) && near(distLine(B, A, C), 2 * d) && near(area(A, B, C), m * h),
    fig: plane({ A, B, C, D, E: ft(D, A, who === 'AB' ? B : C) }, 220, { s: 'A-B-C-A A-D D-E', ra: ['ADC', who === 'AB' ? 'DEA' : 'DEC'] }),
  }
}

/** A19: perpendicular medians AD and BE: [GD, BG, BD] whole */
export function mediansPerpendicular(rng: Rng): Made {
  const [g, gb, bd] = pick(rng, [[6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 16, 20], [16, 12, 20], [15, 8, 17], [9, 12, 15], [7, 24, 25]])
  const u = pick(rng, [1, 1, 2])
  const gd = g * u, bg = gb * u, BD = bd * u
  const AD = 3 * gd, BE = (3 * bg) / 2, BC = 2 * BD
  const G: Pt = [0, 0], A: Pt = [0, 2 * gd], D: Pt = [0, -gd], B: Pt = [-bg, 0], C: Pt = [bg, -2 * gd], E: Pt = [bg / 2, 0]
  const S = gd * bg
  return {
    text: parts(`În triunghiul $ABC$, $AD$ și $BE$ sunt mediane ($D \\in BC$, $E \\in AC$), $AD \\perp BE$, $AD = ${AD}$ cm, $BE = ${BE}$ cm. Calculați, cu $\\{G\\} = AD \\cap BE$:`,
      'aria triunghiului $ABG$;', 'aria triunghiului $ABC$;', 'distanța de la punctul $A$ la dreapta $BC$.'),
    solution: lines(
      `$G$ este centrul de greutate: $AG = \\frac{2}{3} AD = ${2 * gd}$, $GD = ${gd}$, $BG = \\frac{2}{3} BE = ${bg}$ cm.`,
      `a) $${ab('ABG')} = \\frac{AG \\cdot BG}{2} = ${S}$ cm².`,
      `b) Centrul de greutate împarte triunghiul în trei triunghiuri de aceeași arie, deci $${ab('ABC')} = 3 \\cdot ${S} = ${3 * S}$ cm².`,
      `c) $BD = \\sqrt{BG^2 + GD^2} = ${BD}$, deci $BC = ${BC}$ cm și $d(A, BC) = \\frac{2 \\cdot ${ab('ABC')}}{BC} = ${fr(6 * S, BC)}$ cm.`,
    ),
    verify: () => near(dist(A, D), AD) && near(dist(B, E), BE) && near(dotp(G, A, B), 0) && near(area(A, B, G), S) && near(area(A, B, C), 3 * S) && near(distLine(A, B, C), (6 * S) / BC)
      && near((B[0] + C[0]) / 2, D[0]) && near((A[0] + C[0]) / 2, E[0]) && near((A[1] + C[1]) / 2, E[1]),
    fig: plane({ A, B, C, D, E, G }, wid([A, B, C]), { s: 'A-B-C-A A-D B-E', ra: ['AGB'] }),
  }
}

/** integer-sided triangles [AB, BC, AC] with a rational area (16S² a square) and the altitude foot inside BC */
const HERON: [number, number, number][] = []
for (let x = 9; x <= 40; x++) for (let y = 10; y <= 42; y++) for (let z = 9; z <= 40; z++) {
  const p = (x + y + z) * (-x + y + z) * (x - y + z) * (x + y - z)
  if (p <= 0 || !isSq(p) || x * x + z * z === y * y || x * x + y * y === z * z || y * y + z * z === x * x) continue
  const xa = (x * x - z * z + y * y) / (2 * y)
  if (xa > 0.5 && xa < y - 0.5 && x !== z && gcd(gcd(x, y), z) <= 2) HERON.push([x, y, z])
}

/** B17: the altitude AD of a triangle from its three sides */
export function heronTriangle(rng: Rng): Made {
  const [x, y, z] = pick(rng, HERON)
  const q = rt((x + y + z) * (-x + y + z) * (x - y + z) * (x + y - z)) // 4·area
  const num = x * x - z * z + y * y // BD = num / (2y)
  const xa = num / (2 * y)
  const A: Pt = [xa, q / (2 * y)], B: Pt = [0, 0], C: Pt = [y, 0]
  return {
    text: parts(`În triunghiul $ABC$, $AB = ${x}$ cm, $BC = ${y}$ cm, $AC = ${z}$ cm și $AD \\perp BC$, $D \\in BC$. Calculați:`,
      'lungimea înălțimii $AD$;', 'aria triunghiului $ABC$;', 'distanța de la punctul $B$ la dreapta $AC$.'),
    solution: lines(
      `a) Notăm $BD = t$, deci $DC = ${y} - t$. Scriem $AD^2$ în cele două triunghiuri dreptunghice: $${x * x} - t^2 = ${z * z} - (${y} - t)^2$, de unde $t = ${fr(num, 2 * y)}$ și $AD = \\sqrt{${x * x} - t^2} = ${fr(q, 2 * y)}$ cm.`,
      `b) $${ab('ABC')} = \\frac{BC \\cdot AD}{2} = ${fr(q, 4)}$ cm².`,
      `c) $d(B, AC) = \\frac{2 \\cdot ${ab('ABC')}}{AC} = ${fr(q, 2 * z)}$ cm.`,
    ),
    verify: () => near(dist(A, B), x) && near(dist(A, C), z) && near(area(A, B, C), q / 4) && near(distLine(B, A, C), q / (2 * z)) && near(distLine(A, B, C), q / (2 * y)),
    fig: plane({ A, B, C, D: [xa, 0] }, 240, { s: 'A-B-C-A A-D', ra: ['ADC'] }),
  }
}

/** B6: the triangle with angles of 30° and 45° */
export function triangle3045(rng: Rng): Made {
  const a = 2 * int(rng, 2, 16)
  const A: Pt = [0, a], D: Pt = [0, 0], C: Pt = [a, 0], B: Pt = [-a * Math.sqrt(3), 0]
  const swap = rng() < 0.5
  return {
    text: parts(`În triunghiul $ABC$, cu $AD \\perp BC$, $D \\in BC$, avem $${an('B')} = 30^\\circ$, $${an('C')} = 45^\\circ$ și $AC = ${surd(a, 1, 2)}$ cm. Calculați:`,
      swap ? 'perimetrul triunghiului $ABC$;' : 'aria triunghiului $ABC$;', swap ? 'aria triunghiului $ABC$;' : 'perimetrul triunghiului $ABC$;', 'lungimea înălțimii din $C$ pe dreapta $AB$.'),
    solution: lines(
      `În $\\triangle ADC$ (dreptunghic isoscel): $AD = DC = ${a}$ cm. În $\\triangle ADB$ cu $${an('B')} = 30^\\circ$: $AB = 2 \\cdot AD = ${2 * a}$ cm, $BD = ${surd(a, 1, 3)}$ cm, deci $BC = ${addRoot(a, a, 3)}$ cm.`,
      `Aria: $${ab('ABC')} = \\frac{BC \\cdot AD}{2} = ${fr(a * a, 2)}(1 + \\sqrt{3})$ cm².`,
      `Perimetrul: $AB + BC + AC = ${2 * a} + ${addRoot(a, a, 3)} + ${surd(a, 1, 2)} = ${3 * a} + ${surd(a, 1, 2)} + ${surd(a, 1, 3)}$ cm.`,
      `Înălțimea din $C$: $\\frac{2 \\cdot ${ab('ABC')}}{AB} = ${fr(a, 2)}(1 + \\sqrt{3})$ cm.`,
    ),
    verify: () => near(angle(B, A, C), 30) && near(angle(C, A, B), 45) && near(dist(A, C), a * Math.SQRT2) && near(area(A, B, C), ((a * a) / 2) * (1 + Math.sqrt(3)))
      && near(dist(A, B) + dist(B, C) + dist(C, A), 3 * a + a * Math.SQRT2 + a * Math.sqrt(3)) && near(distLine(C, A, B), (a / 2) * (1 + Math.sqrt(3))),
    fig: plane({ A, B, C, D }, 240, { s: 'A-B-C-A A-D', ra: ['ADC'] }),
  }
}

// ───────────────────────────── B9, B10, B11, B14, B15 ─────────────────────────────

/** B9: the rhombus with the angle DAC of 30 degrees */
export function rhombus60(rng: Rng): Made {
  const a = 2 * int(rng, 2, 30)
  const A: Pt = [0, 0], B: Pt = [a, 0], C: Pt = [1.5 * a, (a * Math.sqrt(3)) / 2], D: Pt = [a / 2, (a * Math.sqrt(3)) / 2]
  return {
    text: parts(`În rombul $ABCD$, cu $AB = ${a}$ cm și $${an('DAC')} = 30^\\circ$, calculați:`,
      'lungimile diagonalelor $BD$ și $AC$;', 'aria rombului $ABCD$;', 'distanța de la punctul $C$ la dreapta $AB$.'),
    solution: lines(
      `Diagonala rombului este bisectoarea unghiului, deci $${an('DAB')} = 2 \\cdot 30^\\circ = 60^\\circ$ și $\\triangle ABD$ este echilateral.`,
      `a) $BD = AB = ${a}$ cm și $AC = 2 \\cdot \\frac{AB \\sqrt{3}}{2} = ${surd(a, 1, 3)}$ cm.`,
      `b) $${ab('ABCD')} = \\frac{AC \\cdot BD}{2} = ${surd(a * a, 2, 3)}$ cm².`,
      `c) $d(C, AB) = \\frac{${ab('ABCD')}}{AB} = ${surd(a, 2, 3)}$ cm.`,
    ),
    verify: () => near(angle(A, D, C), 30) && near(dist(B, D), a) && near(dist(A, C), a * Math.sqrt(3)) && near(area(A, B, C, D), (a * a * Math.sqrt(3)) / 2)
      && near(distLine(C, A, B), (a * Math.sqrt(3)) / 2) && near(dist(B, C), a),
    fig: plane({ A, B, C, D }, 240, { s: 'A-B-C-D-A A-C B-D' }),
  }
}

/** B10: a trapezoid from its four sides, the legs perpendicular when produced */
export function scaleneTrapezoid(rng: Rng): Made {
  const k = int(rng, 1, 4), c = 5 * int(rng, 1, 12)
  const AD = 15 * k, BC = 20 * k, AB = c + 25 * k, h = 12 * k, x = 9 * k
  const A: Pt = [0, 0], B: Pt = [AB, 0], D: Pt = [x, h], C: Pt = [x + c, h]
  const BD2 = (AB - x) ** 2 + h * h
  return {
    text: parts(`În trapezul $ABCD$, $AB \\parallel CD$, $AB = ${AB}$ cm, $CD = ${c}$ cm, iar laturile neparalele au $AD = ${AD}$ cm și $BC = ${BC}$ cm. Calculați:`,
      'aria trapezului $ABCD$;', 'lungimea diagonalei $BD$;', 'distanțele de la punctul $M$ la bazele trapezului, unde $\\{M\\} = AD \\cap BC$.'),
    solution: lines(
      `Ducem $CE \\parallel AD$, $E \\in AB$: $CE = AD = ${AD}$ și $EB = AB - CD = ${25 * k}$. Cum $${AD}^2 + ${BC}^2 = ${25 * k}^2$, $\\triangle CEB$ este dreptunghic în $C$, iar înălțimea trapezului este $h = \\frac{CE \\cdot CB}{EB} = ${h}$ cm.`,
      `a) $${ab('ABCD')} = \\frac{(${AB} + ${c}) \\cdot ${h}}{2} = ${fr((AB + c) * h, 2)}$ cm².`,
      `b) Fie $DF \\perp AB$: $AF = \\sqrt{AD^2 - h^2} = ${x}$, $FB = ${AB - x}$, deci $BD = \\sqrt{FB^2 + h^2} = ${qr(1, 1, BD2)}$ cm.`,
      `c) $\\triangle MDC \\sim \\triangle MAB$, deci $\\frac{d(M, CD)}{d(M, CD) + ${h}} = \\frac{CD}{AB}$. Rezultă $d(M, CD) = ${fr(h * c, AB - c)}$ cm și $d(M, AB) = ${fr(h * AB, AB - c)}$ cm.`,
    ),
    verify: () => near(dist(A, D), AD) && near(dist(B, C), BC) && near(dist(B, D) ** 2, BD2) && near(area(A, B, C, D), ((AB + c) * h) / 2)
      && near(distLine(cross2(A, D, B, C), D, C), (h * c) / (AB - c)) && near(distLine(cross2(A, D, B, C), A, B), (h * AB) / (AB - c)),
    fig: plane({ A, B, C, D, M: cross2(A, D, B, C) }, 240, { s: 'A-B-C-D-A D-M-C B-D' }),
  }
}

/** B11: isosceles triangle with the apex angle of 30 or 45 degrees */
export function isoscelesApexAngle(rng: Rng): Made {
  const L = 2 * int(rng, 3, 30), al = pick(rng, [30, 45])
  const rad = (al * Math.PI) / 180
  const A: Pt = [0, 0], C: Pt = [L, 0], B: Pt = [L * Math.cos(rad), L * Math.sin(rad)]
  const E: Pt = [B[0], 0]
  const BE = al === 30 ? fr(L, 2) : surd(L, 2, 2)
  const S = al === 30 ? fr(L * L, 4) : surd(L * L, 4, 2)
  const AE = al === 30 ? surd(L, 2, 3) : surd(L, 2, 2)
  const tg = al === 30 ? '2 + \\sqrt{3}' : '1 + \\sqrt{2}'
  return {
    text: parts(`În triunghiul isoscel $ABC$, $AB = AC = ${L}$ cm, $${an('BAC')} = ${al}^\\circ$, iar $BE \\perp AC$, $E \\in AC$. Calculați:`,
      'aria triunghiului $ABC$;', 'lungimea înălțimii $BE$;', 'tangenta unghiului $ABC$.'),
    solution: lines(
      `În $\\triangle ABE$, dreptunghic în $E$: $BE = AB \\cdot \\sin ${al}^\\circ = ${BE}$ cm și $AE = AB \\cdot \\cos ${al}^\\circ = ${AE}$ cm.`,
      `a) $${ab('ABC')} = \\frac{AC \\cdot BE}{2} = ${S}$ cm².`,
      `b) $BE = ${BE}$ cm.`,
      `c) $${an('ABC')} = ${an('C')}$, iar $\\operatorname{tg} C = \\frac{BE}{EC} = \\frac{BE}{AC - AE} = ${tg}$ (după raționalizare).`,
    ),
    verify: () => near(dist(A, B), L) && near(dist(A, C), L) && near(angle(A, B, C), al) && near(area(A, B, C), al === 30 ? (L * L) / 4 : (L * L * Math.SQRT2) / 4)
      && near(Math.tan((angle(B, A, C) * Math.PI) / 180), al === 30 ? 2 + Math.sqrt(3) : 1 + Math.SQRT2),
    fig: plane({ A, B, C, E }, wid([A, B, C]), { s: 'A-B-C-A B-E', ra: ['BEA'] }),
  }
}

/** B14: right trapezoid, the distance from the midpoint of AD to BC */
export function rightTrapMidpoint(rng: Rng): Made {
  const [e0, h0, l0] = pick(rng, [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17]])
  const u = l0 === 5 ? int(rng, 1, 6) : 1
  const e = e0 * u, h = h0 * u, leg = l0 * u, CD = int(rng, 4, 30), AB = CD + e
  const A: Pt = [0, 0], B: Pt = [AB, 0], C: Pt = [CD, h], D: Pt = [0, h], M: Pt = [0, h / 2]
  return {
    text: parts(`În trapezul dreptunghic $ABCD$, $${an('A')} = ${an('D')} = 90^\\circ$, $AB \\parallel CD$, $AB > CD$, $AB = ${AB}$ cm, $AD = ${h}$ cm și $BC = ${leg}$ cm. Știind că $M$ este mijlocul laturii $AD$, calculați:`,
      'perimetrul trapezului;', 'aria trapezului și lungimea diagonalei $AC$;', 'distanța de la punctul $M$ la dreapta $BC$.'),
    solution: lines(
      `Ducem $CE \\perp AB$: $EB = \\sqrt{BC^2 - AD^2} = ${e}$, deci $CD = AB - EB = ${CD}$ cm.`,
      `a) $P = ${AB} + ${leg} + ${CD} + ${h} = ${AB + leg + CD + h}$ cm.`,
      `b) $${ab('ABCD')} = \\frac{(${AB} + ${CD}) \\cdot ${h}}{2} = ${fr((AB + CD) * h, 2)}$ cm² și $AC = \\sqrt{CD^2 + AD^2} = ${qr(1, 1, CD * CD + h * h)}$ cm.`,
      `c) $${ab('MBC')} = ${ab('ABCD')} - ${ab('ABM')} - ${ab('MCD')} = \\frac{(AB + CD) \\cdot AD}{4} = ${fr((AB + CD) * h, 4)}$, deci $d(M, BC) = \\frac{2 \\cdot ${ab('MBC')}}{BC} = ${fr((AB + CD) * h, 2 * leg)}$ cm.`,
    ),
    verify: () => near(dist(B, C), leg) && near(distLine(M, B, C), ((AB + CD) * h) / (2 * leg)) && near(area(A, B, C, D), ((AB + CD) * h) / 2) && near(dist(A, C) ** 2, CD * CD + h * h),
    fig: plane({ A, B, C, D, M }, 240, { s: 'A-B-C-D-A A-C M-B M-C', ra: ['BAD', 'ADC'] }),
  }
}

/** B15: isosceles trapezoid with an inscribed circle, the altitude and a leg */
export function tangentialTrapezoid(rng: Rng): Made {
  const [e0, h0, l0] = pick(rng, [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]])
  const u = l0 === 5 ? int(rng, 1, 6) : int(rng, 1, 2)
  const e = e0 * u, h = h0 * u, l = l0 * u, AB = l + e, CD = l - e
  const A: Pt = [0, 0], B: Pt = [AB, 0], D: Pt = [e, h], C: Pt = [e + CD, h], O: Pt = [AB / 2, h / 2]
  const d2 = l * l + h * h
  return {
    text: parts(`În trapezul isoscel $ABCD$, $AB \\parallel CD$, $AB > CD$, cu înălțimea egală cu $${h}$ cm, se înscrie un cerc (laturile trapezului sunt tangente la cerc). Știind că latura neparalelă este egală cu $${l}$ cm, calculați:`,
      'lungimile bazelor $AB$ și $CD$;', 'lungimile diagonalelor trapezului;', 'distanța de la punctul $B$ la dreapta $AC$.'),
    solution: lines(
      `a) Într-un patrulater circumscris $AB + CD = AD + BC = ${2 * l}$. Cu $CF \\perp AB$: $FB = \\sqrt{BC^2 - CF^2} = ${e}$, deci $AB - CD = ${2 * e}$. Rezultă $AB = ${AB}$ cm și $CD = ${CD}$ cm.`,
      `b) $AF = AB - FB = ${AB - e}$, deci $AC = BD = \\sqrt{AF^2 + CF^2} = ${qr(1, 1, d2)}$ cm.`,
      `c) $d(B, AC) = \\frac{AB \\cdot CF}{AC} = \\frac{${AB * h}}{${qr(1, 1, d2)}} = ${qr(AB * h, d2, d2)}$ cm.`,
    ),
    verify: () => near(dist(A, B) + dist(C, D), dist(A, D) + dist(B, C)) && near(distLine(O, B, C), h / 2) && near(distLine(O, A, D), h / 2)
      && near(dist(A, C) ** 2, d2) && near(distLine(B, A, C), (AB * h) / Math.sqrt(d2)),
    fig: plane({ A, B, C, D, O }, 240, { s: 'A-B-C-D-A A-C', dot: 'O', c: [{ at: 'O', r: h / 2 }] }),
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-af-powers', label: 'Calcule cu puteri negative și radicali (Mate 2000+)', topic: 'Algebră', joins: 'vii-real-add-sub',
    forms: { 1: [], 2: [negPowersTerms], 3: [negPowersBrackets, rootTimesReciprocals] },
  },
  {
    id: 'vii-m2000-af-collinear', label: 'Puncte coliniare în reper (Mate 2000+)', topic: 'Algebră', joins: 'vii-cartesian',
    forms: { 1: [], 2: [], 3: [collinearRatio] },
  },
  {
    id: 'vii-m2000-af-altitude', label: 'Triunghiul dreptunghic cu înălțimea (recapitulare, Mate 2000+)', topic: 'Geometrie', joins: 'vii-height-leg',
    forms: { 1: [], 2: [rightAltitudeSides], 3: [rightAltitudeRatios, angleAltitudeMedian] },
  },
  {
    id: 'vii-m2000-af-solve', label: 'Triunghiuri: arii, înălțimi și cercuri (recapitulare, Mate 2000+)', topic: 'Geometrie', joins: 'vii-right-triangle-solve',
    forms: { 1: [], 2: [heronTriangle], 3: [isoscelesInscribed, isoscelesCircum, isoscelesFootDistance, triangle3045, isoscelesApexAngle] },
  },
  {
    id: 'vii-m2000-af-trapezoid', label: 'Trapeze (recapitulare, Mate 2000+)', topic: 'Geometrie', joins: 'vii-trapezoid',
    forms: {
      1: [], 2: [rightTrapDistances],
      3: [isoTrapezoid60, rightTrapAcPerp, isoTrapPerpDiagonals, rightTrapBisector, rightTrapPerpDiagonals, halfHexagonTrapezoid, rightTrapezoid60, rightTrapezoidABright, isoTrapLegsMeet, isoTrapDiagonalLeg, scaleneTrapezoid, rightTrapMidpoint, tangentialTrapezoid],
    },
  },
  {
    id: 'vii-m2000-af-rectangle', label: 'Dreptunghiul cu perpendiculare pe diagonală (Mate 2000+)', topic: 'Geometrie', joins: 'vii-rectangle',
    forms: { 1: [], 2: [], 3: [rectangleAMperp, rectangleDPperp] },
  },
  {
    id: 'vii-m2000-af-rhombus', label: 'Rombul: diagonale, arie, distanță și sinus (Mate 2000+)', topic: 'Geometrie', joins: 'vii-rhombus',
    forms: { 1: [], 2: [rhombusRecap], 3: [rhombus60] },
  },
  {
    id: 'vii-m2000-af-medians', label: 'Mediane perpendiculare (Mate 2000+)', topic: 'Geometrie', joins: 'vii-midline-centroid',
    forms: { 1: [], 2: [], 3: [mediansPerpendicular] },
  },
]
