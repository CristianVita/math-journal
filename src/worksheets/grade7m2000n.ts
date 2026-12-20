// Grade VII geometry after the workbook "Mate 2000+ Consolidare" (Paralela 45), part I, chapter "Patrulatere" (photographed
// by the user): lesson 8 "Trapezul" (pp. 117-119, ex. 1-30) and lesson 9 "Linia mijlocie în trapez" (pp. 119-122, ex.
// 1-20 and the self-evaluation test). No new kind: the forms join `vii-trapezoid` (lesson 8) and `vii-trapezoid-midline`
// (lesson 9) of the "cu puișorul" workbook through `joins`. Levels by the stars of the book: * Înțelegere = 1, **
// Aplicare = 2, *** Aprofundare and **** Supermate = 3, the test without stars = 3. Every form names its page and exercise.
// Left out, lesson 8: ex. 2 and 5 (the same as `isoscelesAngles` and `isoscelesSixty` of grade7puisor17.ts), ex. 13 (the
// same as `bisectorDiagonal` there), ex. 15, 16, 17, 20, 27, 28, 29, 30 and the test's III.1, III.2 (proofs of a shape
// or of an inequality, or "arătați că ... este trapez" with no number to ask); ex. 11, 12 and 18 became one form
// with numbers (`halfHexagon`), ex. 14 and 19 numbers on the lengths of the proved figure. Lesson 9: ex. 10 a) (a
// proof), ex. 18, 19, 20 (proofs; 20 is the theory of `diagonalSegments` in grade7puisor23.ts) and the test's
// II.1, III.1, III.2 (the same as earlier forms or proofs). Ex. 16 and 14 are one form (`isoscelesMidline`).
// Ex. 13 p. 120 reads "AC ⊥ BC" in the photo (the line is slightly cut): taken as such, the answer is then fixed.
// Book errors: none found; compared with the book's answers (pp. 188-190, 19 Dec): ex. 1, 3, 4, 6-10, 12-14, 16, 18, 21-25 of
// lesson 8 and ex. 1-5, 7, 9-17 of lesson 9 agree with the forms. `bisectorsMidline` needs DC > AD + BC (A'B' a real length).
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { int, pick, type Rng } from './tex'
import { lines } from './grade7puisor5'
import { meet, mid, plane, type Fig, type Pt } from '../models/figure'

type Pts = Record<string, Pt>
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
const same = (a: number, b: number) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a), Math.abs(b))
/** 7{,}5 (always inside $…$) */
const n = (x: number) => String(Math.round(x * 1e4) / 1e4).replace('.', '{,}')
const ang = (s: string) => `\\angle ${s}`
const deg = (x: number) => `${n(x)}^\\circ`
const T = (s: string) => `\\triangle ${s}`
const rad = (d: number) => (d * Math.PI) / 180
const cot = (d: number) => Math.cos(rad(d)) / Math.sin(rad(d))
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
/** k√3 */
const r3 = (k: number) => (k === 1 ? '\\sqrt{3}' : `${n(k)}\\sqrt{3}`)
const S3 = Math.sqrt(3)
/** the angle at the middle letter of "ABC", in degrees */
const at = (p: Pts, nm: string) => {
  const [u, w, v] = [p[nm[0]], p[nm[1]], p[nm[2]]]
  const t = Math.atan2(u[1] - w[1], u[0] - w[0]) - Math.atan2(v[1] - w[1], v[0] - w[0])
  const d = Math.abs((t * 180) / Math.PI) % 360
  return d > 180 ? 360 - d : d
}
const cross = (a: Pt, b: Pt, c: Pt, d: Pt) => (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0])
const parallel = (a: Pt, b: Pt, c: Pt, d: Pt) => Math.abs(cross(a, b, c, d)) < 1e-7 * dist(a, b) * dist(c, d)
const unit = (a: Pt, b: Pt): Pt => { const d = dist(a, b); return [(b[0] - a[0]) / d, (b[1] - a[1]) / d] }
/** a point on the bisector of the angle at v, between the rays to a and b */
const bis = (v: Pt, a: Pt, b: Pt): Pt => { const [x, y] = unit(v, a), [z, t] = unit(v, b); return [v[0] + x + z, v[1] + y + t] }
/** a plane figure at most about 130 px high and 210 px wide */
function draw(p: Pts, more: Omit<Fig, 'w' | 'h' | 'p'> = {}): Fig {
  const xs = Object.values(p).map((q) => q[0]), ys = Object.values(p).map((q) => q[1])
  const aspect = (Math.max(...ys) - Math.min(...ys) || 1) / (Math.max(...xs) - Math.min(...xs) || 1)
  return plane(p, Math.round(clamp(20 + 125 / aspect, 110, 210)), more)
}
/** the trapezoid ABCD, AB ∥ CD, AB below, of any two bases */
const trapAB = (ab: number, dc: number): Pts => {
  const h = 0.5 * Math.max(ab, dc), left = 0.3 * (ab - dc)
  return { A: [0, 0], B: [ab, 0], C: [left + dc, h], D: [left, h] }
}
/** the right trapezoid with AC ⊥ BC and ∠B = 60°: D at the origin, DC = 3k, AB = 4k, AD below */
const rt = (k: number): Pts => ({ D: [0, 0], C: [3 * k, 0], A: [0, -S3 * k], B: [4 * k, -S3 * k] })
const SIDE = (x: string, y: string, s: string) => `$${ang(x)}$ și $${ang(y)}$ sunt unghiuri interne de aceeași parte a secantei $${s}$, deci suplementare`

// ───────────────────────────── lesson 8, level 1 ─────────────────────────────

/** p. 117, ex. 1: BC ≡ CD and the diagonal BD */
export function bcEqualsCd(rng: Rng): Made {
  const a = int(rng, 50, 85), x = int(rng, 15, 40)
  const L = 2 * Math.cos(rad(x))
  const B: Pt = [L * Math.cos(rad(x)), -L * Math.sin(rad(x))]
  const t = (L * Math.sin(rad(x))) / Math.sin(rad(a))
  const p: Pts = { D: [0, 0], C: [1, 0], B, A: [-t * Math.cos(rad(a)), B[1]] }
  return {
    text: `În trapezul $ABCD$, $AB \\parallel CD$, $AB > CD$, $BC \\equiv CD$, se dau $${ang('DAB')} = ${deg(a)}$ și $${ang('BDC')} = ${deg(x)}$. Calculați măsurile unghiurilor $BCD$, $CBD$ și $ADB$.`,
    solution: lines(
      `Triunghiul $BCD$ este isoscel ($CB = CD$), deci $${ang('CBD')} = ${ang('CDB')} = ${deg(x)}$ și $${ang('BCD')} = 180^\\circ - 2 \\cdot ${deg(x)} = ${deg(180 - 2 * x)}$.`,
      `${SIDE('DAB', 'ADC', 'AD')}: $${ang('ADC')} = 180^\\circ - ${deg(a)} = ${deg(180 - a)}$.`,
      `$${ang('ADB')} = ${ang('ADC')} - ${ang('BDC')} = ${deg(180 - a)} - ${deg(x)} = ${deg(180 - a - x)}$.`,
    ),
    verify: () => parallel(p.A, p.B, p.D, p.C) && dist(p.A, p.B) > dist(p.C, p.D) && same(dist(p.B, p.C), dist(p.C, p.D))
      && same(at(p, 'DAB'), a) && same(at(p, 'BDC'), x) && same(at(p, 'BCD'), 180 - 2 * x) && same(at(p, 'CBD'), x) && same(at(p, 'ADB'), 180 - a - x),
    fig: draw(p, { s: 'A-B-C-D-A D-B', ang: ['DAB', 'BDC'] }),
  }
}

/** p. 117, ex. 3: a right trapezoid with BC ≡ CD */
export function rightBcCd(rng: Rng): Made {
  const b = 2 * int(rng, 15, 35)
  const c = 1
  const p: Pts = { D: [0, 0], C: [c, 0], B: [c + c * Math.cos(rad(b)), -c * Math.sin(rad(b))], A: [0, -c * Math.sin(rad(b))] }
  return {
    text: `În trapezul dreptunghic $ABCD$, $AB \\parallel CD$, $${ang('A')} = ${ang('D')} = 90^\\circ$, $${ang('B')} = ${deg(b)}$ și $BC \\equiv CD$. Calculați măsurile unghiurilor $BCD$, $BDA$ și $ABD$.`,
    solution: lines(
      `${SIDE('B', 'BCD', 'BC')}: $${ang('BCD')} = 180^\\circ - ${deg(b)} = ${deg(180 - b)}$.`,
      `Triunghiul $BCD$ este isoscel ($CB = CD$): $${ang('CBD')} = ${ang('CDB')} = (180^\\circ - ${deg(180 - b)}) : 2 = ${deg(b / 2)}$.`,
      `$${ang('ABD')} = ${ang('ABC')} - ${ang('CBD')} = ${deg(b)} - ${deg(b / 2)} = ${deg(b / 2)}$ și, în triunghiul $ABD$ dreptunghic în $A$, $${ang('BDA')} = 90^\\circ - ${deg(b / 2)} = ${deg(90 - b / 2)}$.`,
    ),
    verify: () => parallel(p.A, p.B, p.D, p.C) && same(dist(p.B, p.C), dist(p.C, p.D)) && same(at(p, 'DAB'), 90) && same(at(p, 'ADC'), 90)
      && same(at(p, 'ABC'), b) && same(at(p, 'BCD'), 180 - b) && same(at(p, 'ABD'), b / 2) && same(at(p, 'BDA'), 90 - b / 2),
    fig: draw(p, { s: 'A-B-C-D-A D-B', ra: ['DAB', 'ADC'] }),
  }
}

/** p. 117, ex. 4: the angles inversely proportional to numbers; which trapezoid is it */
export function inverseAngles(rng: Rng): Made {
  const v = pick(rng, ['right', 'iso', 'any'] as const)
  let A: number, B: number
  if (v === 'right') { A = 90; B = pick(rng, [30, 40, 45, 50, 60, 70, 75, 80, 100, 110, 120, 130, 135, 140]) }
  else if (v === 'iso') { A = pick(rng, [45, 50, 55, 60, 65, 70, 75, 80]); B = A }
  else {
    A = pick(rng, [50, 60, 70, 80, 100, 110, 120, 130]); B = pick(rng, [40, 50, 60, 70, 80, 100, 110, 120, 130, 140])
    while (B === A || A + B === 180) B = pick(rng, [40, 50, 60, 70, 80, 100, 110, 120, 130, 140])
  }
  const ang4 = v === 'right' ? [90, B, 180 - B, 90] : [A, B, 180 - B, 180 - A]
  const g = ang4.reduce((x, y) => { let a = x, b = y; while (b) [a, b] = [b, a % b]; return a })
  const k = ang4.map((x) => x / g)
  const total = k.reduce((x, y) => x + y, 0)
  const unitFrac = (m: number) => (m === 1 ? '1' : `\\frac{1}{${m}}`)
  const kind = v === 'right' ? 'dreptunghic ($\\angle A = \\angle D = 90^\\circ$)' : v === 'iso' ? 'isoscel ($\\angle A = \\angle B$ și $\\angle C = \\angle D$)' : 'oarecare (nici dreptunghic, nici isoscel)'
  return {
    text: `Un trapez $ABCD$, $AB \\parallel CD$, are măsurile unghiurilor $A$, $B$, $C$, $D$ invers proporționale cu numerele $${ang4.map((_, i) => unitFrac(k[i])).join('$; $')}$. a) Determinați măsurile unghiurilor trapezului; b) stabiliți ce fel de trapez este $ABCD$.`,
    solution: lines(
      `Unghiurile sunt invers proporționale cu $${k.map(unitFrac).join('; ')}$, deci direct proporționale cu $${k.join('; ')}$: $\\frac{${ang('A')}}{${k[0]}} = \\frac{${ang('B')}}{${k[1]}} = \\frac{${ang('C')}}{${k[2]}} = \\frac{${ang('D')}}{${k[3]}} = m$.`,
      `Suma unghiurilor unui patrulater este $360^\\circ$: $m \\cdot (${k.join(' + ')}) = 360^\\circ$, deci $m = 360^\\circ : ${total} = ${deg(g)}$.`,
      `$${ang('A')} = ${k[0]} \\cdot ${deg(g)} = ${deg(ang4[0])}$, $${ang('B')} = ${deg(ang4[1])}$, $${ang('C')} = ${deg(ang4[2])}$, $${ang('D')} = ${deg(ang4[3])}$.`,
      `b) $${ang('A')} + ${ang('D')} = 180^\\circ$ și $${ang('B')} + ${ang('C')} = 180^\\circ$, cum trebuie la un trapez cu $AB \\parallel CD$. Trapezul este ${kind}.`,
    ),
    verify: () => same(ang4.reduce((x, y) => x + y, 0), 360) && same(ang4[0] + ang4[3], 180) && same(ang4[1] + ang4[2], 180)
      && ang4.every((x, i) => same(x * (1 / k[i]), g * k[i] * (1 / k[i]))) && same(g * total, 360)
      && (v === 'right' ? ang4[0] === 90 && ang4[3] === 90 : v === 'iso' ? ang4[0] === ang4[1] && ang4[2] === ang4[3] : ang4[0] !== ang4[1] && ang4[0] !== 90 && ang4[1] !== 90 && ang4[0] !== 180 - ang4[1]),
    noFig: true,
  }
}

/** p. 117, ex. 6: the isosceles trapezoid with the height CM: the big base */
export function heightFoot(rng: Rng): Made {
  const v = pick(rng, ['45', '60'] as const)
  const d = int(rng, 3, 25), k = int(rng, 2, 15)
  const h = v === '45' ? k : k * S3, mb = k
  const p: Pts = { A: [0, 0], B: [2 * mb + d, 0], C: [mb + d, h], D: [mb, h], M: [mb + d, 0] }
  const ab = d + 2 * mb
  return {
    text: `Fie trapezul isoscel $ABCD$, $AB \\parallel CD$, $AB > CD$, cu $CM \\perp AB$, $M \\in AB$. Știind că $${ang('ABC')} = ${v}^\\circ$, $CD = ${d}$ cm și $CM = ${v === '45' ? k : r3(k)}$ cm, aflați lungimea bazei mari $AB$.`,
    solution: lines(
      v === '45'
        ? `În triunghiul $CMB$, dreptunghic în $M$, $${ang('B')} = 45^\\circ$, deci $${ang('MCB')} = 45^\\circ$ și triunghiul este isoscel: $MB = CM = ${k}$ cm.`
        : `În triunghiul $CMB$, dreptunghic în $M$, $${ang('B')} = 60^\\circ$, deci $${ang('MCB')} = 30^\\circ$ și $MB = \\frac{BC}{2}$. $MB = \\frac{CM}{\\operatorname{tg} 60^\\circ} = ${r3(k)} : \\sqrt{3} = ${k}$ cm.`,
      `Trapezul este isoscel, deci și $AN = MB = ${k}$ cm, unde $N$ este piciorul perpendicularei din $D$ pe $AB$, iar $NM = DC = ${d}$ cm.`,
      `$AB = AN + NM + MB = ${k} + ${d} + ${k} = ${ab}$ cm.`,
    ),
    verify: () => same(dist(p.A, p.B), ab) && same(at(p, 'ABC'), v === '45' ? 45 : 60) && same(dist(p.A, p.D), dist(p.B, p.C)) && same(dist(p.C, p.M), h) && same(dist(p.D, p.C), d),
    fig: draw(p, { s: 'A-B-C-D-A C-M', ra: ['CMB'] }),
  }
}

/** p. 117, ex. 7: the right trapezoid with ∠BCD = 120° */
const RT120: [number, number, number][] = []
for (let k = 1; k <= 12; k++) for (let d = 2; d <= 30; d++) {
  const m = Math.round(Math.sqrt(3 * k * k + d * d))
  if (m * m === 3 * k * k + d * d) RT120.push([k, d, m])
}
export function rightObtuse(rng: Rng): Made {
  const [k, d, m] = pick(rng, RT120)
  const p: Pts = { D: [0, 0], C: [d, 0], A: [0, -S3 * k], B: [d + k, -S3 * k] }
  return {
    text: `Un trapez dreptunghic $ABCD$, cu $AB \\parallel CD$, $AB > CD$, $${ang('A')} = ${ang('D')} = 90^\\circ$ și $${ang('BCD')} = 120^\\circ$, are $BC = ${2 * k}$ cm și $CD = ${d}$ cm. Determinați lungimea bazei mari $AB$ și a diagonalei $AC$.`,
    solution: lines(
      `${SIDE('B', 'BCD', 'BC')}: $${ang('B')} = 180^\\circ - 120^\\circ = 60^\\circ$.`,
      `Ducem $CE \\perp AB$, $E \\in AB$. $AECD$ este dreptunghi, deci $AE = CD = ${d}$ cm și $CE = AD$. În triunghiul $CEB$, $${ang('B')} = 60^\\circ$, deci $${ang('BCE')} = 30^\\circ$ și $BE = \\frac{BC}{2} = ${k}$ cm.`,
      `$AB = AE + EB = ${d} + ${k} = ${d + k}$ cm. $CE^2 = BC^2 - BE^2 = ${4 * k * k} - ${k * k} = ${3 * k * k}$, deci $AD = CE = ${r3(k)}$ cm.`,
      `În triunghiul $ADC$, dreptunghic în $D$: $AC^2 = AD^2 + DC^2 = ${3 * k * k} + ${d * d} = ${m * m}$, deci $AC = ${m}$ cm.`,
    ),
    verify: () => same(at(p, 'BCD'), 120) && same(dist(p.B, p.C), 2 * k) && same(dist(p.A, p.B), d + k) && same(dist(p.A, p.C), m) && parallel(p.A, p.B, p.D, p.C),
    fig: draw(p, { s: 'A-B-C-D-A', ra: ['DAB', 'ADC'], ang: ['BCD'] }),
  }
}

/** p. 117, ex. 8: AC ⊥ BC and ∠B = 60° in a right trapezoid */
export function acPerpBc(rng: Rng): Made {
  const k = int(rng, 2, 20), p = rt(k)
  return {
    text: `Un trapez dreptunghic $ABCD$, cu $AB \\parallel CD$, $AB > CD$, $${ang('A')} = 90^\\circ$, are diagonala $AC$ perpendiculară pe latura $BC$. Dacă $${ang('ABC')} = 60^\\circ$ și $BC = ${2 * k}$ cm, calculați lungimile bazelor trapezului.`,
    solution: lines(
      `În triunghiul $ABC$, dreptunghic în $C$, $${ang('ABC')} = 60^\\circ$, deci $${ang('CAB')} = 30^\\circ$ și $AB = 2 \\cdot BC = ${4 * k}$ cm.`,
      `$AB \\parallel CD$, deci $${ang('ACD')} = ${ang('CAB')} = 30^\\circ$ (alterne interne). $AC^2 = AB^2 - BC^2 = ${16 * k * k} - ${4 * k * k} = ${12 * k * k}$, deci $AC = ${r3(2 * k)}$ cm.`,
      `În triunghiul $ADC$, dreptunghic în $D$, cu $${ang('ACD')} = 30^\\circ$: $AD = \\frac{AC}{2} = ${r3(k)}$ cm și $DC^2 = AC^2 - AD^2 = ${12 * k * k} - ${3 * k * k} = ${9 * k * k}$, deci $DC = ${3 * k}$ cm.`,
    ),
    verify: () => same(at(p, 'ACB'), 90) && same(at(p, 'ABC'), 60) && same(dist(p.B, p.C), 2 * k) && same(dist(p.A, p.B), 4 * k) && same(dist(p.D, p.C), 3 * k) && same(at(p, 'DAB'), 90),
    fig: draw(p, { s: 'A-B-C-D-A A-C', ra: ['DAB', 'ADC', 'ACB'] }),
  }
}

/** p. 117, ex. 9 b): the diagonal BD bisects ∠ABC, ∠ABC = 60° */
export function bdBisector(rng: Rng): Made {
  const t = int(rng, 1, 9)
  const p: Pts = { D: [0, 0], A: [0, -3 * t], B: [3 * t * S3, -3 * t], C: [2 * t * S3, 0] }
  return {
    text: `În trapezul dreptunghic $ABCD$, $AB \\parallel CD$, $AB > CD$, $${ang('A')} = 90^\\circ$, diagonala $BD$ este bisectoarea unghiului $ABC$. Dacă $${ang('ABC')} = 60^\\circ$ și $BD = ${6 * t}$ cm, calculați lungimile segmentelor $AD$, $AB$ și $BC$.`,
    solution: lines(
      `$BD$ este bisectoare, deci $${ang('ABD')} = ${ang('DBC')} = 60^\\circ : 2 = 30^\\circ$. În triunghiul $ABD$, dreptunghic în $A$: $AD = \\frac{BD}{2} = ${3 * t}$ cm (cateta opusă unghiului de $30^\\circ$).`,
      `$AB^2 = BD^2 - AD^2 = ${36 * t * t} - ${9 * t * t} = ${27 * t * t}$, deci $AB = ${r3(3 * t)}$ cm.`,
      `$${ang('BDC')} = ${ang('ABD')} = 30^\\circ$ (alterne interne), deci $${ang('CBD')} = ${ang('CDB')}$ și $BC \\equiv CD$. Ducem înălțimea $CP$ din $C$ pe $BD$: $P$ este mijlocul lui $BD$, $BP = ${3 * t}$ cm și, în triunghiul $BPC$, $${ang('PBC')} = 30^\\circ$: $BC = \\frac{BP}{\\cos 30^\\circ} = ${3 * t} : \\frac{\\sqrt{3}}{2} = ${r3(2 * t)}$ cm.`,
    ),
    verify: () => same(at(p, 'ABC'), 60) && same(at(p, 'ABD'), at(p, 'DBC')) && same(dist(p.B, p.D), 6 * t) && same(dist(p.A, p.D), 3 * t)
      && same(dist(p.A, p.B), 3 * t * S3) && same(dist(p.B, p.C), 2 * t * S3) && same(dist(p.B, p.C), dist(p.C, p.D)) && same(at(p, 'DAB'), 90),
    fig: draw(p, { s: 'A-B-C-D-A D-B', ra: ['DAB'] }),
  }
}

/** p. 117, ex. 10: the isosceles trapezoid with perpendicular diagonals, its height */
export function orthodiagonalHeight(rng: Rng): Made {
  const b = int(rng, 4, 20), a = b + 2 * int(rng, 1, 8), h = (a + b) / 2
  const p: Pts = { A: [0, 0], B: [a, 0], C: [(a - b) / 2 + b, h], D: [(a - b) / 2, h] }
  p.O = meet(p.A, p.C, p.B, p.D)
  return {
    text: `Trapezul isoscel $ABCD$ cu $AB \\parallel CD$, $AD \\equiv BC$ și $AC \\cap BD = \\{O\\}$, $AC \\perp BD$, are $AB = ${a}$ cm și $CD = ${b}$ cm. Calculați înălțimea trapezului.`,
    solution: lines(
      `Trapezul este isoscel, deci diagonalele sunt congruente și $${ang('OAB')} = ${ang('OBA')}$: triunghiul $OAB$ este isoscel și dreptunghic în $O$ ($AC \\perp BD$).`,
      `Înălțimea din $O$ pe $AB$ este mediană, deci are lungimea $\\frac{AB}{2} = ${n(a / 2)}$ cm. La fel, în triunghiul $OCD$ înălțimea din $O$ pe $CD$ are $\\frac{CD}{2} = ${n(b / 2)}$ cm.`,
      `Înălțimea trapezului este suma lor: $h = \\frac{AB + CD}{2} = \\frac{${a} + ${b}}{2} = ${n(h)}$ cm.`,
    ),
    verify: () => same(at(p, 'AOB'), 90) && same(dist(p.A, p.D), dist(p.B, p.C)) && same(p.D[1] - p.A[1], h) && same(dist(p.A, p.B), a) && same(dist(p.D, p.C), b),
    fig: draw(p, { s: 'A-B-C-D-A A-C B-D', ra: ['AOB'] }),
  }
}

// ───────────────────────────── lesson 8, level 2 ─────────────────────────────

/** p. 118, ex. 11, 12 and 18: AD = DC = BC and AC ⊥ BC, or ∠A = 60° and AC ⊥ BC */
export function halfHexagon(rng: Rng): Made {
  const s = int(rng, 2, 40), v = pick(rng, ['perp', 'angle'] as const)
  const p: Pts = { A: [0, 0], B: [2 * s, 0], C: [1.5 * s, (S3 * s) / 2], D: [0.5 * s, (S3 * s) / 2] }
  const geo = () => same(at(p, 'ACB'), 90) && same(dist(p.A, p.D), s) && same(dist(p.D, p.C), s) && same(dist(p.B, p.C), s) && same(dist(p.A, p.B), 2 * s)
    && same(at(p, 'DAB'), 60) && same(at(p, 'CAB'), 30) && same(dist(p.A, p.B) + dist(p.B, p.C) + dist(p.C, p.D) + dist(p.D, p.A), 5 * s)
  if (v === 'perp') {
    return {
      text: `În trapezul isoscel $ABCD$, $AB \\parallel CD$, $AB > CD$, se știe că $AD \\equiv DC \\equiv BC$ și $AC \\perp BC$. Dacă $AD = ${s}$ cm, calculați măsurile unghiurilor trapezului, lungimea bazei $AB$ și perimetrul trapezului.`,
      solution: lines(
        `Triunghiul $ADC$ este isoscel ($DA = DC$), deci $${ang('DAC')} = ${ang('DCA')}$. $AB \\parallel CD$: $${ang('DCA')} = ${ang('CAB')}$ (alterne interne). Notăm $${ang('CAB')} = x$; atunci $${ang('DAB')} = 2x$ și, trapezul fiind isoscel, $${ang('ABC')} = 2x$.`,
        `În triunghiul $ABC$, dreptunghic în $C$: $x + 2x = 90^\\circ$, deci $x = 30^\\circ$. Unghiurile sunt $${ang('A')} = ${ang('B')} = 60^\\circ$ și $${ang('C')} = ${ang('D')} = 120^\\circ$.`,
        `În triunghiul $ABC$, $${ang('CAB')} = 30^\\circ$, deci $BC = \\frac{AB}{2}$ și $AB = 2 \\cdot BC = ${2 * s}$ cm.`,
        `$P_{ABCD} = AB + BC + CD + DA = ${2 * s} + ${s} + ${s} + ${s} = ${5 * s}$ cm.`,
      ),
      verify: geo,
      fig: draw(p, { s: 'A-B-C-D-A A-C', ra: ['ACB'] }),
    }
  }
  return {
    text: `Trapezul isoscel $ABCD$, $AB \\parallel CD$, $AB > CD$, are $${ang('A')} = 60^\\circ$ și diagonala $AC$ perpendiculară pe $BC$. Dacă $AD = ${s}$ cm, calculați lungimile bazelor $AB$ și $CD$ și perimetrul trapezului.`,
    solution: lines(
      `Trapezul este isoscel, deci $${ang('B')} = ${ang('A')} = 60^\\circ$. În triunghiul $ABC$, dreptunghic în $C$: $${ang('CAB')} = 90^\\circ - 60^\\circ = 30^\\circ$ și $AB = 2 \\cdot BC$.`,
      `$${ang('DAC')} = ${ang('DAB')} - ${ang('CAB')} = 30^\\circ$ și $${ang('DCA')} = ${ang('CAB')} = 30^\\circ$ (alterne interne), deci triunghiul $ADC$ este isoscel: $DC = DA = ${s}$ cm.`,
      `$BC = AD = ${s}$ cm (trapez isoscel), deci $AB = 2 \\cdot ${s} = ${2 * s}$ cm.`,
      `$P_{ABCD} = ${2 * s} + ${s} + ${s} + ${s} = ${5 * s}$ cm.`,
    ),
    verify: geo,
    fig: draw(p, { s: 'A-B-C-D-A A-C', ra: ['ACB'], ang: ['DAB'] }),
  }
}

/** p. 118, ex. 14: the bisectors of the base angles of an isosceles triangle cut the isosceles trapezoid BCDE */
const BCDE: [number, number, number][] = []
for (let m = 1; m <= 3; m++) for (let q = 1; q <= 3; q++) for (let k = 1; k <= 3; k++) {
  const a = k * m * (m + q), b = k * q * (m + q)
  if (2 * b > a + 1 && a !== b) BCDE.push([a, b, k * m * q])
}
export function bisectorsTrapezoid(rng: Rng): Made {
  const [a, b, t] = pick(rng, BCDE)
  const p: Pts = { B: [0, 0], C: [a, 0], A: [a / 2, Math.sqrt(b * b - (a * a) / 4)] }
  p.D = meet(p.B, bis(p.B, p.A, p.C), p.A, p.C)
  p.E = meet(p.C, bis(p.C, p.A, p.B), p.A, p.B)
  return {
    text: `Triunghiul isoscel $ABC$ are $AB = AC = ${b}$ cm și $BC = ${a}$ cm. Bisectoarele $BD$ și $CE$ ale unghiurilor $ABC$ și $ACB$ taie laturile $AC$, respectiv $AB$ ($D \\in AC$, $E \\in AB$). Arătați că $BCDE$ este trapez isoscel și calculați perimetrul lui.`,
    solution: lines(
      `Din teorema bisectoarei în $${T('ABC')}$: $\\frac{AE}{EB} = \\frac{CA}{CB} = \\frac{${b}}{${a}}$, deci $EB = AB \\cdot \\frac{BC}{AB + BC} = ${b} \\cdot \\frac{${a}}{${a + b}} = ${t}$ cm, iar $AE = ${b} - ${t} = ${b - t}$ cm. La fel, $CD = ${t}$ cm și $AD = ${b - t}$ cm.`,
      `$\\frac{AE}{AB} = \\frac{AD}{AC} = \\frac{${b - t}}{${b}}$, deci $ED \\parallel BC$ (reciproca teoremei lui Thales). $BE$ și $CD$ nu sunt paralele (se întâlnesc în $A$) și $BE = CD = ${t}$ cm, deci $BCDE$ este trapez isoscel.`,
      `Triunghiurile $AED$ și $ABC$ sunt asemenea: $ED = BC \\cdot \\frac{AE}{AB} = ${a} \\cdot \\frac{${b - t}}{${b}} = ${t}$ cm.`,
      `$P_{BCDE} = BC + CD + DE + EB = ${a} + ${t} + ${t} + ${t} = ${a + 3 * t}$ cm.`,
    ),
    verify: () => same(dist(p.B, p.E), t) && same(dist(p.C, p.D), t) && same(dist(p.E, p.D), t) && parallel(p.E, p.D, p.B, p.C)
      && same(dist(p.B, p.C) + dist(p.C, p.D) + dist(p.D, p.E) + dist(p.E, p.B), a + 3 * t),
    fig: draw(p, { s: 'A-B-C-A B-D C-E E-D' }),
  }
}

/** p. 118, ex. 19, with numbers: the midpoints of the sides and the foot of the height make the isosceles trapezoid MDNP */
const BYLEG = new Map<number, [number, number][]>()
for (let x = 3; x <= 40; x++) for (let y = x; y <= 40; y++) {
  const z = Math.round(Math.hypot(x, y))
  if (z * z !== x * x + y * y) continue
  for (const [h, o] of [[y, x], [x, y]]) BYLEG.set(h, [...(BYLEG.get(h) ?? []), [o, z]])
}
const LEGPAIRS: { h: number; x: number; c: number; y: number; b: number }[] = []
for (const [h, list] of BYLEG) for (const [x, c] of list) for (const [y, b] of list) if (x !== y && Math.abs(x - y) >= 2 && h <= 30 && Math.max(x, y, h) <= 4 * Math.min(x, y, h)) LEGPAIRS.push({ h, x, c, y, b })
export function medialTrapezoid(rng: Rng): Made {
  const { h, x, c, y, b } = pick(rng, LEGPAIRS)
  const a = x + y
  const p: Pts = { B: [0, 0], C: [a, 0], A: [x, h], D: [x, 0] }
  p.M = mid(p.A, p.B); p.N = mid(p.B, p.C); p.P = mid(p.A, p.C)
  const dn = Math.abs(a / 2 - x), per = c + Math.max(x, y)
  return {
    text: `În triunghiul $ABC$, $AB = ${c}$ cm, $AC = ${b}$ cm și $BC = ${a}$ cm. Fie $AD \\perp BC$, $D \\in BC$, și $M$, $N$, $P$ mijloacele laturilor $AB$, $BC$, respectiv $AC$. Arătați că $MDNP$ este trapez isoscel și calculați perimetrul lui.`,
    solution: lines(
      `$MP$ este linie mijlocie în $${T('ABC')}$: $MP \\parallel BC$ și $MP = \\frac{BC}{2} = ${n(a / 2)}$ cm. Cum $D, N \\in BC$, avem $MP \\parallel DN$.`,
      `În triunghiul $ABD$, dreptunghic în $D$, $DM$ este mediana corespunzătoare ipotenuzei: $MD = \\frac{AB}{2} = ${n(c / 2)}$ cm. $NP$ este linie mijlocie în $${T('ABC')}$: $NP = \\frac{AB}{2} = ${n(c / 2)}$ cm. Deci $MD = NP$, iar $MD$ și $NP$ nu sunt paralele: $MDNP$ este trapez isoscel.`,
      `Notăm $BD = u$. Din $AD^2 = AB^2 - BD^2 = AC^2 - CD^2$ avem $${c * c} - u^2 = ${b * b} - (${a} - u)^2$, adică $u = \\frac{${a * a} + ${c * c} - ${b * b}}{2 \\cdot ${a}} = ${x}$ cm. $BN = ${n(a / 2)}$ cm, deci $DN = |${n(a / 2)} - ${x}| = ${n(dn)}$ cm.`,
      `$P_{MDNP} = MD + DN + NP + PM = ${n(c / 2)} + ${n(dn)} + ${n(c / 2)} + ${n(a / 2)} = ${per}$ cm.`,
    ),
    verify: () => same(dist(p.A, p.D), h) && same(dist(p.A, p.B), c) && same(dist(p.A, p.C), b) && same(dist(p.M, p.D), dist(p.N, p.P)) && parallel(p.M, p.P, p.D, p.N)
      && same(dist(p.M, p.D) + dist(p.D, p.N) + dist(p.N, p.P) + dist(p.P, p.M), per),
    fig: draw(p, { s: 'A-B-C-A M-D-N-P-M', d: 'A-D', ra: ['ADB'] }),
  }
}

/** p. 118, ex. 23: DE ∥ AB cuts the equilateral triangle DEC off an isosceles trapezoid with ∠C = 60° */
export function equilateralCut(rng: Rng): Made {
  const u = int(rng, 2, 20), w = u + int(rng, 2, 14), v = pick(rng, ['P', 'back'] as const)
  const e = w - u
  const D: Pt = [w - e / 2, (e * S3) / 2]
  const p: Pts = { B: [0, 0], C: [w, 0], D, A: [D[0] - u, D[1]] }
  p.E = [u, 0]
  p.F = [D[0], 0]
  const P = u + w + 2 * e
  return {
    text: `În trapezul isoscel $ABCD$, $AD \\parallel BC$, $AB \\equiv DC$, $BC > AD$, se duc $DE \\parallel AB$, $E \\in BC$, și $DF \\perp BC$, $F \\in BC$. ${v === 'P'
      ? `Dacă $AD = ${u}$ cm, $BC = ${w}$ cm și $${ang('C')} = 60^\\circ$, arătați că $CF \\equiv FE$ și calculați lungimea lui $CF$ și perimetrul trapezului.`
      : `Dacă $AD = ${u}$ cm, $${ang('C')} = 60^\\circ$ și perimetrul trapezului este de ${P} cm, aflați lungimea bazei $BC$ și lungimea lui $CF$.`}`,
    solution: lines(
      `$ABED$ are laturile opuse paralele ($AD \\parallel BE$, $AB \\parallel DE$), deci este paralelogram: $BE = AD = ${u}$ cm și $DE = AB = DC$. Atunci $${ang('DEC')} = ${ang('ABC')} = ${ang('C')} = 60^\\circ$ (corespondente și trapez isoscel).`,
      `Triunghiul $DEC$ are $DE = DC$ și un unghi de $60^\\circ$, deci este echilateral: $DE = DC = EC$. $DF$ este înălțime, deci și mediană: $CF = FE = \\frac{EC}{2}$.`,
      v === 'P'
        ? `$EC = BC - BE = ${w} - ${u} = ${e}$ cm, deci $DC = AB = ${e}$ cm, $CF = ${e} : 2 = ${n(e / 2)}$ cm și $P_{ABCD} = ${u} + ${w} + 2 \\cdot ${e} = ${P}$ cm.`
        : `Notăm $BC = x$. Atunci $EC = x - ${u}$ și $AB = DC = x - ${u}$, deci $P_{ABCD} = ${u} + x + 2 \\cdot (x - ${u}) = 3x - ${u} = ${P}$, de unde $x = (${P} + ${u}) : 3 = ${w}$ cm. $EC = ${e}$ cm și $CF = ${n(e / 2)}$ cm.`,
    ),
    verify: () => parallel(p.D, p.E, p.A, p.B) && parallel(p.A, p.D, p.B, p.C) && same(dist(p.A, p.B), dist(p.D, p.C)) && same(at(p, 'BCD'), 60) && same(dist(p.C, p.F), dist(p.F, p.E)) && same(dist(p.C, p.F), e / 2)
      && same(dist(p.A, p.B) + dist(p.B, p.C) + dist(p.C, p.D) + dist(p.D, p.A), P),
    fig: draw(p, { s: 'A-B-C-D-A D-E D-F', ra: ['DFC'], ang: ['BCD'] }),
  }
}

/** p. 118, ex. 24: the segment through O perpendicular to the bases in an isosceles trapezoid with perpendicular diagonals */
export function orthodiagonalSegment(rng: Rng): Made {
  const b = int(rng, 4, 24), a = b + 2 * int(rng, 1, 8), h = (a + b) / 2, v = pick(rng, ['MN', 'parts'] as const)
  const p: Pts = { A: [0, 0], B: [a, 0], C: [(a - b) / 2 + b, h], D: [(a - b) / 2, h], M: [a / 2, h], N: [a / 2, 0] }
  p.O = meet(p.A, p.C, p.B, p.D)
  const why = lines(
    `Diagonalele sunt perpendiculare și trapezul este isoscel, deci triunghiul $OAB$ este isoscel și dreptunghic în $O$. $ON$ este înălțimea din $O$, deci și mediană: $ON = \\frac{AB}{2} = ${n(a / 2)}$ cm.`,
    `La fel, în triunghiul $OCD$: $OM = \\frac{CD}{2} = ${n(b / 2)}$ cm.`,
  )
  return {
    text: `Trapezul isoscel $ABCD$, de baze $AB \\parallel DC$, are diagonalele perpendiculare și $AB = ${a}$ cm, $DC = ${b}$ cm. ${v === 'MN'
      ? 'Calculați lungimea segmentului $MN$, unde $M \\in CD$, $N \\in AB$, $MN \\perp AB$ și $O \\in MN$, $\\{O\\} = AC \\cap BD$.'
      : 'Fie $M \\in CD$, $N \\in AB$ astfel încât $MN \\perp AB$ și $O \\in MN$, $\\{O\\} = AC \\cap BD$. Calculați lungimile segmentelor $OM$, $ON$ și $MN$.'}`,
    solution: lines(why, `$MN = OM + ON = ${n(b / 2)} + ${n(a / 2)} = ${n(h)}$ cm.`),
    verify: () => same(at(p, 'AOB'), 90) && same(dist(p.M, p.N), h) && same(dist(p.O, p.N), a / 2) && same(dist(p.O, p.M), b / 2) && same(dist(p.A, p.D), dist(p.B, p.C)),
    fig: draw(p, { s: 'A-B-C-D-A A-C B-D M-N', ra: ['AOB'], l: { O: 'e' } }),
  }
}

/** p. 118, ex. 25: a right trapezoid with AC ⊥ BC and ∠DAC = 60°, the difference of the bases given */
export function diffBases(rng: Rng): Made {
  const d = int(rng, 2, 30), p = rt(d)
  return {
    text: `Trapezul dreptunghic $ABCD$, de baze $AB \\parallel CD$, $AB > CD$, $${ang('A')} = ${ang('D')} = 90^\\circ$, are diagonala $AC$ perpendiculară pe latura $BC$ și $${ang('DAC')} = 60^\\circ$, iar diferența bazelor este de ${d} cm. Calculați lungimile bazelor $AB$ și $DC$.`,
    solution: lines(
      `$${ang('CAB')} = ${ang('DAB')} - ${ang('DAC')} = 90^\\circ - 60^\\circ = 30^\\circ$. În triunghiul $ABC$, dreptunghic în $C$: $${ang('B')} = 60^\\circ$ și $BC = \\frac{AB}{2}$.`,
      `Ducem $CE \\perp AB$, $E \\in AB$. $AECD$ este dreptunghi, deci $AE = DC$ și $EB = AB - DC = ${d}$ cm. În triunghiul $CEB$, $${ang('B')} = 60^\\circ$, deci $${ang('BCE')} = 30^\\circ$ și $EB = \\frac{BC}{2} = \\frac{AB}{4}$.`,
      `Atunci $AB = 4 \\cdot EB = 4 \\cdot ${d} = ${4 * d}$ cm și $DC = AB - ${d} = ${3 * d}$ cm.`,
    ),
    verify: () => same(at(p, 'ACB'), 90) && same(at(p, 'DAC'), 60) && same(dist(p.A, p.B) - dist(p.D, p.C), d) && same(dist(p.A, p.B), 4 * d) && same(dist(p.D, p.C), 3 * d),
    fig: draw(p, { s: 'A-B-C-D-A A-C', ra: ['DAB', 'ADC', 'ACB'], ang: ['DAC'] }),
  }
}

// ───────────────────────────── lesson 8, level 3 ─────────────────────────────

/** p. 118, ex. 21: AD ≡ DC ≡ BC, ∠A = ∠B = 60°, DE ⊥ AC meets AB in F */
export function perpendicularToDiagonal(rng: Rng): Made {
  const s = 2 * int(rng, 1, 15)
  const p: Pts = { A: [0, 0], B: [2 * s, 0], C: [1.5 * s, (S3 * s) / 2], D: [0.5 * s, (S3 * s) / 2] }
  const dx = p.C[0] - p.A[0], dy = p.C[1] - p.A[1], tt = ((p.D[0] - p.A[0]) * dx + (p.D[1] - p.A[1]) * dy) / (dx * dx + dy * dy)
  p.E = [p.A[0] + tt * dx, p.A[1] + tt * dy]
  p.F = meet(p.D, p.E, p.A, p.B)
  return {
    text: `În trapezul isoscel $ABCD$, $AB \\parallel CD$, $AD \\equiv DC \\equiv BC = ${s}$ cm și $${ang('A')} = ${ang('B')} = 60^\\circ$, se duce $DE \\perp AC$, $E \\in AC$, și se notează cu $F$ intersecția lui $DE$ cu $AB$. Aflați lungimile segmentelor $AB$, $EF$, $DE$ și $CF$.`,
    solution: lines(
      `$DA = DC$, deci $${ang('DCA')} = ${ang('DAC')}$, iar $${ang('DCA')} = ${ang('CAB')}$ (alterne interne): $AC$ este bisectoarea unghiului $A$, $${ang('CAB')} = 30^\\circ$ și $${ang('ACB')} = 180^\\circ - 30^\\circ - 60^\\circ = 90^\\circ$. În triunghiul $ABC$, $AB = 2 \\cdot BC = ${2 * s}$ cm.`,
      `$DE \\perp AC$ și $BC \\perp AC$, deci $DE \\parallel BC$. Triunghiul $ADC$ este isoscel și $DE$ este înălțime, deci mediană: $E$ este mijlocul lui $AC$. Atunci $EF$ este linie mijlocie în triunghiul $ABC$ ($E$ mijlocul lui $AC$, $EF \\parallel BC$): $F$ este mijlocul lui $AB$ și $EF = \\frac{BC}{2} = ${s / 2}$ cm.`,
      `În triunghiul $ADE$, dreptunghic în $E$, $${ang('DAE')} = 30^\\circ$: $DE = \\frac{AD}{2} = ${s / 2}$ cm.`,
      `$CF$ este mediana corespunzătoare ipotenuzei $AB$ în triunghiul $ABC$: $CF = \\frac{AB}{2} = ${s}$ cm.`,
    ),
    verify: () => same(dist(p.A, p.B), 2 * s) && same(dist(p.E, p.F), s / 2) && same(dist(p.D, p.E), s / 2) && same(dist(p.C, p.F), s) && same(at(p, 'DEA'), 90)
      && same(dist(p.A, p.F), s) && same(dist(p.D, p.F), s),
    fig: draw(p, { s: 'A-B-C-D-A A-C D-F', ra: ['DEA'] }),
  }
}

/** p. 118, ex. 22: M the midpoint of BA makes ADCM a rhombus */
export function rhombusAdcm(rng: Rng): Made {
  const s = int(rng, 2, 40)
  const p: Pts = { A: [0, 0], B: [2 * s, 0], C: [1.5 * s, (S3 * s) / 2], D: [0.5 * s, (S3 * s) / 2], M: [s, 0] }
  return {
    text: `În trapezul isoscel $ABCD$, $AB \\parallel CD$, $AB > CD$, $${ang('A')} = 60^\\circ$ și $AD \\equiv DC \\equiv BC = ${s}$ cm. Fie $M$ mijlocul laturii $BA$. Aflați perimetrul patrulaterului $ADCM$ și lungimile segmentelor $DM$ și $AC$.`,
    solution: lines(
      `Ca la exercițiul precedent, $AC \\perp BC$ și $AB = 2 \\cdot BC = ${2 * s}$ cm. $M$ este mijlocul ipotenuzei $AB$ în triunghiul $ABC$, deci $MC = \\frac{AB}{2} = ${s}$ cm și $MA = ${s}$ cm.`,
      `$AD = DC = CM = MA = ${s}$ cm, deci $ADCM$ este romb și $P_{ADCM} = 4 \\cdot ${s} = ${4 * s}$ cm.`,
      `Triunghiul $ADM$ are $AD = AM$ și $${ang('DAM')} = 60^\\circ$, deci este echilateral: $DM = ${s}$ cm.`,
      `Din triunghiul $ABC$, dreptunghic în $C$: $AC^2 = AB^2 - BC^2 = ${4 * s * s} - ${s * s} = ${3 * s * s}$, deci $AC = ${r3(s)}$ cm.`,
    ),
    verify: () => same(dist(p.A, p.D), s) && same(dist(p.D, p.C), s) && same(dist(p.C, p.M), s) && same(dist(p.M, p.A), s) && same(dist(p.D, p.M), s) && same(dist(p.A, p.C), s * S3)
      && same(at(p, 'DAB'), 60) && same(dist(p.B, p.C), s),
    fig: draw(p, { s: 'A-B-C-D-A D-M A-C' }),
  }
}

/** p. 119, ex. 26 (Supermate): the bisectors of the angles of a trapezoid, D′C′ from the sides */
export function bisectorsMidline(rng: Rng): Made {
  let a = 20, c = 14, pp = 5, q = 5, ok = false
  for (let i = 0; i < 800 && !ok; i++) {
    a = int(rng, 8, 30); c = int(rng, 8, 30); pp = int(rng, 3, 14); q = int(rng, 3, 14)
    const df = Math.abs(c - a)
    ok = df > 0 && Math.abs(pp - q) < df && df < pp + q && pp <= c && q <= c && c > pp + q && a + c > pp + q + 1 && (a + c - pp - q) % 2 === 0
  }
  if (!ok) { a = 20; c = 14; pp = 5; q = 5 }
  const dx = ((q * q - pp * pp) / (c - a) - (c - a)) / 2
  const A: Pt = [0, 0], B: Pt = [a, 0], hh = Math.sqrt(pp * pp - dx * dx)
  const D: Pt = [dx, hh], C: Pt = [dx + c, hh]
  const A1 = meet(A, bis(A, B, D), D, C), B1 = meet(B, bis(B, A, C), D, C)
  const D1 = meet(A, A1, D, bis(D, A, C)), C1 = meet(B, B1, C, bis(C, B, D))
  const pts: Pts = { A, B, C, D, "A'": A1, "B'": B1, "C'": C1, "D'": D1 }
  const dc = (a + c - pp - q) / 2
  const geo = () => same(dist(A, D), pp) && same(dist(B, C), q) && parallel(A, B, D, C) && same(dist(D1, C1), dc) && parallel(D1, C1, D, C) && same(dist(D, A1), pp) && same(dist(C, B1), q)
  const why = lines(
    `În triunghiul $ADA'$: $${ang("DAA'")} = ${ang("A'AB")}$ (bisectoare) și $${ang("A'AB")} = ${ang("DA'A")}$ (alterne interne, $AB \\parallel DC$), deci triunghiul este isoscel: $DA' = DA = ${pp}$ cm. $DD'$ este bisectoarea unghiului de la vârful triunghiului isoscel, deci și mediană: $D'$ este mijlocul lui $AA'$.`,
    `La fel, $${ang("CB'B")} = ${ang("CBB'")}$, deci $CB' = CB = ${q}$ cm și $C'$ este mijlocul lui $BB'$.`,
    `$D'C'$ unește mijloacele laturilor neparalele ale trapezului $ABB'A'$, deci este linia lui mijlocie: $D'C' = \\frac{AB + A'B'}{2}$, unde $A'B' = DC - DA' - CB' = ${c} - ${pp} - ${q} = ${c - pp - q}$ cm.`,
  )
  return {
    text: `În trapezul $ABCD$, cu $AB \\parallel DC$, semidreapta $AA'$ este bisectoarea unghiului $DAB$, $A' \\in DC$, semidreapta $BB'$ este bisectoarea unghiului $ABC$, $B' \\in DC$, semidreapta $CC'$ este bisectoarea unghiului $BCD$, $C' \\in BB'$, și semidreapta $DD'$ este bisectoarea unghiului $ADC$, $D' \\in AA'$. ${rng() < 0.5
      ? `Dacă $AB = ${a}$ cm, $DC = ${c}$ cm, $AD = ${pp}$ cm și $BC = ${q}$ cm, calculați lungimea segmentului $D'C'$.`
      : `Dacă $AB = ${a}$ cm, $DC = ${c}$ cm, $AD = ${pp}$ cm și $D'C' = ${n(dc)}$ cm, calculați lungimea laturii $BC$.`}`,
    solution: lines(why, `$D'C' = \\frac{${a} + (${c - pp - q})}{2} = ${n(dc)}$ cm, adică $D'C' = \\frac{(AB + DC) - (AD + BC)}{2}$. Din această formulă, $BC = AB + DC - AD - 2 \\cdot D'C' = ${a} + ${c} - ${pp} - 2 \\cdot ${n(dc)} = ${q}$ cm.`),
    verify: geo,
    fig: draw(pts, { s: "A-B-C-D-A A-A' B-B' D-D' C-C'", l: { "D'": 's', "C'": 's' } }),
  }
}

/** p. 121, test, II. 2: the angle CBD in an isosceles trapezoid */
export function isoscelesDiagonalAngle(rng: Rng): Made {
  const a = int(rng, 55, 85), x = int(rng, 15, a - 10)
  const h = 1, e = h * cot(a), w = e + h / Math.tan(rad(x))
  const p: Pts = { A: [0, 0], B: [w, 0], D: [e, h], C: [w - e, h] }
  return {
    text: `În trapezul $ABCD$, $AB \\parallel CD$, $AB > CD$, $AD \\equiv BC$, $${ang('DAB')} = ${deg(a)}$ și $${ang('CDB')} = ${deg(x)}$. Aflați măsura unghiului $CBD$.`,
    solution: lines(
      `Trapezul este isoscel, deci $${ang('ABC')} = ${ang('DAB')} = ${deg(a)}$.`,
      `$AB \\parallel CD$, deci $${ang('ABD')} = ${ang('CDB')} = ${deg(x)}$ (alterne interne).`,
      `$${ang('CBD')} = ${ang('ABC')} - ${ang('ABD')} = ${deg(a)} - ${deg(x)} = ${deg(a - x)}$.`,
    ),
    verify: () => same(at(p, 'DAB'), a) && same(at(p, 'CDB'), x) && same(dist(p.A, p.D), dist(p.B, p.C)) && same(at(p, 'CBD'), a - x) && parallel(p.A, p.B, p.D, p.C),
    fig: draw(p, { s: 'A-B-C-D-A D-B', ang: ['DAB', 'CDB'] }),
  }
}

/** p. 121, test, II. 3: the isosceles trapezoid with AD ≡ DC ≡ BC from the midline and the perimeter */
export function midlinePerimeterBase(rng: Rng): Made {
  let s = 12, t = 20
  for (let i = 0; i < 200; i++) {
    s = int(rng, 6, 30); t = int(rng, s + 2, 3 * s - 2)
    if ((s + t) % 2 === 0) break
  }
  if ((s + t) % 2 !== 0) { s = 18; t = 24 }
  const m = (s + t) / 2, P = t + 3 * s, e = (t - s) / 2
  const hh = Math.sqrt(s * s - e * e)
  const p: Pts = { A: [0, 0], B: [t, 0], C: [e + s, hh], D: [e, hh] }
  return {
    text: `Se consideră trapezul isoscel $ABCD$, $AB \\parallel CD$, $AB > CD$, cu $AD \\equiv DC \\equiv BC$. Dacă linia mijlocie a trapezului are lungimea de ${m} cm, iar perimetrul trapezului este egal cu ${P} cm, aflați lungimea bazei mari $AB$.`,
    solution: lines(
      `Linia mijlocie este $\\frac{AB + DC}{2} = ${m}$, deci $AB + DC = ${2 * m}$ cm.`,
      `Cum $AD = DC = BC$, perimetrul este $P = AB + 3 \\cdot DC = ${P}$ cm. Scădem: $P - (AB + DC) = 2 \\cdot DC = ${P} - ${2 * m} = ${P - 2 * m}$, deci $DC = ${s}$ cm.`,
      `$AB = ${2 * m} - ${s} = ${t}$ cm.`,
    ),
    verify: () => same(dist(p.A, p.B), t) && same(dist(p.D, p.C), s) && same(dist(p.A, p.D), s) && same(dist(p.B, p.C), s) && same((dist(p.A, p.B) + dist(p.D, p.C)) / 2, m)
      && same(dist(p.A, p.B) + dist(p.B, p.C) + dist(p.C, p.D) + dist(p.D, p.A), P),
    fig: draw(p, { s: 'A-B-C-D-A' }),
  }
}

// ───────────────────────────── lesson 9, level 1 ─────────────────────────────

const CUT_INTRO = 'În trapezul $ABCD$, $AB \\parallel CD$, $M$ și $N$ sunt mijloacele laturilor $AD$ și $BC$, $MN \\cap AC = \\{P\\}$ și $MN \\cap BD = \\{Q\\}$.'
const CUT_WHY = `$MN$ este linia mijlocie a trapezului: $MN = \\frac{AB + DC}{2}$ și $MN \\parallel AB \\parallel DC$. Segmentul $PQ$ de pe linia mijlocie, cuprins între diagonale, are lungimea $PQ = \\frac{|AB - DC|}{2}$ (jumătate din modulul diferenței bazelor).`
/** the trapezoid with the midline and the diagonals */
function cut(ab: number, dc: number) {
  const p = trapAB(ab, dc)
  const M = mid(p.A, p.D), N = mid(p.B, p.C)
  const P = meet(M, N, p.A, p.C), Q = meet(M, N, p.B, p.D)
  return { p, M, N, P, Q, fig: draw({ ...p, M, N, P, Q }, { s: 'A-B-C-D-A M-N A-C B-D', l: { P: 's', Q: 's' } }), ok: () => same(dist(M, N) * 2, ab + dc) && same(dist(P, Q) * 2, Math.abs(ab - dc)) }
}

/** p. 119, ex. 1: the bases in different units (dm and cm) */
export function mixedUnits(rng: Rng): Made {
  const x = int(rng, 2, 9), ab = 10 * x, dc = int(rng, 6, ab - 4)
  const f = cut(ab, dc)
  return {
    text: `${CUT_INTRO} Se știe că $AB = ${x}$ dm și $DC = ${dc}$ cm. Calculați lungimea liniei mijlocii a trapezului și lungimea segmentului $PQ$ de pe linia mijlocie, cuprins între diagonale.`,
    solution: lines(
      `Aducem bazele la aceeași unitate: $AB = ${x}$ dm $= ${ab}$ cm.`,
      CUT_WHY,
      `$MN = \\frac{${ab} + ${dc}}{2} = ${n((ab + dc) / 2)}$ cm și $PQ = \\frac{${ab} - ${dc}}{2} = ${n((ab - dc) / 2)}$ cm.`,
    ),
    verify: () => f.ok() && same(ab, 10 * x),
    fig: f.fig,
  }
}

/** p. 119, ex. 2: the bases from the midline and the segment joining the midpoints of the diagonals */
export function basesFromMidlineSegment(rng: Rng): Made {
  const s = int(rng, 2, 14), m = s + int(rng, 2, 20), ab = m + s, dc = m - s
  const p = trapAB(ab, dc)
  const M = mid(p.A, p.D), N = mid(p.B, p.C), E = mid(p.A, p.C), F = mid(p.B, p.D)
  return {
    text: `Într-un trapez $ABCD$, $AB \\parallel CD$, $AB > CD$, linia mijlocie $MN$ are lungimea de ${m} cm, iar segmentul $EF$ care unește mijloacele $E$ și $F$ ale diagonalelor $AC$, respectiv $BD$, este de ${s} cm. Calculați lungimile bazelor trapezului.`,
    solution: lines(
      `Mijlocul diagonalei $AC$ este pe linia mijlocie (în triunghiul $ACD$, $M$ și $E$ sunt mijloacele laturilor $AD$ și $AC$, deci $ME \\parallel DC$). La fel, $F \\in MN$. Deci $EF$ este segmentul de pe linia mijlocie cuprins între diagonale: $EF = \\frac{AB - DC}{2}$.`,
      `$AB + DC = 2 \\cdot MN = ${2 * m}$ cm și $AB - DC = 2 \\cdot EF = ${2 * s}$ cm.`,
      `$AB = (${2 * m} + ${2 * s}) : 2 = ${ab}$ cm și $DC = (${2 * m} - ${2 * s}) : 2 = ${dc}$ cm.`,
    ),
    verify: () => same(dist(M, N), m) && same(dist(E, F), s) && same(dist(p.A, p.B), ab) && same(dist(p.D, p.C), dc) && parallel(M, N, p.A, p.B),
    fig: draw({ ...p, M, N, E, F }, { s: 'A-B-C-D-A M-N A-C B-D', dot: 'E F', l: { E: 's', F: 's' } }),
  }
}

/** p. 119, ex. 3: the big base and the segment from the small base and the midline */
export function bigBaseFromSmall(rng: Rng): Made {
  const dc = int(rng, 4, 30), s = int(rng, 2, 14), ab = dc + 2 * s, m = (ab + dc) / 2
  const f = cut(ab, dc)
  return {
    text: `Un trapez $ABCD$, $AB \\parallel CD$, are baza mică $CD = ${dc}$ cm și linia mijlocie $MN = ${n(m)}$ cm ($M$ și $N$ sunt mijloacele laturilor $AD$ și $BC$). Diagonalele taie linia mijlocie în $P$ și $Q$ ($MN \\cap AC = \\{P\\}$, $MN \\cap BD = \\{Q\\}$). Calculați lungimea bazei mari $AB$ și a segmentului $PQ$.`,
    solution: lines(
      CUT_WHY,
      `$AB + DC = 2 \\cdot MN = ${n(2 * m)}$ cm, deci $AB = ${n(2 * m)} - ${dc} = ${ab}$ cm.`,
      `$PQ = \\frac{AB - DC}{2} = \\frac{${ab} - ${dc}}{2} = ${s}$ cm.`,
    ),
    verify: () => f.ok() && same(dist(f.M, f.N), m) && same(dist(f.P, f.Q), s),
    fig: f.fig,
  }
}

/** p. 119, ex. 4 and 5: the small base and the midline from the big base and the segment between the diagonals */
export function smallBaseFromBig(rng: Rng): Made {
  const s = int(rng, 2, 14), ab = int(rng, 2 * s + 4, 2 * s + 30), dc = ab - 2 * s, m = (ab + dc) / 2
  const f = cut(ab, dc)
  return {
    text: `Într-un trapez $ABCD$, $AB \\parallel CD$, $AB > CD$, se cunoaște $AB = ${ab}$ cm și lungimea segmentului $PQ$ de pe linia mijlocie cuprins între diagonale, de ${s} cm ($M$ și $N$ sunt mijloacele laturilor neparalele, $MN \\cap AC = \\{P\\}$, $MN \\cap BD = \\{Q\\}$). Calculați lungimea bazei mici și a liniei mijlocii a trapezului.`,
    solution: lines(
      CUT_WHY,
      `$AB - DC = 2 \\cdot PQ = ${2 * s}$ cm, deci $DC = ${ab} - ${2 * s} = ${dc}$ cm.`,
      `$MN = \\frac{AB + DC}{2} = \\frac{${ab} + ${dc}}{2} = ${n(m)}$ cm.`,
    ),
    verify: () => f.ok() && same(dist(f.P, f.Q), s) && same(dist(f.M, f.N), m),
    fig: f.fig,
  }
}

// ───────────────────────────── lesson 9, level 2 ─────────────────────────────

/** p. 119, ex. 6: ACMN in the equilateral triangle ABC */
export function equilateralMidline(rng: Rng): Made {
  const k = int(rng, 1, 20), a = 2 * k
  const p: Pts = { B: [0, 0], C: [a, 0], A: [a / 2, (a * S3) / 2] }
  p.M = mid(p.B, p.C); p.N = mid(p.A, p.B)
  return {
    text: `În triunghiul echilateral $ABC$ cu latura de ${a} cm, $AM$ este bisectoare, $M \\in BC$, iar $N$ este mijlocul laturii $AB$. Stabiliți natura patrulaterului $ACMN$ și calculați-i perimetrul.`,
    solution: lines(
      `Într-un triunghi echilateral bisectoarea este și mediană, deci $M$ este mijlocul lui $BC$. $MN$ unește mijloacele laturilor $AB$ și $BC$, deci este linie mijlocie în triunghiul $ABC$: $MN \\parallel AC$ și $MN = \\frac{AC}{2} = ${k}$ cm.`,
      `$MN \\parallel AC$ și $MN \\neq AC$, iar $CM = \\frac{BC}{2} = ${k}$ cm, $AN = \\frac{AB}{2} = ${k}$ cm: laturile neparalele $CM$ și $AN$ sunt congruente și nu sunt paralele (se întâlnesc în $B$), deci $ACMN$ este trapez isoscel.`,
      `$P_{ACMN} = AC + CM + MN + NA = ${a} + ${k} + ${k} + ${k} = ${a + 3 * k}$ cm.`,
    ),
    verify: () => parallel(p.M, p.N, p.A, p.C) && same(dist(p.C, p.M), dist(p.A, p.N)) && !parallel(p.C, p.M, p.A, p.N) && same(at(p, 'NAC'), at(p, 'ACM'))
      && same(dist(p.A, p.C) + dist(p.C, p.M) + dist(p.M, p.N) + dist(p.N, p.A), a + 3 * k),
    fig: draw(p, { s: 'A-B-C-A A-M M-N' }),
  }
}

/** p. 120, ex. 7: the midline of a right trapezoid from its area */
export function areaMidline(rng: Rng): Made {
  const h = int(rng, 2, 14), m = int(rng, 4, 30), v = pick(rng, ['m', 'DC'] as const)
  const ab = m + int(rng, 1, m - 2), dc = 2 * m - ab
  const area = m * h
  const p: Pts = { A: [0, 0], B: [ab, 0], C: [dc, h], D: [0, h] }
  const shoelace = () => Math.abs(p.A[0] * p.B[1] - p.B[0] * p.A[1] + p.B[0] * p.C[1] - p.C[0] * p.B[1] + p.C[0] * p.D[1] - p.D[0] * p.C[1] + p.D[0] * p.A[1] - p.A[0] * p.D[1]) / 2
  const base = `Un trapez dreptunghic $ABCD$, $AB \\parallel CD$, $AB > CD$, cu $${ang('A')} = ${ang('D')} = 90^\\circ$, are aria egală cu $${area} \\text{ cm}^2$`
  const why = `Înălțimea trapezului este $AD = ${h}$ cm, iar aria este $\\mathcal{A} = \\frac{(AB + DC) \\cdot h}{2} = \\text{linia mijlocie} \\cdot h$, deci linia mijlocie este $\\frac{${area}}{${h}} = ${m}$ cm.`
  return v === 'm'
    ? {
        text: `${base}. Dacă $AD = ${h}$ cm, calculați lungimea liniei mijlocii a trapezului.`,
        solution: why,
        verify: () => same(shoelace(), area) && same((dist(p.A, p.B) + dist(p.D, p.C)) / 2, m) && same(area / h, m),
        fig: draw(p, { s: 'A-B-C-D-A', ra: ['DAB', 'ADC'] }),
      }
    : {
        text: `${base} și $AD = ${h}$ cm. Dacă baza mare este $AB = ${ab}$ cm, calculați lungimea bazei mici $DC$.`,
        solution: lines(why, `$AB + DC = 2 \\cdot ${m} = ${2 * m}$, deci $DC = ${2 * m} - ${ab} = ${dc}$ cm.`),
        verify: () => same(shoelace(), area) && same(dist(p.A, p.B), ab) && same(dist(p.D, p.C), dc) && same(area / h, m),
        fig: draw(p, { s: 'A-B-C-D-A', ra: ['DAB', 'ADC'] }),
      }
}

/** p. 120, ex. 8: the median AD of a triangle and the midline EF */
export function medianAndMidline(rng: Rng): Made {
  const a = 4 * int(rng, 2, 15), m = 2 * int(rng, 3, 20), th = 65
  const D: Pt = [a / 2, 0]
  const p: Pts = { B: [0, 0], C: [a, 0], D, A: [a / 2 + m * Math.cos(rad(th)), m * Math.sin(rad(th))] }
  p.E = mid(p.A, p.B); p.F = mid(p.A, p.C); p.G = meet(p.E, p.F, p.A, p.D)
  return {
    text: `În triunghiul $ABC$, punctele $E$, $F$, $D$ sunt mijloacele laturilor $AB$, $AC$, respectiv $BC$, iar $AD \\cap EF = \\{G\\}$. Dacă $BC = ${a}$ cm și $AD = ${m}$ cm, calculați lungimile segmentelor $EF$, $EG$, $GF$ și $AG$ și arătați că $EG \\equiv GF$.`,
    solution: lines(
      `$EF$ este linie mijlocie în triunghiul $ABC$: $EF \\parallel BC$ și $EF = \\frac{BC}{2} = ${a / 2}$ cm.`,
      `În triunghiul $ABD$, $E$ este mijlocul lui $AB$ și $EG \\parallel BD$, deci $G$ este mijlocul lui $AD$ și $EG$ este linie mijlocie: $EG = \\frac{BD}{2} = \\frac{${a / 2}}{2} = ${a / 4}$ cm, $AG = \\frac{AD}{2} = ${m / 2}$ cm.`,
      `La fel, în triunghiul $ACD$: $GF = \\frac{DC}{2} = ${a / 4}$ cm. Deci $EG = GF = ${a / 4}$ cm.`,
    ),
    verify: () => same(dist(p.E, p.F), a / 2) && same(dist(p.E, p.G), a / 4) && same(dist(p.G, p.F), a / 4) && same(dist(p.A, p.G), m / 2) && same(dist(p.A, p.D), m),
    fig: draw(p, { s: 'A-B-C-A E-F A-D' , dot: 'G', l: { G: 's' } }),
  }
}

/** p. 120, ex. 9: the medians BD and CE, AG meets BC in F and FH ∥ GD */
export function centroidParallel(rng: Rng): Made {
  const v = pick(rng, ['AC', 'AH'] as const), k = int(rng, 1, 14)
  const p: Pts = { A: [1.6, 3.6], B: [0, 0], C: [6, 0] }
  p.D = mid(p.A, p.C); p.E = mid(p.A, p.B)
  p.G = meet(p.B, p.D, p.C, p.E)
  p.F = meet(p.A, p.G, p.B, p.C)
  p.H = meet(p.F, [p.F[0] + p.D[0] - p.G[0], p.F[1] + p.D[1] - p.G[1]], p.A, p.C)
  return {
    text: `În triunghiul $ABC$, medianele $BD$ și $CE$ se intersectează în punctul $G$, $D \\in AC$ și $E \\in AB$. Dacă $AG \\cap BC = \\{F\\}$ și $FH \\parallel GD$, $H \\in AC$, ${v === 'AC'
      ? `și $AC = ${4 * k}$ cm, calculați lungimile segmentelor $AH$ și $HC$.`
      : `și $AH = ${3 * k}$ cm, calculați lungimile segmentelor $AC$ și $HC$.`}`,
    solution: lines(
      `$G$ este centrul de greutate al triunghiului, deci $AF$ este și ea mediană: $F$ este mijlocul lui $BC$. $D$ este mijlocul lui $AC$.`,
      `În triunghiul $BDC$, $F$ este mijlocul lui $BC$ și $FH \\parallel BD$ (căci $GD$ este pe $BD$), deci $H$ este mijlocul lui $DC$ și $DH = \\frac{DC}{2} = \\frac{AC}{4}$.`,
      `$AH = AD + DH = \\frac{AC}{2} + \\frac{AC}{4} = \\frac{3 \\cdot AC}{4}$.`,
      v === 'AC' ? `$AH = \\frac{3 \\cdot ${4 * k}}{4} = ${3 * k}$ cm și $HC = ${4 * k} - ${3 * k} = ${k}$ cm.` : `$AC = \\frac{4 \\cdot ${3 * k}}{3} = ${4 * k}$ cm și $HC = ${4 * k} - ${3 * k} = ${k}$ cm.`,
    ),
    verify: () => same((dist(p.A, p.H) / dist(p.A, p.C)), 0.75) && same(dist(p.H, p.C) * 4, dist(p.A, p.C)) && parallel(p.F, p.H, p.B, p.D),
    fig: draw(p, { s: 'A-B-C-A B-D C-E A-F F-H', dot: 'G', l: { G: 'sw' } }),
  }
}

/** p. 120, ex. 10 b): the parallelogram, E and F midpoints of BC and AD */
export function parallelogramMedian(rng: Rng): Made {
  const k = int(rng, 1, 14)
  const p: Pts = { A: [0, 0], B: [5, 0], D: [1.5, 3] }
  p.C = [p.B[0] + p.D[0], p.B[1] + p.D[1]]
  p.E = mid(p.B, p.C); p.F = mid(p.A, p.D)
  p.O = meet(p.A, p.C, p.B, p.D); p.G = meet(p.A, p.E, p.B, p.D)
  return {
    text: `În paralelogramul $ABCD$, punctele $E$ și $F$ sunt mijloacele laturilor $BC$, respectiv $AD$. Dacă $AC \\cap BD = \\{O\\}$, $AE \\cap BD = \\{G\\}$ și $BD = ${6 * k}$ cm, aflați lungimile segmentelor $GB$, $OG$ și $GD$ și valorile rapoartelor $\\frac{GB}{GD}$ și $\\frac{OG}{OD}$.`,
    solution: lines(
      `Diagonalele paralelogramului se înjumătățesc: $O$ este mijlocul lui $BD$ și al lui $AC$, $BO = OD = ${3 * k}$ cm.`,
      `În triunghiul $ABC$, $AE$ și $BO$ sunt mediane ($E$ mijlocul lui $BC$, $O$ mijlocul lui $AC$), deci $G$ este centrul de greutate: $GB = \\frac{2}{3} \\cdot BO = ${2 * k}$ cm și $OG = \\frac{1}{3} \\cdot BO = ${k}$ cm.`,
      `$GD = BD - GB = ${6 * k} - ${2 * k} = ${4 * k}$ cm.`,
      `$\\frac{GB}{GD} = \\frac{${2 * k}}{${4 * k}} = \\frac{1}{2}$ și $\\frac{OG}{OD} = \\frac{${k}}{${3 * k}} = \\frac{1}{3}$.`,
    ),
    verify: () => same(dist(p.G, p.B) * 3, dist(p.B, p.D)) && same(dist(p.O, p.G) * 6, dist(p.B, p.D)) && same(dist(p.G, p.B) * 2, dist(p.G, p.D)) && same(dist(p.O, p.G) * 3, dist(p.O, p.D)),
    fig: draw(p, { s: 'A-B-C-D-A A-C B-D A-E', dot: 'O G', l: { O: 'n', G: 's' } }),
  }
}

/** p. 120, ex. 11: the right trapezoid with AC ⊥ BC from its midline */
export function midlineRight60(rng: Rng): Made {
  const k = int(rng, 4, 14), m = 3.5 * k, p = rt(k)
  return {
    text: `În trapezul dreptunghic $ABCD$, $AB \\parallel CD$, cu $${ang('A')} = ${ang('D')} = 90^\\circ$ și $${ang('B')} = 60^\\circ$, avem $AC \\perp BC$. Dacă lungimea liniei mijlocii a trapezului este egală cu $${n(m)}$ cm, calculați lungimile bazelor trapezului.`,
    solution: lines(
      `Notăm $BC = 2x$. În triunghiul $ABC$, dreptunghic în $C$, cu $${ang('B')} = 60^\\circ$: $AB = 2 \\cdot BC = 4x$. Ducem $CE \\perp AB$: $EB = \\frac{BC}{2} = x$ și $DC = AE = AB - EB = 3x$.`,
      `Linia mijlocie: $\\frac{AB + DC}{2} = \\frac{4x + 3x}{2} = \\frac{7x}{2} = ${n(m)}$, deci $x = ${n(m)} \\cdot 2 : 7 = ${k}$.`,
      `$AB = 4 \\cdot ${k} = ${4 * k}$ cm și $DC = 3 \\cdot ${k} = ${3 * k}$ cm.`,
    ),
    verify: () => same(at(p, 'ACB'), 90) && same(at(p, 'ABC'), 60) && same((dist(p.A, p.B) + dist(p.D, p.C)) / 2, m) && same(dist(p.A, p.B), 4 * k) && same(dist(p.D, p.C), 3 * k),
    fig: draw(p, { s: 'A-B-C-D-A A-C', ra: ['DAB', 'ADC', 'ACB'], ang: ['ABC'] }),
  }
}

// ───────────────────────────── lesson 9, level 3 ─────────────────────────────

/** p. 120, ex. 12: AC ≡ BC and ∠B = 60° in a right trapezoid, PQ given */
export function equilateralRightTrapezoid(rng: Rng): Made {
  const q = int(rng, 2, 20)
  const p: Pts = { D: [0, 0], C: [2 * q, 0], A: [0, -2 * q * S3], B: [4 * q, -2 * q * S3] }
  p.P = mid(p.A, p.C); p.Q = mid(p.B, p.D)
  return {
    text: `În trapezul dreptunghic $ABCD$ cu $AB \\parallel CD$, $AB > CD$, $AC \\equiv BC$ și $${ang('B')} = 60^\\circ$, se cunoaște lungimea segmentului care unește mijloacele diagonalelor, $PQ = ${q}$ cm. Aflați lungimile bazelor și perimetrul triunghiului $ABC$.`,
    solution: lines(
      `Triunghiul $ABC$ are $AC = BC$ și $${ang('B')} = 60^\\circ$, deci este echilateral: $AB = BC = AC$.`,
      `$PQ = \\frac{AB - DC}{2}$, deci $AB - DC = 2 \\cdot ${q} = ${2 * q}$ cm. Ducem $CE \\perp AB$: $AECD$ este dreptunghi, $EB = AB - DC = ${2 * q}$ cm. $CE$ este înălțime și mediană în triunghiul echilateral, deci $EB = \\frac{AB}{2}$ și $AB = 2 \\cdot ${2 * q} = ${4 * q}$ cm.`,
      `$DC = AB - ${2 * q} = ${2 * q}$ cm. $P_{\\triangle ABC} = 3 \\cdot AB = ${12 * q}$ cm.`,
    ),
    verify: () => same(dist(p.P, p.Q), q) && same(dist(p.A, p.C), dist(p.B, p.C)) && same(at(p, 'ABC'), 60) && same(dist(p.A, p.B), 4 * q) && same(dist(p.D, p.C), 2 * q)
      && same(dist(p.A, p.B) + dist(p.B, p.C) + dist(p.C, p.A), 12 * q),
    fig: draw(p, { s: 'A-B-C-D-A A-C B-D', dot: 'P Q', l: { P: 'n', Q: 's' }, ra: ['DAB', 'ADC'] }),
  }
}

/** p. 120, ex. 13: AC ⊥ BC and ∠B = 60°, EF between the diagonals given */
export function segmentOnMidline(rng: Rng): Made {
  const e = int(rng, 2, 25), k = 2 * e, p = rt(k)
  const M = mid(p.A, p.D), N = mid(p.B, p.C), E = meet(M, N, p.A, p.C), F = meet(M, N, p.B, p.D)
  return {
    text: `În trapezul dreptunghic $ABCD$, $AB \\parallel CD$, $${ang('B')} = 60^\\circ$, $AC \\perp BC$, se cunoaște lungimea segmentului de pe linia mijlocie cuprins între diagonale, $EF = ${e}$ cm. Calculați lungimile bazelor trapezului.`,
    solution: lines(
      `$EF = \\frac{AB - DC}{2}$, deci $AB - DC = 2 \\cdot ${e} = ${2 * e}$ cm.`,
      `În triunghiul $ABC$, dreptunghic în $C$, $${ang('B')} = 60^\\circ$: $AB = 2 \\cdot BC$. Dacă $CE' \\perp AB$, $E' \\in AB$, atunci $E'B = \\frac{BC}{2} = \\frac{AB}{4}$ și $AB - DC = E'B$ (dreptunghiul $AE'CD$).`,
      `$\\frac{AB}{4} = ${2 * e}$, deci $AB = ${8 * e}$ cm și $DC = ${8 * e} - ${2 * e} = ${6 * e}$ cm.`,
    ),
    verify: () => same(dist(E, F), e) && same(dist(p.A, p.B), 8 * e) && same(dist(p.D, p.C), 6 * e) && same(at(p, 'ACB'), 90) && same(at(p, 'ABC'), 60),
    fig: draw({ ...p, M, N, E, F }, { s: 'A-B-C-D-A M-N A-C B-D', ra: ['DAB', 'ADC'], l: { E: 'n', F: 's' } }),
  }
}

/** p. 120, ex. 14 and 16: AD ≡ DC ≡ BC and ∠B = 60°, the midline given */
export function isoscelesMidline(rng: Rng): Made {
  const j = int(rng, 2, 20), s = 2 * j, m = 3 * j
  const p: Pts = { A: [0, 0], B: [2 * s, 0], C: [1.5 * s, (S3 * s) / 2], D: [0.5 * s, (S3 * s) / 2] }
  p.M = mid(p.A, p.D); p.N = mid(p.B, p.C)
  return {
    text: `Trapezul isoscel $ABCD$, $AB \\parallel CD$, $AB > CD$, are $AD \\equiv DC \\equiv BC$ și $${ang('B')} = 60^\\circ$. Dacă lungimea liniei mijlocii $MN$ este de ${m} cm, calculați perimetrul trapezului.`,
    solution: lines(
      `Notăm $AD = DC = BC = x$. Ducem $CE \\perp AB$, $E \\in AB$. În triunghiul $CEB$, $${ang('B')} = 60^\\circ$, deci $${ang('BCE')} = 30^\\circ$ și $EB = \\frac{BC}{2} = \\frac{x}{2}$. Trapezul fiind isoscel, $AB = DC + 2 \\cdot EB = x + x = 2x$.`,
      `Linia mijlocie: $MN = \\frac{AB + DC}{2} = \\frac{2x + x}{2} = \\frac{3x}{2} = ${m}$, deci $x = ${m} \\cdot 2 : 3 = ${s}$ cm.`,
      `$P_{ABCD} = AB + BC + CD + DA = ${2 * s} + ${s} + ${s} + ${s} = ${5 * s}$ cm.`,
    ),
    verify: () => same(dist(p.M, p.N), m) && same(at(p, 'ABC'), 60) && same(dist(p.A, p.D), s) && same(dist(p.D, p.C), s) && same(dist(p.B, p.C), s)
      && same(dist(p.A, p.B) + dist(p.B, p.C) + dist(p.C, p.D) + dist(p.D, p.A), 5 * s),
    fig: draw(p, { s: 'A-B-C-D-A M-N', ang: ['ABC'] }),
  }
}

/** p. 120, ex. 15: MP ≡ PQ ≡ QN on the midline */
export function threeEqualParts(rng: Rng): Made {
  const q = int(rng, 2, 20), v = pick(rng, ['PQ', 'MN'] as const)
  const f = cut(4 * q, 2 * q)
  return {
    text: `În trapezul $ABCD$, $AB \\parallel CD$, $AB > CD$, $MN$ este linia mijlocie. Știind că $MN \\cap AC = \\{P\\}$, $MN \\cap BD = \\{Q\\}$, $MP \\equiv PQ \\equiv QN$ și ${v === 'PQ' ? `$PQ = ${q}$ cm` : `$MN = ${3 * q}$ cm`}, aflați lungimile bazelor trapezului.`,
    solution: lines(
      `$MP = \\frac{DC}{2}$ (linie mijlocie în triunghiul $ADC$) și $PQ = \\frac{AB - DC}{2}$.`,
      v === 'PQ'
        ? `$MP = PQ = QN = ${q}$ cm, deci $MN = 3 \\cdot ${q} = ${3 * q}$ cm.`
        : `$MP = PQ = QN$ și $MN = MP + PQ + QN = 3 \\cdot PQ = ${3 * q}$ cm, deci $MP = PQ = QN = ${q}$ cm.`,
      `$DC = 2 \\cdot MP = ${2 * q}$ cm, iar $AB - DC = 2 \\cdot PQ = ${2 * q}$ cm, deci $AB = ${4 * q}$ cm.`,
    ),
    verify: () => f.ok() && same(dist(f.M, f.P), dist(f.P, f.Q)) && same(dist(f.P, f.Q), dist(f.Q, f.N)) && same(dist(f.P, f.Q), q) && same(dist(f.M, f.N), 3 * q),
    fig: f.fig,
  }
}

/** p. 120, ex. 17 (Supermate): CD a median, E its midpoint, AE meets BC in F */
export function medianMidpointThird(rng: Rng): Made {
  const k = int(rng, 2, 30), v = pick(rng, ['CF', 'both'] as const)
  const p: Pts = { A: [1.4, 3.4], B: [0, 0], C: [5.5, 0] }
  p.D = mid(p.A, p.B); p.E = mid(p.C, p.D); p.F = meet(p.A, p.E, p.B, p.C)
  return {
    text: `În triunghiul $ABC$, $CD$ este mediană, $D \\in AB$, iar $E$ este mijlocul lui $CD$. Dacă $AE \\cap BC = \\{F\\}$ și $BC = ${3 * k}$ cm, calculați lungimea segmentului $CF$${v === 'both' ? ' și a segmentului $FB$' : ''}.`,
    solution: lines(
      `Fie $G$ mijlocul lui $BF$. În triunghiul $ABF$, $D$ este mijlocul lui $AB$ și $G$ mijlocul lui $BF$, deci $DG \\parallel AF$ (linie mijlocie) și $DG = \\frac{AF}{2}$.`,
      `În triunghiul $CDG$, $E$ este mijlocul lui $CD$ și $EF \\parallel DG$ (căci $EF$ este pe $AF$), deci $F$ este mijlocul lui $CG$: $CF = FG$.`,
      `Așadar $CF = FG = GB$, adică $BC = 3 \\cdot CF$, de unde $CF = ${3 * k} : 3 = ${k}$ cm${v === 'both' ? ` și $FB = 2 \\cdot CF = ${2 * k}$ cm` : ''}.`,
    ),
    verify: () => same(dist(p.C, p.F) * 3, dist(p.B, p.C)) && same(dist(p.F, p.B), 2 * dist(p.C, p.F)),
    fig: draw(p, { s: 'A-B-C-A C-D A-F', dot: 'E', l: { E: 'se' } }),
  }
}

/** p. 122, test, III. 3, with numbers: CD = 2·AB, E the midpoint of CD, F = AC ∩ BE */
export function parallelogramDiagonals(rng: Rng): Made {
  const pp = int(rng, 3, 14), q = int(rng, 3, 14), th = 70
  const u: Pt = [1, 0], vv: Pt = [Math.cos(rad(th)), Math.sin(rad(th))]
  const A: Pt = [-pp * u[0], -pp * u[1]], C: Pt = [pp * u[0], pp * u[1]], B: Pt = [q * vv[0], q * vv[1]], E: Pt = [-q * vv[0], -q * vv[1]]
  const D: Pt = [2 * E[0] - C[0], 2 * E[1] - C[1]]
  const p: Pts = { A, B, C, D, E, F: [0, 0] }
  return {
    text: `În trapezul $ABCD$, cu $AB \\parallel CD$ și $CD = 2 \\cdot AB$, $E$ este mijlocul laturii $CD$, iar $F$ este intersecția diagonalei $AC$ cu segmentul $BE$. Dacă $AC = ${2 * pp}$ cm și $BE = ${2 * q}$ cm, aflați lungimile segmentelor $AF$ și $FE$.`,
    solution: lines(
      `$E$ este mijlocul lui $CD$, deci $EC = \\frac{CD}{2} = AB$. Cum $AB \\parallel EC$ și $AB = EC$, patrulaterul $ABCE$ este paralelogram.`,
      `Diagonalele paralelogramului se înjumătățesc, deci $F$ este mijlocul lui $AC$ și al lui $BE$.`,
      `$AF = \\frac{AC}{2} = ${pp}$ cm și $FE = \\frac{BE}{2} = ${q}$ cm.`,
    ),
    verify: () => same(dist(D, C), 2 * dist(A, B)) && parallel(A, B, D, C) && same(dist(A, C), 2 * pp) && same(dist(B, E), 2 * q) && same(dist(A, p.F), pp) && same(dist(p.F, E), q)
      && same(dist(E, D), dist(E, C)),
    fig: draw(p, { s: 'A-B-C-D-A A-C B-E', dot: 'F', l: { F: 'n' } }),
  }
}

/** p. 122, test, III. 4: the midpoints of the diagonals */
export function diagonalMidpoints(rng: Rng): Made {
  const v = pick(rng, ['MN', 'CD'] as const)
  const s = int(rng, 2, 14), dc = int(rng, 4, 30), ab = dc + 2 * s
  const p = trapAB(ab, dc)
  p.M = mid(p.A, p.C); p.N = mid(p.B, p.D)
  const intro = 'Se consideră trapezul $ABCD$, $AB \\parallel CD$, $AB > CD$, iar $M$ și $N$ sunt mijloacele diagonalelor $AC$, respectiv $BD$.'
  const why = `Segmentul care unește mijloacele diagonalelor are lungimea $MN = \\frac{AB - CD}{2}$.`
  return {
    text: v === 'MN' ? `${intro} Dacă $AB = ${ab}$ cm și $CD = ${dc}$ cm, calculați lungimea segmentului $MN$.` : `${intro} Dacă $AB = ${ab}$ cm și $MN = ${s}$ cm, calculați lungimea bazei $CD$.`,
    solution: v === 'MN'
      ? lines(why, `$MN = \\frac{${ab} - ${dc}}{2} = ${s}$ cm.`)
      : lines(why, `$AB - CD = 2 \\cdot MN = ${2 * s}$, deci $CD = ${ab} - ${2 * s} = ${dc}$ cm.`),
    verify: () => same(dist(p.M, p.N), s) && parallel(p.M, p.N, p.A, p.B),
    fig: draw(p, { s: 'A-B-C-D-A A-C B-D', dot: 'M N', l: { M: 'n', N: 'n' } }),
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-n-trapezoid', label: 'Trapezul (Mate 2000+)', topic: 'Geometrie', joins: 'vii-trapezoid',
    forms: {
      1: [bcEqualsCd, rightBcCd, inverseAngles, heightFoot, rightObtuse, acPerpBc, bdBisector, orthodiagonalHeight],
      2: [halfHexagon, bisectorsTrapezoid, medialTrapezoid, equilateralCut, orthodiagonalSegment, diffBases],
      3: [perpendicularToDiagonal, rhombusAdcm, bisectorsMidline, isoscelesDiagonalAngle, midlinePerimeterBase],
    },
  },
  {
    id: 'vii-m2000-n-midline', label: 'Linia mijlocie în trapez (Mate 2000+)', topic: 'Geometrie', joins: 'vii-trapezoid-midline',
    forms: {
      1: [mixedUnits, basesFromMidlineSegment, bigBaseFromSmall, smallBaseFromBig],
      2: [equilateralMidline, areaMidline, medianAndMidline, centroidParallel, parallelogramMedian, midlineRight60],
      3: [equilateralRightTrapezoid, segmentOnMidline, isoscelesMidline, threeEqualParts, medianMidpointThird, parallelogramDiagonals, diagonalMidpoints],
    },
  },
]
