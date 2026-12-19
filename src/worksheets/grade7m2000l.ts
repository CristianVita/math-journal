// Grade VII, Mate 2000+ Consolidare, part I, geometry, chapter "Patrulatere" (pp. 95–104; photographed by the user, 18 Dec.
// 2026): the revision tests on the parallelogram (pp. 95–96, tests 1–4), lesson 3 "Linia mijlocie în triunghi" (pp. 96–100,
// ex. 1–37, tests 1–3) and lesson 4 "Dreptunghiul" (pp. 100–104, ex. 1–39, self-assessment test). Forms joined to the kinds
// of the workbook "cu puișorul" (`joins`): `vii-parallelogram`, `vii-midline-centroid`, `vii-rectangle`.
// Levels by the book's stars: Înțelegere * → 1, Aplicare ** → 2, Aprofundare *** and Supermate **** → 3, the tests and the
// self-assessment (no stars) → 3. The parallelogram part has only tests, so only level 3.
// Proofs ("arătați", "demonstrați") became questions with numbers (a length, a perimeter, an angle) wherever the answer is
// sure; the solution carries the reasoning of the proof. Every form draws its own figure (the auto figure does not know
// these configurations) except the pure arithmetic ones (`noFig`).
// Left out: the proofs with no number to ask (midline ex. 1, 3–8, 11, 13, 15, 17, 20, 21, 23, 24, 30–37, tests 1.2 b, 2.1, 2.2,
// 2.3, 3.1, 3.3 a and the whole of test 4 of the revision; rectangle ex. 1, 2, 7, 8, 12, 13, 16 (the same numbers as
// `rightTriangleMid` of lesson 5.4), 18, 20–22, 25, 28, 29, 31, 37, 39, III.1, III.4, I.1–I.5); ex. 14, 16 (the two midlines
// of the same kind as ex. 14 asked in other words) and 22–23 of the midline lesson are not repeated. Test 2 / 3 / 4 of the
// parallelogram revision with proportional angles (3; 5; 7; 9, 2; 3; 5; 8, 4; 5; 6 with inverse proportions) are the same
// as `anglesProportional`, `parallelSides`, `anglesInverse` of lesson 5.1 (grade7puisor16.ts) and are not repeated.
// Book notes: midline ex. 25 says "latura AC" but E lies on the extension of CA beyond A (here "dreapta AC, A între E și C");
// ex. 17 of the "puișorul" book has a similar impossible number, not found here. Midline ex. 19 and rectangle ex. 29 ask for
// no number (the answers are fixed: 1/2 of the perimeter, 60°); ex. 19 is asked with the sides, ex. 29 left out.
// Each form names its page and exercise.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { int, pick, type Rng } from './tex'
import { lines } from './grade7puisor5'
import { along, foot, meet, mid, plane, type Fig, type Pt } from '../models/figure'

type Pts = Record<string, Pt>
const rad = (d: number) => (d * Math.PI) / 180
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b))
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]]
const plus = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]]
const times = (a: Pt, k: number): Pt => [a[0] * k, a[1] * k]
const unit = (a: Pt): Pt => times(a, 1 / Math.hypot(a[0], a[1]))
const cross = (a: Pt, b: Pt) => a[0] * b[1] - a[1] * b[0]
const collinear = (a: Pt, b: Pt, c: Pt) => Math.abs(cross(sub(b, a), sub(c, a))) < 1e-6 * Math.max(1, dist(a, b) * dist(a, c))
const parallel = (a: Pt, b: Pt, c: Pt, d: Pt) => Math.abs(cross(sub(b, a), sub(d, c))) < 1e-6 * dist(a, b) * dist(c, d)
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
/** a length as the book writes it: 3,5 */
const n = (x: number) => String(Math.round(x * 1e4) / 1e4).replace('.', '{,}')
const an = (s: string) => `\\angle ${s}`
const T = (s: string) => `\\triangle ${s}`

const polyArea = (q: Pt[]) => Math.abs(q.reduce((s, p, i) => s + cross(p, q[(i + 1) % q.length]), 0)) / 2
const perimeter = (q: Pt[]) => q.reduce((s, p, i) => s + dist(p, q[(i + 1) % q.length]), 0)
/** the angle at v between the rays va and vb, in degrees */
function angleAt(v: Pt, a: Pt, b: Pt): number {
  const u = sub(a, v), w = sub(b, v)
  return (Math.atan2(Math.abs(cross(u, w)), u[0] * w[0] + u[1] * w[1]) * 180) / Math.PI
}
/** the polygon (in this order) is convex: the turns all have the same sign */
function convex(q: Pt[]): boolean {
  const t = q.map((v, i) => cross(sub(q[(i + 1) % q.length], v), sub(q[(i + 2) % q.length], q[(i + 1) % q.length])))
  return t.every((x) => x > 1e-9) || t.every((x) => x < -1e-9)
}
/** a plane figure at most about 130 px high and 170 px wide */
function draw(p: Pts, more: Omit<Fig, 'w' | 'h' | 'p'> = {}): Fig {
  const xs = Object.values(p).map((q) => q[0]), ys = Object.values(p).map((q) => q[1])
  const aspect = (Math.max(...ys) - Math.min(...ys) || 1) / (Math.max(...xs) - Math.min(...xs) || 1)
  return plane(p, Math.round(clamp(20 + 125 / aspect, 48, 170)), more)
}
/** the triangle with BC = a, CA = b, AB = c, B and C on the bottom line */
function tri(a: number, b: number, c: number): Record<'A' | 'B' | 'C', Pt> {
  const x = (c * c - b * b + a * a) / (2 * a)
  return { A: [x, Math.sqrt(Math.max(c * c - x * x, 0))], B: [0, 0], C: [a, 0] }
}
const fair = (a: number, b: number, c: number) => a + b > 1.25 * c && a + c > 1.25 * b && b + c > 1.25 * a && new Set([a, b, c]).size === 3
/** a parallelogram ABCD from the vectors AB = b and AD = d */
const para = (b: Pt, d: Pt): Record<'A' | 'B' | 'C' | 'D', Pt> => ({ A: [0, 0], B: b, C: plus(b, d), D: d })
/** a pleasant random shape: AB = 6 along the bottom, AD a bit shorter, the angle A between 55° and 90° */
function shape(rng: Rng): [Pt, Pt] {
  const t = rad(55 + rng() * 35), r = 0.55 + rng() * 0.5
  return [[6, 0], [6 * r * Math.cos(t), 6 * r * Math.sin(t)]]
}
const scaleAll = (p: Pts, k: number): Pts => Object.fromEntries(Object.entries(p).map(([a, q]) => [a, times(q, k)]))
const rect = (a: number, b: number): Record<'A' | 'B' | 'C' | 'D', Pt> => ({ A: [0, 0], B: [a, 0], C: [a, b], D: [0, b] })
const sqrt3 = (k: number) => (k === 1 ? '\\sqrt{3}' : `${k}\\sqrt{3}`)

/** right triangles with whole sides, legs up to 60, both ways round */
const TRIPLES: [number, number, number][] = []
for (let x = 3; x <= 60; x++) {
  for (let y = 3; y <= 60; y++) {
    const z = Math.round(Math.hypot(x, y))
    if (z * z === x * x + y * y) TRIPLES.push([x, y, z])
  }
}
const triple = (rng: Rng, ok: (t: [number, number, number]) => boolean) => pick(rng, TRIPLES.filter(ok))
const MEDIAN_RULE = 'mediana corespunzătoare ipotenuzei este egală cu jumătate din ipotenuză'

// ═════════════════ vii-parallelogram: the revision tests (pp. 95–96), level 3 ═════════════════

/** p. 95, test 1, ex. 1: the perimeter and the angles of a parallelogram from AB, BC and ∠ADC */
export function testPerimeterAngles(rng: Rng): Made {
  const a = int(rng, 5, 20)
  let b: number
  do b = int(rng, 3, 18); while (b === a)
  let x: number
  do x = int(rng, 40, 140); while (x === 90)
  const angA = 180 - x
  const p = para([a, 0], [b * Math.cos(rad(angA)), b * Math.sin(rad(angA))])
  const fp = para([6, 0], [6 * clamp(b / a, 0.4, 1.2) * Math.cos(rad(angA)), 6 * clamp(b / a, 0.4, 1.2) * Math.sin(rad(angA))])
  return {
    text: `Se consideră paralelogramul $ABCD$, în care $AB = ${a}$ cm și $BC = ${b}$ cm, iar $${an('ADC')} = ${x}^\\circ$. Determinați: a) perimetrul paralelogramului $ABCD$; b) măsurile unghiurilor paralelogramului $ABCD$.`,
    solution: lines(
      `a) Laturile opuse ale paralelogramului sunt congruente: $CD = AB = ${a}$ cm și $AD = BC = ${b}$ cm, deci $P_{ABCD} = 2 \\cdot (${a} + ${b}) = ${2 * (a + b)}$ cm.`,
      `b) Unghiurile opuse sunt congruente: $${an('ABC')} = ${an('ADC')} = ${x}^\\circ$. Unghiurile consecutive sunt suplementare: $${an('DAB')} = 180^\\circ - ${x}^\\circ = ${angA}^\\circ$, iar $${an('BCD')} = ${an('DAB')} = ${angA}^\\circ$.`,
    ),
    verify: () => near(perimeter([p.A, p.B, p.C, p.D]), 2 * (a + b)) && near(angleAt(p.D, p.C, p.A), x) && near(angleAt(p.A, p.D, p.B), angA) && near(angleAt(p.C, p.B, p.D), angA) && near(angleAt(p.B, p.A, p.C), x),
    fig: draw(fp, { s: 'A-B-C-D-A', ang: ['CDA'] }),
  }
}

/** p. 95, test 1, ex. 3: the diagonal AC from the perimeters of ABC, ACD and ABCD */
export function testDiagonalFromPerimeters(rng: Rng): Made {
  for (;;) {
    const ac = int(rng, 14, 40)
    const side = () => int(rng, Math.ceil(ac * 0.55), Math.floor(ac * 1.1))
    const [ab, bc, cd, da] = [side(), side(), side(), side()]
    if (ab + bc <= ac || cd + da <= ac) continue
    const apex = (u: number, v: number, s: number): Pt => {
      const x = (ac * ac + u * u - v * v) / (2 * ac)
      return [x, s * Math.sqrt(Math.max(u * u - x * x, 0))]
    }
    const q: Pt[] = [[0, 0], apex(ab, bc, 1), [ac, 0], apex(da, cd, -1)]
    if (!convex(q)) continue
    const p1 = ab + bc + ac, p2 = ac + cd + da, P = ab + bc + cd + da
    return {
      text: `Fie $ABCD$ un patrulater convex. Perimetrul triunghiului $ABC$ este egal cu $${p1}$ cm, perimetrul triunghiului $ACD$ este egal cu $${p2}$ cm, iar perimetrul patrulaterului $ABCD$ este egal cu $${P}$ cm. Determinați lungimea diagonalei $AC$.`,
      solution: lines(
        `$P_{ABC} + P_{ACD} = (AB + BC + AC) + (AC + CD + DA) = (AB + BC + CD + DA) + 2 \\cdot AC = P_{ABCD} + 2 \\cdot AC$.`,
        `$2 \\cdot AC = ${p1} + ${p2} - ${P} = ${p1 + p2 - P}$, deci $AC = ${ac}$ cm.`,
      ),
      verify: () => near(perimeter([q[0], q[1], q[2]]), p1) && near(perimeter([q[0], q[2], q[3]]), p2) && near(perimeter(q), P) && near(dist(q[0], q[2]), (p1 + p2 - P) / 2),
      fig: draw({ A: q[0], B: q[1], C: q[2], D: q[3] }, { s: 'A-B-C-D-A A-C' }),
    }
  }
}

/** p. 95, test 2, ex. 3: AC ⊥ AD, ∠B = 60°, AB given, E the midpoint of DC */
export function testPerpendicularDiagonal(rng: Rng): Made {
  const m = int(rng, 2, 15), atB = rng() < 0.5, byAB = rng() < 0.5
  const p = { A: [0, 0] as Pt, D: [m, 0] as Pt, C: [0, m * Math.sqrt(3)] as Pt, B: [-m, m * Math.sqrt(3)] as Pt }
  const E = mid(p.D, p.C)
  return {
    text: `În paralelogramul $ABCD$ se știe că $AC \\perp AD$, ${atB ? `$${an('B')} = 60^\\circ$` : `$${an('D')} = 60^\\circ$`}, ${byAB ? `$AB = ${2 * m}$` : `$CD = ${2 * m}$`} cm, iar punctul $E$ este mijlocul laturii $[DC]$. a) Arătați că $${T('ADE')}$ este echilateral. b) Calculați perimetrul paralelogramului $ABCD$.`,
    solution: lines(
      `$${an('D')} = ${an('B')} = 60^\\circ$ (unghiuri opuse în paralelogram). $AB = CD = ${2 * m}$ cm (laturi opuse).`,
      `a) În triunghiul $ACD$, dreptunghic în $A$: $${an('ACD')} = 90^\\circ - 60^\\circ = 30^\\circ$, deci cateta opusă lui, $AD$, este jumătate din ipotenuza $CD$: $AD = ${2 * m} : 2 = ${m}$ cm. $E$ este mijlocul lui $[DC]$, deci $DE = ${2 * m} : 2 = ${m}$ cm. Triunghiul $ADE$ este isoscel ($AD = DE$) cu un unghi de $60^\\circ$ (în $D$), deci echilateral.`,
      `b) $BC = AD = ${m}$ cm, deci $P_{ABCD} = 2 \\cdot (${2 * m} + ${m}) = ${6 * m}$ cm.`,
    ),
    verify: () => near(dist(p.A, p.B), 2 * m) && near(angleAt(p.B, p.A, p.C), 60) && near(angleAt(p.D, p.A, p.C), 60) && near(dist(p.A, E), m) && near(dist(p.D, E), m) && near(dist(p.A, p.D), m) && near(perimeter([p.A, p.B, p.C, p.D]), 6 * m) && near(angleAt(p.A, p.C, p.D), 90),
    fig: draw({ ...p, E }, { s: 'A-B-C-D-A A-C A-E', ra: ['CAD'] }),
  }
}

// ═════════════════ vii-midline-centroid: lesson 3, "Linia mijlocie în triunghi" (pp. 96–100) ═════════════════

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 96, ex. 2: the equilateral triangle with two altitudes, the perimeter of ABDE */
export function equilateralAltitudes(rng: Rng): Made {
  const a = int(rng, 4, 40)
  const A: Pt = [a / 2, (a * Math.sqrt(3)) / 2], B: Pt = [0, 0], C: Pt = [a, 0]
  const D = foot(A, B, C), E = foot(B, A, C)
  return {
    text: `În triunghiul echilateral $ABC$, $AD$ și $BE$ sunt înălțimi, cu $D \\in BC$ și $E \\in AC$. Dacă $AB = ${a}$ cm, calculați perimetrul patrulaterului convex $ABDE$.`,
    solution: lines(
      `Într-un triunghi echilateral înălțimea este și mediană: $D$ este mijlocul lui $[BC]$, iar $E$ este mijlocul lui $[AC]$.`,
      `$BD = \\frac{BC}{2} = ${n(a / 2)}$ cm și $AE = \\frac{AC}{2} = ${n(a / 2)}$ cm. $DE$ este linie mijlocie în $${T('ABC')}$, deci $DE = \\frac{AB}{2} = ${n(a / 2)}$ cm.`,
      `$P_{ABDE} = AB + BD + DE + EA = ${a} + ${n(a / 2)} + ${n(a / 2)} + ${n(a / 2)} = ${n((5 * a) / 2)}$ cm.`,
    ),
    verify: () => near(perimeter([A, B, D, E]), (5 * a) / 2) && convex([A, B, D, E]),
    fig: draw({ A, B, C, D, E }, { s: 'A-B-C-A D-E A-D B-E', ra: ['ADB', 'BEA'] }),
  }
}

/** p. 97, ex. 9 b): the midpoints of two sides and of the diagonals: the perimeter of MPNQ = AB + DC */
export function quadMidpoints(rng: Rng): Made {
  const x = int(rng, 4, 30), y = int(rng, 4, 30)
  for (;;) {
    const C: Pt = [x + (rng() - 0.5) * x, (0.5 + rng()) * 0.8 * x]
    const u = (rng() - 0.5) * 0.8
    const q: Pts = { A: [0, 0], B: [x, 0], C, D: plus(C, [-y * Math.cos(u), y * Math.sin(u)]) }
    if (!convex([q.A, q.B, q.C, q.D])) continue
    const M = mid(q.A, q.D), N = mid(q.B, q.C), P = mid(q.B, q.D), Q = mid(q.A, q.C)
    return {
      text: `În patrulaterul convex $ABCD$ se notează cu $M$ mijlocul lui $[AD]$, cu $N$ mijlocul lui $[BC]$, cu $P$ mijlocul lui $[BD]$ și cu $Q$ mijlocul lui $[AC]$. Dacă $AB = ${x}$ cm și $DC = ${y}$ cm, calculați perimetrul patrulaterului $MPNQ$.`,
      solution: lines(
        `$MP$ este linie mijlocie în $${T('ABD')}$: $MP = \\frac{AB}{2} = ${n(x / 2)}$ cm. $PN$ este linie mijlocie în $${T('BDC')}$: $PN = \\frac{DC}{2} = ${n(y / 2)}$ cm.`,
        `$NQ$ este linie mijlocie în $${T('ABC')}$: $NQ = \\frac{AB}{2} = ${n(x / 2)}$ cm. $QM$ este linie mijlocie în $${T('ACD')}$: $QM = \\frac{DC}{2} = ${n(y / 2)}$ cm.`,
        `$P_{MPNQ} = ${n(x / 2)} + ${n(y / 2)} + ${n(x / 2)} + ${n(y / 2)} = ${x} + ${y} = ${x + y}$ cm.`,
      ),
      verify: () => near(perimeter([M, P, N, Q]), x + y) && near(dist(q.A, q.B), x) && near(dist(q.C, q.D), y),
      fig: draw({ ...q, M, N, P, Q }, { s: 'A-B-C-D-A M-P-N-Q-M' }),
    }
  }
}

/** p. 97, ex. 10 b): the midpoints of AB, BC, CM, AM for M inside the triangle: the perimeter of DEFG = AC + BM */
export function cevianMidpoints(rng: Rng): Made {
  const x = int(rng, 3, 18), y = int(rng, x + 2, 30)
  for (;;) {
    const h = x * (1.3 + rng() * 1.2), d = (rng() - 0.5) * 0.4
    const B: Pt = [y * (0.35 + rng() * 0.3), h], A: Pt = [0, 0], C: Pt = [y, 0]
    const M = plus(B, [x * Math.sin(d), -x * Math.cos(d)])
    const side = (u: Pt, v: Pt) => cross(sub(v, u), sub(M, u))
    if (!(side(A, B) < -1e-6 && side(B, C) < -1e-6 && side(C, A) < -1e-6) && !(side(A, B) > 1e-6 && side(B, C) > 1e-6 && side(C, A) > 1e-6)) continue
    const D = mid(A, B), E = mid(B, C), F = mid(C, M), G = mid(A, M)
    return {
      text: `În triunghiul $ABC$ se consideră punctul $M$ în interiorul triunghiului, iar punctele $D$, $E$, $F$ și $G$ sunt mijloacele segmentelor $AB$, $BC$, $CM$, respectiv $AM$. Dacă $BM = ${x}$ cm și $AC = ${y}$ cm, calculați perimetrul paralelogramului $DEFG$.`,
      solution: lines(
        `$DE$ este linie mijlocie în $${T('ABC')}$: $DE = \\frac{AC}{2} = ${n(y / 2)}$ cm. $FG$ este linie mijlocie în $${T('AMC')}$: $FG = \\frac{AC}{2} = ${n(y / 2)}$ cm.`,
        `$EF$ este linie mijlocie în $${T('BCM')}$: $EF = \\frac{BM}{2} = ${n(x / 2)}$ cm. $GD$ este linie mijlocie în $${T('ABM')}$: $GD = \\frac{BM}{2} = ${n(x / 2)}$ cm.`,
        `$P_{DEFG} = 2 \\cdot (${n(y / 2)} + ${n(x / 2)}) = ${x + y}$ cm.`,
      ),
      verify: () => near(perimeter([D, E, F, G]), x + y) && near(dist(B, M), x) && parallel(D, E, G, F) && near(dist(D, E), dist(G, F)),
      fig: draw({ A, B, C, M, D, E, F, G }, { s: 'A-B-C-A B-M D-E-F-G-D', d: 'A-M C-M' }),
    }
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 97, ex. 14: BC = 3·BN, the line AN meets the half-diagonal BO in M: AM = 3·MN */
export function thirdOfSide(rng: Rng): Made {
  const x = int(rng, 1, 15), byMN = rng() < 0.5
  const [b, d] = shape(rng)
  const q = para(b, d)
  const N = along(q.B, q.C, 1 / 3), O = mid(q.A, q.C), M = meet(q.A, N, q.B, q.D)
  return {
    text: `Fie paralelogramul $ABCD$, cu $\\{O\\} = AC \\cap BD$, și $N \\in BC$ astfel încât $BC = 3 \\cdot BN$. Dacă $AN \\cap BO = \\{M\\}$ și ${byMN ? `$MN = ${x}$ cm` : `$AN = ${4 * x}$ cm`}, aflați lungimile segmentelor ${byMN ? '$AM$ și $AN$' : '$AM$ și $MN$'}.`,
    solution: lines(
      `Fie $K$ mijlocul lui $[NC]$. $O$ este mijlocul lui $[AC]$ (diagonalele se înjumătățesc), deci $OK$ este linie mijlocie în $${T('ACN')}$: $OK \\parallel AN$ și $OK = \\frac{AN}{2}$.`,
      `$BN = \\frac{BC}{3}$ și $NC = \\frac{2 \\cdot BC}{3}$, deci $NK = \\frac{NC}{2} = \\frac{BC}{3} = BN$: $N$ este mijlocul lui $[BK]$.`,
      `În $${T('BOK')}$, $N$ este mijlocul lui $[BK]$ și $MN \\parallel OK$ (pentru că $AN \\parallel OK$), deci $MN$ este linie mijlocie: $MN = \\frac{OK}{2} = \\frac{AN}{4}$.`,
      byMN
        ? `$AN = 4 \\cdot MN = 4 \\cdot ${x} = ${4 * x}$ cm și $AM = AN - MN = ${4 * x} - ${x} = ${3 * x}$ cm.`
        : `$MN = \\frac{AN}{4} = \\frac{${4 * x}}{4} = ${x}$ cm și $AM = AN - MN = ${4 * x} - ${x} = ${3 * x}$ cm.`,
    ),
    verify: () => near(dist(q.B, N) * 3, dist(q.B, q.C)) && near(dist(q.A, M), 3 * dist(M, N)) && near(dist(q.A, N), 4 * dist(M, N)) && collinear(q.B, O, M),
    fig: draw({ ...q, N, O, M }, { s: 'A-B-C-D-A A-N B-D A-C', dot: 'O M' }),
  }
}

/** p. 97, ex. 18 a): the right triangle with ∠C = 30° and the perpendiculars from B and C on the median AM */
export function median30(rng: Rng): Made {
  const k = int(rng, 2, 15)
  const A: Pt = [0, 0], B: Pt = [0, 2 * k], C: Pt = [2 * k * Math.sqrt(3), 0]
  const M = mid(B, C), E = foot(C, A, M)
  return {
    text: `În triunghiul dreptunghic $ABC$, $${an('A')} = 90^\\circ$ și $${an('C')} = 30^\\circ$, se duce mediana $AM$, $M \\in BC$. Dacă $BC = ${4 * k}$ cm și $CE \\perp AM$, cu $E$ pe semidreapta $AM$, aflați lungimile segmentelor $AM$, $ME$ și $AE$.`,
    solution: lines(
      `Cateta $AB$ este opusă unghiului de $30^\\circ$, deci $AB = \\frac{BC}{2} = ${2 * k}$ cm, iar $${an('B')} = 60^\\circ$.`,
      `Fie $N$ mijlocul lui $[AC]$. $MN$ este linie mijlocie în $${T('ABC')}$, deci $MN \\parallel AB$, adică $MN \\perp AC$: $MN$ este mediatoarea lui $[AC]$ și $MA = MC = \\frac{BC}{2} = ${2 * k}$ cm. Așadar $AM = ${2 * k}$ cm (${MEDIAN_RULE}).`,
      `Triunghiul $ABM$ este isoscel ($MA = MB$) cu $${an('B')} = 60^\\circ$, deci echilateral. Fie $Q$ piciorul perpendicularei din $B$ pe $AM$: este și mediană, $QM = \\frac{AM}{2} = ${k}$ cm.`,
      `Triunghiurile dreptunghice $BQM$ și $CEM$ sunt congruente ($BM = CM$, $${an('BMQ')} = ${an('CME')}$, unghiuri opuse la vârf), deci $ME = QM = ${k}$ cm. $AE = AM + ME = ${2 * k} + ${k} = ${3 * k}$ cm (și $4 \\cdot ME = ${4 * k} = BC$).`,
    ),
    verify: () => near(dist(A, M), 2 * k) && near(dist(M, E), k) && near(dist(A, E), 3 * k) && near(4 * dist(M, E), dist(B, C)) && near(angleAt(C, A, B), 30) && collinear(A, M, E),
    fig: draw({ A, B, C, M, E }, { s: 'A-B-C-A A-M-E C-E', ra: ['BAC', 'CEA'] }),
  }
}

/** p. 97, ex. 19: the bisector, a parallel and a perpendicular: the triangle MNP has half the perimeter of ABC */
export function bisectorMidline(rng: Rng): Made {
  let a: number, b: number, c: number
  do { a = int(rng, 6, 24); b = int(rng, 6, 24); c = int(rng, 6, 24) } while (!fair(a, b, c))
  const { A, B, C } = tri(a, b, c)
  const D = meet(A, plus(A, plus(unit(sub(B, A)), unit(sub(C, A)))), B, C)
  const E = meet(D, plus(D, sub(B, A)), A, C), M = foot(E, A, D)
  const N = meet(M, plus(M, sub(B, A)), B, C), P = meet(M, plus(M, sub(C, A)), B, C)
  return {
    text: `În triunghiul $ABC$, $AD$ este bisectoarea unghiului $BAC$, $D \\in BC$. Se duce $DE \\parallel AB$, $E \\in AC$, și $EM \\perp AD$, $M \\in AD$, iar prin $M$ se duc paralelele $MN \\parallel AB$ și $MP \\parallel AC$, cu $N, P \\in BC$. Dacă $AB = ${c}$ cm, $AC = ${b}$ cm și $BC = ${a}$ cm, aflați lungimile segmentelor $MN$, $MP$, $NP$ și perimetrul triunghiului $MNP$.`,
    solution: lines(
      `$${an('EAD')} = ${an('BAD')}$ (bisectoarea) și $${an('ADE')} = ${an('BAD')}$ (alterne interne, $DE \\parallel AB$), deci $${an('EAD')} = ${an('ADE')}$: triunghiul $AED$ este isoscel, $EA = ED$. Cum $EM \\perp AD$, $EM$ este și mediană: $M$ este mijlocul lui $[AD]$.`,
      `În $${T('ABD')}$, $M$ este mijlocul lui $[AD]$ și $MN \\parallel AB$, deci $N$ este mijlocul lui $[BD]$ și $MN = \\frac{AB}{2} = ${n(c / 2)}$ cm. La fel, în $${T('ADC')}$, $P$ este mijlocul lui $[DC]$ și $MP = \\frac{AC}{2} = ${n(b / 2)}$ cm.`,
      `$NP = ND + DP = \\frac{BD}{2} + \\frac{DC}{2} = \\frac{BC}{2} = ${n(a / 2)}$ cm.`,
      `$P_{MNP} = ${n(c / 2)} + ${n(b / 2)} + ${n(a / 2)} = ${n((a + b + c) / 2)}$ cm, adică jumătate din perimetrul triunghiului $ABC$ ($${a + b + c}$ cm).`,
    ),
    verify: () => near(dist(M, N), c / 2) && near(dist(M, P), b / 2) && near(dist(N, P), a / 2) && near(dist(A, M), dist(M, D)) && near(perimeter([M, N, P]), (a + b + c) / 2),
    fig: draw({ A, B, C, D, E, M, N, P }, { s: 'A-B-C-A A-D D-E E-M M-N M-P', ra: ['EMA'] }),
  }
}

/** p. 98, ex. 25: BE ∥ AD (the bisector), AM ⊥ BE, N the midpoint of BC: MN = (AB + AC) / 2 */
export function halfSum(rng: Rng): Made {
  let a: number, b: number, c: number
  do { a = int(rng, 6, 24); b = int(rng, 6, 24); c = int(rng, 6, 24) } while (!fair(a, b, c))
  const { A, B, C } = tri(a, b, c)
  const D = meet(A, plus(A, plus(unit(sub(B, A)), unit(sub(C, A)))), B, C)
  const E = meet(B, plus(B, sub(D, A)), A, C), M = foot(A, B, E), N = mid(B, C)
  return {
    text: `În triunghiul $ABC$, $AD$ este bisectoarea unghiului $BAC$, $D \\in BC$. Paralela prin $B$ la $AD$ intersectează dreapta $AC$ în $E$, cu $A$ între $E$ și $C$. Dacă $N$ este mijlocul laturii $[BC]$, $AM \\perp BE$, $M \\in BE$, $AB = ${c}$ cm și $AC = ${b}$ cm, aflați lungimea segmentului $MN$.`,
    solution: lines(
      `$${an('AEB')} = ${an('DAC')}$ (corespondente, $BE \\parallel AD$) și $${an('ABE')} = ${an('BAD')}$ (alterne interne). Cum $${an('DAC')} = ${an('BAD')}$ (bisectoarea), rezultă $${an('AEB')} = ${an('ABE')}$: triunghiul $ABE$ este isoscel și $AE = AB = ${c}$ cm.`,
      `$AM \\perp BE$ este înălțime în triunghiul isoscel $ABE$, deci și mediană: $M$ este mijlocul lui $[BE]$.`,
      `În $${T('BEC')}$, $M$ și $N$ sunt mijloacele lui $[BE]$ și $[BC]$, deci $MN$ este linie mijlocie: $MN = \\frac{EC}{2} = \\frac{EA + AC}{2} = \\frac{${c} + ${b}}{2} = ${n((b + c) / 2)}$ cm.`,
    ),
    verify: () => near(dist(M, N), (b + c) / 2) && near(dist(A, E), c) && collinear(E, A, C) && near(dist(M, E), dist(M, B)),
    fig: draw({ A, B, C, D, E, M, N }, { s: 'E-A-C-B-E A-B A-D A-M M-N', ra: ['AMB'] }),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 98, ex. 26: M and N the midpoints of BC and DC, AM ∩ DC = {Q}, BN ∩ AD = {P}: PQ = 2·DM */
export function pqFromDM(rng: Rng): Made {
  const c = int(rng, 3, 20), x = int(rng, 2, 20), f = -(0.4 + rng() * 2.2)
  const b: Pt = [c, 0], w: Pt = [x * Math.cos(f), x * Math.sin(f)]
  const q = para(b, times(sub(b, w), 2))
  const M = mid(q.B, q.C), N = mid(q.D, q.C), Q = meet(q.A, M, q.D, q.C), P = meet(q.B, N, q.A, q.D)
  return {
    text: `Fie $ABCD$ un paralelogram în care $M$ și $N$ sunt mijloacele laturilor $BC$, respectiv $DC$. Se notează $AM \\cap DC = \\{Q\\}$ și $BN \\cap AD = \\{P\\}$. Dacă $AB = ${c}$ cm și $DM = ${x}$ cm, aflați lungimile segmentelor $PQ$ și $DQ$.`,
    solution: lines(
      `$${T('ABM')}$ și $${T('QCM')}$ sunt congruente: $BM = CM$, $${an('AMB')} = ${an('QMC')}$ (unghiuri opuse la vârf) și $${an('ABM')} = ${an('QCM')}$ (alterne interne, $AB \\parallel DC$). Rezultă $CQ = AB = ${c}$ cm și $AM = MQ$: $M$ este mijlocul lui $[AQ]$.`,
      `$DQ = DC + CQ = AB + AB = 2 \\cdot ${c} = ${2 * c}$ cm.`,
      `La fel, $${T('NDP')}$ și $${T('NCB')}$ sunt congruente ($DN = CN$, unghiuri opuse la vârf, $${an('NDP')} = ${an('NCB')}$ alterne interne, $AD \\parallel BC$), deci $DP = CB = AD$: $D$ este mijlocul lui $[AP]$.`,
      `În $${T('APQ')}$, $D$ și $M$ sunt mijloacele lui $[AP]$ și $[AQ]$, deci $DM$ este linie mijlocie: $PQ = 2 \\cdot DM = 2 \\cdot ${x} = ${2 * x}$ cm.`,
    ),
    verify: () => near(dist(P, Q), 2 * x) && near(dist(q.D, Q), 2 * c) && near(dist(q.D, M), x) && near(dist(q.A, q.B), c) && near(dist(q.A, M), dist(M, Q)),
    fig: draw({ ...q, M, N, P, Q }, { s: 'A-B-C-D-A A-M-Q B-N-P C-Q D-P', d: 'P-Q D-M' }),
  }
}

/** p. 98, ex. 27 and 29: a segment equal to 2·BD through C (extended sides, or the midpoints of BC and DC) */
export function doubleDiagonal(rng: Rng): Made {
  const x = int(rng, 3, 30), first = rng() < 0.5
  const [b0, d0] = shape(rng)
  const k = x / dist(b0, d0), b = times(b0, k), d = times(d0, k)
  const q = para(b, d), M = times(b, 2), N = times(d, 2)
  const tail = `Fie $C'$ mijlocul lui $[MN]$. $BC'$ este linie mijlocie în $${T('AMN')}$ ($B$ și $C'$ sunt mijloacele lui $[AM]$ și $[MN]$), deci $BC' \\parallel AN$ și $BC' = \\frac{AN}{2} = AD$; la fel $DC' \\parallel AM$ și $DC' = AB$. Patrulaterul $ABC'D$ are laturile opuse paralele, deci este paralelogram și $C' = C$: punctul $C$ este mijlocul lui $[MN]$.`
  if (first) {
    return {
      text: `Fie $ABCD$ un paralelogram. Se prelungesc laturile $AB$ și $AD$ cu segmentele $BM \\equiv AB$, respectiv $DN \\equiv AD$ ($M$ și $N$ în exteriorul paralelogramului). Dacă $BD = ${x}$ cm, arătați că $C \\in MN$ și calculați $MN$ și $MC$.`,
      solution: lines(
        `$B$ este mijlocul lui $[AM]$ și $D$ este mijlocul lui $[AN]$, deci $BD$ este linie mijlocie în $${T('AMN')}$: $BD \\parallel MN$ și $MN = 2 \\cdot BD = ${2 * x}$ cm.`,
        tail,
        `$MC = \\frac{MN}{2} = ${x}$ cm.`,
      ),
      verify: () => collinear(M, q.C, N) && near(dist(M, N), 2 * x) && near(dist(M, q.C), x) && near(dist(q.B, q.D), x),
      fig: draw({ ...q, M, N }, { s: 'A-B-C-D-A B-M M-C-N D-N B-D' }),
    }
  }
  const Mm = mid(q.B, q.C), Nn = mid(q.D, q.C)
  return {
    text: `Fie $ABCD$ un paralelogram, $M$ și $N$ mijloacele laturilor $BC$, respectiv $DC$, iar $E$ și $F$ punctele de intersecție ale dreptelor $AB$ și $DM$, respectiv $AD$ și $BN$. Dacă $BD = ${x}$ cm, arătați că punctele $E$, $C$, $F$ sunt coliniare și calculați $EF$ și $EC$.`,
    solution: lines(
      `$${T('EBM')}$ și $${T('DCM')}$ sunt congruente ($BM = CM$, unghiuri opuse la vârf, $${an('EBM')} = ${an('DCM')}$ alterne interne, $AB \\parallel DC$), deci $EB = DC = AB$: $B$ este mijlocul lui $[AE]$. La fel, $${T('FDN')} \\equiv ${T('BCN')}$ și $D$ este mijlocul lui $[AF]$.`,
      `$BD$ este linie mijlocie în $${T('AEF')}$: $BD \\parallel EF$ și $EF = 2 \\cdot BD = ${2 * x}$ cm.`,
      tail.replace(/MN/g, 'EF').replace(/AMN/g, 'AEF').replace(/AM/g, 'AE').replace(/AN/g, 'AF').replace(/\[EF\]/g, '[EF]'),
      `$EC = \\frac{EF}{2} = ${x}$ cm.`,
    ),
    verify: () => {
      const E = meet(q.D, Mm, q.A, q.B), F = meet(q.B, Nn, q.A, q.D)
      return collinear(E, q.C, F) && near(dist(E, F), 2 * x) && near(dist(E, q.C), x) && near(dist(q.B, q.D), x)
    },
    fig: draw({ ...q, M: Mm, N: Nn, E: M, F: N }, { s: 'A-B-C-D-A B-E D-M-E B-N-F D-F E-C-F B-D' }),
  }
}

/** p. 98, ex. 28 (the midpoints of AB and DC) and p. 100, test 3, ex. 1 (the centroids of ABC and ADC): thirds of a diagonal */
export function diagonalThirds(rng: Rng): Made {
  const k = int(rng, 2, 14)
  const [b0, d0] = shape(rng)
  if (rng() < 0.5) {
    const q0 = para(b0, d0), s = (3 * k) / dist(q0.A, q0.C)
    const q = scaleAll(q0, s) as typeof q0
    const O = mid(q.A, q.C), M = mid(q.A, q.B), N = mid(q.D, q.C)
    const G = meet(q.D, M, q.A, q.C), H = meet(q.B, N, q.A, q.C)
    return {
      text: `Fie $ABCD$ un paralelogram, $\\{O\\} = AC \\cap BD$, iar $M$ și $N$ mijloacele laturilor $AB$, respectiv $DC$. Se notează $\\{G\\} = DM \\cap AC$ și $\\{H\\} = BN \\cap AC$. Dacă $AC = ${3 * k}$ cm, aflați lungimile segmentelor $AG$, $GH$ și $HC$.`,
      solution: lines(
        `$O$ este mijlocul lui $[BD]$, deci $AO$ este mediană în $${T('ABD')}$; $DM$ este și ea mediană ($M$ mijlocul lui $[AB]$). Atunci $G = DM \\cap AO$ este centrul de greutate al triunghiului $ABD$ și $AG = \\frac{2}{3} \\cdot AO = \\frac{2}{3} \\cdot \\frac{AC}{2} = \\frac{AC}{3} = ${k}$ cm.`,
        `La fel, în $${T('CBD')}$, $CO$ și $BN$ sunt mediane ($N$ mijlocul lui $[DC]$), deci $H$ este centrul de greutate și $CH = \\frac{AC}{3} = ${k}$ cm.`,
        `$GH = AC - AG - HC = ${3 * k} - ${k} - ${k} = ${k}$ cm: $AG = GH = HC = ${k}$ cm.`,
      ),
      verify: () => near(dist(q.A, G), k) && near(dist(G, H), k) && near(dist(H, q.C), k) && near(dist(q.A, q.C), 3 * k),
      fig: draw({ ...q, O, M, N, G, H }, { s: 'A-B-C-D-A A-C B-D D-M B-N', dot: 'O G H' }),
    }
  }
  const q0 = para(b0, d0), s = (3 * k) / dist(q0.B, q0.D)
  const q = scaleAll(q0, s) as typeof q0
  const E = times(plus(plus(q.A, q.B), q.C), 1 / 3), F = times(plus(plus(q.A, q.D), q.C), 1 / 3), O = mid(q.A, q.C)
  return {
    text: `În paralelogramul $ABCD$, cu $\\{O\\} = AC \\cap BD$, punctele $E$ și $F$ sunt centrele de greutate ale triunghiurilor $ABC$, respectiv $ADC$. Dacă $BD = ${3 * k}$ cm, aflați lungimile segmentelor $BE$, $EF$ și $FD$.`,
    solution: lines(
      `$O$ este mijlocul lui $[AC]$, deci $BO$ este mediană în $${T('ABC')}$ și $E \\in BO$, cu $BE = \\frac{2}{3} \\cdot BO = \\frac{2}{3} \\cdot \\frac{BD}{2} = \\frac{BD}{3} = ${k}$ cm.`,
      `La fel, $DO$ este mediană în $${T('ADC')}$ și $F \\in DO$, cu $DF = \\frac{2}{3} \\cdot DO = \\frac{BD}{3} = ${k}$ cm.`,
      `$EF = BD - BE - FD = ${3 * k} - ${k} - ${k} = ${k}$ cm: punctele $E$ și $F$ împart diagonala $BD$ în trei segmente egale.`,
    ),
    verify: () => near(dist(q.B, E), k) && near(dist(E, F), k) && near(dist(F, q.D), k) && collinear(q.B, E, F),
    fig: draw({ ...q, O, E, F }, { s: 'A-B-C-D-A A-C B-D', dot: 'O E F' }),
  }
}

/** p. 99, test 1, ex. 1: the right triangle, the median AD, the midpoint E of AC and EF ∥ AD */
export function rightTriangleMidline(rng: Rng): Made {
  const k = int(rng, 2, 15), t = rad(25 + rng() * 40)
  const A: Pt = [0, 0], B: Pt = [0, 4 * k * Math.sin(t)], C: Pt = [4 * k * Math.cos(t), 0]
  const D = mid(B, C), E = mid(A, C), F = meet(E, plus(E, sub(D, A)), B, C)
  return {
    text: `În triunghiul $ABC$, $${an('A')} = 90^\\circ$ și $AD$ este mediană, $D \\in BC$. Punctul $E$ este mijlocul catetei $[AC]$, iar $EF \\parallel AD$, unde $F \\in BC$. Dacă $BC = ${4 * k}$ cm, determinați lungimile segmentelor $AD$ și $EF$.`,
    solution: lines(
      `Fie $N$ mijlocul lui $[AB]$. $DN$ este linie mijlocie în $${T('ABC')}$, deci $DN \\parallel AC$ și, cum $AC \\perp AB$, $DN \\perp AB$: $DN$ este mediatoarea lui $[AB]$ și $DA = DB = \\frac{BC}{2}$. Așadar $AD = ${2 * k}$ cm (${MEDIAN_RULE}).`,
      `În $${T('ADC')}$, $E$ este mijlocul lui $[AC]$ și $EF \\parallel AD$, deci $F$ este mijlocul lui $[DC]$ și $EF$ este linie mijlocie: $EF = \\frac{AD}{2} = ${k}$ cm.`,
    ),
    verify: () => near(dist(A, D), 2 * k) && near(dist(E, F), k) && near(dist(D, F), dist(F, C)) && near(angleAt(A, B, C), 90),
    fig: draw({ A, B, C, D, E, F }, { s: 'A-B-C-A A-D E-F', ra: ['BAC'] }),
  }
}

/** p. 99, test 1, ex. 2 and p. 100, test 3, ex. 2: the line through a vertex and the midpoint of a median cuts a third of the side */
export function transversalMedian(rng: Rng): Made {
  const k = int(rng, 2, 15)
  const [X, Y, Z] = rng() < 0.5 ? ['B', 'A', 'C'] : ['C', 'B', 'A']
  const u = 0.2 + rng() * 0.7, v = 0.5 + rng() * 0.6
  const P: Pts = { [X]: [0, 0], [Y]: [3 * k, 0], [Z]: [3 * k * u, 3 * k * v] }
  const D = mid(P[Y], P[Z]), E = mid(P[X], D), F = meet(P[Z], E, P[X], P[Y])
  const side = (s: string) => s.split('').sort().join('')
  return {
    text: `În triunghiul $ABC$ se consideră mediana $${X}D$, cu $D \\in ${side(Y + Z)}$, iar punctul $E$ este mijlocul lui $[${X}D]$. Dacă $${Z}E \\cap ${side(X + Y)} = \\{F\\}$ și $${side(X + Y)} = ${3 * k}$ cm, aflați lungimile segmentelor $${X}F$ și $${Y}F$.`,
    solution: lines(
      `Fie $G \\in ${Y}F$ astfel încât $DG \\parallel ${Z}F$. În $${T(Y + Z + 'F')}$, $D$ este mijlocul lui $[${Y}${Z}]$ și $DG \\parallel ${Z}F$, deci $G$ este mijlocul lui $[${Y}F]$ și $${Y}G = GF$.`,
      `În $${T(X + 'DG')}$, $E$ este mijlocul lui $[${X}D]$ și $EF \\parallel DG$, deci $F$ este mijlocul lui $[${X}G]$ și $GF = F${X}$.`,
      `Așadar $${Y}G = GF = F${X}$ și $${X}${Y} = 3 \\cdot ${X}F$, deci $${X}F = ${3 * k} : 3 = ${k}$ cm și $${Y}F = ${3 * k} - ${k} = ${2 * k}$ cm (adică $${Y}F = 2 \\cdot ${X}F$).`,
    ),
    verify: () => near(dist(P[X], F), k) && near(dist(P[Y], F), 2 * k) && collinear(P[X], F, P[Y]) && collinear(P[Z], E, F),
    fig: draw({ ...P, D, E, F }, { s: `A-B-C-A ${X}-D ${Z}-E-F` }),
  }
}

/** p. 99, test 1, ex. 3: B = 60°, AB and BC given, AD ⊥ BC, the midpoints E, F, G: the perimeter of DEFG */
export function perimeterDEFG(rng: Rng): Made {
  const p = int(rng, 3, 15), q = int(rng, 2 * p + 2, 2 * p + 20)
  const B: Pt = [0, 0], C: Pt = [q, 0], A: Pt = [p, p * Math.sqrt(3)]
  const D = foot(A, B, C), E = mid(A, B), F = mid(A, C), G = mid(B, C)
  return {
    text: `În triunghiul $ABC$, $${an('B')} = 60^\\circ$, $AB = ${2 * p}$ cm și $BC = ${q}$ cm. Știind că $AD \\perp BC$, $D \\in BC$, iar punctele $E$, $F$ și $G$ sunt mijloacele laturilor $AB$, $AC$, respectiv $BC$, calculați perimetrul patrulaterului $DEFG$.`,
    solution: lines(
      `În triunghiul $ABD$, dreptunghic în $D$, $${an('BAD')} = 90^\\circ - 60^\\circ = 30^\\circ$, deci $BD = \\frac{AB}{2} = ${p}$ cm. $E$ este mijlocul lui $[AB]$, deci $BE = ${p}$ cm: triunghiul $BDE$ este isoscel ($BD = BE$) cu un unghi de $60^\\circ$, deci echilateral și $DE = ${p}$ cm.`,
      `$EF$ este linie mijlocie în $${T('ABC')}$: $EF = \\frac{BC}{2} = ${n(q / 2)}$ cm. $FG$ este linie mijlocie: $FG = \\frac{AB}{2} = ${p}$ cm. $BG = \\frac{BC}{2} = ${n(q / 2)}$ cm, deci $DG = BG - BD = ${n(q / 2)} - ${p} = ${n(q / 2 - p)}$ cm.`,
      `$P_{DEFG} = DE + EF + FG + GD = ${p} + ${n(q / 2)} + ${p} + ${n(q / 2 - p)} = ${p + q}$ cm.`,
    ),
    verify: () => near(perimeter([D, E, F, G]), p + q) && near(dist(A, B), 2 * p) && near(angleAt(B, A, C), 60),
    fig: draw({ A, B, C, D, E, F, G }, { s: 'A-B-C-A A-D D-E E-F F-G', ra: ['ADB'] }),
  }
}

/** p. 100, test 3, ex. 3 b): E the midpoint of CD, BE ∩ AD = {F}, CG ∥ BF: CG = 2·EF */
export function cgDouble(rng: Rng): Made {
  const x = int(rng, 2, 20)
  const [b0, d0] = shape(rng)
  const q0 = para(b0, d0), E0 = mid(q0.D, q0.C), F0 = meet(q0.B, E0, q0.A, q0.D), s = x / dist(E0, F0)
  const q = scaleAll(q0, s) as typeof q0
  const E = mid(q.D, q.C), F = meet(q.B, E, q.A, q.D)
  const G = meet(q.C, plus(q.C, sub(F, q.B)), q.D, F)
  return {
    text: `În paralelogramul $ABCD$, $E$ este mijlocul laturii $[CD]$, iar $BE \\cap AD = \\{F\\}$. Fie $G$ un punct pe semidreapta $DF$, cu $F \\in [DG]$, astfel încât $CG \\parallel BF$. Dacă $EF = ${x}$ cm, aflați lungimile segmentelor $BF$ și $CG$ și natura patrulaterului $BCGF$.`,
    solution: lines(
      `$${T('ECB')}$ și $${T('EDF')}$ sunt congruente: $EC = ED$, $${an('CEB')} = ${an('DEF')}$ (unghiuri opuse la vârf) și $${an('ECB')} = ${an('EDF')}$ (alterne interne, $BC \\parallel AD$). Rezultă $EB = EF = ${x}$ cm, deci $BF = 2 \\cdot EF = ${2 * x}$ cm.`,
      `În $${T('DCG')}$, $E$ este mijlocul lui $[DC]$ și $EF \\parallel CG$, deci $F$ este mijlocul lui $[DG]$ și $EF$ este linie mijlocie: $CG = 2 \\cdot EF = ${2 * x}$ cm.`,
      `$BF \\parallel CG$ și $BF = CG = ${2 * x}$ cm, deci $BCGF$ este paralelogram.`,
    ),
    verify: () => near(dist(q.B, F), 2 * x) && near(dist(q.C, G), 2 * x) && near(dist(E, F), x) && parallel(q.B, F, q.C, G) && parallel(q.B, q.C, F, G),
    fig: draw({ ...q, E, F, G }, { s: 'A-B-C-D-A D-F-G B-E-F C-G' }),
  }
}

// ═════════════════ vii-rectangle: lesson 4, "Dreptunghiul" (pp. 100–104) ═════════════════

/** the rectangle v0 v1 v2 v3 with its centre O at the origin, half-diagonal r, the angle v0 O v1 equal to theta */
function centred(names: string[], theta: number, r: number): Pts {
  const t = rad(270 - theta / 2), u = rad(270 + theta / 2)
  const v0: Pt = [r * Math.cos(t), r * Math.sin(t)], v1: Pt = [r * Math.cos(u), r * Math.sin(u)]
  return { [names[0]]: v0, [names[1]]: v1, [names[2]]: times(v0, -1), [names[3]]: times(v1, -1), O: [0, 0] }
}

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 100, ex. 3 and p. 103, II.2: the diagonals make 60° or 120°: the triangle with the 60° angle is equilateral */
export function diagonalAngle(rng: Rng): Made {
  const nm = pick(rng, ['ABCD', 'MNPQ']).split(''), q = nm.join('')
  const d = 2 * int(rng, 2, 30), g = int(rng, 0, 3), th = pick(rng, [60, 120])
  const angs = [th, 180 - th, th, 180 - th]
  const tr = pick(rng, [0, 1, 2, 3].filter((i) => angs[i] === 60))
  const diagName = rng() < 0.5 ? nm[0] + nm[2] : nm[1] + nm[3]
  const p = centred(nm, th, d / 2)
  const triName = `${nm[tr]}O${nm[(tr + 1) % 4]}`, givenName = `${nm[g]}O${nm[(g + 1) % 4]}`
  const why = g === tr
    ? `$${an(triName)} = 60^\\circ$.`
    : (g - tr) % 2 === 0
      ? `$${an(triName)} = ${an(givenName)} = 60^\\circ$ (unghiuri opuse la vârf).`
      : `$${an(triName)} = 180^\\circ - ${an(givenName)} = 180^\\circ - ${angs[g]}^\\circ = 60^\\circ$ (unghiuri adiacente suplementare).`
  return {
    text: `În dreptunghiul $${q}$, $\\{O\\} = ${nm[0]}${nm[2]} \\cap ${nm[1]}${nm[3]}$ și $${an(givenName)} = ${angs[g]}^\\circ$. Dacă $${diagName} = ${d}$ cm, calculați perimetrul triunghiului $${triName}$.`,
    solution: lines(
      `Diagonalele dreptunghiului sunt congruente și se înjumătățesc: $O${nm[0]} = O${nm[1]} = O${nm[2]} = O${nm[3]} = ${d} : 2 = ${d / 2}$ cm.`,
      why,
      `Triunghiul $${triName}$ este isoscel ($O${nm[tr]} = O${nm[(tr + 1) % 4]}$) cu un unghi de $60^\\circ$, deci echilateral: $P_{${T(triName)}} = 3 \\cdot ${d / 2} = ${(3 * d) / 2}$ cm.`,
    ),
    verify: () => {
      const pt = (s: string) => p[s]
      return near(dist(p[nm[0]], p[nm[2]]), d) && near(angleAt(p.O, pt(nm[g]), pt(nm[(g + 1) % 4])), angs[g]) && near(perimeter([p[nm[tr]], p.O, p[nm[(tr + 1) % 4]]]), (3 * d) / 2)
    },
    fig: draw(p, { s: `${nm.join('-')}-${nm[0]} ${nm[0]}-${nm[2]} ${nm[1]}-${nm[3]}`, dot: 'O', ang: [givenName] }),
  }
}

/** p. 100, ex. 4, 5 and 6: the sides of a rectangle from the perimeter and a relation */
export function sidesFromPerimeter(rng: Rng): Made {
  const v = int(rng, 0, 2)
  if (v === 0) {
    const a = int(rng, 6, 40), b = int(rng, 3, a - 1), P = 2 * (a + b)
    return {
      text: `În dreptunghiul $ABCD$, latura $AB = ${a}$ cm, iar perimetrul dreptunghiului este egal cu $${P}$ cm. Determinați lungimea laturii $BC$.`,
      solution: lines(`$P_{ABCD} = 2 \\cdot (AB + BC)$, deci $AB + BC = ${P} : 2 = ${P / 2}$ cm.`, `$BC = ${P / 2} - ${a} = ${b}$ cm.`),
      verify: () => 2 * (a + b) === P && b > 0,
      noFig: true,
    }
  }
  if (v === 1) {
    const k = int(rng, 2, 6), s = int(rng, 2, 14), P = 2 * (k + 1) * s
    return {
      text: `Dreptunghiul $ABCD$ are perimetrul egal cu $${P}$ cm, iar lungimea $AB$ este de $${k}$ ori mai mare decât lățimea $BC$. Determinați dimensiunile $AB$ și $BC$ ale dreptunghiului.`,
      solution: lines(
        `$AB + BC = ${P} : 2 = ${P / 2}$ cm și $AB = ${k} \\cdot BC$.`,
        `$${k} \\cdot BC + BC = ${P / 2} \\Rightarrow ${k + 1} \\cdot BC = ${P / 2} \\Rightarrow BC = ${s}$ cm, iar $AB = ${k} \\cdot ${s} = ${k * s}$ cm.`,
      ),
      verify: () => 2 * (k * s + s) === P,
      noFig: true,
    }
  }
  let m: number, nn: number
  do { m = int(rng, 2, 9); nn = int(rng, 2, 9) } while (m === nn || [2, 3, 4, 5, 6, 7, 8, 9].some((g) => g > 1 && m % g === 0 && nn % g === 0))
  const t = int(rng, 1, 10), P = 2 * (m + nn) * t
  return {
    text: `În dreptunghiul $ABCD$, dimensiunile $BC$ și $AB$ sunt direct proporționale cu numerele $${m}$ și $${nn}$, iar perimetrul este egal cu $${P}$ cm. Determinați dimensiunile $BC$ și $AB$.`,
    solution: lines(
      `$\\frac{BC}{${m}} = \\frac{AB}{${nn}} = \\frac{BC + AB}{${m} + ${nn}}$, iar $BC + AB = ${P} : 2 = ${P / 2}$ cm.`,
      `$\\frac{BC}{${m}} = \\frac{AB}{${nn}} = \\frac{${P / 2}}{${m + nn}} = ${t}$, deci $BC = ${m} \\cdot ${t} = ${m * t}$ cm și $AB = ${nn} \\cdot ${t} = ${nn * t}$ cm.`,
    ),
    verify: () => 2 * (m * t + nn * t) === P && (m * t) * nn === (nn * t) * m,
    noFig: true,
  }
}

/** p. 100, ex. 9: the midpoints of the sides of an orthodiagonal quadrilateral form a rectangle */
export function orthodiagonalMidpoints(rng: Rng): Made {
  const x = 2 * int(rng, 2, 15), y = 2 * int(rng, 2, 15)
  const u = x * (0.3 + rng() * 0.4), w = y * (0.3 + rng() * 0.4)
  const q: Pts = { A: [-u, 0], B: [0, -w], C: [x - u, 0], D: [0, y - w], O: [0, 0] }
  const M = mid(q.A, q.B), N = mid(q.B, q.C), P = mid(q.C, q.D), Q = mid(q.A, q.D)
  return {
    text: `În patrulaterul ortodiagonal $ABCD$, cu $AC \\perp BD$, se notează cu $M$, $N$, $P$ și $Q$ mijloacele laturilor $AB$, $BC$, $CD$, respectiv $AD$. Știind că $AC = ${x}$ cm și $BD = ${y}$ cm, arătați că $MNPQ$ este dreptunghi și calculați perimetrul și aria lui.`,
    solution: lines(
      `$MN$ este linie mijlocie în $${T('ABC')}$: $MN \\parallel AC$ și $MN = \\frac{AC}{2}$. La fel, $QP \\parallel AC$, $QP = \\frac{AC}{2}$ (în $${T('ACD')}$), iar $NP \\parallel BD$, $NP = \\frac{BD}{2}$ și $MQ \\parallel BD$, $MQ = \\frac{BD}{2}$ (în $${T('BCD')}$ și $${T('ABD')}$).`,
      `$MN \\parallel QP$ și $MN = QP$, deci $MNPQ$ este paralelogram; cum $AC \\perp BD$, avem $MN \\perp NP$, deci $MNPQ$ este dreptunghi.`,
      `Laturile: $MN = ${x / 2}$ cm și $NP = ${y / 2}$ cm. $P_{MNPQ} = 2 \\cdot (${x / 2} + ${y / 2}) = ${x + y}$ cm și $\\mathcal{A}_{MNPQ} = ${x / 2} \\cdot ${y / 2} = ${(x * y) / 4}$ cm$^2$.`,
    ),
    verify: () => near(perimeter([M, N, P, Q]), x + y) && near(polyArea([M, N, P, Q]), (x * y) / 4) && near(angleAt(N, M, P), 90) && near(angleAt(P, N, Q), 90),
    fig: draw({ ...q, M, N, P, Q }, { s: 'A-B-C-D-A A-C B-D M-N-P-Q-M', ra: ['AOB'] }),
  }
}

/** p. 100, ex. 10: the symmetrics of the midpoint of the hypotenuse of a right isosceles triangle: BCPN is a rectangle */
export function reflectedRectangle(rng: Rng): Made {
  const k = int(rng, 2, 20), a = k * Math.sqrt(2)
  const A: Pt = [0, 0], B: Pt = [a, 0], C: Pt = [0, a], M = mid(B, C), N: Pt = [M[0], -M[1]], P: Pt = [-M[0], M[1]]
  return {
    text: `Se consideră triunghiul $ABC$ dreptunghic isoscel, $${an('A')} = 90^\\circ$, $AB \\equiv AC$ și $M \\in BC$ astfel încât $BM \\equiv MC$. Se notează cu $N$ și $P$ simetricele lui $M$ față de $AB$, respectiv $AC$. Dacă $BC = ${2 * k}$ cm, arătați că $BCPN$ este dreptunghi și calculați perimetrul și aria lui.`,
    solution: lines(
      `În triunghiul dreptunghic isoscel $ABC$, $${an('B')} = 45^\\circ$ și $AM \\perp BC$, deci $ABM$ este dreptunghic isoscel: $AM = BM = \\frac{BC}{2} = ${k}$ cm.`,
      `$AB$ este mediatoarea lui $[MN]$: $BN = BM = ${k}$ cm și $${an('NBA')} = ${an('ABM')} = 45^\\circ$, deci $${an('NBC')} = 90^\\circ$. La fel, $CP = CM = ${k}$ cm și $${an('PCB')} = 90^\\circ$.`,
      `$BN \\perp BC$ și $CP \\perp BC$, deci $BN \\parallel CP$, iar $BN = CP$: $BCPN$ este paralelogram cu un unghi drept, deci dreptunghi. Laturile sunt $BC = ${2 * k}$ cm și $BN = ${k}$ cm.`,
      `$P_{BCPN} = 2 \\cdot (${2 * k} + ${k}) = ${6 * k}$ cm și $\\mathcal{A}_{BCPN} = ${2 * k} \\cdot ${k} = ${2 * k * k}$ cm$^2$.`,
    ),
    verify: () => near(perimeter([B, C, P, N]), 6 * k) && near(polyArea([B, C, P, N]), 2 * k * k) && near(angleAt(B, N, C), 90) && near(dist(B, C), 2 * k) && collinear(N, A, P),
    fig: draw({ A, B, C, M, N, P }, { s: 'A-B-C-A B-N-P-C A-M', d: 'N-M M-P', dot: 'M', ra: ['BAC'] }),
  }
}

/** p. 101, ex. 11: AD ⊥ BC in the isosceles triangle ABC, E the symmetric of D with respect to the midpoint of AB */
export function rectangleADBE(rng: Rng): Made {
  const [h, s, r] = triple(rng, ([x, y]) => x <= 40 && y <= 40)
  const D: Pt = [0, 0], B: Pt = [-s, 0], C: Pt = [s, 0], A: Pt = [0, h]
  const M = mid(A, B), E = sub(times(M, 2), D)
  return {
    text: `În triunghiul isoscel $ABC$, cu $AB = AC = ${r}$ cm și $BC = ${2 * s}$ cm, înălțimea $AD$ ($D \\in BC$) are $${h}$ cm. Fie $M$ mijlocul laturii $[AB]$ și $E$ simetricul lui $D$ față de $M$. Stabiliți natura patrulaterului $ADBE$ și calculați perimetrul lui și lungimea diagonalei $DE$.`,
    solution: lines(
      `În triunghiul isoscel $ABC$, înălțimea $AD$ este și mediană: $D$ este mijlocul lui $[BC]$, $BD = ${s}$ cm.`,
      `$M$ este mijlocul lui $[AB]$ și al lui $[DE]$ (simetria), deci diagonalele $AB$ și $DE$ ale patrulaterului $ADBE$ se înjumătățesc: $ADBE$ este paralelogram. Cum $${an('ADB')} = 90^\\circ$, este dreptunghi.`,
      `$P_{ADBE} = 2 \\cdot (AD + DB) = 2 \\cdot (${h} + ${s}) = ${2 * (h + s)}$ cm. Diagonalele dreptunghiului sunt congruente: $DE = AB = ${r}$ cm.`,
    ),
    verify: () => near(dist(A, B), r) && near(perimeter([A, D, B, E]), 2 * (h + s)) && near(dist(D, E), r) && near(angleAt(D, A, B), 90) && near(angleAt(B, D, E), 90),
    fig: draw({ A, B, C, D, M, E }, { s: 'A-B-C-A A-D-B-E-A D-E', ra: ['ADB'] }),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 101, ex. 15 a): O the centre of ABCD, M and N the midpoints of DC and BC: OMCN is a rectangle */
export function centreRectangle(rng: Rng): Made {
  const a = 2 * int(rng, 3, 15), b = 2 * int(rng, 2, 12)
  const p = rect(a, b), O = mid(p.A, p.C), M = mid(p.D, p.C), N = mid(p.B, p.C)
  return {
    text: `În dreptunghiul $ABCD$, cu $\\{O\\} = AC \\cap BD$ și $AB = ${a}$ cm, $BC = ${b}$ cm, punctele $M$ și $N$ sunt mijloacele laturilor $DC$, respectiv $BC$. Arătați că patrulaterul $OMCN$ este dreptunghi și calculați perimetrul și aria lui.`,
    solution: lines(
      `$O$ este mijlocul lui $[BD]$ (diagonalele se înjumătățesc). În $${T('BDC')}$, $OM$ este linie mijlocie ($O$ și $M$ mijloacele lui $[BD]$ și $[DC]$): $OM \\parallel BC$ și $OM = \\frac{BC}{2} = ${b / 2}$ cm. La fel $ON \\parallel DC$ și $ON = \\frac{DC}{2} = ${a / 2}$ cm.`,
      `$OM \\parallel CN$ și $ON \\parallel MC$, deci $OMCN$ este paralelogram, iar $${an('MCN')} = 90^\\circ$: este dreptunghi, cu laturile $${b / 2}$ cm și $${a / 2}$ cm.`,
      `$P_{OMCN} = 2 \\cdot (${b / 2} + ${a / 2}) = ${a + b}$ cm și $\\mathcal{A}_{OMCN} = ${b / 2} \\cdot ${a / 2} = ${(a * b) / 4}$ cm$^2$.`,
    ),
    verify: () => near(perimeter([O, M, p.C, N]), a + b) && near(polyArea([O, M, p.C, N]), (a * b) / 4) && near(angleAt(O, M, N), 90),
    fig: draw({ ...p, O, M, N }, { s: 'A-B-C-D-A A-C B-D O-M O-N', dot: 'O' }),
  }
}

/** p. 101, ex. 17: AM = BN = CP = DQ on the sides of a rectangle: MNPQ is a parallelogram (Pythagoras, whole sides) */
export function cornerCut(rng: Rng): Made {
  const t1 = triple(rng, ([u, y]) => u <= 24 && y <= 24)
  const x = t1[1], u1 = t1[0], h1 = t1[2]
  const t2 = pick(rng, TRIPLES.filter((t) => t[1] === x && t[0] <= 24))
  const u2 = t2[0], h2 = t2[2], a = u1 + x, b = u2 + x
  const p = rect(a, b)
  const M: Pt = [x, 0], N: Pt = [a, x], Pp: Pt = [a - x, b], Q: Pt = [0, b - x]
  const pyth = (tri2: string, l1: string, l2: string, v1: number, v2: number, nm: string, v: number) =>
    `În $${T(tri2)}$, dreptunghic, $${nm}^2 = ${l1}^2 + ${l2}^2 = ${v1 * v1} + ${v2 * v2} = ${v * v}$, deci $${nm} = ${v}$ cm.`
  return {
    text: `În dreptunghiul $ABCD$, cu $AB = ${a}$ cm și $BC = ${b}$ cm, se iau punctele $M \\in AB$, $N \\in BC$, $P \\in DC$ și $Q \\in AD$ astfel încât $AM = BN = CP = DQ = ${x}$ cm. Arătați că $MNPQ$ este paralelogram și calculați perimetrul lui.`,
    solution: lines(
      `$MB = AB - AM = ${a - x}$ cm, $NC = BC - BN = ${b - x}$ cm, $DP = DC - CP = ${a - x}$ cm, $QA = AD - DQ = ${b - x}$ cm.`,
      `$${T('MBN')} \\equiv ${T('PDQ')}$ și $${T('NCP')} \\equiv ${T('QAM')}$ (C.C.): $MN = PQ$ și $NP = QM$. Laturile opuse sunt congruente, deci $MNPQ$ este paralelogram.`,
      pyth('MBN', 'MB', 'BN', a - x, x, 'MN', h1),
      pyth('NCP', 'NC', 'CP', b - x, x, 'NP', h2),
      `$P_{MNPQ} = 2 \\cdot (MN + NP) = 2 \\cdot (${h1} + ${h2}) = ${2 * (h1 + h2)}$ cm.`,
    ),
    verify: () => near(perimeter([M, N, Pp, Q]), 2 * (h1 + h2)) && parallel(M, N, Q, Pp) && parallel(N, Pp, M, Q) && near(dist(M, N), h1) && near(dist(N, Pp), h2),
    fig: draw({ ...p, M, N, P: Pp, Q }, { s: 'A-B-C-D-A M-N-P-Q-M' }),
  }
}

/** p. 101, ex. 19: AB = 2·BC, the bisectors of ∠ADC and ∠ABC: BMDN is a parallelogram */
export function bisectorsRectangle(rng: Rng): Made {
  const a = int(rng, 2, 20)
  const p = rect(2 * a, a)
  const N: Pt = [a, 0], M: Pt = [a, a]
  const Nn = meet(p.D, [1, a - 1], p.A, p.B), Mm = meet(p.B, [2 * a - 1, 1], p.D, p.C)
  return {
    text: `Dreptunghiul $ABCD$ are $BC = ${a}$ cm și $AB = 2 \\cdot BC$. Se duc bisectoarea $DN$ a unghiului $ADC$, $N \\in AB$, și bisectoarea $BM$ a unghiului $ABC$, $M \\in DC$. Arătați că $BMDN$ este paralelogram și calculați perimetrul lui.`,
    solution: lines(
      `$AB = 2 \\cdot BC = ${2 * a}$ cm. $${an('ADN')} = 90^\\circ : 2 = 45^\\circ$, deci triunghiul $ADN$ este dreptunghic isoscel: $AN = AD = ${a}$ cm, iar $NB = AB - AN = ${a}$ cm.`,
      `La fel, $${an('CBM')} = 45^\\circ$, triunghiul $BCM$ este dreptunghic isoscel și $CM = BC = ${a}$ cm, deci $DM = DC - CM = ${a}$ cm.`,
      `$DM \\parallel NB$ și $DM = NB = ${a}$ cm, deci $BMDN$ este paralelogram.`,
      `$DN = BM$ este ipotenuza unui triunghi dreptunghic isoscel cu catetele de $${a}$ cm: $DN^2 = ${a}^2 + ${a}^2 = ${2 * a * a}$, deci $DN = ${a}\\sqrt{2}$ cm. $P_{BMDN} = 2 \\cdot (${a} + ${a}\\sqrt{2}) = ${2 * a}(1 + \\sqrt{2})$ cm.`,
    ),
    verify: () => near(dist(p.A, N), a) && near(dist(N, p.B), a) && near(dist(p.D, M), a) && near(dist(Nn, N), 0) && near(dist(Mm, M), 0) && near(perimeter([p.B, M, p.D, N]), 2 * a * (1 + Math.SQRT2)) && parallel(p.B, N, p.D, M),
    fig: draw({ ...p, N, M }, { s: 'A-B-C-D-A D-N B-M' }),
  }
}

/** p. 101, ex. 23: the altitude AD of a right triangle and the feet M, N of the perpendiculars from D: MN = AD */
export function altitudeFeet(rng: Rng): Made {
  const k = int(rng, 1, 12)
  const [x0, y0, z0] = pick(rng, [[3, 4, 5], [4, 3, 5]] as [number, number, number][])
  const x = x0 * k, y = y0 * k, z = z0 * k
  const ad = (x * y) / z
  const A: Pt = [0, 0], B: Pt = [x, 0], C: Pt = [0, y]
  const D = foot(A, B, C), M = foot(D, A, B), N = foot(D, A, C)
  return {
    text: `În triunghiul dreptunghic $ABC$, $${an('A')} = 90^\\circ$, se duce înălțimea $AD$, $D \\in BC$, iar din $D$ se duc perpendicularele $DM \\perp AB$, $M \\in AB$ și $DN \\perp AC$, $N \\in AC$. Dacă $AB = ${x}$ cm, $AC = ${y}$ cm și $BC = ${z}$ cm, aflați lungimea segmentului $MN$.`,
    solution: lines(
      `Patrulaterul $AMDN$ are trei unghiuri drepte ($${an('MAN')} = ${an('AMD')} = ${an('AND')} = 90^\\circ$), deci este dreptunghi. Diagonalele $MN$ și $AD$ sunt congruente: $MN = AD$.`,
      `Aria triunghiului $ABC$ se poate scrie în două moduri: $\\frac{AB \\cdot AC}{2} = \\frac{BC \\cdot AD}{2}$, deci $AD = \\frac{AB \\cdot AC}{BC} = \\frac{${x} \\cdot ${y}}{${z}} = ${n(ad)}$ cm.`,
      `$MN = AD = ${n(ad)}$ cm.`,
    ),
    verify: () => near(dist(M, N), ad) && near(dist(A, D), ad) && near(angleAt(M, A, D), 90),
    fig: draw({ A, B, C, D, M, N }, { s: 'A-B-C-A A-D D-M D-N M-N', ra: ['BAC', 'ADB'] }),
  }
}

/** p. 101, ex. 24: AB = 2k, BC = 3k, BM = MN = NC, P the midpoint of AB: ∠PMD = 90° */
export function rightAtM(rng: Rng): Made {
  const k = int(rng, 2, 9)
  const p = rect(2 * k, 3 * k)
  const M: Pt = [2 * k, k], N: Pt = [2 * k, 2 * k], Pp: Pt = [k, 0]
  return {
    text: `Se consideră dreptunghiul $ABCD$ cu $AB = ${2 * k}$ cm și $BC = ${3 * k}$ cm. Pe latura $BC$ se iau punctele $M$ și $N$ astfel încât $BM \\equiv MN \\equiv NC$, iar $P \\in AB$ astfel încât $AP \\equiv PB$. Calculați măsura unghiului $PMD$ și aria triunghiului $PMD$.`,
    solution: lines(
      `$BM = \\frac{BC}{3} = ${k}$ cm și $PB = \\frac{AB}{2} = ${k}$ cm, deci triunghiul $PBM$ este dreptunghic isoscel: $${an('PMB')} = 45^\\circ$ și $PM = ${k}\\sqrt{2}$ cm.`,
      `$MC = BC - BM = ${2 * k}$ cm $= CD$, deci triunghiul $MCD$ este dreptunghic isoscel: $${an('CMD')} = 45^\\circ$ și $MD = ${2 * k}\\sqrt{2}$ cm.`,
      `$${an('PMD')} = 180^\\circ - 45^\\circ - 45^\\circ = 90^\\circ$.`,
      `$\\mathcal{A}_{PMD} = \\frac{PM \\cdot MD}{2} = \\frac{${k}\\sqrt{2} \\cdot ${2 * k}\\sqrt{2}}{2} = \\frac{${4 * k * k}}{2} = ${2 * k * k}$ cm$^2$.`,
    ),
    verify: () => near(angleAt(M, Pp, p.D), 90) && near(polyArea([Pp, M, p.D]), 2 * k * k) && near(dist(M, N), k) && near(dist(N, p.C), k),
    fig: draw({ ...p, M, N, P: Pp }, { s: 'A-B-C-D-A P-M P-D M-D' }),
  }
}

/** p. 102, ex. 26 and p. 104, III.3: M on the hypotenuse of a right isosceles triangle: MN + MP is constant */
export function isoscelesSum(rng: Rng): Made {
  const a = int(rng, 4, 24), x = int(rng, 1, a - 1)
  const A: Pt = [0, 0], B: Pt = [a, 0], C: Pt = [0, a]
  const M = along(B, C, x / a), N = foot(M, A, B), P = foot(M, A, C)
  return {
    text: `Fie $ABC$ un triunghi dreptunghic isoscel, cu $${an('A')} = 90^\\circ$ și $AB = AC = ${a}$ cm, și $M$ un punct al ipotenuzei $BC$. Dacă $MN \\perp AB$, $N \\in AB$, $MP \\perp AC$, $P \\in AC$ și $MN = ${x}$ cm, aflați $MP$ și perimetrul patrulaterului $ANMP$. Cât este suma $MN + MP$?`,
    solution: lines(
      `Triunghiul $BNM$ este dreptunghic în $N$ și $${an('B')} = 45^\\circ$, deci este isoscel: $BN = NM = ${x}$ cm. Atunci $AN = AB - BN = ${a} - ${x} = ${a - x}$ cm.`,
      `$ANMP$ are trei unghiuri drepte ($${an('A')}$, $${an('N')}$, $${an('P')}$), deci este dreptunghi și $MP = AN = ${a - x}$ cm.`,
      `$P_{ANMP} = 2 \\cdot (AN + NM) = 2 \\cdot (${a - x} + ${x}) = ${2 * a}$ cm, iar $MN + MP = ${x} + ${a - x} = ${a}$ cm $= AB$: suma nu depinde de poziția lui $M$.`,
    ),
    verify: () => near(dist(M, P), a - x) && near(dist(M, N), x) && near(perimeter([A, N, M, P]), 2 * a),
    fig: draw({ A, B, C, M, N, P }, { s: 'A-B-C-A M-N M-P', ra: ['BAC', 'ANM', 'APM'] }),
  }
}

/** p. 102, ex. 27: the diagonals of ABCD make 60° and DP ⊥ AC: AC = 4·AP */
export function footOnDiagonal(rng: Rng): Made {
  const x = int(rng, 2, 15), s3 = Math.sqrt(3)
  const p = rect(2 * x * s3, 2 * x)
  const P = foot(p.D, p.A, p.C)
  return {
    text: `Se dă dreptunghiul $ABCD$ ($AB > BC$), în care diagonalele fac un unghi de $60^\\circ$. Fie $P$ piciorul perpendicularei duse din $D$ pe diagonala $AC$. Dacă $AP = ${x}$ cm, aflați lungimile segmentelor $AC$ și $AD$ și perimetrul dreptunghiului.`,
    solution: lines(
      `Fie $\\{O\\} = AC \\cap BD$. Cum $AB > BC$, unghiul de $60^\\circ$ dintre diagonale este $${an('AOD')}$. Triunghiul $AOD$ este isoscel ($OA = OD$) cu un unghi de $60^\\circ$, deci echilateral: $AD = AO = OD = \\frac{AC}{2}$.`,
      `$DP$ este înălțime în triunghiul echilateral $AOD$, deci și mediană: $P$ este mijlocul lui $[AO]$ și $AP = \\frac{AO}{2} = \\frac{AC}{4}$. Atunci $AC = 4 \\cdot AP = ${4 * x}$ cm și $AD = AO = ${2 * x}$ cm.`,
      `$DC^2 = AC^2 - AD^2 = ${16 * x * x} - ${4 * x * x} = ${12 * x * x}$, deci $DC = ${2 * x}\\sqrt{3}$ cm.`,
      `$P_{ABCD} = 2 \\cdot (${2 * x} + ${2 * x}\\sqrt{3}) = ${4 * x}(1 + \\sqrt{3})$ cm.`,
    ),
    verify: () => near(dist(p.A, P), x) && near(dist(p.A, p.C), 4 * x) && near(dist(p.A, p.D), 2 * x) && near(perimeter([p.A, p.B, p.C, p.D]), 4 * x * (1 + s3)) && near(angleAt(mid(p.A, p.C), p.A, p.D), 60),
    fig: draw({ ...p, P }, { s: 'A-B-C-D-A A-C D-P', ra: ['DPA'] }),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 102, ex. 30: the 30° right triangle, the bisector CD, DM ⊥ BC and the parallels from M: ANMP is a rectangle */
export function thirtyRight(rng: Rng): Made {
  const k = int(rng, 2, 12), s3 = Math.sqrt(3)
  const A: Pt = [0, 0], B: Pt = [2 * k * s3, 0], C: Pt = [0, 2 * k]
  const D: Pt = [(2 * k) / s3, 0]
  const M = foot(D, B, C), N = meet(M, plus(M, sub(C, A)), A, B), P = meet(M, plus(M, sub(B, A)), A, C)
  return {
    text: `În triunghiul dreptunghic $ABC$, $${an('A')} = 90^\\circ$ și $${an('B')} = 30^\\circ$, se duce bisectoarea $CD$, $D \\in AB$. Din $D$ se duce perpendiculara $DM \\perp BC$, $M \\in BC$, iar prin $M$ se duc paralelele $MN \\parallel AC$, $N \\in AB$, și $MP \\parallel AB$, $P \\in AC$. Dacă $BC = ${4 * k}$ cm, calculați lungimile segmentelor $AM$ și $NP$ și perimetrul patrulaterului $ANMP$. Ce fel de patrulater este $ANMP$?`,
    solution: lines(
      `$${an('C')} = 90^\\circ - 30^\\circ = 60^\\circ$, deci $${an('ACD')} = ${an('MCD')} = 30^\\circ$. Triunghiurile dreptunghice $ACD$ și $MCD$ au ipotenuza $CD$ comună și un unghi ascuțit egal, deci sunt congruente: $CM = CA$. Cateta $AC$ este opusă unghiului de $30^\\circ$: $AC = \\frac{BC}{2} = ${2 * k}$ cm, deci $CM = ${2 * k}$ cm $= \\frac{BC}{2}$: $M$ este mijlocul lui $[BC]$.`,
      `$MN \\parallel AC$ cu $M$ mijlocul lui $[BC]$, deci $N$ este mijlocul lui $[AB]$ și $MN = \\frac{AC}{2} = ${k}$ cm; la fel $P$ este mijlocul lui $[AC]$ și $MP = \\frac{AB}{2}$. $AN \\parallel PM$ și $AP \\parallel NM$, deci $ANMP$ este paralelogram cu $${an('A')} = 90^\\circ$: dreptunghi.`,
      `$AM = \\frac{BC}{2} = ${2 * k}$ cm (${MEDIAN_RULE}), iar diagonalele dreptunghiului sunt congruente: $NP = AM = ${2 * k}$ cm.`,
      `$AB^2 = BC^2 - AC^2 = ${16 * k * k} - ${4 * k * k} = ${12 * k * k}$, deci $AB = ${2 * k}\\sqrt{3}$ cm, $AN = ${sqrt3(k)}$ cm și $AP = ${k}$ cm. $P_{ANMP} = 2 \\cdot (${sqrt3(k)} + ${k}) = ${2 * k}(\\sqrt{3} + 1)$ cm.`,
    ),
    verify: () => near(dist(M, mid(B, C)), 0) && near(dist(A, M), 2 * k) && near(dist(N, P), 2 * k) && near(perimeter([A, N, M, P]), 2 * k * (s3 + 1)) && near(angleAt(N, A, M), 90),
    fig: draw({ A, B, C, D, M, N, P }, { s: 'A-B-C-A C-D D-M M-N M-P', ra: ['BAC', 'DMC'] }),
  }
}

/** p. 102, ex. 32: the bisectors of two consecutive angles of a parallelogram meet at M: ∠AMD = 90°, MN = AD / 2 */
export function bisectorsMeetRight(rng: Rng): Made {
  const a = int(rng, 4, 24), b = 2 * int(rng, 2, 14), t = rad(50 + rng() * 40)
  const A: Pt = [0, 0], B: Pt = [a, 0], D: Pt = [b * Math.cos(t), b * Math.sin(t)], C = plus(B, D)
  const M = meet(A, plus(A, plus(unit(sub(B, A)), unit(sub(D, A)))), D, plus(D, plus(unit(sub(A, D)), unit(sub(C, D)))))
  const N = mid(A, D)
  const fp = para([6, 0], [6 * clamp(b / a, 0.4, 1.2) * Math.cos(t), 6 * clamp(b / a, 0.4, 1.2) * Math.sin(t)])
  const Mf = meet(fp.A, plus(fp.A, plus(unit(sub(fp.B, fp.A)), unit(sub(fp.D, fp.A)))), fp.D, plus(fp.D, plus(unit(sub(fp.A, fp.D)), unit(sub(fp.C, fp.D)))))
  return {
    text: `Bisectoarele unghiurilor alăturate $A$ și $D$ ale paralelogramului $ABCD$ se intersectează în $M$. Fie $N$ mijlocul laturii $[AD]$. Dacă $AD = ${b}$ cm, aflați măsura unghiului $AMD$ și lungimea segmentului $MN$. Ce poziție are $MN$ față de $AB$?`,
    solution: lines(
      `$${an('A')} + ${an('D')} = 180^\\circ$ (unghiuri consecutive în paralelogram), iar $${an('MAD')} = \\frac{${an('A')}}{2}$, $${an('MDA')} = \\frac{${an('D')}}{2}$, deci $${an('MAD')} + ${an('MDA')} = 90^\\circ$ și $${an('AMD')} = 180^\\circ - 90^\\circ = 90^\\circ$.`,
      `$MN$ este mediana corespunzătoare ipotenuzei $AD$ în triunghiul dreptunghic $MAD$: $MN = \\frac{AD}{2} = ${b / 2}$ cm.`,
      `$NM = NA$, deci $${an('NMA')} = ${an('NAM')} = ${an('MAB')}$ (bisectoarea); unghiurile $NMA$ și $MAB$ sunt alterne interne, deci $MN \\parallel AB$.`,
    ),
    verify: () => near(angleAt(M, A, D), 90) && near(dist(M, N), b / 2) && parallel(M, N, A, B),
    fig: draw({ ...fp, M: Mf, N: mid(fp.A, fp.D) }, { s: 'A-B-C-D-A A-M D-M M-N', ra: ['AMD'] }),
  }
}

/** p. 102, ex. 34 and 35: a centroid on a diagonal of a parallelogram (DN = 2·MN; E mid BC, AE ∩ BD) */
export function centroidParallelogram(rng: Rng): Made {
  const k = int(rng, 2, 12)
  const [b0, d0] = shape(rng)
  if (rng() < 0.5) {
    const q0 = para(b0, d0), s = (6 * k) / dist(q0.A, q0.C)
    const q = scaleAll(q0, s) as typeof q0
    const O = mid(q.A, q.C), M = mid(q.A, q.B), N = along(q.D, M, 2 / 3)
    return {
      text: `În paralelogramul $ABCD$, cu $\\{O\\} = AC \\cap BD$, $M$ este mijlocul laturii $AB$, iar punctul $N \\in DM$ este astfel încât $DN = 2 \\cdot MN$. Dacă $AC = ${6 * k}$ cm, arătați că punctele $A$, $N$, $C$ sunt coliniare și calculați lungimile segmentelor $AN$, $NC$ și $ON$.`,
      solution: lines(
        `$O$ este mijlocul lui $[BD]$ (diagonalele se înjumătățesc), deci $AO$ este mediană în $${T('ABD')}$; $DM$ este și ea mediană ($M$ mijlocul lui $[AB]$). Centrul de greutate $G$ al triunghiului $ABD$ se află pe $DM$ la $DG = \\frac{2}{3} \\cdot DM$, adică $DG = 2 \\cdot GM$. Cum $DN = 2 \\cdot MN$, $N = G$, deci $N \\in AO \\subset AC$: punctele $A$, $N$, $C$ sunt coliniare.`,
        `$AN = \\frac{2}{3} \\cdot AO = \\frac{2}{3} \\cdot \\frac{${6 * k}}{2} = ${2 * k}$ cm, $NC = AC - AN = ${6 * k} - ${2 * k} = ${4 * k}$ cm și $ON = AO - AN = ${3 * k} - ${2 * k} = ${k}$ cm.`,
      ),
      verify: () => collinear(q.A, N, q.C) && near(dist(q.A, N), 2 * k) && near(dist(N, q.C), 4 * k) && near(dist(O, N), k) && near(dist(q.D, N), 2 * dist(M, N)),
      fig: draw({ ...q, M, N, O }, { s: 'A-B-C-D-A D-M A-C B-D', dot: 'O N' }),
    }
  }
  const q0 = para(b0, d0), s = (6 * k) / dist(q0.B, q0.D)
  const q = scaleAll(q0, s) as typeof q0
  const O = mid(q.A, q.C), E = mid(q.B, q.C), F = mid(q.A, q.D), H = meet(q.A, E, q.B, q.D)
  return {
    text: `În paralelogramul $ABCD$, $\\{O\\} = AC \\cap BD$, iar $E$ și $F$ sunt mijloacele laturilor $BC$, respectiv $AD$. Se notează $AE \\cap BD = \\{H\\}$. Dacă $BD = ${6 * k}$ cm, calculați lungimile segmentelor $BH$, $HD$ și $OH$, rapoartele $\\frac{HB}{HD}$ și $\\frac{OH}{OD}$ și arătați că $AFCE$ este paralelogram.`,
    solution: lines(
      `$O$ este mijlocul lui $[AC]$, deci $BO$ este mediană în $${T('ABC')}$; $AE$ este și ea mediană ($E$ mijlocul lui $[BC]$). Atunci $H$ este centrul de greutate al triunghiului $ABC$: $BH = \\frac{2}{3} \\cdot BO = \\frac{2}{3} \\cdot ${3 * k} = ${2 * k}$ cm.`,
      `$HD = BD - BH = ${6 * k} - ${2 * k} = ${4 * k}$ cm și $OH = BO - BH = ${3 * k} - ${2 * k} = ${k}$ cm.`,
      `$\\frac{HB}{HD} = \\frac{${2 * k}}{${4 * k}} = \\frac{1}{2}$ și $\\frac{OH}{OD} = \\frac{${k}}{${3 * k}} = \\frac{1}{3}$.`,
      `$AF \\parallel EC$ și $AF = \\frac{AD}{2} = \\frac{BC}{2} = EC$, deci $AFCE$ este paralelogram.`,
    ),
    verify: () => near(dist(q.B, H), 2 * k) && near(dist(H, q.D), 4 * k) && near(dist(O, H), k) && parallel(q.A, F, E, q.C) && near(dist(q.A, F), dist(E, q.C)),
    fig: draw({ ...q, O, E, F, H }, { s: 'A-B-C-D-A A-E B-D A-C F-C', dot: 'O H' }),
  }
}

/** p. 102, ex. 36: E the midpoint of AB, CE ∩ AD = {F}, G = OE ∩ FB: AF = AD, EG = AF / 2 */
export function lineThroughMidpoint(rng: Rng): Made {
  const x = int(rng, 2, 20)
  const [b0, d0] = shape(rng)
  const k = x / dist(d0, [0, 0])
  const q = para(times(b0, k), times(d0, k))
  const E = mid(q.A, q.B), F = meet(q.C, E, q.A, q.D), O = mid(q.A, q.C), G = meet(O, E, F, q.B)
  return {
    text: `În paralelogramul $ABCD$ se notează cu $E$ mijlocul laturii $[AB]$ și cu $F$ punctul de intersecție al dreptelor $CE$ și $AD$. Fie $\\{O\\} = AC \\cap BD$ și $\\{G\\} = OE \\cap FB$. Dacă $AD = ${x}$ cm, aflați lungimile segmentelor $AF$, $FD$ și $EG$.`,
    solution: lines(
      `$${T('AEF')}$ și $${T('BEC')}$ sunt congruente: $AE = BE$, $${an('AEF')} = ${an('BEC')}$ (unghiuri opuse la vârf) și $${an('EAF')} = ${an('EBC')}$ (alterne interne, $AD \\parallel BC$). Rezultă $AF = BC = AD = ${x}$ cm și $EF = EC$.`,
      `$A$ se află între $F$ și $D$, deci $FD = FA + AD = ${x} + ${x} = ${2 * x}$ cm.`,
      `$E$ este mijlocul lui $[AB]$ și al lui $[FC]$, deci $AFBC$ este paralelogram și $FB \\parallel AC$. $OE$ este linie mijlocie în $${T('ABC')}$ ($OE \\parallel BC \\parallel AF$). În $${T('ABF')}$, $E$ este mijlocul lui $[AB]$ și $EG \\parallel AF$, deci $G$ este mijlocul lui $[BF]$ și $EG = \\frac{AF}{2} = ${n(x / 2)}$ cm.`,
    ),
    verify: () => near(dist(q.A, F), x) && near(dist(F, q.D), 2 * x) && near(dist(E, G), x / 2) && parallel(F, q.B, q.A, q.C),
    fig: draw({ ...q, E, F, O, G }, { s: 'A-B-C-D-A D-A-F F-E-C F-B A-C B-D O-E', dot: 'O G' }),
  }
}

/** p. 103, I.6: the perimeter of a triangle made of two sides and a diagonal */
export function perimeterNPQ(rng: Rng): Made {
  const [x, y, z] = triple(rng, ([u, w]) => u <= 48 && w <= 48 && u < w)
  const P = 2 * (x + y)
  const nm = ['M', 'N', 'P', 'Q'], diag = rng() < 0.5 ? 'MP' : 'NQ'
  const trName = pick(rng, ['MNP', 'NPQ', 'PQM', 'QMN'])
  const p = rect(y, x)
  const idx = (c: string) => nm.indexOf(c)
  const pts: Pts = { M: p.A, N: p.B, P: p.C, Q: p.D }
  return {
    text: `Dreptunghiul $MNPQ$ are perimetrul egal cu $${P}$ cm și lungimea diagonalei $${diag}$ egală cu $${z}$ cm. Calculați perimetrul triunghiului $${trName}$.`,
    solution: lines(
      `Triunghiul $${trName}$ are două laturi ale dreptunghiului (consecutive) și o diagonală (diagonalele sunt congruente, deci are $${z}$ cm).`,
      `Suma a două laturi consecutive este $\\frac{P_{MNPQ}}{2} = ${P} : 2 = ${P / 2}$ cm, deci $P_{${T(trName)}} = ${P / 2} + ${z} = ${P / 2 + z}$ cm.`,
    ),
    verify: () => near(perimeter(trName.split('').map((c) => pts[c])), P / 2 + z) && near(dist(pts[diag[0]], pts[diag[1]]), z) && idx('M') === 0,
    fig: draw(pts, { s: `M-N-P-Q-M ${diag[0]}-${diag[1]}` }),
  }
}

/** p. 103, II.1: the sides of a rectangle are consecutive numbers (odd, even or natural), the perimeter given */
export function consecutiveNumbers(rng: Rng): Made {
  const kind = pick(rng, ['odd', 'even', 'any'] as const)
  const d = kind === 'any' ? 1 : 2
  const x = kind === 'odd' ? 2 * int(rng, 2, 45) + 1 : kind === 'even' ? 2 * int(rng, 2, 45) : int(rng, 4, 90)
  const P = 2 * (2 * x + d), wide = rng() < 0.5
  const what = { odd: 'impare consecutive', even: 'pare consecutive', any: 'consecutive' }[kind]
  return {
    text: `Dimensiunile unui dreptunghi se exprimă prin două numere naturale ${what}. Dacă perimetrul dreptunghiului este egal cu $${P}$ cm, aflați ${wide ? 'lungimea' : 'lățimea'} sa.`,
    solution: lines(
      `Fie $\\ell$ lățimea și $L = \\ell + ${d}$ lungimea. $P = 2 \\cdot (\\ell + L)$, deci $\\ell + L = ${P} : 2 = ${P / 2}$ cm.`,
      `$\\ell + \\ell + ${d} = ${P / 2} \\Rightarrow 2 \\cdot \\ell = ${P / 2 - d} \\Rightarrow \\ell = ${x}$ cm, iar $L = ${x + d}$ cm.`,
      `${wide ? `Lungimea` : `Lățimea`} este de $${wide ? x + d : x}$ cm.`,
    ),
    verify: () => 2 * (x + x + d) === P && (kind !== 'odd' || x % 2 === 1) && (kind !== 'even' || x % 2 === 0),
    noFig: true,
  }
}

/** p. 103, II.3: a side and the angle between the diagonals: AC + BD = 4·side */
export function diagonalsFromSide(rng: Rng): Made {
  const nm = ['A', 'B', 'C', 'D']
  const s = int(rng, 3, 30), k = int(rng, 0, 3), j = int(rng, 0, 3)
  const th = k % 2 === 0 ? 60 : 120
  const angs = [th, 180 - th, th, 180 - th]
  const p = centred(nm, th, s)
  const side = `${nm[k]}${nm[(k + 1) % 4]}`, given = `${nm[j]}O${nm[(j + 1) % 4]}`, tr = `${nm[k]}O${nm[(k + 1) % 4]}`
  const why = j === k
    ? ''
    : (j - k) % 2 === 0
      ? `$${an(tr)} = ${an(given)} = 60^\\circ$ (unghiuri opuse la vârf).`
      : `$${an(tr)} = 180^\\circ - ${an(given)} = 180^\\circ - ${angs[j]}^\\circ = 60^\\circ$ (unghiuri adiacente suplementare).`
  return {
    text: `Fie dreptunghiul $ABCD$ cu $AC \\cap BD = \\{O\\}$, $${side} = ${s}$ cm și $${an(given)} = ${angs[j]}^\\circ$. Calculați suma $AC + BD$.`,
    solution: lines(
      `Diagonalele dreptunghiului sunt congruente și se înjumătățesc: $OA = OB = OC = OD$.`,
      why || `$${an(tr)} = 60^\\circ$.`,
      `Triunghiul $${tr}$ este isoscel cu un unghi de $60^\\circ$, deci echilateral: $O${nm[k]} = O${nm[(k + 1) % 4]} = ${side} = ${s}$ cm.`,
      `$AC = BD = 2 \\cdot ${s} = ${2 * s}$ cm, deci $AC + BD = ${4 * s}$ cm.`,
    ),
    verify: () => near(dist(p[nm[k]], p[nm[(k + 1) % 4]]), s) && near(dist(p.A, p.C) + dist(p.B, p.D), 4 * s) && near(angleAt(p.O, p[nm[j]], p[nm[(j + 1) % 4]]), angs[j]),
    fig: draw(p, { s: 'A-B-C-D-A A-C B-D', dot: 'O', ang: [given] }),
  }
}

/** p. 104, III.2: NP = MP / 2 and T the foot of the perpendicular from Q: NQ = 4·MT */
export function nqFourMT(rng: Rng): Made {
  const x = int(rng, 2, 15), s3 = Math.sqrt(3)
  const M: Pt = [0, 0], N: Pt = [3 * x, s3 * x], Pp: Pt = [4 * x, 0], Q: Pt = [x, -s3 * x]
  const T0 = foot(Q, M, Pp)
  return {
    text: `Se dă dreptunghiul $MNPQ$ ($MN > NP$) cu $NP = \\frac{MP}{2}$. Fie $T$ piciorul perpendicularei duse din $Q$ pe diagonala $MP$ ($T \\in MP$). Dacă $MT = ${x}$ cm, aflați lungimile segmentelor $NQ$, $NP$ și $QT$.`,
    solution: lines(
      `În triunghiul $MNP$, dreptunghic în $N$, cateta $NP$ este jumătate din ipotenuza $MP$, deci $${an('NMP')} = 30^\\circ$ și $${an('QMP')} = 90^\\circ - 30^\\circ = 60^\\circ$.`,
      `În triunghiul $MTQ$, dreptunghic în $T$: $${an('MQT')} = 30^\\circ$, deci $MT = \\frac{MQ}{2}$ și $MQ = 2 \\cdot ${x} = ${2 * x}$ cm. Cum $NP = MQ$ (laturi opuse), $NP = ${2 * x}$ cm.`,
      `$MP = 2 \\cdot NP = ${4 * x}$ cm, iar diagonalele sunt congruente: $NQ = MP = ${4 * x}$ cm $= 4 \\cdot MT$.`,
      `$QT^2 = MQ^2 - MT^2 = ${4 * x * x} - ${x * x} = ${3 * x * x}$, deci $QT = ${sqrt3(x)}$ cm.`,
    ),
    verify: () => near(dist(N, Q), 4 * x) && near(dist(N, Pp), 2 * x) && near(dist(Q, T0), s3 * x) && near(dist(M, T0), x) && near(perimeter([M, N, Pp, Q]), 2 * (dist(M, N) + 2 * x)) && near(angleAt(N, M, Pp), 90),
    fig: draw({ M, N, P: Pp, Q, T: T0 }, { s: 'M-N-P-Q-M M-P Q-T', ra: ['QTM'] }),
  }
}

/** p. 102, ex. 38: the orthocentre H and the midpoints of AH, HC, BC, AB: DEFG is a rectangle with perimeter AC + BH */
const ORTHO: { c: number; p: number; q: number; bh: number }[] = []
for (let c = 6; c <= 22; c++) {
  for (let p = 1; p < c; p++) {
    for (let q = 3; q <= 26; q++) {
      const num = q * q - p * (c - p)
      if (num > 0 && num % q === 0 && num / q >= 2) ORTHO.push({ c, p, q, bh: num / q })
    }
  }
}
export function orthocenterMidpoints(rng: Rng): Made {
  const { c, p, q, bh } = pick(rng, ORTHO)
  const A: Pt = [0, 0], C: Pt = [c, 0], B: Pt = [p, q]
  const perp = (v: Pt): Pt => [-v[1], v[0]]
  const H = meet(A, plus(A, perp(sub(C, B))), C, plus(C, perp(sub(A, B))))
  const M = foot(A, B, C), Nn = foot(C, A, B)
  const D = mid(A, H), E = mid(H, C), F = mid(B, C), G = mid(A, B)
  return {
    text: `În triunghiul ascuțitunghic $ABC$, $AM \\perp BC$, $M \\in BC$, și $CN \\perp AB$, $N \\in AB$, iar $\\{H\\} = AM \\cap CN$. Punctele $D$, $E$, $F$ și $G$ sunt mijloacele segmentelor $AH$, $HC$, $BC$, respectiv $AB$. Dacă $AC = ${c}$ cm și $BH = ${bh}$ cm, arătați că $DEFG$ este dreptunghi și calculați perimetrul lui.`,
    solution: lines(
      `Înălțimile triunghiului sunt concurente, deci $H$ este ortocentrul și $BH \\perp AC$.`,
      `$DE$ este linie mijlocie în $${T('AHC')}$: $DE \\parallel AC$, $DE = \\frac{AC}{2}$. $FG$ este linie mijlocie în $${T('ABC')}$: $FG \\parallel AC$, $FG = \\frac{AC}{2}$. $EF$ este linie mijlocie în $${T('HBC')}$: $EF \\parallel BH$, $EF = \\frac{BH}{2}$. $GD$ este linie mijlocie în $${T('ABH')}$: $GD \\parallel BH$, $GD = \\frac{BH}{2}$.`,
      `$DE \\parallel FG$, $DE = FG$ și $DE \\perp EF$ (din $AC \\perp BH$), deci $DEFG$ este dreptunghi, cu laturile $${n(c / 2)}$ cm și $${n(bh / 2)}$ cm.`,
      `$P_{DEFG} = AC + BH = ${c} + ${bh} = ${c + bh}$ cm.`,
    ),
    verify: () => near(dist(B, H), bh) && near(perimeter([D, E, F, G]), c + bh) && near(angleAt(E, D, F), 90) && near(angleAt(F, E, G), 90) && Math.abs((H[0] - B[0]) * (C[0] - A[0]) + (H[1] - B[1]) * (C[1] - A[1])) < 1e-6,
    fig: draw({ A, B, C, H, M, N: Nn, D, E, F, G }, { s: 'A-B-C-A A-M C-N D-E-F-G-D', dot: 'H' }),
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-l-parallelogram-tests', label: 'Paralelogramul: teste de recapitulare (Mate 2000+)', topic: 'Geometrie', joins: 'vii-parallelogram',
    forms: { 1: [], 2: [], 3: [testPerimeterAngles, testDiagonalFromPerimeters, testPerpendicularDiagonal] },
  },
  {
    id: 'vii-m2000-l-midline', label: 'Linia mijlocie în triunghi (Mate 2000+)', topic: 'Geometrie', joins: 'vii-midline-centroid',
    forms: {
      1: [equilateralAltitudes, quadMidpoints, cevianMidpoints],
      2: [thirdOfSide, median30, bisectorMidline, halfSum],
      3: [pqFromDM, doubleDiagonal, diagonalThirds, rightTriangleMidline, transversalMedian, perimeterDEFG, cgDouble],
    },
  },
  {
    id: 'vii-m2000-l-rectangle', label: 'Dreptunghiul (Mate 2000+)', topic: 'Geometrie', joins: 'vii-rectangle',
    forms: {
      1: [diagonalAngle, sidesFromPerimeter, orthodiagonalMidpoints, reflectedRectangle, rectangleADBE],
      2: [centreRectangle, cornerCut, bisectorsRectangle, altitudeFeet, rightAtM, isoscelesSum, footOnDiagonal],
      3: [thirtyRight, bisectorsMeetRight, centroidParallelogram, lineThroughMidpoint, perimeterNPQ, consecutiveNumbers, diagonalsFromSide, nqFourMT, orthocenterMidpoints],
    },
  },
]
