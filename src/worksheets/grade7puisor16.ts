// Grade VII geometry after the workbook "cu puișorul", photographed by the user on 5 December 2026
// (`clasa7\Culegerea cu puisorul\Geometrie\5 Patrulaterul (p. 53-72)\5.1 …`, answers p. 124): lesson 5.1, the convex
// quadrilateral and the sum of its angles (pp. 53–54, ex. 1–10). One new kind, `vii-convex-quad`. Every exercise of
// the lesson has one star, so the levels go by difficulty: angles from proportions and relations (level 1, ex. 1 a–c);
// inverse proportions, means, two parallel sides, a triangle with a parallel and a perpendicular, the diagonals as
// perpendicular bisectors, convex or not with minutes (level 2, ex. 1 d–f, 2, 6, 8, 10); a quadrilateral glued from
// two isosceles triangles, the 30° leg, an equilateral triangle inside, a parallel with a mean, concave or not
// (level 3, ex. 3, 4, 5, 7, 9). The numbers vary, and so does the given that leads to the same angle (an isosceles
// triangle with the apex or a base angle given, a right triangle…).
// Left out: the periodic decimal of ex. 1 f) (0,(3); the inverse proportions here use whole or finite decimal numbers);
// nothing else (the lesson has no proofs or constructions; ex. 10 "Arătați…" is a computation and is kept, asking which
// sides are parallel). The figure: drawn by the form (`fig`, from coordinates that give exactly the computed angles)
// where the statement describes a configuration (ex. 2–7); none for the angle arithmetic (a generic quadrilateral says
// nothing), and none for ex. 8–9 (convex or concave is the question). `figureFor` would draw only triangle ABC for
// ex. 2, so every form sets `fig` or `noFig`. Each form names its exercise.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { gcd, int, pick, shuffle, type Rng } from './tex'
import { plane, type Pt } from '../models/figure'

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const dg = (n: number) => `${n}^\\circ`
/** an angle given in minutes: 3450 → 57° 30′ */
const dm = (m: number) => (m % 60 ? `${Math.floor(m / 60)}^\\circ ${m % 60}'` : dg(m / 60))
const an = (s: string) => `\\sphericalangle ${s}`
const kt = (c: number) => (c === 1 ? 'k' : `${c}k`)
const and = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} și ${xs[xs.length - 1]}`)
const dec = (v: number) => String(Math.round(v * 1000) / 1000).replace('.', '{,}')
const SUM = 'Suma măsurilor unghiurilor unui patrulater convex este $360^\\circ$.'
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6
const rad = (d: number) => (d * Math.PI) / 180
/** the four vertices, ABCD most of the time */
const quadName = (rng: Rng) => pick(rng, ['ABCD', 'ABCD', 'ABCD', 'MNPQ', 'EFGH']).split('')
/** "$∢A = 69°$, $∢B = 69°$, …" */
const answer = (n: string[], v: number[]) => `${v.map((x, i) => `$${an(n[i])} = ${dg(x)}$`).join(', ')}.`
const fourOk = (v: number[]) => near(v.reduce((s, x) => s + x, 0), 360) && v.every((x) => x > 0 && x < 180)
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b

/** the angle at v between the rays va and vb, in degrees */
function angleAt(v: Pt, a: Pt, b: Pt): number {
  const u = [a[0] - v[0], a[1] - v[1]], w = [b[0] - v[0], b[1] - v[1]]
  return (Math.atan2(Math.abs(u[0] * w[1] - u[1] * w[0]), u[0] * w[0] + u[1] * w[1]) * 180) / Math.PI
}
/** the interior angles of the convex polygon p0 p1 p2 p3 (in this order) */
const anglesOf = (q: Pt[]) => q.map((v, i) => angleAt(v, q[(i + 3) % 4], q[(i + 1) % 4]))
/** the polygon is convex: the turns all have the same sign */
function convex(q: Pt[]): boolean {
  const t = q.map((v, i) => {
    const a = q[(i + 1) % 4], b = q[(i + 2) % 4]
    return (a[0] - v[0]) * (b[1] - a[1]) - (a[1] - v[1]) * (b[0] - a[0])
  })
  return t.every((x) => x > 0) || t.every((x) => x < 0)
}

/** four whole ratios whose sum divides 360, each angle under 180°, not all equal */
function ratios(rng: Rng, ok: (r: number[]) => boolean = () => true): number[] {
  for (;;) {
    const r = [int(rng, 1, 9), int(rng, 1, 9), int(rng, 1, 9), int(rng, 1, 9)]
    const s = r[0] + r[1] + r[2] + r[3]
    if (360 % s === 0 && Math.max(...r) * 2 < s && new Set(r).size > 1 && ok(r)) return r
  }
}
/** the step "a k + b k + … = 360° ⇒ s k = 360° ⇒ k = …" and the angles */
function byK(n: string[], r: number[]): { step: string; v: number[] } {
  const s = r.reduce((x, y) => x + y, 0), k = 360 / s
  return {
    step: `$${r.map(kt).join(' + ')} = 360^\\circ \\Rightarrow ${kt(s)} = 360^\\circ \\Rightarrow k = ${dg(k)}$, deci ${answer(n, r.map((x) => x * k))}`,
    v: r.map((x) => x * k),
  }
}

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 53, ex. 1 b): the angles directly proportional with four numbers */
export function anglesProportional(rng: Rng): Made {
  const n = quadName(rng), r = ratios(rng), q = n.join('')
  const { step, v } = byK(n, r)
  return {
    text: `Să se afle măsurile unghiurilor patrulaterului convex $${q}$ dacă măsurile unghiurilor sunt direct proporționale cu ${and(r.map((x) => `$${x}$`))}.`,
    solution: lines(
      `$${n.map((x, i) => `\\frac{${an(x)}}{${r[i]}}`).join(' = ')} = k$, deci $${n.map((x, i) => `${an(x)} = ${kt(r[i])}`).join('$, $')}$.`,
      `${SUM} ${step}`,
    ),
    verify: () => fourOk(v) && v.every((x, i) => near(x * r[0], v[0] * r[i])),
    noFig: true,
  }
}

/** p. 53, ex. 1 a) and c): the angles from relations between them (equal, double, more by, quotient and remainder) */
export function anglesRelations(rng: Rng): Made {
  const n = quadName(rng), q = n.join(''), [A, B, C, D] = n.map(an)
  if (rng() < 0.5) {
    // ex. 1 a): A ≡ B, C = m·D, D = A ± d
    for (;;) {
      const m = int(rng, 2, 3), d = int(rng, 1, 40), sg = pick(rng, [1, -1])
      const R = 360 - sg * (m + 1) * d
      if (R % (m + 3)) continue
      const x = R / (m + 3), v = [x, x, m * (x + sg * d), x + sg * d]
      if (!fourOk(v)) continue
      const s = sg > 0 ? '+' : '-'
      return {
        text: `Să se afle măsurile unghiurilor patrulaterului convex $${q}$ dacă se cunosc: $${A} \\equiv ${B}$, $${C} = ${m} \\cdot ${D}$ și $${D} = ${A} ${s} ${dg(d)}$.`,
        solution: lines(
          `Notăm $${A} = x$. Atunci $${B} = x$, $${D} = x ${s} ${dg(d)}$ și $${C} = ${m}(x ${s} ${dg(d)}) = ${m}x ${s} ${dg(m * d)}$.`,
          `${SUM} $x + x + ${m}x ${s} ${dg(m * d)} + x ${s} ${dg(d)} = 360^\\circ \\Rightarrow ${m + 3}x ${s} ${dg((m + 1) * d)} = 360^\\circ \\Rightarrow ${m + 3}x = ${dg(R)} \\Rightarrow x = ${dg(x)}$.`,
          answer(n, v),
        ),
        verify: () => fourOk(v) && v[0] === v[1] && v[2] === m * v[3] && v[3] === v[0] + sg * d,
        noFig: true,
      }
    }
  }
  // ex. 1 c): D given, C = m·B, A : B gives the quotient p and the remainder r
  for (;;) {
    const b = int(rng, 15, 70), p = int(rng, 2, 3), m = int(rng, 2, 3), r = int(rng, 1, Math.min(b - 1, 30))
    const a = p * b + r, c = m * b, d = 360 - a - b - c, v = [a, b, c, d]
    if (!fourOk(v)) continue
    const k = p + m + 1
    return {
      text: `Să se afle măsurile unghiurilor patrulaterului convex $${q}$ dacă $${D} = ${dg(d)}$, $${C} = ${m} \\cdot ${B}$ și măsura $${A}$ împărțită la măsura $${B}$ dă câtul $${p}$ și restul $${r}$.`,
      solution: lines(
        `Notăm $${B} = x$. Din teorema împărțirii cu rest, $${A} = ${p}x + ${dg(r)}$, cu $${dg(r)} < x$; $${C} = ${m}x$.`,
        `${SUM} $${p}x + ${dg(r)} + x + ${m}x + ${dg(d)} = 360^\\circ \\Rightarrow ${k}x = ${dg(360 - r - d)} \\Rightarrow x = ${dg(b)}$ (și $${r} < ${b}$).`,
        answer(n, v),
      ),
      verify: () => fourOk(v) && Math.floor(a / b) === p && a % b === r && c === m * b,
      noFig: true,
    }
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 53, ex. 1 d) and f): direct and inverse proportions */
export function anglesInverse(rng: Rng): Made {
  const n = quadName(rng), q = n.join(''), [A, B, C, D] = n.map(an)
  if (rng() < 0.5) {
    // ex. 1 d): A, B, C directly proportional with a, b, c; C and D inversely proportional with p and q
    const r = ratios(rng, (r) => r[2] !== r[3])
    const g = gcd(r[2], r[3]), t = int(rng, 1, 3), p = (t * r[3]) / g, qq = (t * r[2]) / g
    const { step, v } = byK(n, r)
    return {
      text: `Să se afle măsurile unghiurilor patrulaterului convex $${q}$ dacă măsurile unghiurilor $${n[0]}$, $${n[1]}$ și $${n[2]}$ sunt direct proporționale cu $${r[0]}$, $${r[1]}$ și, respectiv, $${r[2]}$, iar măsurile unghiurilor $${n[2]}$ și $${n[3]}$ sunt invers proporționale cu $${p}$ și $${qq}$.`,
      solution: lines(
        `$\\frac{${A}}{${r[0]}} = \\frac{${B}}{${r[1]}} = \\frac{${C}}{${r[2]}} = k$, deci $${A} = ${kt(r[0])}$, $${B} = ${kt(r[1])}$, $${C} = ${kt(r[2])}$.`,
        `Invers proporționale: $${C} \\cdot ${p} = ${D} \\cdot ${qq}$, deci $${D} = \\frac{${kt(r[2])} \\cdot ${p}}{${qq}} = ${kt(r[3])}$.`,
        `${SUM} ${step}`,
      ),
      verify: () => fourOk(v) && near(v[2] * p, v[3] * qq) && near(v[0] * r[1], v[1] * r[0]) && near(v[1] * r[2], v[2] * r[1]),
      noFig: true,
    }
  }
  // ex. 1 f): all four inversely proportional with x1…x4 = N / r_i, whole or decimal
  for (;;) {
    const r = ratios(rng), L = r.reduce(lcm, 1), t = int(rng, 1, 3), N = L * t
    if (N > 60) continue
    const tenth = rng() < 0.5 && r.some((x) => (N / x) % 10 !== 0)
    const x = r.map((ri) => (tenth ? N / ri / 10 : N / ri)), Nt = tenth ? N / 10 : N
    const { step, v } = byK(n, r)
    return {
      text: `Să se afle măsurile unghiurilor patrulaterului convex $${q}$ dacă măsurile unghiurilor sunt invers proporționale cu ${and(x.map((y) => `$${dec(y)}$`))}.`,
      solution: lines(
        `Invers proporționale: $${n.map((y, i) => `${an(y)} \\cdot ${dec(x[i])}`).join(' = ')}$.`,
        `Cum $${x.map((y, i) => `${dec(y)} \\cdot ${r[i]}`).join(' = ')} = ${dec(Nt)}$, măsurile unghiurilor sunt direct proporționale cu ${and(r.map((y) => `$${y}$`))}: $${n.map((y, i) => `${an(y)} = ${kt(r[i])}`).join('$, $')}$.`,
        `${SUM} ${step}`,
      ),
      verify: () => fourOk(v) && v.every((y, i) => near(y * x[i], v[0] * x[0])),
      noFig: true,
    }
  }
}

/** p. 53, ex. 1 e): the mean of three angles, one the mean of the other two, a difference */
export function anglesMean(rng: Rng): Made {
  const n = quadName(rng), q = n.join('')
  const [i0, i1, i2] = shuffle(rng, [0, 1, 2])
  for (;;) {
    const m = int(rng, 62, 118), d = 2 * int(rng, 1, 35)
    const v = [0, 0, 0, 360 - 3 * m]
    v[i0] = m; v[i1] = m + d / 2; v[i2] = m - d / 2
    if (!fourOk(v)) continue
    const [P0, P1, P2] = [n[i0], n[i1], n[i2]].map(an), D = an(n[3])
    return {
      text: `Să se afle măsurile unghiurilor patrulaterului convex $${q}$ dacă media aritmetică a măsurilor unghiurilor $${n[0]}$, $${n[1]}$ și $${n[2]}$ este $${dg(m)}$, măsura unghiului $${n[i0]}$ este media aritmetică a măsurilor unghiurilor $${n[i1]}$ și $${n[i2]}$, iar $${P1} = ${P2} + ${dg(d)}$.`,
      solution: lines(
        `$${an(n[0])} + ${an(n[1])} + ${an(n[2])} = 3 \\cdot ${dg(m)} = ${dg(3 * m)}$. ${SUM} Deci $${D} = 360^\\circ - ${dg(3 * m)} = ${dg(v[3])}$.`,
        `$${P1} + ${P2} = 2 \\cdot ${P0}$, deci $3 \\cdot ${P0} = ${dg(3 * m)}$ și $${P0} = ${dg(m)}$; atunci $${P1} + ${P2} = ${dg(2 * m)}$.`,
        `Din $${P1} + ${P2} = ${dg(2 * m)}$ și $${P1} - ${P2} = ${dg(d)}$: $${P1} = \\frac{${2 * m}^\\circ + ${dg(d)}}{2} = ${dg(m + d / 2)}$, $${P2} = ${dg(m - d / 2)}$.`,
        answer(n, v),
      ),
      verify: () => fourOk(v) && near((v[0] + v[1] + v[2]) / 3, m) && near(v[i0], (v[i1] + v[i2]) / 2) && v[i1] - v[i2] === d,
      noFig: true,
    }
  }
}

/** p. 54, ex. 10: angles proportional with a, b, c, d where two consecutive ones add up to 180°: two parallel sides */
export function parallelSides(rng: Rng): Made {
  const n = quadName(rng), q = n.join('')
  for (;;) {
    const h = pick(rng, [3, 4, 5, 6, 9, 10, 12, 15, 18]), a = int(rng, 1, h - 1), c = int(rng, 1, h - 1)
    const ab = rng() < 0.5 // A + B = 180°: AD ∥ BC; otherwise A + D = 180°: AB ∥ CD
    const r = ab ? [a, h - a, c, h - c] : [a, c, h - c, h - a]
    if (r[0] === r[2] && r[1] === r[3]) continue // a parallelogram
    if (r.reduce(gcd) !== 1) continue
    const { step, v } = byK(n, r)
    const [A, B, , D] = n.map(an)
    const why = ab
      ? `$${A} + ${B} = ${dg(v[0])} + ${dg(v[1])} = 180^\\circ$. Unghiurile $${n[0]}$ și $${n[1]}$ sunt interne și de aceeași parte a secantei $${n[0]}${n[1]}$ față de dreptele $${n[0]}${n[3]}$ și $${n[1]}${n[2]}$; fiind suplementare, $${n[0]}${n[3]} \\parallel ${n[1]}${n[2]}$.`
      : `$${A} + ${D} = ${dg(v[0])} + ${dg(v[3])} = 180^\\circ$. Unghiurile $${n[0]}$ și $${n[3]}$ sunt interne și de aceeași parte a secantei $${n[0]}${n[3]}$ față de dreptele $${n[0]}${n[1]}$ și $${n[3]}${n[2]}$; fiind suplementare, $${n[0]}${n[1]} \\parallel ${n[3]}${n[2]}$.`
    const other = ab
      ? `Laturile $${n[0]}${n[1]}$ și $${n[2]}${n[3]}$ nu sunt paralele, pentru că $${A} + ${D} = ${dg(v[0] + v[3])} \\ne 180^\\circ$.`
      : `Laturile $${n[0]}${n[3]}$ și $${n[1]}${n[2]}$ nu sunt paralele, pentru că $${A} + ${B} = ${dg(v[0] + v[1])} \\ne 180^\\circ$.`
    return {
      text: `Măsurile unghiurilor patrulaterului convex $${q}$ sunt direct proporționale cu numerele ${and(r.map((x) => `$${x}$`))}. Aflați măsurile unghiurilor și arătați că patrulaterul are două laturi paralele; precizați care.`,
      solution: lines(
        `$${n.map((x, i) => `${an(x)} = ${kt(r[i])}`).join('$, $')}$. ${SUM} ${step}`,
        why,
        other,
      ),
      verify: () => fourOk(v) && (ab ? near(v[0] + v[1], 180) && !near(v[0] + v[3], 180) : near(v[0] + v[3], 180) && !near(v[0] + v[1], 180)),
      noFig: true,
    }
  }
}

/** p. 53, ex. 2: triangle ABC (equilateral, isosceles or right), AD ∥ BC and CD ⊥ BC */
export function triangleParallel(rng: Rng): Made {
  const kind = int(rng, 0, 3)
  let given = '', why = '', beta = 0, gamma = 0
  if (kind === 0) {
    beta = 60; gamma = 60
    given = 'triunghiul $ABC$ este echilateral'
    why = `Triunghiul $ABC$ este echilateral, deci $${an('ABC')} = ${an('ACB')} = 60^\\circ$.`
  } else if (kind === 1) {
    const x = 2 * int(rng, 10, 80); beta = gamma = (180 - x) / 2
    given = `triunghiul $ABC$ este isoscel, cu $[AB] \\equiv [AC]$ și $${an('BAC')} = ${dg(x)}$`
    why = `Triunghiul $ABC$ este isoscel cu baza $BC$: $${an('ABC')} = ${an('ACB')} = \\frac{180^\\circ - ${dg(x)}}{2} = ${dg(beta)}$.`
  } else if (kind === 2) {
    beta = gamma = int(rng, 20, 85)
    given = `triunghiul $ABC$ este isoscel, cu $[AB] \\equiv [AC]$ și $${an('ACB')} = ${dg(gamma)}$`
    why = `Triunghiul $ABC$ este isoscel cu baza $BC$: $${an('ABC')} = ${an('ACB')} = ${dg(beta)}$.`
  } else {
    gamma = int(rng, 10, 80); beta = 90 - gamma
    given = `triunghiul $ABC$ este dreptunghic în $A$ și $${an('ACB')} = ${dg(gamma)}$`
    why = `În triunghiul dreptunghic $ABC$: $${an('ABC')} = 90^\\circ - ${dg(gamma)} = ${dg(beta)}$.`
  }
  const t = Math.sin(rad(gamma)) / Math.sin(rad(beta + gamma))
  const P: Record<string, Pt> = { B: [0, 0], C: [1, 0], A: [t * Math.cos(rad(beta)), t * Math.sin(rad(beta))] }
  P.D = [1, P.A[1]]
  const v = [180 - beta, beta, 90, 90]
  return {
    text: `Aflați măsurile unghiurilor patrulaterului $ABCD$ dacă ${given}, $AD \\parallel BC$ și $CD \\perp BC$.`,
    solution: lines(
      why,
      `$CD \\perp BC \\Rightarrow ${an('BCD')} = 90^\\circ$. Cum $AD \\parallel BC$ și $CD \\perp BC$, avem $CD \\perp AD$, deci $${an('ADC')} = 90^\\circ$.`,
      `$AD \\parallel BC$ cu secanta $AB$: unghiurile $DAB$ și $ABC$ sunt interne de aceeași parte a secantei, deci suplementare: $${an('DAB')} = 180^\\circ - ${dg(beta)} = ${dg(180 - beta)}$.`,
      answer(['A', 'B', 'C', 'D'], v),
    ),
    verify: () => {
      const q = [P.A, P.B, P.C, P.D]
      return fourOk(v) && convex(q) && anglesOf(q).every((x, i) => Math.abs(x - v[i]) < 1e-6) && Math.abs(angleAt(P.C, P.A, P.B) - gamma) < 1e-6
    },
    fig: plane(P, 220, { s: 'A-B-C-D-A A-C', ra: ['BCD'] }),
  }
}

/** p. 53, ex. 6: AC ⊥ BD, [AO] ≡ [OC], ∢DAC and ∢DBC given: the diagonal BD is the perpendicular bisector of AC */
export function diagonalBisector(rng: Rng): Made {
  const a = int(rng, 25, 70), b = int(rng, 25, 70)
  const P: Record<string, Pt> = { A: [-1, 0], C: [1, 0], O: [0, 0], D: [0, Math.tan(rad(a))], B: [0, -1 / Math.tan(rad(b))] }
  const v = [a + 90 - b, 2 * b, a + 90 - b, 180 - 2 * a]
  return {
    text: `În patrulaterul convex $ABCD$ avem $AC \\perp BD$, $${an('DAC')} = ${dg(a)}$, $${an('DBC')} = ${dg(b)}$, $[AO] \\equiv [OC]$, unde $\\{O\\} = AC \\cap BD$. Aflați măsurile unghiurilor patrulaterului.`,
    solution: lines(
      `$BD \\perp AC$ în mijlocul $O$ al lui $[AC]$, deci $BD$ este mediatoarea segmentului $[AC]$: $[DA] \\equiv [DC]$ și $[BA] \\equiv [BC]$.`,
      `Triunghiul $ADC$ este isoscel: $${an('DCA')} = ${an('DAC')} = ${dg(a)}$, iar în triunghiul dreptunghic $AOD$, $${an('ADO')} = 90^\\circ - ${dg(a)} = ${dg(90 - a)}$; la fel $${an('CDO')} = ${dg(90 - a)}$, deci $${an('ADC')} = ${dg(180 - 2 * a)}$.`,
      `Triunghiul $ABC$ este isoscel, $BO$ este și bisectoare: $${an('ABO')} = ${an('CBO')} = ${dg(b)}$, deci $${an('ABC')} = ${dg(2 * b)}$; în triunghiul $BOC$, $${an('BCO')} = 90^\\circ - ${dg(b)} = ${dg(90 - b)}$, și la fel $${an('BAO')} = ${dg(90 - b)}$.`,
      `$${an('DAB')} = ${an('DAC')} + ${an('CAB')} = ${dg(a)} + ${dg(90 - b)} = ${dg(v[0])}$ și la fel $${an('BCD')} = ${dg(v[2])}$.`,
      answer(['A', 'B', 'C', 'D'], v),
    ),
    verify: () => {
      const q = [P.A, P.B, P.C, P.D]
      return fourOk(v) && convex(q) && anglesOf(q).every((x, i) => Math.abs(x - v[i]) < 1e-6)
    },
    fig: plane(P, 200, { s: 'A-B-C-D-A A-C B-D', ra: ['AOD'] }),
  }
}

/** p. 54, ex. 8: △ADC right isosceles (∢ADC = 90°), [AC] ≡ [AB], ∢DAB or ∢CAB given: the angles, in minutes; convex */
export function convexKind(rng: Rng): Made {
  const byDab = rng() < 0.5
  const x = byDab ? int(rng, 50, 170) : int(rng, 5, 125) + 45 // ∢DAB
  const cab = x - 45, bm = (180 - cab) * 30 // ∢ABC in minutes
  const v = [x, bm / 60, 45 + bm / 60, 90]
  return {
    text: `Aflați măsurile unghiurilor patrulaterului $ABCD$ în care se cunosc: $\\triangle ADC$ dreptunghic isoscel ($${an('ADC')} = 90^\\circ$), $[AC] \\equiv [AB]$ și ${byDab ? `$${an('DAB')} = ${dg(x)}$` : `$${an('CAB')} = ${dg(cab)}$, punctele $B$ și $D$ fiind de o parte și de alta a dreptei $AC$`}. Ce fel de patrulater este?`,
    solution: lines(
      `Triunghiul $ADC$ este dreptunghic isoscel: $${an('DAC')} = ${an('DCA')} = 45^\\circ$.`,
      byDab
        ? `$${an('CAB')} = ${an('DAB')} - ${an('DAC')} = ${dg(x)} - 45^\\circ = ${dg(cab)}$.`
        : `$${an('DAB')} = ${an('DAC')} + ${an('CAB')} = 45^\\circ + ${dg(cab)} = ${dg(x)}$.`,
      `Triunghiul $ABC$ este isoscel ($[AC] \\equiv [AB]$): $${an('ABC')} = ${an('ACB')} = \\frac{180^\\circ - ${dg(cab)}}{2} = ${dm(bm)}$.`,
      `$${an('BCD')} = ${an('BCA')} + ${an('ACD')} = ${dm(bm)} + 45^\\circ = ${dm(bm + 2700)}$.`,
      `$${an('A')} = ${dg(x)}$, $${an('B')} = ${dm(bm)}$, $${an('C')} = ${dm(bm + 2700)}$, $${an('D')} = 90^\\circ$. Toate unghiurile au sub $180^\\circ$, deci $ABCD$ este un patrulater convex.`,
    ),
    verify: () => fourOk(v) && near(2 * v[1] + cab, 180),
    noFig: true,
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 53, ex. 3: ABDC with AB = BC, ∢ABC (or ∢BAC) given, DB = DC and BD ∥ AC */
export function gluedIsosceles(rng: Rng): Made {
  const byApex = rng() < 0.5
  const x = byApex ? 2 * int(rng, 10, 75) : 180 - 2 * int(rng, 15, 80) // ∢ABC
  const y = (180 - x) / 2 // ∢BAC = ∢BCA
  const s = Math.sin(rad(x / 2)), c = Math.cos(rad(x / 2))
  const P: Record<string, Pt> = { B: [0, 0], A: [-s, -c], C: [s, -c], D: [1 / (2 * s), 0] }
  const v = [y, x + y, x, 180 - x] // A, B, D, C in the order of ABDC
  return {
    text: `Calculați măsurile unghiurilor patrulaterului $ABDC$ știind că $AB = BC$, ${byApex ? `$${an('ABC')} = ${dg(x)}$` : `$${an('BAC')} = ${dg(y)}$`}, $DB = DC$ și $BD \\parallel AC$.`,
    solution: lines(
      byApex
        ? `Triunghiul $ABC$ este isoscel ($AB = BC$): $${an('BAC')} = ${an('BCA')} = \\frac{180^\\circ - ${dg(x)}}{2} = ${dg(y)}$.`
        : `Triunghiul $ABC$ este isoscel ($AB = BC$): $${an('BCA')} = ${an('BAC')} = ${dg(y)}$, deci $${an('ABC')} = 180^\\circ - 2 \\cdot ${dg(y)} = ${dg(x)}$.`,
      `$BD \\parallel AC$ cu secanta $BC$: $${an('CBD')} = ${an('BCA')} = ${dg(y)}$ (alterne interne).`,
      `Triunghiul $DBC$ este isoscel ($DB = DC$): $${an('DCB')} = ${an('DBC')} = ${dg(y)}$, deci $${an('BDC')} = 180^\\circ - 2 \\cdot ${dg(y)} = ${dg(x)}$.`,
      `$${an('ABD')} = ${an('ABC')} + ${an('CBD')} = ${dg(x)} + ${dg(y)} = ${dg(x + y)}$ și $${an('ACD')} = ${an('ACB')} + ${an('BCD')} = ${dg(y)} + ${dg(y)} = ${dg(2 * y)}$.`,
      `Unghiurile patrulaterului: $${an('BAC')} = ${dg(y)}$, $${an('ABD')} = ${dg(x + y)}$, $${an('BDC')} = ${dg(x)}$, $${an('DCA')} = ${dg(2 * y)}$.`,
    ),
    verify: () => {
      const q = [P.A, P.B, P.D, P.C]
      return fourOk(v) && convex(q) && near(2 * y, 180 - x) && anglesOf(q).every((a, i) => Math.abs(a - v[i]) < 1e-6)
    },
    fig: plane(P, 220, { s: 'A-B-D-C-A B-C' }),
  }
}

/** p. 53, ex. 4: BC = CD, ∢BCD given, ∢BAD = 90° and BD = 2·AD (or 2·AB): the 30° angle */
export function halfHypotenuse(rng: Rng): Made {
  const g = 2 * int(rng, 15, 80), e = (180 - g) / 2 // ∢CBD = ∢CDB
  const byAD = rng() < 0.5
  const [abd, adb] = byAD ? [30, 60] : [60, 30]
  const ab = 2 * Math.cos(rad(abd))
  const P: Record<string, Pt> = { B: [0, 0], D: [2, 0], A: [ab * Math.cos(rad(abd)), ab * Math.sin(rad(abd))], C: [1, -Math.tan(rad(e))] }
  const v = [90, abd + e, g, adb + e]
  const leg = byAD ? 'AD' : 'AB', opp = byAD ? 'ABD' : 'ADB', oth = byAD ? 'ADB' : 'ABD'
  return {
    text: `Determinați măsurile unghiurilor patrulaterului convex $ABCD$ în care se știe că $BC = CD$, $${an('BCD')} = ${dg(g)}$, $${an('BAD')} = 90^\\circ$ și $BD = 2 \\cdot ${leg}$.`,
    solution: lines(
      `În triunghiul $ABD$, dreptunghic în $A$, cateta $${leg}$ este jumătate din ipotenuza $BD$, deci unghiul opus ei are $30^\\circ$: $${an(opp)} = 30^\\circ$ și $${an(oth)} = 60^\\circ$.`,
      `Triunghiul $BCD$ este isoscel ($BC = CD$): $${an('CBD')} = ${an('CDB')} = \\frac{180^\\circ - ${dg(g)}}{2} = ${dg(e)}$.`,
      `$${an('ABC')} = ${an('ABD')} + ${an('DBC')} = ${dg(abd)} + ${dg(e)} = ${dg(v[1])}$, $${an('ADC')} = ${an('ADB')} + ${an('BDC')} = ${dg(adb)} + ${dg(e)} = ${dg(v[3])}$.`,
      answer(['A', 'B', 'C', 'D'], v),
    ),
    verify: () => {
      const q = [P.A, P.B, P.C, P.D]
      const lenBD = 2, lenLeg = byAD ? Math.hypot(P.A[0] - 2, P.A[1]) : Math.hypot(P.A[0], P.A[1])
      return fourOk(v) && convex(q) && near(lenBD, 2 * lenLeg) && anglesOf(q).every((a, i) => Math.abs(a - v[i]) < 1e-6)
    },
    fig: plane(P, 220, { s: 'A-B-C-D-A B-D', ra: g === 90 ? ['BAD', 'BCD'] : ['BAD'] }),
  }
}

/** p. 53, ex. 5: [AB] ≡ [AD], [BD] ≡ [BC] ≡ [CD] and AB ⊥ BC (or ∢ABC, or ∢BAD given) */
export function equilateralInside(rng: Rng): Made {
  const mode = int(rng, 0, 2)
  const x = mode === 0 ? 90 : mode === 1 ? int(rng, 70, 130) : 60 + (180 - (2 * int(rng, 20, 80))) / 2 // ∢ABC
  const t = x - 60 // ∢ABD = ∢ADB
  const P: Record<string, Pt> = { B: [0, 0], D: [1, 0], C: [0.5, -Math.sqrt(3) / 2], A: [0.5, 0.5 * Math.tan(rad(t))] }
  const v = [180 - 2 * t, x, 60, x]
  const given = mode === 0 ? '$AB \\perp BC$' : mode === 1 ? `$${an('ABC')} = ${dg(x)}$` : `$${an('BAD')} = ${dg(v[0])}$`
  return {
    text: `Să se afle măsurile unghiurilor patrulaterului convex $ABCD$ pentru care se știe că $[AB] \\equiv [AD]$, $[BD] \\equiv [BC] \\equiv [CD]$ și ${given}.`,
    solution: lines(
      `Triunghiul $BCD$ este echilateral: $${an('CBD')} = ${an('BDC')} = ${an('BCD')} = 60^\\circ$.`,
      mode === 2
        ? `Triunghiul $ABD$ este isoscel ($[AB] \\equiv [AD]$): $${an('ABD')} = ${an('ADB')} = \\frac{180^\\circ - ${dg(v[0])}}{2} = ${dg(t)}$.`
        : `${mode === 0 ? `$AB \\perp BC \\Rightarrow ${an('ABC')} = 90^\\circ$, deci ` : ''}$${an('ABD')} = ${an('ABC')} - ${an('CBD')} = ${dg(x)} - 60^\\circ = ${dg(t)}$. Triunghiul $ABD$ este isoscel ($[AB] \\equiv [AD]$): $${an('ADB')} = ${an('ABD')} = ${dg(t)}$, deci $${an('BAD')} = 180^\\circ - 2 \\cdot ${dg(t)} = ${dg(v[0])}$.`,
      mode === 2
        ? `$${an('ABC')} = ${an('ABD')} + ${an('DBC')} = ${dg(t)} + 60^\\circ = ${dg(x)}$ și la fel $${an('ADC')} = ${dg(x)}$.`
        : `$${an('ADC')} = ${an('ADB')} + ${an('BDC')} = ${dg(t)} + 60^\\circ = ${dg(x)}$.`,
      answer(['A', 'B', 'C', 'D'], v),
    ),
    verify: () => {
      const q = [P.A, P.B, P.C, P.D]
      return fourOk(v) && convex(q) && anglesOf(q).every((a, i) => Math.abs(a - v[i]) < 1e-6)
    },
    fig: plane(P, 200, { s: 'A-B-C-D-A B-D', ra: x === 90 ? ['ABC'] : undefined }),
  }
}

/** p. 53, ex. 7: BC ∥ AD, △ADB right in D (isosceles, or ∢DAB given), ∢C from ∢CDB (mean, k times, more by) */
export function parallelRight(rng: Rng): Made {
  const iso = rng() < 0.4
  const a = iso ? 45 : int(rng, 20, 70)
  const mode = int(rng, 0, 2)
  let c = 60, cond = '', step = ''
  if (mode === 0) {
    cond = `măsura unghiului $C$ este media aritmetică a măsurilor unghiurilor $CDB$ și $CBD$`
    step = `$${an('BCD')} = \\frac{${an('CDB')} + 90^\\circ}{2}$, deci $2 \\cdot ${an('BCD')} = 90^\\circ - ${an('BCD')} + 90^\\circ$, $3 \\cdot ${an('BCD')} = 180^\\circ$, $${an('BCD')} = 60^\\circ$.`
  } else if (mode === 1) {
    const k = pick(rng, [2, 4, 5, 8, 9]); c = (90 * k) / (k + 1)
    cond = `măsura unghiului $C$ este de $${k}$ ori mai mare decât măsura unghiului $CDB$`
    step = `$${an('BCD')} = ${k} \\cdot ${an('CDB')}$, deci $${k + 1} \\cdot ${an('CDB')} = 90^\\circ$, $${an('CDB')} = ${dg(90 - c)}$ și $${an('BCD')} = ${dg(c)}$.`
  } else {
    const d = 2 * int(rng, 1, 35); c = (90 + d) / 2
    cond = `$${an('BCD')} = ${an('CDB')} + ${dg(d)}$`
    step = `$${an('BCD')} - ${an('CDB')} = ${dg(d)}$, deci $2 \\cdot ${an('BCD')} = 90^\\circ + ${dg(d)}$ și $${an('BCD')} = ${dg(c)}$.`
  }
  const h = Math.tan(rad(a))
  const P: Record<string, Pt> = { D: [0, 0], A: [-1, 0], B: [0, h], C: [h / Math.tan(rad(c)), h] }
  const v = [a, 180 - a, c, 180 - c]
  return {
    text: `Fie patrulaterul convex $ABCD$ în care se știe că $BC \\parallel AD$, ${iso ? `$\\triangle ADB$ este dreptunghic isoscel, $${an('ADB')} = 90^\\circ$` : `$${an('ADB')} = 90^\\circ$, $${an('DAB')} = ${dg(a)}$`} și ${cond}. Să se afle măsurile unghiurilor patrulaterului.`,
    solution: lines(
      iso
        ? `Triunghiul $ADB$ este dreptunghic isoscel: $${an('DAB')} = ${an('ABD')} = 45^\\circ$.`
        : `În triunghiul dreptunghic $ADB$: $${an('ABD')} = 90^\\circ - ${dg(a)} = ${dg(90 - a)}$.`,
      `$BC \\parallel AD$ cu secanta $BD$: $${an('CBD')} = ${an('ADB')} = 90^\\circ$ (alterne interne). În triunghiul dreptunghic $BCD$: $${an('BCD')} + ${an('CDB')} = 90^\\circ$.`,
      step,
      `$${an('ABC')} = ${an('ABD')} + ${an('DBC')} = ${dg(90 - a)} + 90^\\circ = ${dg(180 - a)}$, $${an('ADC')} = ${an('ADB')} + ${an('BDC')} = 90^\\circ + ${dg(90 - c)} = ${dg(180 - c)}$.`,
      answer(['A', 'B', 'C', 'D'], v),
    ),
    verify: () => {
      const q = [P.A, P.B, P.C, P.D]
      const cdb = 90 - c
      const ok = mode === 0 ? near(c, (cdb + 90) / 2) : mode === 1 ? Number.isInteger(c / cdb) : Number.isInteger(c - cdb)
      return ok && fourOk(v) && convex(q) && anglesOf(q).every((x, i) => Math.abs(x - v[i]) < 1e-6)
    },
    fig: plane(P, 220, { s: 'A-B-C-D-A B-D', ra: ['ADB'] }),
  }
}

/** p. 54, ex. 9: △ACD right isosceles (∢DAC = 90°), [AC] ≡ [AB], ∢BCD given: concave or convex */
export function concaveOrNot(rng: Rng): Made {
  let y = int(rng, 50, 130)
  if (y === 90) y = 89
  const acb = y - 45, bac = 270 - 2 * y, A = bac + 90
  const v = [A, acb, y, 45]
  const concave = A > 180
  return {
    text: `Aflați măsurile unghiurilor patrulaterului $ABCD$ și precizați dacă este concav, știind că $\\triangle ACD$ este dreptunghic isoscel, $${an('DAC')} = 90^\\circ$, $[AC] \\equiv [AB]$ și $${an('BCD')} = ${dg(y)}$, punctele $B$ și $D$ fiind de o parte și de alta a dreptei $AC$.`,
    solution: lines(
      `Triunghiul $ACD$ este dreptunghic isoscel: $${an('ACD')} = ${an('ADC')} = 45^\\circ$.`,
      `$${an('ACB')} = ${an('BCD')} - ${an('ACD')} = ${dg(y)} - 45^\\circ = ${dg(acb)}$. Triunghiul $ABC$ este isoscel ($[AC] \\equiv [AB]$): $${an('ABC')} = ${an('ACB')} = ${dg(acb)}$, deci $${an('BAC')} = 180^\\circ - 2 \\cdot ${dg(acb)} = ${dg(bac)}$.`,
      `Unghiul patrulaterului din $A$: $${an('BAC')} + ${an('CAD')} = ${dg(bac)} + 90^\\circ = ${dg(A)}$.`,
      `$${an('A')} = ${dg(A)}$, $${an('B')} = ${dg(acb)}$, $${an('C')} = ${dg(y)}$, $${an('D')} = 45^\\circ$ (suma $360^\\circ$). ${concave ? `Unghiul din $A$ are mai mult de $180^\\circ$, deci patrulaterul $ABCD$ este concav.` : `Toate unghiurile au sub $180^\\circ$, deci patrulaterul $ABCD$ este convex, nu concav.`}`,
    ),
    verify: () => {
      // A at the origin, C on Ox, D on Oy below, B above AC: the polygon's interior angle at A
      const C: Pt = [1, 0], D: Pt = [0, -1], B: Pt = [Math.cos(rad(bac)), Math.sin(rad(bac))]
      const q: Pt[] = [[0, 0], B, C, D]
      return near(v.reduce((s, x) => s + x, 0), 360) && convex(q) === !concave && Math.abs(angleAt(C, B, D) - y) < 1e-6
    },
    noFig: true,
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-convex-quad', label: 'Patrulaterul convex; suma măsurilor unghiurilor', topic: 'Geometrie',
    forms: {
      1: [anglesProportional, anglesRelations],
      2: [anglesInverse, anglesMean, parallelSides, triangleParallel, diagonalBisector, convexKind],
      3: [gluedIsosceles, halfHypotenuse, equilateralInside, parallelRight, concaveOrNot],
    },
  },
]
