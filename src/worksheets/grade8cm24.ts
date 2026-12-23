// Clubul matematicienilor VIII, part I, lesson III.18 (the theorem of the three perpendiculars), pp. 184–188;
// answers on pp. 248–249. Exersare = level 1, Consolidare = 2, Aprofundare = 3. Only ex. 35 has a figure in the book.
// Skipped, general proofs: ex. 11, 12, 17, 18, 36, 37, 38, 41 and "șapte stele" (42–45).
// Book error: p. 248, ex. 28 gives 8√13; the distance is DB/2 = 4√13.
import { frac, gcd, int, pick, rootParts, shuffle, surd, type Rng } from './tex'
import type { Made } from './generators'
import type { Kind8 } from './alg8'
import { solidSketch } from './figures'

type V = [number, number, number]
const lines = (...l: string[]) => l.join('\n\n')
const cm = '\\text{ cm}'
const L = (v: string | number) => `$${v}${cm}$`
const ang = '\\sphericalangle'
const S2 = Math.SQRT2
const S3 = Math.sqrt(3)
/** √(p/q) for whole p and q, written out. */
const sq = (p: number, q = 1) => {
  const [k, m] = rootParts(p * q)
  return surd(k, q, m)
}
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const len = (a: V) => Math.sqrt(dot(a, a))
const dist = (a: V, b: V) => len(sub(a, b))
const mid = (a: V, b: V): V => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
/** The foot of the perpendicular from p on the line ab. */
const foot = (p: V, a: V, b: V): V => {
  const u = sub(b, a), t = dot(sub(p, a), u) / dot(u, u)
  return [a[0] + t * u[0], a[1] + t * u[1], a[2] + t * u[2]]
}
const toLine = (p: V, a: V, b: V) => dist(p, foot(p, a, b))
const normal = (a: V, b: V, c: V) => cross(sub(b, a), sub(c, a))
const toPlane = (p: V, a: V, b: V, c: V) => Math.abs(dot(sub(p, a), normal(a, b, c))) / len(normal(a, b, c))
/** The foot of the perpendicular from p on the plane abc. */
const onPlane = (p: V, a: V, b: V, c: V): V => {
  const n = normal(a, b, c), t = dot(sub(p, a), n) / dot(n, n)
  return [p[0] - t * n[0], p[1] - t * n[1], p[2] - t * n[2]]
}
/** The angle of two lines, in degrees. */
const lineAngle = (a: V, b: V, c: V, d: V) => (Math.acos(Math.min(1, Math.abs(dot(sub(b, a), sub(d, c))) / dist(a, b) / dist(c, d))) * 180) / Math.PI
const perp = (a: V, b: V, c: V, d: V) => Math.abs(dot(sub(b, a), sub(d, c))) < 1e-6 * dist(a, b) * dist(c, d)
const close = (...pairs: [number, number][]) => pairs.every(([a, b]) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a), Math.abs(b)))
const TRIPLES: [number, number, number][] = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [12, 9, 15], [8, 15, 17], [15, 8, 17], [12, 16, 20], [16, 12, 20], [15, 20, 25], [20, 15, 25], [7, 24, 25], [24, 7, 25], [10, 24, 26], [24, 10, 26], [20, 21, 29], [21, 20, 29]]
const made = (text: string, solution: string, verify: () => boolean): Made => ({ text, solution, verify, noFig: true })

// ---------- Exersare ----------

/** p. 184, ex. 1 */
export function cm3pRightAtB(rng: Rng): Made {
  const [bc, ab, ac] = pick(rng, TRIPLES)
  const [, am, mb] = pick(rng, TRIPLES.filter((t) => t[0] === ab))
  const A: V = [0, 0, 0], B: V = [ab, 0, 0], C: V = [ab, bc, 0], M: V = [0, 0, am]
  return made(
    lines(`Pe planul triunghiului $ABC$, cu $${ang} B = 90^\\circ$, se ridică perpendiculara $AM$. Se știe că $AC = ${ac}${cm}$, $BC = ${bc}${cm}$ și $AM = ${am}${cm}$.`,
      'a) Calculați $d(A, BC)$.', 'b) Arătați că $MB \\perp BC$.', 'c) Calculați $d(M, BC)$.'),
    lines(`a) Cum $AB \\perp BC$, $d(A, BC) = AB = \\sqrt{${ac}^2 - ${bc}^2} = ${ab}${cm}$.`,
      'b) $AM \\perp (ABC)$, $AB \\perp BC$ și $BC \\subset (ABC)$; din teorema celor trei perpendiculare, $MB \\perp BC$.',
      `c) $d(M, BC) = MB = \\sqrt{${am}^2 + ${ab}^2} = ${mb}${cm}$.`),
    () => perp(M, B, B, C) && close([dist(A, C), ac], [toLine(A, B, C), ab], [toLine(M, B, C), mb]),
  )
}

/** p. 184, ex. 2 */
export function cm3pIsosceles(rng: Rng): Made {
  const [bm, am, ab] = pick(rng, TRIPLES)
  const [, ap, pm] = pick(rng, TRIPLES.filter((t) => t[0] === am))
  const A: V = [0, am, 0], B: V = [-bm, 0, 0], C: V = [bm, 0, 0], M: V = [0, 0, 0], P: V = [0, am, ap]
  return made(
    lines(`Pe planul triunghiului $ABC$, cu $AB = AC = ${ab}${cm}$ și $BC = ${2 * bm}${cm}$, se ridică perpendiculara $AP = ${ap}${cm}$. Punctul $M$ este mijlocul segmentului $BC$.`,
      'a) Demonstrați că $AM \\perp BC$.', 'b) Calculați $d(A, BC)$.', 'c) Arătați că $PM \\perp BC$.', 'd) Calculați $d(P, BC)$.'),
    lines('a) Triunghiul $ABC$ este isoscel, deci mediana $AM$ este și înălțime: $AM \\perp BC$.',
      `b) $d(A, BC) = AM = \\sqrt{${ab}^2 - ${bm}^2} = ${am}${cm}$.`,
      'c) $AP \\perp (ABC)$, $AM \\perp BC$ și $BC \\subset (ABC)$; din teorema celor trei perpendiculare, $PM \\perp BC$.',
      `d) $d(P, BC) = PM = \\sqrt{${ap}^2 + ${am}^2} = ${pm}${cm}$.`),
    () => perp(P, M, B, C) && close([dist(A, B), ab], [toLine(A, B, C), am], [toLine(P, B, C), pm]),
  )
}

/** p. 184, ex. 3 */
export function cm3pRightAtA(rng: Rng): Made {
  const [ab, ac, bc, h] = pick(rng, [[30, 40, 50, 24], [15, 20, 25, 12], [45, 60, 75, 36], [60, 80, 100, 48], [40, 30, 50, 24], [20, 15, 25, 12], [75, 100, 125, 60], [65, 156, 169, 60]])
  const k = pick(rng, [1, 2, 3])
  const aq = pick(rng, [h * k, ...TRIPLES.filter((t) => h % t[0] === 0).map((t) => (t[1] * h) / t[0])])
  const A: V = [0, 0, 0], B: V = [ab, 0, 0], C: V = [0, ac, 0], Q: V = [0, 0, aq]
  const qd = sq(h * h + aq * aq)
  return made(
    lines(`Pe planul triunghiului $ABC$, cu $${ang} A = 90^\\circ$, se ridică perpendiculara $AQ$. Se știe că $AB = ${ab}${cm}$, $AC = ${ac}${cm}$ și $AQ = ${aq}${cm}$.`,
      'a) Calculați $d(A, BC)$.', 'b) Calculați $d(Q, BC)$.'),
    lines(`a) $BC = ${bc}${cm}$. Fie $AD \\perp BC$, $D \\in BC$. Atunci $d(A, BC) = AD = \\frac{AB \\cdot AC}{BC} = ${h}${cm}$.`,
      `b) $AQ \\perp (ABC)$ și $AD \\perp BC$, deci $QD \\perp BC$ (teorema celor trei perpendiculare). $d(Q, BC) = QD = \\sqrt{${aq}^2 + ${h}^2} = ${qd}${cm}$.`),
    () => close([dist(B, C), bc], [toLine(A, B, C), h], [toLine(Q, B, C), Math.sqrt(h * h + aq * aq)]),
  )
}

/** p. 184, ex. 4 */
export function cm3pRectangle(rng: Rng): Made {
  const [ab, bc, bd] = pick(rng, TRIPLES)
  const am = int(rng, 4, 30)
  const A: V = [0, 0, 0], B: V = [ab, 0, 0], C: V = [ab, bc, 0], D: V = [0, bc, 0], M: V = [0, 0, am]
  const num = am * am * bd * bd + ab * ab * bc * bc
  return made(
    lines(`Pe planul dreptunghiului $ABCD$, cu $AB = ${ab}${cm}$ și $BC = ${bc}${cm}$, se ridică perpendiculara $AM = ${am}${cm}$.`,
      'a) Arătați că $MB \\perp BC$.', 'b) Arătați că triunghiul $MDC$ este dreptunghic.', 'c) Calculați $d(A, BD)$ și $d(M, BD)$.'),
    lines('a) $AM \\perp (ABC)$ și $AB \\perp BC$, deci $MB \\perp BC$ (teorema celor trei perpendiculare).',
      'b) $AD \\perp DC$, deci, din aceeași teoremă, $MD \\perp DC$: triunghiul $MDC$ este dreptunghic în $D$.',
      `c) $BD = ${bd}${cm}$. Fie $AE \\perp BD$: $d(A, BD) = AE = \\frac{AB \\cdot AD}{BD} = ${frac(ab * bc, bd)}${cm}$. Cum $ME \\perp BD$, $d(M, BD) = ME = \\sqrt{AM^2 + AE^2} = ${sq(num, bd * bd)}${cm}$.`),
    () => perp(M, B, B, C) && perp(M, D, D, C) && close([toLine(A, B, D), (ab * bc) / bd], [toLine(M, B, D), Math.sqrt(num) / bd]),
  )
}

/** p. 184, ex. 5 */
export function cm3pFootN(rng: Rng): Made {
  const [am, an, mn] = pick(rng, TRIPLES)
  const A: V = [0, 0, 0], N: V = [an, 0, 0], M: V = [0, 0, am], B: V = [an, -int(rng, 2, 9), 0], C: V = [an, int(rng, 2, 9), 0]
  return made(
    lines(`Pe planul triunghiului $ABC$ se ridică perpendiculara $AM = ${am}${cm}$. Fie $MN \\perp BC$, $N \\in BC$. Se știe că $MN = ${mn}${cm}$.`,
      'a) Arătați că $AN \\perp BC$.', 'b) Calculați $d(A, BC)$ și $d(A, MN)$.'),
    lines('a) $AM \\perp (ABC)$, $MN \\perp BC$ și $BC \\subset (ABC)$; din reciproca întâi a teoremei celor trei perpendiculare, $AN \\perp BC$.',
      `b) $d(A, BC) = AN = \\sqrt{${mn}^2 - ${am}^2} = ${an}${cm}$. În triunghiul $MAN$, dreptunghic în $A$, $d(A, MN) = \\frac{AM \\cdot AN}{MN} = ${frac(am * an, mn)}${cm}$.`),
    () => perp(M, N, B, C) && perp(A, N, B, C) && close([dist(M, N), mn], [toLine(A, B, C), an], [toLine(A, M, N), (am * an) / mn]),
  )
}

/** p. 184, ex. 6 */
export function cm3pHeron(rng: Rng): Made {
  const [ab, bc, ac, h] = pick(rng, [[15, 14, 13, 12], [13, 14, 15, 12], [17, 21, 10, 8], [10, 21, 17, 8], [20, 21, 13, 12], [13, 21, 20, 12], [25, 28, 17, 15], [17, 28, 25, 15], [30, 28, 26, 24], [26, 28, 30, 24]])
  const [, ap, pd] = pick(rng, TRIPLES.filter((t) => t[0] === h))
  const x = Math.sqrt(ab * ab - h * h)
  const bd = Math.abs(bc - x) ** 2 + h * h === ac * ac ? x : -x
  const B: V = [0, 0, 0], C: V = [bc, 0, 0], A: V = [bd, h, 0], P: V = [bd, h, ap]
  const s = (ab + bc + ac) / 2
  const area = (bc * h) / 2
  return made(
    `Pe planul triunghiului $ABC$ se ridică perpendiculara $AP = ${ap}${cm}$. Dacă $AB = ${ab}${cm}$, $BC = ${bc}${cm}$ și $AC = ${ac}${cm}$, calculați distanța de la punctul $P$ la dreapta $BC$.`,
    lines(`Cu formula lui Heron ($p = ${s}${cm}$), $A_{ABC} = \\sqrt{${s} \\cdot ${s - ab} \\cdot ${s - bc} \\cdot ${s - ac}} = ${area}${cm}^2$, deci înălțimea $AD$ este $\\frac{2 \\cdot ${area}}{${bc}} = ${h}${cm}$.`,
      `$AD \\perp BC$, deci $PD \\perp BC$ (teorema celor trei perpendiculare) și $d(P, BC) = PD = \\sqrt{${ap}^2 + ${h}^2} = ${pd}${cm}$.`),
    () => close([dist(A, B), ab], [dist(A, C), ac], [toLine(P, B, C), pd], [s * (s - ab) * (s - bc) * (s - ac), area * area]),
  )
}

/** p. 185, ex. 7 */
export function cm3pProjection(rng: Rng): Made {
  const [ab, am, mb] = pick(rng, TRIPLES)
  const bc = int(rng, 3, 30)
  const A: V = [0, 0, 0], B: V = [ab, 0, 0], C: V = [ab, bc, 0], M: V = [0, 0, am], P = foot(A, M, B)
  return made(
    lines(`Pe planul triunghiului $ABC$, dreptunghic în $B$, se ridică perpendiculara $AM = ${am}${cm}$. Se știe că $AB = ${ab}${cm}$ și $BC = ${bc}${cm}$. Punctul $P$ este proiecția punctului $A$ pe dreapta $MB$.`,
      'a) Arătați că $MB \\perp BC$.', 'b) Arătați că $AP \\perp (MBC)$ și calculați $d(A, (MBC))$.'),
    lines('a) $AM \\perp (ABC)$ și $AB \\perp BC$, deci $MB \\perp BC$ (teorema celor trei perpendiculare).',
      `b) $AP \\perp MB$, $MB \\perp BC$, $AB \\perp BC$; din reciproca a doua a teoremei celor trei perpendiculare, $AP \\perp (MBC)$. $MB = ${mb}${cm}$, deci $d(A, (MBC)) = AP = \\frac{AM \\cdot AB}{MB} = ${frac(am * ab, mb)}${cm}$.`),
    () => perp(M, B, B, C) && perp(A, P, B, C) && perp(A, P, M, B) && close([toPlane(A, M, B, C), (am * ab) / mb], [dist(A, P), (am * ab) / mb]),
  )
}

const box = (a: number, b: number, h: number) => ({
  A: [0, 0, 0] as V, B: [a, 0, 0] as V, C: [a, b, 0] as V, D: [0, b, 0] as V,
  A1: [0, 0, h] as V, B1: [a, 0, h] as V, C1: [a, b, h] as V, D1: [0, b, h] as V,
})

/** p. 185, ex. 8 */
export function cm3pCube(rng: Rng): Made {
  const a = int(rng, 3, 40)
  const c = box(a, a, a)
  const r = surd(a, 2, 6)
  const [first, second] = pick(rng, [[["A'", 'BD'], ['A', "B'C"]], [["C'", 'BD'], ['B', "A'D"]], [["B'", 'AC'], ['D', "BC'"]], [["D'", 'AC'], ['C', "AD'"]]])
  const P = (n: string): V => c[(n.endsWith("'") ? `${n[0]}1` : n) as keyof typeof c]
  const ends = (s: string) => s.match(/[A-D]'?/g)!
  const d = (p: string, l: string) => toLine(P(p), P(ends(l)[0]), P(ends(l)[1]))
  return made(
    lines(`Cubul $ABCDA'B'C'D'$ are muchia de ${L(a)}. Calculați:`, `a) distanța de la punctul $${first[0]}$ la dreapta $${first[1]}$;`, `b) distanța de la punctul $${second[0]}$ la dreapta $${second[1]}$.`),
    lines(`a) Perpendiculara din $${first[0]}$ pe planul feței care conține dreapta $${first[1]}$ cade într-un vârf, iar perpendiculara din acel vârf pe $${first[1]}$ cade în centrul $O$ al feței. Din teorema celor trei perpendiculare, distanța este $\\sqrt{${a}^2 + \\left(${surd(a, 2, 2)}\\right)^2} = ${r}${cm}$.`,
      `b) La fel, folosind fața care conține dreapta $${second[1]}$ și muchia perpendiculară pe ea: distanța este $${r}${cm}$.`),
    () => close([d(first[0], first[1]), (a * Math.sqrt(6)) / 2], [d(second[0], second[1]), (a * Math.sqrt(6)) / 2]),
  )
}

/** p. 185, ex. 9 */
export function cm3pPrism(rng: Rng): Made {
  const a = 2 * int(rng, 2, 30)
  const h = (a * S2) / 2
  const c = box(a, a, h)
  return made(
    lines(`Prisma patrulateră regulată $ABCDA'B'C'D'$ are latura bazei $AB = ${a}${cm}$ și $AA' = ${surd(a / 2, 1, 2)}${cm}$. Calculați:`,
      "a) distanța de la punctul $D'$ la dreapta $AC$;", "b) distanța de la punctul $C$ la dreapta $AD'$."),
    lines(`a) Fie $O$ centrul bazei $ABCD$. $D'D \\perp (ABC)$ și $DO \\perp AC$, deci $D'O \\perp AC$. $d(D', AC) = D'O = \\sqrt{DD'^2 + DO^2} = ${a}${cm}$.`,
      `b) Fie $DE \\perp AD'$. Cum $CD \\perp (ADD')$, rezultă $CE \\perp AD'$. $DE = \\frac{AD \\cdot DD'}{AD'} = ${surd(a, 3, 3)}${cm}$, iar $d(C, AD') = CE = \\sqrt{CD^2 + DE^2} = ${surd(2 * a, 3, 3)}${cm}$.`),
    () => close([toLine(c.D1, c.A, c.C), a], [toLine(c.C, c.A, c.D1), (2 * a * S3) / 3]),
  )
}

/** p. 185, ex. 10 */
export function cm3pPyramidApothem(rng: Rng): Made {
  const [p, h, vm] = pick(rng, TRIPLES)
  const V0: V = [0, 0, h], B: V = [p, -p, 0], C: V = [p, p, 0], O: V = [0, 0, 0], M = mid(B, C)
  return made(
    lines(`Piramida patrulateră regulată $VABCD$ are ca bază pătratul $ABCD$, cu centrul $O$, $AB = ${2 * p}${cm}$ și $VO = ${h}${cm}$.`,
      'a) Calculați lungimea apotemei $VM$ a piramidei, unde $M \\in BC$.', 'b) Dacă $OP \\perp VM$, $P \\in VM$, arătați că $OP \\perp (VBC)$.', 'c) Calculați $d(O, (VBC))$.'),
    lines(`a) $OM = ${p}${cm}$, $VM = \\sqrt{VO^2 + OM^2} = ${vm}${cm}$.`,
      'b) $OP \\perp VM$, $VM \\perp BC$, $OM \\perp BC$; din reciproca a doua a teoremei celor trei perpendiculare, $OP \\perp (VBC)$.',
      `c) $d(O, (VBC)) = OP = \\frac{VO \\cdot OM}{VM} = ${frac(h * p, vm)}${cm}$.`),
    () => perp(O, foot(O, V0, M), B, C) && close([dist(V0, M), vm], [toPlane(O, V0, B, C), (h * p) / vm]),
  )
}

// ---------- Consolidare ----------

/** p. 185, ex. 13 */
export function cm3pPyramidFace(rng: Rng): Made {
  const same = rng() < 0.4
  const [a, b] = pick(rng, TRIPLES)
  const p = same ? int(rng, 2, 30) : a
  const h = same ? p : b
  const V0: V = [0, 0, h], A: V = [-p, -p, 0], B: V = [p, -p, 0], O: V = [0, 0, 0]
  const vm = p * p + h * h
  return made(
    lines(`Piramida patrulateră regulată $VABCD$ are $AB = ${2 * p}${cm}$ și înălțimea $VO = ${h}${cm}$. Calculați:`, 'a) $d(V, AB)$;', 'b) $d(O, (VAB))$.'),
    lines(`a) Fie $M$ mijlocul lui $AB$. $OM \\perp AB$, deci $VM \\perp AB$: $d(V, AB) = VM = \\sqrt{${h}^2 + ${p}^2} = ${sq(vm)}${cm}$.`,
      `b) Fie $OP \\perp VM$. Din reciproca a doua a teoremei celor trei perpendiculare, $OP \\perp (VAB)$, deci $d(O, (VAB)) = OP = \\frac{VO \\cdot OM}{VM} = ${sq(h * h * p * p, vm)}${cm}$.`),
    () => close([toLine(V0, A, B), Math.sqrt(vm)], [toPlane(O, V0, A, B), (h * p) / Math.sqrt(vm)]),
  )
}

/** p. 185, ex. 14 */
export function cm3pCubePlane(rng: Rng): Made {
  const a = int(rng, 3, 45)
  const c = box(a, a, a)
  const O = mid(c.A, c.C)
  return made(
    lines(`În cubul $ABCDA'B'C'D'$, cu $AB = ${a}${cm}$, notăm $\\{O\\} = AC \\cap BD$.`, "a) Demonstrați că $A'O \\perp BD$.", "b) Calculați distanța de la vârful $A$ la planul $(A'BD)$."),
    lines("a) $A'A \\perp (ABC)$ și $AO \\perp BD$, deci $A'O \\perp BD$ (teorema celor trei perpendiculare).",
      `b) $AO = ${surd(a, 2, 2)}${cm}$, $A'O = \\sqrt{AA'^2 + AO^2} = ${surd(a, 2, 6)}${cm}$. Fie $AP \\perp A'O$; atunci $AP \\perp (A'BD)$ și $d(A, (A'BD)) = AP = \\frac{AA' \\cdot AO}{A'O} = ${surd(a, 3, 3)}${cm}$.`),
    () => perp(c.A1, O, c.B, c.D) && close([toPlane(c.A, c.A1, c.B, c.D), (a * S3) / 3], [dist(c.A1, O), (a * Math.sqrt(6)) / 2]),
  )
}

/** p. 185, ex. 15 */
export function cm3pPrismPlane(rng: Rng): Made {
  const k = int(rng, 1, 6)
  const [x, y] = pick(rng, [[2, 1], [3, 1], [4, 3], [3, 4], [12, 5], [3, 2], [1, 2], [8, 15]])
  const a = x * k, h = y * k
  const c = box(a, a, h)
  return made(
    lines(`Prisma patrulateră regulată $ABCDA'B'C'D'$ are latura bazei $AB = ${a}${cm}$ și $AA' = ${h}${cm}$. Calculați:`, "a) distanța de la punctul $A'$ la dreapta $BC$;", "b) distanța de la punctul $A$ la planul $(A'BC)$."),
    lines(`a) $A'A \\perp (ABC)$ și $AB \\perp BC$, deci $A'B \\perp BC$: $d(A', BC) = A'B = \\sqrt{${a}^2 + ${h}^2} = ${sq(a * a + h * h)}${cm}$.`,
      `b) Fie $AP \\perp A'B$. Din reciproca a doua a teoremei celor trei perpendiculare, $AP \\perp (A'BC)$, deci $d(A, (A'BC)) = AP = \\frac{AA' \\cdot AB}{A'B} = ${sq(a * a * h * h, a * a + h * h)}${cm}$.`),
    () => close([toLine(c.A1, c.B, c.C), Math.sqrt(a * a + h * h)], [toPlane(c.A, c.A1, c.B, c.C), (a * h) / Math.sqrt(a * a + h * h)]),
  )
}

/** p. 185, ex. 16 */
export function cm3pTriPyramid(rng: Rng): Made {
  const k = int(rng, 1, 6), h = pick(rng, [k, 2 * k, 3 * k, int(rng, 2, 15)])
  const a = 6 * k
  const A: V = [0, 0, 0], B: V = [a, 0, 0], C: V = [a / 2, (a * S3) / 2, 0], O: V = [a / 2, (a * S3) / 6, 0], V0: V = [O[0], O[1], h]
  const om2 = 3 * k * k, vm2 = h * h + om2
  return made(
    lines(`Piramida triunghiulară regulată $VABC$ are înălțimea $VO = ${h}${cm}$ și latura bazei $AB = ${a}${cm}$. Calculați:`, 'a) $d(O, (VAB))$;', 'b) $d(C, (VAB))$.'),
    lines(`a) Fie $M$ mijlocul lui $AB$. $OM = ${surd(k, 1, 3)}${cm}$, $VM = \\sqrt{VO^2 + OM^2} = ${sq(vm2)}${cm}$. Fie $OP \\perp VM$; din reciproca a doua a teoremei celor trei perpendiculare, $OP \\perp (VAB)$. Deci $d(O, (VAB)) = \\frac{VO \\cdot OM}{VM} = ${sq(h * h * om2, vm2)}${cm}$.`,
      `b) $CM = 3 \\cdot OM$, deci $d(C, (VAB)) = 3 \\cdot d(O, (VAB)) = ${sq(9 * h * h * om2, vm2)}${cm}$.`),
    () => close([toPlane(O, V0, A, B), (h * k * S3) / Math.sqrt(vm2)], [toPlane(C, V0, A, B), (3 * h * k * S3) / Math.sqrt(vm2)]),
  )
}

const SIDE19: [number, number, number][] = []
for (let h = 1; h <= 30; h++) for (let k = 1; k <= 15; k++) {
  const d = Math.sqrt(h * h + 3 * k * k)
  if (Number.isInteger(d)) SIDE19.push([h, k, d])
}

/** p. 186, ex. 19 */
export function cm3pEquilateralUp(rng: Rng): Made {
  const [h, k, d] = pick(rng, SIDE19)
  const B: V = [0, 0, 0], A: V = [-k, k * S3, 0], C: V = [k, k * S3, 0], M: V = [0, 0, h]
  const N = mid(A, C)
  return made(
    lines(`În vârful $B$ al triunghiului echilateral $ABC$ se ridică perpendiculara $BM \\perp (ABC)$, cu $BM = ${h}${cm}$. Știind că $d(M, AC) = ${d}${cm}$, calculați:`, 'a) $AB$;', 'b) lungimea proiecției segmentului $MB$ pe planul $(MAC)$.'),
    lines(`a) Fie $N$ mijlocul lui $AC$. $BN \\perp AC$, deci $MN \\perp AC$ și $MN = d(M, AC)$. $BN = \\sqrt{${d}^2 - ${h}^2} = ${surd(k, 1, 3)}${cm}$, deci $AB = \\frac{2 \\cdot BN}{\\sqrt{3}} = ${2 * k}${cm}$.`,
      `b) Fie $BE \\perp MN$. Din reciproca a doua a teoremei celor trei perpendiculare, $BE \\perp (MAC)$, deci proiecția lui $MB$ este $ME = \\frac{MB^2}{MN} = ${frac(h * h, d)}${cm}$.`),
    () => close([dist(A, B), 2 * k], [toLine(M, A, C), d], [dist(M, onPlane(B, M, A, C)), (h * h) / d], [dist(M, foot(B, M, N)), (h * h) / d]),
  )
}

/** p. 186, ex. 20 */
export function cm3pIsoAngle(rng: Rng): Made {
  const [half, n, side] = pick(rng, TRIPLES)
  const t = pick(rng, [30, 45, 60])
  const factor = t === 30 ? S3 : t === 45 ? 1 : S3 / 3
  const ad = t === 30 ? surd(n, 1, 3) : t === 45 ? String(n) : surd(n, 3, 3)
  const dm = t === 30 ? String(2 * n) : t === 45 ? surd(n, 1, 2) : surd(2 * n, 3, 3)
  const dA = t === 30 ? surd(n, 2, 3) : t === 45 ? surd(n, 2, 2) : frac(n, 2)
  const h = n * factor
  const M: V = [0, 0, 0], B: V = [-half, 0, 0], C: V = [half, 0, 0], A: V = [0, n, 0], D: V = [0, n, h]
  return made(
    lines(`Pe planul triunghiului isoscel $ABC$ se ridică perpendiculara $AD$. Dacă $BC = ${2 * half}${cm}$, $AD = ${ad}${cm}$ și $AB = AC = ${side}${cm}$, calculați:`, 'a) $d(D, BC)$;', `b) $${ang}(AD, (DBC))$;`, 'c) $d(A, (DBC))$.'),
    lines(`a) Fie $M$ mijlocul lui $BC$: $AM = \\sqrt{${side}^2 - ${half}^2} = ${n}${cm}$. $AM \\perp BC$, deci $DM \\perp BC$ și $d(D, BC) = DM = \\sqrt{AD^2 + AM^2} = ${dm}${cm}$.`,
      `b) Proiecția lui $A$ pe $(DBC)$ este pe $DM$, deci unghiul este $${ang} ADM$; $\\operatorname{tg}(${ang} ADM) = \\frac{AM}{AD}$, de unde $${ang}(AD, (DBC)) = ${t}^\\circ$.`,
      `c) $d(A, (DBC)) = \\frac{AD \\cdot AM}{DM} = ${dA}${cm}$.`),
    () => close([toLine(D, B, C), Math.hypot(h, n)], [toPlane(A, D, B, C), (h * n) / Math.hypot(h, n)], [lineAngle(A, D, D, onPlane(A, D, B, C)), t], [dist(A, B), side], [dist(M, A), n]),
  )
}

/** p. 186, ex. 21 */
export function cm3pRectCentre(rng: Rng): Made {
  const [p, h, s] = pick(rng, TRIPLES)
  const q = int(rng, 4, 30)
  const A: V = [-p, -q, 0], B: V = [p, -q, 0], C: V = [p, q, 0], O: V = [0, 0, 0], E: V = [0, 0, h]
  return made(
    lines(`În dreptunghiul $ABCD$ notăm $\\{O\\} = AC \\cap BD$. Fie $OE \\perp (ABC)$, $OE = ${h}${cm}$. Știind că $AB = ${2 * p}${cm}$ și $BC = ${2 * q}${cm}$, calculați:`, 'a) $d(E, AC)$;', 'b) $d(E, AB)$;', 'c) $d(O, (EBC))$;', 'd) $d(A, (EBC))$.'),
    lines(`a) $EO \\perp (ABC)$, deci $EO \\perp AC$: $d(E, AC) = EO = ${h}${cm}$.`,
      `b) Fie $OM \\perp AB$, $OM = ${q}${cm}$. Atunci $EM \\perp AB$: $d(E, AB) = EM = \\sqrt{${h}^2 + ${q}^2} = ${sq(h * h + q * q)}${cm}$.`,
      `c) Fie $ON \\perp BC$, $ON = ${p}${cm}$, deci $EN = ${s}${cm}$. Perpendiculara $OP$ pe $EN$ este perpendiculară pe $(EBC)$, deci $d(O, (EBC)) = OP = \\frac{OE \\cdot ON}{EN} = ${frac(h * p, s)}${cm}$.`,
      `d) $O$ este mijlocul lui $AC$, iar $C \\in (EBC)$, deci $d(A, (EBC)) = 2 \\cdot d(O, (EBC)) = ${frac(2 * h * p, s)}${cm}$.`),
    () => close([toLine(E, A, C), h], [toLine(E, A, B), Math.hypot(h, q)], [toPlane(O, E, B, C), (h * p) / s], [toPlane(A, E, B, C), (2 * h * p) / s]),
  )
}

/** p. 186, ex. 22 */
export function cm3pMidSide(rng: Rng): Made {
  // AB and AD: most have a whole diagonal; 6 and 12 are the book's
  const [b, ad] = pick(rng, [[6, 12], [6, 8], [8, 6], [16, 12], [12, 16], [5, 12], [9, 12], [15, 8], [7, 24], [10, 24], [18, 24], [32, 24], [15, 20], [12, 6], [16, 30], [30, 16]].filter(([, y]) => y % 2 === 0))
  const m = ad / 2
  const t = pick(rng, m % 3 === 0 ? [30, 45, 60] : [45, 60])
  const e2 = t === 45 ? m * m : t === 60 ? 3 * m * m : (m * m) / 3
  const e = t === 45 ? String(m) : t === 60 ? surd(m, 1, 3) : surd(m, 3, 3)
  const B: V = [b, 0, 0], C: V = [b, 2 * m, 0], D: V = [0, 2 * m, 0], E: V = [0, m, Math.sqrt(e2)], A: V = [0, 0, 0]
  // d(E, BD)² = num / den
  const diag2 = b * b + 4 * m * m
  const num = t === 30 ? m * m * (diag2 + 3 * b * b) : e2 * diag2 + b * b * m * m
  const den = t === 30 ? 3 * diag2 : diag2
  return made(
    lines(`Fie $M$ mijlocul laturii $AD$ a dreptunghiului $ABCD$, cu $AB = ${b}${cm}$ și $AD = ${2 * m}${cm}$. În punctul $M$ se ridică perpendiculara $ME$ pe planul dreptunghiului, $ME = ${e}${cm}$. Calculați:`, `a) $${ang}(ED, BC)$;`, `b) $${ang}(ED, DC)$;`, 'c) $d(E, BD)$.'),
    lines(`a) $BC \\parallel AD$, deci $${ang}(ED, BC) = ${ang} EDM$; $\\operatorname{tg}(${ang} EDM) = \\frac{ME}{MD}$, deci unghiul are $${t}^\\circ$.`,
      'b) $MD \\perp DC$, deci $ED \\perp DC$ (teorema celor trei perpendiculare): unghiul are $90^\\circ$.',
      `c) Fie $MF \\perp BD$. Din triunghiurile asemenea $DFM$ și $DAB$, $MF = \\frac{AB \\cdot MD}{BD} = ${sq(b * b * m * m, diag2)}${cm}$. Cum $EF \\perp BD$, $d(E, BD) = EF = \\sqrt{ME^2 + MF^2} = ${sq(num, den)}${cm}$.`),
    () => close([lineAngle(E, D, B, C), t], [lineAngle(E, D, D, C), 90], [toLine(E, B, D), Math.sqrt(num / den)], [dist(A, D), 2 * m]),
  )
}

/** p. 186, ex. 23 */
export function cm3pRightCheck(rng: Rng): Made {
  const [ab, ac, bc] = pick(rng, TRIPLES.map(([a, b, c]) => [3 * a, 3 * b, 3 * c]).concat(TRIPLES.slice(0, 6)))
  const t = bc % 3 === 0 ? pick(rng, [30, 45, 60]) : pick(rng, [45, 60])
  const bm2 = t === 45 ? bc * bc : t === 60 ? 3 * bc * bc : (bc * bc) / 3
  const bm = t === 45 ? String(bc) : t === 60 ? surd(bc, 1, 3) : surd(bc, 3, 3)
  const A: V = [0, 0, 0], B: V = [ab, 0, 0], C: V = [0, ac, 0], M: V = [ab, 0, Math.sqrt(bm2)]
  const ma2 = ab * ab + bm2
  return made(
    lines(`Triunghiul $ABC$ are $AB = ${ab}${cm}$, $AC = ${ac}${cm}$ și $BC = ${bc}${cm}$. În punctul $B$ se construiește $BM \\perp (ABC)$, astfel încât $BM = ${bm}${cm}$.`,
      `a) Arătați că $${ang} BAC = 90^\\circ$.`, `b) Determinați $${ang}(MC, (ABC))$.`, 'c) Calculați $d(M, AC)$.', 'd) Calculați $d(B, (MAC))$.'),
    lines(`a) $${ab}^2 + ${ac}^2 = ${bc}^2$, deci, din reciproca teoremei lui Pitagora, $${ang} BAC = 90^\\circ$.`,
      `b) Proiecția lui $MC$ pe $(ABC)$ este $BC$; $\\operatorname{tg}(${ang} MCB) = \\frac{BM}{BC}$, deci unghiul are $${t}^\\circ$.`,
      `c) $AB \\perp AC$, deci $MA \\perp AC$: $d(M, AC) = MA = \\sqrt{AB^2 + BM^2} = ${sq(ma2)}${cm}$.`,
      `d) Fie $BP \\perp MA$; atunci $BP \\perp (MAC)$, deci $d(B, (MAC)) = \\frac{AB \\cdot BM}{MA} = ${sq(ab * ab * bm2, ma2)}${cm}$.`),
    () => perp(A, B, A, C) && close([dist(B, C), bc], [lineAngle(M, C, B, C), t], [toLine(M, A, C), Math.sqrt(ma2)], [toPlane(B, M, A, C), (ab * Math.sqrt(bm2)) / Math.sqrt(ma2)]),
  )
}

/** p. 186, ex. 24 */
export function cm3pHiddenEquilateral(rng: Rng): Made {
  const a = int(rng, 3, 60)
  const A: V = [0, 0, 0], C: V = [a, 0, 0], B: V = [a / 2, (a * S3) / 2, 0], D: V = [B[0], B[1], a]
  return made(
    lines(`Se ridică perpendiculara $BD$ pe planul triunghiului $ABC$. Se știe că $DC = ${surd(a, 1, 2)}${cm}$ și $AB = AC = BD = ${a}${cm}$. Calculați:`, 'a) $BC$;', `b) $${ang}(DC, (ABC))$;`, 'c) $d(B, AC)$;', 'd) $d(B, (ACD))$.'),
    lines(`a) În triunghiul $DBC$, dreptunghic în $B$: $BC = \\sqrt{DC^2 - BD^2} = ${a}${cm}$.`,
      `b) Proiecția lui $DC$ pe $(ABC)$ este $BC$ și $BC = BD$, deci $${ang} DCB = 45^\\circ$.`,
      `c) $ABC$ este echilateral; cu $N$ mijlocul lui $AC$, $d(B, AC) = BN = ${surd(a, 2, 3)}${cm}$.`,
      `d) $DN \\perp AC$ (teorema celor trei perpendiculare), $DN = \\sqrt{BD^2 + BN^2} = ${surd(a, 2, 7)}${cm}$. Înălțimea din $B$ în triunghiul $DBN$ este perpendiculară pe $(ACD)$: $d(B, (ACD)) = \\frac{BD \\cdot BN}{DN} = ${surd(a, 7, 21)}${cm}$.`),
    () => close([dist(B, C), a], [dist(D, C), a * S2], [lineAngle(D, C, B, C), 45], [toLine(B, A, C), (a * S3) / 2], [toPlane(B, A, C, D), (a * Math.sqrt(21)) / 7]),
  )
}

/** p. 186, ex. 25 */
export function cm3pRhombus(rng: Rng): Made {
  const k = int(rng, 2, 25)
  const all = [[90, surd(k, 1, 5)], [60, String(2 * k)], [30, surd(k, 1, 2)], [45, surd(k, 1, 3)], [120, String(2 * k)], [150, surd(k, 1, 2)]] as [number, string][]
  const chosen = shuffle(rng, all).slice(0, 4)
  const d = (u: number) => {
    const r = (u * Math.PI) / 180
    const B: V = [0, 0, 0], C: V = [2 * k, 0, 0], A: V = [2 * k * Math.cos(r), 2 * k * Math.sin(r), 0]
    return toLine([A[0], A[1], k], B, C)
  }
  const h = (u: number) => (u === 90 ? String(2 * k) : u === 60 || u === 120 ? surd(k, 1, 3) : u === 45 ? surd(k, 1, 2) : String(k))
  const value = (u: number) => k * Math.sqrt(u === 90 ? 5 : u === 60 || u === 120 ? 4 : u === 45 ? 3 : 2)
  return made(
    lines(`Se dă rombul $ABCD$, cu $AB = ${2 * k}${cm}$. În punctul $A$ se ridică perpendiculara $AM = ${k}${cm}$ pe planul $(ABC)$. Calculați distanța de la punctul $M$ la dreapta $BC$, dacă:`,
      ...chosen.map(([u], i) => `${'abcd'[i]}) $${ang} ABC = ${u}^\\circ$${i === 3 ? '.' : ';'}`)),
    lines('Fie $AE \\perp BC$, $E \\in BC$. Din teorema celor trei perpendiculare, $ME \\perp BC$, deci $d(M, BC) = \\sqrt{AM^2 + AE^2}$, unde $AE = AB \\cdot \\sin B$.',
      ...chosen.map(([u, r], i) => `${'abcd'[i]}) $AE = ${h(u)}${cm}$, $d(M, BC) = ${r}${cm}$.`)),
    () => chosen.every(([u]) => close([d(u), value(u)])),
  )
}

/** p. 186, ex. 26 */
export function cm3pTrapezoid(rng: Rng): Made {
  const k = int(rng, 1, 12)
  const n = pick(rng, [20, 15])
  const dc = 25 * k, bc = 15 * k, dp = n * k
  const D: V = [0, 0, 0], C: V = [25 * k, 0, 0], A: V = [9 * k, 12 * k, 0], B: V = [16 * k, 12 * k, 0], P: V = [0, 0, dp]
  const pa = sq(225 * k * k + dp * dp), pb = sq(400 * k * k + dp * dp), pc = sq(625 * k * k + dp * dp), ab = sq(144 * k * k + dp * dp)
  const toPbc = frac(dp * 20 * k, Math.sqrt(400 * k * k + dp * dp) === 25 * k ? 25 * k : 1)
  const dPbc = n === 20 ? surd(10 * k, 1, 2) : toPbc
  return made(
    lines(`Pe planul trapezului isoscel $ABCD$ ($AB \\parallel CD$, $AB < CD$) se ridică perpendiculara $DP$. Dacă $DC = ${dc}${cm}$, $BC = ${bc}${cm}$, $DP = ${dp}${cm}$ și $BD \\perp BC$, calculați:`, 'a) $PA$, $PB$ și $PC$;', 'b) $d(P, AB)$ și $d(P, BC)$;', 'c) $d(D, (PBC))$;', 'd) $d(C, (PBD))$.'),
    lines(`a) $BD = \\sqrt{DC^2 - BC^2} = ${20 * k}${cm}$, $DA = BC = ${bc}${cm}$. $PA = \\sqrt{DP^2 + DA^2} = ${pa}${cm}$, $PB = ${pb}${cm}$, $PC = ${pc}${cm}$.`,
      `b) Înălțimea trapezului este $DE = \\frac{BD \\cdot BC}{DC} = ${12 * k}${cm}$, $E \\in AB$, deci $PE \\perp AB$ și $d(P, AB) = ${ab}${cm}$. $DB \\perp BC$, deci $PB \\perp BC$: $d(P, BC) = PB = ${pb}${cm}$.`,
      `c) Perpendiculara din $D$ pe $PB$ este perpendiculară pe $(PBC)$: $d(D, (PBC)) = \\frac{DP \\cdot DB}{PB} = ${dPbc}${cm}$.`,
      `d) $CB \\perp BD$ și $CB \\perp PD$ (căci $PD \\perp (ABC)$), deci $CB \\perp (PBD)$ și $d(C, (PBD)) = CB = ${bc}${cm}$.`),
    () => perp(B, D, B, C) && close([toLine(P, A, B), Math.hypot(12 * k, dp)], [toLine(P, B, C), Math.hypot(20 * k, dp)], [toPlane(D, P, B, C), (20 * k * dp) / Math.hypot(20 * k, dp)], [toPlane(C, P, B, D), bc],
      [toPlane(D, P, B, C), n === 20 ? 10 * k * S2 : 12 * k]),
  )
}

/** p. 186, ex. 27 */
export function cm3pSquareCentre(rng: Rng): Made {
  const t = pick(rng, [30, 45, 60])
  const m = t === 30 ? 3 * int(rng, 1, 10) : int(rng, 2, 24)
  const h = t === 60 ? surd(m, 1, 3) : t === 45 ? String(m) : surd(m, 3, 3)
  const hv = m * (t === 60 ? S3 : t === 45 ? 1 : S3 / 3)
  const d = t === 60 ? surd(m, 2, 3) : t === 45 ? surd(m, 2, 2) : frac(m, 2)
  const d2 = t === 60 ? surd(m, 1, 3) : t === 45 ? surd(m, 1, 2) : String(m)
  const dv = m * (t === 60 ? S3 / 2 : t === 45 ? S2 / 2 : 0.5)
  const O: V = [0, 0, 0], A: V = [-m, -m, 0], B: V = [m, -m, 0], C: V = [m, m, 0], V0: V = [0, 0, hv], M = mid(B, C)
  return made(
    lines(`În centrul $O$ al pătratului $ABCD$ se ridică perpendiculara $OV$ pe planul pătratului. Fie $M$ mijlocul laturii $BC$. Dacă $AB = ${2 * m}${cm}$ și $VO = ${h}${cm}$, determinați:`, 'a) măsura unghiului format de $VM$ cu planul $(ABC)$;', 'b) distanța de la punctul $O$ la planul $(VBC)$;', 'c) distanța de la punctul $A$ la planul $(VBC)$;', 'd) măsura unghiului format de dreptele $AB$ și $VM$.'),
    lines(`a) Proiecția lui $VM$ pe $(ABC)$ este $OM = ${m}${cm}$; $\\operatorname{tg}(${ang} VMO) = \\frac{VO}{OM}$, deci $${ang} VMO = ${t}^\\circ$.`,
      `b) $VM \\perp BC$, iar perpendiculara $OP$ pe $VM$ este perpendiculară pe $(VBC)$: $d(O, (VBC)) = OM \\cdot \\sin ${t}^\\circ = ${d}${cm}$.`,
      `c) $O$ este mijlocul lui $AC$, deci $d(A, (VBC)) = 2 \\cdot d(O, (VBC)) = ${d2}${cm}$.`,
      `d) $AB \\parallel OM$, deci $${ang}(AB, VM) = ${ang} OMV = ${t}^\\circ$.`),
    () => close([lineAngle(V0, M, O, M), t], [lineAngle(A, B, V0, M), t], [toPlane(O, V0, B, C), dv], [toPlane(A, V0, B, C), 2 * dv]),
  )
}

/** p. 186, ex. 28 */
export function cm3pTwoPerps(rng: Rng): Made {
  const c = int(rng, 2, 20), e = pick(rng, [int(rng, 3, 30), 2 * c - int(rng, 0, 1)])
  const a = 2 * c
  const A: V = [0, 0, 0], B: V = [c, c * S3, 0], C: V = [a, 0, 0], D: V = [0, 0, 2 * e], E: V = [a, 0, e], F: V = [2 * a, 0, 0]
  return made(
    `Fie triunghiul echilateral $ABC$, cu $AB = ${a}${cm}$, și punctele $D$ și $E$ de aceeași parte a planului $(ABC)$, astfel încât $DA \\perp (ABC)$, $DA = ${2 * e}${cm}$ și $EC \\perp (ABC)$, $EC = ${e}${cm}$. Aflați distanța de la punctul $E$ la dreapta de intersecție a planelor $(BDE)$ și $(ABC)$.`,
    lines(`Fie $\\{F\\} = DE \\cap AC$; dreapta de intersecție este $BF$. $EC \\parallel DA$ și $EC = \\frac{DA}{2}$, deci $C$ este mijlocul lui $AF$. Atunci $BC = \\frac{AF}{2}$, de unde $${ang} ABF = 90^\\circ$.`,
      `Fie $CP \\perp BF$. $CP \\parallel AB$ și $CP = \\frac{AB}{2} = ${c}${cm}$. Din teorema celor trei perpendiculare, $EP \\perp BF$, deci $d(E, BF) = \\sqrt{${e}^2 + ${c}^2} = ${sq(e * e + c * c)}${cm}$.`),
    () => close([toLine(E, D, F), 0], [dot(sub(A, B), sub(F, B)), 0], [toLine(E, B, F), Math.hypot(e, c)], [toLine(C, B, F), c]),
  )
}

/** p. 186, ex. 29 (numeric) */
export function cm3pViviani(rng: Rng): Made {
  const a = 2 * int(rng, 2, 40), h = int(rng, 2, 20)
  const A: V = [0, 0, 0], B: V = [a, 0, 0], C: V = [a / 2, (a * S3) / 2, 0]
  const u = int(rng, 2, 5) / 10, v = int(rng, 2, 4) / 10
  const M: V = [u * B[0] + v * C[0], v * C[1], 0], P: V = [M[0], M[1], h]
  const term = (x: V, y: V) => {
    const R = foot(P, x, y)
    return dist(P, R) * (dist(R, M) / dist(R, P))
  }
  return made(
    `Se consideră un punct $M$ în interiorul triunghiului echilateral $ABC$, cu $AB = ${a}${cm}$. În punctul $M$ se ridică perpendiculara $MP = ${h}${cm}$ pe planul $(ABC)$. Punctele $R$, $S$ și $T$ sunt proiecțiile punctului $P$ pe dreptele $AB$, $BC$ și $AC$. Calculați $E = PR \\cdot \\cos(${ang} PRM) + PS \\cdot \\cos(${ang} PSM) + PT \\cdot \\cos(${ang} PTM)$.`,
    lines('Din reciproca întâi a teoremei celor trei perpendiculare, $MR \\perp AB$, $MS \\perp BC$ și $MT \\perp AC$. În triunghiul $PMR$, $PR \\cdot \\cos(\\sphericalangle PRM) = MR$, și analog. Deci $E = MR + MS + MT$.',
      `Din $A_{ABC} = A_{MAB} + A_{MBC} + A_{MCA}$ rezultă că $E$ este înălțimea triunghiului: $E = ${surd(a / 2, 1, 3)}${cm}$.`),
    () => close([term(A, B) + term(B, C) + term(A, C), (a * S3) / 2]),
  )
}

/** p. 187, ex. 30 (numeric) */
export function cm3pIncentre(rng: Rng): Made {
  const [a, b, c, r0] = pick(rng, [[14, 15, 13, 4], [6, 8, 10, 2], [9, 12, 15, 3], [10, 10, 12, 3], [12, 16, 20, 4], [15, 20, 25, 5], [5, 12, 13, 2], [10, 24, 26, 4], [28, 30, 26, 8], [18, 24, 30, 6], [20, 21, 29, 6]])
  const k = pick(rng, [1, 2, 3])
  const r = r0 * k
  const options = TRIPLES.flatMap(([x, y, z]) => (r % x === 0 ? [[(y * r) / x, (z * r) / x]] : []))
  const [h, d] = pick(rng, options.length ? options : [[r, 0]])
  const sides = [a * k, b * k, c * k]
  const [bc, ca, ab] = sides
  const x = (ab * ab + bc * bc - ca * ca) / (2 * bc)
  const B: V = [0, 0, 0], C: V = [bc, 0, 0], A: V = [x, Math.sqrt(ab * ab - x * x), 0]
  const per = bc + ca + ab
  const I: V = [(bc * A[0] + ca * B[0] + ab * C[0]) / per, (bc * A[1]) / per, 0]
  const M: V = [I[0], I[1], h]
  const dText = d ? String(d) : surd(r, 1, 2)
  return made(
    `Punctul $M$, exterior planului triunghiului $ABC$, se proiectează în interiorul triunghiului și este egal depărtat de dreptele $AB$, $BC$ și $CA$: distanța de la $M$ la fiecare dintre ele este de ${L(dText)}. Știind că $AB = ${ab}${cm}$, $BC = ${bc}${cm}$ și $CA = ${ca}${cm}$, calculați distanța de la $M$ la planul $(ABC)$.`,
    lines('Fie $O$ proiecția lui $M$ pe $(ABC)$. Din reciproca întâi a teoremei celor trei perpendiculare, distanțele de la $O$ la laturi sunt egale, deci $O$ este centrul cercului înscris.',
      `Semiperimetrul este $${per / 2}${cm}$, aria este $${(r * per) / 2}${cm}^2$, deci raza cercului înscris este $r = ${r}${cm}$. Atunci $MO = \\sqrt{${d ? `${d}^2` : `\\left(${dText}\\right)^2`} - ${r}^2} = ${h}${cm}$.`),
    () => [toLine(M, A, B), toLine(M, B, C), toLine(M, C, A)].every((v) => close([v, d || r * S2])) && close([toPlane(M, A, B, C), h]),
  )
}

/** p. 187, ex. 31 */
export function cm3pTwoHeights(rng: Rng): Made {
  const a = int(rng, 2, 60)
  const B: V = [a * S3, 0, 0], C: V = [0, 2 * a, 0], M: V = [0, 0, a], D: V = [2 * a * S3, 0, 0], N: V = mid(M, D)
  return made(
    lines(`Pe planul triunghiului $ABC$, dreptunghic în $A$, se ridică perpendicularele în $A$ și $B$, de aceeași parte a planului, pe care considerăm punctele $M$ și $N$ astfel încât $BN < AM$. Notăm cu $D$ intersecția dreptei $MN$ cu planul $(ABC)$. Știind că $AC = ${2 * a}${cm}$, $AB = ${surd(a, 1, 3)}${cm}$, $AM = ${a}${cm}$ și $d(M, CD) = ${2 * a}${cm}$, calculați:`,
      'a) aria triunghiului $MNC$;', 'b) distanța de la punctul $B$ la planul $(MNC)$.'),
    lines(`a) Fie $AP \\perp CD$; atunci $MP \\perp CD$, deci $MP = ${2 * a}${cm}$ și $AP = \\sqrt{MP^2 - AM^2} = ${surd(a, 1, 3)}${cm}$. $\\sin(${ang} ACD) = \\frac{AP}{AC}$, deci $${ang} ACD = 60^\\circ$, $CD = ${4 * a}${cm}$ și $AD = ${surd(2 * a, 1, 3)}${cm}$. Deci $B$ este mijlocul lui $AD$ și $N$ mijlocul lui $MD$: $A_{MNC} = \\frac{A_{MCD}}{2} = \\frac{${4 * a} \\cdot ${2 * a}}{4} = ${2 * a * a}${cm}^2$.`,
      `b) $(MNC) = (MCD)$. Fie $AQ \\perp MP$; atunci $AQ \\perp (MCD)$, $AQ = \\frac{AM \\cdot AP}{MP} = ${surd(a, 2, 3)}${cm}$. $B$ este mijlocul lui $AD$, deci $d(B, (MNC)) = \\frac{AQ}{2} = ${surd(a, 4, 3)}${cm}$.`),
    () => close([toLine(M, C, D), 2 * a], [len(normal(M, N, C)) / 2, 2 * a * a], [toPlane(B, M, N, C), (a * S3) / 4], [N[0], B[0]], [N[2], a / 2]),
  )
}

/** p. 187, ex. 32 (numeric) */
export function cm3pTrirectangular(rng: Rng): Made {
  const [a, b, c] = shuffle(rng, [2, 3, 4, 5, 6, 8, 9, 10, 12]).slice(0, 3)
  const S = a * a * b * b + b * b * c * c + c * c * a * a
  const O: V = [0, 0, 0], A: V = [a, 0, 0], B: V = [0, b, 0], C: V = [0, 0, c], H = onPlane(O, A, B, C)
  return made(
    lines(`Se consideră tetraedrul $OABC$, în care muchiile $OA$, $OB$, $OC$ sunt perpendiculare două câte două, $OA = ${a}${cm}$, $OB = ${b}${cm}$, $OC = ${c}${cm}$. Fie $H$ proiecția punctului $O$ pe planul $(ABC)$.`,
      'a) Calculați aria triunghiului $ABC$.', 'b) Calculați lungimea segmentului $OH$.'),
    lines(`a) Fie $OE \\perp BC$; atunci $AE \\perp BC$. $BC = ${sq(b * b + c * c)}${cm}$, $OE = \\frac{OB \\cdot OC}{BC}$, iar $AE = \\sqrt{OA^2 + OE^2}$. Obținem $A_{ABC} = \\frac{BC \\cdot AE}{2} = ${surd(rootParts(S)[0], 2, rootParts(S)[1])}${cm}^2$.`,
      `b) Volumul tetraedrului, calculat în două feluri, dă $A_{ABC} \\cdot OH = \\frac{OA \\cdot OB \\cdot OC}{2}$, deci $OH = ${sq(a * a * b * b * c * c, S)}${cm}$.`),
    () => perp(O, H, A, B) && perp(O, H, B, C) && perp(A, H, B, C) && close([len(normal(A, B, C)) / 2, Math.sqrt(S) / 2], [dist(O, H), (a * b * c) / Math.sqrt(S)]),
  )
}

/** p. 187, ex. 33 */
export function cm3pBoxAngle(rng: Rng): Made {
  const k = int(rng, 2, 30), w = pick(rng, [1, 2])
  const m = w * k, H = 3 * k, a = k * S2
  const c = box(a, a, H)
  const O = mid(c.A, c.C), M: V = [0, 0, m]
  const tg = w === 1 ? 2 : 1
  return made(
    lines(`Fie paralelipipedul dreptunghic $ABCDA'B'C'D'$, cu baza pătratul $ABCD$, având $AB = ${surd(k, 1, 2)}${cm}$ și $AA' = ${H}${cm}$. Punctul $O$ este intersecția dreptelor $AC$ și $BD$, iar punctul $M$ se află pe muchia $AA'$, astfel încât $AM = ${m}${cm}$.`,
      w === 1 ? 'a) Aflați măsura unghiului dintre dreapta $OM$ și planul $(ABC)$.' : 'a) Aflați tangenta unghiului dintre dreapta $OM$ și planul $(ABC)$.',
      "b) Arătați că $MC' \\perp (BDM)$.", `c) Calculați $\\operatorname{tg}(${ang}(C'O, (MBD)))$.`),
    lines(`a) Proiecția lui $OM$ pe $(ABC)$ este $AO = ${k}${cm}$; $\\operatorname{tg}(${ang} MOA) = \\frac{AM}{AO} = ${w}$${w === 1 ? ', deci unghiul are $45^\\circ$' : ''}.`,
      `b) $OM^2 = ${k * k + m * m}$, $MC'^2 = ${4 * k * k + (H - m) ** 2}$, $OC'^2 = ${k * k + H * H}$, deci $OM^2 + MC'^2 = OC'^2$ și $C'M \\perp OM$. $BD \\perp (ACC')$, deci $C'M \\perp BD$. Rezultă $MC' \\perp (BDM)$.`,
      `c) Proiecția lui $C'O$ pe $(MBD)$ este $MO$, deci $\\operatorname{tg}(${ang} C'OM) = \\frac{C'M}{OM} = ${tg}$.`),
    () => perp(M, c.C1, O, M) && perp(M, c.C1, c.B, c.D) && close([Math.tan((lineAngle(O, M, c.A, c.C) * Math.PI) / 180), w], [dist(c.C1, M) / dist(O, M), tg]),
  )
}

const TRUNK: [number, number, number, number][] = []
for (let a = 2; a <= 12; a++) for (let b = 1; b < a; b++) for (let q = 2; q <= 20; q++) {
  if ((a * b) % q === 0 && (a * b) / q >= 2 && q + (a * b) / q <= 30) TRUNK.push([a, b, q, (a * b) / q])
}

/** p. 187, ex. 34 */
export function cm3pTrunk(rng: Rng): Made {
  const [a, b, q, r] = pick(rng, TRUNK)
  const h = q + r
  const Q: V = [0, 0, q], B: V = [a, a, 0], M: V = [a, 0, 0], B1: V = [b, b, h], M1: V = [b, 0, h]
  const bq = 2 * a * a + q * q, qm1 = b * b + r * r, bm1 = (a - b) ** 2 + a * a + h * h
  const b1q = 2 * b * b + r * r, qm = a * a + q * q, b1m = (a - b) ** 2 + b * b + h * h
  return made(
    lines(`Fie trunchiul de piramidă patrulateră regulată $ABCDA'B'C'D'$, iar $O$ și $O'$ centrele bazelor $ABCD$, respectiv $A'B'C'D'$. Se știe că $AB = ${2 * a}${cm}$, $A'B' = ${2 * b}${cm}$, $OO' = ${h}${cm}$, $M$ și $M'$ sunt mijloacele muchiilor $BC$ și $B'C'$, iar $Q \\in OO'$ cu $OQ = ${q}${cm}$. Arătați că:`,
      "a) $BQ \\perp QM'$;", "b) $B'Q \\perp QM$."),
    lines(`$OM = ${a}${cm}$, $O'M' = ${b}${cm}$, $O'Q = ${r}${cm}$. $QM^2 = ${qm}$, $QM'^2 = ${qm1}$, $MM'^2 = ${(a - b) ** 2 + h * h}$ și $QM^2 + QM'^2 = MM'^2$, deci $QM' \\perp QM$.`,
      `a) $BM \\perp (OMM')$ și $MQ \\perp QM'$, deci, din teorema celor trei perpendiculare, $BQ \\perp QM'$. Verificare: $BQ^2 + QM'^2 = ${bq} + ${qm1} = ${bm1} = BM'^2$.`,
      `b) $B'M' \\perp (OMM')$ și $M'Q \\perp QM$, deci $B'Q \\perp QM$. Verificare: $B'Q^2 + QM^2 = ${b1q} + ${qm} = ${b1m} = B'M^2$.`),
    () => perp(B, Q, Q, M1) && perp(B1, Q, Q, M) && bq + qm1 === bm1 && b1q + qm === b1m && qm + qm1 === (a - b) ** 2 + h * h && close([dist(B, M1) ** 2, bm1], [dist(B1, M) ** 2, b1m]),
  )
}

/** p. 187, ex. 35 (the figure of the book) */
export function cm3pTent(rng: Rng): Made {
  // lengths are k times those of the book, k = p/q
  const [p, q] = pick(rng, [[1, 1], [2, 1], [3, 1], [1, 2], [3, 2], [5, 2], [4, 1], [5, 1]])
  const k = p / q
  const total = k * (4 + (8 * S3) / 3)
  const given = rng() < 0.6 ? Math.ceil(total) + int(rng, 0, 1) : Math.floor(total) - int(rng, 0, 1)
  const enough = given >= total
  const s = 12 * S2 * k, vo = 8 * S3 * k
  const A: V = [0, 0, 0], B: V = [s, 0, 0], C: V = [s / 2, (s * S3) / 2, 0], O: V = [s / 2, (s * S3) / 6, 0], V0: V = [O[0], O[1], vo], S: V = [s / 2, 0, 0]
  const Q = mid(V0, O), M = onPlane(Q, V0, A, C), N = onPlane(Q, V0, B, C), P = foot(Q, V0, C)
  const fig = solidSketch({ A, B, C, V: V0, O, S, Q, M, N, P }, 'A-B-C A-B-V B-C-V C-A-V', 200, { seg: 'V-O V-S C-S Q-M Q-N Q-P', dot: 'O Q M N P S' })
  return {
    text: lines(`Un cort are forma unei piramide triunghiulare regulate $VABC$. În centrul $O$ al bazei este pusă bârna $VO$, înaltă de $${surd(8 * p, q, 3)}\\text{ dm}$. Deschizătura cortului, $VS$, este de $${surd(6 * p, q, 6)}\\text{ dm}$ ($S$ este mijlocul muchiei $AB$). Din mijlocul $Q$ al bârnei pornesc trei bucăți de sfoară: $QM$, până la fața $(VAC)$, $QN$, până la fața $(VBC)$, și $QP$, până la muchia $VC$, fiecare cât mai scurtă.`,
      `a) Verificați dacă ajung $${given}\\text{ dm}$ de sfoară.`, 'b) Calculați lungimea fiecărei bucăți de sfoară.'),
    solution: lines(`$OS = \\sqrt{VS^2 - VO^2} = ${surd(2 * p, q, 6)}\\text{ dm}$, $OC = 2 \\cdot OS$, $VC = \\sqrt{VO^2 + OC^2} = ${surd(12 * p, q, 2)}\\text{ dm}$.`,
      `Sfoara cea mai scurtă până la o față este perpendiculara pe ea. Distanța de la $O$ la fața $(VAC)$ este $\\frac{VO \\cdot OS}{VS} = ${surd(8 * p, 3 * q, 3)}\\text{ dm}$, iar $Q$ este mijlocul lui $VO$, deci $QM = QN = ${surd(4 * p, 3 * q, 3)}\\text{ dm}$. $PQ \\perp VC$ este jumătate din distanța de la $O$ la $VC$: $PQ = \\frac{1}{2} \\cdot \\frac{VO \\cdot OC}{VC} = ${frac(4 * p, q)}\\text{ dm}$.`,
      `a) În total $${frac(4 * p, q)} + ${surd(8 * p, 3 * q, 3)} \\approx ${total.toFixed(2).replace('.', '{,}')}\\text{ dm}$, deci sfoara ${enough ? 'ajunge' : 'nu ajunge'}.`,
      `b) $QM = QN = ${surd(4 * p, 3 * q, 3)}\\text{ dm}$, $QP = ${frac(4 * p, q)}\\text{ dm}$.`),
    fig,
    verify: () => close([dist(V0, S), 6 * k * Math.sqrt(6)], [dist(Q, M), (4 * k * S3) / 3], [dist(Q, N), (4 * k * S3) / 3], [dist(Q, P), 4 * k]) && (dist(Q, M) + dist(Q, N) + dist(Q, P) <= given) === enough,
  }
}

// ---------- Aprofundare ----------

/** p. 188, ex. 39 */
export function cm3pTriDihedral(rng: Rng): Made {
  const [od, so, sd] = pick(rng, TRIPLES)
  const a = 2 * od * S3
  const A: V = [0, 0, 0], B: V = [a, 0, 0], C: V = [a / 2, (a * S3) / 2, 0], O: V = [a / 2, od, 0], S: V = [a / 2, od, so]
  const D = mid(A, B), E = mid(B, C), F: V = [B[0] + (C[0] - B[0]) / 3, (C[1] - B[1]) / 3, 0]
  const M = foot(O, S, D), N = foot(O, S, E)
  const tg = surd(2 * sd, 3 * so, 3)
  return made(
    lines(`$SABC$ este o piramidă triunghiulară regulată, cu apotema bazei de ${L(od)} și apotema piramidei de ${L(sd)}. Punctul $O$ este centrul bazei $ABC$, $D$ și $E$ sunt mijloacele muchiilor $AB$, respectiv $BC$, iar $F \\in BC$ astfel încât $FC = 2FB$. Fie $M$ și $N$ proiecțiile lui $O$ pe $SD$, respectiv $SE$.`,
      'a) Arătați că $SB \\perp (MON)$.', 'b) Arătați că $MN \\perp SO$.', 'c) Arătați că $FM \\perp DS$.', `d) Calculați $\\operatorname{tg}(${ang}((DFS), (OSD)))$.`),
    lines('a) Din reciproca a doua a teoremei celor trei perpendiculare, $OM \\perp (SAB)$, deci $OM \\perp SB$; analog $ON \\perp SB$. Rezultă $SB \\perp (MON)$.',
      'b) $\\triangle SOM \\equiv \\triangle SON$, deci $MN \\parallel DE$. Cum $SO \\perp (ABC)$, $SO \\perp DE$, deci $SO \\perp MN$.',
      'c) $O$ este centrul de greutate și $FC = 2FB$, deci $OF \\parallel AB$. Atunci $OF \\perp CD$ și $OF \\perp SO$, deci $OF \\perp (SCD)$. Cum $OM \\perp DS$, din teorema celor trei perpendiculare, $FM \\perp DS$.',
      `d) Unghiul este $${ang} FMO$. $AB = ${surd(2 * od, 1, 3)}${cm}$, $OF = \\frac{AB}{3} = ${surd(2 * od, 3, 3)}${cm}$, $SO = ${so}${cm}$, $OM = \\frac{SO \\cdot OD}{SD} = ${frac(so * od, sd)}${cm}$. Deci $\\operatorname{tg}(${ang} FMO) = \\frac{OF}{OM} = ${tg}$.`),
    () => {
      const n1 = normal(D, F, S), n2 = normal(O, S, D)
      const cos = Math.abs(dot(n1, n2)) / len(n1) / len(n2)
      return perp(M, N, S, O) && perp(F, M, D, S) && perp(S, B, O, M) && perp(S, B, O, N) && close([dist(S, D), sd], [Math.sqrt(1 / (cos * cos) - 1), (2 * sd * S3) / (3 * so)])
    },
  )
}

/** (p/q)(2√3 − 3), written out. */
const halves = (p: number, q: number) => {
  const g = gcd(p, q), n = p / g, m = q / g
  const top = `${n === 1 ? '' : n}(2\\sqrt{3} - 3)`
  return m === 1 ? top : `\\frac{${top}}{${m}}`
}

/** p. 188, ex. 40 */
export function cm3pTrunkCone(rng: Rng): Made {
  const t = pick(rng, [60, 30])
  const R = 2 * int(rng, 2, 40)
  const r = R / 2, h = (R * S3) / 2
  const cos = Math.cos((t * Math.PI) / 180), sin = Math.sin((t * Math.PI) / 180)
  // C on the x axis, A and B at the angle t on each side
  const O: V = [0, 0, 0], C: V = [R, 0, 0], C1: V = [r, 0, h]
  const A: V = [R * cos, -R * sin, 0], B: V = [R * cos, R * sin, 0], A1: V = [r * cos, -r * sin, h], B1: V = [r * cos, r * sin, h]
  const M = foot(O, A, A1), N = foot(O, B, B1), P = foot(M, C, C1), Q = mid(M, N)
  const d = t === 60 ? String(R / 2) : surd(R / 2, 1, 3)
  const pq = t === 60 ? surd(3 * R, 16, 3) : halves(3 * (R / 2), 8)
  const value = (3 * S3 * R * (1 - cos)) / 8
  return made(
    lines(`Fie $AA'$, $BB'$ și $CC'$ generatoare ale unui trunchi de con circular drept, cu punctele $A$, $B$, $C$ pe cercul $\\mathcal{C}(O, R)$ al bazei mari și $C$ mijlocul arcului mic $AB$. Fie $M$ și $N$ proiecțiile lui $O$ pe $AA'$, respectiv $BB'$, $P$ proiecția lui $M$ pe $CC'$ și $\\{Q\\} = MN \\cap (OCC')$.`,
      `Dacă $R = ${R}${cm}$, raza bazei mici este $r = ${r}${cm}$, înălțimea este $h = ${surd(R / 2, 1, 3)}${cm}$ și $d(O, AB) = ${d}${cm}$, calculați $PQ$.`),
    lines(`Generatoarea are lungimea $\\sqrt{h^2 + (R - r)^2} = ${R}${cm}$ și face cu baza un unghi de $60^\\circ$. Deci $AM = \\frac{R}{2}$, adică $M$ este mijlocul lui $AA'$, și analog $N$ al lui $BB'$. Cum $d(O, AB) = R \\cos(${ang} AOC)$, avem $${ang} AOC = ${t}^\\circ$.`,
      `$MN \\parallel AB$, deci $MN \\perp (OCC')$; atunci $PQ \\perp CC'$ (reciproca întâi a teoremei celor trei perpendiculare). În planul $(OCC')$, $Q$ are distanța $\\frac{3R}{4} \\cdot \\cos ${t}^\\circ$ până la axă și înălțimea $\\frac{h}{2}$, iar distanța de la $Q$ la $CC'$ este $PQ = \\frac{3R\\sqrt{3}}{8}(1 - \\cos ${t}^\\circ) = ${pq}${cm}$.`),
    () => perp(P, Q, C, C1) && perp(M, N, O, C) && close([dist(P, Q), value], [toLine(Q, C, C1), value], [toLine(O, A, B), R * cos], [dist(A, A1), R],
      [value, t === 60 ? (3 * R * S3) / 16 : (3 * (R / 2) * (2 * S3 - 3)) / 8]),
  )
}

export const KINDS: Kind8[] = [
  {
    id: 'viii-cm-three-perp',
    label: 'Teorema celor trei perpendiculare',
    topic: 'Geometrie',
    forms: {
      1: [cm3pRightAtB, cm3pIsosceles, cm3pRightAtA, cm3pRectangle, cm3pFootN, cm3pHeron, cm3pProjection, cm3pCube, cm3pPrism, cm3pPyramidApothem],
      2: [cm3pPyramidFace, cm3pCubePlane, cm3pPrismPlane, cm3pTriPyramid, cm3pEquilateralUp, cm3pIsoAngle, cm3pRectCentre, cm3pMidSide, cm3pRightCheck, cm3pHiddenEquilateral, cm3pRhombus, cm3pTrapezoid, cm3pSquareCentre, cm3pTwoPerps, cm3pViviani, cm3pIncentre, cm3pTwoHeights, cm3pTrirectangular, cm3pBoxAngle, cm3pTrunk, cm3pTent],
      3: [cm3pTriDihedral, cm3pTrunkCone],
    },
  },
]
