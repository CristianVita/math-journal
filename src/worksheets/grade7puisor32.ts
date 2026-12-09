// Grade VII geometry after the workbook "cu puișorul", photographed by the user on 5–6 December 2026
// (`clasa7\Culegerea cu puisorul\Geometrie\8 Relatii metrice in triunghiul dreptunghic (p. 92-106)\8.1 …` and `8.2 …`,
// answers p. 130): lesson 8.1, orthogonal projections and the height theorem (p. 92, ex. 1–11), and lesson 8.2, the
// leg theorem (p. 93, ex. 1–14), together in one new kind, `vii-height-leg`. The older `vii-metric` of grade7.ts
// keeps its forms (AD from BD and DC, a leg from its projection and BC, AD and the projections from the legs, DC from
// AD and BD, BC/AD/AC from AB and BD, the ratio BD/DC with BC, the angle of 30° with BC); none of these repeats them.
// Levels by the book's stars: both lessons have only * and **. * = level 1 (8.1 ex. 2, 8.2 ex. 1–2), with 8.1 ex. 3 c–d,
// the shortest of **, to have four forms; ** split by length: level 2 (8.1 ex. 3 f, 4, 5, 9, 11; 8.2 ex. 3, 4, 5, 14),
// level 3 (8.1 ex. 6, 7, 8; 8.2 ex. 6–12).
// Left out: 8.1 ex. 1 (naming the projections, no numbers), 8.1 ex. 3 e and 8.2 ex. 4 b (the ratio of the projections
// with the hypotenuse: `vii-metric` projectionsRatio), 8.1 ex. 10 and 8.2 ex. 13 (a tangent to a circle: chapter
// "Cercul"); 8.2 ex. 1 is given here with the hypotenuse instead of the projection (as in the book it is `vii-metric`
// legAndProjection).
// Book errors: none (all answers recomputed: 8.1 ex. 2–9, 11; 8.2 ex. 1–12, 14).
// Figures: every form draws its own, from the statement's numbers (the book draws none; the figure only names the
// points, the lengths are the student's work). Off the chapter filter of "triangles" (trapez, dreptunghi,
// paralelogram): rightTrapezoidArea, parallelogramProjection, trapezoidPerpDiagonal, rectanglePerp,
// isoscelesTrapezoidArea; the others pass.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { addExact, exact, exactTex, exactValue, int, pick, reduce, rootParts, surd, type Exact, type Rng } from './tex'
import { lines } from './grade7puisor5'
import { foot, meet, plane, type Fig, type Pt } from '../models/figure'

/** 12, 7{,}5 */
const fmt = (x: number) => {
  const r = Math.round(x * 100) / 100
  return Number.isInteger(r) ? `${r}` : `${r}`.replace('.', '{,}')
}
/** at most two decimals */
const nice = (x: number) => Math.abs(Math.round(x * 100) - x * 100) < 1e-7
/** p/q as a decimal when it has at most two decimals, else as a fraction */
const num = (p: number, q = 1) => {
  const [a, b] = reduce(p, q)
  return nice(a / b) ? fmt(a / b) : `\\frac{${a}}{${b}}`
}
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b))
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
/** the angle at o is right */
const right = (a: Pt, o: Pt, b: Pt) => Math.abs((a[0] - o[0]) * (b[0] - o[0]) + (a[1] - o[1]) * (b[1] - o[1])) < 1e-6 * dist(a, o) * dist(b, o)
/** √(p/q) as an exact value */
const exQ = (p: number, q = 1): Exact => {
  const [a, b] = reduce(p, q)
  const [k, m] = rootParts(a * b)
  return exact(k, b, m)
}
/** √(p/q) in school form: 9, 3\sqrt{5}, \frac{3\sqrt{7}}{2} */
const rq = (p: number, q = 1) => {
  const [a, b] = reduce(p, q), [k, m] = rootParts(a * b)
  return m === 1 ? num(k, b) : exactTex(exQ(p, q))
}
/** √n with its school form: "9", "\sqrt{70}", "\sqrt{180} = 6\sqrt{5}" */
const rootEq = (n: number) => {
  const [k, m] = rootParts(n)
  return m === 1 ? `${k}` : k === 1 ? `\\sqrt{${n}}` : `\\sqrt{${n}} = ${surd(k, 1, m)}`
}
const isSq = (n: number) => rootParts(n)[1] === 1
/** a sum of exact values in school form */
const sum = (...v: Exact[]) => exactTex(v.reduce((s, x) => addExact(s, x), new Map() as Exact))
const T = (s: string) => `\\triangle ${s}`
const AT = (s: string) => `\\mathcal{A}_{\\triangle ${s}}`
const P = (s: string) => `\\mathcal{P}_{\\triangle ${s}}`
const cm2 = '\\text{ cm}^2'
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b))

/** the right angle on top: the hypotenuse from (0, 0) to (p + q, 0), the apex above the point p, on the circle of diameter the hypotenuse (Thales) */
const apex = (p: number, q: number): Pt => {
  const r = (p + q) / 2
  return [p, Math.sqrt(r * r - (p - r) * (p - r))]
}
/** a right triangle R X Y, right at R, with the height R F: XF = p, FY = q */
function rightFig(R: string, X: string, Y: string, F: string, p: number, q: number, more: Omit<Fig, 'w' | 'h' | 'p'> = {}): Fig {
  return plane({ [X]: [0, 0], [Y]: [p + q, 0], [F]: [p, 0], [R]: apex(p, q) }, 210, { s: `${R}-${X}-${Y}-${R} ${R}-${F}`, ra: [`${R}${F}${Y}`, `${X}${R}${Y}`], ...more })
}
/** the right triangle with apex A over B(0,0), C(p+q, 0): its legs and height, measured */
const measure = (p: number, q: number) => {
  const A = apex(p, q), B: Pt = [0, 0], C: Pt = [p + q, 0]
  return { A, B, C, AB: dist(A, B), AC: dist(A, C), AD: A[1], ok: right(B, A, C) }
}

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 92, 8.1 ex. 2 (and 3 a–b): a) the height from the projections; b) the hypotenuse from the height and a projection */
export function heightTwoWays(rng: Rng): Made {
  let p: number, q: number
  if (rng() < 0.6) {
    let s: number, u: number, v: number
    do [s, u, v] = [int(rng, 1, 4), int(rng, 1, 5), int(rng, 1, 5)]; while (u === v || s * Math.max(u, v) ** 2 > 40)
    ;[p, q] = [s * u * u, s * v * v]
  } else {
    do [p, q] = [int(rng, 2, 30), int(rng, 2, 30)]; while (p === q || Math.max(p, q) > 9 * Math.min(p, q))
  }
  let t: number, u: number, v: number
  do [t, u, v] = [int(rng, 1, 5), int(rng, 1, 4), int(rng, 1, 4)]; while (u === v || t * Math.max(u, v) ** 2 > 50)
  const [h, x, y] = [t * u * v, t * u * u, t * v * v]
  const [X, Y] = rng() < 0.5 ? ['BD', 'CD'] : ['CD', 'BD']
  return {
    text: `Fie $${T('ABC')}$, $\\angle A = 90^\\circ$, $AD \\perp BC$, $D \\in [BC]$. Știind că: a) $BD = ${p}$ cm și $CD = ${q}$ cm, să se afle $AD$; b) $AD = ${h}$ cm și $${X} = ${x}$ cm, să se afle $BC$.`,
    solution: lines(
      `a) Din teorema înălțimii: $AD^2 = BD \\cdot CD = ${p} \\cdot ${q} = ${p * q}$, deci $AD = ${rootEq(p * q)}$ cm.`,
      `b) Din teorema înălțimii, $AD^2 = BD \\cdot CD$, deci $${Y} = \\frac{AD^2}{${X}} = \\frac{${h * h}}{${x}} = ${y}$ cm, iar $BC = BD + CD = ${x} + ${y} = ${x + y}$ cm.`,
    ),
    verify: () => {
      const a = measure(p, q), b = measure(x, y)
      return a.ok && b.ok && near(a.AD, Math.sqrt(p * q)) && near(b.AD, h) && near(b.C[0], x + y)
    },
    fig: rightFig('A', 'B', 'C', 'D', p, q),
  }
}

/** p. 93, 8.2 ex. 2: the hypotenuse and one projection: both legs and the height */
export function hypotenuseProjection(rng: Rng): Made {
  let s: number, u: number, v: number
  do [s, u, v] = [int(rng, 1, 4), int(rng, 1, 5), int(rng, 1, 5)]; while (u === v || s * (u * u + v * v) > 60 || Math.max(u, v) > 3 * Math.min(u, v))
  const NP = s * (u * u + v * v), ND = s * u * u, DP = s * v * v
  const givenP = rng() < 0.5
  const [G, g, O, o] = givenP ? ['DP', DP, 'ND', ND] : ['ND', ND, 'DP', DP]
  return {
    text: `Fie $${T('MNP')}$, $\\angle M = 90^\\circ$, $MD \\perp NP$, $D \\in [NP]$. Dacă $NP = ${NP}$ cm și $${G} = ${g}$ cm, aflați: a) $MP$; b) $MN$; c) $MD$.`,
    solution: lines(
      `$${O} = NP - ${G} = ${NP} - ${g} = ${o}$ cm.`,
      `a) Din teorema catetei: $MP^2 = DP \\cdot NP = ${DP} \\cdot ${NP} = ${DP * NP}$, deci $MP = ${rootEq(DP * NP)}$ cm.`,
      `b) Din teorema catetei: $MN^2 = ND \\cdot NP = ${ND} \\cdot ${NP} = ${ND * NP}$, deci $MN = ${rootEq(ND * NP)}$ cm.`,
      `c) Din teorema înălțimii: $MD^2 = ND \\cdot DP = ${ND} \\cdot ${DP} = ${ND * DP}$, deci $MD = ${rootEq(ND * DP)}$ cm.`,
    ),
    verify: () => {
      const m = measure(ND, DP)
      return m.ok && near(m.AC, exactValue(exQ(DP * NP))) && near(m.AB, exactValue(exQ(ND * NP))) && near(m.AD, s * u * v)
    },
    fig: rightFig('M', 'N', 'P', 'D', ND, DP),
  }
}

/** p. 93, 8.2 ex. 1, with the hypotenuse given instead of the projection: the projections, the other leg, the height */
export function legHypotenuse(rng: Rng): Made {
  let s: number, u: number, w: number
  do [s, u, w] = [int(rng, 1, 4), int(rng, 1, 5), int(rng, 2, 7)]; while (u >= w || s * w * w > 80 || u * u * 9 < w * w - u * u || (w * w - u * u) * 9 < u * u)
  const BC = s * w * w, leg = s * u * w, near1 = s * u * u, far1 = s * (w * w - u * u)
  const atB = rng() < 0.5
  // the given leg, its projection, the other leg and its projection
  const [L, Pj, L2, Pj2] = atB ? ['AB', 'BD', 'AC', 'DC'] : ['AC', 'DC', 'AB', 'BD']
  const [BD, DC] = atB ? [near1, far1] : [far1, near1]
  return {
    text: `Fie $${T('ABC')}$, $\\angle A = 90^\\circ$, $AD \\perp BC$, $D \\in [BC]$. Dacă $${L} = ${leg}$ cm și $BC = ${BC}$ cm, aflați: a) $${Pj}$; b) $${L2}$; c) $AD$.`,
    solution: lines(
      `a) Din teorema catetei: $${L}^2 = ${Pj} \\cdot BC$, deci $${Pj} = \\frac{${L}^2}{BC} = \\frac{${leg * leg}}{${BC}} = ${near1}$ cm.`,
      `b) $${Pj2} = BC - ${Pj} = ${BC} - ${near1} = ${far1}$ cm. Din teorema catetei: $${L2}^2 = ${Pj2} \\cdot BC = ${far1} \\cdot ${BC} = ${far1 * BC}$, deci $${L2} = ${rootEq(far1 * BC)}$ cm.`,
      `c) Din teorema înălțimii: $AD^2 = BD \\cdot DC = ${BD} \\cdot ${DC} = ${BD * DC}$, deci $AD = ${rootEq(BD * DC)}$ cm.`,
    ),
    verify: () => {
      const m = measure(BD, DC)
      const [given, other] = atB ? [m.AB, m.AC] : [m.AC, m.AB]
      return m.ok && near(given, leg) && near(other, exactValue(exQ(far1 * BC))) && near(m.AD, exactValue(exQ(BD * DC)))
    },
    fig: rightFig('A', 'B', 'C', 'D', BD, DC),
  }
}

/** p. 92, 8.1 ex. 3 c–d: one projection a multiple of the other, with the height or with the hypotenuse */
export function multipleProjection(rng: Rng): Made {
  const intro = `Fie $${T('ABC')}$ dreptunghic în $\\angle A$ și înălțimea $AD \\perp BC$, $D \\in [BC]$.`
  const swap = rng() < 0.5
  const [S, L] = swap ? ['CD', 'BD'] : ['BD', 'CD'] // the short and the long projection
  if (rng() < 0.5) {
    const k = pick(rng, [4, 9, 16]), t = int(rng, 1, 12), r = Math.sqrt(k)
    const AD = r * t
    const [BD, DC] = swap ? [k * t, t] : [t, k * t]
    return {
      text: `${intro} Să se afle $BD$ și $CD$ dacă se cunosc $AD = ${AD}$ cm și $${L}$ este de ${k} ori mai mare decât $${S}$.`,
      solution: lines(
        `Fie $${S} = x$; atunci $${L} = ${k}x$.`,
        `Din teorema înălțimii: $AD^2 = BD \\cdot CD$, deci $${AD * AD} = x \\cdot ${k}x = ${k}x^2$, $x^2 = ${t * t}$ și $x = ${t}$.`,
        `$${S} = ${t}$ cm și $${L} = ${k} \\cdot ${t} = ${k * t}$ cm.`,
      ),
      verify: () => { const m = measure(BD, DC); return m.ok && near(m.AD, AD) && near(DC, swap ? BD / k : k * BD) },
      fig: rightFig('A', 'B', 'C', 'D', BD, DC),
    }
  }
  const k = int(rng, 2, 9), t = int(rng, 1, 8), BC = (k + 1) * t
  const [BD, DC] = swap ? [k * t, t] : [t, k * t]
  return {
    text: `${intro} Să se afle $BD$, $CD$ și $AD$ dacă $BC = ${BC}$ cm și $${L}$ este de ${k} ori mai mare decât $${S}$.`,
    solution: lines(
      `Fie $${S} = x$; atunci $${L} = ${k}x$ și $BC = x + ${k}x = ${k + 1}x = ${BC}$, deci $x = ${t}$.`,
      `$${S} = ${t}$ cm și $${L} = ${k * t}$ cm.`,
      `Din teorema înălțimii: $AD^2 = BD \\cdot CD = ${BD} \\cdot ${DC} = ${BD * DC}$, deci $AD = ${rootEq(BD * DC)}$ cm.`,
    ),
    verify: () => { const m = measure(BD, DC); return m.ok && near(m.C[0], BC) && near(m.AD, exactValue(exQ(BD * DC))) },
    fig: rightFig('A', 'B', 'C', 'D', BD, DC),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

const PERCENT = [20, 25, 30, 40, 50, 60, 70, 75, 80, 90, 120, 125, 150, 160, 175]

/** p. 92, 8.1 ex. 3 f (the projections from BC and a percent) and p. 93, 8.2 ex. 4 f (∠B = 90°, the sides from AC) */
export function percentProjection(rng: Rng): Made {
  let pc: number, a: number, b: number
  do { pc = pick(rng, PERCENT); [a, b] = reduce(pc, 100) } while (a + b > 20)
  if (rng() < 0.5) {
    const t = int(rng, 1, Math.floor(60 / (a + b))), BC = (a + b) * t, BD = a * t, DC = b * t
    return {
      text: `Fie $${T('ABC')}$ dreptunghic în $\\angle A$ și înălțimea $AD \\perp BC$, $D \\in [BC]$. Să se afle $BD$, $CD$ și $AD$ dacă $BC = ${BC}$ cm și $DB$ reprezintă $${pc}\\%$ din $DC$.`,
      solution: lines(
        `$BD = ${pc}\\% \\cdot DC = \\frac{${pc}}{100} \\cdot DC = ${num(a, b)} \\cdot DC$. Fie $DC = ${b}x$; atunci $BD = ${a === 1 ? '' : a}x$.`,
        `$BC = BD + DC = ${a + b}x = ${BC}$, deci $x = ${t}$, $BD = ${BD}$ cm și $DC = ${DC}$ cm.`,
        `Din teorema înălțimii: $AD^2 = BD \\cdot DC = ${BD} \\cdot ${DC} = ${BD * DC}$, deci $AD = ${rootEq(BD * DC)}$ cm.`,
      ),
      verify: () => { const m = measure(BD, DC); return m.ok && near(BD * 100, pc * DC) && near(m.AD, exactValue(exQ(BD * DC))) },
      fig: rightFig('A', 'B', 'C', 'D', BD, DC),
    }
  }
  const t = int(rng, 1, Math.floor(60 / (a + b))), AC = (a + b) * t, AD = a * t, DC = b * t
  return {
    text: `Fie $${T('ABC')}$ dreptunghic, $\\angle B = 90^\\circ$, $BD \\perp AC$, $D \\in [AC]$. Să se afle $AB$, $BC$ și $BD$ dacă $AC = ${AC}$ cm și $AD$ reprezintă $${pc}\\%$ din $DC$.`,
    solution: lines(
      `$AD = \\frac{${pc}}{100} \\cdot DC = ${num(a, b)} \\cdot DC$. Fie $DC = ${b}x$; atunci $AD = ${a === 1 ? '' : a}x$ și $AC = ${a + b}x = ${AC}$, deci $x = ${t}$, $AD = ${AD}$ cm, $DC = ${DC}$ cm.`,
      `Din teorema catetei: $AB^2 = AD \\cdot AC = ${AD} \\cdot ${AC} = ${AD * AC}$, deci $AB = ${rootEq(AD * AC)}$ cm, și $BC^2 = DC \\cdot AC = ${DC} \\cdot ${AC} = ${DC * AC}$, deci $BC = ${rootEq(DC * AC)}$ cm.`,
      `Din teorema înălțimii: $BD^2 = AD \\cdot DC = ${AD} \\cdot ${DC} = ${AD * DC}$, deci $BD = ${rootEq(AD * DC)}$ cm.`,
    ),
    verify: () => {
      const m = measure(AD, DC) // the apex is B, over A(0,0) and C
      return m.ok && near(AD * 100, pc * DC) && near(m.AB, exactValue(exQ(AD * AC))) && near(m.AC, exactValue(exQ(DC * AC))) && near(m.AD, exactValue(exQ(AD * DC)))
    },
    fig: rightFig('B', 'A', 'C', 'D', AD, DC),
  }
}

/** the triangle with the angle of 30° at C (or at B): B(0,0), C(4,0), A over D */
function fig30(atC: boolean, ang: string): Fig {
  const d = atC ? 1 : 3
  return plane({ B: [0, 0], C: [4, 0], D: [d, 0], A: [d, Math.sqrt(3)] }, 210, { s: 'A-B-C-A A-D', ra: ['ADC', 'BAC'], ang: [ang] })
}

/** p. 92, 8.1 ex. 4 b–c: ∠C = 30° and one projection or the short leg: the height */
export function height30(rng: Rng): Made {
  const atC = rng() < 0.5
  // the vertex of 60° (S) and of 30° (L)
  const [S, L] = atC ? ['B', 'C'] : ['C', 'B']
  const SD = `${S === 'B' ? 'BD' : 'DC'}`, LD = `${L === 'B' ? 'BD' : 'DC'}`
  const t = int(rng, 1, 15)
  const how = int(rng, 0, 2)
  const given = [`$${SD} = ${t}$ cm`, `$A${S} = ${2 * t}$ cm`, `$${LD} = ${3 * t}$ cm`][how]
  const sixty = `$\\angle ${S} = 90^\\circ - 30^\\circ = 60^\\circ$, deci în $${T(`A${S}D`)}$ ($\\angle ${S}DA = 90^\\circ$) $\\angle ${S}AD = 30^\\circ$ și $${SD} = \\frac{A${S}}{2}$; în $${T('ABC')}$, cateta $A${S}$ se opune unghiului de $30^\\circ$: $A${S} = \\frac{BC}{2}$. Deci $BC = 2 \\cdot A${S} = 4 \\cdot ${SD}$.`
  const steps = [
    [sixty, `$BC = 4 \\cdot ${t} = ${4 * t}$ cm și $${LD} = BC - ${SD} = ${4 * t} - ${t} = ${3 * t}$ cm.`],
    [sixty, `$${SD} = \\frac{${2 * t}}{2} = ${t}$ cm, $BC = ${4 * t}$ cm și $${LD} = ${4 * t} - ${t} = ${3 * t}$ cm.`],
    [sixty, `Atunci $${LD} = BC - ${SD} = 3 \\cdot ${SD}$, de unde $${SD} = \\frac{${3 * t}}{3} = ${t}$ cm.`],
  ][how]
  return {
    text: `Fie $${T('ABC')}$ dreptunghic în $\\angle A$ și înălțimea $AD \\perp BC$, $D \\in [BC]$. Aflați înălțimea $AD$ dacă se știe $\\angle ${L} = 30^\\circ$ și ${given}.`,
    solution: lines(
      ...steps,
      `Din teorema înălțimii: $AD^2 = BD \\cdot DC = ${atC ? t : 3 * t} \\cdot ${atC ? 3 * t : t} =${3 * t * t}$, deci $AD = ${rootEq(3 * t * t)}$ cm.`,
    ),
    verify: () => {
      // A on the circle of diameter BC = 4t with the angle of 30° at the vertex L
      const BC = 4 * t, A: Pt = [BC * Math.cos(Math.PI / 6) ** 2, BC * Math.cos(Math.PI / 6) * Math.sin(Math.PI / 6)]
      const DL = A[0], DS = BC - A[0] // from L at the origin
      return near(DS, t) && near(DL, 3 * t) && near(dist(A, [BC, 0]), 2 * t) && near(A[1], t * Math.sqrt(3))
    },
    fig: fig30(atC, atC ? 'ACB' : 'ABC'),
  }
}

/** three small Pythagorean triples, [BD, AD, AB] up to order of the legs */
const TRIPLES: [number, number, number][] = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 6, 10], [6, 8, 10], [15, 8, 17], [8, 15, 17]]

/** p. 92, 8.1 ex. 5 (the area from the projections, ∠B = 90°) and p. 93, 8.2 ex. 5 (the area from the height and a leg) */
export function areaFromProjections(rng: Rng): Made {
  if (rng() < 0.5) {
    let AD: number, DC: number
    do [AD, DC] = [int(rng, 2, 80), int(rng, 2, 80)]; while (AD === DC || Math.max(AD, DC) > 6 * Math.min(AD, DC) || rootParts(AD * DC)[1] > 30 || (rng() < 0.6 && !isSq(AD * DC)))
    const AC = AD + DC, [k, m] = rootParts(AD * DC)
    const area = surd(AC * k, 2, m)
    return {
      text: `Să se afle aria $${T('ABC')}$ cu $\\angle B = 90^\\circ$, $BD \\perp AC$, $D \\in [AC]$, $AD = ${AD}$ cm și $DC = ${DC}$ cm.`,
      solution: lines(
        `Din teorema înălțimii: $BD^2 = AD \\cdot DC = ${AD} \\cdot ${DC} = ${AD * DC}$, deci $BD = ${rootEq(AD * DC)}$ cm.`,
        `$AC = AD + DC = ${AC}$ cm, iar $${AT('ABC')} = \\frac{AC \\cdot BD}{2} = \\frac{${AC} \\cdot ${surd(k, 1, m)}}{2} = ${area}${cm2}$.`,
      ),
      verify: () => { const b = measure(AD, DC); return b.ok && near(b.AB * b.AC / 2, (AC * k * Math.sqrt(m)) / 2) },
      fig: rightFig('B', 'A', 'C', 'D', AD, DC),
    }
  }
  let BD: number, AD: number, AB: number, BC: number, j: number
  do {
    const [p, q, r] = pick(rng, TRIPLES)
    j = int(rng, 1, 6)
    ;[BD, AD, AB] = [p * j, q * j, r * j]
    BC = (AB * AB) / BD
  } while (!nice(BC) || BC > 100 || !nice((BC * AD) / 2))
  const DC = BC - BD
  return {
    text: `Să se afle aria $${T('ABC')}$ cu $\\angle A = 90^\\circ$, $AD \\perp BC$, $D \\in [BC]$, $AD = ${AD}$ cm și $AB = ${AB}$ cm.`,
    solution: lines(
      `Din teorema catetei, $AB^2 = BD \\cdot BC$, iar din teorema înălțimii, $AD^2 = BD \\cdot DC$. Scăzând: $AB^2 - AD^2 = BD \\cdot (BC - DC) = BD^2$ (teorema lui Pitagora în $${T('ABD')}$).`,
      `$BD^2 = ${AB * AB} - ${AD * AD} = ${BD * BD}$, deci $BD = ${BD}$ cm.`,
      `$BC = \\frac{AB^2}{BD} = \\frac{${AB * AB}}{${BD}} = ${fmt(BC)}$ cm, iar $${AT('ABC')} = \\frac{BC \\cdot AD}{2} = \\frac{${fmt(BC)} \\cdot ${AD}}{2} = ${fmt((BC * AD) / 2)}${cm2}$.`,
    ),
    verify: () => { const m = measure(BD, DC); return m.ok && near(m.AB, AB) && near(m.AD, AD) && near(m.AB * m.AC / 2, (BC * AD) / 2) },
    fig: rightFig('A', 'B', 'C', 'D', BD, DC),
  }
}

/** p. 93, 8.2 ex. 3: ∠BAD = 30° and a projection: the perimeter */
export function angle30Perimeter(rng: Rng): Made {
  const atB = rng() < 0.5 // ∠BAD = 30° (so ∠C = 30°), or ∠CAD = 30°
  const [S, L] = atB ? ['B', 'C'] : ['C', 'B']
  const SD = S === 'B' ? 'BD' : 'DC', LD = L === 'B' ? 'BD' : 'DC'
  const t = int(rng, 1, 12)
  const long = rng() < 0.4
  const per = sum(exact(6 * t, 1), exact(2 * t, 1, 3))
  return {
    text: `Fie $${T('ABC')}$, $\\angle A = 90^\\circ$, $AD \\perp BC$, $D \\in [BC]$, $\\angle ${S}AD = 30^\\circ$ și $${long ? LD : SD} = ${long ? 3 * t : t}$ cm. Să se afle $${P('ABC')}$.`,
    solution: lines(
      `În $${T(`A${S}D`)}$ ($\\angle ${S}DA = 90^\\circ$), cateta $${SD}$ se opune unghiului de $30^\\circ$: $A${S} = 2 \\cdot ${SD}$; $\\angle ${S} = 60^\\circ$, deci $\\angle ${L} = 30^\\circ$.`,
      long
        ? `În $${T('ABC')}$, $A${S} = \\frac{BC}{2}$, deci $BC = 4 \\cdot ${SD}$ și $${LD} = 3 \\cdot ${SD}$: $${SD} = \\frac{${3 * t}}{3} = ${t}$ cm.`
        : '',
      `$A${S} = 2 \\cdot ${t} = ${2 * t}$ cm. Din teorema catetei: $A${S}^2 = ${SD} \\cdot BC$, deci $BC = \\frac{${4 * t * t}}{${t}} = ${4 * t}$ cm${long ? '' : ` și $${LD} = ${4 * t} - ${t} = ${3 * t}$ cm`}.`,
      `Din teorema catetei: $A${L}^2 = ${LD} \\cdot BC = ${3 * t} \\cdot ${4 * t} = ${12 * t * t}$, deci $A${L} = ${rootEq(12 * t * t)}$ cm.`,
      `$${P('ABC')} = A${S} + BC + A${L} = ${2 * t} + ${4 * t} + ${surd(2 * t, 1, 3)} = ${per}$ cm.`,
    ),
    verify: () => {
      const m = measure(atB ? t : 3 * t, atB ? 3 * t : t)
      const [aS] = atB ? [m.AB] : [m.AC]
      return m.ok && near(aS, 2 * t) && near(m.AB + m.AC + 4 * t, 6 * t + 2 * t * Math.sqrt(3)) && near(Math.asin((atB ? t : 3 * t) / m.AB), Math.PI / 6 * (atB ? 1 : 2))
    },
    fig: fig30(atB, atB ? 'BAD' : 'CAD'),
  }
}

/** pairs AD, DC (∠B = 90°) with at least one whole leg */
let perimPairs: [number, number][] | undefined
const perimeterPairs = () => perimPairs ??= (() => {
  const out: [number, number][] = []
  for (let p = 2; p <= 30; p++) for (let q = 2; q <= 30; q++) {
    if (p === q || Math.max(p, q) > 6 * Math.min(p, q)) continue
    const [a, b] = [p * (p + q), q * (p + q)]
    if ((isSq(a) || isSq(b)) && rootParts(a)[1] <= 30 && rootParts(b)[1] <= 30) out.push([p, q])
  }
  return out
})()

/** p. 93, 8.2 ex. 4 a and d: ∠B = 90°, BD ⊥ AC; the perimeter from AD and DC, or from BD and AD */
export function rightAtBPerimeter(rng: Rng): Made {
  const intro = `Fie $${T('ABC')}$ dreptunghic, $\\angle B = 90^\\circ$, $BD \\perp AC$, $D \\in [AC]$. Să se afle perimetrul $${T('ABC')}$ dacă`
  let AD: number, DC: number, first: string
  if (rng() < 0.5) {
    ;[AD, DC] = pick(rng, perimeterPairs())
    first = `$AC = AD + DC = ${AD} + ${DC} = ${AD + DC}$ cm.`
    const AC = AD + DC
    const per = sum(exact(AC, 1), exQ(AD * AC), exQ(DC * AC))
    return {
      text: `${intro} se cunosc $AD = ${AD}$ cm și $DC = ${DC}$ cm.`,
      solution: lines(
        first,
        `Din teorema catetei: $AB^2 = AD \\cdot AC = ${AD} \\cdot ${AC} = ${AD * AC}$, deci $AB = ${rootEq(AD * AC)}$ cm; $BC^2 = DC \\cdot AC = ${DC} \\cdot ${AC} = ${DC * AC}$, deci $BC = ${rootEq(DC * AC)}$ cm.`,
        `$${P('ABC')} = AB + BC + AC = ${per}$ cm.`,
      ),
      verify: () => { const m = measure(AD, DC); return m.ok && near(m.AB + m.AC + AC, exactValue(addExact(addExact(exact(AC, 1), exQ(AD * AC)), exQ(DC * AC)))) },
      fig: rightFig('B', 'A', 'C', 'D', AD, DC),
    }
  }
  let s: number, u: number, v: number
  do [s, u, v] = [int(rng, 1, 5), int(rng, 1, 5), int(rng, 1, 5)]; while (u === v || gcd(u, v) !== 1 || s * (u * u + v * v) > 60 || Math.max(u, v) > 3 * Math.min(u, v))
  const BD = s * u * v
  ;[AD, DC] = [s * u * u, s * v * v]
  const AC = AD + DC
  const per = sum(exact(AC, 1), exQ(AD * AC), exQ(DC * AC))
  return {
    text: `${intro} se știe $BD = ${BD}$ cm și $AD = ${AD}$ cm.`,
    solution: lines(
      `Din teorema înălțimii: $BD^2 = AD \\cdot DC$, deci $DC = \\frac{${BD * BD}}{${AD}} = ${DC}$ cm și $AC = ${AD} + ${DC} = ${AC}$ cm.`,
      `Din teorema catetei: $AB^2 = AD \\cdot AC = ${AD} \\cdot ${AC} = ${AD * AC}$, deci $AB = ${rootEq(AD * AC)}$ cm; $BC^2 = DC \\cdot AC = ${DC} \\cdot ${AC} = ${DC * AC}$, deci $BC = ${rootEq(DC * AC)}$ cm.`,
      `$${P('ABC')} = AB + BC + AC = ${per}$ cm.`,
    ),
    verify: () => { const m = measure(AD, DC); return m.ok && near(m.AD, BD) && near(m.AB + m.AC + AC, exactValue(addExact(addExact(exact(AC, 1), exQ(AD * AC)), exQ(DC * AC)))) },
    fig: rightFig('B', 'A', 'C', 'D', AD, DC),
  }
}

/** p. 93, 8.2 ex. 4 c and e: ∠B = 90°, BD ⊥ AC; BC and BD from AB and AD, or AC and AB from BC and DC = n·AD */
export function rightAtBSides(rng: Rng): Made {
  const intro = `Fie $${T('ABC')}$ dreptunghic, $\\angle B = 90^\\circ$, $BD \\perp AC$, $D \\in [AC]$. Să se afle`
  if (rng() < 0.5) {
    let s: number, u: number, w: number
    do [s, u, w] = [int(rng, 1, 4), int(rng, 1, 5), int(rng, 2, 7)]; while (u >= w || s * w * w > 80 || u * u * 9 < w * w - u * u)
    const AB = s * u * w, AD = s * u * u, AC = s * w * w, DC = AC - AD
    return {
      text: `${intro} $BC$ și $BD$ dacă se cunosc $AB = ${AB}$ cm și $AD = ${AD}$ cm.`,
      solution: lines(
        `Din teorema catetei: $AB^2 = AD \\cdot AC$, deci $AC = \\frac{${AB * AB}}{${AD}} = ${AC}$ cm și $DC = ${AC} - ${AD} = ${DC}$ cm.`,
        `Din teorema catetei: $BC^2 = DC \\cdot AC = ${DC} \\cdot ${AC} = ${DC * AC}$, deci $BC = ${rootEq(DC * AC)}$ cm.`,
        `Din teorema înălțimii: $BD^2 = AD \\cdot DC = ${AD} \\cdot ${DC} = ${AD * DC}$, deci $BD = ${rootEq(AD * DC)}$ cm.`,
      ),
      verify: () => { const m = measure(AD, DC); return m.ok && near(m.AB, AB) && near(m.AC, exactValue(exQ(DC * AC))) && near(m.AD, exactValue(exQ(AD * DC))) },
      fig: rightFig('B', 'A', 'C', 'D', AD, DC),
    }
  }
  const n = int(rng, 2, 5), a = int(rng, 2, 12)
  const [k, m] = rootParts(n * (n + 1))
  const BC = surd(a * k, 1, m), AD = a, DC = n * a, AC = (n + 1) * a
  return {
    text: `${intro} $AC$ și $AB$ dacă se cunosc $BC = ${BC}$ cm și $DC$ este de ${n} ori mai mare decât $AD$.`,
    solution: lines(
      `Fie $AD = x$; atunci $DC = ${n}x$ și $AC = ${n + 1}x$.`,
      `Din teorema catetei: $BC^2 = DC \\cdot AC = ${n}x \\cdot ${n + 1}x = ${n * (n + 1)}x^2$. Cum $BC^2 = ${a * a * n * (n + 1)}$, $x^2 = ${a * a}$ și $x = ${a}$.`,
      `$AD = ${AD}$ cm, $AC = ${AC}$ cm, iar $AB^2 = AD \\cdot AC = ${AD} \\cdot ${AC} = ${AD * AC}$, deci $AB = ${rootEq(AD * AC)}$ cm.`,
    ),
    verify: () => { const g = measure(AD, DC); return g.ok && near(g.AC, a * k * Math.sqrt(m)) && near(g.AB, exactValue(exQ(AD * AC))) },
    fig: rightFig('B', 'A', 'C', 'D', AD, DC),
  }
}

/** p. 92, 8.1 ex. 9 (right trapezoid, AC ⊥ AD: the area) and ex. 11 (the diagonals perpendicular: the height) */
export function rightTrapezoidArea(rng: Rng): Made {
  let s: number, u: number, v: number
  do [s, u, v] = [int(rng, 1, 4), int(rng, 1, 5), int(rng, 1, 5)]; while (u === v || gcd(u, v) !== 1 || s * (u * u + v * v) > 60 || Math.max(u, v) > 3 * Math.min(u, v))
  const way = int(rng, 0, 2)
  if (way === 2) {
    if (u > v) [u, v] = [v, u]
    const AB = s * u * u, CD = s * v * v, AD = s * u * v
    const D: Pt = [0, 0], C: Pt = [CD, 0], A: Pt = [0, AD], B: Pt = [AB, AD]
    return {
      text: `Fie $ABCD$ un trapez dreptunghic cu diagonalele perpendiculare, $\\angle A = \\angle D = 90^\\circ$, $AB = ${AB}$ cm și $CD = ${CD}$ cm. Calculați lungimea lui $[AD]$.`,
      solution: lines(
        'Prin $B$ ducem paralela la $AC$, care taie dreapta $DC$ în $E$: $ABEC$ este paralelogram, deci $CE = AB$, iar $BE \\perp BD$ (pentru că $AC \\perp BD$).',
        'Fie $BF \\perp DC$, $F \\in [DC]$: $ABFD$ este dreptunghi, deci $DF = AB$, $BF = AD$ și $FE = DE - DF = DC + CE - AB = DC$.',
        `În $${T('DBE')}$ ($\\angle DBE = 90^\\circ$), din teorema înălțimii: $BF^2 = DF \\cdot FE$, adică $AD^2 = AB \\cdot DC = ${AB} \\cdot ${CD} = ${AB * CD}$, deci $AD = ${AD}$ cm.`,
      ),
      verify: () => right(A, meet(A, C, B, D), B) && near(dist(A, D), AD),
      fig: plane({ A, B, C, D }, 200, { s: 'A-B-C-D-A A-C B-D', ra: ['BAD', 'ADC'] }),
    }
  }
  const AB = s * u * u, BC = s * u * v, ED = s * v * v, CD = AB + ED
  const area = num((AB + CD) * BC, 2)
  const C: Pt = [0, 0], D: Pt = [CD, 0], B: Pt = [0, BC], A: Pt = [AB, BC], E: Pt = [AB, 0]
  const given = way === 0 ? `$AB = ${AB}$ cm, $BC = ${BC}$ cm` : `$AB = ${AB}$ cm, $CD = ${CD}$ cm`
  return {
    text: `Să se afle aria trapezului dreptunghic $ABCD$, $AB \\parallel CD$, $\\angle B = \\angle C = 90^\\circ$ și $AC \\perp AD$, dacă ${given}.`,
    solution: lines(
      `Ducem $AE \\perp CD$, $E \\in [CD]$: $ABCE$ este dreptunghi, deci $CE = AB = ${AB}$ cm și $AE = BC$.`,
      way === 0
        ? `În $${T('ACD')}$ ($\\angle CAD = 90^\\circ$), din teorema înălțimii: $AE^2 = CE \\cdot ED$, deci $ED = \\frac{${BC * BC}}{${AB}} = ${ED}$ cm și $CD = ${AB} + ${ED} = ${CD}$ cm.`
        : `$ED = CD - CE = ${CD} - ${AB} = ${ED}$ cm. În $${T('ACD')}$ ($\\angle CAD = 90^\\circ$), din teorema înălțimii: $AE^2 = CE \\cdot ED = ${AB} \\cdot ${ED} = ${AB * ED}$, deci $AE = BC = ${BC}$ cm.`,
      `$\\mathcal{A}_{ABCD} = \\frac{(AB + CD) \\cdot BC}{2} = \\frac{(${AB} + ${CD}) \\cdot ${BC}}{2} = ${area}${cm2}$.`,
    ),
    verify: () => right(C, A, D) && near(((dist(A, B) + dist(C, D)) * dist(B, C)) / 2, ((AB + CD) * BC) / 2),
    fig: plane({ A, B, C, D, E }, 210, { s: 'A-B-C-D-A A-C', d: 'A-E', ra: ['CAD', 'ABC', 'BCD'] }),
  }
}

/** p. 93, 8.2 ex. 14: the parallelogram with AC ⊥ BC: the projection of AD on DC, the height, the area */
export function parallelogramProjection(rng: Rng): Made {
  let a: number, c: number
  do [a, c] = [int(rng, 2, 15), int(rng, 3, 20)]; while (a >= c || !nice((a * a) / c) || a * 4 < c || isSq(c * c - a * a) && rng() < 0.5)
  const DM = (a * a) / c, MC = c - DM, h2 = [a * a * (c * c - a * a), c * c] as const
  const [k, m] = rootParts(c * c - a * a)
  const D: Pt = [0, 0], C: Pt = [c, 0], A: Pt = [DM, Math.sqrt(DM * MC)], B: Pt = [DM + c, A[1]], M: Pt = [DM, 0]
  return {
    text: `În paralelogramul $ABCD$ se cunosc $AD = ${a}$ cm, $CD = ${c}$ cm și $AC \\perp BC$. Calculați: a) lungimea proiecției lui $AD$ pe $DC$; b) lungimea înălțimii $AM \\perp DC$, $M \\in [DC]$; c) aria lui $ABCD$.`,
    solution: lines(
      `$AD \\parallel BC$ și $AC \\perp BC$, deci $AC \\perp AD$: $${T('DAC')}$ este dreptunghic în $A$, cu înălțimea $AM$.`,
      `a) Proiecția lui $AD$ pe $DC$ este $DM$. Din teorema catetei: $AD^2 = DM \\cdot DC$, deci $DM = \\frac{${a * a}}{${c}} = ${num(a * a, c)}$ cm.`,
      `b) $MC = ${c} - ${num(a * a, c)} = ${num(c * c - a * a, c)}$ cm. Din teorema înălțimii: $AM^2 = DM \\cdot MC = ${num(a * a, c)} \\cdot ${num(c * c - a * a, c)} = ${num(h2[0], h2[1])}$, deci $AM = ${rq(h2[0], h2[1])}$ cm.`,
      `c) $\\mathcal{A}_{ABCD} = DC \\cdot AM = ${c} \\cdot ${rq(h2[0], h2[1])} = ${surd(a * k, 1, m)}${cm2}$.`,
    ),
    verify: () => right(A, C, B) && near(dist(D, M), DM) && near(A[1], exactValue(exQ(h2[0], h2[1]))) && near(c * A[1], a * k * Math.sqrt(m)),
    fig: plane({ A, B, C, D, M }, 220, { s: 'A-B-C-D-A A-C A-M', ra: ['AMC', 'ACB'] }),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 92, 8.1 ex. 7: the isosceles triangle, AD ⊥ BC, DE ⊥ AC: the height BF (and the area) */
export function isoscelesHeights(rng: Rng): Made {
  let s: number, u: number, v: number
  do [s, u, v] = [int(rng, 1, 4), int(rng, 2, 5), int(rng, 1, 4)]; while (u <= v || gcd(u, v) !== 1 || s * (u * u + v * v) > 80 || u > 2 * v)
  const AE = s * u * u, EC = s * v * v, AC = AE + EC, DE = s * u * v
  const n = u * u + v * v
  const D: Pt = [0, 0], A: Pt = [0, s * u * Math.sqrt(n)], C: Pt = [s * v * Math.sqrt(n), 0], B: Pt = [-C[0], 0]
  const E = foot(D, A, C), F = foot(B, A, C)
  const withAC = rng() < 0.5, area = rng() < 0.5
  return {
    text: `În $${T('ABC')}$ isoscel, $[AB] \\equiv [AC]$, se știe că $AD \\perp BC$, $D \\in [BC]$, $DE \\perp AC$, $E \\in [AC]$. Dacă $AE = ${AE}$ cm și ${withAC ? `$AC = ${AC}$` : `$EC = ${EC}$`} cm, aflați înălțimea $BF$, $F \\in [AC]$${area ? ', și aria triunghiului $ABC$' : ' a triunghiului $ABC$'}.`,
    solution: lines(
      withAC ? `$EC = AC - AE = ${AC} - ${AE} = ${EC}$ cm.` : `$AC = AE + EC = ${AC}$ cm.`,
      `În $${T('ADC')}$ ($\\angle ADC = 90^\\circ$), din teorema înălțimii: $DE^2 = AE \\cdot EC = ${AE} \\cdot ${EC} = ${DE * DE}$, deci $DE = ${DE}$ cm.`,
      `$${T('ABC')}$ este isoscel, deci înălțimea $AD$ este și mediană: $D$ este mijlocul lui $[BC]$. $DE \\perp AC$ și $BF \\perp AC$, deci $DE \\parallel BF$, iar $DE$ este linie mijlocie în $${T('BCF')}$: $BF = 2 \\cdot DE = ${2 * DE}$ cm.`,
      area ? `$${AT('ABC')} = \\frac{AC \\cdot BF}{2} = \\frac{${AC} \\cdot ${2 * DE}}{2} = ${AC * DE}${cm2}$.` : '',
    ),
    verify: () => near(dist(A, E), AE) && near(dist(E, C), EC) && near(dist(B, F), 2 * DE) && near(dist(A, B), dist(A, C)),
    fig: plane({ A, B, C, D, E, F }, 170, { s: 'A-B-C-A A-D D-E B-F', ra: ['ADC', 'DEC', 'BFC'] }),
  }
}

/** pairs AE, EC with DC = √(EC·AC) whole */
let footPairs: [number, number][] | undefined
const doubleFootPairs = () => footPairs ??= (() => {
  const out: [number, number][] = []
  for (let p = 2; p <= 30; p++) for (let q = 2; q <= 30; q++) {
    if (p !== q && Math.max(p, q) <= 6 * Math.min(p, q) && isSq(q * (p + q)) && rootParts(p * (p + q))[1] <= 30) out.push([p, q])
  }
  return out
})()

/** p. 93, 8.2 ex. 6: AD ⊥ BC, DE ⊥ AC: AD and DC, then the isosceles triangle (or the area) from BD */
export function doubleFoot(rng: Rng): Made {
  const [AE, EC] = pick(rng, doubleFootPairs())
  const AC = AE + EC, DC = Math.sqrt(EC * AC)
  const iso = rng() < 0.5
  let BD = AC - DC
  if (!iso) do BD = int(rng, 2, 30); while (BD === AC - DC || BD > 4 * DC || 4 * BD < DC)
  const BC = BD + DC
  const [k, m] = rootParts(AE * AC)
  const D: Pt = [0, 0], A: Pt = [0, k * Math.sqrt(m)], C: Pt = [DC, 0], B: Pt = [-BD, 0], E = foot(D, A, C)
  return {
    text: `În $${T('ABC')}$ se cunosc $AD \\perp BC$, $D \\in [BC]$, $DE \\perp AC$, $E \\in [AC]$. Dacă $AE = ${AE}$ cm și $EC = ${EC}$ cm, aflați înălțimea $AD$ și lungimea lui $DC$, iar dacă $BD = ${BD}$ cm, ${iso ? `arătați că $${T('ABC')}$ este isoscel` : `aflați aria $${T('ABC')}$`}.`,
    solution: lines(
      `$AC = AE + EC = ${AE} + ${EC} = ${AC}$ cm. $${T('ADC')}$ este dreptunghic în $D$, cu înălțimea $DE$.`,
      `Din teorema catetei: $AD^2 = AE \\cdot AC = ${AE} \\cdot ${AC} = ${AE * AC}$, deci $AD = ${rootEq(AE * AC)}$ cm, și $DC^2 = EC \\cdot AC = ${EC} \\cdot ${AC} = ${EC * AC}$, deci $DC = ${DC}$ cm.`,
      iso
        ? `$BC = BD + DC = ${BD} + ${DC} = ${BC}$ cm $= AC$, deci $[AC] \\equiv [BC]$ și $${T('ABC')}$ este isoscel.`
        : `$BC = BD + DC = ${BD} + ${DC} = ${BC}$ cm, iar $${AT('ABC')} = \\frac{BC \\cdot AD}{2} = \\frac{${BC} \\cdot ${surd(k, 1, m)}}{2} = ${surd(BC * k, 2, m)}${cm2}$.`,
    ),
    verify: () => right(A, D, C) && near(dist(A, E), AE) && near(dist(E, C), EC) && (iso ? near(dist(B, C), dist(A, C)) : !near(dist(B, C), dist(A, C))),
    fig: plane({ A, B, C, D, E }, 200, { s: 'A-B-C-A A-D D-E', ra: ['ADC', 'DEC'] }),
  }
}

/** p. 93, 8.2 ex. 9: ∠B = 90°, BD ⊥ AC, DE ⊥ BC, DF ∥ BC: the perimeter (or the area) from DF and DE */
export function rightAtBParallel(rng: Rng): Made {
  const [x, y] = pick(rng, [[1, 2], [2, 1], [2, 3], [3, 2]] as [number, number][])
  const half = int(rng, 1, 8) // t = half / 2
  const t = half / 2, n = x * x + y * y
  const DF = x * x * y * t, DE = x * y * y * t
  const EC = y ** 3 * t, AF = x ** 3 * t, BC = y * t * n, AB = x * t * n
  const [k, m] = rootParts(n)
  const per = sum(exact(half * n * (x + y), 2), exact(half * n * k, 2, m))
  const B: Pt = [0, 0], C: Pt = [BC, 0], A: Pt = [0, AB], D = foot(B, A, C), E: Pt = [D[0], 0], F: Pt = [0, D[1]]
  const area = rng() < 0.4
  return {
    text: `În $${T('ABC')}$ dreptunghic în $\\angle B$ se duc $BD \\perp AC$, $D \\in [AC]$, $DE \\perp BC$, $E \\in [BC]$, $DF \\parallel BC$, $F \\in [AB]$. Dacă $DF = ${fmt(DF)}$ cm și $DE = ${fmt(DE)}$ cm, calculați ${area ? `aria $${T('ABC')}$` : `perimetrul $${T('ABC')}$`}.`,
    solution: lines(
      `$DF \\parallel BC$ și $BC \\perp AB$, deci $DF \\perp AB$: $BEDF$ are trei unghiuri drepte, este dreptunghi, deci $BE = DF = ${fmt(DF)}$ cm și $BF = DE = ${fmt(DE)}$ cm.`,
      `În $${T('BDC')}$ ($\\angle BDC = 90^\\circ$), din teorema înălțimii: $DE^2 = BE \\cdot EC$, deci $EC = \\frac{${fmt(DE * DE)}}{${fmt(DF)}} = ${fmt(EC)}$ cm și $BC = ${fmt(DF)} + ${fmt(EC)} = ${fmt(BC)}$ cm.`,
      `În $${T('ADB')}$ ($\\angle ADB = 90^\\circ$), din teorema înălțimii: $DF^2 = AF \\cdot FB$, deci $AF = \\frac{${fmt(DF * DF)}}{${fmt(DE)}} = ${fmt(AF)}$ cm și $AB = ${fmt(AF)} + ${fmt(DE)} = ${fmt(AB)}$ cm.`,
      area
        ? `$${AT('ABC')} = \\frac{AB \\cdot BC}{2} = \\frac{${fmt(AB)} \\cdot ${fmt(BC)}}{2} = ${fmt((AB * BC) / 2)}${cm2}$.`
        : `Din teorema lui Pitagora: $AC^2 = AB^2 + BC^2 = ${fmt(AB * AB)} + ${fmt(BC * BC)} = ${fmt(AB * AB + BC * BC)}$, deci $AC = ${rq(half * half * n * n * n, 4)}$ cm, iar $${P('ABC')} = ${fmt(AB)} + ${fmt(BC)} + ${rq(half * half * n * n * n, 4)} = ${per}$ cm.`,
    ),
    verify: () => near(dist(D, F), DF) && near(dist(D, E), DE) && right(B, D, C) && (area ? true : near(AB + BC + dist(A, C), exactValue(addExact(exact(half * n * (x + y), 2), exact(half * n * k, 2, m))))),
    fig: plane({ A, B, C, D, E, F }, AB > BC ? 130 : 220, { s: 'A-B-C-A B-D D-E D-F', ra: ['BDC', 'DEC', 'ABC'] }),
  }
}

/** p. 93, 8.2 ex. 7–8 and p. 92, 8.1 ex. 6: the right trapezoid with BD ⊥ BC */
export function trapezoidPerpDiagonal(rng: Rng): Made {
  const intro = 'În trapezul dreptunghic $ABCD$, $AB \\parallel DC$, $\\angle A = \\angle D = 90^\\circ$'
  const way = int(rng, 0, 2)
  const draw = (AB: number, DC: number, AD: number) => {
    const D: Pt = [0, 0], C: Pt = [DC, 0], A: Pt = [0, AD], B: Pt = [AB, AD], E: Pt = [AB, 0]
    return { D, C, A, B, E, fig: plane({ A, B, C, D, E }, 220, { s: 'A-B-C-D-A B-D', d: 'B-E', ra: ['DBC', 'DAB', 'ADC'] }) }
  }
  if (way === 2) {
    const a = int(rng, 1, 15)
    const g = draw(a, 4 * a, a * Math.sqrt(3))
    const per = sum(exact(5 * a, 1), exact(3 * a, 1, 3))
    return {
      text: `${intro} și $\\angle C = 30^\\circ$, se știe că $AB = ${a}$ cm și $BD \\perp BC$. Să se afle diagonala $DB$ și perimetrul trapezului $ABCD$.`,
      solution: lines(
        `În $${T('DBC')}$ ($\\angle DBC = 90^\\circ$, $\\angle C = 30^\\circ$): $\\angle BDC = 60^\\circ$ și $BD = \\frac{DC}{2}$.`,
        `$AB \\parallel DC$, deci $\\angle ABD = \\angle BDC = 60^\\circ$ și, în $${T('ABD')}$ ($\\angle A = 90^\\circ$), $\\angle ADB = 30^\\circ$: $AB = \\frac{BD}{2}$, deci $BD = 2 \\cdot ${a} = ${2 * a}$ cm și $DC = 2 \\cdot BD = ${4 * a}$ cm.`,
        `Ducem $BE \\perp DC$, $E \\in [DC]$: $ABED$ este dreptunghi, $DE = AB = ${a}$ cm, $EC = ${3 * a}$ cm. Din teorema înălțimii în $${T('DBC')}$: $BE^2 = DE \\cdot EC = ${3 * a * a}$, deci $AD = BE = ${rootEq(3 * a * a)}$ cm.`,
        `Din teorema catetei: $BC^2 = EC \\cdot DC = ${3 * a} \\cdot ${4 * a} = ${12 * a * a}$, deci $BC = ${rootEq(12 * a * a)}$ cm.`,
        `$\\mathcal{P}_{ABCD} = ${a} + ${4 * a} + ${surd(a, 1, 3)} + ${surd(2 * a, 1, 3)} = ${per}$ cm.`,
      ),
      verify: () => right(g.D, g.B, g.C) && near(dist(g.B, g.D), 2 * a) && near(Math.atan2(g.B[1], g.C[0] - g.B[0]), Math.PI / 6) && near(dist(g.A, g.B) + dist(g.B, g.C) + dist(g.C, g.D) + dist(g.D, g.A), 5 * a + 3 * a * Math.sqrt(3)),
      fig: g.fig,
    }
  }
  let s: number, u: number, v: number
  do [s, u, v] = [int(rng, 1, 7), int(rng, 1, 4), int(rng, 1, 4)]; while (u === v || gcd(u, v) !== 1 || s * u * v > 60 || s * (u * u + v * v) > 100 || (way === 1 && (s * (2 * u * u + v * v)) % 2 !== 0))
  const AB = s * u * u, AD = s * u * v, EC = s * v * v, DC = AB + EC, n = u * u + v * v
  const g = draw(AB, DC, AD)
  const first = `Ducem $BE \\perp DC$, $E \\in [DC]$: $ABED$ este dreptunghi, deci $DE = AB = ${AB}$ cm și $BE = AD$.`
  if (way === 1) {
    const L = (AB + DC) / 2
    return {
      text: `${intro} se știe că $DB \\perp BC$ și $AB = ${AB}$ cm. Dacă linia mijlocie a trapezului este de ${L} cm, să se afle înălțimea trapezului.`,
      solution: lines(
        `Linia mijlocie este $\\frac{AB + DC}{2} = ${L}$, deci $DC = 2 \\cdot ${L} - ${AB} = ${DC}$ cm.`,
        first,
        `$EC = DC - DE = ${DC} - ${AB} = ${EC}$ cm. În $${T('DBC')}$ ($\\angle DBC = 90^\\circ$), din teorema înălțimii: $BE^2 = DE \\cdot EC = ${AB} \\cdot ${EC} = ${AB * EC}$, deci înălțimea este $BE = ${AD}$ cm.`,
      ),
      verify: () => right(g.D, g.B, g.C) && near((dist(g.A, g.B) + dist(g.D, g.C)) / 2, L) && near(dist(g.A, g.D), AD),
      fig: g.fig,
    }
  }
  const per = sum(exact(AB + DC + AD, 1), exQ(EC * DC))
  return {
    text: `${intro} se știe că $BD \\perp BC$, $AB = ${AB}$ cm și $AD = ${AD}$ cm. Să se afle perimetrul trapezului $ABCD$ și diagonala $BD$.`,
    solution: lines(
      first,
      `În $${T('DBC')}$ ($\\angle DBC = 90^\\circ$), din teorema înălțimii: $BE^2 = DE \\cdot EC$, deci $EC = \\frac{${AD * AD}}{${AB}} = ${EC}$ cm și $DC = ${AB} + ${EC} = ${DC}$ cm.`,
      `Din teorema catetei: $BC^2 = EC \\cdot DC = ${EC} \\cdot ${DC} = ${EC * DC}$, deci $BC = ${rootEq(EC * DC)}$ cm, și $BD^2 = DE \\cdot DC = ${AB} \\cdot ${DC} = ${AB * DC}$, deci $BD = ${rootEq(AB * DC)}$ cm.`,
      `$\\mathcal{P}_{ABCD} = AB + BC + CD + DA = ${AB} + ${rq(EC * DC)} + ${DC} + ${AD} = ${per}$ cm.`,
    ),
    verify: () => right(g.D, g.B, g.C) && near(dist(g.B, g.D), exactValue(exQ(AB * DC))) && near(dist(g.A, g.B) + dist(g.B, g.C) + dist(g.C, g.D) + dist(g.D, g.A), exactValue(addExact(exact(AB + DC + AD, 1), exQ(EC * DC)))) && n > 1,
    fig: g.fig,
  }
}

/** rotate the points about the origin by `a` radians, then flip them upside down when `flip` */
const turn = (pts: Record<string, Pt>, a: number, flip: boolean): Record<string, Pt> =>
  Object.fromEntries(Object.entries(pts).map(([k, [x, y]]) => {
    const [X, Y] = [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]
    return [k, [X, flip ? -Y : Y] as Pt]
  }))

/** p. 93, 8.2 ex. 10–11 and p. 92, 8.1 ex. 8: perpendiculars on the diagonal of a rectangle */
export function rectanglePerp(rng: Rng): Made {
  const way = int(rng, 0, 2)
  if (way === 0) {
    const k = int(rng, 1, 10)
    const [p, q, r] = [3, 4, 5]
    const AD = p * k, AB = q * k, BD = r * k
    const OB = num(q * q * k, r), OD = num(p * p * k, r), OA = num(p * q * k, r)
    const A: Pt = [0, AD], B: Pt = [AB, AD], C: Pt = [AB, 0], D: Pt = [0, 0]
    const O = foot(A, B, D), E = meet(A, O, D, C), F = meet(A, O, B, C)
    return {
      text: `În dreptunghiul $ABCD$ se duce $AO \\perp BD$, $O \\in [BD]$, $AO \\cap DC = \\{E\\}$, $AO \\cap BC = \\{F\\}$. Dacă $AB = ${AB}$ cm și $DB = ${BD}$ cm, să se afle: $OD$, $OB$, $OA$, $AD$, $OF$, $BF$, $ED$.`,
      solution: lines(
        `În $${T('ABD')}$ ($\\angle BAD = 90^\\circ$), $AO$ este înălțime. Din teorema catetei: $AB^2 = OB \\cdot BD$, deci $OB = \\frac{${AB * AB}}{${BD}} = ${OB}$ cm și $OD = ${BD} - ${OB} = ${OD}$ cm.`,
        `Din teorema înălțimii: $OA^2 = OB \\cdot OD$, deci $OA = ${OA}$ cm; din teorema catetei: $AD^2 = OD \\cdot BD$, deci $AD = ${AD}$ cm.`,
        `În $${T('ABF')}$ ($\\angle ABF = 90^\\circ$), $BO \\perp AF$: $BO^2 = OA \\cdot OF$, deci $OF = ${num(q ** 3 * k, p * r)}$ cm, iar $BF^2 = OF \\cdot AF$, deci $BF = ${num(q * q * k, p)}$ cm.`,
        `În $${T('ADE')}$ ($\\angle ADE = 90^\\circ$), $DO \\perp AE$: $DO^2 = OA \\cdot OE$, deci $OE = ${num(p ** 3 * k, q * r)}$ cm, iar $ED^2 = OE \\cdot AE$, deci $ED = ${num(p * p * k, q)}$ cm.`,
      ),
      verify: () => near(dist(O, D), (p * p * k) / r) && near(dist(O, A), (p * q * k) / r) && near(dist(O, F), (q ** 3 * k) / (p * r)) && near(dist(B, F), (q * q * k) / p) && near(dist(E, D), (p * p * k) / q),
      fig: plane({ A, B, C, D, O, E, F }, 170, { s: 'A-B-C-D-A B-D A-F C-F', ra: ['AOD'] }),
    }
  }
  if (way === 1) {
    let s: number, u: number, v: number
    do [s, u, v] = [int(rng, 1, 6), int(rng, 1, 2), int(rng, 2, 4)]; while (u >= v || gcd(u, v) !== 1 || (s * v ** 3) % u !== 0 || s * v * v > 40 || s * u * v + (s * v ** 3) / u > 100)
    const EO = s * u * u, CO = s * v * v, BO = s * u * v, OD = (s * v ** 3) / u, BD = BO + OD
    const raw = { B: [0, 0] as Pt, D: [BD, 0] as Pt, O: [BO, 0] as Pt, C: [BO, -CO] as Pt, A: [BD - BO, CO] as Pt, E: [BO, EO] as Pt }
    const pts = turn(raw, -Math.atan2(raw.A[1], raw.A[0]), false)
    const fl = pts.C[1] < 0
    const q = fl ? turn(pts, 0, true) : pts
    return {
      text: `În dreptunghiul $ABCD$ se duce perpendiculara $CE \\perp DB$, $E \\in [AB]$, și $CE \\cap DB = \\{O\\}$. Dacă $CO = ${CO}$ cm și $EO = ${EO}$ cm, aflați $AC$.`,
      solution: lines(
        `În $${T('EBC')}$ ($\\angle EBC = 90^\\circ$), $BO \\perp EC$. Din teorema înălțimii: $BO^2 = EO \\cdot OC = ${EO} \\cdot ${CO} = ${BO * BO}$, deci $BO = ${BO}$ cm.`,
        `În $${T('BCD')}$ ($\\angle BCD = 90^\\circ$), $CO \\perp BD$. Din teorema înălțimii: $CO^2 = BO \\cdot OD$, deci $OD = \\frac{${CO * CO}}{${BO}} = ${OD}$ cm.`,
        `$BD = BO + OD = ${BO} + ${OD} = ${BD}$ cm, iar diagonalele dreptunghiului sunt congruente: $AC = BD = ${BD}$ cm.`,
      ),
      verify: () => right(q.A, q.B, q.C) && right(q.B, q.C, q.D) && near(dist(q.A, q.C), BD) && near(dist(q.E, q.A) + dist(q.E, q.B), dist(q.A, q.B)) && right(q.C, q.O, q.D),
      fig: plane(q, 200, { s: 'A-B-C-D-A B-D C-E', ra: ['COD'] }),
    }
  }
  const [p, qq, r] = [3, 4, 5]
  const k = 5 * int(rng, 1, 4)
  const AD = p * k, AB = qq * k, BD = r * k
  const DE = (p * p * k) / r, AE = (p * qq * k) / r, EF = ((r * r - 2 * p * p) * k) / r
  const A: Pt = [0, AD], B: Pt = [AB, AD], C: Pt = [AB, 0], D: Pt = [0, 0], E = foot(A, B, D), F = foot(C, B, D)
  const [k2, m2] = rootParts(BD * BD - AB * AB)
  return {
    text: `În dreptunghiul $ABCD$ se duc perpendicularele din $A$ și $C$ pe $BD$, picioarele perpendicularelor fiind $E$, respectiv $F$. Dacă $AC = ${BD}$ cm și $AB = ${AB}$ cm, aflați aria patrulaterului $AECF$.`,
    solution: lines(
      `$BD = AC = ${BD}$ cm. În $${T('ABD')}$ ($\\angle A = 90^\\circ$), din teorema lui Pitagora: $AD^2 = ${BD * BD} - ${AB * AB} = ${AD * AD}$, deci $AD = ${surd(k2, 1, m2)}$ cm.`,
      `Din teorema catetei: $AD^2 = DE \\cdot BD$, deci $DE = \\frac{${AD * AD}}{${BD}} = ${num(p * p * k, r)}$ cm; la fel, în $${T('CDB')}$, $BC^2 = BF \\cdot BD$, deci $BF = ${num(p * p * k, r)}$ cm.`,
      `$EF = BD - DE - BF = ${num((r * r - 2 * p * p) * k, r)}$ cm. Din teorema înălțimii: $AE^2 = DE \\cdot EB$, deci $AE = ${num(p * qq * k, r)}$ cm, iar $CF = AE$.`,
      `$AE \\parallel CF$ (ambele perpendiculare pe $BD$) și $AE = CF$, deci $AECF$ este paralelogram, cu înălțimea $EF$ pe latura $AE$: $\\mathcal{A}_{AECF} = AE \\cdot EF = ${num(p * qq * k, r)} \\cdot ${num((r * r - 2 * p * p) * k, r)} = ${num(p * qq * (r * r - 2 * p * p) * k * k, r * r)}${cm2}$.`,
    ),
    verify: () => near(dist(D, E), DE) && near(dist(A, E), AE) && near(dist(E, F), EF) && near(dist(A, E) * dist(E, F), (p * qq * (r * r - 2 * p * p) * k * k) / (r * r)),
    fig: plane({ A, B, C, D, E, F }, 200, { s: 'A-B-C-D-A B-D A-E-C-F-A', ra: ['AED', 'CFB'] }),
  }
}

/** p. 93, 8.2 ex. 12: the isosceles trapezoid with AC ⊥ BC: the area */
export function isoscelesTrapezoidArea(rng: Rng): Made {
  const intro = 'În trapezul $ABCD$ cu $AB \\parallel CD$, $\\angle D \\equiv \\angle C$, se știe că $AC \\perp BC$.'
  const draw = (AB: number, EB: number, CE: number) => {
    const A: Pt = [0, 0], B: Pt = [AB, 0], C: Pt = [AB - EB, CE], D: Pt = [EB, CE], E: Pt = [AB - EB, 0]
    return { A, B, C, D, E, fig: plane({ A, B, C, D, E }, 220, { s: 'A-B-C-D-A A-C', d: 'C-E', ra: ['ACB', 'CEB'] }) }
  }
  const first = 'Ducem $CE \\perp AB$, $E \\in [AB]$. $\\triangle ACB$ este dreptunghic în $C$, cu înălțimea $CE$.'
  if (rng() < 0.5) {
    const k = int(rng, 1, 12)
    const BC = 3 * k, AB = 5 * k, EB = num(9 * k, 5), CE = num(12 * k, 5), DC = num(7 * k, 5)
    const g = draw(AB, (9 * k) / 5, (12 * k) / 5)
    return {
      text: `${intro} Să se afle aria trapezului dacă $AD = ${BC}$ cm și $AB = ${AB}$ cm.`,
      solution: lines(
        `Trapezul este isoscel ($\\angle D \\equiv \\angle C$), deci $BC = AD = ${BC}$ cm.`,
        first,
        `Din teorema catetei: $BC^2 = EB \\cdot AB$, deci $EB = \\frac{${BC * BC}}{${AB}} = ${EB}$ cm și $AE = ${AB} - ${EB} = ${num(16 * k, 5)}$ cm.`,
        `Din teorema înălțimii: $CE^2 = AE \\cdot EB$, deci $CE = ${CE}$ cm. În trapezul isoscel, $DC = AB - 2 \\cdot EB = ${DC}$ cm.`,
        `$\\mathcal{A}_{ABCD} = \\frac{(AB + DC) \\cdot CE}{2} = \\frac{(${AB} + ${DC}) \\cdot ${CE}}{2} = ${num(192 * k * k, 25)}${cm2}$.`,
      ),
      verify: () => right(g.A, g.C, g.B) && near(dist(g.A, g.D), BC) && near(((dist(g.A, g.B) + dist(g.C, g.D)) * g.C[1]) / 2, (192 * k * k) / 25),
      fig: g.fig,
    }
  }
  let s: number, u: number, v: number
  do [s, u, v] = [int(rng, 1, 4), int(rng, 2, 5), int(rng, 1, 4)]; while (u <= v || gcd(u, v) !== 1 || s * (u * u + v * v) > 80 || u > 3 * v)
  const AE = s * u * u, EB = s * v * v, AB = AE + EB, DC = AE - EB, CE = s * u * v
  const g = draw(AB, EB, CE)
  return {
    text: `${intro} Să se afle aria trapezului dacă $DC = ${DC}$ cm și $AB = ${AB}$ cm.`,
    solution: lines(
      first,
      `Trapezul este isoscel ($\\angle D \\equiv \\angle C$), deci $EB = \\frac{AB - DC}{2} = \\frac{${AB} - ${DC}}{2} = ${EB}$ cm și $AE = ${AB} - ${EB} = ${AE}$ cm.`,
      `Din teorema înălțimii: $CE^2 = AE \\cdot EB = ${AE} \\cdot ${EB} = ${CE * CE}$, deci $CE = ${CE}$ cm.`,
      `$\\mathcal{A}_{ABCD} = \\frac{(AB + DC) \\cdot CE}{2} = \\frac{(${AB} + ${DC}) \\cdot ${CE}}{2} = ${num((AB + DC) * CE, 2)}${cm2}$.`,
    ),
    verify: () => right(g.A, g.C, g.B) && near(dist(g.C, g.D), DC) && near(dist(g.A, g.D), dist(g.B, g.C)),
    fig: g.fig,
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-height-leg', label: 'Proiecții ortogonale; teorema înălțimii și teorema catetei', topic: 'Geometrie',
    forms: {
      1: [heightTwoWays, hypotenuseProjection, legHypotenuse, multipleProjection],
      2: [percentProjection, height30, areaFromProjections, angle30Perimeter, rightAtBPerimeter, rightAtBSides, rightTrapezoidArea, parallelogramProjection],
      3: [isoscelesHeights, doubleFoot, rightAtBParallel, trapezoidPerpDiagonal, rectanglePerp, isoscelesTrapezoidArea],
    },
  },
]
