// Grade VII geometry after the workbook "cu puișorul", photographed by the user on 5 December 2026
// (`clasa7\Culegerea cu puisorul\Geometrie\5 Patrulaterul (p. 53-72)\5.8 Linia mijlocie in trapez (p. 65-66)`,
// answers p. 127): lesson 5.8, the midline of a trapezoid (p. 66; p. 65 holds only the end of 5.7 and the theory).
// One new kind, `vii-trapezoid-midline`. Levels by the book's stars: ex. 1 (a; b–d) and 2 (a; b–e) (*) at level 1;
// ex. 3, 4, 6, 8, 9, 11 (**) at level 2; ex. 7 and 5 (the longest **, ex. 5 with Pythagoras for the height, as the
// book's answer 24 + 4√3 cm needs) and ex. 12 (***, asked as a computation: AM = EG + DF) at level 3.
// Left out: ex. 10 (a proof: EF ∥ BC) and ex. 12 as a proof (that EDFG is a right trapezoid); the 5.7 exercises on
// p. 65. In ex. 11 the parallels through M and K get the names P and Q on BC, so that the solution can say MP, KQ.
// Every form draws its own figure (no figure here shows an answer: the numbers are asked, not the shape), with the
// small base AB on top. Each form names its exercise. No errors found in the book's answers.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { int, pick, type Rng } from './tex'
import { close, lines } from './grade7puisor5'
import { meet, mid, plane, type Fig, type Pt } from '../models/figure'

type Pts = Record<string, Pt>
/** a length as the book writes it: 3,5 */
const n = (x: number) => String(Math.round(x * 1e4) / 1e4).replace('.', '{,}')
const T = (s: string) => `\\triangle ${s}`
const P = (s: string) => `\\mathcal{P}_{${s}}`
const ang = (s: string) => `\\angle ${s}`
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
/** k√3, as the book writes it */
const r3 = (k: number) => (k === 1 ? '\\sqrt{3}' : `${n(k)}\\sqrt{3}`)

/** a plane figure about 130 px high at most and 210 px wide */
function draw(p: Pts, more: Omit<Fig, 'w' | 'h' | 'p'> = {}): Fig {
  const xs = Object.values(p).map((q) => q[0]), ys = Object.values(p).map((q) => q[1])
  const aspect = (Math.max(...ys) - Math.min(...ys) || 1) / (Math.max(...xs) - Math.min(...xs) || 1)
  return plane(p, Math.round(clamp(20 + 125 / aspect, 120, 210)), more)
}
/** a trapezoid ABCD with AB ∥ DC, the small base AB on top, D at the origin */
const trap = (ab: number, dc: number, h: number, left: number): Pts => ({ D: [0, 0], C: [dc, 0], A: [left, h], B: [left + ab, h] })
/** a trapezoid of a pleasant shape from its bases (the drawing keeps AB between a fifth of DC and 0,7 · DC) */
const shaped = (ab: number, dc: number): Pts => {
  const a = clamp(ab, dc / 5, 0.7 * dc)
  return trap(a, dc, 0.5 * dc, 0.4 * (dc - a))
}

/** the midline MN of the trapezoid, with M on AD and N on BC */
const MIDLINE = 'Linia mijlocie a trapezului este paralelă cu bazele și are lungimea egală cu jumătate din suma bazelor'
const mn = (ab: string, dc: string, val: number) => `$MN = \\frac{AB + DC}{2} = \\frac{${ab} + ${dc}}{2} = ${n(val)}$ cm`

/** two different whole bases, the small one first */
function bases(rng: Rng, lo = 2, hi = 40): [number, number] {
  let a: number, b: number
  do { [a, b] = [int(rng, lo, hi), int(rng, lo, hi)] } while (b - a < 2 || b < 1.2 * a || b > 6 * a)
  return [a, b]
}

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 66, ex. 1 a): the midline from the bases */
export function midlineFromBases(rng: Rng): Made {
  const [ab, dc] = bases(rng)
  const p = shaped(ab, dc)
  const M = mid(p.A, p.D), N = mid(p.B, p.C)
  return {
    text: `În trapezul $ABCD$, $AB \\parallel CD$, $M$ și $N$ sunt mijloacele laturilor $AD$ și $BC$. Aflați $MN$ dacă $AB = ${ab}$ cm și $DC = ${dc}$ cm.`,
    solution: lines(`$MN$ este linia mijlocie a trapezului. ${MIDLINE}:`, `${mn(String(ab), String(dc), (ab + dc) / 2)}.`),
    verify: () => close(dist(M, N) * 2, dist(p.A, p.B) + dist(p.D, p.C)) && close(((ab + dc) / 2) * 2 - dc, ab),
    fig: draw({ ...p, M, N }, { s: 'A-B-C-D-A M-N' }),
  }
}

/** p. 66, ex. 1 b), c), d): a base from the midline */
export function baseFromMidline(rng: Rng): Made {
  const intro = 'În trapezul $ABCD$, $AB \\parallel CD$, $M$ și $N$ sunt mijloacele laturilor $AD$ și $BC$.'
  const why = `$MN$ este linia mijlocie a trapezului, deci $MN = \\frac{AB + DC}{2}$, adică $AB + DC = 2 \\cdot MN$.`
  const v = pick(rng, ['b', 'c', 'd'] as const)
  if (v === 'd') {
    const ab = int(rng, 2, 20), k = int(rng, 2, 4), dc = k * ab, m = ((k + 1) * ab) / 2
    const p = shaped(ab, dc)
    return {
      text: `${intro} Aflați $DC$ și $AB$ dacă $MN = ${n(m)}$ cm și $AB = \\frac{DC}{${k}}$.`,
      solution: lines(
        why,
        `$AB + DC = 2 \\cdot ${n(m)} = ${n(2 * m)}$ cm. Cum $DC = ${k} \\cdot AB$, avem $AB + ${k} \\cdot AB = ${k + 1} \\cdot AB = ${n(2 * m)}$.`,
        `$AB = ${n(2 * m)} : ${k + 1} = ${ab}$ cm și $DC = ${k} \\cdot ${ab} = ${dc}$ cm.`,
      ),
      verify: () => close((ab + dc) / 2, m) && close(dc / k, ab),
      fig: draw({ ...p, M: mid(p.A, p.D), N: mid(p.B, p.C) }, { s: 'A-B-C-D-A M-N' }),
    }
  }
  const [ab, dc] = bases(rng)
  const m = (ab + dc) / 2
  const p = shaped(ab, dc)
  const fig = draw({ ...p, M: mid(p.A, p.D), N: mid(p.B, p.C) }, { s: 'A-B-C-D-A M-N' })
  if (v === 'b') {
    return {
      text: `${intro} Aflați $AB$ dacă $MN = ${n(m)}$ cm și $DC = ${dc}$ cm.`,
      solution: lines(why, `$AB = 2 \\cdot MN - DC = 2 \\cdot ${n(m)} - ${dc} = ${n(2 * m)} - ${dc} = ${ab}$ cm.`),
      verify: () => close(2 * m - dc, ab),
      fig,
    }
  }
  return {
    text: `${intro} Aflați $DC$ dacă $MN = ${n(m)}$ cm și $AB = ${ab}$ cm.`,
    solution: lines(why, `$DC = 2 \\cdot MN - AB = 2 \\cdot ${n(m)} - ${ab} = ${n(2 * m)} - ${ab} = ${dc}$ cm.`),
    verify: () => close(2 * m - ab, dc),
    fig,
  }
}

/** the trapezoid of ex. 2 with its midline cut by the diagonals: Q on BD, P on AC */
function cutFig(ab: number, dc: number) {
  const p = shaped(ab, dc)
  const M = mid(p.A, p.D), N = mid(p.B, p.C)
  return { p, M, N, Q: meet(M, N, p.B, p.D), P: meet(M, N, p.A, p.C) }
}
const CUT_INTRO = 'În trapezul $ABCD$, $AB \\parallel CD$, $M$ și $N$ sunt mijloacele laturilor $AD$ și $BC$, $MN \\cap AC = \\{P\\}$ și $MN \\cap BD = \\{Q\\}$.'
const CUT_WHY = `$MN$ este linia mijlocie a trapezului, deci $MN \\parallel AB \\parallel DC$. În $${T('ABD')}$, $M$ este mijlocul lui $[AD]$ și $MQ \\parallel AB$, deci $MQ$ este linie mijlocie: $MQ = \\frac{AB}{2}$. La fel, în $${T('ABC')}$, $PN = \\frac{AB}{2}$, iar în $${T('ADC')}$, $MP = \\frac{DC}{2}$. Atunci $QP = MP - MQ = \\frac{DC - AB}{2}$.`

/** p. 66, ex. 2 a): the four segments on the midline from the bases */
export function diagonalSegments(rng: Rng): Made {
  const [ab, dc] = bases(rng, 2, 36)
  const f = cutFig(ab, dc)
  return {
    text: `${CUT_INTRO} Aflați $MQ$, $QP$, $PN$ și $MN$ dacă $AB = ${ab}$ cm și $DC = ${dc}$ cm.`,
    solution: lines(
      CUT_WHY,
      `$MQ = PN = \\frac{${ab}}{2} = ${n(ab / 2)}$ cm, $QP = \\frac{${dc} - ${ab}}{2} = ${n((dc - ab) / 2)}$ cm, ${mn(String(ab), String(dc), (ab + dc) / 2)}.`,
    ),
    verify: () => close(dist(f.M, f.Q) * 2, dist(f.p.A, f.p.B)) && close(dist(f.P, f.N) * 2, dist(f.p.A, f.p.B)) && close(dist(f.M, f.P) * 2, dist(f.p.D, f.p.C))
      && close(dist(f.Q, f.P) * 2, dist(f.p.D, f.p.C) - dist(f.p.A, f.p.B)) && close(ab / 2 + (dc - ab) / 2 + ab / 2, (ab + dc) / 2),
    fig: draw({ ...f.p, M: f.M, N: f.N, P: f.P, Q: f.Q }, { s: 'A-B-C-D-A M-N A-C B-D', l: { P: 's', Q: 's' } }),
  }
}

/** p. 66, ex. 2 b)–e): the bases and the midline from two of the segments */
export function diagonalSegmentsBack(rng: Rng): Made {
  const v = pick(rng, ['b', 'c', 'd', 'e'] as const)
  let ab: number, dc: number, k = 0
  if (v === 'e') { k = int(rng, 2, 5); ab = int(rng, 1, 16); dc = k * ab } else [ab, dc] = bases(rng, 2, 36)
  const mq = ab / 2, qp = (dc - ab) / 2, m = (ab + dc) / 2
  const f = cutFig(ab, dc)
  const fig = draw({ ...f.p, M: f.M, N: f.N, P: f.P, Q: f.Q }, { s: 'A-B-C-D-A M-N A-C B-D', l: { P: 's', Q: 's' } })
  const geo = () => close(dist(f.M, f.Q) * 2, dist(f.p.A, f.p.B)) && close(dist(f.M, f.P) * 2, dist(f.p.D, f.p.C))
  const ask = {
    b: [`$AB = ${ab}$ cm și $QP = ${n(qp)}$ cm`, '$DC$, $MQ$, $MN$'],
    c: [`$DC = ${dc}$ cm și $MQ = ${n(mq)}$ cm`, '$AB$, $QP$, $MN$'],
    d: [`$MQ = ${n(mq)}$ cm și $QP = ${n(qp)}$ cm`, '$MN$, $AB$, $DC$'],
    e: [`$QP = ${n(qp)}$ cm și $DC = ${k} \\cdot AB$`, '$AB$, $DC$, $MN$ și $MQ$'],
  }[v]
  const steps = {
    b: [`$DC - AB = 2 \\cdot QP = ${n(2 * qp)}$ cm, deci $DC = ${ab} + ${n(2 * qp)} = ${dc}$ cm.`, `$MQ = \\frac{${ab}}{2} = ${n(mq)}$ cm și ${mn(String(ab), String(dc), m)}.`],
    c: [`$AB = 2 \\cdot MQ = ${n(2 * mq)}$ cm, $QP = \\frac{${dc} - ${ab}}{2} = ${n(qp)}$ cm.`, `${mn(String(ab), String(dc), m)}.`],
    d: [`$AB = 2 \\cdot MQ = ${n(2 * mq)}$ cm și $DC - AB = 2 \\cdot QP = ${n(2 * qp)}$ cm, deci $DC = ${ab} + ${n(2 * qp)} = ${dc}$ cm.`, `$MN = MQ + QP + PN = ${n(mq)} + ${n(qp)} + ${n(mq)} = ${n(m)}$ cm.`],
    e: [`$DC - AB = 2 \\cdot QP = ${n(2 * qp)}$ cm, iar $DC - AB = ${k} \\cdot AB - AB = ${k - 1} \\cdot AB$, deci $AB = ${n(2 * qp)} : ${k - 1} = ${ab}$ cm și $DC = ${k} \\cdot ${ab} = ${dc}$ cm.`, `${mn(String(ab), String(dc), m)}, $MQ = \\frac{AB}{2} = ${n(mq)}$ cm.`],
  }[v]
  return {
    text: `${CUT_INTRO} Aflați ${ask[1]} dacă ${ask[0]}.`,
    solution: lines(CUT_WHY, ...steps),
    verify: () => geo() && close(2 * mq + qp + qp, dc) && close(mq + qp + mq, m) && (v !== 'e' || close(dc, k * ab)),
    fig,
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 66, ex. 3: a right trapezoid with ∡C = 45° */
export function rightTrapezoid45(rng: Rng): Made {
  const ab = int(rng, 2, 30), h = rng() < 0.3 ? ab : int(rng, 2, 30)
  const dc = ab + h, m = (ab + dc) / 2
  const p: Pts = { D: [0, 0], C: [dc, 0], A: [0, h], B: [ab, h] }
  const E: Pt = [ab, 0]
  const fig = draw({ ...p, E }, { s: 'A-B-C-D-A', d: 'B-E', ra: ['DAB', 'ADC'] })
  const intro = `Trapezul $ABCD$ are $AB \\parallel CD$, $${ang('A')} = 90^\\circ$ și $${ang('C')} = 45^\\circ$.`
  const why = `Ducem $BE \\perp DC$, $E \\in DC$. $ABED$ este dreptunghi ($${ang('A')} = ${ang('D')} = 90^\\circ$), deci $DE = AB$ și $BE = AD$. În $${T('BEC')}$, $${ang('E')} = 90^\\circ$ și $${ang('C')} = 45^\\circ$, deci $${ang('EBC')} = 45^\\circ$: triunghiul este isoscel și $EC = BE = AD$.`
  if (rng() < 0.5) {
    return {
      text: `${intro} Aflați lungimea liniei mijlocii a trapezului dacă $AB = ${ab}$ cm și $AD = ${h}$ cm.`,
      solution: lines(why, `$DC = DE + EC = ${ab} + ${h} = ${dc}$ cm, iar linia mijlocie are $\\frac{AB + DC}{2} = \\frac{${ab} + ${dc}}{2} = ${n(m)}$ cm.`),
      verify: () => close(dist(p.B, p.C), Math.SQRT2 * dist(p.A, p.D) * (dist(p.A, p.B) / ab)) && close(m, ab + h / 2),
      fig,
    }
  }
  return {
    text: `${intro} Dacă linia mijlocie a trapezului are $${n(m)}$ cm și $AD = ${h}$ cm, aflați bazele trapezului.`,
    solution: lines(
      why,
      `$DC = AB + EC = AB + ${h}$. Linia mijlocie: $\\frac{AB + DC}{2} = ${n(m)}$, deci $AB + DC = ${n(2 * m)}$ cm, adică $2 \\cdot AB + ${h} = ${n(2 * m)}$.`,
      `$AB = (${n(2 * m)} - ${h}) : 2 = ${ab}$ cm și $DC = ${ab} + ${h} = ${dc}$ cm.`,
    ),
    verify: () => close((2 * m - h) / 2, ab) && close(dist(p.B, p.C), Math.SQRT2 * h),
    fig,
  }
}

/** p. 66, ex. 4: the points at a quarter of two sides, from the vertices B and C */
export function triangleQuarters(rng: Rng): Made {
  const p: Pts = { A: [2.2, 4.4], B: [0, 0], C: [6, 0] }
  const M = mid(p.A, p.B), N = mid(p.A, p.C), Pp = mid(M, p.B), Q = mid(N, p.C)
  const fig = draw({ ...p, M, N, P: Pp, Q }, { s: 'A-B-C-A M-N P-Q' })
  const intro = `În $${T('ABC')}$, $M$ și $N$ sunt mijloacele laturilor $AB$ și $AC$, $P \\in [AB]$, $Q \\in [AC]$, $PB = \\frac{AB}{4}$ și $QC = \\frac{AC}{4}$.`
  const why = `$MN$ este linie mijlocie în $${T('ABC')}$: $MN \\parallel BC$ și $MN = \\frac{BC}{2}$, deci $MNCB$ este trapez. $PB = \\frac{AB}{4} = \\frac{MB}{2}$, deci $P$ este mijlocul lui $[MB]$; la fel, $Q$ este mijlocul lui $[NC]$. Așadar $PQ$ este linia mijlocie a trapezului $MNCB$: $PQ = \\frac{MN + BC}{2}$.`
  const geo = () => close(dist(Pp, Q) * 4, dist(p.B, p.C) * 3)
  if (rng() < 0.5) {
    const bc = int(rng, 4, 60)
    return {
      text: `${intro} Dacă $BC = ${bc}$ cm, aflați $MN$ și $PQ$.`,
      solution: lines(why, `$MN = \\frac{${bc}}{2} = ${n(bc / 2)}$ cm și $PQ = \\frac{${n(bc / 2)} + ${bc}}{2} = ${n((3 * bc) / 4)}$ cm.`),
      verify: () => geo() && close((bc / 2 + bc) / 2, (3 * bc) / 4),
      fig,
    }
  }
  const bc = 4 * int(rng, 1, 15), pq = (3 * bc) / 4
  return {
    text: `${intro} Dacă $PQ = ${pq}$ cm, aflați $BC$.`,
    solution: lines(why, `Cu $MN = \\frac{BC}{2}$: $PQ = \\frac{\\frac{BC}{2} + BC}{2} = \\frac{3 \\cdot BC}{4}$, deci $BC = \\frac{4 \\cdot PQ}{3} = \\frac{4 \\cdot ${pq}}{3} = ${bc}$ cm.`),
    verify: () => geo() && close((4 * pq) / 3, bc),
    fig,
  }
}

/** p. 66, ex. 6: an isosceles trapezoid with ∡C = 60° */
export function isosceles60(rng: Rng): Made {
  const ab = int(rng, 2, 25), bc = 2 * int(rng, 1, 12) - (rng() < 0.3 ? 1 : 0)
  const dc = ab + bc, m = (ab + dc) / 2
  const hh = (bc * Math.sqrt(3)) / 2
  const p = trap(ab, dc, hh, bc / 2)
  const E: Pt = [bc / 2 + ab, 0]
  const fig = draw({ ...p, E }, { s: 'A-B-C-D-A', d: 'B-E', ra: ['BEC'] })
  const intro = `În trapezul isoscel $ABCD$, $AB \\parallel CD$, $${ang('C')} = 60^\\circ$ și $BC = ${n(bc)}$ cm.`
  const why = `Ducem $BE \\perp DC$, $E \\in DC$. În $${T('BEC')}$, $${ang('E')} = 90^\\circ$, $${ang('C')} = 60^\\circ$, deci $${ang('EBC')} = 30^\\circ$ și cateta opusă unghiului de $30^\\circ$ este jumătate din ipotenuză: $EC = \\frac{BC}{2} = ${n(bc / 2)}$ cm. Trapezul fiind isoscel, $DC - AB = 2 \\cdot EC = ${n(bc)}$ cm.`
  const geo = () => close(dist(E, p.C) * 2, dist(p.B, p.C)) && close(dist(p.A, p.D), dist(p.B, p.C))
  if (rng() < 0.5) {
    return {
      text: `${intro} Dacă linia mijlocie a trapezului are $${n(m)}$ cm, aflați baza mică a trapezului.`,
      solution: lines(why, `$AB + DC = 2 \\cdot ${n(m)} = ${n(2 * m)}$ cm și $DC - AB = ${n(bc)}$ cm, deci $AB = (${n(2 * m)} - ${n(bc)}) : 2 = ${ab}$ cm.`),
      verify: () => geo() && close((2 * m - bc) / 2, ab),
      fig,
    }
  }
  return {
    text: `${intro} Dacă baza mică are $AB = ${ab}$ cm, aflați baza mare și linia mijlocie a trapezului.`,
    solution: lines(why, `$DC = ${ab} + ${n(bc)} = ${n(dc)}$ cm, iar linia mijlocie are $\\frac{${ab} + ${n(dc)}}{2} = ${n(m)}$ cm.`),
    verify: () => geo() && close(ab + bc, dc),
    fig,
  }
}

/** p. 66, ex. 8: the midline of the upper half of the trapezoid */
export function trapezoidQuarters(rng: Rng): Made {
  const [ab, dc] = bases(rng, 2, 30)
  const m = (ab + dc) / 2, pq = (ab + m) / 2
  const p = shaped(ab, dc)
  const M = mid(p.A, p.D), N = mid(p.B, p.C), Pp = mid(p.A, M), Q = mid(p.B, N)
  const fig = draw({ ...p, M, N, P: Pp, Q }, { s: 'A-B-C-D-A M-N P-Q' })
  const intro = 'În trapezul $ABCD$, $AB \\parallel CD$, $M$ și $N$ sunt mijloacele laturilor $AD$ și $CB$, $P \\in [AD]$, $Q \\in [BC]$, $AP = \\frac{AD}{4}$ și $BQ = \\frac{BC}{4}$.'
  const why = `$MN$ este linia mijlocie a trapezului $ABCD$: $MN \\parallel AB$ și $MN = \\frac{AB + DC}{2}$, deci $ABNM$ este trapez. $AP = \\frac{AD}{4} = \\frac{AM}{2}$, deci $P$ este mijlocul lui $[AM]$; la fel, $Q$ este mijlocul lui $[BN]$. $PQ$ este linia mijlocie a trapezului $ABNM$: $PQ = \\frac{AB + MN}{2}$.`
  const geo = () => close(dist(Pp, Q) * 2, dist(p.A, p.B) + dist(M, N))
  if (rng() < 0.5) {
    return {
      text: `${intro} Aflați $PQ$ dacă $MN = ${n(m)}$ cm și $DC = ${dc}$ cm.`,
      solution: lines(why, `Din $MN = \\frac{AB + DC}{2}$: $AB = 2 \\cdot ${n(m)} - ${dc} = ${ab}$ cm.`, `$PQ = \\frac{${ab} + ${n(m)}}{2} = ${n(pq)}$ cm.`),
      verify: () => geo() && close(2 * m - dc, ab),
      fig,
    }
  }
  return {
    text: `${intro} Aflați $MN$ și $PQ$ dacă $AB = ${ab}$ cm și $DC = ${dc}$ cm.`,
    solution: lines(why, `${mn(String(ab), String(dc), m)}, iar $PQ = \\frac{${ab} + ${n(m)}}{2} = ${n(pq)}$ cm.`),
    verify: () => geo() && close((3 * ab + dc) / 4, pq),
    fig,
  }
}

/** p. 66, ex. 9: an isosceles trapezoid with ∡D = 45° whose heights cut off a square */
export function squareIsosceles(rng: Rng): Made {
  const h = int(rng, 1, 30) * (rng() < 0.8 ? 1 : 0.5)
  const dc = 3 * h, m = 2 * h
  const p = trap(h, dc, h, h)
  const F: Pt = [h, 0], E: Pt = [2 * h, 0]
  const fig = draw({ ...p, F, E }, { s: 'A-B-C-D-A A-F B-E', ra: ['AFD', 'BEC'] })
  const intro = `În trapezul isoscel $ABCD$, $AB \\parallel CD$, se duc înălțimile $AF \\perp DC$ și $BE \\perp DC$, $F, E \\in [DC]$. $AFEB$ este pătrat și $${ang('D')} = 45^\\circ$.`
  const why = `În $${T('AFD')}$, $${ang('F')} = 90^\\circ$ și $${ang('D')} = 45^\\circ$, deci triunghiul este isoscel: $DF = AF$. La fel, $${ang('C')} = ${ang('D')} = 45^\\circ$ (trapez isoscel) dă $EC = BE$. $AFEB$ fiind pătrat, $AB = FE = AF = BE$, deci $DC = DF + FE + EC = 3 \\cdot AB$.`
  const geo = () => close(dist(p.D, p.C), 3 * dist(p.A, p.B)) && close(dist(p.A, F), dist(p.D, F))
  if (rng() < 0.6) {
    return {
      text: `${intro} Dacă $DC = ${n(dc)}$ cm, aflați lungimea liniei mijlocii.`,
      solution: lines(why, `$AB = \\frac{${n(dc)}}{3} = ${n(h)}$ cm, iar linia mijlocie are $\\frac{AB + DC}{2} = \\frac{${n(h)} + ${n(dc)}}{2} = ${n(m)}$ cm.`),
      verify: () => geo() && close((dc / 3 + dc) / 2, m),
      fig,
    }
  }
  return {
    text: `${intro} Dacă linia mijlocie are $${n(m)}$ cm, aflați bazele trapezului și înălțimea lui.`,
    solution: lines(why, `Linia mijlocie: $\\frac{AB + 3 \\cdot AB}{2} = 2 \\cdot AB = ${n(m)}$, deci $AB = ${n(h)}$ cm, $DC = 3 \\cdot ${n(h)} = ${n(dc)}$ cm, iar înălțimea $AF = AB = ${n(h)}$ cm.`),
    verify: () => geo() && close(m / 2, h),
    fig,
  }
}

/** p. 66, ex. 11: the parallels to the bases through the points that cut AD in three */
export function thirdsParallels(rng: Rng): Made {
  let ab: number, dc: number
  do [ab, dc] = bases(rng, 2, 40); while ((dc - ab) % 3 !== 0 || dc > 4 * ab)
  const x = (2 * ab + dc) / 3, y = (ab + 2 * dc) / 3
  const hh = 0.55 * dc
  const p: Pts = { D: [0, 0], C: [dc, 0], A: [dc - ab, hh], B: [dc, hh] }
  const M: Pt = [(2 * p.A[0]) / 3, (2 * hh) / 3], K: Pt = [p.A[0] / 3, hh / 3]
  const Pp: Pt = [dc, M[1]], Q: Pt = [dc, K[1]]
  const fig = draw({ ...p, M, K, P: Pp, Q }, { s: 'A-B-C-D-A M-P K-Q', ra: ['DCB', 'CBA'] })
  const intro = `În trapezul $ABCD$, $AB \\parallel CD$, $${ang('C')} = 90^\\circ$, $M, K \\in [AD]$ astfel încât $MA = \\frac{AD}{3}$ și $[KM] \\equiv [KD]$. Paralelele prin $M$ și $K$ la $AB$ intersectează $BC$ în $P$, respectiv $Q$.`
  const why = `Din $MA = \\frac{AD}{3}$ și $KM = KD$ rezultă $AM = MK = KD = \\frac{AD}{3}$. În trapezul $ABQK$, $M$ este mijlocul lui $[AK]$ și $MP \\parallel AB$, deci $P$ este mijlocul lui $[BQ]$ și $MP$ este linie mijlocie: $MP = \\frac{AB + KQ}{2}$. La fel, în trapezul $MPCD$, $KQ = \\frac{MP + DC}{2}$.`
  const geo = () => close(dist(M, Pp), x * (dist(p.A, p.B) / ab)) && close(dist(K, Q), y * (dist(p.A, p.B) / ab))
  if (rng() < 0.5) {
    return {
      text: `${intro} Dacă $MP = ${n(x)}$ cm și $KQ = ${n(y)}$ cm, aflați lungimile bazelor trapezului.`,
      solution: lines(why, `$AB = 2 \\cdot MP - KQ = 2 \\cdot ${n(x)} - ${n(y)} = ${ab}$ cm și $DC = 2 \\cdot KQ - MP = 2 \\cdot ${n(y)} - ${n(x)} = ${dc}$ cm.`),
      verify: () => geo() && close(2 * x - y, ab) && close(2 * y - x, dc),
      fig,
    }
  }
  return {
    text: `${intro} Dacă $AB = ${ab}$ cm și $DC = ${dc}$ cm, aflați $MP$ și $KQ$.`,
    solution: lines(
      why,
      `Așadar $2 \\cdot MP = ${ab} + KQ$ și $2 \\cdot KQ = MP + ${dc}$. Din prima, $KQ = 2 \\cdot MP - ${ab}$; în a doua: $4 \\cdot MP - ${2 * ab} = MP + ${dc}$, deci $3 \\cdot MP = ${2 * ab + dc}$.`,
      `$MP = ${n(x)}$ cm și $KQ = 2 \\cdot ${n(x)} - ${ab} = ${n(y)}$ cm.`,
    ),
    verify: () => geo() && close(2 * x, ab + y) && close(2 * y, x + dc),
    fig,
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 66, ex. 7: a right trapezoid with ∡C = 30° and DB ⊥ BC */
export function rightTrapezoid30(rng: Rng): Made {
  const a = int(rng, 1, 24) * (rng() < 0.8 ? 1 : 0.5)
  const hh = a * Math.sqrt(3)
  const p: Pts = { D: [0, 0], C: [4 * a, 0], A: [0, hh], B: [a, hh] }
  const fig = draw(p, { s: 'A-B-C-D-A D-B', ra: ['DAB', 'ADC', 'DBC'] })
  const intro = `Trapezul dreptunghic $ABCD$ are $AB \\parallel CD$, $${ang('A')} = ${ang('D')} = 90^\\circ$, $${ang('C')} = 30^\\circ$ și $DB \\perp BC$.`
  const why = [
    `În $${T('DBC')}$, $${ang('DBC')} = 90^\\circ$ și $${ang('C')} = 30^\\circ$, deci $${ang('BDC')} = 60^\\circ$ și $DC = 2 \\cdot BD$ (cateta opusă unghiului de $30^\\circ$ este jumătate din ipotenuză).`,
    `$${ang('ABD')} = ${ang('BDC')} = 60^\\circ$ (alterne interne, $AB \\parallel DC$), deci în $${T('ABD')}$, dreptunghic în $A$, $${ang('ADB')} = 30^\\circ$ și $BD = 2 \\cdot AB$.`,
  ]
  const geo = () => close(dist(p.B, p.D), 2 * a) && close(dist(p.D, p.C), 4 * a) && close((p.D[0] - p.B[0]) * (p.C[0] - p.B[0]) + (p.D[1] - p.B[1]) * (p.C[1] - p.B[1]), 0)
  if (rng() < 0.5) {
    return {
      text: `${intro} Dacă $AB = ${n(a)}$ cm, aflați linia mijlocie a trapezului.`,
      solution: lines(...why, `$BD = 2 \\cdot ${n(a)} = ${n(2 * a)}$ cm, $DC = 2 \\cdot ${n(2 * a)} = ${n(4 * a)}$ cm, iar linia mijlocie are $\\frac{AB + DC}{2} = \\frac{${n(a)} + ${n(4 * a)}}{2} = ${n(2.5 * a)}$ cm.`),
      verify: () => geo() && close((a + 4 * a) / 2, 2.5 * a),
      fig,
    }
  }
  return {
    text: `${intro} Dacă linia mijlocie a trapezului are $${n(2.5 * a)}$ cm, aflați bazele trapezului și diagonala $BD$.`,
    solution: lines(
      ...why,
      `Atunci $DC = 2 \\cdot BD = 4 \\cdot AB$, iar linia mijlocie este $\\frac{AB + 4 \\cdot AB}{2} = \\frac{5 \\cdot AB}{2} = ${n(2.5 * a)}$, deci $AB = ${n(2.5 * a)} \\cdot 2 : 5 = ${n(a)}$ cm.`,
      `$BD = 2 \\cdot ${n(a)} = ${n(2 * a)}$ cm și $DC = 4 \\cdot ${n(a)} = ${n(4 * a)}$ cm.`,
    ),
    verify: () => geo() && close((2.5 * a * 2) / 5, a),
    fig,
  }
}

/** p. 66, ex. 5: the perimeter of a right trapezoid with ∡C = 60° (the height by Pythagoras) */
export function rightTrapezoid60(rng: Rng): Made {
  const ab = int(rng, 2, 24), d = int(rng, 1, 12) // d = DC − AB
  const dc = ab + d, m = (ab + dc) / 2, bc = 2 * d
  const hh = d * Math.sqrt(3)
  const p: Pts = { D: [0, 0], C: [dc, 0], A: [0, hh], B: [ab, hh] }
  const E: Pt = [ab, 0]
  const fig = draw({ ...p, E }, { s: 'A-B-C-D-A', d: 'B-E', ra: ['DAB', 'ADC'] })
  const intro = `Fie trapezul dreptunghic $ABCD$ cu $AB \\parallel CD$, $${ang('A')} = 90^\\circ$ și $${ang('C')} = 60^\\circ$.`
  const why = `Ducem $BE \\perp DC$, $E \\in DC$. $ABED$ este dreptunghi, deci $DE = AB$ și $BE = AD$. În $${T('BEC')}$, $${ang('E')} = 90^\\circ$, $${ang('C')} = 60^\\circ$, deci $${ang('EBC')} = 30^\\circ$ și $BC = 2 \\cdot EC$.`
  const height = `Din teorema lui Pitagora în $${T('BEC')}$: $BE^2 = BC^2 - EC^2 = ${bc * bc} - ${d * d} = ${3 * d * d}$, deci $AD = BE = ${r3(d)}$ cm.`
  const per = `$${P('ABCD')} = AB + BC + CD + DA = ${ab} + ${bc} + ${dc} + ${r3(d)} = ${ab + bc + dc} + ${r3(d)}$ cm.`
  const geo = () => close(dist(p.B, p.C), bc) && close(dist(p.A, p.D), hh) && close(dist(p.D, p.C) - dist(p.A, p.B), d)
  if (rng() < 0.5) {
    return {
      text: `${intro} Dacă $AB = ${ab}$ cm și linia mijlocie are $${n(m)}$ cm, aflați perimetrul trapezului.`,
      solution: lines(why, `Din linia mijlocie: $DC = 2 \\cdot ${n(m)} - ${ab} = ${dc}$ cm, deci $EC = DC - DE = ${dc} - ${ab} = ${d}$ cm și $BC = 2 \\cdot ${d} = ${bc}$ cm.`, height, per),
      verify: () => geo() && close(2 * m - ab, dc),
      fig,
    }
  }
  return {
    text: `${intro} Dacă $AB = ${ab}$ cm și $BC = ${bc}$ cm, aflați linia mijlocie și perimetrul trapezului.`,
    solution: lines(why, `$EC = \\frac{BC}{2} = ${d}$ cm, deci $DC = DE + EC = ${ab} + ${d} = ${dc}$ cm, iar linia mijlocie are $\\frac{${ab} + ${dc}}{2} = ${n(m)}$ cm.`, height, per),
    verify: () => geo() && close(ab + bc / 2, dc),
    fig,
  }
}

/** p. 66, ex. 12, asked as a computation: AM = EG + DF */
export function rhombusBisectors(rng: Rng): Made {
  let eg: number, df: number
  do { [eg, df] = [int(rng, 2, 30), int(rng, 2, 30)] } while (Math.max(eg, df) > 2.5 * Math.min(eg, df))
  const am = eg + df
  // DF : EG = AC : AB, so the triangle has AB = EG, AC = DF (to scale), ∡A = 64°
  const t = (64 * Math.PI) / 180, A: Pt = [0, 0], B: Pt = [eg, 0], C: Pt = [df * Math.cos(t), df * Math.sin(t)]
  const M = meet(A, [Math.cos(t / 2), Math.sin(t / 2)], B, C)
  const D = meet(M, [M[0] + B[0] - A[0], M[1] + B[1] - A[1]], A, C), E = meet(M, [M[0] + C[0] - A[0], M[1] + C[1] - A[1]], A, B)
  const unit = (a: Pt, b: Pt): Pt => [(b[0] - a[0]) / dist(a, b), (b[1] - a[1]) / dist(a, b)]
  const bis = (v: Pt, x: Pt, y: Pt): Pt => { const [u, w] = [unit(v, x), unit(v, y)]; return [v[0] + u[0] + w[0], v[1] + u[1] + w[1]] }
  const F = meet(D, bis(D, M, C), B, C), G = meet(E, bis(E, M, B), B, C), O = mid(A, M)
  // drawn with A on top: turn the triangle so that BC lies flat
  const w = Math.atan2(C[1] - B[1], C[0] - B[0]), turn = ([x, y]: Pt): Pt => [x * Math.cos(w) + y * Math.sin(w), -x * Math.sin(w) + y * Math.cos(w)]
  const pts = Object.fromEntries(Object.entries({ A, B, C, M, D, E, F, G, O }).map(([k, q]) => [k, turn(q)]))
  const fig = draw(pts, { s: 'A-B-C-A A-M E-M-D E-D E-G D-F', l: { O: 'ne' } })
  const intro = `În $${T('ABC')}$ se duce $AM$ bisectoarea unghiului $A$, $M \\in [BC]$. Paralelele prin $M$ la $AB$ și $AC$ intersectează $AC$ și $AB$ în $D$, respectiv în $E$. Fie $DF$ și $EG$ bisectoarele unghiurilor $MDC$ și, respectiv, $MEB$, $F, G \\in [BC]$.`
  const why = [
    `$AEMD$ are laturile opuse paralele, deci este paralelogram; diagonala $AM$ este bisectoarea unghiului $A$, deci $AEMD$ este romb. Diagonalele rombului sunt perpendiculare și se înjumătățesc: $ED \\perp AM$, iar $\\{O\\} = AM \\cap ED$ este mijlocul lui $[ED]$ și al lui $[AM]$.`,
    `$DM \\parallel AB$ dă $${ang('MDC')} = ${ang('BAC')}$ (corespondente), deci $${ang('FDC')} = \\frac{${ang('BAC')}}{2} = ${ang('MAC')}$ și $DF \\parallel AM$. La fel, $${ang('GEB')} = \\frac{${ang('BAC')}}{2} = ${ang('MAB')}$, deci $EG \\parallel AM$. Așadar $EG \\parallel AM \\parallel DF$ și $ED \\perp DF$: $EDFG$ este trapez dreptunghic.`,
    `$O$ este mijlocul lui $[ED]$ și $OM \\parallel DF$, deci $M$ este mijlocul lui $[FG]$ și $OM$ este linia mijlocie a trapezului: $OM = \\frac{EG + DF}{2}$. Atunci $AM = 2 \\cdot OM = EG + DF$.`,
  ]
  const geo = () => close(dist(A, M), dist(D, F) + dist(E, G)) && close(dist(D, F) * eg, dist(E, G) * df)
  if (rng() < 0.5) {
    return {
      text: `${intro} Calculați $AM$ dacă $EG = ${eg}$ cm și $DF = ${df}$ cm.`,
      solution: lines(...why, `$AM = ${eg} + ${df} = ${am}$ cm.`),
      verify: () => geo() && close(2 * ((eg + df) / 2), am),
      fig,
    }
  }
  return {
    text: `${intro} Dacă $AM = ${am}$ cm și $EG = ${eg}$ cm, calculați $DF$ și $OM$, unde $\\{O\\} = AM \\cap ED$.`,
    solution: lines(...why, `$DF = AM - EG = ${am} - ${eg} = ${df}$ cm și $OM = \\frac{AM}{2} = ${n(am / 2)}$ cm.`),
    verify: () => geo() && close(am - eg, df),
    fig,
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-trapezoid-midline', label: 'Linia mijlocie în trapez', topic: 'Geometrie',
    forms: {
      1: [midlineFromBases, baseFromMidline, diagonalSegments, diagonalSegmentsBack],
      2: [rightTrapezoid45, triangleQuarters, isosceles60, trapezoidQuarters, squareIsosceles, thirdsParallels],
      3: [rightTrapezoid30, rightTrapezoid60, rhombusBisectors],
    },
  },
]
