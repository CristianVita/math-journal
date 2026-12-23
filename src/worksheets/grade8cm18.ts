// Grade VIII, Clubul matematicienilor, part I: III.6 Dreaptă paralelă cu un plan (pp. 124–127) and III.7 Plane
// paralele (pp. 128–131). Most of the book's problems are proofs; they are kept with data, so that something is computed
// or decided. Every `verify` rebuilds the figure in coordinates.
import type { Made } from './generators'
import type { Kind8 } from './alg8'
import { BOX, box } from '../models/data/shapes'
import { solidSketch, spaceSketch } from './figures'
import { frac, gcd, int, pick, rightTriangle, root, rootParts, shuffle, surd, type Rng } from './tex'

const lines = (...l: string[]) => l.filter(Boolean).join('\n\n')
const show = (tex: string) => `$$${tex}$$`
const ABC = 'abcdefghij'
const items = (l: string[]) => l.map((t, i) => `${ABC[i]}) ${t}`).join('\n\n')
const close = (a: number, b: number) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a), Math.abs(b))
/** A decimal as written in math mode. */
const dec = (x: number) => String(Math.round(x * 100) / 100).replace('.', '{,}')
const clean = (x: number) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-9
/** √n / q */
const rootOver = (n: number, q: number) => {
  const [k, m] = rootParts(n)
  return surd(k, q, m)
}

// ---------- coordinates, for the checks ----------
type P = [number, number, number]
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const along = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const mid = (a: P, b: P) => along(a, b, 0.5)
const centroid = (a: P, b: P, c: P): P => [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3]
const dot = (a: P, b: P) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: P, b: P): P => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const len = (a: P) => Math.sqrt(dot(a, a))
const dist = (a: P, b: P) => len(sub(a, b))
const normal = (a: P, b: P, c: P) => cross(sub(b, a), sub(c, a))
const flat = (v: P, scale: number) => len(v) < 1e-8 * Math.max(1, scale)
const parallel = (u: P, v: P) => flat(cross(u, v), len(u) * len(v))
type Tri = [P, P, P]
const toPlane = (p: P, t: Tri) => Math.abs(dot(sub(p, t[0]), normal(...t))) / len(normal(...t))
/** The position of the line pq with respect to a plane. */
type Pos = 'in' | 'par' | 'sec'
const position = (p: P, q: P, t: Tri): Pos => {
  const [a, b] = [toPlane(p, t), toPlane(q, t)]
  if (a < 1e-8 && b < 1e-8) return 'in'
  return Math.abs(dot(sub(q, p), normal(...t))) < 1e-8 * len(normal(...t)) * dist(p, q) ? 'par' : 'sec'
}
const linePar = (p: P, q: P, t: Tri) => position(p, q, t) === 'par'
const planePar = (s: Tri, t: Tri) => parallel(normal(...s), normal(...t)) && toPlane(s[0], t) > 1e-8
const perimeter = (...p: P[]) => p.reduce((s, q, i) => s + dist(q, p[(i + 1) % p.length]), 0)
const area = (a: P, b: P, c: P) => len(normal(a, b, c)) / 2
/** The third vertex of a triangle in the plane z = 0, on BC = a along the x axis, with AB = c, AC = b. */
const apex = (a: number, b: number, c: number): P => {
  const x = (a * a + c * c - b * b) / (2 * a)
  return [x, Math.sqrt(c * c - x * x), 0]
}
/** Three sides of a triangle, not too flat. */
const sides = (rng: Rng, lo: number, hi: number, step = 1): [number, number, number] => {
  for (;;) {
    const [a, b, c] = [int(rng, lo, hi) * step, int(rng, lo, hi) * step, int(rng, lo, hi) * step]
    if (a + b > c + step && a + c > b + step && b + c > a + step) return [a, b, c]
  }
}
/** A regular triangular prism: A, B, C, A', B', C'. */
const prism3 = (a: number, h: number) => {
  const A: P = [0, 0, 0], B: P = [a, 0, 0], C: P = [a / 2, (a * Math.sqrt(3)) / 2, 0]
  const up = (p: P): P => [p[0], p[1], h]
  return { A, B, C, A1: up(A), B1: up(B), C1: up(C) }
}

// ---------- the box ABCDA'B'C'D' ----------
const NAMES = ['A', 'B', 'C', 'D', "A'", "B'", "C'", "D'"]
const boxPts = (x: number, y: number, z: number): P[] =>
  [[0, 0, 0], [x, 0, 0], [x, y, 0], [0, y, 0], [0, 0, z], [x, 0, z], [x, y, z], [0, y, z]]
const pt = (p: P[], name: string) => p[NAMES.indexOf(name)]
const names = (s: string) => s.match(/[A-D]'?/g)!
const lineIn = (p: P[], l: string): [P, P] => names(l).map((n) => pt(p, n)) as [P, P]
const planeIn = (p: P[], s: string) => names(s).slice(0, 3).map((n) => pt(p, n)) as Tri
const FACES = ['ABC', "A'B'C'", "ABB'", "DCC'", "ADD'", "BCC'"]
const inFace = (n: string, face: string) => {
  const p = boxPts(2, 3, 5)
  return toPlane(pt(p, n), planeIn(p, face)) < 1e-8
}
const SEGMENTS = NAMES.flatMap((a, i) => NAMES.slice(i + 1).map((b) => a + b))
const word: Record<Pos, string> = { in: 'inclusă în plan', sec: 'secantă planului', par: 'paralelă cu planul' }
/** Why a line of a box is in, parallel to or secant to a face. */
const why = (l: string, face: string) => {
  const on = names(l).filter((n) => inFace(n, face))
  if (on.length === 2) return `inclusă, pentru că ambele capete sunt în $(${face})$`
  if (on.length === 1) return `secantă: are cu planul doar punctul $${on[0]}$`
  return 'paralelă, pentru că ambele capete sunt în fața opusă, iar fețele opuse sunt plane paralele'
}
const posOf = (l: string, face: string): Pos => (['par', 'sec', 'in'] as const)[names(l).filter((n) => inFace(n, face)).length]
/** Six lines and faces, with each of the three positions at least once. */
function positions(rng: Rng, faceFor: () => string): [string, string][] {
  for (;;) {
    const out = shuffle(rng, SEGMENTS).slice(0, 6).map((l): [string, string] => [l, faceFor()])
    if (new Set(out.map(([l, f]) => posOf(l, f))).size === 3) return out
  }
}

// ================= III.6 — line parallel to a plane =================

/** p. 124, ex. 1 (with its figure): the positions of lines of a regular quadrilateral prism with respect to a base */
export function cmLinePosPrism(rng: Rng): Made {
  const face = pick(rng, ['ABC', "A'B'C'"])
  const list = positions(rng, () => face)
  return {
    text: lines(`Fie prisma patrulateră regulată $ABCDA'B'C'D'$. Precizați și justificați poziția față de planul $(${face})$ a fiecăreia dintre dreptele:`, items(list.map(([l]) => `$${l}$`))),
    solution: items(list.map(([l, f]) => `$${l}$ este ${why(l, f)}.`)),
    fig: solidSketch(box(3, 3, 4), BOX, 150),
    verify: () => list.every(([l, f]) => position(...lineIn(boxPts(3, 3, 4), l), planeIn(boxPts(3, 3, 4), f)) === posOf(l, f)),
  }
}

/** p. 124, ex. 2: a line of a cube with respect to a face */
export function cmLinePosCube(rng: Rng): Made {
  const list = positions(rng, () => pick(rng, FACES))
  return {
    text: lines("Fie cubul $ABCDA'B'C'D'$. Stabiliți poziția:", items(list.map(([l, f]) => `dreptei $${l}$ față de planul $(${f})$`))),
    solution: items(list.map(([l, f]) => `$${l}$ este ${why(l, f)}.`)),
    noFig: true,
    verify: () => list.every(([l, f]) => position(...lineIn(boxPts(1, 1, 1), l), planeIn(boxPts(1, 1, 1), f)) === posOf(l, f)),
  }
}

/** p. 124, ex. 4: the midline of a triangle with a side in the plane */
export function cmMidlinePlane(rng: Rng): Made {
  const [ab, ac, bc] = sides(rng, 5, 40)
  return {
    text: `Punctele $A$ și $B$ sunt în planul $\\alpha$, iar $C$ este exterior planului. Fie $M$ și $N$ mijloacele segmentelor $AC$, respectiv $BC$, cu $AB = ${ab}$ cm, $AC = ${ac}$ cm și $BC = ${bc}$ cm. Arătați că $MN \\parallel \\alpha$ și calculați perimetrul triunghiului $MNC$.`,
    solution: lines(
      '$MN$ este linie mijlocie în triunghiul $ABC$, deci $MN \\parallel AB$. Cum $AB \\subset \\alpha$ și $MN \\not\\subset \\alpha$, rezultă $MN \\parallel \\alpha$.',
      show(`P_{MNC} = \\frac{AB + AC + BC}{2} = ${frac(ab + ac + bc, 2)}\\text{ cm}`),
    ),
    noFig: true,
    verify: () => {
      const B: P = [0, 0, 0]
      const x = apex(ab, ac, bc) // turned about AB, out of the plane
      const C: P = [x[0], 0, x[1]]
      const A2: P = [ab, 0, 0]
      const [M, N] = [mid(A2, C), mid(B, C)]
      return close(dist(B, C), bc) && linePar(M, N, [B, A2, [0, 1, 0]]) && close(perimeter(M, N, C), (ab + ac + bc) / 2)
    },
  }
}

/** p. 125, ex. 5: lines of a quadrilateral pyramid and their positions */
export function cmLinePosPyramid(rng: Rng): Made {
  const all: [string, string, Pos, string][] = [
    ['AB', 'ADC', 'in', '$A$ și $B$ sunt în planul bazei'],
    ['BC', 'VAD', 'par', '$BC \\parallel AD$ și $AD \\subset (VAD)$'],
    ['CD', 'VAB', 'par', '$CD \\parallel AB$ și $AB \\subset (VAB)$'],
    ['VB', 'ABC', 'sec', 'are cu planul doar punctul $B$'],
    ['VA', 'VBC', 'sec', 'are cu planul doar punctul $V$'],
    ['MN', 'ABC', 'par', '$MN$ este linie mijlocie în $\\triangle VBD$, deci $MN \\parallel BD$'],
    ['AN', 'VBC', 'sec', '$AD \\parallel (VBC)$, iar $N \\notin AD$ este mai aproape de $(VBC)$ decât $A$, deci dreapta $AN$ înțeapă planul'],
    ['MN', 'VBD', 'in', '$M \\in VB$ și $N \\in VD$'],
    ['BD', 'VAC', 'sec', 'are cu planul doar centrul $O$ al bazei'],
    ['AM', 'VAB', 'in', '$M \\in VB$, deci ambele puncte sunt în $(VAB)$'],
    ['AC', 'VBD', 'sec', 'are cu planul doar centrul $O$ al bazei'],
  ]
  const list = shuffle(rng, all).slice(0, 6)
  return {
    text: lines('Fie piramida patrulateră regulată $VABCD$, de vârf $V$, și $M$, $N$ mijloacele muchiilor $VB$, respectiv $VD$. Precizați:', items(list.map(([l, f]) => `poziția dreptei $${l}$ față de planul $(${f})$`))),
    solution: items(list.map(([l, , pos, reason]) => `$${l}$ este ${word[pos]}: ${reason}.`)),
    noFig: true,
    verify: () => {
      const V: P = [1, 1, 3], A: P = [0, 0, 0], B: P = [2, 0, 0], C: P = [2, 2, 0], D: P = [0, 2, 0]
      const p: Record<string, P> = { V, A, B, C, D, M: mid(V, B), N: mid(V, D) }
      const get = (s: string) => [...s].map((n) => p[n])
      return list.every(([l, f, pos]) => position(get(l)[0], get(l)[1], get(f) as Tri) === pos)
    },
  }
}

/** p. 125, ex. 6: midpoints in a regular triangular prism */
export function cmPrismMidpoints(rng: Rng): Made {
  const a = 2 * int(rng, 2, 20), h = int(rng, 3, 30)
  return {
    text: `În prisma triunghiulară regulată $ABCA'B'C'$, cu $AB = ${a}$ cm și $AA' = ${h}$ cm, punctele $M$, $N$, $P$ sunt mijloacele segmentelor $BC$, $AC$, respectiv $B'C'$. Arătați că $MN \\parallel (ABB')$, $MP \\parallel (ABB')$ și $MN \\parallel (A'B'C')$, apoi calculați $MN$ și $MP$.`,
    solution: lines(
      `$MN$ este linie mijlocie în $\\triangle ABC$: $MN \\parallel AB$ și $MN = \\frac{AB}{2} = ${a / 2}$ cm. Cum $AB \\subset (ABB')$, rezultă $MN \\parallel (ABB')$.`,
      `$MP$ unește mijloacele laturilor opuse ale dreptunghiului $BCC'B'$, deci $MP \\parallel BB'$ și $MP = BB' = ${h}$ cm, de unde $MP \\parallel (ABB')$.`,
      "$MN \\parallel AB \\parallel A'B'$ și $A'B' \\subset (A'B'C')$, deci $MN \\parallel (A'B'C')$.",
    ),
    noFig: true,
    verify: () => {
      const s = prism3(a, h)
      const [M, N, Q] = [mid(s.B, s.C), mid(s.A, s.C), mid(s.B1, s.C1)]
      const side: Tri = [s.A, s.B, s.B1]
      return linePar(M, N, side) && linePar(M, Q, side) && linePar(M, N, [s.A1, s.B1, s.C1]) && close(dist(M, N), a / 2) && close(dist(M, Q), h)
    },
  }
}

/** p. 125, ex. 7: the midpoints of four edges of a tetrahedron */
export function cmSkewMidpoints(rng: Rng): Made {
  const ad = int(rng, 4, 40), bc = int(rng, 4, 40)
  return {
    text: `Punctele $A$, $B$, $C$, $D$ sunt necoplanare, iar $M$, $N$, $P$, $R$ sunt mijloacele segmentelor $BD$, $DC$, $CA$, respectiv $AB$. Știind că $AD = ${ad}$ cm și $BC = ${bc}$ cm, arătați că $PR \\parallel (BCD)$, $NP \\parallel (BDA)$, $MR \\parallel (ADC)$ și calculați perimetrul patrulaterului $MNPR$.`,
    solution: lines(
      'Din liniile mijlocii: $PR \\parallel BC$ (în $\\triangle ABC$), $NP \\parallel AD$ (în $\\triangle ADC$), $MR \\parallel AD$ (în $\\triangle ABD$). Fiecare dreaptă este paralelă cu o dreaptă din planul cerut, deci este paralelă cu planul.',
      `$PR = MN = \\frac{BC}{2}$ și $NP = MR = \\frac{AD}{2}$, deci $MNPR$ este paralelogram cu $P_{MNPR} = AD + BC = ${ad + bc}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const B: P = [0, 0, 0], C: P = [bc, 0, 0], A: P = [3, 4, 0], D: P = [3, 4, ad]
      const [M, N, Q, R] = [mid(B, D), mid(D, C), mid(C, A), mid(A, B)]
      return linePar(Q, R, [B, C, D]) && linePar(N, Q, [B, D, A]) && linePar(M, R, [A, D, C]) && close(perimeter(M, N, Q, R), ad + bc)
    },
  }
}

/** p. 125, ex. 8: the feet of the altitudes of an isosceles triangle whose base lies in the plane */
export function cmIsoAltitudes(rng: Rng): Made {
  for (;;) {
    const b = int(rng, 4, 50), a = int(rng, 3, 60)
    const ed = (a * (2 * b * b - a * a)) / (2 * b * b)
    const cd = (a * a) / (2 * b)
    if (a * a >= 2 * b * b || a === b || !clean(ed) || !clean(cd)) continue
    return {
      text: `Triunghiul isoscel $ABC$, cu $AB = AC = ${b}$ cm și $BC = ${a}$ cm, are baza $BC$ în planul $\\alpha$, iar $A$ este exterior planului. Fie $BD$ și $CE$ înălțimi, cu $D \\in AC$ și $E \\in AB$. Arătați că $ED \\parallel \\alpha$ și calculați $ED$.`,
      solution: lines(
        'Triunghiurile dreptunghice $BCE$ și $CBD$ sunt congruente (I.U.), deci $BE = CD$, adică $AE = AD$. Din reciproca teoremei lui Thales, $ED \\parallel BC$, iar $BC \\subset \\alpha$, deci $ED \\parallel \\alpha$.',
        `Cu teorema lui Pitagora în $\\triangle BDA$ și $\\triangle BDC$: $AB^2 - AD^2 = BC^2 - CD^2$, cu $AD = ${b} - CD$, de unde $CD = \\frac{BC^2}{2 \\cdot AC} = ${dec(cd)}$ cm.`,
        show(`\\frac{ED}{BC} = \\frac{AD}{AC} \\Rightarrow ED = \\frac{${a} \\cdot ${dec(b - cd)}}{${b}} = ${dec(ed)}\\text{ cm}`),
      ),
      noFig: true,
      verify: () => {
        const h = Math.sqrt(b * b - (a * a) / 4)
        const B: P = [-a / 2, 0, 0], C: P = [a / 2, 0, 0], A: P = [0, h * 0.6, h * 0.8]
        const foot = (p: P, q: P, r: P) => along(q, r, dot(sub(p, q), sub(r, q)) / dot(sub(r, q), sub(r, q)))
        const [D, E] = [foot(B, A, C), foot(C, A, B)]
        return linePar(E, D, [B, C, [0, 1, 0]]) && close(dist(E, D), Math.round(ed * 100) / 100) && close(dist(C, D), Math.round(cd * 100) / 100)
      },
    }
  }
}

/** p. 125, ex. 11: two diameters of the base of a cone */
export function cmConeDiameters(rng: Rng): Made {
  let [x, y, d] = rightTriangle(rng, 100)
  if (d % 2) [x, y, d] = [2 * x, 2 * y, 2 * d]
  return {
    text: `Fie $AB$ și $CD$ două diametre ale bazei unui con circular drept cu vârful $V$. Raza bazei este de ${d / 2} cm și $AD = ${x}$ cm. Arătați că $BD \\parallel (VAC)$ și calculați $AC$.`,
    solution: lines(
      'Diagonalele $AB$ și $CD$ ale patrulaterului $ACBD$ sunt egale și au același mijloc, deci $ACBD$ este dreptunghi. Atunci $BD \\parallel AC$, iar $AC \\subset (VAC)$, deci $BD \\parallel (VAC)$.',
      `În dreptunghi, $AC = BD$, iar în $\\triangle ADB$ (dreptunghic în $D$): $AC = BD = \\sqrt{${d}^2 - ${x}^2} = ${y}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const R = d / 2, t = 2 * Math.asin(x / d)
      const on = (u: number): P => [R * Math.cos(u), R * Math.sin(u), 0]
      // AD = x: D is x away from A, and C is opposite D
      const A = on(0), B = on(Math.PI), D = on(t), C = on(t + Math.PI)
      return close(dist(A, D), x) && linePar(B, D, [[0, 0, R], A, C]) && close(dist(A, C), y)
    },
  }
}

/** p. 125, ex. 12 */
export function cmThalesPlane(rng: Rng): Made {
  const yes = rng() < 0.65
  const n = int(rng, 3, 6), m = int(rng, 1, n - 1)
  const u = int(rng, 1, 5), v = int(rng, 1, 5)
  const ab = n * u, ac = n * v, ae = m * u
  const af = yes ? m * v : m * v + pick(rng, m * v + 1 < ac ? [1] : [-1])
  const cf = ac - af
  const same = ae * ac === af * ab
  const bc = n * int(rng, 1, 6)
  const fits = bc + ab > ac && bc + ac > ab && ab + ac > bc
  if (af <= 0 || cf <= 0 || !fits) return cmThalesPlane(rng)
  return {
    text: `Triunghiul $ABC$ are latura $BC$ inclusă în planul $\\alpha$ și $A \\notin \\alpha$. Pe laturile $AB$ și $AC$ se iau punctele $E$, respectiv $F$. Știind că $AB = ${ab}$ cm, $AC = ${ac}$ cm, $BC = ${bc}$ cm, $AE = ${ae}$ cm și $CF = ${cf}$ cm, stabiliți dacă $EF \\parallel \\alpha$; în caz afirmativ, calculați $EF$.`,
    solution: lines(
      `$AF = AC - CF = ${af}$ cm, iar $\\frac{AE}{AB} = ${frac(ae, ab)}$ și $\\frac{AF}{AC} = ${frac(af, ac)}$.`,
      same
        ? `Rapoartele sunt egale, deci $EF \\parallel BC$ (reciproca teoremei lui Thales) și, cum $BC \\subset \\alpha$, $EF \\parallel \\alpha$. Din asemănare, $EF = BC \\cdot ${frac(ae, ab)} = ${frac(bc * ae, ab)}$ cm.`
        : 'Rapoartele sunt diferite, deci $EF$ nu este paralelă cu $BC$. Dreapta $EF$, din planul $(ABC)$, intersectează dreapta $BC$, deci $EF$ este secantă planului $\\alpha$ (nu este paralelă cu el).',
    ),
    noFig: true,
    verify: () => {
      const B: P = [0, 0, 0], C: P = [bc, 0, 0], x = apex(bc, ac, ab), A: P = [x[0], x[1] * 0.6, x[1] * 0.8]
      const E = along(A, B, ae / ab), F = along(A, C, af / ac)
      const par = linePar(E, F, [B, C, [0, 1, 0]])
      return par === same && (!same || close(dist(E, F), (bc * ae) / ab))
    },
  }
}

/** p. 125, ex. 13: a rectangle and a triangle MAB in different planes */
export function cmThalesRectangle(rng: Rng): Made {
  const n = int(rng, 3, 7), m = int(rng, 1, n - 1), u = int(rng, 2, 8), v = int(rng, 2, 8)
  if (u === v) return cmThalesRectangle(rng)
  const me = m * u, ea = (n - m) * u, mf = m * v, mb = n * v, ab = n * int(rng, 2, 9)
  return {
    text: `Dreptunghiul $ABCD$ și triunghiul $MAB$ sunt în plane diferite. Pe segmentele $MA$ și $MB$ se iau punctele $E$, respectiv $F$, astfel încât $ME = ${me}$ cm, $EA = ${ea}$ cm, $MF = ${mf}$ cm și $MB = ${mb}$ cm. Arătați că $EF \\parallel (MDC)$ și calculați $EF$, știind că $CD = ${ab}$ cm.`,
    solution: lines(
      `$\\frac{ME}{MA} = \\frac{${me}}{${me + ea}} = ${frac(m, n)}$ și $\\frac{MF}{MB} = \\frac{${mf}}{${mb}} = ${frac(m, n)}$, deci $EF \\parallel AB$ (reciproca teoremei lui Thales).`,
      `Cum $AB \\parallel CD$, avem $EF \\parallel CD$, iar $CD \\subset (MDC)$, deci $EF \\parallel (MDC)$. Din $\\triangle MEF \\sim \\triangle MAB$: $EF = ${frac(m, n)} \\cdot ${ab} = ${(ab * m) / n}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const A: P = [0, 0, 0], B: P = [ab, 0, 0], C: P = [ab, 5, 0], D: P = [0, 5, 0], M: P = [2, 1, 9]
      const E = along(M, A, me / (me + ea)), F = along(M, B, mf / mb)
      return linePar(E, F, [M, D, C]) && close(dist(E, F), (ab * m) / n)
    },
  }
}

/** p. 125, ex. 14: lines and planes of a cube given by its diagonals */
export function cmCubeDiagonals(rng: Rng): Made {
  const planes = ["A'C'D", "A'BC'", "AB'C", "ACD'", "BCC'", 'ABC', "B'D'C", "A'BD"]
  const cube = boxPts(1, 1, 1)
  const lineList = SEGMENTS.filter((l) => dist(...lineIn(cube, l)) < 1.5)
  for (;;) {
    const list = shuffle(rng, lineList).slice(0, 5).map((l): [string, string] => [l, pick(rng, planes)])
    const is = list.map(([l, s]) => position(...lineIn(cube, l), planeIn(cube, s)))
    const yes = is.filter((p) => p === 'par').length
    if (yes < 2 || yes > 3) continue
    const reason = ([l, s]: [string, string], pos: Pos) => {
      if (pos === 'in') return `nu: $${l}$ este inclusă în $(${s})$`
      if (pos === 'sec') return `nu: $${l}$ este secantă planului $(${s})$`
      // a segment of the plane parallel to the line
      const inS = lineList.concat(SEGMENTS).find((g) => position(...lineIn(cube, g), planeIn(cube, s)) === 'in' && parallel(sub(...lineIn(cube, g)), sub(...lineIn(cube, l))))
      if (inS) return `da: $${l} \\parallel ${inS}$ și $${inS} \\subset (${s})$`
      const face = FACES.find((f) => posOf(l, f) === 'in' && planePar(planeIn(cube, f), planeIn(cube, s)))
      return `da: $${l} \\subset (${face})$ și $(${face}) \\parallel (${s})$`
    }
    return {
      text: lines("Fie cubul $ABCDA'B'C'D'$. Stabiliți, justificând, care dintre următoarele afirmații sunt adevărate:", items(list.map(([l, s]) => `$${l} \\parallel (${s})$`))),
      solution: items(list.map((x, i) => `${reason(x, is[i])}.`)),
      noFig: true,
      verify: () => list.every(([l, s], i) => position(...lineIn(boxPts(4, 4, 4), l), planeIn(boxPts(4, 4, 4), s)) === is[i]),
    }
  }
}

/** p. 125, ex. 15: midpoints in a regular triangular prism, a trapezoid and a perimeter */
export function cmPrismTrapezoid(rng: Rng): Made {
  const [x, h, d] = rightTriangle(rng, 75)
  const a = 2 * x
  return {
    text: `Fie prisma triunghiulară regulată $ABCA'B'C'$ cu $AB = ${a}$ cm și $AA' = ${h}$ cm, iar $M$, $N$, $P$, $Q$ mijloacele segmentelor $AB$, $BC$, $B'C'$, respectiv $A'B'$. a) Arătați că $PQ \\parallel (ABC)$. b) Stabiliți natura patrulaterului $MNC'A'$. c) Calculați perimetrul patrulaterului $ACPQ$.`,
    solution: lines(
      "a) $PQ$ este linie mijlocie în $\\triangle A'B'C'$, deci $PQ \\parallel A'C' \\parallel AC$, iar $AC \\subset (ABC)$: $PQ \\parallel (ABC)$.",
      `b) $MN \\parallel AC \\parallel A'C'$ și $MN = ${x}$ cm, $A'C' = ${a}$ cm, iar $MA' = NC'$: $MNC'A'$ este trapez isoscel.`,
      `c) $AQ = CP = \\sqrt{${h}^2 + ${x}^2} = ${d}$ cm, $PQ = ${x}$ cm, $AC = ${a}$ cm, deci $P_{ACPQ} = ${a + x + 2 * d}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const s = prism3(a, h)
      const [M, N, U, V] = [mid(s.A, s.B), mid(s.B, s.C), mid(s.B1, s.C1), mid(s.A1, s.B1)]
      return linePar(U, V, [s.A, s.B, s.C]) && parallel(sub(N, M), sub(s.C1, s.A1)) && !close(dist(M, N), dist(s.A1, s.C1)) && close(dist(M, s.A1), dist(N, s.C1)) && close(perimeter(s.A, s.C, U, V), a + x + 2 * d)
    },
  }
}

/** p. 125, ex. 16 (with its figure): a regular hexagon and a square in different planes */
export function cmHexSquare(rng: Rng): Made {
  const l = int(rng, 2, 60)
  const s3 = Math.sqrt(3) / 2
  const hex = (k: number): Record<string, P> => ({
    A: [-k, 0, 0], B: [-k / 2, k * s3, 0], C: [k / 2, k * s3, 0], D: [k, 0, 0], E: [k / 2, -k * s3, 0], F: [-k / 2, -k * s3, 0],
    M: [-k / 2, k * s3, k], N: [-k, 0, k],
  })
  return {
    text: `Hexagonul regulat $ABCDEF$ și pătratul $ABMN$ sunt în plane diferite, iar $AB = ${l}$ cm. a) Ce poziție are dreapta $CD$ față de planul $(ABM)$? b) Arătați că punctele $C$, $F$, $N$, $M$ sunt coplanare și calculați $CF$. c) Arătați că dreptele $ME$ și $DN$ sunt concurente. d) Ce poziție are dreapta $EF$ față de planul $(BCM)$? e) Calculați unghiul dreptelor $MN$ și $BE$.`,
    solution: lines(
      'a) Planele $(ABM)$ și $(ABC)$ se intersectează după $AB$. Cum $CD$ nu este paralelă cu $AB$, dreapta $CD$ este secantă planului $(ABM)$.',
      `b) $MN \\parallel AB \\parallel CF$, deci $C$, $F$, $N$, $M$ sunt coplanare; $CF = 2 \\cdot AB = ${2 * l}$ cm.`,
      'c) $MN \\parallel AB \\parallel DE$ și $MN = DE$, deci $MNED$ este paralelogram, iar diagonalele $ME$ și $DN$ se intersectează.',
      'd) $EF \\parallel BC$ și $BC \\subset (BCM)$, deci $EF \\parallel (BCM)$.',
      "e) $MN \\parallel AB$, deci $\\angle(MN, BE) = \\angle ABE = 60^\\circ$.",
    ),
    fig: spaceSketch(hex(1), { s: 'A-B-C-D-E-F-A A-N-M-B' }, [0.35, 0.45]),
    verify: () => {
      const p = hex(l)
      const angle = (Math.acos(Math.abs(dot(sub(p.N, p.M), sub(p.E, p.B))) / (l * dist(p.B, p.E))) * 180) / Math.PI
      return position(p.C, p.D, [p.A, p.B, p.M]) === 'sec' && toPlane(p.M, [p.C, p.F, p.N]) < 1e-8 && close(dist(p.C, p.F), 2 * l) && close(dist(mid(p.M, p.E), mid(p.D, p.N)), 0) && linePar(p.E, p.F, [p.B, p.C, p.M]) && close(angle, 60)
    },
  }
}

/** p. 126, ex. 17: the centroids of two opposite lateral faces */
export function cmFaceCentroids(rng: Rng): Made {
  const a = int(rng, 3, 45), b = int(rng, 3, 45)
  return {
    text: `Piramida $VABCD$ are baza dreptunghiul $ABCD$, cu $AB = ${a}$ cm și $BC = ${b}$ cm. Notăm cu $E$ și $F$ centrele de greutate ale fețelor $VAD$, respectiv $VBC$. Arătați că $EF \\parallel (ABC)$ și calculați $EF$.`,
    solution: lines(
      'Fie $M$ și $N$ mijloacele muchiilor $AD$, respectiv $BC$. Avem $\\frac{VE}{VM} = \\frac{VF}{VN} = \\frac{2}{3}$, deci $EF \\parallel MN$, iar $MN \\subset (ABC)$: $EF \\parallel (ABC)$.',
      show(`EF = \\frac{2}{3} \\cdot MN = \\frac{2}{3} \\cdot ${a} = ${frac(2 * a, 3)}\\text{ cm}`),
    ),
    noFig: true,
    verify: () => {
      const V: P = [1, 2, 7], A: P = [0, 0, 0], B: P = [a, 0, 0], C: P = [a, b, 0], D: P = [0, b, 0]
      const [E, F] = [centroid(V, A, D), centroid(V, B, C)]
      return linePar(E, F, [A, B, C]) && close(dist(E, F), (2 * a) / 3)
    },
  }
}

type Claim = { text: string; why: string; truth: boolean; check: () => boolean }
const trueFalse = (rng: Rng, pool: Claim[], count: number): Made => {
  for (;;) {
    const list = shuffle(rng, pool).slice(0, count)
    if (list.every((c) => c.truth) || list.every((c) => !c.truth)) continue
    return {
      text: lines('Stabiliți valoarea de adevăr a propozițiilor:', items(list.map((c) => c.text))),
      solution: items(list.map((c) => `${c.truth ? 'Adevărată' : 'Falsă'}: ${c.why}`)),
      noFig: true,
      verify: () => list.every((c) => c.check() === c.truth),
    }
  }
}
const O3: P = [0, 0, 0], X3: P = [1, 0, 0], Y3: P = [0, 1, 0], Z3: P = [0, 0, 1]
/** The plane z = h. */
const level = (h: number): Tri => [[0, 0, h], [1, 0, h], [0, 1, h]]

/** p. 126, ex. 19 */
export function cmLineTruth(rng: Rng): Made {
  const alpha = level(0)
  return trueFalse(rng, [
    { text: 'Dacă o dreaptă este paralelă cu un plan, atunci ea este paralelă cu orice dreaptă inclusă în acel plan.', why: 'poate fi necoplanară cu unele drepte din plan.', truth: false, check: () => parallel(X3, Y3) },
    { text: 'Dacă o dreaptă este paralelă cu un plan, atunci ea este paralelă cu o infinitate de drepte din acel plan.', why: 'un plan care conține dreapta taie planul după o paralelă la ea; toate paralelele din plan la această paralelă sunt și ele paralele cu dreapta.', truth: true, check: () => [1, 2, 3].every((k) => position([0, k, 0], [1, k, 0], alpha) === 'in' && parallel(X3, sub([1, k, 0], [0, k, 0]))) },
    { text: 'Două drepte diferite paralele cu același plan sunt paralele între ele.', why: 'ele pot fi concurente sau necoplanare.', truth: false, check: () => !(linePar(Z3, add(Z3, X3), alpha) && linePar(Z3, add(Z3, Y3), alpha)) || parallel(X3, Y3) },
    { text: 'Dacă $a \\parallel b$ și $a \\parallel \\alpha$, atunci $b \\subset \\alpha$.', why: '$b$ poate fi paralelă cu $\\alpha$.', truth: false, check: () => linePar([0, 0, 1], [1, 0, 1], alpha) && position([0, 0, 2], [1, 0, 2], alpha) === 'in' },
    { text: 'Printr-un punct exterior unui plan se pot duce o infinitate de drepte paralele cu planul.', why: 'toate dreptele prin punct din planul paralel cu cel dat.', truth: true, check: () => [0, 1, 2, 3, 4].every((k) => linePar(Z3, [Math.cos(k), Math.sin(k), 1], alpha)) },
    { text: 'Dacă dreptele $a$ și $b$ sunt necoplanare, atunci există un plan care conține dreapta $a$ și este paralel cu $b$.', why: 'planul determinat de $a$ și de o paralelă la $b$ dusă printr-un punct al lui $a$.', truth: true, check: () => linePar(Z3, add(Z3, Y3), [O3, X3, Y3]) },
    { text: 'Dacă $d \\not\\subset \\alpha$ și $d$ este paralelă cu o dreaptă din $\\alpha$, atunci $d \\parallel \\alpha$.', why: 'este criteriul de paralelism dintre o dreaptă și un plan.', truth: true, check: () => linePar([0, 1, 3], [1, 1, 3], alpha) },
  ], 4)
}

/** p. 126, ex. 23: a plane through three points on the edges from D of a tetrahedron */
export function cmTetraParallel(rng: Rng): Made {
  const m = int(rng, 1, 4), n = int(rng, 1, 4)
  if (gcd(m, n) !== 1) return cmTetraParallel(rng)
  const [a, b, c] = sides(rng, 2, 8, m + n)
  const p = ((a + b + c) * m) / (m + n)
  return {
    text: `Fie tetraedrul $ABCD$, cu $AB = ${a}$ cm, $BC = ${b}$ cm, $AC = ${c}$ cm, și punctele $M$, $N$, $P$ pe muchiile $AD$, $BD$, respectiv $CD$, astfel încât $MN \\parallel AB$ și $\\frac{DN}{NB} = \\frac{DP}{PC} = ${frac(m, n)}$. Arătați că $NP \\parallel (ABC)$ și $MP \\parallel (ABC)$, apoi calculați perimetrul triunghiului $MNP$.`,
    solution: lines(
      'În $\\triangle BCD$, din reciproca teoremei lui Thales, $NP \\parallel BC \\subset (ABC)$, deci $NP \\parallel (ABC)$.',
      'Din $MN \\parallel AB$ avem $\\frac{DM}{MA} = \\frac{DN}{NB} = \\frac{DP}{PC}$, deci $MP \\parallel AC \\subset (ABC)$: $MP \\parallel (ABC)$.',
      `$\\frac{MN}{AB} = \\frac{NP}{BC} = \\frac{MP}{AC} = \\frac{DN}{DB} = ${frac(m, m + n)}$, deci $P_{MNP} = ${frac(m, m + n)} \\cdot ${a + b + c} = ${p}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const B: P = [0, 0, 0], C: P = [b, 0, 0], A = apex(b, c, a), D: P = [2, 3, 8]
      const t = m / (m + n)
      const [M, N, Q] = [along(D, A, t), along(D, B, t), along(D, C, t)]
      return linePar(N, Q, [A, B, C]) && linePar(M, Q, [A, B, C]) && parallel(sub(N, M), sub(B, A)) && close(perimeter(M, N, Q), p)
    },
  }
}

/** p. 126, ex. 24: a right triangular prism and two midpoints */
export function cmRightPrismMid(rng: Rng): Made {
  let [b, h, d] = rightTriangle(rng, 100)
  if (d % 2) [b, h, d] = [2 * b, 2 * h, 2 * d]
  return {
    text: `În prisma triunghiulară dreaptă $ABCA'B'C'$, cu $BC = ${b}$ cm și $AA' = ${h}$ cm, $M$ și $N$ sunt mijloacele muchiilor $BC$, respectiv $BB'$. Arătați că $B'C \\parallel (AMN)$ și $MN \\parallel (CA'B')$, apoi calculați $MN$.`,
    solution: lines(
      "$MN$ este linie mijlocie în $\\triangle BCB'$, deci $MN \\parallel B'C$. Cum $MN \\subset (AMN)$, rezultă $B'C \\parallel (AMN)$, iar cum $B'C \\subset (CA'B')$, rezultă $MN \\parallel (CA'B')$.",
      show(`B'C = \\sqrt{${b}^2 + ${h}^2} = ${d}\\text{ cm}, \\qquad MN = \\frac{B'C}{2} = ${d / 2}\\text{ cm}`),
    ),
    noFig: true,
    verify: () => {
      const B: P = [0, 0, 0], C: P = [b, 0, 0], A: P = [1, 5, 0], B1: P = [0, 0, h], A1: P = [1, 5, h]
      const [M, N] = [mid(B, C), mid(B, B1)]
      return linePar(B1, C, [A, M, N]) && linePar(M, N, [C, A1, B1]) && close(dist(M, N), d / 2)
    },
  }
}

/** p. 126, ex. 25: a regular pyramid and the feet of perpendiculars on two lateral edges */
export function cmPyramidFeet(rng: Rng): Made {
  for (;;) {
    const l = int(rng, 2, 30), b = int(rng, 3, 40)
    const mn = l - (l * l * l) / (b * b), vm = b - (l * l) / b
    if (b <= l || !clean(mn) || !clean(vm)) continue
    return {
      text: `Piramida patrulateră regulată $VABCD$ are $AB = ${l}$ cm și $VA = ${b}$ cm. Punctele $M \\in VD$ și $N \\in VA$ sunt astfel încât $BM \\perp VD$ și $CN \\perp VA$. Arătați că $MN \\parallel (ABC)$ și calculați $MN$.`,
      solution: lines(
        'Triunghiurile $VBD$ și $VCA$ sunt congruente (L.L.L.), deci înălțimile $BM$ și $CN$ taie segmente egale: $DM = AN$. Din reciproca teoremei lui Thales în $\\triangle VAD$, $MN \\parallel AD$, deci $MN \\parallel (ABC)$.',
        `În $\\triangle VBD$: $VB^2 - VM^2 = BD^2 - DM^2$, cu $DM = ${b} - VM$ și $BD^2 = ${2 * l * l}$, de unde $VM = ${dec(vm)}$ cm.`,
        show(`\\frac{MN}{AD} = \\frac{VM}{VD} \\Rightarrow MN = \\frac{${l} \\cdot ${dec(vm)}}{${b}} = ${dec(mn)}\\text{ cm}`),
      ),
      noFig: true,
      verify: () => {
        const h = Math.sqrt(b * b - (l * l) / 2)
        const A: P = [0, 0, 0], B: P = [l, 0, 0], C: P = [l, l, 0], D: P = [0, l, 0], V: P = [l / 2, l / 2, h]
        const foot = (p: P, q: P, r: P) => along(q, r, dot(sub(p, q), sub(r, q)) / dot(sub(r, q), sub(r, q)))
        const [M, N] = [foot(B, V, D), foot(C, V, A)]
        return linePar(M, N, [A, B, C]) && close(dist(M, N), Math.round(mn * 100) / 100)
      },
    }
  }
}

/** p. 127, ex. 26 (with its figure): the intersection lines of opposite faces of a pyramid with a parallelogram base */
export function cmRoofLines(rng: Rng): Made {
  const angle = 5 * int(rng, 6, 30)
  const res = Math.min(angle, 180 - angle)
  if (angle === 90) return cmRoofLines(rng)
  const V: P = [2.3, 1, 3]
  const fig = solidSketch(
    { A: [0, 0, 0], B: [3, 0, 0], C: [4, 2, 0], D: [1, 2, 0], V, d: [V[0] - 0.9, V[1] - 1.8, 3], e: [V[0] + 0.4, V[1] + 0.8, 3], g: [V[0] - 1.8, V[1], 3], f: [V[0] + 1.2, V[1], 3] },
    'A-B-C-D A-B-V B-C-V C-D-V D-A-V', 180, { s: 'd-e g-f', l: { e: '', f: '' } },
  )
  return {
    text: `Piramida $VABCD$ are baza paralelogramul $ABCD$, cu $\\angle BAD = ${angle}^\\circ$. Fie $d = (VAD) \\cap (VBC)$ și $g = (VAB) \\cap (VCD)$. Arătați că $d \\parallel (ABC)$ și $g \\parallel (ABC)$, apoi calculați măsura unghiului dreptelor $d$ și $g$.`,
    solution: lines(
      '$AD \\parallel BC$, $AD \\subset (VAD)$ și $BC \\subset (VBC)$, deci, din teorema acoperișului, $d \\parallel AD$. Analog, $g \\parallel AB$.',
      'Dreptele $d$ și $g$ trec prin $V$, deci nu sunt incluse în planul bazei; fiind paralele cu drepte din el, $d \\parallel (ABC)$, $g \\parallel (ABC)$.',
      `$\\angle(d, g) = \\angle(AD, AB) = ${res}^\\circ$.`,
    ),
    fig,
    verify: () => {
      const t = (angle * Math.PI) / 180
      const A: P = [0, 0, 0], B: P = [3, 0, 0], D: P = [2 * Math.cos(t), 2 * Math.sin(t), 0], C = add(B, D), S: P = [1, 1, 3]
      const d = cross(normal(S, A, D), normal(S, B, C)), g = cross(normal(S, A, B), normal(S, C, D))
      const u = (Math.acos(Math.abs(dot(d, g)) / (len(d) * len(g))) * 180) / Math.PI
      return Math.abs(d[2]) < 1e-9 && Math.abs(g[2]) < 1e-9 && close(u, res)
    },
  }
}

/** p. 127, ex. 27 */
export function cmParallelogramPoint(rng: Rng): Made {
  const [be, de2, bd] = rightTriangle(rng, 100)
  return {
    text: `Punctul $M$ este exterior planului paralelogramului $ABCD$, iar $E$ este mijlocul segmentului $AM$. a) Arătați că $MC \\parallel (BDE)$. b) Știind că $MC = BD = ${bd}$ cm și $BE = ${be}$ cm, arătați că $BE \\perp DE$ și calculați $DE$.`,
    solution: lines(
      'a) Fie $O = AC \\cap BD$. $EO$ este linie mijlocie în $\\triangle AMC$, deci $MC \\parallel EO \\subset (BDE)$: $MC \\parallel (BDE)$.',
      `b) $EO = \\frac{MC}{2} = \\frac{BD}{2}$: mediana $EO$ din $\\triangle BDE$ este jumătate din $BD$, deci $\\angle BED = 90^\\circ$. Atunci $DE = \\sqrt{${bd}^2 - ${be}^2} = ${de2}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const O: P = [0, 0, 0], B: P = [bd / 2, 0, 0], D: P = [-bd / 2, 0, 0]
      // E on the sphere of diameter BD, then A and M built around it
      const x = bd / 2 - (be * be) / bd
      const E: P = [x, 0, Math.sqrt((bd * bd) / 4 - x * x)]
      const A: P = [1, 4, 0], C: P = [-1, -4, 0], M = add(E, sub(E, A))
      return close(dist(mid(A, C), O), 0) && linePar(M, C, [B, D, E]) && close(dist(M, C), bd) && close(dist(B, E), be) && close(dist(D, E), de2) && close(dot(sub(B, E), sub(D, E)), 0)
    },
  }
}

/** p. 127, ex. 28 */
export function cmConeArcs(rng: Rng): Made {
  const R = int(rng, 2, 60)
  return {
    text: `Fie $AB$ și $CD$ două diametre perpendiculare ale bazei unui con circular drept cu vârful $V$ și raza de ${R} cm. Notăm cu $M$ și $N$ mijloacele arcelor mici $BC$, respectiv $BD$. Arătați că $CD \\parallel (VMN)$ și calculați $MN$.`,
    solution: lines(
      '$M$ și $N$ sunt simetrice față de $AB$, deci $MN \\perp AB$. Cum și $CD \\perp AB$, în planul bazei $CD \\parallel MN$, iar $MN \\subset (VMN)$: $CD \\parallel (VMN)$.',
      `$\\angle MON = 45^\\circ + 45^\\circ = 90^\\circ$, deci $MN = R\\sqrt{2} = ${surd(R, 1, 2)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const on = (deg: number): P => [R * Math.cos((deg * Math.PI) / 180), R * Math.sin((deg * Math.PI) / 180), 0]
      return linePar(on(90), on(-90), [[0, 0, R], on(45), on(-45)]) && close(dist(on(45), on(-45)), R * Math.SQRT2)
    },
  }
}

/** p. 127, ex. 29 */
export function cmCylinderDiameters(rng: Rng): Made {
  const R = int(rng, 2, 20), h = int(rng, 2, 30)
  return {
    text: `Fie $AA'$, $BB'$, $CC'$, $DD'$ generatoare ale unui cilindru circular drept cu raza de ${R} cm și generatoarea de ${h} cm, astfel încât $AB$ și $CD$ sunt diametre perpendiculare. Arătați că $A'D' \\parallel (BCC')$ și $BD' \\parallel (ACC')$, apoi calculați $BD'$.`,
    solution: lines(
      "$ACBD$ este pătrat (diagonale egale, perpendiculare, cu același mijloc). $A'D' \\parallel AD \\parallel BC \\subset (BCC')$, deci $A'D' \\parallel (BCC')$.",
      "$A'D' \\parallel BC$ și $A'D' = BC$, deci $BCA'D'$ este paralelogram: $BD' \\parallel A'C \\subset (ACC')$, deci $BD' \\parallel (ACC')$.",
      show(`BD = R\\sqrt{2} = ${surd(R, 1, 2)}\\text{ cm}, \\qquad BD' = \\sqrt{BD^2 + DD'^2} = ${root(2 * R * R + h * h)}\\text{ cm}`),
    ),
    noFig: true,
    verify: () => {
      const A: P = [-R, 0, 0], B: P = [R, 0, 0], C: P = [0, R, 0], D: P = [0, -R, 0], up = (p: P): P => [p[0], p[1], h]
      return linePar(up(A), up(D), [B, C, up(C)]) && linePar(B, up(D), [A, C, up(C)]) && close(dist(B, up(D)), Math.sqrt(2 * R * R + h * h))
    },
  }
}

/** p. 127, ex. 30 */
export function cmCubePlaneLine(rng: Rng): Made {
  const a = 2 * int(rng, 1, 30)
  return {
    text: `Fie cubul $ABCDA'B'C'D'$ cu muchia de ${a} cm. a) Arătați că $(A'BC') \\parallel AD'$. b) Determinați $(A'BC') \\cap (BDD')$ și calculați lungimea segmentului din această dreaptă cuprins în cub.`,
    solution: lines(
      "a) $ABC'D'$ este paralelogram, deci $AD' \\parallel BC' \\subset (A'BC')$, așadar $AD' \\parallel (A'BC')$.",
      "b) Fie $O' = A'C' \\cap B'D'$. Punctele $B$ și $O'$ sunt în ambele plane, deci $(A'BC') \\cap (BDD') = BO'$.",
      show(`BO' = \\sqrt{BB'^2 + B'O'^2} = \\sqrt{${a * a} + ${(a * a) / 2}} = ${surd(a, 2, 6)}\\text{ cm}`),
    ),
    noFig: true,
    verify: () => {
      const p = boxPts(a, a, a), O1 = mid(pt(p, "A'"), pt(p, "C'"))
      const s = planeIn(p, "A'BC'")
      return linePar(pt(p, 'A'), pt(p, "D'"), s) && toPlane(O1, s) < 1e-8 && toPlane(O1, planeIn(p, "BDD'")) < 1e-8 && close(dist(pt(p, 'B'), O1), (a * Math.sqrt(6)) / 2)
    },
  }
}

/** p. 127, ex. 31 */
export function cmCubeCentroid(rng: Rng): Made {
  const a = 3 * int(rng, 1, 30)
  return {
    text: `Fie cubul $ABCDA'B'C'D'$ cu muchia de ${a} cm. a) Determinați $(A'C'A) \\cap (BC'D)$. b) Fie $G$ punctul în care diagonala $A'C$ înțeapă planul $(BC'D)$. Arătați că $G$ este centrul de greutate al triunghiului $BC'D$ și calculați $C'G$ și $A'G$.`,
    solution: lines(
      "a) Fie $O = AC \\cap BD$. Punctele $C'$ și $O$ sunt în ambele plane, deci $(A'C'A) \\cap (BC'D) = C'O$.",
      "b) $G = A'C \\cap C'O$, amândouă în planul $(ACC')$. Din $\\triangle GOC \\sim \\triangle GC'A'$: $\\frac{C'G}{GO} = \\frac{A'G}{GC} = \\frac{A'C'}{OC} = 2$. Cum $C'O$ este mediană în $\\triangle BC'D$, $G$ este centrul său de greutate.",
      show(`C'O = ${surd(a, 2, 6)}\\text{ cm}, \\quad C'G = \\frac{2}{3} C'O = ${surd(a, 3, 6)}\\text{ cm}, \\quad A'G = \\frac{2}{3} A'C = ${surd(2 * a, 3, 3)}\\text{ cm}`),
    ),
    noFig: true,
    verify: () => {
      const p = boxPts(a, a, a)
      const G = centroid(pt(p, 'B'), pt(p, "C'"), pt(p, 'D'))
      const onDiagonal = parallel(sub(G, pt(p, "A'")), sub(pt(p, 'C'), pt(p, "A'")))
      return onDiagonal && close(dist(pt(p, "C'"), G), (a * Math.sqrt(6)) / 3) && close(dist(pt(p, "A'"), G), (2 * a * Math.sqrt(3)) / 3)
    },
  }
}

/** p. 127, ex. 32 */
export function cmPrismCentre(rng: Rng): Made {
  const [a, h, d] = rightTriangle(rng, 100)
  return {
    text: `În prisma triunghiulară regulată $ABCA'B'C'$, cu $AB = ${a}$ cm și $AA' = ${h}$ cm, $M$ este mijlocul muchiei $AB$, iar $O$ este centrul feței $BCC'B'$. Arătați că $OM \\parallel (ACC')$ și $BC' \\parallel (A'MC)$, apoi calculați $OM$.`,
    solution: lines(
      "$O$ este mijlocul lui $BC'$, deci $OM$ este linie mijlocie în $\\triangle ABC'$: $OM \\parallel AC' \\subset (ACC')$.",
      "Fie $Q = AC' \\cap A'C$. $QM$ este linie mijlocie în $\\triangle ABC'$, deci $BC' \\parallel QM \\subset (A'MC)$.",
      show(`AC' = \\sqrt{${a}^2 + ${h}^2} = ${d}\\text{ cm}, \\qquad OM = \\frac{AC'}{2} = ${frac(d, 2)}\\text{ cm}`),
    ),
    noFig: true,
    verify: () => {
      const s = prism3(a, h)
      const [M, O] = [mid(s.A, s.B), mid(s.B, s.C1)]
      return linePar(O, M, [s.A, s.C, s.C1]) && linePar(s.B, s.C1, [s.A1, M, s.C]) && close(dist(O, M), d / 2)
    },
  }
}

/** p. 127, ex. 33 */
export function cmPrismThreeMid(rng: Rng): Made {
  const [x, h, m] = rightTriangle(rng, 75)
  const a = 2 * x
  return {
    text: `În prisma triunghiulară regulată $ABCA'B'C'$, cu $AB = ${a}$ cm și $AA' = ${h}$ cm, $M$, $N$, $P$ sunt mijloacele muchiilor $AB$, $A'C'$, respectiv $BC$, iar $O$ este centrul feței $BCC'B'$. Arătați că $MN \\parallel (BCC')$ și $NP \\parallel (ABB')$, apoi calculați $MN$, $MO$ și $NO$.`,
    solution: lines(
      "$MPC'N$ este paralelogram ($MP \\parallel NC'$, $MP = NC'$), deci $MN \\parallel PC' \\subset (BCC')$. La fel, $A'NPM$ este paralelogram ($A'N \\parallel MP$, $A'N = MP$), deci $NP \\parallel A'M \\subset (ABB')$.",
      `$MN = PC' = \\sqrt{${x}^2 + ${h}^2} = ${m}$ cm.`,
      `$MO$ și $NO$ sunt linii mijlocii în $\\triangle ABC'$ și $\\triangle A'BC'$: $MO = \\frac{AC'}{2}$, $NO = \\frac{A'B}{2}$, iar $AC' = A'B = ${root(a * a + h * h)}$ cm, deci $MO = NO = ${rootOver(a * a + h * h, 2)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const s = prism3(a, h)
      const [M, N, Q, O] = [mid(s.A, s.B), mid(s.A1, s.C1), mid(s.B, s.C), mid(s.B, s.C1)]
      const d = Math.sqrt(a * a + h * h) / 2
      return linePar(M, N, [s.B, s.C, s.C1]) && linePar(N, Q, [s.A, s.B, s.B1]) && close(dist(M, N), m) && close(dist(M, O), d) && close(dist(N, O), d)
    },
  }
}

/** p. 127, ex. 34 */
export function cmConeMidGenerator(rng: Rng): Made {
  let [R, h, g] = rightTriangle(rng, 100)
  if (g % 2) [R, h, g] = [2 * R, 2 * h, 2 * g]
  return {
    text: `Un con circular drept cu vârful $V$ are raza de ${R} cm și înălțimea de ${h} cm. $AB$ și $CD$ sunt diametre ale bazei, iar $M$ este mijlocul generatoarei $VB$. Arătați că $VA \\parallel (CDM)$ și calculați distanța $OM$, unde $O$ este centrul bazei.`,
    solution: lines(
      '$O$ este mijlocul lui $AB$, deci $OM$ este linie mijlocie în $\\triangle VAB$: $VA \\parallel OM$. Cum $CD$ este diametru, $O \\in CD$, deci $OM \\subset (CDM)$ și $VA \\parallel (CDM)$.',
      show(`VA = \\sqrt{${R}^2 + ${h}^2} = ${g}\\text{ cm}, \\qquad OM = \\frac{VA}{2} = ${g / 2}\\text{ cm}`),
    ),
    noFig: true,
    verify: () => {
      const V: P = [0, 0, h], A: P = [-R, 0, 0], B: P = [R, 0, 0], C: P = [R * 0.6, R * 0.8, 0], D: P = [-R * 0.6, -R * 0.8, 0]
      const M = mid(V, B)
      return linePar(V, A, [C, D, M]) && close(len(M), g / 2)
    },
  }
}

// ================= III.7 — parallel planes =================

/** p. 128, ex. 1: a trapezoid and a parallelogram in different planes */
export function cmTrapParallelogram(rng: Rng): Made {
  const [E, F] = pick(rng, [['E', 'F'], ['M', 'N'], ['P', 'Q'], ['R', 'S'], ['K', 'L'], ['G', 'H']])
  const first = rng() < 0.5
  const ask = (ab: boolean) => (ab ? '$AB \\parallel CD$' : `$AD \\parallel ${E}${F}$`)
  const answer = (ab: boolean) => (ab
    ? `paralele: $AB \\parallel CD$ și $B${F} \\parallel C${E}$ (laturi opuse în paralelogram), drepte concurente din $(AB${F})$, paralele cu $(DC${E})$.`
    : `secante: $AD \\parallel ${E}${F} \\parallel BC$, deci bazele trapezului sunt $AD$ și $BC$, iar $AB$ și $CD$ se intersectează într-un punct comun planelor.`)
  return {
    text: `Trapezul $ABCD$ și paralelogramul $BC${E}${F}$ sunt în plane diferite. Stabiliți poziția relativă a planelor $(AB${F})$ și $(DC${E})$, știind că: a) ${ask(first)}; b) ${ask(!first)}.`,
    solution: lines(`a) Planele sunt ${answer(first)}`, `b) Planele sunt ${answer(!first)}`),
    noFig: true,
    verify: () => {
      const B: P = [0, 0, 0], C: P = [6, 0, 0], e: P = [7, 2, 4], f: P = [1, 2, 4]
      // AB ∥ CD (bases AB, CD), or AD ∥ BC (bases AD, BC)
      const par = planePar([[1, 3, 0], B, f], [[7, 3, 0], C, e])
      const sec = planePar([[1, 3, 0], B, f], [[4, 3, 0], C, e])
      return par && !sec && parallel(sub(f, B), sub(e, C)) && parallel(sub([7, 3, 0], C), sub([1, 3, 0], B)) && parallel(sub([4, 3, 0], [1, 3, 0]), sub(C, B))
    },
  }
}

const CUBE_PLANES = ["AB'D'", "BC'D", "A'BD", "CB'D'", "ACD'", "BA'C'", "AB'C", "DA'C'", 'ABC', "A'B'C'", "BCC'", "ADD'", "ABB'", "DCC'"]
const mates = (s: string) => CUBE_PLANES.filter((t) => planePar(planeIn(boxPts(1, 1, 1), s), planeIn(boxPts(1, 1, 1), t)))

/** p. 128, ex. 2: parallel planes of a cube */
export function cmCubePlanes(rng: Rng): Made {
  const list = shuffle(rng, ["AB'D'", "A'BD", "ACD'", "AB'C", 'ABC', "BCC'", "ABB'"]).slice(0, 3)
  return {
    text: lines("Fie cubul $ABCDA'B'C'D'$. Pentru fiecare plan, numiți un plan determinat de vârfuri ale cubului, paralel cu el, și justificați:", items(list.map((s) => `$(${s})$`))),
    solution: items(list.map((s) => {
      const t = mates(s)[0]
      const p = boxPts(1, 1, 1)
      const pairs = (x: string) => SEGMENTS.filter((l) => position(...lineIn(p, l), planeIn(p, x)) === 'in')
      const par: string[] = []
      const dirs: P[] = []
      for (const l of pairs(s)) {
        const u = sub(...lineIn(p, l))
        const g = pairs(t).find((m) => parallel(u, sub(...lineIn(p, m))))
        if (g && !dirs.some((v) => parallel(u, v)) && par.length < 2) {
          dirs.push(u)
          par.push(`$${l} \\parallel ${g}$`)
        }
      }
      return `$(${s}) \\parallel (${t})$: ${par.join(' și ')}, drepte concurente două câte două în fiecare plan.`
    })),
    noFig: true,
    verify: () => list.every((s) => planePar(planeIn(boxPts(3, 3, 3), s), planeIn(boxPts(3, 3, 3), mates(s)[0]))),
  }
}

/** p. 129, ex. 4: the plane of the midpoints of three edges */
export function cmMidPlane(rng: Rng): Made {
  const [a, b, c] = sides(rng, 4, 40)
  return {
    text: `În tetraedrul $ABCD$, cu $BC = ${a}$ cm, $CD = ${b}$ cm și $BD = ${c}$ cm, fie $M$, $N$, $P$ mijloacele muchiilor $AB$, $AC$, respectiv $AD$. a) Stabiliți poziția planelor $(BCD)$ și $(MNP)$. b) Calculați perimetrul triunghiului $MNP$ și raportul dintre aria lui și aria triunghiului $BCD$.`,
    solution: lines(
      'a) $MN \\parallel BC$ și $NP \\parallel CD$ (linii mijlocii), drepte concurente paralele cu $(BCD)$, deci $(MNP) \\parallel (BCD)$.',
      `b) $\\triangle MNP \\sim \\triangle BCD$ cu raportul $\\frac{1}{2}$, deci $P_{MNP} = \\frac{${a} + ${b} + ${c}}{2} = ${frac(a + b + c, 2)}$ cm, iar raportul ariilor este $\\frac{1}{4}$.`,
    ),
    noFig: true,
    verify: () => {
      const B: P = [0, 0, 0], C: P = [a, 0, 0], D = apex(a, b, c), A: P = [2, 3, 7]
      const [M, N, Q] = [mid(A, B), mid(A, C), mid(A, D)]
      return planePar([M, N, Q], [B, C, D]) && close(perimeter(M, N, Q), (a + b + c) / 2) && close(area(M, N, Q) / area(B, C, D), 0.25)
    },
  }
}

const HEX = "A-B-C-D-E-F A'-B'-C'-D'-E'-F' A-B-B'-A' B-C-C'-B' C-D-D'-C' D-E-E'-D' E-F-F'-E' F-A-A'-F'"
const hexPrism = (l: number, h: number): Record<string, P> => {
  const s = (l * Math.sqrt(3)) / 2
  const base: [string, number, number][] = [['A', -l, 0], ['B', -l / 2, -s], ['C', l / 2, -s], ['D', l, 0], ['E', l / 2, s], ['F', -l / 2, s]]
  return Object.fromEntries(base.flatMap(([n, x, y]): [string, P][] => [[n, [x, y, 0]], [`${n}'`, [x, y, h]]]))
}

/** p. 129, ex. 5 (with its figure): parallel planes in a regular hexagonal prism */
export function cmHexPrismPlanes(rng: Rng): Made {
  const l = 2 * int(rng, 1, 30)
  return {
    text: `Prisma dreaptă $ABCDEFA'B'C'D'E'F'$ are baza hexagonul regulat $ABCDEF$ cu latura de ${l} cm. a) Arătați că $(AFF') \\parallel (CDD')$ și $(BEE') \\parallel (CDD')$. b) Calculați distanțele dintre planele $(AFF')$ și $(CDD')$, respectiv $(BEE')$ și $(CDD')$.`,
    solution: lines(
      "a) $AF \\parallel CD$ și $AA' \\parallel DD'$, deci $(AFF') \\parallel (CDD')$. La fel, $BE \\parallel CD$ și $BB' \\parallel CC'$, deci $(BEE') \\parallel (CDD')$.",
      `b) Distanța dintre $(AFF')$ și $(CDD')$ este distanța dintre laturile opuse $AF$ și $CD$ ale hexagonului: $AC = ${surd(l, 1, 3)}$ cm. Distanța dintre $(BEE')$ și $(CDD')$ este jumătate: $${surd(l, 2, 3)}$ cm.`,
    ),
    fig: solidSketch(hexPrism(1, 1.3), HEX, 165),
    verify: () => {
      const p = hexPrism(l, l)
      const cd: Tri = [p.C, p.D, p["D'"]]
      return planePar([p.A, p.F, p["F'"]], cd) && planePar([p.B, p.E, p["E'"]], cd) && close(toPlane(p.A, cd), l * Math.sqrt(3)) && close(toPlane(p.B, cd), (l * Math.sqrt(3)) / 2)
    },
  }
}

/** p. 129, ex. 6 and 11: equal segments on the generators of a cone */
export function cmConeSection(rng: Rng): Made {
  for (;;) {
    const g = int(rng, 5, 40), R = int(rng, 2, g - 1), k = int(rng, 2, g - 1)
    const r = (R * k) / g
    if (!clean(r)) continue
    return {
      text: `Pe generatoarele $VA$, $VB$, $VC$ ale unui con circular drept se iau punctele $D$, $E$, $F$ astfel încât $VD = VE = VF = ${k}$ cm. Generatoarea este de ${g} cm, iar raza bazei de ${R} cm. Arătați că $(DEF) \\parallel (ABC)$ și calculați raza cercului circumscris triunghiului $DEF$.`,
      solution: lines(
        '$\\frac{VD}{VA} = \\frac{VE}{VB} = \\frac{VF}{VC}$, deci $DE \\parallel AB$ și $EF \\parallel BC$ (reciproca teoremei lui Thales). Două drepte concurente din $(DEF)$ sunt paralele cu $(ABC)$, deci planele sunt paralele.',
        show(`\\frac{r}{R} = \\frac{VD}{VA} \\Rightarrow r = \\frac{${R} \\cdot ${k}}{${g}} = ${dec(r)}\\text{ cm}`),
      ),
      noFig: true,
      verify: () => {
        const h = Math.sqrt(g * g - R * R), V: P = [0, 0, h]
        const on = (u: number): P => [R * Math.cos(u), R * Math.sin(u), 0]
        const base: Tri = [on(0), on(2), on(4)]
        const [D, E, F] = base.map((p) => along(V, p, k / g))
        return planePar([D, E, F], base) && close(dist(V, D), k) && close(Math.hypot(D[0], D[1]), r)
      },
    }
  }
}

/** p. 129, ex. 7 */
export function cmCylinderAngle(rng: Rng): Made {
  const R = int(rng, 2, 40), t = pick(rng, [30, 45, 60] as const)
  const chord = (k: 1 | 2 | 3) => (k === 1 ? `${R}` : surd(R, 1, k))
  const [bc, ac] = t === 30 ? [chord(3), chord(1)] : t === 60 ? [chord(1), chord(3)] : [chord(2), chord(2)]
  return {
    text: `$AA'$ și $BB'$ sunt generatoare ale unui cilindru circular drept cu raza de ${R} cm, iar $AB$ este diametru. Un plan $\\beta$ intersectează planul bazei de jos după coarda $BC$ și planul bazei de sus după coarda $A'D$. Dacă $\\angle ABC = ${t}^\\circ$, aflați $\\angle B'A'D$ și calculați $BC$ și $AC$.`,
    solution: lines(
      "Planele bazelor sunt paralele, deci $\\beta$ le intersectează după drepte paralele: $A'D \\parallel BC$. Cum și $A'B' \\parallel AB$, unghiurile au laturile respectiv paralele:",
      `$\\angle B'A'D = \\angle ABC = ${t}^\\circ$.`,
      `$\\angle ACB = 90^\\circ$ (unghi înscris într-un semicerc), deci în $\\triangle ABC$, cu $AB = ${2 * R}$ cm: $BC = ${bc}$ cm și $AC = ${ac}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const u = (t * Math.PI) / 180
      const C: P = [-R * Math.cos(2 * u), R * Math.sin(2 * u), 0], A: P = [-R, 0, 0], B: P = [R, 0, 0]
      const angle = (Math.acos(dot(sub(A, B), sub(C, B)) / (dist(A, B) * dist(C, B))) * 180) / Math.PI
      return close(angle, t) && close(dist(B, C), 2 * R * Math.cos(u)) && close(dist(A, C), 2 * R * Math.sin(u))
    },
  }
}

/** p. 129, ex. 8 (statement f is left out: it fails for a point M in the plane through a parallel to b) */
export function cmPlaneTruth(rng: Rng): Made {
  const low = level(0), high = level(2)
  return trueFalse(rng, [
    { text: 'Dacă două plane sunt paralele, orice dreaptă dintr-unul este paralelă cu celălalt.', why: 'dreapta nu are puncte comune cu celălalt plan.', truth: true, check: () => [0, 1, 2].every((k) => linePar([0, 0, 2], [Math.cos(k), Math.sin(k), 2], low)) },
    { text: 'Dacă două plane sunt paralele, orice dreaptă dintr-unul este paralelă cu o infinitate de drepte din celălalt.', why: 'paralelele la ea din celălalt plan sunt o infinitate.', truth: true, check: () => [1, 2, 3].every((k) => position([0, k, 0], [1, k, 0], low) === 'in' && parallel(X3, sub([1, k, 2], [0, k, 2]))) },
    { text: 'Dacă două plane sunt paralele, orice dreaptă dintr-unul este paralelă cu orice dreaptă din celălalt.', why: 'pot fi necoplanare.', truth: false, check: () => planePar(low, high) && parallel(X3, Y3) },
    { text: 'Dacă planele $\\alpha$ și $\\beta$ nu sunt paralele, printr-un punct $M$ exterior lor trece o singură dreaptă paralelă cu ambele.', why: 'este paralela prin $M$ la dreapta de intersecție a planelor.', truth: true, check: () => [X3, Y3, Z3, [1, 1, 0] as P].filter((u) => linePar([1, 1, 1], add([1, 1, 1], u), low) && linePar([1, 1, 1], add([1, 1, 1], u), [O3, X3, Z3])).length === 1 },
    { text: 'Oricare ar fi planele distincte $\\alpha$ și $\\beta$, există o dreaptă $d \\subset \\alpha$ cu $d \\parallel \\beta$.', why: 'dacă planele sunt secante, orice paralelă din $\\alpha$ la dreapta de intersecție, diferită de ea; dacă sunt paralele, orice dreaptă din $\\alpha$.', truth: true, check: () => position([0, 0, 1], [1, 0, 1], [O3, X3, Z3]) === 'in' && linePar([0, 0, 1], [1, 0, 1], low) },
    { text: 'Este suficient ca două plane să fie paralele cu aceeași dreaptă, pentru a fi paralele între ele.', why: 'două plane secante pot fi paralele cu aceeași dreaptă.', truth: false, check: () => !(linePar([0, 1, 1], [1, 1, 1], low) && linePar([0, 1, 1], [1, 1, 1], [O3, X3, Z3])) },
    { text: 'Dacă două plane diferite sunt paralele cu două drepte necoplanare, atunci planele sunt paralele.', why: 'ambele au direcțiile celor două drepte, care nu sunt paralele.', truth: true, check: () => [1, 2, 3].every((h) => linePar([0, 0, 5], [1, 0, 5], level(h)) && linePar([0, 0, 7], [0, 1, 7], level(h))) && planePar(level(1), level(2)) },
  ], 4)
}

/** p. 129, ex. 10 */
export function cmPyramidMidPlane(rng: Rng): Made {
  const a = 2 * int(rng, 2, 25), b = 2 * int(rng, 1, 25)
  return {
    text: `Piramida $VABCD$ are baza dreptunghiul $ABCD$, cu $AB = ${a}$ cm și $BC = ${b}$ cm. Punctele $M$, $N$, $P$ sunt mijloacele muchiilor $VA$, $VB$, $VC$, iar $Q = VD \\cap (MNP)$. Arătați că $Q$ este mijlocul lui $VD$ și calculați perimetrul și aria patrulaterului $MNPQ$.`,
    solution: lines(
      '$MN \\parallel AB$ și $NP \\parallel BC$, deci $(MNP) \\parallel (ABC)$. Planul $(VAD)$ taie planele paralele după drepte paralele: $MQ \\parallel AD$. Cum $M$ este mijlocul lui $VA$, $Q$ este mijlocul lui $VD$.',
      `$MNPQ$ este dreptunghi cu laturile $${a / 2}$ cm și $${b / 2}$ cm: $P_{MNPQ} = ${a + b}$ cm, $A_{MNPQ} = ${(a * b) / 4}\\text{ cm}^2$.`,
    ),
    noFig: true,
    verify: () => {
      const V: P = [1, 2, 9], A: P = [0, 0, 0], B: P = [a, 0, 0], C: P = [a, b, 0], D: P = [0, b, 0]
      const [M, N, R, Q] = [mid(V, A), mid(V, B), mid(V, C), mid(V, D)]
      return toPlane(Q, [M, N, R]) < 1e-8 && close(perimeter(M, N, R, Q), a + b) && close(area(M, N, R) + area(M, R, Q), (a * b) / 4)
    },
  }
}

/** p. 130, ex. 12 */
export function cmTetraRatios(rng: Rng): Made {
  const n = int(rng, 3, 6), m = int(rng, 1, n - 1)
  if (gcd(m, n) !== 1) return cmTetraRatios(rng)
  const [a, b, c] = sides(rng, 2, 8, n)
  const p = ((a + b + c) * m) / n
  return {
    text: `Fie tetraedrul $ABCD$, cu $BC = ${a}$ cm, $CD = ${b}$ cm, $BD = ${c}$ cm, și punctele $E \\in AB$, $F \\in AC$, $G \\in AD$ astfel încât $\\frac{AE}{AB} = ${frac(m, n)}$, $\\frac{AF}{FC} = ${frac(m, n - m)}$ și $\\frac{GD}{AD} = ${frac(n - m, n)}$. Arătați că $(EFG) \\parallel (BCD)$ și calculați perimetrul triunghiului $EFG$.`,
    solution: lines(
      `Din $\\frac{AF}{FC} = ${frac(m, n - m)}$ rezultă $\\frac{AF}{AC} = ${frac(m, n)}$, iar din $\\frac{GD}{AD} = ${frac(n - m, n)}$ rezultă $\\frac{AG}{AD} = 1 - \\frac{GD}{AD} = ${frac(m, n)}$. Deci $\\frac{AE}{AB} = \\frac{AF}{AC} = \\frac{AG}{AD} = ${frac(m, n)}$.`,
      'Din reciproca teoremei lui Thales, $EF \\parallel BC$ și $FG \\parallel CD$, deci $(EFG) \\parallel (BCD)$.',
      `$\\triangle EFG \\sim \\triangle BCD$ cu raportul $${frac(m, n)}$: $P_{EFG} = ${frac(m, n)} \\cdot ${a + b + c} = ${p}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const B: P = [0, 0, 0], C: P = [a, 0, 0], D = apex(a, b, c), A: P = [2, 3, 9]
      const E = along(A, B, m / n), F = along(A, C, m / (m + (n - m))), G = along(D, A, (n - m) / n)
      return planePar([E, F, G], [B, C, D]) && close(perimeter(E, F, G), p)
    },
  }
}

/** p. 130, ex. 13 */
export function cmTwoParallelograms(rng: Rng): Made {
  const x = int(rng, 3, 40), y = int(rng, 3, 40)
  return {
    text: `Paralelogramele $ABCD$ și $ABEF$, situate în plane diferite, au centrele $O$, respectiv $O'$, iar $M$ și $N$ sunt mijloacele laturilor $AF$, respectiv $BE$. Se știe că $AB = ${x}$ cm și $FD = ${y}$ cm. Arătați că $(BEC) \\parallel (AFD)$, $OO' \\parallel (BEC)$ și $(OMN) \\parallel (DCE)$, apoi calculați $OO'$ și $MN$.`,
    solution: lines(
      '$BC \\parallel AD$ și $BE \\parallel AF$, deci $(BEC) \\parallel (AFD)$.',
      `$OO'$ este linie mijlocie în $\\triangle BDF$: $OO' \\parallel DF$ și $OO' = ${frac(y, 2)}$ cm. Cum $CDFE$ este paralelogram, $OO' \\parallel CE \\subset (BEC)$, deci $OO' \\parallel (BEC)$.`,
      `$MN \\parallel AB$ și $MN = AB = ${x}$ cm, iar $AB \\parallel CD$. Deci $MN \\parallel CD$ și $OO' \\parallel CE$: $(OMN) \\parallel (DCE)$.`,
    ),
    noFig: true,
    verify: () => {
      const A: P = [0, 0, 0], B: P = [x, 0, 0], D: P = [1, y * 0.6, 0], F: P = [1, 0, y * 0.8], C = add(B, D), E = add(B, F)
      const [O, O1, M, N] = [mid(A, C), mid(A, E), mid(A, F), mid(B, E)]
      return planePar([B, E, C], [A, F, D]) && linePar(O, O1, [B, E, C]) && planePar([O, M, N], [D, C, E]) && close(dist(O, O1), dist(F, D) / 2) && close(dist(F, D), y) && close(dist(M, N), x)
    },
  }
}

/** p. 130, ex. 14 */
export function cmPrismPlanes(rng: Rng): Made {
  const [s, x, d] = rightTriangle(rng, 75)
  const b = int(rng, 2, 2 * s - 1)
  return {
    text: `Prisma triunghiulară dreaptă $ABCA'B'C'$ are $AC = BC = ${s}$ cm, $AB = ${b}$ cm și $AA' = ${2 * x}$ cm, iar $M$, $N$, $P$ sunt mijloacele muchiilor $AA'$, $BB'$, respectiv $CC'$. Arătați că $(ABP) \\parallel (MNC')$ și calculați perimetrul triunghiului $ABP$.`,
    solution: lines(
      "$MN \\parallel AB$ și $BP \\parallel NC'$ ($BNC'P$ este paralelogram), deci două drepte concurente din $(ABP)$ sunt paralele cu $(MNC')$: planele sunt paralele.",
      `$AP = BP = \\sqrt{${s}^2 + ${x}^2} = ${d}$ cm, deci $P_{ABP} = ${b} + 2 \\cdot ${d} = ${b + 2 * d}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const A: P = [0, 0, 0], B: P = [b, 0, 0], C: P = [b / 2, Math.sqrt(s * s - (b * b) / 4), 0], up = (p: P, z: number): P => [p[0], p[1], z]
      const Q = up(C, x)
      return planePar([A, B, Q], [up(A, x), up(B, x), up(C, 2 * x)]) && close(perimeter(A, B, Q), b + 2 * d)
    },
  }
}

/** p. 130, ex. 15 */
export function cmThreeCentroids(rng: Rng): Made {
  const [a, b, c] = sides(rng, 2, 15, 3)
  const s = (a + b + c) / 3
  return {
    text: `În tetraedrul $ABCD$, cu $BC = ${a}$ cm, $CD = ${b}$ cm și $BD = ${c}$ cm, fie $G_1$, $G_2$, $G_3$ centrele de greutate ale triunghiurilor $ABC$, $ACD$, respectiv $ADB$. Arătați că $(G_1G_2G_3) \\parallel (BCD)$, calculați perimetrul triunghiului $G_1G_2G_3$ și raportul ariilor triunghiurilor $G_1G_2G_3$ și $BCD$.`,
    solution: lines(
      'Fie $M$, $N$ mijloacele lui $BC$, $CD$. $\\frac{AG_1}{AM} = \\frac{AG_2}{AN} = \\frac{2}{3}$, deci $G_1G_2 \\parallel MN$ și $G_1G_2 = \\frac{2}{3}MN = \\frac{BD}{3}$. Analog pentru celelalte laturi, deci $(G_1G_2G_3) \\parallel (BCD)$.',
      `Triunghiurile sunt asemenea cu raportul $\\frac{1}{3}$: $P_{G_1G_2G_3} = ${s}$ cm, iar raportul ariilor este $\\frac{1}{9}$.`,
    ),
    noFig: true,
    verify: () => {
      const B: P = [0, 0, 0], C: P = [a, 0, 0], D = apex(a, b, c), A: P = [2, 3, 9]
      const g: Tri = [centroid(A, B, C), centroid(A, C, D), centroid(A, D, B)]
      return planePar(g, [B, C, D]) && close(perimeter(...g), s) && close(area(...g) / area(B, C, D), 1 / 9)
    },
  }
}

/** p. 130, ex. 16 */
export function cmSectionParallelogram(rng: Rng): Made {
  const n = int(rng, 3, 6), m = int(rng, 1, n - 1)
  if (gcd(m, n) !== 1) return cmSectionParallelogram(rng)
  const x = n * int(rng, 2, 9), y = n * int(rng, 2, 9)
  const mn = (x * (n - m)) / n, np = (y * m) / n
  return {
    text: `Punctele $A$, $B$, $C$, $D$ sunt necoplanare, $AB = ${x}$ cm, $CD = ${y}$ cm, iar $M \\in AD$ cu $\\frac{AM}{AD} = ${frac(m, n)}$. Planul prin $M$ paralel cu $AB$ și $CD$ taie $DB$, $BC$, $CA$ în $N$, $P$, respectiv $Q$. Arătați că $MNPQ$ este paralelogram și calculați-i perimetrul.`,
    solution: lines(
      'Planul $(ABD)$ conține $AB \\parallel (MNP)$, deci $MN \\parallel AB$; analog $PQ \\parallel AB$, iar $NP \\parallel CD \\parallel MQ$. Deci $MNPQ$ este paralelogram.',
      `$\\frac{MN}{AB} = \\frac{DM}{DA} = ${frac(n - m, n)}$, deci $MN = ${mn}$ cm; $\\frac{NP}{CD} = \\frac{BN}{BD} = \\frac{AM}{AD} = ${frac(m, n)}$, deci $NP = ${np}$ cm.`,
      show(`P_{MNPQ} = 2 \\cdot (${mn} + ${np}) = ${2 * (mn + np)}\\text{ cm}`),
    ),
    noFig: true,
    verify: () => {
      const A: P = [0, 0, 0], B: P = [x, 0, 0], C: P = [2, 4, 0], D: P = [2, 4, y]
      const t = m / n
      const M = along(A, D, t), N = along(B, D, t), R = along(B, C, t), Q = along(A, C, t)
      return toPlane(Q, [M, N, R]) < 1e-8 && linePar(A, B, [M, N, R]) && linePar(C, D, [M, N, R]) && close(perimeter(M, N, R, Q), 2 * (mn + np))
    },
  }
}

/** p. 130, ex. 17 */
export function cmParallelSegments(rng: Rng): Made {
  const a = int(rng, 2, 30), b = int(rng, 2, 30), c = int(rng, 2, 30)
  return {
    text: `Prin vârfurile triunghiului $ABC$ se duc dreptele paralele $AA'$, $BB'$, $CC'$, cu $A'$, $B'$, $C'$ de aceeași parte a planului $(ABC)$, $AA' = ${a}$ cm, $BB' = ${b}$ cm, $CC' = ${c}$ cm. Fie $G$, $G'$ centrele de greutate ale triunghiurilor $ABC$, $A'B'C'$ și $M$, $M'$ mijloacele segmentelor $AB$, $A'B'$. Arătați că $MM' \\parallel BB'$ și $GG' \\parallel (ABB')$, apoi calculați $MM'$ și $GG'$.`,
    solution: lines(
      `$MM'$ este linia mijlocie a trapezului (sau paralelogramului) $ABB'A'$: $MM' \\parallel BB'$ și $MM' = \\frac{${a} + ${b}}{2} = ${frac(a + b, 2)}$ cm.`,
      "În $MM'C'C$, punctele $G \\in CM$ și $G' \\in C'M'$ împart laturile în același raport $2:1$, deci $GG' \\parallel MM' \\subset (ABB')$.",
      show(`GG' = \\frac{CC' + 2 \\cdot MM'}{3} = \\frac{${a} + ${b} + ${c}}{3} = ${frac(a + b + c, 3)}\\text{ cm}`),
    ),
    noFig: true,
    verify: () => {
      const A: P = [0, 0, 0], B: P = [7, 0, 0], C: P = [2, 5, 0]
      const [A1, B1, C1]: P[] = [[0, 0, a], [7, 0, b], [2, 5, c]]
      const [G, G1, M, M1] = [centroid(A, B, C), centroid(A1, B1, C1), mid(A, B), mid(A1, B1)]
      return parallel(sub(M1, M), sub(B1, B)) && linePar(G, G1, [A, B, B1]) && close(dist(M, M1), (a + b) / 2) && close(dist(G, G1), (a + b + c) / 3)
    },
  }
}

/** p. 130, ex. 18 */
export function cmCubeMidPlanes(rng: Rng): Made {
  const a = 2 * int(rng, 1, 40)
  return {
    text: `Fie cubul $ABCDA'B'C'D'$ cu muchia de ${a} cm, iar $M$, $N$, $P$ mijloacele muchiilor $BC$, $B'C'$, respectiv $A'D'$. Arătați că $(A'BN) \\parallel (C'PM)$ și calculați perimetrul triunghiului $A'BN$.`,
    solution: lines(
      "$A'N \\parallel PC'$ ($A'NC'P$ este paralelogram) și $BN \\parallel MC'$ ($BMC'N$ este paralelogram), deci $(A'BN) \\parallel (C'PM)$.",
      show(`A'B = ${surd(a, 1, 2)}\\text{ cm}, \\qquad A'N = BN = \\sqrt{${a * a} + ${(a * a) / 4}} = ${surd(a, 2, 5)}\\text{ cm}`),
      show(`P_{A'BN} = ${surd(a, 1, 2)} + ${surd(a, 1, 5)} \\text{ (cm)}`),
    ),
    noFig: true,
    verify: () => {
      const p = boxPts(a, a, a)
      const [M, N, Q] = [mid(pt(p, 'B'), pt(p, 'C')), mid(pt(p, "B'"), pt(p, "C'")), mid(pt(p, "A'"), pt(p, "D'"))]
      return planePar([pt(p, "A'"), pt(p, 'B'), N], [pt(p, "C'"), Q, M]) && close(perimeter(pt(p, "A'"), pt(p, 'B'), N), a * (Math.SQRT2 + Math.sqrt(5)))
    },
  }
}

/** p. 130, ex. 19 */
export function cmCuboidDiagonal(rng: Rng): Made {
  const [a, b, c, d] = pick(rng, [[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [3, 4, 12, 13]])
  const k = int(rng, 1, 6)
  const [x, y, z] = shuffle(rng, [a * k, b * k, c * k])
  return {
    text: `Fie paralelipipedul dreptunghic $ABCDA'B'C'D'$ cu $AB = ${x}$ cm, $BC = ${y}$ cm și $AA' = ${z}$ cm. Arătați că $(A'BD) \\parallel (CB'D')$. Dacă $AC'$ intersectează aceste plane în $G_1$, respectiv $G_2$, calculați $AG_1$ și $G_1G_2$.`,
    solution: lines(
      "$BD \\parallel B'D'$ și $A'B \\parallel D'C$, deci $(A'BD) \\parallel (CB'D')$.",
      "Cu $O = AC \\cap BD$: $G_1 = AC' \\cap A'O$ și $\\triangle G_1AO \\sim \\triangle G_1C'A'$, deci $\\frac{AG_1}{G_1C'} = \\frac{AO}{A'C'} = \\frac{1}{2}$. Analog pentru $G_2$, așadar $AG_1 = G_1G_2 = G_2C'$.",
      show(`AC' = \\sqrt{${x}^2 + ${y}^2 + ${z}^2} = ${d * k}\\text{ cm}, \\qquad AG_1 = G_1G_2 = \\frac{AC'}{3} = ${frac(d * k, 3)}\\text{ cm}`),
    ),
    noFig: true,
    verify: () => {
      const p = boxPts(x, y, z)
      const s: Tri = planeIn(p, "A'BD"), t: Tri = planeIn(p, "CB'D'")
      const G1 = centroid(...s), G2 = centroid(...t)
      return planePar(s, t) && parallel(G1, pt(p, "C'")) && parallel(G2, pt(p, "C'")) && close(len(G1), (d * k) / 3) && close(dist(G1, G2), (d * k) / 3)
    },
  }
}

/** p. 130, ex. 20: a section of a regular tetrahedron parallel to (AEF) */
export function cmTetraSection(rng: Rng): Made {
  const t = int(rng, 1, 15), a = 8 * t
  return {
    text: `Fie $ABCD$ un tetraedru regulat cu $AB = ${a}$ cm și $E$, $F$, $M$ mijloacele segmentelor $BC$, $BD$, respectiv $EC$. Planul prin $M$ paralel cu $(AEF)$ taie muchiile $BD$, $AD$, $AC$ în $N$, $P$, $Q$. a) Arătați că $PQ = EF$. b) Calculați aria patrulaterului $MNPQ$.`,
    solution: lines(
      `a) Planele paralele sunt tăiate după drepte paralele: $MN \\parallel EF$, $NP \\parallel AF$, $MQ \\parallel AE$. $MQ$ este linie mijlocie în $\\triangle AEC$, deci $Q$ este mijlocul lui $AC$; la fel, $P$ este mijlocul lui $AD$. Atunci $PQ = \\frac{CD}{2} = EF = ${4 * t}$ cm.`,
      `b) $MN = \\frac{3}{4} CD = ${6 * t}$ cm, $MQ = \\frac{AE}{2} = ${surd(2 * t, 1, 3)}$ cm, $NP = \\frac{AF}{2} = ${surd(2 * t, 1, 3)}$ cm: $MNPQ$ este trapez isoscel.`,
      show(`h = \\sqrt{${12 * t * t} - ${t * t}} = ${surd(t, 1, 11)}\\text{ cm}, \\qquad A_{MNPQ} = \\frac{(${6 * t} + ${4 * t}) \\cdot ${surd(t, 1, 11)}}{2} = ${surd(5 * t * t, 1, 11)}\\text{ cm}^2`),
    ),
    noFig: true,
    verify: () => {
      const B: P = [0, 0, 0], C: P = [a, 0, 0], D: P = [a / 2, (a * Math.sqrt(3)) / 2, 0], A: P = [a / 2, (a * Math.sqrt(3)) / 6, a * Math.sqrt(2 / 3)]
      const E = mid(B, C), F = mid(B, D), M = mid(E, C), N = along(B, D, 0.75), R = mid(A, D), Q = mid(A, C)
      return planePar([M, N, R], [A, E, F]) && toPlane(Q, [M, N, R]) < 1e-8 && close(dist(R, Q), dist(E, F)) && close(area(M, N, R) + area(M, R, Q), 5 * t * t * Math.sqrt(11))
    },
  }
}

/** p. 130, ex. 21 */
export function cmPrismSquareFaces(rng: Rng): Made {
  const a = 4 * int(rng, 1, 20)
  return {
    text: `Prisma triunghiulară regulată $ABCA'B'C'$ are fețele laterale pătrate și $AB = ${a}$ cm. Fie $O$ centrul feței $BCC'B'$ și $M$, $N$, $P$ mijloacele muchiilor $AA'$, $CC'$, respectiv $BC$. Arătați că $OA' \\parallel (MNP)$ și $(A'BC') \\parallel (MNP)$, apoi calculați perimetrul triunghiului $MNP$.`,
    solution: lines(
      "$MN \\parallel A'C'$ și $NP \\parallel BC'$, deci $(MNP) \\parallel (A'BC')$. Cum $OA' \\subset (A'BC')$ ($O$ este mijlocul lui $BC'$), rezultă $OA' \\parallel (MNP)$.",
      `$MN = AC = ${a}$ cm, $NP = \\frac{BC'}{2} = ${surd(a, 2, 2)}$ cm, $MP = \\sqrt{AM^2 + AP^2} = \\sqrt{${(a * a) / 4} + ${(3 * a * a) / 4}} = ${a}$ cm.`,
      show(`P_{MNP} = ${2 * a} + ${surd(a, 2, 2)}\\text{ (cm)}`),
    ),
    noFig: true,
    verify: () => {
      const s = prism3(a, a)
      const [O, M, N, Q] = [mid(s.B, s.C1), mid(s.A, s.A1), mid(s.C, s.C1), mid(s.B, s.C)]
      return linePar(O, s.A1, [M, N, Q]) && planePar([s.A1, s.B, s.C1], [M, N, Q]) && close(perimeter(M, N, Q), 2 * a + (a * Math.SQRT2) / 2)
    },
  }
}

/** p. 131, ex. 22 */
export function cmCylinderRectangle(rng: Rng): Made {
  let [x, y, d] = rightTriangle(rng, 100)
  if (d % 2) [x, y, d] = [2 * x, 2 * y, 2 * d]
  return {
    text: `$AA'$, $BB'$, $CC'$, $DD'$ sunt generatoare ale unui cilindru circular drept cu raza de ${d / 2} cm, iar $ABCD$ este un dreptunghi înscris în cercul bazei, cu $AB = ${x}$ cm. Arătați că $(AA'D') \\parallel (BCC')$ și $(ABB') \\parallel (CC'D)$, apoi calculați distanțele dintre aceste plane paralele.`,
    solution: lines(
      "$AD \\parallel BC$ și $AA' \\parallel BB'$, deci $(AA'D') \\parallel (BCC')$. La fel, $AB \\parallel CD$ și $BB' \\parallel CC'$, deci $(ABB') \\parallel (CC'D)$.",
      `Diagonala dreptunghiului este diametru: $BC = \\sqrt{${d}^2 - ${x}^2} = ${y}$ cm. Distanța dintre $(AA'D')$ și $(BCC')$ este $AB = ${x}$ cm, iar dintre $(ABB')$ și $(CC'D)$ este $BC = ${y}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const A: P = [-x / 2, -y / 2, 0], B: P = [x / 2, -y / 2, 0], C: P = [x / 2, y / 2, 0], D: P = [-x / 2, y / 2, 0], up = (p: P): P => [p[0], p[1], 5]
      const s: Tri = [A, up(A), up(D)], t: Tri = [B, C, up(C)], u: Tri = [A, B, up(B)], v: Tri = [C, up(C), D]
      return close(len(A), d / 2) && planePar(s, t) && planePar(u, v) && close(toPlane(A, t), x) && close(toPlane(A, v), y)
    },
  }
}

/** p. 131, ex. 23 */
export function cmCylinderSquare(rng: Rng): Made {
  const R = int(rng, 2, 25), h = int(rng, 2, 25)
  return {
    text: `$AA'$, $BB'$, $CC'$, $DD'$ sunt generatoare ale unui cilindru circular drept cu raza de ${R} cm și generatoarea de ${h} cm, iar $AB$ și $CD$ sunt diametre perpendiculare. Arătați că $(ACC') \\parallel (BDD')$, calculați distanța dintre aceste plane și aria patrulaterului $ACC'A'$.`,
    solution: lines(
      "$ACBD$ este pătrat, deci $AC \\parallel BD$; cum și $CC' \\parallel DD'$, rezultă $(ACC') \\parallel (BDD')$.",
      `Distanța dintre plane este latura pătratului: $AD = R\\sqrt{2} = ${surd(R, 1, 2)}$ cm. $ACC'A'$ este dreptunghi: $A = AC \\cdot CC' = ${surd(R * h, 1, 2)}\\text{ cm}^2$.`,
    ),
    noFig: true,
    verify: () => {
      const A: P = [-R, 0, 0], B: P = [R, 0, 0], C: P = [0, R, 0], D: P = [0, -R, 0], up = (p: P): P => [p[0], p[1], h]
      const s: Tri = [A, C, up(C)]
      return planePar(s, [B, D, up(D)]) && close(toPlane(B, s), R * Math.SQRT2) && close(dist(A, C) * h, R * h * Math.SQRT2)
    },
  }
}

/** p. 131, ex. 25 */
export function cmCuboidCentres(rng: Rng): Made {
  const [a, h, d] = rightTriangle(rng, 100)
  const b = int(rng, 2, 30)
  return {
    text: `În paralelipipedul dreptunghic $ABCDA'B'C'D'$, cu $AB = ${a}$ cm, $BC = ${b}$ cm și $AA' = ${h}$ cm, punctele $O$, $P$, $Q$ sunt centrele fețelor $ABCD$, $A'B'C'D'$, respectiv $BB'C'C$. Arătați că $(ADP) \\parallel (OB'C')$ și $(OPQ) \\parallel (ABB')$, apoi calculați perimetrul triunghiului $OPQ$ și distanța dintre planele $(OPQ)$ și $(ABB')$.`,
    solution: lines(
      "$AP \\parallel OC'$ și $DP \\parallel OB'$ (din dreptunghiurile $ACC'A'$ și $BDD'B'$), deci $(ADP) \\parallel (OB'C')$. $OP \\parallel AA'$ și $OQ \\parallel AB'$, deci $(OPQ) \\parallel (ABB')$.",
      `$OP = ${h}$ cm, $OQ = \\frac{AB'}{2}$ și $PQ = \\frac{A'B}{2}$, cu $AB' = A'B = \\sqrt{${a}^2 + ${h}^2} = ${d}$ cm: $P_{OPQ} = ${h} + ${d} = ${h + d}$ cm.`,
      `Distanța dintre plane este $\\frac{BC}{2} = ${frac(b, 2)}$ cm.`,
    ),
    noFig: true,
    verify: () => {
      const p = boxPts(a, b, h)
      const O = mid(pt(p, 'A'), pt(p, 'C')), Q = mid(pt(p, 'B'), pt(p, "C'")), R = mid(pt(p, "A'"), pt(p, "C'"))
      const side = planeIn(p, "ABB'")
      return planePar([pt(p, 'A'), pt(p, 'D'), R], [O, pt(p, "B'"), pt(p, "C'")]) && planePar([O, R, Q], side) && close(perimeter(O, R, Q), h + d) && close(toPlane(O, side), b / 2)
    },
  }
}

/** p. 131, ex. 26 */
export function cmCubeSquare(rng: Rng): Made {
  const a = 2 * int(rng, 1, 60)
  return {
    text: `Fie cubul $ABCDA'B'C'D'$ cu muchia de ${a} cm, iar $O$, $P$, $Q$, $R$ centrele fețelor $ABCD$, $BCC'B'$, $A'B'C'D'$, respectiv $ADD'A'$. Arătați că $OPQR$ este pătrat și calculați-i perimetrul și aria.`,
    solution: lines(
      "$OP$ este linie mijlocie în $\\triangle BDC'$, deci $OP = \\frac{DC'}{2}$; la fel, celelalte laturi sunt jumătăți din diagonale de fețe: $OP = PQ = QR = RO$. $OQ \\parallel AA'$, $RP \\parallel AB$ și $OQ = RP = AB$: diagonalele sunt egale, deci $OPQR$ este pătrat.",
      show(`OP = \\frac{AB\\sqrt{2}}{2} = ${surd(a, 2, 2)}\\text{ cm}, \\quad P = ${surd(2 * a, 1, 2)}\\text{ cm}, \\quad A = ${(a * a) / 2}\\text{ cm}^2`),
    ),
    noFig: true,
    verify: () => {
      const p = boxPts(a, a, a)
      const c = (x: string, y: string) => mid(pt(p, x), pt(p, y))
      const [O, K, Q, R] = [c('A', 'C'), c('B', "C'"), c("A'", "C'"), c('A', "D'")]
      return toPlane(R, [O, K, Q]) < 1e-8 && close(perimeter(O, K, Q, R), 2 * a * Math.SQRT2) && close(dist(O, Q), dist(K, R)) && close(area(O, K, Q) + area(O, Q, R), (a * a) / 2)
    },
  }
}

/** p. 131, ex. 27 */
export function cmPrismRoof(rng: Rng): Made {
  for (;;) {
    const ab = int(rng, 4, 40), m = int(rng, 1, 12), p = int(rng, 1, 12)
    const ef = (ab * m) / (m + p)
    if (m === p || !clean(ef)) continue
    const h = Math.max(m, p) + int(rng, 1, 9)
    return {
      text: `Prisma triunghiulară dreaptă $ABCA'B'C'$ are $AB = ${ab}$ cm și $AA' = ${h}$ cm. Pe muchiile $AA'$, $BB'$, $CC'$ se iau punctele $M$, $N$, $P$ cu $AM = BN = ${m}$ cm și $CP = ${p}$ cm. Fie $E = AP \\cap CM$ și $F = BP \\cap CN$. Arătați că $EF \\parallel (ABB')$ și calculați $EF$.`,
      solution: lines(
        '$MN \\parallel AB$ ($ABNM$ este dreptunghi). Planele $(CMN)$ și $(ABP)$ se intersectează după $EF$ și conțin dreptele paralele $MN$, $AB$: din teorema acoperișului, $EF \\parallel AB$, deci $EF \\parallel (ABB\')$.',
        `$\\triangle AEM \\sim \\triangle PEC$: $\\frac{ME}{EC} = \\frac{AM}{CP} = ${frac(m, p)}$, deci $\\frac{CE}{CM} = ${frac(p, m + p)}$.`,
        show(`EF = MN \\cdot \\frac{CE}{CM} = ${ab} \\cdot ${frac(p, m + p)} = ${dec((ab * p) / (m + p))}\\text{ cm}`),
      ),
      noFig: true,
      verify: () => {
        const A: P = [0, 0, 0], B: P = [ab, 0, 0], C: P = [3, 6, 0], up = (q: P, z: number): P => [q[0], q[1], z]
        const M = up(A, m), N = up(B, m), Q = up(C, p)
        // E on AP and on CM
        const t = m / (m + p)
        const E = along(A, Q, t), F = along(B, Q, t)
        const onCM = parallel(sub(E, C), sub(M, C)) && parallel(sub(F, C), sub(N, C))
        return onCM && linePar(E, F, [A, B, up(B, h)]) && close(dist(E, F), Math.round(((ab * p) / (m + p)) * 100) / 100)
      },
    }
  }
}

export const KINDS: Kind8[] = [
  {
    id: 'viii-cm-line-plane', label: 'Dreaptă paralelă cu un plan', topic: 'Geometrie',
    forms: {
      1: [cmLinePosPrism, cmLinePosCube, cmMidlinePlane, cmLinePosPyramid, cmPrismMidpoints, cmSkewMidpoints, cmIsoAltitudes, cmConeDiameters],
      2: [cmThalesPlane, cmThalesRectangle, cmCubeDiagonals, cmPrismTrapezoid, cmHexSquare, cmFaceCentroids, cmLineTruth, cmTetraParallel, cmRightPrismMid, cmPyramidFeet, cmRoofLines, cmParallelogramPoint, cmConeArcs, cmCylinderDiameters],
      3: [cmCubePlaneLine, cmCubeCentroid, cmPrismCentre, cmPrismThreeMid, cmConeMidGenerator],
    },
  },
  {
    id: 'viii-cm-parallel-planes', label: 'Plane paralele', topic: 'Geometrie',
    forms: {
      1: [cmTrapParallelogram, cmCubePlanes, cmMidPlane, cmHexPrismPlanes, cmConeSection, cmCylinderAngle],
      2: [cmPlaneTruth, cmPyramidMidPlane, cmTetraRatios, cmTwoParallelograms, cmPrismPlanes, cmThreeCentroids, cmSectionParallelogram, cmParallelSegments, cmCubeMidPlanes, cmCuboidDiagonal, cmTetraSection, cmPrismSquareFaces, cmCylinderRectangle, cmCylinderSquare],
      3: [cmCuboidCentres, cmCubeSquare, cmPrismRoof],
    },
  },
]
