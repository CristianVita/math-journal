// Grade VII geometry after the workbook "cu puișorul", photographed by the user on 5–6 December 2026
// (`clasa7\Culegerea cu puisorul\Geometrie\6 Cercul (p. 73-80)\6.2 Tangente dintr-un punct exterior (p. 75-76)`,
// answers p. 128): lesson 6.2, the tangents to a circle from an exterior point. One new kind, `vii-tangents`.
// Levels by the book's stars: ex. 1–5 are *, ex. 6–20 are ** (no *** in this lesson); the longest ** and the ones
// whose answers need Pythagoras go to level 3. Level 1: ex. 2 (arc AB = 90°: AOBC is a square), ex. 3 as numbers
// (the angle between the tangent and a chord), ex. 4 (two equal secant circles: rhombus; tangent: square; one more
// case with O₁O₂ = r), ex. 5 without Pythagoras (the leg opposite 30°; an angle and the arc it cuts). Level 2: ex. 7
// (the incircle: ∡MON and the arcs, and backwards), ex. 9 and 11 (a diameter and the tangent at its end), ex. 10
// (two tangents from a point, and backwards), ex. 12 and 13 as numbers (∡OAB = 90°, so BA is a tangent). Level 3:
// ex. 6 (AO = 2r), ex. 15 (the inradius of a right triangle, also from the legs), ex. 14 with numbers (the isosceles
// trapezoid circumscribed to a circle: leg = midline, height = 2r, by Pythagoras), ex. 1 and 5 with Pythagoras.
// Left out: ex. 8, 16, 17, 19, 20 (proofs only, nothing to compute), ex. 18 (only the kind of ABDC, a proof).
// The kind `vii-circle` (grade7.ts) already has the tangent length from OP and the two tangents with a given angle
// (60°, 90°, 120°); here ex. 1 goes the other way (OP from the tangent) and ex. 6 gives AO = 2r, not the angle.
// Book answer: ex. 5 is printed "32√2 cm²", but OA = 8 cm, AB = 8√3 cm give 32√3 cm².
// Figures: every form draws its own, except ex. 4 (`noFig`: the drawing would show the rhombus or the square asked).
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { int, pick, rightTriangle, surd, type Rng } from './tex'
import { close, lines } from './grade7puisor5'
import { foot, meet, plane, type Fig, type Pt } from '../models/figure'

type Pts = Record<string, Pt>
type More = Omit<Fig, 'w' | 'h' | 'p'>
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
/** 12, 7{,}5 */
const fmt = (x: number) => {
  const r = Math.round(x * 100) / 100
  return Number.isInteger(r) ? `${r}` : `${r}`.replace('.', '{,}')
}
const ang = (s: string) => `\\angle ${s}`
const deg = (x: number) => `${fmt(x)}^\\circ`
const arc = (s: string) => `\\overset{\\frown}{${s}}`
const cm2 = '\\text{ cm}^2'
const rad = (d: number) => (d * Math.PI) / 180
const pol = (r: number, d: number, c: Pt = [0, 0]): Pt => [c[0] + r * Math.cos(rad(d)), c[1] + r * Math.sin(rad(d))]
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
/** the angle u-w-v at w, in degrees */
const angAt = (u: Pt, w: Pt, v: Pt) => {
  const t = Math.atan2(u[1] - w[1], u[0] - w[0]) - Math.atan2(v[1] - w[1], v[0] - w[0])
  const d = Math.abs((t * 180) / Math.PI) % 360
  return d > 180 ? 360 - d : d
}
const angOf = (p: Pts, n: string) => angAt(p[n[0]], p[n[1]], p[n[2]])
/** the distance from p to line ab */
const toLine = (p: Pt, a: Pt, b: Pt) => dist(p, foot(p, a, b))
/** the area of a polygon */
const area = (...q: Pt[]) => Math.abs(q.reduce((s, a, i) => { const b = q[(i + 1) % q.length]; return s + a[0] * b[1] - a[1] * b[0] }, 0)) / 2
/** the two points where the tangents from p touch the circle (c, r) */
function touch(c: Pt, r: number, p: Pt): [Pt, Pt] {
  const d = dist(c, p), th = Math.atan2(p[1] - c[1], p[0] - c[0]), f = Math.acos(r / d)
  return [[c[0] + r * Math.cos(th + f), c[1] + r * Math.sin(th + f)], [c[0] + r * Math.cos(th - f), c[1] + r * Math.sin(th - f)]]
}
/** a plane figure about 150 px high, at most 210 px wide; the circles count in its size */
function draw(p: Pts, more: More = {}): Fig {
  const all = [...Object.values(p), ...(more.c ?? []).flatMap((c) => {
    const [x, y] = typeof c.at === 'string' ? p[c.at] : c.at
    return [[x - c.r, y - c.r], [x + c.r, y + c.r]] as Pt[]
  })]
  const xs = all.map((q) => q[0]), ys = all.map((q) => q[1])
  const aspect = (Math.max(...ys) - Math.min(...ys) || 1) / (Math.max(...xs) - Math.min(...xs) || 1)
  return plane(p, Math.round(clamp(20 + 135 / aspect, 70, 210)), more)
}

const PERP = 'Tangenta la cerc este perpendiculară pe raza dusă în punctul de contact.'
const EQUAL = 'Tangentele duse dintr-un punct exterior la un cerc sunt congruente.'

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 75, ex. 2: arc AB = 90°, the tangents in A and B meet in C: AOBC is a square */
export function squareTangents(rng: Rng): Made {
  const byChord = rng() < 0.5
  const d = int(rng, 2, 40), r0 = int(rng, 2, 40)
  const r = byChord ? d / Math.SQRT2 : r0
  const t = int(rng, -35, -10)
  const p: Pts = { O: [0, 0], A: pol(r, t), B: pol(r, t + 90) }
  p.C = meet(p.A, [p.A[0] - p.A[1], p.A[1] + p.A[0]], p.B, [p.B[0] - p.B[1], p.B[1] + p.B[0]])
  const head = `Pe cercul de centru $O$ se iau punctele $A$ și $B$ astfel încât $${arc('AB')} = 90^\\circ$. Tangentele la cerc în $A$ și $B$ se intersectează în $C$.`
  const square = [
    `Unghiul la centru are măsura arcului cuprins între laturile lui: $${ang('AOB')} = 90^\\circ$.`,
    `${PERP} Deci $OA \\perp AC$ și $OB \\perp BC$. Patrulaterul $AOBC$ are trei unghiuri drepte, deci este dreptunghi; cum $OA = OB$ (raze), $AOBC$ este pătrat și $${ang('ACB')} = 90^\\circ$.`,
  ]
  return byChord
    ? {
      text: `${head} Dacă $AB = ${d}$ cm, aflați măsura unghiului $ACB$ și aria patrulaterului $AOBC$.`,
      solution: lines(
        ...square,
        `$AB$ și $OC$ sunt diagonalele pătratului, congruente și perpendiculare: $${'\\mathcal{A}'}_{AOBC} = \\frac{AB \\cdot OC}{2} = \\frac{${d} \\cdot ${d}}{2} = ${fmt((d * d) / 2)}${cm2}$.`,
      ),
      verify: () => close(dist(p.A, p.B), d) && close(angOf(p, 'ACB'), 90) && close(area(p.A, p.O, p.B, p.C), (d * d) / 2),
      fig: draw(p, { s: 'A-O-B A-C-B A-B', c: [{ at: 'O', r }], dot: 'O' }),
    }
    : {
      text: `${head} Dacă raza cercului este de $${r0}$ cm, aflați măsura unghiului $ACB$, perimetrul și aria patrulaterului $AOBC$.`,
      solution: lines(
        ...square,
        `$P_{AOBC} = 4 \\cdot ${r0} = ${4 * r0}$ cm și $\\mathcal{A}_{AOBC} = ${r0}^2 = ${r0 * r0}${cm2}$.`,
      ),
      verify: () => close(dist(p.A, p.C) + dist(p.C, p.B) + 2 * r, 4 * r0) && close(angOf(p, 'ACB'), 90) && close(area(p.A, p.O, p.B, p.C), r0 * r0),
      fig: draw(p, { s: 'A-O-B A-C-B', c: [{ at: 'O', r }], dot: 'O' }),
    }
}

/** p. 75, ex. 3 with numbers: the angle between the tangent in B and the chord BC */
export function tangentChordAngle(rng: Rng): Made {
  const x = 2 * int(rng, 10, 55)
  const p: Pts = { O: [0, 0], A: [-1, 0], B: [1, 0], C: pol(1, x) }
  p.D = meet(p.A, p.C, p.B, [1, 1])
  p.T = [1, -0.35]
  return {
    text: `Fie $A$ și $B$ puncte diametral opuse pe un cerc de centru $O$, iar $C$ un punct al cercului cu $${arc('BC')} = ${deg(x)}$. Dreapta $AC$ intersectează tangenta în $B$ la cerc în $D$. Aflați măsurile unghiurilor $DAB$, $DBC$ și $ADB$ și arătați că $${ang('DBC')} \\equiv ${ang('DAB')}$.`,
    solution: lines(
      `Unghiul înscris $DAB$ (adică $CAB$) are jumătate din măsura arcului cuprins: $${ang('DAB')} = ${deg(x)} : 2 = ${deg(x / 2)}$.`,
      `Unghiul $DBC$ are vârful pe cerc, o latură coardă și cealaltă tangentă, deci are jumătate din măsura arcului cuprins între laturi: $${ang('DBC')} = ${deg(x)} : 2 = ${deg(x / 2)}$. Așadar $${ang('DBC')} \\equiv ${ang('DAB')}$.`,
      `${PERP} Deci $AB \\perp BD$, iar în triunghiul $ABD$, dreptunghic în $B$: $${ang('ADB')} = 90^\\circ - ${deg(x / 2)} = ${deg(90 - x / 2)}$.`,
    ),
    verify: () => close(angOf(p, 'DAB'), x / 2) && close(angOf(p, 'DBC'), x / 2) && close(angOf(p, 'ADB'), 90 - x / 2) && close(angOf(p, 'BOC'), x),
    fig: draw(p, { s: 'A-B A-D T-D B-C', c: [{ at: 'O', r: 1 }], dot: 'O', l: { T: '' } }),
  }
}

/** p. 75, ex. 4: two secant circles of the same radius; O₁AO₂B is a rhombus (a square when O₁A is a tangent) */
export function equalCircles(rng: Rng): Made {
  const r = int(rng, 2, 40)
  const kind = pick(rng, ['rhombus', 'square', 'sixty'] as const)
  const d = kind === 'square' ? r * Math.SQRT2 : kind === 'sixty' ? r : 1.3 * r
  const h = Math.sqrt(r * r - (d * d) / 4)
  const p: Pts = { O1: [0, 0], O2: [d, 0], A: [d / 2, h], B: [d / 2, -h] }
  const head = `Două cercuri de centre $O_1$ și $O_2$, cu razele egale de $${r}$ cm, sunt secante în $A$ și $B$.`
  const rhombus = `$O_1A = O_1B = ${r}$ cm (raze în cercul de centru $O_1$) și $O_2A = O_2B = ${r}$ cm (raze în cercul de centru $O_2$). Patrulaterul $O_1AO_2B$ are toate laturile congruente, deci este romb.`
  const sides = () => [p.A, p.B].every((q) => close(dist(p.O1, q), r) && close(dist(p.O2, q), r))
  if (kind === 'rhombus') {
    return {
      text: `${head} Ce fel de patrulater este $O_1AO_2B$? Aflați perimetrul lui.`,
      solution: lines(rhombus, `$P_{O_1AO_2B} = 4 \\cdot ${r} = ${4 * r}$ cm.`),
      verify: () => sides() && close(dist(p.O1, p.A) * 4, 4 * r),
      noFig: true,
    }
  }
  if (kind === 'square') {
    return {
      text: `${head} Dreapta $O_1A$ este tangentă la cercul de centru $O_2$. Ce fel de patrulater este $O_1AO_2B$? Aflați perimetrul și aria lui.`,
      solution: lines(
        rhombus,
        `${PERP} Cum $O_1A$ este tangentă în $A$ la cercul de centru $O_2$, $O_1A \\perp O_2A$, deci $${ang('O_1AO_2')} = 90^\\circ$. Un romb cu un unghi drept este pătrat.`,
        `$P_{O_1AO_2B} = 4 \\cdot ${r} = ${4 * r}$ cm și $\\mathcal{A}_{O_1AO_2B} = ${r}^2 = ${r * r}${cm2}$.`,
      ),
      verify: () => sides() && close(angAt(p.O1, p.A, p.O2), 90) && close(area(p.O1, p.A, p.O2, p.B), r * r),
      noFig: true,
    }
  }
  return {
    text: `${head} Distanța dintre centre este $O_1O_2 = ${r}$ cm. Ce fel de patrulater este $O_1AO_2B$? Aflați măsurile unghiurilor lui.`,
    solution: lines(
      rhombus,
      `$O_1O_2 = O_1A = O_2A = ${r}$ cm, deci triunghiul $O_1AO_2$ este echilateral și $${ang('AO_1O_2')} = 60^\\circ$. Diagonala $O_1O_2$ a rombului este bisectoarea unghiului $AO_1B$, deci $${ang('AO_1B')} = ${ang('AO_2B')} = 120^\\circ$, iar $${ang('O_1AO_2')} = ${ang('O_1BO_2')} = 180^\\circ - 120^\\circ = 60^\\circ$.`,
    ),
    verify: () => sides() && close(angAt(p.A, p.O1, p.B), 120) && close(angAt(p.O1, p.A, p.O2), 60) && close(dist(p.O1, p.O2), r),
    noFig: true,
  }
}

/** p. 75, ex. 5 without Pythagoras: the radius from OB and ∡OBA = 30°; an angle and the arc it cuts */
export function tangentAngles(rng: Rng): Made {
  if (rng() < 0.5) {
    const a = int(rng, 2, 40)
    const p: Pts = { O: [0, 0], A: pol(a, 60), B: [2 * a, 0] }
    return {
      text: `Din punctul $B$, exterior unui cerc de centru $O$, se duce tangenta $BA$ la cerc, $A$ fiind punctul de contact. Dacă $OB = ${2 * a}$ cm și $${ang('OBA')} = 30^\\circ$, aflați raza cercului și măsura unghiului $AOB$.`,
      solution: lines(
        `${PERP} Deci $OA \\perp AB$ și triunghiul $OAB$ este dreptunghic în $A$.`,
        `Cateta $OA$ se opune unghiului de $30^\\circ$, deci este jumătate din ipotenuză: $r = OA = ${2 * a} : 2 = ${a}$ cm.`,
        `$${ang('AOB')} = 90^\\circ - 30^\\circ = 60^\\circ$.`,
      ),
      verify: () => close(angOf(p, 'OAB'), 90) && close(angOf(p, 'OBA'), 30) && close(dist(p.O, p.A), a) && close(angOf(p, 'AOB'), 60),
      fig: draw(p, { s: 'O-A-B-O', c: [{ at: 'O', r: a }], dot: 'O' }),
    }
  }
  const x = int(rng, 15, 70), t = 90 - x
  const p: Pts = { O: [0, 0], A: pol(1, t), B: [1 / Math.cos(rad(t)), 0], D: [1, 0] }
  return {
    text: `Din punctul $B$, exterior unui cerc de centru $O$, se duce tangenta $BA$ la cerc, $A$ fiind punctul de contact, iar segmentul $OB$ intersectează cercul în $D$. Dacă $${ang('OBA')} = ${deg(x)}$, aflați măsura unghiului $AOB$, a arcului mic $${arc('AD')}$ și a unghiului $OAD$.`,
    solution: lines(
      `${PERP} Deci $OA \\perp AB$ și, în triunghiul $OAB$, dreptunghic în $A$: $${ang('AOB')} = 90^\\circ - ${deg(x)} = ${deg(t)}$.`,
      `Unghiul la centru $AOD$ are măsura arcului cuprins între laturile lui: $${arc('AD')} = ${deg(t)}$.`,
      `Triunghiul $OAD$ este isoscel ($OA = OD$, raze), deci $${ang('OAD')} = (180^\\circ - ${deg(t)}) : 2 = ${deg((180 - t) / 2)}$.`,
    ),
    verify: () => close(angOf(p, 'OAB'), 90) && close(angOf(p, 'OBA'), x) && close(angOf(p, 'AOD'), t) && close(angOf(p, 'OAD'), (180 - t) / 2),
    fig: draw(p, { s: 'O-A-B-O A-D', c: [{ at: 'O', r: 1 }], dot: 'O' }),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** the triangle ABC with ∡B = b, ∡C = c on BC, its incircle (centre O) touching AB in M, AC in N, BC in P */
function incircle(b: number, c: number): Pts {
  const B: Pt = [0, 0], C: Pt = [1, 0]
  const A = meet(B, pol(1, b), C, pol(1, 180 - c, C))
  const la = dist(B, C), lb = dist(A, C), lc = dist(A, B), s = la + lb + lc
  const O: Pt = [(la * A[0] + lb * B[0] + lc * C[0]) / s, (la * A[1] + lb * B[1] + lc * C[1]) / s]
  return { A, B, C, O, M: foot(O, A, B), N: foot(O, A, C), P: foot(O, B, C) }
}

/** p. 75, ex. 7: the incircle; ∡MON and the arcs from the angles of the triangle, and backwards */
export function incircleAngles(rng: Rng): Made {
  let a = 0, b = 0, c = 0
  do { a = int(rng, 30, 110); b = int(rng, 30, 100); c = 180 - a - b } while (c < 30)
  const p = incircle(b, c)
  const r = dist(p.O, p.P)
  const fig = draw(p, { s: 'A-B-C-A O-M O-N O-P', c: [{ at: 'O', r }], dot: 'O' })
  const quad = (V: string, X: string, Y: string, v: number) =>
    `În patrulaterul $${V}${X}O${Y}$, $${ang(`O${X}${V}`)} = ${ang(`O${Y}${V}`)} = 90^\\circ$, deci $${ang(`${X}O${Y}`)} = 360^\\circ - 90^\\circ - 90^\\circ - ${ang(V)} = 180^\\circ - ${deg(v)} = ${deg(180 - v)}$, iar $${arc(X + Y)} = ${ang(`${X}O${Y}`)} = ${deg(180 - v)}$.`
  const head = 'Cercul înscris în triunghiul $ABC$ are centrul în $O$ și atinge laturile triunghiului în $M \\in AB$, $N \\in AC$ și $P \\in BC$.'
  const why = `${PERP} Deci $OM \\perp AB$, $ON \\perp AC$, $OP \\perp BC$. Unghiul la centru are măsura arcului cuprins între laturile lui.`
  if (rng() < 0.6) {
    return {
      text: `${head} Știind că $${ang('A')} = ${deg(a)}$ și $${ang('B')} = ${deg(b)}$, aflați măsurile unghiului $MON$ și ale arcelor mici $${arc('NP')}$ și $${arc('MP')}$.`,
      solution: lines(
        why,
        `$${ang('C')} = 180^\\circ - ${deg(a)} - ${deg(b)} = ${deg(c)}$.`,
        quad('A', 'M', 'N', a),
        quad('C', 'N', 'P', c),
        quad('B', 'M', 'P', b),
      ),
      verify: () => close(angOf(p, 'BAC'), a) && close(angOf(p, 'MON'), 180 - a) && close(angOf(p, 'NOP'), 180 - c) && close(angOf(p, 'MOP'), 180 - b),
      fig,
    }
  }
  const u = 180 - a, v = 180 - c
  return {
    text: `${head} Știind că arcele mici au măsurile $${arc('MN')} = ${deg(u)}$ și $${arc('NP')} = ${deg(v)}$, aflați măsurile unghiurilor triunghiului $ABC$.`,
    solution: lines(
      why,
      `$${ang('MON')} = ${deg(u)}$, iar în patrulaterul $AMON$, cu $${ang('OMA')} = ${ang('ONA')} = 90^\\circ$: $${ang('A')} = 180^\\circ - ${deg(u)} = ${deg(a)}$.`,
      `$${ang('NOP')} = ${deg(v)}$, iar în patrulaterul $CNOP$: $${ang('C')} = 180^\\circ - ${deg(v)} = ${deg(c)}$.`,
      `$${ang('B')} = 180^\\circ - ${deg(a)} - ${deg(c)} = ${deg(b)}$.`,
    ),
    verify: () => close(angOf(p, 'MON'), u) && close(angOf(p, 'NOP'), v) && close(angOf(p, 'BAC'), a) && close(angOf(p, 'ABC'), b) && close(angOf(p, 'ACB'), c),
    fig,
  }
}

/** p. 75, ex. 9 and 11: a diameter AB and the tangent in B */
export function diameterTangent(rng: Rng): Made {
  if (rng() < 0.5) {
    const u = 2 * int(rng, 35, 80)
    const p: Pts = { O: [0, 0], A: [-1, 0], B: [1, 0], D: pol(1, 180 - u) }
    p.C = meet(p.A, p.D, p.B, [1, 1])
    p.T = [1, -0.35]
    return {
      text: `Pe un cerc de diametru $AB$ și centru $O$ se află un punct $D$ astfel încât $${arc('AD')} = ${deg(u)}$. Știind că $C$ este intersecția dintre $AD$ și tangenta în $B$ la cerc, aflați măsurile unghiurilor $DBA$, $ADB$ și $ACB$.`,
      solution: lines(
        `Unghiul înscris $DBA$ are jumătate din măsura arcului cuprins: $${ang('DBA')} = ${deg(u)} : 2 = ${deg(u / 2)}$.`,
        `Unghiul $ADB$ este înscris într-un semicerc, deci $${ang('ADB')} = 90^\\circ$.`,
        `$${arc('BD')} = 180^\\circ - ${deg(u)} = ${deg(180 - u)}$, deci $${ang('DAB')} = ${deg(180 - u)} : 2 = ${deg(90 - u / 2)}$. ${PERP} Deci $AB \\perp BC$, iar în triunghiul $ABC$, dreptunghic în $B$: $${ang('ACB')} = 90^\\circ - ${deg(90 - u / 2)} = ${deg(u / 2)}$.`,
      ),
      verify: () => close(angOf(p, 'AOD'), u) && close(angOf(p, 'DBA'), u / 2) && close(angOf(p, 'ADB'), 90) && close(angOf(p, 'ACB'), u / 2),
      fig: draw(p, { s: 'A-B A-C T-C B-D', c: [{ at: 'O', r: 1 }], dot: 'O', l: { T: '' } }),
    }
  }
  const v = 2 * int(rng, 10, 55)
  const p: Pts = { O: [0, 0], A: [-1, 0], B: [1, 0], C: pol(1, v) }
  p.E = meet(p.A, p.C, p.B, [1, 1])
  p.T = [1, -0.35]
  return {
    text: `Pe un cerc de diametru $AB$ și centru $O$ se află un punct $C$ astfel încât $${arc('CB')} = ${deg(v)}$. Dacă punctul $E$ este intersecția dintre $AC$ și tangenta în $B$ la cerc, aflați măsurile unghiurilor $BAC$, $BEA$, $AOC$ și măsura arcului mic $${arc('AC')}$.`,
    solution: lines(
      `Unghiul înscris $BAC$ are jumătate din măsura arcului cuprins: $${ang('BAC')} = ${deg(v)} : 2 = ${deg(v / 2)}$.`,
      `${PERP} Deci $AB \\perp BE$, iar în triunghiul $ABE$, dreptunghic în $B$: $${ang('BEA')} = 90^\\circ - ${deg(v / 2)} = ${deg(90 - v / 2)}$.`,
      `$${arc('AC')} = 180^\\circ - ${deg(v)} = ${deg(180 - v)}$ (semicercul $ACB$), iar unghiul la centru are măsura arcului cuprins: $${ang('AOC')} = ${deg(180 - v)}$.`,
    ),
    verify: () => close(angOf(p, 'BOC'), v) && close(angOf(p, 'BAC'), v / 2) && close(angOf(p, 'BEA'), 90 - v / 2) && close(angOf(p, 'AOC'), 180 - v),
    fig: draw(p, { s: 'A-B A-E T-E O-C', c: [{ at: 'O', r: 1 }], dot: 'O', l: { T: '' } }),
  }
}

/** p. 75, ex. 10: the two tangents from A touch the circle in B and C; the arc BC and ∡BAC, one from the other */
export function exteriorTangents(rng: Rng): Made {
  const fwd = rng() < 0.5
  const x = fwd ? int(rng, 50, 140) : 180 - int(rng, 40, 130)
  const y = 180 - x
  const p: Pts = { O: [0, 0], A: [1 / Math.cos(rad(x / 2)), 0], B: pol(1, x / 2), C: pol(1, -x / 2) }
  const fig = draw(p, { s: 'B-A-C B-O-C', c: [{ at: 'O', r: 1 }], dot: 'O' })
  const head = 'Dintr-un punct $A$, exterior unui cerc de centru $O$, se duc tangentele la cerc, care ating cercul în $B$ și $C$.'
  const quad = `${PERP} Deci $${ang('ABO')} = ${ang('ACO')} = 90^\\circ$, iar în patrulaterul $ABOC$: $${ang('BOC')} + ${ang('BAC')} = 360^\\circ - 90^\\circ - 90^\\circ = 180^\\circ$.`
  if (fwd) {
    return {
      text: `${head} Dacă arcul mic $${arc('BC')}$ are $${deg(x)}$, aflați măsurile unghiurilor $BOC$, $BAC$ și $ABC$.`,
      solution: lines(
        `Unghiul la centru are măsura arcului cuprins între laturile lui: $${ang('BOC')} = ${deg(x)}$.`,
        quad,
        `$${ang('BAC')} = 180^\\circ - ${deg(x)} = ${deg(y)}$.`,
        `${EQUAL} Deci $AB = AC$, triunghiul $ABC$ este isoscel și $${ang('ABC')} = (180^\\circ - ${deg(y)}) : 2 = ${deg(x / 2)}$.`,
      ),
      verify: () => close(angOf(p, 'BOC'), x) && close(angOf(p, 'BAC'), y) && close(angOf(p, 'ABC'), x / 2) && close(dist(p.A, p.B), dist(p.A, p.C)),
      fig,
    }
  }
  return {
    text: `${head} Dacă $${ang('BAC')} = ${deg(y)}$, aflați măsura unghiului $BOC$, măsurile celor două arce $BC$ și măsura unghiului $OBC$.`,
    solution: lines(
      quad,
      `$${ang('BOC')} = 180^\\circ - ${deg(y)} = ${deg(x)}$. Unghiul la centru are măsura arcului cuprins, deci arcul mic $${arc('BC')}$ are $${deg(x)}$, iar arcul mare $${arc('BC')}$ are $360^\\circ - ${deg(x)} = ${deg(360 - x)}$.`,
      `Triunghiul $OBC$ este isoscel ($OB = OC$, raze): $${ang('OBC')} = (180^\\circ - ${deg(x)}) : 2 = ${deg(y / 2)}$.`,
    ),
    verify: () => close(angOf(p, 'BAC'), y) && close(angOf(p, 'BOC'), x) && close(angOf(p, 'OBC'), y / 2) && close(angOf(p, 'ABO'), 90),
    fig,
  }
}

/** p. 75–76, ex. 12 and 13: A on the circle, OB meets the circle in D; ∡OAB = 90°, so BA is a tangent */
export function tangentCheck(rng: Rng): Made {
  const kind = pick(rng, ['arc', 'iso', 'equal'] as const)
  const head = 'Fie $A$ un punct pe un cerc de centru $O$ și $B$ un punct exterior cercului astfel încât segmentul $OB$ intersectează cercul în punctul $D$.'
  const end = `Un unghi drept $OAB$ arată că $BA \\perp OA$ în punctul $A$ al cercului, deci $BA$ este tangentă la cerc.`
  /** B on ray OD (D = (1, 0)) seen from A under the angle beta to O */
  const build = (th: number, beta: number): Pts => {
    const A = pol(1, th)
    return { O: [0, 0], D: [1, 0], A, B: [A[0] + A[1] / Math.tan(rad(beta)), 0] }
  }
  const fig = (p: Pts) => draw(p, { s: 'O-A-B-O A-D', c: [{ at: 'O', r: 1 }], dot: 'O' })
  if (kind === 'arc') {
    const u = int(rng, 20, 75), b = 90 - u
    const p = build(u, b)
    return {
      text: `${head} Dacă $${arc('AD')} = ${deg(u)}$ și $${ang('ABO')} = ${deg(b)}$, aflați măsura unghiului $OAB$ și arătați că $BA$ este tangentă la cerc.`,
      solution: lines(
        `Unghiul la centru are măsura arcului cuprins: $${ang('AOB')} = ${ang('AOD')} = ${deg(u)}$.`,
        `În triunghiul $OAB$: $${ang('OAB')} = 180^\\circ - ${deg(u)} - ${deg(b)} = 90^\\circ$.`,
        end,
      ),
      verify: () => close(angOf(p, 'AOD'), u) && close(angOf(p, 'ABO'), b) && close(angOf(p, 'OAB'), 90) && p.B[0] > 1,
      fig: fig(p),
    }
  }
  if (kind === 'iso') {
    const v = int(rng, 52, 85), t = 180 - 2 * v, b = 2 * v - 90
    const p = build(t, b)
    return {
      text: `${head} Dacă $${ang('ODA')} = ${deg(v)}$ și $${ang('ABO')} = ${deg(b)}$, aflați măsura unghiului $OAB$ și arătați că $BA$ este tangentă la cerc.`,
      solution: lines(
        `Triunghiul $OAD$ este isoscel ($OA = OD$, raze), deci $${ang('OAD')} = ${ang('ODA')} = ${deg(v)}$ și $${ang('AOD')} = 180^\\circ - 2 \\cdot ${deg(v)} = ${deg(t)}$.`,
        `În triunghiul $OAB$: $${ang('OAB')} = 180^\\circ - ${deg(t)} - ${deg(b)} = 90^\\circ$.`,
        end,
      ),
      verify: () => close(angOf(p, 'ODA'), v) && close(angOf(p, 'ABO'), b) && close(angOf(p, 'OAB'), 90) && p.B[0] > 1,
      fig: fig(p),
    }
  }
  const r = int(rng, 2, 40)
  const p: Pts = { O: [0, 0], D: [r, 0], A: pol(r, 60), B: [2 * r, 0] }
  return {
    text: `${head} Raza cercului este de $${r}$ cm și $DO = DA = DB$. Arătați că $BA$ este tangentă la cerc și aflați lungimea segmentului $OB$ și măsura unghiului $ABO$.`,
    solution: lines(
      `$DA = DO = DB$, deci $AD$ este mediana triunghiului $OAB$ și are jumătate din latura $OB$. Prin reciproca teoremei medianei, triunghiul $OAB$ este dreptunghic în $A$: $${ang('OAB')} = 90^\\circ$.`,
      end,
      `$OB = 2 \\cdot OD = 2 \\cdot ${r} = ${2 * r}$ cm. Triunghiul $OAD$ are $OA = OD = DA = ${r}$ cm, deci este echilateral și $${ang('AOB')} = 60^\\circ$; atunci $${ang('ABO')} = 90^\\circ - 60^\\circ = 30^\\circ$.`,
    ),
    verify: () => close(dist(p.D, p.O), dist(p.D, p.A)) && close(dist(p.D, p.A), dist(p.D, p.B)) && close(angOf(p, 'OAB'), 90) && close(dist(p.O, p.B), 2 * r) && close(angOf(p, 'ABO'), 30),
    fig: draw(p, { s: 'O-A-B-O A-D', c: [{ at: 'O', r }], dot: 'O' }),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 75, ex. 6: AO = 2r, the tangents AB and AC */
export function tangentsDouble(rng: Rng): Made {
  const r = int(rng, 2, 40)
  const p: Pts = { O: [0, 0], A: [2 * r, 0] }
  ;[p.B, p.C] = touch(p.O, r, p.A)
  const S = (3 * r * r * Math.sqrt(3)) / 4
  return {
    text: `Fie cercul de centru $O$ și rază $${r}$ cm și punctul $A$ aflat la distanța $AO = ${2 * r}$ cm. Aflați: a) lungimea tangentelor $AB$ și $AC$ duse din $A$ la cerc, $B$ și $C$ aparținând cercului; b) măsura unghiului $BAO$; c) lungimea segmentului $BC$; d) aria triunghiului $ABC$.`,
    solution: lines(
      `a) ${PERP} Deci triunghiul $OBA$ este dreptunghic în $B$. Din teorema lui Pitagora: $AB^2 = AO^2 - OB^2 = ${4 * r * r} - ${r * r} = ${3 * r * r}$, deci $AB = ${surd(r, 1, 3)}$ cm. ${EQUAL} Deci $AC = AB = ${surd(r, 1, 3)}$ cm.`,
      `b) În triunghiul $OBA$, cateta $OB = ${r}$ cm este jumătate din ipotenuza $AO = ${2 * r}$ cm, deci se opune unui unghi de $30^\\circ$: $${ang('BAO')} = 30^\\circ$.`,
      `c) Triunghiurile $OBA$ și $OCA$ sunt congruente (ipotenuza $AO$ comună, $OB = OC$), deci $${ang('CAO')} = ${ang('BAO')} = 30^\\circ$ și $${ang('BAC')} = 60^\\circ$. Triunghiul $ABC$ este isoscel cu un unghi de $60^\\circ$, deci echilateral: $BC = AB = ${surd(r, 1, 3)}$ cm.`,
      `d) $\\mathcal{A}_{\\triangle ABC} = \\frac{\\ell^2\\sqrt{3}}{4} = \\frac{${3 * r * r}\\sqrt{3}}{4} = ${surd(3 * r * r, 4, 3)}${cm2}$.`,
    ),
    verify: () => close(dist(p.A, p.B), r * Math.sqrt(3)) && close(dist(p.A, p.C), r * Math.sqrt(3)) && close(angOf(p, 'BAO'), 30)
      && close(dist(p.B, p.C), r * Math.sqrt(3)) && close(area(p.A, p.B, p.C), S) && close(angOf(p, 'OBA'), 90),
    fig: draw(p, { s: 'B-A-C-B O-B O-C O-A', c: [{ at: 'O', r }], dot: 'O' }),
  }
}

/** p. 76, ex. 15: the radius of the circle inscribed in a right triangle (Pythagoras for the third side) */
export function rightIncircle(rng: Rng): Made {
  const [b, c, a] = rightTriangle(rng, 100) // AC = b, AB = c, BC = a
  const r = (b + c - a) / 2
  const p: Pts = { A: [0, 0], B: [c, 0], C: [0, b] }
  const s = a + b + c
  p.O = [(a * p.A[0] + b * p.B[0] + c * p.C[0]) / s, (a * p.A[1] + b * p.B[1] + c * p.C[1]) / s]
  p.M = foot(p.O, p.A, p.B); p.N = foot(p.O, p.A, p.C); p.P = foot(p.O, p.B, p.C)
  const byHyp = rng() < 0.5
  const pyth = byHyp
    ? `Din teorema lui Pitagora în triunghiul $ABC$: $AB^2 = BC^2 - AC^2 = ${a * a} - ${b * b} = ${c * c}$, deci $AB = ${c}$ cm.`
    : `Din teorema lui Pitagora în triunghiul $ABC$: $BC^2 = AB^2 + AC^2 = ${c * c} + ${b * b} = ${a * a}$, deci $BC = ${a}$ cm.`
  const given = byHyp ? `$AC = ${b}$ cm și $BC = ${a}$ cm` : `$AB = ${c}$ cm și $AC = ${b}$ cm`
  const ask = byHyp ? 'Aflați raza cercului înscris în triunghi.' : 'Aflați raza cercului înscris în triunghi și lungimile segmentelor $BP$ și $CP$.'
  return {
    text: `În triunghiul $ABC$ cu $${ang('A')} = 90^\\circ$, ${given}, cercul înscris, de centru $O$, atinge laturile $AB$, $AC$ și $BC$ în $M$, $N$, respectiv $P$. ${ask}`,
    solution: lines(
      pyth,
      `${PERP} Deci $OM \\perp AB$, $ON \\perp AC$; patrulaterul $AMON$ are trei unghiuri drepte și $OM = ON = r$, deci este pătrat: $AM = AN = r$.`,
      `${EQUAL} Deci $BM = BP$ și $CN = CP$, iar $BC = BP + CP = (AB - r) + (AC - r)$.`,
      `$${a} = ${c} + ${b} - 2r \\Rightarrow 2r = ${b + c - a} \\Rightarrow r = ${fmt(r)}$ cm.`,
      byHyp ? '' : `$BP = BM = ${c} - ${fmt(r)} = ${fmt(c - r)}$ cm și $CP = CN = ${b} - ${fmt(r)} = ${fmt(b - r)}$ cm.`,
    ),
    verify: () => close(toLine(p.O, p.A, p.B), r) && close(toLine(p.O, p.B, p.C), r) && close(toLine(p.O, p.A, p.C), r)
      && close(dist(p.B, p.C), a) && close(dist(p.B, p.P), c - r) && close(dist(p.C, p.P), b - r),
    fig: draw(p, { s: 'A-B-C-A O-M O-N O-P', c: [{ at: 'O', r }], dot: 'O', ra: ['BAC'] }),
  }
}

const TRAP: [number, number, number][] = []
for (let k = 1; k <= 12; k++) for (let m = 1; m <= 5; m++) for (let n = m + 1; n <= 8; n++) if (k * n * n <= 72) TRAP.push([k * m * m, k * n * n, k * m * n])

/** p. 76, ex. 14 with numbers: the isosceles trapezoid circumscribed to a circle (leg = midline, the height by Pythagoras) */
export function circumTrapezoid(rng: Rng): Made {
  const [b, B, h] = pick(rng, TRAP) // CD = b, AB = B, the height
  const l = (B + b) / 2, q = (B - b) / 2
  const p: Pts = { A: [-B / 2, 0], B: [B / 2, 0], C: [b / 2, h], D: [-b / 2, h], O: [0, h / 2] }
  p.E = [b / 2, 0]
  const fromBases = rng() < 0.5
  const given = fromBases ? `bazele $AB = ${B}$ cm și $CD = ${b}$ cm` : `baza mare $AB = ${B}$ cm și latura $AD = ${fmt(l)}$ cm`
  const ask = fromBases ? 'Aflați lungimea laturilor neparalele, lungimea liniei mijlocii, înălțimea trapezului și raza cercului.' : 'Aflați lungimea bazei mici, lungimea liniei mijlocii, înălțimea trapezului și raza cercului.'
  const sides = fromBases
    ? `$AD + BC = AB + CD = ${B} + ${b} = ${B + b}$ cm, iar $AD = BC$ (trapez isoscel), deci $AD = BC = ${fmt(l)}$ cm.`
    : `$AB + CD = AD + BC = 2 \\cdot ${fmt(l)} = ${B + b}$ cm (trapez isoscel), deci $CD = ${B + b} - ${B} = ${b}$ cm.`
  return {
    text: `Trapezul isoscel $ABCD$ ($AB \\parallel CD$) este circumscris unui cerc de centru $O$ și are ${given}. ${ask}`,
    solution: lines(
      `${EQUAL} Din fiecare vârf, cele două tangente au aceeași lungime, deci suma bazelor este egală cu suma laturilor neparalele.`,
      sides,
      `Linia mijlocie: $\\frac{AB + CD}{2} = \\frac{${B} + ${b}}{2} = ${fmt(l)}$ cm, congruentă cu latura neparalelă.`,
      `Fie $CE \\perp AB$, $E \\in AB$. În trapezul isoscel, $EB = \\frac{AB - CD}{2} = ${fmt(q)}$ cm. Din teorema lui Pitagora în triunghiul $CEB$: $CE^2 = BC^2 - EB^2 = ${fmt(l * l)} - ${fmt(q * q)} = ${h * h}$, deci $h = CE = ${h}$ cm.`,
      `Cercul este tangent la ambele baze, deci diametrul lui este înălțimea trapezului: $r = ${h} : 2 = ${fmt(h / 2)}$ cm.`,
    ),
    verify: () => close(toLine(p.O, p.B, p.C), h / 2) && close(toLine(p.O, p.A, p.D), h / 2) && close(toLine(p.O, p.A, p.B), h / 2) && close(toLine(p.O, p.C, p.D), h / 2)
      && close(dist(p.A, p.D), l) && close(dist(p.B, p.C), l) && close(dist(p.C, p.E), h) && b < B,
    fig: draw(p, { s: 'A-B-C-D-A C-E', c: [{ at: 'O', r: h / 2 }], dot: 'O', ra: ['CEB'] }),
  }
}

/** p. 75, ex. 1 and 5 with Pythagoras: OP from the tangent segment; the area of OAB from OB and ∡OBA = 30° */
export function tangentPythagoras(rng: Rng): Made {
  if (rng() < 0.5) {
    const [r, t, h] = rightTriangle(rng, 100)
    const p: Pts = { O: [0, 0], A: [0, -r], P: [t, -r], D: [(t * r) / h, (-r * r) / h] }
    return {
      text: `În punctul $A$, aflat pe un cerc de centru $O$ și rază $${r}$ cm, se duce tangenta la cerc, pe care se ia punctul $P$ astfel încât $AP = ${t}$ cm. Aflați lungimea segmentului $OP$ și lungimea segmentului $PD$, unde $D$ este punctul în care $OP$ intersectează cercul.`,
      solution: lines(
        `${PERP} Deci $OA \\perp AP$ și triunghiul $OAP$ este dreptunghic în $A$.`,
        `Din teorema lui Pitagora: $OP^2 = OA^2 + AP^2 = ${r * r} + ${t * t} = ${h * h}$, deci $OP = ${h}$ cm.`,
        `$OD = ${r}$ cm (rază), deci $PD = OP - OD = ${h} - ${r} = ${h - r}$ cm.`,
      ),
      verify: () => close(dist(p.O, p.P), h) && close(dist(p.O, p.D), r) && close(dist(p.P, p.D), h - r) && close(angOf(p, 'OAP'), 90),
      fig: draw(p, { s: 'O-A-P-O', c: [{ at: 'O', r }], dot: 'O' }),
    }
  }
  const a = int(rng, 2, 40)
  const p: Pts = { O: [0, 0], A: pol(a, 60), B: [2 * a, 0] }
  return {
    text: `Din punctul $B$, exterior unui cerc de centru $O$, se duce tangenta $BA$ la cerc, $A$ fiind punctul de contact. Dacă $OB = ${2 * a}$ cm și $${ang('OBA')} = 30^\\circ$, calculați lungimea tangentei $AB$ și aria triunghiului $OAB$.`,
    solution: lines(
      `${PERP} Deci $OA \\perp AB$ și triunghiul $OAB$ este dreptunghic în $A$.`,
      `Cateta $OA$ se opune unghiului de $30^\\circ$: $OA = ${2 * a} : 2 = ${a}$ cm.`,
      `Din teorema lui Pitagora: $AB^2 = OB^2 - OA^2 = ${4 * a * a} - ${a * a} = ${3 * a * a}$, deci $AB = ${surd(a, 1, 3)}$ cm.`,
      `$\\mathcal{A}_{\\triangle OAB} = \\frac{OA \\cdot AB}{2} = \\frac{${a} \\cdot ${surd(a, 1, 3)}}{2} = ${surd(a * a, 2, 3)}${cm2}$.`,
    ),
    verify: () => close(angOf(p, 'OAB'), 90) && close(angOf(p, 'OBA'), 30) && close(dist(p.A, p.B), a * Math.sqrt(3)) && close(area(p.O, p.A, p.B), (a * a * Math.sqrt(3)) / 2),
    fig: draw(p, { s: 'O-A-B-O', c: [{ at: 'O', r: a }], dot: 'O' }),
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-tangents', label: 'Tangente la cerc dintr-un punct exterior', topic: 'Geometrie',
    forms: {
      1: [squareTangents, tangentChordAngle, equalCircles, tangentAngles],
      2: [incircleAngles, diameterTangent, exteriorTangents, tangentCheck],
      3: [tangentsDouble, rightIncircle, circumTrapezoid, tangentPythagoras],
    },
  },
]
