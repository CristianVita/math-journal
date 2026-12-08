// Grade VII geometry after the workbook "cu puișorul", photographed by the user on 5 December 2026
// (`clasa7\Culegerea cu puisorul\Geometrie\5 Patrulaterul (p. 53-72)\5.7 Trapezul, trapezul isoscel (p. 64-65)`,
// answers p. 126): lesson 5.7, the trapezoid, the right and the isosceles trapezoid. One new kind, `vii-trapezoid`.
// Levels by the book's stars: ex. 1–4 (*) at level 1; ex. 7, 8 / 12, 10, 11, 13, 15, 18 (**) at level 2, as number
// versions of what the book asks to prove (the property the proof uses gives the lengths and angles); level 3: ex. 14
// (**, but it needs Pythagoras, as in the book's answer), ex. 16 and ex. 23 (***) with numbers (the centroid of ODC,
// the median to the hypotenuse).
// Left out: ex. 5, 6, 9, 12 as a "what is it" question, 17, 19–22 (proofs, or "ce fel de patrulater" with no numbers);
// ex. 23 b)–c) (K, M, P, L on one line: that is the trapezoid's midline, lesson 5.8). The end of the 5.6 evaluation
// test on p. 64 and lesson 5.8 on p. 65 are not part of this lesson.
// Book error: ex. 14 answers 21 cm; with BC = 5 cm (Pythagoras, height 4, difference of the bases 3) the perimeter is
// 4 + 5 + 7 + 4 = 20 cm. Ex. 1, 2, 3, 4, 11, 13, 18 agree with the answers.
// Every form draws its trapezoid from the numbers of the statement (the angles to scale help reading, they do not
// replace the computation). Each form names its exercise.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { int, pick, type Rng } from './tex'
import { close, lines } from './grade7puisor5'
import { meet, mid, plane, type Fig, type Pt } from '../models/figure'

type Pts = Record<string, Pt>
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
/** 12, 7{,}5 */
const fmt = (x: number) => {
  const r = Math.round(x * 100) / 100
  return Number.isInteger(r) ? `${r}` : `${r}`.replace('.', '{,}')
}
const ang = (s: string) => `\\angle ${s}`
const deg = (x: number) => `${fmt(x)}^\\circ`
const rad = (d: number) => (d * Math.PI) / 180
const cot = (d: number) => Math.cos(rad(d)) / Math.sin(rad(d))
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
/** the angle at the middle letter of "ABC", in degrees */
const at = (p: Pts, n: string) => {
  const [u, w, v] = [p[n[0]], p[n[1]], p[n[2]]]
  const t = Math.atan2(u[1] - w[1], u[0] - w[0]) - Math.atan2(v[1] - w[1], v[0] - w[0])
  const d = Math.abs((t * 180) / Math.PI) % 360
  return d > 180 ? 360 - d : d
}
/** the point above PQ (P at the origin, Q on the x axis at c) at distances dp from P and dq from Q */
const apex = (c: number, dp: number, dq: number): Pt => {
  const x = (dp * dp - dq * dq + c * c) / (2 * c)
  return [x, Math.sqrt(dp * dp - x * x)]
}
const unit = (a: Pt, b: Pt): Pt => { const d = dist(a, b); return [(b[0] - a[0]) / d, (b[1] - a[1]) / d] }
/** a point on the bisector of the angle at v, between the rays to a and b */
const bis = (v: Pt, a: Pt, b: Pt): Pt => { const [x, y] = unit(v, a), [z, t] = unit(v, b); return [v[0] + x + z, v[1] + y + t] }
/** a plane figure at most about 130 px high and 170 px wide */
function draw(p: Pts, more: Omit<Fig, 'w' | 'h' | 'p'> = {}): Fig {
  const xs = Object.values(p).map((q) => q[0]), ys = Object.values(p).map((q) => q[1])
  const aspect = (Math.max(...ys) - Math.min(...ys) || 1) / (Math.max(...xs) - Math.min(...xs) || 1)
  return plane(p, Math.round(clamp(20 + 125 / aspect, 60, 180)), more)
}
/** the trapezoid with the base AB below, from A to B, the angles α at A and β at B, the height h */
const trap = (a: number, b: number, h: number, top: number): Pts => {
  const base = h * cot(a) + h * cot(b) + top
  return { A: [0, 0], B: [base, 0], D: [h * cot(a), h], C: [base - h * cot(b), h] }
}
/** right triangles with whole sides, legs up to 40 */
const TRIPLES: [number, number, number][] = []
for (let x = 3; x <= 40; x++) {
  for (let y = 3; y <= 40; y++) {
    const z = Math.round(Math.hypot(x, y))
    if (z * z === x * x + y * y) TRIPLES.push([x, y, z])
  }
}

const SUPP = (x: string, y: string, s: string) => `$${ang(x)}$ și $${ang(y)}$ sunt unghiuri interne de aceeași parte a secantei $${s}$, deci suplementare`
/** A is the midpoint of OD and B the midpoint of OC, when AB ∥ DC and DC = 2·AB (M the midpoint of DC) */
const HALVES = (O: string, M: string, fresh: boolean) => lines(
  `${fresh ? `Fie $${M}$ mijlocul lui $DC$. ` : ''}$D${M} = ${M}C = DC : 2 = AB$ și $D${M} \\parallel AB$, deci $AB${M}D$ este paralelogram: $${M}B \\parallel AD$. În triunghiul $${O}DC$, $${M}B$ trece prin mijlocul lui $DC$ și este paralelă cu $${O}D$, deci $B$ este mijlocul lui $${O}C$ (reciproca liniei mijlocii).`,
  `La fel, $ABC${M}$ este paralelogram ($${M}C = AB$, $${M}C \\parallel AB$), deci $${M}A \\parallel BC$ și $A$ este mijlocul lui $${O}D$.`,
)

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 64, ex. 1: two angles of a trapezoid give the other two */
export function anglesFromTwo(rng: Rng): Made {
  const a = int(rng, 25, 85)
  let b = int(rng, 25, 85)
  while (b === a) b = int(rng, 25, 85)
  const v = pick(rng, ['AB', 'AC', 'BD'] as const)
  const val: Record<string, number> = { A: a, B: b, C: 180 - b, D: 180 - a }
  const given = v === 'AB' ? ['A', 'B'] : v === 'AC' ? ['A', 'C'] : ['B', 'D']
  const asked = ['A', 'B', 'C', 'D'].filter((x) => !given.includes(x))
  const full: Record<string, string> = { A: 'DAB', B: 'ABC', C: 'BCD', D: 'CDA' }
  const why: Record<string, string> = {
    A: `${SUPP('A', 'D', 'AD')}: $${ang('A')} = 180^\\circ - ${deg(val.D)} = ${deg(a)}$.`,
    D: `${SUPP('A', 'D', 'AD')}: $${ang('D')} = 180^\\circ - ${deg(a)} = ${deg(val.D)}$.`,
    B: `${SUPP('B', 'C', 'BC')}: $${ang('B')} = 180^\\circ - ${deg(val.C)} = ${deg(b)}$.`,
    C: `${SUPP('B', 'C', 'BC')}: $${ang('C')} = 180^\\circ - ${deg(b)} = ${deg(val.C)}$.`,
  }
  const p = trap(a, b, 5, 4)
  return {
    text: `Fie $ABCD$ trapez, $AB \\parallel CD$, $${ang(given[0])} = ${deg(val[given[0]])}$ și $${ang(given[1])} = ${deg(val[given[1]])}$. Să se afle $${ang(asked[0])}$ și $${ang(asked[1])}$.`,
    solution: lines(...asked.map((x) => why[x])),
    verify: () => ['A', 'B', 'C', 'D'].every((x) => close(at(p, full[x]), val[x])),
    fig: draw(p, { s: 'A-B-C-D-A', ang: given.map((x) => full[x]) }),
  }
}

/** p. 64, ex. 3: the angles of an isosceles trapezoid from one of them */
export function isoscelesAngles(rng: Rng): Made {
  const v = pick(rng, ['A', 'C', 'diff', 'ratio'] as const)
  let a: number, data: string, first: string
  if (v === 'ratio') {
    const k = pick(rng, [2, 3, 4, 5, 8, 9])
    a = 180 / (k + 1)
    data = `$${ang('C')} = ${k} \\cdot ${ang('A')}$`
    first = `${SUPP('A', 'D', 'AD')}, iar $${ang('D')} = ${ang('C')} = ${k} \\cdot ${ang('A')}$: $${ang('A')} + ${k} \\cdot ${ang('A')} = 180^\\circ$, deci $${ang('A')} = 180^\\circ : ${k + 1} = ${deg(a)}$.`
  } else if (v === 'diff') {
    a = int(rng, 15, 80)
    data = `$${ang('C')} - ${ang('A')} = ${deg(180 - 2 * a)}$`
    first = `${SUPP('A', 'D', 'AD')}, iar $${ang('D')} = ${ang('C')} = ${ang('A')} + ${deg(180 - 2 * a)}$: $2 \\cdot ${ang('A')} + ${deg(180 - 2 * a)} = 180^\\circ$, deci $${ang('A')} = ${deg(2 * a)} : 2 = ${deg(a)}$.`
  } else if (v === 'C') {
    a = int(rng, 15, 85)
    data = `$${ang('C')} = ${deg(180 - a)}$`
    first = `${SUPP('B', 'C', 'BC')}: $${ang('B')} = 180^\\circ - ${deg(180 - a)} = ${deg(a)}$.`
  } else {
    a = int(rng, 15, 85)
    data = `$${ang('A')} = ${deg(a)}$`
    first = ''
  }
  const p = trap(a, a, 4, 4)
  const rest = v === 'C'
    ? [`$${ang('A')} = ${ang('B')} = ${deg(a)}$ și $${ang('D')} = ${ang('C')} = ${deg(180 - a)}$.`]
    : [
        `$${ang('B')} = ${ang('A')} = ${deg(a)}$.`,
        v === 'A' ? `${SUPP('A', 'D', 'AD')}: $${ang('D')} = 180^\\circ - ${deg(a)} = ${deg(180 - a)}$, iar $${ang('C')} = ${ang('D')} = ${deg(180 - a)}$.` : `$${ang('C')} = ${ang('D')} = 180^\\circ - ${deg(a)} = ${deg(180 - a)}$.`,
      ]
  return {
    text: `Aflați măsurile unghiurilor trapezului isoscel $ABCD$, $AB \\parallel CD$, știind că ${data}.`,
    solution: lines(`Într-un trapez isoscel, unghiurile alăturate unei baze sunt congruente: $${ang('A')} = ${ang('B')}$ și $${ang('C')} = ${ang('D')}$.`, first, ...rest),
    verify: () => Number.isInteger(a) && close(at(p, 'DAB'), a) && close(at(p, 'ABC'), a) && close(at(p, 'BCD'), 180 - a) && close(at(p, 'CDA'), 180 - a) && close(dist(p.A, p.D), dist(p.B, p.C)),
    fig: draw(p, { s: 'A-B-C-D-A', ang: [v === 'C' ? 'BCD' : 'DAB'] }),
  }
}

/** p. 64, ex. 4: the right trapezoid, ∡C a multiple of ∡B */
export function rightTrapezoid(rng: Rng): Made {
  const v = pick(rng, ['ratio', 'diff', 'C'] as const)
  let b: number, data: string, step: string
  if (v === 'ratio') {
    const k = pick(rng, [2, 3, 4, 5, 8, 9])
    b = 180 / (k + 1)
    data = `$${ang('C')} = ${k} \\cdot ${ang('B')}$`
    step = `$${ang('B')} + ${k} \\cdot ${ang('B')} = 180^\\circ$, deci $${ang('B')} = 180^\\circ : ${k + 1} = ${deg(b)}$ și $${ang('C')} = ${k} \\cdot ${deg(b)} = ${deg(180 - b)}$.`
  } else if (v === 'diff') {
    b = int(rng, 15, 80)
    data = `$${ang('C')} - ${ang('B')} = ${deg(180 - 2 * b)}$`
    step = `$2 \\cdot ${ang('B')} + ${deg(180 - 2 * b)} = 180^\\circ$, deci $${ang('B')} = ${deg(2 * b)} : 2 = ${deg(b)}$ și $${ang('C')} = ${deg(b)} + ${deg(180 - 2 * b)} = ${deg(180 - b)}$.`
  } else {
    b = int(rng, 15, 85)
    data = `$${ang('C')} = ${deg(180 - b)}$`
    step = `$${ang('B')} = 180^\\circ - ${deg(180 - b)} = ${deg(b)}$.`
  }
  const h = 4, p: Pts = { A: [0, 0], B: [h * cot(b) + 4, 0], D: [0, h], C: [4, h] }
  return {
    text: `$ABCD$ este un trapez dreptunghic cu $AB \\parallel CD$, $AD \\perp AB$ și ${data}. Aflați măsurile unghiurilor trapezului.`,
    solution: lines(
      `$AD \\perp AB$, deci $${ang('A')} = 90^\\circ$. ${SUPP('A', 'D', 'AD')}: $${ang('D')} = 180^\\circ - 90^\\circ = 90^\\circ$.`,
      `${SUPP('B', 'C', 'BC')}: $${ang('B')} + ${ang('C')} = 180^\\circ$.`,
      step,
    ),
    verify: () => Number.isInteger(b) && close(at(p, 'DAB'), 90) && close(at(p, 'CDA'), 90) && close(at(p, 'ABC'), b) && close(at(p, 'BCD'), 180 - b),
    fig: draw(p, { s: 'A-B-C-D-A', ra: ['DAB', 'ADC'] }),
  }
}

/** p. 64, ex. 2: the isosceles trapezoid MCBN cut by a midline of an isosceles triangle */
export function triangleMidTrapezoid(rng: Rng): Made {
  const v = pick(rng, ['A', 'B', 'len'] as const)
  const common = `$M$ și $N$ sunt mijloacele laturilor $AC$ și $AB$, deci $MN$ este linie mijlocie în triunghiul $ABC$: $MN \\parallel BC$ și $MN = BC : 2$. $NB = AB : 2 = AC : 2 = MC$, iar $NB$ și $MC$ nu sunt paralele (se întâlnesc în $A$), deci $MCBN$ este trapez isoscel.`
  if (v === 'len') {
    const u = int(rng, 3, 20), w = int(rng, 2, 2 * u - 1)
    const p: Pts = { B: [0, 0], C: [2 * w, 0], A: [w, Math.sqrt(4 * u * u - w * w)] }
    p.M = mid(p.A, p.C); p.N = mid(p.A, p.B)
    const P = 2 * u + 3 * w
    return {
      text: `Fie $ABC$ un triunghi isoscel cu $AB = AC = ${2 * u}$ cm și $BC = ${2 * w}$ cm, iar $M$ și $N$ mijloacele laturilor $AC$, respectiv $AB$. a) Arătați că $MCBN$ este trapez isoscel; b) aflați perimetrul trapezului $MCBN$.`,
      solution: lines(`a) ${common}`, `b) $MN = ${2 * w} : 2 = ${w}$ cm, $NB = MC = ${2 * u} : 2 = ${u}$ cm, deci $P_{MCBN} = MC + CB + BN + NM = ${u} + ${2 * w} + ${u} + ${w} = ${P}$ cm.`),
      verify: () => close(dist(p.M, p.C) + dist(p.C, p.B) + dist(p.B, p.N) + dist(p.N, p.M), P) && close(dist(p.A, p.B), 2 * u),
      fig: draw(p, { s: 'A-B-C-A N-M' }),
    }
  }
  const half = int(rng, 10, 80), a = 2 * half, b = 90 - half
  const p: Pts = { B: [0, 0], C: [2, 0], A: [1, Math.tan(rad(b))] }
  p.M = mid(p.A, p.C); p.N = mid(p.A, p.B)
  const data = v === 'A' ? `$${ang('A')} = ${deg(a)}$` : `$${ang('ABC')} = ${deg(b)}$`
  return {
    text: `Fie $ABC$ un triunghi isoscel, $AB = AC$, ${data}, iar $M$ și $N$ mijloacele laturilor $AC$, respectiv $AB$. a) Arătați că $MCBN$ este trapez isoscel; b) aflați măsurile unghiurilor trapezului $MCBN$.`,
    solution: lines(
      `a) ${common}`,
      v === 'A'
        ? `b) $${ang('MCB')} = ${ang('CBN')} = (180^\\circ - ${deg(a)}) : 2 = ${deg(b)}$ (unghiurile de la baza triunghiului isoscel).`
        : `b) $${ang('CBN')} = ${ang('MCB')} = ${deg(b)}$ (unghiurile de la baza triunghiului isoscel).`,
      `$MN \\parallel BC$: $${ang('BNM')} = 180^\\circ - ${ang('CBN')} = 180^\\circ - ${deg(b)} = ${deg(180 - b)}$ și $${ang('CMN')} = 180^\\circ - ${ang('MCB')} = ${deg(180 - b)}$.`,
    ),
    verify: () => close(at(p, 'BAC'), a) && close(at(p, 'MCB'), b) && close(at(p, 'CBN'), b) && close(at(p, 'BNM'), 180 - b) && close(at(p, 'CMN'), 180 - b),
    fig: draw(p, { s: 'A-B-C-A N-M', ang: [v === 'A' ? 'BAC' : 'ABC'] }),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 65, ex. 13: the legs meet at E; ∡AEB = ∡B − ∡D (a right angle in the book) */
export function legsAngle(rng: Rng): Made {
  const d = int(rng, 20, 70), v = pick(rng, ['perp', 'gen'] as const)
  let b = d + 90
  if (v === 'gen') { b = int(rng, Math.max(95, d + 40), 165); while (b === d + 90) b = int(rng, Math.max(95, d + 40), 165) }
  const c = 180 - b, e = b - d
  const h = 1, top = 0.6 * (cot(d) + cot(c))
  const p: Pts = { D: [0, 0], C: [cot(d) + cot(c) + top, 0], A: [cot(d), h], B: [cot(d) + top, h] }
  p.E = meet(p.A, p.D, p.B, p.C)
  return {
    text: `În trapezul $ABCD$ se știe că $${ang('B')} = ${deg(b)}$, $AB \\parallel CD$, $${ang('D')} = ${deg(d)}$, iar $\\{E\\} = AD \\cap BC$. ${v === 'perp' ? `Aflați $${ang('DAB')}$ și $${ang('BCD')}$ și arătați că $AD \\perp BC$.` : `Aflați $${ang('DAB')}$, $${ang('BCD')}$ și $${ang('AEB')}$.`}`,
    solution: lines(
      `${SUPP('DAB', 'D', 'AD')}: $${ang('DAB')} = 180^\\circ - ${deg(d)} = ${deg(180 - d)}$. La fel, $${ang('BCD')} = 180^\\circ - ${deg(b)} = ${deg(c)}$.`,
      `În triunghiul $EAB$: $${ang('EAB')} = 180^\\circ - ${ang('DAB')} = ${deg(d)}$ și $${ang('EBA')} = 180^\\circ - ${ang('ABC')} = ${deg(c)}$ (unghiuri adiacente suplementare).`,
      `$${ang('AEB')} = 180^\\circ - ${deg(d)} - ${deg(c)} = ${deg(e)}$${v === 'perp' ? ', deci $AD \\perp BC$.' : '.'}`,
    ),
    verify: () => close(at(p, 'ABC'), b) && close(at(p, 'CDA'), d) && close(at(p, 'DAB'), 180 - d) && close(at(p, 'BCD'), c) && close(at(p, 'AEB'), e) && (v === 'gen' || e === 90),
    fig: draw(p, { s: 'A-B-C-D-A', d: 'A-E-B', ang: ['ABC', 'CDA'] }),
  }
}

/** p. 65, ex. 18: the isosceles trapezoid with ∡A = 60° and three equal sides */
export function isoscelesSixty(rng: Rng): Made {
  const a = int(rng, 2, 30), v = pick(rng, ['a', 'P'] as const)
  const s3 = Math.sqrt(3)
  const p: Pts = { A: [0, 0], D: [2 * a, 0], B: [a / 2, (a * s3) / 2], C: [(3 * a) / 2, (a * s3) / 2] }
  p.M = mid(p.A, p.D)
  const data = v === 'a' ? `$AB = BC = CD = ${a}$ cm` : `$AB = BC = CD$, iar perimetrul trapezului este de ${5 * a} cm`
  return {
    text: `În trapezul isoscel $ABCD$ ($AD \\parallel BC$), $${ang('A')} = 60^\\circ$ și ${data}. Fie $M$ mijlocul lui $AD$. Aflați: a) $${ang('ACD')}$; b) ${v === 'a' ? 'lungimea bazei $AD$ și perimetrul trapezului' : 'lungimile laturilor trapezului'}; c) perimetrul triunghiului $BMC$.`,
    solution: lines(
      `a) $AD \\parallel BC$, deci $${ang('ABC')} = 180^\\circ - ${ang('A')} = 120^\\circ$. Triunghiul $ABC$ este isoscel ($AB = BC$): $${ang('BAC')} = ${ang('BCA')} = (180^\\circ - 120^\\circ) : 2 = 30^\\circ$.`,
      `$${ang('CAD')} = ${ang('BCA')} = 30^\\circ$ (alterne interne), iar $${ang('D')} = ${ang('A')} = 60^\\circ$ (trapez isoscel). În triunghiul $ACD$: $${ang('ACD')} = 180^\\circ - 30^\\circ - 60^\\circ = 90^\\circ$.`,
      `b) În triunghiul $ACD$, dreptunghic în $C$, cateta $CD$ se opune unghiului de $30^\\circ$, deci $CD = AD : 2$ și $AD = 2 \\cdot CD$.`,
      v === 'a'
        ? `$AD = 2 \\cdot ${a} = ${2 * a}$ cm și $P_{ABCD} = 3 \\cdot ${a} + ${2 * a} = ${5 * a}$ cm.`
        : `$P_{ABCD} = AB + BC + CD + AD = 5 \\cdot AB = ${5 * a}$, deci $AB = BC = CD = ${a}$ cm și $AD = ${2 * a}$ cm.`,
      `c) $AM = MD = ${2 * a} : 2 = ${a}$ cm $= BC$. $AM \\parallel BC$ și $AM = BC$, deci $ABCM$ este paralelogram și $MC = AB = ${a}$ cm; la fel, $MBCD$ este paralelogram și $MB = CD = ${a}$ cm.`,
      `Triunghiul $BMC$ este echilateral, iar $P_{\\triangle BMC} = 3 \\cdot ${a} = ${3 * a}$ cm.`,
    ),
    verify: () => close(at(p, 'ACD'), 90) && close(dist(p.A, p.D), 2 * a) && close(dist(p.A, p.B) + dist(p.B, p.C) + dist(p.C, p.D) + dist(p.D, p.A), 5 * a) && close(dist(p.B, p.M) + dist(p.M, p.C) + dist(p.B, p.C), 3 * a),
    fig: draw(p, { s: 'A-B-C-D-A A-C B-M-C', ang: ['DAB'] }),
  }
}

/** p. 65, ex. 15: AB = AD = DC : 2 makes ABED a rhombus and DB ⊥ BC */
export function rhombusInside(rng: Rng): Made {
  const a = int(rng, 2, 25), half = int(rng, 50, 80), al = 2 * half, v = pick(rng, ['A', 'D'] as const)
  const dl = 180 - al
  const p: Pts = { D: [0, 0], C: [2 * a, 0], E: [a, 0], A: [a * Math.cos(rad(dl)), a * Math.sin(rad(dl))] }
  p.B = [p.A[0] + a, p.A[1]]
  const data = v === 'A' ? `$${ang('DAB')} = ${deg(al)}$` : `$${ang('ADC')} = ${deg(dl)}$`
  return {
    text: `În trapezul $ABCD$, $AB \\parallel CD$, se știe că $AB = AD = ${a}$ cm, $CD = ${2 * a}$ cm și ${data}. Fie $E$ mijlocul lui $DC$. Aflați: a) perimetrul patrulaterului $ABED$; b) $${ang('BCD')}$; c) $${ang('DBC')}$.`,
    solution: lines(
      `a) $DE = EC = ${2 * a} : 2 = ${a}$ cm. $AB \\parallel DE$ și $AB = DE$, deci $ABED$ este paralelogram; cum $AB = AD$, $ABED$ este romb și $P_{ABED} = 4 \\cdot ${a} = ${4 * a}$ cm.`,
      `b) ${v === 'A' ? `$${ang('ADC')} = 180^\\circ - ${deg(al)} = ${deg(dl)}$. ` : ''}$BE \\parallel AD$, deci $${ang('BEC')} = ${ang('ADC')} = ${deg(dl)}$ (unghiuri corespondente). $BE = AD = ${a}$ cm $= EC$, deci triunghiul $BEC$ este isoscel: $${ang('BCD')} = ${ang('EBC')} = (180^\\circ - ${deg(dl)}) : 2 = ${deg(half)}$.`,
      `c) Triunghiul $BED$ este isoscel ($EB = ED$), iar $${ang('BED')} = 180^\\circ - ${deg(dl)} = ${deg(al)}$, deci $${ang('DBE')} = (180^\\circ - ${deg(al)}) : 2 = ${deg(90 - half)}$.`,
      `$${ang('DBC')} = ${ang('DBE')} + ${ang('EBC')} = ${deg(90 - half)} + ${deg(half)} = 90^\\circ$, deci $DB \\perp BC$.`,
    ),
    verify: () => close(at(p, 'BCD'), half) && close(at(p, 'DBC'), 90) && close(4 * dist(p.B, p.E), 4 * a) && close(dist(p.A, p.D), a),
    fig: draw(p, { s: 'A-B-C-D-A B-E B-D', ang: [v === 'A' ? 'DAB' : 'ADC'] }),
  }
}

/** p. 65, ex. 8 and 12, with numbers: the diagonal DB bisects ∡ADC, so AB = AD */
export function bisectorDiagonal(rng: Rng): Made {
  const v = pick(rng, ['gen', 'iso'] as const)
  let x: number, y: number, z: number
  for (;;) {
    x = int(rng, 3, 20)
    y = v === 'iso' ? x : int(rng, 3, 25)
    z = int(rng, x + 2, 3 * x + 10)
    const dd = z - x
    if (Math.abs(x - y) + 1 < dd && dd < x + y - 1) break
  }
  const dd = z - x, A = apex(dd, x, y)
  const p: Pts = { D: [0, 0], C: [z, 0], A, B: [A[0] + x, A[1]] }
  const P = 2 * x + y + z
  const first = `$${ang('ABD')} = ${ang('BDC')}$ (alterne interne, $AB \\parallel CD$) și $${ang('BDC')} = ${ang('ADB')}$ ($DB$ este bisectoare), deci $${ang('ABD')} = ${ang('ADB')}$: triunghiul $ABD$ este isoscel și $AB = AD$.`
  return v === 'gen'
    ? {
        text: `În trapezul $ABCD$, $AB \\parallel CD$, diagonala $DB$ este bisectoarea unghiului $ADC$. Dacă $AD = ${x}$ cm, $BC = ${y}$ cm și $CD = ${z}$ cm, aflați lungimea bazei $AB$ și perimetrul trapezului.`,
        solution: lines(first, `$AB = ${x}$ cm, iar $P_{ABCD} = ${x} + ${y} + ${z} + ${x} = ${P}$ cm.`),
        verify: () => close(at(p, 'ADB'), at(p, 'BDC')) && close(dist(p.B, p.C), y) && close(dist(p.A, p.B) + dist(p.B, p.C) + dist(p.C, p.D) + dist(p.D, p.A), P),
        fig: draw(p, { s: 'A-B-C-D-A D-B' }),
      }
    : {
        text: `În trapezul isoscel $ABCD$, $AB \\parallel CD$, diagonala $DB$ este bisectoarea unghiului $ADC$. Dacă $CD = ${z}$ cm și perimetrul trapezului este de ${3 * x + z} cm, aflați lungimile laturilor $AB$, $AD$ și $BC$.`,
        solution: lines(first, `Trapezul este isoscel: $BC = AD = AB$. $P_{ABCD} = 3 \\cdot AB + CD$, deci $3 \\cdot AB = ${3 * x + z} - ${z} = ${3 * x}$ și $AB = AD = BC = ${x}$ cm.`),
        verify: () => close(at(p, 'ADB'), at(p, 'BDC')) && close(dist(p.A, p.B), x) && close(dist(p.B, p.C), x) && close(dist(p.A, p.B) + dist(p.B, p.C) + dist(p.C, p.D) + dist(p.D, p.A), 3 * x + z),
        fig: draw(p, { s: 'A-B-C-D-A D-B' }),
      }
}

/** the triangle ABC from its sides, B at the origin, C on the x axis; false when it is too flat */
const triangle = (a: number, b: number, c: number) => {
  if (!(a < b + c && b < a + c && c < a + b)) return undefined
  const A = apex(a, c, b)
  return A[1] > 0.3 * a && A[0] > -0.2 * a && A[0] < 1.2 * a ? ({ B: [0, 0], C: [a, 0], A } as Pts) : undefined
}

/** p. 65, ex. 10: the medians CE and BF make the trapezoid BEFC */
export function mediansTrapezoid(rng: Rng): Made {
  const v = pick(rng, ['gen', 'iso'] as const)
  let a: number, b: number, c: number, p: Pts | undefined
  do {
    a = int(rng, 3, 20); b = int(rng, 3, 20); c = v === 'iso' ? b : int(rng, 3, 20)
    p = v === 'gen' && b === c ? undefined : triangle(2 * a, 2 * b, 2 * c)
  } while (!p)
  p.E = mid(p.A, p.B); p.F = mid(p.A, p.C)
  const P = 2 * a + a + c + b
  return {
    text: `În triunghiul $ABC$ cu $AB = ${2 * c}$ cm, $AC = ${2 * b}$ cm și $BC = ${2 * a}$ cm se duc medianele $CE$ și $BF$, $E \\in AB$, $F \\in AC$. Arătați că $BEFC$ este trapez, spuneți dacă este isoscel și aflați perimetrul lui.`,
    solution: lines(
      `$E$ și $F$ sunt mijloacele laturilor $AB$ și $AC$, deci $EF$ este linie mijlocie în triunghiul $ABC$: $EF \\parallel BC$ și $EF = ${2 * a} : 2 = ${a}$ cm. $BE$ și $CF$ se întâlnesc în $A$, deci nu sunt paralele: $BEFC$ este trapez.`,
      `$BE = ${2 * c} : 2 = ${c}$ cm și $CF = ${2 * b} : 2 = ${b}$ cm, ${b === c ? 'deci $BE = CF$ și trapezul este isoscel' : `deci $BE \\neq CF$ și trapezul nu este isoscel`}.`,
      `$P_{BEFC} = BE + EF + FC + CB = ${c} + ${a} + ${b} + ${2 * a} = ${P}$ cm.`,
    ),
    verify: () => close(dist(p!.B, p!.E) + dist(p!.E, p!.F) + dist(p!.F, p!.C) + dist(p!.C, p!.B), P) && close(p!.E[1], p!.F[1]),
    fig: draw(p, { s: 'A-B-C-A E-F', d: 'B-F C-E' }),
  }
}

/** p. 64, ex. 7: the medians BM and CN doubled make the trapezoid BPQC */
export function extendedMedians(rng: Rng): Made {
  const v = pick(rng, ['gen', 'iso'] as const)
  let a: number, b: number, c: number, p: Pts | undefined
  do {
    a = int(rng, 3, 30); b = int(rng, 3, 30); c = v === 'iso' ? b : int(rng, 3, 30)
    p = v === 'gen' && b === c ? undefined : triangle(a, b, c)
  } while (!p)
  p.P = [p.A[0] + p.B[0] - p.C[0], p.A[1] + p.B[1] - p.C[1]]
  p.Q = [p.A[0] + p.C[0] - p.B[0], p.A[1] + p.C[1] - p.B[1]]
  p.M = mid(p.A, p.C); p.N = mid(p.A, p.B)
  const P = 3 * a + b + c
  return {
    text: `În triunghiul $ABC$, cu $AB = ${c}$ cm, $AC = ${b}$ cm și $BC = ${a}$ cm, se prelungesc medianele $BM$ și $CN$ cu segmentele $MQ = BM$ și $NP = CN$. Ce fel de patrulater este $BPQC$? Aflați lungimea lui $PQ$ și perimetrul lui $BPQC$.`,
    solution: lines(
      `$N$ este mijlocul lui $AB$ și al lui $CP$: diagonalele patrulaterului $APBC$ se înjumătățesc, deci $APBC$ este paralelogram: $AP \\parallel BC$, $AP = BC = ${a}$ cm și $BP = AC = ${b}$ cm.`,
      `La fel, $M$ este mijlocul lui $AC$ și al lui $BQ$, deci $AQCB$ este paralelogram: $AQ \\parallel BC$, $AQ = BC = ${a}$ cm și $CQ = AB = ${c}$ cm.`,
      `Prin $A$ trece o singură paralelă la $BC$, deci $P$, $A$, $Q$ sunt coliniare, $PQ \\parallel BC$ și $PQ = ${a} + ${a} = ${2 * a}$ cm. $BP$ și $CQ$ nu sunt paralele, deci $BPQC$ este trapez${b === c ? `; $BP = CQ = ${b}$ cm, deci trapezul este isoscel` : ` (nu este isoscel: $BP \\neq CQ$)`}.`,
      `$P_{BPQC} = BP + PQ + QC + CB = ${b} + ${2 * a} + ${c} + ${a} = ${P}$ cm.`,
    ),
    verify: () => close(dist(p!.P, p!.Q), 2 * a) && close(dist(p!.B, p!.P) + dist(p!.P, p!.Q) + dist(p!.Q, p!.C) + dist(p!.C, p!.B), P) && close(dist(p!.M, p!.Q), dist(p!.B, p!.M)),
    fig: draw(p, { s: 'A-B-C-A B-P-Q-C', d: 'B-M-Q C-N-P' }),
  }
}

/** p. 65, ex. 11: DC = 2·AB, so AB is a midline of the triangle DCE */
export function extendedLegs(rng: Rng): Made {
  const v = pick(rng, ['P', 'back'] as const)
  let u: number, x: number, y: number, E: Pt
  for (;;) {
    u = int(rng, 3, 20); x = int(rng, 2, 20); y = int(rng, 2, 20)
    if (Math.abs(x - y) + 1 > u || u > x + y - 1) continue
    E = apex(2 * u, 2 * x, 2 * y)
    if (E[1] > 0.4 * u) break
  }
  const p: Pts = { D: [0, 0], C: [2 * u, 0], E }
  p.A = mid(p.D, p.E); p.B = mid(p.C, p.E)
  const PT = 2 * u + 2 * x + 2 * y
  return {
    text: v === 'P'
      ? `În trapezul $ABCD$, $AB \\parallel CD$, se știe că $AB = ${u}$ cm, $BC = ${y}$ cm, $DC = ${2 * u}$ cm și $AD = ${x}$ cm. Aflați perimetrul $\\triangle DCE$ dacă $AD \\cap BC = \\{E\\}$.`
      : `În trapezul $ABCD$, $AB \\parallel CD$, se știe că $DC = 2 \\cdot AB$, $AD = ${x}$ cm, $BC = ${y}$ cm, iar $AD \\cap BC = \\{E\\}$. Perimetrul triunghiului $DCE$ este de ${PT} cm. Aflați $AB$ și perimetrul trapezului.`,
    solution: lines(
      HALVES('E', 'F', true),
      `Deci $ED = 2 \\cdot AD = ${2 * x}$ cm, $EC = 2 \\cdot BC = ${2 * y}$ cm, iar $AB$ este linie mijlocie în triunghiul $DCE$.`,
      v === 'P'
        ? `$P_{\\triangle DCE} = DC + CE + ED = ${2 * u} + ${2 * y} + ${2 * x} = ${PT}$ cm.`
        : `$DC = P_{\\triangle DCE} - EC - ED = ${PT} - ${2 * y} - ${2 * x} = ${2 * u}$ cm, $AB = ${2 * u} : 2 = ${u}$ cm și $P_{ABCD} = ${u} + ${y} + ${2 * u} + ${x} = ${3 * u + x + y}$ cm.`,
    ),
    verify: () => close(dist(p.A, p.B), u) && close(dist(p.A, p.D), x) && close(dist(p.B, p.C), y) && close(dist(p.D, p.C) + dist(p.C, p.E) + dist(p.E, p.D), PT),
    fig: draw(p, { s: 'A-B-C-D-A', d: 'A-E-B' }),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 65, ex. 14: the perimeter of a right trapezoid (Pythagoras, as in the book; the book answers 21 cm, it is 20 cm) */
export function rightTrapezoidPyth(rng: Rng): Made {
  const [h, d, s] = pick(rng, TRIPLES.filter(([x, y]) => x <= 30 && y <= 30))
  const b = int(rng, 2, 30), v = pick(rng, ['P', 'back'] as const)
  const p: Pts = { D: [0, 0], C: [b + d, 0], A: [0, h], B: [b, h], M: [b, 0] }
  const P = b + s + (b + d) + h
  const rect = `$AB \\parallel CD$ și $${ang('A')} = 90^\\circ$, deci $${ang('D')} = 90^\\circ$. Fie $BM \\perp CD$, $M \\in CD$: $ABMD$ este dreptunghi, deci $DM = AB = ${b}$ cm și $BM = AD = ${h}$ cm.`
  return v === 'P'
    ? {
        text: `Aflați perimetrul trapezului dreptunghic $ABCD$ știind că $AB \\parallel CD$, $${ang('A')} = 90^\\circ$, $AB = ${b}$ cm, $CD = ${b + d}$ cm și $AD = ${h}$ cm.`,
        solution: lines(
          rect,
          `$MC = CD - DM = ${b + d} - ${b} = ${d}$ cm. În triunghiul $BMC$, dreptunghic în $M$, din teorema lui Pitagora: $BC^2 = BM^2 + MC^2 = ${h * h} + ${d * d} = ${s * s}$, deci $BC = ${s}$ cm.`,
          `$P_{ABCD} = AB + BC + CD + DA = ${b} + ${s} + ${b + d} + ${h} = ${P}$ cm.`,
        ),
        verify: () => close(dist(p.B, p.C), s) && close(dist(p.A, p.B) + dist(p.B, p.C) + dist(p.C, p.D) + dist(p.D, p.A), P) && close(at(p, 'DAB'), 90),
        fig: draw(p, { s: 'A-B-C-D-A', d: 'B-M', ra: ['DAB', 'ADC', 'BMC'] }),
      }
    : {
        text: `Trapezul dreptunghic $ABCD$ are $AB \\parallel CD$, $AB < CD$, $${ang('A')} = 90^\\circ$, $AB = ${b}$ cm, $AD = ${h}$ cm și $BC = ${s}$ cm. Aflați lungimea bazei $CD$ și perimetrul trapezului.`,
        solution: lines(
          rect,
          `În triunghiul $BMC$, dreptunghic în $M$, din teorema lui Pitagora: $MC^2 = BC^2 - BM^2 = ${s * s} - ${h * h} = ${d * d}$, deci $MC = ${d}$ cm.`,
          `$CD = DM + MC = ${b} + ${d} = ${b + d}$ cm și $P_{ABCD} = ${b} + ${s} + ${b + d} + ${h} = ${P}$ cm.`,
        ),
        verify: () => close(dist(p.C, p.D), b + d) && close(dist(p.A, p.B) + dist(p.B, p.C) + dist(p.C, p.D) + dist(p.D, p.A), P) && close(at(p, 'BMC'), 90),
        fig: draw(p, { s: 'A-B-C-D-A', d: 'B-M', ra: ['DAB', 'ADC', 'BMC'] }),
      }
}

/** p. 65, ex. 23 a), with numbers: the bisectors of two angles on a leg meet at a right angle */
export function bisectorsLegs(rng: Rng): Made {
  let al = 2 * int(rng, 20, 70)
  while (al >= 80 && al <= 100) al = 2 * int(rng, 20, 70)
  const k = int(rng, 2, 15)
  let l = int(rng, 2, 15), sb = (k * Math.sin(rad(al))) / l
  for (let i = 0; i < 50 && !(sb >= 0.42 && sb <= 0.985); i++) { l = int(rng, 2, 15); sb = (k * Math.sin(rad(al))) / l }
  if (!(sb >= 0.42 && sb <= 0.985)) { l = k; sb = Math.sin(rad(al)) }
  const be = (Math.asin(sb) * 180) / Math.PI, h = 2 * k * Math.sin(rad(al))
  const p = trap(al, be, h, 2.2 * h)
  p.K = mid(p.A, p.D); p.L = mid(p.B, p.C)
  p.M = meet(p.A, bis(p.A, p.B, p.D), p.D, bis(p.D, p.A, p.C))
  p.P = meet(p.B, bis(p.B, p.A, p.C), p.C, bis(p.C, p.B, p.D))
  return {
    text: `În trapezul $ABCD$, $AB \\parallel CD$, se știe că $${ang('DAB')} = ${deg(al)}$, $AD = ${2 * k}$ cm și $BC = ${2 * l}$ cm. Bisectoarele unghiurilor $A$ și $D$ se intersectează în $M$, iar bisectoarele unghiurilor $B$ și $C$ se intersectează în $P$. Fie $K$ și $L$ mijloacele laturilor $AD$ și $BC$. Aflați: a) $${ang('AMD')}$ și $${ang('BPC')}$; b) $KM$ și $LP$; c) $${ang('AKM')}$.`,
    solution: lines(
      `a) ${SUPP('DAB', 'ADC', 'AD')}: $${ang('DAB')} + ${ang('ADC')} = 180^\\circ$. În triunghiul $AMD$: $${ang('MAD')} + ${ang('MDA')} = \\frac{${ang('DAB')} + ${ang('ADC')}}{2} = 90^\\circ$, deci $${ang('AMD')} = 90^\\circ$. La fel, $${ang('ABC')} + ${ang('BCD')} = 180^\\circ$ și $${ang('BPC')} = 90^\\circ$.`,
      `b) În triunghiul $AMD$, dreptunghic în $M$, $MK$ este mediana corespunzătoare ipotenuzei, deci $KM = AD : 2 = ${k}$ cm. La fel, în triunghiul $BPC$: $LP = BC : 2 = ${l}$ cm.`,
      `c) $KA = KM = ${k}$ cm, deci triunghiul $AKM$ este isoscel: $${ang('KMA')} = ${ang('KAM')} = ${deg(al)} : 2 = ${deg(al / 2)}$ și $${ang('AKM')} = 180^\\circ - 2 \\cdot ${deg(al / 2)} = ${deg(180 - al)}$.`,
    ),
    verify: () => close(dist(p.A, p.D), 2 * k) && close(dist(p.B, p.C), 2 * l) && close(at(p, 'AMD'), 90) && close(at(p, 'BPC'), 90)
      && close(dist(p.K, p.M), k) && close(dist(p.L, p.P), l) && close(at(p, 'AKM'), 180 - al) && close(at(p, 'DAB'), al),
    fig: draw(p, { s: 'A-B-C-D-A A-M-D B-P-C', d: 'K-M L-P', ang: ['DAB'] }),
  }
}

/** p. 65, ex. 16, with numbers: DC = 2·AB, the legs meet at O; DB, CA and OM are medians of ODC */
export function centroidLegs(rng: Rng): Made {
  const v = pick(rng, ['OM', 'DB'] as const)
  let x = 5, y = 6, t = 3, c = Math.sqrt(164), ok = false
  for (let i = 0; i < 300 && !ok; i++) {
    x = int(rng, 3, 15); y = int(rng, 3, 15); t = int(rng, 1, 10)
    const c2 = v === 'OM' ? 8 * x * x + 8 * y * y - 36 * t * t : 18 * t * t - 4 * x * x + 2 * y * y
    if (c2 <= 0) continue
    c = Math.sqrt(c2)
    if (Math.abs(2 * x - 2 * y) >= c || c >= 2 * x + 2 * y) continue
    const O = apex(c, 2 * x, 2 * y)
    ok = O[1] > 0.5 * c && O[0] > 0 && O[0] < c
  }
  if (!ok) {
    // OM: 10, 12 and OM = 9; DB: OD = 10, OC = 12, DB = 9 gives DC² = 162 − 100 + 72 = 134
    x = 5; y = 6; t = 3; c = Math.sqrt(v === 'OM' ? 164 : 134)
  }
  const p: Pts = { D: [0, 0], C: [c, 0], O: apex(c, 2 * x, 2 * y) }
  p.A = mid(p.O, p.D); p.B = mid(p.O, p.C); p.M = mid(p.D, p.C)
  p.G = meet(p.A, p.C, p.B, p.D)
  const data = v === 'OM' ? `$OM = ${3 * t}$ cm` : `$BD = ${3 * t}$ cm`
  const ask = v === 'OM' ? '$OG$ și $GM$' : '$DG$ și $GB$'
  return {
    text: `În trapezul $ABCD$, $AB \\parallel CD$, se știe că $CD = 2 \\cdot AB$, $AD = ${x}$ cm, $BC = ${y}$ cm, $AD \\cap BC = \\{O\\}$, $M$ este mijlocul lui $DC$, iar $\\{G\\} = AC \\cap BD$. Știind că ${data}, aflați: a) $OD$ și $OC$; b) ${ask}.`,
    solution: lines(
      HALVES('O', 'M', false),
      `a) $OD = 2 \\cdot AD = ${2 * x}$ cm și $OC = 2 \\cdot BC = ${2 * y}$ cm.`,
      `b) $DB$, $CA$ și $OM$ sunt mediane în triunghiul $ODC$, deci trec prin centrul lui de greutate, care este $G$.`,
      v === 'OM'
        ? `$OG = \\frac{2}{3} \\cdot OM = \\frac{2}{3} \\cdot ${3 * t} = ${2 * t}$ cm și $GM = ${3 * t} - ${2 * t} = ${t}$ cm.`
        : `$DG = \\frac{2}{3} \\cdot DB = \\frac{2}{3} \\cdot ${3 * t} = ${2 * t}$ cm și $GB = ${3 * t} - ${2 * t} = ${t}$ cm.`,
    ),
    verify: () => {
      const okLen = close(dist(p.A, p.D), x) && close(dist(p.B, p.C), y) && close(dist(p.D, p.C), 2 * dist(p.A, p.B))
      return v === 'OM'
        ? okLen && close(dist(p.O, p.M), 3 * t) && close(dist(p.O, p.G), 2 * t) && close(dist(p.G, p.M), t)
        : okLen && close(dist(p.B, p.D), 3 * t) && close(dist(p.D, p.G), 2 * t) && close(dist(p.G, p.B), t)
    },
    fig: draw(p, { s: 'A-B-C-D-A A-C B-D', d: 'A-O-B O-M', dot: 'G' }),
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-trapezoid', label: 'Trapezul: unghiuri, laturi, trapezul isoscel', topic: 'Geometrie',
    forms: {
      1: [anglesFromTwo, isoscelesAngles, rightTrapezoid, triangleMidTrapezoid],
      2: [legsAngle, isoscelesSixty, rhombusInside, bisectorDiagonal, mediansTrapezoid, extendedMedians, extendedLegs],
      3: [rightTrapezoidPyth, bisectorsLegs, centroidLegs],
    },
  },
]
