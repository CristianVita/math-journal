// Grade VII geometry after the workbook "cu puișorul", photographed by the user on 5 December 2026
// (`clasa7\Culegerea cu puisorul\Geometrie\5 Patrulaterul (p. 53-72)\5.3 Linia mijlocie …`, answers p. 125): lesson 5.3,
// the midline of a triangle and the centroid (pp. 56–57). One new kind, `vii-midline-centroid`. Levels by stars:
// * ex. 1, 2, 3, 4, 5, 6 (level 1); ** ex. 10, 14, 16 (with 15), 18 (level 2); *** ex. 22 and, since the other ***
// exercises are proofs, the longest ** ones, ex. 17 and 19, plus ex. 23 asked as a computation (AD = AC/3) (level 3).
// Left out: the proofs ex. 7 a), 8, 9, 11, 13, 15 (only inside ex. 16), 20, 21, 24, 25, 26 and ex. 23 as a proof;
// ex. 7 b) and 12 ask only for a name (the kind of the midlines / of MNPQ), with no numbers. Ex. 17 of the book has
// FE = 4 cm with AF = 10 cm, BC = 30 cm, which no triangle has (with ∡A = 90°, FE lies strictly between AF/2 and AF):
// the generated FE stays in that range. Ex. 19 has no figure (it would pick one of the two cases); every other form
// draws its own (figureFor does not read "M, N, P sunt mijloacele laturilor…" nor the centroid G). Each form names its
// exercise.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { int, shuffle, type Rng } from './tex'
import { lines } from './grade7puisor5'
import { mid, meet, plane, type Pt } from '../models/figure'

/** a length as the book writes it: 3,5 */
const n = (x: number) => String(Math.round(x * 1e4) / 1e4).replace('.', '{,}')
const close = (a: number, b: number) => Math.abs(a - b) < 1e-9
const P = (s: string) => `\\mathcal{P}_{${s}}`
const T = (s: string) => `\\triangle ${s}`

/** the vertices of a triangle with BC = a, CA = b, AB = c: B and C on the bottom line */
function tri(a: number, b: number, c: number): Record<'A' | 'B' | 'C', Pt> {
  const x = (c * c - b * b + a * a) / (2 * a)
  return { A: [x, Math.sqrt(Math.max(c * c - x * x, 0))], B: [0, 0], C: [a, 0] }
}
/** three sides that make a triangle which is not too flat */
const fair = (a: number, b: number, c: number) => a + b > 1.3 * c && a + c > 1.3 * b && b + c > 1.3 * a && Math.max(a, b, c) <= 2.5 * Math.min(a, b, c)
/** a triangle of a pleasant shape, when the statement gives no sides */
const SHAPE = (): Record<'A' | 'B' | 'C', Pt> => ({ A: [2.2, 4], B: [0, 0], C: [6, 0] })
const add = (a: Pt, b: Pt, c: Pt): Pt => [a[0] + b[0] - c[0], a[1] + b[1] - c[1]]
/** a parallelogram ABCD with AB = a, AD = b (the drawing keeps AD/AB between 0,5 and 1,4) */
const para = (a: number, b: number): Record<'A' | 'B' | 'C' | 'D', Pt> => {
  const r = Math.min(Math.max(b / a, 0.5), 1.4), u = 6, v = 6 * r, t = (62 * Math.PI) / 180
  const D: Pt = [v * Math.cos(t), v * Math.sin(t)]
  return { A: [0, 0], B: [u, 0], C: [u + D[0], D[1]], D }
}

type Unit = 'mm' | 'cm' | 'dm' | 'm'
const PER_CM: Record<Unit, number> = { mm: 0.1, cm: 1, dm: 10, m: 100 }
/** a length in millimetres, written in a unit */
const inUnit = (mm: number, u: Unit) => n(mm / 10 / PER_CM[u])

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 56, ex. 1: the three midlines from the sides, given in different units */
export function midlinesFromSides(rng: Rng): Made {
  let a: number, b: number, c: number
  do { [a, b, c] = [int(rng, 3, 15) * 10, int(rng, 3, 15) * 10, int(rng, 3, 15) * 10] } while (!fair(a, b, c) || new Set([a, b, c]).size < 3)
  const units = shuffle(rng, ['mm', 'cm', 'dm'] as Unit[])
  const [uc, ua, ub] = units // AB, BC, AC
  const p = tri(a, b, c)
  const M = mid(p.A, p.B), N = mid(p.B, p.C), Q = mid(p.A, p.C)
  const conv = (side: string, mm: number, u: Unit) => u === 'cm' ? `$${side} = ${n(mm / 10)}$ cm` : `$${side} = ${inUnit(mm, u)}$ ${u} $= ${n(mm / 10)}$ cm`
  return {
    text: `Fie $M$, $N$, $P$ mijloacele laturilor $[AB]$, $[BC]$, respectiv $[AC]$ ale $${T('ABC')}$ cu $AB = ${inUnit(c, uc)}$ ${uc}, $BC = ${inUnit(a, ua)}$ ${ua} și $AC = ${inUnit(b, ub)}$ ${ub}. Calculați lungimile liniilor mijlocii $MN$, $NP$ și $MP$, în centimetri.`,
    solution: lines(
      `Transformăm în centimetri: ${conv('AB', c, uc)}, ${conv('BC', a, ua)}, ${conv('AC', b, ub)}.`,
      'Linia mijlocie unește mijloacele a două laturi, este paralelă cu a treia latură și are jumătate din lungimea ei.',
      `$MN$ este linie mijlocie în $${T('ABC')}$ ($M$ mijlocul lui $[AB]$, $N$ mijlocul lui $[BC]$), deci $MN = \\frac{AC}{2} = \\frac{${n(b / 10)}}{2} = ${n(b / 20)}$ cm.`,
      `$NP = \\frac{AB}{2} = \\frac{${n(c / 10)}}{2} = ${n(c / 20)}$ cm, $MP = \\frac{BC}{2} = \\frac{${n(a / 10)}}{2} = ${n(a / 20)}$ cm.`,
    ),
    verify: () => close(Math.hypot(M[0] - N[0], M[1] - N[1]), b / 2) && close(Math.hypot(N[0] - Q[0], N[1] - Q[1]), c / 2) && close(Math.hypot(M[0] - Q[0], M[1] - Q[1]), a / 2),
    fig: plane({ ...p, M, N, P: Q }, 190, { s: 'A-B-C-A M-N-P-M' }),
  }
}

/** p. 56, ex. 2: the perimeter of the triangle from its midlines, in different units */
export function perimeterFromMidlines(rng: Rng): Made {
  let x: number, y: number, z: number // MN, MP, PN in mm
  do { [x, y, z] = [int(rng, 2, 9) * 10, int(rng, 2, 9) * 10, int(rng, 2, 9) * 10] } while (!fair(x, y, z) || new Set([x, y, z]).size < 3)
  const [ux, uy, uz] = shuffle(rng, ['mm', 'cm', 'm'] as Unit[])
  const sum = (x + y + z) / 10
  const p = tri(2 * x, 2 * y, 2 * z) // BC = 2MN, AC = 2MP, AB = 2PN
  const conv = (s: string, mm: number, u: Unit) => u === 'cm' ? `$${s} = ${n(mm / 10)}$ cm` : `$${s} = ${inUnit(mm, u)}$ ${u} $= ${n(mm / 10)}$ cm`
  return {
    text: `Să se calculeze perimetrul $${T('ABC')}$ dacă $M$, $N$, $P$ sunt mijloacele laturilor $AB$, $AC$, $BC$, și $MN = ${inUnit(x, ux)}$ ${ux}, $MP = ${inUnit(y, uy)}$ ${uy}, $PN = ${inUnit(z, uz)}$ ${uz}.`,
    solution: lines(
      `În centimetri: ${conv('MN', x, ux)}, ${conv('MP', y, uy)}, ${conv('PN', z, uz)}.`,
      `$MN$, $MP$, $PN$ sunt linii mijlocii în $${T('ABC')}$, deci $BC = 2 \\cdot MN = ${n(x / 5)}$ cm, $AC = 2 \\cdot MP = ${n(y / 5)}$ cm, $AB = 2 \\cdot PN = ${n(z / 5)}$ cm.`,
      `$${P('ABC')} = AB + BC + AC = 2 \\cdot (MN + MP + PN) = 2 \\cdot ${n(sum)} = ${n(2 * sum)}$ cm.`,
    ),
    verify: () => close(2 * (x + y + z) / 10, (2 * x + 2 * y + 2 * z) / 10),
    fig: plane({ ...p, M: mid(p.A, p.B), N: mid(p.A, p.C), P: mid(p.B, p.C) }, 190, { s: 'A-B-C-A M-N-P-M' }),
  }
}

/** p. 56, ex. 3: the perimeter of an equilateral triangle from one midline */
export function equilateralMidline(rng: Rng): Made {
  const x = int(rng, 15, 150) / 10
  const p = tri(6, 6, 6)
  return {
    text: `Dacă o linie mijlocie $MN$ a triunghiului echilateral $ABC$ are $${n(x)}$ cm, aflați perimetrul triunghiului.`,
    solution: lines(
      `Linia mijlocie are jumătate din lungimea laturii cu care este paralelă, deci latura triunghiului este $2 \\cdot ${n(x)} = ${n(2 * x)}$ cm.`,
      `Triunghiul este echilateral: $${P('ABC')} = 3 \\cdot ${n(2 * x)} = ${n(6 * x)}$ cm.`,
    ),
    verify: () => close(6 * x, 3 * 2 * x),
    fig: plane({ ...p, M: mid(p.A, p.B), N: mid(p.A, p.C) }, 160, { s: 'A-B-C-A M-N' }),
  }
}

/** p. 56, ex. 4: the small equilateral triangle at a vertex */
export function equilateralCorner(rng: Rng): Made {
  const t = int(rng, 8, 60) / 10, pe = 3 * t
  const p = tri(6, 6, 6)
  const [E, F] = [mid(p.A, p.B), mid(p.A, p.C)]
  return {
    text: `În triunghiul echilateral $MNP$, $E$ și $F$ sunt mijloacele laturilor $MN$, respectiv $MP$. Dacă $${P('EFM')} = ${n(pe)}$ cm, aflați $${P('MNP')}$.`,
    solution: lines(
      `$EF$ este linie mijlocie în $${T('MNP')}$, deci $EF = \\frac{NP}{2}$; de asemenea $ME = \\frac{MN}{2}$ și $MF = \\frac{MP}{2}$.`,
      `Cum $MN = NP = MP$, avem $ME = MF = EF$: $${T('EFM')}$ este echilateral (isoscel cu un unghi de $60^\\circ$), cu latura $ME = \\frac{${n(pe)}}{3} = ${n(t)}$ cm.`,
      `Atunci $MN = 2 \\cdot ME = ${n(2 * t)}$ cm și $${P('MNP')} = 3 \\cdot ${n(2 * t)} = ${n(6 * t)}$ cm (dublul perimetrului $${T('EFM')}$).`,
    ),
    verify: () => close(6 * t, 2 * pe),
    fig: plane({ M: p.A, N: p.B, P: p.C, E, F }, 160, { s: 'M-N-P-M E-F' }),
  }
}

/** p. 56, ex. 5: a side from the other two and the perimeter of the medial triangle */
export function sideFromMedialPerimeter(rng: Rng): Made {
  let a: number, b: number, c: number
  do { [a, b, c] = [int(rng, 4, 30), int(rng, 4, 30), int(rng, 4, 30)] } while (!fair(a, b, c) || (a + b + c) % 2 === 1 && rng() < 0.6)
  const pm = (a + b + c) / 2
  const p = tri(a, b, c)
  return {
    text: `În $${T('ABC')}$, $M$, $N$, $P$ sunt mijloacele laturilor $AB$, $AC$, $BC$. Aflați $BC$ dacă $AB = ${c}$ cm, $AC = ${b}$ cm și perimetrul $${T('MNP')}$ este $${n(pm)}$ cm.`,
    solution: lines(
      `$MN$, $NP$, $MP$ sunt linii mijlocii: $MN = \\frac{BC}{2}$, $NP = \\frac{AB}{2}$, $MP = \\frac{AC}{2}$, deci $${P('MNP')} = \\frac{AB + BC + AC}{2}$.`,
      `Atunci $AB + BC + AC = 2 \\cdot ${n(pm)} = ${n(2 * pm)}$ cm, iar $BC = ${n(2 * pm)} - ${c} - ${b} = ${a}$ cm.`,
    ),
    verify: () => close(2 * pm - b - c, a),
    fig: plane({ ...p, M: mid(p.A, p.B), N: mid(p.A, p.C), P: mid(p.B, p.C) }, 190, { s: 'A-B-C-A M-N-P-M' }),
  }
}

/** p. 56, ex. 6: the centroid divides each median in the ratio 2 : 1 */
export function centroidMedians(rng: Rng): Made {
  const s = int(rng, 2, 12), t = int(rng, 1, 9), u = int(rng, 1, 9)
  const p = SHAPE()
  const M = mid(p.A, p.B), N = mid(p.B, p.C), Q = mid(p.A, p.C)
  const G: Pt = [(p.A[0] + p.B[0] + p.C[0]) / 3, (p.A[1] + p.B[1] + p.C[1]) / 3]
  return {
    text: `În triunghiul $ABC$, $M$, $N$ și $P$ sunt mijloacele laturilor $AB$, $BC$ și $AC$, iar $AN \\cap MC = \\{G\\}$. a) Dacă $AN = ${3 * s}$ cm, aflați $AG$ și $GN$. b) Dacă $BG = ${2 * t}$ cm, aflați $GP$ și $BP$. c) Dacă $MG = ${u}$ cm, aflați $GC$ și $MC$.`,
    solution: lines(
      `$AN$ și $CM$ sunt mediane, deci $G$ este centrul de greutate al $${T('ABC')}$; mediana $BP$ trece și ea prin $G$. Centrul de greutate se află pe fiecare mediană la o treime de latură și două treimi de vârf.`,
      `a) $AG = \\frac{2}{3} \\cdot AN = \\frac{2}{3} \\cdot ${3 * s} = ${2 * s}$ cm, $GN = \\frac{1}{3} \\cdot ${3 * s} = ${s}$ cm.`,
      `b) $BG = 2 \\cdot GP$, deci $GP = \\frac{${2 * t}}{2} = ${t}$ cm și $BP = BG + GP = ${2 * t} + ${t} = ${3 * t}$ cm.`,
      `c) $GC = 2 \\cdot MG = ${2 * u}$ cm și $MC = MG + GC = ${u} + ${2 * u} = ${3 * u}$ cm.`,
    ),
    verify: () => close(Math.hypot(G[0] - p.A[0], G[1] - p.A[1]) / Math.hypot(N[0] - p.A[0], N[1] - p.A[1]), 2 / 3) && close(Math.hypot(G[0] - Q[0], G[1] - Q[1]) * 3, Math.hypot(p.B[0] - Q[0], p.B[1] - Q[1])),
    fig: plane({ ...p, M, N, P: Q, G }, 190, { s: 'A-B-C-A A-N C-M B-P', dot: 'G', l: { G: 'se' } }),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 56, ex. 10: the points at a quarter of two sides */
export function quarterPoints(rng: Rng): Made {
  const p = SHAPE()
  const M = mid(p.A, p.B), N = mid(p.A, p.C), Pp = mid(p.A, M), Q = mid(p.A, N)
  const fig = plane({ ...p, M, N, P: Pp, Q }, 190, { s: 'A-B-C-A M-N P-Q' })
  const intro = `În $${T('ABC')}$, $M$ și $N$ sunt mijloacele laturilor $AB$ și $AC$, $P \\in [AB]$, $Q \\in [AC]$ astfel încât $AP = \\frac{AB}{4}$, $AQ = \\frac{AC}{4}$.`
  const why = `$AP = \\frac{AB}{4} = \\frac{AM}{2}$, deci $P$ este mijlocul lui $[AM]$; la fel, $Q$ este mijlocul lui $[AN]$. $PQ$ este linie mijlocie în $${T('AMN')}$, iar $MN$ este linie mijlocie în $${T('ABC')}$: $PQ = \\frac{MN}{2}$ și $MN = \\frac{BC}{2}$, deci $PQ = \\frac{BC}{4}$.`
  if (rng() < 0.5) {
    const x = int(rng, 5, 60) / 10
    return {
      text: `${intro} Dacă $PQ = ${n(x)}$ cm, aflați $BC$.`,
      solution: lines(why, `$MN = 2 \\cdot PQ = ${n(2 * x)}$ cm și $BC = 2 \\cdot MN = 4 \\cdot PQ = ${n(4 * x)}$ cm.`),
      verify: () => close(4 * x, 2 * (2 * x)),
      fig,
    }
  }
  const bc = int(rng, 6, 64)
  return {
    text: `${intro} Dacă $BC = ${bc}$ cm, aflați $MN$ și $PQ$.`,
    solution: lines(why, `$MN = \\frac{${bc}}{2} = ${n(bc / 2)}$ cm și $PQ = \\frac{MN}{2} = ${n(bc / 4)}$ cm.`),
    verify: () => close(bc / 4, bc / 2 / 2),
    fig,
  }
}

/** p. 57, ex. 14: the midpoints of the half-diagonals of a parallelogram */
export function halfDiagonals(rng: Rng): Made {
  const a = int(rng, 4, 30)
  let b: number
  do b = int(rng, 3, 25); while (b === a)
  const q = para(a, b)
  const O = mid(q.A, q.C)
  const fig = plane({ ...q, O, M: mid(q.A, O), N: mid(q.B, O), P: mid(q.C, O), Q: mid(q.D, O) }, 200, { s: 'A-B-C-D-A A-C B-D M-N-P-Q-M', l: { O: 'e' } })
  const intro = `În paralelogramul $ABCD$, $M$, $N$, $P$, $Q$ sunt mijloacele segmentelor $AO$, $BO$, $CO$, $DO$, unde $\\{O\\} = AC \\cap BD$.`
  const why = `$MN$ este linie mijlocie în $${T('AOB')}$, deci $MN = \\frac{AB}{2}$; la fel $NP = \\frac{BC}{2}$ (în $${T('BOC')}$), $PQ = \\frac{CD}{2}$, $QM = \\frac{DA}{2}$.`
  if (rng() < 0.5) {
    const per = 2 * (a + b)
    return {
      text: `${intro} Dacă perimetrul paralelogramului $ABCD$ este $${per}$ cm, aflați $${P('MNPQ')}$.`,
      solution: lines(why, `$${P('MNPQ')} = \\frac{AB + BC + CD + DA}{2} = \\frac{${P('ABCD')}}{2} = \\frac{${per}}{2} = ${a + b}$ cm.`),
      verify: () => close(per / 2, a + b),
      fig,
    }
  }
  return {
    text: `${intro} Dacă $AB = ${a}$ cm și $BC = ${b}$ cm, aflați laturile și perimetrul patrulaterului $MNPQ$.`,
    solution: lines(why, `$MN = PQ = \\frac{${a}}{2} = ${n(a / 2)}$ cm, $NP = QM = \\frac{${b}}{2} = ${n(b / 2)}$ cm, iar $${P('MNPQ')} = 2 \\cdot (${n(a / 2)} + ${n(b / 2)}) = ${a + b}$ cm.`),
    verify: () => close(2 * (a / 2 + b / 2), a + b),
    fig,
  }
}

/** p. 57, ex. 16 (with ex. 15): the median AM of triangle ACD cuts the diagonal BD at a third */
export function parallelogramCentroid(rng: Rng): Made {
  const q = para(int(rng, 5, 9), int(rng, 3, 5))
  const M = mid(q.C, q.D), E = meet(q.A, M, q.D, q.B)
  const fig = plane({ ...q, M, E }, 200, { s: 'A-B-C-D-A A-M D-B', l: { E: 's' } })
  const why = `Fie $\\{O\\} = AC \\cap BD$; diagonalele paralelogramului se înjumătățesc, deci $DO = \\frac{DB}{2}$. În $${T('ACD')}$, $AM$ și $DO$ sunt mediane, deci $E$ este centrul de greutate: $DE = \\frac{2}{3} \\cdot DO = \\frac{2}{3} \\cdot \\frac{DB}{2} = \\frac{DB}{3}$.`
  const intro = 'În paralelogramul $ABCD$ fie $M$ mijlocul lui $[CD]$ și $DB \\cap AM = \\{E\\}$.'
  if (rng() < 0.5) {
    const x = int(rng, 2, 40) / (rng() < 0.7 ? 1 : 2)
    return {
      text: `${intro} Dacă $DE = ${n(x)}$ cm, aflați lungimea lui $[DB]$.`,
      solution: lines(why, `$DB = 3 \\cdot DE = 3 \\cdot ${n(x)} = ${n(3 * x)}$ cm.`),
      verify: () => close(Math.hypot(E[0] - q.D[0], E[1] - q.D[1]) * 3, Math.hypot(q.B[0] - q.D[0], q.B[1] - q.D[1])),
      fig,
    }
  }
  const db = 3 * int(rng, 2, 30)
  return {
    text: `${intro} Dacă $DB = ${db}$ cm, aflați lungimile segmentelor $[DE]$ și $[EB]$.`,
    solution: lines(why, `$DE = \\frac{${db}}{3} = ${db / 3}$ cm și $EB = DB - DE = ${db} - ${db / 3} = ${(2 * db) / 3}$ cm.`),
    verify: () => close(Math.hypot(E[0] - q.D[0], E[1] - q.D[1]) * 3, Math.hypot(q.B[0] - q.D[0], q.B[1] - q.D[1])) && close(db - db / 3, (2 * db) / 3),
    fig,
  }
}

/** p. 57, ex. 18: the parallels through the centre to two sides */
export function parallelogramAMON(rng: Rng): Made {
  const a = int(rng, 3, 30)
  let b: number
  do b = int(rng, 3, 30); while (b === a)
  const q = para(a, b)
  const O = mid(q.A, q.C), M = mid(q.A, q.D), N = mid(q.A, q.B)
  const fig = plane({ ...q, O, M, N }, 200, { s: 'A-B-C-D-A A-C B-D O-M O-N', l: { O: 'e' } })
  const intro = 'În paralelogramul $ABCD$, prin $O$ se duc paralele la $AB$ și $AD$ care intersectează $AD$ în $M$, respectiv $AB$ în $N$ ($\\{O\\} = BD \\cap AC$).'
  const why = `$O$ este mijlocul lui $[BD]$. În $${T('ABD')}$, $OM \\parallel AB$, deci $M$ este mijlocul lui $[AD]$ și $OM$ este linie mijlocie: $OM = \\frac{AB}{2}$, $AM = \\frac{AD}{2}$. La fel, $ON \\parallel AD$ dă $N$ mijlocul lui $[AB]$, $ON = \\frac{AD}{2}$, $AN = \\frac{AB}{2}$.`
  if (rng() < 0.5) {
    return {
      text: `${intro} Dacă $AB = ${a}$ cm, $BC = ${b}$ cm, aflați perimetrul patrulaterului $AMON$.`,
      solution: lines(why, `$AD = BC = ${b}$ cm, deci $${P('AMON')} = AM + OM + ON + AN = \\frac{${b}}{2} + \\frac{${a}}{2} + \\frac{${b}}{2} + \\frac{${a}}{2} = ${a} + ${b} = ${a + b}$ cm.`),
      verify: () => close(b / 2 + a / 2 + b / 2 + a / 2, a + b),
      fig,
    }
  }
  return {
    text: `${intro} Dacă perimetrul patrulaterului $AMON$ este $${a + b}$ cm și $AB = ${a}$ cm, aflați $BC$ și perimetrul paralelogramului $ABCD$.`,
    solution: lines(why, `$${P('AMON')} = \\frac{AD + AB + AD + AB}{2} = AB + AD$, deci $AD = ${a + b} - ${a} = ${b}$ cm, $BC = AD = ${b}$ cm, iar $${P('ABCD')} = 2 \\cdot ${P('AMON')} = ${2 * (a + b)}$ cm.`),
    verify: () => close(a + b - a, b) && close(2 * (a + b), 2 * a + 2 * b),
    fig,
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 57, ex. 22: the triangle formed by the parallels through the vertices to the opposite sides */
export function parallelsThroughVertices(rng: Rng): Made {
  let a: number, b: number, c: number
  do { [a, b, c] = [int(rng, 3, 20), int(rng, 3, 20), int(rng, 3, 20)] } while (!fair(a, b, c))
  const p = tri(a, b, c)
  const M = add(p.B, p.C, p.A), N = add(p.A, p.C, p.B), Q = add(p.A, p.B, p.C)
  const fig = plane({ ...p, M, N, P: Q }, 200, { s: 'A-B-C-A M-N-P-M' })
  const intro = `Prin vârfurile $${T('ABC')}$ se duc paralele la laturile opuse, care formează $${T('MNP')}$ ($A \\in NP$, $B \\in MP$, $C \\in MN$).`
  const why = `$ABCN$ are laturile opuse paralele două câte două, deci este paralelogram și $AN = BC$; la fel $APBC$ este paralelogram, deci $AP = BC$. Așadar $A$ este mijlocul lui $[NP]$ și $NP = 2 \\cdot BC$. Analog, $B$ și $C$ sunt mijloacele lui $[MP]$ și $[MN]$: laturile $${T('ABC')}$ sunt linii mijlocii în $${T('MNP')}$.`
  const per = a + b + c
  if (rng() < 0.5) {
    return {
      text: `${intro} Dacă perimetrul $${T('ABC')}$ este $${per}$ cm, aflați perimetrul $${T('MNP')}$.`,
      solution: lines(why, `$${P('MNP')} = 2 \\cdot (BC + AC + AB) = 2 \\cdot ${per} = ${2 * per}$ cm.`),
      verify: () => close(Math.hypot(N[0] - Q[0], N[1] - Q[1]), 2 * a) && close(Math.hypot(M[0] - Q[0], M[1] - Q[1]), 2 * b),
      fig,
    }
  }
  return {
    text: `${intro} Dacă $AB = ${c}$ cm, $BC = ${a}$ cm și $AC = ${b}$ cm, aflați laturile și perimetrul $${T('MNP')}$, apoi raportul ariilor $\\frac{\\mathcal{A}_{ABC}}{\\mathcal{A}_{MNP}}$.`,
    solution: lines(
      why,
      `$NP = 2 \\cdot ${a} = ${2 * a}$ cm, $MP = 2 \\cdot ${b} = ${2 * b}$ cm, $MN = 2 \\cdot ${c} = ${2 * c}$ cm, iar $${P('MNP')} = ${2 * per}$ cm.`,
      `Liniile mijlocii împart $${T('MNP')}$ în patru triunghiuri congruente ($${T('ABC')}$, $${T('NCA')}$, $${T('CMB')}$, $${T('APB')}$, cu laturile congruente două câte două), deci $\\frac{\\mathcal{A}_{ABC}}{\\mathcal{A}_{MNP}} = \\frac{1}{4}$.`,
    ),
    verify: () => {
      const area = (x: Pt, y: Pt, z: Pt) => Math.abs((y[0] - x[0]) * (z[1] - x[1]) - (z[0] - x[0]) * (y[1] - x[1])) / 2
      return close(area(p.A, p.B, p.C) * 4, area(M, N, Q)) && close(Math.hypot(M[0] - N[0], M[1] - N[1]), 2 * c)
    },
    fig,
  }
}

/** p. 57, ex. 17: the centroid on two medians, and a median equal to half the side */
export function centroidRightAngle(rng: Rng): Made {
  const k = int(rng, 2, 10)
  const fe = int(rng, 12 * k, 18 * k) / 10 // strictly between AF/2 = k and AF = 2k: such a triangle exists
  // the triangle: ∡A = 90°, BC = 6k, BE = 3·FE; AC = c, AB = b with b² + c² = 36k², b² + c²/4 = 9FE²
  const c = Math.sqrt(((36 * k * k - 9 * fe * fe) * 4) / 3), b = Math.sqrt(36 * k * k - c * c)
  // turned so that BC lies flat: the right angle at A is not given away by the drawing
  const w = Math.atan2(b, c), rot = ([x, y]: Pt): Pt => [x * Math.cos(w) + y * Math.sin(w), -x * Math.sin(w) + y * Math.cos(w)]
  const p = { A: rot([0, 0]), B: rot([0, -b]), C: rot([c, 0]) }
  const D = mid(p.B, p.C), E = mid(p.A, p.C), F = meet(p.A, D, p.B, E)
  const fig = plane({ ...p, D, E, F }, 190, { s: 'A-B-C-A A-D B-E', l: { F: 'n' } })
  return {
    text: `În triunghiul $ABC$, $E$ și $D$ sunt mijloacele laturilor $AC$ și $BC$. Dacă $AD \\cap BE = \\{F\\}$, $AF = ${2 * k}$ cm, $FE = ${n(fe)}$ cm, iar $BC = ${6 * k}$ cm, aflați lungimile $[BF]$ și $[AD]$ și măsura $\\angle BAC$.`,
    solution: lines(
      `$AD$ și $BE$ sunt mediane, deci $F$ este centrul de greutate al $${T('ABC')}$: $BF = 2 \\cdot FE = 2 \\cdot ${n(fe)} = ${n(2 * fe)}$ cm și $AF = \\frac{2}{3} \\cdot AD$.`,
      `$AD = \\frac{3}{2} \\cdot AF = \\frac{3}{2} \\cdot ${2 * k} = ${3 * k}$ cm.`,
      `$D$ este mijlocul lui $[BC]$, deci $BD = DC = \\frac{${6 * k}}{2} = ${3 * k}$ cm $= AD$. Triunghiurile $ABD$ și $ACD$ sunt isoscele: $\\angle DAB = \\angle DBA$ și $\\angle DAC = \\angle DCA$. Din suma unghiurilor $${T('ABC')}$, $2 \\cdot (\\angle DAB + \\angle DAC) = 180^\\circ$, deci $\\angle BAC = 90^\\circ$.`,
    ),
    verify: () => {
      const d = (x: Pt, y: Pt) => Math.hypot(x[0] - y[0], x[1] - y[1])
      return close(d(p.A, F), 2 * k) && close(d(F, E), fe) && close(d(p.B, p.C), 6 * k) && close(d(p.B, F), 2 * fe) && close(d(p.A, D), 3 * k)
    },
    fig,
  }
}

/** p. 57, ex. 19: an isosceles triangle with two midlines of different lengths: both cases */
export function isoscelesTwoMidlines(rng: Rng): Made {
  let x: number, y: number
  do { [x, y] = [int(rng, 2, 30) / 2, int(rng, 2, 30) / 2] } while (x === y || !Number.isInteger(x) && !Number.isInteger(y) && rng() < 0.7)
  // case 1: the legs are 2x, the base 2y; case 2: the legs are 2y, the base 2x
  const cases = [[x, y], [y, x]].map(([l, bs]) => ({ l: 2 * l, b: 2 * bs, ok: 2 * (2 * l) > 2 * bs, per: 4 * l + 2 * bs }))
  const say = (cs: (typeof cases)[number], i: number) => cs.ok
    ? `${i + 1}) Laturile congruente au $${n(cs.l)}$ cm și baza $${n(cs.b)}$ cm ($${n(cs.l)} + ${n(cs.l)} > ${n(cs.b)}$, triunghiul există): $\\mathcal{P} = 2 \\cdot ${n(cs.l)} + ${n(cs.b)} = ${n(cs.per)}$ cm.`
    : `${i + 1}) Laturile congruente ar avea $${n(cs.l)}$ cm și baza $${n(cs.b)}$ cm, dar $${n(cs.l)} + ${n(cs.l)} = ${n(2 * cs.l)} \\le ${n(cs.b)}$: triunghiul nu există.`
  const good = cases.filter((cs) => cs.ok)
  return {
    text: `Dacă într-un triunghi isoscel două linii mijlocii au lungimile de $${n(x)}$ cm și, respectiv, $${n(y)}$ cm, aflați perimetrul triunghiului.`,
    solution: lines(
      'Fiecare linie mijlocie are jumătate din latura cu care este paralelă. Liniile mijlocii paralele cu laturile congruente sunt congruente, deci cele două linii mijlocii de lungimi diferite corespund unei laturi congruente și bazei.',
      say(cases[0], 0),
      say(cases[1], 1),
      good.length === 2 ? `Perimetrul este $${n(good[0].per)}$ cm sau $${n(good[1].per)}$ cm.` : `Perimetrul este $${n(good[0].per)}$ cm.`,
    ),
    verify: () => good.length >= 1 && good.every((cs) => cs.l + cs.l > cs.b) && close(cases[0].per + cases[1].per, 6 * (x + y)),
    noFig: true,
  }
}

/** p. 57, ex. 23, asked as a computation: the line from B through the middle of the median AM cuts AC at a third */
export function medianMidpointThird(rng: Rng): Made {
  const p = SHAPE()
  const M = mid(p.B, p.C), O = mid(p.A, M), D = meet(p.B, O, p.A, p.C)
  const fig = plane({ ...p, M, O, D }, 190, { s: 'A-B-C-A A-M B-D', l: { O: 'w' } })
  const ac = 3 * int(rng, 2, 20), bd = 4 * int(rng, 2, 15)
  const many = rng() < 0.5
  const text = `În triunghiul $ABC$, $M$ este mijlocul lui $[BC]$, iar $O$ este mijlocul lui $[AM]$. Dacă $BO \\cap AC = \\{D\\}$ și $AC = ${ac}$ cm${many ? `, $BD = ${bd}$ cm` : ''}, aflați lungimile segmentelor $[AD]$ și $[DC]$${many ? ', $[OD]$ și $[BO]$' : ''}.`
  return {
    text,
    solution: lines(
      `Fie $E$ mijlocul lui $[DC]$. În $${T('BCD')}$, $ME$ este linie mijlocie: $ME \\parallel BD$ și $ME = \\frac{BD}{2}$.`,
      `În $${T('AME')}$, $O$ este mijlocul lui $[AM]$ și $OD \\parallel ME$, deci $D$ este mijlocul lui $[AE]$ și $OD$ este linie mijlocie: $OD = \\frac{ME}{2} = \\frac{BD}{4}$.`,
      `Atunci $AD = DE = EC$, deci $AD = \\frac{AC}{3} = \\frac{${ac}}{3} = ${ac / 3}$ cm și $DC = ${ac} - ${ac / 3} = ${(2 * ac) / 3}$ cm.`,
      many ? `$OD = \\frac{${bd}}{4} = ${bd / 4}$ cm și $BO = BD - OD = ${bd} - ${bd / 4} = ${(3 * bd) / 4}$ cm.` : '',
    ),
    verify: () => {
      const d = (x: Pt, y: Pt) => Math.hypot(x[0] - y[0], x[1] - y[1])
      return close(d(p.A, D) * 3, d(p.A, p.C)) && close(d(O, D) * 4, d(p.B, D))
    },
    fig,
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-midline-centroid', label: 'Linia mijlocie în triunghi; centrul de greutate', topic: 'Geometrie',
    forms: {
      1: [midlinesFromSides, perimeterFromMidlines, equilateralMidline, equilateralCorner, sideFromMedialPerimeter, centroidMedians],
      2: [quarterPoints, halfDiagonals, parallelogramCentroid, parallelogramAMON],
      3: [parallelsThroughVertices, centroidRightAngle, isoscelesTwoMidlines, medianMidpointThird],
    },
  },
]

