// Grade VII geometry after the workbook "Mate 2000+ Consolidare", part I, photographed by the user on 18 December 2026
// (`Mate2000+ Consolidare partea I\Geometrie`, quadrilaterals): lesson 5 "Rombul" (pp. 105–108, ex. 1–33, self-assessment
// pp. 107–108), lesson 6 "Pătratul" (pp. 109–114, ex. 1–27, tests 1–6 pp. 111–112, self-assessment pp. 113–114) and
// lesson 7 "Centrul de simetrie și axe de simetrie" (pp. 115–116, ex. 1–19). Three kinds with `joins`: the forms are
// appended to `vii-rhombus` (lesson 5) and `vii-square` (lessons 6 and 7; `vii-m2000-m-symmetry`, joined to the square,
// holds the symmetry forms, and ex. 14 / 17 on a line through the centre of a rectangle / rhombus is in the rhombus kind).
// Levels by the stars of the book (* → 1, ** → 2, *** and **** → 3; tests and self-assessments, which have no stars → 3).
// The books's proofs are turned into number versions only where the answer is sure (an angle, a perimeter, a length).
// Left out: ex. 1 and 7 (a construction, a proof with no number), ex. 8 (rhombus ABEC from the median, a proof),
// ex. 12, 13, 21 and 22 (proofs), ex. 24, 25, 27, 31–33 of the rhombus; ex. 7, 12, 15, 17, 20–23, 25, 26 (Supermate, same
// theorem as the square of ex. 19) and 27 of the square (ex. 27 and test 6.1 are `vii-square` `equilateralInside` of
// lesson 5.6, ex. 8 is `equilateralOutside`); tests 1.1, 1.3, 2.1, 2.3, 3.3, 4.1, 4.3, 5.1, 5.3, 6.2, 6.3 (proofs with no
// number); lesson 7 ex. 1, 3, 4, 7, 9–13, 15, 16, 18, 19 (constructions and proofs). Number versions: the sides and the
// diagonals (rhombus: ex. 3, 5, 9, 14, 15, 16, 20, 23, 28, 29, 30, tests 5.2-like angles, self-assessment I.4–I.6, II.1,
// II.2, II.4), the square (ex. 1–6, 9–11, 13, 14/19/26, 16, 18/III.1, 24, test 3.1, self-assessment I.4–I.6, II.1–II.4),
// lesson 7 (ex. 2, 5, 6, 8, 14, 17).
// Mistakes in the book: p. 113, self-assessment II.3 (square ABCD, M ∈ CD, MB = 18 cm, DM = 3 cm, ∢MBC = 30°) is
// inconsistent: ∢MBC = 30° gives MC = 9 and BC = 9√3 ≈ 15,6, so DM would be 6,6, not 3 (the form `squareThirty` gives
// the consistent version). Nothing else was found; compared with the book's answers (pp. 185-187, 19 Dec): all numeric forms agree.
// Figures: drawn by each form from the numbers of the statement, except where the figure would give the answer (the
// nature of the quadrilateral asked, the length equal to a given one); those forms set `noFig`.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { int, pick, type Rng } from './tex'
import { close, lines } from './grade7puisor5'
import { plane, type Fig, type Pt } from '../models/figure'

type Pts = Record<string, Pt>
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
/** 12, 7{,}5 */
const fmt = (x: number) => {
  const r = Math.round(x * 100) / 100
  return Number.isInteger(r) ? `${r}` : `${r}`.replace('.', '{,}')
}
const ang = (s: string) => `\\angle ${s}`
/** 45^\circ, 67^\circ 30' */
const dd = (x: number) => {
  const r = Math.round(x * 2) / 2
  return Number.isInteger(r) ? `${r}^\\circ` : `${Math.floor(r)}^\\circ 30'`
}
const rad = (d: number) => (d * Math.PI) / 180
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
const midp = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
/** the angle u-w-v at w, in degrees */
const angAt = (u: Pt, w: Pt, v: Pt) => {
  const t = Math.atan2(u[1] - w[1], u[0] - w[0]) - Math.atan2(v[1] - w[1], v[0] - w[0])
  const d = Math.abs((t * 180) / Math.PI) % 360
  return d > 180 ? 360 - d : d
}
const angOf = (p: Pts, n: string) => angAt(p[n[0]], p[n[1]], p[n[2]])
const dot = (a: Pt, b: Pt, c: Pt) => (b[0] - a[0]) * (c[0] - a[0]) + (b[1] - a[1]) * (c[1] - a[1])
const sqrt = (k: number, r: number) => `${k === 1 ? '' : k}\\sqrt{${r}}`
/** the figure at most about 130 px high and 170 px wide */
function draw(p: Pts, more: Omit<Fig, 'w' | 'h' | 'p'> = {}): Fig {
  const xs = Object.values(p).map((q) => q[0]), ys = Object.values(p).map((q) => q[1])
  const aspect = (Math.max(...ys) - Math.min(...ys) || 1) / (Math.max(...xs) - Math.min(...xs) || 1)
  return plane(p, Math.round(clamp(20 + 125 / aspect, 48, 170)), more)
}
/** the rhombus of side s and ∡A = a, with the centre O: A and C on the horizontal, B and D on the vertical */
const rh = (a: number, s = 1): Pts => ({
  A: [-s * Math.cos(rad(a / 2)), 0], B: [0, -s * Math.sin(rad(a / 2))], C: [s * Math.cos(rad(a / 2)), 0], D: [0, s * Math.sin(rad(a / 2))], O: [0, 0],
})
const ren = (p: Pts, m: Record<string, string>): Pts => Object.fromEntries(Object.entries(p).map(([k, v]) => [m[k] ?? k, v]))
const square = (s: number): Pts => ({ A: [0, 0], B: [s, 0], C: [s, s], D: [0, s] })
/** the rectangle with AB = a, AD = b */
const rect = (a: number, b: number): Pts => ({ A: [0, 0], B: [a, 0], C: [a, b], D: [0, b] })
const isRhombus = (v: Pt[]) => v.every((q, i) => close(dist(q, v[(i + 1) % 4]), dist(v[0], v[1])))
const isRightAt = (v: Pt[], i: number) => Math.abs(dot(v[i], v[(i + 1) % 4], v[(i + 3) % 4])) < 1e-9
const isSquare = (v: Pt[]) => isRhombus(v) && isRightAt(v, 0)
const isRectangle = (v: Pt[]) => [0, 1, 2, 3].every((i) => isRightAt(v, i))
const reflect = (q: Pt, a: Pt, b: Pt): Pt => {
  const dx = b[0] - a[0], dy = b[1] - a[1], k = ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy)
  const f: Pt = [a[0] + k * dx, a[1] + k * dy]
  return [2 * f[0] - q[0], 2 * f[1] - q[1]]
}

/** right triangles with whole sides, legs up to 60, both ways round */
const TRIPLES: [number, number, number][] = []
for (let x = 3; x <= 60; x++) {
  for (let y = 3; y <= 60; y++) {
    const z = Math.round(Math.hypot(x, y))
    if (z * z === x * x + y * y) TRIPLES.push([x, y, z])
  }
}

const DIAGS = 'Diagonalele rombului sunt perpendiculare, se înjumătățesc și sunt bisectoarele unghiurilor rombului.'
const SQP = 'Pătratul are toate laturile congruente și toate unghiurile drepte; diagonalele lui sunt congruente, perpendiculare, se înjumătățesc și sunt bisectoarele unghiurilor.'

// ═════════════════════════════════════════ lesson 5, the rhombus ═════════════════════════════════════════

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 105, ex. 3: ∡NMP = 30°, NO = t, NQ < MP: the side and the perimeter */
export function halfAngleDiagonal(rng: Rng): Made {
  const t = int(rng, 2, 30), nm = pick(rng, ['MNPQ', 'ABCD', 'EFGH', 'KLMN'])
  const [M, N, P, Q] = nm.split('')
  const p = ren(rh(60, 2 * t), { A: M, B: N, C: P, D: Q })
  return {
    text: `În rombul $${nm}$, $${ang(N + M + P)} = 30^\\circ$, $\\{O\\} = ${M}${P} \\cap ${N}${Q}$ și $${N}O = ${t}$ cm, cu $${N}${Q} < ${M}${P}$. Aflați perimetrul rombului.`,
    solution: lines(
      DIAGS,
      `Diagonala $${M}${P}$ este bisectoarea unghiului $${Q}${M}${N}$: $${ang(N + M + Q)} = 2 \\cdot 30^\\circ = 60^\\circ$.`,
      `$${M}${N} = ${M}${Q}$ (laturi ale rombului), deci triunghiul $${M}${N}${Q}$ este isoscel cu un unghi de $60^\\circ$, adică echilateral: $${N}${Q} = ${M}${N} = ${M}${Q}$.`,
      `Diagonalele se înjumătățesc: $${N}${Q} = 2 \\cdot ${N}O = 2 \\cdot ${t} = ${2 * t}$ cm, deci latura rombului este $${2 * t}$ cm.`,
      `$P_{${nm}} = 4 \\cdot ${2 * t} = ${8 * t}$ cm.`,
    ),
    verify: () => close(angOf(p, N + M + P), 30) && close(dist(p[N], p.O), t) && dist(p[N], p[Q]) < dist(p[M], p[P]) && close(4 * dist(p[M], p[N]), 8 * t),
    fig: draw(p, { s: `${M}-${N}-${P}-${Q}-${M} ${M}-${P} ${N}-${Q}`, dot: 'O', ang: [N + M + P] }),
  }
}

/** p. 105, ex. 4 and 6: the perimeter of a rhombus equals that of a rectangle, an equilateral or an isosceles triangle */
export function perimeterEqual(rng: Rng): Made {
  const kind = int(rng, 0, 2)
  let what = '', P = 0, how = ''
  if (kind === 0) {
    const a = int(rng, 2, 30), b = int(rng, 2, 30)
    what = `Un dreptunghi cu dimensiunile egale cu $${a}$ cm și $${b}$ cm`
    P = 2 * (a + b)
    how = `$P_{\\text{dreptunghi}} = 2 \\cdot (${a} + ${b}) = ${P}$ cm.`
  } else if (kind === 1) {
    const t = 2 * int(rng, 2, 20)
    what = `Un triunghi echilateral cu latura egală cu $${t}$ cm`
    P = 3 * t
    how = `$P_{\\text{triunghi}} = 3 \\cdot ${t} = ${P}$ cm.`
  } else {
    const a = int(rng, 3, 20), b = int(rng, 2, 2 * a - 1)
    what = `Un triunghi isoscel cu laturile congruente de $${a}$ cm și baza de $${b}$ cm`
    P = 2 * a + b
    how = `$P_{\\text{triunghi}} = ${a} + ${a} + ${b} = ${P}$ cm.`
  }
  return {
    text: `${what} are perimetrul egal cu perimetrul unui romb. Calculați lungimea laturii rombului.`,
    solution: lines(how, `Laturile rombului sunt congruente, deci $\\ell = P : 4 = ${P} : 4 = ${fmt(P / 4)}$ cm.`),
    verify: () => close(4 * (P / 4), P) && P > 0,
    noFig: true,
  }
}

/** p. 105, ex. 7: ADC and ABC equilateral with the same side */
export function twoEquilateral(rng: Rng): Made {
  const a = int(rng, 2, 40), h = (a * Math.sqrt(3)) / 2
  const p: Pts = { A: [0, 0], D: [a / 2, h], C: [a, 0], B: [a / 2, -h] }
  return {
    text: `Triunghiurile $ADC$ și $ABC$ sunt echilaterale, cu latura de $${a}$ cm. Stabiliți natura patrulaterului convex $ADCB$, apoi aflați perimetrul și măsurile unghiurilor lui.`,
    solution: lines(
      `$AD = DC = CA = ${a}$ cm și $AB = BC = CA = ${a}$ cm, deci $AD = DC = CB = BA = ${a}$ cm: patrulaterul $ADCB$ are toate laturile congruente, deci este romb.`,
      `$P_{ADCB} = 4 \\cdot ${a} = ${4 * a}$ cm.`,
      `Triunghiurile sunt echilaterale, deci $${ang('ADC')} = ${ang('ABC')} = 60^\\circ$, iar $${ang('DAB')} = ${ang('DAC')} + ${ang('CAB')} = 60^\\circ + 60^\\circ = 120^\\circ$ și la fel $${ang('DCB')} = 120^\\circ$.`,
    ),
    verify: () => {
      const v = [p.A, p.D, p.C, p.B]
      return isRhombus(v) && close(dist(p.A, p.C), a) && close(angOf(p, 'DAB'), 120) && close(angOf(p, 'ADC'), 60) && close(angOf(p, 'DCB'), 120) && close(angOf(p, 'CBA'), 60)
    },
    noFig: true,
  }
}

/** p. 105, ex. 9 and 17, p. 107 II.4: the small diagonal equals the side */
export function diagonalEqualsSide(rng: Rng): Made {
  const s = int(rng, 3, 40)
  const p = rh(60, s)
  if (rng() < 0.5) {
    return {
      text: `Perimetrul unui romb este egal cu $${4 * s}$ cm, iar lungimea diagonalei mici este egală cu $${s}$ cm. Determinați măsurile unghiurilor rombului.`,
      solution: lines(
        `Latura rombului este $${4 * s} : 4 = ${s}$ cm, adică este egală cu diagonala mică.`,
        `Diagonala mică și două laturi ale rombului formează un triunghi cu toate laturile de $${s}$ cm, deci echilateral: unghiul rombului opus diagonalei mici are $60^\\circ$.`,
        `Unghiurile opuse sunt congruente, iar cele alăturate sunt suplementare: $${ang('A')} = ${ang('C')} = 60^\\circ$ și $${ang('B')} = ${ang('D')} = 180^\\circ - 60^\\circ = 120^\\circ$.`,
      ),
      verify: () => close(4 * dist(p.A, p.B), 4 * s) && close(dist(p.B, p.D), s) && close(angOf(p, 'DAB'), 60) && close(angOf(p, 'ABC'), 120),
      noFig: true,
    }
  }
  return {
    text: `Un romb $ABCD$ are latura de $${s}$ cm, congruentă cu diagonala mică $BD$. Aflați măsurile unghiurilor rombului și măsura unghiului format de cealaltă diagonală, $AC$, cu laturile rombului.`,
    solution: lines(
      `$AB = AD = BD = ${s}$ cm, deci triunghiul $ABD$ este echilateral și $${ang('BAD')} = 60^\\circ$.`,
      `$${ang('A')} = ${ang('C')} = 60^\\circ$ și $${ang('B')} = ${ang('D')} = 180^\\circ - 60^\\circ = 120^\\circ$.`,
      `Diagonala $AC$ este bisectoarea unghiului $A$: $${ang('CAB')} = ${ang('CAD')} = 60^\\circ : 2 = 30^\\circ$.`,
    ),
    verify: () => close(dist(p.A, p.B), s) && close(dist(p.B, p.D), s) && close(angOf(p, 'DAB'), 60) && close(angOf(p, 'CAB'), 30),
    noFig: true,
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 105, ex. 14: the centroids of ABD and BDC and the quadrilateral DEBF */
export function centroidsRhombus(rng: Rng): Made {
  let u = int(rng, 1, 8), p = int(rng, 2, 12)
  while (u === p) p = int(rng, 2, 12)
  const P: Pts = { A: [-3 * u, 0], B: [0, -p], C: [3 * u, 0], D: [0, p], O: [0, 0], E: [-u, 0], F: [u, 0] }
  return {
    text: `Fie $ABCD$ un romb de centru $O$, cu $AC = ${6 * u}$ cm și $BD = ${2 * p}$ cm. Știind că $E$ este centrul de greutate al triunghiului $ABD$ și $F$ centrul de greutate al triunghiului $BDC$, stabiliți natura patrulaterului $DEBF$ și calculați lungimea diagonalei $EF$ și aria patrulaterului $DEBF$.`,
    solution: lines(
      `$O$ este mijlocul lui $[BD]$ și al lui $[AC]$; $AO = CO = ${6 * u} : 2 = ${3 * u}$ cm.`,
      `Centrul de greutate se află pe mediană, la o treime de bază: $E$ este pe mediana $AO$ a triunghiului $ABD$, cu $OE = AO : 3 = ${u}$ cm; la fel $F$ este pe mediana $CO$ a triunghiului $BDC$, cu $OF = CO : 3 = ${u}$ cm.`,
      `Diagonalele $BD$ și $EF$ au același mijloc $O$ și sunt perpendiculare (căci $E$ și $F$ sunt pe $AC \\perp BD$): patrulaterul $DEBF$ este romb.`,
      `$EF = OE + OF = ${u} + ${u} = ${2 * u}$ cm, iar $\\mathcal{A}_{DEBF} = \\frac{BD \\cdot EF}{2} = \\frac{${2 * p} \\cdot ${2 * u}}{2} = ${2 * p * u}$ $\\text{cm}^2$.`,
    ),
    verify: () => {
      const cen = (x: Pt, y: Pt, z: Pt): Pt => [(x[0] + y[0] + z[0]) / 3, (x[1] + y[1] + z[1]) / 3]
      const e = cen(P.A, P.B, P.D), f = cen(P.B, P.C, P.D)
      return close(e[0], P.E[0]) && close(f[0], P.F[0]) && isRhombus([P.D, e, P.B, f]) && close(dist(e, f), 2 * u) && close((dist(P.B, P.D) * dist(e, f)) / 2, 2 * p * u)
    },
    fig: draw(P, { s: 'A-B-C-D-A A-C B-D', dot: 'O E F' }),
  }
}

/** p. 105, ex. 15 and p. 110, ex. 16 for the rhombus: B and C reflected in A */
export function symmetricRhombus(rng: Rng): Made {
  const x = int(rng, 20, 300) / 10, b = 0.6 * x, c = 0.8 * x
  const P: Pts = { A: [0, 0], B: [b, 0], C: [0, c], D: [-b, 0], E: [0, -c] }
  return {
    text: `Se consideră triunghiul dreptunghic $ABC$, $${ang('A')} = 90^\\circ$ și $BC = ${fmt(x)}$ cm. Știind că $D$ este simetricul lui $B$ față de $A$ și $E$ este simetricul lui $C$ față de $A$, arătați că $BCDE$ este romb și calculați perimetrul său.`,
    solution: lines(
      `$A$ este mijlocul lui $[BD]$ și al lui $[CE]$, deci diagonalele patrulaterului $BCDE$ se înjumătățesc: $BCDE$ este paralelogram.`,
      `$BD$ și $CE$ sunt pe catetele perpendiculare $AB$ și $AC$, deci $BD \\perp CE$. Un paralelogram cu diagonalele perpendiculare este romb.`,
      `Latura rombului este $BC = ${fmt(x)}$ cm, deci $P_{BCDE} = 4 \\cdot ${fmt(x)} = ${fmt(4 * x)}$ cm.`,
    ),
    verify: () => isRhombus([P.B, P.C, P.D, P.E]) && close(dist(P.B, P.C), x) && close(dist(P.A, P.B), dist(P.A, P.D)) && close(4 * dist(P.B, P.C), 4 * x),
    fig: draw(P, { s: 'B-C-D-E-B B-D C-E', ra: ['BAC'] }),
  }
}

/** p. 105, ex. 16: ABCD parallelogram with BD ⊥ AD, M and N the midpoints of AB and DC: BMDN is a rhombus */
export function halfParallelogram(rng: Rng): Made {
  const z = int(rng, 6, 40), x = int(rng, Math.ceil(z / 3), z - 2), y = Math.sqrt(z * z - x * x)
  const P: Pts = { A: [x, 0], B: [0, y], C: [-x, y], D: [0, 0], M: [x / 2, y / 2], N: [-x / 2, y / 2] }
  return {
    text: `În paralelogramul $ABCD$ se știe că $BD \\perp AD$, $AB = ${z}$ cm și $AD = ${x}$ cm. Notăm cu $M$ și $N$ mijloacele laturilor $AB$ și, respectiv, $DC$. Arătați că $BMDN$ este romb și calculați perimetrul lui și lungimea segmentului $MN$.`,
    solution: lines(
      `$BM = AB : 2 = ${fmt(z / 2)}$ cm și $DN = DC : 2 = AB : 2 = ${fmt(z / 2)}$ cm, iar $BM \\parallel DN$ (pe $AB \\parallel DC$): $BMDN$ este paralelogram.`,
      `Triunghiul $ABD$ este dreptunghic în $D$ și $DM$ este mediana corespunzătoare ipotenuzei $AB$, deci $DM = AB : 2 = ${fmt(z / 2)}$ cm $= BM$. Un paralelogram cu două laturi consecutive congruente este romb.`,
      `$P_{BMDN} = 4 \\cdot ${fmt(z / 2)} = ${2 * z}$ cm.`,
      `$M$ și $N$ sunt mijloacele laturilor $AB$ și $DC$ ale paralelogramului, deci $AMND$ este paralelogram și $MN = AD = ${x}$ cm.`,
    ),
    verify: () => {
      const v = [P.B, P.M, P.D, P.N]
      return close(dot(P.D, P.B, P.A), 0) && close(dist(P.A, P.B), z) && close(dist(P.A, P.D), x) && isRhombus(v) && close(4 * dist(P.B, P.M), 2 * z) && close(dist(P.M, P.N), x)
    },
    fig: draw(P, { s: 'A-B-C-D-A B-D M-N', ra: ['BDA'] }),
  }
}

/** p. 106, ex. 20: the rectangle with M and N the midpoints of AB and DC, Q = MC ∩ NB, P = AN ∩ DM: MQNP is a rhombus */
export function rectangleMidRhombus(rng: Rng): Made {
  const t = pick(rng, TRIPLES.filter((w) => w[0] <= 30 && w[1] <= 30)), x = t[0], y = t[1], z = t[2]
  const P: Pts = { A: [0, 0], B: [2 * x, 0], C: [2 * x, y], D: [0, y], M: [x, 0], N: [x, y], P: [x / 2, y / 2], Q: [(3 * x) / 2, y / 2] }
  return {
    text: `Se consideră dreptunghiul $ABCD$ cu $AB = ${2 * x}$ cm și $BC = ${y}$ cm. Fie $M$ și $N$ mijloacele laturilor $AB$ și $DC$, $\\{Q\\} = MC \\cap NB$ și $\\{P\\} = AN \\cap DM$. Arătați că $MQNP$ este romb și calculați perimetrul său.`,
    solution: lines(
      `$AM = DN = ${x}$ cm și $AM \\parallel DN$, iar $${ang('A')} = 90^\\circ$: $AMND$ este dreptunghi. Diagonalele lui, $AN$ și $DM$, sunt congruente și se înjumătățesc în $P$. La fel, $MBCN$ este dreptunghi, cu diagonalele $MC$ și $BN$ care se înjumătățesc în $Q$.`,
      `Cum $MN$ este latură comună a celor două dreptunghiuri, diagonalele lor sunt congruente: $MP = PN = NQ = QM$ (fiecare este jumătate dintr-o diagonală), deci $MQNP$ este romb.`,
      `În dreptunghiul $AMND$: $DM^2 = AD^2 + AM^2 = ${y}^2 + ${x}^2 = ${z * z}$, deci $DM = ${z}$ cm și $MP = DM : 2 = ${fmt(z / 2)}$ cm.`,
      `$P_{MQNP} = 4 \\cdot ${fmt(z / 2)} = ${2 * z}$ cm.`,
    ),
    verify: () => {
      const v = [P.M, P.Q, P.N, P.P]
      return isRhombus(v) && close(4 * dist(P.M, P.P), 2 * z) && x * x + y * y === z * z && close(dist(P.A, P.N), dist(P.D, P.M))
    },
    fig: draw(P, { s: 'A-B-C-D-A M-N A-N D-M B-N M-C' }),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 106, ex. 23: the angle between the diagonals of a rectangle is 60°, BC = b; the midpoints make a rhombus */
export function rectangleDiagonalsSixty(rng: Rng): Made {
  const b = int(rng, 2, 40), ab = b * Math.sqrt(3)
  const P: Pts = { A: [0, 0], B: [ab, 0], C: [ab, b], D: [0, b], M: [ab / 2, 0], N: [ab, b / 2], P: [ab / 2, b], Q: [0, b / 2], O: [ab / 2, b / 2] }
  return {
    text: `În dreptunghiul $ABCD$ unghiul dintre diagonale este de $60^\\circ$. Știind că $AB > BC$ și $BC = ${b}$ cm, iar punctele $M$, $N$, $P$, $Q$ sunt mijloacele laturilor $AB$, $BC$, $CD$, respectiv $AD$, stabiliți natura patrulaterului $MNPQ$ și calculați perimetrul acestuia.`,
    solution: lines(
      `Fie $\\{O\\} = AC \\cap BD$. Diagonalele dreptunghiului sunt congruente și se înjumătățesc, deci $OB = OC$. Cum $BC < AB$, unghiul $${ang('BOC')}$ (opus laturii mici) este cel de $60^\\circ$, iar triunghiul $BOC$ este isoscel cu un unghi de $60^\\circ$, deci echilateral: $OB = OC = BC = ${b}$ cm.`,
      `Atunci $AC = BD = 2 \\cdot ${b} = ${2 * b}$ cm.`,
      `$MN$ este linie mijlocie în triunghiul $ABC$, deci $MN = AC : 2 = ${b}$ cm; la fel $NP = BD : 2$, $PQ = AC : 2$ și $QM = BD : 2$, toate egale cu $${b}$ cm. Patrulaterul $MNPQ$ are laturile congruente: este romb.`,
      `$P_{MNPQ} = 4 \\cdot ${b} = ${4 * b}$ cm.`,
    ),
    verify: () => {
      const v = [P.M, P.N, P.P, P.Q]
      return isRhombus(v) && close(angOf(P, 'BOC'), 60) && close(dist(P.A, P.C), 2 * b) && close(4 * dist(P.M, P.N), 4 * b) && !isRightAt(v, 0)
    },
    fig: draw(P, { s: 'A-B-C-D-A A-C B-D M-N-P-Q-M', dot: 'O' }),
  }
}

/** p. 106, ex. 28 and 29, test 4 ex. 2: the midpoints of the sides of a quadrilateral with perpendicular or equal diagonals */
export function midpointQuad(rng: Rng): Made {
  const v = pick(rng, ['perp', 'equal', 'both', 'plain'] as const)
  let p = 0, q = 0
  if (v === 'perp') { p = 2 * int(rng, 2, 15); q = 2 * int(rng, 2, 15); while (q === p) q = 2 * int(rng, 2, 15) }
  else if (v === 'plain') { p = 2 * int(rng, 2, 15); q = 2 * int(rng, 2, 15); while (q === p) q = 2 * int(rng, 2, 15) }
  else { p = q = 2 * int(rng, 2, 15) }
  const th = v === 'perp' || v === 'both' ? 90 : 68
  const al = 0.35 + 0.3 * rng(), be = 0.35 + 0.3 * rng()
  const e2: Pt = [Math.cos(rad(th)), Math.sin(rad(th))]
  const A: Pt = [-al * p, 0], C: Pt = [(1 - al) * p, 0], B: Pt = [-be * q * e2[0], -be * q * e2[1]], D: Pt = [(1 - be) * q * e2[0], (1 - be) * q * e2[1]]
  const P: Pts = { A, B, C, D, E: midp(A, B), F: midp(B, C), G: midp(C, D), H: midp(D, A), O: [0, 0] }
  const cond = v === 'perp' ? `$AC \\perp BD$, $AC = ${p}$ cm și $BD = ${q}$ cm` : v === 'plain' ? `$AC = ${p}$ cm și $BD = ${q}$ cm` : v === 'equal' ? `$AC = BD = ${p}$ cm` : `$AC \\perp BD$ și $AC = BD = ${p}$ cm`
  const ask = v === 'perp' || v === 'both' ? 'perimetrul și aria' : 'perimetrul'
  const per = p + q, ar = (p * q) / 4
  const why = lines(
    `$EF$ este linie mijlocie în triunghiul $ABC$: $EF \\parallel AC$ și $EF = AC : 2 = ${p / 2}$ cm; la fel $HG \\parallel AC$, $HG = ${p / 2}$ cm. În triunghiurile $ABD$ și $CBD$: $EH \\parallel BD \\parallel FG$ și $EH = FG = BD : 2 = ${q / 2}$ cm.`,
    `$EF \\parallel HG$ și $EF = HG$, deci $EFGH$ este paralelogram, cu laturile alăturate de $${p / 2}$ cm și $${q / 2}$ cm.`,
    v === 'perp'
      ? `$AC \\perp BD$, $EF \\parallel AC$ și $FG \\parallel BD$ dau $EF \\perp FG$: paralelogramul are un unghi drept, deci $EFGH$ este dreptunghi.`
      : v === 'equal'
        ? `$AC = BD$ dă $EF = FG = ${p / 2}$ cm: paralelogramul are două laturi alăturate congruente, deci $EFGH$ este romb.`
        : v === 'both'
          ? `$AC = BD$ dă $EF = FG$ și $AC \\perp BD$ dă $EF \\perp FG$: $EFGH$ este romb cu un unghi drept, adică pătrat.`
          : `Diagonalele nu sunt nici perpendiculare, nici congruente, deci $EFGH$ este un paralelogram oarecare.`,
    `$P_{EFGH} = 2 \\cdot (${p / 2} + ${q / 2}) = ${per}$ cm.${v === 'perp' || v === 'both' ? ` $\\mathcal{A}_{EFGH} = ${p / 2} \\cdot ${q / 2} = ${ar}$ $\\text{cm}^2$.` : ''}`,
  )
  return {
    text: `Patrulaterul convex $ABCD$ are ${cond}. Punctele $E$, $F$, $G$, $H$ sunt mijloacele laturilor $AB$, $BC$, $CD$, respectiv $DA$. Stabiliți natura patrulaterului $EFGH$ și calculați ${ask} lui.`,
    solution: why,
    verify: () => {
      const w = [P.E, P.F, P.G, P.H]
      const okNature = v === 'perp' ? isRectangle(w) && !isRhombus(w) : v === 'equal' ? isRhombus(w) && !isRightAt(w, 0) : v === 'both' ? isSquare(w) : !isRhombus(w) && !isRightAt(w, 0)
      const area = Math.abs(w.reduce((s, c, i) => s + (c[0] * w[(i + 1) % 4][1] - w[(i + 1) % 4][0] * c[1]), 0)) / 2
      return okNature && close(w.reduce((s, c, i) => s + dist(c, w[(i + 1) % 4]), 0), per) && close(dist(A, C), p) && close(dist(B, D), q) && ((v !== 'perp' && v !== 'both') || close(area, ar))
    },
    fig: draw(P, { s: 'A-B-C-D-A A-C B-D', dot: 'O E F G H' }),
  }
}

/** p. 106, ex. 30: AB = AC = s, ∡ACB = 30°, D and E the midpoints of BC and AB, EF ⊥ BC, G = EF ∩ AC: ADEG is a rhombus */
export function isoscelesThirty(rng: Rng): Made {
  const s = 2 * int(rng, 2, 20), r3 = Math.sqrt(3)
  const P: Pts = {
    A: [0, s / 2], B: [(-s * r3) / 2, 0], C: [(s * r3) / 2, 0], D: [0, 0], E: [(-s * r3) / 4, s / 4], F: [(-s * r3) / 4, 0], G: [(-s * r3) / 4, (3 * s) / 4],
  }
  return {
    text: `În triunghiul isoscel $ABC$, $AB = AC = ${s}$ cm și $${ang('ACB')} = 30^\\circ$, iar punctele $D$ și $E$ sunt mijloacele laturilor $BC$, respectiv $AB$. Fie $EF \\perp BC$, $F \\in BC$, iar $\\{G\\} = EF \\cap AC$. Demonstrați că $ADEG$ este romb și calculați perimetrul lui.`,
    solution: lines(
      `Triunghiul $ABC$ este isoscel, deci $${ang('ABC')} = ${ang('ACB')} = 30^\\circ$, iar mediana $AD$ este și înălțime: $AD \\perp BC$.`,
      `În triunghiul dreptunghic $ABD$, cateta $AD$ se opune unghiului de $30^\\circ$, deci $AD = AB : 2 = ${s / 2}$ cm.`,
      `$DE$ este linie mijlocie în triunghiul $ABC$: $DE \\parallel AC$ și $DE = AC : 2 = ${s / 2}$ cm.`,
      `$AD \\perp BC$ și $EF \\perp BC$, deci $AD \\parallel EG$. Împreună cu $DE \\parallel AG$ (căci $G \\in AC$), $ADEG$ este paralelogram, cu $AD = DE = ${s / 2}$ cm: este romb.`,
      `$P_{ADEG} = 4 \\cdot ${s / 2} = ${2 * s}$ cm.`,
    ),
    verify: () => {
      const v = [P.A, P.D, P.E, P.G]
      const col = (P.C[0] - P.A[0]) * (P.G[1] - P.A[1]) - (P.C[1] - P.A[1]) * (P.G[0] - P.A[0])
      return isRhombus(v) && close(dist(P.A, P.B), s) && close(dist(P.A, P.C), s) && close(angOf(P, 'ACB'), 30) && Math.abs(col) < 1e-9
        && close(dot(P.F, P.E, P.B), 0) && close(dist(P.A, P.D), s / 2) && close(4 * dist(P.A, P.D), 2 * s)
    },
    fig: draw(P, { s: 'A-B-C-A A-D D-E G-F C-A-G', dot: 'F', ra: ['ADB'] }),
  }
}

/** p. 107, II.1: AM bisects ∡CAD, M ∈ CD, ∡AMD given: ∡BCD */
export function bisectorAngle(rng: Rng): Made {
  const a = 2 * int(rng, 5, 39), mu = (3 * a) / 2
  const p = rh(2 * a, 1)
  const dir: Pt = [Math.cos(rad(a / 2)), Math.sin(rad(a / 2))]
  // M on CD: A + t dir
  const dx = p.D[0] - p.C[0], dy = p.D[1] - p.C[1]
  const t = ((p.C[0] - p.A[0]) * dy - (p.C[1] - p.A[1]) * dx) / (dir[0] * dy - dir[1] * dx)
  const M: Pt = [p.A[0] + t * dir[0], p.A[1] + t * dir[1]]
  return {
    text: `Fie $ABCD$ un romb și $AM$ bisectoarea unghiului $CAD$, unde $M \\in CD$. Dacă $${ang('AMD')} = ${mu}^\\circ$, aflați măsura unghiului $BCD$.`,
    solution: lines(
      `Notăm $${ang('CAD')} = x$. Diagonala $AC$ este bisectoarea unghiului $A$, deci $${ang('BAD')} = 2x$ și $${ang('BCD')} = ${ang('BAD')} = 2x$ (unghiuri opuse).`,
      `Unghiurile $A$ și $D$ sunt suplementare: $${ang('ADC')} = 180^\\circ - 2x$. Din bisectoarea $AM$: $${ang('DAM')} = x : 2$.`,
      `În triunghiul $ADM$: $\\frac{x}{2} + (180^\\circ - 2x) + ${mu}^\\circ = 180^\\circ$, deci $\\frac{3x}{2} = ${mu}^\\circ$ și $x = ${a}^\\circ$.`,
      `$${ang('BCD')} = 2x = 2 \\cdot ${a}^\\circ = ${2 * a}^\\circ$.`,
    ),
    verify: () => {
      const q: Pts = { ...p, M }
      const onCD = Math.abs((M[0] - p.C[0]) * dy - (M[1] - p.C[1]) * dx) < 1e-9
      return onCD && close(angOf(q, 'AMD'), mu) && close(angOf(q, 'BCD'), 2 * a) && close(angOf(q, 'CAM'), angOf(q, 'MAD'))
    },
    noFig: true,
  }
}

/** p. 107, I.6: the distance between two opposite sides of a rhombus with ∡A = 30°, 45° or 60°; the area */
export function rhombusHeight(rng: Rng): Made {
  const a = pick(rng, [30, 45, 60]), k = int(rng, 2, 20), s = 2 * k
  const h = s * Math.sin(rad(a))
  const hv = a === 30 ? `${k}` : a === 45 ? sqrt(k, 2) : sqrt(k, 3)
  const arv = a === 30 ? `${2 * k * k}` : a === 45 ? sqrt(2 * k * k, 2) : sqrt(2 * k * k, 3)
  const p: Pts = { A: [0, 0], D: [s, 0], B: [s * Math.cos(rad(a)), h], C: [s + s * Math.cos(rad(a)), h], E: [s * Math.cos(rad(a)), 0] }
  const step = a === 30
    ? `În triunghiul dreptunghic $ABE$, cateta $BE$ se opune unghiului de $30^\\circ$, deci $BE = AB : 2 = ${k}$ cm.`
    : a === 45
      ? `Triunghiul $ABE$ este dreptunghic cu $${ang('A')} = 45^\\circ$, deci este isoscel: $AE = BE$. Din teorema lui Pitagora, $2 \\cdot BE^2 = AB^2 = ${s * s}$, $BE^2 = ${2 * k * k}$ și $BE = ${sqrt(k, 2)}$ cm.`
      : `În triunghiul dreptunghic $ABE$, $${ang('ABE')} = 30^\\circ$, deci $AE = AB : 2 = ${k}$ cm. Din teorema lui Pitagora, $BE^2 = ${s * s} - ${k * k} = ${3 * k * k}$ și $BE = ${sqrt(k, 3)}$ cm.`
  return {
    text: `Rombul $ABCD$ are latura de $${s}$ cm și $${ang('A')} = ${a}^\\circ$. Calculați distanța dintre dreptele $BC$ și $AD$ și aria rombului.`,
    solution: lines(
      `Distanța dintre dreptele paralele $BC$ și $AD$ este lungimea înălțimii $BE$, cu $BE \\perp AD$, $E \\in AD$.`,
      step,
      `$\\mathcal{A}_{ABCD} = AD \\cdot BE = ${s} \\cdot ${hv} = ${arv}$ $\\text{cm}^2$.`,
    ),
    verify: () => close(angOf(p, 'DAB'), a) && close(dist(p.B, p.A), s) && close(dist(p.B, p.E), h) && isRhombus([p.A, p.B, p.C, p.D]) && close(s * h, s * s * Math.sin(rad(a))) && close(dot(p.E, p.B, p.D), 0),
    fig: draw(p, { s: 'A-B-C-D-A B-E', ra: ['BEA'] }),
  }
}

/** p. 116, ex. 14 and 17: a line through the centre of a rectangle or of a rhombus: the symmetric point */
export function lineThroughCenter(rng: Rng): Made {
  const a = int(rng, 6, 30), m = int(rng, 1, a - 1)
  if (rng() < 0.5) {
    const b = int(rng, 3, 24), P: Pts = { ...rect(a, b), O: [a / 2, b / 2], M: [m, 0], P: [a - m, b] }
    return {
      text: `Fie $ABCD$ un dreptunghi de centru $O$, cu $AB = ${a}$ cm și $AD = ${b}$ cm, și $d$ o dreaptă care conține punctul $O$ și taie $AB$ în $M$ și $DC$ în $P$. Dacă $AM = ${m}$ cm, aflați $CP$ și $DP$ și arătați că $P$ este simetricul lui $M$ față de $O$. Calculați aria patrulaterului $AMPD$.`,
      solution: lines(
        `$O$ este centrul de simetrie al dreptunghiului (intersecția diagonalelor), iar simetricul laturii $AB$ față de $O$ este latura $CD$. Simetricul lui $M \\in AB$ este un punct al dreptei $MO$ și al lui $CD$, adică $P$: $O$ este mijlocul lui $[MP]$.`,
        `Simetria față de $O$ duce $A$ în $C$, deci $CP = AM = ${m}$ cm și $DP = DC - CP = ${a} - ${m} = ${a - m}$ cm.`,
        `$AMPD$ este trapez dreptunghic cu bazele $AM = ${m}$ cm și $DP = ${a - m}$ cm și înălțimea $AD = ${b}$ cm: $\\mathcal{A}_{AMPD} = \\frac{(${m} + ${a - m}) \\cdot ${b}}{2} = ${fmt((a * b) / 2)}$ $\\text{cm}^2$ (jumătate din aria dreptunghiului).`,
      ),
      verify: () => close(P.O[0] * 2, P.M[0] + P.P[0]) && close(P.O[1] * 2, P.M[1] + P.P[1]) && close(dist(P.C, P.P), m) && close(dist(P.D, P.P), a - m) && close(((m + a - m) * b) / 2, (a * b) / 2),
      fig: draw(P, { s: 'A-B-C-D-A M-P', dot: 'O' }),
    }
  }
  const r = rh(70, a), M: Pt = [r.A[0] + (m / a) * (r.B[0] - r.A[0]), r.A[1] + (m / a) * (r.B[1] - r.A[1])], Nn: Pt = [-M[0], -M[1]]
  const P: Pts = { ...r, M, N: Nn }
  return {
    text: `În rombul $ABCD$ cu latura de $${a}$ cm se iau punctele $M \\in AB$ și $N \\in DC$ astfel încât $M$, $O$ și $N$ să fie coliniare, unde $\\{O\\} = AC \\cap BD$. Arătați că $M$ și $N$ sunt simetrice față de $O$ și aflați $CN$ și $DN$ dacă $AM = ${m}$ cm.`,
    solution: lines(
      `$O$ este centrul de simetrie al rombului (intersecția diagonalelor), iar simetricul laturii $AB$ față de $O$ este latura $CD$. Simetricul lui $M \\in AB$ aparține dreptei $MO$ și laturii $CD$, deci este punctul $N$: $O$ este mijlocul lui $[MN]$.`,
      `Simetria față de $O$ duce $A$ în $C$ și $B$ în $D$, deci $CN = AM = ${m}$ cm și $DN = BM = AB - AM = ${a} - ${m} = ${a - m}$ cm.`,
    ),
    verify: () => close(dist(P.A, P.B), a) && close(dist(P.A, P.M), m) && close(dist(P.C, P.N), m) && close(dist(P.D, P.N), a - m) && close(angOf(P, 'AMO') + angOf(P, 'OMB'), 180) && Math.abs(P.M[0] + P.N[0]) < 1e-9,
    fig: draw(P, { s: 'A-B-C-D-A A-C B-D M-N', dot: 'O' }),
  }
}

// ═════════════════════════════════════════ lesson 6, the square ═════════════════════════════════════════

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 109, ex. 1, 4, 5: a square and a rectangle with the same perimeter */
export function samePerimeter(rng: Rng): Made {
  if (rng() < 0.65) {
    const [m, n] = pick(rng, [[3, 5], [5, 8], [2, 3], [3, 4], [2, 5], [3, 8]]), t = int(rng, 1, 6), s = n * t, w = m * t, P = 4 * s, L = 2 * s - w
    return {
      text: `Un dreptunghi are lățimea egală cu $\\frac{${m}}{${n}}$ din latura unui pătrat al cărui perimetru este $${P}$ cm. Știind că cele două patrulatere au același perimetru, aflați dimensiunile dreptunghiului.`,
      solution: lines(
        `Latura pătratului: $\\ell = ${P} : 4 = ${s}$ cm.`,
        `Lățimea dreptunghiului: $l = \\frac{${m}}{${n}} \\cdot ${s} = ${w}$ cm.`,
        `Perimetrul dreptunghiului este tot $${P}$ cm, deci $L + l = ${P} : 2 = ${2 * s}$ cm și $L = ${2 * s} - ${w} = ${L}$ cm.`,
      ),
      verify: () => close(2 * (L + w), P) && close(w * n, m * s) && L > 0,
      noFig: true,
    }
  }
  for (;;) {
    const k = pick(rng, [2, 3, 4]), n = pick(rng, [3, 4, 6]), s = int(rng, 2, 24)
    if ((n * s) % (k + 1)) continue
    const w = (n * s) / (k + 1), L = k * w, P = 2 * (w + L)
    return {
      text: `Un dreptunghi are perimetrul egal cu $${P}$ cm, iar lungimea dreptunghiului este de $${k}$ ori mai mare decât lățimea sa. Determinați perimetrul unui pătrat care are lungimea laturii sale egală cu a $${n}$-a parte din suma dimensiunilor dreptunghiului.`,
      solution: lines(
        `Notăm lățimea cu $l$; atunci lungimea este $${k}l$ și $2 \\cdot (l + ${k}l) = ${P}$, deci $${k + 1}l = ${P / 2}$ și $l = ${w}$ cm, $L = ${k} \\cdot ${w} = ${L}$ cm.`,
        `Suma dimensiunilor: $${w} + ${L} = ${w + L}$ cm. Latura pătratului: $${w + L} : ${n} = ${s}$ cm.`,
        `$P_{\\text{patrat}} = 4 \\cdot ${s} = ${4 * s}$ cm.`,
      ),
      verify: () => close(2 * (w + L), P) && close((w + L) / n, s) && close(L, k * w),
      noFig: true,
    }
  }
}

/** p. 109, ex. 2 and 3: the perimeter of a rectangle built on the side of a square */
export function rectangleFromSquare(rng: Rng): Made {
  if (rng() < 0.5) {
    const k = pick(rng, [1.2, 1.4, 1.5, 1.6, 1.8, 2.5]), s = 5 * int(rng, 2, 10), L = k * s
    return {
      text: `Un pătrat are perimetrul egal cu $${4 * s}$ cm. Calculați perimetrul unui dreptunghi care are lățimea egală cu latura pătratului și lungimea de $${fmt(k)}$ ori mai mare decât latura pătratului.`,
      solution: lines(
        `Latura pătratului: $${4 * s} : 4 = ${s}$ cm; lățimea dreptunghiului este $${s}$ cm.`,
        `Lungimea: $${fmt(k)} \\cdot ${s} = ${fmt(L)}$ cm.`,
        `$P_{\\text{dreptunghi}} = 2 \\cdot (${s} + ${fmt(L)}) = ${fmt(2 * (s + L))}$ cm.`,
      ),
      verify: () => close(2 * (s + L), 2 * s * (1 + k)) && close(L / s, k),
      noFig: true,
    }
  }
  const s = int(rng, 3, 16), m = pick(rng, [2, 3, 4, 5]), L = m * s, d = int(rng, 2, L - 2)
  return {
    text: `Un pătrat are perimetrul egal cu $${4 * s}$ cm. a) Calculați lungimea laturii pătratului. b) Calculați perimetrul unui dreptunghi care are lungimea egală cu $${m}$ ori latura pătratului, iar lățimea cu $${d}$ cm mai mică decât lungimea sa.`,
    solution: lines(
      `a) $\\ell = ${4 * s} : 4 = ${s}$ cm.`,
      `b) Lungimea dreptunghiului: $L = ${m} \\cdot ${s} = ${L}$ cm; lățimea: $l = ${L} - ${d} = ${L - d}$ cm.`,
      `$P_{\\text{dreptunghi}} = 2 \\cdot (${L} + ${L - d}) = ${2 * (2 * L - d)}$ cm.`,
    ),
    verify: () => close(4 * s, 4 * s) && L - d > 0 && close(2 * (L + L - d), 4 * L - 2 * d),
    noFig: true,
  }
}

/** p. 109, ex. 6, p. 113 I.4–I.6 and II.1: the centre of a square, its distance to a side, its diagonal */
export function squareCenter(rng: Rng): Made {
  const v = int(rng, 0, 3), t = int(rng, 2, 30)
  const p: Pts = { ...square(2 * t), O: [t, t], E: [t, 0] }
  if (v === 0) {
    return {
      text: `Pătratul $ABCD$, cu $\\{O\\} = AC \\cap BD$, are $OE \\perp AB$, $E \\in AB$, și $OE = ${t}$ cm. Calculați perimetrul pătratului $ABCD$.`,
      solution: lines(
        `$O$ este centrul pătratului, iar $E$ este mijlocul laturii $AB$ (perpendiculara din centru pe o latură este mediatoarea ei). $OE$ este linie mijlocie în triunghiul $ABC$ ($E$ mijlocul lui $AB$, $O$ mijlocul lui $AC$): $OE = BC : 2$, deci $BC = 2 \\cdot ${t} = ${2 * t}$ cm.`,
        `$P_{ABCD} = 4 \\cdot ${2 * t} = ${8 * t}$ cm.`,
      ),
      verify: () => close(dot(p.E, p.O, p.A), 0) && close(dist(p.O, p.E), t) && close(4 * dist(p.A, p.B), 8 * t),
      fig: draw(p, { s: 'A-B-C-D-A A-C B-D O-E', ra: ['OEA'] }),
    }
  }
  if (v === 1) {
    return {
      text: `Un pătrat are latura de $${2 * t}$ cm. Calculați distanța de la centrul pătratului la una dintre laturile sale.`,
      solution: lines(
        `Fie $ABCD$ pătratul și $O$ centrul lui. Distanța de la $O$ la latura $AB$ este lungimea perpendicularei $OE$, $E \\in AB$, care este linie mijlocie în triunghiul $ABC$: $OE = BC : 2 = ${2 * t} : 2 = ${t}$ cm.`,
      ),
      verify: () => close(dist(p.O, p.E), t) && close(dist(p.A, p.B), 2 * t),
      noFig: true,
    }
  }
  if (v === 2) {
    return {
      text: `În pătratul $ABCD$, $\\{O\\} = AC \\cap BD$. Dacă $BO$ are lungimea de $${t}$ cm, aflați lungimea diagonalei $AC$.`,
      solution: lines(`Diagonalele pătratului sunt congruente și se înjumătățesc: $BD = 2 \\cdot BO = ${2 * t}$ cm și $AC = BD = ${2 * t}$ cm.`),
      verify: () => close(dist(p.A, p.C), dist(p.B, p.D)) && close(dist(p.B, p.O) * 2, dist(p.A, p.C)),
      fig: draw(p, { s: 'A-B-C-D-A A-C B-D' }),
    }
  }
  return {
    text: `Dacă un pătrat are perimetrul egal cu $${8 * t}$ cm, aflați lungimea laturii lui și distanța de la centrul pătratului la una dintre laturile sale.`,
    solution: lines(`$\\ell = ${8 * t} : 4 = ${2 * t}$ cm. Distanța de la centru la o latură este jumătate din latură: $${2 * t} : 2 = ${t}$ cm.`),
    verify: () => close(4 * dist(p.A, p.B), 8 * t) && close(dist(p.O, p.E), t),
    noFig: true,
  }
}

/** p. 109, ex. 9: the midpoints of the sides of a square make a square */
export function midpointSquare(rng: Rng): Made {
  const k = int(rng, 2, 20), a = 2 * k
  const P: Pts = { ...square(a), M: [k, 0], N: [a, k], P: [k, a], Q: [0, k] }
  return {
    text: `Pătratul $ABCD$ are latura de $${a}$ cm, iar $M$, $N$, $P$, $Q$ sunt mijloacele laturilor $AB$, $BC$, $CD$, respectiv $DA$. Arătați că $MNPQ$ este pătrat și calculați perimetrul și aria lui.`,
    solution: lines(
      `Triunghiurile $AMQ$, $BNM$, $CPN$ și $DQP$ sunt dreptunghice isoscele, cu catetele de $${a} : 2 = ${k}$ cm, și congruente (cazul C.C.). Deci $MQ = NM = PN = QP$ și $${ang('AMQ')} = ${ang('BMN')} = 45^\\circ$.`,
      `$${ang('QMN')} = 180^\\circ - 45^\\circ - 45^\\circ = 90^\\circ$: rombul $MNPQ$ are un unghi drept, deci este pătrat.`,
      `$MN^2 = ${k}^2 + ${k}^2 = ${2 * k * k}$, deci $MN = ${sqrt(k, 2)}$ cm.`,
      `$P_{MNPQ} = 4 \\cdot ${sqrt(k, 2)} = ${sqrt(4 * k, 2)}$ cm și $\\mathcal{A}_{MNPQ} = MN^2 = ${2 * k * k}$ $\\text{cm}^2$ (jumătate din aria pătratului $ABCD$).`,
    ),
    verify: () => isSquare([P.M, P.N, P.P, P.Q]) && close(dist(P.M, P.N), k * Math.SQRT2) && close(dist(P.M, P.N) ** 2, 2 * k * k),
    fig: draw(P, { s: 'A-B-C-D-A M-N-P-Q-M' }),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 109, ex. 10: the squares with AF = BG = CH = DE */
export function rotatedSquare(rng: Rng): Made {
  const t = pick(rng, TRIPLES.filter((w) => w[2] <= 65)), u = Math.max(t[0], t[1]), x = Math.min(t[0], t[1]), h = t[2], a = u - x
  const P: Pts = { ...square(a), E: [0, a + x], F: [-x, 0], G: [a, -x], H: [a + x, a] }
  return {
    text: `Pătratul $ABCD$ are latura de $${a}$ cm. Pe prelungirile laturilor se iau punctele $E$ (pe $AD$, dincolo de $D$), $F$ (pe $BA$, dincolo de $A$), $G$ (pe $CB$, dincolo de $B$) și $H$ (pe $DC$, dincolo de $C$) astfel încât $AF = BG = CH = DE = ${x}$ cm. Demonstrați că $EFGH$ este pătrat și calculați perimetrul și aria lui.`,
    solution: lines(
      `Triunghiurile $EDH$, $FAE$, $GBF$ și $HCG$ sunt dreptunghice și congruente (C.C.): catetele lor sunt $${x}$ cm și $${a} + ${x} = ${u}$ cm. Deci $EH = FE = GF = HG$ și patrulaterul $EFGH$ este romb.`,
      `Din congruența triunghiurilor $FAE$ și $EDH$, $${ang('AEF')} = ${ang('DHE')}$, iar $${ang('DHE')} + ${ang('DEH')} = 90^\\circ$ (triunghi dreptunghic), deci $${ang('FEH')} = ${ang('AEF')} + ${ang('DEH')} = 90^\\circ$. Rombul $EFGH$ are un unghi drept: este pătrat.`,
      `$EH^2 = ${x}^2 + ${u}^2 = ${h * h}$, deci $EH = ${h}$ cm.`,
      `$P_{EFGH} = 4 \\cdot ${h} = ${4 * h}$ cm și $\\mathcal{A}_{EFGH} = ${h}^2 = ${h * h}$ $\\text{cm}^2$.`,
    ),
    verify: () => isSquare([P.E, P.F, P.G, P.H]) && close(dist(P.E, P.F), h) && close(dist(P.A, P.F), x) && close(dist(P.D, P.E), x) && close(dist(P.B, P.G), x) && close(dist(P.C, P.H), x),
    fig: draw(P, { s: 'A-B-C-D-A E-F-G-H-E' }),
  }
}

/** p. 109, ex. 11: M the reflection of the centre O in AB; the triangle BMO */
export function reflectCenter(rng: Rng): Made {
  const k = int(rng, 2, 20), a = 2 * k
  const P: Pts = { ...square(a), O: [k, k], M: [k, -k] }
  return {
    text: `Fie $ABCD$ un pătrat cu latura de $${a}$ cm și $\\{O\\} = AC \\cap BD$, iar punctul $M$ simetricul lui $O$ față de latura $AB$. Calculați măsurile unghiurilor triunghiului $BMO$ și lungimea segmentului $OM$.`,
    solution: lines(
      `Fie $E$ mijlocul lui $[OM]$, care este pe $AB$, cu $OM \\perp AB$; $O$ este pe mediatoarea lui $[AB]$ ($OA = OB$), deci $E$ este mijlocul lui $AB$. $OE$ este linie mijlocie în triunghiul $ABC$: $OE = BC : 2 = ${k}$ cm și $E$ este mijlocul lui $AB$, deci $EB = ${k}$ cm.`,
      `Triunghiul $OEB$ este dreptunghic isoscel ($OE = EB$), deci $${ang('EBO')} = ${ang('EOB')} = 45^\\circ$. Din simetrie, $EM = EO$ și $BM = BO$.`,
      `Triunghiul $BMO$: $BO = BM$ și $${ang('OBM')} = 2 \\cdot 45^\\circ = 90^\\circ$, deci este dreptunghic isoscel: $${ang('BOM')} = ${ang('BMO')} = 45^\\circ$.`,
      `$OM = 2 \\cdot OE = 2 \\cdot ${k} = ${a}$ cm (egală cu latura pătratului).`,
    ),
    verify: () => close(angOf(P, 'OBM'), 90) && close(angOf(P, 'BOM'), 45) && close(angOf(P, 'BMO'), 45) && close(dist(P.O, P.M), a) && close(dist(P.B, P.O), dist(P.B, P.M)),
    fig: draw(P, { s: 'A-B-C-D-A A-C B-D B-M-O' }),
  }
}

/** p. 110, ex. 13: BM bisects ∡ABC in the rectangle, CN ⊥ BM: BCMN is a square */
export function bisectorRectangle(rng: Rng): Made {
  const b = int(rng, 4, 80) / 2, a = b + int(rng, 1, 15)
  const P: Pts = { ...rect(a, b), M: [a - b, b], N: [a - b, 0] }
  return {
    text: `Se consideră dreptunghiul $ABCD$ și semidreapta $BM$, bisectoarea unghiului $ABC$, $M \\in DC$. Știind că $CN \\perp BM$, $N \\in AB$, stabiliți natura patrulaterului $BCMN$. Dacă $BC = ${fmt(b)}$ cm, calculați perimetrul lui $BCMN$.`,
    solution: lines(
      `$${ang('MBC')} = 90^\\circ : 2 = 45^\\circ$ și $${ang('BCM')} = 90^\\circ$, deci triunghiul $BCM$ este dreptunghic isoscel: $CM = BC = ${fmt(b)}$ cm.`,
      `Fie $T$ intersecția dreptelor $CN$ și $BM$. În triunghiul dreptunghic $BTC$, $${ang('TBC')} = 45^\\circ$, deci $${ang('NCB')} = ${ang('TCB')} = 45^\\circ$. Triunghiul $NBC$ este dreptunghic în $B$ cu un unghi de $45^\\circ$, deci este isoscel: $BN = BC = ${fmt(b)}$ cm.`,
      `$BN \\parallel CM$ (pe $AB \\parallel DC$) și $BN = CM$, deci $BCMN$ este paralelogram; are $BC = CM$ și un unghi drept: este pătrat.`,
      `$P_{BCMN} = 4 \\cdot ${fmt(b)} = ${fmt(4 * b)}$ cm.`,
    ),
    verify: () => isSquare([P.B, P.C, P.M, P.N]) && close(angOf(P, 'MBC'), 45) && close((P.N[0] - P.C[0]) * (P.M[0] - P.B[0]) + (P.N[1] - P.C[1]) * (P.M[1] - P.B[1]), 0) && close(dist(P.B, P.C), b),
    fig: draw(P, { s: 'A-B-C-D-A B-M C-N' }),
  }
}

/** p. 110, ex. 19 and 26, test 3 ex. 2, p. 113 III.2: the bisector of the right angle and the square AEDF */
export function squareInRightAngle(rng: Rng): Made {
  let b = 3, c = 6
  for (let i = 0; i < 1000; i++) {
    b = int(rng, 3, 30); c = int(rng, 3, 30)
    if ((b * c) % (b + c) === 0) break
  }
  if ((b * c) % (b + c)) { b = 3; c = 6 }
  const s = (b * c) / (b + c)
  const perp = rng() < 0.5
  const P: Pts = { A: [0, 0], B: [b, 0], C: [0, c], D: [s, s], E: [s, 0], F: [0, s] }
  const how = perp ? `$DE \\perp AB$, $E \\in AB$, și $DF \\perp AC$, $F \\in AC$` : `$DE \\parallel AC$, $E \\in AB$, și $DF \\parallel AB$, $F \\in AC$`
  return {
    text: `În triunghiul dreptunghic $ABC$, $${ang('A')} = 90^\\circ$, $AB = ${b}$ cm și $AC = ${c}$ cm, $AD$ este bisectoarea unghiului $BAC$, $D \\in BC$, iar ${how}. Arătați că $AEDF$ este pătrat și calculați perimetrul lui.`,
    solution: lines(
      perp ? `$DE \\perp AB$ și $DF \\perp AC$, iar $AB \\perp AC$: $AEDF$ are trei unghiuri drepte, deci este dreptunghi.` : `$DE \\parallel AC$ și $DF \\parallel AB$ cu $AB \\perp AC$: $AEDF$ este paralelogram cu un unghi drept, deci dreptunghi.`,
      `Diagonala $AD$ este bisectoarea unghiului $A$, deci $${ang('EAD')} = 45^\\circ$; triunghiul $AED$ este dreptunghic isoscel și $AE = ED$: dreptunghiul are două laturi alăturate congruente, deci este pătrat. Fie $\\ell$ latura lui.`,
      `$D$ este la distanța $\\ell$ de $AB$ și de $AC$ ($DE$ și $DF$). Aria triunghiului $ABC$ este suma ariilor triunghiurilor $ABD$ și $ACD$: $\\frac{${b} \\cdot ${c}}{2} = \\frac{${b} \\cdot \\ell}{2} + \\frac{${c} \\cdot \\ell}{2}$, deci $${b * c} = ${b + c}\\ell$ și $\\ell = ${s}$ cm.`,
      `$P_{AEDF} = 4 \\cdot ${s} = ${4 * s}$ cm.`,
    ),
    verify: () => isSquare([P.A, P.E, P.D, P.F]) && close(P.D[0], P.D[1]) && close(((P.D[1] - P.B[1]) * (P.C[0] - P.B[0])) - ((P.D[0] - P.B[0]) * (P.C[1] - P.B[1])), 0) && close(4 * dist(P.A, P.E), 4 * s) && close(angOf(P, 'BAD'), 45),
    fig: draw(P, { s: 'A-B-C-A A-D D-E D-F', ra: ['BAC'] }),
  }
}

/** p. 110, ex. 16: the right isosceles triangle MNP and the points R, Q symmetric to N, P about M */
export function symmetricSquare(rng: Rng): Made {
  const d = int(rng, 10, 120) / 10, b = d * 2 / Math.SQRT2
  const P: Pts = { M: [0, 0], N: [b, 0], P: [0, b], Q: [0, -b], R: [-b, 0], D: [b / 2, b / 2] }
  return {
    text: `Se consideră triunghiul dreptunghic isoscel $MNP$, $${ang('M')} = 90^\\circ$, $MN \\equiv MP$. Dacă $R$ și $Q$ sunt simetricele lui $N$ și $P$ față de $M$, stabiliți natura patrulaterului $PNQR$. Știind că mediana $MD = ${fmt(d)}$ cm, $D \\in NP$, calculați perimetrul lui $PNQR$.`,
    solution: lines(
      `$M$ este mijlocul lui $[NR]$ și al lui $[PQ]$, deci diagonalele patrulaterului $PNQR$ se înjumătățesc: este paralelogram. Diagonalele sunt perpendiculare ($NR \\perp PQ$, pe catetele perpendiculare) și congruente ($NR = 2 \\cdot MN = 2 \\cdot MP = PQ$).`,
      `Un paralelogram cu diagonalele perpendiculare este romb, iar cu diagonalele congruente este dreptunghi: $PNQR$ este pătrat.`,
      `$MD$ este mediana corespunzătoare ipotenuzei $NP$, deci $NP = 2 \\cdot MD = 2 \\cdot ${fmt(d)} = ${fmt(2 * d)}$ cm, latura pătratului.`,
      `$P_{PNQR} = 4 \\cdot ${fmt(2 * d)} = ${fmt(8 * d)}$ cm.`,
    ),
    verify: () => isSquare([P.P, P.N, P.Q, P.R]) && close(dist(P.M, P.D), d) && close(4 * dist(P.N, P.P), 8 * d) && close(dist(P.M, P.N), dist(P.M, P.P)),
    fig: draw(P, { s: 'P-N-Q-R-P P-Q R-N M-D' }),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 110, ex. 24: AB = 2·BC, M and N the midpoints of AB and CD; P and Q the centres of AMND and MBCN */
export function rectangleTwoSquares(rng: Rng): Made {
  const a = 2 * int(rng, 1, 15)
  const P: Pts = { A: [0, 0], B: [2 * a, 0], C: [2 * a, a], D: [0, a], M: [a, 0], N: [a, a], P: [a / 2, a / 2], Q: [(3 * a) / 2, a / 2] }
  return {
    text: `În dreptunghiul $ABCD$ latura $AB = 2 \\cdot BC$, $BC = ${a}$ cm, iar $M$ și $N$ sunt mijloacele laturilor $AB$ și, respectiv, $CD$. Notăm $\\{P\\} = AN \\cap DM$ și $\\{Q\\} = BN \\cap MC$. Arătați că $MQNP$ este pătrat și calculați lungimile diagonalelor lui și aria lui.`,
    solution: lines(
      `$AM = MB = ${a}$ cm $= BC$, deci $AMND$ și $MBCN$ sunt dreptunghiuri cu două laturi alăturate congruente, adică pătrate cu latura de $${a}$ cm.`,
      `$P$ este centrul pătratului $AMND$ și $Q$ al pătratului $MBCN$: $P$ este mijlocul diagonalei $DM$, $Q$ mijlocul diagonalei $MC$. Diagonalele pătratelor sunt perpendiculare, deci $MP \\perp NP$ ($DM \\perp AN$) și $MQ \\perp NQ$, iar $MP = PN = NQ = QM = DM : 2$: $MQNP$ este romb cu unghiuri drepte, deci pătrat.`,
      `Diagonalele lui sunt $MN = BC = ${a}$ cm și $PQ = ${a}$ cm (distanța dintre centrele a două pătrate alăturate, egală cu latura lor).`,
      `Aria pătratului este jumătate din produsul diagonalelor: $\\mathcal{A}_{MQNP} = \\frac{${a} \\cdot ${a}}{2} = ${(a * a) / 2}$ $\\text{cm}^2$.`,
    ),
    verify: () => isSquare([P.M, P.Q, P.N, P.P]) && close(dist(P.M, P.N), a) && close(dist(P.P, P.Q), a) && close(a * a / 2, (dist(P.M, P.N) * dist(P.P, P.Q)) / 2),
    fig: draw(P, { s: 'A-B-C-D-A M-N A-N D-M B-N M-C' }),
  }
}

/** p. 113, II.3 made consistent: MB = 2m and ∡MBC = 30° */
export function squareThirty(rng: Rng): Made {
  const m = int(rng, 2, 20), s = m * Math.sqrt(3)
  const P: Pts = { ...square(s), M: [s - m, s] }
  return {
    text: `Fie $ABCD$ un pătrat și $M \\in CD$ astfel încât $MB = ${2 * m}$ cm și $${ang('MBC')} = 30^\\circ$. Calculați perimetrul pătratului și lungimea segmentului $DM$.`,
    solution: lines(
      `Triunghiul $MBC$ este dreptunghic în $C$ și $${ang('MBC')} = 30^\\circ$, deci cateta $MC$, opusă unghiului de $30^\\circ$, este jumătate din ipotenuză: $MC = MB : 2 = ${m}$ cm.`,
      `Din teorema lui Pitagora, $BC^2 = MB^2 - MC^2 = ${4 * m * m} - ${m * m} = ${3 * m * m}$, deci $BC = ${sqrt(m, 3)}$ cm, latura pătratului.`,
      `$P_{ABCD} = 4 \\cdot ${sqrt(m, 3)} = ${sqrt(4 * m, 3)}$ cm.`,
      `$DM = DC - MC = ${sqrt(m, 3)} - ${m} = ${m}(\\sqrt{3} - 1)$ cm.`,
    ),
    verify: () => close(angOf(P, 'MBC'), 30) && close(dist(P.M, P.B), 2 * m) && close(dist(P.M, P.C), m) && close(dist(P.D, P.M), s - m) && close(4 * s, 4 * m * Math.sqrt(3)),
    fig: draw(P, { s: 'A-B-C-D-A B-M' }),
  }
}

/** p. 113, II.2 and II.4: the angle of a square written as ax + b, with the diagonal or an equilateral triangle */
export function solveX(rng: Rng): Made {
  const a = int(rng, 2, 5)
  let x = int(rng, 3, 20)
  while (a * x >= 44) x = int(rng, 3, 20)
  const b = 45 - a * x
  const s = square(1)
  if (rng() < 0.5) {
    return {
      text: `În pătratul $ABCD$ construim diagonala $BD$. Dacă $${ang('ADB')} = (${a}x + ${b})^\\circ$, aflați $x$.`,
      solution: lines(
        `Diagonala $BD$ este bisectoarea unghiului drept $D$, deci $${ang('ADB')} = 90^\\circ : 2 = 45^\\circ$.`,
        `$${a}x + ${b} = 45$, deci $${a}x = ${45 - b}$ și $x = ${x}$.`,
      ),
      verify: () => close(angOf(s, 'ADB'), 45) && a * x + b === 45,
      fig: draw(s, { s: 'A-B-C-D-A B-D' }),
    }
  }
  const t = 2 - Math.sqrt(3), P: Pts = { ...s, M: [t, 1], N: [1, t] }
  return {
    text: `Fie $ABCD$ un pătrat și $M \\in DC$, $N \\in BC$ astfel încât triunghiul $AMN$ să fie echilateral. Dacă măsura unghiului $CNM$ este egală cu $(${a}x + ${b})^\\circ$, aflați $x$.`,
    solution: lines(
      `$AM = AN$ (laturile triunghiului echilateral) și $AD = AB$, iar $${ang('D')} = ${ang('B')} = 90^\\circ$: triunghiurile dreptunghice $ADM$ și $ABN$ sunt congruente (I.C.), deci $DM = BN$.`,
      `Atunci $CM = DC - DM = BC - BN = CN$: triunghiul $CMN$ este dreptunghic isoscel și $${ang('CNM')} = 45^\\circ$.`,
      `$${a}x + ${b} = 45$, deci $${a}x = ${45 - b}$ și $x = ${x}$.`,
    ),
    verify: () => close(dist(P.A, P.M), dist(P.A, P.N)) && close(dist(P.A, P.M), dist(P.M, P.N)) && close(angAt(P.C, P.N, P.M), 45) && a * x + b === 45,
    fig: draw(P, { s: 'A-B-C-D-A A-M-N-A' }),
  }
}

/** p. 111, test 3 ex. 1: the square ABMN outside the isosceles triangle ABC (AB = AC) */
export function squareOnIsosceles(rng: Rng): Made {
  const al = int(rng, 20, 80)
  const P: Pts = { A: [0, 0], B: [1, 0], C: [Math.cos(rad(al)), Math.sin(rad(al))], M: [1, -1], N: [0, -1] }
  const x = 45 - al / 2
  return {
    text: `Pe latura $AB$ a triunghiului isoscel $ABC$, cu $AB \\equiv AC$ și $${ang('BAC')} = ${al}^\\circ$, se construiește în exterior pătratul $ABMN$. Aflați măsura unghiului $ACN$ și măsura unghiului $NCB$.`,
    solution: lines(
      `$AN = AB$ (laturi ale pătratului) și $AB = AC$, deci $AN = AC$: triunghiul $ANC$ este isoscel.`,
      `$${ang('NAC')} = ${ang('NAB')} + ${ang('BAC')} = 90^\\circ + ${al}^\\circ = ${90 + al}^\\circ$, deci $${ang('ACN')} = ${ang('ANC')} = \\frac{180^\\circ - ${90 + al}^\\circ}{2} = ${dd(x)}$.`,
      `Triunghiul $ABC$ este isoscel: $${ang('ACB')} = \\frac{180^\\circ - ${al}^\\circ}{2} = ${dd(90 - al / 2)}$.`,
      `Raza $CN$ este în interiorul unghiului $ACB$, deci $${ang('NCB')} = ${ang('ACB')} - ${ang('ACN')} = ${dd(90 - al / 2)} - ${dd(x)} = 45^\\circ$ (indiferent de măsura unghiului $A$).`,
    ),
    verify: () => close(angOf(P, 'ACN'), x) && close(angOf(P, 'NCB'), 45) && close(dist(P.A, P.B), dist(P.A, P.C)) && isSquare([P.A, P.B, P.M, P.N]),
    fig: draw(P, { s: 'A-B-C-A A-B-M-N-A C-N' }),
  }
}

/** p. 110, ex. 18 and p. 113, III.1: a point on a diagonal, beyond a vertex, at the distance of the side */
export function diagonalExtension(rng: Rng): Made {
  const TURNS = ['ABCD', 'BCDA', 'CDAB', 'DABC', 'ADCB', 'DCBA', 'CBAD', 'BADC']
  const q = pick(rng, TURNS), a = int(rng, 2, 30), E = pick(rng, ['E', 'M', 'N', 'P'])
  const [n0, n1, n2, n3] = q.split('')
  const X = pick(rng, [n0, n2]), use = X + n1
  // the square n0 n1 n2 n3; E on the line n3 n1, beyond n1, with n1E = n1X
  const base: Pts = { [n0]: [0, 0], [n1]: [a, 0], [n2]: [a, a], [n3]: [0, a] }
  const d: Pt = [(base[n1][0] - base[n3][0]) / (a * Math.SQRT2), (base[n1][1] - base[n3][1]) / (a * Math.SQRT2)]
  const P: Pts = { ...base, [E]: [base[n1][0] + a * d[0], base[n1][1] + a * d[1]] }
  const [u, w] = [n0, n2]
  return {
    text: `Fie $${q}$ un pătrat cu latura de $${a}$ cm. Pe dreapta $${n3}${n1}$ se ia punctul $${E}$ astfel încât $${n1} \\in ${n3}${E}$ și $${n1}${E} \\equiv ${use}$. Calculați măsurile unghiurilor triunghiului $${u}${E}${w}$.`,
    solution: lines(
      SQP,
      `Diagonala $${n3}${n1}$ este bisectoarea unghiului drept din $${n1}$: $${ang(X + n1 + n3)} = 45^\\circ$, deci $${ang(X + n1 + E)} = 180^\\circ - 45^\\circ = 135^\\circ$ (unghiuri adiacente suplementare).`,
      `Triunghiul $${X}${n1}${E}$ este isoscel ($${n1}${E} = ${use} = ${a}$ cm), deci $${ang(X + E + n1)} = \\frac{180^\\circ - 135^\\circ}{2} = 22^\\circ 30'$.`,
      `Diagonala $${n3}${n1}$ este mediatoarea diagonalei $${u}${w}$, iar $${E}$ se află pe ea, deci $${E}${u} = ${E}${w}$ și $${ang(u + E + n1)} = ${ang(w + E + n1)} = 22^\\circ 30'$.`,
      `$${ang(u + E + w)} = 2 \\cdot 22^\\circ 30' = 45^\\circ$, iar $${ang(E + u + w)} = ${ang(E + w + u)} = \\frac{180^\\circ - 45^\\circ}{2} = 67^\\circ 30'$.`,
    ),
    verify: () => close(angOf(P, u + E + w), 45) && close(angOf(P, E + u + w), 67.5) && close(angOf(P, E + w + u), 67.5) && close(dist(P[n1], P[E]), a) && close(dist(P[n1], P[X]), a) && isSquare([P[n0], P[n1], P[n2], P[n3]]),
    fig: draw(P, { s: `${n0}-${n1}-${n2}-${n3}-${n0} ${n3}-${n1}-${E} ${u}-${w}` }),
  }
}

// ═════════════════════════════════════════ lesson 7, symmetry ═════════════════════════════════════════

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 115, ex. 2: which of EG, HF, EF, HG are axes of symmetry of the rectangle ABCD */
export function rectangleAxes(rng: Rng): Made {
  const a = int(rng, 4, 30), b = int(rng, 2, a - 1)
  const P: Pts = { ...rect(a, b), E: [a / 2, 0], F: [a, b / 2], G: [a / 2, b], H: [0, b / 2] }
  const isAxis = (l1: string, l2: string) => {
    const v = ['A', 'B', 'C', 'D'].map((n) => reflect(P[n], P[l1], P[l2]))
    return v.every((q) => ['A', 'B', 'C', 'D'].some((n) => dist(q, P[n]) < 1e-9))
  }
  return {
    text: `În dreptunghiul $ABCD$, cu $AB = ${a}$ cm și $BC = ${b}$ cm, punctele $E$, $F$, $G$, $H$ sunt mijloacele laturilor $AB$, $BC$, $CD$ și, respectiv, $AD$. Stabiliți care dintre dreptele $EG$, $HF$, $EF$ și $HG$ sunt axe de simetrie ale dreptunghiului $ABCD$ și calculați lungimile segmentelor $EG$ și $HF$.`,
    solution: lines(
      `Axele de simetrie ale dreptunghiului (cu laturile diferite) sunt mediatoarele laturilor lui.`,
      `$EG$ unește mijloacele laturilor opuse $AB$ și $CD$: este mediatoarea lui $[AB]$ și a lui $[CD]$, deci este axă de simetrie. La fel $HF$, mediatoarea laturilor $AD$ și $BC$.`,
      `$EF$ și $HG$ nu sunt axe: $EF$ este paralela cu $AC$ prin mijlocul lui $AB$, nu este mediatoarea nici unei laturi și nu duce vârfurile unele în altele. Axe de simetrie: $EG$ și $HF$.`,
      `$EG = BC = ${b}$ cm și $HF = AB = ${a}$ cm.`,
    ),
    verify: () => isAxis('E', 'G') && isAxis('H', 'F') && !isAxis('E', 'F') && !isAxis('H', 'G') && close(dist(P.E, P.G), b) && close(dist(P.H, P.F), a),
    fig: draw(P, { s: 'A-B-C-D-A E-G H-F' }),
  }
}

/** p. 116, ex. 5: a parallel to BC in an isosceles triangle meets the sides in two points symmetric about the bisector of A */
export function parallelSymmetric(rng: Rng): Made {
  const s = int(rng, 6, 30), x = int(rng, 2, s - 2), al = int(rng, 30, 100)
  const h = al / 2
  const B: Pt = [-s * Math.sin(rad(h)), -s * Math.cos(rad(h))], C: Pt = [s * Math.sin(rad(h)), -s * Math.cos(rad(h))]
  const P: Pts = { A: [0, 0], B, C, D: [(x / s) * B[0], (x / s) * B[1]], E: [(x / s) * C[0], (x / s) * C[1]], F: [0, -s * Math.cos(rad(h))] }
  const be = (180 - al) / 2
  return {
    text: `În triunghiul isoscel $ABC$, $AB = AC = ${s}$ cm și $${ang('BAC')} = ${al}^\\circ$, se duce o paralelă la baza $BC$ care intersectează $AB$ în $D$ și $AC$ în $E$, cu $AD = ${x}$ cm. Arătați că $D$ și $E$ sunt simetrice față de bisectoarea unghiului $BAC$ și aflați $AE$, $EC$ și măsura unghiului $ADE$.`,
    solution: lines(
      `Bisectoarea unghiului $A$ este axă de simetrie a triunghiului isoscel (e și mediatoarea bazei $BC$). Simetria față de ea duce $B$ în $C$, deci dreapta $AB$ în dreapta $AC$; dreapta $DE \\perp$ axa (căci $DE \\parallel BC \\perp$ axa) rămâne la fel, deci simetricul lui $D \\in AB$ este punctul în care $DE$ taie $AC$, adică $E$.`,
      `Simetria păstrează distanțele: $AE = AD = ${x}$ cm, iar $EC = AC - AE = ${s} - ${x} = ${s - x}$ cm.`,
      `$${ang('ABC')} = ${ang('ACB')} = \\frac{180^\\circ - ${al}^\\circ}{2} = ${dd(be)}$. Din $DE \\parallel BC$ (unghiuri corespondente): $${ang('ADE')} = ${ang('ABC')} = ${dd(be)}$.`,
    ),
    verify: () => close(dist(P.A, P.E), x) && close(dist(P.E, P.C), s - x) && close(angOf(P, 'ADE'), be) && close(P.D[0], -P.E[0]) && close(P.D[1], P.E[1]) && close(angOf(P, 'ABC'), be),
    fig: draw(P, { s: 'A-B-C-A D-E A-F', l: { F: '' } }),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 116, ex. 8: AM and AN symmetric to the bisector AD about AB and AC, ∡MAN given */
export function reflectedBisector(rng: Rng): Made {
  const al = int(rng, 20, 80), h = al / 2
  const B: Pt = [-Math.sin(rad(h)), -Math.cos(rad(h))], C: Pt = [Math.sin(rad(h)), -Math.cos(rad(h))], D: Pt = [0, -Math.cos(rad(h))]
  const A: Pt = [0, 0], M = reflect(D, A, B), N = reflect(D, A, C)
  const P: Pts = { A, B, C, D, M, N }
  const be = (180 - al) / 2
  return {
    text: `Fie triunghiul isoscel $ABC$, $AB \\equiv AC$, în care $AD$ este bisectoarea unghiului $BAC$, $D \\in BC$. Știind că $AM$ și $AN$ sunt simetricele bisectoarei $AD$ față de laturile $AB$ și, respectiv, $AC$ și $${ang('MAN')} = ${2 * al}^\\circ$, determinați măsura unghiului $BAC$ și măsurile unghiurilor $B$ și $C$.`,
    solution: lines(
      `Simetria față de dreapta $AB$ duce $AD$ în $AM$, deci $${ang('BAM')} = ${ang('BAD')}$; la fel $${ang('CAN')} = ${ang('CAD')}$. Cum $AD$ este bisectoarea, $${ang('BAD')} = ${ang('CAD')} = x$, unde $x = ${ang('BAC')} : 2$.`,
      `Semidreptele $AM$ și $AN$ sunt de o parte și de alta a lui $AD$: $${ang('MAN')} = ${ang('MAB')} + ${ang('BAD')} + ${ang('DAC')} + ${ang('CAN')} = 4x$.`,
      `$4x = ${2 * al}^\\circ$, deci $x = ${fmt(h)}^\\circ$ și $${ang('BAC')} = 2x = ${al}^\\circ$.`,
      `Triunghiul $ABC$ este isoscel: $${ang('B')} = ${ang('C')} = \\frac{180^\\circ - ${al}^\\circ}{2} = ${dd(be)}$.`,
    ),
    verify: () => close(angOf(P, 'MAN'), 2 * al) && close(angOf(P, 'BAC'), al) && close(angOf(P, 'ABC'), be) && close(angOf(P, 'BAM'), angOf(P, 'BAD')),
    fig: draw(P, { s: 'A-B-C-A A-D A-M A-N' }),
  }
}

// ═════════════════════════════════════════ the kinds ═════════════════════════════════════════

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-m-rhombus', label: 'Rombul (Mate 2000+)', topic: 'Geometrie', joins: 'vii-rhombus',
    forms: {
      1: [halfAngleDiagonal, perimeterEqual, twoEquilateral, diagonalEqualsSide],
      2: [centroidsRhombus, symmetricRhombus, halfParallelogram, rectangleMidRhombus],
      3: [rectangleDiagonalsSixty, midpointQuad, isoscelesThirty, bisectorAngle, rhombusHeight, lineThroughCenter],
    },
  },
  {
    id: 'vii-m2000-m-square', label: 'Pătratul (Mate 2000+)', topic: 'Geometrie', joins: 'vii-square',
    forms: {
      1: [samePerimeter, rectangleFromSquare, squareCenter, midpointSquare],
      2: [rotatedSquare, reflectCenter, bisectorRectangle, squareInRightAngle, symmetricSquare],
      3: [rectangleTwoSquares, squareThirty, solveX, squareOnIsosceles, diagonalExtension],
    },
  },
  {
    id: 'vii-m2000-m-symmetry', label: 'Centrul și axele de simetrie (Mate 2000+)', topic: 'Geometrie', joins: 'vii-square',
    forms: {
      1: [rectangleAxes, parallelSymmetric],
      2: [reflectedBisector],
      3: [],
    },
  },
]
