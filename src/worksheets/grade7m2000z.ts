// Grade VII, Mate 2000+ Consolidare, part II, geometry, chapter "Asemănarea triunghiurilor" (pp. 73–88; photographed by the
// user): lesson 2.1 the fundamental theorem of similarity (pp. 73–78, ex. 1–54), self-assessment test 2 (p. 79), lesson 2.2
// the similarity criteria (pp. 81–85, ex. 1–45), the applied problems (p. 85, ex. 1–3) and the revision tests 1–6 (pp. 86–88).
// Forms joined to the kinds of the workbook "cu puișorul" (`joins`). Levels by the stars on the exercise numbers: * → 1,
// ** → 2, *** and **** → 3; the tests and the applied problems (no stars) → 3. The book has no answers for these pages:
// every answer was solved here and each `verify` recomputes it in coordinates.
// Proofs became questions with numbers where the answer is sure. Point names follow the book.
// Left out (proofs with nothing to ask, or the same pattern as another form or as a form of grade7puisor30/31):
// p. 73–78: ex. 20 a) and 26 (proofs), 30 (DE ∥ BC, perimeter: `parallelCut`), 32 (bisector and parallel, the answer
// is not a whole number), 38, 40, 42, 44, 46–48; ex. 15, 19, 22, 33, 37 and test 3.2, 4.3 (diagonals of a trapezoid:
// `trapezoidTriangles`), 25 (p. 83), 28 (p. 83) and 29 (p. 83, radicals); p. 82–85: ex. 6–8, 10 (`verticalSAS`), 12, 13
// (`inscribedInRight`), 21–24, 25 (p. 83), 26, 28, 29, 30 (`isoscelesFoot`), 31–35, 37, 42, 43, 44, 45 (p. 85, the answer
// does not depend on any number); test I.1 (proportional parts, Thales lesson), I.3 (nature of a quadrilateral),
// T6.2 (bisector theorem, lesson 1.2).
// Possible book mistakes (reported, not repaired): p. 76 ex. 32 (AB = 26, AC = 28, BC = 30 gives a perimeter of ABED that
// is not a whole number); p. 86 test 2, ex. 3 asks EF ∥ CD (true, since EF ∥ AB ∥ CD).
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { gcd, int, pick, type Rng } from './tex'
import { lines } from './grade7puisor5'
import { along, foot, meet, mid, plane, type Fig, type Pt } from '../models/figure'

const near = (a: number, b: number) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b))
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]]
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]]
const times = (a: Pt, k: number): Pt => [a[0] * k, a[1] * k]
const unit = (a: Pt): Pt => times(a, 1 / Math.hypot(a[0], a[1]))
const cross = (a: Pt, b: Pt) => a[0] * b[1] - a[1] * b[0]
const dot = (a: Pt, b: Pt) => a[0] * b[0] + a[1] * b[1]
const polyArea = (...q: Pt[]) => Math.abs(q.reduce((s, p, i) => s + cross(p, q[(i + 1) % q.length]), 0)) / 2
const perim = (...q: Pt[]) => q.reduce((s, p, i) => s + dist(p, q[(i + 1) % q.length]), 0)
const parallel = (a: Pt, b: Pt, c: Pt, d: Pt) => Math.abs(cross(sub(b, a), sub(d, c))) < 1e-6 * dist(a, b) * dist(c, d)
/** the angle at v between the rays va and vb, in degrees */
const angleAt = (v: Pt, a: Pt, b: Pt) => (Math.atan2(Math.abs(cross(sub(a, v), sub(b, v))), dot(sub(a, v), sub(b, v))) * 180) / Math.PI
const convex = (...q: Pt[]) => {
  const t = q.map((v, i) => cross(sub(q[(i + 1) % q.length], v), sub(q[(i + 2) % q.length], q[(i + 1) % q.length])))
  return t.every((x) => x > 1e-9) || t.every((x) => x < -1e-9)
}
const rad = (d: number) => (d * Math.PI) / 180
/** a number as the book writes it: 13{,}5 (to be used inside $…$) */
const n = (x: number) => String(Math.round(x * 1e4) / 1e4).replace('.', '{,}')
/** the fraction p/q in lowest terms */
const fr = (p: number, q: number) => {
  const g = gcd(p, q)
  return q / g === 1 ? `${p / g}` : `\\frac{${p / g}}{${q / g}}`
}
const an = (s: string) => `\\angle ${s}`
const T = (s: string) => `\\triangle ${s}`
const SIM = (a: string, b: string) => `\\triangle ${a} \\sim \\triangle ${b}`
const P = (s: string) => `\\mathcal{P}_{${s}}`
const A_ = (s: string) => `\\mathcal{A}_{${s}}`
const CM2 = '\\text{ cm}^2'

/** a figure at most about 150 px high and 190 px wide */
function draw(p: Record<string, Pt>, more: Omit<Fig, 'w' | 'h' | 'p'> = {}): Fig {
  const xs = Object.values(p).map((q) => q[0]), ys = Object.values(p).map((q) => q[1])
  const aspect = (Math.max(...ys) - Math.min(...ys) || 1) / (Math.max(...xs) - Math.min(...xs) || 1)
  return plane(p, Math.round(Math.min(190, Math.max(70, 20 + 140 / aspect))), more)
}
/** the triangle with BC = a, CA = b, AB = c, B and C on the bottom line */
function tri(a: number, b: number, c: number): [Pt, Pt, Pt] {
  const x = (c * c - b * b + a * a) / (2 * a)
  return [[x, Math.sqrt(Math.max(c * c - x * x, 0))], [0, 0], [a, 0]]
}
const fair = (a: number, b: number, c: number) => a + b > 1.25 * c && a + c > 1.25 * b && b + c > 1.25 * a && new Set([a, b, c]).size === 3
/** three different whole sides of a well-shaped triangle */
function sides(rng: Rng, lo: number, hi: number): [number, number, number] {
  for (;;) {
    const a = int(rng, lo, hi), b = int(rng, lo, hi), c = int(rng, lo, hi)
    if (fair(a, b, c)) return [a, b, c]
  }
}
/** p/q < 1 in lowest terms */
const RATIOS: [number, number][] = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5]]
const NAMES: [string, string][] = [['ABC', 'MNP'], ['ABC', 'DEF'], ['MNP', 'EFG'], ['DEF', 'MNP']]
const seg = (t: string, i: number, j: number) => t[i] + t[j]

// ═════════════════════════ level 1: vii-similar-triangles ═════════════════════════

/** p. 73 ex. 1, 2 and 9, p. 79 test I.5: the sides or the perimeter of the second triangle from the ratio */
export function ratioTwoSides(rng: Rng): Made {
  const [t1, t2] = pick(rng, NAMES)
  const [p, q] = pick(rng, [[3, 7], [1, 2], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 2], [3, 2], [5, 3], [4, 3], [7, 3]])
  const [x, y, z] = sides(rng, 2, 6) // AB, AC, BC of the unit triangle
  const [AB, AC, BC, MN, MP, NP] = [p * x, p * y, p * z, q * x, q * y, q * z]
  const hint = p < q ? '<' : '>'
  const ab = seg(t1, 0, 1), ac = seg(t1, 0, 2), bc = seg(t1, 1, 2), mn = seg(t2, 0, 1), mp = seg(t2, 0, 2), np = seg(t2, 1, 2)
  const rel = `$${SIM(t1, t2)}$, deci $\\frac{${ab}}{${mn}} = \\frac{${ac}}{${mp}} = \\frac{${bc}}{${np}} = \\frac{${p}}{${q}}$`
  if (rng() < 0.6) {
    return {
      text: `Dacă $${SIM(t1, t2)}$, $${ab} = ${AB}$ cm, $${ac} = ${AC}$ cm, iar raportul de asemănare este $\\frac{${p}}{${q}}$, calculați lungimile segmentelor $${mn}$ și $${mp}$, unde $${ab} ${hint} ${mn}$.`,
      solution: lines(
        `Din ${rel}.`,
        `$${mn} = \\frac{${q} \\cdot ${AB}}{${p}} = ${MN}$ cm și $${mp} = \\frac{${q} \\cdot ${AC}}{${p}} = ${MP}$ cm.`,
      ),
      verify: () => near(AB / MN, p / q) && near(AC / MP, p / q) && near(AB * q, MN * p),
      noFig: true,
    }
  }
  return {
    text: `Triunghiurile $${t1}$ și $${t2}$ sunt asemenea, $${SIM(t1, t2)}$, cu $${ab} = ${AB}$ cm, $${bc} = ${BC}$ cm și $${ac} = ${AC}$ cm, iar raportul de asemănare este $\\frac{${p}}{${q}}$. Calculați perimetrul triunghiului $${t2}$.`,
    solution: lines(
      `Din ${rel}.`,
      `$${P(T(t1))} = ${AB} + ${BC} + ${AC} = ${AB + BC + AC}$ cm. Raportul perimetrelor este egal cu raportul de asemănare, deci $${P(T(t2))} = \\frac{${q}}{${p}} \\cdot ${AB + BC + AC} = ${MN + MP + NP}$ cm.`,
    ),
    verify: () => near((AB + BC + AC) / (MN + NP + MP), p / q) && near(BC / NP, p / q),
    noFig: true,
  }
}

/** p. 73 ex. 3, 4; p. 86–87 tests 2.2, 3.3 and 6.1: the sides of one triangle from the other (a side ratio or a perimeter) */
export function fromSidesOfOther(rng: Rng): Made {
  const [p, q] = pick(rng, [[3, 2], [2, 3], [4, 3], [5, 2], [1, 2], [3, 4], [5, 3], [3, 5], [2, 1], [5, 4]])
  const [x, y, z] = sides(rng, 2, 9) // AB, AC, BC of the unit triangle
  const [AB, AC, BC] = [p * x, p * y, p * z], [DE, DF, EF] = [q * x, q * y, q * z]
  const style = int(rng, 0, 2)
  const base = (ok: boolean) => ok && near(AB / DE, p / q) && near(AC / DF, p / q) && near(BC / EF, p / q)
  if (style === 0) {
    return {
      text: `Dacă $${SIM('ABC', 'DEF')}$, $AB = ${AB}$ cm, $DE = ${DE}$ cm, $DF = ${DF}$ cm și $EF = ${EF}$ cm, calculați lungimile segmentelor $AC$ și $BC$.`,
      solution: lines(
        `Din asemănare, $\\frac{AB}{DE} = \\frac{AC}{DF} = \\frac{BC}{EF} = \\frac{${AB}}{${DE}} = ${fr(p, q)}$.`,
        `$AC = ${fr(p, q)} \\cdot ${DF} = ${AC}$ cm și $BC = ${fr(p, q)} \\cdot ${EF} = ${BC}$ cm.`,
      ),
      verify: () => base(near(DF * AB / DE, AC) && near(EF * AB / DE, BC)),
      noFig: true,
    }
  }
  const P1 = AB + AC + BC, P2 = DE + DF + EF
  if (style === 1) {
    return {
      text: `Dacă $${SIM('ABC', 'MNP')}$, $MN = ${DE}$ cm, $NP = ${EF}$ cm, $MP = ${DF}$ cm, iar perimetrul triunghiului $ABC$ este egal cu $${P1}$ cm, calculați lungimile laturilor triunghiului $ABC$.`,
      solution: lines(
        `Raportul perimetrelor este egal cu raportul de asemănare: $k = \\frac{${P1}}{${DE} + ${EF} + ${DF}} = \\frac{${P1}}{${P2}} = ${fr(P1, P2)}$.`,
        `$AB = k \\cdot MN = ${AB}$ cm, $BC = k \\cdot NP = ${BC}$ cm și $AC = k \\cdot MP = ${AC}$ cm.`,
      ),
      verify: () => base(near(AB + BC + AC, P1) && near((DE * P1) / P2, AB)),
      noFig: true,
    }
  }
  return {
    text: `Triunghiurile $ABC$ și $MNP$ sunt asemenea, $${SIM('ABC', 'MNP')}$, cu $AB = ${AB}$ cm, $AC = ${AC}$ cm și $BC = ${BC}$ cm. Perimetrul triunghiului $MNP$ este egal cu $${P2}$ cm. Calculați lungimile laturilor triunghiului $MNP$.`,
    solution: lines(
      `$${P(T('ABC'))} = ${AB} + ${AC} + ${BC} = ${P1}$ cm, iar $\\frac{${P(T('MNP'))}}{${P(T('ABC'))}} = \\frac{${P2}}{${P1}} = ${fr(P2, P1)}$.`,
      `Fiecare latură a triunghiului $MNP$ este $${fr(P2, P1)}$ din latura corespunzătoare: $MN = ${DE}$ cm, $MP = ${DF}$ cm și $NP = ${EF}$ cm.`,
    ),
    verify: () => base(near((AB * P2) / P1, DE) && near(DE + DF + EF, P2)),
    noFig: true,
  }
}

/** p. 73 ex. 5–7, p. 79 test I.6: the angles of similar triangles follow the order of the letters */
export function similarAnglesMap(rng: Rng): Made {
  let a: number, b: number, c: number
  do {
    a = 5 * int(rng, 6, 17)
    b = int(rng, 30, 85)
    c = 180 - a - b
  } while (c < 25 || new Set([a, b, c]).size < 3)
  const style = int(rng, 0, 2)
  const t = style === 1 ? pick(rng, [['AMN', 'BCD'], ['AMN', 'PQR'], ['EFG', 'BCD']]) : pick(rng, NAMES)
  const [t1, t2] = t
  const verify = () => a + b + c === 180 && [a, b, c].every((v) => v > 0)
  if (style === 0) {
    return {
      text: `Dacă $${SIM(t1, t2)}$, $${an(t1[0])} = ${a}^\\circ$ și $${an(t1[2])} = ${c}^\\circ$, determinați $${an(t2[0])}$, $${an(t2[1])}$ și $${an(t2[2])}$.`,
      solution: lines(
        `$${an(t1[1])} = 180^\\circ - ${a}^\\circ - ${c}^\\circ = ${b}^\\circ$.`,
        `Unghiurile triunghiurilor asemenea sunt congruente în ordinea literelor: $${an(t2[0])} = ${a}^\\circ$, $${an(t2[1])} = ${b}^\\circ$, $${an(t2[2])} = ${c}^\\circ$.`,
      ),
      verify,
      noFig: true,
    }
  }
  if (style === 1) {
    return {
      text: `Dacă $${SIM(t1, t2)}$, $${an(t1[0])} = ${a}^\\circ$ și $${an(t2[2])} = ${c}^\\circ$, calculați măsurile unghiurilor $${t2[0]}$, $${t2[1]}$, $${t1[1]}$ și $${t1[2]}$.`,
      solution: lines(
        `Corespondența vârfurilor: $${t1[0]} \\to ${t2[0]}$, $${t1[1]} \\to ${t2[1]}$, $${t1[2]} \\to ${t2[2]}$.`,
        `$${an(t2[0])} = ${an(t1[0])} = ${a}^\\circ$ și $${an(t1[2])} = ${an(t2[2])} = ${c}^\\circ$.`,
        `$${an(t2[1])} = ${an(t1[1])} = 180^\\circ - ${a}^\\circ - ${c}^\\circ = ${b}^\\circ$.`,
      ),
      verify,
      noFig: true,
    }
  }
  return {
    text: `Dacă $${SIM(t1, t2)}$, $${an(t1[0])} = ${a}^\\circ$ și $${an(t1[1])} = ${b}^\\circ$, atunci cât este măsura unghiului $${t2[2]}$?`,
    solution: lines(
      `$${an(t2[2])} = ${an(t1[2])}$, unghiurile corespunzătoare fiind congruente.`,
      `$${an(t1[2])} = 180^\\circ - ${a}^\\circ - ${b}^\\circ = ${c}^\\circ$, deci $${an(t2[2])} = ${c}^\\circ$.`,
    ),
    verify,
    noFig: true,
  }
}

/** p. 74 ex. 8: MN ∥ BC, four lengths given, four asked */
export function parallelFourSegments(rng: Rng): Made {
  const [p, q] = pick(rng, RATIOS)
  const [s3, s2, s1] = sides(rng, 2, 7) // BC, AC, AB of the pattern triangle
  const AM = p * s1, AB = q * s1, MB = AB - AM, AN = p * s2, AC = q * s2, NC = AC - AN, MN = p * s3, BC = q * s3
  const [A, B, C] = tri(BC, AC, AB)
  const M = along(A, B, p / q), N = along(A, C, p / q)
  const fig = draw({ A, B, C, M, N }, { s: 'A-B-C-A M-N' })
  const style = int(rng, 0, 3)
  const k = fr(p, q)
  const thm = `$MN \\parallel BC$, deci, din teorema fundamentală a asemănării, $${SIM('AMN', 'ABC')}$: $\\frac{AM}{AB} = \\frac{AN}{AC} = \\frac{MN}{BC} = k$.`
  const intro = 'În triunghiul $ABC$ avem $MN \\parallel BC$, $M \\in AB$, $N \\in AC$.'
  const verify = () => parallel(M, N, B, C) && near(dist(A, M), AM) && near(dist(A, B), AB) && near(dist(M, B), MB)
    && near(dist(A, N), AN) && near(dist(A, C), AC) && near(dist(N, C), NC) && near(dist(M, N), MN) && near(dist(B, C), BC)
  const styles = [
    {
      text: `Dacă $AM = ${AM}$ cm, $AC = ${AC}$ cm, $MN = ${MN}$ cm și $BC = ${BC}$ cm, calculați $AB$, $BM$, $AN$ și $NC$.`,
      sol: [`$k = \\frac{MN}{BC} = \\frac{${MN}}{${BC}} = ${k}$.`, `$AB = AM : k = ${AB}$ cm, $BM = AB - AM = ${MB}$ cm.`, `$AN = k \\cdot AC = ${AN}$ cm, $NC = AC - AN = ${NC}$ cm.`],
    },
    {
      text: `Dacă $BM = ${MB}$ cm, $AB = ${AB}$ cm, $MN = ${MN}$ cm și $AN = ${AN}$ cm, calculați $AM$, $BC$, $AC$ și $NC$.`,
      sol: [`$AM = AB - BM = ${AM}$ cm, deci $k = \\frac{AM}{AB} = ${k}$.`, `$BC = MN : k = ${BC}$ cm.`, `$AC = AN : k = ${AC}$ cm, $NC = AC - AN = ${NC}$ cm.`],
    },
    {
      text: `Dacă $AM = ${AM}$ cm, $AB = ${AB}$ cm, $AC = ${AC}$ cm și $BC = ${BC}$ cm, calculați $AN$, $MN$, $MB$ și $NC$.`,
      sol: [`$k = \\frac{AM}{AB} = \\frac{${AM}}{${AB}} = ${k}$.`, `$AN = k \\cdot AC = ${AN}$ cm, $MN = k \\cdot BC = ${MN}$ cm.`, `$MB = AB - AM = ${MB}$ cm, $NC = AC - AN = ${NC}$ cm.`],
    },
    {
      text: `Dacă $AM = ${AM}$ cm, $MB = ${MB}$ cm, $AC = ${AC}$ cm și $BC = ${BC}$ cm, calculați $AB$, $AN$, $NC$ și $MN$.`,
      sol: [`$AB = AM + MB = ${AB}$ cm, deci $k = \\frac{AM}{AB} = ${k}$.`, `$AN = k \\cdot AC = ${AN}$ cm, $NC = AC - AN = ${NC}$ cm.`, `$MN = k \\cdot BC = ${MN}$ cm.`],
    },
  ]
  return { text: `${intro} ${styles[style].text}`, solution: lines(thm, ...styles[style].sol), verify, fig }
}

/** p. 74 ex. 10: points on two sides dividing them in the same ratio */
export function pointsOnSidesRatio(rng: Rng): Made {
  const [u, v] = pick(rng, [[2, 3], [3, 4], [3, 5], [2, 5], [4, 5], [1, 3], [1, 4]])
  const [a, b, c] = sides(rng, 3, 8) // MN, NP, MP of the unit triangle
  const MN = v * a, NP = v * b, MP = v * c, w = v - u
  const [M, N, Pp] = tri(MP === 0 ? 1 : NP, MP, MN) // vertex M on top, N and P below
  const A = along(N, M, u / v), B = along(N, Pp, u / v)
  const per = u * (a + b + c)
  return {
    text: `Triunghiul $MNP$ are $MN = ${MN}$ cm, $MP = ${MP}$ cm și $NP = ${NP}$ cm. Pe latura $MN$ se ia punctul $A$ astfel încât $\\frac{NA}{AM} = \\frac{${u}}{${w}}$, iar pe latura $NP$ punctul $B$ astfel încât $\\frac{NB}{BP} = \\frac{${u}}{${w}}$. Calculați perimetrul triunghiului $ABN$.`,
    solution: lines(
      `Din $\\frac{NA}{AM} = \\frac{NB}{BP}$, cu reciproca teoremei lui Thales, $AB \\parallel MP$.`,
      `Cum $\\frac{NA}{NM} = \\frac{${u}}{${v}}$, din teorema fundamentală a asemănării $${SIM('ANB', 'MNP')}$, cu raportul $\\frac{${u}}{${v}}$.`,
      `$${P(T('ABN'))} = \\frac{${u}}{${v}} \\cdot (${MN} + ${NP} + ${MP}) = \\frac{${u}}{${v}} \\cdot ${MN + NP + MP} = ${per}$ cm.`,
    ),
    verify: () => parallel(A, B, M, Pp) && near(dist(N, A) / dist(A, M), u / w) && near(dist(N, B) / dist(B, Pp), u / w) && near(perim(A, B, N), per) && near(dist(M, N), MN) && near(dist(M, Pp), MP),
    fig: draw({ M, N, P: Pp, A, B }, { s: 'M-N-P-M A-B' }),
  }
}

/** p. 74 ex. 11: the parallel to a side of an equilateral triangle */
export function equilateralParallel(rng: Rng): Made {
  const s = int(rng, 6, 24), a = int(rng, 2, s - 3)
  const N: Pt = [0, 0], Pp: Pt = [s, 0], M: Pt = [s / 2, (s * Math.sqrt(3)) / 2]
  const A = along(M, N, a / s), B = along(M, Pp, a / s)
  const res = 3 * s - a
  return {
    text: `Triunghiul echilateral $MNP$ are perimetrul egal cu $${3 * s}$ cm. Pe latura $MN$ se ia un punct $A$ astfel încât $AM = ${a}$ cm, iar prin $A$ se duce o paralelă la latura $NP$, care taie latura $MP$ în punctul $B$. Calculați perimetrul patrulaterului $ABPN$.`,
    solution: lines(
      `Latura triunghiului este $${3 * s} : 3 = ${s}$ cm.`,
      `$AB \\parallel NP$, deci $${SIM('MAB', 'MNP')}$: triunghiul $MAB$ este echilateral, $AB = MB = AM = ${a}$ cm.`,
      `$AN = BP = ${s} - ${a} = ${s - a}$ cm, deci $${P('ABPN')} = AB + BP + PN + NA = ${a} + ${s - a} + ${s} + ${s - a} = ${res}$ cm.`,
    ),
    verify: () => near(perim(M, N, Pp), 3 * s) && near(dist(A, M), a) && parallel(A, B, N, Pp) && near(perim(A, B, Pp, N), res),
    fig: draw({ M, N, P: Pp, A, B }, { s: 'M-N-P-M A-B' }),
  }
}

/** p. 74 ex. 12 and p. 75 ex. 24: the parallels from a point of a side make a parallelogram */
export function parallelogramSplit(rng: Rng): Made {
  const [p, q] = pick(rng, [[2, 5], [1, 3], [3, 4], [1, 2], [2, 3], [3, 5]])
  const [x, y, m] = sides(rng, 3, 8)
  const s = p + q
  const AB = s * x, AC = s * y, BC = s * m
  const [A, B, C] = tri(BC, AC, AB)
  const D = along(B, C, p / s)
  const E = meet(D, add(D, sub(B, A)), A, C), F = meet(D, add(D, sub(C, A)), A, B)
  const AE = p * y, AF = q * x
  return {
    text: `Triunghiul $ABC$ are $AB = ${AB}$ cm, $AC = ${AC}$ cm și $BC = ${BC}$ cm. Fie $D \\in BC$ astfel încât $\\frac{BD}{DC} = \\frac{${p}}{${q}}$. Prin $D$ se duc paralelele $DE$ la $AB$ ($E \\in AC$) și $DF$ la $AC$ ($F \\in AB$). Precizați natura patrulaterului $AEDF$ și calculați perimetrul lui.`,
    solution: lines(
      '$DE \\parallel AF$ și $DF \\parallel AE$, deci $AEDF$ este paralelogram.',
      `$BD = \\frac{${p}}{${s}} \\cdot ${BC} = ${p * m}$ cm și $DC = ${q * m}$ cm.`,
      `$DE \\parallel AB$: $\\frac{AE}{AC} = \\frac{BD}{BC}$ (teorema lui Thales), deci $AE = \\frac{${p}}{${s}} \\cdot ${AC} = ${AE}$ cm.`,
      `$DF \\parallel AC$: $\\frac{AF}{AB} = \\frac{DC}{BC}$, deci $AF = \\frac{${q}}{${s}} \\cdot ${AB} = ${AF}$ cm.`,
      `$${P('AEDF')} = 2 \\cdot (${AE} + ${AF}) = ${2 * (AE + AF)}$ cm.`,
    ),
    verify: () => parallel(A, E, F, D) && parallel(A, F, E, D) && near(dist(B, D) / dist(D, C), p / q) && near(perim(A, E, D, F), 2 * (AE + AF)) && near(dist(A, B), AB) && near(dist(A, C), AC),
    fig: draw({ A, B, C, D, E, F }, { s: 'A-B-C-A F-D-E' }),
  }
}

/** p. 74 ex. 14: MP ∥ AB and MQ ∥ CD for a point M of the diagonal */
export function diagonalParallels(rng: Rng): Made {
  const [p, q] = pick(rng, [[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [1, 1]])
  const s = int(rng, 2, 6), a = int(rng, 2, 6), b = int(rng, 2, 6), sum = p + q
  const AC = sum * s, AB = sum * a, CD = sum * b
  let A: Pt, B: Pt, C: Pt, D: Pt
  const longest = Math.max(AB, CD, AC)
  let tries = 0
  do {
    const th = rad(35 + rng() * 40), ph = rad(35 + rng() * 40)
    A = [0, 0]
    C = [longest, 0]
    B = [AB * Math.cos(th), AB * Math.sin(th)]
    D = [C[0] - CD * Math.cos(ph), -CD * Math.sin(ph)]
    tries++
  } while (!convex(A, B, C, D) && tries < 200)
  const scaleC: Pt = [longest, 0]
  const M = along(A, scaleC, p / sum)
  const Pp = meet(M, add(M, sub(B, A)), B, scaleC), Q = meet(M, add(M, sub(D, scaleC)), A, D)
  const MP = q * a, MQ = p * b
  return {
    text: `În patrulaterul convex $ABCD$, $M$ este un punct pe diagonala $AC$ astfel încât $\\frac{AM}{MC} = \\frac{${p}}{${q}}$. Se duc $MP \\parallel AB$, $P \\in BC$, și $MQ \\parallel CD$, $Q \\in AD$. Știind că $AB = ${AB}$ cm și $CD = ${CD}$ cm, calculați $MP$ și $MQ$, apoi verificați că $\\frac{MP}{AB} + \\frac{MQ}{CD} = 1$.`,
    solution: lines(
      `$MP \\parallel AB$, deci $${SIM('CMP', 'CAB')}$: $\\frac{MP}{AB} = \\frac{CM}{CA} = \\frac{${q}}{${sum}}$, de unde $MP = ${MP}$ cm.`,
      `$MQ \\parallel CD$, deci $${SIM('AMQ', 'ACD')}$: $\\frac{MQ}{CD} = \\frac{AM}{AC} = \\frac{${p}}{${sum}}$, de unde $MQ = ${MQ}$ cm.`,
      `$\\frac{MP}{AB} + \\frac{MQ}{CD} = \\frac{${q}}{${sum}} + \\frac{${p}}{${sum}} = 1$.`,
    ),
    verify: () => convex(A, B, C, D) && AC > 0 && near(dist(A, B), AB) && near(dist(C, D), CD) && parallel(M, Pp, A, B) && parallel(M, Q, C, D) && near(dist(M, Pp), MP) && near(dist(M, Q), MQ),
    fig: draw({ A, B, C, D, M, P: Pp, Q }, { s: 'A-B-C-D-A A-C M-P M-Q' }),
  }
}

/** p. 74 ex. 17: the bisector from A and then a parallel to BC */
export function bisectorThenParallel(rng: Rng): Made {
  const m = pick(rng, [2, 3, 4]), t = int(rng, 4, 8), g = int(rng, 2, 6)
  const AB = t, AD = m * t, BC = (m + 1) * g, ans = m * g
  let A: Pt, B: Pt, C: Pt, D: Pt
  let tries = 0
  do {
    const d = t * (m - 1) + t * (0.6 + rng() * 1.1)
    const x = (AB * AB - AD * AD + d * d) / (2 * d)
    A = [x, Math.sqrt(Math.max(AB * AB - x * x, 0))]
    B = [0, 0]
    D = [d, 0]
    const al = rad(35 + rng() * 50)
    C = [BC * Math.cos(al), -BC * Math.sin(al)]
    tries++
  } while ((!convex(A, B, C, D) || A[1] < 0.3 * t) && tries < 400)
  const E = meet(A, add(A, add(unit(sub(B, A)), unit(sub(D, A)))), B, D)
  const F = meet(E, add(E, sub(C, B)), D, C)
  return {
    text: `În patrulaterul $ABCD$, cu $AD = ${m}AB$ și $BC = ${BC}$ cm, se duce bisectoarea $AE$ a unghiului $BAD$, $E \\in BD$. Prin $E$ se duce paralela $EF$ la $BC$, $F \\in DC$. Calculați lungimea segmentului $EF$.`,
    solution: lines(
      `În triunghiul $ABD$, din teorema bisectoarei: $\\frac{BE}{ED} = \\frac{AB}{AD} = \\frac{1}{${m}}$, deci $\\frac{DE}{DB} = \\frac{${m}}{${m + 1}}$.`,
      `$EF \\parallel BC$, deci $${SIM('DEF', 'DBC')}$: $\\frac{EF}{BC} = \\frac{DE}{DB} = \\frac{${m}}{${m + 1}}$.`,
      `$EF = \\frac{${m}}{${m + 1}} \\cdot ${BC} = ${ans}$ cm.`,
    ),
    verify: () => convex(A, B, C, D) && near(dist(A, D) / dist(A, B), m) && near(angleAt(A, B, E), angleAt(A, E, D)) && parallel(E, F, B, C) && near(dist(B, C), BC) && near(dist(E, F), ans),
    fig: draw({ A, B, C, D, E, F }, { s: 'A-B-C-D-A B-D A-E E-F' }),
  }
}

/** the trapezoid AB ∥ CD with AB = a, CD = c, D shifted by u, height h */
const trapezoid = (a: number, c: number, u: number, h: number): [Pt, Pt, Pt, Pt] => [[0, 0], [a, 0], [u + c, h], [u, h]]

/** p. 82 ex. 18: parallels to the legs through the intersection of the diagonals */
export function parallelsFromO(rng: Rng): Made {
  let a: number, c: number
  do {
    a = int(rng, 12, 72)
    c = int(rng, 4, a - 4)
  } while ((a * (a - c)) % (a + c) !== 0)
  const [A, B, C, D] = trapezoid(a, c, a * 0.18, a * 0.45)
  const O = meet(A, C, B, D)
  const M = meet(O, add(O, sub(C, B)), A, B), N = meet(O, add(O, sub(D, A)), A, B)
  const AM = (a * a) / (a + c), AN = (a * c) / (a + c), res = AM - AN
  return {
    text: `În trapezul $ABCD$, $AB \\parallel CD$, cu $AB = ${a}$ cm și $CD = ${c}$ cm, prin punctul $O$ de intersecție a diagonalelor se duc $OM \\parallel BC$ și $ON \\parallel AD$, cu $M, N \\in AB$. Calculați lungimea segmentului $MN$.`,
    solution: lines(
      `$${SIM('AOB', 'COD')}$, deci $\\frac{AO}{OC} = \\frac{BO}{OD} = \\frac{${a}}{${c}}$, adică $\\frac{AO}{AC} = \\frac{${a}}{${a + c}}$ și $\\frac{DO}{DB} = \\frac{${c}}{${a + c}}$.`,
      `$OM \\parallel BC$: $\\frac{AM}{AB} = \\frac{AO}{AC}$, deci $AM = \\frac{${a} \\cdot ${a}}{${a + c}} = ${n(AM)}$ cm.`,
      `$ON \\parallel AD$: $\\frac{AN}{AB} = \\frac{DO}{DB}$, deci $AN = \\frac{${c} \\cdot ${a}}{${a + c}} = ${n(AN)}$ cm.`,
      `$MN = AM - AN = ${n(res)}$ cm.`,
    ),
    verify: () => parallel(O, M, B, C) && parallel(O, N, A, D) && near(dist(M, N), res) && near(dist(A, B), a) && near(dist(C, D), c),
    fig: draw({ A, B, C, D, O, M, N }, { s: 'A-B-C-D-A A-C B-D M-O-N' }),
  }
}

/** p. 74 ex. 16: the parallel to the median through a point of BC: PM + PN is constant */
export function medianParallelSum(rng: Rng): Made {
  const d = int(rng, 4, 9), e = int(rng, 1, 3), u = int(rng, 1, d - 1)
  const AD = d * e, BC = 2 * d, PN = e * u, PM = e * (2 * d - u)
  const ga = rad(65 + rng() * 40)
  const B: Pt = [0, 0], C: Pt = [BC, 0], D: Pt = [d, 0], A: Pt = [d + AD * Math.cos(ga), AD * Math.sin(ga)], Pp: Pt = [u, 0]
  const dir = sub(A, D)
  const N = meet(Pp, add(Pp, dir), A, B), M = meet(Pp, add(Pp, dir), A, C)
  return {
    text: `În triunghiul $ABC$, $AD$ este mediană, $D \\in BC$, $AD = ${AD}$ cm și $BC = ${BC}$ cm. Prin punctul $P \\in BD$, cu $BP = ${u}$ cm, se duce paralela la $AD$, care intersectează dreapta $AB$ în $N$ și dreapta $AC$ în $M$. Calculați $PN$, $PM$ și suma $PM + PN$.`,
    solution: lines(
      `$BD = DC = ${d}$ cm și $PN \\parallel AD$, deci $${SIM('BPN', 'BDA')}$: $PN = AD \\cdot \\frac{BP}{BD} = ${AD} \\cdot \\frac{${u}}{${d}} = ${PN}$ cm.`,
      `$PM \\parallel AD$, deci $${SIM('CPM', 'CDA')}$: $PM = AD \\cdot \\frac{PC}{DC} = ${AD} \\cdot \\frac{${BC - u}}{${d}} = ${PM}$ cm.`,
      `$PM + PN = ${PM + PN} = 2 \\cdot AD$, oricare ar fi punctul $P$ pe latura $BC$.`,
    ),
    verify: () => near(dist(A, D), AD) && near(dist(B, D), dist(D, C)) && parallel(Pp, N, A, D) && parallel(Pp, M, A, D) && near(dist(Pp, N), PN) && near(dist(Pp, M), PM) && near(PM + PN, 2 * AD),
    fig: draw({ A, B, C, D, P: Pp, N, M }, { s: 'A-B-C-A A-D M-N A-M' }),
  }
}

// ═════════════════════════ level 1: vii-similarity-criteria ═════════════════════════

const DECIMALS: [number, number, string][] = [[4, 5, '0{,}8'], [1, 2, '0{,}5'], [3, 4, '0{,}75'], [3, 5, '0{,}6'], [1, 4, '0{,}25'], [7, 10, '0{,}7'], [2, 5, '0{,}4']]

/** p. 81 ex. 2 b: the sides given as a fraction, a decimal and a percent */
export function proportionDisguised(rng: Rng): Made {
  const i = int(rng, 0, DECIMALS.length - 1)
  const [p, q, dec] = DECIMALS[i]
  const yes = rng() < 0.6
  const other = pick(rng, DECIMALS.filter(([a, b]) => a * q !== b * p))
  const third = yes ? [p, q] : [other[0], other[1]]
  const percent = (100 * third[0]) / third[1]
  const order = int(rng, 0, 2)
  const s1 = `$AB = \\frac{${p}}{${q}} \\cdot MN$`, s2 = `$AC = ${dec} \\cdot MP$`, s3 = `$BC = ${percent}\\% \\cdot NP$`
  const list = order === 0 ? [s1, s2, s3] : order === 1 ? [s2, s1, s3] : [s3, s1, s2]
  return {
    text: `Stabiliți dacă triunghiurile $ABC$ și $MNP$ sunt asemenea, știind că ${list[0]}, ${list[1]} și ${list[2]}. În caz afirmativ, precizați raportul de asemănare.`,
    solution: lines(
      `$\\frac{AB}{MN} = \\frac{${p}}{${q}}$, $\\frac{AC}{MP} = ${dec} = \\frac{${p}}{${q}}$, $\\frac{BC}{NP} = ${percent}\\% = ${fr(third[0], third[1])}$.`,
      yes
        ? `Toate cele trei rapoarte sunt egale, deci, după criteriul L.L.L., $${SIM('ABC', 'MNP')}$, cu raportul de asemănare $\\frac{${p}}{${q}}$.`
        : `Rapoartele nu sunt toate egale ($${fr(third[0], third[1])} \\neq \\frac{${p}}{${q}}$), deci triunghiurile nu sunt asemenea cu această corespondență a vârfurilor.`,
    ),
    verify: () => {
      const MN = 20, MP = 24, NP = 28
      const [AB, AC, BC] = [(p / q) * MN, (p / q) * MP, (percent / 100) * NP]
      return near(AB / MN, AC / MP) && near(AB / MN, BC / NP) === yes && near(Number(dec.replace('{,}', '.')), p / q)
    },
    noFig: true,
  }
}

/** p. 81 ex. 5: ∠ANM ≡ ∠ABC */
export function anglesSegment(rng: Rng): Made {
  let p: number, q: number, x: number, y: number, z: number
  do {
    ;[p, q] = pick(rng, [[3, 5], [2, 3], [1, 2], [3, 4], [2, 5], [4, 7]])
    ;[x, y, z] = sides(rng, 3, 8) // AB, AC, BC
  } while (!(y * p < x * q - p && x * p < y * q - p))
  const AB = q * x, AC = q * y, BC = q * z, MN = p * z, AM = p * y, AN = p * x
  const [A, B, C] = tri(BC, AC, AB)
  const M = along(A, B, AM / AB), N = along(A, C, AN / AC)
  return {
    text: `În triunghiul $ABC$, $M \\in AB$ și $N \\in AC$ astfel încât $${an('ANM')} \\equiv ${an('ABC')}$. Știind că $AB = ${AB}$ cm, $AC = ${AC}$ cm, $BC = ${BC}$ cm și $MN = ${MN}$ cm, calculați lungimile segmentelor $AM$ și $AN$.`,
    solution: lines(
      `Unghiul $A$ este comun și $${an('ANM')} \\equiv ${an('ABC')}$, deci $${SIM('ANM', 'ABC')}$ (criteriul U.U.).`,
      `$\\frac{AN}{AB} = \\frac{NM}{BC} = \\frac{AM}{AC} = \\frac{${MN}}{${BC}} = ${fr(p, q)}$.`,
      `$AM = ${fr(p, q)} \\cdot ${AC} = ${AM}$ cm și $AN = ${fr(p, q)} \\cdot ${AB} = ${AN}$ cm.`,
    ),
    verify: () => near(dist(A, M), AM) && near(dist(A, N), AN) && near(dist(M, N), MN) && near(angleAt(N, A, M), angleAt(B, A, C)) && dist(A, M) < AB && dist(A, N) < AC,
    fig: draw({ A, B, C, M, N }, { s: 'A-B-C-A M-N', ang: ['ANM', 'ABC'] }),
  }
}

/** p. 82 ex. 11: the ratio of similarity from the two areas */
export function areasRatio(rng: Rng): Made {
  const [t1, t2] = pick(rng, NAMES)
  let u: number, v: number
  do {
    u = int(rng, 2, 9)
    v = int(rng, 2, 9)
  } while (u === v || gcd(u, v) !== 1)
  const c = pick(rng, [1, 1, 2, 3, 4]), m = int(rng, 2, 8)
  const S1 = c * u * u, S2 = c * v * v, P1 = m * u, P2 = m * v
  const ask = rng() < 0.6
  return {
    text: `Triunghiurile $${t1}$ și $${t2}$ sunt asemenea, $${A_(t1)} = ${S1}$ cm² și $${A_(t2)} = ${S2}$ cm². Aflați raportul de asemănare al celor două triunghiuri${ask ? ` și, dacă perimetrul triunghiului $${t1}$ este de $${P1}$ cm, perimetrul triunghiului $${t2}$` : ''}.`,
    solution: lines(
      `Raportul ariilor a două triunghiuri asemenea este pătratul raportului de asemănare: $k^2 = \\frac{${S1}}{${S2}} = \\frac{${u * u}}{${v * v}}$, deci $k = \\frac{${u}}{${v}}$.`,
      ask ? `Raportul perimetrelor este $k$, deci $${P(T(t2))} = ${P1} \\cdot \\frac{${v}}{${u}} = ${P2}$ cm.` : '',
    ),
    verify: () => near(Math.sqrt(S1 / S2), u / v) && near((P1 / P2) ** 2, S1 / S2),
    noFig: true,
  }
}

// ═════════════════════════ level 2: vii-similar-triangles ═════════════════════════

/** p. 75 ex. 20: GH ∥ DE in the right triangle with its altitude */
export function rightAltitudeParallel(rng: Rng): Made {
  const t = pick(rng, [5, 10, 15]), swap = rng() < 0.5
  const a = (swap ? 4 : 3) * t, b = (swap ? 3 : 4) * t, c = 5 * t
  const EG = (a * a) / c, GH = (a * b * b) / (c * c), FG = c - EG
  const [D, E, F, G, H] = pick(rng, ['DEFGH', 'ABCDE', 'MNPQR']).split('')
  const pD: Pt = [0, 0], pE: Pt = [a, 0], pF: Pt = [0, b]
  const pG = foot(pD, pE, pF), pH = foot(pG, pD, pF)
  return {
    text: `În triunghiul dreptunghic $${D}${E}${F}$, $${an(D)} = 90^\\circ$, segmentul $${D}${G}$ este înălțime, $${G} \\in ${E}${F}$, iar segmentul $${G}${H}$ este înălțime în triunghiul $${D}${G}${F}$, $${H} \\in ${D}${F}$. Dacă $${D}${E} = ${a}$ cm, $${E}${F} = ${c}$ cm și $${E}${G} = ${n(EG)}$ cm, calculați lungimea segmentului $${G}${H}$.`,
    solution: lines(
      `$${G}${H} \\perp ${D}${F}$ și $${D}${E} \\perp ${D}${F}$, deci $${G}${H} \\parallel ${D}${E}$.`,
      `Din teorema fundamentală a asemănării, $${SIM(F + H + G, F + D + E)}$, deci $\\frac{${G}${H}}{${D}${E}} = \\frac{${F}${G}}{${F}${E}}$.`,
      `$${F}${G} = ${E}${F} - ${E}${G} = ${c} - ${n(EG)} = ${n(FG)}$ cm, deci $${G}${H} = \\frac{${a} \\cdot ${n(FG)}}{${c}} = ${n(GH)}$ cm.`,
    ),
    verify: () => near(dist(pD, pE), a) && near(dist(pE, pF), c) && near(dist(pE, pG), EG) && near(dist(pG, pH), GH) && parallel(pG, pH, pD, pE),
    fig: draw({ [D]: pD, [E]: pE, [F]: pF, [G]: pG, [H]: pH }, { s: `${D}-${E}-${F}-${D} ${D}-${G}-${H}`, ra: [`${E}${D}${F}`, `${D}${G}${F}`, `${G}${H}${D}`] }),
  }
}

/** p. 74–75 ex. 21: the nature of a triangle similar to itself in another order */
export function similarIsoscelesTypes(rng: Rng): Made {
  const t = pick(rng, ['MNP', 'ABC', 'DEF'])
  const [X, Y, Z] = t.split('')
  const u = int(rng, 4, 20)
  if (rng() < 0.6) {
    let w: number
    do w = int(rng, 3, 2 * u - 2); while (w === u)
    const [a, b, c] = tri(w, u, u)
    return {
      text: `Dacă $${SIM(t, X + Z + Y)}$, $${X}${Y} = ${u}$ cm și $${Y}${Z} = ${w}$ cm, stabiliți natura triunghiului $${t}$ și calculați perimetrul lui.`,
      solution: lines(
        `Din asemănare, $${an(Y)} = ${an(Z)}$ (unghiurile corespunzătoare sunt congruente), deci triunghiul $${t}$ este isoscel cu $${X}${Y} = ${X}${Z} = ${u}$ cm.`,
        `$${P(T(t))} = 2 \\cdot ${u} + ${w} = ${2 * u + w}$ cm.`,
      ),
      verify: () => near(dist(a, b), u) && near(dist(a, c), u) && near(angleAt(b, a, c), angleAt(c, a, b)) && near(perim(a, b, c), 2 * u + w),
      noFig: true,
    }
  }
  const [a, b, c] = tri(u, u, u)
  return {
    text: `Dacă $${SIM(t, Z + X + Y)}$ și $${X}${Y} = ${u}$ cm, stabiliți natura triunghiului $${t}$ și calculați perimetrul lui.`,
    solution: lines(
      `Din asemănare, $${an(X)} = ${an(Z)}$, $${an(Y)} = ${an(X)}$ și $${an(Z)} = ${an(Y)}$, deci toate unghiurile sunt congruente: triunghiul $${t}$ este echilateral.`,
      `$${P(T(t))} = 3 \\cdot ${u} = ${3 * u}$ cm.`,
    ),
    verify: () => near(angleAt(a, b, c), 60) && near(angleAt(b, a, c), 60) && near(perim(a, b, c), 3 * u),
    noFig: true,
  }
}

const UV: [number, number][] = [[2, 1], [3, 1], [3, 2], [4, 3], [5, 3], [5, 2]]

/** p. 74 ex. 13, 18; p. 75 ex. 23; p. 76 ex. 35; p. 84 ex. 39; p. 79 test III.1: the legs of a trapezoid meet */
export function legsMeetPerimeter(rng: Rng): Made {
  const [p, q] = pick(rng, UV)
  const [a, b, g] = sides(rng, 4, 12)
  const AB = p * g, CD = q * g, AD = (p - q) * a, BC = (p - q) * b
  // the triangle PAB with PA = p·a, PB = p·b, AB = p·g
  const [Pp, A, B] = tri(AB, p * b, p * a)
  const D = along(Pp, A, q / p), C = along(Pp, B, q / p)
  const big = p * (a + b + g), small = q * (a + b + g)
  return {
    text: `Trapezul $ABCD$, $AB \\parallel CD$, are $AB = ${AB}$ cm, $CD = ${CD}$ cm, $AD = ${AD}$ cm și $BC = ${BC}$ cm. Dacă $AD \\cap BC = \\{P\\}$, calculați perimetrele triunghiurilor $PAB$ și $PCD$.`,
    solution: lines(
      `$CD \\parallel AB$, deci $${SIM('PDC', 'PAB')}$, cu $\\frac{PD}{PA} = \\frac{PC}{PB} = \\frac{CD}{AB} = \\frac{${q}}{${p}}$.`,
      `Din $PA - PD = AD = ${AD}$ rezultă $PA = ${p * a}$ cm și $PD = ${q * a}$ cm; analog $PB = ${p * b}$ cm și $PC = ${q * b}$ cm.`,
      `$${P(T('PAB'))} = ${p * a} + ${p * b} + ${AB} = ${big}$ cm, $${P(T('PCD'))} = ${q * a} + ${q * b} + ${CD} = ${small}$ cm.`,
    ),
    verify: () => parallel(C, D, A, B) && near(dist(A, D), AD) && near(dist(B, C), BC) && near(dist(A, B), AB) && near(dist(C, D), CD) && near(perim(Pp, A, B), big) && near(perim(Pp, D, C), small),
    fig: draw({ P: Pp, A, B, C, D }, { s: 'A-B-C-D-A D-P-C' }),
  }
}

/** p. 75 ex. 25: two medians and a parallel through the centroid */
export function medianParallelCentroid(rng: Rng): Made {
  let x: number, y: number, z: number
  do {
    x = int(rng, 2, 7)
    y = int(rng, 4, 14)
    z = int(rng, 8, 40)
  } while (!fair(3 * y, z, 6 * x))
  const AB = 6 * x, BC = 3 * y
  const [A, B, C] = tri(BC, z, AB)
  const D = mid(B, C), E = mid(A, B), G = meet(A, D, C, E)
  const F = meet(G, add(G, sub(C, B)), A, B)
  return {
    text: `În triunghiul $ABC$, $AD$ și $CE$ sunt mediane, cu $D \\in BC$, $E \\in AB$, iar $AD \\cap CE = \\{G\\}$. Prin $G$ se duce $GF \\parallel BC$, cu $F \\in AB$. Știind că $BC = ${BC}$ cm și $AB = ${AB}$ cm, calculați lungimile segmentelor $GF$ și $EF$.`,
    solution: lines(
      '$G$ este centrul de greutate, deci $AG = \\frac{2}{3} \\cdot AD$.',
      `$GF \\parallel BD$, deci $${SIM('AFG', 'ABD')}$: $\\frac{GF}{BD} = \\frac{AF}{AB} = \\frac{AG}{AD} = \\frac{2}{3}$.`,
      `$BD = ${BC} : 2 = ${n(BC / 2)}$ cm, deci $GF = \\frac{2}{3} \\cdot ${n(BC / 2)} = ${BC / 3}$ cm.`,
      `$AF = \\frac{2}{3} \\cdot ${AB} = ${4 * x}$ cm și $AE = ${3 * x}$ cm, deci $EF = AF - AE = ${x}$ cm.`,
    ),
    verify: () => parallel(G, F, B, C) && near(dist(G, F), BC / 3) && near(dist(E, F), x) && near(G[0], (A[0] + B[0] + C[0]) / 3) && near(dist(A, B), AB),
    fig: draw({ A, B, C, D, E, G, F }, { s: 'A-B-C-A A-D C-E F-G' }),
  }
}

/** p. 75 ex. 28: first show that MN ∥ BC, then the perimeter of AMN */
export function convParallelPerimeter(rng: Rng): Made {
  const [p, q] = pick(rng, RATIOS)
  const [a, b, c] = sides(rng, 3, 7) // AB, AC, BC of the unit triangle
  const AB = q * a, AC = q * b, BC = q * c, AM = p * a, AN = p * b
  const [A, B, C] = tri(BC, AC, AB)
  const M = along(A, B, p / q), N = along(A, C, AN / AC)
  const per = p * (a + b + c)
  return {
    text: `În triunghiul $ABC$ cu $AB = ${AB}$ cm, $AC = ${AC}$ cm și $BC = ${BC}$ cm se iau punctele $M \\in AB$ astfel încât $\\frac{AM}{MB} = \\frac{${p}}{${q - p}}$ și $N \\in AC$ astfel încât $AN = ${AN}$ cm. Arătați că $MN \\parallel BC$ și calculați perimetrul triunghiului $AMN$.`,
    solution: lines(
      `$\\frac{AM}{MB} = \\frac{${p}}{${q - p}}$, deci $AM = \\frac{${p}}{${q}} \\cdot ${AB} = ${AM}$ cm.`,
      `$\\frac{AM}{AB} = \\frac{${p}}{${q}}$ și $\\frac{AN}{AC} = \\frac{${AN}}{${AC}} = \\frac{${p}}{${q}}$, deci $MN \\parallel BC$ (reciproca teoremei lui Thales).`,
      `$${SIM('AMN', 'ABC')}$, deci $MN = \\frac{${p}}{${q}} \\cdot ${BC} = ${p * c}$ cm.`,
      `$${P(T('AMN'))} = ${AM} + ${AN} + ${p * c} = ${per}$ cm.`,
    ),
    verify: () => near(dist(A, M) / dist(M, B), p / (q - p)) && near(dist(A, N), AN) && parallel(M, N, B, C) && near(perim(A, M, N), per),
    fig: draw({ A, B, C, M, N }, { s: 'A-B-C-A M-N' }),
  }
}

/** p. 74 ex. 9 (and p. 86 test 1.1): the perimeter of the trapezoid left by the parallel */
export function trapezoidMBCN(rng: Rng): Made {
  const [p, q] = pick(rng, RATIOS)
  const [a, b, c] = sides(rng, 3, 8) // AB, AC, BC of the unit triangle
  const AB = q * a, AC = q * b, BC = q * c
  const [A, B, C] = tri(BC, AC, AB)
  const M = along(A, B, p / q), N = meet(M, add(M, sub(C, B)), A, C)
  const MB = (q - p) * a, NC = (q - p) * b, MN = p * c
  const res = MB + BC + NC + MN
  return {
    text: `Fie triunghiul $ABC$ cu $AB = ${AB}$ cm, $AC = ${AC}$ cm și $BC = ${BC}$ cm, iar $M \\in AB$ astfel încât $\\frac{MB}{AM} = \\frac{${q - p}}{${p}}$. Dacă $MN \\parallel BC$, $N \\in AC$, calculați perimetrul trapezului $MBCN$.`,
    solution: lines(
      `Din $\\frac{MB}{AM} = \\frac{${q - p}}{${p}}$ rezultă $AM = \\frac{${p}}{${q}} \\cdot ${AB} = ${p * a}$ cm și $MB = ${MB}$ cm.`,
      `$MN \\parallel BC$, deci $${SIM('AMN', 'ABC')}$: $AN = \\frac{${p}}{${q}} \\cdot ${AC} = ${p * b}$ cm și $MN = \\frac{${p}}{${q}} \\cdot ${BC} = ${MN}$ cm.`,
      `$NC = ${AC} - ${p * b} = ${NC}$ cm, deci $${P('MBCN')} = ${MB} + ${BC} + ${NC} + ${MN} = ${res}$ cm.`,
    ),
    verify: () => near(dist(M, B) / dist(A, M), (q - p) / p) && parallel(M, N, B, C) && near(perim(M, B, C, N), res) && near(dist(A, B), AB) && near(dist(A, C), AC),
    fig: draw({ A, B, C, M, N }, { s: 'A-B-C-A M-N' }),
  }
}

/** p. 75 ex. 29: the distance between the centroids of ABC and BCD */
export function twoCentroids(rng: Rng): Made {
  const u = int(rng, 3, 20), AD = 3 * u
  let A: Pt, B: Pt, C: Pt, D: Pt
  do {
    A = [0, 0]
    D = [AD, 0]
    B = [AD * (-0.15 + rng() * 0.3), AD * (0.5 + rng() * 0.3)]
    C = [AD * (0.65 + rng() * 0.3), AD * (0.5 + rng() * 0.4)]
  } while (!convex(A, B, C, D))
  const G1: Pt = times(add(add(A, B), C), 1 / 3), G2: Pt = times(add(add(B, C), D), 1 / 3)
  const [g1, g2] = ['G_1', 'G_2']
  return {
    text: `În patrulaterul $ABCD$ cu latura $AD = ${AD}$ cm se notează cu $${g1}$ centrul de greutate al triunghiului $ABC$ și cu $${g2}$ centrul de greutate al triunghiului $BCD$. Arătați că $${g1}${g2} \\parallel AD$ și calculați lungimea segmentului $${g1}${g2}$.`,
    solution: lines(
      `Fie $M$ mijlocul lui $BC$. Atunci $${g1} \\in AM$, cu $M${g1} = \\frac{1}{3} MA$, și $${g2} \\in DM$, cu $M${g2} = \\frac{1}{3} MD$.`,
      `$\\frac{M${g1}}{MA} = \\frac{M${g2}}{MD}$, deci $${g1}${g2} \\parallel AD$ și $${SIM('M' + g1 + g2, 'MAD')}$, cu raportul $\\frac{1}{3}$.`,
      `$${g1}${g2} = \\frac{AD}{3} = ${u}$ cm.`,
    ),
    verify: () => convex(A, B, C, D) && parallel(G1, G2, A, D) && near(dist(G1, G2), u) && near(dist(A, D), AD),
    fig: draw({ A, B, C, D, M: mid(B, C), G1, G2 }, { s: 'A-B-C-D-A A-M D-M G1-G2', l: { G1: 'w', G2: 'e' } }),
  }
}

/** every a = AB = AC, b = BC with whole AD = a²/(a+b) and DC = ab/(a+b) */
const BISECT: [number, number][] = []
for (let a = 10; a <= 60; a++) for (let b = 4; b < 1.6 * a; b++) if ((a * a) % (a + b) === 0 && b !== a) BISECT.push([a, b])

/** p. 76 ex. 31 and p. 83 ex. 19: bisector of the base angle, then a parallel to the other side */
export function bisectorIsosceles(rng: Rng): Made {
  const [a, b] = pick(rng, BISECT)
  const AD = (a * a) / (a + b), DC = (a * b) / (a + b)
  const [A, B, C] = tri(b, a, a)
  const D = along(A, C, a / (a + b)), E = meet(D, add(D, sub(B, A)), B, C)
  return {
    text: `În triunghiul isoscel $ABC$, cu $AB = AC = ${a}$ cm și $BC = ${b}$ cm, se duce bisectoarea $BD$ a unghiului $ABC$, $D \\in AC$. Calculați lungimile segmentelor $AD$ și $DC$. Știind că $DE \\parallel AB$, $E \\in BC$, calculați lungimea segmentului $DE$.`,
    solution: lines(
      `Din teorema bisectoarei: $\\frac{AD}{DC} = \\frac{AB}{BC} = \\frac{${a}}{${b}}$, deci $\\frac{DC}{AC} = \\frac{${b}}{${a + b}}$.`,
      `$DC = \\frac{${b}}{${a + b}} \\cdot ${a} = ${DC}$ cm și $AD = ${a} - ${DC} = ${AD}$ cm.`,
      `$DE \\parallel AB$, deci $${SIM('CDE', 'CAB')}$: $\\frac{DE}{AB} = \\frac{CD}{CA}$. Cum $AB = AC$, rezultă $DE = DC = ${DC}$ cm.`,
    ),
    verify: () => near(angleAt(B, A, D), angleAt(B, D, C)) && near(dist(A, D), AD) && near(dist(D, C), DC) && parallel(D, E, A, B) && near(dist(D, E), DC),
    fig: draw({ A, B, C, D, E }, { s: 'A-B-C-A B-D D-E' }),
  }
}

/** p. 76 ex. 34, p. 77 ex. 43, p. 87 test 4.1: a parallel to the bases cuts the legs in a given ratio */
export function parallelInTrapezoid(rng: Rng): Made {
  let a: number, c: number, p: number, w: number
  do {
    ;[p, w] = pick(rng, [[2, 5], [3, 5], [2, 3], [1, 3], [3, 4], [1, 2], [2, 1], [3, 2]])
    a = int(rng, 12, 60)
    c = int(rng, 6, a - 5)
  } while ((w * a + p * c) % (p + w) !== 0)
  const ans = (w * a + p * c) / (p + w), lam = p / (p + w)
  const [A, B, C, D] = trapezoid(a, c, a * 0.15, a * 0.5)
  const E = along(A, D, lam), F = meet(E, add(E, sub(B, A)), B, C)
  const style = rng() < 0.5
  const ratio = style ? `\\frac{AE}{ED} = \\frac{${p}}{${w}}` : `\\frac{DE}{AE} = \\frac{${w}}{${p}}`
  return {
    text: `În trapezul $ABCD$, $AB \\parallel CD$, avem $AB = ${a}$ cm, $CD = ${c}$ cm, iar $E \\in AD$ astfel încât $${ratio}$. Știind că $EF \\parallel AB$, $F \\in BC$, calculați lungimea segmentului $EF$.`,
    solution: lines(
      `Ducem diagonala $AC$, care intersectează $EF$ în $G$. Din $\\frac{AE}{AD} = \\frac{${p}}{${p + w}}$ și $EG \\parallel DC$: $EG = \\frac{${p}}{${p + w}} \\cdot ${c}$.`,
      `Din Thales, $\\frac{CG}{CA} = \\frac{DE}{DA} = \\frac{${w}}{${p + w}}$, iar $GF \\parallel AB$, deci $GF = \\frac{${w}}{${p + w}} \\cdot ${a}$.`,
      `$EF = EG + GF = \\frac{${p} \\cdot ${c} + ${w} \\cdot ${a}}{${p + w}} = ${ans}$ cm.`,
    ),
    verify: () => parallel(E, F, A, B) && near(dist(A, E) / dist(E, D), p / w) && near(dist(E, F), ans) && near(dist(A, B), a) && near(dist(C, D), c),
    fig: draw({ A, B, C, D, E, F }, { s: 'A-B-C-D-A E-F A-C' }),
  }
}

/** p. 76 ex. 36: the parallel to the bases through the intersection of the diagonals, up to one leg */
export function trapezoidOParallel(rng: Rng): Made {
  let a: number, c: number
  do {
    a = int(rng, 8, 60)
    c = int(rng, 4, a - 2)
  } while ((a * c) % (a + c) !== 0)
  const ans = (a * c) / (a + c)
  const [A, B, C, D] = trapezoid(a, c, a * 0.15, a * 0.55)
  const O = meet(A, C, B, D), M = meet(O, add(O, sub(B, A)), A, D)
  return {
    text: `În trapezul $ABCD$, $AB \\parallel CD$, cu $AB = ${a}$ cm și $CD = ${c}$ cm, prin punctul $O$ de intersecție a diagonalelor se duce $OM \\parallel AB$, $M \\in AD$. Calculați lungimea segmentului $OM$.`,
    solution: lines(
      `$${SIM('AOB', 'COD')}$, deci $\\frac{AO}{OC} = \\frac{BO}{OD} = \\frac{${a}}{${c}}$, adică $\\frac{DO}{DB} = \\frac{${c}}{${a + c}}$.`,
      `$OM \\parallel AB$, deci $${SIM('DMO', 'DAB')}$: $\\frac{OM}{AB} = \\frac{DO}{DB} = \\frac{${c}}{${a + c}}$.`,
      `$OM = \\frac{${a} \\cdot ${c}}{${a + c}} = ${ans}$ cm.`,
    ),
    verify: () => parallel(O, M, A, B) && near(dist(O, M), ans) && near(dist(A, B), a) && near(dist(C, D), c),
    fig: draw({ A, B, C, D, O, M }, { s: 'A-B-C-D-A A-C B-D M-O' }),
  }
}

// ═════════════════════════ level 2: vii-similarity-criteria ═════════════════════════

/** right trapezoids whose slanted leg equals the short base: x² + y² = z² */
const TRAPS: [number, number, number][] = []
for (let x = 3; x <= 48; x++) for (let y = 3; y <= 48; y++) {
  const z = Math.round(Math.hypot(x, y))
  if (z * z === x * x + y * y && z <= 50) TRAPS.push([x, y, z])
}
const TRAPS_MB = TRAPS.filter(([x, , z]) => (z * (z + x)) % x === 0)
const TRAPS_P = TRAPS.filter(([x, y, z]) => (z * (x + y + z)) % x === 0)

/** p. 76 ex. 37 and p. 82 ex. 15: right trapezoid with a diagonal as bisector, the legs meet at M */
export function rightTrapezoidBisector(rng: Rng): Made {
  const perimeterStyle = rng() < 0.5
  const [x, y, z] = pick(rng, perimeterStyle ? TRAPS_P : TRAPS_MB)
  const L = z + x // the long base
  const O: Pt = [0, 0], L1: Pt = [L, 0], S0: Pt = [0, y], S1: Pt = [z, y]
  const Mp: Pt = [0, (L * y) / x]
  if (!perimeterStyle) {
    const MB = (L * z) / x
    return {
      text: `În trapezul dreptunghic $ABCD$, $AB \\parallel CD$, $${an('A')} = 90^\\circ$, $AB = ${L}$ cm, $DC = ${z}$ cm, iar diagonala $BD$ este bisectoarea unghiului $ABC$. Dacă $AD = ${y}$ cm și $AD \\cap BC = \\{M\\}$, calculați lungimea segmentului $MB$.`,
      solution: lines(
        `$AB \\parallel CD$, deci $${an('CDB')} = ${an('ABD')} = ${an('DBC')}$: triunghiul $BCD$ este isoscel și $BC = CD = ${z}$ cm.`,
        `$CD \\parallel AB$, deci $${SIM('MDC', 'MAB')}$: $\\frac{MC}{MB} = \\frac{DC}{AB} = \\frac{${z}}{${L}}$.`,
        `$BC = MB - MC$, deci $\\frac{${L - z}}{${L}} \\cdot MB = ${z}$, adică $MB = \\frac{${z} \\cdot ${L}}{${x}} = ${MB}$ cm.`,
      ),
      verify: () => near(angleAt(L1, O, S0), angleAt(L1, S0, S1)) && near(dist(L1, S1), z) && near(dist(S0, S1), z) && near(dist(Mp, L1), MB) && near(dist(O, S0), y) && near(dist(O, L1), L),
      fig: draw({ A: O, B: L1, C: S1, D: S0, M: Mp }, { s: 'A-B-C-D-A D-M-C B-D', ra: ['DAB'] }),
    }
  }
  const MA = (y * z) / x, MD = (z * z) / x, per = MA + z + MD
  return {
    text: `În trapezul dreptunghic $ABCD$, $BC \\parallel AD$, $${an('A')} = ${an('B')} = 90^\\circ$, $AD = ${z}$ cm, $BC = ${L}$ cm și $AB = ${y}$ cm, iar diagonala $AC$ este bisectoarea unghiului $BCD$. Dacă $AB \\cap DC = \\{M\\}$, calculați perimetrul triunghiului $MAD$.`,
    solution: lines(
      `$AD \\parallel BC$, deci $${an('DAC')} = ${an('ACB')} = ${an('ACD')}$: triunghiul $ACD$ este isoscel, $DC = AD = ${z}$ cm.`,
      `$AD \\parallel BC$, deci $${SIM('MAD', 'MBC')}$: $\\frac{MA}{MB} = \\frac{MD}{MC} = \\frac{AD}{BC} = \\frac{${z}}{${L}}$.`,
      `$MB - MA = AB = ${y}$, deci $MA = \\frac{${y} \\cdot ${z}}{${x}} = ${MA}$ cm; $MC - MD = DC = ${z}$, deci $MD = \\frac{${z} \\cdot ${z}}{${x}} = ${MD}$ cm.`,
      `$${P(T('MAD'))} = ${MA} + ${z} + ${MD} = ${per}$ cm.`,
    ),
    verify: () => near(angleAt(L1, O, S0), angleAt(L1, S0, S1)) && near(dist(S0, S1), dist(L1, S1)) && near(dist(Mp, S0), MA) && near(dist(Mp, S1), MD) && near(perim(Mp, S0, S1), per) && near(dist(O, L1), L),
    fig: draw({ B: O, C: L1, D: S1, A: S0, M: Mp }, { s: 'B-C-D-A-B A-M-D A-C', ra: ['ABC'] }),
  }
}

/** (a, u, v): AB = a·u², CD = a·v², AD = a·u·v, with a whole PD */
const PERP: [number, number, number][] = []
for (const [u, v] of [[2, 1], [3, 1], [3, 2], [4, 1], [4, 3]] as [number, number][]) {
  for (let a = 1; a <= 40; a++) {
    if (a * u * u <= 135 && (a * u * v * v * v) % (u * u - v * v) === 0) PERP.push([a, u, v])
  }
}

/** p. 82 ex. 16 and p. 84 ex. 35: perpendicular diagonals in a right trapezoid: AD² = AB·CD */
export function rightTrapezoidPerp(rng: Rng): Made {
  const [a, u, v] = pick(rng, PERP)
  const AB = a * u * u, CD = a * v * v, AD = a * u * v
  const PD = (a * u * v * v * v) / (u * u - v * v), PA = PD + AD
  const A: Pt = [0, 0], B: Pt = [AB, 0], D: Pt = [0, AD], C: Pt = [CD, AD]
  const Pp = meet(A, D, B, C), O = meet(A, C, B, D)
  return {
    text: `În trapezul dreptunghic $ABCD$, $AB \\parallel CD$, $${an('A')} = ${an('D')} = 90^\\circ$, $AB = ${AB}$ cm, $CD = ${CD}$ cm, diagonalele $AC$ și $BD$ sunt perpendiculare. Dacă $AD \\cap BC = \\{P\\}$, calculați: a) lungimea înălțimii $AD$; b) lungimile segmentelor $PD$ și $PA$.`,
    solution: lines(
      `a) Din $AC \\perp BD$ rezultă $${an('DAC')} = ${an('ABD')}$ (ambele completează $${an('ADB')}$ până la $90^\\circ$), deci $${SIM('ADC', 'BAD')}$.`,
      `$\\frac{AD}{BA} = \\frac{DC}{AD}$, deci $AD^2 = AB \\cdot CD = ${AB} \\cdot ${CD} = ${AB * CD}$ și $AD = ${AD}$ cm.`,
      `b) $CD \\parallel AB$, deci $${SIM('PDC', 'PAB')}$: $\\frac{PD}{PA} = \\frac{${CD}}{${AB}}$, iar $PA = PD + ${AD}$. Se obține $PD = ${PD}$ cm și $PA = ${PA}$ cm.`,
    ),
    verify: () => near(dot(sub(C, A), sub(D, B)), 0) && near(dist(A, D), AD) && near(dist(Pp, D), PD) && near(dist(Pp, A), PA) && near(dist(C, D), CD) && O[1] > 0,
    fig: draw({ A, B, C, D, O, P: Pp }, { s: 'A-B-C-D-A A-C B-D D-P-C', ra: ['DAB', 'AOB'] }),
  }
}

/** right triangles, legs AB = c, AC = b */
const RIGHT: [number, number, number][] = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [6, 8, 10], [8, 6, 10], [8, 15, 17], [15, 8, 17]]

/** p. 82 ex. 14 and p. 83 ex. 27: ∠ABC ≡ ∠APR in a right triangle (antiparallel) */
export function antiparallelRight(rng: Rng): Made {
  let c: number, b: number, a: number, j: number, m: number
  do {
    ;[j, m] = pick(rng, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]])
    const t = m * int(rng, 1, 4)
    const [x, y, z] = pick(rng, RIGHT)
    c = x * t
    b = y * t
    a = z * t
  } while (!((j * c) / m < b && (j * b) / m < c && a <= 100))
  const k = j / m
  const AP = k * c, AR = k * b, PR = k * a
  const A: Pt = [0, 0], B: Pt = [c, 0], C: Pt = [0, b]
  const Pp: Pt = [0, AP], R: Pt = [AR, 0]
  const per = AP + AR + PR, quad = a + (b - AP) + PR + (c - AR), area = ((1 - k * k) * b * c) / 2
  const letters = rng() < 0.5 ? { r: 'R', p: 'P' } : { r: 'M', p: 'N' }
  const { r, p } = letters
  return {
    text: `În triunghiul dreptunghic $ABC$, cu $${an('BAC')} = 90^\\circ$, avem $AB = ${c}$ cm și $AC = ${b}$ cm. Punctele $${r} \\in AB$ și $${p} \\in AC$ sunt astfel încât $${an('ABC')} \\equiv ${an('A' + p + r)}$ și $A${p} = ${n(AP)}$ cm. Calculați: a) perimetrul triunghiului $A${r}${p}$; b) perimetrul patrulaterului $BC${p}${r}$; c) aria patrulaterului $BC${p}${r}$.`,
    solution: lines(
      `$BC = \\sqrt{${c}^2 + ${b}^2} = ${a}$ cm (teorema lui Pitagora).`,
      `$${an('A')}$ este comun și $${an('A' + p + r)} \\equiv ${an('ABC')}$, deci $${SIM('A' + p + r, 'ABC')}$, cu $\\frac{A${p}}{AB} = \\frac{A${r}}{AC} = \\frac{${p}${r}}{BC} = ${fr(j, m)}$.`,
      `$A${r} = ${n(AR)}$ cm, $${p}${r} = ${n(PR)}$ cm, deci a) $${P(T('A' + r + p))} = ${n(per)}$ cm.`,
      `b) $${P('BC' + p + r)} = BC + C${p} + ${p}${r} + ${r}B = ${a} + ${n(b - AP)} + ${n(PR)} + ${n(c - AR)} = ${n(quad)}$ cm.`,
      `c) $${A_('BC' + p + r)} = ${A_(T('ABC'))} - ${A_(T('A' + r + p))} = ${n((b * c) / 2)} - ${n((AP * AR) / 2)} = ${n(area)} ${CM2}$.`,
    ),
    verify: () => near(angleAt(B, A, C), angleAt(Pp, A, R)) && near(perim(A, R, Pp), per) && near(perim(B, C, Pp, R), quad) && near(polyArea(B, C, Pp, R), area) && AP < b && AR < c,
    fig: draw({ A, B, C, [r]: R, [p]: Pp }, { s: `A-B-C-A ${r}-${p}`, ra: ['BAC'] }),
  }
}

/** sides (BC, AC, AB) and the area of triangles with a whole area */
const HERON: [number, number, number, number][] = [[14, 15, 13, 84], [15, 13, 14, 84], [5, 6, 5, 12], [13, 10, 13, 60], [12, 13, 5, 30], [15, 17, 8, 60], [4, 5, 3, 6], [10, 17, 9, 36]]

/** p. 83 ex. 20: ∠ADE ≡ ∠ACB with D ∈ AB and E ∈ AC */
export function antiparallelHeron(rng: Rng): Made {
  const [a0, b0, c0, S0] = pick(rng, HERON)
  const [p, q] = pick(rng, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]].filter(([i, j]) => (b0 * i) / j <= c0 - 1 && (c0 * i) / j <= b0 - 1))
    ?? [1, 4]
  const BC = a0 * q, AC = b0 * q, AB = c0 * q, S = S0 * q * q
  const AD = (AC * p) / q, AE = (AB * p) / q, DE = (BC * p) / q
  const [A, B, C] = tri(BC, AC, AB)
  const D = along(A, B, AD / AB), E = along(A, C, AE / AC)
  const P1 = AD + AE + DE, quad = BC + (AC - AE) + DE + (AB - AD), area = S * (1 - (p * p) / (q * q))
  return {
    text: `În triunghiul $ABC$ cu $AB = ${AB}$ cm, $BC = ${BC}$ cm și $AC = ${AC}$ cm, aria este egală cu $${S}$ cm². Pe latura $AB$ se ia punctul $D$, iar pe latura $AC$ punctul $E$ astfel încât $${an('ADE')} \\equiv ${an('ACB')}$ și $AD = ${AD}$ cm. Calculați: a) perimetrul triunghiului $ADE$; b) perimetrul patrulaterului $BCED$; c) aria patrulaterului $BCED$.`,
    solution: lines(
      `$${an('A')}$ comun și $${an('ADE')} \\equiv ${an('ACB')}$, deci $${SIM('ADE', 'ACB')}$, cu $\\frac{AD}{AC} = \\frac{AE}{AB} = \\frac{DE}{CB} = \\frac{${AD}}{${AC}} = ${fr(p, q)}$.`,
      `$AE = ${AE}$ cm, $DE = ${DE}$ cm, deci a) $${P(T('ADE'))} = ${AD} + ${AE} + ${DE} = ${P1}$ cm.`,
      `b) $${P('BCED')} = BC + CE + ED + DB = ${BC} + ${AC - AE} + ${DE} + ${AB - AD} = ${quad}$ cm.`,
      `c) Raportul ariilor este $${fr(p * p, q * q)}$, deci $${A_(T('ADE'))} = ${fr(p * p, q * q)} \\cdot ${S} = ${n((S * p * p) / (q * q))} ${CM2}$ și $${A_('BCED')} = ${S} - ${n((S * p * p) / (q * q))} = ${n(area)} ${CM2}$.`,
    ),
    verify: () => near(polyArea(A, B, C), S) && near(angleAt(D, A, E), angleAt(C, A, B)) && near(dist(A, D), AD) && near(perim(A, D, E), P1) && near(perim(B, C, E, D), quad) && near(polyArea(B, C, E, D), area),
    fig: draw({ A, B, C, D, E }, { s: 'A-B-C-A D-E', ang: ['ADE', 'ACB'] }),
  }
}

// ═════════════════════════ level 3: vii-similar-triangles ═════════════════════════

/** p. 84 ex. 40: a square with a side on BC */
const SQUARES: [number, number][] = []
for (let a = 6; a <= 60; a++) for (let h = 4; h <= 40; h++) if ((a * h) % (a + h) === 0) SQUARES.push([a, h])

export function inscribedSquare(rng: Rng): Made {
  const [a, h] = pick(rng, SQUARES)
  const x = (a * h) / (a + h)
  const ax = a * (0.3 + rng() * 0.4)
  const A: Pt = [ax, h], B: Pt = [0, 0], C: Pt = [a, 0], D: Pt = [ax, 0]
  const Q = along(B, A, x / h), Pp = along(C, A, x / h), M: Pt = [Q[0], 0], N: Pt = [Pp[0], 0]
  return {
    text: `În triunghiul $ABC$, $AD$ este înălțime, $D \\in BC$. Pe laturile $AB$ și $AC$ se iau punctele $Q$ și $P$, iar pe latura $BC$ punctele $M$ și $N$ astfel încât $MNPQ$ să fie pătrat. Dacă $BC = ${a}$ cm și $AD = ${h}$ cm, calculați lungimea segmentului $MN$.`,
    solution: lines(
      `Notăm $MN = x$. $PQ \\parallel BC$, deci $${SIM('AQP', 'ABC')}$, iar raportul de asemănare este egal cu raportul înălțimilor corespunzătoare: $\\frac{PQ}{BC} = \\frac{AD - x}{AD}$.`,
      `$\\frac{x}{${a}} = \\frac{${h} - x}{${h}}$, deci $${h}x = ${a} \\cdot (${h} - x)$, adică $x = \\frac{${a} \\cdot ${h}}{${a} + ${h}} = ${x}$ cm.`,
    ),
    verify: () => near(dist(M, N), x) && near(dist(Q, M), x) && near(dist(Pp, Q), x) && near(dist(B, C), a) && near(dist(A, D), h),
    fig: draw({ A, B, C, D, M, N, P: Pp, Q }, { s: 'A-B-C-A A-D M-Q-P-N', ra: ['ADC'] }),
  }
}

/** p. 84 ex. 41: two segments in a parallelogram */
export function parallelogramMidpoints(rng: Rng): Made {
  const [j, k] = pick(rng, [[1, 1], [1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [3, 4], [1, 4]])
  const nn = j / (j + k)
  const b: Pt = [6, 0], d: Pt = [2 + rng(), 4], A: Pt = [0, 0], B = b, C = add(b, d), D = d
  const M = times(d, 0.5), N = times(b, nn), Pp = meet(C, M, D, N)
  const [p, q] = [j, 2 * (j + k)]
  const where = j === k ? 'mijlocul lui $AB$' : `un punct pe $AB$ astfel încât $\\frac{AN}{NB} = \\frac{${j}}{${k}}$`
  return {
    text: `În paralelogramul $ABCD$, $M$ este mijlocul laturii $AD$, iar $N$ este ${where}. Dacă $CM \\cap DN = \\{P\\}$, calculați valoarea raportului $\\frac{PM}{PC}$.`,
    solution: lines(
      'Fie $Q$ intersecția dreptelor $CM$ și $AB$. $\\triangle QAM \\equiv \\triangle CDM$ (cazul U.L.U.), deci $QA = CD = AB$ și $QM = MC$.',
      `Cum $AN = \\frac{${j}}{${j + k}} \\cdot AB$, avem $QN = QA + AN = \\frac{${2 * j + k}}{${j + k}} \\cdot AB$.`,
      `$QN \\parallel CD$, deci $${SIM('PQN', 'PCD')}$: $\\frac{PQ}{PC} = \\frac{QN}{CD} = \\frac{${2 * j + k}}{${j + k}}$.`,
      `$PQ = PM + MQ = PM + MC = 2 \\cdot PM + PC$, deci $2 \\cdot PM = \\frac{${j}}{${j + k}} \\cdot PC$ și $\\frac{PM}{PC} = ${fr(p, q)}$.`,
    ),
    verify: () => near(dist(Pp, M) / dist(Pp, C), p / q) && parallel(B, C, A, D) && near(dist(A, N) / dist(N, B), j / k),
    fig: draw({ A, B, C, D, M, N, P: Pp }, { s: 'A-B-C-D-A C-M D-N' }),
  }
}

/** p. 77 ex. 45: through the midpoint of AD, a parallel to the diagonal BD */
export function lineThroughMidpoint(rng: Rng): Made {
  const BD = 2 * int(rng, 6, 40), NP = (3 * BD) / 2
  const B: Pt = [0, 0], D: Pt = [BD, 0]
  const A: Pt = [BD * (0.2 + rng() * 0.3), BD * (0.35 + rng() * 0.2)]
  const C = sub(add(B, D), A)
  const M = mid(A, D), dir = sub(D, B)
  const N = meet(M, add(M, dir), B, C), Pp = meet(M, add(M, dir), D, C), Q = meet(M, add(M, dir), A, B)
  return {
    text: `Prin mijlocul $M$ al laturii $AD$ a paralelogramului $ABCD$ se duce o paralelă la diagonala $BD$, care intersectează prelungirile laturilor $BC$ și $DC$ în $N$, respectiv $P$. Știind că $BD = ${BD}$ cm, calculați lungimea segmentului $NP$.`,
    solution: lines(
      'Fie $Q$ punctul în care paralela taie $AB$. $MQ \\parallel BD$ și $M$ mijlocul lui $AD$, deci $Q$ este mijlocul lui $AB$ și $MQ$ este linie mijlocie.',
      `$MQ = \\frac{BD}{2} = ${BD / 2}$ cm.`,
      `$\\triangle BQN \\equiv \\triangle AQM$ (U.L.U.: $BQ = QA$, unghiuri opuse la vârf, $BN \\parallel AM$), deci $QN = MQ = ${BD / 2}$ cm.`,
      `Analog, $\\triangle DMP \\equiv \\triangle AMQ$, deci $MP = MQ = ${BD / 2}$ cm.`,
      `$NP = NQ + QM + MP = 3 \\cdot ${BD / 2} = ${NP}$ cm.`,
    ),
    verify: () => near(dist(N, Pp), NP) && near(dist(Q, M), BD / 2) && near(dist(A, Q), dist(Q, B)) && parallel(N, Pp, B, D) && near(dist(B, D), BD),
    fig: draw({ A, B, C, D, M, N, P: Pp }, { s: 'A-B-C-D-A B-D N-P B-N D-P' }),
  }
}

const DIAG: [number, number][] = [[2, 3], [3, 2], [3, 1], [1, 2], [2, 1], [5, 3], [3, 5], [4, 3], [1, 3]]

/** p. 77 ex. 49, p. 87–88 tests 5.3 and 6.3, p. 79 test II.4: the diagonals of a trapezoid and a given ratio */
export function diagonalRatio(rng: Rng): Made {
  const [u, v] = pick(rng, DIAG) // AB = u·g, CD = v·g
  const g = int(rng, 3, 9), s = u + v, t = int(rng, 2, 8)
  const AB = u * g, CD = v * g, BD = s * t
  const [A, B, C, D] = trapezoid(AB, CD, AB * 0.1 + (AB - CD) * 0.3, Math.max(AB, CD) * 0.55)
  const O = meet(A, C, B, D)
  const AC = dist(A, C), BDfig = dist(B, D)
  const fig = draw({ A, B, C, D, O }, { s: 'A-B-C-D-A A-C B-D' })
  if (rng() < 0.5) {
    const DO = (BD * v) / s
    return {
      text: `În trapezul $ABCD$, $AB \\parallel CD$, cu $AC \\cap BD = \\{O\\}$, se dau $BD = ${BD}$ cm, $CD = ${CD}$ cm și $\\frac{CO}{AC} = \\frac{${v}}{${s}}$. Calculați lungimile segmentelor $DO$ și $AB$.`,
      solution: lines(
        `$${SIM('AOB', 'COD')}$, deci $\\frac{CO}{AC} = \\frac{DO}{BD}$.`,
        `$DO = \\frac{${v}}{${s}} \\cdot ${BD} = ${DO}$ cm.`,
        `$\\frac{CO}{OA} = \\frac{${v}}{${u}} = \\frac{CD}{AB}$, deci $AB = \\frac{${u} \\cdot ${CD}}{${v}} = ${AB}$ cm.`,
      ),
      verify: () => near(dist(C, O) / AC, v / s) && near((dist(D, O) / BDfig) * BD, DO) && near(dist(A, B), AB) && near(dist(C, D), CD),
      fig,
    }
  }
  const AC2 = s * t, AO = u * t
  const [X, Y, Z, W] = rng() < 0.5 ? ['A', 'B', 'C', 'D'] : ['M', 'N', 'P', 'Q']
  const fig2 = draw({ [X]: A, [Y]: B, [Z]: C, [W]: D, T: O }, { s: `${X}-${Y}-${Z}-${W}-${X} ${X}-${Z} ${Y}-${W}` })
  return {
    text: `În trapezul $${X}${Y}${Z}${W}$, $${X}${Y} \\parallel ${Z}${W}$, $${X}${Z} \\cap ${Y}${W} = \\{T\\}$, se dau $${X}${Z} = ${AC2}$ cm, $${X}${Y} = ${AB}$ cm și $\\frac{T${Y}}{${Y}${W}} = \\frac{${u}}{${s}}$. Calculați lungimile segmentelor $${X}T$ și $${Z}${W}$.`,
    solution: lines(
      `$${SIM(X + 'T' + Y, Z + 'T' + W)}$, deci $\\frac{${X}T}{${X}${Z}} = \\frac{T${Y}}{${Y}${W}} = \\frac{${u}}{${s}}$.`,
      `$${X}T = \\frac{${u}}{${s}} \\cdot ${AC2} = ${AO}$ cm.`,
      `$\\frac{${Z}${W}}{${X}${Y}} = \\frac{T${Z}}{T${X}} = \\frac{${v}}{${u}}$, deci $${Z}${W} = \\frac{${v} \\cdot ${AB}}{${u}} = ${CD}$ cm.`,
    ),
    verify: () => near(dist(O, B) / BDfig, u / s) && near((dist(A, O) / AC) * AC2, AO) && near(dist(C, D) / dist(A, B), CD / AB),
    fig: fig2,
  }
}

/** p. 77 ex. 50: a chain of parallels in a quadrilateral */
export function chainOfParallels(rng: Rng): Made {
  const [m, k] = pick(rng, [[3, 4], [2, 3], [1, 2], [3, 2], [2, 5], [1, 3]])
  const s = m + k
  const al = int(rng, 6, 9) * s, b1 = int(rng, 4, 7) * s, b2 = int(rng, 4, 7) * s
  let M: Pt, N: Pt, Pp: Pt, Q: Pt
  let tries = 0
  do {
    M = [0, 0]
    N = [al, 0]
    const th = rad(70 + rng() * 40), ps = rad(155 + rng() * 45)
    Pp = add(N, [b1 * Math.cos(th), b1 * Math.sin(th)])
    Q = add(Pp, [b2 * Math.cos(ps), b2 * Math.sin(ps)])
    tries++
  } while (!convex(M, N, Pp, Q) && tries < 400)
  const E = along(M, Q, m / s), F = meet(E, add(E, sub(Pp, Q)), M, Pp), G = meet(F, add(F, sub(N, M)), N, Pp), H = meet(G, add(G, sub(Pp, Q)), N, Q)
  const EF = (b2 * m) / s, FG = (al * k) / s, NG = (b1 * m) / s, GH = EF
  return {
    text: `În patrulaterul convex $MNPQ$ se cunosc $MN = ${al}$ cm, $NP = ${b1}$ cm și $PQ = ${b2}$ cm, iar $E \\in MQ$ astfel încât $\\frac{ME}{EQ} = \\frac{${m}}{${k}}$. Se construiesc $EF \\parallel PQ$, $F \\in MP$, $FG \\parallel MN$, $G \\in NP$, și $GH \\parallel PQ$, $H \\in NQ$. Calculați lungimile segmentelor $EF$, $FG$, $NG$ și $GH$.`,
    solution: lines(
      `$EF \\parallel PQ$, deci $${SIM('MEF', 'MQP')}$: $\\frac{MF}{MP} = \\frac{EF}{PQ} = \\frac{ME}{MQ} = \\frac{${m}}{${s}}$, deci $EF = ${EF}$ cm.`,
      `$FG \\parallel MN$: $${SIM('PFG', 'PMN')}$, cu $\\frac{PF}{PM} = \\frac{${k}}{${s}}$, deci $FG = ${FG}$ cm și $\\frac{PG}{PN} = \\frac{${k}}{${s}}$, adică $NG = \\frac{${m}}{${s}} \\cdot ${b1} = ${NG}$ cm.`,
      `$GH \\parallel PQ$: $\\frac{GH}{PQ} = \\frac{NG}{NP} = \\frac{${m}}{${s}}$, deci $GH = ${GH}$ cm.`,
    ),
    verify: () => convex(M, N, Pp, Q) && near(dist(M, N), al) && near(dist(N, Pp), b1) && near(dist(Pp, Q), b2) && near(dist(E, F), EF) && near(dist(F, G), FG) && near(dist(N, G), NG) && near(dist(G, H), GH),
    fig: draw({ M, N, P: Pp, Q, E, F, G, H }, { s: 'M-N-P-Q-M M-P N-Q E-F-G-H' }),
  }
}

/** p. 77 ex. 51 and p. 87 test 5.2: the rectangle cut from a square with the diagonal */
export function squareRectangle(rng: Rng): Made {
  const [j, k] = pick(rng, [[1, 4], [1, 5], [1, 2], [2, 3], [3, 4], [1, 3], [3, 5]])
  const x = int(rng, 2, 9), side = (j + k) * x, AE = j * x, EB = k * x, res = AE * EB
  const second = rng() < 0.5
  const [a, b, c, d] = second ? ['M', 'N', 'P', 'Q'] : ['A', 'B', 'C', 'D']
  const A: Pt = [0, 0], B: Pt = [side, 0], C: Pt = [side, side], D: Pt = [0, side]
  const E = along(A, B, AE / side), F = meet(E, add(E, sub(D, A)), A, C), G = meet(F, add(F, sub(C, D)), B, C)
  return {
    text: `În pătratul $${a}${b}${c}${d}$ cu $${a}${b} = ${side}$ cm, punctul $E \\in ${a}${b}$ este astfel încât $\\frac{${a}E}{E${b}} = \\frac{${j}}{${k}}$. Știind că $EF \\parallel ${a}${d}$, $F \\in ${a}${c}$, și $FG \\parallel ${d}${c}$, $G \\in ${b}${c}$, aflați aria patrulaterului $EFG${b}$.`,
    solution: lines(
      `$${a}E = \\frac{${j}}{${j + k}} \\cdot ${side} = ${AE}$ cm și $E${b} = ${EB}$ cm.`,
      `$EF \\parallel ${a}${d}$, deci $EF \\perp ${a}${b}$; triunghiul $${a}EF$ este dreptunghic isoscel (diagonala formează $45^\\circ$ cu latura), deci $EF = ${a}E = ${AE}$ cm.`,
      `$EFG${b}$ este dreptunghi, deci $${A_('EFG' + b)} = EF \\cdot E${b} = ${AE} \\cdot ${EB} = ${res} ${CM2}$.`,
    ),
    verify: () => near(dist(A, E) / dist(E, B), j / k) && near(polyArea(E, F, G, B), res) && parallel(E, F, A, D) && parallel(F, G, D, C),
    fig: draw({ [a]: A, [b]: B, [c]: C, [d]: D, E, F, G }, { s: `${a}-${b}-${c}-${d}-${a} ${a}-${c} E-F-G` }),
  }
}

/** p. 77 ex. 52: the areas of ABG and DEG */
export function medianAreas(rng: Rng): Made {
  const S = 12 * int(rng, 4, 60)
  const A: Pt = [1 + rng() * 2, 4 + rng()], B: Pt = [0, 0], C: Pt = [7, 0]
  const D = mid(B, C), E = mid(A, C), G = meet(A, D, B, E)
  const first = rng() < 0.5
  return {
    text: `În triunghiul $ABC$, $AD$ și $BE$ sunt mediane, $D \\in BC$, $E \\in AC$, iar $AD \\cap BE = \\{G\\}$. Aria triunghiului $ABC$ este egală cu $${S}$ cm². ${first ? 'Arătați că triunghiurile $DEG$ și $ABG$ sunt asemenea și calculați ariile lor.' : 'Calculați aria triunghiului $ABG$ și aria triunghiului $DEG$.'}`,
    solution: lines(
      '$DE$ este linie mijlocie, deci $DE \\parallel AB$ și $DE = \\frac{AB}{2}$; rezultă $\\triangle DEG \\sim \\triangle ABG$, cu raportul $\\frac{1}{2}$.',
      `$G$ este centrul de greutate, deci $${A_(T('ABG'))} = \\frac{1}{3} \\cdot ${A_(T('ABC'))} = ${S / 3} ${CM2}$.`,
      `Raportul ariilor este $\\frac{1}{4}$, deci $${A_(T('DEG'))} = ${S / 3} : 4 = ${S / 12} ${CM2}$.`,
    ),
    verify: () => near(polyArea(A, B, G) / polyArea(A, B, C), (S / 3) / S) && near(polyArea(D, E, G) / polyArea(A, B, C), (S / 12) / S) && parallel(D, E, A, B),
    fig: draw({ A, B, C, D, E, G }, { s: 'A-B-C-A A-D B-E D-E' }),
  }
}

/** p. 78 ex. 54: Ceva */
export function ceva(rng: Rng): Made {
  let a: number, b: number, c: number, d: number
  do {
    ;[a, b] = [int(rng, 1, 5), int(rng, 1, 5)]
    ;[c, d] = [int(rng, 1, 5), int(rng, 1, 5)]
  } while (gcd(a, b) !== 1 || gcd(c, d) !== 1)
  const [A, B, C] = tri(8, 7, 6)
  const Dp = along(B, C, a / (a + b)), E = along(C, A, c / (c + d))
  const O = meet(A, Dp, B, E), F = meet(C, O, A, B)
  const res = (b * d) / (a * c)
  return {
    text: `Fie triunghiul $ABC$ și punctele $D \\in BC$, $E \\in CA$, $F \\in AB$ astfel încât dreptele $AD$, $BE$ și $CF$ să fie concurente. Dacă $\\frac{BD}{DC} = \\frac{${a}}{${b}}$ și $\\frac{CE}{EA} = \\frac{${c}}{${d}}$, calculați raportul $\\frac{AF}{FB}$.`,
    solution: lines(
      'Din teorema lui Ceva: $\\frac{BD}{DC} \\cdot \\frac{CE}{EA} \\cdot \\frac{AF}{FB} = 1$.',
      `$\\frac{${a}}{${b}} \\cdot \\frac{${c}}{${d}} \\cdot \\frac{AF}{FB} = 1$, deci $\\frac{AF}{FB} = ${fr(b * d, a * c)}$.`,
    ),
    verify: () => near(dist(A, F) / dist(F, B), res) && near(dist(B, Dp) / dist(Dp, C), a / b) && near(dist(C, E) / dist(E, A), c / d),
    fig: draw({ A, B, C, D: Dp, E, F, O }, { s: 'A-B-C-A A-D B-E C-F' }),
  }
}

/** p. 78 ex. 53: Menelaus */
export function menelaus(rng: Rng): Made {
  let a: number, b: number, c: number, d: number
  do {
    ;[a, b] = [int(rng, 2, 5), int(rng, 1, 4)]
    ;[c, d] = [int(rng, 1, 4), int(rng, 1, 4)]
  } while (a <= b || gcd(a, b) !== 1 || gcd(c, d) !== 1)
  const [A, B, C] = tri(8, 7, 6)
  const Dp = add(B, times(sub(C, B), a / (a - b))), E = along(C, A, c / (c + d))
  const F = meet(Dp, E, A, B)
  const res = (b * d) / (a * c)
  return {
    text: `O dreaptă care nu trece prin vârfurile triunghiului $ABC$ intersectează dreapta $BC$ în $D$ (pe prelungirea laturii dincolo de $C$), latura $CA$ în $E$ și latura $AB$ în $F$. Dacă $\\frac{DB}{DC} = \\frac{${a}}{${b}}$ și $\\frac{EC}{EA} = \\frac{${c}}{${d}}$, calculați raportul $\\frac{FA}{FB}$.`,
    solution: lines(
      'Din teorema lui Menelaus: $\\frac{DB}{DC} \\cdot \\frac{EC}{EA} \\cdot \\frac{FA}{FB} = 1$.',
      `$\\frac{${a}}{${b}} \\cdot \\frac{${c}}{${d}} \\cdot \\frac{FA}{FB} = 1$, deci $\\frac{FA}{FB} = ${fr(b * d, a * c)}$.`,
    ),
    verify: () => near(dist(F, A) / dist(F, B), res) && near(dist(Dp, B) / dist(Dp, C), a / b) && near(dist(E, C) / dist(E, A), c / d) && near(dist(A, F) + dist(F, B), dist(A, B)),
    fig: draw({ A, B, C, D: Dp, E, F }, { s: 'A-B-C-A B-D F-D' }),
  }
}

/** p. 79 test II.1: EF ∥ BC from the lengths, then EF */
export function testEFparallel(rng: Rng): Made {
  const [p, q] = pick(rng, [[3, 8], [3, 5], [2, 5], [3, 4], [2, 3], [5, 8], [4, 7]])
  const [a, b, c] = sides(rng, 3, 7)
  const AB = q * a, AC = q * b, BC = q * c, BE = (q - p) * a, AF = p * b
  const [A, B, C] = tri(BC, AC, AB)
  const E = along(B, A, BE / AB), F = along(A, C, AF / AC)
  const res = p * c
  return {
    text: `În triunghiul $ABC$, cu $AB = ${AB}$ cm, $AC = ${AC}$ cm și $BC = ${BC}$ cm, se consideră punctul $E$ pe latura $AB$ și punctul $F$ pe latura $AC$ astfel încât $BE = ${BE}$ cm și $AF = ${AF}$ cm. Calculați lungimea segmentului $EF$.`,
    solution: lines(
      `$AE = ${AB} - ${BE} = ${AB - BE}$ cm.`,
      `$\\frac{AE}{AB} = \\frac{${AB - BE}}{${AB}} = \\frac{${p}}{${q}}$ și $\\frac{AF}{AC} = \\frac{${AF}}{${AC}} = \\frac{${p}}{${q}}$, deci $EF \\parallel BC$ (reciproca teoremei lui Thales).`,
      `$${SIM('AEF', 'ABC')}$, deci $EF = \\frac{${p}}{${q}} \\cdot ${BC} = ${res}$ cm.`,
    ),
    verify: () => parallel(E, F, B, C) && near(dist(E, F), res) && near(dist(B, E), BE) && near(dist(A, F), AF),
    fig: draw({ A, B, C, E, F }, { s: 'A-B-C-A E-F' }),
  }
}

/** p. 79 test II.2: the centroid of a right triangle */
export function rightMedianCentroid(rng: Rng): Made {
  const w = int(rng, 3, 20), BC = 6 * w, th = rad(30 + rng() * 30)
  const [a, b, c, d, e, f] = pick(rng, ['ABCDEF', 'MNPQRS']).split('')
  const A: Pt = [0, 0], B: Pt = [BC * Math.cos(th), 0], C: Pt = [0, BC * Math.sin(th)]
  const D = mid(B, C), E = foot(D, A, B), F = meet(A, D, C, E)
  return {
    text: `În triunghiul dreptunghic $${a}${b}${c}$, $${an(a)} = 90^\\circ$, $${b}${c} = ${BC}$ cm, fie $${d}$ mijlocul laturii $${b}${c}$, iar $${d}${e} \\perp ${a}${b}$, cu $${e} \\in ${a}${b}$. Dacă $${a}${d} \\cap ${c}${e} = \\{${f}\\}$, calculați lungimea segmentului $${f}${d}$.`,
    solution: lines(
      `$${d}${e} \\parallel ${a}${c}$ (ambele perpendiculare pe $${a}${b}$) și $${d}$ mijlocul lui $${b}${c}$, deci $${e}$ este mijlocul lui $${a}${b}$.`,
      `$${a}${d}$ și $${c}${e}$ sunt mediane, deci $${f}$ este centrul de greutate al triunghiului.`,
      `$${a}${d} = \\frac{${b}${c}}{2} = ${BC / 2}$ cm (mediana din unghiul drept), deci $${f}${d} = \\frac{${a}${d}}{3} = ${w}$ cm.`,
    ),
    verify: () => near(dist(B, C), BC) && near(dist(F, D), w) && near(E[0], B[0] / 2),
    fig: draw({ [a]: A, [b]: B, [c]: C, [d]: D, [e]: E, [f]: F }, { s: `${a}-${b}-${c}-${a} ${a}-${d} ${c}-${e} ${d}-${e}`, ra: [`${b}${a}${c}`, `${d}${e}${a}`] }),
  }
}

/** p. 79 test II.3: the diagonal that bisects an angle of a trapezoid */
export function trapezoidBisectorDiagonal(rng: Rng): Made {
  const d = int(rng, 4, 30), al = int(rng, 20, 40)
  const A: Pt = [0, 0], D: Pt = [d * Math.cos(rad(2 * al)), d * Math.sin(rad(2 * al))], C: Pt = [D[0] + d, D[1]], B: Pt = [d * 2.4, 0]
  const full = rng() < 0.5
  return {
    text: `În trapezul $ABCD$, $AB \\parallel CD$, diagonala $AC$ este bisectoarea unghiului $BAD$, iar $DC = ${d}$ cm. Calculați lungimea segmentului $AD$${full ? ` și măsura unghiului $ADC$, știind că $${an('BAD')} = ${2 * al}^\\circ$` : ''}.`,
    solution: lines(
      `$AB \\parallel CD$, deci $${an('ACD')} = ${an('CAB')}$ (alterne interne). Cum $AC$ este bisectoare, $${an('CAD')} = ${an('CAB')} = ${an('ACD')}$.`,
      `Triunghiul $ADC$ este isoscel: $AD = DC = ${d}$ cm.`,
      full ? `$${an('CAD')} = ${an('ACD')} = ${al}^\\circ$, deci $${an('ADC')} = 180^\\circ - 2 \\cdot ${al}^\\circ = ${180 - 2 * al}^\\circ$.` : '',
    ),
    verify: () => near(angleAt(A, B, C), angleAt(A, C, D)) && near(dist(C, D), d) && near(dist(A, D), d) && near(angleAt(D, A, C), 180 - 2 * al) && near(angleAt(A, B, D), 2 * al),
    fig: draw({ A, B, C, D }, { s: 'A-B-C-D-A A-C' }),
  }
}

/** p. 86 test 2.1: MF, ME, EN and EF given, find FP and NP */
export function parallelGivenEF(rng: Rng): Made {
  const [p, q] = pick(rng, [[3, 5], [2, 3], [3, 4], [2, 5], [4, 7], [5, 7]])
  const [a, b, c] = sides(rng, 3, 8) // MN, MP, NP of the unit triangle
  const ME = p * a, EN = (q - p) * a, MF = p * b, EF = p * c, FP = (q - p) * b, NP = q * c
  const [M, N, Pp] = tri(q * c, q * b, q * a)
  const E = along(M, N, p / q), F = along(M, Pp, p / q)
  return {
    text: `Fie triunghiul oarecare $MNP$, cu $E \\in MN$ și $F \\in MP$, astfel încât $ME = ${ME}$ cm, $EN = ${EN}$ cm și $MF = ${MF}$ cm. Dacă $EF \\parallel NP$ și $EF = ${EF}$ cm, calculați lungimile segmentelor $FP$ și $NP$.`,
    solution: lines(
      `a) $EF \\parallel NP$, deci $\\frac{ME}{EN} = \\frac{MF}{FP}$ (teorema lui Thales): $FP = \\frac{MF \\cdot EN}{ME} = \\frac{${MF} \\cdot ${EN}}{${ME}} = ${FP}$ cm.`,
      `b) $${SIM('MEF', 'MNP')}$: $\\frac{EF}{NP} = \\frac{ME}{MN} = \\frac{${ME}}{${ME + EN}}$, deci $NP = \\frac{${EF} \\cdot ${ME + EN}}{${ME}} = ${NP}$ cm.`,
    ),
    verify: () => parallel(E, F, N, Pp) && near(dist(M, E), ME) && near(dist(E, N), EN) && near(dist(M, F), MF) && near(dist(E, F), EF) && near(dist(F, Pp), FP) && near(dist(N, Pp), NP),
    fig: draw({ M, N, P: Pp, E, F }, { s: 'M-N-P-M E-F' }),
  }
}

/** p. 86 test 2.3: EF ∥ AB inside the triangle AOB of a trapezoid */
export function trapezoidInnerParallel(rng: Rng): Made {
  const [u, v] = pick(rng, [[3, 5], [2, 5], [2, 3], [3, 4], [3, 7], [4, 5]])
  const g = int(rng, 4, 12), AB = v * g, res = u * g, CD = int(rng, 2, AB - 4)
  const [A, B, C, D] = trapezoid(AB, CD, (AB - CD) * 0.4, AB * 0.6)
  const O = meet(A, C, B, D), E = along(O, A, u / v), F = along(O, B, u / v)
  return {
    text: `Fie $ABCD$ un trapez cu $AB \\parallel CD$, $AB > CD$, și $AC \\cap BD = \\{O\\}$. Punctele $E \\in AO$ și $F \\in BO$ sunt astfel încât $\\frac{AE}{OE} = \\frac{${v - u}}{${u}}$ și $\\frac{FB}{BO} = \\frac{${v - u}}{${v}}$. Arătați că $EF \\parallel CD$ și $\\triangle OEF \\sim \\triangle OAB$, apoi calculați $EF$, știind că $AB = ${AB}$ cm.`,
    solution: lines(
      `$\\frac{OE}{OA} = \\frac{${u}}{${v}}$ și $\\frac{OF}{OB} = 1 - \\frac{FB}{BO} = \\frac{${u}}{${v}}$.`,
      `$\\frac{OE}{OA} = \\frac{OF}{OB}$, deci $EF \\parallel AB$ (reciproca lui Thales), așadar și $EF \\parallel CD$; în plus, $\\triangle OEF \\sim \\triangle OAB$.`,
      `$EF = \\frac{${u}}{${v}} \\cdot ${AB} = ${res}$ cm.`,
    ),
    verify: () => parallel(E, F, C, D) && near(dist(A, E) / dist(O, E), (v - u) / u) && near(dist(F, B) / dist(B, O), (v - u) / v) && near(dist(E, F), res),
    fig: draw({ A, B, C, D, O, E, F }, { s: 'A-B-C-D-A A-C B-D E-F' }),
  }
}

/** p. 87 test 5.1: the triangle above the trapezoid, its perimeter and its share of the trapezoid's area */
export function trapezoidTriangleShare(rng: Rng): Made {
  const [p, q] = pick(rng, [[3, 1], [3, 2], [5, 3]])
  const d = p - q
  const [a, b, g] = sides(rng, 4, 11)
  const MN = p * g, PQ = q * g, MQ = d * a, NP = d * b
  const [Tp, M, N] = tri(MN, p * b, p * a)
  const Q = along(Tp, M, q / p), Pp = along(Tp, N, q / p)
  const per = PQ + q * a + q * b, percent = (100 * q * q) / (p * p - q * q)
  return {
    text: `Fie $MNPQ$ un trapez cu $MN \\parallel PQ$, $MN = ${MN}$ cm, $PQ = ${PQ}$ cm, $NP = ${NP}$ cm și $MQ = ${MQ}$ cm. Știind că $MQ \\cap NP = \\{T\\}$, calculați: a) perimetrul triunghiului $TQP$; b) cât la sută reprezintă aria triunghiului $TQP$ din aria trapezului $MNPQ$.`,
    solution: lines(
      `a) $PQ \\parallel MN$, deci $${SIM('TQP', 'TMN')}$, cu raportul $\\frac{PQ}{MN} = \\frac{${q}}{${p}}$. Din $TM - TQ = MQ$ rezultă $TQ = ${q * a}$ cm; analog $TP = ${q * b}$ cm.`,
      `$${P(T('TQP'))} = ${q * a} + ${q * b} + ${PQ} = ${per}$ cm.`,
      `b) $\\frac{${A_(T('TQP'))}}{${A_(T('TMN'))}} = \\frac{${q * q}}{${p * p}}$, iar $${A_('MNPQ')} = ${A_(T('TMN'))} - ${A_(T('TQP'))}$.`,
      `$\\frac{${A_(T('TQP'))}}{${A_('MNPQ')}} = \\frac{${q * q}}{${p * p - q * q}}$, adică $${n(percent)}\\%$.`,
    ),
    verify: () => parallel(Q, Pp, M, N) && near(dist(M, Q), MQ) && near(dist(N, Pp), NP) && near(perim(Tp, Q, Pp), per) && near((100 * polyArea(Tp, Q, Pp)) / polyArea(M, N, Pp, Q), percent),
    fig: draw({ T: Tp, M, N, P: Pp, Q }, { s: 'M-N-P-Q-M Q-T-P' }),
  }
}

/** p. 86 test 3.1 and p. 87 test 4.2: the position of MN, then MN and the ratio of the areas */
export function convParallelAreas(rng: Rng): Made {
  const [p, q] = pick(rng, [[5, 8], [5, 7], [3, 5], [2, 5], [3, 4], [4, 7]])
  const [a, b, c] = sides(rng, 3, 7)
  const AB = q * a, AC = q * b, BC = q * c, NC = (q - p) * b, MN = p * c
  const [A, B, C] = tri(BC, AC, AB)
  const M = along(A, B, p / q), N = along(C, A, NC / AC)
  return {
    text: `Pe latura $AB$ a triunghiului oarecare $ABC$ se ia punctul $M$ astfel încât $\\frac{BM}{AM} = \\frac{${q - p}}{${p}}$, iar $N \\in AC$ astfel încât $NC = ${NC}$ cm și $AC = ${AC}$ cm. a) Stabiliți poziția dreptei $MN$ față de dreapta $BC$. b) Dacă $BC = ${BC}$ cm, calculați $MN$. c) Calculați valoarea raportului $\\frac{${A_('AMN')}}{${A_('ABC')}}$.`,
    solution: lines(
      `a) $AN = ${AC} - ${NC} = ${AC - NC}$ cm și $\\frac{AN}{AC} = ${fr(AC - NC, AC)}$. Din $\\frac{BM}{AM} = \\frac{${q - p}}{${p}}$ rezultă $\\frac{AM}{AB} = \\frac{${p}}{${q}}$. Rapoartele sunt egale, deci $MN \\parallel BC$.`,
      `b) $${SIM('AMN', 'ABC')}$, deci $MN = \\frac{${p}}{${q}} \\cdot ${BC} = ${MN}$ cm.`,
      `c) $\\frac{${A_('AMN')}}{${A_('ABC')}} = \\left(\\frac{${p}}{${q}}\\right)^2 = \\frac{${p * p}}{${q * q}}$.`,
    ),
    verify: () => parallel(M, N, B, C) && near(dist(M, N), MN) && near(dist(N, C), NC) && near(polyArea(A, M, N) / polyArea(A, B, C), (p * p) / (q * q)) && near(dist(B, M) / dist(A, M), (q - p) / p),
    fig: draw({ A, B, C, M, N }, { s: 'A-B-C-A M-N' }),
  }
}

// ═════════════════════════ level 3: vii-similarity-criteria ═════════════════════════

/** the triples of the right trapezoid with AC ⊥ BC: CD = a², AB = c², AD = ab, BC = bc */
const ACBC: [number, number, number][] = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [9, 12, 15]]

/** p. 84 ex. 38 (and ex. 44 style) */
export function rightTrapezoidAcBc(rng: Rng): Made {
  const [a, b, c] = pick(rng, ACBC)
  const CD = a * a, AB = c * c, AD = a * b, BC = b * c
  const A: Pt = [0, 0], B: Pt = [AB, 0], D: Pt = [0, AD], C: Pt = [CD, AD]
  const E: Pt = [CD, 0]
  const area = ((AB + CD) * AD) / 2, per = AB + BC + CD + AD
  const [X, Y, Z, W] = rng() < 0.5 ? ['A', 'B', 'C', 'D'] : ['M', 'N', 'P', 'Q']
  return {
    text: `În trapezul dreptunghic $${X}${Y}${Z}${W}$, $${X}${Y} \\parallel ${Z}${W}$, $${X}${Y} > ${Z}${W}$, $${an(X)} = ${an(W)} = 90^\\circ$, $${Z}${W} = ${CD}$ cm, $${X}${Y} = ${AB}$ cm, iar $${X}${Z} \\perp ${Y}${Z}$. Calculați: a) lungimile segmentelor $${Y}${Z}$ și $${X}${W}$; b) aria și perimetrul trapezului.`,
    solution: lines(
      `a) Ducem $${Z}E \\perp ${X}${Y}$, cu $E \\in ${X}${Y}$. Atunci $${X}E = ${CD}$ cm, $E${Y} = ${AB - CD}$ cm și $${Z}E = ${X}${W}$.`,
      `$${SIM(X + 'E' + Z, Z + 'E' + Y)}$ (unghiuri drepte în $E$ și $${an('E' + X + Z)} = ${an('E' + Z + Y)}$), deci $${Z}E^2 = ${X}E \\cdot E${Y} = ${CD} \\cdot ${AB - CD} = ${AD * AD}$, adică $${X}${W} = ${AD}$ cm.`,
      `$${SIM(Y + 'E' + Z, Y + Z + X)}$, deci $${Y}${Z}^2 = E${Y} \\cdot ${X}${Y} = ${AB - CD} \\cdot ${AB} = ${BC * BC}$, adică $${Y}${Z} = ${BC}$ cm.`,
      `b) $\\mathcal{A} = \\frac{(${AB} + ${CD}) \\cdot ${AD}}{2} = ${n(area)} ${CM2}$, iar $\\mathcal{P} = ${AB} + ${BC} + ${CD} + ${AD} = ${per}$ cm.`,
    ),
    verify: () => near(dot(sub(C, A), sub(C, B)), 0) && near(dist(B, C), BC) && near(dist(A, D), AD) && near(polyArea(A, B, C, D), area) && near(perim(A, B, C, D), per),
    fig: draw({ [X]: A, [Y]: B, [Z]: C, [W]: D, E }, { s: `${X}-${Y}-${Z}-${W}-${X} ${X}-${Z} ${Z}-E`, ra: [`${W}${X}${Y}`, `${X}${Z}${Y}`, `${Z}E${Y}`] }),
  }
}

/** p. 84 ex. 36: the altitudes of an isosceles triangle */
export function isoscelesOrthocenter(rng: Rng): Made {
  const t = pick(rng, [5, 10, 15, 20])
  const x = 3 * t, h = 4 * t, l = 5 * t
  const [a, b, c, d, e, hh] = pick(rng, ['ABCDEH', 'MNPQRS', 'DEFGKH']).split('')
  const HD = (x * x) / h, BH = (x * l) / h, AH = h - HD, BE = (2 * x * h) / l
  const B: Pt = [0, 0], C: Pt = [2 * x, 0], D: Pt = [x, 0], A: Pt = [x, h]
  const E = foot(B, A, C), H = meet(A, D, B, E)
  return {
    text: `În triunghiul isoscel $${a}${b}${c}$, $${a}${b} = ${a}${c} = ${l}$ cm, $${a}${d} \\perp ${b}${c}$, $${d} \\in ${b}${c}$, $${b}${e} \\perp ${a}${c}$, $${e} \\in ${a}${c}$, iar $${a}${d} = ${h}$ cm și $${b}${d} = ${x}$ cm. Dacă $${a}${d} \\cap ${b}${e} = \\{${hh}\\}$, calculați: a) lungimea segmentului $${b}${e}$; b) lungimile segmentelor $${b}${hh}$ și $${a}${hh}$.`,
    solution: lines(
      `a) $${b}${c} = 2 \\cdot ${x} = ${2 * x}$ cm. Din $${b}${c} \\cdot ${a}${d} = ${a}${c} \\cdot ${b}${e}$: $${b}${e} = \\frac{${2 * x} \\cdot ${h}}{${l}} = ${n(BE)}$ cm.`,
      `b) $${SIM(b + d + hh, a + d + c)}$ (unghiuri drepte, $${an(d + b + hh)} = ${an(d + a + c)}$), deci $${hh}${d} = \\frac{${b}${d} \\cdot ${d}${c}}{${a}${d}} = \\frac{${x} \\cdot ${x}}{${h}} = ${n(HD)}$ cm.`,
      `Din aceeași asemănare, $${b}${hh} = \\frac{${b}${d} \\cdot ${a}${c}}{${a}${d}} = ${n(BH)}$ cm, iar $${a}${hh} = ${a}${d} - ${hh}${d} = ${n(AH)}$ cm.`,
    ),
    verify: () => near(dist(A, B), l) && near(dist(B, E), BE) && near(dist(B, H), BH) && near(dist(A, H), AH) && near(dot(sub(E, B), sub(C, A)), 0),
    fig: draw({ [a]: A, [b]: B, [c]: C, [d]: D, [e]: E, [hh]: H }, { s: `${a}-${b}-${c}-${a} ${a}-${d} ${b}-${e}`, ra: [`${a}${d}${c}`, `${b}${e}${a}`] }),
  }
}

// ───────────────────────────── p. 85: applied problems ─────────────────────────────

/** p. 85 ex. 1: two diving boards */
export function poolBoards(rng: Rng): Made {
  const [ab, bd, bc] = [pick(rng, [2, 3, 4, 5, 6]), pick(rng, [3, 4, 6, 8]), pick(rng, [1, 1.2, 1.5, 2, 2.5])]
  const AD = ab + bd, DE = (bc * AD) / ab
  const A: Pt = [0, 0], B: Pt = [0, ab], D: Pt = [0, AD], C: Pt = [bc, ab], E: Pt = [DE, AD]
  return {
    text: `La o piscină sunt montate două trambuline, $BC$ și $DE$, pe un stâlp vertical $AD$ ($B$ este pe stâlp, între $A$ și $D$). Punctele $A$, $C$, $E$ sunt coliniare, $BC \\parallel DE$, $AB = ${ab}$ m, $BD = ${bd}$ m și $BC = ${n(bc)}$ m. Calculați lungimea trambulinei $DE$.`,
    solution: lines(
      `$BC \\parallel DE$, deci $${SIM('ABC', 'ADE')}$ (teorema fundamentală a asemănării), cu $\\frac{BC}{DE} = \\frac{AB}{AD}$.`,
      `$AD = AB + BD = ${ab} + ${bd} = ${AD}$ m, deci $DE = \\frac{BC \\cdot AD}{AB} = \\frac{${n(bc)} \\cdot ${AD}}{${ab}} = ${n(DE)}$ m.`,
    ),
    verify: () => parallel(B, C, D, E) && Math.abs(cross(sub(C, A), sub(E, A))) < 1e-9 && near(dist(D, E), DE),
    fig: draw({ A, B, C, D, E }, { s: 'A-D B-C D-E A-E' }),
  }
}

/** p. 85 ex. 2: the car race */
export function carRace(rng: Rng): Made {
  const [x, y, z] = pick(rng, [[3, 4, 5], [6, 8, 10], [5, 12, 13]])
  const [j, m] = pick(rng, [[3, 2], [2, 1], [1, 2], [3, 1], [5, 2], [1, 1]])
  const s = pick(rng, [2, 4, 6])
  // AB = x·s, AE = y·s, BE = z·s (right at A), CD = k·AE with k = j/m
  const AB = x * s, AE = y * s, BE = z * s, k = j / m
  const CD = AE * k, CB = AB * k, BD = BE * k
  const tour = AB + CB + CD + BD + BE + AE
  const laps = int(rng, 5, 60), total = laps * tour
  const B: Pt = [0, 0], A: Pt = [AB, 0], E: Pt = [AB, AE], C: Pt = [-CB, 0], D: Pt = [-CB, -CD]
  return {
    text: `Un concurent la o cursă automobilistică pornește din $A$, trece prin $B$, $C$, $D$, din nou prin $B$, apoi prin $E$ și ajunge înapoi în $A$, parcurgând un tur complet. Punctele $A$, $B$, $C$ sunt coliniare, $D$, $B$, $E$ sunt coliniare, $${an('A')} = ${an('C')} = 90^\\circ$, $AB = ${n(AB)}$ km, $CD = ${n(CD)}$ km și $BE = ${n(BE)}$ km. Câte tururi face concurentul dacă lungimea totală a traseului este de $${n(total)}$ km?`,
    solution: lines(
      `În $\\triangle ABE$, dreptunghic în $A$: $AE = \\sqrt{BE^2 - AB^2} = ${n(AE)}$ km.`,
      `$${an('ABE')} = ${an('CBD')}$ (opuse la vârf) și $${an('A')} = ${an('C')}$, deci $${SIM('ABE', 'CBD')}$, cu $\\frac{AB}{CB} = \\frac{BE}{BD} = \\frac{AE}{CD} = \\frac{${n(AE)}}{${n(CD)}}$.`,
      `$CB = ${n(CB)}$ km și $BD = ${n(BD)}$ km.`,
      `Un tur are $AB + BC + CD + DB + BE + EA = ${n(tour)}$ km, deci concurentul face $${n(total)} : ${n(tour)} = ${laps}$ tururi.`,
    ),
    verify: () => near(dist(A, B) + dist(B, C) + dist(C, D) + dist(D, B) + dist(B, E) + dist(E, A), tour) && near(total / tour, laps) && Math.abs(cross(sub(B, D), sub(E, D))) < 1e-6 && near(dist(B, E), BE),
    fig: draw({ A, B, C, D, E }, { s: 'A-C-D-E-A', ra: ['BAE', 'BCD'] }),
  }
}

/** p. 85 ex. 3: the lawn made of two triangles */
export function lawn(rng: Rng): Made {
  const [ab, de] = pick(rng, [[4, 3], [6, 5], [5, 4], [8, 6], [10, 7], [6, 4], [8, 5]])
  const t = int(rng, 1, 4)
  const S = (t * ab * ab) / 2
  const S2 = (S * de * de) / (ab * ab)
  const price = pick(rng, [4, 6, 8, 10, 12])
  const total = S + S2, cost = total * price
  // A and B on top, D and E below, AB ∥ DE, the diagonals AE and BD meet at C
  const hab = (2 * S) / ab
  const C: Pt = [0, 0], A: Pt = [-ab * 0.6, hab], B: Pt = [ab * 0.4, hab], D: Pt = times(B, -de / ab), E: Pt = times(A, -de / ab)
  return {
    text: `Lucian vrea să însămânțeze gazon pe un teren format din două parcele triunghiulare, $ABC$ și $CDE$, unde $A$, $C$, $E$ sunt coliniare și $B$, $C$, $D$ sunt coliniare. Pentru $1$ m² de suprafață cumpără sămânță de $${price}$ euro. De ce sumă are nevoie pentru tot terenul, știind că $AB \\parallel DE$, $AB = ${ab}$ m, $DE = ${de}$ m, iar aria parcelei $ABC$ este de $${n(S)}$ m²?`,
    solution: lines(
      `$AB \\parallel DE$, deci $${SIM('CDE', 'CBA')}$, cu raportul de asemănare $\\frac{DE}{BA} = \\frac{${de}}{${ab}}$.`,
      `$${A_(T('CDE'))} = \\left(\\frac{${de}}{${ab}}\\right)^2 \\cdot ${n(S)} = ${n(S2)}$ m².`,
      `Aria totală este $${n(S)} + ${n(S2)} = ${n(total)}$ m², deci costul este $${n(total)} \\cdot ${price} = ${n(cost)}$ euro.`,
    ),
    verify: () => near(polyArea(A, B, C), S) && near(polyArea(C, D, E), S2) && near(dist(A, B), ab) && near(dist(D, E), de) && parallel(A, B, D, E) && near((S + polyArea(C, D, E)) * price, cost),
    fig: draw({ A, B, C, D, E }, { s: 'A-B-D-E-A' }),
  }
}

// ───────────────────────────── p. 79, test I ─────────────────────────────

/** p. 79 test I.2: the triangle from its midlines */
export function midlinesPerimeter(rng: Rng): Made {
  const [a, b, c] = sides(rng, 4, 18)
  const res = 2 * (a + b + c)
  const [A, B, C] = tri(2 * a, 2 * b, 2 * c)
  return {
    text: `Un triunghi ale cărui linii mijlocii au lungimile egale cu $${a}$ cm, $${b}$ cm și, respectiv, $${c}$ cm are perimetrul egal cu cât?`,
    solution: lines(
      'O linie mijlocie are jumătate din lungimea laturii cu care este paralelă.',
      `Laturile au lungimile $${2 * a}$ cm, $${2 * b}$ cm și $${2 * c}$ cm, deci $\\mathcal{P} = ${res}$ cm.`,
    ),
    verify: () => near(dist(mid(A, B), mid(A, C)), a) && near(dist(mid(A, B), mid(B, C)), b) && near(dist(mid(A, C), mid(B, C)), c) && near(perim(A, B, C), res),
    noFig: true,
  }
}

/** p. 79 test I.4: the midline of a trapezoid */
export function trapezoidMidlineBases(rng: Rng): Made {
  const small = int(rng, 4, 30), diff = 2 * int(rng, 2, 15)
  const big = small + diff, m = (big + small) / 2
  const [A, B, C, D] = trapezoid(big, small, diff * 0.3, big * 0.45)
  const direct = rng() < 0.55
  const check = () => near(dist(mid(A, D), mid(B, C)), m) && near(dist(A, B), big) && near(dist(C, D), small)
  return {
    text: direct
      ? `Un trapez cu lungimile bazelor egale cu $${big}$ cm și $${small}$ cm are linia mijlocie egală cu cât?`
      : `Linia mijlocie a unui trapez are lungimea de $${m}$ cm, iar baza mare are $${big}$ cm. Cât este baza mică a trapezului?`,
    solution: direct
      ? `Linia mijlocie este semisuma bazelor: $m = \\frac{${big} + ${small}}{2} = ${m}$ cm.`
      : `Din $m = \\frac{B + b}{2}$ rezultă $b = 2m - B = 2 \\cdot ${m} - ${big} = ${small}$ cm.`,
    verify: check,
    noFig: true,
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-z-similar', label: 'Teorema fundamentală a asemănării (Mate 2000+)', topic: 'Geometrie', joins: 'vii-similar-triangles',
    forms: {
      1: [ratioTwoSides, fromSidesOfOther, similarAnglesMap, parallelFourSegments, pointsOnSidesRatio, equilateralParallel, parallelogramSplit, diagonalParallels, bisectorThenParallel, parallelsFromO, medianParallelSum],
      2: [rightAltitudeParallel, similarIsoscelesTypes, legsMeetPerimeter, medianParallelCentroid, convParallelPerimeter, trapezoidMBCN, twoCentroids, bisectorIsosceles, parallelInTrapezoid, trapezoidOParallel],
      3: [inscribedSquare, parallelogramMidpoints, lineThroughMidpoint, diagonalRatio, chainOfParallels, squareRectangle, medianAreas, ceva, menelaus, testEFparallel, rightMedianCentroid, trapezoidBisectorDiagonal, parallelGivenEF, trapezoidInnerParallel, trapezoidTriangleShare, convParallelAreas],
    },
  },
  {
    id: 'vii-m2000-z-criteria', label: 'Criteriile de asemănare (Mate 2000+)', topic: 'Geometrie', joins: 'vii-similarity-criteria',
    forms: {
      1: [proportionDisguised, anglesSegment, areasRatio],
      2: [rightTrapezoidBisector, rightTrapezoidPerp, antiparallelRight, antiparallelHeron],
      3: [rightTrapezoidAcBc, isoscelesOrthocenter, poolBoards, carRace, lawn],
    },
  },
  {
    id: 'vii-m2000-z-midlines', label: 'Linia mijlocie, din testul de autoevaluare (Mate 2000+)', topic: 'Geometrie', joins: 'vii-midline-centroid',
    forms: { 1: [], 2: [], 3: [midlinesPerimeter] },
  },
  {
    id: 'vii-m2000-z-trapezoid', label: 'Linia mijlocie în trapez, din testul de autoevaluare (Mate 2000+)', topic: 'Geometrie', joins: 'vii-trapezoid-midline',
    forms: { 1: [], 2: [], 3: [trapezoidMidlineBases] },
  },
]
