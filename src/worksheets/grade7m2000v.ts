// Grade VII algebra after the workbook "Mate 2000+ Consolidare" (Paralela 45), part II, photographed by the user (19 Dec. 2026):
// chapter II "Elemente de organizare a datelor", lesson 1 "Produsul cartezian. Sistem de axe ortogonale. Distanța dintre două
// puncte. Mijlocul unui segment" (pp. 41–47, ex. 1–44), the tests 1–7 (pp. 48–50) and the self-evaluation test (pp. 51–52).
// Levels by the stars of the book: * Înțelegere (ex. 1–15) = 1, ** Aplicare (ex. 16–25) = 2, *** Aprofundare (ex. 26–42) and
// **** Supermate (ex. 43–44) = 3. The tests have no stars (= level 3 in the brief), but their plain applications (the midpoint,
// the symmetric point, a length with one unknown, a perimeter) are the same pattern as the starred exercises, so they sit one
// or two levels lower, next to the theory examples of pp. 43–44 (midpoint of a segment: level 1; the other end of a segment,
// the symmetric of a point, a length with one unknown coordinate, the perimeter of a triangle: level 2; the radical and
// two-unknown forms: level 3). No new kind: all the forms join `vii-cartesian` (grade7puisor14.ts), after its own forms.
// Level 1: ex. 1, 2, 3, 7, 8, 9/10/11 (distances along an axis), 12, 18, and the midpoint of a segment (pp. 43–44, T1.2, T3.4).
// Level 2: ex. 16–17, 20, 21, 22, 23, 25, the symmetric of a point (T3.3, T4.5, T6.1), the other end of a segment (ex. 31, 39 in
//   plain form, T1.4, T2.2), a perimeter (T1.3, T2.3, T4.3), a length with one whole-number answer (T1.5, T3.2, self-eval. I.2).
// Level 3: ex. 26–29, 30+34, 32, 33, 35+37, 36, 38, 40, 41, 42, 43, 44; T4.4/T5.5 (two unknowns in the coordinates), T5.3, T3.5–6,
//   T6.6/T7.5 (the median), T1.6/T7.4 (isosceles, perimeter, area).
// Left out: ex. 4, 5 a, 6 a, 7 a, 8 a, 9 a, 10 a, 16 c (representing points: the drawing is the student's task, no figure is
// drawn anywhere); ex. 13–15 (the sets read off a printed figure with the points: the same as `setsFromProduct` of ex. 16–17,
// which gives the points as a list); ex. 5 b, 6 c, 10 c (symmetrics with respect to Ox, Oy, O: as `symmetricPoints`); ex. 9 b,
// 19 (a distance: as `distances`); ex. 24 and T2.4, T7.1, I III.1 (collinear points: as `collinearDecide`); ex. 29 as a nature
// question and T2.2, T5.2, T7.2 (as `triangleNature`); T2.5, T6.3, I III.? with a side parallel to an axis (as `triangleArea`);
// the multiple-choice and fill-in parts of the self-evaluation test (the same patterns, asked above in the form of an exercise).
// Book mistakes: none found on these pages (ex. 22 a: G(−4/9; |−4/9|) is on the SECOND bisector, a trap, not a mistake).
// Answers on pp. 174-177 (compared 20 Dec.); every `verify` recomputes the result from the coordinates, not from the text.
// Figures: none; the points are given by coordinates and where the book asks to draw them, the drawing is the student's task.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { gcd, int, nonZero, pick, shuffle, type Rng } from './tex'
import { q, qEq, qTex, qVal, type Q } from './ratUtil'
import { L, chain, close, lines, split } from './grade7puisor5'

type P = [number, number]
const par = (v: number) => (v < 0 ? `(${v})` : `${v}`)
const pt = (n: string, [x, y]: P) => `${n}(${x}; ${y})`
const setTex = (xs: number[]) => `\\{${xs.join('; ')}\\}`
const range = (lo: number, hi: number) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)
const d2 = (a: P, b: P) => (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2
const fd = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1])
const cross = (a: P, b: P, c: P) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
const coord = (rng: Rng, m: number): P => [int(rng, -m, m), int(rng, -m, m)]
/** a·v + b written as in a book: 3p - 2, -n + 4, p, 7 */
const lin = (a: number, v: string, b: number) => {
  if (a === 0) return `${b}`
  const s = a === 1 ? v : a === -1 ? `-${v}` : `${a}${v}`
  return b > 0 ? `${s} + ${b}` : b < 0 ? `${s} - ${-b}` : s
}
/** the value v - c as written in (v - c)^2 */
const diffTex = (v: string, c: number) => (c > 0 ? `(${v} - ${c})` : c < 0 ? `(${v} + ${-c})` : v)
/** √n with the factors taken out: 5, √13, 3√2 */
const radT = (n: number) => {
  const [s, r] = split(n)
  return r === 1 ? `${s}` : s === 1 ? `\\sqrt{${r}}` : `${s}\\sqrt{${r}}`
}
const radV = (n: number) => { const [s, r] = split(n); return s * Math.sqrt(r) }
/** coefficient times a root: 3\sqrt{2} */
const cRoot = (c: number, r: number) => `${c === 1 ? '' : c === -1 ? '-' : c}\\sqrt{${r}}`
const sub = (n: string, k: 'x' | 'y') => `${k}_{${n}}`
const ok = (...c: boolean[]) => c.every(Boolean)
const nm = (x: number) => String(Math.round(x * 1000) / 1000).replace('.', '{,}')
const DIST = 'Distanța dintre punctele $A(x_A; y_A)$ și $B(x_B; y_B)$ este $AB = \\sqrt{(x_B - x_A)^2 + (y_B - y_A)^2}$.'
const MID = 'Mijlocul $M$ al segmentului $AB$ are coordonatele $x_M = \\frac{x_A + x_B}{2}$ și $y_M = \\frac{y_A + y_B}{2}$.'

/** AB = √((x_B − x_A)² + (y_B − y_A)²), worked out */
function dist(n1: string, a: P, n2: string, b: P): string {
  const dx = b[0] - a[0], dy = b[1] - a[1], s = dx * dx + dy * dy
  return chain(`${n1}${n2} = \\sqrt{(${b[0]} - ${par(a[0])})^2 + (${b[1]} - ${par(a[1])})^2}`, `\\sqrt{${par(dx)}^2 + ${par(dy)}^2}`, `\\sqrt{${dx * dx} + ${dy * dy}}`, `\\sqrt{${s}}`, radT(s))
}
/** a sum of square roots, as a book writes it: integers first, then the radicals grouped by radicand */
function sumRad(ds: number[]): { tex: string; val: number } {
  let ints = 0
  const rads = new Map<number, number>()
  for (const d of ds) {
    const [s, r] = split(d)
    if (r === 1) ints += s
    else rads.set(r, (rads.get(r) ?? 0) + s)
  }
  const parts: string[] = []
  let val = ints
  if (ints) parts.push(`${ints}`)
  for (const [r, c] of [...rads].sort((a, b) => a[0] - b[0])) {
    parts.push(`${c === 1 ? '' : c}\\sqrt{${r}}`)
    val += c * Math.sqrt(r)
  }
  return { tex: parts.join(' + ') || '0', val }
}
/** the perimeter of a polygon: the sides, then the sum */
function perimeter(names: string[], pts: P[]) {
  const n = pts.length, sides = pts.map((_, i) => [i, (i + 1) % n])
  const ds = sides.map(([i, j]) => d2(pts[i], pts[j]))
  const sum = sumRad(ds)
  const tex = chain(`\\mathcal{P}_{${names.join('')}} = ${sides.map(([i, j]) => `${names[i]}${names[j]}`).join(' + ')}`, sides.map((_, i) => radT(ds[i])).join(' + '), sum.tex)
  return { steps: sides.map(([i, j]) => `$${dist(names[i], pts[i], names[j], pts[j])}$.`), tex, sum, truth: pts.reduce((s, p, i) => s + fd(p, pts[(i + 1) % n]), 0) }
}
/** the midpoint of two points, as a line of the solution (names n1, n2, the midpoint nm) */
function midLine(name: string, n1: string, a: P, n2: string, b: P): string {
  const f = (v: 0 | 1, c: 'x' | 'y') => `${sub(name, c)} = \\frac{${sub(n1, c)} + ${sub(n2, c)}}{2} = \\frac{${a[v]} + ${par(b[v])}}{2} = ${qTex(q(a[v] + b[v], 2))}`
  return `$${f(0, 'x')}$; $${f(1, 'y')}$.`
}
const midPt = (name: string, a: P, b: P) => `${name}\\left(${qTex(q(a[0] + b[0], 2))}; ${qTex(q(a[1] + b[1], 2))}\\right)`
/** twice the area of a triangle, with a solution: the rectangle around it when a vertex sits on a corner of the rectangle, else the determinant */
function area2(names: string[], pts: P[]): { twice: number; steps: string } {
  const det = Math.abs(cross(pts[0], pts[1], pts[2]))
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1])
  const W = Math.max(...xs) - Math.min(...xs), H = Math.max(...ys) - Math.min(...ys)
  const edges = [[0, 1], [1, 2], [0, 2]].map(([i, j]) => ({ n: `${names[i]}${names[j]}`, dx: Math.abs(pts[i][0] - pts[j][0]), dy: Math.abs(pts[i][1] - pts[j][1]) }))
  const cut = edges.reduce((s, e) => s + e.dx * e.dy, 0)
  const tri = names.join('')
  if (2 * W * H - cut === det && W > 0 && H > 0) {
    const used = edges.filter((e) => e.dx * e.dy > 0)
    const val = q(det, 2)
    return {
      twice: det,
      steps: lines(
        `Încadrăm triunghiul $${tri}$ într-un dreptunghi cu laturile paralele cu axele, de dimensiuni $${W}$ și $${H}$. Aria dreptunghiului este $${W} \\cdot ${H} = ${W * H}$. În colțuri rămân triunghiuri dreptunghice cu ipotenuzele ${used.map((e) => `$${e.n}$`).join(', ').replace(/, (?=[^,]*$)/, ' și ')}, ale căror catete sunt diferențele coordonatelor capetelor.`,
        `$\\mathcal{A}_{${tri}} = ${W} \\cdot ${H}${used.map((e) => ` - \\frac{${e.dx} \\cdot ${e.dy}}{2}`).join('')} = ${W * H} - ${qTex(q(cut, 2))} = ${qTex(val)}$.`,
      ),
    }
  }
  const [a, b, c] = pts
  const e1 = `(${b[0]} - ${par(a[0])})(${c[1]} - ${par(a[1])}) - (${c[0]} - ${par(a[0])})(${b[1]} - ${par(a[1])})`
  return {
    twice: det,
    steps: `$\\mathcal{A}_{${tri}} = \\frac{1}{2}\\left|${e1}\\right| = \\frac{${det}}{2} = ${qTex(q(det, 2))}$.`,
  }
}
/** the vertices of a triangle with a vertex on a corner of its bounding rectangle (W by H), the others on the opposite sides, moved about */
function boxTriangle(rng: Rng, even = false, maxW = 9): P[] {
  const k = even ? 2 : 1
  const W = k * int(rng, even ? 2 : 4, even ? 4 : maxW), H = k * int(rng, even ? 2 : 3, even ? 4 : 8)
  const y1 = k * int(rng, 1, H / k - 1), x2 = k * int(rng, 1, W / k - 1)
  let pts: P[] = [[0, 0], [W, y1], [x2, H]]
  if (rng() < 0.5) pts = pts.map(([x, y]) => [-x, y] as P)
  if (rng() < 0.5) pts = pts.map(([x, y]) => [x, -y] as P)
  if (rng() < 0.5) pts = pts.map(([x, y]) => [y, x] as P)
  const t: P = [k * int(rng, -3, 3), k * int(rng, -3, 3)]
  return shuffle(rng, pts.map(([x, y]) => [x + t[0], y + t[1]] as P))
}
const prodTex = (X: number[], Y: number[]) => `\\{${X.flatMap((x) => Y.map((y) => `(${x}; ${y})`)).join(', ')}\\}`
const prodList = (X: number[], Y: number[]) => X.flatMap((x) => Y.map((y) => `${x},${y}`))
const sortedPool = (rng: Rng, lo: number, hi: number, n: number) => shuffle(rng, range(lo, hi)).slice(0, n).sort((a, b) => a - b)
const half = (n: number) => qTex(q(n, 2))

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 44, ex. 1 a) b): the four products of two sets with whole numbers */
export function productsFour(rng: Rng): Made {
  const A = sortedPool(rng, -4, 1, 3), B = sortedPool(rng, 0, 5, 3)
  const items: [string, number[], string, number[]][] = [['A', A, 'B', B], ['B', B, 'A', A], ['A', A, 'A', A], ['B', B, 'B', B]]
  return {
    text: `Se dau mulțimile $A = ${setTex(A)}$ și $B = ${setTex(B)}$. Determinați produsele carteziene $A \\times B$, $B \\times A$, $A \\times A$ și $B \\times B$ și precizați câte elemente are fiecare.`,
    solution: lines(
      'Produsul cartezian $X \\times Y = \\{(x; y) \\mid x \\in X, y \\in Y\\}$ are $p \\cdot q$ elemente, dacă $X$ are $p$ elemente și $Y$ are $q$.',
      ...items.map(([a, X, b, Y]) => `$${a} \\times ${b} = ${prodTex(X, Y)}$, deci $${X.length} \\cdot ${Y.length} = ${X.length * Y.length}$ elemente.`),
      'Observăm că $A \\times B \\ne B \\times A$: într-o pereche ordonată contează ordinea.',
    ),
    verify: () => {
      const ab = new Set(prodList(A, B)), ba = new Set(prodList(B, A))
      return ok(ab.size === 9, ba.size === 9, [...ab].some((p) => !ba.has(p)), new Set(prodList(A, A)).size === 9)
    },
    noFig: true,
  }
}

/** p. 44, ex. 2: two sets from inequalities, their intersection and the two products */
export function setsFromInequalities(rng: Rng): Made {
  const a0 = int(rng, 2, 3), p = int(rng, 2, 3), qq = int(rng, 1, 5), rr = p * a0 + qq + int(rng, 0, p - 1)
  const b0 = int(rng, 2, 3), s = int(rng, 2, 4), t = int(rng, 2, 9), u = t - s * b0 - int(rng, 0, s - 1)
  const A = range(1, a0), B = range(-b0, 0)
  const lst = (X: number[]) => `\\{${X.join('; ')}\\}`
  return {
    text: `Dacă $A = \\{x \\in \\mathbb{Z}_+^* \\mid ${lin(p, 'x', qq)} \\le ${rr}\\}$ și $B = \\{x \\in \\mathbb{Z}_- \\mid ${lin(s, 'x', t)} \\ge ${u}\\}$, calculați $A \\cap B$ și produsele carteziene $A \\times B$ și $B \\times A$.`,
    solution: lines(
      `$${lin(p, 'x', qq)} \\le ${rr} \\Rightarrow ${p}x \\le ${rr - qq} \\Rightarrow x \\le ${qTex(q(rr - qq, p))}$. Cum $x \\in \\mathbb{Z}_+^*$ (numere întregi pozitive), $A = ${lst(A)}$.`,
      `$${lin(s, 'x', t)} \\ge ${u} \\Rightarrow ${s}x \\ge ${u - t} \\Rightarrow x \\ge ${qTex(q(u - t, s))}$. Cum $x \\in \\mathbb{Z}_-$ (numere întregi negative sau $0$), $B = ${lst(B)}$.`,
      'Elementele lui $A$ sunt pozitive, iar ale lui $B$ negative sau nule, deci $A \\cap B = \\varnothing$.',
      `$A \\times B = ${prodTex(A, B)}$, cu $${A.length} \\cdot ${B.length} = ${A.length * B.length}$ elemente.`,
      `$B \\times A = ${prodTex(B, A)}$.`,
    ),
    verify: () => {
      const inA = (x: number) => x >= 1 && p * x + qq <= rr, inB = (x: number) => x <= 0 && s * x + t >= u
      const gotA = range(-40, 40).filter(inA), gotB = range(-40, 40).filter(inB)
      return ok(gotA.join() === A.join(), gotB.join() === B.join(), !A.some((x) => B.includes(x)))
    },
    noFig: true,
  }
}

/** p. 44, ex. 3: a product of two sets given by absolute values, the points on the axes */
export function productFromAbs(rng: Rng): Made {
  const k = int(rng, 2, 3), m = k === 2 ? int(rng, 1, 2) : 1, ka = rng() < 0.5, mb = rng() < 0.5
  const A = [...range(-k, -1), ...range(1, k)], B = range(-m, m)
  return {
    text: `Fie $A = \\{x \\in \\mathbb{Z}^* \\mid ${ka ? `|x| \\le ${k}` : `|x| < ${k + 1}`}\\}$ și $B = \\{x \\in \\mathbb{Z} \\mid ${mb ? `|x| \\le ${m}` : `|x| < ${m + 1}`}\\}$. a) Scrieți elementele produsului cartezian $A \\times B$. b) Câte dintre punctele reprezentării geometrice a produsului $A \\times B$ se află pe axa $Ox$? Dar pe axa $Oy$?`,
    solution: lines(
      `$|x| \\le ${k} \\Rightarrow x \\in \\{${range(-k, k).join('; ')}\\}$, iar $x \\ne 0$, deci $A = ${setTex(A)}$. $|x| \\le ${m} \\Rightarrow B = ${setTex(B)}$.`,
      `a) $A \\times B = ${prodTex(A, B)}$, adică $${A.length} \\cdot ${B.length} = ${A.length * B.length}$ elemente.`,
      `b) Un punct $(x; y)$ este pe $Ox$ dacă $y = 0$: perechile $(x; 0)$ cu $x \\in A$ sunt $${A.length}$ la număr. Un punct este pe $Oy$ dacă $x = 0$, dar $0 \\notin A$, deci niciun punct nu este pe $Oy$.`,
    ),
    verify: () => {
      const pts = A.flatMap((x) => B.map((y) => [x, y] as P))
      return ok(pts.length === A.length * B.length, pts.filter((p) => p[1] === 0).length === A.length, pts.every((p) => p[0] !== 0), A.every((x) => x !== 0 && Math.abs(x) <= k))
    },
    noFig: true,
  }
}

/** p. 44, ex. 8: A and B, their symmetrics about Ox, the area of the quadrilateral */
export function symmetricQuad(rng: Rng): Made {
  const x1 = int(rng, -3, 3), d = nonZero(rng, 2, 6) * pick(rng, [-1, 1]), sg = pick(rng, [-1, 1])
  const y1 = sg * int(rng, 1, 4), y2 = sg * int(rng, 1, 7)
  const A: P = [x1, y1], B: P = [x1 + d, y2], A2: P = [x1, -y1], B2: P = [x1 + d, -y2]
  const area = (Math.abs(y1) + Math.abs(y2)) * Math.abs(d)
  return {
    text: `Fie punctele $${pt('A', A)}$ și $${pt('B', B)}$. Dacă $A'$ și $B'$ sunt simetricele punctelor $A$ și $B$ față de $Ox$, aflați aria patrulaterului $ABB'A'$.`,
    solution: lines(
      `Simetricul față de $Ox$ al punctului $(x; y)$ este $(x; -y)$, deci $${pt("A'", A2)}$ și $${pt("B'", B2)}$.`,
      `$AA'$ și $BB'$ sunt perpendiculare pe $Ox$, deci paralele între ele: $ABB'A'$ este trapez cu bazele $AA' = 2 \\cdot ${Math.abs(y1)} = ${2 * Math.abs(y1)}$ și $BB' = 2 \\cdot ${Math.abs(y2)} = ${2 * Math.abs(y2)}$. Înălțimea este distanța dintre dreptele $AA'$ și $BB'$: $|${x1 + d} - ${par(x1)}| = ${Math.abs(d)}$.`,
      `$\\mathcal{A} = \\frac{(${2 * Math.abs(y1)} + ${2 * Math.abs(y2)}) \\cdot ${Math.abs(d)}}{2} = ${area}$.`,
    ),
    verify: () => {
      const v = [A, B, B2, A2], sh = Math.abs(v.reduce((s, p, i) => s + p[0] * v[(i + 1) % 4][1] - v[(i + 1) % 4][0] * p[1], 0)) / 2
      return ok(close(sh, area), A2[1] === -A[1], B2[1] === -B[1], A2[0] === A[0])
    },
    noFig: true,
  }
}

/** p. 45, ex. 9 b), 10 b), 11: distances along an axis and across */
export function distancesAxes(rng: Rng): Made {
  const y0 = int(rng, -6, 6), m1 = int(rng, -6, 5), n1 = m1 + nonZero(rng, 1, 6)
  const M: P = [m1, y0], N: P = [n1, y0]
  const x0 = int(rng, -6, 6), p2 = int(rng, -6, 5), q2 = p2 + nonZero(rng, 1, 6) * pick(rng, [-1, 1])
  const Pp: P = [x0, p2], Q: P = [x0, q2]
  let R: P = coord(rng, 7)
  if (R[0] === x0) R = [x0 + 3, R[1]]
  if (R[1] === p2) R = [R[0], p2 - 4]
  const mn = Math.abs(n1 - m1), pq = Math.abs(q2 - p2)
  return {
    text: `Se consideră punctele $${pt('M', M)}$, $${pt('N', N)}$, $${pt('P', Pp)}$, $${pt('Q', Q)}$ și $${pt('R', R)}$. Calculați distanțele $MN$, $PQ$ și $PR$.`,
    solution: lines(
      DIST,
      `$M$ și $N$ au aceeași ordonată ($${y0}$), deci $MN \\parallel Ox$ și $MN = |x_N - x_M| = |${n1} - ${par(m1)}| = ${mn}$.`,
      `$P$ și $Q$ au aceeași abscisă ($${x0}$), deci $PQ \\parallel Oy$ și $PQ = |y_Q - y_P| = |${q2} - ${par(p2)}| = ${pq}$.`,
      `$${dist('P', Pp, 'R', R)}$.`,
    ),
    verify: () => ok(close(fd(M, N), mn), close(fd(Pp, Q), pq), close(radV(d2(Pp, R)), fd(Pp, R))),
    noFig: true,
  }
}

/** p. 45, ex. 12: is MN + NP = MP for three points */
export function relationMN(rng: Rng): Made {
  const v = pick(rng, [[1, 1], [1, 2], [2, 1], [3, 4], [4, 3], [1, 3], [2, 3], [3, 2]] as P[]).map((c) => c * pick(rng, [-1, 1])) as P
  const M = coord(rng, 5), a = int(rng, 1, 2), b = a + int(rng, 1, 2)
  const at = (k: number): P => [M[0] + k * v[0], M[1] + k * v[1]]
  let N = at(a), Pp = at(b), truth = rng() < 0.5
  if (!truth) {
    N = [N[0] + pick(rng, [-1, 1]), N[1]]
    if (cross(M, N, Pp) === 0) N = [N[0] - 2 * (N[0] - at(a)[0]), N[1]]
    if (cross(M, N, Pp) === 0 || Math.abs(fd(M, N) + fd(N, Pp) - fd(M, Pp)) < 0.01) { truth = true; N = at(a) }
  }
  const sum = sumRad([d2(M, N), d2(N, Pp)])
  const same = sum.tex === radT(d2(M, Pp))
  return {
    text: `Calculați distanțele $MN$, $NP$ și $MP$ și apoi verificați dacă are loc relația $MN + NP = MP$, pentru punctele $${pt('M', M)}$, $${pt('N', N)}$ și $${pt('P', Pp)}$.`,
    solution: lines(
      DIST,
      `$${dist('M', M, 'N', N)}$; $${dist('N', N, 'P', Pp)}$; $${dist('M', M, 'P', Pp)}$.`,
      same
        ? `$MN + NP = ${radT(d2(M, N))} + ${radT(d2(N, Pp))} = ${sum.tex} = MP$, deci relația are loc. Punctele $M$, $N$, $P$ sunt coliniare, cu $N$ între $M$ și $P$.`
        : `$MN + NP = ${radT(d2(M, N))} + ${radT(d2(N, Pp))} = ${sum.tex} \\approx ${nm(sum.val)}$, iar $MP = ${radT(d2(M, Pp))} \\approx ${nm(fd(M, Pp))}$. Cum $MN + NP \\ne MP$, relația nu are loc (punctele nu sunt coliniare: în orice triunghi $MN + NP > MP$).`,
    ),
    verify: () => ok(same === close(fd(M, N) + fd(N, Pp), fd(M, Pp)), same === (cross(M, N, Pp) === 0), close(sum.val, fd(M, N) + fd(N, Pp))),
    noFig: true,
  }
}

/** p. 45, ex. 18: three points with the same abscissa (or ordinate) are collinear */
export function collinearAxis(rng: Rng): Made {
  const k = int(rng, -6, 6), vals = shuffle(rng, range(-6, 7)).slice(0, 3), horiz = rng() < 0.5
  const pts: P[] = vals.map((v) => (horiz ? [v, k] : [k, v]) as P)
  const names = ['A', 'B', 'C']
  const order = [0, 1, 2].sort((i, j) => vals[i] - vals[j]), mid = order[1]
  return {
    text: `Arătați că punctele ${names.map((n, i) => `$${pt(n, pts[i])}$`).join(', ').replace(/, (?=[^,]*$)/, ' și ')} sunt coliniare și precizați care dintre ele se află între celelalte două.`,
    solution: lines(
      horiz
        ? `Cele trei puncte au aceeași ordonată, $${k}$, deci se află pe dreapta de ecuație $y = ${k}$, paralelă cu axa $Ox$. Prin urmare sunt coliniare.`
        : `Cele trei puncte au aceeași abscisă, $${k}$, deci se află pe dreapta de ecuație $x = ${k}$, paralelă cu axa $Oy$. Prin urmare sunt coliniare.`,
      `${horiz ? 'Abscisele' : 'Ordonatele'} sunt $${vals.join('$, $')}$; cea mijlocie este $${vals[mid]}$, deci punctul $${names[mid]}$ este între celelalte două.`,
    ),
    verify: () => ok(cross(pts[0], pts[1], pts[2]) === 0, close(fd(pts[order[0]], pts[order[1]]) + fd(pts[order[1]], pts[order[2]]), fd(pts[order[0]], pts[order[2]])), new Set(vals).size === 3),
    noFig: true,
  }
}

/** p. 44, ex. 7 b), c): a triangle with a side on an axis, the length of another side and the area */
export function axisSideTriangle(rng: Rng): Made {
  const a = int(rng, -4, 4), c = a + nonZero(rng, 2, 6) * pick(rng, [-1, 1]), b = nonZero(rng, 1, 6), e = int(rng, -7, 7)
  const onOy = rng() < 0.5
  const A: P = onOy ? [0, a] : [a, 0], C: P = onOy ? [0, c] : [c, 0], B: P = onOy ? [b, e] : [e, b]
  const ac = Math.abs(a - c), h = Math.abs(b)
  return {
    text: `Fie punctele $${pt('A', A)}$, $${pt('B', B)}$ și $${pt('C', C)}$. a) Calculați lungimea segmentului $AB$. b) Calculați aria triunghiului $ABC$.`,
    solution: lines(
      DIST,
      `a) $${dist('A', A, 'B', B)}$.`,
      `b) $A$ și $C$ au ${onOy ? 'abscisa' : 'ordonata'} $0$, deci se află pe axa $${onOy ? 'Oy' : 'Ox'}$ și $AC = |${onOy ? c : c} - ${par(a)}| = ${ac}$. Înălțimea din $B$ este distanța de la $B$ la axa $${onOy ? 'Oy' : 'Ox'}$, adică $|${b}| = ${h}$.`,
      `$\\mathcal{A}_{ABC} = \\frac{AC \\cdot h}{2} = \\frac{${ac} \\cdot ${h}}{2} = ${half(ac * h)}$.`,
    ),
    verify: () => ok(close(Math.abs(cross(A, B, C)) / 2, ac * h / 2), close(radV(d2(A, B)), fd(A, B))),
    noFig: true,
  }
}

/** p. 43–44 and the tests: the midpoint of one or two segments */
export function midpointOf(rng: Rng): Made {
  const A = coord(rng, 9), B = coord(rng, 9), C = coord(rng, 9), D = coord(rng, 9)
  const two = rng() < 0.6
  return {
    text: two
      ? `Determinați coordonatele mijlocului segmentului $AB$, unde $${pt('A', A)}$ și $${pt('B', B)}$, și ale mijlocului segmentului $CD$, unde $${pt('C', C)}$ și $${pt('D', D)}$.`
      : `Se consideră punctele $${pt('A', A)}$ și $${pt('B', B)}$. Determinați coordonatele mijlocului segmentului $AB$.`,
    solution: lines(MID, midLine('M', 'A', A, 'B', B), `Deci $${midPt('M', A, B)}$.`, ...(two ? [midLine('N', 'C', C, 'D', D), `Deci $${midPt('N', C, D)}$.`] : [])),
    verify: () => {
      const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2] as P
      return ok(close(fd(A, m), fd(m, B)), cross(A, m, B) === 0 || (A[0] === B[0] && A[1] === B[1]), q(A[0] + B[0], 2)[0] / q(A[0] + B[0], 2)[1] === m[0])
    },
    noFig: true,
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 45, ex. 16 and 17: the sets from their product, then other products */
export function setsFromProduct(rng: Rng): Made {
  const A = sortedPool(rng, -3, 6, int(rng, 2, 3)), B = sortedPool(rng, -3, 6, int(rng, 1, 3))
  const nb = B.length === 1 ? 'C' : 'B'
  const opts: [string, number[], number[]][] = [[`${nb} \\times A`, B, A], ['A \\times A', A, A], [`${nb} \\times ${nb}`, B, B]]
  const asked = shuffle(rng, opts).slice(0, 2)
  return {
    text: `Se știe că $A \\times ${nb} = ${prodTex(A, B)}$. a) Determinați mulțimile $A$ și $${nb}$. b) Calculați produsele carteziene ${asked.map((x) => `$${x[0]}$`).join(' și ')}.`,
    solution: lines(
      `Prima componentă a perechilor ne dă elementele lui $A$, a doua, elementele lui $${nb}$: a) $A = ${setTex(A)}$ și $${nb} = ${setTex(B)}$. Verificare: $${A.length} \\cdot ${B.length} = ${A.length * B.length}$ perechi.`,
      ...asked.map((x) => `b) $${x[0]} = ${prodTex(x[1], x[2])}$.`),
    ),
    verify: () => {
      const given = prodList(A, B), firsts = [...new Set(given.map((s) => +s.split(',')[0]))].sort((a, b) => a - b), seconds = [...new Set(given.map((s) => +s.split(',')[1]))].sort((a, b) => a - b)
      return ok(firsts.join() === A.join(), seconds.join() === B.join(), given.length === A.length * B.length, asked.every((x) => new Set(prodList(x[1], x[2])).size === x[1].length * x[2].length))
    },
    noFig: true,
  }
}

/** p. 46, ex. 21: unknown numbers so that points lie on an axis */
export function onAxis(rng: Rng): Made {
  const ox = rng() < 0.5
  const k = () => int(rng, -9, 9), bn = nonZero(rng, 1, 9) * pick(rng, [-1, 1]), bp = nonZero(rng, 1, 9) * pick(rng, [-1, 1]), e = int(rng, 2, 5)
  const r = pick(rng, [2, 3, 5, 7]), cq = int(rng, 1, 4), d = int(rng, 1, 4)
  const point = (n: string, free: string, fixed: string) => (ox ? `${n}(${fixed}; ${free})` : `${n}(${free}; ${fixed})`)
  const freeQ = ox ? `q - \\sqrt{${r}}` : `${r * cq} - q\\sqrt{${r}}`
  const pts = [
    point('M', 'm', `${k()}`), point('N', lin(1, 'n', bn), `${k()}`), point('P', lin(e, 'p', bp), ox ? lin(1, 'p', d) : `${k()}`), point('Q', freeQ, ox ? `\\sqrt{${r}}` : `${k()}`),
  ]
  const pv = q(-bp, e)
  const eq = ox ? 'ordonata' : 'abscisa'
  return {
    text: `Determinați numerele reale $m$, $n$, $p$, $q$ astfel încât punctele $${pts.join('$, $')}$ să aparțină axei ${ox ? 'absciselor' : 'ordonatelor'}.`,
    solution: lines(
      `Un punct aparține axei $${ox ? 'Ox' : 'Oy'}$ dacă ${eq} lui este $0$.`,
      `$M$: $m = 0$. $N$: $${lin(1, 'n', bn)} = 0 \\Rightarrow n = ${-bn}$. $P$: $${lin(e, 'p', bp)} = 0 \\Rightarrow ${e}p = ${-bp} \\Rightarrow p = ${qTex(pv)}$.`,
      ox ? `$Q$: $q - \\sqrt{${r}} = 0 \\Rightarrow q = \\sqrt{${r}}$.` : `$Q$: $${r * cq} - q\\sqrt{${r}} = 0 \\Rightarrow q\\sqrt{${r}} = ${r * cq} \\Rightarrow q = \\frac{${r * cq}}{\\sqrt{${r}}} = ${cq}\\sqrt{${r}}$.`,
    ),
    verify: () => ok(close(-bn + bn, 0), close(e * qVal(pv) + bp, 0), ox ? close(Math.sqrt(r) - Math.sqrt(r), 0) : close(r * cq - cq * Math.sqrt(r) * Math.sqrt(r), 0)),
    noFig: true,
  }
}

type Cv = { tex: string; v: Q }
/** a coordinate of the value v, sometimes written as an absolute value */
function shown(rng: Rng, v: Q): Cv {
  const pos = v[0] > 0
  return pos && rng() < 0.35 ? { tex: `|${qTex(q(-v[0], v[1]))}|`, v } : { tex: qTex(v), v }
}
const FRAC_DEN = [1, 1, 1, 1, 2, 3, 4, 5, 8, 9, 12]
function bisectorForm(rng: Rng, sigma: 1 | -1): Made {
  const names = shuffle(rng, ['C', 'D', 'E', 'F', 'G']).slice(0, 5)
  const kinds = shuffle(rng, ['on', 'on', 'opp', 'rand', 'rand'] as const)
  const val = (): Q => q(pick(rng, [-1, 1]) * int(rng, 1, 11), pick(rng, FRAC_DEN))
  const items = names.map((n, i) => {
    const w = val()
    let xv = w, yv: Q = q(sigma * w[0], w[1])
    if (kinds[i] === 'opp') yv = q(-sigma * w[0], w[1])
    if (kinds[i] === 'rand') { yv = val(); if (qEq(yv, q(sigma * w[0], w[1]))) yv = q(yv[0] + 1, yv[1]) }
    const X = shown(rng, xv), Y = shown(rng, yv)
    return { n, X, Y, on: qEq(xv, q(sigma * yv[0], yv[1])) }
  })
  const p = int(rng, 3, 12) * pick(rng, [-1, 1]), k = pick(rng, [2, 3]), b0 = nonZero(rng, 2, 6) * pick(rng, [-1, 1]), s = int(rng, 2, 4), r = pick(rng, [2, 3, 5]), m = nonZero(rng, 4, 14) * pick(rng, [-1, 1]), t = nonZero(rng, 1, 6) * pick(rng, [-1, 1])
  const A: [string, string] = [`${p}`, 'a'], B: [string, string] = [`${k}b`, `${sigma * k * b0}`], C: [string, string] = [cRoot(s, r), 'c'], D: [string, string] = [`${m}`, lin(1, 'd', t)]
  const sol = { a: sigma * p, b: b0, c: sigma * s, d: sigma * m - t }
  const name = sigma === 1 ? 'prima' : 'a doua', dn = sigma === 1 ? 'I și III' : 'II și IV', rel = sigma === 1 ? 'coordonate egale' : 'coordonate opuse'
  const evalLine = (x: (typeof items)[number]) => {
    const xs = qTex(x.X.v), ys = qTex(x.Y.v), pre = x.X.tex !== xs || x.Y.tex !== ys ? `${x.n}(${x.X.tex}; ${x.Y.tex}) = ` : ''
    return `$${pre}${x.n}(${xs}; ${ys})$: ${sigma === 1 ? (x.on ? 'coordonatele sunt egale, deci' : 'coordonatele nu sunt egale, deci') : x.on ? 'coordonatele sunt opuse, deci' : 'coordonatele nu sunt opuse, deci'} ${x.on ? '' : 'nu '}se află pe ${name} bisectoare.`
  }
  return {
    text: `Bisectoarea cadranelor ${dn} se numește ${name} bisectoare și oricare punct al său are ${rel}. a) Care dintre următoarele puncte se găsesc pe ${name} bisectoare: ${items.map((x) => `$${x.n}(${x.X.tex}; ${x.Y.tex})$`).join(', ')}? b) Determinați numerele reale $a$, $b$, $c$, $d$ astfel încât punctele $A(${A[0]}; ${A[1]})$, $B(${B[0]}; ${B[1]})$, $C(${C[0]}; ${C[1]})$ și $D(${D[0]}; ${D[1]})$ să fie pe ${name} bisectoare.`,
    solution: lines(
      `a) Un punct $(x; y)$ este pe ${name} bisectoare dacă $${sigma === 1 ? 'x = y' : 'x = -y'}$.`,
      ...items.map(evalLine),
      `b) $A$: $a = ${sigma === 1 ? p : `-${par(p)}`} = ${sol.a}$. $B$: $${k}b = ${sigma === 1 ? B[1] : `-${par(sigma * k * b0)}`} \\Rightarrow b = ${b0}$. $C$: $c = ${sigma === 1 ? '' : '-'}${cRoot(s, r)} = ${cRoot(sol.c, r)}$. $D$: $${lin(1, 'd', t)} = ${sigma === 1 ? m : `-${par(m)}`} \\Rightarrow d = ${sol.d}$.`,
    ),
    verify: () => ok(
      items.every((x) => x.on === (qVal(x.X.v) === sigma * qVal(x.Y.v))),
      sol.a === sigma * p, k * sol.b === sigma * sigma * (sigma * k * b0) * sigma && sigma * k * b0 === sigma * k * sol.b,
      close(sol.c * 1, sigma * s), sol.d + t === sigma * m,
    ),
    noFig: true,
  }
}
/** p. 46, ex. 22: points on the first bisector */
export function firstBisector(rng: Rng): Made { return bisectorForm(rng, 1) }
/** p. 46, ex. 23: points on the second bisector */
export function secondBisector(rng: Rng): Made { return bisectorForm(rng, -1) }

/** p. 46, ex. 25: which points lie on a circle given by its centre and radius */
export function onCircle(rng: Rng): Made {
  const r = pick(rng, [5, 10, 13]), S: P = coord(rng, 4)
  const lattice: P[] = []
  for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (a * a + b * b === r * r) lattice.push([a, b])
  const names = ['M', 'N', 'P', 'Q', 'R', 'T'], on = shuffle(rng, lattice).slice(0, 3)
  const pts: P[] = [...on.map((o) => [S[0] + o[0], S[1] + o[1]] as P)]
  for (let tries = 0; pts.length < 6 && tries < 200; tries++) {
    const c: P = [S[0] + int(rng, -r, r), S[1] + int(rng, -r, r)]
    if (d2(S, c) !== r * r && !pts.some((p) => p[0] === c[0] && p[1] === c[1])) pts.push(c)
  }
  while (pts.length < 6) pts.push([S[0] + r + 1 + pts.length, S[1]])
  const all = shuffle(rng, pts.map((p, i) => ({ p, own: i < 3 })))
  return {
    text: `Stabiliți care dintre punctele ${all.map((x, i) => `$${pt(names[i], x.p)}$`).join(', ').replace(/, (?=[^,]*$)/, ' și ')} se află pe cercul $\\mathcal{C}$ de centru $${pt('S', S)}$ și rază $r = ${r}$.`,
    solution: lines(
      `Un punct $X$ se află pe cercul de centru $S$ și rază $r$ dacă $SX = r$. Calculăm distanța de la $S$ la fiecare punct.`,
      ...all.map((x, i) => {
        const s = d2(S, x.p), eq = s === r * r
        return `$${dist('S', S, names[i], x.p).replace(/^S[A-Z]/, `S${names[i]}`)}$ ${eq ? `$= ${r} = r$, deci $${names[i]} \\in \\mathcal{C}(S; r)$.` : `$\\ne ${r}$, deci $${names[i]} \\notin \\mathcal{C}(S; r)$.`}`
      }),
    ),
    verify: () => all.every((x) => x.own === close(fd(S, x.p), r)) && all.filter((x) => x.own).length === 3,
    noFig: true,
  }
}

/** p. 45, ex. 20: a triangle shown isosceles, then its perimeter and area */
export function isoscelesShow(rng: Rng): Made {
  const h = int(rng, 1, 4), t = int(rng, 1, 5), s0 = coord(rng, 4), up = pick(rng, [-1, 1]), swap = rng() < 0.5
  const raw: P[] = [[s0[0], s0[1]], [s0[0] + 2 * h, s0[1]], [s0[0] + h, s0[1] + up * t]]
  const pts = (swap ? raw.map(([x, y]) => [y, x] as P) : raw)
  const order = shuffle(rng, [0, 1, 2]), V = order.map((i) => pts[i]), nmz = ['A', 'B', 'C']
  const apex = order.indexOf(2), bases = [0, 1, 2].filter((i) => i !== apex)
  const leg = d2(V[apex], V[bases[0]]), base = 2 * h
  const per = sumRad([leg, leg, base * base])
  return {
    text: `Fie punctele $${V.map((p, i) => pt(nmz[i], p)).join('$, $')}$. Arătați că triunghiul $ABC$ este isoscel și calculați perimetrul și aria lui.`,
    solution: lines(
      DIST,
      ...[[0, 1], [1, 2], [0, 2]].map(([i, j]) => `$${dist(nmz[i], V[i], nmz[j], V[j])}$.`),
      `$${nmz[apex]}${nmz[bases[0]]} = ${nmz[apex]}${nmz[bases[1]]} = ${radT(leg)}$, deci triunghiul este isoscel, cu baza $${nmz[bases[0]]}${nmz[bases[1]]} = ${base}$.`,
      `$\\mathcal{P} = 2 \\cdot ${radT(leg)} + ${base} = ${per.tex}$. Baza este paralelă cu o axă, iar înălțimea din $${nmz[apex]}$ este $${t}$: $\\mathcal{A} = \\frac{${base} \\cdot ${t}}{2} = ${h * t}$.`,
    ),
    verify: () => ok(close(fd(V[apex], V[bases[0]]), fd(V[apex], V[bases[1]])), close(per.val, fd(V[0], V[1]) + fd(V[1], V[2]) + fd(V[0], V[2])), close(Math.abs(cross(V[0], V[1], V[2])) / 2, h * t)),
    noFig: true,
  }
}

/** pp. 48–49, T1.3, T2.3, T4.3: the perimeter of a triangle given by its vertices */
export function trianglePerimeter(rng: Rng): Made {
  const A = coord(rng, 8), v = pick(rng, [[3, 4], [4, 3], [6, 8], [5, 12], [8, 6]] as P[]).map((c) => c * pick(rng, [-1, 1])) as P
  let C: P = [A[0] + int(rng, -6, 6), A[1] + int(rng, -6, 6)]
  const B: P = [A[0] + v[0], A[1] + v[1]]
  if (cross(A, B, C) === 0) C = [C[0] + 1, C[1]]
  const pts = shuffle(rng, [A, B, C]), names = ['A', 'B', 'C'], p = perimeter(names, pts)
  return {
    text: `Se consideră punctele $${pts.map((x, i) => pt(names[i], x)).join('$, $')}$. Determinați perimetrul triunghiului $ABC$.`,
    solution: lines(DIST, ...p.steps, `$${p.tex}$.`),
    verify: () => ok(close(p.sum.val, p.truth), cross(pts[0], pts[1], pts[2]) !== 0),
    noFig: true,
  }
}

/** p. 47, ex. 31 and 39; p. 48, T1.4, T2.2: the other end of a segment from its midpoint */
export function midpointOther(rng: Rng): Made {
  const [n1, n2, n3] = pick(rng, [['A', 'B', 'M'], ['M', 'P', 'N'], ['M', 'N', 'P']] as [string, string, string][])
  const mFirst = rng() < 0.7
  const E = coord(rng, 9), X = coord(rng, 9), K: P = [(E[0] + X[0]) / 2, (E[1] + X[1]) / 2]
  const doubled: P = [2 * X[0] - E[0], 2 * X[1] - E[1]]
  const [mid, end, other] = [n3, n1, n2]
  void mFirst
  const Kp: P = [(E[0] + doubled[0]) / 2, (E[1] + doubled[1]) / 2]
  void K
  return {
    text: `Fie punctele $${pt(end, E)}$ și $${pt(mid, X)}$. Determinați coordonatele punctului $${other}(x; y)$, știind că $${mid}$ este mijlocul segmentului $${end}${other}$.`,
    solution: lines(
      `$${mid}$ este mijlocul lui $${end}${other}$, deci $${sub(mid, 'x')} = \\frac{${sub(end, 'x')} + ${sub(other, 'x')}}{2}$ și $${sub(mid, 'y')} = \\frac{${sub(end, 'y')} + ${sub(other, 'y')}}{2}$.`,
      `$${X[0]} = \\frac{${E[0]} + x}{2} \\Rightarrow ${E[0]} + x = ${2 * X[0]} \\Rightarrow x = ${doubled[0]}$; $${X[1]} = \\frac{${E[1]} + y}{2} \\Rightarrow ${E[1]} + y = ${2 * X[1]} \\Rightarrow y = ${doubled[1]}$.`,
      `Deci $${pt(other, doubled)}$.`,
    ),
    verify: () => ok(Kp[0] === X[0], Kp[1] === X[1]),
    noFig: true,
  }
}

/** pp. 48–49, T3.3, T4.5, T6.1: the symmetric of a point with respect to another point */
export function symmetricAboutPoint(rng: Rng): Made {
  const A = coord(rng, 9), M = coord(rng, 7)
  const B: P = [2 * M[0] - A[0], 2 * M[1] - A[1]]
  const mode = pick(rng, [0, 1] as const)
  return {
    text: mode === 0
      ? `Fie punctele $${pt('A', A)}$ și $${pt('M', M)}$, iar punctul $B(a; b)$ este simetricul punctului $A$ față de punctul $M$. Determinați coordonatele punctului $B$.`
      : `Se consideră punctele $${pt('A', A)}$ și $${pt('M', M)}$. Determinați coordonatele punctului $B(a; b)$, simetric cu $A$ în raport cu punctul $M$.`,
    solution: lines(
      `$B$ este simetricul lui $A$ față de $M$ dacă $M$ este mijlocul segmentului $AB$: $x_M = \\frac{x_A + a}{2}$ și $y_M = \\frac{y_A + b}{2}$.`,
      `$${M[0]} = \\frac{${A[0]} + a}{2} \\Rightarrow ${A[0]} + a = ${2 * M[0]} \\Rightarrow a = ${B[0]}$; $${M[1]} = \\frac{${A[1]} + b}{2} \\Rightarrow ${A[1]} + b = ${2 * M[1]} \\Rightarrow b = ${B[1]}$.`,
      `Deci $${pt('B', B)}$.`,
    ),
    verify: () => ok((A[0] + B[0]) / 2 === M[0], (A[1] + B[1]) / 2 === M[1], close(fd(M, A), fd(M, B))),
    noFig: true,
  }
}

type Unk = { A: P; B: P; slot: number; c0: number; f: number; t: number; v: string }
/** a length AB = d with one unknown coordinate: the answers c0 ± t */
function unknownOneBuild(rng: Rng, whole: boolean): Made {
  const [f, t] = whole ? pick(rng, [[3, 4], [4, 3], [5, 12], [12, 5], [6, 8], [8, 6], [8, 15], [9, 12]] as [number, number][]) : [int(rng, 1, 8), int(rng, 1, 8)]
  const slot = int(rng, 0, 3), v = pick(rng, ['x', 'a', 'm']), axis = slot % 2, unkPt = slot < 2 ? 0 : 1
  const c0 = int(rng, -6, 6), o1 = int(rng, -6, 6), o2 = o1 + f * pick(rng, [-1, 1])
  const coordStr = (pi: number, ax: number) => (pi === unkPt && ax === axis ? v : `${pi === unkPt ? 0 : 0}`)
  void coordStr
  const val = (pi: number, ax: number): number | null => (ax === axis ? (pi === unkPt ? null : c0) : pi === 0 ? o1 : o2)
  const str = (pi: number, ax: number) => { const x = val(pi, ax); return x === null ? v : `${x}` }
  const D = f * f + t * t, pName = ['A', 'B']
  const ptStr = (pi: number) => `${pName[pi]}(${str(pi, 0)}; ${str(pi, 1)})`
  const exprFixed = (ax: number) => { const a = val(0, ax), b = val(1, ax); return [a === null ? v : `${a}`, b === null ? v : `${b}`] }
  const [xa, xb] = exprFixed(0), [ya, yb] = exprFixed(1)
  const w = (s: string) => (s.startsWith('-') ? `(${s})` : s)
  const roots = [c0 - t, c0 + t]
  const unkExpr = diffTex(v, c0)
  void ({} as Unk)
  const mk = (r: number): P[] => [0, 1].map((pi) => [val(pi, 0) ?? r, val(pi, 1) ?? r] as P)
  const lenTxt = radT(D)
  return {
    text: `Fie punctele $${ptStr(0)}$ și $${ptStr(1)}$. Determinați $${v} \\in \\mathbb{R}$ astfel încât $AB = ${lenTxt}$.`,
    solution: lines(
      DIST,
      `$AB = \\sqrt{(${xb} - ${w(xa)})^2 + (${yb} - ${w(ya)})^2}$. Din $AB = ${lenTxt}$, ridicând la pătrat: $(${xb} - ${w(xa)})^2 + (${yb} - ${w(ya)})^2 = ${D}$.`,
      `Termenul fără $${v}$ este $${f}^2 = ${f * f}$, deci $${unkExpr}^2 = ${D} - ${f * f} = ${t * t} \\Rightarrow |${v} - ${par(c0)}| = ${t} \\Rightarrow ${v} - ${par(c0)} = ${-t}$ sau $${v} - ${par(c0)} = ${t}$.`,
      `Deci $${v} \\in ${setTex(roots)}$.`,
    ),
    verify: () => ok(roots.every((r) => { const [A, B] = mk(r); return close(fd(A, B), radV(D)) && close(d2(A, B), D) }), roots[0] !== roots[1], !whole || Number.isInteger(Math.sqrt(D))),
    noFig: true,
  }
}
/** p. 48, T1.5, T3.2; p. 51, I.2: a length with a whole-number value, one unknown coordinate */
export function unknownOneWhole(rng: Rng): Made { return unknownOneBuild(rng, true) }

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 46, ex. 26 and 27: a length with a radical value, one unknown coordinate */
export function unknownOneRadical(rng: Rng): Made { return unknownOneBuild(rng, false) }

/** p. 46, ex. 28: OA = OB with B on an axis */
export function equidistantOrigin(rng: Rng): Made {
  const A: P = [nonZero(rng, 1, 9) * pick(rng, [-1, 1]), nonZero(rng, 1, 9) * pick(rng, [-1, 1])], onOy = rng() < 0.6
  const s = A[0] ** 2 + A[1] ** 2, name = pick(rng, ['x', 'a', 'm'])
  return {
    text: `Fie punctele $${pt('A', A)}$ și $B(${onOy ? `0; ${name}` : `${name}; 0`})$. Determinați $${name} \\in \\mathbb{R}$, știind că $OA = OB$, unde $O$ este originea sistemului de axe.`,
    solution: lines(
      DIST,
      `$${dist('O', [0, 0], 'A', A)}$.`,
      `$OB = \\sqrt{(${onOy ? `0 - 0` : `${name} - 0`})^2 + (${onOy ? `${name} - 0` : '0 - 0'})^2} = \\sqrt{${name}^2} = |${name}|$.`,
      `$OA = OB \\Rightarrow |${name}| = ${radT(s)} \\Rightarrow ${name} \\in \\{-${radT(s)}; ${radT(s)}\\}$.`,
    ),
    verify: () => [-radV(s), radV(s)].every((r) => close(fd([0, 0], A), fd([0, 0], onOy ? [0, r] : [r, 0]))),
    noFig: true,
  }
}

/** p. 46, ex. 29: a right triangle with the legs parallel to the axes */
export function rightTriangleAxes(rng: Rng): Made {
  const Pp = coord(rng, 5), a = nonZero(rng, 1, 5) * pick(rng, [-1, 1]), b = nonZero(rng, 1, 5) * pick(rng, [-1, 1])
  const raw: P[] = [[Pp[0], Pp[1] + a], [Pp[0] + b, Pp[1]], Pp]
  const names = ['M', 'N', 'P'], order = shuffle(rng, [0, 1, 2]), V = order.map((i) => raw[i]), nmz = order.map((i) => names[i])
  const sorted = [0, 1, 2].map((i) => ({ n: nmz[i], p: V[i] })).sort((x, y) => x.n.localeCompare(y.n))
  const get = (n: string) => sorted.find((x) => x.n === n)!.p
  const M = get('M'), N = get('N'), PP = get('P')
  const mp = d2(M, PP), np = d2(N, PP), mn = d2(M, N)
  return {
    text: `Fie punctele $${pt('M', M)}$, $${pt('N', N)}$ și $${pt('P', PP)}$. Arătați că triunghiul $MNP$ este dreptunghic și calculați aria lui.`,
    solution: lines(
      DIST,
      `$${dist('M', M, 'N', N)}$; $${dist('N', N, 'P', PP)}$; $${dist('M', M, 'P', PP)}$.`,
      `Pătratele laturilor sunt ${mn}, ${np} și ${mp}; cele mai mici două dau $${[mp, np, mn].sort((x, y) => x - y).slice(0, 2).join(' + ')} = ${[mp, np, mn].sort((x, y) => x - y)[2]}$, pătratul celei mai mari.`,
      `Deci, după reciproca teoremei lui Pitagora, triunghiul este dreptunghic. Catetele sunt $${Math.abs(a)}$ și $${Math.abs(b)}$ (paralele cu axele), iar aria este $\\frac{${Math.abs(a)} \\cdot ${Math.abs(b)}}{2} = ${half(Math.abs(a * b))}$.`,
    ),
    verify: () => {
      const L2 = [mp, np, mn].sort((x, y) => x - y)
      return ok(L2[0] + L2[1] === L2[2], close(Math.abs(cross(M, N, PP)) / 2, Math.abs(a * b) / 2))
    },
    noFig: true,
  }
}

/** p. 47, ex. 30 and 34: a parallelogram from four points */
export function parallelogramShow(rng: Rng): Made {
  const M = coord(rng, 4), u: P = [nonZero(rng, 1, 5) * pick(rng, [-1, 1]), int(rng, -4, 4)]
  let v: P = [int(rng, -4, 4), nonZero(rng, 1, 5) * pick(rng, [-1, 1])]
  if (u[0] * v[1] - u[1] * v[0] === 0) v = [-u[1] || 3, u[0]]
  const N: P = [M[0] + u[0], M[1] + u[1]], Pp: P = [N[0] + v[0], N[1] + v[1]], Qp: P = [M[0] + v[0], M[1] + v[1]]
  const diag = rng() < 0.5, [n1, n2, n3, n4] = pick(rng, [['M', 'N', 'P', 'Q'], ['A', 'B', 'C', 'D']])
  const pts = [M, N, Pp, Qp], nms = [n1, n2, n3, n4]
  const sd = (i: number) => dist(nms[i], pts[i], nms[(i + 1) % 4], pts[(i + 1) % 4])
  return {
    text: `Fie punctele $${pts.map((p, i) => pt(nms[i], p)).join('$, $')}$. Arătați că $${nms.join('')}$ este paralelogram.`,
    solution: diag
      ? lines(
        `Un patrulater este paralelogram dacă diagonalele lui au același mijloc. Diagonalele sunt $${n1}${n3}$ și $${n2}${n4}$.`,
        midLine('O_1', n1, pts[0], n3, pts[2]),
        midLine('O_2', n2, pts[1], n4, pts[3]),
        `Mijloacele coincid: $${midPt('O', pts[0], pts[2])}$, deci $${nms.join('')}$ este paralelogram.`,
      )
      : lines(
        `Un patrulater este paralelogram dacă laturile opuse sunt egale. ${DIST}`,
        `$${sd(0)}$; $${sd(2)}$ — deci $${n1}${n2} = ${n3}${n4}$.`,
        `$${sd(1)}$; $${sd(3)}$ — deci $${n2}${n3} = ${n4}${n1}$.`,
        `Laturile opuse sunt egale două câte două, deci $${nms.join('')}$ este paralelogram.`,
      ),
    verify: () => ok(close(fd(pts[0], pts[1]), fd(pts[3], pts[2])), close(fd(pts[1], pts[2]), fd(pts[0], pts[3])), cross(M, N, Pp) !== 0, (pts[0][0] + pts[2][0]) === (pts[1][0] + pts[3][0]) && (pts[0][1] + pts[2][1]) === (pts[1][1] + pts[3][1])),
    noFig: true,
  }
}

/** p. 47, ex. 36: a rhombus from four points */
export function rhombusShow(rng: Rng): Made {
  const n = pick(rng, [5, 10, 13, 25, 50, 65]), vecs: P[] = []
  for (let a = -9; a <= 9; a++) for (let b = -9; b <= 9; b++) if (a * a + b * b === n) vecs.push([a, b])
  const u = pick(rng, vecs)
  const vs = vecs.filter((w) => w[0] * u[1] - w[1] * u[0] !== 0), v = pick(rng, vs)
  const M = coord(rng, 4), N: P = [M[0] + u[0], M[1] + u[1]], Pp: P = [N[0] + v[0], N[1] + v[1]], Qp: P = [M[0] + v[0], M[1] + v[1]]
  const pts = [M, N, Pp, Qp], nms = ['M', 'N', 'P', 'Q']
  const sd = (i: number) => dist(nms[i], pts[i], nms[(i + 1) % 4], pts[(i + 1) % 4])
  const per = 4 * radV(n)
  return {
    text: `Arătați că punctele $${pts.map((p, i) => pt(nms[i], p)).join('$, $')}$ sunt vârfurile unui romb și calculați perimetrul acestuia.`,
    solution: lines(
      `Un patrulater cu toate laturile egale este romb. ${DIST}`,
      ...[0, 1, 2, 3].map((i) => `$${sd(i)}$.`),
      `Toate cele patru laturi au lungimea $${radT(n)}$, deci $MNPQ$ este romb. Perimetrul este $4 \\cdot ${radT(n)} = ${radT(16 * n)}$.`,
    ),
    verify: () => ok([0, 1, 2, 3].every((i) => close(fd(pts[i], pts[(i + 1) % 4]), radV(n))), close(per, radV(16 * n)), cross(M, N, Qp) !== 0),
    noFig: true,
  }
}

/** p. 47, ex. 32: a triangle with two vertices on Ox and one on Oy: perimeter and area */
export function axesTriangle(rng: Rng): Made {
  const a = nonZero(rng, 1, 7), b = -nonZero(rng, 1, 7) * Math.sign(a), c = nonZero(rng, 2, 8) * pick(rng, [-1, 1])
  const A: P = [a, 0], B: P = [b, 0], C: P = [0, c], pts = [A, B, C], names = ['A', 'B', 'C']
  const p = perimeter(names, pts), base = Math.abs(a - b), h = Math.abs(c)
  return {
    text: `Fie punctele $${pt('A', A)}$, $${pt('B', B)}$ și $${pt('C', C)}$. Aflați aria și perimetrul triunghiului $ABC$.`,
    solution: lines(
      `$A$ și $B$ sunt pe axa $Ox$: $AB = |${b} - ${par(a)}| = ${base}$, iar înălțimea din $C$ este distanța de la $C$ la $Ox$, $|${c}| = ${h}$. $\\mathcal{A} = \\frac{${base} \\cdot ${h}}{2} = ${half(base * h)}$.`,
      DIST,
      ...p.steps,
      `$${p.tex}$.`,
    ),
    verify: () => ok(close(Math.abs(cross(A, B, C)) / 2, base * h / 2), close(p.sum.val, p.truth)),
    noFig: true,
  }
}

/** p. 47, ex. 33: the perimeter of a right trapezoid given by its vertices */
export function polygonPerimeter(rng: Rng): Made {
  const M = coord(rng, 4), a = int(rng, 2, 6), h = int(rng, 2, 6), qq = int(rng, -3, a - 1)
  const pts: P[] = [M, [M[0] + a, M[1]], [M[0] + a, M[1] + h], [M[0] + qq, M[1] + h]], names = ['M', 'N', 'P', 'Q']
  const p = perimeter(names, pts), name = qq === 0 ? 'dreptunghic' : 'trapez'
  void name
  return {
    text: `Fie punctele $${pts.map((x, i) => pt(names[i], x)).join('$, $')}$. Aflați perimetrul patrulaterului $MNPQ$.`,
    solution: lines(
      DIST,
      ...p.steps,
      `$${p.tex}$.`,
    ),
    verify: () => ok(close(p.sum.val, p.truth), pts[0][1] === pts[1][1], pts[2][1] === pts[3][1], pts[1][0] === pts[2][0]),
    noFig: true,
  }
}

/** p. 47, ex. 35 and 37; p. 50, T7.4: the sides of a triangle, isosceles or not, the perimeter and the area */
export function triangleSidesArea(rng: Rng): Made {
  const V = boxTriangle(rng), names = shuffle(rng, ['M', 'N', 'P']).length ? ['M', 'N', 'P'] : ['M', 'N', 'P']
  const p = perimeter(names, V), ar = area2(names, V)
  const ds = [d2(V[0], V[1]), d2(V[1], V[2]), d2(V[0], V[2])], sn = ['MN', 'NP', 'MP']
  const pair = [[0, 1], [0, 2], [1, 2]].find(([i, j]) => ds[i] === ds[j])
  return {
    text: `Fie punctele $${V.map((x, i) => pt(names[i], x)).join('$, $')}$, vârfurile triunghiului $MNP$. a) Verificați dacă triunghiul este isoscel. b) Calculați perimetrul triunghiului. c) Calculați aria triunghiului.`,
    solution: lines(
      DIST,
      ...p.steps,
      pair ? `a) $${sn[pair[0]]} = ${sn[pair[1]]} = ${radT(ds[pair[0]])}$, deci triunghiul este isoscel.` : `a) Laturile $${sn.map((s, i) => `${s} = ${radT(ds[i])}`).join('$, $')}$ sunt diferite două câte două, deci triunghiul nu este isoscel.`,
      `b) $${p.tex}$.`,
      `c) ${ar.steps}`,
    ),
    verify: () => ok(close(p.sum.val, p.truth), close(Math.abs(cross(V[0], V[1], V[2])), ar.twice), (pair !== undefined) === ds.some((x, i) => ds.some((y, j) => i < j && x === y))),
    noFig: true,
  }
}

/** p. 47, ex. 38: is P the midpoint of MN, by distances */
export function isMidpoint(rng: Rng): Made {
  const M = coord(rng, 6), a = nonZero(rng, 1, 4) * pick(rng, [-1, 1]), b = nonZero(rng, 1, 4) * pick(rng, [-1, 1])
  const N: P = [M[0] + 4 * a, M[1] + 4 * b]
  const kind = pick(rng, ['mid', 'quarter', 'off'] as const)
  const midP: P = [M[0] + 2 * a, M[1] + 2 * b]
  const Pp: P = kind === 'mid' ? midP : kind === 'quarter' ? [M[0] + a, M[1] + b] : [midP[0] + pick(rng, [-1, 1]) * Math.abs(b) * 0 + 1, midP[1] + 1]
  const mp = d2(M, Pp), np = d2(N, Pp), mn = d2(M, N)
  const eq = mp === np, onSeg = sumRad([mp, np]).tex === radT(mn)
  const truth = eq && onSeg
  return {
    text: `Reprezentați într-un sistem de axe ortogonale punctele $${pt('M', M)}$ și $${pt('N', N)}$. Calculând distanțele $MN$, $MP$, $NP$, stabiliți dacă punctul $${pt('P', Pp)}$ este mijlocul segmentului $MN$.`,
    solution: lines(
      `$P$ este mijlocul lui $MN$ dacă $P \\in [MN]$ (adică $MP + PN = MN$) și $MP = PN$. ${DIST}`,
      `$${dist('M', M, 'N', N)}$; $${dist('M', M, 'P', Pp)}$; $${dist('N', N, 'P', Pp)}$.`,
      `$MP + NP = ${radT(mp)} + ${radT(np)} = ${sumRad([mp, np]).tex}$ ${onSeg ? `$= MN$, deci $P \\in [MN]$` : `$\\ne ${radT(mn)} = MN$, deci $P \\notin [MN]$`}. ${eq ? `$MP = NP = ${radT(mp)}$.` : `$MP = ${radT(mp)} \\ne ${radT(np)} = NP$.`}`,
      truth ? '$P$ este pe segment și la distanțe egale de capete, deci $P$ este mijlocul segmentului $MN$.' : `Condițiile nu sunt îndeplinite amândouă, deci $P$ nu este mijlocul segmentului $MN$.`,
    ),
    verify: () => ok(truth === (kind === 'mid'), truth === (Pp[0] === (M[0] + N[0]) / 2 && Pp[1] === (M[1] + N[1]) / 2), eq === close(fd(M, Pp), fd(N, Pp)), onSeg === close(fd(M, Pp) + fd(N, Pp), fd(M, N))),
    noFig: true,
  }
}

/** p. 47, ex. 40: the other end of a segment, with a radical and fractions in the coordinates */
export function midpointRadical(rng: Rng): Made {
  const r = pick(rng, [2, 3, 5, 7]), s = pick(rng, [1, 1, 2]), a = int(rng, 1, 6), m = int(rng, -6, 3), u = 2 * int(rng, 0, 3) + 1, w = 2 * int(rng, 1, 6) + 1
  const c = 2 * m - a, root = s === 1 ? `\\sqrt{${r}}` : `${s}\\sqrt{${r}}`
  const xB = c === 0 ? `-${root}` : `${c} - ${root}`, yB = q(2 * w - u, 2)
  const sTex = `\\left(${a} + ${root}; ${qTex(q(u, 2))}\\right)`
  return {
    text: `Fie $A${sTex}$. Determinați coordonatele punctului $B$, știind că $M\\left(${m}; ${qTex(q(w, 2))}\\right)$ este mijlocul segmentului $AB$.`,
    solution: lines(
      `$B(x_B; y_B)$ și $M$ mijlocul lui $AB$, deci $x_M = \\frac{x_A + x_B}{2}$ și $y_M = \\frac{y_A + y_B}{2}$, adică $x_B = 2x_M - x_A$ și $y_B = 2y_M - y_A$.`,
      `$x_B = 2 \\cdot ${par(m)} - (${a} + ${root}) = ${2 * m} - ${a} - ${root} = ${xB}$.`,
      `$y_B = 2 \\cdot ${qTex(q(w, 2))} - ${qTex(q(u, 2))} = ${w} - ${qTex(q(u, 2))} = ${qTex(yB)}$.`,
      `Deci $B\\left(${xB}; ${qTex(yB)}\\right)$.`,
    ),
    verify: () => ok(close((a + s * Math.sqrt(r) + (c - s * Math.sqrt(r))) / 2, m), close(u / 2 + qVal(yB), w), c !== 0 || s > 0),
    noFig: true,
  }
}

/** p. 47, ex. 41; p. 49, T2.6, T5.5-type: unknowns in the coordinates of the end of a segment */
export function paramMidpointB(rng: Rng): Made {
  const [m, p] = pick(rng, [['m', 'p'], ['m', 'n']]), al = pick(rng, [1, -1, 2, -2]), ga = pick(rng, [1, 2, -2])
  const m0 = int(rng, -6, 9), p0 = int(rng, -6, 9), be = int(rng, -9, 9), de = int(rng, -9, 9)
  const X = al * m0 + be, Y = ga * p0 + de
  const xA = X + 2 * int(rng, -5, 5) + (Math.abs(X) % 2 === 0 ? 0 : 0), yA = Y + 2 * int(rng, -5, 5)
  const xM = (xA + X) / 2, yM = (yA + Y) / 2
  const dom = rng() < 0.5 ? '\\mathbb{R}' : '\\mathbb{Z}'
  return {
    text: `Fie punctele $${pt('A', [xA, yA])}$ și $${pt('M', [xM, yM])}$. Determinați coordonatele punctului $B(${lin(al, m, be)}; ${lin(ga, p, de)})$, $${m}, ${p} \\in ${dom}$, știind că $M$ este mijlocul segmentului $AB$.`,
    solution: lines(
      `$x_M = \\frac{x_A + x_B}{2}$ și $y_M = \\frac{y_A + y_B}{2}$.`,
      `$${xM} = \\frac{${xA} + (${lin(al, m, be)})}{2} \\Rightarrow ${lin(al, m, be)} = ${2 * xM} - ${par(xA)} = ${X} \\Rightarrow ${al === 1 ? m : `${al}${m}`} = ${X - be} \\Rightarrow ${m} = ${m0}$.`,
      `$${yM} = \\frac{${yA} + (${lin(ga, p, de)})}{2} \\Rightarrow ${lin(ga, p, de)} = ${2 * yM} - ${par(yA)} = ${Y} \\Rightarrow ${ga === 1 ? p : `${ga}${p}`} = ${Y - de} \\Rightarrow ${p} = ${p0}$.`,
      `Deci $${m} = ${m0}$, $${p} = ${p0}$ și $${pt('B', [X, Y])}$.`,
    ),
    verify: () => ok((xA + al * m0 + be) / 2 === xM, (yA + ga * p0 + de) / 2 === yM, al * m0 + be === X, ga * p0 + de === Y),
    noFig: true,
  }
}

/** p. 47, ex. 42: unknowns in the coordinates of the midpoint */
export function paramMidpointM(rng: Rng): Made {
  const al = pick(rng, [1, 2, -1, -2]), ga = pick(rng, [1, 2, -2]), m0 = int(rng, -5, 6), p0 = int(rng, -5, 6), be = int(rng, -9, 9), de = int(rng, -9, 9)
  const xM = al * m0 + be, yM = ga * p0 + de
  const A: P = coord(rng, 9), B: P = [2 * xM - A[0], 2 * yM - A[1]]
  return {
    text: `Fie punctele $${pt('A', A)}$ și $${pt('B', B)}$. Determinați coordonatele punctului $M(${lin(al, 'm', be)}; ${lin(ga, 'p', de)})$, cu $m, p \\in \\mathbb{Z}$, știind că $M$ este mijlocul segmentului $AB$.`,
    solution: lines(
      MID,
      `$x_M = \\frac{${A[0]} + ${par(B[0])}}{2} = ${xM}$ și $y_M = \\frac{${A[1]} + ${par(B[1])}}{2} = ${yM}$.`,
      `$${lin(al, 'm', be)} = ${xM} \\Rightarrow ${al === 1 ? 'm' : `${al}m`} = ${xM - be} \\Rightarrow m = ${m0}$; $${lin(ga, 'p', de)} = ${yM} \\Rightarrow ${ga === 1 ? 'p' : `${ga}p`} = ${yM - de} \\Rightarrow p = ${p0}$.`,
      `Deci $m = ${m0}$, $p = ${p0}$ și $${pt('M', [xM, yM])}$.`,
    ),
    verify: () => ok((A[0] + B[0]) / 2 === al * m0 + be, (A[1] + B[1]) / 2 === ga * p0 + de),
    noFig: true,
  }
}

/** p. 47, ex. 43: the medial triangle: DF = BC/2, DE ∥ AC, the trapezoid BCFD, the areas */
export function medialTriangle(rng: Rng): Made {
  const V = boxTriangle(rng, true), [A, B, C] = V
  const D: P = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], E: P = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2], F: P = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2]
  const abc = area2(['A', 'B', 'C'], [A, B, C]), def = area2(['D', 'E', 'F'], [D, E, F])
  const bc = d2(B, C), df = d2(D, F)
  return {
    text: `Se consideră punctele $${pt('A', A)}$, $${pt('B', B)}$, $${pt('C', C)}$, $${pt('D', D)}$, $${pt('E', E)}$, $${pt('F', F)}$, reprezentate într-un sistem de axe ortogonale. Justificați următoarele afirmații: a) $DF = \\frac{BC}{2}$; b) $DE \\parallel AC$; c) $BCFD$ este trapez; d) $\\mathcal{A}_{ABC} = 4 \\cdot \\mathcal{A}_{DEF}$.`,
    solution: lines(
      `${MID.replace('segmentului $AB$', 'unui segment')} Aflăm că $${midPt('D', A, B)}$, $${midPt('E', B, C)}$, $${midPt('F', A, C)}$ sunt chiar mijloacele laturilor $AB$, $BC$, $AC$, deci $DEF$ este triunghiul mijloacelor.`,
      `a) $${dist('D', D, 'F', F)}$ și $${dist('B', B, 'C', C)}$, deci $DF = \\frac{BC}{2}$ (linie mijlocie în triunghiul $ABC$).`,
      `b) $DE$ este linia mijlocie corespunzătoare laturii $AC$: $${dist('D', D, 'E', E)}$, $${dist('A', A, 'C', C)}$, deci $DE = \\frac{AC}{2}$ și $DE \\parallel AC$.`,
      `c) $DF \\parallel BC$ (linie mijlocie) și $DF = \\frac{BC}{2} \\ne BC$, deci $BCFD$ are exact două laturi paralele: este trapez.`,
      `d) ${abc.steps}`,
      def.steps,
      `Obținem $\\mathcal{A}_{ABC} = ${qTex(q(abc.twice, 2))} = 4 \\cdot ${qTex(q(def.twice, 2))} = 4 \\cdot \\mathcal{A}_{DEF}$.`,
    ),
    verify: () => ok(close(fd(D, F), fd(B, C) / 2), close(fd(D, E), fd(A, C) / 2), cross(D, E, [D[0] + (C[0] - A[0]), D[1] + (C[1] - A[1])]) === 0, bc === 4 * df, abc.twice === 4 * def.twice, cross(A, B, C) !== 0),
    noFig: true,
  }
}

/** p. 47, ex. 44: a right trapezoid from three of its sides and a vertex */
export function rightTrapezoid(rng: Rng): Made {
  const A = coord(rng, 5), a = int(rng, 3, 8), b = int(rng, 2, 8), c = int(rng, 2, 9)
  const cc = c === a ? c + 1 : c
  const B: P = [A[0] + a, A[1]], D1: P = [A[0], A[1] + b], D2: P = [A[0], A[1] - b]
  const C1: P = [A[0] + cc, D1[1]], C2: P = [A[0] + cc, D2[1]]
  const area = ((a + cc) * b) / 2
  return {
    text: `Trapezul dreptunghic $ABCD$ ($\\sphericalangle A = \\sphericalangle D = 90^\\circ$) are vârful $${pt('A', A)}$ și $x_B > x_A$. Reprezentați trapezul într-un sistem de axe ortogonale și scrieți coordonatele celorlalte vârfuri ale trapezului, știind că $AB \\parallel Ox$, $AB = ${a}$, $AD = ${b}$ și $CD = ${cc}$. Calculați apoi aria trapezului.`,
    solution: lines(
      `$AB \\parallel Ox$ și $x_B > x_A$, deci $B(${A[0]} + ${a}; ${A[1]}) = ${pt('B', B)}$.`,
      `$\\sphericalangle A = 90^\\circ$, deci $AD \\perp AB$, adică $AD \\parallel Oy$: $D$ are aceeași abscisă ca $A$, iar $AD = ${b}$ dă două poziții: $${pt('D', D1)}$ (deasupra) sau $${pt('D', D2)}$ (dedesubt).`,
      `$CD \\parallel AB$ și $C$ este de aceeași parte cu $B$ față de $AD$: $C$ are aceeași ordonată ca $D$ și abscisa $${A[0]} + ${cc} = ${A[0] + cc}$. Obținem $${pt('C', C1)}$ pentru $D$ deasupra, respectiv $${pt('C', C2)}$ pentru $D$ dedesubt.`,
      `Cele două trapeze sunt simetrice față de dreapta $AB$. $\\mathcal{A} = \\frac{(AB + CD) \\cdot AD}{2} = \\frac{(${a} + ${cc}) \\cdot ${b}}{2} = ${half((a + cc) * b)}$.`,
    ),
    verify: () => [[D1, C1], [D2, C2]].every(([D, C]) => ok(
      close(fd(A, B), a), close(fd(A, D), b), close(fd(C, D), cc), cross(A, B, D) !== 0,
      (B[0] - A[0]) * (D[0] - A[0]) + (B[1] - A[1]) * (D[1] - A[1]) === 0, (C[0] - D[0]) * (B[1] - A[1]) - (C[1] - D[1]) * (B[0] - A[0]) === 0,
      close(Math.abs([A, B, C, D].reduce((s, p, i, v) => s + p[0] * v[(i + 1) % 4][1] - v[(i + 1) % 4][0] * p[1], 0)) / 2, area),
    )),
    noFig: true,
  }
}

/** pp. 48–49, T4.4 and T5.5: two unknown coordinates depending on the same number, AB given */
export function unknownTwoCoords(rng: Rng): Made {
  const c1 = int(rng, -2, 2), c2 = int(rng, -2, 2), u = nonZero(rng, 1, 2) * pick(rng, [-1, 1]), v = nonZero(rng, 1, 2) * pick(rng, [-1, 1])
  const p1 = c1 + u, p2 = c2 + v
  const r = int(rng, -3, 3), t = int(rng, 1, 5), e1 = int(rng, -5, 5), e2 = int(rng, -5, 5)
  const f1 = e1 - u * r, f2 = e2 - v * r, D = (u * u + v * v) * t * t
  const A = (a: number): P => [c1 * a + e1, c2 * a + e2], B = (a: number): P => [p1 * a + f1, p2 * a + f2]
  const fac = (k: number) => (r === 0 ? `${k === 1 ? '' : k === -1 ? '-' : k}a` : `${k === 1 ? '' : k === -1 ? '-' : k}(a ${r > 0 ? '-' : '+'} ${Math.abs(r)})`)
  const xa = lin(c1, 'a', e1), ya = lin(c2, 'a', e2), xb = lin(p1, 'a', f1), yb = lin(p2, 'a', f2)
  return {
    text: `Fie punctele $A(${xa}; ${ya})$ și $B(${xb}; ${yb})$. Determinați valorile reale ale lui $a$ pentru care lungimea segmentului $AB$ este egală cu $${radT(D)}$.`,
    solution: lines(
      DIST,
      `$x_B - x_A = (${xb}) - (${xa}) = ${lin(u, 'a', f1 - e1)} = ${fac(u)}$ și $y_B - y_A = (${yb}) - (${ya}) = ${lin(v, 'a', f2 - e2)} = ${fac(v)}$.`,
      `$AB = \\sqrt{(${fac(u)})^2 + (${fac(v)})^2} = \\sqrt{${u * u + v * v} \\cdot ${diffTex('a', r)}^2}$. Din $AB = ${radT(D)}$ rezultă $${u * u + v * v} \\cdot ${diffTex('a', r)}^2 = ${D} \\Rightarrow ${diffTex('a', r)}^2 = ${t * t} \\Rightarrow |a - ${par(r)}| = ${t}$.`,
      `$a - ${par(r)} = ${-t}$ sau $a - ${par(r)} = ${t}$, deci $a \\in ${setTex([r - t, r + t])}$.`,
    ),
    verify: () => [r - t, r + t].every((a) => close(d2(A(a), B(a)), D)) && r - t !== r + t,
    noFig: true,
  }
}

/** p. 49, T5.3: the area of a triangle with a side on an axis and a vertex with a radical coordinate */
export function areaRadicalAxis(rng: Rng): Made {
  const a = int(rng, -9, 0), b = a - int(rng, 2, 7), r = pick(rng, [2, 3, 5, 6, 7]), s = pick(rng, [1, 1, 2, 3]), sg = pick(rng, [-1, 1]), c = int(rng, -9, 3)
  const cx = `${sg < 0 ? '-' : ''}${s === 1 ? '' : s}\\sqrt{${r}}`
  const base = Math.abs(a - b), coef = q(base * s, 2)
  return {
    text: `Se consideră punctele $A(0; ${a})$, $B(0; ${b})$ și $C(${cx}; ${c})$. Calculați aria triunghiului $ABC$.`,
    solution: lines(
      `$A$ și $B$ au abscisa $0$, deci se află pe axa $Oy$ și $AB = |${b} - ${par(a)}| = ${base}$.`,
      `Înălțimea din $C$ este distanța de la $C$ la axa $Oy$, adică $|x_C| = ${s === 1 ? '' : s}\\sqrt{${r}}$.`,
      `$\\mathcal{A}_{ABC} = \\frac{AB \\cdot |x_C|}{2} = \\frac{${base} \\cdot ${s === 1 ? '' : `${s}`}\\sqrt{${r}}}{2} = ${coef[1] === 1 ? (coef[0] === 1 ? '' : coef[0]) : qTex(coef)}\\sqrt{${r}}$.`,
    ),
    verify: () => close(Math.abs(cross([0, a], [0, b], [sg * s * Math.sqrt(r), c])) / 2, qVal(coef) * Math.sqrt(r)),
    noFig: true,
  }
}

/** p. 48, T3.5 and T3.6: the quadrilateral with a vertex on each half-axis: perimeter and area */
export function axesQuadrilateral(rng: Rng): Made {
  const p = int(rng, 3, 12), q2 = int(rng, 3, 9), r = int(rng, 3, 12), s = int(rng, 3, 9)
  const pts: P[] = [[0, p], [-q2, 0], [0, -r], [s, 0]], names = ['M', 'N', 'P', 'Q']
  const per = perimeter(names, pts)
  return {
    text: `Se consideră punctele $${pts.map((x, i) => pt(names[i], x)).join('$, $')}$. a) Calculați perimetrul patrulaterului $MNPQ$. b) Calculați aria patrulaterului $MNPQ$.`,
    solution: lines(
      DIST,
      ...per.steps,
      `a) $${per.tex}$.`,
      `b) Diagonala $MP$ este pe axa $Oy$, $MP = ${p} + ${r} = ${p + r}$, iar $NQ$ este pe axa $Ox$, $NQ = ${q2} + ${s} = ${q2 + s}$. Diagonalele sunt perpendiculare, deci $\\mathcal{A} = \\frac{MP \\cdot NQ}{2} = \\frac{${p + r} \\cdot ${q2 + s}}{2} = ${half((p + r) * (q2 + s))}$.`,
    ),
    verify: () => ok(close(per.sum.val, per.truth), close(Math.abs(pts.reduce((sum, x, i) => sum + x[0] * pts[(i + 1) % 4][1] - pts[(i + 1) % 4][0] * x[1], 0)) / 2, (p + r) * (q2 + s) / 2)),
    noFig: true,
  }
}

/** p. 50, T6.6 and T7.5: the length of a median */
export function medianLength(rng: Rng): Made {
  const fromO = rng() < 0.5
  const V: P = fromO ? [0, 0] : coord(rng, 6), B0 = coord(rng, 6), B: P = B0[0] === V[0] && B0[1] === V[1] ? [V[0] + 3, V[1] + 2] : B0, w: P = [int(rng, -4, 4), int(rng, -4, 4)], C: P = [B[0] + 2 * w[0], B[1] + 2 * w[1]]
  const Mid: P = [B[0] + w[0], B[1] + w[1]]
  const nv = fromO ? 'O' : 'A', n2 = fromO ? 'M' : 'B', n3 = fromO ? 'N' : 'C', tri = `${nv}${n2}${n3}`
  let Cc = C
  for (let k = 1; k < 30 && cross(V, B, Cc) === 0; k++) Cc = [C[0] + 2 * k, C[1] + 2 * (k % 3)]
  const Mm: P = [(B[0] + Cc[0]) / 2, (B[1] + Cc[1]) / 2]
  void Mid
  return {
    text: `Fie punctele $${pt(nv, V)}$, $${pt(n2, B)}$ și $${pt(n3, Cc)}$, vârfurile triunghiului $${tri}$. Determinați lungimea medianei duse din $${nv}$ pe $${n2}${n3}$.`,
    solution: lines(
      `Mediana duse din $${nv}$ unește $${nv}$ cu mijlocul $D$ al laturii $${n2}${n3}$. ${MID.replace('segmentului $AB$', `segmentului $${n2}${n3}$`)}`,
      midLine('D', n2, B, n3, Cc),
      `Deci $${pt('D', Mm)}$. ${DIST}`,
      `$${dist(nv, V, 'D', Mm)}$.`,
    ),
    verify: () => ok(close(fd(V, Mm), Math.hypot(Mm[0] - V[0], Mm[1] - V[1])), cross(V, B, Cc) !== 0, close(fd(B, Mm), fd(Mm, Cc)), Number.isInteger(Mm[0]) && Number.isInteger(Mm[1])),
    noFig: true,
  }
}

void gcd
void L

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-v-cartesian', label: 'Produsul cartezian; distanța dintre două puncte (Mate 2000+, partea a II-a)', topic: 'Algebră', joins: 'vii-cartesian',
    forms: {
      1: [productsFour, setsFromInequalities, productFromAbs, symmetricQuad, distancesAxes, relationMN, collinearAxis, axisSideTriangle, midpointOf],
      2: [setsFromProduct, onAxis, firstBisector, secondBisector, onCircle, isoscelesShow, trianglePerimeter, midpointOther, symmetricAboutPoint, unknownOneWhole],
      3: [unknownOneRadical, equidistantOrigin, rightTriangleAxes, parallelogramShow, rhombusShow, axesTriangle, polygonPerimeter, triangleSidesArea, isMidpoint, midpointRadical, paramMidpointB, paramMidpointM, medialTriangle, rightTrapezoid, unknownTwoCoords, areaRadicalAxis, axesQuadrilateral, medianLength],
    },
  },
]
