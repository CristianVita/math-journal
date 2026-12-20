// Grade VII geometry after the workbook "Mate 2000+ Consolidare" (Paralela 45), photographed by the user:
// chapter I, "Patrulatere", lesson 1 "Patrulatere convexe" (pp. 87–89, ex. 1–26) and lesson 2 "Paralelogramul"
// (pp. 89–94, ex. 1–43, the self-evaluation test pp. 93–94). Levels by the stars of the book: * Înțelegere = 1,
// ** Aplicare = 2, *** Aprofundare and **** Supermate = 3. No new kind: the forms join `vii-convex-quad` and
// `vii-parallelogram` (grade7puisor16.ts / 17.ts) through `joins`.
// Lesson 1: ex. 1, 2, 4, 5, 8, 9 (level 1); 11, 12, 13, 16, 18, 19, 20, 21, 22–23, 24 (level 2); 17, 25–26 (level 3).
// Lesson 2: ex. 3, 4, 5+10, 6, 7, 11 b d, 12 and the test II.3 (level 1); 22+20, 24+31, 26 (level 2); 39, the test I.5 and
// III.2 (level 3). Each form names its page and exercise.
// Left out: ex. 3, 6, 7 of p. 88 (the same as `anglesProportional`), ex. 10 of p. 88 (only 36°: a single exercise, no numbers
// to vary), ex. 14 (as `anglesInverse` ex. 1 d), ex. 15 (a square); lesson 2 ex. 1 (constructions), 2, 8, 9 (as
// `perimeterSides`, `sidesFromRatio`), 13–21, 23, 25, 27–38, 40–43 and the test III.1, 3, 4 (proofs with no number to ask
// for), ex. 29 (a figure with two parallelograms, proof), test II.1, 4 (as `sidesFromRelation`).
// Levels: the unstarred test goes to level 3 in the brief, but the items of the test that are plain applications (II.3)
// are at level 1, where the same pattern is; I.5 and III.2 are at level 3.
// Book mistakes: none found on these pages (p. 88 ex. 17 gives half degrees, 112,5°, that is right).
// Topic: the type allows only Algebră or Geometrie, so Geometrie (the lessons are in the chapter Patrulatere).
// Figures: each form draws its figure from coordinates, except the angle arithmetic (a generic quadrilateral says nothing).
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { gcd, int, pick, type Rng } from './tex'
import { along, meet, plane, type Pt } from '../models/figure'

const lines = (...l: string[]) => l.filter((s) => s !== '').join('\n\n')
const num = (x: number) => String(Math.round(x * 1000) / 1000).replace('.', '{,}')
const dg = (n: number) => `${num(n)}^\\circ`
const an = (s: string) => `\\sphericalangle ${s}`
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6
const rad = (d: number) => (d * Math.PI) / 180
const SUM = 'Suma măsurilor unghiurilor unui patrulater convex este $360^\\circ$.'
const and = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} și ${xs[xs.length - 1]}`)
const fourOk = (v: number[]) => near(v.reduce((s, x) => s + x, 0), 360) && v.every((x) => x > 0 && x < 180)
const answer = (n: string[], v: number[]) => `${v.map((x, i) => `$${an(n[i])} = ${dg(x)}$`).join(', ')}.`
const kt = (c: number) => (c === 1 ? 'k' : `${c}k`)
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
const half = (x: number) => Number.isInteger(2 * x)

type R = [number, number]
const rr = (n: number, d = 1): R => { const g = gcd(n, d) || 1; return d < 0 ? [-n / g, -d / g] : [n / g, d / g] }
const radd = (a: R, b: R) => rr(a[0] * b[1] + b[0] * a[1], a[1] * b[1])
const rmul = (a: R, b: R) => rr(a[0] * b[0], a[1] * b[1])
const rtex = (a: R) => (a[1] === 1 ? `${a[0]}` : `\\frac{${a[0]}}{${a[1]}}`)
const mix = (a: R) => {
  const w = Math.floor(a[0] / a[1]), r = a[0] - w * a[1]
  return w > 0 && r > 0 ? `${w}\\frac{${r}}{${a[1]}}` : rtex(a)
}
const rval = (a: R) => a[0] / a[1]

/** the angle at v between the rays va and vb, in degrees */
function angleAt(v: Pt, a: Pt, b: Pt): number {
  const u = [a[0] - v[0], a[1] - v[1]], w = [b[0] - v[0], b[1] - v[1]]
  return (Math.atan2(Math.abs(u[0] * w[1] - u[1] * w[0]), u[0] * w[0] + u[1] * w[1]) * 180) / Math.PI
}
const anglesOf = (q: Pt[]) => q.map((v, i) => angleAt(v, q[(i + 3) % 4], q[(i + 1) % 4]))
function convex(q: Pt[]): boolean {
  const t = q.map((v, i) => {
    const a = q[(i + 1) % 4], b = q[(i + 2) % 4]
    return (a[0] - v[0]) * (b[1] - a[1]) - (a[1] - v[1]) * (b[0] - a[0])
  })
  return t.every((x) => x > 1e-9) || t.every((x) => x < -1e-9)
}
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
const matches = (q: Pt[], v: number[]) => convex(q) && anglesOf(q).every((x, i) => Math.abs(x - v[i]) < 1e-6)

/** periodic and finite decimals of 1/n, as the book writes them */
const INV: Record<number, string> = {
  2: '0{,}5', 3: '0{,}(3)', 4: '0{,}25', 5: '0{,}2', 6: '0{,}1(6)', 8: '0{,}125', 9: '0{,}(1)', 10: '0{,}1', 12: '0{,}08(3)', 15: '0{,}0(6)', 20: '0{,}05',
}
const INV_KEYS = Object.keys(INV).map(Number)
const invFrac = (ns: number[]) => ns.map((n) => `${INV[n]} = \\frac{1}{${n}}`).join(', ')

/** the trapezoid with a right angle: ABC a triangle, the parallel through A to BC and the perpendicular in C meet in `last` */
function rightTrapezoid(beta: number, gamma: number, last: string) {
  const t = Math.sin(rad(gamma)) / Math.sin(rad(beta + gamma))
  const A: Pt = [t * Math.cos(rad(beta)), t * Math.sin(rad(beta))]
  const P: Record<string, Pt> = { B: [0, 0], C: [1, 0], A, [last]: [1, A[1]] }
  return { P, q: [A, P.B, P.C, P[last]] as Pt[], v: [180 - beta, beta, 90, 90] }
}

// ───────────────────────────── lesson 1, level 1 ─────────────────────────────

/** p. 87, ex. 1: the angles of the triangle ABC proportional, the perpendicular in C and the parallel through A */
export function triangleProportional(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 1, 9), b = int(rng, 1, 9), c = int(rng, 1, 9), s = a + b + c
    if (180 % s || new Set([a, b, c]).size < 2 || gcd(gcd(a, b), c) !== 1) continue
    const k = 180 / s, beta = b * k, gamma = c * k
    if (gamma >= 90) continue
    const { P, q, v } = rightTrapezoid(beta, gamma, 'D')
    return {
      text: `Măsurile unghiurilor $A$, $B$ și $C$ ale triunghiului $ABC$ sunt proporționale cu numerele $${a}$, $${b}$ și $${c}$. Perpendiculara în $C$ pe $BC$ intersectează paralela prin $A$ la $BC$ în punctul $D$. Calculați măsurile unghiurilor patrulaterului $ABCD$.`,
      solution: lines(
        `$\\frac{${an('A')}}{${a}} = \\frac{${an('B')}}{${b}} = \\frac{${an('C')}}{${c}} = k$, deci $${an('A')} = ${kt(a)}$, $${an('B')} = ${kt(b)}$, $${an('C')} = ${kt(c)}$. Suma unghiurilor triunghiului este $180^\\circ$: $${kt(s)} = 180^\\circ \\Rightarrow k = ${dg(k)}$, deci $${an('ABC')} = ${dg(beta)}$.`,
        `$CD \\perp BC \\Rightarrow ${an('BCD')} = 90^\\circ$. Cum $AD \\parallel BC$ și $CD \\perp BC$, avem $CD \\perp AD$, deci $${an('ADC')} = 90^\\circ$.`,
        `$AD \\parallel BC$ cu secanta $AB$: unghiurile $DAB$ și $ABC$ sunt interne de aceeași parte, deci suplementare: $${an('DAB')} = 180^\\circ - ${dg(beta)} = ${dg(180 - beta)}$.`,
        answer(['A', 'B', 'C', 'D'], v),
      ),
      verify: () => fourOk(v) && matches(q, v) && near(angleAt(P.C, P.A, P.B), gamma),
      fig: plane(P, 220, { s: 'A-B-C-D-A', ra: ['BCD'] }),
    }
  }
}

/** p. 87, ex. 2: B = m·A, C = n·A, D = p·B */
export function anglesMultiples(rng: Rng): Made {
  for (;;) {
    const m = int(rng, 2, 8), n = int(rng, 2, 9), p = int(rng, 2, 6), t = 1 + m + n + p * m
    if (360 % t) continue
    const x = 360 / t, v = [x, m * x, n * x, p * m * x]
    if (!fourOk(v)) continue
    return {
      text: `În patrulaterul convex $ABCD$ se știe că $${an('B')} = ${m} \\cdot ${an('A')}$; $${an('C')} = ${n} \\cdot ${an('A')}$ și $${an('D')} = ${p} \\cdot ${an('B')}$. Calculați măsurile unghiurilor patrulaterului.`,
      solution: lines(
        `Notăm $${an('A')} = x$. Atunci $${an('B')} = ${m}x$, $${an('C')} = ${n}x$ și $${an('D')} = ${p} \\cdot ${m}x = ${p * m}x$.`,
        `${SUM} $x + ${m}x + ${n}x + ${p * m}x = 360^\\circ \\Rightarrow ${t}x = 360^\\circ \\Rightarrow x = ${dg(x)}$.`,
        answer(['A', 'B', 'C', 'D'], v),
      ),
      verify: () => fourOk(v) && v[1] === m * v[0] && v[2] === n * v[0] && v[3] === p * v[1],
      noFig: true,
    }
  }
}

/** p. 88, ex. 4: the sum of two angles and three congruent angles: two cases */
export function threeCongruent(rng: Rng): Made {
  let s: number
  do s = 2 * int(rng, 61, 119); while (s === 180)
  const x1 = s / 2, y1 = 360 - 3 * x1, x2 = (360 - s) / 2, y2 = s - x2
  return {
    text: `Suma măsurilor a două dintre unghiurile unui patrulater convex este $${dg(s)}$. Știind că patrulaterul are trei unghiuri congruente, calculați măsurile unghiurilor patrulaterului.`,
    solution: lines(
      `Fie $x$ măsura celor trei unghiuri congruente și $y$ măsura celui de-al patrulea. ${SUM} Deci $3x + y = 360^\\circ$.`,
      `Cazul 1: cele două unghiuri din sumă sunt congruente: $2x = ${dg(s)} \\Rightarrow x = ${dg(x1)}$ și $y = 360^\\circ - 3 \\cdot ${dg(x1)} = ${dg(y1)}$.`,
      `Cazul 2: unul dintre unghiuri este $y$: $x + y = ${dg(s)}$ și $3x + y = 360^\\circ$, deci $2x = 360^\\circ - ${dg(s)} = ${dg(360 - s)}$, $x = ${dg(x2)}$ și $y = ${dg(s)} - ${dg(x2)} = ${dg(y2)}$.`,
      `Ambele cazuri sunt posibile (toate unghiurile sunt sub $180^\\circ$): măsurile sunt $${dg(x1)}$, $${dg(x1)}$, $${dg(x1)}$, $${dg(y1)}$ sau $${dg(x2)}$, $${dg(x2)}$, $${dg(x2)}$, $${dg(y2)}$.`,
    ),
    verify: () => fourOk([x1, x1, x1, y1]) && fourOk([x2, x2, x2, y2]) && near(2 * x1, s) && near(x2 + y2, s),
    noFig: true,
  }
}

/** p. 88, ex. 5: sums and a difference of angles */
export function anglesSums(rng: Rng): Made {
  for (;;) {
    const v = [int(rng, 50, 130), int(rng, 50, 130), int(rng, 50, 130), 0]
    v[3] = 360 - v[0] - v[1] - v[2]
    if (!fourOk(v) || v[3] < 40 || v[0] <= v[2]) continue
    const S = v[0] + v[1] + v[2], T = v[1] + v[3], d = v[0] - v[2]
    return {
      text: `Determinați măsurile unghiurilor unui patrulater convex $ABCD$ știind că suma măsurilor unghiurilor $B$ și $D$ este $${dg(T)}$, suma măsurilor unghiurilor $A$, $B$ și $C$ este $${dg(S)}$, iar diferența măsurilor unghiurilor $A$ și $C$ este $${dg(d)}$.`,
      solution: lines(
        `${SUM} Din $${an('A')} + ${an('B')} + ${an('C')} = ${dg(S)}$ rezultă $${an('D')} = 360^\\circ - ${dg(S)} = ${dg(v[3])}$.`,
        `$${an('B')} = ${dg(T)} - ${an('D')} = ${dg(T)} - ${dg(v[3])} = ${dg(v[1])}$.`,
        `$${an('A')} + ${an('C')} = ${dg(S)} - ${dg(v[1])} = ${dg(S - v[1])}$ și $${an('A')} - ${an('C')} = ${dg(d)}$, deci $${an('A')} = \\frac{${S - v[1]}^\\circ + ${dg(d)}}{2} = ${dg(v[0])}$ și $${an('C')} = ${dg(v[2])}$.`,
        answer(['A', 'B', 'C', 'D'], v),
      ),
      verify: () => fourOk(v) && v[1] + v[3] === T && v[0] + v[1] + v[2] === S && v[0] - v[2] === d,
      noFig: true,
    }
  }
}

const F1: R[] = [rr(2, 3), rr(3, 4), rr(1, 2), rr(3, 5), rr(4, 5), rr(5, 6), rr(1, 3), rr(2, 5)]
const F2: R[] = [rr(1, 6), rr(1, 4), rr(1, 3), rr(1, 2), rr(1, 5), rr(1, 8), rr(1, 10), rr(1, 12)]
const F3: R[] = [rr(5, 4), rr(3, 2), rr(4, 3), rr(6, 5), rr(7, 6), rr(3, 4), rr(2, 3), rr(5, 6)]

/** p. 88, ex. 8: C = f1·B, D = f2·B, A = f3·C with fractions */
export function anglesFractions(rng: Rng): Made {
  const ok: { f1: R; f2: R; f3: R; t: R; v: number[] }[] = []
  for (const f1 of F1) for (const f2 of F2) for (const f3 of F3) {
    const t = radd(radd(rr(1), f1), radd(f2, rmul(f1, f3)))
    const B = 360 * t[1] / t[0]
    const v = [rval(rmul(f1, f3)) * B, B, rval(f1) * B, rval(f2) * B]
    if (v.every((x) => Number.isInteger(Math.round(x * 1e6) / 1e6)) && fourOk(v)) ok.push({ f1, f2, f3, t, v: v.map((x) => Math.round(x)) })
  }
  const { f1, f2, f3, t, v } = pick(rng, ok)
  const c3 = rmul(f1, f3)
  return {
    text: `Calculați măsurile unghiurilor unui patrulater convex $ABCD$ ale cărui unghiuri verifică egalitățile: $${an('C')} = ${rtex(f1)} \\cdot ${an('B')}$; $${an('D')} = ${rtex(f2)} \\cdot ${an('B')}$; $${an('A')} = ${mix(f3)} \\cdot ${an('C')}$.`,
    solution: lines(
      `Notăm $${an('B')} = x$. Atunci $${an('C')} = ${rtex(f1)}x$, $${an('D')} = ${rtex(f2)}x$ și $${an('A')} = ${mix(f3)} \\cdot ${rtex(f1)}x = ${rtex(c3)}x$.`,
      `${SUM} $${rtex(c3)}x + x + ${rtex(f1)}x + ${rtex(f2)}x = 360^\\circ \\Rightarrow ${rtex(t)}x = 360^\\circ \\Rightarrow x = ${dg(v[1])}$.`,
      answer(['A', 'B', 'C', 'D'], v),
    ),
    verify: () => fourOk(v) && near(v[2], rval(f1) * v[1]) && near(v[3], rval(f2) * v[1]) && near(v[0], rval(f3) * v[2]),
    noFig: true,
  }
}

/** p. 88, ex. 9: four angles inversely proportional with decimals (finite and periodic) */
export function anglesInversePeriodic(rng: Rng): Made {
  for (;;) {
    const ns = [0, 0, 0, 0].map(() => pick(rng, INV_KEYS)), s = ns.reduce((a, b) => a + b, 0)
    if (new Set(ns).size < 3 || 360 % s || Math.max(...ns) * 2 >= s) continue
    const k = 360 / s, v = ns.map((n) => n * k)
    return {
      text: `Determinați măsurile unghiurilor unui patrulater convex $ABCD$, știind că sunt invers proporționale cu numerele ${and(ns.map((n) => `$${INV[n]}$`))}.`,
      solution: lines(
        `Scriem numerele ca fracții: $${invFrac(ns)}$.`,
        `Unghiurile sunt invers proporționale cu $${ns.map((n) => `\\frac{1}{${n}}`).join('$, $')}$, deci direct proporționale cu inversele lor, ${and(ns.map((n) => `$${n}$`))}: $${an('A')} = ${kt(ns[0])}$, $${an('B')} = ${kt(ns[1])}$, $${an('C')} = ${kt(ns[2])}$, $${an('D')} = ${kt(ns[3])}$.`,
        `${SUM} $${ns.map(kt).join(' + ')} = 360^\\circ \\Rightarrow ${kt(s)} = 360^\\circ \\Rightarrow k = ${dg(k)}$, deci ${answer(['A', 'B', 'C', 'D'], v)}`,
      ),
      verify: () => fourOk(v) && v.every((x, i) => near(x * (1 / ns[i]) * ns[0], v[0])),
      noFig: true,
    }
  }
}

// ───────────────────────────── lesson 1, level 2 ─────────────────────────────

/** p. 88, ex. 11: H the midpoint of AD, M the midpoint of DC, BH ⊥ AM: the trapezoid ACMN with two right angles */
export function orthoTrapezoid(rng: Rng): Made {
  const c = int(rng, 20, 70)
  const A: Pt = [0, 0], C: Pt = [0, 1], B: Pt = [Math.tan(rad(c)), 0]
  const dx = C[0] - B[0], dy = C[1] - B[1], tt = ((A[0] - B[0]) * dx + (A[1] - B[1]) * dy) / (dx * dx + dy * dy)
  const D: Pt = [B[0] + tt * dx, B[1] + tt * dy], H = mid(A, D), M = mid(D, C)
  const N: Pt = [M[0] - (M[1] - 0) * (H[0] - M[0]) / (H[1] - M[1]), 0]
  const P: Record<string, Pt> = { A, B, C, D, H, M, N }
  const v = [90, c, 180 - c, 90]
  return {
    text: `În triunghiul $ABC$, $AD \\perp BC$, $D \\in BC$ și $${an('C')} = ${dg(c)}$. Se știe că $H$ este mijlocul segmentului $AD$ și că $M$ este mijlocul segmentului $DC$, $BH \\perp AM$. Calculați măsurile unghiurilor patrulaterului $ACMN$, unde $MH \\cap AB = \\{N\\}$.`,
    solution: lines(
      `$HM$ este linie mijlocie în triunghiul $ADC$ ($H$ și $M$ sunt mijloacele laturilor $AD$ și $DC$), deci $HM \\parallel AC$, adică $MN \\parallel AC$.`,
      `În triunghiul $ABM$: $AD \\perp BM$ și $BH \\perp AM$, deci $H$ este ortocentrul și $MH \\perp AB$, adică $MN \\perp AB$.`,
      `Din $MN \\parallel AC$ și $MN \\perp AB$ rezultă $AC \\perp AB$: $${an('CAN')} = 90^\\circ$; și $${an('ANM')} = 90^\\circ$. Unghiurile $C$ și $M$ sunt interne de aceeași parte a secantei $CM$ față de paralelele $AC$ și $MN$: $${an('CMN')} = 180^\\circ - ${dg(c)} = ${dg(180 - c)}$.`,
      answer(['A', 'C', 'M', 'N'], v),
    ),
    verify: () => {
      const q = [A, C, M, N], bh = [H[0] - B[0], H[1] - B[1]], am = [M[0] - A[0], M[1] - A[1]]
      return fourOk(v) && near(bh[0] * am[0] + bh[1] * am[1], 0) && N[0] > 0 && N[0] < B[0] && matches(q, v)
    },
    fig: plane(P, 230, { s: 'A-B-C-A A-D B-H A-M N-M', ra: ['ADB'], dot: 'H' }),
  }
}

/** p. 88, ex. 12: B is k times A, C is the mean of the first two */
export function anglesTimesMean(rng: Rng): Made {
  for (;;) {
    const [p, q] = pick(rng, [[13, 5], [3, 2], [5, 2], [7, 2], [5, 4], [7, 4], [9, 4], [8, 3], [11, 5]] as const), t = int(rng, 4, 14)
    const a = q * t, b = p * t
    if ((a + b) % 2) continue
    const c = (a + b) / 2, d = 360 - a - b - c, v = [a, b, c, d]
    if (!fourOk(v)) continue
    return {
      text: `În patrulaterul convex $ABCD$, $${an('A')} = ${dg(a)}$, măsura unghiului $B$ este de $${mix(rr(p, q))}$ ori mai mare decât măsura unghiului $A$, iar măsura unghiului $C$ este egală cu media aritmetică a primelor două unghiuri. Aflați măsurile unghiurilor patrulaterului.`,
      solution: lines(
        `$${an('B')} = ${mix(rr(p, q))} \\cdot ${dg(a)} = ${dg(b)}$.`,
        `$${an('C')} = \\frac{${an('A')} + ${an('B')}}{2} = \\frac{${dg(a)} + ${dg(b)}}{2} = ${dg(c)}$.`,
        `${SUM} $${an('D')} = 360^\\circ - ${dg(a)} - ${dg(b)} - ${dg(c)} = ${dg(d)}$.`,
        answer(['A', 'B', 'C', 'D'], v),
      ),
      verify: () => fourOk(v) && near(v[1] * q, p * v[0]) && near(v[2] * 2, v[0] + v[1]),
      noFig: true,
    }
  }
}

/** p. 88, ex. 13: B = m·A, C a fraction of B, D ≡ C */
export function anglesChain(rng: Rng): Made {
  const ok: { m: number; p: number; q: number; v: number[] }[] = []
  for (let m = 2; m <= 4; m++) for (let q = 2; q <= 9; q++) for (let p = 1; p < q; p++) {
    if (gcd(p, q) !== 1) continue
    const t = 1 + m + (2 * m * p) / q, A = 360 / t, v = [A, m * A, (p * m * A) / q, (p * m * A) / q]
    if (v.every(Number.isInteger) && fourOk(v)) ok.push({ m, p, q, v })
  }
  const { m, p, q, v } = pick(rng, ok)
  return {
    text: `Calculați măsurile unghiurilor unui patrulater convex $ABCD$, știind că măsura unghiului $B$ este de $${m}$ ori mai mare decât măsura unghiului $A$, măsura unghiului $C$ este egală cu $\\frac{${p}}{${q}}$ din măsura unghiului $B$, iar $${an('D')} \\equiv ${an('C')}$.`,
    solution: lines(
      `Notăm $${an('A')} = x$. Atunci $${an('B')} = ${m}x$, $${an('C')} = \\frac{${p}}{${q}} \\cdot ${m}x = ${rtex(rr(p * m, q))}x$ și $${an('D')} = ${an('C')} = ${rtex(rr(p * m, q))}x$.`,
      `${SUM} $x + ${m}x + 2 \\cdot ${rtex(rr(p * m, q))}x = 360^\\circ \\Rightarrow ${rtex(radd(rr(1 + m), rr(2 * p * m, q)))}x = 360^\\circ \\Rightarrow x = ${dg(v[0])}$.`,
      answer(['A', 'B', 'C', 'D'], v),
    ),
    verify: () => fourOk(v) && v[1] === m * v[0] && v[2] * q === p * v[1] && v[2] === v[3],
    noFig: true,
  }
}

/** p. 88, ex. 16: A the mean of the other three (90°), B the mean of C and D, C a fraction of D */
export function meanChain(rng: Rng): Made {
  const ok: [number, number][] = []
  for (let q = 2; q <= 9; q++) for (let p = 1; p < q; p++) if (gcd(p, q) === 1 && (180 * q) % (p + q) === 0 && (180 * p) % (p + q) === 0) ok.push([p, q])
  const [p, q] = pick(rng, ok)
  const D = (180 * q) / (p + q), C = (180 * p) / (p + q), v = [90, 90, C, D]
  const frac = p === 1 && q === 2 ? 'jumătate din' : `$\\frac{${p}}{${q}}$ din`
  return {
    text: `Aflați măsurile unghiurilor unui patrulater convex $ABCD$ în care măsura unghiului $A$ este media aritmetică a celorlalte trei măsuri, măsura unghiului $B$ este media aritmetică a măsurilor unghiurilor $C$ și $D$, iar măsura unghiului $C$ este ${frac} măsura unghiului $D$.`,
    solution: lines(
      `$${an('A')} = \\frac{${an('B')} + ${an('C')} + ${an('D')}}{3}$, deci $${an('B')} + ${an('C')} + ${an('D')} = 3 \\cdot ${an('A')}$. ${SUM} $4 \\cdot ${an('A')} = 360^\\circ$, deci $${an('A')} = 90^\\circ$ și $${an('B')} + ${an('C')} + ${an('D')} = 270^\\circ$.`,
      `$${an('B')} = \\frac{${an('C')} + ${an('D')}}{2}$, deci $${an('C')} + ${an('D')} = 2 \\cdot ${an('B')}$ și $3 \\cdot ${an('B')} = 270^\\circ$: $${an('B')} = 90^\\circ$ și $${an('C')} + ${an('D')} = 180^\\circ$.`,
      `$${an('C')} = \\frac{${p}}{${q}} \\cdot ${an('D')}$, deci $\\frac{${p}}{${q}} \\cdot ${an('D')} + ${an('D')} = 180^\\circ \\Rightarrow \\frac{${p + q}}{${q}} \\cdot ${an('D')} = 180^\\circ \\Rightarrow ${an('D')} = ${dg(D)}$ și $${an('C')} = ${dg(C)}$.`,
      answer(['A', 'B', 'C', 'D'], v),
    ),
    verify: () => fourOk(v) && near(v[0], (v[1] + v[2] + v[3]) / 3) && near(v[1], (v[2] + v[3]) / 2) && near(v[2] * q, p * v[3]),
    noFig: true,
  }
}

/** p. 89, ex. 18: the angles of ABC inversely proportional to 1/a, 1/b, 1/c; the parallel through A and the perpendicular in C meet in M */
export function triangleInverse(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 2, 6), b = int(rng, 2, 6), c = int(rng, 2, 6), s = a + b + c
    if (180 % s || new Set([a, b, c]).size < 2 || gcd(gcd(a, b), c) !== 1) continue
    const k = 180 / s, beta = b * k, gamma = c * k
    if (gamma >= 90) continue
    const { P, q, v } = rightTrapezoid(beta, gamma, 'M')
    return {
      text: `Măsurile unghiurilor $A$, $B$ și $C$ ale triunghiului $ABC$ sunt invers proporționale cu numerele $\\frac{1}{${a}}$, $\\frac{1}{${b}}$ și $\\frac{1}{${c}}$. Paralela prin $A$ la latura $BC$ intersectează perpendiculara în $C$ pe $BC$ în punctul $M$. Calculați măsurile unghiurilor patrulaterului convex $ABCM$.`,
      solution: lines(
        `Unghiurile sunt invers proporționale cu $\\frac{1}{${a}}$, $\\frac{1}{${b}}$, $\\frac{1}{${c}}$, deci direct proporționale cu $${a}$, $${b}$, $${c}$: $${an('A')} = ${kt(a)}$, $${an('B')} = ${kt(b)}$, $${an('C')} = ${kt(c)}$.`,
        `$${kt(s)} = 180^\\circ \\Rightarrow k = ${dg(k)}$, deci $${an('ABC')} = ${dg(beta)}$ și $${an('ACB')} = ${dg(gamma)}$.`,
        `$CM \\perp BC \\Rightarrow ${an('BCM')} = 90^\\circ$; $AM \\parallel BC$ și $CM \\perp BC$ dau $${an('AMC')} = 90^\\circ$. $AM \\parallel BC$ cu secanta $AB$: $${an('MAB')} = 180^\\circ - ${dg(beta)} = ${dg(180 - beta)}$.`,
        answer(['A', 'B', 'C', 'M'], v),
      ),
      verify: () => fourOk(v) && matches(q, v) && near(angleAt(P.C, P.A, P.B), gamma),
      fig: plane(P, 220, { s: 'A-B-C-M-A', ra: ['BCM'] }),
    }
  }
}

/** p. 89, ex. 19: ∢A given, B, C, D inversely proportional with decimals */
export function inverseThree(rng: Rng): Made {
  for (;;) {
    const ns = [0, 0, 0].map(() => pick(rng, INV_KEYS)), s = ns.reduce((a, b) => a + b, 0), k = int(rng, 3, 30)
    const v = [360 - s * k, ...ns.map((n) => n * k)]
    if (new Set(ns).size < 3 || !fourOk(v) || v[0] < 30 || v[0] === 90) continue
    return {
      text: `În patrulaterul convex $ABCD$, $${an('A')} = ${dg(v[0])}$, iar măsurile unghiurilor $B$, $C$ și $D$ sunt invers proporționale cu numerele ${and(ns.map((n) => `$${INV[n]}$`))}. Calculați măsurile unghiurilor patrulaterului $ABCD$.`,
      solution: lines(
        `$${invFrac(ns)}$, deci unghiurile $B$, $C$, $D$ sunt direct proporționale cu ${and(ns.map((n) => `$${n}$`))}: $${an('B')} = ${kt(ns[0])}$, $${an('C')} = ${kt(ns[1])}$, $${an('D')} = ${kt(ns[2])}$.`,
        `${SUM} $${an('B')} + ${an('C')} + ${an('D')} = 360^\\circ - ${dg(v[0])} = ${dg(360 - v[0])}$, deci $${kt(s)} = ${dg(360 - v[0])} \\Rightarrow k = ${dg(k)}$.`,
        answer(['A', 'B', 'C', 'D'], v),
      ),
      verify: () => fourOk(v) && ns.every((n, i) => near(v[i + 1] / n, k)),
      noFig: true,
    }
  }
}

/** p. 89, ex. 20: the angles at the diagonal BD */
export function diagonalAngles(rng: Rng): Made {
  for (;;) {
    const al = int(rng, 70, 130), x = int(rng, 15, 60), y = int(rng, 20, 70), w = int(rng, 15, 70)
    const abd = 180 - al - x
    if (abd < 10 || abd > 70) continue
    const beta = abd + w, cc = 180 - w - y
    if (cc < 20 || x + y >= 180 || beta >= 180) continue
    const D: Pt = [0, 0], B: Pt = [1, 0]
    const ad = Math.sin(rad(abd)) / Math.sin(rad(al)), dc = Math.sin(rad(w)) / Math.sin(rad(w + y))
    const A: Pt = [ad * Math.cos(rad(x)), ad * Math.sin(rad(x))], C: Pt = [dc * Math.cos(rad(y)), -dc * Math.sin(rad(y))]
    const v = [al, beta, cc, x + y]
    return {
      text: `În patrulaterul convex $ABCD$ se dau: $${an('BAD')} = ${dg(al)}$, $${an('ABC')} = ${dg(beta)}$, $${an('ADB')} = ${dg(x)}$ și $${an('BDC')} = ${dg(y)}$. Calculați măsurile unghiurilor $DBC$, $ABD$, $ADC$, $C$.`,
      solution: lines(
        `În triunghiul $ABD$: $${an('ABD')} = 180^\\circ - ${dg(al)} - ${dg(x)} = ${dg(abd)}$.`,
        `$${an('DBC')} = ${an('ABC')} - ${an('ABD')} = ${dg(beta)} - ${dg(abd)} = ${dg(w)}$ și $${an('ADC')} = ${an('ADB')} + ${an('BDC')} = ${dg(x)} + ${dg(y)} = ${dg(x + y)}$.`,
        `În triunghiul $BDC$: $${an('C')} = 180^\\circ - ${dg(w)} - ${dg(y)} = ${dg(cc)}$.`,
        `Deci $${an('DBC')} = ${dg(w)}$, $${an('ABD')} = ${dg(abd)}$, $${an('ADC')} = ${dg(x + y)}$, $${an('C')} = ${dg(cc)}$.`,
      ),
      verify: () => fourOk(v) && matches([A, B, C, D], v) && near(angleAt(B, A, D), abd) && near(angleAt(B, D, C), w),
      fig: plane({ A, B, C, D }, 220, { s: 'A-B-C-D-A B-D' }),
    }
  }
}

/** p. 89, ex. 21: NP = 2·MN (or 2·MP), the isosceles triangle MQP with the obtuse angle at Q */
export function isoscelesRight(rng: Rng): Made {
  const byMN = rng() < 0.5, n = byMN ? 60 : 30
  const y = 2 * int(rng, 46, 75), b = (180 - y) / 2
  const py = Math.tan(rad(n)), M: Pt = [0, 0], N: Pt = [1, 0], Pp: Pt = [0, py], Qp: Pt = [-(py / 2) * Math.tan(rad(b)), py / 2]
  const v = [90 + b, n, 90 - n + b, y]
  const [small, mp] = byMN ? ['MN', 'MPN'] : ['MP', 'MNP']
  return {
    text: `În patrulaterul convex $MNPQ$ se știe că $NP = 2 \\cdot ${small}$, triunghiul $MQP$ este isoscel, triunghiul $MNP$ este dreptunghic, $${an('MQP')} = ${dg(y)}$ și $${an('PMN')} = 90^\\circ$. Calculați măsurile unghiurilor $QMN$, $MNP$ și, respectiv, $QPN$.`,
    solution: lines(
      `Triunghiul $MNP$ este dreptunghic în $M$ și cateta $${small}$ este jumătate din ipotenuza $NP$, deci unghiul opus ei are $30^\\circ$: $${an(mp)} = 30^\\circ$, iar celălalt unghi ascuțit are $60^\\circ$. Deci $${an('MNP')} = ${dg(n)}$ și $${an('MPN')} = ${dg(90 - n)}$.`,
      `Unghiul $MQP$ de $${dg(y)}$ este obtuz, deci este unghiul de la vârful triunghiului isoscel $MQP$: $${an('QMP')} = ${an('QPM')} = \\frac{180^\\circ - ${dg(y)}}{2} = ${dg(b)}$.`,
      `$${an('QMN')} = ${an('QMP')} + ${an('PMN')} = ${dg(b)} + 90^\\circ = ${dg(90 + b)}$ și $${an('QPN')} = ${an('QPM')} + ${an('MPN')} = ${dg(b)} + ${dg(90 - n)} = ${dg(90 - n + b)}$.`,
      `Deci $${an('QMN')} = ${dg(90 + b)}$, $${an('MNP')} = ${dg(n)}$, $${an('QPN')} = ${dg(90 - n + b)}$.`,
    ),
    verify: () => fourOk(v) && matches([M, N, Pp, Qp], v) && near(dist(N, Pp), 2 * (byMN ? dist(M, N) : dist(M, Pp))) && near(dist(Qp, M), dist(Qp, Pp)),
    fig: plane({ M, N, P: Pp, Q: Qp }, 220, { s: 'M-N-P-Q-M M-P', ra: ['PMN'] }),
  }
}

/** a quadrilateral from a diagonal UV = d and the sides of the two triangles on it (the apex X above, Y below) */
function twoTriangles(d: number, s1: number, s2: number, t1: number, t2: number): { U: Pt; V: Pt; X: Pt; Y: Pt } | undefined {
  const xx = (s1 * s1 + d * d - s2 * s2) / (2 * d), yx = (t1 * t1 + d * d - t2 * t2) / (2 * d)
  const xh = s1 * s1 - xx * xx, yh = t1 * t1 - yx * yx
  if (xh < 0.5 || yh < 0.5) return undefined
  return { U: [0, 0], V: [d, 0], X: [xx, Math.sqrt(xh)], Y: [yx, -Math.sqrt(yh)] }
}

/** p. 89, ex. 22 and 23: the perimeters of the two triangles of a diagonal and the perimeter of the quadrilateral */
export function diagonalSums(rng: Rng): Made {
  const byNQ = rng() < 0.5
  for (;;) {
    const d = int(rng, 6, 20), a = int(rng, 4, 20), e = int(rng, 4, 20), b = int(rng, 4, 20), c = int(rng, 4, 20)
    if (a + e <= d || b + c <= d || Math.abs(a - e) >= d || Math.abs(b - c) >= d) continue
    const T = twoTriangles(d, a, e, b, c)
    if (!T) continue
    const poly: Pt[] = byNQ ? [T.X, T.U, T.Y, T.V] : [T.U, T.X, T.V, T.Y]
    if (!convex(poly)) continue
    const P = a + b + c + e, P1 = a + e + d, P2 = b + c + d
    const names = byNQ ? { M: T.X, N: T.U, P: T.Y, Q: T.V } : { M: T.U, N: T.X, P: T.V, Q: T.Y }
    if (byNQ) {
      return {
        text: `Fie $MNPQ$ un patrulater convex. Perimetrul triunghiului $MNQ$ este egal cu $${P1}$ cm și $\\mathcal{P}_{QNP} = ${P2}$ cm. Aflați lungimea diagonalei $NQ$, știind că $\\mathcal{P}_{MNPQ} = ${P}$ cm.`,
        solution: lines(
          `$\\mathcal{P}_{MNQ} = MN + NQ + QM$ și $\\mathcal{P}_{QNP} = QN + NP + PQ$. Adunând: $\\mathcal{P}_{MNQ} + \\mathcal{P}_{QNP} = (MN + NP + PQ + QM) + 2 \\cdot NQ = \\mathcal{P}_{MNPQ} + 2 \\cdot NQ$.`,
          `$${P1} + ${P2} = ${P} + 2 \\cdot NQ \\Rightarrow 2 \\cdot NQ = ${P1 + P2 - P} \\Rightarrow NQ = ${d}$ cm.`,
        ),
        verify: () => near(dist(names.N, names.Q), d) && near(dist(names.M, names.N) + dist(names.N, names.P) + dist(names.P, names.Q) + dist(names.Q, names.M), P) && P1 + P2 - P === 2 * d,
        fig: plane(names, 220, { s: 'M-N-P-Q-M N-Q' }),
      }
    }
    return {
      text: `Patrulaterul convex $MNPQ$ are perimetrul egal cu $${P}$ cm. Triunghiul $MNP$ are perimetrul egal cu $${P1}$ cm. Știind că diagonala $MP = ${d}$ cm, aflați perimetrul triunghiului $MQP$.`,
      solution: lines(
        `$\\mathcal{P}_{MNP} = MN + NP + MP$ și $\\mathcal{P}_{MQP} = MQ + QP + MP$, iar $\\mathcal{P}_{MNPQ} = MN + NP + PQ + QM$. Deci $\\mathcal{P}_{MNP} + \\mathcal{P}_{MQP} = \\mathcal{P}_{MNPQ} + 2 \\cdot MP$.`,
        `$\\mathcal{P}_{MQP} = ${P} + 2 \\cdot ${d} - ${P1} = ${P2}$ cm.`,
      ),
      verify: () => near(dist(names.M, names.P), d) && near(dist(names.M, names.Q) + dist(names.Q, names.P) + d, P2) && P + 2 * d - P1 === P2,
      fig: plane(names, 220, { s: 'M-N-P-Q-M M-P' }),
    }
  }
}

/** p. 89, ex. 24: N the mean of M and P, P the mean of N and Q, N = p/q of P */
export function consecutiveMeans(rng: Rng): Made {
  const ok: { p: number; q: number; v: number[] }[] = []
  for (let q = 3; q <= 20; q++) for (let p = 1; p < q; p++) {
    if (gcd(p, q) !== 1 || (180 * q) % (p + q)) continue
    const P = (180 * q) / (p + q), N = (P * p) / q, v = [2 * N - P, N, P, 2 * P - N]
    if (Number.isInteger(N) && fourOk(v) && 2 * p > q) ok.push({ p, q, v })
  }
  const { p, q, v } = pick(rng, ok)
  return {
    text: `Aflați măsurile unghiurilor unui patrulater convex $MNPQ$ în care măsura unghiului $N$ este media aritmetică a măsurilor unghiurilor $M$ și $P$, măsura unghiului $P$ este media aritmetică a unghiurilor $N$ și $Q$, iar măsura unghiului $N$ este egală cu $\\frac{${p}}{${q}}$ din măsura unghiului $P$.`,
    solution: lines(
      `$${an('M')} + ${an('P')} = 2 \\cdot ${an('N')}$ și $${an('N')} + ${an('Q')} = 2 \\cdot ${an('P')}$. Adunând: $${an('M')} + ${an('N')} + ${an('P')} + ${an('Q')} = 2 \\cdot (${an('N')} + ${an('P')})$, iar suma este $360^\\circ$, deci $${an('N')} + ${an('P')} = 180^\\circ$.`,
      `$${an('N')} = \\frac{${p}}{${q}} \\cdot ${an('P')}$, deci $\\frac{${p + q}}{${q}} \\cdot ${an('P')} = 180^\\circ \\Rightarrow ${an('P')} = ${dg(v[2])}$ și $${an('N')} = ${dg(v[1])}$.`,
      `$${an('M')} = 2 \\cdot ${dg(v[1])} - ${dg(v[2])} = ${dg(v[0])}$ și $${an('Q')} = 2 \\cdot ${dg(v[2])} - ${dg(v[1])} = ${dg(v[3])}$.`,
      answer(['M', 'N', 'P', 'Q'], v),
    ),
    verify: () => fourOk(v) && near(v[1], (v[0] + v[2]) / 2) && near(v[2], (v[1] + v[3]) / 2) && near(v[1] * q, p * v[2]),
    noFig: true,
  }
}

// ───────────────────────────── lesson 1, level 3 ─────────────────────────────

const PERIODIC: { s: string; r: R; conv: string }[] = [
  { s: '1{,}25', r: rr(5, 4), conv: '\\frac{125}{100} = \\frac{5}{4}' },
  { s: '1{,}5', r: rr(3, 2), conv: '\\frac{15}{10} = \\frac{3}{2}' },
  { s: '0{,}75', r: rr(3, 4), conv: '\\frac{3}{4}' },
  { s: '0{,}(6)', r: rr(2, 3), conv: '\\frac{6}{9} = \\frac{2}{3}' },
  { s: '0{,}(3)', r: rr(1, 3), conv: '\\frac{3}{9} = \\frac{1}{3}' },
  { s: '0{,}1(6)', r: rr(1, 6), conv: '\\frac{16 - 1}{90} = \\frac{15}{90} = \\frac{1}{6}' },
  { s: '0{,}8(3)', r: rr(5, 6), conv: '\\frac{83 - 8}{90} = \\frac{75}{90} = \\frac{5}{6}' },
  { s: '1{,}(3)', r: rr(4, 3), conv: '1 + \\frac{3}{9} = \\frac{4}{3}' },
  { s: '0{,}(1)', r: rr(1, 9), conv: '\\frac{1}{9}' },
  { s: '0{,}(8)', r: rr(8, 9), conv: '\\frac{8}{9}' },
  { s: '0{,}2', r: rr(1, 5), conv: '\\frac{2}{10} = \\frac{1}{5}' },
  { s: '0{,}1(3)', r: rr(2, 15), conv: '\\frac{13 - 1}{90} = \\frac{12}{90} = \\frac{2}{15}' },
]

/** p. 88, ex. 17: A = a·C, C = b·B, D = d·B with periodic decimals */
export function anglesPeriodicCoeff(rng: Rng): Made {
  const ok: { a: number; b: number; d: number; v: number[] }[] = []
  PERIODIC.forEach((_, a) => PERIODIC.forEach((_2, b) => PERIODIC.forEach((_3, d) => {
    const ra = PERIODIC[a], rb = PERIODIC[b], rd = PERIODIC[d]
    if ([ra, rb, rd].filter((x) => x.s.includes('(')).length < 2) return
    const t = radd(radd(rr(1), rb.r), radd(rmul(ra.r, rb.r), rd.r)), B = (360 * t[1]) / t[0]
    const v = [rval(ra.r) * rval(rb.r) * B, B, rval(rb.r) * B, rval(rd.r) * B]
    if (v.every(half) && fourOk(v) && !v.every((x) => x === v[0])) ok.push({ a, b, d, v: v.map((x) => Math.round(x * 2) / 2) })
  })))
  const { a, b, d, v } = pick(rng, ok)
  const ra = PERIODIC[a], rb = PERIODIC[b], rd = PERIODIC[d]
  const t = radd(radd(rr(1), rb.r), radd(rmul(ra.r, rb.r), rd.r)), cab = rmul(ra.r, rb.r)
  return {
    text: `Calculați măsurile unghiurilor patrulaterului convex $ABCD$, știind că: $${an('A')} = ${ra.s} \\cdot ${an('C')}$; $${an('C')} = ${rb.s} \\cdot ${an('B')}$ și $${an('D')} = ${rd.s} \\cdot ${an('B')}$.`,
    solution: lines(
      `Scriem numerele ca fracții: $${ra.s} = ${ra.conv}$, $${rb.s} = ${rb.conv}$, $${rd.s} = ${rd.conv}$.`,
      `Notăm $${an('B')} = x$. Atunci $${an('C')} = ${rtex(rb.r)}x$, $${an('D')} = ${rtex(rd.r)}x$ și $${an('A')} = ${rtex(ra.r)} \\cdot ${rtex(rb.r)}x = ${rtex(cab)}x$.`,
      `${SUM} $${rtex(cab)}x + x + ${rtex(rb.r)}x + ${rtex(rd.r)}x = 360^\\circ \\Rightarrow ${rtex(t)}x = 360^\\circ \\Rightarrow x = ${dg(v[1])}$.`,
      answer(['A', 'B', 'C', 'D'], v),
    ),
    verify: () => fourOk(v) && near(v[0], rval(ra.r) * v[2]) && near(v[2], rval(rb.r) * v[1]) && near(v[3], rval(rd.r) * v[1]),
    noFig: true,
  }
}

/** p. 89, ex. 25 and 26: the kite (two pairs of consecutive congruent sides), and the one with two right angles */
export function kiteAngles(rng: Rng): Made {
  const right = rng() < 0.4
  let n: number, q: number
  if (right) { q = 2 * int(rng, 25, 65); n = 180 - q } else {
    do { n = int(rng, 40, 140); q = int(rng, 40, 140) } while ((n + q) % 2 || n + q > 290 || n + q < 60)
  }
  const ny = 1 / Math.tan(rad(n / 2)), qy = 1 / Math.tan(rad(q / 2))
  const M: Pt = [-1, 0], N: Pt = [0, ny], Pp: Pt = [1, 0], Q: Pt = [0, -qy]
  const m = (360 - n - q) / 2, v = [m, n, m, q]
  const fig = plane({ M, N, P: Pp, Q }, 200, right ? { s: 'M-N-P-Q-M N-Q', ra: ['NMQ', 'NPQ'] } : { s: 'M-N-P-Q-M N-Q' })
  if (right) {
    return {
      text: `În patrulaterul convex $MNPQ$, unghiurile $M$ și $P$ sunt drepte, $MQ \\equiv PQ$ și $${an('MQP')} = ${dg(q)}$. Aflați măsurile unghiurilor $MNP$, $MQN$ și $MNQ$ și arătați că $MN \\equiv PN$.`,
      solution: lines(
        `Triunghiurile dreptunghice $MQN$ și $PQN$ au ipotenuza $QN$ comună și catetele $MQ$ și $PQ$ congruente, deci sunt congruente (cazul IC): $MN = PN$ și $${an('MQN')} = ${an('PQN')}$, adică $QN$ este bisectoarea unghiului $MQP$.`,
        `$${an('MQN')} = ${dg(q)} : 2 = ${dg(q / 2)}$ și $${an('MNQ')} = 90^\\circ - ${dg(q / 2)} = ${dg(90 - q / 2)}$.`,
        `$${an('MNP')} = 2 \\cdot ${an('MNQ')} = ${dg(180 - q)}$ (sau $360^\\circ - 90^\\circ - 90^\\circ - ${dg(q)} = ${dg(180 - q)}$).`,
      ),
      verify: () => fourOk(v) && matches([M, N, Pp, Q], v) && near(angleAt(N, M, Q), 90 - q / 2) && near(dist(M, N), dist(Pp, N)) && near(90 - q / 2 + 90 - q / 2, n),
      fig,
    }
  }
  return {
    text: `În patrulaterul convex $MNPQ$ avem două perechi de laturi consecutive congruente: $MN \\equiv NP$ și $PQ \\equiv QM$. Se știe că $${an('MNP')} = ${dg(n)}$ și $${an('MQP')} = ${dg(q)}$. Aflați măsurile unghiurilor $M$ și $P$ și măsurile unghiurilor $MNQ$ și $MQN$.`,
    solution: lines(
      `Triunghiurile $MNQ$ și $PNQ$ au $MN = NP$, $MQ = PQ$ și latura $NQ$ comună, deci sunt congruente (LLL). Rezultă $${an('NMQ')} = ${an('NPQ')}$ și $${an('MNQ')} = ${an('PNQ')}$, $${an('MQN')} = ${an('PQN')}$: $NQ$ este bisectoarea unghiurilor $MNP$ și $MQP$.`,
      `$${an('MNQ')} = ${dg(n)} : 2 = ${dg(n / 2)}$ și $${an('MQN')} = ${dg(q)} : 2 = ${dg(q / 2)}$.`,
      `${SUM} $2 \\cdot ${an('M')} = 360^\\circ - ${dg(n)} - ${dg(q)} = ${dg(360 - n - q)}$, deci $${an('M')} = ${an('P')} = ${dg(m)}$.`,
    ),
    verify: () => fourOk(v) && matches([M, N, Pp, Q], v) && near(dist(M, N), dist(Pp, N)) && near(dist(M, Q), dist(Pp, Q)) && near(angleAt(N, M, Q), n / 2) && near(angleAt(Q, M, N), q / 2),
    fig,
  }
}

// ───────────────────────────── lesson 2: figures ─────────────────────────────

/** ABCD with AB = 5 (drawn) along the bottom, AD in the ratio of the sides, the angle A in degrees */
function pgPts(ab: number, ad: number, angA: number): Record<string, Pt> {
  const r = clamp(ad / ab, 0.35, 1.2) * 5, t = rad(angA)
  const D: Pt = [r * Math.cos(t), r * Math.sin(t)]
  return { A: [0, 0], B: [5, 0], C: [5 + D[0], D[1]], D }
}
const PG = 'Fie $ABCD$ un paralelogram'

/** the parallelogram of the diagonals p = AC, q = BD that cross at the angle φ */
function diagPg(p: number, q: number, phi: number): Record<string, Pt> {
  const D: Pt = [(q / 2) * Math.cos(rad(phi)), (q / 2) * Math.sin(rad(phi))]
  return { A: [-p / 2, 0], B: [-D[0], -D[1]], C: [p / 2, 0], D, O: [0, 0] }
}

// ───────────────────────────── lesson 2, level 1 ─────────────────────────────

/** p. 90, ex. 3: the perimeter of the parallelogram and of a triangle of the diagonal: the diagonal */
export function diagonalFromPerimeters(rng: Rng): Made {
  for (;;) {
    const a = int(rng, 6, 30), b = int(rng, 5, 25), d = int(rng, 4, 40)
    if (a === b || d >= a + b || d <= Math.abs(a - b)) continue
    const P = 2 * (a + b), T = a + b + d, diag = rng() < 0.5 ? 'AC' : 'BD'
    const cosA = (diag === 'BD' ? a * a + b * b - d * d : d * d - a * a - b * b) / (2 * a * b), sinA = Math.sqrt(1 - cosA * cosA)
    const Bp: Pt = [a, 0], Dp: Pt = [b * cosA, b * sinA], Cp: Pt = [a + Dp[0], Dp[1]]
    return {
      text: `Perimetrul unui paralelogram $ABCD$ este egal cu $${P}$ cm, iar perimetrul unuia dintre triunghiurile în care diagonala $${diag}$ împarte paralelogramul este egal cu $${T}$ cm. Aflați lungimea diagonalei $${diag}$.`,
      solution: lines(
        `Laturile opuse ale paralelogramului sunt congruente, deci $P_{ABCD} = 2 \\cdot (AB + BC)$ și $AB + BC = ${P} : 2 = ${P / 2}$ cm.`,
        `Perimetrul triunghiului este suma a două laturi consecutive ale paralelogramului și a diagonalei: $${T} = ${P / 2} + ${diag}$.`,
        `$${diag} = ${T} - ${P / 2} = ${d}$ cm.`,
      ),
      verify: () => near(diag === 'BD' ? dist(Bp, Dp) : dist([0, 0], Cp), d) && T - P / 2 === d && 2 * (a + b) === P,
      fig: plane({ A: [0, 0], B: Bp, C: Cp, D: Dp }, 200, { s: `A-B-C-D-A ${diag[0]}-${diag[1]}` }),
    }
  }
}

/** p. 90, ex. 4: the perimeter from two sides in different units */
export function unitsPerimeter(rng: Rng): Made {
  const big = pick(rng, [['dm', 10], ['m', 100]] as const)
  const p = int(rng, 2, 9), q = big[1] === 10 ? int(rng, 11, 60) : int(rng, 11, 90)
  const P = 2 * (big[1] * p + q)
  return {
    text: `Calculați perimetrul unui paralelogram $MNPQ$, știind că $MN = ${p}$ ${big[0]} și $MQ = ${q}$ cm.`,
    solution: lines(
      `Transformăm în aceeași unitate: $MN = ${p}$ ${big[0]} $= ${p} \\cdot ${big[1]} = ${p * big[1]}$ cm.`,
      `Laturile opuse sunt congruente: $P_{MNPQ} = 2 \\cdot (MN + MQ) = 2 \\cdot (${p * big[1]} + ${q}) = ${P}$ cm.`,
    ),
    verify: () => P === 2 * (p * big[1] + q) && (big[1] === 10 ? p * 10 : p * 100) === p * big[1],
    noFig: true,
  }
}

/** p. 90, ex. 5 and 10: a diagonal perpendicular to a side and the angle of 60° */
export function rightDiagonalPerimeter(rng: Rng): Made {
  const mode = int(rng, 0, 2)
  const k = int(rng, 3, 20)
  let ab: number, ad: number, cond: string, work: string, ra: string
  if (mode === 0) {
    ad = k; ab = 2 * k; cond = `$AB = ${ab}$ cm, $${an('A')} = 60^\\circ$ și $BD \\perp AD$`; ra = 'ADB'
    work = `În triunghiul $ABD$, dreptunghic în $D$, $${an('ABD')} = 90^\\circ - 60^\\circ = 30^\\circ$, deci $AD = \\frac{AB}{2} = ${ad}$ cm (cateta opusă unghiului de $30^\\circ$ este jumătate din ipotenuză).`
  } else if (mode === 1) {
    ad = k; ab = 2 * k; cond = `$AD = ${ad}$ cm, $${an('BAD')} = 60^\\circ$ și $AD \\perp BD$`; ra = 'ADB'
    work = `În triunghiul $ABD$, dreptunghic în $D$, $${an('ABD')} = 30^\\circ$, deci cateta $AD$ este jumătate din ipotenuza $AB$: $AB = 2 \\cdot ${ad} = ${ab}$ cm.`
  } else {
    ab = k; ad = 2 * k; cond = `$AB = ${ab}$ cm, $${an('A')} = 60^\\circ$ și $BD \\perp AB$`; ra = 'ABD'
    work = `În triunghiul $ABD$, dreptunghic în $B$, $${an('ADB')} = 90^\\circ - 60^\\circ = 30^\\circ$, deci $AB = \\frac{AD}{2}$ și $AD = 2 \\cdot ${ab} = ${ad}$ cm.`
  }
  const P = 2 * (ab + ad)
  const A: Pt = [0, 0], B: Pt = [ab, 0], D: Pt = [ad * Math.cos(rad(60)), ad * Math.sin(rad(60))], C: Pt = [B[0] + D[0], D[1]]
  return {
    text: `Calculați perimetrul paralelogramului $ABCD$, dacă ${cond}.`,
    solution: lines(work, `$P_{ABCD} = 2 \\cdot (AB + AD) = 2 \\cdot (${ab} + ${ad}) = ${P}$ cm.`),
    verify: () => {
      const bd = mode === 2 ? dist(B, D) : dist(B, D)
      const perp = mode === 2 ? (B[0] - A[0]) * (D[0] - B[0]) + (B[1] - A[1]) * (D[1] - B[1]) : (D[0] - A[0]) * (B[0] - D[0]) + (D[1] - A[1]) * (B[1] - D[1])
      return near(perp, 0) && bd > 0 && near(2 * (dist(A, B) + dist(A, D)), P)
    },
    fig: plane({ A, B, C, D }, 200, { s: 'A-B-C-D-A B-D', ra: [ra], ang: ['DAB'] }),
  }
}

/** p. 90, ex. 6: the equilateral triangle MNP, the parallelogram MRQS inscribed */
export function equilateralParallelogram(rng: Rng): Made {
  const p10 = int(rng, 100, 600), a = p10 / 20, P = p10 / 10, T = (3 * P) / 2
  const t = pick(rng, [0.3, 0.4, 0.6, 0.7])
  const M: Pt = [0, 0], N: Pt = [1, 0], Pp: Pt = [0.5, Math.sqrt(3) / 2]
  const Q = along(N, Pp, t), R = along(N, M, t), S = along(M, Pp, t)
  const sc = 220
  return {
    text: `Fie $MNP$ un triunghi echilateral și punctul $Q$ situat pe latura $NP$. Dacă $RQ \\parallel MP$, $R \\in MN$ și $QS \\parallel MN$, $S \\in MP$, iar perimetrul paralelogramului $MRQS$ este $${num(P)}$ cm, calculați perimetrul triunghiului $MNP$.`,
    solution: lines(
      `$RQ \\parallel MP$ dă $${an('NRQ')} = ${an('NMP')} = 60^\\circ$ și $${an('NQR')} = ${an('NPM')} = 60^\\circ$, deci triunghiul $NRQ$ este echilateral: $RQ = NR$. Cum $MRQS$ este paralelogram, $MS = RQ$ și $MR = QS$.`,
      `$P_{MRQS} = 2 \\cdot (MR + RQ) = 2 \\cdot (MR + NR) = 2 \\cdot MN$, deci $MN = ${num(P)} : 2 = ${num(a)}$ cm.`,
      `$P_{MNP} = 3 \\cdot MN = 3 \\cdot ${num(a)} = ${num(T)}$ cm.`,
    ),
    verify: () => {
      const per = (dist(M, R) + dist(R, Q) + dist(Q, S) + dist(S, M)) * a
      return near(per, P) && near((dist(M, N) + dist(N, Pp) + dist(Pp, M)) * a, T) && near(dist(R, Q), dist(M, S)) && near(dist(M, R), dist(Q, S))
    },
    fig: plane({ M, N, P: Pp, Q, R, S }, sc, { s: 'M-N-P-M R-Q Q-S' }),
  }
}

/** p. 90, ex. 11 b) and d): two consecutive angles inversely proportional with decimals */
export function inversePgAngles(rng: Rng): Made {
  const vs = ['A', 'B', 'C', 'D']
  for (;;) {
    const m = pick(rng, INV_KEYS), n = pick(rng, INV_KEYS)
    if (m === n || 180 % (m + n)) continue
    const i = int(rng, 0, 3), X = vs[i], Y = vs[(i + 1) % 4], t = 180 / (m + n), x = m * t, y = n * t
    const A = i % 2 === 0 ? x : y
    return {
      text: `${PG}. Calculați măsurile unghiurilor paralelogramului, știind că măsurile unghiurilor $${X}$ și $${Y}$ sunt invers proporționale cu numerele $${INV[m]}$ și $${INV[n]}$.`,
      solution: lines(
        `$${invFrac([m, n])}$, deci unghiurile $${X}$ și $${Y}$ sunt direct proporționale cu $${m}$ și $${n}$: $${an(X)} = ${kt(m)}$, $${an(Y)} = ${kt(n)}$.`,
        `Unghiurile consecutive ale paralelogramului sunt suplementare: $${kt(m)} + ${kt(n)} = 180^\\circ \\Rightarrow ${kt(m + n)} = 180^\\circ \\Rightarrow k = ${dg(t)}$, deci $${an(X)} = ${dg(x)}$ și $${an(Y)} = ${dg(y)}$.`,
        `Unghiurile opuse sunt congruente: $${an('A')} = ${an('C')} = ${dg(A)}$, $${an('B')} = ${an('D')} = ${dg(180 - A)}$.`,
      ),
      verify: () => near(x + y, 180) && near(x * n, y * m) && x > 0 && y > 0,
      fig: plane(pgPts(6, 4, A === 90 ? 80 : A), 200, { s: 'A-B-C-D-A' }),
    }
  }
}

/** p. 90, ex. 12: AD ⊥ AC and DC = 2·AD, or ∢ACD given */
export function perpendicularDiagonal(rng: Rng): Made {
  const byDC = rng() < 0.5
  const x = byDC ? 30 : pick(rng, [15, 20, 25, 35, 40, 50, 55, 60, 65, 70, 75])
  const t = Math.tan(rad(x)), A: Pt = [0, 0], D: Pt = [0, t], C: Pt = [1, 0], B: Pt = [1, -t]
  const v = [90 + x, 90 - x, 90 + x, 90 - x]
  return {
    text: `În paralelogramul $ABCD$, $AD \\perp AC$ și ${byDC ? '$DC = 2 \\cdot AD$' : `$${an('ACD')} = ${dg(x)}$`}. Calculați măsurile unghiurilor paralelogramului${byDC ? ', în particular a unghiului $BCD$' : ''}.`,
    solution: lines(
      byDC
        ? `Triunghiul $ADC$ este dreptunghic în $A$ și cateta $AD$ este jumătate din ipotenuza $DC$, deci unghiul opus ei are $30^\\circ$: $${an('ACD')} = 30^\\circ$.`
        : `Triunghiul $ADC$ este dreptunghic în $A$ și $${an('ACD')} = ${dg(x)}$.`,
      `$${an('ADC')} = 90^\\circ - ${dg(x)} = ${dg(90 - x)}$.`,
      `Unghiurile consecutive ale paralelogramului sunt suplementare: $${an('BCD')} = 180^\\circ - ${an('ADC')} = 180^\\circ - ${dg(90 - x)} = ${dg(90 + x)}$.`,
      `Unghiurile opuse sunt congruente: $${an('A')} = ${an('C')} = ${dg(90 + x)}$, $${an('B')} = ${an('D')} = ${dg(90 - x)}$.`,
    ),
    verify: () => fourOk(v) && matches([A, B, C, D], v) && (!byDC || near(dist(D, C), 2 * dist(A, D))),
    fig: plane({ A, B, C, D }, 200, { s: 'A-B-C-D-A A-C', ra: ['DAC'] }),
  }
}

/** p. 90, ex. 7: the angles proportional with a, b, a+b, 2b: a trapezoid, the bisector DE and the parallelogram BCDE */
export function trapezoidBisector(rng: Rng): Made {
  const ok: [number, number][] = []
  for (let a = 1; a <= 9; a++) for (let b = 1; b <= 9; b++) if (180 % (a + 2 * b) === 0 && a !== b && gcd(a, b) < 3) ok.push([a, b])
  const [a, b] = pick(rng, ok), k = 180 / (a + 2 * b), r = [a, b, a + b, 2 * b], v = r.map((x) => x * k)
  const A = v[0], t = pick(rng, [0.5, 0.8, 1.2])
  const Dp: Pt = [Math.cos(rad(A)), Math.sin(rad(A))], E: Pt = [1, 0], Bp: Pt = [1 + t, 0], C: Pt = [Dp[0] + t, Dp[1]], Ap: Pt = [0, 0]
  const dd = Dp[1]
  return {
    text: `Măsurile unghiurilor patrulaterului convex $ABCD$ sunt proporționale cu numerele $${r[0]}$, $${r[1]}$, $${r[2]}$ și, respectiv, $${r[3]}$. a) Calculați măsurile unghiurilor patrulaterului. b) Știind că $DE$ este bisectoarea unghiului $ADC$, $E \\in AB$, stabiliți natura triunghiului $ADE$. c) Arătați că $BCDE$ este paralelogram.`,
    solution: lines(
      `a) $${r.map((x, i) => `${an('ABCD'[i])} = ${kt(x)}`).join('$, $')}$. ${SUM} $${r.map(kt).join(' + ')} = 360^\\circ \\Rightarrow ${kt(2 * (a + 2 * b))} = 360^\\circ \\Rightarrow k = ${dg(k)}$, deci ${answer(['A', 'B', 'C', 'D'], v)}`,
      `b) $${an('A')} + ${an('D')} = ${dg(v[0])} + ${dg(v[3])} = 180^\\circ$, deci $AB \\parallel CD$. $${an('ADE')} = ${an('EDC')} = ${dg(v[3] / 2)}$ (bisectoarea), iar $${an('AED')} = ${an('EDC')} = ${dg(v[3] / 2)}$ (alterne interne). Triunghiul $ADE$ are două unghiuri congruente, deci este isoscel, cu $AD = AE$.`,
      `c) $${an('AED')} = ${dg(v[3] / 2)} = ${an('ABC')}$ (verificăm: $${an('ABC')} = ${dg(v[1])}$), deci dreptele $DE$ și $BC$ formează cu $AB$ unghiuri corespondente congruente: $DE \\parallel BC$. Cum și $BE \\parallel CD$, patrulaterul $BCDE$ are laturile opuse paralele, deci este paralelogram.`,
    ),
    verify: () => fourOk(v) && near(v[0] + v[3], 180) && near(v[1], v[3] / 2) && matches([Ap, Bp, C, Dp], v) && near(dist(Ap, Dp), dist(Ap, E)) && near(B2(Bp, E, C, Dp), 0) && dd > 0,
    fig: plane({ A: Ap, B: Bp, C, D: Dp, E }, 220, { s: 'A-B-C-D-A D-E' }),
  }
}
/** BCDE is a parallelogram: E + C = B + D (as vectors), the sum of the differences */
const B2 = (B: Pt, E: Pt, C: Pt, D: Pt) => Math.abs(B[0] + D[0] - E[0] - C[0]) + Math.abs(B[1] + D[1] - E[1] - C[1])

/** the test, p. 93, II.3: ∢A = (p/q)·∢B in a parallelogram: ∢C */
export function anglesFractionRelation(rng: Rng): Made {
  for (;;) {
    const p = int(rng, 1, 9), q = int(rng, 1, 9)
    if (p === q || gcd(p, q) !== 1 || 180 % (p + q)) continue
    const y = (180 * q) / (p + q), x = (p * y) / q
    if (x === 90) continue
    const askC = rng() < 0.5
    return {
      text: `Într-un paralelogram $ABCD$, $${an('A')} = \\frac{${p}}{${q}} \\cdot ${an('B')}$. Atunci $${an(askC ? 'C' : 'D')}$ este egal cu:`,
      solution: lines(
        `Unghiurile $A$ și $B$ sunt consecutive, deci $${an('A')} + ${an('B')} = 180^\\circ$. $\\frac{${p}}{${q}} \\cdot ${an('B')} + ${an('B')} = 180^\\circ \\Rightarrow \\frac{${p + q}}{${q}} \\cdot ${an('B')} = 180^\\circ \\Rightarrow ${an('B')} = ${dg(y)}$, $${an('A')} = ${dg(x)}$.`,
        askC ? `Unghiurile opuse sunt congruente: $${an('C')} = ${an('A')} = ${dg(x)}$.` : `Unghiurile opuse sunt congruente: $${an('D')} = ${an('B')} = ${dg(y)}$.`,
      ),
      verify: () => near(x + y, 180) && x * q === p * y,
      noFig: true,
    }
  }
}

// ───────────────────────────── lesson 2, level 2 ─────────────────────────────

/** p. 91, ex. 22 and 20: points on opposite sides at equal distances from the vertices: a parallelogram */
export function pgCutPoints(rng: Rng): Made {
  const mode = int(rng, 0, 1)
  const L = int(rng, 8, 30), other = int(rng, 5, 25), m = int(rng, 2, L - 3)
  // BN (or AM) closes a triangle with the sides `other` and `m`: n must satisfy the triangle inequality, with a real angle
  let n = 0
  for (let tries = 0; tries < 200 && !n; tries++) {
    const c = int(rng, Math.abs(other - m) + 1, other + m - 1)
    const cs = (other * other + m * m - c * c) / (2 * other * m)
    if (c >= 3 && Math.abs(cs) < 0.9) n = c
  }
  if (!n) n = other
  const ab = mode === 0 ? L : other, ad = mode === 0 ? other : L
  const p = pgPts(ab, ad, pick(rng, [60, 65, 70, 110]))
  const M: Pt = mode === 0 ? along(p.A, p.B, m / L) : along(p.B, p.C, m / L)
  const N: Pt = mode === 0 ? along(p.C, p.D, m / L) : along(p.D, p.A, m / L)
  const P = 2 * (L - m + n)
  // the same numbers on a true drawing (A = 0, B, D from the lengths and the angle that gives the stated BN / AM)
  const th = (Math.acos((other * other + m * m - n * n) / (2 * other * m)) * 180) / Math.PI, angA = mode === 0 ? th : 180 - th
  const A: Pt = [0, 0], B: Pt = [ab, 0], D: Pt = [ad * Math.cos(rad(angA)), ad * Math.sin(rad(angA))], C: Pt = [B[0] + D[0], D[1]]
  const Mt: Pt = mode === 0 ? along(A, B, m / L) : along(B, C, m / L), Nt: Pt = mode === 0 ? along(C, D, m / L) : along(D, A, m / L)
  if (mode === 0) {
    return {
      text: `În paralelogramul $ABCD$ se consideră punctele $M \\in AB$ și $N \\in CD$ astfel încât $AM \\equiv CN$. Dacă $AB = ${L}$ cm, $AM = ${m}$ cm și $BN = ${n}$ cm, arătați că $MBND$ este paralelogram și aflați perimetrul lui.`,
      solution: lines(
        `$AB \\parallel CD$ și $AB = CD$ (laturi opuse). $MB = AB - AM = ${L} - ${m} = ${L - m}$ cm și $DN = CD - CN = ${L} - ${m} = ${L - m}$ cm, deci $MB = DN$; în plus $MB \\parallel DN$.`,
        `Patrulaterul $MBND$ are două laturi opuse paralele și congruente, deci este paralelogram: $MD = BN = ${n}$ cm.`,
        `$P_{MBND} = 2 \\cdot (MB + BN) = 2 \\cdot (${L - m} + ${n}) = ${P}$ cm.`,
      ),
      verify: () => near(Mt[0] + Nt[0], B[0] + D[0]) && near(Mt[1] + Nt[1], B[1] + D[1]) && near(dist(Mt, B), L - m) && near(dist(B, Nt), n) && P === 2 * (L - m + n),
      fig: plane({ ...p, M, N }, 200, { s: 'A-B-C-D-A M-D B-N' }),
    }
  }
  return {
    text: `În paralelogramul $ABCD$ se consideră punctele $M \\in BC$ și $N \\in AD$ astfel încât $BM \\equiv DN$. Dacă $BC = ${L}$ cm, $BM = ${m}$ cm și $AM = ${n}$ cm, arătați că $AMCN$ este paralelogram și aflați perimetrul lui.`,
    solution: lines(
      `$AD \\parallel BC$ și $AD = BC$. $MC = BC - BM = ${L} - ${m} = ${L - m}$ cm și $AN = AD - DN = ${L} - ${m} = ${L - m}$ cm, deci $MC = AN$; în plus $MC \\parallel AN$.`,
      `Patrulaterul $AMCN$ are două laturi opuse paralele și congruente, deci este paralelogram: $CN = AM = ${n}$ cm.`,
      `$P_{AMCN} = 2 \\cdot (MC + AM) = 2 \\cdot (${L - m} + ${n}) = ${P}$ cm.`,
    ),
    verify: () => near(A[0] + C[0], Mt[0] + Nt[0]) && near(A[1] + C[1], Mt[1] + Nt[1]) && near(dist(Mt, C), L - m) && near(dist(A, Mt), n) && P === 2 * (L - m + n),
    fig: plane({ ...p, M, N }, 200, { s: 'A-B-C-D-A A-M C-N' }),
  }
}

/** p. 91, ex. 24 and 31: the midpoints of the sides, or of the half-diagonals, form a parallelogram; its perimeter */
export function midpointsParallelogram(rng: Rng): Made {
  const mode = int(rng, 0, 1)
  if (mode === 1) {
    const a = int(rng, 4, 25), b = int(rng, 3, 20), P = 2 * (a + b)
    const p = pgPts(a, b, 65), O = mid(p.A, p.C)
    const pts: Record<string, Pt> = { ...p, O, M: mid(p.A, O), N: mid(p.B, O), P: mid(p.C, O), Q: mid(p.D, O) }
    const A: Pt = [0, 0], B: Pt = [a, 0], D: Pt = [b * Math.cos(rad(65)), b * Math.sin(rad(65))], C: Pt = [a + D[0], D[1]], Ot = mid(A, C)
    const per = dist(mid(A, Ot), mid(B, Ot)) + dist(mid(B, Ot), mid(C, Ot)) + dist(mid(C, Ot), mid(D, Ot)) + dist(mid(D, Ot), mid(A, Ot))
    return {
      text: `Fie $ABCD$ un paralelogram de centru $O$, cu perimetrul de $${P}$ cm, și $M$, $N$, $P$, $Q$ mijloacele segmentelor $AO$, $BO$, $CO$ și, respectiv, $DO$. Arătați că $MNPQ$ este paralelogram și aflați perimetrul lui.`,
      solution: lines(
        `$MN$ este linie mijlocie în triunghiul $AOB$, deci $MN \\parallel AB$ și $MN = \\frac{AB}{2}$; la fel $PQ \\parallel CD$ și $PQ = \\frac{CD}{2}$. Cum $AB \\parallel CD$ și $AB = CD$, rezultă $MN \\parallel PQ$ și $MN = PQ$: $MNPQ$ este paralelogram.`,
        `La fel, $NP = \\frac{BC}{2}$ și $QM = \\frac{AD}{2}$. Atunci $P_{MNPQ} = \\frac{AB + BC + CD + DA}{2} = \\frac{${P}}{2} = ${P / 2}$ cm.`,
      ),
      verify: () => near(per, a + b) && P / 2 === a + b,
      fig: plane(pts, 200, { s: 'A-B-C-D-A A-C B-D M-N-P-Q-M', dot: 'O' }),
    }
  }
  const p = int(rng, 8, 40), q = int(rng, 6, 36), phi = pick(rng, [50, 60, 70, 110])
  const G = diagPg(p, q, phi)
  {
    const pts: Record<string, Pt> = { ...G, M: mid(G.A, G.B), N: mid(G.B, G.C), P: mid(G.C, G.D), Q: mid(G.D, G.A) }
    const per = dist(pts.M, pts.N) + dist(pts.N, pts.P) + dist(pts.P, pts.Q) + dist(pts.Q, pts.M)
    return {
      text: `În paralelogramul $ABCD$, $M$, $N$, $P$, $Q$ sunt mijloacele laturilor $AB$, $BC$, $CD$ și, respectiv, $AD$. Demonstrați că $MNPQ$ este paralelogram și aflați perimetrul lui, știind că $AC = ${p}$ cm și $BD = ${q}$ cm.`,
      solution: lines(
        `$MN$ este linie mijlocie în triunghiul $ABC$: $MN \\parallel AC$ și $MN = \\frac{AC}{2} = ${num(p / 2)}$ cm. La fel, în triunghiul $ADC$: $QP \\parallel AC$ și $QP = \\frac{AC}{2}$. Deci $MN \\parallel QP$ și $MN = QP$, iar $MNPQ$ este paralelogram.`,
        `$NP$ este linie mijlocie în triunghiul $BCD$: $NP = \\frac{BD}{2} = ${num(q / 2)}$ cm, la fel $QM = \\frac{BD}{2}$.`,
        `$P_{MNPQ} = 2 \\cdot (${num(p / 2)} + ${num(q / 2)}) = AC + BD = ${p + q}$ cm.`,
      ),
      verify: () => near(per, p + q) && near(pts.M[0] + pts.P[0], pts.N[0] + pts.Q[0]),
      fig: plane(pts, 200, { s: 'A-B-C-D-A M-N-P-Q-M' }),
    }
  }
}

/** p. 91, ex. 26: M, N on the diagonal AC with AM ≡ NC: MBND is a parallelogram */
export function diagonalPointsMN(rng: Rng): Made {
  const a = 2 * int(rng, 6, 20), m = int(rng, 1, a / 2 - 2), d = int(rng, 5, 30)
  const G = diagPg(a, d, 65), M = along(G.A, G.C, m / a), N = along(G.C, G.A, m / a)
  const pts: Record<string, Pt> = { ...G, M, N }
  const om = a / 2 - m
  return {
    text: `Pe diagonala $AC$ a paralelogramului $ABCD$ se consideră punctele $M$ și $N$ astfel încât $AM \\equiv NC$, iar $\\{O\\} = AC \\cap BD$. Arătați că $MBND$ este paralelogram și aflați lungimile segmentelor $MN$, $OM$ și $OB$, știind că $AC = ${a}$ cm, $AM = ${m}$ cm și $BD = ${d}$ cm.`,
    solution: lines(
      `Diagonalele paralelogramului $ABCD$ se înjumătățesc: $O$ este mijlocul lui $[AC]$ și al lui $[BD]$: $AO = OC = ${a / 2}$ cm și $OB = OD = ${num(d / 2)}$ cm.`,
      `$OM = AO - AM = ${a / 2} - ${m} = ${om}$ cm și $ON = OC - NC = ${a / 2} - ${m} = ${om}$ cm, deci $O$ este mijlocul lui $[MN]$ și $MN = 2 \\cdot ${om} = ${2 * om}$ cm.`,
      `Diagonalele $MN$ și $BD$ ale patrulaterului $MBND$ se înjumătățesc în $O$, deci $MBND$ este paralelogram. Răspuns: $MN = ${2 * om}$ cm, $OM = ${om}$ cm, $OB = ${num(d / 2)}$ cm.`,
    ),
    verify: () => near(dist(M, N), (a - 2 * m) * dist(G.A, G.C) / a) && near(dist(G.O, M), om * dist(G.A, G.C) / a) && near(M[0] + N[0], G.B[0] + G.D[0]) && near(M[1] + N[1], G.B[1] + G.D[1]),
    fig: plane(pts, 200, { s: 'A-B-C-D-A A-C B-D M-B-N-D-M', dot: 'O' }),
  }
}

// ───────────────────────────── lesson 2, level 3 ─────────────────────────────

/** p. 92, ex. 39: the bisectors of the angles of a parallelogram form a rectangle whose diagonal is AB − AD */
export function bisectorRectangle(rng: Rng): Made {
  const b = int(rng, 3, 10), a = 2 * b + int(rng, 1, 8), ang = pick(rng, [50, 60, 70, 110, 120])
  const A: Pt = [0, 0], B: Pt = [a, 0], D: Pt = [b * Math.cos(rad(ang)), b * Math.sin(rad(ang))], C: Pt = [a + D[0], D[1]]
  const dir = (V: Pt, U: Pt, W: Pt): Pt => {
    const u = [U[0] - V[0], U[1] - V[1]], w = [W[0] - V[0], W[1] - V[1]]
    const lu = Math.hypot(u[0], u[1]), lw = Math.hypot(w[0], w[1])
    return [u[0] / lu + w[0] / lw, u[1] / lu + w[1] / lw]
  }
  const far = (V: Pt, dv: Pt): Pt => [V[0] + dv[0] * 1000, V[1] + dv[1] * 1000]
  const dA = dir(A, B, D), dB = dir(B, A, C), dC = dir(C, B, D), dD = dir(D, A, C)
  const M = meet(A, far(A, dA), B, far(B, dB)), N = meet(B, far(B, dB), C, far(C, dC)), P = meet(C, far(C, dC), D, far(D, dD)), Q = meet(D, far(D, dD), A, far(A, dA))
  const reach = (V: Pt, ps: Pt[]) => (dist(V, ps[0]) > dist(V, ps[1]) ? ps[0] : ps[1])
  const pts: Record<string, Pt> = { A, B, C, D, M, N, P, Q }
  const seg = `A-${reach(A, [Q, M]) === Q ? 'Q' : 'M'} B-${reach(B, [M, N]) === M ? 'M' : 'N'} C-${reach(C, [N, P]) === N ? 'N' : 'P'} D-${reach(D, [P, Q]) === P ? 'P' : 'Q'}`
  return {
    text: `Bisectoarele unghiurilor paralelogramului $ABCD$, cu $AB = ${a}$ cm și $AD = ${b}$ cm, se intersectează în punctele $M$ (bisectoarele unghiurilor $A$ și $B$), $N$ ($B$ și $C$), $P$ ($C$ și $D$) și $Q$ ($D$ și $A$). Arătați că $MNPQ$ este dreptunghi și aflați lungimea diagonalei $MP$.`,
    solution: lines(
      `Unghiurile $A$ și $B$ sunt suplementare, deci în triunghiul $ABM$: $${an('AMB')} = 180^\\circ - \\frac{${an('A')} + ${an('B')}}{2} = 90^\\circ$. La fel, celelalte trei unghiuri ale patrulaterului $MNPQ$ sunt drepte, deci $MNPQ$ este dreptunghi, iar diagonalele lui sunt congruente: $MP = NQ$.`,
      `Bisectoarea unghiului $A$ taie $DC$ în $F$ și $DF = AD = ${b}$ cm (triunghiul $ADF$ este isoscel, $${an('DFA')} = ${an('FAB')} = ${an('DAF')}$). La fel, bisectoarea unghiului $B$ taie $DC$ în $G$ și $CG = BC = ${b}$ cm; atunci $DG = ${a} - ${b} = ${a - b}$ cm și $FG = ${a - b} - ${b} = ${a - 2 * b}$ cm.`,
      `În triunghiurile isoscele $ADF$ și $BCG$, bisectoarele din $D$ și $C$ sunt și mediane: $Q$ este mijlocul lui $[AF]$ și $N$ este mijlocul lui $[BG]$. În trapezul $ABGF$, $QN$ este linie mijlocie: $NQ = \\frac{AB + FG}{2} = \\frac{${a} + ${a - 2 * b}}{2} = ${a - b}$ cm.`,
      `Deci $MP = NQ = ${a - b}$ cm.`,
    ),
    verify: () => {
      const rect = anglesOf([M, N, P, Q]).every((x) => near(x, 90)) && convex([M, N, P, Q])
      return rect && near(dist(M, P), a - b) && near(dist(N, Q), a - b)
    },
    fig: plane(pts, 230, { s: `A-B-C-D-A ${seg}` }),
  }
}

/** the test p. 93, I.5: a rhombus (NP = PQ), the angle Q, the diagonal NQ */
export function rhombusDiagonal(rng: Rng): Made {
  const s = int(rng, 4, 30), q = pick(rng, [60, 90, 120])
  const P: Pt = [0, 0], N: Pt = [s, 0], Qp: Pt = [s * Math.cos(rad(180 - q)), s * Math.sin(rad(180 - q))], M: Pt = [N[0] + Qp[0], Qp[1]]
  const val = q === 120 ? s : q === 90 ? s * Math.SQRT2 : s * Math.sqrt(3)
  const step = q === 120
    ? `$${an('NPQ')} = 180^\\circ - 120^\\circ = 60^\\circ$ și $PN = PQ$, deci triunghiul $NPQ$ este isoscel cu un unghi de $60^\\circ$, adică echilateral: $NQ = ${s}$ cm.`
    : q === 90
      ? `$${an('NPQ')} = 180^\\circ - 90^\\circ = 90^\\circ$: triunghiul $NPQ$ este dreptunghic isoscel și, din teorema lui Pitagora, $NQ^2 = ${s}^2 + ${s}^2 = ${2 * s * s}$, deci $NQ = ${s}\\sqrt{2}$ cm.`
      : `$${an('NPQ')} = 180^\\circ - 60^\\circ = 120^\\circ$. Ducem înălțimea $PH$ în triunghiul isoscel $NPQ$: este și bisectoare și mediană, $${an('NPH')} = 60^\\circ$, deci $${an('PNH')} = 30^\\circ$ și $PH = \\frac{${s}}{2}$ cm. Din teorema lui Pitagora, $NH = \\sqrt{${s}^2 - \\left(\\frac{${s}}{2}\\right)^2} = \\frac{${s}\\sqrt{3}}{2}$ cm, iar $NQ = 2 \\cdot NH = ${s}\\sqrt{3}$ cm.`
  return {
    text: `În paralelogramul $MNPQ$, $NP = PQ = ${s}$ cm și $${an('Q')} = ${dg(q)}$. Lungimea diagonalei $NQ$ este egală cu ... cm.`,
    solution: lines(
      `Paralelogramul $MNPQ$ are două laturi consecutive congruente ($NP = PQ$), deci este romb. Unghiurile $P$ și $Q$ sunt consecutive, deci suplementare.`,
      step,
    ),
    verify: () => {
      const q4: Pt[] = [M, N, P, Qp]
      return convex(q4) && near(dist(N, P), dist(P, Qp)) && near(angleAt(Qp, P, M), q) && near(dist(N, Qp), val)
    },
    fig: plane({ M, N, P, Q: Qp }, 200, { s: 'M-N-P-Q-M N-Q' }),
  }
}

/** the test p. 94, III.2: M the symmetric of B and N the symmetric of C with respect to A: BCMN is a parallelogram */
export function symmetricPoints(rng: Rng): Made {
  const a = int(rng, 5, 30), c = int(rng, 4, 30)
  const phi = pick(rng, [60, 70, 80, 110]), B: Pt = [0, 0], C: Pt = [a, 0], M: Pt = [a + c * Math.cos(rad(phi)), c * Math.sin(rad(phi))], N: Pt = [M[0] - a, M[1]], Am = mid(B, M)
  const T: Pt[] = [[-1.4, -1], [1.3, -1.1]]
  const pts: Record<string, Pt> = { A: [0, 0], B: T[0], C: T[1], M: [-T[0][0], -T[0][1]], N: [-T[1][0], -T[1][1]] }
  return {
    text: `Se consideră triunghiul $ABC$, punctul $M$ simetricul lui $B$ față de $A$ și punctul $N$ simetricul lui $C$ față de $A$. Arătați că $MN \\parallel BC$ și că $BN \\equiv CM$, apoi aflați perimetrul patrulaterului $BCMN$, știind că $BC = ${a}$ cm și $CM = ${c}$ cm.`,
    solution: lines(
      `$A$ este mijlocul lui $[BM]$ și al lui $[CN]$, deci diagonalele $BM$ și $CN$ ale patrulaterului $BCMN$ se înjumătățesc: $BCMN$ este paralelogram.`,
      `Laturile opuse ale paralelogramului sunt paralele și congruente: $MN \\parallel BC$, $MN = BC = ${a}$ cm și $BN = CM = ${c}$ cm.`,
      `$P_{BCMN} = 2 \\cdot (BC + CM) = 2 \\cdot (${a} + ${c}) = ${2 * (a + c)}$ cm.`,
    ),
    verify: () => near(Am[0], mid(C, N)[0]) && near(Am[1], mid(C, N)[1]) && near(dist(M, N), a) && near(dist(B, N), c) && near(2 * (dist(B, C) + dist(C, M)), 2 * (a + c)),
    fig: plane(pts, 200, { s: 'B-C-M-N-B B-M C-N A-B A-C', dot: 'A' }),
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-k-convex', label: 'Patrulaterul convex (Mate 2000+)', topic: 'Geometrie', joins: 'vii-convex-quad',
    forms: {
      1: [triangleProportional, anglesMultiples, threeCongruent, anglesSums, anglesFractions, anglesInversePeriodic],
      2: [orthoTrapezoid, anglesTimesMean, anglesChain, meanChain, triangleInverse, inverseThree, diagonalAngles, isoscelesRight, diagonalSums, consecutiveMeans],
      3: [anglesPeriodicCoeff, kiteAngles],
    },
  },
  {
    id: 'vii-m2000-k-parallelogram', label: 'Paralelogramul (Mate 2000+)', topic: 'Geometrie', joins: 'vii-parallelogram',
    forms: {
      1: [diagonalFromPerimeters, unitsPerimeter, rightDiagonalPerimeter, equilateralParallelogram, inversePgAngles, perpendicularDiagonal, trapezoidBisector, anglesFractionRelation],
      2: [pgCutPoints, midpointsParallelogram, diagonalPointsMN],
      3: [bisectorRectangle, rhombusDiagonal, symmetricPoints],
    },
  },
]
