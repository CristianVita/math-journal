// Grade VII geometry after the workbook "cu puișorul", photographed by the user on 5 December 2026
// (`clasa7\Culegerea cu puisorul\Geometrie\5 Patrulaterul (p. 53-72)\5.2 Paralelogramul (p. 54-56)`): lesson 5.2,
// the parallelogram and its properties (pp. 54–56; the answers on p. 124). One new kind, `vii-parallelogram`.
// Sources: ex. 1, 3, 4 (perimeter), 2 (one angle), 5 a, b, d and 10 (sides from a relation), 6 a, b, c, f and 9
// (angles from a relation) at level 1, as the book stars them (*). Every ** and *** exercise (11–28) is a proof, so
// levels 2 and 3 take their numbers from the harder items of ex. 5 c, e, f and 6 d, e (level 2) and turn proofs into
// computations with the property the proof uses: the diagonals bisect each other (ex. 15, 19, 22: an equation, the
// perimeters of AOB, BOC), the median doubled into a parallelogram (ex. 8, 12; level 2), the bisector that cuts off an
// isosceles triangle (ex. 14; level 3) and the difference of the perimeters of AOB and BOC (ex. 15; level 3).
// Skipped: ex. 7, 8, 11–28 as proofs ("arătați", "demonstrați"), ex. 12, 15 a, 28 (they need the midline of lesson
// 5.3), ex. 27 (equilateral triangles built outside, a proof), the evaluation tests. Each form names its exercises.
// Figures: drawn by each form (the auto figure knows only angle A and sides AB, AD), with the angle and the side ratio
// of the exercise, so the drawing matches the answer without showing it; the diagonals, the median and the bisectors
// are drawn when the statement names them. Nothing here is the student's drawing task.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { gcd, int, pick, reduce, type Rng } from './tex'
import { plane, type Fig, type Pt } from '../models/figure'

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const deg = (n: number) => `${n}^\\circ`
const an = (s: string) => `\\angle ${s}`
const V = ['A', 'B', 'C', 'D'] as const
type Vx = (typeof V)[number]
const opp = (x: Vx): Vx => V[(V.indexOf(x) + 2) % 4]
/** the two vertices next to x */
const nexts = (x: Vx): [Vx, Vx] => [V[(V.indexOf(x) + 3) % 4], V[(V.indexOf(x) + 1) % 4]]
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
const PG = 'Fie $ABCD$ un paralelogram'
/** a·x + b, written as in the book: 3x + 2, x − 4, 5x */
const lin = (p: number, q: number) => `${p === 1 ? '' : p}x${q > 0 ? ` + ${q}` : q < 0 ? ` - ${-q}` : ''}`

// ───────────────────────────── figures ─────────────────────────────

/** A width that keeps a plane figure about 130 px high and at most 170 px wide (as figures.ts does). */
function fitWidth(p: Record<string, Pt>): number {
  const xs = Object.values(p).map((q) => q[0]), ys = Object.values(p).map((q) => q[1])
  const aspect = (Math.max(...ys) - Math.min(...ys) || 1) / (Math.max(...xs) - Math.min(...xs) || 1)
  return Math.round(clamp(20 + 125 / aspect, 48, 170))
}
/** ABCD with AB = 5 (drawn) along the bottom, AD in the ratio of the sides, the angle A in degrees */
function pgPts(ab: number, ad: number, angA: number, lo = 0.35, hi = 1.2): Record<string, Pt> {
  const r = clamp(ad / ab, lo, hi) * 5, t = (angA * Math.PI) / 180
  const D: Pt = [r * Math.cos(t), r * Math.sin(t)]
  return { A: [0, 0], B: [5, 0], C: [5 + D[0], D[1]], D }
}
const pgFig = (p: Record<string, Pt>, more: Omit<Fig, 'w' | 'h' | 'p'> = {}) =>
  plane(p, fitWidth(p), { ...more, s: ['A-B-C-D-A', more.s].filter(Boolean).join(' ') })
/** the vertex arc of an angle of ABCD */
const ARC: Record<Vx, string> = { A: 'DAB', B: 'ABC', C: 'BCD', D: 'CDA' }
/** the parallelogram with its diagonals from the half-diagonals m = AO, n = BO and the side AB = c */
function diagPts(c: number, m: number, n: number): Record<string, Pt> {
  const cos = (m * m + n * n - c * c) / (2 * m * n), sin = Math.sqrt(Math.max(0, 1 - cos * cos))
  const raw: Record<string, Pt> = { A: [-m, 0], B: [-n * cos, -n * sin], C: [m, 0], D: [n * cos, n * sin], O: [0, 0] }
  const t = Math.atan2(raw.B[1] - raw.A[1], raw.B[0] - raw.A[0])
  const rot = (q: Pt): Pt => [q[0] * Math.cos(-t) - q[1] * Math.sin(-t), q[0] * Math.sin(-t) + q[1] * Math.cos(-t)]
  const p = Object.fromEntries(Object.entries(raw).map(([k, q]) => [k, rot(q)])) as Record<string, Pt>
  if (p.D[1] < p.A[1]) for (const k of Object.keys(p)) p[k] = [p[k][0], -p[k][1]]
  return p
}

/**
 * Integer parallelograms: sides AB = c, BC = e, half-diagonals AO = m, BO = n, with c² + e² = 2(m² + n²) and the
 * triangles AOB, BOC real (the same rows give a triangle ABC with AC = 2m and the median BM = n).
 */
const TABLE: { c: number; e: number; m: number; n: number }[] = []
for (let m = 2; m <= 16; m++) {
  for (let n = 2; n <= 16; n++) {
    if (m === n) continue
    for (let c = 2; c <= 30; c++) {
      const e2 = 2 * (m * m + n * n) - c * c, e = Math.round(Math.sqrt(Math.max(0, e2)))
      if (e2 <= 0 || e * e !== e2 || e === c) continue
      if (c >= m + n || c <= Math.abs(m - n) || e >= m + n || e <= Math.abs(m - n)) continue
      TABLE.push({ c, e, m, n })
    }
  }
}

// ───────────────────────────── angles ─────────────────────────────

/** the four angles from the angle A: ∠A = ∠C = x, ∠B = ∠D = 180° − x */
const angleOf = (x: number, v: Vx) => (v === 'A' || v === 'C' ? x : 180 - x)
/** the closing lines: opposite angles congruent, consecutive ones supplementary */
function allAngles(v: Vx, val: number): string {
  const [p, q] = nexts(v)
  return lines(
    `Unghiurile opuse ale paralelogramului sunt congruente, iar cele consecutive sunt suplementare:`,
    `$${an(opp(v))} = ${an(v)} = ${deg(val)}$, $${an(p)} = ${an(q)} = 180^\\circ - ${deg(val)} = ${deg(180 - val)}$.`,
  )
}
const answerAngles = (x: number) => `$${an('A')} = ${an('C')} = ${deg(x)}$, $${an('B')} = ${an('D')} = ${deg(180 - x)}$`

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 54, ex. 1, 3 (the perimeter from two sides) and 4 (a side from the perimeter) */
export function perimeterSides(rng: Rng): Made {
  const a = int(rng, 4, 30)
  let b: number
  do b = int(rng, 3, 25); while (b === a)
  const P = 2 * (a + b), v = int(rng, 0, 2)
  const fig = pgFig(pgPts(a, b, pick(rng, [55, 60, 65, 70])))
  if (v < 2) {
    const other = v ? 'AD' : 'BC'
    return {
      text: `${PG} cu $AB = ${a}$ cm și $${other} = ${b}$ cm. Aflați perimetrul paralelogramului.`,
      solution: lines(
        `Laturile opuse ale unui paralelogram sunt congruente: $CD = AB = ${a}$ cm și $${v ? 'BC = AD' : 'AD = BC'} = ${b}$ cm.`,
        `$P_{ABCD} = AB + BC + CD + DA = 2 \\cdot (${a} + ${b}) = ${P}$ cm.`,
      ),
      verify: () => a + b + a + b === P,
      fig,
    }
  }
  return {
    text: `${PG} cu $AB = ${a}$ cm și perimetrul de $${P}$ cm. Aflați $BC$.`,
    solution: lines(
      `Laturile opuse sunt congruente: $CD = AB$ și $AD = BC$, deci $P_{ABCD} = 2 \\cdot (AB + BC)$.`,
      `$AB + BC = ${P} : 2 = ${P / 2}$ cm, deci $BC = ${P / 2} - ${a} = ${b}$ cm.`,
    ),
    verify: () => 2 * (a + b) === P && b > 0,
    fig,
  }
}

/** p. 54, ex. 2: all the angles from one of them */
export function anglesFromOne(rng: Rng): Made {
  const g = pick(rng, V)
  let x: number
  do x = int(rng, 15, 165); while (x === 90)
  const A = g === 'A' || g === 'C' ? x : 180 - x
  return {
    text: `${PG} cu $${an(g)} = ${deg(x)}$. Aflați măsurile unghiurilor paralelogramului.`,
    solution: lines(allAngles(g, x), `Deci ${answerAngles(A)}.`),
    verify: () => V.every((v) => angleOf(A, v) > 0) && angleOf(A, g) === x && angleOf(A, 'A') + angleOf(A, 'B') === 180,
    fig: pgFig(pgPts(6, 4, A), { ang: [ARC[g]] }),
  }
}

/** p. 54, ex. 5 b, d and 10: the sides from the perimeter and a ratio of two consecutive sides */
export function sidesFromRatio(rng: Rng): Made {
  const [L, S] = pick(rng, [['AB', 'BC'], ['AB', 'AD'], ['AD', 'AB'], ['BC', 'CD'], ['CD', 'AD']] as const)
  const k = int(rng, 2, 5), s = int(rng, 2, 16), l = k * s, P = 2 * (l + s)
  const how = rng() < 0.6 ? `$${L} = ${k} \\cdot ${S}$` : `$${S} = \\frac{${L}}{${k}}$`
  const ab = L === 'AB' || L === 'CD' ? l : s, ad = ab === l ? s : l
  return {
    text: `${PG} cu ${how} și perimetrul $P_{ABCD} = ${P}$ cm. Aflați lungimile laturilor paralelogramului.`,
    solution: lines(
      how.startsWith(`$${S}`) ? `Din $${S} = \\frac{${L}}{${k}}$ rezultă $${L} = ${k} \\cdot ${S}$.` : '',
      `Laturile opuse sunt congruente, deci $P_{ABCD} = 2 \\cdot (${L} + ${S})$ și $${L} + ${S} = ${P} : 2 = ${P / 2}$ cm.`,
      `$${k} \\cdot ${S} + ${S} = ${P / 2} \\Rightarrow ${k + 1} \\cdot ${S} = ${P / 2} \\Rightarrow ${S} = ${s}$ cm, iar $${L} = ${k} \\cdot ${s} = ${l}$ cm.`,
      `Deci $AB = CD = ${ab}$ cm și $AD = BC = ${ad}$ cm.`,
    ),
    verify: () => 2 * (ab + ad) === P && l === k * s && (k + 1) * s === P / 2,
    fig: pgFig(pgPts(ab, ad, pick(rng, [55, 60, 65, 70]))),
  }
}

const PAIRS: [Vx, Vx][] = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['B', 'A'], ['C', 'B'], ['D', 'C'], ['A', 'D']]

/** p. 54, ex. 6 a, b, c, f and 9: two consecutive angles from a relation */
export function anglesFromRelation(rng: Rng): Made {
  const [X, Y] = pick(rng, PAIRS)
  const sum = `$${an(X)} + ${an(Y)} = 180^\\circ$ (unghiuri consecutive în paralelogram).`
  const v = int(rng, 0, 2)
  let x: number, y: number, rel: string, work: string
  if (v === 0) {
    const k = pick(rng, [2, 3, 4, 5, 8, 9]); y = 180 / (k + 1); x = k * y
    rel = `$${an(X)} = ${k} \\cdot ${an(Y)}$`
    work = `$${k} \\cdot ${an(Y)} + ${an(Y)} = 180^\\circ \\Rightarrow ${k + 1} \\cdot ${an(Y)} = 180^\\circ \\Rightarrow ${an(Y)} = ${deg(y)}$, $${an(X)} = ${deg(x)}$.`
  } else if (v === 1) {
    const d = 2 * int(rng, 5, 60), plus = rng() < 0.5
    y = plus ? (180 - d) / 2 : (180 + d) / 2; x = plus ? y + d : y - d
    rel = `$${an(X)} = ${an(Y)} ${plus ? '+' : '-'} ${deg(d)}$`
    work = `$${an(Y)} ${plus ? '+' : '-'} ${deg(d)} + ${an(Y)} = 180^\\circ \\Rightarrow 2 \\cdot ${an(Y)} = ${deg(plus ? 180 - d : 180 + d)} \\Rightarrow ${an(Y)} = ${deg(y)}$, $${an(X)} = ${deg(x)}$.`
  } else {
    let m: number, n: number
    do { m = int(rng, 1, 12); n = int(rng, 1, 12) } while (m === n || gcd(m, n) !== 1 || 180 % (m + n) !== 0)
    const t = 180 / (m + n); x = m * t; y = n * t
    rel = `măsurile unghiurilor $${X}$ și $${Y}$ direct proporționale cu numerele $${m}$ și $${n}$`
    work = `$\\frac{${an(X)}}{${m}} = \\frac{${an(Y)}}{${n}} = \\frac{${an(X)} + ${an(Y)}}{${m} + ${n}} = \\frac{180^\\circ}{${m + n}} = ${deg(t)}$, deci $${an(X)} = ${m} \\cdot ${deg(t)} = ${deg(x)}$, $${an(Y)} = ${n} \\cdot ${deg(t)} = ${deg(y)}$.`
  }
  const A = X === 'A' || X === 'C' ? x : y
  return {
    text: `${PG} cu ${rel}. Aflați măsurile unghiurilor paralelogramului.`,
    solution: lines(sum, work, allAngles(X, x), `Deci ${answerAngles(A)}.`),
    verify: () => x + y === 180 && x > 0 && y > 0 && Number.isInteger(x) && Number.isInteger(y) && angleOf(A, X) === x && angleOf(A, Y) === y,
    fig: pgFig(pgPts(6, 4, A)),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 54, ex. 5 c, e, f: the sides from the perimeter and a relation with a difference or a percentage */
export function sidesFromRelation(rng: Rng): Made {
  const v = int(rng, 0, 2)
  let ab: number, ad: number, rel: string, work: string
  const named = pick(rng, [['AB', 'AD'], ['AB', 'BC'], ['CD', 'AD']] as const)
  const [N1, N2] = named
  if (v === 0) {
    // AB = AD ± d
    ad = int(rng, 3, 25); const d = int(rng, 2, 15), plus = rng() < 0.5 || ad <= d + 1
    ab = plus ? ad + d : ad - d
    rel = `$${N1} = ${N2} ${plus ? '+' : '-'} ${d}$ cm`
    const s = ab + ad
    work = `$${N2} ${plus ? '+' : '-'} ${d} + ${N2} = ${s} \\Rightarrow 2 \\cdot ${N2} = ${plus ? s - d : s + d} \\Rightarrow ${N2} = ${ad}$ cm, iar $${N1} = ${ad} ${plus ? '+' : '-'} ${d} = ${ab}$ cm.`
  } else if (v === 1) {
    // AB = k·AD ± d (ex. 5 e: AB = AD·4 + 5)
    const k = int(rng, 2, 5); ad = int(rng, 3, 15); const d = int(rng, 1, 12), plus = rng() < 0.6 || k * ad <= d + 2
    ab = plus ? k * ad + d : k * ad - d
    rel = `$${N1} = ${N2} \\cdot ${k} ${plus ? '+' : '-'} ${d}$ cm`
    const s = ab + ad
    work = `$${k} \\cdot ${N2} ${plus ? '+' : '-'} ${d} + ${N2} = ${s} \\Rightarrow ${k + 1} \\cdot ${N2} = ${plus ? s - d : s + d} \\Rightarrow ${N2} = ${ad}$ cm, iar $${N1} = ${ad} \\cdot ${k} ${plus ? '+' : '-'} ${d} = ${ab}$ cm.`
  } else {
    // BC = p% din AB (ex. 5 f)
    const p = pick(rng, [20, 25, 40, 50, 60, 75, 80, 120, 150])
    const [u, w] = reduce(p, 100)
    ab = w * int(rng, Math.ceil(3 / w), Math.floor(45 / w))
    ad = (ab * u) / w
    rel = `$${N2} = ${p}\\%$ din $${N1}$`
    const s = ab + ad
    work = `$${N2} = \\frac{${p}}{100} \\cdot ${N1} = \\frac{${u}}{${w}} \\cdot ${N1}$, deci $${N1} + \\frac{${u}}{${w}} \\cdot ${N1} = ${s} \\Rightarrow \\frac{${u + w}}{${w}} \\cdot ${N1} = ${s} \\Rightarrow ${N1} = ${s} \\cdot \\frac{${w}}{${u + w}} = ${ab}$ cm, iar $${N2} = \\frac{${u}}{${w}} \\cdot ${ab} = ${ad}$ cm.`
  }
  const P = 2 * (ab + ad)
  return {
    text: `${PG} cu perimetrul de $${P}$ cm și ${rel}. Aflați lungimile laturilor paralelogramului.`,
    solution: lines(
      `Laturile opuse sunt congruente: $AB = CD$ și $AD = BC$, deci $${N1} + ${N2} = ${P} : 2 = ${P / 2}$ cm.`,
      work,
      `Deci $AB = CD = ${ab}$ cm și $AD = BC = ${ad}$ cm.`,
    ),
    verify: () => ab > 0 && ad > 0 && Number.isInteger(ab) && Number.isInteger(ad) && 2 * (ab + ad) === P,
    fig: pgFig(pgPts(ab, ad, pick(rng, [55, 60, 65, 70]))),
  }
}

/** p. 54, ex. 6 d, e: the angles from ∠A = k·∠B + d, a percentage, the sum of three angles or of two opposite ones */
export function anglesHard(rng: Rng): Made {
  const v = int(rng, 0, 3)
  let A: number, rel: string, work: string
  if (v === 0 || v === 1) {
    const [X, Y] = pick(rng, PAIRS)
    let x: number, y: number
    if (v === 0) {
      let k: number, d: number, plus: boolean
      do { k = int(rng, 2, 4); d = int(rng, 2, 40); plus = rng() < 0.6 } while ((plus ? 180 - d : 180 + d) % (k + 1) !== 0 || (plus ? 180 - d : 180 + d) / (k + 1) * k + (plus ? d : -d) === 90 || (!plus && (180 + d) / (k + 1) * k - d <= 0))
      y = (plus ? 180 - d : 180 + d) / (k + 1); x = k * y + (plus ? d : -d)
      rel = `$${an(X)} = ${k} \\cdot ${an(Y)} ${plus ? '+' : '-'} ${deg(d)}$`
      work = `$${k} \\cdot ${an(Y)} ${plus ? '+' : '-'} ${deg(d)} + ${an(Y)} = 180^\\circ \\Rightarrow ${k + 1} \\cdot ${an(Y)} = ${deg((k + 1) * y)} \\Rightarrow ${an(Y)} = ${deg(y)}$, $${an(X)} = ${k} \\cdot ${deg(y)} ${plus ? '+' : '-'} ${deg(d)} = ${deg(x)}$.`
    } else {
      const p = pick(rng, [20, 25, 50, 80, 125, 150, 200, 400])
      x = (180 * 100) / (100 + p); y = 180 - x
      const [u, w] = reduce(p, 100)
      rel = `$${an(Y)}$ este $${p}\\%$ din $${an(X)}$`
      work = `$${an(Y)} = \\frac{${u}}{${w}} \\cdot ${an(X)}$, deci $${an(X)} + \\frac{${u}}{${w}} \\cdot ${an(X)} = 180^\\circ \\Rightarrow \\frac{${u + w}}{${w}} \\cdot ${an(X)} = 180^\\circ \\Rightarrow ${an(X)} = ${deg(x)}$, $${an(Y)} = ${deg(y)}$.`
        .replace(/\\frac\{(\d+)\}\{1\}/g, '$1')
    }
    const sum = `$${an(X)} + ${an(Y)} = 180^\\circ$ (unghiuri consecutive în paralelogram).`
    A = X === 'A' || X === 'C' ? x : y
    work = lines(sum, work, allAngles(X, x))
  } else if (v === 2) {
    // the sum of three angles: the fourth is what is left of 360°
    const out = pick(rng, V)
    let a: number
    do a = int(rng, 20, 160); while (a === 90)
    A = a
    const three = V.filter((q) => q !== out)
    const S = three.reduce((t, q) => t + angleOf(A, q), 0), x = angleOf(A, out)
    rel = `suma măsurilor unghiurilor $${three[0]}$, $${three[1]}$ și $${three[2]}$ egală cu $${deg(S)}$`
    work = lines(
      `Suma măsurilor unghiurilor unui patrulater convex este $360^\\circ$, deci $${an(out)} = 360^\\circ - ${deg(S)} = ${deg(x)}$.`,
      allAngles(out, x),
    )
  } else {
    // two opposite angles
    let a: number
    do a = int(rng, 15, 165); while (a === 90)
    const [X, Y] = pick(rng, [['A', 'C'], ['B', 'D']] as const)
    const x = X === 'A' ? a : 180 - a
    A = a
    rel = `$${an(X)} + ${an(Y)} = ${deg(2 * x)}$`
    work = lines(`Unghiurile opuse sunt congruente: $${an(X)} = ${an(Y)} = ${deg(2 * x)} : 2 = ${deg(x)}$.`, allAngles(X, x))
  }
  return {
    text: `${PG} cu ${rel}. Aflați măsurile unghiurilor paralelogramului.`,
    solution: lines(work, `Deci ${answerAngles(A)}.`),
    verify: () => A > 0 && A < 180 && A !== 90 && Number.isInteger(A),
    fig: pgFig(pgPts(6, 4, A)),
  }
}

/** the theory box (b) and ex. 15, 19, 22: the diagonals bisect each other: an equation, or the perimeter of AOB */
export function diagonalsHalve(rng: Rng): Made {
  const row = pick(rng, TABLE), { c, e, m, n } = row
  const p = diagPts(c, m, n)
  const fig = pgFig(p, { s: 'A-C B-D', dot: 'O' })
  const def = `$\\{O\\} = AC \\cap BD$`
  if (rng() < 0.5) {
    const x = int(rng, 2, 9), a = int(rng, 2, 7), b = int(rng, 1, a - 1), q = int(rng, -5, 9)
    const AO = a * x + q
    if (AO <= 0) return diagonalsHalve(rng)
    const r = AO - b * x, [P1, P2] = pick(rng, [['AO', 'OC'], ['OC', 'AO'], ['BO', 'OD'], ['OD', 'BO']] as const)
    const whole = P1.includes('A') || P1.includes('C') ? 'AC' : 'BD'
    return {
      text: `${PG}, ${def}, cu $${P1} = ${lin(a, q)}$ cm și $${P2} = ${lin(b, r)}$ cm. Aflați numărul $x$ și lungimea diagonalei $${whole}$.`,
      solution: lines(
        `Diagonalele paralelogramului se înjumătățesc, deci $${P1} = ${P2}$:`,
        `$${lin(a, q)} = ${lin(b, r)} \\Rightarrow ${a - b === 1 ? '' : a - b}x = ${r - q} \\Rightarrow x = ${x}$.`,
        `$${P1} = ${a} \\cdot ${x}${q > 0 ? ` + ${q}` : q < 0 ? ` - ${-q}` : ''} = ${AO}$ cm, deci $${whole} = 2 \\cdot ${AO} = ${2 * AO}$ cm.`,
      ),
      verify: () => a * x + q === b * x + r && AO > 0 && (r - q) / (a - b) === x,
      fig,
    }
  }
  // the perimeter of one of the four triangles
  const which = pick(rng, [['AOB', 'AB', c], ['BOC', 'BC', e], ['COD', 'CD', c], ['DOA', 'DA', e]] as const)
  const [T, side, len] = which
  const given = side === 'AB' || side === 'BC' ? side : side === 'CD' ? 'AB' : 'BC'
  return {
    text: `${PG}, ${def}, cu $AC = ${2 * m}$ cm, $BD = ${2 * n}$ cm și $${given} = ${len}$ cm. Aflați perimetrul triunghiului $${T}$.`,
    solution: lines(
      `Diagonalele paralelogramului se înjumătățesc: $AO = OC = ${2 * m} : 2 = ${m}$ cm și $BO = OD = ${2 * n} : 2 = ${n}$ cm.`,
      given === side ? '' : `Laturile opuse sunt congruente: $${side} = ${given} = ${len}$ cm.`,
      `$P_{${T}} = ${T[0]}O + O${T[2]} + ${side} = ${T[0] === 'A' || T[0] === 'C' ? m : n} + ${T[2] === 'A' || T[2] === 'C' ? m : n} + ${len} = ${m + n + len}$ cm.`,
    ),
    verify: () => c * c + e * e === 2 * (m * m + n * n) && len < m + n && len > Math.abs(m - n),
    fig,
  }
}

/** p. 54, ex. 8 and p. 55, ex. 12: the median BM doubled gives the parallelogram ABCD */
export function medianDoubled(rng: Rng): Made {
  const { c, e, m, n } = pick(rng, TABLE)
  // triangle ABC with AB = c, BC = e, AC = 2m, median BM = n; D the symmetric of B with respect to M
  const p = diagPts(c, m, n)
  const pts: Record<string, Pt> = { A: p.A, B: p.B, C: p.C, D: p.D, M: p.O }
  const fig = plane(pts, fitWidth(pts), { s: 'A-B-C-A B-M', d: 'M-D A-D-C' })
  const ask = rng() < 0.5
  return {
    text: `În triunghiul $ABC$, cu $AB = ${c}$ cm, $BC = ${e}$ cm și $AC = ${2 * m}$ cm, $BM$ este mediană, $M \\in [AC]$, iar $BM = ${n}$ cm. Punctul $D$ este simetricul lui $B$ față de $M$. ${ask ? 'Aflați perimetrul patrulaterului $ABCD$ și lungimea segmentului $BD$.' : 'Aflați perimetrul triunghiului $ABD$ și perimetrul patrulaterului $ABCD$.'}`,
    solution: lines(
      `$M$ este mijlocul lui $[AC]$ (mediana) și al lui $[BD]$ (simetria), deci diagonalele patrulaterului $ABCD$ se înjumătățesc: $ABCD$ este paralelogram.`,
      `Laturile opuse sunt congruente: $CD = AB = ${c}$ cm, $AD = BC = ${e}$ cm, iar $BD = 2 \\cdot BM = ${2 * n}$ cm.`,
      ask
        ? `$P_{ABCD} = 2 \\cdot (${c} + ${e}) = ${2 * (c + e)}$ cm și $BD = ${2 * n}$ cm.`
        : `$P_{ABD} = AB + AD + BD = ${c} + ${e} + ${2 * n} = ${c + e + 2 * n}$ cm, $P_{ABCD} = 2 \\cdot (${c} + ${e}) = ${2 * (c + e)}$ cm.`,
    ),
    // the median formula 4·BM² = 2·AB² + 2·BC² − AC²
    verify: () => 4 * n * n === 2 * c * c + 2 * e * e - 4 * m * m && c + e > 2 * m && Math.abs(c - e) < 2 * m,
    fig,
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** the theory box (b) and ex. 15: the perimeters of the triangles AOB and BOC */
export function diagonalPerimeters(rng: Rng): Made {
  const big = TABLE.filter((t) => t.c > t.e)
  const { c, e, m, n } = pick(rng, big)
  const fig = pgFig(diagPts(c, m, n), { s: 'A-C B-D', dot: 'O' })
  const def = '$\\{O\\} = AC \\cap BD$'
  if (rng() < 0.5) {
    const P = 2 * (c + e), d = c - e
    return {
      text: `Perimetrul paralelogramului $ABCD$ este de $${P}$ cm, iar perimetrul triunghiului $AOB$ este cu $${d}$ cm mai mare decât perimetrul triunghiului $BOC$, unde ${def}. Aflați lungimile laturilor $AB$ și $BC$.`,
      solution: lines(
        `Diagonalele se înjumătățesc: $AO = OC$. Atunci $P_{AOB} - P_{BOC} = (AO + OB + AB) - (BO + OC + BC) = AB - BC$, deci $AB - BC = ${d}$ cm.`,
        `Laturile opuse sunt congruente, deci $AB + BC = ${P} : 2 = ${P / 2}$ cm.`,
        `$AB = (${P / 2} + ${d}) : 2 = ${c}$ cm și $BC = ${P / 2} - ${c} = ${e}$ cm.`,
      ),
      verify: () => c - e === d && c + e === P / 2 && c * c + e * e === 2 * (m * m + n * n),
      fig,
    }
  }
  const p1 = c + m + n, p2 = e + m + n, s = 2 * (m + n)
  return {
    text: `În paralelogramul $ABCD$, ${def}, perimetrul triunghiului $AOB$ este de $${p1}$ cm, perimetrul triunghiului $BOC$ este de $${p2}$ cm, iar $AC + BD = ${s}$ cm. Aflați perimetrul paralelogramului.`,
    solution: lines(
      `Diagonalele se înjumătățesc: $AO = OC = \\frac{AC}{2}$, $BO = OD = \\frac{BD}{2}$, deci $AO + BO = \\frac{AC + BD}{2} = ${s} : 2 = ${s / 2}$ cm și la fel $BO + OC = ${s / 2}$ cm.`,
      `$AB = P_{AOB} - (AO + BO) = ${p1} - ${s / 2} = ${c}$ cm, $BC = P_{BOC} - (BO + OC) = ${p2} - ${s / 2} = ${e}$ cm.`,
      `$P_{ABCD} = 2 \\cdot (AB + BC) = 2 \\cdot (${c} + ${e}) = ${2 * (c + e)}$ cm.`,
    ),
    verify: () => p1 - s / 2 === c && p2 - s / 2 === e && c * c + e * e === 2 * (m * m + n * n),
    fig,
  }
}

/** the bisector from each vertex: where it meets the opposite long side, the isosceles triangle, the rest of the side */
const BIS: Record<Vx, { P: string; side: string; tri: string; eq: string; to: string; rest: string; at: string; from: string; whole: string }> = {
  A: { P: 'F', side: '[DC]', tri: 'ADF', eq: 'DF', to: 'AD', rest: 'FC', at: 'AFD', from: 'FAB', whole: 'DC' },
  B: { P: 'F', side: '[DC]', tri: 'BCF', eq: 'CF', to: 'BC', rest: 'DF', at: 'BFC', from: 'FBA', whole: 'DC' },
  C: { P: 'E', side: '[AB]', tri: 'CBE', eq: 'BE', to: 'BC', rest: 'AE', at: 'CEB', from: 'ECD', whole: 'AB' },
  D: { P: 'E', side: '[AB]', tri: 'DAE', eq: 'AE', to: 'AD', rest: 'EB', at: 'DEA', from: 'EDC', whole: 'AB' },
}
/** the reasoning that DF = AD (or the like) */
function isoSteps(v: Vx): string {
  const t = BIS[v], other = t.side === '[DC]' ? 'AB \\parallel DC' : 'DC \\parallel AB'
  const half = `${t.tri[1]}${v}${t.P}`
  return `$${an(half)} = ${an(t.from)}$ (bisectoarea), iar $${an(t.from)} = ${an(t.at)}$ (alterne interne, $${other}$), deci $${an(half)} = ${an(t.at)}$: triunghiul $${t.tri}$ este isoscel și $${t.eq} = ${t.to}$.`
}
/** the figure: AB long, the bisector from v */
function bisFig(ab: number, ad: number, angA: number, vs: Vx[]): Fig {
  const p = pgPts(ab, ad, angA, 0.3, 0.8), r = Math.hypot(p.D[0], p.D[1])
  const seg: string[] = []
  for (const v of vs) {
    if (v === 'A') p.F = [p.D[0] + r, p.D[1]]
    if (v === 'B') p.F = [p.C[0] - r, p.C[1]]
    if (v === 'C') p.E = [5 - r, 0]
    if (v === 'D') p.E = [r, 0]
    seg.push(`${v}-${BIS[v].P}`)
  }
  return pgFig(p, { s: seg.join(' ') })
}

/** p. 55, ex. 14, with numbers: the bisector of an angle cuts off an isosceles triangle */
export function bisectorSides(rng: Rng): Made {
  const v = pick(rng, V), t = BIS[v]
  const b = int(rng, 3, 15), r = int(rng, 1, 12), a = b + r, P = 2 * (a + b)
  const angA = pick(rng, [50, 60, 70, 110, 120, 130])
  const intro = `Bisectoarea unghiului $${v}$ al paralelogramului $ABCD$ intersectează latura $${t.side}$ în punctul $${t.P}$.`
  const iso = isoSteps(v)
  const w = int(rng, 0, 2)
  const fig = bisFig(a, b, angA, [v])
  if (w === 0) {
    return {
      text: `${intro} Dacă $${t.to} = ${b}$ cm și $${t.rest} = ${r}$ cm, aflați perimetrul paralelogramului.`,
      solution: lines(iso, `$${t.whole} = ${t.eq} + ${t.rest} = ${b} + ${r} = ${a}$ cm, deci $P_{ABCD} = 2 \\cdot (${a} + ${b}) = ${P}$ cm.`),
      verify: () => b + r === a && 2 * (a + b) === P,
      fig,
    }
  }
  if (w === 1) {
    let m: number, q: number
    do { m = int(rng, 1, 7); q = int(rng, 1, 7) } while (m === q || gcd(m, q) !== 1)
    const k = int(rng, 1, 4)
    const bb = m * k, rr = q * k, aa = bb + rr, PP = 2 * (aa + bb)
    return {
      text: `${intro} Dacă $\\frac{${t.eq}}{${t.rest}} = \\frac{${m}}{${q}}$ și perimetrul paralelogramului este de $${PP}$ cm, aflați lungimile laturilor paralelogramului.`,
      solution: lines(
        iso,
        `Fie $${t.eq} = ${m}k$ și $${t.rest} = ${q}k$. Atunci $${t.to} = ${m}k$, $${t.whole} = ${m + q}k$ și $P_{ABCD} = 2 \\cdot (${m}k + ${m + q}k) = ${2 * (2 * m + q)}k = ${PP}$, deci $k = ${k}$.`,
        `Laturile: $${t.to} = ${bb}$ cm și $${t.whole} = ${aa}$ cm, deci $AB = CD = ${aa}$ cm, $AD = BC = ${bb}$ cm.`,
      ),
      verify: () => 2 * (2 * m + q) * k === PP && aa === (m + q) * k && bb === m * k,
      fig: bisFig(aa, bb, angA, [v]),
    }
  }
  return {
    text: `${intro} Perimetrul paralelogramului este de $${P}$ cm, iar $AB = ${a}$ cm. Aflați lungimile segmentelor $${t.eq}$ și $${t.rest}$.`,
    solution: lines(
      `Laturile opuse sunt congruente: $AB + AD = ${P} : 2 = ${P / 2}$ cm, deci $AD = BC = ${P / 2} - ${a} = ${b}$ cm.`,
      iso,
      `$${t.eq} = ${b}$ cm și $${t.rest} = ${t.whole} - ${t.eq} = ${a} - ${b} = ${r}$ cm.`,
    ),
    verify: () => P / 2 - a === b && a - b === r && r > 0,
    fig,
  }
}

/** p. 55, ex. 14: AF and CE bisectors, AFCE a parallelogram; its sides and angles */
export function bisectorQuad(rng: Rng): Made {
  const b = int(rng, 3, 14), r = int(rng, 1, 12), a = b + r
  const eq = rng() < 0.35
  let x: number
  if (eq) x = 120
  else do x = 2 * int(rng, 20, 80); while (x === 90 || x === 120)
  const h = x / 2
  const parts = ['a) lungimile segmentelor $FC$ și $AE$', 'b) măsurile unghiurilor patrulaterului $AFCE$', ...(eq ? ['c) perimetrul patrulaterului $AFCE$'] : [])]
  return {
    text: `În paralelogramul $ABCD$, cu $AB = ${a}$ cm, $AD = ${b}$ cm și $${an('BAD')} = ${deg(x)}$, $AF$ și $CE$ sunt bisectoarele unghiurilor $BAD$ și $BCD$, $F \\in [DC]$, $E \\in [AB]$. Aflați: ${parts.join('; ')}.`,
    solution: lines(
      `a) ${isoSteps('A')} Deci $DF = ${b}$ cm. La fel, triunghiul $CBE$ este isoscel și $BE = BC = ${b}$ cm.`,
      `$FC = DC - DF = ${a} - ${b} = ${r}$ cm și $AE = AB - BE = ${a} - ${b} = ${r}$ cm.`,
      `b) $AE \\parallel FC$ și $AE = FC$, deci $AFCE$ este paralelogram. $${an('FAE')} = ${deg(x)} : 2 = ${deg(h)}$, iar $${an('FCE')} = ${an('BCD')} : 2 = ${deg(x)} : 2 = ${deg(h)}$ (unghiurile $A$ și $C$ ale lui $ABCD$ sunt opuse).`,
      `$${an('AFC')} = ${an('AEC')} = 180^\\circ - ${deg(h)} = ${deg(180 - h)}$ (unghiuri consecutive în paralelogramul $AFCE$).`,
      eq ? `c) $${an('ADC')} = 180^\\circ - 120^\\circ = 60^\\circ$, iar triunghiul $ADF$ este isoscel cu un unghi de $60^\\circ$, deci echilateral: $AF = AD = ${b}$ cm. $P_{AFCE} = 2 \\cdot (AF + FC) = 2 \\cdot (${b} + ${r}) = ${2 * a}$ cm.` : '',
    ),
    verify: () => a - b === r && r > 0 && 2 * h + 2 * (180 - h) === 360 && (!eq || 2 * (b + r) === 2 * a),
    fig: bisFig(a, b, x, ['A', 'C']),
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-parallelogram', label: 'Paralelogramul: laturi, unghiuri, diagonale', topic: 'Geometrie',
    forms: {
      1: [perimeterSides, anglesFromOne, sidesFromRatio, anglesFromRelation],
      2: [sidesFromRelation, anglesHard, diagonalsHalve, medianDoubled],
      3: [diagonalPerimeters, bisectorSides, bisectorQuad],
    },
  },
]
