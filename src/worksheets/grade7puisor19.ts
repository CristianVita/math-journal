// Grade VII geometry after the workbook "cu puișorul", photographed by the user on 5 December 2026
// (`clasa7\Culegerea cu puisorul\Geometrie\5 Patrulaterul (p. 53-72)\5.4 Dreptunghiul (p. 58-59)`, answers p. 125):
// lesson 5.4, the rectangle and its properties. One new kind, `vii-rectangle`. Levels by the book's stars: ex. 1–4 (*)
// at level 1; ex. 6, 7, 9, 11, 12 (**) at level 2, with the perimeters of the triangles AOB and BOC read backwards
// (after ex. 3); ex. 8 and 13 (**, the longest, with Pythagoras as in the book's answers) and harder forms of ex. 7
// and 13 at level 3.
// Left out: ex. 5, 10, 14–22 (proofs: "arătați", "demonstrați"); the diagonals in ex. 2 and AB in ex. 3 b) (they
// need Pythagoras, not yet taught: ex. 3 gives AB, ex. 9 gives DM instead). Pythagoras stays only where the book's
// own exercise needs it (ex. 8, 13 at level 3), always with whole lengths. The 5.3 evaluation test on p. 58 is not
// part of this lesson. Ex. 1 and 2 have no figure (a bare rectangle, drawn to scale it would show the ratio of the
// sides); the others draw the rectangle with their points, from the numbers of the statement. Each form names its
// exercise.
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
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
const rect = (a: number, b: number): Pts => ({ A: [0, 0], B: [a, 0], C: [a, b], D: [0, b] })
/** a plane figure at most about 130 px high and 170 px wide */
function draw(p: Pts, more: Omit<Fig, 'w' | 'h' | 'p'> = {}): Fig {
  const xs = Object.values(p).map((q) => q[0]), ys = Object.values(p).map((q) => q[1])
  const aspect = (Math.max(...ys) - Math.min(...ys) || 1) / (Math.max(...xs) - Math.min(...xs) || 1)
  return plane(p, Math.round(clamp(20 + 125 / aspect, 48, 170)), more)
}
/** the rectangle with its diagonals and their common point O */
const withO = (a: number, b: number, more: Omit<Fig, 'w' | 'h' | 'p'> = {}) => {
  const p = rect(a, b)
  p.O = mid(p.A, p.C)
  return draw(p, { s: 'A-B-C-D-A A-C B-D', dot: 'O', ...more })
}

/** right triangles with whole sides, legs up to 60, both ways round */
const TRIPLES: [number, number, number][] = []
for (let x = 3; x <= 60; x++) {
  for (let y = 3; y <= 60; y++) {
    const z = Math.round(Math.hypot(x, y))
    if (z * z === x * x + y * y) TRIPLES.push([x, y, z])
  }
}
const triple = (rng: Rng, ok: (t: [number, number, number]) => boolean) => pick(rng, TRIPLES.filter(ok))

const DIAG = 'Diagonalele dreptunghiului sunt congruente și se înjumătățesc'

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 58, ex. 1: the perimeter, with BC a part of AB */
export function percentPerimeter(rng: Rng): Made {
  const v = pick(rng, ['pct', 'frac', 'div'] as const)
  let a: number, b: number, cond: string, step: string
  if (v === 'pct') {
    const p = pick(rng, [20, 25, 30, 40, 50, 60, 70, 75, 80, 90]), st = 100 / gcd(p, 100)
    a = st * int(rng, Math.ceil(4 / st), Math.floor(60 / st))
    b = (a * p) / 100
    cond = `$BC = ${p}\\%$ din $AB$`
    step = `$BC = ${p}\\%$ din $AB = \\frac{${p}}{100} \\cdot ${a} = ${b}$ cm.`
  } else if (v === 'frac') {
    const n = int(rng, 2, 7)
    let m = int(rng, 1, n - 1)
    while (gcd(m, n) !== 1) m = int(rng, 1, n - 1)
    a = n * int(rng, 1, Math.floor(48 / n))
    b = (a * m) / n
    cond = `$BC = \\frac{${m}}{${n}}$ din $AB$`
    step = `$BC = \\frac{${m}}{${n}} \\cdot ${a} = ${b}$ cm.`
  } else {
    const k = int(rng, 2, 6)
    b = int(rng, 2, Math.floor(60 / k))
    a = k * b
    cond = `$BC = AB : ${k}$`
    step = `$BC = ${a} : ${k} = ${b}$ cm.`
  }
  const P = 2 * (a + b)
  return {
    text: `Aflați perimetrul unui dreptunghi $ABCD$ care are $AB = ${a}$ cm și ${cond}.`,
    solution: lines(step, `$P_{ABCD} = 2 \\cdot (AB + BC) = 2 \\cdot (${a} + ${b}) = ${P}$ cm.`),
    verify: () => Number.isInteger(b) && b > 0 && b < a && close(P, 2 * a + 2 * b),
    noFig: true,
  }
}

interface Rel { L: number; W: number; P: number; cond: string; steps: string[]; ok: () => boolean }
const half = (P: number) => `$AB + BC = P_{ABCD} : 2 = ${P} : 2 = ${P / 2}$ cm.`
/** the ways ex. 2 gives a rectangle: AB = L, BC = W, AB > BC */
const RELS: Record<string, (rng: Rng) => Rel> = {
  given(rng) {
    const W = int(rng, 3, 30), Lg = W + int(rng, 1, 30), P = 2 * (Lg + W)
    return { L: Lg, W, P, cond: `$AB = ${Lg}$ cm`, steps: [half(P), `$BC = ${P / 2} - ${Lg} = ${W}$ cm.`], ok: () => Lg + W === P / 2 }
  },
  diff(rng) {
    const W = int(rng, 3, 30), k = int(rng, 1, 20), Lg = W + k, P = 2 * (Lg + W), s = P / 2
    return {
      L: Lg, W, P, cond: `$AB = BC + ${k}$ cm`,
      steps: [half(P), `$BC + ${k} + BC = ${s} \\Rightarrow 2 \\cdot BC = ${s - k} \\Rightarrow BC = ${W}$ cm, iar $AB = ${W} + ${k} = ${Lg}$ cm.`],
      ok: () => Lg - W === k,
    }
  },
  ratio(rng) {
    const k = int(rng, 2, 5), W = int(rng, 2, 15), Lg = k * W, P = 2 * (Lg + W), s = P / 2
    return {
      L: Lg, W, P, cond: `$AD = AB : ${k}$`,
      steps: [half(P), `$AB = ${k} \\cdot AD$, deci $${k} \\cdot AD + AD = ${s} \\Rightarrow ${k + 1} \\cdot AD = ${s} \\Rightarrow AD = ${W}$ cm, iar $AB = ${k} \\cdot ${W} = ${Lg}$ cm.`],
      ok: () => Lg / k === W,
    }
  },
  lin(rng) {
    const m = int(rng, 2, 3), W = int(rng, 3, 20), k = int(rng, 1, Math.min(9, (m - 1) * W - 1)), Lg = m * W - k, P = 2 * (Lg + W), s = P / 2
    return {
      L: Lg, W, P, cond: `$DC = ${m} \\cdot BC - ${k}$ cm`,
      steps: [`$DC + BC = P_{ABCD} : 2 = ${P} : 2 = ${s}$ cm.`, `$${m} \\cdot BC - ${k} + BC = ${s} \\Rightarrow ${m + 1} \\cdot BC = ${s + k} \\Rightarrow BC = ${W}$ cm, iar $DC = ${m} \\cdot ${W} - ${k} = ${Lg}$ cm.`],
      ok: () => m * W - k === Lg,
    }
  },
  pct(rng) {
    const p = pick(rng, [20, 25, 40, 50, 60, 75, 80]), st = 100 / gcd(p, 100)
    const Lg = st * int(rng, Math.ceil(Math.max(4, (200 / p)) / st), Math.floor(60 / st)), W = (Lg * p) / 100, P = 2 * (Lg + W), s = P / 2
    return {
      L: Lg, W, P, cond: `$BC = ${p}\\%$ din $AB$`,
      steps: [half(P), `$AB + ${fr(p, 100)} \\cdot AB = ${s} \\Rightarrow ${fr(100 + p, 100)} \\cdot AB = ${s} \\Rightarrow AB = ${Lg}$ cm, iar $BC = ${s} - ${Lg} = ${W}$ cm.`],
      ok: () => close(W, (p / 100) * Lg) && W >= 2,
    }
  },
  perPct(rng) {
    const p = pick(rng, [30, 35, 40, 45]), j = int(rng, 2, 10), P = 20 * j, Lg = (p * P) / 100, W = P / 2 - Lg
    return {
      L: Lg, W, P, cond: `$DC = ${p}\\%$ din perimetru`,
      steps: [`$DC = ${p}\\%$ din $${P} = \\frac{${p}}{100} \\cdot ${P} = ${Lg}$ cm.`, `$DC + BC = P_{ABCD} : 2 = ${P / 2}$ cm, deci $BC = ${P / 2} - ${Lg} = ${W}$ cm.`],
      ok: () => close(Lg, (p / 100) * P),
    }
  },
}

/** p. 58, ex. 2: the sides from the perimeter and a relation between them (the diagonals would need Pythagoras) */
export function sidesFromPerimeter(rng: Rng): Made {
  const keys = shuffle(rng, Object.keys(RELS)).slice(0, 2)
  const its = keys.map((k) => RELS[k](rng))
  return {
    text: `Să se afle lungimile laturilor dreptunghiului $ABCD$ în fiecare caz: ${its.map((r, i) => `${L[i]}) ${r.cond} și $P_{ABCD} = ${r.P}$ cm`).join('; ')}.`,
    solution: lines(
      'Laturile opuse ale dreptunghiului sunt congruente: $AB = CD$, $BC = AD$, deci $P_{ABCD} = 2 \\cdot (AB + BC)$.',
      ...its.map((r, i) => `${L[i]}) ${r.steps.join(' ')} Deci $AB = CD = ${r.L}$ cm și $BC = AD = ${r.W}$ cm.`),
    ),
    verify: () => its.every((r) => r.ok() && r.L > r.W && r.W > 0 && Number.isInteger(r.L) && Number.isInteger(r.W) && r.P === 2 * (r.L + r.W)),
    noFig: true,
  }
}

/** p. 58, ex. 3: the perimeters of the triangles cut by the diagonals (AB given: no Pythagoras) */
export function diagonalTriangles(rng: Rng): Made {
  const [x, y, z] = triple(rng, ([a, b]) => a <= 40 && b <= 40)
  const dn = pick(rng, ['AC', 'BD']), t1 = pick(rng, ['AOD', 'BOC']), t2 = pick(rng, ['AOB', 'COD'])
  const h = z / 2, P1 = y + z, P2 = x + z, P = 2 * (x + y)
  const s1 = t1 === 'AOD' ? 'AD' : 'BC', s2 = t2 === 'AOB' ? 'AB' : 'CD'
  const o1 = t1[0] + 'O', o2 = 'O' + t1[2], q1 = t2[0] + 'O', q2 = 'O' + t2[2]
  return {
    text: `În dreptunghiul $ABCD$ se cunosc $AB = ${x}$ cm, $BC = ${y}$ cm, $${dn} = ${z}$ cm și $\\{O\\} = AC \\cap BD$. Calculați: a) perimetrul triunghiului $${t1}$; b) perimetrul triunghiului $${t2}$; c) perimetrul dreptunghiului $ABCD$.`,
    solution: lines(
      `${DIAG}: $AC = BD = ${z}$ cm, deci $OA = OB = OC = OD = ${z} : 2 = ${fmt(h)}$ cm.`,
      `a) ${s1 === 'AD' ? '$AD = BC$ (laturi opuse), deci ' : ''}$P_{\\triangle ${t1}} = ${o1} + ${o2} + ${s1} = ${fmt(h)} + ${fmt(h)} + ${y} = ${P1}$ cm.`,
      `b) ${s2 === 'CD' ? '$CD = AB$ (laturi opuse), deci ' : ''}$P_{\\triangle ${t2}} = ${q1} + ${q2} + ${s2} = ${fmt(h)} + ${fmt(h)} + ${x} = ${P2}$ cm.`,
      `c) $P_{ABCD} = 2 \\cdot (AB + BC) = 2 \\cdot (${x} + ${y}) = ${P}$ cm.`,
    ),
    verify: () => {
      const p = rect(x, y), O = mid(p.A, p.C), d = (u: string) => dist(p[u[0]] ?? O, p[u[1]] ?? O)
      const per = (t: string) => d(t[0] + t[1]) + d(t[1] + t[2]) + d(t[2] + t[0])
      return close(per(t1), P1) && close(per(t2), P2) && close(dist(p.A, p.C), z)
    },
    fig: withO(x, y),
  }
}

/** p. 58, ex. 4: the angles at the centre and between the diagonals and the sides */
export function anglesAtO(rng: Rng): Made {
  let a = int(rng, 16, 74)
  while (a === 45) a = int(rng, 16, 74)
  const c = 180 - 2 * a
  // every angle of the figure: its value and why
  const all: { n: string; v: number; why: string }[] = [
    { n: 'AOB', v: c, why: `$${ang('AOB')} = 180^\\circ - 2 \\cdot ${deg(a)} = ${deg(c)}$` },
    { n: 'COD', v: c, why: `$${ang('COD')} = ${ang('AOB')} = ${deg(c)}$ (unghiuri opuse la vârf)` },
    { n: 'BOC', v: 2 * a, why: `$${ang('BOC')} = 180^\\circ - ${ang('AOB')} = 180^\\circ - ${deg(c)} = ${deg(2 * a)}$ (unghiuri adiacente suplementare)` },
    { n: 'AOD', v: 2 * a, why: `$${ang('AOD')} = 180^\\circ - ${ang('AOB')} = 180^\\circ - ${deg(c)} = ${deg(2 * a)}$ (unghiuri adiacente suplementare)` },
    { n: 'OBA', v: a, why: `$${ang('OBA')} = ${ang('OAB')} = ${deg(a)}$ (triunghiul $AOB$ este isoscel)` },
    { n: 'OCD', v: a, why: `$${ang('OCD')} = ${ang('OAB')} = ${deg(a)}$ (alterne interne, $AB \\parallel CD$)` },
    { n: 'ODC', v: a, why: `$${ang('ODC')} = ${ang('OCD')} = ${ang('OAB')} = ${deg(a)}$ (triunghiul $COD$ este isoscel, iar $${ang('OCD')}$ și $${ang('OAB')}$ sunt alterne interne)` },
    { n: 'DAO', v: 90 - a, why: `$${ang('DAO')} = 90^\\circ - ${ang('OAB')} = 90^\\circ - ${deg(a)} = ${deg(90 - a)}$` },
    { n: 'ODA', v: 90 - a, why: `$${ang('ODA')} = ${ang('DAO')} = 90^\\circ - ${deg(a)} = ${deg(90 - a)}$ (triunghiul $AOD$ este isoscel)` },
    { n: 'OBC', v: 90 - a, why: `$${ang('OBC')} = 90^\\circ - ${ang('OBA')} = 90^\\circ - ${deg(a)} = ${deg(90 - a)}$` },
    { n: 'OCB', v: 90 - a, why: `$${ang('OCB')} = ${ang('OBC')} = 90^\\circ - ${ang('OBA')} = 90^\\circ - ${deg(a)} = ${deg(90 - a)}$ (triunghiul $BOC$ este isoscel)` },
  ]
  const given = pick(rng, ['AOB', 'BOC', 'BAC', 'DAC'] as const)
  const gv = given === 'AOB' ? c : given === 'BOC' ? 2 * a : given === 'BAC' ? a : 90 - a
  const start = given === 'AOB'
    ? `În triunghiul $AOB$: $${ang('OAB')} = ${ang('OBA')} = \\frac{180^\\circ - ${deg(c)}}{2} = ${deg(a)}$.`
    : given === 'BOC'
      ? `$${ang('AOB')} = 180^\\circ - ${ang('BOC')} = ${deg(c)}$ (unghiuri adiacente suplementare), iar în triunghiul $AOB$: $${ang('OAB')} = ${ang('OBA')} = \\frac{180^\\circ - ${deg(c)}}{2} = ${deg(a)}$.`
      : given === 'BAC'
        ? `$${ang('OAB')} = ${ang('BAC')} = ${deg(a)}$.`
        : `$${ang('OAB')} = 90^\\circ - ${ang('DAC')} = 90^\\circ - ${deg(90 - a)} = ${deg(a)}$.`
  const skip = new Set(given === 'AOB' ? ['AOB'] : given === 'BOC' ? ['BOC'] : given === 'DAC' ? ['DAO'] : [])
  // one at the centre, one equal to ∡OAB, one its complement
  const groups = [all.slice(0, 4), all.slice(4, 7), all.slice(7)].map((g) => g.filter((x) => !skip.has(x.n)))
  const asked = groups.map((g) => pick(rng, g))
  // ∡AOB is worked out from ∡OAB; the others lean on what comes before them
  const need = new Set<string>()
  for (const x of asked) {
    if (['COD', 'BOC', 'AOD'].includes(x.n) && given !== 'AOB' && given !== 'BOC') need.add('AOB')
  }
  const extra = [...need].filter((n) => !asked.some((x) => x.n === n)).map((n) => all.find((x) => x.n === n)!)
  return {
    text: `Dacă $${ang(given)} = ${deg(gv)}$ în dreptunghiul $ABCD$, $\\{O\\} = AC \\cap BD$, aflați măsurile unghiurilor: ${asked.map((x, i) => `${L[i]}) $${ang(x.n)}$`).join('; ')}.`,
    solution: lines(
      `${DIAG}, deci $OA = OB = OC = OD$: triunghiurile $AOB$, $BOC$, $COD$ și $DOA$ sunt isoscele. Unghiurile dreptunghiului sunt drepte.`,
      start,
      ...extra.map((x) => `${x.why}.`),
      ...asked.map((x, i) => `${L[i]}) ${x.why}.`),
    ),
    verify: () => {
      const p = rect(1, Math.tan((a * Math.PI) / 180)), O = mid(p.A, p.C)
      const P = (n: string) => (n === 'O' ? O : p[n])
      const at = (n: string) => {
        const [u, w, v] = [P(n[0]), P(n[1]), P(n[2])]
        const t = Math.atan2(u[1] - w[1], u[0] - w[0]) - Math.atan2(v[1] - w[1], v[0] - w[0])
        const d = Math.abs((t * 180) / Math.PI) % 360
        return d > 180 ? 360 - d : d
      }
      return close(at(given), gv) && asked.every((x) => close(at(x.n), x.v))
    },
    fig: withO(5, 5 * Math.tan((a * Math.PI) / 180), { ang: [given] }),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 59, ex. 7: the bisectors of the angles A and D meet on BC */
export function bisectorsMeet(rng: Rng): Made {
  const a = int(rng, 2, 25), v = pick(rng, ['AB', 'BC', 'P'] as const)
  const data = v === 'AB' ? `$AB = ${a}$ cm` : v === 'BC' ? `$BC = ${2 * a}$ cm` : `perimetrul lui $ABCD$ este de ${6 * a} cm`
  const ask = v === 'P' ? `lungimile laturilor lui $ABCD$` : `perimetrul lui $ABCD$`
  const first = v === 'AB' ? '' : v === 'BC'
    ? `$BC = BE + EC = AB + CD = 2 \\cdot AB$, deci $AB = ${2 * a} : 2 = ${a}$ cm.`
    : `$BC = BE + EC = AB + CD = 2 \\cdot AB$, deci $P_{ABCD} = 2 \\cdot (AB + 2 \\cdot AB) = 6 \\cdot AB$ și $AB = ${6 * a} : 6 = ${a}$ cm.`
  return {
    text: `În dreptunghiul $ABCD$, bisectoarea $AE$ a unghiului $BAD$ și bisectoarea $DE$ a unghiului $ADC$ se intersectează în punctul $E \\in BC$. Dacă ${data}, calculați ${ask} și măsura unghiului $AED$.`,
    solution: lines(
      `$${ang('BAE')} = 90^\\circ : 2 = 45^\\circ$, iar triunghiul $ABE$ este dreptunghic în $B$, deci $${ang('BEA')} = 45^\\circ$: triunghiul $ABE$ este isoscel și $BE = AB$.`,
      `La fel, $${ang('CDE')} = 45^\\circ$, triunghiul $DCE$ este dreptunghic isoscel și $CE = CD = AB$.`,
      first,
      v === 'P'
        ? `$AB = CD = ${a}$ cm și $BC = AD = 2 \\cdot ${a} = ${2 * a}$ cm.`
        : `$BC = 2 \\cdot AB = ${2 * a}$ cm și $P_{ABCD} = 2 \\cdot (${a} + ${2 * a}) = ${6 * a}$ cm.`,
      `$${ang('AED')} = 180^\\circ - ${ang('BEA')} - ${ang('CED')} = 180^\\circ - 45^\\circ - 45^\\circ = 90^\\circ$.`,
    ),
    verify: () => {
      const p = rect(a, 2 * a), E: Pt = [a, a]
      // E is on both bisectors: 45° from AB and from DC
      return close(E[1] - p.A[1], E[0] - p.A[0]) && close(p.D[1] - E[1], E[0] - p.D[0]) && close(2 * (a + 2 * a), 6 * a)
    },
    fig: draw({ ...rect(a, 2 * a), E: [a, a] }, { s: 'A-B-C-D-A A-E-D' }),
  }
}

/** after p. 59, ex. 7: the bisector of the angle A cuts BC in two */
export function bisectorToSide(rng: Rng): Made {
  const a = int(rng, 2, 20), k = int(rng, 1, 20), b = a + k, v = pick(rng, ['BC', 'EC'] as const)
  const common = `$${ang('BAE')} = 90^\\circ : 2 = 45^\\circ$, iar triunghiul $ABE$ este dreptunghic în $B$, deci $${ang('BEA')} = 45^\\circ$: triunghiul $ABE$ este isoscel și $BE = AB = ${a}$ cm.`
  const angle = `$${ang('AEC')} = 180^\\circ - ${ang('BEA')} = 180^\\circ - 45^\\circ = 135^\\circ$ (unghiuri adiacente suplementare).`
  return v === 'BC'
    ? {
        text: `În dreptunghiul $ABCD$ cu $AB = ${a}$ cm și $BC = ${b}$ cm, bisectoarea unghiului $BAD$ intersectează latura $BC$ în punctul $E$. Calculați lungimile segmentelor $BE$ și $EC$ și măsura unghiului $AEC$.`,
        solution: lines(common, `$EC = BC - BE = ${b} - ${a} = ${k}$ cm.`, angle),
        verify: () => close(b - a, k) && k > 0,
        fig: draw({ ...rect(a, b), E: [a, a] }, { s: 'A-B-C-D-A A-E' }),
      }
    : {
        text: `În dreptunghiul $ABCD$, bisectoarea unghiului $BAD$ intersectează latura $BC$ în punctul $E$. Dacă $AB = ${a}$ cm și $EC = ${k}$ cm, calculați perimetrul dreptunghiului $ABCD$ și măsura unghiului $AEC$.`,
        solution: lines(common, `$BC = BE + EC = ${a} + ${k} = ${b}$ cm, deci $P_{ABCD} = 2 \\cdot (${a} + ${b}) = ${2 * (a + b)}$ cm.`, angle),
        verify: () => close(2 * (a + b), 4 * a + 2 * k),
        fig: draw({ ...rect(a, b), E: [a, a] }, { s: 'A-B-C-D-A A-E' }),
      }
}

/** p. 59, ex. 6: the rectangle AFDE in a right triangle (BC given: no Pythagoras) */
export function rightTriangleMid(rng: Rng): Made {
  const [c, b, h] = triple(rng, ([x, y]) => x % 2 === 0 && y % 2 === 0 && x <= 48 && y <= 48)
  const p: Pts = { A: [0, 0], B: [0, c], C: [b, 0] }
  p.D = mid(p.B, p.C); p.E = mid(p.A, p.B); p.F = mid(p.A, p.C)
  const P1 = b + c + h, P2 = b + c
  return {
    text: `În triunghiul $ABC$ se cunosc: $${ang('BAC')} = 90^\\circ$, $AB = ${c}$ cm, $AC = ${b}$ cm și $BC = ${h}$ cm. Prin mijlocul $D$ al lui $BC$ se duc $DE \\parallel AC$ și $DF \\parallel AB$, $E \\in AB$, $F \\in AC$. Calculați: a) perimetrul triunghiului $ABC$; b) perimetrul patrulaterului $AFDE$; c) lungimea segmentului $AD$.`,
    solution: lines(
      `a) $P_{\\triangle ABC} = AB + AC + BC = ${c} + ${b} + ${h} = ${P1}$ cm.`,
      `b) $D$ este mijlocul lui $BC$ și $DE \\parallel AC$, deci $DE$ este linie mijlocie în triunghiul $ABC$: $E$ este mijlocul lui $AB$ și $DE = AC : 2 = ${b / 2}$ cm. La fel, $F$ este mijlocul lui $AC$ și $DF = AB : 2 = ${c / 2}$ cm.`,
      `$DE \\parallel AF$ și $DF \\parallel AE$, deci $AFDE$ este paralelogram; are $${ang('FAE')} = 90^\\circ$, deci este dreptunghi. $P_{AFDE} = 2 \\cdot (DE + DF) = 2 \\cdot (${b / 2} + ${c / 2}) = ${P2}$ cm.`,
      `c) Diagonalele dreptunghiului $AFDE$ sunt congruente: $AD = EF$. $EF$ este linie mijlocie în triunghiul $ABC$, deci $AD = EF = BC : 2 = ${fmt(h / 2)}$ cm.`,
    ),
    verify: () => close(dist(p.A, p.D), h / 2) && close(dist(p.B, p.C), h) && close(2 * (dist(p.D, p.E) + dist(p.D, p.F)), P2),
    fig: draw(p, { s: 'A-B-C-A E-D-F', d: 'A-D', ra: ['BAC'] }),
  }
}

/** p. 59, ex. 11: ∡ABD = 30° makes the triangles BOC and AOD equilateral */
export function angle30(rng: Rng): Made {
  const a = int(rng, 2, 30), v = pick(rng, ['ABD', 'ADB'] as const), t = pick(rng, ['OBC', 'AOD'])
  const given = v === 'ABD' ? `$${ang('ABD')} = 30^\\circ$` : `$${ang('ADB')} = 60^\\circ$`
  const p = rect(a * Math.sqrt(3), a)
  return {
    text: `În dreptunghiul $ABCD$ se știu ${given} și $AD = ${a}$ cm. Calculați lungimea diagonalei $BD$ și $P_{\\triangle ${t}}$, unde $\\{O\\} = AC \\cap BD$.`,
    solution: lines(
      v === 'ADB' ? `În triunghiul $ABD$, dreptunghic în $A$: $${ang('ABD')} = 90^\\circ - 60^\\circ = 30^\\circ$.` : '',
      `Cateta opusă unghiului de $30^\\circ$ este jumătate din ipotenuză: $AD = BD : 2$, deci $BD = 2 \\cdot ${a} = ${2 * a}$ cm.`,
      `${DIAG}: $OA = OB = OC = OD = ${2 * a} : 2 = ${a}$ cm.`,
      t === 'OBC'
        ? `$${ang('OBC')} = 90^\\circ - ${ang('ABD')} = 60^\\circ$, iar triunghiul $OBC$ este isoscel ($OB = OC$) cu un unghi de $60^\\circ$, deci echilateral: $BC = OB = ${a}$ cm. $P_{\\triangle OBC} = 3 \\cdot ${a} = ${3 * a}$ cm.`
        : `$${ang('ODA')} = ${ang('ADB')} = 90^\\circ - ${ang('ABD')} = 60^\\circ$, iar triunghiul $AOD$ este isoscel ($OA = OD$) cu un unghi de $60^\\circ$, deci echilateral: $AD = OA = OD = ${a}$ cm. $P_{\\triangle AOD} = 3 \\cdot ${a} = ${3 * a}$ cm.`,
    ),
    verify: () => {
      const O = mid(p.A, p.C), tri = t === 'OBC' ? [O, p.B, p.C] : [p.A, O, p.D]
      return close(dist(p.B, p.D), 2 * a) && close(dist(tri[0], tri[1]) + dist(tri[1], tri[2]) + dist(tri[2], tri[0]), 3 * a)
    },
    fig: withO(a * Math.sqrt(3), a, { ang: [v] }),
  }
}

/** p. 59, ex. 12: a diagonal twice a side */
export function halfDiagonal(rng: Rng): Made {
  const a = int(rng, 2, 30), v = pick(rng, ['AC', 'BD'] as const)
  // AC with BC (the angles at A and C), or BD with AD (the angles at B and D)
  const [d, s, x, y, t, far] = v === 'AC' ? ['AC', 'BC', 'BAC', 'BCA', 'BOC', 'DOC'] : ['BD', 'AD', 'ABD', 'ADB', 'AOD', 'AOB']
  const right = v === 'AC' ? 'B' : 'A'
  return {
    text: `În dreptunghiul $ABCD$ se cunosc $${d} = ${2 * a}$ cm, $${s} = ${a}$ cm și $\\{O\\} = AC \\cap BD$. Calculați: a) $${ang(x)}$; b) $${ang(y)}$; c) perimetrul $\\triangle ${t}$; d) $${ang(far)}$.`,
    solution: lines(
      `a) Triunghiul $${x[0]}${x[1]}${x[2]}$ este dreptunghic în $${right}$, iar cateta $${s}$ este jumătate din ipotenuza $${d}$, deci $${ang(x)} = 30^\\circ$.`,
      `b) $${ang(y)} = 90^\\circ - 30^\\circ = 60^\\circ$.`,
      `c) ${DIAG}: $O${t[0]} = O${t[2]} = ${2 * a} : 2 = ${a}$ cm. Triunghiul $${t}$ este isoscel, cu $${ang(v === 'AC' ? 'OCB' : 'ODA')} = ${ang(y)} = 60^\\circ$, deci echilateral, și $P_{\\triangle ${t}} = 3 \\cdot ${a} = ${3 * a}$ cm.`,
      `d) $${ang(t)} = 60^\\circ$, deci $${ang(far)} = 180^\\circ - 60^\\circ = 120^\\circ$ (unghiuri adiacente suplementare).`,
    ),
    verify: () => {
      const p = rect(a * Math.sqrt(3), a)
      return close(dist(p.A, p.C), 2 * a) && close(dist(p.B, p.C), a) && close(Math.atan2(p.C[1], p.C[0]) * 180 / Math.PI, 30)
    },
    fig: withO(a * Math.sqrt(3), a),
  }
}

/** p. 59, ex. 9: MBND is a parallelogram (DM given: no Pythagoras) */
export function parallelogramInside(rng: Rng): Made {
  const [h, am, r] = triple(rng, ([x, y]) => x <= 30 && y <= 30)
  let m = int(rng, 2, 20)
  while (m === r) m = int(rng, 2, 20)
  const Lg = am + m, P = 2 * (m + r)
  const p: Pts = { ...rect(Lg, h), M: [am, 0], N: [m, h] }
  return {
    text: `În dreptunghiul $ABCD$ cu $AD = ${h}$ cm și $DC = ${Lg}$ cm fie punctele $M \\in AB$ și $N \\in DC$ astfel încât $MB = ND = ${m}$ cm. Știind că $DM = ${r}$ cm, aflați natura și perimetrul patrulaterului $MBND$.`,
    solution: lines(
      `$MB \\parallel ND$ (pentru că $AB \\parallel DC$) și $MB = ND = ${m}$ cm: două laturi opuse sunt paralele și congruente, deci $MBND$ este paralelogram.`,
      `Laturile opuse ale paralelogramului sunt congruente: $BN = DM = ${r}$ cm.`,
      `$P_{MBND} = 2 \\cdot (MB + DM) = 2 \\cdot (${m} + ${r}) = ${P}$ cm.`,
    ),
    verify: () => close(dist(p.D, p.M), r) && close(dist(p.B, p.N), r) && close(dist(p.M, p.B), m) && close(dist(p.N, p.D), m),
    fig: draw(p, { s: 'A-B-C-D-A D-M B-N' }),
  }
}

/** after p. 58, ex. 3, backwards: the sides from the perimeters of two triangles */
export function trianglePerimeters(rng: Rng): Made {
  const [x, y, z] = triple(rng, ([a, b]) => a <= 40 && b <= 40)
  const t1 = pick(rng, ['AOB', 'COD']), t2 = pick(rng, ['BOC', 'AOD']), dn = pick(rng, ['AC', 'BD'])
  const P1 = x + z, P2 = y + z
  const s1 = t1 === 'AOB' ? 'AB' : 'CD', s2 = t2 === 'BOC' ? 'BC' : 'AD'
  const sum = (t: string) => `O${t[0]} + O${t[2]}`
  return {
    text: `În dreptunghiul $ABCD$, $\\{O\\} = AC \\cap BD$ și $${dn} = ${z}$ cm. Perimetrul triunghiului $${t1}$ este de ${P1} cm, iar perimetrul triunghiului $${t2}$ este de ${P2} cm. Aflați lungimile laturilor și perimetrul dreptunghiului $ABCD$.`,
    solution: lines(
      `${DIAG}: $AC = BD = ${z}$ cm și $OA = OB = OC = OD = ${fmt(z / 2)}$ cm, deci $${sum(t1)} = ${z}$ cm și $${sum(t2)} = ${z}$ cm.`,
      `$${s1} = P_{\\triangle ${t1}} - (${sum(t1)}) = ${P1} - ${z} = ${x}$ cm și $${s2} = P_{\\triangle ${t2}} - (${sum(t2)}) = ${P2} - ${z} = ${y}$ cm.`,
      `Laturile opuse sunt congruente: $AB = CD = ${x}$ cm, $BC = AD = ${y}$ cm, iar $P_{ABCD} = 2 \\cdot (${x} + ${y}) = ${2 * (x + y)}$ cm.`,
    ),
    verify: () => {
      const p = rect(x, y), O = mid(p.A, p.C)
      const per = (t: string) => { const q = [...t].map((n) => (n === 'O' ? O : p[n])); return dist(q[0], q[1]) + dist(q[1], q[2]) + dist(q[2], q[0]) }
      return close(per(t1), P1) && close(per(t2), P2) && close(dist(p.B, p.D), z)
    },
    fig: withO(x, y),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 59, ex. 8: a point on a side and the triangle it makes (Pythagoras, as in the book) */
export function pointOnSide(rng: Rng): Made {
  const [w, x1, h1] = triple(rng, ([a, b]) => a <= 40 && b <= 40)
  const [, x2, h2] = triple(rng, ([a, b]) => a === w && b <= 40)
  const long = x1 + x2, P = h1 + h2 + long
  const pyth = (tri: string, r: string, l1: string, l2: string, v1: number, v2: number, n: string, v: number) =>
    `În triunghiul $${tri}$, dreptunghic în $${r}$, din teorema lui Pitagora: $${n}^2 = ${l1}^2 + ${l2}^2 = ${v1 * v1} + ${v2 * v2} = ${v * v}$, deci $${n} = ${v}$ cm.`
  if (rng() < 0.5) {
    const p: Pts = { ...rect(w, long), E: [w, x1] }
    return {
      text: `Dreptunghiul $ABCD$ are laturile $AD = ${long}$ cm și $AB = ${w}$ cm. Pe latura $BC$ se ia un punct $E$ astfel încât $BE = ${x1}$ cm. Calculați perimetrul $\\triangle AED$.`,
      solution: lines(
        `$BC = AD = ${long}$ cm și $CD = AB = ${w}$ cm (laturi opuse), iar $EC = BC - BE = ${long} - ${x1} = ${x2}$ cm.`,
        pyth('ABE', 'B', 'AB', 'BE', w, x1, 'AE', h1),
        pyth('DCE', 'C', 'DC', 'CE', w, x2, 'DE', h2),
        `$P_{\\triangle AED} = AE + ED + AD = ${h1} + ${h2} + ${long} = ${P}$ cm.`,
      ),
      verify: () => close(dist(p.A, p.E) + dist(p.E, p.D) + dist(p.A, p.D), P),
      fig: draw(p, { s: 'A-B-C-D-A A-E-D' }),
    }
  }
  const p: Pts = { ...rect(long, w), F: [x1, w] }
  return {
    text: `Dreptunghiul $ABCD$ are laturile $AB = ${long}$ cm și $BC = ${w}$ cm. Pe latura $CD$ se ia un punct $F$ astfel încât $DF = ${x1}$ cm. Calculați perimetrul $\\triangle AFB$.`,
    solution: lines(
      `$CD = AB = ${long}$ cm și $AD = BC = ${w}$ cm (laturi opuse), iar $FC = CD - DF = ${long} - ${x1} = ${x2}$ cm.`,
      pyth('ADF', 'D', 'AD', 'DF', w, x1, 'AF', h1),
      pyth('BCF', 'C', 'BC', 'CF', w, x2, 'BF', h2),
      `$P_{\\triangle AFB} = AF + FB + AB = ${h1} + ${h2} + ${long} = ${P}$ cm.`,
    ),
    verify: () => close(dist(p.A, p.F) + dist(p.F, p.B) + dist(p.A, p.B), P),
    fig: draw(p, { s: 'A-B-C-D-A A-F-B' }),
  }
}

const CENTROID = (d: string) => lines(
  `Fie $\\{O\\} = AC \\cap BD$. Diagonalele se înjumătățesc, deci $O$ este mijlocul lui $AC$ și $DO$ este mediană în triunghiul $ADC$. $E$ este mijlocul lui $AD$, deci $CE$ este tot mediană în triunghiul $ADC$.`,
  `$F = CE \\cap DO$ este centrul de greutate al triunghiului $ADC$, deci $${d}$.`,
)
const centroidFig = (cd: number, bc: number) => {
  const p = rect(cd, bc)
  p.E = mid(p.A, p.D)
  p.F = meet(p.E, p.C, p.B, p.D)
  p.O = mid(p.A, p.C)
  return { p, fig: draw(p, { s: 'A-B-C-D-A E-C B-D', d: 'A-O', dot: 'O' }) }
}

/** p. 59, ex. 13: the centroid of ADC on BD (Pythagoras, as in the book) */
export function centroidPyth(rng: Rng): Made {
  const [u, v, w] = triple(rng, ([a, b, c]) => c % 3 === 0 && a <= 30 && b <= 45)
  const { p, fig } = centroidFig(v, 2 * u)
  return {
    text: `Fie $E$ mijlocul lui $AD$ în dreptunghiul $ABCD$ și $\\{F\\} = EC \\cap BD$. Aflați lungimile segmentelor $EF$ și $FC$ dacă $CD = ${v}$ cm și $BC = ${2 * u}$ cm.`,
    solution: lines(
      CENTROID('EF = \\frac{1}{3} \\cdot EC$ și $FC = \\frac{2}{3} \\cdot EC'),
      `$AD = BC = ${2 * u}$ cm, deci $DE = ${2 * u} : 2 = ${u}$ cm. În triunghiul $CDE$, dreptunghic în $D$, din teorema lui Pitagora: $EC^2 = DE^2 + DC^2 = ${u * u} + ${v * v} = ${w * w}$, deci $EC = ${w}$ cm.`,
      `$EF = ${w} : 3 = ${w / 3}$ cm și $FC = 2 \\cdot ${w / 3} = ${(2 * w) / 3}$ cm.`,
    ),
    verify: () => close(dist(p.E, p.F), w / 3) && close(dist(p.F, p.C), (2 * w) / 3),
    fig,
  }
}

/** after p. 59, ex. 13: the same centroid, from a diagonal (no Pythagoras) */
export function centroidDiag(rng: Rng): Made {
  const j = int(rng, 2, 12), d = 6 * j, e = int(rng, j + 1, 2 * j - 1), ec = 3 * e
  // the rectangle with AC = d and EC = 3e: BC² = 4(d² − EC²)/3, CD² = (4 EC² − d²)/3
  const bc = Math.sqrt((4 * (d * d - ec * ec)) / 3), cd = Math.sqrt((4 * ec * ec - d * d) / 3)
  const { p, fig } = centroidFig(cd, bc)
  return {
    text: `În dreptunghiul $ABCD$, $E$ este mijlocul laturii $AD$, iar $\\{F\\} = EC \\cap BD$. Dacă $AC = ${d}$ cm și $EF = ${e}$ cm, aflați lungimile segmentelor $DF$, $FB$ și $EC$.`,
    solution: lines(
      CENTROID('DF = \\frac{2}{3} \\cdot DO$ și $EF = \\frac{1}{3} \\cdot EC'),
      `Diagonalele sunt congruente: $BD = AC = ${d}$ cm, deci $DO = ${d} : 2 = ${d / 2}$ cm și $DF = \\frac{2}{3} \\cdot ${d / 2} = ${d / 3}$ cm.`,
      `$FB = BD - DF = ${d} - ${d / 3} = ${(2 * d) / 3}$ cm.`,
      `$EC = 3 \\cdot EF = 3 \\cdot ${e} = ${ec}$ cm.`,
    ),
    verify: () => close(dist(p.D, p.F), d / 3) && close(dist(p.F, p.B), (2 * d) / 3) && close(dist(p.E, p.C), ec) && close(dist(p.E, p.F), e) && close(dist(p.A, p.C), d),
    fig,
  }
}

/** after p. 59, ex. 7: the bisectors of A and B cut DC; the perimeter, or a length from it */
export function bisectorPerimeter(rng: Rng): Made {
  const a = int(rng, 2, 20), k = int(rng, 1, 20), dc = 2 * a + k, P = 2 * (dc + a), v = pick(rng, ['AE', 'PE', 'PA'] as const)
  const data = v === 'AE' ? `$AD = ${a}$ cm și $EF = ${k}$ cm` : v === 'PE' ? `$P_{ABCD} = ${P}$ cm și $EF = ${k}$ cm` : `$P_{ABCD} = ${P}$ cm și $AD = ${a}$ cm`
  const ask = v === 'AE' ? 'perimetrul dreptunghiului' : v === 'PE' ? 'lungimile laturilor dreptunghiului' : 'lungimea segmentului $EF$'
  const end = v === 'AE'
    ? `$DC = ${a} + ${k} + ${a} = ${dc}$ cm, iar $P_{ABCD} = 2 \\cdot (DC + AD) = 2 \\cdot (${dc} + ${a}) = ${P}$ cm.`
    : v === 'PE'
      ? `$P_{ABCD} = 2 \\cdot (DC + AD) = 2 \\cdot (3 \\cdot AD + ${k}) = 6 \\cdot AD + ${2 * k}$, deci $6 \\cdot AD = ${P} - ${2 * k} = ${6 * a}$ și $AD = BC = ${a}$ cm, $AB = DC = 2 \\cdot ${a} + ${k} = ${dc}$ cm.`
      : `$DC = P_{ABCD} : 2 - AD = ${P / 2} - ${a} = ${dc}$ cm, deci $EF = DC - DE - FC = ${dc} - ${a} - ${a} = ${k}$ cm.`
  const p: Pts = { ...rect(dc, a), E: [a, a], F: [a + k, a] }
  return {
    text: `În dreptunghiul $ABCD$, bisectoarele unghiurilor $DAB$ și $ABC$ intersectează latura $CD$ în punctele $E$, respectiv $F$, iar punctele $D$, $E$, $F$, $C$ sunt în această ordine. Dacă ${data}, calculați ${ask}.`,
    solution: lines(
      `$${ang('DAE')} = 90^\\circ : 2 = 45^\\circ$, iar triunghiul $ADE$ este dreptunghic în $D$, deci $${ang('DEA')} = 45^\\circ$: triunghiul $ADE$ este isoscel și $DE = AD$. La fel, triunghiul $BCF$ este dreptunghic isoscel și $CF = BC = AD$.`,
      `$DC = DE + EF + FC = 2 \\cdot AD + EF$.`,
      end,
    ),
    verify: () => close(dist(p.D, p.E), a) && close(dist(p.C, p.F), a) && close(dist(p.E, p.F), k) && close(2 * (dist(p.A, p.B) + dist(p.A, p.D)), P),
    fig: draw(p, { s: 'A-B-C-D-A A-E B-F' }),
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-rectangle', label: 'Dreptunghiul: laturi, diagonale, unghiuri', topic: 'Geometrie',
    forms: {
      1: [percentPerimeter, sidesFromPerimeter, diagonalTriangles, anglesAtO],
      2: [bisectorsMeet, bisectorToSide, rightTriangleMid, angle30, halfDiagonal, parallelogramInside, trianglePerimeters],
      3: [pointOnSide, centroidPyth, centroidDiag, bisectorPerimeter],
    },
  },
]
