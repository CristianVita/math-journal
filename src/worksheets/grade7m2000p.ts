// Grade VII geometry after the workbook "Mate 2000+ Consolidare" (Paralela 45), photographed by the user:
// chapter II, "Cercul", pp. 134–143 (pp. 134–135 theory): lesson 1 "Pozițiile relative ale unei drepte față de un cerc"
// (pp. 136–140, ex. 1–33: inscribed angles, angles with the vertex inside or outside the circle, tangents) and lesson 2
// "Triunghi și patrulater înscris într-un cerc" (pp. 140–143, ex. 1–30). No new kind: the forms are added to
// `vii-inscribed-angle` (arcs, inscribed angles and quadrilaterals) and `vii-tangents` through `joins`.
// Levels by the stars of the book: * Înțelegere = 1, ** Aplicare = 2, *** Aprofundare and **** Supermate = 3.
// Level 1: p. 137 ex. 1, 11, 12, 13 (the chord of an arc of 60° or 180°), ex. 2 and 5 (the angles of AOB), ex. 3 and 4
// (an arc given as a percent of the circle); p. 141 ex. 1, 4 a and p. 142 ex. 12 (bisectors meeting the circle),
// ex. 4 b and 7 (altitudes meeting the circle), ex. 2 (an inscribed angle, its arc and the angles on the same chord),
// ex. 3 (AD ⊥ BC). Level 2: p. 141 ex. 8 and 9, p. 142 ex. 10, 11, p. 138 ex. 16 and 17, p. 141 ex. 5 with p. 142 ex. 17
// (a diameter perpendicular to a bisector, one form for both), p. 142 ex. 13, 15 (ratios of angles or arcs of a
// triangle) and ex. 14, 16 (the same for a quadrilateral). Level 3: p. 139 ex. 22, p. 140 ex. 32 (with numbers: the
// rhombus AMBO), p. 139 ex. 23–25 (a tangent and a secant, with numbers: `vii-tangents`), p. 142 ex. 20 (with numbers).
// Left out: proofs only (p. 137 ex. 6–9, p. 138 ex. 10, 14, 18–20, p. 139 ex. 26–31, p. 140 ex. 33, p. 142 ex. 18, 19,
// 21, 22, p. 143 ex. 23–30; ex. 6 p. 141 is a proof of BC ≡ MN ≡ CN); p. 138 ex. 15 (the arcs of 60°: `parallelChords`
// of grade7puisor25.ts has it) and ex. 21 (the tangents at 90°: the square OAPB is `squareTangents` of grade7puisor26.ts).
// The book's "arcul MNP" (p. 141 ex. 2 a) is written "arcul mic MP". Book mistakes: none found (all the forms were compared with the book answers, pp. 194-198, on 19 Dec.). p. 142 ex. 10 only makes
// sense if M is nearer to P than R is (P–M–R, P–N–T): then ∡P = (140° − 80°) : 2 = 30°; the form says so in words.
// Figures: ex. 1–3 of p. 137 (a bare chord or a percent: the drawing would show the answer), p. 141 ex. 5 and 17 (the
// auxiliary diameter is the student's work) have none; the others draw their own, with the given angles marked.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { gcd, int, pick, type Rng } from './tex'
import { close, lines } from './grade7puisor5'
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
const kr = (k: number, m: number) => (k === 1 ? `\\sqrt{${m}}` : `${k}\\sqrt{${m}}`)
const rad = (d: number) => (d * Math.PI) / 180
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
const angAt = (u: Pt, w: Pt, v: Pt) => {
  const t = Math.atan2(u[1] - w[1], u[0] - w[0]) - Math.atan2(v[1] - w[1], v[0] - w[0])
  const d = Math.abs((t * 180) / Math.PI) % 360
  return d > 180 ? 360 - d : d
}
const angOf = (p: Pts, n: string) => angAt(p[n[0]], p[n[1]], p[n[2]])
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
const cfig = (p: Pts, r: number, more: More = {}, w = 180) => plane(p, w, { c: [{ at: 'O', r }], dot: 'O', ...more })
const onLine = (p: Pt, a: Pt, b: Pt) => Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) < 1e-9
const between = (p: Pt, a: Pt, b: Pt) => onLine(p, a, b) && close(dist(a, p) + dist(p, b), dist(a, b))
const shoelace = (pts: Pt[]) => Math.abs(pts.reduce((s, q, i) => s + q[0] * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * q[1], 0)) / 2
const perimeter = (pts: Pt[]) => pts.reduce((s, q, i) => s + dist(q, pts[(i + 1) % pts.length]), 0)
/** the second point where the line through P (on the unit circle) with direction d meets the circle */
const second = (P: Pt, d: Pt): Pt => {
  const t = (-2 * (P[0] * d[0] + P[1] * d[1])) / (d[0] * d[0] + d[1] * d[1])
  return [P[0] + t * d[0], P[1] + t * d[1]]
}
const unit = (a: Pt, b: Pt): Pt => {
  const d = dist(a, b)
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
}
const same = (a: Pt, b: Pt) => close(dist(a, b), 0)
/** a coefficient in front of a symbol, 1 left out */
const coef = (k: number, s: string) => (k === 1 ? s : `${k} \\cdot ${s}`)
/** X : Y = a : b written as b·X = a·Y, reduced */
const rel = (X: string, Y: string, a: number, b: number) => {
  const g = gcd(a, b)
  return `${coef(b / g, X)} = ${coef(a / g, Y)}`
}
const ratioText = (rs: number[]) => rs.join(' : ')

const INSCRIBED = 'Măsura unui unghi înscris în cerc este jumătate din măsura arcului cuprins între laturile sale.'
const INSIDE = 'Un unghi cu vârful în interiorul cercului are măsura egală cu semisuma măsurilor arcelor cuprinse între laturile lui și prelungirile lor.'
const OUTSIDE = 'Un unghi cu vârful în exteriorul cercului are măsura egală cu jumătate din diferența măsurilor arcelor cuprinse între laturile lui.'

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 137, ex. 1, 11, 12, 13: the chord of an arc of 60° or 180°, and backwards */
export function chordAngle(rng: Rng): Made {
  const s3 = rng() < 0.3
  const k = s3 ? int(rng, 2, 20) : int(rng, 2, 40)
  const Rt = s3 ? `${k}\\sqrt{3}` : `${k}`
  const Rv = s3 ? k * Math.sqrt(3) : k
  const mult = (m: number) => (s3 ? `${m * k}\\sqrt{3}` : `${m * k}`)
  const q60 = circ(Rv, { A: 200, B: 260 }), q180 = circ(Rv, { A: 180, B: 0 })
  if (rng() < 0.5) {
    return {
      text: `Pe cercul $\\mathcal{C}(O, R)$, $R = ${Rt}$ cm, se iau două puncte distincte $A$ și $B$. Determinați lungimea coardei $AB$ dacă: a) $${ang('AOB')} = 60^\\circ$; b) $${ang('AOB')} = 180^\\circ$.`,
      solution: lines(
        `a) $OA = OB = ${Rt}$ cm (raze) și $${ang('AOB')} = 60^\\circ$: triunghiul isoscel $AOB$ are un unghi de $60^\\circ$, deci este echilateral și $AB = ${Rt}$ cm.`,
        `b) $${ang('AOB')} = 180^\\circ$, deci $O \\in AB$ și $AB$ este diametru: $AB = 2R = ${mult(2)}$ cm.`,
      ),
      verify: () => close(dist(q60.A, q60.B), Rv) && close(angAt(q60.A, q60.O, q60.B), 60) && close(dist(q180.A, q180.B), 2 * Rv) && close(angAt(q180.A, q180.O, q180.B), 180),
      noFig: true,
    }
  }
  return {
    text: `Coarda $AB$ a unui cerc de centru $O$ și rază $R = ${Rt}$ cm are lungimea egală cu: a) $${Rt}$ cm; b) $${mult(2)}$ cm. Aflați măsura unghiului la centru $AOB$ și a arcului mic $AB$.`,
    solution: lines(
      `a) $OA = OB = AB = ${Rt}$ cm: triunghiul $AOB$ este echilateral, deci $${ang('AOB')} = 60^\\circ$ și $${arc('AB')} = 60^\\circ$.`,
      `b) $AB = ${mult(2)} = ${Rt} + ${Rt} = OA + OB$, deci $O$ se află pe segmentul $AB$: $AB$ este diametru, $${ang('AOB')} = 180^\\circ$ și arcul mic $AB$ este un semicerc, de $180^\\circ$.`,
    ),
    verify: () => close(dist(q60.A, q60.B), Rv) && close(angAt(q60.A, q60.O, q60.B), 60) && close(dist(q180.A, q180.B), 2 * Rv) && close(angAt(q180.A, q180.O, q180.B), 180),
    noFig: true,
  }
}

/** p. 137, ex. 2 and 5: the angles of the triangle AOB from the arc, and the arc from an angle */
export function isoscelesAOB(rng: Rng): Made {
  if (rng() < 0.5) {
    const a = 2 * int(rng, 15, 75), b = (180 - a) / 2
    const p = circ(1, { A: 270 - a / 2, B: 270 + a / 2 })
    return {
      text: `Pe cercul $\\mathcal{C}(O, R)$ se iau două puncte distincte $A$ și $B$ astfel încât $${arc('AB')} = ${deg(a)}$ (arcul mic). Determinați măsurile unghiurilor triunghiului $AOB$.`,
      solution: lines(
        `Unghiul la centru are măsura arcului pe care îl cuprinde: $${ang('AOB')} = ${arc('AB')} = ${deg(a)}$.`,
        `$OA = OB$ (raze), deci triunghiul $AOB$ este isoscel: $${ang('OAB')} = ${ang('OBA')} = (180^\\circ - ${deg(a)}) : 2 = ${deg(b)}$.`,
      ),
      verify: () => close(angAt(p.A, p.O, p.B), a) && close(angOf(p, 'OAB'), b) && close(angOf(p, 'OBA'), b),
      fig: cfig(p, 1, { s: 'A-B O-A O-B' }),
    }
  }
  const b = int(rng, 10, 80), v = pick(rng, ['OBA', 'OAB'])
  const p = circ(1, { A: 270 - 90 + b, B: 270 + 90 - b })
  return {
    text: `Pe cercul $\\mathcal{C}(O, R)$ se iau două puncte distincte $A$ și $B$. Determinați măsura arcului mic $AB$, dacă $${ang(v)} = ${deg(b)}$.`,
    solution: lines(
      `$OA = OB$ (raze), deci triunghiul $AOB$ este isoscel: $${ang('OAB')} = ${ang('OBA')} = ${deg(b)}$.`,
      `$${ang('AOB')} = 180^\\circ - 2 \\cdot ${deg(b)} = ${deg(180 - 2 * b)}$, iar arcul mic are măsura unghiului la centru: $${arc('AB')} = ${deg(180 - 2 * b)}$.`,
    ),
    verify: () => close(angOf(p, v), b) && close(angAt(p.A, p.O, p.B), 180 - 2 * b),
    noFig: true,
  }
}

/** p. 137, ex. 3 and 4: an arc given as a percent of the circle */
export function percentArc(rng: Rng): Made {
  const pc = 5 * int(rng, 1, 9), c = 3.6 * pc
  const p = circ(1, { A: 270 - c / 2, B: 270 + c / 2 })
  const cen = `Cercul are $360^\\circ$: $${ang('AOB')} = ${arc('AB')} = 360^\\circ \\cdot \\frac{${pc}}{100} = ${deg(c)}$.`
  if (rng() < 0.5) {
    return {
      text: `Măsura arcului $AB$ reprezintă $${pc}\\%$ din măsura cercului $\\mathcal{C}(O, R)$. Calculați măsura unghiului la centru $AOB$.`,
      solution: cen,
      verify: () => close(angAt(p.A, p.O, p.B), c),
      noFig: true,
    }
  }
  return {
    text: `Măsura arcului $AB$ reprezintă $${pc}\\%$ din măsura cercului $\\mathcal{C}(O, R)$. Calculați măsurile unghiurilor triunghiului $OAB$.`,
    solution: lines(
      cen,
      `$OA = OB$ (raze), deci triunghiul $AOB$ este isoscel: $${ang('OAB')} = ${ang('OBA')} = (180^\\circ - ${deg(c)}) : 2 = ${deg((180 - c) / 2)}$.`,
    ),
    verify: () => close(angAt(p.A, p.O, p.B), c) && close(angOf(p, 'OAB'), (180 - c) / 2),
    noFig: true,
  }
}

/** a triangle with angles A, B, C (all 25–110), the points of the circle in the order A, B, C */
function tri(rng: Rng, acute: boolean) {
  let A = 0, B = 0, C = 0
  do { A = int(rng, 30, 80); B = int(rng, 30, 80); C = 180 - A - B } while (acute ? C < 30 || C > 80 || (A === B && B === C) : C < 25 || C > 110)
  const p = circ(1, { A: 90, B: 90 + 2 * C, C: 90 + 2 * C + 2 * A })
  return { A, B, C, p }
}

/** p. 141, ex. 1, 4 a and p. 142, ex. 12: the bisectors meet the circumscribed circle again */
export function bisectorArcs(rng: Rng): Made {
  const { A, B, C, p } = tri(rng, false)
  const dir = (x: number) => 90 + x
  p.D = circ(1, { D: dir(2 * C + A) }).D
  p.E = circ(1, { E: dir(2 * C + 2 * A + B) }).E
  p.F = circ(1, { F: dir(C) }).F
  const ang3 = { A, B, C } as Record<string, number>
  const gone = pick(rng, ['A', 'B', 'C'])
  const given = ['A', 'B', 'C'].filter((x) => x !== gone)
  const half = (v: string, m: string, o1: string, o2: string, x: number) =>
    `Bisectoarea $${v}${m}$ împarte unghiul $${v}$ în două unghiuri înscrise congruente, de $${deg(x / 2)}$ fiecare, care cuprind arcele $${o1}${m}$ și $${m}${o2}$: $${arc(o1 + m)} = ${arc(m + o2)} = 2 \\cdot ${deg(x / 2)} = ${deg(x)}$.`
  return {
    text: `Se dă triunghiul $ABC$ cu $${ang(given[0])} = ${deg(ang3[given[0]])}$ și $${ang(given[1])} = ${deg(ang3[given[1]])}$. Bisectoarele $AD$, $BE$ și $CF$ intersectează cercul circumscris triunghiului $ABC$ în punctele $D$, $E$ și $F$. Calculați măsurile arcelor $BD$, $CD$, $CE$, $AE$, $BF$ și $AF$.`,
    solution: lines(
      `$${ang(gone)} = 180^\\circ - ${deg(ang3[given[0]])} - ${deg(ang3[given[1]])} = ${deg(ang3[gone])}$.`,
      half('A', 'D', 'B', 'C', A),
      half('B', 'E', 'C', 'A', B),
      half('C', 'F', 'A', 'B', C),
    ),
    verify: () => {
      const hit = (V: string, U: string, W: string) => {
        const a = unit(p[V], p[U]), b = unit(p[V], p[W])
        return second(p[V], [a[0] + b[0], a[1] + b[1]])
      }
      return same(hit('A', 'B', 'C'), p.D) && same(hit('B', 'C', 'A'), p.E) && same(hit('C', 'A', 'B'), p.F)
        && close(ccw(p, 'B', 'D'), A) && close(ccw(p, 'D', 'C'), A) && close(ccw(p, 'C', 'E'), B) && close(ccw(p, 'E', 'A'), B)
        && close(ccw(p, 'A', 'F'), C) && close(ccw(p, 'F', 'B'), C)
    },
    fig: cfig(p, 1, { s: 'A-B-C-A A-D B-E C-F', l: { O: '' }, dot: '' }),
  }
}

/** p. 141, ex. 4 b and 7: the altitudes of an acute triangle meet the circumscribed circle again */
export function altitudeArcs(rng: Rng): Made {
  let A = 0, B = 0, C = 0
  do { B = int(rng, 40, 80); C = int(rng, 40, 80); A = 180 - B - C } while (A < 30 || A > 80)
  const p = circ(1, { A: 90, B: 90 + 2 * C, C: 90 + 2 * C + 2 * A })
  p.D = circ(1, { D: 90 + 2 * C + 180 - 2 * B }).D
  p.E = circ(1, { E: 90 + 2 * C + 2 * A + 180 - 2 * C }).E
  p.F = circ(1, { F: 90 + 180 - 2 * A }).F
  return {
    text: `Triunghiul ascuțitunghic $ABC$ are $${ang('B')} = ${deg(B)}$ și $${ang('C')} = ${deg(C)}$. Înălțimile din $A$, $B$ și $C$ intersectează a doua oară cercul circumscris triunghiului în punctele $D$, $E$ și $F$. Calculați măsurile arcelor $BD$, $CD$, $CE$, $AE$, $AF$ și $BF$.`,
    solution: lines(
      `$${ang('A')} = 180^\\circ - ${deg(B)} - ${deg(C)} = ${deg(A)}$.`,
      `Fie $AA' \\perp BC$, $A' \\in BC$. În triunghiul dreptunghic $ABA'$: $${ang('BAD')} = 90^\\circ - ${deg(B)} = ${deg(90 - B)}$, deci $${arc('BD')} = 2 \\cdot ${deg(90 - B)} = ${deg(180 - 2 * B)}$. La fel, în $ACA'$: $${ang('CAD')} = 90^\\circ - ${deg(C)} = ${deg(90 - C)}$ și $${arc('CD')} = ${deg(180 - 2 * C)}$.`,
      `Cu înălțimea din $B$: $${ang('CBE')} = 90^\\circ - ${deg(C)}$, deci $${arc('CE')} = ${deg(180 - 2 * C)}$, iar $${ang('ABE')} = 90^\\circ - ${deg(A)}$, deci $${arc('AE')} = ${deg(180 - 2 * A)}$.`,
      `Cu înălțimea din $C$: $${ang('ACF')} = 90^\\circ - ${deg(A)}$, deci $${arc('AF')} = ${deg(180 - 2 * A)}$, iar $${ang('BCF')} = 90^\\circ - ${deg(B)}$, deci $${arc('BF')} = ${deg(180 - 2 * B)}$.`,
    ),
    verify: () => {
      const hit = (V: string, U: string, W: string): Pt => {
        const d: Pt = [p[W][0] - p[U][0], p[W][1] - p[U][1]]
        return second(p[V], [-d[1], d[0]])
      }
      return same(hit('A', 'B', 'C'), p.D) && same(hit('B', 'C', 'A'), p.E) && same(hit('C', 'A', 'B'), p.F)
        && close(ccw(p, 'B', 'D'), 180 - 2 * B) && close(ccw(p, 'D', 'C'), 180 - 2 * C) && close(ccw(p, 'C', 'E'), 180 - 2 * C)
        && close(ccw(p, 'E', 'A'), 180 - 2 * A) && close(ccw(p, 'A', 'F'), 180 - 2 * A) && close(ccw(p, 'F', 'B'), 180 - 2 * B)
    },
    fig: cfig(p, 1, { s: 'A-B-C-A A-D B-E C-F', l: { O: '' }, dot: '' }),
  }
}

/** p. 141, ex. 2: an inscribed angle, its arc and the angles on the same chord */
export function inscribedFromAngle(rng: Rng): Made {
  const x = int(rng, 20, 85)
  const rest = 360 - 2 * x
  const p = circ(1, { M: 200, P: 200 + 2 * x, S: 200 + x, N: 200 + 2 * x + rest / 3, T: 200 + 2 * x + (2 * rest) / 3 })
  return {
    text: `Punctele $M$, $N$, $P$ aparțin cercului $\\mathcal{C}(O, R)$ astfel încât $${ang('MNP')} = ${deg(x)}$. a) Aflați măsura arcului mic $MP$. b) Dacă punctele $T$ și $S$ aparțin arcului mare $MP$, respectiv arcului mic $MP$, calculați măsurile unghiurilor $MTP$ și $MSP$.`,
    solution: lines(
      INSCRIBED,
      `a) $N$ nu se află pe arcul mic $MP$ (unghiul înscris este ascuțit), deci $${arc('MP')} = 2 \\cdot ${deg(x)} = ${deg(2 * x)}$.`,
      `b) $${ang('MTP')}$ cuprinde același arc mic $MP$ ca $${ang('MNP')}$: $${ang('MTP')} = ${deg(x)}$.`,
      `$S$ se află pe arcul mic, deci $${ang('MSP')}$ cuprinde arcul mare $MP$: $${ang('MSP')} = (360^\\circ - ${deg(2 * x)}) : 2 = ${deg(180 - x)}$.`,
    ),
    verify: () => close(angOf(p, 'MNP'), x) && close(angOf(p, 'MTP'), x) && close(angOf(p, 'MSP'), 180 - x) && close(ccw(p, 'M', 'P'), 2 * x),
    fig: cfig(p, 1, { s: 'M-N-P-T-M M-S-P', ang: ['MNP'], l: { O: '' }, dot: '' }),
  }
}

/** p. 141, ex. 3: AD ⊥ BC, the angle ACB and the arc BD */
export function perpChordArcs(rng: Rng): Made {
  const x = int(rng, 30, 75), d = 2 * int(rng, 10, 60)
  const y = 90 - d / 2
  const p = circ(1, { A: 90, B: 90 + 180 - d, D: 90 + 180 - d + 180 - 2 * x, C: 90 + 180 - d + 180 - 2 * x + d })
  const E = meet(p.A, p.D, p.B, p.C)
  p.E = E
  return {
    text: `Fie $A$, $B$, $C$ trei puncte pe cercul $\\mathcal{C}(O, R)$ astfel încât $${ang('ABC')} = ${deg(x)}$, iar $D$ este un punct al cercului cu $${arc('DC')} = ${deg(d)}$ (arcul care nu conține $A$ și $B$) și $AD \\perp BC$. Calculați $${ang('ACB')}$ și $${arc('BD')}$.`,
    solution: lines(
      `Fie $\\{E\\} = AD \\cap BC$. Unghiul înscris $CAD$ cuprinde arcul $DC$: $${ang('CAD')} = ${deg(d)} : 2 = ${deg(d / 2)}$.`,
      `În triunghiul $AEC$, dreptunghic în $E$: $${ang('ACB')} = 90^\\circ - ${deg(d / 2)} = ${deg(y)}$.`,
      `În triunghiul $ABE$, dreptunghic în $E$: $${ang('BAD')} = 90^\\circ - ${deg(x)} = ${deg(90 - x)}$, iar arcul pe care îl cuprinde este $${arc('BD')} = 2 \\cdot ${deg(90 - x)} = ${deg(180 - 2 * x)}$.`,
    ),
    verify: () => close(angOf(p, 'ABC'), x) && close(angOf(p, 'ACB'), y) && close(ccw(p, 'B', 'D'), 180 - 2 * x) && close(ccw(p, 'D', 'C'), d)
      && close(angOf(p, 'AEB'), 90) && between(p.E, p.A, p.D) && between(p.E, p.B, p.C),
    fig: cfig(p, 1, { s: 'A-B-C-A A-D', l: { O: '', E: 'se' }, dot: 'E', ang: ['ABC'] }),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 141, ex. 8: arcs, angles of an inscribed quadrilateral and the angles of the diagonals with the sides */
export function quadArcs(rng: Rng): Made {
  let u = 0, v = 0, w = 0, rest = 0
  do { u = 2 * int(rng, 20, 75); v = 2 * int(rng, 20, 75); w = 2 * int(rng, 20, 75); rest = 360 - u - v - w } while (rest < 30 || rest > 160 || new Set([u, v, w, rest]).size < 3)
  const p = circ(1, { A: 200, B: 200 + u, C: 200 + u + v, D: 200 + u + v + w })
  const aA = (v + w) / 2, aB = (w + rest) / 2, aC = (rest + u) / 2, aD = (u + v) / 2
  return {
    text: `Pe un cerc se consideră punctele distincte $A$, $B$, $C$, $D$ (în această ordine), în sensul mișcării acelor de ceasornic, astfel încât $${arc('AB')} = ${deg(u)}$, $${arc('BC')} = ${deg(v)}$ și $${arc('CD')} = ${deg(w)}$. Calculați: a) măsurile arcelor $AD$, $BCD$, $ADC$, $DAB$ și $ABC$; b) măsurile unghiurilor patrulaterului $ABCD$; c) măsurile unghiurilor $BAC$, $CAD$, $ABD$ și $DBC$.`,
    solution: lines(
      `a) $${arc('AD')} = 360^\\circ - ${deg(u)} - ${deg(v)} - ${deg(w)} = ${deg(rest)}$. $${arc('BCD')} = ${deg(v)} + ${deg(w)} = ${deg(v + w)}$, $${arc('ADC')} = ${deg(w)} + ${deg(rest)} = ${deg(w + rest)}$, $${arc('DAB')} = ${deg(rest)} + ${deg(u)} = ${deg(rest + u)}$, $${arc('ABC')} = ${deg(u)} + ${deg(v)} = ${deg(u + v)}$.`,
      `b) ${INSCRIBED} $${ang('DAB')} = ${arc('BCD')} : 2 = ${deg(aA)}$, $${ang('ABC')} = ${arc('ADC')} : 2 = ${deg(aB)}$, $${ang('BCD')} = ${arc('DAB')} : 2 = ${deg(aC)}$, $${ang('CDA')} = ${arc('ABC')} : 2 = ${deg(aD)}$.`,
      `c) $${ang('BAC')} = ${arc('BC')} : 2 = ${deg(v / 2)}$, $${ang('CAD')} = ${arc('CD')} : 2 = ${deg(w / 2)}$, $${ang('ABD')} = ${arc('AD')} : 2 = ${deg(rest / 2)}$, $${ang('DBC')} = ${arc('CD')} : 2 = ${deg(w / 2)}$.`,
    ),
    verify: () => close(ccw(p, 'D', 'A'), rest) && close(angOf(p, 'DAB'), aA) && close(angOf(p, 'ABC'), aB) && close(angOf(p, 'BCD'), aC) && close(angOf(p, 'CDA'), aD)
      && close(angOf(p, 'BAC'), v / 2) && close(angOf(p, 'CAD'), w / 2) && close(angOf(p, 'ABD'), rest / 2) && close(angOf(p, 'DBC'), w / 2),
    fig: cfig(p, 1, { s: 'A-B-C-D-A A-C B-D', l: { O: '' }, dot: '' }),
  }
}

/** p. 141, ex. 9: an inscribed quadrilateral, one diagonal seen at 120° from the centre */
export function quadChordBD(rng: Rng): Made {
  const a = 2 * int(rng, 10, 50), m = int(rng, 3, 40)
  const R = m / Math.sqrt(3), da = 120 - a
  const p = circ(R, { A: 90, B: 90 + a, C: 90 + a + 120, D: 90 + a + 240 })
  p.M = meet(p.A, p.C, p.B, p.D)
  const amd = (da + 120) / 2
  return {
    text: `Patrulaterul $ABCD$ este înscris în cercul $\\mathcal{C}(O, R)$, astfel încât latura $AB$ subîntinde un arc de $${deg(a)}$, latura $CD$ subîntinde un arc de $120^\\circ$, iar diagonala $BD = ${m}$ cm corespunde unui unghi la centru de $120^\\circ$ (arcul mic $BD$ conține punctul $A$). Calculați: a) măsura unghiului $AMD$, unde $\\{M\\} = AC \\cap BD$; b) perimetrul triunghiului $BCD$.`,
    solution: lines(
      `$${arc('DAB')} = ${ang('BOD')} = 120^\\circ$, deci $${arc('AD')} = 120^\\circ - ${deg(a)} = ${deg(da)}$, iar $${arc('BC')} = 360^\\circ - ${deg(a)} - ${deg(da)} - 120^\\circ = 120^\\circ$ (în total, arcele $AB$, $BC$, $CD$, $DA$ au $360^\\circ$).`,
      `a) ${INSIDE} $${ang('AMD')} = (${arc('AD')} + ${arc('BC')}) : 2 = (${deg(da)} + 120^\\circ) : 2 = ${deg(amd)}$.`,
      `b) $${arc('BC')} = ${arc('CD')} = 120^\\circ$, deci $BC = CD$ (arce congruente, coarde congruente); și $BD$ subîntinde un arc de $120^\\circ$, deci $BC = CD = BD = ${m}$ cm: triunghiul $BCD$ este echilateral și $P_{\\triangle BCD} = 3 \\cdot ${m} = ${3 * m}$ cm.`,
    ),
    verify: () => close(dist(p.B, p.D), m) && close(ccw(p, 'D', 'B'), 120) && close(ccw(p, 'A', 'B'), a) && close(ccw(p, 'C', 'D'), 120) && close(ccw(p, 'B', 'C'), 120)
      && close(angOf(p, 'AMD'), amd) && between(p.M, p.A, p.C) && between(p.M, p.B, p.D) && close(perimeter([p.B, p.C, p.D]), 3 * m),
    fig: cfig(p, R, { s: 'A-B-C-D-A A-C B-D', l: { O: '' }, dot: 'M' }),
  }
}

/** p. 142, ex. 10: two secants from an exterior point, four angles */
export function secantsOutside(rng: Rng): Made {
  let m = 0, pa = 0, x = 0
  do { m = 2 * int(rng, 15, 50); pa = int(rng, 20, 50); x = 180 - m - pa } while (x < 20)
  const t = m + 2 * pa
  const p = circ(1, { M: 200, N: 200 + m, T: 200 + m + x, R: 200 + m + x + t })
  p.P = meet(p.M, p.R, p.N, p.T)
  p.S = meet(p.M, p.T, p.R, p.N)
  return {
    text: `Pe un cerc de centru $O$ se iau punctele $M$ și $N$ astfel încât $${arc('MN')} = ${deg(m)}$, iar $P$ este un punct din exteriorul cercului. Dreapta $PM$ taie cercul în $M$ și $R$ ($M$ între $P$ și $R$), iar dreapta $PN$ îl taie în $N$ și $T$ ($N$ între $P$ și $T$), cu $${arc('RT')} = ${deg(t)}$. Determinați măsurile unghiurilor $MTN$, $RNT$, $MSN$ și $MPN$, unde $\\{S\\} = MT \\cap RN$.`,
    solution: lines(
      INSCRIBED,
      `$${ang('MTN')} = ${arc('MN')} : 2 = ${deg(m / 2)}$ și $${ang('RNT')} = ${arc('RT')} : 2 = ${deg(t / 2)}$.`,
      `${INSIDE} $${ang('MSN')}$ cuprinde arcul $MN$, iar prelungirile laturilor îl cuprind pe $RT$: $${ang('MSN')} = (${arc('MN')} + ${arc('RT')}) : 2 = (${deg(m)} + ${deg(t)}) : 2 = ${deg((m + t) / 2)}$.`,
      `${OUTSIDE} $${ang('MPN')} = (${arc('RT')} - ${arc('MN')}) : 2 = (${deg(t)} - ${deg(m)}) : 2 = ${deg(pa)}$.`,
    ),
    verify: () => between(p.M, p.P, p.R) && between(p.N, p.P, p.T) && between(p.S, p.M, p.T) && between(p.S, p.R, p.N)
      && close(angOf(p, 'MTN'), m / 2) && close(angOf(p, 'RNT'), t / 2) && close(angOf(p, 'MSN'), (m + t) / 2) && close(angOf(p, 'MPN'), pa),
    fig: cfig(p, 1, { s: 'P-M-R P-N-T M-T R-N', l: { O: '' }, dot: 'S' }, 200),
  }
}

/** p. 142, ex. 11: the central angles of an acute triangle from two of its angles */
export function centralFromAngles(rng: Rng): Made {
  let A = 0, B = 0, C = 0
  do { A = int(rng, 30, 80); B = int(rng, 30, 80); C = 180 - A - B } while (C < 30 || C > 85 || A === B)
  const p = circ(1, { A: 90, B: 90 + 2 * C, C: 90 + 2 * C + 2 * A })
  return {
    text: `Fie $A$, $B$, $C$ trei puncte pe cercul de centru $O$ și rază $R$. Dacă $${ang('A')} = ${deg(A)}$ și $${ang('B')} = ${deg(B)}$, determinați măsurile unghiurilor $AOB$, $BOC$ și $COA$.`,
    solution: lines(
      `$${ang('C')} = 180^\\circ - ${deg(A)} - ${deg(B)} = ${deg(C)}$. Toate unghiurile triunghiului sunt ascuțite, deci arcele cuprinse între laturi sunt mici, iar unghiul la centru are dublul măsurii unghiului înscris pe același arc.`,
      `$${ang('AOB')} = 2 \\cdot ${ang('C')} = ${deg(2 * C)}$, $${ang('BOC')} = 2 \\cdot ${ang('A')} = ${deg(2 * A)}$, $${ang('COA')} = 2 \\cdot ${ang('B')} = ${deg(2 * B)}$.`,
    ),
    verify: () => close(angOf(p, 'BAC'), A) && close(angOf(p, 'ABC'), B) && close(angAt(p.A, p.O, p.B), 2 * C) && close(angAt(p.B, p.O, p.C), 2 * A) && close(angAt(p.C, p.O, p.A), 2 * B),
    fig: cfig(p, 1, { s: 'A-B-C-A O-A O-B O-C', ang: ['BAC', 'ABC'] }),
  }
}

/** p. 138, ex. 16: a chord at half the radius, the diameter perpendicular to it, the rhombus AOBD */
export function rhombusDistance(rng: Rng): Made {
  const k = int(rng, 3, 20), R = 2 * k
  const p = circ(R, { A: 210, B: 330, D: 270, C: 90 })
  p.M = foot(p.O, p.A, p.B)
  const rhombus = [p.A, p.O, p.B, p.D]
  return {
    text: `Într-un cerc $\\mathcal{C}(O, R)$, $R = ${R}$ cm, se trasează o coardă $AB$ aflată la distanța de $${k}$ cm de centrul cercului, cu $${ang('AOB')} = 120^\\circ$, iar diametrul $CD$ este perpendicular pe coarda $AB$, $C$ aparținând arcului mare $AB$. a) Stabiliți natura patrulaterului $AOBD$ și calculați perimetrul și aria patrulaterului $AOBD$. b) Calculați măsurile arcelor mici $AC$ și $BC$.`,
    solution: lines(
      `a) $CD \\perp AB$ și $O \\in CD$, deci $OD \\perp AB$; fie $\\{M\\} = AB \\cap CD$. $OM = ${k}$ cm $= OD : 2$, deci $M$ este mijlocul lui $OD$ (căci $OD = R = ${R}$ cm). Perpendiculara din centru pe coardă o înjumătățește: $M$ este și mijlocul lui $AB$.`,
      `Diagonalele $AB$ și $OD$ ale patrulaterului $AOBD$ se înjumătățesc și sunt perpendiculare, deci $AOBD$ este romb, cu latura $OA = ${R}$ cm. $P_{AOBD} = 4 \\cdot ${R} = ${4 * R}$ cm.`,
      `În triunghiul $AMO$, dreptunghic în $M$: $AM^2 = ${R * R} - ${k * k} = ${3 * k * k}$, $AM = ${kr(k, 3)}$ cm, deci $AB = ${kr(2 * k, 3)}$ cm. $\\mathcal{A}_{AOBD} = \\frac{AB \\cdot OD}{2} = \\frac{${kr(2 * k, 3)} \\cdot ${R}}{2} = ${kr(R * k, 3)}${cm2}$.`,
      `b) $${ang('AOD')} = ${ang('AOB')} : 2 = 60^\\circ$ ($OD$ este bisectoarea unghiului $AOB$ din triunghiul isoscel), deci $${ang('AOC')} = 180^\\circ - 60^\\circ = 120^\\circ$ și $${arc('AC')} = 120^\\circ$. La fel $${arc('BC')} = 120^\\circ$.`,
    ),
    verify: () => close(dist(p.O, p.M), k) && close(angAt(p.A, p.O, p.B), 120) && rhombus.every((q, i) => close(dist(q, rhombus[(i + 1) % 4]), R))
      && close(perimeter(rhombus), 4 * R) && close(shoelace(rhombus), R * k * Math.sqrt(3)) && close(angAt(p.A, p.O, p.C), 120) && close(angAt(p.B, p.O, p.C), 120),
    fig: cfig(p, R, { s: 'A-B C-D', ra: ['OMA'], l: { M: 'ne' } }),
  }
}

/** p. 138, ex. 17: two perpendicular equal chords, the square AMON */
export function squareChords(rng: Rng): Made {
  const R = int(rng, 3, 40)
  const p = circ(R, { A: 90, B: 180, C: 0 })
  p.M = mid(p.A, p.B); p.N = mid(p.A, p.C)
  const sq = [p.A, p.M, p.O, p.N]
  const sideT = `\\frac{${R}\\sqrt{2}}{2}`
  return {
    text: `Într-un cerc $\\mathcal{C}(O, R)$, $R = ${R}$ cm, se construiesc coardele perpendiculare $AB$ și $AC$, cu $AB = AC$. Fie $OM \\perp AB$, $M \\in AB$ și $ON \\perp AC$, $N \\in AC$. a) Aflați natura patrulaterului $AMON$ și calculați aria și perimetrul acestuia. b) Calculați lungimea segmentului $BC$.`,
    solution: lines(
      `Unghiul înscris $BAC$ este drept, deci cuprinde un arc de $180^\\circ$: $BC$ este diametru, $BC = 2R = ${2 * R}$ cm (răspunsul de la b).`,
      `a) Triunghiul $ABC$ este dreptunghic isoscel, cu ipotenuza $BC = ${2 * R}$ cm: $AB = AC = ${R}\\sqrt{2}$ cm (Pitagora: $2 \\cdot AB^2 = ${4 * R * R}$).`,
      `Perpendiculara din centru pe o coardă o înjumătățește: $AM = AB : 2 = ${sideT}$ cm $= AN$. Patrulaterul $AMON$ are trei unghiuri drepte ($\\angle A$, $\\angle M$, $\\angle N$), deci este dreptunghi, cu două laturi vecine congruente: este pătrat.`,
      `$P_{AMON} = 4 \\cdot ${sideT} = ${kr(2 * R, 2)}$ cm și $\\mathcal{A}_{AMON} = \\left(${sideT}\\right)^2 = ${fmt((R * R) / 2)}${cm2}$.`,
    ),
    verify: () => close(angOf(p, 'BAC'), 90) && close(dist(p.A, p.B), R * Math.SQRT2) && close(dist(p.A, p.C), R * Math.SQRT2) && close(dist(p.B, p.C), 2 * R)
      && same(foot(p.O, p.A, p.B), p.M) && same(foot(p.O, p.A, p.C), p.N) && sq.every((q, i) => close(dist(q, sq[(i + 1) % 4]), (R * Math.SQRT2) / 2))
      && close(perimeter(sq), 2 * R * Math.SQRT2) && close(shoelace(sq), (R * R) / 2),
    fig: cfig(p, R, { s: 'A-B A-C O-M O-N', ra: ['BAC', 'AMO', 'ANO'], l: { M: 'nw', N: 'ne' } }),
  }
}

/** p. 141, ex. 5 and p. 142, ex. 17: the diameter through a vertex is perpendicular to the bisector of another */
export function diameterBisector(rng: Rng): Made {
  const g = 2 * int(rng, 25, 44)
  const book = rng() < 0.5
  const [a, b, c] = book ? ['A', 'B', 'C'] : ['M', 'P', 'N']
  const p = circ(1, { [b]: 200, [c]: 200 + g, [a]: 200 + g + (360 - 3 * g) })
  const aw = g / 2, bw = 180 - (3 * g) / 2
  const head = book
    ? `În cercul circumscris triunghiului $ABC$, diametrul care trece prin $B$ este perpendicular pe bisectoarea unghiului $C$. Dacă $${ang('C')} = ${deg(g)}$, calculați: a) măsurile arcelor $BC$ și $AC$; b) măsurile unghiurilor $A$ și $B$.`
    : `În cercul circumscris triunghiului $MNP$, diametrul care trece prin vârful $P$ al triunghiului este perpendicular pe bisectoarea unghiului $N$. Știind că $${ang('N')} = ${deg(g)}$, determinați măsurile arcelor $MN$ și $NP$.`
  const F = `F`
  const diam = `${b}${b}'`
  const [ab, bc, ac] = book ? ['AB', 'BC', 'AC'] : ['MP', 'NP', 'MN']
  return {
    text: head,
    solution: lines(
      `$${ang(c)} = ${deg(g)}$ cuprinde arcul $${ab}$, deci $${arc(ab)} = 2 \\cdot ${deg(g)} = ${deg(2 * g)}$. Bisectoarea unghiului $${c}$ taie arcul $${ab}$ în mijlocul $${F}$: $${arc(a + F)} = ${arc(F + b)} = ${deg(g)}$.`,
      `Fie $${diam}$ diametrul prin $${b}$ și $\\{E\\} = ${c}${F} \\cap ${diam}$, cu $${ang(b + 'E' + c)} = 90^\\circ$. ${INSIDE} $${ang(b + 'E' + c)} = (${arc(bc)} + ${arc(b + "'" + F)}) : 2 = 90^\\circ$, deci $${arc(bc)} + ${arc(b + "'" + F)} = 180^\\circ$.`,
      `Arcul $${b}${b}'$ are $180^\\circ$, iar $${arc(F + b)} = ${deg(g)}$: $${arc(b + "'" + F)} = 360^\\circ - 180^\\circ - ${deg(g)} = ${deg(180 - g)}$. Atunci $${arc(bc)} = 180^\\circ - ${deg(180 - g)} = ${deg(g)}$.`,
      `$${arc(ac)} = 360^\\circ - ${deg(2 * g)} - ${deg(g)} = ${deg(360 - 3 * g)}$.`,
      `${INSCRIBED} $${ang(a)} = ${arc(bc)} : 2 = ${deg(aw)}$ și $${ang(b)} = ${arc(ac)} : 2 = ${deg(bw)}$ (verificare: $${deg(aw)} + ${deg(bw)} + ${deg(g)} = 180^\\circ$).`,
    ),
    verify: () => {
      const u = unit(p[c], p[a]), v = unit(p[c], p[b])
      const bis: Pt = [u[0] + v[0], u[1] + v[1]]
      return close(angOf(p, a + c + b), g) && close(bis[0] * p[b][0] + bis[1] * p[b][1], 0) && close(ccw(p, b, c), g) && close(ccw(p, c, a), 360 - 3 * g)
        && close(ccw(p, a, b), 2 * g) && close(angOf(p, b + a + c), aw) && close(angOf(p, a + b + c), bw)
    },
    noFig: true,
  }
}

const TRI: number[][] = []
for (let r1 = 1; r1 <= 9; r1++) for (let r2 = 1; r2 <= 9; r2++) for (let r3 = 1; r3 <= 9; r3++) {
  const S = r1 + r2 + r3
  if (180 % S === 0 && gcd(gcd(r1, r2), r3) === 1 && !(r1 === r2 && r2 === r3)) TRI.push([r1, r2, r3])
}
/** arcs of 4 ratios r (S | 180, gcd 1, not all equal) */
const QUAD_ARCS: number[][] = []
/** angles of an inscribed quadrilateral by ratios: r1 + r3 = r2 + r4, S | 360 */
const QUAD_ANGLES: number[][] = []
for (let r1 = 1; r1 <= 9; r1++) for (let r2 = 1; r2 <= 9; r2++) for (let r3 = 1; r3 <= 9; r3++) for (let r4 = 1; r4 <= 9; r4++) {
  const S = r1 + r2 + r3 + r4, g = gcd(gcd(r1, r2), gcd(r3, r4))
  if (g !== 1 || (r1 === r2 && r2 === r3 && r3 === r4)) continue
  if (180 % S === 0) QUAD_ARCS.push([r1, r2, r3, r4])
  if (r1 + r3 === r2 + r4 && 360 % S === 0) {
    const [A, B, C] = [r1, r2, r3].map((r) => (r * 360) / S)
    const lo = Math.max(0, 2 * B - 2 * A), hi = Math.min(2 * B, 2 * C)
    if (hi - lo > 1e-9) QUAD_ANGLES.push([r1, r2, r3, r4])
  }
}

/** p. 142, ex. 13 and 15: the ratios of the angles or of the arcs of an inscribed triangle */
export function ratioTriangle(rng: Rng): Made {
  const [r1, r2, r3] = pick(rng, TRI)
  const S = r1 + r2 + r3
  const byAngles = rng() < 0.5
  const t = (byAngles ? 180 : 360) / S
  const mm = [r1, r2, r3].map((r) => r * t)
  const sol = (names: string[]) => [
    `Din relații: $${names[0]} : ${names[1]} = ${r1 / gcd(r1, r2)} : ${r2 / gcd(r1, r2)}$ și $${names[1]} : ${names[2]} = ${r2 / gcd(r2, r3)} : ${r3 / gcd(r2, r3)}$; aducem la același termen din mijloc: $${names[0]} : ${names[1]} : ${names[2]} = ${ratioText([r1, r2, r3])}$.`,
    `Notăm $${names[0]} = ${r1}x$, $${names[1]} = ${r2}x$, $${names[2]} = ${r3}x$.`,
  ]
  if (byAngles) {
    const p = circ(1, { A: 200, B: 200 + 2 * mm[2], C: 200 + 2 * mm[2] + 2 * mm[0] })
    return {
      text: `În cercul $\\mathcal{C}(O, R)$ este înscris triunghiul $ABC$ astfel încât $${rel(ang('A'), ang('B'), r1, r2)}$ și $${rel(ang('B'), ang('C'), r2, r3)}$. Calculați măsurile arcelor $AB$, $BC$ și $AC$ (care nu conțin al treilea vârf).`,
      solution: lines(
        ...sol([ang('A'), ang('B'), ang('C')]),
        `Suma unghiurilor triunghiului: $${S}x = 180^\\circ$, deci $x = ${deg(t)}$ și $${ang('A')} = ${deg(mm[0])}$, $${ang('B')} = ${deg(mm[1])}$, $${ang('C')} = ${deg(mm[2])}$.`,
        `${INSCRIBED} Arcul cuprins între laturile unui unghi înscris are dublul măsurii lui: $${arc('BC')} = 2 \\cdot ${deg(mm[0])} = ${deg(2 * mm[0])}$, $${arc('AC')} = 2 \\cdot ${deg(mm[1])} = ${deg(2 * mm[1])}$, $${arc('AB')} = 2 \\cdot ${deg(mm[2])} = ${deg(2 * mm[2])}$.`,
      ),
      verify: () => close(angOf(p, 'BAC'), mm[0]) && close(angOf(p, 'ABC'), mm[1]) && close(angOf(p, 'ACB'), mm[2]) && close(mm[0] * S, 180 * r1)
        && close(mm[0] * r2, mm[1] * r1) && close(mm[1] * r3, mm[2] * r2),
      fig: cfig(p, 1, { s: 'A-B-C-A', l: { O: '' }, dot: '' }),
    }
  }
  const p = circ(1, { A: 200, B: 200 + mm[0], C: 200 + mm[0] + mm[1] })
  return {
    text: `Triunghiul $ABC$ este înscris în cercul de centru $O$ și rază $R$ astfel încât $${rel(arc('AB'), arc('BC'), r1, r2)}$ și $${rel(arc('BC'), arc('AC'), r2, r3)}$. Calculați măsurile unghiurilor triunghiului $ABC$ (arcele $AB$, $BC$, $AC$ nu conțin al treilea vârf).`,
    solution: lines(
      ...sol([arc('AB'), arc('BC'), arc('AC')]),
      `Cele trei arce alcătuiesc cercul: $${S}x = 360^\\circ$, deci $x = ${deg(t)}$ și $${arc('AB')} = ${deg(mm[0])}$, $${arc('BC')} = ${deg(mm[1])}$, $${arc('AC')} = ${deg(mm[2])}$.`,
      `${INSCRIBED} $${ang('C')} = ${arc('AB')} : 2 = ${deg(mm[0] / 2)}$, $${ang('A')} = ${arc('BC')} : 2 = ${deg(mm[1] / 2)}$, $${ang('B')} = ${arc('AC')} : 2 = ${deg(mm[2] / 2)}$.`,
    ),
    verify: () => close(ccw(p, 'A', 'B'), mm[0]) && close(ccw(p, 'B', 'C'), mm[1]) && close(ccw(p, 'C', 'A'), mm[2]) && close(angOf(p, 'ACB'), mm[0] / 2)
      && close(angOf(p, 'BAC'), mm[1] / 2) && close(angOf(p, 'ABC'), mm[2] / 2) && close(mm[0] * r2, mm[1] * r1) && close(mm[1] * r3, mm[2] * r2),
    fig: cfig(p, 1, { s: 'A-B-C-A', l: { O: '' }, dot: '' }),
  }
}

/** p. 142, ex. 14 and 16: the ratios of the angles or of the arcs of an inscribed quadrilateral */
export function ratioQuad(rng: Rng): Made {
  if (rng() < 0.5) {
    const rs = pick(rng, QUAD_ANGLES)
    const S = rs[0] + rs[1] + rs[2] + rs[3], t = 360 / S
    const [A, B, C, D] = rs.map((r) => r * t)
    const lo = Math.max(0, 2 * B - 2 * A), hi = Math.min(2 * B, 2 * C), x = (lo + hi) / 2
    const AB = 2 * C - x, BC = x + 2 * A - 2 * B, CD = 2 * B - x
    const p = circ(1, { A: 200, B: 200 + AB, C: 200 + AB + BC, D: 200 + AB + BC + CD })
    const names = [ang('DAB'), ang('ABC'), ang('BCD'), ang('CDA')]
    return {
      text: `Patrulaterul $ABCD$ este înscris în cercul $\\mathcal{C}(O, R)$, iar $${rel(names[0], names[1], rs[0], rs[1])}$, $${rel(names[1], names[2], rs[1], rs[2])}$ și $${rel(names[2], names[3], rs[2], rs[3])}$. Calculați măsurile unghiurilor patrulaterului $ABCD$.`,
      solution: lines(
        `Din relații: $${names[0]} : ${names[1]} : ${names[2]} : ${names[3]} = ${ratioText(rs)}$. Notăm $${names[0]} = ${rs[0]}x$, $${names[1]} = ${rs[1]}x$, $${names[2]} = ${rs[2]}x$, $${names[3]} = ${rs[3]}x$.`,
        `Suma unghiurilor patrulaterului este $360^\\circ$: $${S}x = 360^\\circ$, deci $x = ${deg(t)}$.`,
        `$${names[0]} = ${deg(A)}$, $${names[1]} = ${deg(B)}$, $${names[2]} = ${deg(C)}$, $${names[3]} = ${deg(D)}$. Verificare: unghiurile opuse ale patrulaterului înscris sunt suplementare, $${deg(A)} + ${deg(C)} = ${deg(B)} + ${deg(D)} = 180^\\circ$.`,
      ),
      verify: () => close(angOf(p, 'DAB'), A) && close(angOf(p, 'ABC'), B) && close(angOf(p, 'BCD'), C) && close(angOf(p, 'CDA'), D) && close(A + C, 180) && close(B + D, 180)
        && AB > 0 && BC > 0 && CD > 0,
      fig: cfig(p, 1, { s: 'A-B-C-D-A', l: { O: '' }, dot: '' }),
    }
  }
  const rs = pick(rng, QUAD_ARCS)
  const S = rs[0] + rs[1] + rs[2] + rs[3], t = 360 / S
  const [AB, BC, CD, DA] = rs.map((r) => r * t)
  const p = circ(1, { A: 200, B: 200 + AB, C: 200 + AB + BC, D: 200 + AB + BC + CD })
  const A = (BC + CD) / 2, B = (CD + DA) / 2, C = (DA + AB) / 2, D = (AB + BC) / 2
  const nm = [arc('AB'), arc('BC'), arc('CD'), arc('AD')]
  return {
    text: `Pe cercul $\\mathcal{C}(O, R)$ se iau punctele $A$, $B$, $C$, $D$ (în această ordine), în sensul de mișcare al acelor de ceasornic, astfel încât $${rel(nm[0], nm[1], rs[0], rs[1])}$, $${rel(nm[1], nm[2], rs[1], rs[2])}$ și $${rel(nm[2], nm[3], rs[2], rs[3])}$. Calculați: a) măsurile arcelor $AB$, $BC$, $CD$, $AD$; b) măsurile unghiurilor patrulaterului $ABCD$.`,
    solution: lines(
      `a) Din relații: $${nm[0]} : ${nm[1]} : ${nm[2]} : ${nm[3]} = ${ratioText(rs)}$. Notăm $${nm[0]} = ${rs[0]}x$, $${nm[1]} = ${rs[1]}x$, $${nm[2]} = ${rs[2]}x$, $${nm[3]} = ${rs[3]}x$.`,
      `Cele patru arce alcătuiesc cercul: $${S}x = 360^\\circ$, deci $x = ${deg(t)}$ și $${nm[0]} = ${deg(AB)}$, $${nm[1]} = ${deg(BC)}$, $${nm[2]} = ${deg(CD)}$, $${nm[3]} = ${deg(DA)}$.`,
      `b) ${INSCRIBED} $${ang('DAB')} = (${arc('BC')} + ${arc('CD')}) : 2 = ${deg(A)}$, $${ang('ABC')} = (${arc('CD')} + ${arc('AD')}) : 2 = ${deg(B)}$, $${ang('BCD')} = (${arc('AD')} + ${arc('AB')}) : 2 = ${deg(C)}$, $${ang('CDA')} = (${arc('AB')} + ${arc('BC')}) : 2 = ${deg(D)}$.`,
    ),
    verify: () => close(ccw(p, 'D', 'A'), DA) && close(angOf(p, 'DAB'), A) && close(angOf(p, 'ABC'), B) && close(angOf(p, 'BCD'), C) && close(angOf(p, 'CDA'), D)
      && close(AB * rs[1], BC * rs[0]) && close(BC * rs[2], CD * rs[1]) && close(CD * rs[3], DA * rs[2]),
    fig: cfig(p, 1, { s: 'A-B-C-D-A', l: { O: '' }, dot: '' }),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 139, ex. 22: the midpoints of the four arcs, the angle FPG is always 90° */
export function midpointsAngle(rng: Rng): Made {
  let a = 0, b = 0, c = 0, d = 0
  do { a = 2 * int(rng, 20, 70); b = 2 * int(rng, 20, 70); c = 2 * int(rng, 20, 70); d = 360 - a - b - c } while (d < 40 || d > 140 || d % 2 !== 0)
  const p = circ(1, { A: 90, B: 90 + a, C: 90 + a + b, D: 90 + a + b + c, E: 90 + a / 2, F: 90 + a + b / 2, G: 90 + a + b + c / 2, H: 90 + a + b + c + d / 2 })
  p.P = meet(p.E, p.G, p.F, p.H)
  return {
    text: `Pe un cerc $\\mathcal{C}(O, R)$ se iau punctele $A$, $B$, $C$, $D$, în această ordine, astfel încât $${arc('AB')} = ${deg(a)}$, $${arc('BC')} = ${deg(b)}$ și $${arc('CD')} = ${deg(c)}$. Fie $E$, $F$, $G$, $H$ mijloacele arcelor $AB$, $BC$, $CD$ și, respectiv, $DA$. Știind că $EG \\cap FH = \\{P\\}$, calculați măsura unghiului $FPG$.`,
    solution: lines(
      `$${arc('DA')} = 360^\\circ - ${deg(a)} - ${deg(b)} - ${deg(c)} = ${deg(d)}$.`,
      `Mijlocul unui arc îl împarte în două arce congruente: $${arc('FG')} = ${arc('FC')} + ${arc('CG')} = ${deg(b / 2)} + ${deg(c / 2)} = ${deg((b + c) / 2)}$ și $${arc('HE')} = ${arc('HA')} + ${arc('AE')} = ${deg(d / 2)} + ${deg(a / 2)} = ${deg((d + a) / 2)}$.`,
      `${INSIDE} $${ang('FPG')}$ cuprinde arcul $FG$, iar prelungirile laturilor lui cuprind arcul $HE$: $${ang('FPG')} = (${deg((b + c) / 2)} + ${deg((d + a) / 2)}) : 2 = ${deg(180)} : 2 = 90^\\circ$.`,
    ),
    verify: () => close(angOf(p, 'FPG'), 90) && close((b + c) / 2 + (d + a) / 2, 180) && between(p.P, p.E, p.G) && between(p.P, p.F, p.H) && close(ccw(p, 'F', 'G'), (b + c) / 2),
    fig: cfig(p, 1, { s: 'A-B-C-D-A E-G F-H', l: { O: '' }, dot: 'P' }),
  }
}

/** p. 140, ex. 32 with numbers: the parallel from A to OB makes the rhombus AMBO */
export function rhombusParallel(rng: Rng): Made {
  const R = int(rng, 2, 40)
  const p = circ(R, { B: 0, A: 120 })
  const M = second([p.A[0] / R, p.A[1] / R], [1, 0]).map((x) => x * R) as Pt
  p.M = M
  const quad = [p.A, p.M, p.B, p.O]
  const S = R % 2 ? `\\frac{${R * R}\\sqrt{3}}{2}` : kr((R * R) / 2, 3)
  return {
    text: `Pe cercul $\\mathcal{C}(O, R)$, $R = ${R}$ cm, se iau punctele distincte $A$ și $B$ astfel încât $${arc('AB')} = 120^\\circ$. Paralela prin $A$ la $OB$ intersectează cercul a doua oară în punctul $M$. Aflați măsura arcului $AM$, natura patrulaterului $AMBO$, perimetrul și aria lui.`,
    solution: lines(
      `$AM \\parallel OB$, iar $AO$ este secantă; $${ang('MAO')}$ și $${ang('AOB')}$ sunt unghiuri interioare de aceeași parte a secantei, deci $${ang('MAO')} = 180^\\circ - ${ang('AOB')} = 180^\\circ - 120^\\circ = 60^\\circ$.`,
      `$OA = OM$ (raze) și $${ang('MAO')} = 60^\\circ$: triunghiul $AOM$ este echilateral, deci $AM = ${R}$ cm, $${ang('AOM')} = 60^\\circ$ și $${arc('AM')} = 60^\\circ$.`,
      `$AM \\parallel OB$ și $AM = OB = ${R}$ cm, deci $AMBO$ este paralelogram; $OA = OB$, deci toate laturile au $${R}$ cm: $AMBO$ este romb. $P_{AMBO} = 4 \\cdot ${R} = ${4 * R}$ cm.`,
      `Înălțimea rombului este distanța dintre dreptele $AM$ și $OB$, adică înălțimea triunghiului echilateral $AOM$: $${R}\\sqrt{3} : 2$. $\\mathcal{A}_{AMBO} = ${R} \\cdot \\frac{${R}\\sqrt{3}}{2} = ${S}${cm2}$.`,
    ),
    verify: () => close(p.M[1], p.A[1]) && close(angAt(p.A, p.O, p.M), 60) && close(ccw(p, 'M', 'A'), 60) && quad.every((q, i) => close(dist(q, quad[(i + 1) % 4]), R))
      && close(perimeter(quad), 4 * R) && close(shoelace(quad), (R * R * Math.sqrt(3)) / 2) && close(dist(p.O, p.M), R),
    fig: cfig(p, R, { s: 'A-B O-A O-B A-M' }),
  }
}

/** p. 142, ex. 20 with numbers: the tangent at M, N and P symmetric about M, ∡NOP = 120° */
export function tangentSymmetric(rng: Rng): Made {
  const R = int(rng, 2, 40)
  const s3 = R * Math.sqrt(3)
  const p: Pts = { O: [0, 0], M: [0, R], N: [-s3, R], P: [s3, R] }
  const hit = (V: Pt): Pt => {
    const u = unit([0, 0], V)
    return [u[0] * R, u[1] * R]
  }
  p.A = hit(p.N); p.B = hit(p.P)
  const quad = [p.A, p.O, p.B, p.M]
  const S = R % 2 ? `\\frac{${R * R}\\sqrt{3}}{2}` : kr((R * R) / 2, 3)
  return {
    text: `Pe tangenta în punctul $M$ la cercul $\\mathcal{C}(O, R)$, $R = ${R}$ cm, se consideră punctele $N$ și $P$ simetrice față de punctul $M$. Segmentele $ON$ și $OP$ intersectează cercul în punctele $A$ și, respectiv, $B$. Știind că $${ang('NOP')} = 120^\\circ$, calculați lungimile segmentelor $NP$ și $AB$, perimetrul și aria patrulaterului $AOBM$ și arătați că $AB \\parallel NP$.`,
    solution: lines(
      `$OM \\perp NP$ (tangenta este perpendiculară pe rază), iar $OM$ este mediană în triunghiul isoscel $NOP$, deci și bisectoare: $${ang('NOM')} = 120^\\circ : 2 = 60^\\circ$, $${ang('ONM')} = 30^\\circ$.`,
      `În triunghiul $NMO$, dreptunghic în $M$, cateta $OM = ${R}$ cm se opune unghiului de $30^\\circ$, deci $ON = 2 \\cdot ${R} = ${2 * R}$ cm și (Pitagora) $NM^2 = ${4 * R * R} - ${R * R} = ${3 * R * R}$, $NM = ${kr(R, 3)}$ cm. $NP = 2 \\cdot NM = ${kr(2 * R, 3)}$ cm.`,
      `$OA = ${R}$ cm $= ON : 2$, deci $A$ este mijlocul lui $ON$; la fel $B$ este mijlocul lui $OP$. $AB$ este linie mijlocie în triunghiul $NOP$: $AB \\parallel NP$ și $AB = NP : 2 = ${kr(R, 3)}$ cm.`,
      `$AM$ este mediana corespunzătoare ipotenuzei $ON$ în triunghiul $NMO$: $AM = ON : 2 = ${R}$ cm; la fel $BM = ${R}$ cm. Patrulaterul $AOBM$ are toate laturile de $${R}$ cm: este romb, $P_{AOBM} = ${4 * R}$ cm.`,
      `Diagonalele rombului sunt $OM = ${R}$ cm și $AB = ${kr(R, 3)}$ cm: $\\mathcal{A}_{AOBM} = \\frac{${R} \\cdot ${kr(R, 3)}}{2} = ${S}${cm2}$.`,
    ),
    verify: () => close(angAt(p.N, p.O, p.P), 120) && close(dist(p.N, p.P), 2 * s3) && close(dist(p.A, p.B), s3) && close(dist(p.A, p.O), R) && close(dist(p.B, p.O), R)
      && close(p.A[1], p.B[1]) && quad.every((q, i) => close(dist(q, quad[(i + 1) % 4]), R)) && close(perimeter(quad), 4 * R) && close(shoelace(quad), (R * R * Math.sqrt(3)) / 2),
    fig: cfig(p, R, { s: 'N-P O-N O-P A-B A-M B-M', ra: ['OMN'], l: { M: 'n' } }, 200),
  }
}

/** p. 139, ex. 23–25 with numbers: a tangent and a secant from an exterior point */
export function tangentSecant(rng: Rng): Made {
  let n = 0, c = 0, f = 0
  do { n = 2 * int(rng, 15, 40); c = 2 * int(rng, 15, 60); f = 360 - n - c } while (f - n < 40 || f > 300)
  const pa = (f - n) / 2
  const p = circ(1, { T: 0, A: n, B: n + c })
  p.P = meet(p.A, p.B, p.T, [1, 1])
  return {
    text: `Din punctul $P$, exterior cercului $\\mathcal{C}(O, R)$, se duc tangenta $PT$ ($T$ pe cerc) și o secantă care taie cercul în punctele $A$ și $B$, cu $A$ între $P$ și $B$. Arcul $TA$ (care nu conține $B$) are $${deg(n)}$, iar arcul $AB$ (care nu conține $T$) are $${deg(c)}$. Calculați măsurile unghiurilor $TPB$, $ATP$ și $TBA$.`,
    solution: lines(
      `Cercul are $360^\\circ$, deci arcul $TB$ care nu conține $A$ are $360^\\circ - ${deg(n)} - ${deg(c)} = ${deg(f)}$.`,
      `${OUTSIDE} $${ang('TPB')} = (${arc('TB')} - ${arc('TA')}) : 2 = (${deg(f)} - ${deg(n)}) : 2 = ${deg(pa)}$.`,
      `Unghiul dintre tangentă și coardă are măsura egală cu jumătate din arcul cuprins între laturile lui: $${ang('ATP')} = ${arc('TA')} : 2 = ${deg(n / 2)}$.`,
      `${INSCRIBED} $${ang('TBA')} = ${arc('TA')} : 2 = ${deg(n / 2)}$. Verificare în triunghiul $TPB$: $${ang('BTP')} = (${arc('TA')} + ${arc('AB')}) : 2 = ${deg((n + c) / 2)}$ și $${deg(pa)} + ${deg(n / 2)} + ${deg((n + c) / 2)} = 180^\\circ$.`,
    ),
    verify: () => close(angOf(p, 'OTP'), 90) && between(p.A, p.P, p.B) && close(angOf(p, 'TPB'), pa) && close(angOf(p, 'ATP'), n / 2) && close(angOf(p, 'TBA'), n / 2)
      && close(angOf(p, 'BTP'), (n + c) / 2) && close(ccw(p, 'T', 'A'), n) && close(ccw(p, 'A', 'B'), c),
    fig: cfig(p, 1, { s: 'T-P P-A-B O-T', l: { O: 'w' }, ra: ['OTP'] }, 200),
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-p-inscribed', label: 'Cercul: arce, unghiuri și patrulatere înscrise (Mate 2000+)', topic: 'Geometrie', joins: 'vii-inscribed-angle',
    forms: {
      1: [chordAngle, isoscelesAOB, percentArc, bisectorArcs, altitudeArcs, inscribedFromAngle, perpChordArcs],
      2: [quadArcs, quadChordBD, secantsOutside, centralFromAngles, rhombusDistance, squareChords, diameterBisector, ratioTriangle, ratioQuad],
      3: [midpointsAngle, rhombusParallel],
    },
  },
  {
    id: 'vii-m2000-p-tangents', label: 'Cercul: tangente și unghiuri cu vârful în exterior (Mate 2000+)', topic: 'Geometrie', joins: 'vii-tangents',
    forms: {
      1: [],
      2: [],
      3: [tangentSecant, tangentSymmetric],
    },
  },
]
