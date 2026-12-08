// Grade VII geometry after the workbook "cu puișorul", photographed by the user on 5–6 December 2026
// (`clasa7\Culegerea cu puisorul\Geometrie\6 Cercul (p. 73-80)\6.1 Unghi inscris in cerc, coarde si arce (p. 73-75)`,
// answers p. 127): lesson 6.1, the inscribed angle, chords and arcs (ex. 1–30 on p. 73–74; p. 75 holds only 6.2).
// One new kind, `vii-inscribed-angle`. Levels by the book's stars (ex. 1–15 *, 16–30 **), with Pythagoras only at
// level 3, where the book's answers need it:
// level 1: ex. 7, 8 a and 3 without the area (chord = radius ⇔ arc of 60°), ex. 9 and 14 (an inscribed triangle:
// arcs from ∡OBA, ∡OAC; ∡AOC, ∡OBC from ∡A, ∡B), ex. 12 and 13 (four points on a circle).
// Level 2: number versions of ** on the property they use, without Pythagoras: ex. 16 a / 17 b (the arc of 120° and
// d(O; AB) = r/2, the area r²/4 ⇒ an arc of 30° or 150°, by the 30° theorem), ex. 23 a, 25 and 24 b (a diameter seen
// at a right angle; 24 b asked with ∡ADB = 30°, opposite AB, so that no Pythagoras is needed), ex. 20 without the area
// and ex. 11 without the areas (parallel chords, half a hexagon), ex. 27 (the rhombus AMDN, asked with numbers).
// Level 3 (Pythagoras): ex. 3, 4, 8 b (chord, distance and area from an arc of 60°, 90°, 120°), ex. 16 and 2 (the arc
// from the chord; the radius from the chord and its distance), ex. 6 and 10 (two chords from A: BC is a diameter),
// ex. 18 (three distances, the chord AD), ex. 19 (the chord EF ⊥ AB), ex. 15, 24 a and 23 b (a right triangle or a
// rectangle in its circle), ex. 26 (the trapezoid inscribed in a circle).
// Left out: ex. 1 and 5 as they are (r and the chord ⇒ the distance, r and the distance ⇒ the chord: the old
// `vii-circle` already has them, grade7.ts `chordDistance`), ex. 17 a (45° needs the isosceles right triangle read
// backwards; 17 b stays), ex. 20 with the area 9(2 + √3) cm² (a sum with a radical), ex. 21, 22, 28, 29, 30 (proofs,
// no length or angle to compute), ex. 27 as a proof (it returns with numbers). No errors found in the book's answers
// (ex. 9 gives both BC = 140° and 20°, by where O lies; here the statement puts O inside the triangle, so one answer).
// Figures: ex. 7/8 a (a bare chord, drawn to scale it would show the 60°), the area r²/4 (two cases, a figure shows
// one) and ex. 26 (two separate figures, the shape of the trapezoid is what is asked) have none; the others draw
// their own figure from the numbers of the statement, with the given angles marked.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { int, pick, shuffle, type Rng } from './tex'
import { L, close, lines } from './grade7puisor5'
import { foot, meet, mid, plane, type Fig, type Pt } from '../models/figure'

type Pts = Record<string, Pt>
type More = Omit<Fig, 'w' | 'h' | 'p'>
/** 12, 7{,}5 */
const fmt = (x: number) => {
  const r = Math.round(x * 100) / 100
  return Number.isInteger(r) ? `${r}` : `${r}`.replace('.', '{,}')
}
const ang = (s: string) => `\\angle ${s}`
const deg = (x: number) => `${fmt(x)}^\\circ`
const arc = (s: string) => `\\overset{\\frown}{${s}}`
const cm2 = '\\text{ cm}^2'
/** k√m, with 1√m written √m */
const kr = (k: number, m: number) => (k === 1 ? `\\sqrt{${m}}` : `${k}\\sqrt{${m}}`)
const rad = (d: number) => (d * Math.PI) / 180
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
/** the angle u-w-v at w, in degrees */
const angAt = (u: Pt, w: Pt, v: Pt) => {
  const t = Math.atan2(u[1] - w[1], u[0] - w[0]) - Math.atan2(v[1] - w[1], v[0] - w[0])
  const d = Math.abs((t * 180) / Math.PI) % 360
  return d > 180 ? 360 - d : d
}
const angOf = (p: Pts, n: string) => angAt(p[n[0]], p[n[1]], p[n[2]])
const area = (a: Pt, b: Pt, c: Pt) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2
/** the arc from u to v, counterclockwise, as seen from O, in degrees */
const ccw = (p: Pts, u: string, v: string) => {
  const d = ((Math.atan2(p[v][1] - p.O[1], p[v][0] - p.O[0]) - Math.atan2(p[u][1] - p.O[1], p[u][0] - p.O[0])) * 180) / Math.PI
  return ((d % 360) + 360) % 360
}
/** the circle of centre O (at the origin) and radius r, with points at the given directions (degrees, counterclockwise) */
const circ = (r: number, dirs: Record<string, number>): Pts => {
  const p: Pts = { O: [0, 0] }
  for (const [n, d] of Object.entries(dirs)) p[n] = [r * Math.cos(rad(d)), r * Math.sin(rad(d))]
  return p
}
/** a figure with the circle of centre O, radius r */
const cfig = (p: Pts, r: number, more: More = {}, w = 180) => plane(p, w, { c: [{ at: 'O', r }], dot: 'O', ...more })
/** a length: whole, or with a half */
const len = (rng: Rng) => (rng() < 0.7 ? int(rng, 2, 40) : int(rng, 2, 30) + 0.5)
const onLine = (p: Pt, a: Pt, b: Pt) => Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) < 1e-9
const between = (p: Pt, a: Pt, b: Pt) => onLine(p, a, b) && close(dist(a, p) + dist(p, b), dist(a, b))

/** right triangles with whole sides, legs up to 60, both ways round */
const TRIPLES: [number, number, number][] = []
for (let x = 3; x <= 60; x++) {
  for (let y = 3; y <= 60; y++) {
    const z = Math.round(Math.hypot(x, y))
    if (z * z === x * x + y * y) TRIPLES.push([x, y, z])
  }
}
const triple = (rng: Rng, ok: (t: [number, number, number]) => boolean) => pick(rng, TRIPLES.filter(ok))

const INSCRIBED = 'Măsura unui unghi înscris în cerc este jumătate din măsura arcului cuprins între laturile sale.'

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 73, ex. 7, 8 a and 3 (without the area): a chord equal to the radius and the arc of 60° */
export function equalChord(rng: Rng): Made {
  const r = len(rng), v = pick(rng, ['chord', 'arc', 'perim'] as const)
  const p = circ(r, { A: 200, B: 260 })
  const chk = () => close(dist(p.A, p.B), r) && close(angAt(p.A, p.O, p.B), 60) && close(angOf(p, 'OAB'), 60) && close(dist(p.O, p.A), r)
  const equi = `$OA = OB = ${fmt(r)}$ cm (raze)`
  if (v === 'chord') {
    return {
      text: `Într-un cerc de centru $O$ și rază $${fmt(r)}$ cm, coarda $AB$ are lungimea de $${fmt(r)}$ cm. Aflați măsura arcului mic $AB$ și măsura unghiului $OAB$.`,
      solution: lines(
        `${equi} și $AB = ${fmt(r)}$ cm, deci triunghiul $AOB$ este echilateral.`,
        `$${ang('AOB')} = 60^\\circ$, iar arcul mic are măsura unghiului la centru: $${arc('AB')} = 60^\\circ$. $${ang('OAB')} = 60^\\circ$.`,
      ),
      verify: chk,
      noFig: true,
    }
  }
  if (v === 'arc') {
    return {
      text: `Pe cercul de centru $O$ și rază $${fmt(r)}$ cm se află punctele $A$ și $B$ astfel încât $${arc('AB')} = 60^\\circ$. Calculați lungimea coardei $AB$ și perimetrul triunghiului $AOB$.`,
      solution: lines(
        `$${ang('AOB')} = ${arc('AB')} = 60^\\circ$ și ${equi}: triunghiul isoscel $AOB$ are un unghi de $60^\\circ$, deci este echilateral.`,
        `$AB = ${fmt(r)}$ cm și $P_{\\triangle AOB} = 3 \\cdot ${fmt(r)} = ${fmt(3 * r)}$ cm.`,
      ),
      verify: () => chk() && close(dist(p.O, p.A) + dist(p.O, p.B) + dist(p.A, p.B), 3 * r),
      noFig: true,
    }
  }
  return {
    text: `Punctele $A$ și $B$ se află pe un cerc de centru $O$, astfel încât $${arc('AB')} = 60^\\circ$, iar perimetrul triunghiului $AOB$ este de $${fmt(3 * r)}$ cm. Aflați raza cercului, lungimea coardei $AB$ și lungimea unui diametru al cercului.`,
    solution: lines(
      `$${ang('AOB')} = ${arc('AB')} = 60^\\circ$ și $OA = OB$ (raze): triunghiul isoscel $AOB$ are un unghi de $60^\\circ$, deci este echilateral.`,
      `$OA = OB = AB = ${fmt(3 * r)} : 3 = ${fmt(r)}$ cm, deci raza este de $${fmt(r)}$ cm și $AB = ${fmt(r)}$ cm.`,
      `Diametrul: $2 \\cdot ${fmt(r)} = ${fmt(2 * r)}$ cm.`,
    ),
    verify: () => chk() && close(dist(p.O, p.A) + dist(p.O, p.B) + dist(p.A, p.B), 3 * r),
    noFig: true,
  }
}

/** p. 73, ex. 9 and p. 74, ex. 14: the arcs and the angles of a triangle inscribed in a circle */
export function inscribedTriangle(rng: Rng): Made {
  if (rng() < 0.5) {
    let a = 0, b = 0
    do { a = int(rng, 10, 70); b = int(rng, 10, 70) } while (a + b > 80 || a === b)
    const X = 180 - 2 * a, Y = 180 - 2 * b, Z = 360 - X - Y
    const p = circ(1, { A: 90, B: 270 - 2 * a, C: 2 * b - 90 })
    return {
      text: `Triunghiul $ABC$ este înscris în cercul de centru $O$, care se află în interiorul triunghiului. Știind că $${ang('OBA')} = ${deg(a)}$ și $${ang('OAC')} = ${deg(b)}$, aflați măsurile arcelor $AB$, $AC$ și $BC$ care nu conțin al treilea vârf al triunghiului.`,
      solution: lines(
        `$OA = OB$ (raze), deci triunghiul $AOB$ este isoscel: $${ang('OAB')} = ${ang('OBA')} = ${deg(a)}$ și $${ang('AOB')} = 180^\\circ - 2 \\cdot ${deg(a)} = ${deg(X)}$. Arcul are măsura unghiului la centru: $${arc('AB')} = ${deg(X)}$.`,
        `$OA = OC$ (raze), deci triunghiul $AOC$ este isoscel: $${ang('OCA')} = ${ang('OAC')} = ${deg(b)}$ și $${ang('AOC')} = 180^\\circ - 2 \\cdot ${deg(b)} = ${deg(Y)}$, deci $${arc('AC')} = ${deg(Y)}$.`,
        `Cercul are $360^\\circ$: $${arc('BC')} = 360^\\circ - ${deg(X)} - ${deg(Y)} = ${deg(Z)}$.`,
      ),
      verify: () => close(angOf(p, 'OBA'), a) && close(angOf(p, 'OAC'), b) && close(angAt(p.A, p.O, p.B), X) && close(angAt(p.A, p.O, p.C), Y)
        && close(ccw(p, 'B', 'C'), Z) && Z < 180,
      fig: cfig(p, 1, { s: 'A-B-C-A O-A O-B O-C', ang: ['OBA', 'OAC'] }),
    }
  }
  let x = 0, y = 0, z = 0
  do { x = int(rng, 35, 80); y = int(rng, 35, 80); z = 180 - x - y } while (z < 35 || z > 80 || x === y)
  const p = circ(1, { A: 90, B: 90 + 2 * z, C: 90 + 2 * z + 2 * x })
  return {
    text: `Triunghiul $ABC$ este înscris într-un cerc de centru $O$ astfel încât $${ang('A')} = ${deg(x)}$ și $${ang('B')} = ${deg(y)}$. Aflați măsurile unghiurilor $AOC$ și $OBC$.`,
    solution: lines(
      `${INSCRIBED} Unghiul înscris $ABC$ cuprinde arcul $AC$: $${arc('AC')} = 2 \\cdot ${deg(y)} = ${deg(2 * y)}$, iar unghiul la centru are măsura arcului: $${ang('AOC')} = ${deg(2 * y)}$.`,
      `La fel, $${arc('BC')} = 2 \\cdot ${deg(x)} = ${deg(2 * x)}$, deci $${ang('BOC')} = ${deg(2 * x)}$.`,
      `$OB = OC$ (raze), deci triunghiul $BOC$ este isoscel: $${ang('OBC')} = (180^\\circ - ${deg(2 * x)}) : 2 = ${deg(90 - x)}$.`,
    ),
    verify: () => close(angOf(p, 'BAC'), x) && close(angOf(p, 'ABC'), y) && close(angAt(p.A, p.O, p.C), 2 * y) && close(angOf(p, 'OBC'), 90 - x),
    fig: cfig(p, 1, { s: 'A-B-C-A O-A O-B O-C', ang: ['BAC', 'ABC'] }),
  }
}

/** p. 73, ex. 12 and 13: four points on a circle, the arcs and the angles */
export function fourPoints(rng: Rng): Made {
  if (rng() < 0.5) {
    let u = 0, v = 0
    do { u = 2 * int(rng, 10, 80); v = 2 * int(rng, 10, 80) } while (u + v > 260 || u === v)
    const rem = 360 - u - v, w = Math.round(rem / 2) + int(rng, -15, 15)
    const p = circ(1, { A: 200, B: 200 + u, C: 200 + u + w, D: 200 + u + w + v })
    p.M = meet(p.A, p.C, p.B, p.D)
    const t = 180 - (u + v) / 2
    return {
      text: `Fie punctele $A$, $B$, $C$, $D$, în această ordine, pe un cerc și $\\{M\\} = AC \\cap BD$. Dacă $${arc('AB')} = ${deg(u)}$ și $${arc('CD')} = ${deg(v)}$, aflați: a) $${ang('DAC')}$; b) $${ang('ADB')}$; c) $${ang('BMC')}$.`,
      solution: lines(
        INSCRIBED,
        `a) Unghiul înscris $DAC$ cuprinde arcul $CD$: $${ang('DAC')} = ${deg(v)} : 2 = ${deg(v / 2)}$.`,
        `b) Unghiul înscris $ADB$ cuprinde arcul $AB$: $${ang('ADB')} = ${deg(u)} : 2 = ${deg(u / 2)}$.`,
        `c) În triunghiul $AMD$: $${ang('AMD')} = 180^\\circ - ${deg(v / 2)} - ${deg(u / 2)} = ${deg(t)}$, iar $${ang('BMC')} = ${ang('AMD')} = ${deg(t)}$ (unghiuri opuse la vârf).`,
      ),
      verify: () => close(angOf(p, 'DAC'), v / 2) && close(angOf(p, 'ADB'), u / 2) && close(angOf(p, 'BMC'), t) && between(p.M, p.A, p.C) && between(p.M, p.B, p.D),
      fig: cfig(p, 1, { s: 'A-B-C-D-A A-C B-D', l: { O: '' }, dot: 'M' }),
    }
  }
  const u = 2 * int(rng, 20, 70), v = 2 * int(rng, 20, 70)
  const lo = Math.max(Math.ceil((u + 20) / 2), Math.ceil((190 - v) / 2)), hi = Math.min(Math.floor((u + 160) / 2), Math.floor((340 - v) / 2))
  const t = int(rng, lo, hi)
  const bc = 2 * t - u, ad = 360 - u - v - bc
  const A = (bc + v) / 2, B = (v + ad) / 2, C = (ad + u) / 2
  const p = circ(1, { A: 210, B: 210 + u, C: 210 + u + bc, D: 210 + u + bc + v })
  return {
    text: `Punctele $A$, $B$, $C$, $D$ sunt pe un cerc, în această ordine, astfel încât $${arc('AB')} = ${deg(u)}$, $${arc('CD')} = ${deg(v)}$ și $${ang('ADC')} = ${deg(t)}$. Aflați: a) $${arc('BC')}$; b) $${arc('AD')}$; c) măsurile unghiurilor patrulaterului $ABCD$.`,
    solution: lines(
      INSCRIBED,
      `a) Unghiul înscris $ADC$ cuprinde arcul $${arc('ABC')}$: $${arc('ABC')} = 2 \\cdot ${deg(t)} = ${deg(2 * t)}$, deci $${arc('BC')} = ${deg(2 * t)} - ${deg(u)} = ${deg(bc)}$.`,
      `b) $${arc('AD')} = 360^\\circ - ${deg(u)} - ${deg(bc)} - ${deg(v)} = ${deg(ad)}$.`,
      `c) $${ang('DAB')} = ${arc('BCD')} : 2 = (${deg(bc)} + ${deg(v)}) : 2 = ${deg(A)}$, $${ang('ABC')} = ${arc('CDA')} : 2 = (${deg(v)} + ${deg(ad)}) : 2 = ${deg(B)}$, $${ang('BCD')} = ${arc('DAB')} : 2 = (${deg(ad)} + ${deg(u)}) : 2 = ${deg(C)}$ și $${ang('ADC')} = ${deg(t)}$.`,
    ),
    verify: () => close(angOf(p, 'ADC'), t) && close(ccw(p, 'B', 'C'), bc) && close(ccw(p, 'D', 'A'), ad) && close(angOf(p, 'DAB'), A)
      && close(angOf(p, 'ABC'), B) && close(angOf(p, 'BCD'), C) && bc > 0 && ad > 0,
    fig: cfig(p, 1, { s: 'A-B-C-D-A', l: { O: '' }, dot: '' }),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 74, ex. 16 a and 17 b without Pythagoras: the arc of 120° and d(O; AB) = r/2; the area r²/4 */
export function halfRadius(rng: Rng): Made {
  const v = pick(rng, ['arc', 'dist', 'area'] as const)
  if (v === 'area') {
    const k = int(rng, 2, 25), r = 2 * k
    const ok = [30, 150].every((a) => {
      const q = circ(r, { A: 0, B: a })
      return close(area(q.O, q.A, q.B), k * k)
    })
    return {
      text: `Fie punctele $A$ și $B$ pe un cerc de centru $O$ și rază $${r}$ cm. Aflați măsura arcului mic $AB$ știind că aria triunghiului $AOB$ este de $${k * k}${cm2}$.`,
      solution: lines(
        `Fie $BN \\perp OA$, $N \\in OA$. $\\mathcal{A}_{\\triangle AOB} = \\frac{OA \\cdot BN}{2}$, deci $BN = 2 \\cdot ${k * k} : ${r} = ${k}$ cm, adică $BN = OB : 2$.`,
        `În triunghiul $ONB$, dreptunghic în $N$, cateta $BN$ este jumătate din ipotenuza $OB$, deci se opune unghiului de $30^\\circ$: $${ang('BON')} = 30^\\circ$.`,
        `Dacă $N$ se află pe semidreapta $OA$, $${ang('AOB')} = 30^\\circ$ și $${arc('AB')} = 30^\\circ$; altfel $${ang('AOB')} = 180^\\circ - 30^\\circ = 150^\\circ$ și $${arc('AB')} = 150^\\circ$.`,
      ),
      verify: () => ok,
      noFig: true,
    }
  }
  const r = len(rng)
  const p = circ(r, { A: 210, B: 330 })
  p.M = foot(p.O, p.A, p.B)
  const chk = () => close(dist(p.O, p.M), r / 2) && close(angOf(p, 'BAO'), 30) && close(angAt(p.A, p.O, p.B), 120) && close(dist(p.O, p.A), r)
  const fig = cfig(p, r, { s: 'A-B O-A O-B', d: 'O-M', ra: ['OMA'], l: { M: 'ne' } })
  if (v === 'arc') {
    return {
      text: `Pe un cerc de centru $O$ și rază $${fmt(r)}$ cm se află punctele $A$ și $B$ astfel încât $${arc('AB')} = 120^\\circ$. Aflați distanța de la centrul cercului la coarda $AB$ și măsura unghiului $BAO$.`,
      solution: lines(
        `$${ang('AOB')} = ${arc('AB')} = 120^\\circ$. $OA = OB$ (raze), deci triunghiul $AOB$ este isoscel: $${ang('BAO')} = (180^\\circ - 120^\\circ) : 2 = 30^\\circ$.`,
        `Fie $OM \\perp AB$, $M \\in AB$. În triunghiul $AMO$, dreptunghic în $M$, cateta $OM$ se opune unghiului de $30^\\circ$, deci $OM = OA : 2 = ${fmt(r)} : 2 = ${fmt(r / 2)}$ cm.`,
        `Deci $d(O; AB) = ${fmt(r / 2)}$ cm.`,
      ),
      verify: chk,
      fig,
    }
  }
  return {
    text: `Pe cercul de centru $O$ și rază $${fmt(r)}$ cm se află punctele $A$ și $B$ astfel încât distanța de la centru la coarda $AB$ este de $${fmt(r / 2)}$ cm. Aflați măsurile unghiurilor $OAB$ și $AOB$ și măsura arcului mic $AB$.`,
    solution: lines(
      `Fie $OM \\perp AB$, $M \\in AB$: $OM = ${fmt(r / 2)}$ cm $= OA : 2$.`,
      `În triunghiul $AMO$, dreptunghic în $M$, cateta $OM$ este jumătate din ipotenuza $OA$, deci se opune unghiului de $30^\\circ$: $${ang('OAB')} = 30^\\circ$.`,
      `$OA = OB$ (raze), deci $${ang('OBA')} = 30^\\circ$ și $${ang('AOB')} = 180^\\circ - 2 \\cdot 30^\\circ = 120^\\circ$. Arcul mic are măsura unghiului la centru: $${arc('AB')} = 120^\\circ$.`,
    ),
    verify: chk,
    fig,
  }
}

/** p. 74, ex. 23 a, 25 and 24 b (asked with ∡ADB = 30°): a diameter seen at a right angle */
export function diameterCircle(rng: Rng): Made {
  const v = pick(rng, ['tri', 'heights', 'rect'] as const)
  if (v === 'tri') {
    const c = len(rng)
    let t = int(rng, 20, 70)
    while (t === 45) t = int(rng, 20, 70)
    const R = c / 2, p = circ(R, { A: 180, B: 0, C: 2 * t })
    return {
      text: `Să se afle raza cercului circumscris triunghiului $ABC$ și măsura arcului mic $BC$ dacă $AB = ${fmt(c)}$ cm, $${ang('ACB')} = 90^\\circ$ și $${ang('BAC')} = ${deg(t)}$.`,
      solution: lines(
        `Unghiul înscris $ACB$ are $90^\\circ$, deci cuprinde între laturi un arc de $180^\\circ$: $AB$ este diametru al cercului circumscris.`,
        `$R = AB : 2 = ${fmt(c)} : 2 = ${fmt(R)}$ cm.`,
        `${INSCRIBED} $${arc('BC')} = 2 \\cdot ${ang('BAC')} = 2 \\cdot ${deg(t)} = ${deg(2 * t)}$.`,
      ),
      verify: () => close(angOf(p, 'ACB'), 90) && close(angOf(p, 'BAC'), t) && close(dist(p.A, p.B), c) && close(angAt(p.B, p.O, p.C), 2 * t),
      fig: cfig(p, R, { s: 'A-B-C-A', ra: ['ACB'], ang: ['BAC'] }),
    }
  }
  if (v === 'heights') {
    const a = len(rng), b = int(rng, 50, 75), c = int(rng, 50, 75)
    const p: Pts = { B: [0, 0], C: [a, 0] }
    p.A = meet(p.B, [Math.cos(rad(b)), Math.sin(rad(b))], p.C, [a - Math.cos(rad(c)), Math.sin(rad(c))])
    p.M = foot(p.B, p.A, p.C); p.N = foot(p.C, p.A, p.B); p.O = mid(p.B, p.C)
    return {
      text: `Fie triunghiul $ABC$ cu $BC = ${fmt(a)}$ cm, având înălțimile $BM$ și $CN$, $M \\in AC$, $N \\in AB$. Arătați că punctele $B$, $N$, $M$, $C$ se află pe un cerc și aflați raza acestui cerc.`,
      solution: lines(
        `Fie $O$ mijlocul lui $BC$. Triunghiul $BNC$ este dreptunghic în $N$, iar $NO$ este mediana corespunzătoare ipotenuzei: $NO = BC : 2$. La fel, în triunghiul $BMC$, dreptunghic în $M$: $MO = BC : 2$.`,
        `$OB = OC = ON = OM = BC : 2$, deci punctele $B$, $N$, $M$, $C$ se află pe cercul de centru $O$ și diametru $BC$ (triunghiurile dreptunghice $BNC$ și $BMC$ sunt înscrise în semicercul de diametru $BC$).`,
        `Raza: $${fmt(a)} : 2 = ${fmt(a / 2)}$ cm.`,
      ),
      verify: () => [p.B, p.C, p.M, p.N].every((q) => close(dist(p.O, q), a / 2)) && between(p.M, p.A, p.C) && between(p.N, p.A, p.B)
        && close(angOf(p, 'BMC'), 90) && close(angOf(p, 'BNC'), 90),
      fig: plane(p, 170, { s: 'A-B-C-A B-M C-N', dot: 'O', ra: ['BMC', 'CNB'] }),
    }
  }
  const a = len(rng), h = a * Math.sqrt(3)
  const p: Pts = { A: [0, 0], B: [a, 0], C: [a, h], D: [0, h] }
  p.O = mid(p.A, p.C)
  return {
    text: `Să se afle raza cercului circumscris dreptunghiului $ABCD$ dacă $AB = ${fmt(a)}$ cm și $${ang('ADB')} = 30^\\circ$.`,
    solution: lines(
      `În triunghiul $ABD$, dreptunghic în $A$, cateta $AB$ se opune unghiului de $30^\\circ$, deci $BD = 2 \\cdot AB = 2 \\cdot ${fmt(a)} = ${fmt(2 * a)}$ cm.`,
      `Fie $\\{O\\} = AC \\cap BD$. Diagonalele dreptunghiului sunt congruente și se înjumătățesc: $OA = OB = OC = OD = ${fmt(2 * a)} : 2 = ${fmt(a)}$ cm, deci $O$ este centrul cercului circumscris și $R = ${fmt(a)}$ cm.`,
    ),
    verify: () => close(angOf(p, 'ADB'), 30) && close(angOf(p, 'DAB'), 90) && close(dist(p.B, p.D), 2 * a) && [p.A, p.B, p.C, p.D].every((q) => close(dist(p.O, q), a)),
    fig: cfig(p, a, { s: 'A-B-C-D-A A-C B-D', ang: ['ADB'] }, 150),
  }
}

/** p. 74, ex. 20 (without the area) and p. 73, ex. 11 (without the areas): parallel chords, half a hexagon */
export function parallelChords(rng: Rng): Made {
  if (rng() < 0.55) {
    const x = 4 * int(rng, 5, 40), y = (180 - x) / 2, al = (180 + x) / 4
    const p = circ(1, { A: 180, B: 0, C: y, D: 180 - y })
    return {
      text: `Fie punctele $A$, $B$, $C$, $D$ pe un cerc de centru $O$ astfel încât $AB$ este diametru, $CD \\parallel AB$ și $${arc('CD')} = ${deg(x)}$. Stabiliți natura patrulaterului $ABCD$ și aflați măsurile arcelor $BC$ și $AD$ și ale unghiurilor patrulaterului.`,
      solution: lines(
        `$AB$ este diametru, deci arcul $${arc('ADCB')}$ are $180^\\circ$. Între coardele paralele $AB$ și $CD$ se află arce congruente: $${arc('AD')} = ${arc('BC')} = (180^\\circ - ${deg(x)}) : 2 = ${deg(y)}$.`,
        `La arce congruente corespund coarde congruente: $AD = BC$. $CD \\parallel AB$, iar $CD \\neq AB$ ($CD$ nu este diametru), deci $ABCD$ este trapez isoscel.`,
        `${INSCRIBED} $${ang('DAB')} = ${arc('BCD')} : 2 = (${deg(y)} + ${deg(x)}) : 2 = ${deg(al)}$, $${ang('ABC')} = ${ang('DAB')} = ${deg(al)}$, iar $${ang('BCD')} = ${ang('ADC')} = 180^\\circ - ${deg(al)} = ${deg(180 - al)}$.`,
      ),
      verify: () => close(p.C[1], p.D[1]) && close(dist(p.A, p.D), dist(p.B, p.C)) && close(angAt(p.C, p.O, p.D), x) && close(angAt(p.B, p.O, p.C), y)
        && close(angOf(p, 'DAB'), al) && close(angOf(p, 'ABC'), al) && close(angOf(p, 'BCD'), 180 - al),
      fig: cfig(p, 1, { s: 'A-B-C-D-A' }),
    }
  }
  const r = len(rng)
  const p = circ(r, { A: 180, B: 120, C: 60, D: 0 })
  const per = (q: string) => q.split('').reduce((s, n, i) => s + dist(p[n], p[q[(i + 1) % q.length]]), 0)
  return {
    text: `Pe cercul de centru $O$ și rază $${fmt(r)}$ cm se află punctele $A$, $B$, $C$, $D$, în această ordine, astfel încât $${arc('AB')} = ${arc('BC')} = ${arc('CD')} = 60^\\circ$. Aflați perimetrul patrulaterului $ABCD$, natura și perimetrul patrulaterului $AOCB$ și măsurile unghiurilor patrulaterului $ABCD$.`,
    solution: lines(
      `Triunghiurile $AOB$, $BOC$, $COD$ sunt isoscele (două raze) cu un unghi la centru de $60^\\circ$, deci echilaterale: $AB = BC = CD = ${fmt(r)}$ cm.`,
      `$${ang('AOD')} = 3 \\cdot 60^\\circ = 180^\\circ$, deci $AD$ este diametru: $AD = 2 \\cdot ${fmt(r)} = ${fmt(2 * r)}$ cm. $P_{ABCD} = 3 \\cdot ${fmt(r)} + ${fmt(2 * r)} = ${fmt(5 * r)}$ cm.`,
      `$OA = OC = AB = BC = ${fmt(r)}$ cm: patrulaterul $AOCB$ are toate laturile congruente, deci este romb. $P_{AOCB} = 4 \\cdot ${fmt(r)} = ${fmt(4 * r)}$ cm.`,
      `${INSCRIBED} $${ang('DAB')} = ${arc('BCD')} : 2 = 120^\\circ : 2 = 60^\\circ$ și la fel $${ang('ADC')} = 60^\\circ$; $${ang('ABC')} = ${arc('CDA')} : 2 = (60^\\circ + 180^\\circ) : 2 = 120^\\circ$ și la fel $${ang('BCD')} = 120^\\circ$.`,
    ),
    verify: () => close(per('ABCD'), 5 * r) && close(per('AOCB'), 4 * r) && close(dist(p.A, p.O), dist(p.A, p.B)) && close(angOf(p, 'DAB'), 60)
      && close(angOf(p, 'ABC'), 120) && close(angOf(p, 'BCD'), 120) && close(angOf(p, 'ADC'), 60),
    fig: cfig(p, r, { s: 'A-B-C-D-A O-C' }),
  }
}

/** p. 74, ex. 27 with numbers: the parallels from the midpoint D of the arc BC make the rhombus AMDN */
export function arcMidpointRhombus(rng: Rng): Made {
  let t = 60, u = 60, p: Pts = {}
  for (let i = 0; ; i++) {
    if (i < 300) {
      t = 2 * int(rng, 25, 50); u = int(rng, 30, 80)
    } else { t = 60; u = 60 }
    const z = 180 - t - u
    if (i < 300 && (z < 30 || z > 90 || u === z)) continue
    p = circ(1, { A: 90, B: 90 + 2 * z, C: 90 + 2 * z + 2 * t, D: 90 + 2 * z + t })
    p.M = meet(p.D, [p.D[0] + p.C[0] - p.A[0], p.D[1] + p.C[1] - p.A[1]], p.A, p.B)
    p.N = meet(p.D, [p.D[0] + p.B[0] - p.A[0], p.D[1] + p.B[1] - p.A[1]], p.A, p.C)
    if (i >= 300 || (between(p.M, p.A, p.B) && between(p.N, p.A, p.C) && dist(p.M, p.B) > 0.15 && dist(p.N, p.C) > 0.15)) break
  }
  const z = 180 - t - u
  const sides = [['A', 'M'], ['M', 'D'], ['D', 'N'], ['N', 'A']].map(([a, b]) => dist(p[a], p[b]))
  return {
    text: `Triunghiul $ABC$ este înscris într-un cerc, cu $${ang('BAC')} = ${deg(t)}$ și $${ang('ABC')} = ${deg(u)}$. Din mijlocul $D$ al arcului $BC$ care nu conține punctul $A$ se duc paralele la laturile $AB$ și $AC$, care intersectează laturile $AC$ și $AB$ în $N$, respectiv $M$. a) Arătați că patrulaterul $AMDN$ este romb. b) Aflați măsurile arcelor $BD$ și $DC$, ale unghiurilor rombului $AMDN$ și ale unghiului $ADB$.`,
    solution: lines(
      `a) $DN \\parallel AM$ și $DM \\parallel AN$, deci $AMDN$ este paralelogram. $${arc('BD')} = ${arc('DC')}$, deci unghiurile înscrise $BAD$ și $DAC$ sunt congruente: diagonala $AD$ este bisectoarea unghiului $MAN$, iar un paralelogram cu o diagonală bisectoare este romb.`,
      `b) ${INSCRIBED} $${arc('BC')} = 2 \\cdot ${deg(t)} = ${deg(2 * t)}$, deci $${arc('BD')} = ${arc('DC')} = ${deg(t)}$.`,
      `$${ang('MAN')} = ${ang('MDN')} = ${deg(t)}$, iar $${ang('AMD')} = ${ang('AND')} = 180^\\circ - ${deg(t)} = ${deg(180 - t)}$.`,
      `Unghiurile înscrise $ADB$ și $ACB$ cuprind același arc $AB$: $${ang('ADB')} = ${ang('ACB')} = 180^\\circ - ${deg(t)} - ${deg(u)} = ${deg(z)}$.`,
    ),
    verify: () => sides.every((s) => close(s, sides[0])) && close(angAt(p.B, p.O, p.D), t) && close(angAt(p.D, p.O, p.C), t) && close(angOf(p, 'MAN'), t)
      && close(angOf(p, 'AMD'), 180 - t) && close(angOf(p, 'ADB'), z) && close(angOf(p, 'ABC'), u),
    fig: cfig(p, 1, { s: 'A-B-C-A A-D M-D-N', l: { O: '' }, dot: '', ang: ['BAC'] }),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 73, ex. 3, 4 and 8 b: the chord, its distance to the centre and the area of AOB from an arc of 60°, 90°, 120° */
export function chordFromArc(rng: Rng): Made {
  const k = int(rng, 1, 30), r = 2 * k, a = pick(rng, [60, 90, 120])
  const p = circ(r, { A: 270 - a / 2, B: 270 + a / 2 })
  p.M = foot(p.O, p.A, p.B)
  // the chord, the distance and the area, as numbers and as written
  const [AB, OM, S] = a === 60 ? [r, k * Math.sqrt(3), k * k * Math.sqrt(3)] : a === 90 ? [r * Math.SQRT2, k * Math.SQRT2, 2 * k * k] : [r * Math.sqrt(3), k, k * k * Math.sqrt(3)]
  const steps = a === 60
    ? [
      `$OA = OB$ (raze) și $${ang('AOB')} = 60^\\circ$, deci triunghiul $AOB$ este echilateral: $AB = ${r}$ cm.`,
      `Fie $OM \\perp AB$, $M \\in AB$; $M$ este mijlocul lui $AB$, $AM = ${k}$ cm. În triunghiul $AMO$, dreptunghic în $M$, din teorema lui Pitagora: $OM^2 = OA^2 - AM^2 = ${r * r} - ${k * k} = ${3 * k * k}$, deci $d(O; AB) = OM = ${kr(k, 3)}$ cm.`,
      `$\\mathcal{A}_{\\triangle AOB} = \\frac{AB \\cdot OM}{2} = \\frac{${r} \\cdot ${kr(k, 3)}}{2} = ${kr(k * k, 3)}${cm2}$.`,
    ]
    : a === 90
      ? [
        `$${ang('AOB')} = 90^\\circ$. În triunghiul $AOB$, dreptunghic în $O$, din teorema lui Pitagora: $AB^2 = OA^2 + OB^2 = ${r * r} + ${r * r} = ${2 * r * r}$, deci $AB = ${kr(r, 2)}$ cm.`,
        `Fie $OM \\perp AB$, $M \\in AB$. $OM$ este mediana corespunzătoare ipotenuzei: $d(O; AB) = OM = AB : 2 = ${kr(k, 2)}$ cm.`,
        `$\\mathcal{A}_{\\triangle AOB} = \\frac{OA \\cdot OB}{2} = \\frac{${r} \\cdot ${r}}{2} = ${2 * k * k}${cm2}$.`,
      ]
      : [
        `$${ang('AOB')} = 120^\\circ$ și $OA = OB$, deci $${ang('OAB')} = (180^\\circ - 120^\\circ) : 2 = 30^\\circ$. Fie $OM \\perp AB$, $M \\in AB$: cateta $OM$ se opune unghiului de $30^\\circ$, deci $d(O; AB) = OM = ${r} : 2 = ${k}$ cm.`,
        `În triunghiul $AMO$, dreptunghic în $M$, din teorema lui Pitagora: $AM^2 = OA^2 - OM^2 = ${r * r} - ${k * k} = ${3 * k * k}$, deci $AM = ${kr(k, 3)}$ cm și $AB = 2 \\cdot AM = ${kr(r, 3)}$ cm.`,
        `$\\mathcal{A}_{\\triangle AOB} = \\frac{AB \\cdot OM}{2} = \\frac{${kr(r, 3)} \\cdot ${k}}{2} = ${kr(k * k, 3)}${cm2}$.`,
      ]
  return {
    text: `Punctele $A$ și $B$ se află pe un cerc de centru $O$ și rază $${r}$ cm, iar $${arc('AB')} = ${deg(a)}$. Calculați lungimea coardei $AB$, distanța de la centrul cercului la coarda $AB$ și aria triunghiului $AOB$.`,
    solution: lines(...steps),
    verify: () => close(dist(p.A, p.B), AB) && close(dist(p.O, p.M), OM) && close(area(p.O, p.A, p.B), S) && close(angAt(p.A, p.O, p.B), a),
    fig: cfig(p, r, { s: 'A-B O-A O-B', d: 'O-M', ra: ['OMA'], l: { M: 'ne' } }),
  }
}

/** p. 74, ex. 16 and p. 73, ex. 2: the arc from the chord; the radius from the chord and its distance */
export function arcFromChord(rng: Rng): Made {
  if (rng() < 0.6) {
    const k = int(rng, 1, 30), r = 2 * k
    const ms = shuffle(rng, [1, 2, 3]).slice(0, 2)
    const chord = (m: number) => (m === 1 ? `${r}` : kr(r, m))
    const ARC: Record<number, number> = { 1: 60, 2: 90, 3: 120 }
    const part = (m: number) => {
      const a = ARC[m]
      const am = m === 1 ? `${k}` : kr(k, m)
      const pyth = `În triunghiul $AMO$, dreptunghic în $M$, din teorema lui Pitagora: $OM^2 = OA^2 - AM^2 = ${r * r} - ${m * k * k} = ${(4 - m) * k * k}$`
      if (m === 1) return `$OA = OB = AB = ${r}$ cm: triunghiul $AOB$ este echilateral, deci $${ang('BAO')} = 60^\\circ$ și $${arc('AB')} = ${ang('AOB')} = 60^\\circ$. $AM = ${k}$ cm. ${pyth}, deci $d(O; AB) = ${kr(k, 3)}$ cm.`
      if (m === 2) return `$AM = ${am}$ cm. ${pyth}, deci $d(O; AB) = OM = ${kr(k, 2)}$ cm $= AM$: triunghiul $AMO$ este dreptunghic isoscel, $${ang('BAO')} = 45^\\circ$, $${ang('AOB')} = 2 \\cdot 45^\\circ = 90^\\circ$ și $${arc('AB')} = ${deg(a)}$.`
      return `$AM = ${am}$ cm. ${pyth}, deci $d(O; AB) = OM = ${k}$ cm $= OA : 2$: cateta $OM$ se opune unghiului de $30^\\circ$, $${ang('BAO')} = 30^\\circ$, $${ang('AOB')} = 180^\\circ - 2 \\cdot 30^\\circ = 120^\\circ$ și $${arc('AB')} = ${deg(a)}$.`
    }
    const qs = ms.map((m) => circ(r, { A: 270 - ARC[m] / 2, B: 270 + ARC[m] / 2 }))
    const fig = { ...circ(r, { A: 270 - ARC[ms[0]] / 2, B: 270 + ARC[ms[0]] / 2 }) }
    fig.M = foot(fig.O, fig.A, fig.B)
    return {
      text: `Pe un cerc de centru $O$ și rază $${r}$ cm se află punctele $A$ și $B$. Aflați $d(O; AB)$, măsura unghiului $BAO$ și măsura arcului mic $AB$ știind lungimea coardei $AB$: ${ms.map((m, i) => `${L[i]}) $${chord(m)}$ cm`).join('; ')}.`,
      solution: lines(
        `Fie $OM \\perp AB$, $M \\in AB$. Perpendiculara din centru pe coardă înjumătățește coarda: $AM = AB : 2$.`,
        ...ms.map((m, i) => `${L[i]}) ${part(m)}`),
      ),
      verify: () => ms.every((m, i) => {
        const q = qs[i], M = foot(q.O, q.A, q.B), a = ARC[m]
        const d = m === 1 ? k * Math.sqrt(3) : m === 2 ? k * Math.SQRT2 : k
        const b = m === 1 ? 60 : m === 2 ? 45 : 30
        return close(dist(q.A, q.B), r * Math.sqrt(m)) && close(dist(q.O, M), d) && close(angOf(q, 'BAO'), b) && close(angAt(q.A, q.O, q.B), a)
      }),
      fig: cfig(fig, r, { s: 'A-B O-A O-B', d: 'O-M', ra: ['OMA'], l: { M: 'ne' } }),
    }
  }
  const [x, y, z] = triple(rng, ([a, b]) => a <= 30 && b <= 40)
  const p = circ(z, { A: 270 - (Math.atan2(x, y) * 180) / Math.PI, B: 270 + (Math.atan2(x, y) * 180) / Math.PI })
  p.M = foot(p.O, p.A, p.B)
  return {
    text: `Aflați raza cercului de centru $O$ în care coarda $AB$, de lungime $${2 * x}$ cm, se află la $${y}$ cm de centru. Calculați și perimetrul triunghiului $AOB$.`,
    solution: lines(
      `Fie $OM \\perp AB$, $M \\in AB$: $OM = ${y}$ cm. Perpendiculara din centru pe coardă înjumătățește coarda: $AM = ${2 * x} : 2 = ${x}$ cm.`,
      `În triunghiul $AMO$, dreptunghic în $M$, din teorema lui Pitagora: $OA^2 = AM^2 + OM^2 = ${x * x} + ${y * y} = ${z * z}$, deci raza este $OA = ${z}$ cm.`,
      `$P_{\\triangle AOB} = ${z} + ${z} + ${2 * x} = ${2 * z + 2 * x}$ cm.`,
    ),
    verify: () => close(dist(p.A, p.B), 2 * x) && close(dist(p.O, p.M), y) && close(dist(p.O, p.A), z),
    fig: cfig(p, z, { s: 'A-B O-A O-B', d: 'O-M', ra: ['OMA'], l: { M: 'ne' } }),
  }
}

/** p. 73, ex. 6 and 10: two chords from A at a right angle, BC is a diameter */
export function twoChordsRight(rng: Rng): Made {
  if (rng() < 0.5) {
    const [a, b, c] = triple(rng, ([u, v]) => u <= 40 && v <= 40 && u !== v)
    const s = Math.atan2(b, a) * 180 / Math.PI // ∡ABC
    const p = circ(c / 2, { B: 180, C: 0, A: 2 * s })
    p.M = mid(p.A, p.B)
    return {
      text: `Într-un cerc se află două coarde $AB$ și $AC$, $AB = ${a}$ cm, $AC = ${b}$ cm, $AB \\perp AC$. Să se afle raza cercului și distanța de la centrul cercului la coarda $AB$.`,
      solution: lines(
        `Unghiul înscris $BAC$ are $90^\\circ$, deci cuprinde un arc de $180^\\circ$: $BC$ este diametru, iar mijlocul $O$ al lui $BC$ este centrul cercului.`,
        `În triunghiul $ABC$, dreptunghic în $A$, din teorema lui Pitagora: $BC^2 = AB^2 + AC^2 = ${a * a} + ${b * b} = ${c * c}$, deci $BC = ${c}$ cm și $r = ${fmt(c / 2)}$ cm.`,
        `Fie $M$ mijlocul lui $AB$: $OM$ este linie mijlocie în triunghiul $ABC$, $OM \\parallel AC$, deci $OM \\perp AB$ și $d(O; AB) = OM = AC : 2 = ${fmt(b / 2)}$ cm.`,
      ),
      verify: () => close(dist(p.A, p.B), a) && close(dist(p.A, p.C), b) && close(angOf(p, 'BAC'), 90) && close(dist(p.O, foot(p.O, p.A, p.B)), b / 2),
      fig: cfig(p, c / 2, { s: 'A-B-C-A', d: 'O-M', ra: ['BAC'] }),
    }
  }
  const [x, y, z] = triple(rng, ([u, v]) => u <= 30 && v <= 30 && u !== v)
  const al = (Math.asin(x / z) * 180) / Math.PI, be = 90 - al
  const p = circ(z, { A: 90, B: 270 - 2 * al, C: 2 * be - 90 })
  p.M = foot(p.O, p.A, p.B); p.N = foot(p.O, p.A, p.C)
  return {
    text: `În cercul de centru $O$ și rază $${z}$ cm se află coarda $AB$ la distanța de $${x}$ cm de $O$ și coarda $AC$ la distanța de $${y}$ cm de $O$, iar $O$ se află în interiorul unghiului $BAC$. Aflați lungimile coardelor $AB$ și $AC$, ce fel de triunghi este $ABC$ și lungimea lui $BC$.`,
    solution: lines(
      `Fie $OM \\perp AB$, $M \\in AB$, și $ON \\perp AC$, $N \\in AC$: $OM = ${x}$ cm, $ON = ${y}$ cm, iar $M$, $N$ sunt mijloacele coardelor.`,
      `În triunghiul $AMO$, dreptunghic în $M$, din teorema lui Pitagora: $AM^2 = ${z * z} - ${x * x} = ${y * y}$, $AM = ${y}$ cm, deci $AB = ${2 * y}$ cm. La fel, $AN^2 = ${z * z} - ${y * y} = ${x * x}$, $AN = ${x}$ cm, deci $AC = ${2 * x}$ cm.`,
      `Triunghiurile $AMO$ și $ONA$ au $AM = ON$, $OM = AN$ și ipotenuza $OA$ comună, deci sunt congruente: $${ang('MAO')} = ${ang('NOA')}$. Atunci $${ang('BAC')} = ${ang('MAO')} + ${ang('OAN')} = ${ang('NOA')} + ${ang('OAN')} = 90^\\circ$: triunghiul $ABC$ este dreptunghic în $A$.`,
      `Unghiul înscris $BAC$ este drept, deci $BC$ este diametru: $BC = 2 \\cdot ${z} = ${2 * z}$ cm.`,
    ),
    verify: () => close(dist(p.O, p.M), x) && close(dist(p.O, p.N), y) && close(dist(p.A, p.B), 2 * y) && close(dist(p.A, p.C), 2 * x) && close(angOf(p, 'BAC'), 90) && close(dist(p.B, p.C), 2 * z),
    fig: cfig(p, z, { s: 'A-B-C-A O-A', d: 'O-M O-N', ra: ['OMA', 'ONA'] }),
  }
}

/** the arcs of 60°, 90°, 120° (and 180°) by the distance of their chord to the centre, in a circle of radius 2k */
const ARC_OF: Record<number, { d: (k: number) => string; dv: (k: number) => number; ch: (k: number) => string; cv: (k: number) => number }> = {
  60: { d: (k) => kr(k, 3), dv: (k) => k * Math.sqrt(3), ch: (k) => `${2 * k}`, cv: (k) => 2 * k },
  90: { d: (k) => kr(k, 2), dv: (k) => k * Math.SQRT2, ch: (k) => kr(2 * k, 2), cv: (k) => 2 * k * Math.SQRT2 },
  120: { d: (k) => `${k}`, dv: (k) => k, ch: (k) => kr(2 * k, 3), cv: (k) => 2 * k * Math.sqrt(3) },
  180: { d: () => '0', dv: () => 0, ch: (k) => `${4 * k}`, cv: (k) => 4 * k },
}
const TRIOS: number[][] = []
for (const a of [60, 90, 120]) for (const b of [60, 90, 120]) for (const c of [60, 90, 120]) if ([60, 90, 120, 180].includes(360 - a - b - c)) TRIOS.push([a, b, c])

/** p. 74, ex. 18: three chords from their distances to the centre, then the fourth chord AD */
export function fourDistances(rng: Rng): Made {
  const k = int(rng, 1, 25), r = 2 * k, arcs = pick(rng, TRIOS), rest = 360 - arcs[0] - arcs[1] - arcs[2]
  const p = circ(r, { A: 200, B: 200 - arcs[0], C: 200 - arcs[0] - arcs[1], D: 200 - arcs[0] - arcs[1] - arcs[2] })
  const ch = ['AB', 'BC', 'DC'], MID = ['M', 'N', 'P']
  ch.forEach((c, i) => { p[MID[i]] = mid(p[c[0]], p[c[1]]) })
  const why = (a: number, c: string, M: string) => {
    const d = ARC_OF[a].d(k)
    const tri = `Fie $${M}$ mijlocul coardei $${c}$: $O${M} \\perp ${c}$, $O${M} = ${d}$ cm și $O${c[0]} = ${r}$ cm`
    if (a === 120) return `${tri}; cateta $O${M}$ este jumătate din ipotenuză, deci $${ang(`O${c[0]}${M}`)} = 30^\\circ$, $${ang(`${c[0]}O${c[1]}`)} = 120^\\circ$ și $${arc(c)} = 120^\\circ$.`
    if (a === 90) return `${tri}; din teorema lui Pitagora $${c[0]}${M}^2 = ${r * r} - ${2 * k * k} = ${2 * k * k}$, deci $${c[0]}${M} = O${M}$, $${ang(`${M}O${c[0]}`)} = 45^\\circ$, $${ang(`${c[0]}O${c[1]}`)} = 90^\\circ$ și $${arc(c)} = 90^\\circ$.`
    return `${tri}; din teorema lui Pitagora $${c[0]}${M}^2 = ${r * r} - ${3 * k * k} = ${k * k}$, deci $${c[0]}${M} = ${k}$ cm $= O${c[0]} : 2$, $${ang(`${M}O${c[0]}`)} = 30^\\circ$, $${ang(`${c[0]}O${c[1]}`)} = 60^\\circ$ și $${arc(c)} = 60^\\circ$.`
  }
  const last = rest === 180
    ? `$${ang('AOD')} = 180^\\circ$, deci $AD$ este diametru: $AD = ${4 * k}$ cm.`
    : rest === 60
      ? `$OA = OD$ și $${ang('AOD')} = 60^\\circ$: triunghiul $AOD$ este echilateral, $AD = ${r}$ cm.`
      : rest === 90
        ? `$${ang('AOD')} = 90^\\circ$; din teorema lui Pitagora în triunghiul $AOD$: $AD^2 = ${r * r} + ${r * r} = ${2 * r * r}$, $AD = ${kr(r, 2)}$ cm.`
        : `$${ang('AOD')} = 120^\\circ$, deci $${ang('OAD')} = 30^\\circ$ și distanța de la $O$ la $AD$ este $${r} : 2 = ${k}$ cm; din teorema lui Pitagora, jumătatea coardei este $\\sqrt{${r * r} - ${k * k}} = ${kr(k, 3)}$ cm, deci $AD = ${kr(r, 3)}$ cm.`
  return {
    text: `Pe un cerc de centru $O$ și rază $${r}$ cm se află punctele $A$, $B$, $C$, $D$, în această ordine, astfel încât $d(O; AB) = ${ARC_OF[arcs[0]].d(k)}$ cm, $d(O; BC) = ${ARC_OF[arcs[1]].d(k)}$ cm și $d(O; DC) = ${ARC_OF[arcs[2]].d(k)}$ cm. Aflați lungimea lui $[AD]$ și măsura arcului $AD$ care nu conține punctele $B$ și $C$.`,
    solution: lines(
      ...ch.map((c, i) => why(arcs[i], c, MID[i])),
      `$${arc('AD')} = 360^\\circ - ${deg(arcs[0])} - ${deg(arcs[1])} - ${deg(arcs[2])} = ${deg(rest)}$.`,
      last,
    ),
    verify: () => ch.every((c, i) => close(dist(p.O, foot(p.O, p[c[0]], p[c[1]])), ARC_OF[arcs[i]].dv(k)))
      && close(dist(p.A, p.D), ARC_OF[rest].cv(k)) && close(ccw(p, 'A', 'D'), rest),
    fig: cfig(p, r, { s: 'A-B-C-D A-D', d: 'O-M O-N O-P' }),
  }
}

/** p. 74, ex. 19: the chord EF ⊥ AB through a point D of the radius OA */
export function perpendicularChord(rng: Rng): Made {
  if (rng() < 0.4) {
    const k = int(rng, 1, 25), r = 2 * k
    const p: Pts = { O: [0, 0], A: [-r, 0], B: [r, 0], D: [-k, 0], E: [-k, k * Math.sqrt(3)], F: [-k, -k * Math.sqrt(3)] }
    return {
      text: `Fie $A$ și $B$ puncte diametral opuse în cercul de centru $O$ și rază $${r}$ cm. Prin mijlocul $D$ al lui $AO$ se duce coarda $EF \\perp AB$, $E$ și $F$ aparținând cercului. Calculați lungimea lui $[ED]$, $\\mathcal{A}_{\\triangle AEF}$ și $\\mathcal{A}_{\\triangle ABF}$.`,
      solution: lines(
        `$OD = AD = ${r} : 2 = ${k}$ cm și $OE = ${r}$ cm (rază). În triunghiul $EDO$, dreptunghic în $D$, din teorema lui Pitagora: $ED^2 = OE^2 - OD^2 = ${r * r} - ${k * k} = ${3 * k * k}$, deci $ED = ${kr(k, 3)}$ cm.`,
        `Diametrul $AB \\perp EF$ înjumătățește coarda: $EF = 2 \\cdot ED = ${kr(2 * k, 3)}$ cm și $DF = ${kr(k, 3)}$ cm.`,
        `$\\mathcal{A}_{\\triangle AEF} = \\frac{EF \\cdot AD}{2} = \\frac{${kr(2 * k, 3)} \\cdot ${k}}{2} = ${kr(k * k, 3)}${cm2}$ și $\\mathcal{A}_{\\triangle ABF} = \\frac{AB \\cdot DF}{2} = \\frac{${2 * r} \\cdot ${kr(k, 3)}}{2} = ${kr(2 * k * k, 3)}${cm2}$.`,
      ),
      verify: () => close(dist(p.O, p.E), r) && close(dist(p.O, p.F), r) && close(dist(p.E, p.D), k * Math.sqrt(3)) && close(area(p.A, p.E, p.F), k * k * Math.sqrt(3))
        && close(area(p.A, p.B, p.F), 2 * k * k * Math.sqrt(3)),
      fig: cfig(p, r, { s: 'A-B E-F A-E A-F B-F', ra: ['EDB'], l: { D: 'se' } }),
    }
  }
  const [x, y, z] = triple(rng, ([u, v, w]) => u <= 40 && v <= 40 && u <= 0.7 * w)
  const p: Pts = { O: [0, 0], A: [-z, 0], B: [z, 0], D: [-x, 0], E: [-x, y], F: [-x, -y] }
  const ad = z - x
  return {
    text: `Fie $A$ și $B$ puncte diametral opuse în cercul de centru $O$ și rază $${z}$ cm. Prin punctul $D$ al razei $OA$, cu $OD = ${x}$ cm, se duce coarda $EF \\perp AB$, $E$ și $F$ aparținând cercului. Calculați lungimea coardei $EF$, $\\mathcal{A}_{\\triangle AEF}$ și $\\mathcal{A}_{\\triangle ABF}$.`,
    solution: lines(
      `În triunghiul $EDO$, dreptunghic în $D$, din teorema lui Pitagora: $ED^2 = OE^2 - OD^2 = ${z * z} - ${x * x} = ${y * y}$, deci $ED = ${y}$ cm.`,
      `Diametrul $AB \\perp EF$ înjumătățește coarda: $DF = ED = ${y}$ cm și $EF = ${2 * y}$ cm. $AD = ${z} - ${x} = ${ad}$ cm.`,
      `$\\mathcal{A}_{\\triangle AEF} = \\frac{EF \\cdot AD}{2} = \\frac{${2 * y} \\cdot ${ad}}{2} = ${y * ad}${cm2}$ și $\\mathcal{A}_{\\triangle ABF} = \\frac{AB \\cdot DF}{2} = \\frac{${2 * z} \\cdot ${y}}{2} = ${z * y}${cm2}$.`,
    ),
    verify: () => close(dist(p.O, p.E), z) && close(dist(p.E, p.F), 2 * y) && close(area(p.A, p.E, p.F), y * ad) && close(area(p.A, p.B, p.F), z * y) && ad > 0,
    fig: cfig(p, z, { s: 'A-B E-F A-E A-F B-F', ra: ['EDB'], l: { D: 'se' } }),
  }
}

/** p. 74, ex. 15, 24 a and 23 b: a right triangle or a rectangle in its circle */
export function rightInCircle(rng: Rng): Made {
  const v = pick(rng, ['arc', 'rect', 'tri'] as const)
  if (v === 'arc') {
    const r = int(rng, 2, 40)
    const p = circ(r, { B: 180, C: 0, A: 120 })
    const S = r % 2 ? `\\frac{${r * r}\\sqrt{3}}{2}` : kr((r * r) / 2, 3)
    return {
      text: `Aflați aria triunghiului $ABC$, dreptunghic în $A$, înscris într-un cerc de rază $${r}$ cm, știind că $${arc('AB')} = 60^\\circ$.`,
      solution: lines(
        `Unghiul înscris $BAC$ este drept, deci $BC$ este diametru: $BC = ${2 * r}$ cm, iar mijlocul $O$ al lui $BC$ este centrul cercului.`,
        `$${ang('AOB')} = ${arc('AB')} = 60^\\circ$ și $OA = OB$, deci triunghiul $AOB$ este echilateral: $AB = ${r}$ cm.`,
        `În triunghiul $ABC$, dreptunghic în $A$, din teorema lui Pitagora: $AC^2 = BC^2 - AB^2 = ${4 * r * r} - ${r * r} = ${3 * r * r}$, deci $AC = ${kr(r, 3)}$ cm.`,
        `$\\mathcal{A}_{\\triangle ABC} = \\frac{AB \\cdot AC}{2} = \\frac{${r} \\cdot ${kr(r, 3)}}{2} = ${S}${cm2}$.`,
      ),
      verify: () => close(angOf(p, 'BAC'), 90) && close(angAt(p.A, p.O, p.B), 60) && close(area(p.A, p.B, p.C), (r * r * Math.sqrt(3)) / 2),
      fig: cfig(p, r, { s: 'A-B-C-A', ra: ['BAC'] }),
    }
  }
  const [a, b, c] = triple(rng, ([u, w]) => u <= 48 && w <= 48 && u !== w)
  if (v === 'rect') {
    const p: Pts = { A: [0, 0], B: [a, 0], C: [a, b], D: [0, b] }
    p.O = mid(p.A, p.C)
    return {
      text: `Aflați raza cercului circumscris dreptunghiului $ABCD$ dacă $AB = ${a}$ cm și $BC = ${b}$ cm.`,
      solution: lines(
        `În triunghiul $ABC$, dreptunghic în $B$, din teorema lui Pitagora: $AC^2 = AB^2 + BC^2 = ${a * a} + ${b * b} = ${c * c}$, deci $AC = ${c}$ cm.`,
        `Fie $\\{O\\} = AC \\cap BD$. Diagonalele dreptunghiului sunt congruente și se înjumătățesc: $OA = OB = OC = OD = ${c} : 2 = ${fmt(c / 2)}$ cm, deci $R = ${fmt(c / 2)}$ cm.`,
      ),
      verify: () => [p.A, p.B, p.C, p.D].every((q) => close(dist(p.O, q), c / 2)),
      fig: cfig(p, c / 2, { s: 'A-B-C-D-A A-C B-D' }, 160),
    }
  }
  const p = circ(c / 2, { B: 180, C: 0, A: (2 * Math.atan2(b, a) * 180) / Math.PI })
  return {
    text: `Să se afle raza cercului circumscris triunghiului $ABC$ dacă $AB = ${a}$ cm, $AC = ${b}$ cm și $${ang('BAC')} = 90^\\circ$.`,
    solution: lines(
      `Unghiul înscris $BAC$ este drept, deci cuprinde un arc de $180^\\circ$: $BC$ este diametru al cercului circumscris.`,
      `Din teorema lui Pitagora: $BC^2 = AB^2 + AC^2 = ${a * a} + ${b * b} = ${c * c}$, deci $BC = ${c}$ cm și $R = ${c} : 2 = ${fmt(c / 2)}$ cm.`,
    ),
    verify: () => close(dist(p.A, p.B), a) && close(dist(p.A, p.C), b) && close(angOf(p, 'BAC'), 90) && close(dist(p.O, p.A), c / 2),
    fig: cfig(p, c / 2, { s: 'A-B-C-A', ra: ['BAC'] }),
  }
}

/** p. 74, ex. 26: an isosceles triangle and a trapezoid inscribed in a circle with the same area */
export function inscribedTrapezoid(rng: Rng): Made {
  const cands: [number, number, number, number, number, number][] = []
  for (const [p2, h, s] of TRIPLES) {
    if (p2 > 30 || h > 30) continue
    const S = p2 * h
    for (const [q, h2, l] of TRIPLES) if (q <= 20 && h2 <= 20 && h2 !== h && S % h2 === 0 && S / h2 > q + 1) cands.push([p2, h, s, q, h2, l])
  }
  const [p2, h, s, q, h2, l] = pick(rng, cands)
  const S = p2 * h, B = S / h2 + q, b = S / h2 - q
  // the trapezoid MNPQ in coordinates, for the check
  const t: Pts = { M: [-B / 2, 0], N: [B / 2, 0], P: [b / 2, h2], Q: [-b / 2, h2] }
  const tri: Pts = { A: [0, h], B: [-p2, 0], C: [p2, 0] }
  return {
    text: `Triunghiul isoscel $ABC$ cu $AB = AC = ${s}$ cm și $BC = ${2 * p2}$ cm are aria egală cu a trapezului $MNPQ$ ($MN \\parallel PQ$), înscris într-un cerc. a) Aflați aria trapezului. b) Aflați bazele trapezului dacă înălțimea lui este de $${h2}$ cm și laturile neparalele au câte $${l}$ cm.`,
    solution: lines(
      `a) Fie $D$ mijlocul lui $BC$: în triunghiul isoscel, mediana $AD$ este și înălțime, $BD = ${p2}$ cm. În triunghiul $ADB$, dreptunghic în $D$, din teorema lui Pitagora: $AD^2 = ${s * s} - ${p2 * p2} = ${h * h}$, deci $AD = ${h}$ cm.`,
      `$\\mathcal{A}_{\\triangle ABC} = \\frac{${2 * p2} \\cdot ${h}}{2} = ${S}${cm2}$, deci $\\mathcal{A}_{MNPQ} = ${S}${cm2}$.`,
      `b) $\\frac{(MN + PQ) \\cdot ${h2}}{2} = ${S}$, deci $MN + PQ = ${2 * S / h2}$ cm.`,
      `Între coardele paralele $MN$ și $PQ$ se află arce congruente, deci $NP = QM$: trapezul este isoscel. Fie $QE \\perp MN$ și $PF \\perp MN$, $E, F \\in MN$: $QE = ${h2}$ cm, iar din teorema lui Pitagora în triunghiul $QEM$: $ME^2 = ${l * l} - ${h2 * h2} = ${q * q}$, $ME = NF = ${q}$ cm, deci $MN - PQ = ${2 * q}$ cm.`,
      `$MN = (${2 * S / h2} + ${2 * q}) : 2 = ${B}$ cm și $PQ = (${2 * S / h2} - ${2 * q}) : 2 = ${b}$ cm.`,
    ),
    verify: () => close(dist(tri.A, tri.B), s) && close(area(tri.A, tri.B, tri.C), S) && close(dist(t.N, t.P), l) && close(dist(t.Q, t.M), l)
      && close(((B + b) * h2) / 2, S) && b > 0 && Number.isInteger(B) && Number.isInteger(b),
    noFig: true,
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-inscribed-angle', label: 'Unghi înscris în cerc, coarde și arce', topic: 'Geometrie',
    forms: {
      1: [equalChord, inscribedTriangle, fourPoints],
      2: [halfRadius, diameterCircle, parallelChords, arcMidpointRhombus],
      3: [chordFromArc, arcFromChord, twoChordsRight, fourDistances, perpendicularChord, rightInCircle, inscribedTrapezoid],
    },
  },
]
