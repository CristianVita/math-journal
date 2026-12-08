// Grade VII geometry after the workbook "cu puișorul", photographed by the user on 5–6 December 2026
// (`clasa7\Culegerea cu puisorul\Geometrie\5 Patrulaterul (p. 53-72)\5.5 Rombul (p. 60-61)`, answers p. 126):
// lesson 5.5, the rhombus and its properties. One new kind, `vii-rhombus`. Levels by the book's stars:
// ex. 1–2 (perimeter and side), 3 (angles from a relation), 4–5 (an angle between a diagonal and a side, AC = BC) at
// level 1 (*). Level 2 (**): ex. 9 (60° and the short diagonal), ex. 7 without Pythagoras (all three lengths given,
// and read backwards from the perimeters), and number versions of the ** proofs on the property each proof uses:
// ex. 10 a / 11 (midpoints of a rectangle, APBO), ex. 12 / 19 (median doubled, midpoints of an isosceles triangle),
// ex. 14 (bisector and parallels), ex. 18 (the exterior bisector: MN = 2 · BD). Level 3: ex. 6, 7 and 10 b with
// Pythagoras (the book's answers 40 cm, 90 cm, 40 cm need it), ex. 15 (O centroid of AMN: AP = 3/4 · AC) and ex. 21
// (*** , the midpoints of a rhombus make a rectangle; AB is given, so no Pythagoras).
// Left out: ex. 8, 11–14, 16, 17, 19, 20, 22, 23 as proofs (some return as numbers, above); ex. 16 (bisectors between
// parallels), 17 and 22 (equilateral triangles built outside), 20 and 23 (they ask only a proof, no length or angle
// to compute). Book answer: ex. 3 i) is printed "80°; 100°; 80°; 100°", but ∡A = ∡B + 20° gives ∡A = 100°, ∡B = 80°
// (perhaps listed B first). Figures: ex. 1–3 have none (a bare rhombus; drawn to scale it would show the angle asked);
// the other forms draw their own figure from the numbers of the statement, with the given angle marked.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { gcd, int, pick, shuffle, type Rng } from './tex'
import { L, close, lines } from './grade7puisor5'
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
/** a simplified fraction p/q */
const fr = (p: number, q: number) => {
  const g = gcd(p, q)
  return q / g === 1 ? `${p / g}` : `\\frac{${p / g}}{${q / g}}`
}
const rad = (d: number) => (d * Math.PI) / 180
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
/** the angle u-w-v at w, in degrees */
const angAt = (u: Pt, w: Pt, v: Pt) => {
  const t = Math.atan2(u[1] - w[1], u[0] - w[0]) - Math.atan2(v[1] - w[1], v[0] - w[0])
  const d = Math.abs((t * 180) / Math.PI) % 360
  return d > 180 ? 360 - d : d
}
const angOf = (p: Pts, n: string) => angAt(p[n[0]], p[n[1]], p[n[2]])
/** a plane figure at most about 130 px high and 170 px wide */
function draw(p: Pts, more: Omit<Fig, 'w' | 'h' | 'p'> = {}): Fig {
  const xs = Object.values(p).map((q) => q[0]), ys = Object.values(p).map((q) => q[1])
  const aspect = (Math.max(...ys) - Math.min(...ys) || 1) / (Math.max(...xs) - Math.min(...xs) || 1)
  return plane(p, Math.round(clamp(20 + 125 / aspect, 48, 170)), more)
}
/** the rhombus with half-diagonals p (along AC) and q (along BD), and O */
const rh = (p: number, q: number): Pts => ({ A: [-p, 0], B: [0, -q], C: [p, 0], D: [0, q], O: [0, 0] })
/** the rhombus with ∡A = a degrees and side s */
const rhA = (a: number, s = 1) => rh(s * Math.cos(rad(a / 2)), s * Math.sin(rad(a / 2)))
const WITH_O = 'A-B-C-D-A A-C B-D'
const rhFig = (p: Pts, more: Omit<Fig, 'w' | 'h' | 'p'> = {}) => draw(p, { s: WITH_O, dot: 'O', ...more })

/** right triangles with whole sides, legs up to 60, both ways round */
const TRIPLES: [number, number, number][] = []
for (let x = 3; x <= 60; x++) {
  for (let y = 3; y <= 60; y++) {
    const z = Math.round(Math.hypot(x, y))
    if (z * z === x * x + y * y) TRIPLES.push([x, y, z])
  }
}
const triple = (rng: Rng, ok: (t: [number, number, number]) => boolean) => pick(rng, TRIPLES.filter(ok))

const OPP = 'În romb, unghiurile opuse sunt congruente ($\\angle A = \\angle C$, $\\angle B = \\angle D$), iar două unghiuri alăturate sunt suplementare.'
const DIAGS = 'Diagonalele rombului sunt perpendiculare, se înjumătățesc și sunt bisectoarele unghiurilor rombului.'
/** the name of the angle of the rhombus at a vertex */
const AT: Record<string, string> = { A: 'DAB', B: 'ABC', C: 'BCD', D: 'CDA' }
const answer = (a: number) => `$\\angle A = \\angle C = ${deg(a)}$ și $\\angle B = \\angle D = ${deg(180 - a)}$`

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 60, ex. 1 and 2: the perimeter from the side, the side from the perimeter */
export function perimeterSide(rng: Rng): Made {
  // a) the side in hundredths or tenths; b) the perimeter, with a side in hundredths that ends in 0 or 5
  const s1 = rng() < 0.5 ? int(rng, 3, 400) : 10 * int(rng, 1, 60) + int(rng, 1, 9)
  const S1 = rng() < 0.5 ? s1 / 100 : s1 / 10
  const s2 = 5 * int(rng, 2, 300)
  const P2 = (4 * s2) / 100
  return {
    text: `a) Aflați perimetrul rombului $ABCD$ cu $AB = ${fmt(S1)}$ cm. b) Aflați latura rombului care are perimetrul de $${fmt(P2)}$ cm.`,
    solution: lines(
      'Toate laturile rombului sunt congruente, deci perimetrul este de 4 ori latura.',
      `a) $P_{ABCD} = 4 \\cdot AB = 4 \\cdot ${fmt(S1)} = ${fmt(4 * S1)}$ cm.`,
      `b) $\\ell = P : 4 = ${fmt(P2)} : 4 = ${fmt(s2 / 100)}$ cm.`,
    ),
    verify: () => close(P2 / 4, s2 / 100) && close((4 * S1) / 4, S1) && S1 > 0 && s2 > 0,
    noFig: true,
  }
}

interface AngRel { cond: string; a: number; steps: string; check: (p: Pts) => boolean }
const PCTS = Array.from({ length: 99 }, (_, i) => i + 1).filter((p) => 18000 % (100 + p) === 0)
/** the ways ex. 3 gives the angles of the rhombus; a = ∡A */
const ANG_RELS: Record<string, (rng: Rng) => AngRel> = {
  given(rng) {
    const X = pick(rng, ['A', 'B', 'C', 'D'])
    let a = int(rng, 20, 160)
    while (a === 90) a = int(rng, 20, 160)
    const v = X === 'A' || X === 'C' ? a : 180 - a
    const other = X === 'A' || X === 'C' ? `$\\angle B = \\angle D = 180^\\circ - ${deg(v)} = ${deg(180 - v)}$` : `$\\angle A = \\angle C = 180^\\circ - ${deg(v)} = ${deg(180 - v)}$`
    return { cond: `$${ang(X)} = ${deg(v)}$`, a, steps: `${other}.`, check: (p) => close(angOf(p, AT[X]), v) }
  },
  mult(rng) {
    const k = pick(rng, [2, 3, 4, 5, 8, 9, 11, 14]), c = 180 / (k + 1)
    return {
      cond: `$\\angle B = ${k} \\cdot \\angle C$`, a: c,
      steps: `$\\angle B + \\angle C = 180^\\circ \\Rightarrow ${k} \\cdot \\angle C + \\angle C = 180^\\circ \\Rightarrow ${k + 1} \\cdot \\angle C = 180^\\circ \\Rightarrow \\angle C = ${deg(c)}$, iar $\\angle B = ${k} \\cdot ${deg(c)} = ${deg(k * c)}$.`,
      check: (p) => close(angOf(p, 'ABC'), k * angOf(p, 'BCD')),
    }
  },
  pct(rng) {
    const q = pick(rng, PCTS), b = 18000 / (100 + q), c = 180 - b
    return {
      cond: `$\\angle C = ${q}\\%$ din $\\angle B$`, a: c,
      steps: `$\\angle B + \\angle C = 180^\\circ \\Rightarrow \\angle B + ${fr(q, 100)} \\cdot \\angle B = 180^\\circ \\Rightarrow ${fr(100 + q, 100)} \\cdot \\angle B = 180^\\circ \\Rightarrow \\angle B = ${deg(b)}$, iar $\\angle C = 180^\\circ - ${deg(b)} = ${deg(c)}$.`,
      check: (p) => close(angOf(p, 'BCD'), (q / 100) * angOf(p, 'ABC')),
    }
  },
  diag(rng) {
    let x = int(rng, 10, 80)
    while (x === 45) x = int(rng, 10, 80)
    return {
      cond: `$\\angle DBA = ${deg(x)}$`, a: 180 - 2 * x,
      steps: `Diagonala $BD$ este bisectoarea unghiului $ABC$, deci $\\angle B = 2 \\cdot ${deg(x)} = ${deg(2 * x)}$ și $\\angle A = 180^\\circ - ${deg(2 * x)} = ${deg(180 - 2 * x)}$.`,
      check: (p) => close(angOf(p, 'DBA'), x),
    }
  },
  half(rng) {
    const k = pick(rng, [1, 3, 4, 7, 8, 10, 13, 16]), y = 180 / (k + 2)
    const rel = k === 1 ? '\\angle BAD = \\angle ABD' : `\\angle BAD = ${k} \\cdot \\angle ABD`
    return {
      cond: k === 1 ? '$\\angle ABD = \\angle BAD$' : `$\\angle ABD = \\angle BAD : ${k}$`, a: k * y,
      steps: `Diagonala $BD$ este bisectoarea unghiului $ABC$, deci $\\angle ABC = 2 \\cdot \\angle ABD$, iar $${rel}$. $\\angle BAD + \\angle ABC = 180^\\circ \\Rightarrow ${k + 2} \\cdot \\angle ABD = 180^\\circ \\Rightarrow \\angle ABD = ${deg(y)}$, deci $\\angle B = ${deg(2 * y)}$ și $\\angle A = ${deg(k * y)}$.`,
      check: (p) => close(k * angOf(p, 'ABD'), angOf(p, 'DAB')),
    }
  },
  quarter(rng) {
    const k = pick(rng, [2, 3, 4, 5, 8, 9, 11, 14, 17]), a = 180 / (k + 1)
    return {
      cond: `$\\angle BAC = \\angle BDC : ${k}$`, a,
      steps: `Diagonalele sunt bisectoare: $\\angle BAC = \\angle A : 2$ și $\\angle BDC = \\angle D : 2$, deci $\\angle D = ${k} \\cdot \\angle A$. $\\angle A + \\angle D = 180^\\circ \\Rightarrow ${k + 1} \\cdot \\angle A = 180^\\circ \\Rightarrow \\angle A = ${deg(a)}$.`,
      check: (p) => close(k * angOf(p, 'BAC'), angOf(p, 'BDC')),
    }
  },
  lin(rng) {
    const m = int(rng, 2, 4)
    let a = 0, c = 0
    for (let i = 0; i < 200; i++) {
      a = int(rng, 10, Math.floor(170 / (m + 1)))
      c = 180 - (m + 1) * a
      if (c !== 0 && Math.abs(c) <= 60 && a !== 90 && m * a + c !== 90) break
    }
    if (c === 0) { a = 41; c = 16 }
    const sg = c > 0 ? '+' : '-', ac = Math.abs(c)
    return {
      cond: `$\\angle D = ${m} \\cdot \\angle A ${sg} ${deg(ac)}$`, a,
      steps: `$\\angle A + \\angle D = 180^\\circ \\Rightarrow \\angle A + ${m} \\cdot \\angle A ${sg} ${deg(ac)} = 180^\\circ \\Rightarrow ${m + 1} \\cdot \\angle A = ${deg(180 - c)} \\Rightarrow \\angle A = ${deg(a)}$.`,
      check: (p) => close(angOf(p, 'CDA'), m * angOf(p, 'DAB') + c),
    }
  },
  diff(rng) {
    const d = 2 * int(rng, 1, 70), b = (180 - d) / 2
    return {
      cond: `$\\angle A = \\angle B + ${deg(d)}$`, a: b + d,
      steps: `$\\angle A + \\angle B = 180^\\circ \\Rightarrow 2 \\cdot \\angle B + ${deg(d)} = 180^\\circ \\Rightarrow 2 \\cdot \\angle B = ${deg(180 - d)} \\Rightarrow \\angle B = ${deg(b)}$, iar $\\angle A = ${deg(b + d)}$.`,
      check: (p) => close(angOf(p, 'DAB'), angOf(p, 'ABC') + d),
    }
  },
}

/** p. 60, ex. 3: the angles of the rhombus from a relation, two cases */
export function anglesFromRelation(rng: Rng): Made {
  const keys = shuffle(rng, Object.keys(ANG_RELS)).slice(0, 2)
  const its = keys.map((k) => ANG_RELS[k](rng))
  return {
    text: `Aflați măsurile unghiurilor rombului $ABCD$ dacă: ${its.map((r, i) => `${L[i]}) ${r.cond}`).join('; ')}.`,
    solution: lines(OPP, ...its.map((r, i) => `${L[i]}) ${r.steps} Deci ${answer(r.a)}.`)),
    verify: () => its.every((r) => r.a > 0 && r.a < 180 && r.a !== 90 && r.check(rhA(r.a))),
    noFig: true,
  }
}

/** the angles between a diagonal and a side: halves of ∡A (or ∡C) and of ∡B (or ∡D) */
const HALF_A = ['CAB', 'CAD', 'ACB', 'ACD'], HALF_B = ['ABD', 'CBD', 'ADB', 'CDB']

/** p. 60, ex. 4 and 5: the angles from an angle between a diagonal and a side, or from AC = BC */
export function diagonalAngles(rng: Rng): Made {
  if (rng() < 0.65) {
    let x = int(rng, 10, 80)
    while (x === 45) x = int(rng, 10, 80)
    const onA = rng() < 0.5, given = pick(rng, onA ? HALF_A : HALF_B), other = pick(rng, onA ? HALF_B : HALF_A)
    const V = given[1], W = other[1], a = onA ? 2 * x : 180 - 2 * x
    const dn = (n: string) => (n.includes('A') && n.includes('C') ? 'AC' : 'BD')
    return {
      text: `Fie $ABCD$ un romb cu $${ang(given)} = ${deg(x)}$. Aflați măsurile unghiurilor rombului și măsura unghiului $${other}$.`,
      solution: lines(
        DIAGS,
        `Diagonala $${dn(given)}$ este bisectoarea unghiului $${AT[V]}$: $${ang(AT[V])} = 2 \\cdot ${deg(x)} = ${deg(2 * x)}$.`,
        `${OPP} Deci ${answer(a)}.`,
        `Diagonala $${dn(other)}$ este bisectoarea unghiului $${AT[W]}$: $${ang(other)} = ${deg(180 - 2 * x)} : 2 = ${deg(90 - x)}$.`,
      ),
      verify: () => {
        const p = rhA(a)
        return close(angOf(p, given), x) && close(angOf(p, other), 90 - x) && close(angOf(p, 'DAB'), a)
      },
      fig: rhFig(rhA(a), { ang: [given] }),
    }
  }
  const s = int(rng, 2, 40), v = pick(rng, ['AC', 'BD'] as const)
  // AC = BC: ABC equilateral, ∡B = 60°; BD = AD: ABD equilateral, ∡A = 60°
  const [tri, side, vx, a] = v === 'AC' ? ['ABC', 'BC', 'ABC', 120] : ['ABD', 'AD', 'BAD', 60]
  return {
    text: `Fie $ABCD$ un romb cu $${v} = ${side} = ${s}$ cm. Aflați măsurile unghiurilor și perimetrul rombului.`,
    solution: lines(
      `Laturile rombului sunt congruente, deci $AB = ${side} = ${v} = ${s}$ cm: triunghiul $${tri}$ este echilateral și $${ang(vx)} = 60^\\circ$.`,
      `${OPP} Deci ${answer(a)}.`,
      `$P_{ABCD} = 4 \\cdot ${s} = ${4 * s}$ cm.`,
    ),
    verify: () => {
      const p = rhA(a, s)
      return close(dist(p[v[0]], p[v[1]]), s) && close(dist(p[side[0]], p[side[1]]), s) && close(angOf(p, 'DAB'), a)
    },
    fig: rhFig(rhA(a, s)),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** a length: whole, or with a half */
const len = (rng: Rng) => (rng() < 0.7 ? int(rng, 2, 40) : int(rng, 2, 30) + 0.5)

/** p. 60, ex. 9: an angle of 60° (or 120°) and the short diagonal */
export function sixtyDegrees(rng: Rng): Made {
  const v = pick(rng, ['A60', 'B120', 'B60', 'A120'] as const), s = len(rng)
  const a = v === 'A60' || v === 'B120' ? 60 : 120
  // the 60° vertex and the equilateral triangle on the short diagonal
  const [X, tri, d, s1, s2] = a === 60 ? ['A', 'ABD', 'BD', 'AB', 'AD'] : ['B', 'ABC', 'AC', 'AB', 'BC']
  const gv = +v.slice(1)
  return {
    text: `Aflați măsurile unghiurilor și perimetrul rombului $ABCD$ cu $${ang(v[0])} = ${deg(gv)}$ și $${d} = ${fmt(s)}$ cm.`,
    solution: lines(
      OPP,
      gv === 60 ? `Deci ${answer(a)}.` : `$${ang(X)} = 180^\\circ - ${deg(gv)} = 60^\\circ$, deci ${answer(a)}.`,
      `Triunghiul $${tri}$ are $${s1} = ${s2}$ (laturile rombului) și $${ang(AT[X])} = 60^\\circ$, deci este echilateral: $${s1} = ${s2} = ${d} = ${fmt(s)}$ cm.`,
      `$P_{ABCD} = 4 \\cdot ${fmt(s)} = ${fmt(4 * s)}$ cm.`,
    ),
    verify: () => {
      const p = rhA(a, s)
      return close(dist(p[d[0]], p[d[1]]), s) && close(angOf(p, AT[v[0]]), gv) && close(4 * dist(p.A, p.B), 4 * s)
    },
    fig: rhFig(rhA(a, s), { ang: [AT[v[0]]] }),
  }
}

/** p. 60, ex. 7 without Pythagoras: the perimeters of the triangles cut by the diagonals, and backwards */
export function diagonalTriangles(rng: Rng): Made {
  const [x, y, z] = triple(rng, ([a, b]) => a <= 30 && b <= 30 && a !== b)
  const p = rh(x, y)
  const per = (t: string) => dist(p[t[0]], p[t[1]]) + dist(p[t[1]], p[t[2]]) + dist(p[t[2]], p[t[0]])
  const P1 = 2 * z + 2 * x, P2 = 2 * z + 2 * y, P3 = x + y + z
  const chk = () => close(per('ABC'), P1) && close(per('BDC'), P2) && close(per('AOB'), P3) && close(4 * dist(p.A, p.B), 4 * z)
  if (rng() < 0.5) {
    return {
      text: `Rombul $ABCD$ are latura de $${z}$ cm și diagonalele $AC = ${2 * x}$ cm și $BD = ${2 * y}$ cm, iar $\\{O\\} = AC \\cap BD$. Calculați perimetrele triunghiurilor $ABC$, $BDC$ și $AOB$.`,
      solution: lines(
        `Laturile rombului sunt congruente: $AB = BC = CD = ${z}$ cm.`,
        `$P_{\\triangle ABC} = AB + BC + AC = ${z} + ${z} + ${2 * x} = ${P1}$ cm.`,
        `$P_{\\triangle BDC} = BD + DC + CB = ${2 * y} + ${z} + ${z} = ${P2}$ cm.`,
        `Diagonalele se înjumătățesc: $AO = ${2 * x} : 2 = ${x}$ cm, $BO = ${2 * y} : 2 = ${y}$ cm, deci $P_{\\triangle AOB} = ${x} + ${y} + ${z} = ${P3}$ cm.`,
      ),
      verify: chk,
      fig: rhFig(p),
    }
  }
  return {
    text: `Perimetrul rombului $ABCD$ este de $${4 * z}$ cm, perimetrul triunghiului $ABC$ este de $${P1}$ cm, iar perimetrul triunghiului $BDC$ este de $${P2}$ cm. Aflați lungimile diagonalelor și perimetrul triunghiului $AOB$, unde $\\{O\\} = AC \\cap BD$.`,
    solution: lines(
      `Laturile rombului sunt congruente: $AB = BC = CD = ${4 * z} : 4 = ${z}$ cm.`,
      `$AC = P_{\\triangle ABC} - AB - BC = ${P1} - ${z} - ${z} = ${2 * x}$ cm și $BD = P_{\\triangle BDC} - DC - CB = ${P2} - ${2 * z} = ${2 * y}$ cm.`,
      `Diagonalele se înjumătățesc: $AO = ${x}$ cm, $BO = ${y}$ cm, deci $P_{\\triangle AOB} = ${x} + ${y} + ${z} = ${P3}$ cm.`,
    ),
    verify: chk,
    fig: rhFig(p),
  }
}

/** a rectangle with AB = a, BC = b */
const rect = (a: number, b: number): Pts => ({ A: [0, 0], B: [a, 0], C: [a, b], D: [0, b] })
const MIDS = (p: Pts) => ({ M: mid(p.A, p.B), N: mid(p.B, p.C), P: mid(p.C, p.D), Q: mid(p.D, p.A) })
const isRhombus = (q: Pt[]) => {
  const s = q.map((u, i) => dist(u, q[(i + 1) % 4]))
  return s.every((t) => close(t, s[0]))
}

/** p. 60, ex. 10 a and 11: the rhombus from the midpoints of a rectangle, and APBO (the diagonal given) */
export function rectangleRhombus(rng: Rng): Made {
  if (rng() < 0.5) {
    const [a, b, d] = triple(rng, ([u, v]) => u <= 40 && v <= 40 && u !== v)
    const p: Pts = { ...rect(a, b), ...MIDS(rect(a, b)) }
    return {
      text: `În dreptunghiul $ABCD$, punctele $M$, $N$, $P$, $Q$ sunt mijloacele laturilor $AB$, $BC$, $CD$ și $DA$. Știind că $AB = ${a}$ cm și $AC = ${d}$ cm, aflați natura patrulaterului $MNPQ$ și perimetrul lui.`,
      solution: lines(
        `$MN$ este linie mijlocie în triunghiul $ABC$: $MN = AC : 2$. La fel, $PQ = AC : 2$ (în triunghiul $ACD$), $NP = BD : 2$ (în triunghiul $BCD$) și $QM = BD : 2$ (în triunghiul $ABD$).`,
        `Diagonalele dreptunghiului sunt congruente: $BD = AC = ${d}$ cm, deci $MN = NP = PQ = QM = ${fmt(d / 2)}$ cm: $MNPQ$ are toate laturile congruente, deci este romb.`,
        `$P_{MNPQ} = 4 \\cdot ${fmt(d / 2)} = ${2 * d}$ cm.`,
      ),
      verify: () => isRhombus([p.M, p.N, p.P, p.Q]) && close(4 * dist(p.M, p.N), 2 * d) && close(dist(p.A, p.C), d),
      fig: draw(p, { s: 'A-B-C-D-A M-N-P-Q-M', d: 'A-C B-D' }),
    }
  }
  let t = int(rng, 30, 150)
  while (t === 90) t = int(rng, 30, 150)
  const d = int(rng, 4, 40), r = d / 2
  const p: Pts = { O: [0, 0], A: [-r * Math.sin(rad(t / 2)), -r * Math.cos(rad(t / 2))], B: [r * Math.sin(rad(t / 2)), -r * Math.cos(rad(t / 2))] }
  p.C = [-p.A[0], -p.A[1]]; p.D = [-p.B[0], -p.B[1]]
  p.P = [p.A[0] + p.B[0] - p.O[0], p.A[1] + p.B[1] - p.O[1]]
  return {
    text: `În dreptunghiul $ABCD$, $\\{O\\} = AC \\cap BD$, $AC = ${d}$ cm și $${ang('AOB')} = ${deg(t)}$. Prin $A$ și $B$ se duc paralele la $BD$, respectiv $AC$, care se intersectează în $P$. Aflați natura patrulaterului $APBO$, perimetrul și unghiurile lui.`,
    solution: lines(
      `$AP \\parallel OB$ și $BP \\parallel OA$, deci $APBO$ este paralelogram.`,
      `Diagonalele dreptunghiului sunt congruente și se înjumătățesc: $OA = OB = ${d} : 2 = ${fmt(r)}$ cm. Paralelogramul $APBO$ are două laturi alăturate congruente, deci este romb.`,
      `$P_{APBO} = 4 \\cdot ${fmt(r)} = ${2 * d}$ cm.`,
      `$${ang('APB')} = ${ang('AOB')} = ${deg(t)}$ (unghiuri opuse), iar $${ang('OAP')} = ${ang('OBP')} = 180^\\circ - ${deg(t)} = ${deg(180 - t)}$.`,
    ),
    verify: () => isRhombus([p.A, p.P, p.B, p.O]) && close(angOf(p, 'APB'), t) && close(angOf(p, 'OAP'), 180 - t) && close(dist(p.A, p.C), d) && close(angOf(p, 'DAB'), 90),
    fig: draw(p, { s: 'A-B-C-D-A A-C B-D A-P-B', dot: 'O' }),
  }
}

/** p. 60, ex. 12 and p. 61, ex. 19: the rhombus from an isosceles triangle */
export function isoscelesRhombus(rng: Rng): Made {
  if (rng() < 0.5) {
    const [x, y, b] = triple(rng, ([u, v]) => u <= 30 && v <= 30)
    const p: Pts = { A: [0, y], B: [-x, 0], C: [x, 0], D: [0, 0], E: [0, -y] }
    return {
      text: `În triunghiul isoscel $ABC$ cu $AB = AC = ${b}$ cm și $BC = ${2 * x}$ cm, mediana $AD$, $D \\in BC$, are lungimea de $${y}$ cm și se prelungește cu $DE = AD$. Aflați natura patrulaterului $ABEC$, perimetrul lui și lungimea diagonalei $AE$.`,
      solution: lines(
        `$D$ este mijlocul lui $BC$ și al lui $AE$: diagonalele patrulaterului $ABEC$ se înjumătățesc, deci $ABEC$ este paralelogram.`,
        `Paralelogramul are două laturi alăturate congruente, $AB = AC$, deci este romb: $AB = BE = EC = CA = ${b}$ cm.`,
        `$P_{ABEC} = 4 \\cdot ${b} = ${4 * b}$ cm și $AE = 2 \\cdot AD = 2 \\cdot ${y} = ${2 * y}$ cm.`,
      ),
      verify: () => isRhombus([p.A, p.B, p.E, p.C]) && close(dist(p.A, p.B), b) && close(dist(p.A, p.E), 2 * y) && close(dist(p.B, p.C), 2 * x),
      fig: draw(p, { s: 'A-B-E-C-A B-C', d: 'A-D-E' }),
    }
  }
  const b = int(rng, 3, 40)
  let t = int(rng, 30, 140)
  while (t === 90 || t === 60) t = int(rng, 30, 140)
  const h = b * Math.cos(rad(t / 2)), w = b * Math.sin(rad(t / 2))
  const p: Pts = { A: [0, h], B: [-w, 0], C: [w, 0] }
  p.M = mid(p.A, p.B); p.N = mid(p.A, p.C); p.P = mid(p.B, p.C)
  return {
    text: `În triunghiul isoscel $ABC$ cu $AB = AC = ${b}$ cm și $${ang('BAC')} = ${deg(t)}$, punctele $M$, $N$, $P$ sunt mijloacele laturilor $AB$, $AC$ și $BC$. Aflați natura patrulaterului $AMPN$, perimetrul și unghiurile lui.`,
    solution: lines(
      `$MP$ și $NP$ sunt linii mijlocii în triunghiul $ABC$: $MP \\parallel AC$, $NP \\parallel AB$, deci $AMPN$ este paralelogram.`,
      `$AM = AB : 2 = ${fmt(b / 2)}$ cm și $AN = AC : 2 = ${fmt(b / 2)}$ cm: paralelogramul are două laturi alăturate congruente, deci este romb.`,
      `$P_{AMPN} = 4 \\cdot ${fmt(b / 2)} = ${2 * b}$ cm.`,
      `$${ang('MPN')} = ${ang('MAN')} = ${deg(t)}$ (unghiuri opuse), iar $${ang('AMP')} = ${ang('ANP')} = 180^\\circ - ${deg(t)} = ${deg(180 - t)}$.`,
    ),
    verify: () => isRhombus([p.A, p.M, p.P, p.N]) && close(4 * dist(p.A, p.M), 2 * b) && close(angOf(p, 'MPN'), t) && close(angOf(p, 'AMP'), 180 - t),
    fig: draw(p, { s: 'A-B-C-A M-P-N', ang: ['BAC'] }),
  }
}

/** p. 61, ex. 14: the bisector AD with DE ∥ AB and DF ∥ AC makes the rhombus AEDF */
export function bisectorRhombus(rng: Rng): Made {
  let t = 2 * int(rng, 15, 75)
  while (t === 90) t = 2 * int(rng, 15, 75)
  const e = len(rng)
  // the triangle drawn with sides AB = c, AC = b (any ratio): the rhombus does not depend on it
  const c = int(rng, 5, 9)
  let b = int(rng, 5, 9)
  while (b === c) b = int(rng, 5, 9)
  const p: Pts = { A: [0, 0], B: [c, 0], C: [b * Math.cos(rad(t)), b * Math.sin(rad(t))] }
  p.D = [(b * p.B[0] + c * p.C[0]) / (b + c), (b * p.B[1] + c * p.C[1]) / (b + c)]
  p.E = meet(p.D, [p.D[0] + 1, p.D[1]], p.A, p.C)
  p.F = meet(p.D, [p.D[0] + p.C[0], p.D[1] + p.C[1]], p.A, p.B)
  return {
    text: `În triunghiul $ABC$ cu $${ang('BAC')} = ${deg(t)}$ se duce bisectoarea $AD$, $D \\in BC$. Prin $D$ se duc $DE \\parallel AB$ și $DF \\parallel AC$, $E \\in AC$, $F \\in AB$. Știind că $AE = ${fmt(e)}$ cm, aflați perimetrul patrulaterului $AEDF$, unghiurile lui și măsura unghiului $ADE$.`,
    solution: lines(
      `$DE \\parallel AF$ și $DF \\parallel AE$, deci $AEDF$ este paralelogram. Diagonala $AD$ este bisectoarea unghiului $EAF$, deci $AEDF$ este romb.`,
      `$P_{AEDF} = 4 \\cdot AE = 4 \\cdot ${fmt(e)} = ${fmt(4 * e)}$ cm.`,
      `$${ang('EDF')} = ${ang('EAF')} = ${deg(t)}$ (unghiuri opuse), iar $${ang('AED')} = ${ang('AFD')} = 180^\\circ - ${deg(t)} = ${deg(180 - t)}$.`,
      `Diagonala $DA$ este bisectoarea unghiului $EDF$: $${ang('ADE')} = ${deg(t)} : 2 = ${deg(t / 2)}$.`,
    ),
    verify: () => isRhombus([p.A, p.E, p.D, p.F]) && close(angOf(p, 'EDF'), t) && close(angOf(p, 'AED'), 180 - t) && close(angOf(p, 'ADE'), t / 2) && close(angOf(p, 'BAD'), angOf(p, 'DAC')),
    fig: draw(p, { s: 'A-B-C-A A-D E-D-F', ang: ['BAC'] }),
  }
}

/** p. 61, ex. 18: the exterior bisector of A cuts BC and DC in M and N; MN = 2 · BD */
export function exteriorBisector(rng: Rng): Made {
  const a = int(rng, 3, 30)
  let d = int(rng, 2, 2 * a - 1)
  while (d * d === 2 * a * a || d === a) d = int(rng, 2, 2 * a - 1)
  const q = d / 2, pp = Math.sqrt(a * a - q * q)
  const p: Pts = { ...rh(pp, q), M: [-pp, -2 * q], N: [-pp, 2 * q] }
  const v = pick(rng, ['fwd', 'back'] as const)
  const PC = 4 * a + 2 * d
  return {
    text: v === 'fwd'
      ? `Bisectoarea exterioară a unghiului $A$ al rombului $ABCD$ intersectează dreptele $BC$ și $DC$ în $M$, respectiv $N$. Dacă $AB = ${a}$ cm și $BD = ${d}$ cm, calculați lungimile segmentelor $MN$ și $CM$ și perimetrul triunghiului $CMN$.`
      : `Bisectoarea exterioară a unghiului $A$ al rombului $ABCD$ intersectează dreptele $BC$ și $DC$ în $M$, respectiv $N$. Dacă $MN = ${2 * d}$ cm și perimetrul rombului este de $${4 * a}$ cm, calculați lungimea diagonalei $BD$ și perimetrul triunghiului $CMN$.`,
    solution: lines(
      `Fie $\\{O\\} = AC \\cap BD$. Bisectoarea interioară $AC$ și bisectoarea exterioară $MN$ ale unghiului $A$ sunt perpendiculare, iar $BD \\perp AC$, deci $MN \\parallel BD$.`,
      `$O$ este mijlocul lui $AC$ și $OB \\parallel AM$, deci $OB$ este linie mijlocie în triunghiul $CAM$: $B$ este mijlocul lui $CM$ și $AM = 2 \\cdot OB = BD$. La fel, $D$ este mijlocul lui $CN$ și $AN = BD$.`,
      v === 'fwd'
        ? `$MN = AM + AN = 2 \\cdot BD = 2 \\cdot ${d} = ${2 * d}$ cm, iar $CM = CN = 2 \\cdot ${a} = ${2 * a}$ cm.`
        : `$BD = MN : 2 = ${2 * d} : 2 = ${d}$ cm. Latura rombului este $${4 * a} : 4 = ${a}$ cm, deci $CM = CN = 2 \\cdot ${a} = ${2 * a}$ cm.`,
      `$P_{\\triangle CMN} = ${2 * a} + ${2 * a} + ${2 * d} = ${PC}$ cm.`,
    ),
    verify: () => {
      // M on BC and on the perpendicular to AC through A
      const onBC = Math.abs((p.B[0] - p.C[0]) * (p.M[1] - p.C[1]) - (p.B[1] - p.C[1]) * (p.M[0] - p.C[0])) < 1e-9
      return onBC && close(dist(p.M, p.N), 2 * d) && close(dist(p.C, p.M), 2 * a) && close(dist(p.A, p.B), a) && close(dist(p.B, p.D), d) && close(dist(p.C, p.M) + dist(p.C, p.N) + dist(p.M, p.N), PC)
    },
    fig: draw(p, { s: 'A-B-C-D-A A-C B-D C-B-M C-D-N M-A-N' }),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

const pyth = (tri: string, r: string, n: string, l1: string, l2: string, v1: number, v2: number, v: number) =>
  `În triunghiul $${tri}$, dreptunghic în $${r}$, din teorema lui Pitagora: $${n}^2 = ${l1}^2 + ${l2}^2 = ${v1 * v1} + ${v2 * v2} = ${v * v}$, deci $${n} = ${v}$ cm.`

/** p. 60, ex. 6: the side from the diagonals, or a diagonal from the perimeter (Pythagoras, as in the book) */
export function diagonalsPerimeter(rng: Rng): Made {
  const [x, y, z] = triple(rng, ([a, b]) => a <= 40 && b <= 40 && a !== b)
  const p = rh(x, y)
  const half = `Diagonalele rombului sunt perpendiculare și se înjumătățesc: fie $\\{O\\} = AC \\cap BD$`
  if (rng() < 0.5) {
    return {
      text: `Calculați perimetrul rombului $ABCD$ cu diagonalele $AC = ${2 * x}$ cm și $BD = ${2 * y}$ cm.`,
      solution: lines(
        `${half}, $AO = ${x}$ cm, $BO = ${y}$ cm și $${ang('AOB')} = 90^\\circ$.`,
        pyth('AOB', 'O', 'AB', 'AO', 'BO', x, y, z),
        `$P_{ABCD} = 4 \\cdot ${z} = ${4 * z}$ cm.`,
      ),
      verify: () => close(4 * dist(p.A, p.B), 4 * z) && close(dist(p.A, p.C), 2 * x) && close(dist(p.B, p.D), 2 * y),
      fig: rhFig(p),
    }
  }
  const leg = `$BO^2 = AB^2 - AO^2 = ${z * z} - ${x * x} = ${y * y}$, deci $BO = ${y}$ cm`
  return {
    text: `Perimetrul rombului $ABCD$ este de $${4 * z}$ cm, iar diagonala $AC$ are $${2 * x}$ cm. Calculați lungimea diagonalei $BD$.`,
    solution: lines(
      `$AB = ${4 * z} : 4 = ${z}$ cm.`,
      `${half}, $AO = ${x}$ cm și $${ang('AOB')} = 90^\\circ$.`,
      `În triunghiul $AOB$, dreptunghic în $O$, din teorema lui Pitagora: ${leg}.`,
      `$BD = 2 \\cdot BO = ${2 * y}$ cm.`,
    ),
    verify: () => close(dist(p.B, p.D), 2 * y) && close(4 * dist(p.A, p.B), 4 * z),
    fig: rhFig(p),
  }
}

/** p. 60, ex. 7: the side and one diagonal; the perimeters of the two triangles (Pythagoras, as in the book) */
export function sideAndDiagonal(rng: Rng): Made {
  const [x, y, z] = triple(rng, ([a, b]) => a <= 40 && b <= 40 && a !== b)
  const v = pick(rng, ['AC', 'BD'] as const)
  const p = rh(x, y)
  // the diagonal given (half g) and the other (half o)
  const [g, o, t1, t2, other, go, oo] = v === 'AC' ? [x, y, 'ABC', 'BDC', 'BD', 'AO', 'BO'] : [y, x, 'ABD', 'ACD', 'AC', 'BO', 'AO']
  const per = (t: string) => dist(p[t[0]], p[t[1]]) + dist(p[t[1]], p[t[2]]) + dist(p[t[2]], p[t[0]])
  return {
    text: `În rombul $ABCD$ cu latura de $${z}$ cm, diagonala $${v}$ are $${2 * g}$ cm. Calculați perimetrele triunghiurilor $${t1}$ și $${t2}$.`,
    solution: lines(
      `$P_{\\triangle ${t1}} = ${z} + ${z} + ${2 * g} = ${2 * z + 2 * g}$ cm (laturile rombului sunt congruente).`,
      `Fie $\\{O\\} = AC \\cap BD$. Diagonalele sunt perpendiculare și se înjumătățesc: $${go} = ${g}$ cm și $${ang('AOB')} = 90^\\circ$.`,
      `În triunghiul $AOB$, dreptunghic în $O$, din teorema lui Pitagora: $${oo}^2 = AB^2 - ${go}^2 = ${z * z} - ${g * g} = ${o * o}$, deci $${oo} = ${o}$ cm și $${other} = ${2 * o}$ cm.`,
      `$P_{\\triangle ${t2}} = ${z} + ${z} + ${2 * o} = ${2 * z + 2 * o}$ cm.`,
    ),
    verify: () => close(per(t1), 2 * z + 2 * g) && close(per(t2), 2 * z + 2 * o) && close(dist(p[v[0]], p[v[1]]), 2 * g),
    fig: rhFig(p),
  }
}

/** p. 60, ex. 10 b and 11: the rhombus inside a rectangle from its sides (Pythagoras, as in the book) */
export function rectangleSides(rng: Rng): Made {
  const [a, b, d] = triple(rng, ([u, v]) => u <= 48 && v <= 48 && u !== v)
  const r = rect(a, b)
  const diag = pyth('ABC', 'B', 'AC', 'AB', 'BC', a, b, d)
  if (rng() < 0.5) {
    const p: Pts = { ...r, ...MIDS(r) }
    return {
      text: `În dreptunghiul $ABCD$ cu $AB = ${a}$ cm și $BC = ${b}$ cm, punctele $M$, $N$, $P$, $Q$ sunt mijloacele laturilor $AB$, $BC$, $CD$ și $DA$. Aflați perimetrul rombului $MNPQ$.`,
      solution: lines(
        diag,
        `$MN$ este linie mijlocie în triunghiul $ABC$: $MN = AC : 2 = ${fmt(d / 2)}$ cm. $MNPQ$ este romb, deci $P_{MNPQ} = 4 \\cdot ${fmt(d / 2)} = ${2 * d}$ cm.`,
      ),
      verify: () => isRhombus([p.M, p.N, p.P, p.Q]) && close(4 * dist(p.M, p.N), 2 * d),
      fig: draw(p, { s: 'A-B-C-D-A M-N-P-Q-M' }),
    }
  }
  const p: Pts = { ...r, O: mid(r.A, r.C) }
  p.P = [p.A[0] + p.B[0] - p.O[0], p.A[1] + p.B[1] - p.O[1]]
  return {
    text: `Prin vârfurile $A$ și $B$ ale dreptunghiului $ABCD$ cu $AB = ${a}$ cm și $BC = ${b}$ cm se duc paralele la $BD$, respectiv $AC$, care se intersectează în $P$. Aflați perimetrul rombului $APBO$, unde $\\{O\\} = AC \\cap BD$.`,
    solution: lines(
      diag,
      `Diagonalele dreptunghiului sunt congruente și se înjumătățesc: $OA = OB = ${d} : 2 = ${fmt(d / 2)}$ cm. $APBO$ este romb, deci $P_{APBO} = 4 \\cdot ${fmt(d / 2)} = ${2 * d}$ cm.`,
    ),
    verify: () => isRhombus([p.A, p.P, p.B, p.O]) && close(4 * dist(p.A, p.O), 2 * d),
    fig: draw(p, { s: 'A-B-C-D-A A-C B-D A-P-B', dot: 'O' }),
  }
}

/** p. 61, ex. 15: O is the centroid of AMN; the lengths on AC */
export function centroidAMN(rng: Rng): Made {
  const j = int(rng, 2, 12), ac = 4 * j
  let m = int(rng, 2, 24)
  while (m === 2 * j) m = int(rng, 2, 24)
  const bd = 2 * m
  const p: Pts = rh(2 * j, m)
  p.M = mid(p.B, p.C); p.N = mid(p.D, p.C); p.P = meet(p.A, p.C, p.M, p.N)
  return {
    text: `În rombul $ABCD$ cu $AC = ${ac}$ cm și $BD = ${bd}$ cm, $\\{O\\} = AC \\cap BD$, $M$ este mijlocul lui $BC$, $N$ mijlocul lui $DC$, iar $\\{P\\} = AC \\cap MN$. Calculați lungimile segmentelor $MN$, $AP$ și $OP$ și arătați că $O$ este centrul de greutate al triunghiului $AMN$.`,
    solution: lines(
      `$MN$ este linie mijlocie în triunghiul $BCD$: $MN \\parallel BD$ și $MN = BD : 2 = ${bd} : 2 = ${m}$ cm.`,
      `Diagonalele se înjumătățesc: $AO = OC = ${ac} : 2 = ${2 * j}$ cm. În triunghiul $BCO$, $MP \\parallel BO$ și $M$ este mijlocul lui $BC$, deci $P$ este mijlocul lui $OC$: $OP = ${2 * j} : 2 = ${j}$ cm și $AP = ${2 * j} + ${j} = ${3 * j}$ cm.`,
      `$CM = CN$ (jumătăți ale laturilor rombului) și $CP$ este bisectoarea unghiului $MCN$, deci în triunghiul isoscel $CMN$ ea este și mediană: $P$ este mijlocul lui $MN$, iar $AP$ este mediană în triunghiul $AMN$.`,
      `$AO = ${2 * j}$ cm $= \\frac{2}{3} \\cdot ${3 * j}$ cm $= \\frac{2}{3} \\cdot AP$, deci $O$ este centrul de greutate al triunghiului $AMN$.`,
    ),
    verify: () => close(dist(p.M, p.N), m) && close(dist(p.A, p.P), 3 * j) && close(dist(p.O, p.P), j) && close(dist(p.P, p.M), dist(p.P, p.N))
      && close(dist(p.A, p.O), (2 / 3) * dist(p.A, p.P)),
    fig: draw(p, { s: 'A-B-C-D-A A-C B-D A-M-N-A', dot: 'O' }),
  }
}

/** p. 61, ex. 21 (***): the midpoints of the sides of a rhombus make a rectangle */
export function midpointsRectangle(rng: Rng): Made {
  const [x, y, z] = triple(rng, ([a, b]) => a <= 40 && b <= 40 && a !== b)
  const p: Pts = rh(x, y)
  Object.assign(p, MIDS(p))
  return {
    text: `În rombul $ABCD$ cu $AB = ${z}$ cm, $AC = ${2 * x}$ cm și $BD = ${2 * y}$ cm, $M$, $N$, $P$, $Q$ sunt mijloacele laturilor $AB$, $BC$, $CD$, $DA$, iar $\\{O\\} = AC \\cap BD$. a) Aflați natura și perimetrul patrulaterului $MNPQ$. b) Calculați lungimea segmentului $MO$ și perimetrul triunghiului $MON$.`,
    solution: lines(
      `a) $MN$ și $PQ$ sunt linii mijlocii în triunghiurile $ABC$ și $ACD$: $MN \\parallel AC$, $PQ \\parallel AC$, $MN = PQ = ${2 * x} : 2 = ${x}$ cm. La fel, $NP \\parallel BD$, $QM \\parallel BD$, $NP = QM = ${2 * y} : 2 = ${y}$ cm.`,
      `$MNPQ$ este paralelogram, iar $AC \\perp BD$ dă $MN \\perp NP$: $MNPQ$ este dreptunghi. $P_{MNPQ} = 2 \\cdot (${x} + ${y}) = ${2 * (x + y)}$ cm.`,
      `b) Triunghiul $AOB$ este dreptunghic în $O$ (diagonalele rombului sunt perpendiculare), iar $OM$ este mediana corespunzătoare ipotenuzei: $MO = AB : 2 = ${fmt(z / 2)}$ cm. La fel, $ON = BC : 2 = ${fmt(z / 2)}$ cm.`,
      `$P_{\\triangle MON} = ${fmt(z / 2)} + ${fmt(z / 2)} + ${x} = ${x + z}$ cm.`,
    ),
    verify: () => close(dist(p.M, p.N), x) && close(dist(p.N, p.P), y) && close(angOf(p, 'MNP'), 90) && close(dist(p.M, p.O), z / 2)
      && close(dist(p.M, p.O) + dist(p.O, p.N) + dist(p.M, p.N), x + z) && close(dist(p.A, p.B), z),
    fig: draw(p, { s: 'A-B-C-D-A A-C B-D M-N-P-Q-M', dot: 'O' }),
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-rhombus', label: 'Rombul: laturi, unghiuri, diagonale', topic: 'Geometrie',
    forms: {
      1: [perimeterSide, anglesFromRelation, diagonalAngles],
      2: [sixtyDegrees, diagonalTriangles, rectangleRhombus, isoscelesRhombus, bisectorRhombus, exteriorBisector],
      3: [diagonalsPerimeter, sideAndDiagonal, rectangleSides, centroidAMN, midpointsRectangle],
    },
  },
]
