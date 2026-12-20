// Grade VII after the workbook "Mate 2000+ Consolidare" (Paralela 45), part II, geometry, photographed by the user:
// relations in the right triangle, lesson 5 "Noțiuni de trigonometrie" (pp. 113–118, ex. 1–57), the trigonometry
// revision tests 1–4 (pp. 118–119) and lesson 6 "Aria triunghiului, rezolvarea triunghiului dreptunghic" (pp. 120–124,
// ex. 1–47). Forms joined to the kinds of the workbook "cu puișorul" `vii-trig-book` and `vii-right-triangle-solve`.
// Levels by the book's stars: * → 1, ** → 2, *** and **** and the tests (no stars) → 3.
// Proofs became questions with numbers; every form names its page and exercise. `verify` rebuilds the figure in coordinates; compared
// with the printed answers (pp. 198–202).
// Left out: the tables of p. 114 (ex. 1; as `twoSidesRatios` of lesson 8.4), ex. 10 and 6 c–e (identities), 24–27 as
// separate forms (in `specialHeight`), 37 (as `rightTrapezoid`), 47 (trapezoid with the sides extended), 49–52 (15°/75°
// proofs: `fifteenDegrees` asks the numbers of p. 124 ex. 47 instead), 54 (bisector with the height), 55 c (proof), 56;
// p. 119 test 2.2 (a different right trapezoid with AC ⟂ BC); lesson 6 ex. 7, 8, 14, 15, 17, 18, 22, 26, 30, 36–42 (proofs
// or medians and centroid already covered by the other lessons), 43, 44 (as `anglesTwoHeights`), 45.
// Mistakes in the printed answers: p. 117 ex. 43 b) (AC = BD = 12√7, correct 18√3); p. 119 test 4 ex. 2 (CE = 36, correct
// 72√5/5; HD = 18(√5+1) and tg BHD = (√5−1)/2, correct 72 and 1/2).
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { addExact, exact, exactTex, frac, int, pick, rootParts, surd, type Exact, type Rng } from './tex'
import { Bad, lines } from './grade7puisor5'
import { foot, plane, type Fig, type Pt } from '../models/figure'

// ───────────────────────────── helpers ─────────────────────────────

const SQF: number[] = []
for (let n = 1; n <= 400; n++) if (rootParts(n)[0] === 1) SQF.push(n)

/** x as (p/q)·√r with a square-free r, found from its value; null when there is no such small form */
function toSurd(x: number): [number, number, number] | null {
  if (!(x > 1e-9)) return null
  for (let q = 1; q <= 120; q++) {
    for (const r of SQF) {
      const s = Math.sqrt(r), p = Math.round((x * q) / s)
      if (p >= 1 && Math.abs((p / q) * s - x) < 1e-10 * Math.max(1, x)) return [p, q, r]
    }
  }
  return null
}
/** the value written exactly: 12, 6\sqrt{3}, \frac{\sqrt{5}}{3} */
function L(x: number): string {
  const s = toSurd(x)
  if (!s) throw new Bad('not a simple surd')
  return surd(...s)
}
/** a sum of such values, the like roots collected: 18 + 42\sqrt{3} */
function sumTex(...xs: number[]): string {
  let e: Exact = new Map()
  for (const x of xs) {
    const s = toSurd(x)
    if (!s) throw new Bad('not a simple surd')
    e = addExact(e, exact(...s))
  }
  return exactTex(e)
}
/** draws again while the numbers do not come out simple */
function attempt(f: () => Made): Made {
  for (let i = 0; i < 500; i++) {
    try {
      return f()
    } catch (e) {
      if (!(e instanceof Bad)) throw e
    }
  }
  throw new Error('grade7m2000ac: no draw')
}

const RAD = Math.PI / 180
const R2 = Math.SQRT2
const R3 = Math.sqrt(3)
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
/** the angle at q of p q r, in degrees */
const deg = (p: Pt, q: Pt, r: Pt) => {
  const [ux, uy, vx, vy] = [p[0] - q[0], p[1] - q[1], r[0] - q[0], r[1] - q[1]]
  return Math.atan2(Math.abs(ux * vy - uy * vx), ux * vx + uy * vy) / RAD
}
const areaOf = (...q: Pt[]) => Math.abs(q.reduce((s, p, i) => s + p[0] * q[(i + 1) % q.length][1] - q[(i + 1) % q.length][0] * p[1], 0)) / 2
/** equal within rounding */
const eq = (a: number, b: number) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a), Math.abs(b))
/** 0{,}75 */
const dec = (x: number) => String(Math.round(x * 100) / 100).replace('.', '{,}')
const rd = (x: number) => Math.round(x)
const fig = (p: Record<string, Pt>, more: Omit<Fig, 'w' | 'h' | 'p'>): Fig => {
  const xs = Object.values(p).map((q) => q[0]), ys = Object.values(p).map((q) => q[1])
  const aspect = (Math.max(...ys) - Math.min(...ys) || 1) / (Math.max(...xs) - Math.min(...xs) || 1)
  return plane(p, Math.round(Math.min(210, Math.max(70, 20 + 140 / aspect))), more)
}

type F = 'sin' | 'cos' | 'tg' | 'ctg'
const FS: F[] = ['sin', 'cos', 'tg', 'ctg']
const FN: Record<F, string> = { sin: '\\sin', cos: '\\cos', tg: '\\operatorname{tg}', ctg: '\\operatorname{ctg}' }
const tr = (f: F, X: string) => `${FN[f]} ${X}`
const val = (f: F, t: number) => (f === 'sin' ? Math.sin(t) : f === 'cos' ? Math.cos(t) : f === 'tg' ? Math.tan(t) : 1 / Math.tan(t))
/** the sides of the right triangle at A that make f of B or C: [numerator, denominator] */
function sidesOf(f: F, X: string): [string, string] {
  const o = X === 'B' ? 'AC' : 'AB', a = X === 'B' ? 'AB' : 'AC'
  return f === 'sin' ? [o, 'BC'] : f === 'cos' ? [a, 'BC'] : f === 'tg' ? [o, a] : [a, o]
}
/** the right triangle at A: A at the origin, B to the right, C up */
const rightAt = (AB: number, AC: number): Record<'A' | 'B' | 'C', Pt> => ({ A: [0, 0], B: [AB, 0], C: [0, AC] })
const angleOf = (t: Record<'A' | 'B' | 'C', Pt>, X: string) => (X === 'B' ? deg(t.A, t.B, t.C) : deg(t.A, t.C, t.B)) * RAD
const rightFig = (AB: number, AC: number) => fig(rightAt(AB, AC), { s: 'A-B-C-A', ra: ['BAC'] })
const RIGHT = 'triunghiul dreptunghic $ABC$, cu $\\angle A = 90^\\circ$'

const PRIM: [number, number, number][] = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25]]

// ═════════════════════════════ ratios (lesson 5) ═════════════════════════════

/** p. 114, ex. 3 a, b, p. 115, ex. 6: two sides with radicals, the third by Pythagoras, then two ratios */
export function radicalSidesRatios(rng: Rng): Made {
  return attempt(() => {
    const m = pick(rng, [2, 3, 5, 6, 7, 10]), n = pick(rng, [1, 2, 3, 5, 6, 7, 10]), p = int(rng, 2, 12), q = int(rng, 2, 12)
    if (m === n) throw new Bad('same root')
    const AB = p * Math.sqrt(m), AC = q * Math.sqrt(n), h2 = p * p * m + q * q * n, BC = Math.sqrt(h2)
    if (h2 > 1800) throw new Bad('too big')
    const len: Record<string, number> = { AB, AC, BC }
    const given = pick(rng, [['AB', 'AC'], ['AC', 'BC'], ['AB', 'BC']])
    const miss = ['AB', 'AC', 'BC'].find((s) => !given.includes(s))!
    const sq = (s: string) => rd(len[s] * len[s])
    const other = given.find((s) => s !== 'BC')!
    const step = miss === 'BC'
      ? `$BC = \\sqrt{AB^2 + AC^2} = \\sqrt{${sq('AB')} + ${sq('AC')}} = ${L(BC)}$ cm.`
      : `$${miss} = \\sqrt{BC^2 - ${other}^2} = \\sqrt{${h2} - ${sq(other)}} = ${L(len[miss])}$ cm.`
    const t = rightAt(AB, AC)
    const X = pick(rng, ['B', 'C']), Y = X === 'B' ? 'C' : 'B'
    const f1 = pick(rng, FS), f2 = pick(rng, FS)
    const one = (f: F, Z: string) => {
      const [a, b] = sidesOf(f, Z), v = len[a] / len[b]
      return { tex: `$${tr(f, Z)} = \\frac{${a}}{${b}} = \\frac{${L(len[a])}}{${L(len[b])}} = ${L(v)}$`, v }
    }
    const r1 = one(f1, X), r2 = one(f2, Y)
    return {
      text: `Fie ${RIGHT}, $${given[0]} = ${L(len[given[0]])}$ cm și $${given[1]} = ${L(len[given[1]])}$ cm. Calculați lungimea laturii $${miss}$, $${tr(f1, X)}$ și $${tr(f2, Y)}$.`,
      solution: lines(`Din teorema lui Pitagora: ${step}`, `${r1.tex} și ${r2.tex} (raționalizăm numitorul, unde este cazul).`),
      verify: () => eq(dist(t.B, t.C), BC) && eq(val(f1, angleOf(t, X)), r1.v) && eq(val(f2, angleOf(t, Y)), r2.v),
      fig: rightFig(AB, AC),
    }
  })
}

/** p. 114, ex. 3 c–f, ex. 4, p. 115, ex. 11–13: a side and a ratio give the other sides and the perimeter */
export function sideRatioPerimeter(rng: Rng): Made {
  const [a, b, c] = pick(rng, PRIM)
  const k = c >= 17 ? int(rng, 1, 4) : int(rng, 2, 9)
  const U: Record<string, number> = { AB: a, AC: b, BC: c }
  const len: Record<string, number> = { AB: a * k, AC: b * k, BC: c * k }
  const X = pick(rng, ['B', 'C']), f = pick(rng, FS)
  const [n, d] = sidesOf(f, X)
  const g = pick(rng, [n, d]), o = g === n ? d : n
  const third = ['AB', 'AC', 'BC'].find((s) => s !== n && s !== d)!
  const decimal = [2, 4, 5, 8, 20, 25].includes(U[d]) && rng() < 0.4
  const rtex = decimal ? dec(U[n] / U[d]) : frac(U[n], U[d])
  const first = o === n
    ? `$${n} = ${d} \\cdot ${frac(U[n], U[d])} = ${len[d]} \\cdot ${frac(U[n], U[d])} = ${len[n]}$ cm`
    : `$${d} = ${n} : ${frac(U[n], U[d])} = ${len[n]} : ${frac(U[n], U[d])} = ${len[d]}$ cm`
  const leg = [n, d].find((s) => s !== 'BC')!
  const pyth = third === 'BC'
    ? `$BC = \\sqrt{AB^2 + AC^2} = \\sqrt{${len.AB ** 2} + ${len.AC ** 2}} = ${len.BC}$ cm`
    : `$${third} = \\sqrt{BC^2 - ${leg}^2} = \\sqrt{${len.BC ** 2} - ${len[leg] ** 2}} = ${len[third]}$ cm`
  const P = len.AB + len.AC + len.BC
  const t = rightAt(len.AB, len.AC)
  return {
    text: `Fie ${RIGHT}, $${g} = ${len[g]}$ cm și $${tr(f, X)} = ${rtex}$. Calculați lungimile celorlalte două laturi și perimetrul triunghiului.`,
    solution: lines(
      `Din $${tr(f, X)} = \\frac{${n}}{${d}} = ${rtex}$ obținem ${first}.`,
      `Din teorema lui Pitagora, ${pyth}.`,
      `Perimetrul este $P = ${len.AB} + ${len.AC} + ${len.BC} = ${P}$ cm.`,
    ),
    verify: () => eq(val(f, angleOf(t, X)), U[n] / U[d]) && eq(dist(t.B, t.C), len.BC) && eq(len[g] * (o === n ? U[n] / U[d] : U[d] / U[n]), len[o]) && eq(dist(t.A, t.B) + dist(t.B, t.C) + dist(t.C, t.A), P),
    fig: rightFig(len.AB, len.AC),
  }
}

/** p. 115, ex. 15, 16: the altitude AD and another segment give the sides and four ratios */
export function altitudeSidesTrig(rng: Rng): Made {
  const [x, y, z] = pick(rng, [[3, 4, 5], [4, 3, 5], [3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]] as const)
  const t = z === 5 ? int(rng, 1, 5) : z === 13 ? int(rng, 1, 2) : 1
  const len: Record<string, number> = { BD: x * x * t, AD: x * y * t, AB: x * z * t, BC: z * z * t, DC: y * y * t, AC: y * z * t }
  const given = pick(rng, [['AD', 'BD'], ['AB', 'AD'], ['AD', 'DC'], ['AB', 'BD']])
  const sq = (s: string) => len[s] ** 2
  const steps: Record<string, string[]> = {
    'AD,BD': [`În $\\triangle ADB$: $AB = \\sqrt{AD^2 + BD^2} = \\sqrt{${sq('AD')} + ${sq('BD')}} = ${len.AB}$ cm.`, `Din teorema catetei, $BC = \\frac{AB^2}{BD} = \\frac{${sq('AB')}}{${len.BD}} = ${len.BC}$ cm.`, `$AC = \\sqrt{BC^2 - AB^2} = ${len.AC}$ cm.`],
    'AB,AD': [`În $\\triangle ADB$: $BD = \\sqrt{AB^2 - AD^2} = \\sqrt{${sq('AB')} - ${sq('AD')}} = ${len.BD}$ cm.`, `Din teorema catetei, $BC = \\frac{AB^2}{BD} = \\frac{${sq('AB')}}{${len.BD}} = ${len.BC}$ cm.`, `$AC = \\sqrt{BC^2 - AB^2} = ${len.AC}$ cm.`],
    'AD,DC': [`În $\\triangle ADC$: $AC = \\sqrt{AD^2 + DC^2} = \\sqrt{${sq('AD')} + ${sq('DC')}} = ${len.AC}$ cm.`, `Din teorema catetei, $BC = \\frac{AC^2}{DC} = \\frac{${sq('AC')}}{${len.DC}} = ${len.BC}$ cm.`, `$AB = \\sqrt{BC^2 - AC^2} = ${len.AB}$ cm.`],
    'AB,BD': [`În $\\triangle ADB$: $AD = \\sqrt{AB^2 - BD^2} = \\sqrt{${sq('AB')} - ${sq('BD')}} = ${len.AD}$ cm.`, `Din teorema catetei, $BC = \\frac{AB^2}{BD} = \\frac{${sq('AB')}}{${len.BD}} = ${len.BC}$ cm.`, `$AC = \\sqrt{BC^2 - AB^2} = ${len.AC}$ cm.`],
  }
  const D: Pt = [0, 0]
  const P: Record<string, Pt> = { A: [0, len.AD], B: [-len.BD, 0], C: [len.DC, 0], D }
  return {
    text: `Fie ${RIGHT}, $AD \\perp BC$, $D \\in BC$, $${given[0]} = ${len[given[0]]}$ cm și $${given[1]} = ${len[given[1]]}$ cm. Calculați: a) lungimile laturilor triunghiului; b) $\\sin B$, $\\cos B$, $\\operatorname{tg} C$ și $\\operatorname{ctg} C$.`,
    solution: lines(
      `a) ${steps[given.join()].join(' ')}`,
      `b) $\\sin B = \\frac{AC}{BC} = ${frac(len.AC, len.BC)}$, $\\cos B = \\frac{AB}{BC} = ${frac(len.AB, len.BC)}$, $\\operatorname{tg} C = \\frac{AB}{AC} = ${frac(len.AB, len.AC)}$, $\\operatorname{ctg} C = \\frac{AC}{AB} = ${frac(len.AC, len.AB)}$.`,
    ),
    verify: () => eq(deg(P.B, P.A, P.C), 90) && eq(dist(P.A, P.B), len.AB) && eq(dist(P.A, P.C), len.AC) && eq(dist(P.B, P.C), len.BC)
      && eq(Math.sin(deg(P.A, P.B, P.C) * RAD), len.AC / len.BC) && eq(Math.tan(deg(P.A, P.C, P.B) * RAD), len.AB / len.AC),
    fig: fig(P, { s: 'A-B-C-A A-D', ra: ['BAC', 'ADC'] }),
  }
}

/** p. 116, ex. 34: the hypotenuse and tg (ctg) of an acute angle: the perimeter and all the ratios of B and C */
export function legRatioAll(rng: Rng): Made {
  const [a, b, c] = pick(rng, PRIM)
  const k = c >= 17 ? int(rng, 1, 4) : int(rng, 2, 10)
  const X = pick(rng, ['B', 'C']), f = pick(rng, ['tg', 'ctg'] as F[])
  const U: Record<string, number> = { AB: a, AC: b, BC: c }
  const [n, d] = sidesOf(f, X)
  const decimal = [2, 4, 5, 8, 20, 25].includes(U[d]) && rng() < 0.5
  const rtex = decimal ? dec(U[n] / U[d]) : frac(U[n], U[d])
  const AB = a * k, AC = b * k, BC = c * k
  const t = rightAt(AB, AC)
  const vals = (Z: string) => FS.map((g) => { const [p, q] = sidesOf(g, Z); return `$${tr(g, Z)} = ${frac(U[p], U[q])}$` }).join(', ')
  return {
    text: `Fie ${RIGHT}, $BC = ${BC}$ cm și $${tr(f, X)} = ${rtex}$. Calculați perimetrul triunghiului și valorile funcțiilor trigonometrice ale unghiurilor $B$ și $C$.`,
    solution: lines(
      `$${tr(f, X)} = \\frac{${n}}{${d}} = ${frac(U[n], U[d])}$, deci notăm $${n} = ${U[n]}t$ și $${d} = ${U[d]}t$, cu $t > 0$.`,
      `Din teorema lui Pitagora, $BC^2 = (${a}t)^2 + (${b}t)^2 = ${c * c}t^2$, deci $BC = ${c}t = ${BC}$ și $t = ${k}$. Astfel $AB = ${AB}$ cm, $AC = ${AC}$ cm.`,
      `$P = ${AB} + ${AC} + ${BC} = ${AB + AC + BC}$ cm.`,
      `Pentru $B$: ${vals('B')}.`,
      `Pentru $C$: ${vals('C')}.`,
    ),
    verify: () => eq(val(f, angleOf(t, X)), U[n] / U[d]) && eq(dist(t.B, t.C), BC) && eq(Math.sin(angleOf(t, 'B')), U.AC / c) && eq(Math.cos(angleOf(t, 'C')), U.AC / c),
    fig: rightFig(AB, AC),
  }
}

/** p. 116, ex. 35, 38: the altitude AD, tg of an acute angle and one segment of the hypotenuse */
export function altitudeTangent(rng: Rng): Made {
  return attempt(() => {
    const [p, q] = pick(rng, [[2, 3], [3, 4], [1, 2], [2, 1], [3, 2], [4, 3], [1, 3], [3, 1]])
    const X = pick(rng, ['B', 'C']), Y = X === 'B' ? 'C' : 'B'
    const t = int(rng, 1, 8)
    const segX = q * q * t, segY = p * p * t, AD = p * q * t
    if (Math.max(segX, segY) > 90) throw new Bad('too big')
    const sX = X === 'B' ? 'BD' : 'DC', sY = X === 'B' ? 'DC' : 'BD'
    const other = rng() < 0.5
    const gName = other ? sY : sX, g = other ? segY : segX
    const AX = Math.hypot(AD, segX), AY = Math.hypot(AD, segY), BC = segX + segY
    const AB = X === 'B' ? AX : AY, AC = X === 'B' ? AY : AX
    const D: Pt = [0, 0]
    const P: Record<string, Pt> = X === 'B' ? { A: [0, AD], B: [-segX, 0], C: [segY, 0], D } : { A: [0, AD], B: [-segY, 0], C: [segX, 0], D }
    const why = other
      ? `$\\angle DA${Y} = \\angle ${X}$ (complementare cu $\\angle ${Y}$), deci $\\operatorname{tg}(\\angle DA${Y}) = \\frac{${sY}}{AD} = ${frac(p, q)}$ și $AD = ${g} \\cdot ${frac(q, p)} = ${AD}$ cm. În $\\triangle AD${X}$, $\\operatorname{tg} ${X} = \\frac{AD}{${sX}}$, deci $${sX} = ${segX}$ cm.`
      : `În $\\triangle AD${X}$, $\\operatorname{tg} ${X} = \\frac{AD}{${sX}} = ${frac(p, q)}$, deci $AD = ${g} \\cdot ${frac(p, q)} = ${AD}$ cm. Din teorema înălțimii, $${sY} = \\frac{AD^2}{${sX}} = ${segY}$ cm.`
    const sinB = AC / BC, sinC = AB / BC
    return {
      text: `Fie ${RIGHT}, $AD \\perp BC$, $D \\in BC$, $\\operatorname{tg} ${X} = ${frac(p, q)}$ și $${gName} = ${g}$ cm. Calculați lungimile laturilor triunghiului, $\\sin B$, $\\sin C$ și perimetrul.`,
      solution: lines(
        why,
        `$BC = ${segX} + ${segY} = ${BC}$ cm, iar din teorema lui Pitagora $AB = ${L(AB)}$ cm și $AC = ${L(AC)}$ cm.`,
        `$\\sin B = \\frac{AC}{BC} = ${L(sinB)}$, $\\sin C = \\frac{AB}{BC} = ${L(sinC)}$.`,
        `$P = AB + AC + BC = ${sumTex(AB, AC, BC)}$ cm.`,
      ),
      verify: () => eq(deg(P.B, P.A, P.C), 90) && eq(Math.tan(deg(P.A, P[X], P[Y]) * RAD), p / q) && eq(dist(P[X], P.D), segX) && eq(dist(P[Y], P.D), segY)
        && eq(dist(P.A, P.B), AB) && eq(dist(P.A, P.C), AC),
      fig: fig(P, { s: 'A-B-C-A A-D', ra: ['BAC', 'ADC'] }),
    }
  })
}

/** p. 116, ex. 36, p. 119 test 4.2: the isosceles triangle with AB = AC and tg B */
export function isoscelesTanBase(rng: Rng): Made {
  return attempt(() => {
    const [p, q] = pick(rng, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 2], [3, 4], [4, 3], [2, 1]])
    const k = int(rng, 2, 18)
    const s = p * p + q * q
    const AB = k * Math.sqrt(s), AD = k * p, BD = k * q, BC = 2 * BD
    if (BC > 100) throw new Bad('too big')
    const variant = int(rng, 0, 1)
    const A: Pt = [0, AD], B: Pt = [-BD, 0], C: Pt = [BD, 0], D: Pt = [0, 0], E = foot(C, A, B)
    const sinB = AD / AB, cosB = BD / AB, CE = BC * sinB
    const first = `Fie $AD \\perp BC$. În triunghiul isoscel, $D$ este mijlocul lui $BC$, iar $\\operatorname{tg} B = \\frac{AD}{BD} = ${frac(p, q)}$: notăm $AD = ${p === 1 ? '' : p}t$, $BD = ${q === 1 ? '' : q}t$. Din $AB^2 = AD^2 + BD^2$ obținem $(${L(AB)})^2 = ${s}t^2$, deci $t = ${k}$. Așadar $AD = ${AD}$ cm, $BD = ${BD}$ cm, $BC = ${BC}$ cm.`
    const given = `În triunghiul isoscel $ABC$, $AB = AC = ${L(AB)}$ cm și $\\operatorname{tg} B = ${frac(p, q)}$.`
    const base = () => eq(dist(A, B), AB) && eq(dist(A, C), AB) && eq(Math.tan(deg(A, B, C) * RAD), p / q) && eq(dist(B, C), BC)
    if (variant === 0) {
      return {
        text: `${given} Calculați perimetrul triunghiului și $\\cos B$.`,
        solution: lines(first, `$P = 2 \\cdot AB + BC = ${sumTex(2 * AB, BC)}$ cm.`, `$\\cos B = \\frac{BD}{AB} = ${L(cosB)}$.`),
        verify: () => base() && eq(dist(A, B) * 2 + dist(B, C), 2 * AB + BC) && eq(Math.cos(deg(A, B, C) * RAD), cosB),
        fig: fig({ A, B, C, D }, { s: 'A-B-C-A A-D', ra: ['ADC'] }),
      }
    }
    return {
      text: `${given} Fie $AD \\perp BC$, $D \\in BC$, și $CE \\perp AB$, $E \\in AB$. Calculați lungimile înălțimilor $AD$ și $CE$ și $\\sin C$.`,
      solution: lines(
        first,
        `$\\sin B = \\frac{AD}{AB} = ${L(sinB)}$. În $\\triangle BEC$, dreptunghic în $E$: $CE = BC \\cdot \\sin B = ${L(CE)}$ cm.`,
        `Cum $\\angle C = \\angle B$, $\\sin C = \\sin B = ${L(sinB)}$.`,
      ),
      verify: () => base() && eq(dist(A, D), AD) && eq(dist(C, E), CE) && eq(Math.sin(deg(A, C, B) * RAD), sinB),
      fig: fig({ A, B, C, D, E }, { s: 'A-B-C-A A-D C-E', ra: ['ADC', 'BEC'] }),
    }
  })
}

// ═════════════════════════════ special angles (lesson 5 and 6) ═════════════════════════════

/** p. 115, ex. 14 (angles 30°, 45°, 60° at one vertex of the right triangle): area and perimeter */
export function specialAreaPerimeter(rng: Rng): Made {
  const [X, Y, Z] = pick(rng, ['MNP', 'DEF', 'RST']).split('')
  const al = pick(rng, [30, 45, 60])
  const m = int(rng, 2, 15)
  const a = al === 30 ? m * R3 : al === 60 ? (rng() < 0.5 ? m : m * R3) : (rng() < 0.6 ? m : m * R2)
  const b = a * Math.tan(al * RAD), h = a / Math.cos(al * RAD)
  const P: Record<string, Pt> = { [Y]: [0, 0], [X]: [a, 0], [Z]: [0, b] }
  return {
    text: `În triunghiul dreptunghic $${X}${Y}${Z}$, cu $\\angle ${Y} = 90^\\circ$, se cunosc $\\angle ${X} = ${al}^\\circ$ și $${X}${Y} = ${L(a)}$ cm. Calculați aria și perimetrul triunghiului.`,
    solution: lines(
      `$\\angle ${Z} = 90^\\circ - ${al}^\\circ = ${90 - al}^\\circ$.`,
      `$${Y}${Z} = ${X}${Y} \\cdot \\operatorname{tg} ${al}^\\circ = ${L(b)}$ cm, iar $${X}${Z} = \\frac{${X}${Y}}{\\cos ${al}^\\circ} = ${L(h)}$ cm.`,
      `Aria: $\\frac{${X}${Y} \\cdot ${Y}${Z}}{2} = ${L((a * b) / 2)}$ cm².`,
      `Perimetrul: $P = ${sumTex(a, b, h)}$ cm.`,
    ),
    verify: () => eq(deg(P[Y], P[X], P[Z]), al) && eq(deg(P[X], P[Y], P[Z]), 90) && eq(dist(P[X], P[Z]), h) && eq(areaOf(P[X], P[Y], P[Z]), (a * b) / 2),
    fig: fig(P, { s: `${X}-${Y}-${Z}-${X}`, ra: [`${X}${Y}${Z}`] }),
  }
}

/** the right triangle at A with ∠B = 30° or 60° and the altitude AD: all six lengths, with AC = 2s or AB = 2s */
function special(beta: number, s: number): Record<string, number> {
  return beta === 30
    ? { AB: 2 * s * R3, AC: 2 * s, BC: 4 * s, AD: s * R3, BD: 3 * s, DC: s }
    : { AB: 2 * s, AC: 2 * s * R3, BC: 4 * s, AD: s * R3, BD: s, DC: 3 * s }
}
function specialAltitude(rng: Rng, angles: ('B' | 'C' | 'BAD' | 'DAC')[], ask: number): Made {
  const beta = pick(rng, [30, 60]), s = int(rng, 2, 14)
  const len = special(beta, s)
  const given = pick(rng, ['AB', 'AC', 'BC', 'AD', 'BD', 'DC'])
  const hint = pick(rng, angles)
  const hv = hint === 'B' || hint === 'DAC' ? beta : 90 - beta
  // the angle already given is not repeated in the solution, nor is the given length
  const found = ([['B', beta], ['C', 90 - beta]] as const).filter(([v]) => v !== hint).map(([v, m]) => `$\\angle ${v} = ${m}^\\circ$`).join(' și ')
  const rest = (['AB', 'AC', 'BC', 'AD', 'BD', 'DC'] as const).filter((v) => v !== given)
  const D: Pt = [0, 0]
  const P: Record<string, Pt> = { A: [0, len.AD], B: [-len.BD, 0], C: [len.DC, 0], D }
  const asked = ask === 0 ? 'Calculați perimetrul triunghiului $ABC$ și lungimea înălțimii $AD$.' : 'Calculați lungimile laturilor $AB$, $AC$, $BC$ și aria triunghiului $ABC$.'
  const area = (len.AB * len.AC) / 2
  return {
    text: `Fie ${RIGHT}, $AD \\perp BC$, $D \\in BC$, $\\angle ${hint} = ${hv}^\\circ$ și $${given} = ${L(len[given])}$ cm. ${asked}`,
    solution: lines(
      `Din $\\angle ${hint} = ${hv}^\\circ$ rezultă ${found} (folosim $\\angle DAC = \\angle B$ și $\\angle BAD = \\angle C$).`,
      `Triunghiurile $ABC$, $ADB$ și $ADC$ sunt dreptunghice, cu unghiuri de $30^\\circ$ și $60^\\circ$: în fiecare, cateta opusă unghiului de $30^\\circ$ este jumătate din ipotenuză, iar cealaltă catetă este de $\\sqrt{3}$ ori mai lungă decât prima.`,
      `Pornind de la $${given} = ${L(len[given])}$ cm obținem: ${rest.map((v) => `$${v} = ${L(len[v])}$ cm`).join(', ')}.`,
      ask === 0
        ? `Deci $P = ${sumTex(len.AB, len.AC, len.BC)}$ cm și $AD = ${L(len.AD)}$ cm.`
        : `Aria: $\\frac{AB \\cdot AC}{2} = ${L(area)}$ cm².`,
    ),
    verify: () => eq(deg(P.B, P.A, P.C), 90) && eq(deg(P.A, P.B, P.C), beta) && eq(deg(P.B, P.A, P.D), 90 - beta) && eq(deg(P.D, P.A, P.C), beta)
      && ['AB', 'AC', 'BC', 'AD', 'BD', 'DC'].every((k) => eq(dist(P[k[0]], P[k[1]]), len[k])) && eq(areaOf(P.A, P.B, P.C), area),
    fig: fig(P, { s: 'A-B-C-A A-D', ra: ['BAC', 'ADC'] }),
  }
}

/** p. 115, ex. 17, 18, 20–22, p. 118 test 1.1, p. 119 test 4.1: one length and an angle of 30° or 60° */
export function specialAltitudeBase(rng: Rng): Made {
  return specialAltitude(rng, ['B', 'C'], 0)
}
/** p. 116, ex. 24–27, p. 119 test 2.1, 3.1: the same, the angle given at the altitude */
export function specialAltitudeAngle(rng: Rng): Made {
  return specialAltitude(rng, ['BAD', 'DAC'], 1)
}

/** p. 116, ex. 29: the isosceles triangle from its altitude AD and ∠BAD; the altitude BE */
export function isoscelesApexAltitude(rng: Rng): Made {
  const th = pick(rng, [30, 45, 60]), u = int(rng, 2, 16)
  const h = th === 45 ? u : u * R3
  const AB = h / Math.cos(th * RAD), BD = h * Math.tan(th * RAD), BC = 2 * BD
  const BE = BC * Math.cos(th * RAD)
  const A: Pt = [0, h], B: Pt = [-BD, 0], C: Pt = [BD, 0], D: Pt = [0, 0], E = foot(B, A, C)
  return {
    text: `În triunghiul isoscel $ABC$, cu $AB = AC$, ducem înălțimea $AD \\perp BC$, $D \\in BC$. Știind că $AD = ${L(h)}$ cm și $\\angle BAD = ${th}^\\circ$, calculați lungimile laturilor triunghiului și lungimea înălțimii $BE$, $E \\in AC$.`,
    solution: lines(
      `În $\\triangle ADB$: $AB = \\frac{AD}{\\cos ${th}^\\circ} = ${L(AB)}$ cm, iar $BD = AD \\cdot \\operatorname{tg} ${th}^\\circ = ${L(BD)}$ cm.`,
      `Cum $AD$ este și mediană, $BC = 2 \\cdot BD = ${L(BC)}$ cm și $AC = AB = ${L(AB)}$ cm.`,
      `$\\angle C = 90^\\circ - ${th}^\\circ = ${90 - th}^\\circ$, deci în $\\triangle BEC$: $BE = BC \\cdot \\sin ${90 - th}^\\circ = ${L(BE)}$ cm.`,
    ),
    verify: () => eq(deg(B, A, D), th) && eq(dist(A, B), AB) && eq(dist(A, C), AB) && eq(dist(B, C), BC) && eq(dist(B, E), BE),
    fig: fig({ A, B, C, D, E }, { s: 'A-B-C-A A-D B-E', ra: ['ADC', 'BEC'] }),
  }
}

/** a triangle with ∠B, ∠C of 30°, 45°, 60° and the altitude AD = h: the numbers that come out simple */
function twoAngles(rng: Rng) {
  const [b, c] = pick(rng, [[60, 45], [45, 60], [30, 45], [45, 30]])
  const u = int(rng, 2, 16)
  const h = b === 60 || c === 60 ? u * R3 : u
  const AB = h / Math.sin(b * RAD), AC = h / Math.sin(c * RAD), BD = h / Math.tan(b * RAD), DC = h / Math.tan(c * RAD)
  const A: Pt = [0, h], B: Pt = [-BD, 0], C: Pt = [DC, 0], D: Pt = [0, 0]
  const stepB = `În $\\triangle ADB$ (dreptunghic în $D$, $\\angle B = ${b}^\\circ$): $AD = AB \\cdot \\sin ${b}^\\circ$, $BD = AB \\cdot \\cos ${b}^\\circ$.`
  return { b, c, h, AB, AC, BD, DC, BC: BD + DC, A, B, C, D, stepB }
}

/** p. 117, ex. 46, p. 119 test 3.2: two angles and a side, the altitude and the perimeter */
export function anglesAltitudePerimeter(rng: Rng): Made {
  return attempt(() => {
    const t = twoAngles(rng)
    const byAC = rng() < 0.5
    const gName = byAC ? 'AC' : 'AB', g = byAC ? t.AC : t.AB
    const a = 180 - t.b - t.c
    return {
      text: `În triunghiul $ABC$, $\\angle A = ${a}^\\circ$, $\\angle B = ${t.b}^\\circ$ și $${gName} = ${L(g)}$ cm. Fie $AD \\perp BC$, $D \\in BC$. Calculați lungimea lui $AD$ și perimetrul triunghiului $ABC$.`,
      solution: lines(
        `$\\angle C = 180^\\circ - ${a}^\\circ - ${t.b}^\\circ = ${t.c}^\\circ$.`,
        byAC
          ? `În $\\triangle ADC$ (dreptunghic în $D$): $AD = AC \\cdot \\sin ${t.c}^\\circ = ${L(t.h)}$ cm și $DC = AC \\cdot \\cos ${t.c}^\\circ = ${L(t.DC)}$ cm. În $\\triangle ADB$: $AB = \\frac{AD}{\\sin ${t.b}^\\circ} = ${L(t.AB)}$ cm și $BD = \\frac{AD}{\\operatorname{tg} ${t.b}^\\circ} = ${L(t.BD)}$ cm.`
          : `În $\\triangle ADB$ (dreptunghic în $D$): $AD = AB \\cdot \\sin ${t.b}^\\circ = ${L(t.h)}$ cm și $BD = AB \\cdot \\cos ${t.b}^\\circ = ${L(t.BD)}$ cm. În $\\triangle ADC$: $AC = \\frac{AD}{\\sin ${t.c}^\\circ} = ${L(t.AC)}$ cm și $DC = \\frac{AD}{\\operatorname{tg} ${t.c}^\\circ} = ${L(t.DC)}$ cm.`,
        `$BC = BD + DC = ${sumTex(t.BD, t.DC)}$ cm.`,
        `$P = AB + AC + BC = ${sumTex(t.AB, t.AC, t.BD, t.DC)}$ cm.`,
      ),
      verify: () => eq(deg(t.B, t.A, t.C), a) && eq(deg(t.A, t.B, t.C), t.b) && eq(deg(t.A, t.C, t.B), t.c) && eq(dist(t.A, t.C), t.AC)
        && eq(dist(t.A, t.B), t.AB) && eq(dist(t.A, t.D), t.h) && eq(dist(t.A, t.B) + dist(t.B, t.C) + dist(t.C, t.A), t.AB + t.AC + t.BC),
      fig: fig({ A: t.A, B: t.B, C: t.C, D: t.D }, { s: 'A-B-C-A A-D', ra: ['ADC'] }),
    }
  })
}

/** p. 119 test 4.3, p. 124 ex. 43, 44: two angles and a side, both altitudes, the area */
export function anglesTwoAltitudes(rng: Rng): Made {
  return attempt(() => {
    const t = twoAngles(rng)
    const a = 180 - t.b - t.c
    const byBC = rng() < 0.4
    const gName = byBC ? 'AD' : 'AB', g = byBC ? t.h : t.AB
    const BE = t.BC * Math.sin(t.c * RAD)
    const E = foot(t.B, t.A, t.C)
    const S = (t.BC * t.h) / 2
    return {
      text: `În triunghiul $ABC$, $\\angle A = ${a}^\\circ$ și $\\angle B = ${t.b}^\\circ$. Fie înălțimile $AD$ și $BE$ ($D \\in BC$, $E \\in AC$). Știind că $${gName} = ${L(g)}$ cm, calculați lungimea lui $BE$ și aria triunghiului $ABC$.`,
      solution: lines(
        `$\\angle C = 180^\\circ - ${a}^\\circ - ${t.b}^\\circ = ${t.c}^\\circ$.`,
        byBC
          ? `În $\\triangle ADB$: $BD = \\frac{AD}{\\operatorname{tg} ${t.b}^\\circ} = ${L(t.BD)}$ cm; în $\\triangle ADC$: $DC = \\frac{AD}{\\operatorname{tg} ${t.c}^\\circ} = ${L(t.DC)}$ cm.`
          : `În $\\triangle ADB$: $AD = AB \\cdot \\sin ${t.b}^\\circ = ${L(t.h)}$ cm și $BD = AB \\cdot \\cos ${t.b}^\\circ = ${L(t.BD)}$ cm; în $\\triangle ADC$: $DC = \\frac{AD}{\\operatorname{tg} ${t.c}^\\circ} = ${L(t.DC)}$ cm.`,
        `$BC = ${sumTex(t.BD, t.DC)}$ cm și în $\\triangle BEC$: $BE = BC \\cdot \\sin ${t.c}^\\circ = ${sumTex(t.BD * Math.sin(t.c * RAD), t.DC * Math.sin(t.c * RAD))}$ cm.`,
        `Aria: $\\frac{BC \\cdot AD}{2} = ${sumTex((t.BD * t.h) / 2, (t.DC * t.h) / 2)}$ cm².`,
      ),
      verify: () => eq(deg(t.B, t.A, t.C), a) && eq(deg(t.A, t.B, t.C), t.b) && eq(dist(t.B, E), BE) && eq(areaOf(t.A, t.B, t.C), S) && eq(dist(t.A, t.D), t.h),
      fig: fig({ A: t.A, B: t.B, C: t.C, D: t.D, E }, { s: 'A-B-C-A A-D B-E', ra: ['ADC', 'BEC'] }),
    }
  })
}

/** p. 116, ex. 30: AB = c, BC = c√3, ∠BAC = 60°: AC, the altitude BE and the kind of the triangle */
export function sixtyAngleTriangle(rng: Rng): Made {
  const c = int(rng, 4, 40), BC = c * R3, AC = 2 * c, BE = (c * R3) / 2
  const [n1, n2, n3] = pick(rng, ['ABC', 'MNP', 'DEF']).split('')
  const P: Record<string, Pt> = { [n1]: [0, 0], [n3]: [AC, 0], [n2]: [c / 2, BE] }
  const E = 'Q'
  P[E] = [c / 2, 0]
  return {
    text: `În triunghiul $${n1}${n2}${n3}$, $${n1}${n2} = ${c}$ cm, $${n2}${n3} = ${L(BC)}$ cm și $\\angle ${n2}${n1}${n3} = 60^\\circ$. Calculați lungimea laturii $${n1}${n3}$ și a înălțimii $${n2}${E}$, $${E} \\in ${n1}${n3}$, și stabiliți natura triunghiului.`,
    solution: lines(
      `În $\\triangle ${n1}${n2}${E}$, dreptunghic în $${E}$, cu $\\angle ${n1} = 60^\\circ$: $${n1}${E} = ${L(c / 2)}$ cm și $${n2}${E} = ${L(BE)}$ cm.`,
      `În $\\triangle ${n2}${E}${n3}$: $${E}${n3} = \\sqrt{${n2}${n3}^2 - ${n2}${E}^2} = ${L((3 * c) / 2)}$ cm, deci $${n1}${n3} = ${n1}${E} + ${E}${n3} = ${AC}$ cm.`,
      `Cum $${n1}${n2}^2 + ${n2}${n3}^2 = ${c * c} + ${3 * c * c} = ${4 * c * c} = ${n1}${n3}^2$, triunghiul este dreptunghic în $${n2}$ (reciproca teoremei lui Pitagora).`,
    ),
    verify: () => eq(dist(P[n1], P[n2]), c) && eq(dist(P[n2], P[n3]), BC) && eq(deg(P[n2], P[n1], P[n3]), 60) && eq(deg(P[n1], P[n2], P[n3]), 90) && eq(dist(P[n2], P[E]), BE),
    fig: fig(P, { s: `${n1}-${n2}-${n3}-${n1} ${n2}-${E}`, ra: [`${n2}${E}${n3}`] }),
  }
}

/** p. 124, ex. 47, p. 117 ex. 49: the right triangle with an angle of 15° */
export function fifteenDegrees(rng: Rng): Made {
  const w = int(rng, 1, 15), u = 4 * w
  const AB = u, AC = u * (2 + R3), BC = u * (Math.sqrt(6) + R2), AD = w * (Math.sqrt(6) + R2)
  const t = rightAt(AB, AC)
  const E = foot(t.A, t.B, t.C)
  const askArea = rng() < 0.5
  const givenAC = rng() < 0.5
  const R6 = Math.sqrt(6)
  return {
    text: `Fie ${RIGHT}, $\\angle ${givenAC ? 'C' : 'B'} = ${givenAC ? 15 : 75}^\\circ$ și $AB = ${u}$ cm. ${askArea ? 'Calculați lungimea înălțimii din $A$ și aria triunghiului.' : 'Calculați perimetrul triunghiului.'} Se folosesc: $\\sin 15^\\circ = \\frac{\\sqrt{6} - \\sqrt{2}}{4}$, $\\sin 75^\\circ = \\frac{\\sqrt{6} + \\sqrt{2}}{4}$, $\\operatorname{tg} 75^\\circ = 2 + \\sqrt{3}$.`,
    solution: lines(
      `$\\angle B = 75^\\circ$ și $\\angle C = 15^\\circ$, iar $AC = AB \\cdot \\operatorname{tg} B = ${u}(2 + \\sqrt{3}) = ${sumTex(2 * u, u * R3)}$ cm.`,
      askArea
        ? `Fie $AD \\perp BC$. În $\\triangle ADB$: $AD = AB \\cdot \\sin 75^\\circ = ${u} \\cdot \\frac{\\sqrt{6} + \\sqrt{2}}{4} = ${sumTex(w * R6, w * R2)}$ cm. Aria: $\\frac{AB \\cdot AC}{2} = ${sumTex((u * 2 * u) / 2, (u * u * R3) / 2)}$ cm².`
        : `$BC = \\frac{AB}{\\sin C} = \\frac{4 \\cdot ${u}}{\\sqrt{6} - \\sqrt{2}} = ${u}(\\sqrt{6} + \\sqrt{2})$ cm. $P = AB + AC + BC = ${sumTex(u, 2 * u, u * R3, u * R6, u * R2)}$ cm.`,
    ),
    verify: () => eq(deg(t.A, t.C, t.B), 15) && eq(deg(t.A, t.B, t.C), 75) && eq(dist(t.B, t.C), BC) && eq(dist(t.A, E), AD) && eq(dist(t.A, t.C), AC),
    fig: fig({ A: t.A, B: t.B, C: t.C, D: E }, { s: 'A-B-C-A A-D', ra: ['BAC', 'ADC'] }),
  }
}

// ═════════════════════════════ quadrilaterals solved with trigonometry ═════════════════════════════

/** p. 115, ex. 5: a right trapezoid from its height and tg C: the slanted side */
export function trapezoidSlantTan(rng: Rng): Made {
  const [p, q, r] = pick(rng, [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]])
  const k = int(rng, 1, r === 5 ? 9 : 3)
  const h = p * k, proj = q * k, DC = r * k, AD = int(rng, 4, 30), BC = AD + proj
  const P: Record<string, Pt> = { B: [0, 0], C: [BC, 0], A: [0, h], D: [AD, h], E: [AD, 0] }
  const decimal = [4, 5].includes(q) && rng() < 0.6
  const rtex = decimal ? dec(p / q) : frac(p, q)
  return {
    text: `În trapezul dreptunghic $ABCD$, cu $AD \\parallel BC$, $AD < BC$ și $\\angle A = \\angle B = 90^\\circ$, înălțimea este de $${h}$ cm, iar $\\operatorname{tg} C = ${rtex}$. Calculați lungimea laturii $DC$.`,
    solution: lines(
      `Fie $DE \\perp BC$, $E \\in BC$. Atunci $ABED$ este dreptunghi, deci $DE = AB = ${h}$ cm.`,
      `În $\\triangle DEC$: $\\operatorname{tg} C = \\frac{DE}{EC}$, deci $EC = ${h} : ${frac(p, q)} = ${proj}$ cm.`,
      `Din teorema lui Pitagora, $DC = \\sqrt{DE^2 + EC^2} = \\sqrt{${h * h} + ${proj * proj}} = ${DC}$ cm.`,
    ),
    verify: () => eq(Math.tan(deg(P.D, P.C, P.B) * RAD), p / q) && eq(dist(P.D, P.C), DC) && eq(dist(P.A, P.B), h) && P.D[0] < P.C[0],
    fig: fig(P, { s: 'A-B-C-D-A D-E', ra: ['DAB', 'ABC', 'DEC'] }),
  }
}

/** p. 116, ex. 31, p. 119 test 3.3: a right trapezoid from a base, the height and an acute angle */
export function rightTrapezoidAngle(rng: Rng): Made {
  const al = pick(rng, [30, 45, 60]), flip = rng() < 0.5
  return attempt(() => {
    const h = al === 60 ? 3 * int(rng, 2, 8) : int(rng, 3, 16)
    const S = al === 45 ? int(rng, 4, 24) : int(rng, 2, 14) * R3
    const proj = h / Math.tan(al * RAD), slant = h / Math.sin(al * RAD), Lg = S + proj
    const d1 = Math.hypot(h, flip ? Lg : S), d2 = Math.hypot(h, flip ? S : Lg)
    const short = flip ? 'AB' : 'CD', long = flip ? 'CD' : 'AB', X = flip ? 'C' : 'B', E = 'E'
    const P: Record<string, Pt> = flip
      ? { A: [0, h], B: [S, h], C: [Lg, 0], D: [0, 0], E: [S, 0] }
      : { A: [0, 0], B: [Lg, 0], C: [S, h], D: [0, h], E: [S, 0] }
    const foot0 = flip ? 'B' : 'C'
    return {
      text: `Trapezul dreptunghic $ABCD$ are $AB \\parallel CD$, $${long} > ${short}$, $\\angle A = \\angle D = 90^\\circ$ și $\\angle ${X} = ${al}^\\circ$. Știind că $${short} = ${L(S)}$ cm și $AD = ${h}$ cm, calculați perimetrul trapezului și lungimile diagonalelor $AC$ și $BD$.`,
      solution: lines(
        `Ducem înălțimea $${foot0}${E} \\perp ${long}$, $${E} \\in ${long}$. Obținem un dreptunghi, deci $${foot0}${E} = AD = ${h}$ cm și $${flip ? 'DE' : 'AE'} = ${short} = ${L(S)}$ cm.`,
        `În $\\triangle ${foot0}${E}${X}$: $${E}${X} = \\frac{${foot0}${E}}{\\operatorname{tg} ${al}^\\circ} = ${L(proj)}$ cm și $BC = \\frac{${foot0}${E}}{\\sin ${al}^\\circ} = ${L(slant)}$ cm.`,
        `$${long} = ${sumTex(S, proj)}$ cm, deci $P = ${sumTex(S, S, proj, slant, h)}$ cm.`,
        `$AC = \\sqrt{AD^2 + DC^2} = ${L(d1)}$ cm și $BD = \\sqrt{AD^2 + AB^2} = ${L(d2)}$ cm.`,
      ),
      verify: () => eq(deg(flip ? P.D : P.A, P[X], P[flip ? 'B' : 'C']), al)
        && eq(dist(P.A, P.D), h) && eq(dist(P.B, P.C), slant) && eq(dist(P[short[0]], P[short[1]]), S) && eq(dist(P.A, P.C), d1) && eq(dist(P.B, P.D), d2),
      fig: fig(P, { s: `A-B-C-D-A ${foot0}-E`, ra: ['DAB', 'ADC', flip ? 'BEC' : 'CEB'] }),
    }
  })
}

/** p. 117, ex. 45, p. 118 test 1.2: a right trapezoid from both bases and an acute angle */
export function rightTrapezoidBases(rng: Rng): Made {
  return attempt(() => {
    const al = pick(rng, [45, 60])
    const S = int(rng, 3, 20), proj = int(rng, 3, 24), Lg = S + proj
    const h = proj * Math.tan(al * RAD), slant = proj / Math.cos(al * RAD)
    const d1 = Math.hypot(h, S), d2 = Math.hypot(h, Lg)
    const P: Record<string, Pt> = { A: [0, 0], B: [Lg, 0], C: [S, h], D: [0, h], E: [S, 0] }
    return {
      text: `Fie $ABCD$ un trapez dreptunghic cu $AB \\parallel CD$, $AB > CD$, $\\angle A = \\angle D = 90^\\circ$ și $\\angle B = ${al}^\\circ$. Știind că $AB = ${Lg}$ cm și $CD = ${S}$ cm, calculați perimetrul trapezului și lungimile diagonalelor.`,
      solution: lines(
        `Ducem $CE \\perp AB$: $AE = CD = ${S}$ cm, deci $EB = ${Lg} - ${S} = ${proj}$ cm.`,
        `În $\\triangle CEB$: $CE = EB \\cdot \\operatorname{tg} ${al}^\\circ = ${L(h)}$ cm și $BC = \\frac{EB}{\\cos ${al}^\\circ} = ${L(slant)}$ cm, iar $AD = CE$.`,
        `$P = AB + BC + CD + DA = ${sumTex(Lg, slant, S, h)}$ cm.`,
        `$AC = \\sqrt{AD^2 + CD^2} = ${L(d1)}$ cm și $BD = \\sqrt{AD^2 + AB^2} = ${L(d2)}$ cm.`,
      ),
      verify: () => eq(deg(P.A, P.B, P.C), al) && eq(dist(P.B, P.C), slant) && eq(dist(P.A, P.D), h) && eq(dist(P.A, P.C), d1) && eq(dist(P.B, P.D), d2) && eq(dist(P.C, P.D), S),
      fig: fig(P, { s: 'A-B-C-D-A C-E', ra: ['DAB', 'ADC', 'CEB'] }),
    }
  })
}

/** the isosceles trapezoid with AB > CD, legs `leg` at `al` to AB, short base S */
function isoTrap(rng: Rng) {
  const al = pick(rng, [30, 45, 60]), j = int(rng, 2, 14)
  const leg = al === 45 ? j * R2 : 2 * j
  const S = al === 30 ? int(rng, 2, 12) * R3 : int(rng, 4, 24)
  const dx = leg * Math.cos(al * RAD), h = leg * Math.sin(al * RAD), Lg = S + 2 * dx
  const diag = Math.hypot(Lg - dx, h)
  const P: Record<string, Pt> = { A: [0, 0], B: [Lg, 0], C: [Lg - dx, h], D: [dx, h], M: [dx, 0], N: [Lg - dx, 0] }
  const ok = () => eq(deg(P.B, P.A, P.D), al) && eq(deg(P.A, P.B, P.C), al) && eq(dist(P.A, P.D), leg) && eq(dist(P.B, P.C), leg) && eq(dist(P.C, P.D), S) && eq(dist(P.A, P.C), diag) && eq(dist(P.B, P.D), diag)
  return { al, leg, S, dx, h, Lg, diag, P, ok }
}
const trapFig = (P: Record<string, Pt>) => fig(P, { s: 'A-B-C-D-A D-M C-N', ra: ['DMB', 'CNA'] })

/** p. 117, ex. 41, p. 118 test 1.2: the big base and the diagonals of an isosceles trapezoid */
export function isoTrapezoidBase(rng: Rng): Made {
  return attempt(() => {
    const t = isoTrap(rng)
    return {
      text: `Trapezul isoscel $ABCD$, cu $AB \\parallel CD$ și $AB > CD$, are $\\angle A = \\angle B = ${t.al}^\\circ$, baza mică $CD = ${L(t.S)}$ cm și latura neparalelă $BC = ${L(t.leg)}$ cm. Calculați lungimea bazei mari $AB$, perimetrul trapezului și lungimile diagonalelor.`,
      solution: lines(
        `Fie $DM \\perp AB$ și $CN \\perp AB$. Triunghiurile $ADM$ și $BCN$ sunt congruente, deci $AM = NB = BC \\cdot \\cos ${t.al}^\\circ = ${L(t.dx)}$ cm, $CN = BC \\cdot \\sin ${t.al}^\\circ = ${L(t.h)}$ cm și $MN = CD$.`,
        `$AB = CD + 2 \\cdot AM = ${sumTex(t.S, 2 * t.dx)}$ cm, deci $P = ${sumTex(t.S, t.S, 2 * t.dx, 2 * t.leg)}$ cm.`,
        `$AN = AB - NB = ${sumTex(t.S, t.dx)}$ cm, iar $AC = BD = \\sqrt{AN^2 + CN^2} = ${L(t.diag)}$ cm.`,
      ),
      verify: () => t.ok() && eq(dist(t.P.A, t.P.B), t.Lg),
      fig: trapFig(t.P),
    }
  })
}

/** p. 117, ex. 44: from the big base and the leg: CD, the diagonals and the parts AO, CO */
export function isoTrapezoidCrossing(rng: Rng): Made {
  return attempt(() => {
    const t = isoTrap(rng)
    const AO = (t.diag * t.Lg) / (t.Lg + t.S), CO = (t.diag * t.S) / (t.Lg + t.S)
    const O: Pt = [t.Lg / 2, (t.h * t.Lg) / (t.Lg + t.S)]
    return {
      text: `Fie $ABCD$ un trapez isoscel cu $AB \\parallel CD$, $AD = BC = ${L(t.leg)}$ cm, $\\angle A = ${t.al}^\\circ$ și $AB = ${sumTex(t.S, 2 * t.dx)}$ cm. Diagonalele se intersectează în $O$. Calculați lungimea laturii $CD$, a diagonalelor și a segmentelor $AO$ și $CO$.`,
      solution: lines(
        `Fie $DM \\perp AB$: $AM = AD \\cdot \\cos ${t.al}^\\circ = ${L(t.dx)}$ cm, $DM = AD \\cdot \\sin ${t.al}^\\circ = ${L(t.h)}$ cm. Din simetrie, $CD = AB - 2 \\cdot AM = ${L(t.S)}$ cm.`,
        `$AC = BD = \\sqrt{(AB - AM)^2 + DM^2} = ${L(t.diag)}$ cm.`,
        `Din $\\triangle AOB \\sim \\triangle COD$: $\\frac{AO}{OC} = \\frac{AB}{CD}$, deci $AO = BO = \\frac{AB}{AB + CD} \\cdot AC = ${L(AO)}$ cm și $CO = DO = ${L(CO)}$ cm.`,
      ),
      verify: () => t.ok() && eq(dist(t.P.A, O), AO) && eq(dist(O, t.P.C), CO) && eq(dist(t.P.B, O), AO) && Math.abs((t.P.C[0] - t.P.A[0]) * (O[1] - t.P.A[1]) - (t.P.C[1] - t.P.A[1]) * (O[0] - t.P.A[0])) < 1e-6,
      fig: fig({ A: t.P.A, B: t.P.B, C: t.P.C, D: t.P.D, O }, { s: 'A-B-C-D-A A-C B-D' }),
    }
  })
}

/** p. 117, ex. 42, 43: the trapezoid with three equal sides and base angles of 60° */
export function halfHexagonTrapezoid(rng: Rng): Made {
  const a = 2 * int(rng, 3, 30)
  const second = rng() < 0.5
  const P: Record<string, Pt> = { A: [0, 0], B: [2 * a, 0], C: [(3 * a) / 2, (a * R3) / 2], D: [a / 2, (a * R3) / 2] }
  const diag = a * R3
  return {
    text: second
      ? `Trapezul isoscel $ABCD$, cu $AB \\parallel CD$ și $AB > CD$, are $AD = DC = BC = ${a}$ cm și $\\angle CAB = 30^\\circ$. Calculați lungimea bazei mari $AB$ și lungimile diagonalelor.`
      : `Trapezul isoscel $ABCD$, cu $AB \\parallel CD$, are $\\angle A = \\angle B = 60^\\circ$ și diagonala $AC \\perp BC$. Știind că $BC = ${a}$ cm, calculați perimetrul trapezului și lungimile diagonalelor.`,
    solution: lines(
      second
        ? `Cum $AD = DC$, $\\angle DCA = \\angle DAC$; iar $\\angle DCA = \\angle CAB = 30^\\circ$ (alterne interne). Deci $\\angle A = 60^\\circ = \\angle B$ și $\\angle ACB = 180^\\circ - 30^\\circ - 60^\\circ = 90^\\circ$.`
        : `În $\\triangle ACB$, dreptunghic în $C$, $\\angle B = 60^\\circ$, deci $\\angle CAB = 30^\\circ$.`,
      `Cateta opusă unghiului de $30^\\circ$ este jumătate din ipotenuză: $AB = 2 \\cdot BC = ${2 * a}$ cm, iar $AC = BD = BC \\cdot \\sqrt{3} = ${L(diag)}$ cm.`,
      second ? '' : `$CD = AD = BC = ${a}$ cm (din $\\triangle ADC$ isoscel, cu $\\angle DAC = \\angle DCA = 30^\\circ$), deci $P = ${2 * a} + 3 \\cdot ${a} = ${5 * a}$ cm.`,
    ),
    verify: () => eq(dist(P.A, P.D), a) && eq(dist(P.C, P.D), a) && eq(dist(P.B, P.C), a) && eq(deg(P.C, P.A, P.B), 30) && eq(deg(P.A, P.C, P.B), 90) && eq(dist(P.A, P.C), diag) && eq(dist(P.A, P.B), 2 * a),
    fig: fig(P, { s: 'A-B-C-D-A A-C' }),
  }
}

/** p. 117, ex. 39: a right trapezoid whose diagonal BD halves ∠ABC = 60° */
export function bisectorDiagonalTrapezoid(rng: Rng): Made {
  const m = int(rng, 2, 30), AB = 3 * m, AD = AB / R3, BC = 2 * m
  const P: Record<string, Pt> = { A: [0, 0], B: [AB, 0], C: [BC, AD], D: [0, AD] }
  return {
    text: `În trapezul dreptunghic $ABCD$, cu $AB \\parallel CD$, $AB > CD$ și $\\angle A = \\angle D = 90^\\circ$, diagonala $BD$ este bisectoarea unghiului $ABC$. Știind că $AB = ${AB}$ cm și $\\angle ABC = 60^\\circ$, calculați perimetrul trapezului.`,
    solution: lines(
      `$\\angle ABD = \\angle DBC = 30^\\circ$. În $\\triangle ABD$ (dreptunghic în $A$): $AD = AB \\cdot \\operatorname{tg} 30^\\circ = ${L(AD)}$ cm, $BD = 2 \\cdot AD = ${L(2 * AD)}$ cm.`,
      `$\\angle BDC = \\angle ABD = 30^\\circ$ (alterne interne), deci $\\triangle BCD$ este isoscel: $BC = CD$. Ducând înălțimea din $C$ pe $BD$: $BC = \\frac{BD : 2}{\\cos 30^\\circ} = ${BC}$ cm.`,
      `$P = AB + BC + CD + DA = ${sumTex(AB, BC, BC, AD)}$ cm.`,
    ),
    verify: () => eq(deg(P.A, P.B, P.C), 60) && eq(deg(P.A, P.B, P.D), 30) && eq(dist(P.B, P.C), BC) && eq(dist(P.C, P.D), BC) && eq(dist(P.A, P.D), AD),
    fig: fig(P, { s: 'A-B-C-D-A B-D', ra: ['DAB', 'ADC'] }),
  }
}

/** p. 115, ex. 8: a rhombus with the diagonal BD and ∠ADC of 60° or 120° */
export function rhombusDiagonalAngle(rng: Rng): Made {
  return attempt(() => {
    const th = pick(rng, [30, 60]), m = int(rng, 3, 16)
    const d = th === 60 ? m * Math.sqrt(pick(rng, [1, 2, 3, 5])) : m * Math.sqrt(pick(rng, [3, 6]))
    const AO = d * Math.tan(th * RAD), side = d / Math.cos(th * RAD)
    const P: Record<string, Pt> = { A: [-AO, 0], B: [0, d], C: [AO, 0], D: [0, -d], O: [0, 0] }
    return {
      text: `În rombul $ABCD$, $BD = ${L(2 * d)}$ cm și $\\angle ADC = ${2 * th}^\\circ$. Calculați lungimea diagonalei $AC$ și perimetrul rombului.`,
      solution: lines(
        `Diagonalele rombului sunt perpendiculare, se înjumătățesc și sunt bisectoare ale unghiurilor. Deci, cu $AC \\cap BD = \\{O\\}$: $\\angle ADO = ${th}^\\circ$, $DO = ${L(d)}$ cm și $\\angle AOD = 90^\\circ$.`,
        `În $\\triangle AOD$: $AO = DO \\cdot \\operatorname{tg} ${th}^\\circ = ${L(AO)}$ cm și $AD = \\frac{DO}{\\cos ${th}^\\circ} = ${L(side)}$ cm.`,
        `$AC = 2 \\cdot AO = ${L(2 * AO)}$ cm și $P = 4 \\cdot AD = ${L(4 * side)}$ cm.`,
      ),
      verify: () => eq(deg(P.A, P.D, P.C), 2 * th) && eq(dist(P.B, P.D), 2 * d) && eq(dist(P.A, P.C), 2 * AO) && eq(dist(P.A, P.B), side) && eq(dist(P.C, P.D), side),
      fig: fig(P, { s: 'A-B-C-D-A A-C B-D', ra: ['AOD'] }),
    }
  })
}

/** p. 117, ex. 40: a rhombus with the side and AO/DO */
export function rhombusHalfDiagonals(rng: Rng): Made {
  return attempt(() => {
    const special3 = rng() < 0.4
    const [p, q] = special3 ? pick(rng, [[R3, 1], [1, R3]]) : pick(rng, [[2, 1], [3, 1], [3, 2], [4, 3], [1, 2], [2, 3], [3, 4]])
    const t = int(rng, 2, 16)
    const side = special3 ? 2 * t : t * Math.sqrt(p * p + q * q)
    const unit = side / Math.hypot(p, q), AO = p * unit, DO = q * unit
    const ratio = special3 ? (p > q ? '\\sqrt{3}' : '\\frac{\\sqrt{3}}{3}') : frac(p, q)
    const P: Record<string, Pt> = { A: [-AO, 0], B: [0, DO], C: [AO, 0], D: [0, -DO], O: [0, 0] }
    return {
      text: `În rombul $ABCD$, latura are lungimea $AB = ${L(side)}$ cm și $\\frac{AO}{DO} = ${ratio}$, unde $AC \\cap BD = \\{O\\}$. Calculați lungimile diagonalelor rombului.`,
      solution: lines(
        `Diagonalele sunt perpendiculare, deci în $\\triangle AOD$ avem $AO^2 + DO^2 = AD^2$.`,
        special3
          ? `$\\operatorname{tg}(\\angle ADO) = \\frac{AO}{DO} = ${ratio}$, deci $\\angle ADO = ${p > q ? 60 : 30}^\\circ$, $AO = AD \\cdot \\sin ${p > q ? 60 : 30}^\\circ = ${L(AO)}$ cm și $DO = AD \\cdot \\cos ${p > q ? 60 : 30}^\\circ = ${L(DO)}$ cm.`
          : `Notăm $AO = ${p === 1 ? '' : p}k$ și $DO = ${q === 1 ? '' : q}k$. Atunci $${p * p + q * q}k^2 = (${L(side)})^2$, deci $k = ${L(unit)}$, $AO = ${L(AO)}$ cm și $DO = ${L(DO)}$ cm.`,
        `$AC = 2 \\cdot AO = ${L(2 * AO)}$ cm și $BD = 2 \\cdot DO = ${L(2 * DO)}$ cm.`,
      ),
      verify: () => eq(dist(P.A, P.B), side) && eq(dist(P.O, P.A) / dist(P.O, P.D), p / q) && eq(dist(P.A, P.C), 2 * AO) && eq(dist(P.B, P.D), 2 * DO),
      fig: fig(P, { s: 'A-B-C-D-A A-C B-D', ra: ['AOD'] }),
    }
  })
}

/** p. 116, ex. 23: the side of the rhombus is the geometric mean of the diagonals */
export function rhombusGeometricMean(rng: Rng): Made {
  const s = 2 * int(rng, 2, 40)
  const d1 = s * 2 * Math.sin(15 * RAD), d2 = s * 2 * Math.cos(15 * RAD)
  const [A, B, C, D] = pick(rng, ['ABCD', 'MNPQ', 'EFGH']).split('')
  const P: Record<string, Pt> = { [A]: [-d2 / 2, 0], [B]: [0, d1 / 2], [C]: [d2 / 2, 0], [D]: [0, -d1 / 2] }
  return {
    text: `Latura rombului $${A}${B}${C}${D}$ are lungimea $${s}$ cm și este media geometrică a lungimilor diagonalelor. Calculați măsurile unghiurilor rombului.`,
    solution: lines(
      `$${s}^2 = d_1 \\cdot d_2$, iar aria rombului este $\\mathcal{A} = \\frac{d_1 \\cdot d_2}{2} = \\frac{${s * s}}{2} = ${(s * s) / 2}$ cm².`,
      `Aria se poate scrie și $\\mathcal{A} = ${s}^2 \\cdot \\sin ${A}$ (de două ori aria triunghiului $${A}${B}${D}$). Deci $\\sin ${A} = \\frac{1}{2}$, iar unghiul ascuțit al rombului are $30^\\circ$.`,
      `Unghiurile rombului sunt: $30^\\circ$, $150^\\circ$, $30^\\circ$, $150^\\circ$. (Diagonalele au lungimile $${s / 2}(\\sqrt{6} + \\sqrt{2})$ cm și $${s / 2}(\\sqrt{6} - \\sqrt{2})$ cm.)`,
    ),
    verify: () => eq(dist(P[A], P[B]), s) && eq(dist(P[A], P[C]) * dist(P[B], P[D]), s * s) && eq(deg(P[B], P[A], P[D]), 30) && eq(deg(P[A], P[B], P[C]), 150),
    fig: fig(P, { s: `${A}-${B}-${C}-${D}-${A} ${A}-${C} ${B}-${D}` }),
  }
}

/** p. 116, ex. 28: the altitude from B onto the diagonal of a rectangle */
export function rectangleAltitude(rng: Rng): Made {
  const k = int(rng, 1, 15), flip = rng() < 0.5
  const a = (flip ? 3 : 4) * k, b = (flip ? 4 : 3) * k, c = 5 * k
  const BE = (a * b) / c
  const P: Record<string, Pt> = { A: [0, 0], B: [a, 0], C: [a, b], D: [0, b] }
  P.E = foot(P.B, P.A, P.C)
  return {
    text: `Fie dreptunghiul $ABCD$, cu $AB = ${a}$ cm și $BC = ${b}$ cm. Se duce $BE \\perp AC$, $E \\in AC$. Calculați lungimile segmentelor $AC$ și $BE$, $\\cos(\\angle ABE)$ și $\\sin(\\angle ACB)$.`,
    solution: lines(
      `În $\\triangle ABC$, dreptunghic în $B$: $AC = \\sqrt{AB^2 + BC^2} = \\sqrt{${a * a} + ${b * b}} = ${c}$ cm.`,
      `$BE = \\frac{AB \\cdot BC}{AC} = \\frac{${a} \\cdot ${b}}{${c}} = ${dec(BE)}$ cm.`,
      `$\\angle ABE = \\angle ACB$ (complementare cu $\\angle BAC$), deci $\\cos(\\angle ABE) = \\cos(\\angle ACB) = \\frac{BC}{AC} = ${frac(b, c)}$, iar $\\sin(\\angle ACB) = \\frac{AB}{AC} = ${frac(a, c)}$.`,
    ),
    verify: () => eq(dist(P.A, P.C), c) && eq(dist(P.B, P.E), BE) && eq(Math.cos(deg(P.A, P.B, P.E) * RAD), b / c) && eq(Math.sin(deg(P.A, P.C, P.B) * RAD), a / c),
    fig: fig(P, { s: 'A-B-C-D-A A-C B-E', ra: ['ABC', 'BEC'] }),
  }
}

/** p. 118, ex. 57: a point M inside the square with AM and ∠DAM = 60°, then the perpendicular on AM */
export function squareInnerPoint(rng: Rng): Made {
  return attempt(() => {
    const s = pick(rng, [12, 18, 24, 30, 36, 42, 48]), m = 2 * int(rng, Math.floor(s / 5), Math.floor(s / 2))
    const A: Pt = [0, 0], B: Pt = [s, 0], C: Pt = [s, s], D: Pt = [0, s]
    const M: Pt = [m * Math.sin(60 * RAD), m * Math.cos(60 * RAD)]
    // the line through M perpendicular to AM, cut by AB (y = 0) and DC (y = s)
    const at = (y: number): Pt => [M[0] - ((y - M[1]) * M[1]) / M[0], y]
    const N = at(0), P = at(s)
    if (N[0] > s - 1e-9 || P[0] < 1e-9 || M[0] > s) throw new Bad('outside the square')
    const DM = dist(D, M), PN = s / Math.sin(60 * RAD)
    return {
      text: `Fie $ABCD$ un pătrat cu latura de $${s}$ cm. În interiorul lui se consideră punctul $M$, astfel încât $AM = ${m}$ cm și $\\angle DAM = 60^\\circ$. a) Determinați lungimea segmentului $DM$. b) Perpendiculara în $M$ pe $AM$ taie laturile $AB$ și $DC$ în $N$, respectiv $P$. Determinați lungimea segmentului $PN$.`,
      solution: lines(
        `a) Fie $MQ \\perp AD$. În $\\triangle AMQ$: $AQ = AM \\cdot \\cos 60^\\circ = ${m / 2}$ cm, $MQ = AM \\cdot \\sin 60^\\circ = ${L(M[0])}$ cm. Atunci $DQ = ${s} - ${m / 2} = ${s - m / 2}$ cm și $DM = \\sqrt{DQ^2 + MQ^2} = ${L(DM)}$ cm.`,
        `b) $\\angle DAM = 60^\\circ$, deci $\\angle MAN = 30^\\circ$, iar în $\\triangle AMN$ (dreptunghic în $M$) $\\angle ANM = 60^\\circ$. Fie $PT \\perp AB$, $T \\in AB$: $PT = ${s}$ cm și $\\angle PNT = 60^\\circ$, deci $PN = \\frac{PT}{\\sin 60^\\circ} = ${L(PN)}$ cm.`,
      ),
      verify: () => eq(deg(D, A, M), 60) && eq(dist(A, M), m) && eq(dist(D, M), DM) && eq(dist(P, N), PN) && Math.abs((N[0] - M[0]) * M[0] + (N[1] - M[1]) * M[1]) < 1e-7,
      fig: fig({ A, B, C, D, M, N, P }, { s: 'A-B-C-D-A A-M N-P D-M', ra: ['AMP'] }),
    }
  })
}

// ═════════════════════════════ area of a triangle (lesson 6) ═════════════════════════════

/** p. 121, ex. 1 b, 2 a, b, 3, 4: the area from the usual formulas */
export function areaSimple(rng: Rng): Made {
  const kind = int(rng, 0, 4)
  if (kind === 0) {
    const b = int(rng, 5, 30), h = int(rng, 3, 24)
    const A: Pt = [b * (0.3 + rng() * 0.4), h], B: Pt = [0, 0], C: Pt = [b, 0]
    const D: Pt = [A[0], 0]
    return {
      text: `Calculați aria unui triunghi care are o latură de $${b}$ cm și înălțimea corespunzătoare ei de $${h}$ cm.`,
      solution: `$\\mathcal{A} = \\frac{b \\cdot h}{2} = \\frac{${b} \\cdot ${h}}{2} = ${frac(b * h, 2)}$ cm².`,
      verify: () => eq(areaOf(A, B, C), (b * h) / 2),
      fig: fig({ A, B, C, D }, { s: 'A-B-C-A A-D', ra: ['ADC'] }),
    }
  }
  if (kind === 1) {
    const s = int(rng, 3, 30)
    const P = { A: [s / 2, (s * R3) / 2] as Pt, B: [0, 0] as Pt, C: [s, 0] as Pt }
    const area = (s * s * R3) / 4
    return {
      text: `Calculați aria unui triunghi echilateral cu latura de $${s}$ cm.`,
      solution: `$\\mathcal{A} = \\frac{l^2 \\sqrt{3}}{4} = \\frac{${s * s}\\sqrt{3}}{4} = ${L(area)}$ cm².`,
      verify: () => eq(areaOf(P.A, P.B, P.C), area) && eq(dist(P.A, P.B), s),
      fig: fig(P, { s: 'A-B-C-A' }),
    }
  }
  if (kind === 2) {
    const [a, b, c] = pick(rng, PRIM), k = int(rng, 1, c >= 17 ? 3 : 6)
    const AB = c * k, AC = AB, BC = 2 * a * k, h = b * k
    const A: Pt = [0, h], B: Pt = [-BC / 2, 0], C: Pt = [BC / 2, 0]
    return {
      text: `Calculați aria triunghiului isoscel cu laturile congruente de $${AB}$ cm și baza de $${BC}$ cm.`,
      solution: lines(
        `Fie $AD$ înălțimea din vârf; $D$ este mijlocul bazei, deci $BD = ${BC / 2}$ cm și $AD = \\sqrt{${AB * AB} - ${(BC / 2) ** 2}} = ${h}$ cm.`,
        `$\\mathcal{A} = \\frac{BC \\cdot AD}{2} = \\frac{${BC} \\cdot ${h}}{2} = ${(BC * h) / 2}$ cm².`,
      ),
      verify: () => eq(dist(A, B), AB) && eq(dist(A, C), AC) && eq(areaOf(A, B, C), (BC * h) / 2),
      fig: fig({ A, B, C }, { s: 'A-B-C-A' }),
    }
  }
  if (kind === 3) {
    const r = pick(rng, [2, 3, 5, 6]), p = int(rng, 2, 12), q = int(rng, 2, 12)
    const a = p * Math.sqrt(r), b = q * Math.sqrt(r)
    const t = rightAt(a, b)
    return {
      text: `Calculați aria triunghiului dreptunghic cu catetele de $${L(a)}$ cm și $${L(b)}$ cm.`,
      solution: `$\\mathcal{A} = \\frac{c_1 \\cdot c_2}{2} = \\frac{${L(a)} \\cdot ${L(b)}}{2} = ${frac(p * q * r, 2)}$ cm².`,
      verify: () => eq(areaOf(t.A, t.B, t.C), (p * q * r) / 2),
      fig: rightFig(a, b),
    }
  }
  const hyp = 2 * int(rng, 5, 25), h = int(rng, 2, Math.floor(hyp / 2) - 1)
  const x = (hyp - Math.sqrt(hyp * hyp - 4 * h * h)) / 2
  const A: Pt = [x, h], B: Pt = [0, 0], C: Pt = [hyp, 0], D: Pt = [x, 0]
  return {
    text: `Calculați aria triunghiului dreptunghic cu ipotenuza de $${hyp}$ cm și înălțimea corespunzătoare ei de $${h}$ cm.`,
    solution: `Înălțimea corespunzătoare ipotenuzei dă direct aria: $\\mathcal{A} = \\frac{${hyp} \\cdot ${h}}{2} = ${(hyp * h) / 2}$ cm².`,
    verify: () => eq(deg(B, A, C), 90) && eq(areaOf(A, B, C), (hyp * h) / 2),
    fig: fig({ A, B, C, D }, { s: 'A-B-C-A A-D', ra: ['BAC', 'ADC'] }),
  }
}

/** p. 121, ex. 1 a, 2 d, 5, p. 122 ex. 12: two sides and the angle between them */
function areaBySine(rng: Rng, angles: number[]): Made {
  return attempt(() => {
    const g = pick(rng, angles)
    const side = () => int(rng, 3, 16) * Math.sqrt(pick(rng, [1, 1, 1, 2, 3, 6]))
    const x = side(), y = side()
    const at = pick(rng, ['A', 'B', 'C'])
    const [u, v] = ['A', 'B', 'C'].filter((c) => c !== at)
    const area = (x * y * Math.sin(g * RAD)) / 2
    const P: Record<string, Pt> = { [at]: [0, 0], [u]: [x, 0], [v]: [y * Math.cos(g * RAD), y * Math.sin(g * RAD)] }
    const n = (p: string, q: string) => [p, q].sort().join('')
    const supp = g > 90 ? ` $= \\sin ${180 - g}^\\circ$` : ''
    return {
      text: `Calculați aria triunghiului $ABC$, dacă $${n(at, u)} = ${L(x)}$ cm, $${n(at, v)} = ${L(y)}$ cm și $\\angle ${at} = ${g}^\\circ$.`,
      solution: lines(
        `Folosim formula ariei cu sinusul unghiului dintre laturi: $\\mathcal{A} = \\frac{1}{2} \\cdot ${n(at, u)} \\cdot ${n(at, v)} \\cdot \\sin ${at}$.`,
        `$\\sin ${g}^\\circ$${supp} $= ${L(Math.sin(g * RAD))}$.`,
        `$\\mathcal{A} = \\frac{1}{2} \\cdot ${L(x)} \\cdot ${L(y)} \\cdot ${L(Math.sin(g * RAD))} = ${L(area)}$ cm².`,
      ),
      verify: () => eq(areaOf(P.A, P.B, P.C), area) && eq(dist(P[at], P[u]), x) && eq(dist(P[at], P[v]), y) && eq(deg(P[u], P[at], P[v]), g),
      fig: fig(P, { s: 'A-B-C-A' }),
    }
  })
}
export function areaAcute(rng: Rng): Made {
  return areaBySine(rng, [30, 45, 60])
}
export function areaObtuse(rng: Rng): Made {
  return areaBySine(rng, [120, 135, 150])
}

/** p. 121, ex. 10: the isosceles triangle from its equal sides and altitude: area and perimeter */
export function isoscelesAreaPerimeter(rng: Rng): Made {
  const [a, b, c] = pick(rng, PRIM), k = int(rng, 1, c >= 17 ? 4 : 10)
  const leg = c * k, h = a * k, half = b * k, BC = 2 * half
  const A: Pt = [0, h], B: Pt = [-half, 0], C: Pt = [half, 0], D: Pt = [0, 0]
  return {
    text: `Fie triunghiul isoscel $ABC$, cu $AB = AC = ${leg}$ cm și înălțimea $AD = ${h}$ cm, $D \\in BC$. Calculați aria și perimetrul triunghiului.`,
    solution: lines(
      `În $\\triangle ADB$: $BD = \\sqrt{AB^2 - AD^2} = \\sqrt{${leg * leg} - ${h * h}} = ${half}$ cm, deci $BC = 2 \\cdot BD = ${BC}$ cm.`,
      `$\\mathcal{A} = \\frac{BC \\cdot AD}{2} = \\frac{${BC} \\cdot ${h}}{2} = ${(BC * h) / 2}$ cm², iar $P = 2 \\cdot ${leg} + ${BC} = ${2 * leg + BC}$ cm.`,
    ),
    verify: () => eq(dist(A, B), leg) && eq(dist(A, D), h) && eq(areaOf(A, B, C), (BC * h) / 2) && eq(dist(B, C), BC),
    fig: fig({ A, B, C, D }, { s: 'A-B-C-A A-D', ra: ['ADC'] }),
  }
}

/** p. 122, ex. 16, p. 123, ex. 24: from the base and the altitude: area, perimeter, the altitude BE and EC */
export function isoscelesBaseAltitude(rng: Rng): Made {
  return attempt(() => {
    const special3 = rng() < 0.6
    const u = int(rng, 3, 14)
    let BD: number, h: number
    if (special3) {
      BD = u * R3
      h = pick(rng, [u, 3 * u])
    } else {
      const [a, b] = pick(rng, PRIM), k = int(rng, 1, 4)
      BD = a * k
      h = b * k
    }
    const BC = 2 * BD, leg = Math.hypot(BD, h), area = BD * h, BE = (2 * area) / leg, EC = Math.sqrt(BC * BC - BE * BE)
    if (leg > 120) throw new Bad('too big')
    const A: Pt = [0, h], B: Pt = [-BD, 0], C: Pt = [BD, 0], D: Pt = [0, 0], E = foot(B, A, C)
    return {
      text: `În triunghiul isoscel $ABC$, cu $AB = AC$, latura $BC = ${L(BC)}$ cm, iar înălțimea $AD = ${L(h)}$ cm, $D \\in BC$. Calculați aria și perimetrul triunghiului. Dacă $BE \\perp AC$, $E \\in AC$, calculați $BE$ și $EC$.`,
      solution: lines(
        `$BD = BC : 2 = ${L(BD)}$ cm, $AB = \\sqrt{BD^2 + AD^2} = ${L(leg)}$ cm.`,
        `$\\mathcal{A} = \\frac{BC \\cdot AD}{2} = ${L(area)}$ cm², iar $P = 2 \\cdot AB + BC = ${sumTex(2 * leg, BC)}$ cm.`,
        `Din $\\mathcal{A} = \\frac{AC \\cdot BE}{2}$ rezultă $BE = \\frac{2\\mathcal{A}}{AC} = ${L(BE)}$ cm, iar în $\\triangle BEC$: $EC = \\sqrt{BC^2 - BE^2} = ${L(EC)}$ cm.`,
      ),
      verify: () => eq(dist(A, C), leg) && eq(areaOf(A, B, C), area) && eq(dist(B, E), BE) && eq(dist(E, C), EC),
      fig: fig({ A, B, C, D, E }, { s: 'A-B-C-A A-D B-E', ra: ['ADC', 'BEC'] }),
    }
  })
}

/** triangles with whole sides and a whole area */
const HERON: [number, number, number][] = [[13, 14, 15], [13, 20, 21], [10, 17, 21], [7, 15, 20], [9, 10, 17], [5, 29, 30], [17, 25, 26], [8, 15, 17], [6, 25, 29], [11, 13, 20], [12, 17, 25], [25, 39, 40]]

function sidePoints(AB: number, AC: number, BC: number): Record<'A' | 'B' | 'C', Pt> {
  const x = (AB * AB - AC * AC + BC * BC) / (2 * BC)
  return { A: [x, Math.sqrt(AB * AB - x * x)], B: [0, 0], C: [BC, 0] }
}
/** (4·area)² from the sides */
const heron16 = (a: number, b: number, c: number) => (a + b + c) * (-a + b + c) * (a - b + c) * (a + b - c)
const quarterRoot = (N: number) => {
  const [k, m] = rootParts(N)
  return surd(k, 4, m)
}

/** p. 121, ex. 1 c: Heron's formula */
export function heronArea(rng: Rng): Made {
  let a: number, b: number, c: number
  do {
    a = int(rng, 4, 18); b = int(rng, 4, 18); c = int(rng, 4, 18)
  } while (a >= b + c - 1 || b >= a + c - 1 || c >= a + b - 1 || (a === b && b === c))
  const t = sidePoints(a, b, c)
  const N = heron16(a, b, c), p = (a + b + c) / 2
  return {
    text: `Calculați aria triunghiului $ABC$, dacă $AB = ${a}$ cm, $AC = ${b}$ cm și $BC = ${c}$ cm.`,
    solution: lines(
      `Folosim formula lui Heron, cu semiperimetrul $p = ${frac(a + b + c, 2)}$ cm.`,
      `$\\mathcal{A} = \\sqrt{p(p - a)(p - b)(p - c)} = \\sqrt{${dec(p)} \\cdot ${dec(p - c)} \\cdot ${dec(p - b)} \\cdot ${dec(p - a)}} = ${quarterRoot(N)}$ cm².`,
    ),
    verify: () => eq(areaOf(t.A, t.B, t.C), Math.sqrt(N) / 4) && eq(dist(t.A, t.C), b) && eq(dist(t.A, t.B), a),
    fig: fig(t, { s: 'A-B-C-A' }),
  }
}

/** p. 123, ex. 29, 35: the area and the three altitudes from the sides */
export function heronAltitudes(rng: Rng): Made {
  const tri = pick(rng, HERON), k = int(rng, 1, 3)
  const [a, b, c] = [...tri].sort(() => rng() - 0.5).map((s) => s * k)
  const t = sidePoints(a, b, c)
  const area = rd(Math.sqrt(heron16(a, b, c)) / 4)
  const p = (a + b + c) / 2
  const h = (s: number) => frac(2 * area, s)
  const hA = (2 * area) / c, hB = (2 * area) / b, hC = (2 * area) / a
  return {
    text: `Laturile unui triunghi $ABC$ sunt $AB = ${a}$ cm, $AC = ${b}$ cm și $BC = ${c}$ cm. Calculați aria triunghiului și lungimile înălțimilor lui.`,
    solution: lines(
      `Semiperimetrul este $p = ${p}$ cm, deci, cu formula lui Heron, $\\mathcal{A} = \\sqrt{${p} \\cdot ${p - a} \\cdot ${p - b} \\cdot ${p - c}} = ${area}$ cm².`,
      `Înălțimile: $h_{BC} = \\frac{2\\mathcal{A}}{BC} = ${h(c)}$ cm, $h_{AC} = \\frac{2\\mathcal{A}}{AC} = ${h(b)}$ cm, $h_{AB} = \\frac{2\\mathcal{A}}{AB} = ${h(a)}$ cm.`,
    ),
    verify: () => eq(areaOf(t.A, t.B, t.C), area) && eq(dist(t.A, foot(t.A, t.B, t.C)), hA) && eq(dist(t.B, foot(t.B, t.A, t.C)), hB) && eq(dist(t.C, foot(t.C, t.A, t.B)), hC),
    fig: fig(t, { s: 'A-B-C-A' }),
  }
}

/** p. 123, ex. 28: sides proportional to three numbers, from the perimeter */
export function proportionalSidesArea(rng: Rng): Made {
  return attempt(() => {
    const [x, y, z] = pick(rng, [[8, 12, 16], [3, 4, 5], [13, 14, 15], [4, 5, 6], [2, 3, 4], [5, 5, 6], [5, 5, 8], [6, 8, 10], [7, 8, 9], [9, 10, 17], [3, 5, 7], [10, 17, 21]])
    const k = int(rng, 1, 6)
    const [a, b, c] = [x * k, y * k, z * k], P = a + b + c
    if (Math.max(a, b, c) > 60) throw new Bad('too big')
    const N = heron16(a, b, c), area = Math.sqrt(N) / 4
    const h = (s: number) => L((2 * area) / s)
    const t = sidePoints(a, b, c)
    return {
      text: `Un triunghi cu perimetrul de $${P}$ cm are lungimile laturilor proporționale cu numerele $${x}$, $${y}$ și $${z}$. Calculați: a) aria triunghiului; b) lungimile înălțimilor lui.`,
      solution: lines(
        `Laturile sunt $${x}k$, $${y}k$, $${z}k$, cu $${x + y + z}k = ${P}$, deci $k = ${k}$: laturile sunt $${a}$, $${b}$ și $${c}$ cm.`,
        `a) Cu formula lui Heron, $p = ${frac(P, 2)}$ cm și $\\mathcal{A} = ${quarterRoot(N)}$ cm².`,
        `b) $h_a = \\frac{2\\mathcal{A}}{a}$: ${[...new Set([a, b, c])].map((v) => `înălțimea pe ${[a, b, c].filter((w) => w === v).length > 1 ? 'fiecare latură' : 'latura'} de $${v}$ cm este $${h(v)}$ cm`).join(', ')}.`,
      ),
      verify: () => eq(a + b + c, P) && eq(areaOf(t.A, t.B, t.C), area) && eq(dist(t.A, foot(t.A, t.B, t.C)), (2 * area) / c),
      fig: fig(t, { s: 'A-B-C-A' }),
    }
  })
}

/** p. 122, ex. 19: the bisector from C: AD, the area, the ratio of the areas and CM */
export function bisectorAreaRatio(rng: Rng): Made {
  return attempt(() => {
    const [a, b, c] = pick(rng, PRIM), k = int(rng, 1, c >= 17 ? 3 : 8)
    const AB = a * k, AC = b * k, BC = c * k
    const AD = (AB * AC) / BC, AM = (AB * AC) / (AC + BC), CM = Math.hypot(AC, AM)
    const t = rightAt(AB, AC)
    const M: Pt = [AM, 0], D = foot(t.A, t.B, t.C)
    return {
      text: `Triunghiul dreptunghic $ABC$, cu $\\angle A = 90^\\circ$, are cateta $AB = ${AB}$ cm și ipotenuza $BC = ${BC}$ cm. Fie $AD \\perp BC$, $D \\in BC$, și $CM$ bisectoarea unghiului $C$, $M \\in AB$. Calculați $AD$, aria triunghiului $ABC$, raportul $\\frac{\\mathcal{A}_{AMC}}{\\mathcal{A}_{ABC}}$ și lungimea lui $CM$.`,
      solution: lines(
        `$AC = \\sqrt{BC^2 - AB^2} = ${AC}$ cm și $AD = \\frac{AB \\cdot AC}{BC} = ${frac(AB * AC, BC)}$ cm.`,
        `$\\mathcal{A}_{ABC} = \\frac{AB \\cdot AC}{2} = ${frac(AB * AC, 2)}$ cm².`,
        `Teorema bisectoarei: $\\frac{AM}{MB} = \\frac{AC}{BC}$, deci $\\frac{AM}{AB} = \\frac{AC}{AC + BC} = ${frac(AC, AC + BC)}$. Triunghiurile $AMC$ și $ABC$ au aceeași înălțime din $C$, deci $\\frac{\\mathcal{A}_{AMC}}{\\mathcal{A}_{ABC}} = \\frac{AM}{AB} = ${frac(AC, AC + BC)}$.`,
        `$AM = ${frac(AB * AC, AC + BC)}$ cm și $CM = \\sqrt{AC^2 + AM^2} = ${L(CM)}$ cm.`,
      ),
      verify: () => eq(deg(t.A, t.C, M), deg(M, t.C, t.B)) && eq(areaOf(t.A, M, t.C) / areaOf(t.A, t.B, t.C), AC / (AC + BC)) && eq(dist(t.C, M), CM) && eq(dist(t.A, D), AD),
      fig: fig({ A: t.A, B: t.B, C: t.C, D, M }, { s: 'A-B-C-A A-D C-M', ra: ['BAC', 'ADC'] }),
    }
  })
}

/** p. 122, ex. 20, 21, 23: the ratio of the segments of the hypotenuse (or of the legs) with the perimeter or the area */
export function rightRatioSides(rng: Rng): Made {
  const [x, y, z] = pick(rng, PRIM), kind = int(rng, 0, 2)
  const k = int(rng, 1, z >= 17 ? 3 : 8)
  const AB = x * k, AC = y * k, BC = z * k, per = AB + AC + BC, area = (AB * AC) / 2
  const given = kind === 1 ? `$\\frac{AB}{AC} = ${frac(x, y)}$ și perimetrul egal cu $${per}$ cm` : kind === 0 ? `$AD \\perp BC$, $D \\in BC$, $\\frac{BD}{CD} = ${frac(x * x, y * y)}$ și perimetrul egal cu $${per}$ cm` : `$AD \\perp BC$, $D \\in BC$, $\\frac{CD}{BD} = ${frac(y * y, x * x)}$ și aria egală cu $${area}$ cm²`
  const t = rightAt(AB, AC)
  const D = foot(t.A, t.B, t.C)
  const AD = (AB * AC) / BC
  const step = kind === 1
    ? `$AB = ${x}m$ și $AC = ${y}m$.`
    : `Din teorema catetei, $AB^2 = BD \\cdot BC$ și $AC^2 = CD \\cdot BC$, deci $\\frac{AB^2}{AC^2} = \\frac{BD}{CD} = ${frac(x * x, y * y)}$ și $\\frac{AB}{AC} = ${frac(x, y)}$. Deci $AB = ${x}m$, $AC = ${y}m$.`
  return {
    text: `Fie ${RIGHT}, ${given}. Calculați lungimile laturilor triunghiului, ${kind === 2 ? 'perimetrul și înălțimea din $A$' : 'aria triunghiului și înălțimea din $A$'}.`,
    solution: lines(
      step,
      `Din teorema lui Pitagora, $BC = \\sqrt{(${x}m)^2 + (${y}m)^2} = ${z}m$.`,
      kind === 2
        ? `Aria este $\\frac{AB \\cdot AC}{2} = ${frac(x * y, 2)}m^2 = ${area}$, deci $m^2 = ${k * k}$ și $m = ${k}$.`
        : `Perimetrul este $(${x} + ${y} + ${z})m = ${per}$, deci $m = ${k}$.`,
      `$AB = ${AB}$ cm, $AC = ${AC}$ cm, $BC = ${BC}$ cm; ${kind === 2 ? `perimetrul este $${per}$ cm` : `aria este $${frac(AB * AC, 2)}$ cm²`} și $AD = \\frac{AB \\cdot AC}{BC} = ${frac(AB * AC, BC)}$ cm.`,
    ),
    verify: () => eq(dist(t.B, D) / dist(D, t.C), (x * x) / (y * y)) && eq(dist(t.A, t.B) + dist(t.B, t.C) + dist(t.C, t.A), per) && eq(areaOf(t.A, t.B, t.C), area) && eq(dist(t.A, D), AD),
    fig: fig({ A: t.A, B: t.B, C: t.C, D }, { s: 'A-B-C-A A-D', ra: ['BAC', 'ADC'] }),
  }
}

/** p. 116, ex. 33: an obtuse angle of 120° or 135° at A: the three altitudes */
export function obtuseAltitudes(rng: Rng): Made {
  return attempt(() => {
    const A0 = pick(rng, [135, 135, 120])
    const a = int(rng, 4, 24), b = int(rng, 3, 20)
    const AB = a, AC = A0 === 135 ? b * R2 : b
    const BC = Math.sqrt(AB * AB + AC * AC - 2 * AB * AC * Math.cos(A0 * RAD))
    const area = (AB * AC * Math.sin(A0 * RAD)) / 2
    const hA = (2 * area) / BC, hB = (2 * area) / AC, hC = (2 * area) / AB
    const A: Pt = [0, 0], B: Pt = [AB, 0], C: Pt = [AC * Math.cos(A0 * RAD), AC * Math.sin(A0 * RAD)]
    return {
      text: `În triunghiul $ABC$, $\\angle A = ${A0}^\\circ$, $AB = ${AB}$ cm și $AC = ${L(AC)}$ cm. Calculați lungimile înălțimilor triunghiului $ABC$.`,
      solution: lines(
        `Din teorema cosinusului (unghi obtuz), $BC^2 = AB^2 + AC^2 + 2 \\cdot AB \\cdot AC \\cdot \\cos ${180 - A0}^\\circ = ${rd(BC * BC)}$, deci $BC = ${L(BC)}$ cm.`,
        `$\\mathcal{A} = \\frac{1}{2} \\cdot AB \\cdot AC \\cdot \\sin ${180 - A0}^\\circ = ${L(area)}$ cm².`,
        `Înălțimile: pe $BC$: $\\frac{2\\mathcal{A}}{BC} = ${L(hA)}$ cm; pe $AC$: $\\frac{2\\mathcal{A}}{AC} = ${L(hB)}$ cm; pe $AB$: $\\frac{2\\mathcal{A}}{AB} = ${L(hC)}$ cm.`,
      ),
      verify: () => eq(dist(B, C), BC) && eq(deg(B, A, C), A0) && eq(dist(A, foot(A, B, C)), hA) && eq(dist(B, foot(B, A, C)), hB) && eq(dist(C, foot(C, A, B)), hC),
      fig: fig({ A, B, C }, { s: 'A-B-C-A' }),
    }
  })
}

/** p. 119, test 2.3: the obtuse angle of 135° at B: AD falls outside, tg C and sin A */
export function obtuseAtB(rng: Rng): Made {
  return attempt(() => {
    const a = int(rng, 2, 24), m = pick(rng, [1, 2, 3])
    const AB = a * R2, BC = m * a, DC = a + BC, AC = Math.hypot(a, DC)
    const A: Pt = [0, a], D: Pt = [0, 0], B: Pt = [a, 0], C: Pt = [DC, 0]
    const tanC = a / DC, sinA = (BC * Math.SQRT1_2) / AC
    return {
      text: `În triunghiul $ABC$, $\\angle ABC = 135^\\circ$, $AB = ${L(AB)}$ cm și $BC = ${BC}$ cm. Fie $AD \\perp BC$, $D \\in BC$. Calculați: a) lungimea segmentului $AD$; b) lungimea laturii $AC$; c) $\\operatorname{tg} C$ și $\\sin A$.`,
      solution: lines(
        `Unghiul $B$ este obtuz, deci $D$ este pe prelungirea lui $CB$ și $\\angle ABD = 45^\\circ$. a) În $\\triangle ADB$: $AD = DB = AB \\cdot \\sin 45^\\circ = ${a}$ cm.`,
        `b) $DC = DB + BC = ${a} + ${BC} = ${DC}$ cm, iar $AC = \\sqrt{AD^2 + DC^2} = ${L(AC)}$ cm.`,
        `c) $\\operatorname{tg} C = \\frac{AD}{DC} = ${L(tanC)}$. Aria: $\\frac{BC \\cdot AD}{2} = \\frac{AB \\cdot AC \\cdot \\sin A}{2}$, deci $\\sin A = \\frac{BC \\cdot AD}{AB \\cdot AC} = ${L(sinA)}$.`,
      ),
      verify: () => eq(deg(A, B, C), 135) && eq(dist(A, B), AB) && eq(dist(A, C), AC) && eq(Math.tan(deg(A, C, B) * RAD), tanC) && eq(Math.sin(deg(B, A, C) * RAD), sinA),
      fig: fig({ A, B, C, D }, { s: 'A-B-C-A A-D D-B', ra: ['ADB'] }),
    }
  })
}

/** p. 118, test 1.3: the isosceles triangle: the altitude BE, the perimeter and the orthocentre */
export function isoscelesOrthocenter(rng: Rng): Made {
  return attempt(() => {
    const beta = pick(rng, [30, 45, 60]), j = int(rng, 1, 8)
    const BD = beta === 60 ? 3 * j : 6 * j, BC = 2 * BD
    const AD = BD * Math.tan(beta * RAD), AB = BD / Math.cos(beta * RAD), BE = BC * Math.sin(beta * RAD), HD = BD / Math.tan(beta * RAD)
    const A: Pt = [0, AD], B: Pt = [-BD, 0], C: Pt = [BD, 0], D: Pt = [0, 0], H: Pt = [0, HD], E = foot(B, A, C)
    return {
      text: `În triunghiul isoscel $ABC$, $AB = AC$, $\\angle B = ${beta}^\\circ$ și $BC = ${BC}$ cm. Calculați: a) lungimea înălțimii din $B$; b) perimetrul triunghiului; c) distanța de la ortocentrul $H$ al triunghiului la latura $BC$.`,
      solution: lines(
        `a) Fie $BE \\perp AC$. Cum $\\angle C = \\angle B = ${beta}^\\circ$, în $\\triangle BEC$: $BE = BC \\cdot \\sin ${beta}^\\circ = ${L(BE)}$ cm.`,
        `b) $AD \\perp BC$, $D$ mijlocul lui $BC$, deci $AB = \\frac{BD}{\\cos ${beta}^\\circ} = ${L(AB)}$ cm și $P = ${sumTex(2 * AB, BC)}$ cm.`,
        `c) Ortocentrul $H$ se află pe dreapta $AD$, iar $BH \\perp AC$, deci $\\angle HBD = 90^\\circ - ${beta}^\\circ = ${90 - beta}^\\circ$. În $\\triangle BDH$: $HD = BD \\cdot \\operatorname{tg} ${90 - beta}^\\circ = ${L(HD)}$ cm.`,
      ),
      verify: () => eq(dist(B, E), BE) && eq(dist(A, B), AB) && eq(deg(A, B, C), beta) && Math.abs((H[0] - B[0]) * (C[0] - A[0]) + (H[1] - B[1]) * (C[1] - A[1])) < 1e-6 && eq(dist(H, D), HD) && eq(dist(A, D), AD),
      fig: fig({ A, B, C, D }, { s: 'A-B-C-A A-D', ra: ['ADC'] }),
    }
  })
}

/** p. 124, ex. 46, p. 118, ex. 55 a, b: a trapezoid with the four sides: height, diagonals, tg A and tg B */
const TRAPS: [number, number, number][] = [] // [h, x, y]: the projections of the legs on the big base
for (let h = 3; h <= 40; h++) {
  const xs: number[] = []
  for (let x = 1; x <= 45; x++) if (Number.isInteger(Math.sqrt(x * x + h * h))) xs.push(x)
  for (const x of xs) for (const y of xs) if (x !== y) TRAPS.push([h, x, y])
}
export function trapezoidFourSides(rng: Rng): Made {
  return attempt(() => {
    const [h, x, y] = pick(rng, TRAPS), CD = int(rng, 3, 24)
    const AB = CD + x + y, AD = rd(Math.hypot(x, h)), BC = rd(Math.hypot(y, h))
    if (AB > 90) throw new Bad('too big')
    const AC = Math.hypot(x + CD, h), BD = Math.hypot(y + CD, h)
    const P: Record<string, Pt> = { A: [0, 0], B: [AB, 0], C: [x + CD, h], D: [x, h], E: [x, 0] }
    return {
      text: `În trapezul $ABCD$, cu $AB \\parallel CD$, $AB = ${AB}$ cm, $CD = ${CD}$ cm, $AD = ${AD}$ cm și $BC = ${BC}$ cm. Calculați: a) lungimea înălțimii trapezului; b) lungimile diagonalelor $AC$ și $BD$; c) $\\operatorname{tg} A$ și $\\operatorname{tg} B$.`,
      solution: lines(
        `a) Fie $DE \\perp AB$ și $CF \\perp AB$; $EF = CD = ${CD}$, deci $AE + FB = ${AB - CD}$. Notăm $AE = t$: $h^2 = ${AD}^2 - t^2 = ${BC}^2 - (${x + y} - t)^2$, de unde $t = ${x}$. Atunci $AE = ${x}$ cm, $FB = ${y}$ cm și $h = \\sqrt{${AD * AD} - ${x * x}} = ${h}$ cm.`,
        `b) $AC = \\sqrt{AF^2 + CF^2} = \\sqrt{${x + CD}^2 + ${h}^2} = ${L(AC)}$ cm și $BD = \\sqrt{${y + CD}^2 + ${h}^2} = ${L(BD)}$ cm.`,
        `c) $\\operatorname{tg} A = \\frac{DE}{AE} = ${frac(h, x)}$ și $\\operatorname{tg} B = \\frac{CF}{FB} = ${frac(h, y)}$.`,
      ),
      verify: () => eq(dist(P.A, P.D), AD) && eq(dist(P.B, P.C), BC) && eq(dist(P.A, P.C), AC) && eq(dist(P.B, P.D), BD) && eq(Math.tan(deg(P.D, P.A, P.B) * RAD), h / x) && eq(Math.tan(deg(P.C, P.B, P.A) * RAD), h / y),
      fig: fig(P, { s: 'A-B-C-D-A D-E', ra: ['DEB'] }),
    }
  })
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-ac-ratios', label: 'Funcțiile trigonometrice în triunghiul dreptunghic (Mate 2000+)', topic: 'Geometrie', joins: 'vii-trig-book',
    forms: {
      1: [radicalSidesRatios, sideRatioPerimeter, altitudeSidesTrig],
      2: [legRatioAll, altitudeTangent, isoscelesTanBase, rectangleAltitude, rhombusDiagonalAngle],
      3: [],
    },
  },
  {
    id: 'vii-m2000-ac-angles', label: 'Triunghiuri cu unghiuri de 30°, 45°, 60° și 15° (Mate 2000+)', topic: 'Geometrie', joins: 'vii-right-triangle-solve',
    forms: {
      1: [specialAreaPerimeter, specialAltitudeBase],
      2: [specialAltitudeAngle, isoscelesApexAltitude, sixtyAngleTriangle, obtuseAltitudes],
      3: [anglesAltitudePerimeter, anglesTwoAltitudes, fifteenDegrees, obtuseAtB, isoscelesOrthocenter],
    },
  },
  {
    id: 'vii-m2000-ac-quads', label: 'Trapeze, romburi și pătrate rezolvate cu trigonometrie (Mate 2000+)', topic: 'Geometrie', joins: 'vii-right-triangle-solve',
    forms: {
      1: [trapezoidSlantTan],
      2: [rightTrapezoidAngle, isoTrapezoidBase, halfHexagonTrapezoid, rhombusGeometricMean],
      3: [rightTrapezoidBases, isoTrapezoidCrossing, bisectorDiagonalTrapezoid, rhombusHalfDiagonals, squareInnerPoint, trapezoidFourSides],
    },
  },
  {
    id: 'vii-m2000-ac-areas', label: 'Aria triunghiului și rezolvarea triunghiului dreptunghic (Mate 2000+)', topic: 'Geometrie', joins: 'vii-right-triangle-solve',
    forms: {
      1: [areaSimple, areaAcute, isoscelesAreaPerimeter, heronArea],
      2: [areaObtuse, isoscelesBaseAltitude, rightRatioSides],
      3: [heronAltitudes, proportionalSidesArea, bisectorAreaRatio],
    },
  },
]
