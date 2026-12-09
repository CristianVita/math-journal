// Grade VII geometry after the workbook "cu puișorul", photographed by the user on 5–6 December 2026
// (`clasa7\Culegerea cu puisorul\Geometrie\7 Asemanarea triunghiurilor (p. 81-91)\7.3 Triunghiuri asemenea, …`,
// answers p. 129): lesson 7.3, similar triangles, the fundamental theorem of similarity, the ratio of the areas,
// practical applications (pp. 84–86, ex. 1–42). One new kind, `vii-similar-triangles` (the older `vii-thales` of
// generators.ts keeps its DE ∥ BC with EC, DE and the perimeter of ADE; none of these repeats it).
// Levels by the book's stars: * ex. 1–4 (level 1: ex. 1, 2, 3 a and b, 4); ** ex. 5–23 (level 2: ex. 6, 7, 9,
// 15 with 20, 17, 18); *** ex. 24–42 (level 3: ex. 16, which the book marks ** but whose answer needs Pythagoras,
// 25 with 28, 26, 27 with 29, 37, 41 as a computation with a general AD/DC).
// Left out: ex. 5 (the configuration and the computation of ex. 3 b), ex. 10 (the crossed triangles of ex. 6, at B),
// ex. 8, 11, 12, 13, 19, 21 (to keep six forms a level: 12 is the bisector-and-parallel of ex. 37, 19 the inscribed
// square of ex. 25, 13 and 21 ratios of areas as in ex. 9, 18 and 20), ex. 14 (Pythagoras on the enlargement of
// ex. 7), ex. 22–23 (the common tangent of two circles: chapter "Cercul"), ex. 34–35 and 39 (the parallel through the
// intersection of the diagonals of a trapezoid), and the proofs ex. 24, 30–33, 36, 38, 40, 42.
// Book errors: none in the exercises used (all answers recomputed: 1, 2, 3, 4, 6, 7, 9, 15, 16, 17, 18, 20, 25–29,
// 37, 41).
// Figures: every form draws its own, from the statement's numbers, except ex. 29 (`noFig`: no figure in the book,
// drawing it is the student's task). Each form names its exercise.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { frac, gcd, int, pick, rootParts, surd, type Rng } from './tex'
import { close, lines } from './grade7puisor5'
import { along, meet, mid, plane, type Fig, type Pt } from '../models/figure'

/** 12, 7{,}5 */
const fmt = (x: number) => {
  const r = Math.round(x * 100) / 100
  return Number.isInteger(r) ? `${r}` : `${r}`.replace('.', '{,}')
}
/** at most two decimals */
const nice = (x: number) => Math.abs(Math.round(x * 100) - x * 100) < 1e-7
/** p/q as a decimal when it has at most two decimals, else as a fraction (p, q whole) */
const num = (p: number, q = 1) => (nice(p / q) ? fmt(p / q) : frac(p, q))
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
/** the area of a polygon (shoelace) */
const area = (...q: Pt[]) => Math.abs(q.reduce((s, p, i) => {
  const r = q[(i + 1) % q.length]
  return s + p[0] * r[1] - r[0] * p[1]
}, 0)) / 2
const T = (s: string) => `\\triangle ${s}`
const SIM = (a: string, b: string) => `\\triangle ${a} \\sim \\triangle ${b}`
const P = (s: string) => `\\mathcal{P}_{\\triangle ${s}}`
const PQ = (s: string) => `\\mathcal{P}_{${s}}`
const AT = (s: string) => `\\mathcal{A}_{\\triangle ${s}}`
const AQ = (s: string) => `\\mathcal{A}_{${s}}`
const cm2 = '\\text{ cm}^2'

/** the vertices of a triangle with BC = a, CA = b, AB = c: B and C on the bottom line */
function tri(a: number, b: number, c: number): Record<'A' | 'B' | 'C', Pt> {
  const x = (c * c - b * b + a * a) / (2 * a)
  return { A: [x, Math.sqrt(Math.max(c * c - x * x, 0))], B: [0, 0], C: [a, 0] }
}
/** three sides that make a triangle which is not too flat */
const fair = (a: number, b: number, c: number) => a + b > 1.3 * c && a + c > 1.3 * b && b + c > 1.3 * a && Math.max(a, b, c) <= 2.5 * Math.min(a, b, c)
/** three different whole sides of a fair triangle */
function sides(rng: Rng, lo: number, hi: number): [number, number, number] {
  let a: number, b: number, c: number
  do { [a, b, c] = [int(rng, lo, hi), int(rng, lo, hi), int(rng, lo, hi)] } while (!fair(a, b, c) || new Set([a, b, c]).size < 3)
  return [a, b, c]
}
/** two different coprime factors up to `hi`, the larger at most three times the smaller */
function ratio(rng: Rng, hi = 5): [number, number] {
  let m: number, n: number
  do { [m, n] = [int(rng, 1, hi), int(rng, 1, hi)] } while (m === n || gcd(m, n) !== 1 || Math.max(m, n) > 3 * Math.min(m, n))
  return [m, n]
}
/** two triangles side by side, the second `k` times the first; the names as apex, left, right ("ABC": A on top) */
function pair(abc: [number, number, number], k: number, first: string, second: string): Fig {
  const t = tri(...abc)
  const x0 = Math.min(0, t.A[0]), x1 = Math.max(abc[0], t.A[0])
  const dx = x1 + 0.3 * (x1 - x0) * Math.max(1, k) - k * x0
  const q = (p: Pt): Pt => [dx + k * p[0], k * p[1]]
  const [a1, b1, c1] = first, [a2, b2, c2] = second
  return plane({ [a1]: t.A, [b1]: t.B, [c1]: t.C, [a2]: q(t.A), [b2]: q(t.B), [c2]: q(t.C) }, 250, { s: `${a1}-${b1}-${c1}-${a1} ${a2}-${b2}-${c2}-${a2}` })
}
/** a coefficient in front of a letter: 1 is not written */
const co = (n: number) => (n === 1 ? '' : String(n))
/** a factor in front of a bracket: 1 is not written */
const times = (n: number) => (n === 1 ? '' : `${n} \\cdot `)
const WORD: Record<number, string> = { 2: 'două', 3: 'trei', 4: 'patru', 5: 'cinci' }

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 84, ex. 1: the perimeter of one of two similar triangles */
export function similarPerimeter(rng: Rng): Made {
  const [x, y, z] = sides(rng, 2, 9) // BC, AC, AB of the pattern triangle
  const [m, n] = ratio(rng, 4)
  const [AB, BC, AC, MN, NP, MP] = [m * z, m * x, m * y, n * z, n * x, n * y]
  const k = frac(m, n), pA = AB + BC + AC, pM = MN + NP + MP
  const fig = pair([x, y, z], n / m, 'ABC', 'MNP')
  const why = [
    `Din $${SIM('ABC', 'MNP')}$, laturile corespunzătoare sunt proporționale: $\\frac{AB}{MN} = \\frac{BC}{NP} = \\frac{AC}{MP} = k$.`,
    `Raportul de asemănare este $k = \\frac{AB}{MN} = \\frac{${AB}}{${MN}} = ${k}$.`,
  ]
  const verify = () => close(AB / MN, BC / NP) && close(AB / MN, AC / MP) && close(pA / pM, m / n)
  if (rng() < 0.5) {
    return {
      text: `Dacă $ABC$ și $MNP$ sunt două triunghiuri asemenea, $${SIM('ABC', 'MNP')}$, cu $AB = ${AB}$ cm, $AC = ${AC}$ cm, $MN = ${MN}$ cm și $NP = ${NP}$ cm, să se afle $${P('ABC')}$.`,
      solution: lines(
        ...why,
        `$BC = k \\cdot NP = ${k} \\cdot ${NP} = ${BC}$ cm.`,
        `$${P('ABC')} = AB + BC + AC = ${AB} + ${BC} + ${AC} = ${pA}$ cm.`,
      ),
      verify,
      fig,
    }
  }
  return {
    text: `Știind că $${SIM('ABC', 'MNP')}$, $AB = ${AB}$ cm, $BC = ${BC}$ cm, $AC = ${AC}$ cm și $MN = ${MN}$ cm, să se afle $${P('MNP')}$.`,
    solution: lines(
      ...why,
      `Raportul perimetrelor a două triunghiuri asemenea este egal cu raportul de asemănare: $\\frac{${P('ABC')}}{${P('MNP')}} = k$.`,
      `$${P('ABC')} = ${AB} + ${BC} + ${AC} = ${pA}$ cm, deci $${P('MNP')} = ${pA} : ${k} = ${pA} \\cdot ${frac(n, m)} = ${pM}$ cm.`,
    ),
    verify,
    fig,
  }
}

/** p. 84, ex. 2: the angles of two similar triangles */
export function similarAngles(rng: Rng): Made {
  let a: number, b: number
  do { [a, b] = [5 * int(rng, 5, 24), 5 * int(rng, 5, 24)] } while (180 - a - b < 20 || a === b)
  const ang = [a, b, 180 - a - b]
  const V = ['A', 'B', 'C'], W = ['D', 'E', 'F']
  const i = int(rng, 0, 2)
  const j = (i + int(rng, 1, 2)) % 3, k = 3 - i - j
  const r = Math.PI / 180
  const fig = pair([6 * Math.sin(ang[0] * r), 6 * Math.sin(ang[1] * r), 6 * Math.sin(ang[2] * r)], pick(rng, [0.7, 1.4]), 'ABC', 'DEF')
  return {
    text: `Dacă $${SIM('ABC', 'DEF')}$, $\\angle ${V[i]} = ${ang[i]}^\\circ$ și $\\angle ${W[j]} = ${ang[j]}^\\circ$, să se afle $\\angle ${V[j]}$ și $\\angle ${W[k]}$.`,
    solution: lines(
      `Două triunghiuri asemenea au unghiurile corespunzătoare congruente: $\\angle A = \\angle D$, $\\angle B = \\angle E$, $\\angle C = \\angle F$.`,
      `Deci $\\angle ${V[j]} = \\angle ${W[j]} = ${ang[j]}^\\circ$.`,
      `În $${T('ABC')}$: $\\angle ${V[k]} = 180^\\circ - ${ang[i]}^\\circ - ${ang[j]}^\\circ = ${ang[k]}^\\circ$, iar $\\angle ${W[k]} = \\angle ${V[k]} = ${ang[k]}^\\circ$.`,
    ),
    verify: () => ang.every((x) => x >= 20) && ang[0] + ang[1] + ang[2] === 180 && close(180 - ang[i] - ang[j], ang[k]),
    fig,
  }
}

/** p. 84, ex. 3: a parallel to AB in triangle ABE, a) the big perimeter, b) the small one */
export function parallelCut(rng: Rng): Made {
  const [u, v, w] = sides(rng, 2, 9) // EA, EB, AB of the pattern triangle
  let m: number, n: number
  do [m, n] = ratio(rng, 5); while (m > n)
  const t = tri(n * w, n * v, n * u)
  const E = t.A, A = t.B, B = t.C
  const D = along(E, A, m / n), C = along(E, B, m / n)
  const fig = plane({ A, B, E, D, C }, 200, { s: 'A-B-E-A D-C' })
  const k = frac(m, n)
  const intro = `În $${T('ABE')}$ se duce $DC \\parallel AB$, $D \\in [AE]$, $C \\in [BE]$.`
  const thm = `Din teorema fundamentală a asemănării, $DC \\parallel AB \\Rightarrow ${SIM('EDC', 'EAB')}$, cu raportul de asemănare $k = \\frac{DC}{AB} = \\frac{ED}{EA} = \\frac{EC}{EB}$.`
  const verify = () => close(dist(E, D) / dist(E, A), dist(D, C) / dist(A, B)) && close(dist(E, C) / dist(E, B), m / n)
  if (rng() < 0.5) {
    const [DE, DC, CE, AB] = [m * u, m * w, m * v, n * w]
    return {
      text: `${intro} Aflați $${P('ABE')}$ dacă se știu $DE = ${DE}$ cm, $DC = ${DC}$ cm, $CE = ${CE}$ cm și $AB = ${AB}$ cm.`,
      solution: lines(
        thm,
        `$k = \\frac{${DC}}{${AB}} = ${k}$, iar $${P('DCE')} = ${DE} + ${DC} + ${CE} = ${DE + DC + CE}$ cm.`,
        `Raportul perimetrelor este egal cu $k$: $\\frac{${P('DCE')}}{${P('ABE')}} = ${k}$, deci $${P('ABE')} = ${DE + DC + CE} \\cdot ${frac(n, m)} = ${n * (u + v + w)}$ cm.`,
      ),
      verify: () => verify() && close(dist(D, C) * n / m + dist(E, A) + dist(E, B), n * (u + v + w)),
      fig,
    }
  }
  const [AD, AB, BC, DC] = [(n - m) * u, n * w, (n - m) * v, m * w]
  return {
    text: `${intro} Aflați $${P('DCE')}$ dacă se știu $AD = ${AD}$ cm, $AB = ${AB}$ cm, $BC = ${BC}$ cm și $DC = ${DC}$ cm.`,
    solution: lines(
      thm,
      `$k = \\frac{${DC}}{${AB}} = ${k}$.`,
      `$\\frac{ED}{EA} = ${k}$, cu $EA = ED + ${AD}$: $${n} \\cdot ED = ${times(m)}(ED + ${AD})$, deci ${n - m === 1 ? '' : `$${n - m}ED = ${m * AD}$ și `}$ED = ${m * u}$ cm.`,
      `La fel, $\\frac{EC}{EC + ${BC}} = ${k}$, deci $EC = ${m * v}$ cm.`,
      `$${P('DCE')} = ${m * u} + ${DC} + ${m * v} = ${m * (u + v + w)}$ cm.`,
    ),
    verify: () => verify() && close(dist(E, D), m * u) && close(dist(D, A), AD) && close(dist(E, D) + dist(D, C) + dist(E, C), m * (u + v + w)),
    fig,
  }
}

/** p. 84, ex. 4: the sides of a similar triangle from its perimeter */
export function sidesFromPerimeter(rng: Rng): Made {
  const [x, y, z] = sides(rng, 2, 9) // BC, AC, AB of the pattern triangle
  const [m, n] = ratio(rng, 4)
  const big = ['AB', 'AC', 'BC'], small = ['MN', 'MS', 'NS']
  const known = rng() < 0.5
  // the known triangle has the factor f, the other g
  const [f, g] = known ? [m, n] : [n, m]
  const [KN, OT] = known ? [big, small] : [small, big]
  const [kName, oName] = known ? ['ABC', 'MNS'] : ['MNS', 'ABC']
  const base = [z, y, x]
  const kp = f * (x + y + z), op = g * (x + y + z)
  const r = frac(g, f)
  return {
    text: `Știind că $${SIM('ABC', 'MNS')}$, $${KN[0]} = ${f * z}$ cm, $${KN[1]} = ${f * y}$ cm, $${KN[2]} = ${f * x}$ cm și $${P(oName)} = ${op}$ cm, aflați lungimile laturilor $${T(oName)}$.`,
    solution: lines(
      `$${P(kName)} = ${f * z} + ${f * y} + ${f * x} = ${kp}$ cm.`,
      `Din $${SIM('ABC', 'MNS')}$: $\\frac{${OT[0]}}{${KN[0]}} = \\frac{${OT[1]}}{${KN[1]}} = \\frac{${OT[2]}}{${KN[2]}} = \\frac{${P(oName)}}{${P(kName)}} = \\frac{${op}}{${kp}} = ${r}$.`,
      `$${OT[0]} = ${r} \\cdot ${f * z} = ${g * z}$ cm, $${OT[1]} = ${r} \\cdot ${f * y} = ${g * y}$ cm, $${OT[2]} = ${r} \\cdot ${f * x} = ${g * x}$ cm.`,
    ),
    verify: () => base.every((s) => close((op / kp) * f * s, g * s)) && close(g * (z + y + x), op),
    fig: pair([x, y, z], n / m, 'ABC', 'MNS'),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 84, ex. 6: D and E on the extensions of AC and AB beyond A, DE ∥ BC */
export function crossedTriangles(rng: Rng): Made {
  const [a0, b0, c0] = sides(rng, 2, 8) // BC, AC, AB of the pattern triangle
  const [m, n] = ratio(rng, 4) // ADE has m, ABC has n
  const t = tri(n * a0, n * b0, n * c0)
  const A: Pt = [0, 0], B: Pt = [t.B[0] - t.A[0], t.B[1] - t.A[1]], C: Pt = [t.C[0] - t.A[0], t.C[1] - t.A[1]]
  const D: Pt = [(-m / n) * C[0], (-m / n) * C[1]], E: Pt = [(-m / n) * B[0], (-m / n) * B[1]]
  const fig = plane({ A, B, C, D, E }, 200, { s: 'A-B-C-A D-E A-D A-E' })
  const k = frac(m, n)
  const intro = 'Punctele $D$ și $E$ aparțin prelungirilor laturilor $AC$ și, respectiv, $AB$ ale triunghiului $ABC$, dincolo de vârful $A$, astfel încât $DE \\parallel BC$.'
  const thm = `Din teorema fundamentală a asemănării (paralela la $BC$ taie prelungirile laturilor $AB$ și $AC$), $${SIM('ADE', 'ACB')}$: $\\frac{AD}{AC} = \\frac{AE}{AB} = \\frac{DE}{CB} = k$.`
  const verify = () => close(dist(D, E) / dist(B, C), m / n) && close(dist(A, D), m * b0) && close(dist(A, E), m * c0) && close(dist(A, C), n * b0)
  if (rng() < 0.5) {
    const [AD, DE, AE, AB] = [m * b0, m * a0, m * c0, n * c0]
    return {
      text: `${intro} Aflați $AC$ și $BC$ dacă $AD = ${AD}$ cm, $DE = ${DE}$ cm, $AE = ${AE}$ cm și $AB = ${AB}$ cm.`,
      solution: lines(
        thm,
        `$k = \\frac{AE}{AB} = \\frac{${AE}}{${AB}} = ${k}$.`,
        `$AC = AD : k = ${AD} \\cdot ${frac(n, m)} = ${n * b0}$ cm și $BC = DE : k = ${DE} \\cdot ${frac(n, m)} = ${n * a0}$ cm.`,
      ),
      verify,
      fig,
    }
  }
  const [DE, DC, BE, BC] = [m * a0, (m + n) * b0, (m + n) * c0, n * a0]
  return {
    text: `${intro} Aflați $AD$, $AC$, $AE$ și $AB$ dacă $DE = ${DE}$ cm, $DC = ${DC}$ cm, $BE = ${BE}$ cm și $BC = ${BC}$ cm.`,
    solution: lines(
      thm,
      `$k = \\frac{DE}{BC} = \\frac{${DE}}{${BC}} = ${k}$, deci $AD = ${k} \\cdot AC$ și $AE = ${k} \\cdot AB$.`,
      `$A$ este între $D$ și $C$: $AD + AC = DC$, adică $\\frac{${m + n}}{${n}} \\cdot AC = ${DC}$, deci $AC = ${n * b0}$ cm și $AD = ${DC} - ${n * b0} = ${m * b0}$ cm.`,
      `La fel, $AE + AB = BE$: $\\frac{${m + n}}{${n}} \\cdot AB = ${BE}$, deci $AB = ${n * c0}$ cm și $AE = ${BE} - ${n * c0} = ${m * c0}$ cm.`,
    ),
    verify: () => verify() && close(dist(D, C), DC) && close(dist(B, E), BE),
    fig,
  }
}

/** p. 84, ex. 7: DE ∥ AC with A between B and D: the enlarged triangle BDE */
export function enlargedTriangle(rng: Rng): Made {
  const [a0, b0, c0] = sides(rng, 2, 8) // BC, AC, AB of the pattern triangle
  let m: number, n: number
  do [m, n] = ratio(rng, 5); while (m > n)
  const t = tri(m * a0, m * b0, m * c0)
  const { A, B, C } = t
  const D = along(B, A, n / m), E = along(B, C, n / m)
  const fig = plane({ A, B, C, D, E }, 190, { s: 'B-D-E-B A-C' })
  const k = frac(n, m)
  const intro = 'În triunghiul $ABC$ se duce $DE \\parallel AC$, $D \\in AB$, $A \\in (BD)$, $E \\in BC$, $C \\in (BE)$.'
  const thm = `Din teorema fundamentală a asemănării, $AC \\parallel DE \\Rightarrow ${SIM('BAC', 'BDE')}$, deci $\\frac{BD}{BA} = \\frac{DE}{AC} = \\frac{BE}{BC} = k$.`
  const verify = () => close(dist(D, E) / dist(A, C), n / m) && close(dist(A, D), (n - m) * c0) && close(dist(B, E), n * a0)
  if (rng() < 0.5) {
    const [AB, AD, DE, BE] = [m * c0, (n - m) * c0, n * b0, n * a0]
    return {
      text: `${intro} Aflați $${P('ABC')}$ dacă se știe că $AB = ${AB}$ cm, $AD = ${AD}$ cm, $DE = ${DE}$ cm, $BE = ${BE}$ cm.`,
      solution: lines(
        thm,
        `$BD = BA + AD = ${AB} + ${AD} = ${n * c0}$ cm, deci $k = \\frac{${n * c0}}{${AB}} = ${k}$.`,
        `$AC = DE : k = ${DE} \\cdot ${frac(m, n)} = ${m * b0}$ cm, $BC = BE : k = ${BE} \\cdot ${frac(m, n)} = ${m * a0}$ cm.`,
        `$${P('ABC')} = ${AB} + ${m * a0} + ${m * b0} = ${m * (a0 + b0 + c0)}$ cm.`,
      ),
      verify,
      fig,
    }
  }
  const [AD, AC, BE, DE] = [(n - m) * c0, m * b0, n * a0, n * b0]
  return {
    text: `${intro} Aflați $AB$ și $BC$ dacă se știe că $AD = ${AD}$ cm, $AC = ${AC}$ cm, $BE = ${BE}$ cm, $DE = ${DE}$ cm.`,
    solution: lines(
      thm,
      `$k = \\frac{DE}{AC} = \\frac{${DE}}{${AC}} = ${k}$.`,
      `$\\frac{BA + ${AD}}{BA} = ${k}$, deci $${times(m)}(BA + ${AD}) = ${n} \\cdot BA$, deci ${n - m === 1 ? '' : `$${n - m}BA = ${m * AD}$ și `}$AB = ${m * c0}$ cm.`,
      `$BC = BE : k = ${BE} \\cdot ${frac(m, n)} = ${m * a0}$ cm.`,
    ),
    verify,
    fig,
  }
}

/** p. 84, ex. 9: DE ∥ BC with AD/DB given; the segments and the ratio of the areas */
export function ratioOfAreas(rng: Rng): Made {
  let p: number, q: number
  do [p, q] = [int(rng, 1, 5), int(rng, 1, 5)]; while (p === q || gcd(p, q) !== 1)
  const s = p + q
  let i: number, j: number
  do [i, j] = [int(rng, 1, 8), int(rng, 1, 8)]; while (Math.max(i, j) > 1.7 * Math.min(i, j) || s * Math.max(i, j) > 60)
  const [AC, BC] = [s * i, s * j]
  const t = tri(BC, AC, ((AC + BC) / 2) * (0.85 + 0.3 * rng()))
  const D = along(t.A, t.B, p / s), E = along(t.A, t.C, p / s)
  const fig = plane({ ...t, D, E }, 190, { s: 'A-B-C-A D-E' })
  const k = frac(p, s)
  const intro = `În triunghiul $ABC$, prin $D \\in (AB)$ se duce $DE \\parallel BC$, $E \\in (AC)$, astfel încât $\\frac{AD}{DB} = ${frac(p, q)}$.`
  const first = [
    `$\\frac{AD}{DB} = ${frac(p, q)}$, deci $\\frac{AD}{AB} = \\frac{${p}}{${p} + ${q}} = ${k}$.`,
    `Din teorema fundamentală a asemănării, $DE \\parallel BC \\Rightarrow ${SIM('ADE', 'ABC')}$, cu raportul de asemănare $k = \\frac{AD}{AB} = \\frac{AE}{AC} = \\frac{DE}{BC} = ${k}$.`,
    `$DE = ${k} \\cdot ${BC} = ${p * j}$ cm.`,
  ]
  const verify = () => close(dist(D, E), p * j) && close(area(t.A, D, E) / area(t.A, t.B, t.C), (p * p) / (s * s))
  if (rng() < 0.5) {
    return {
      text: `${intro} Dacă $AC = ${AC}$ cm și $BC = ${BC}$ cm, aflați: a) lungimile segmentelor $[DE]$ și $[EC]$; b) raportul ariilor triunghiurilor $ADE$ și $ABC$.`,
      solution: lines(
        ...first.slice(0, 2),
        `a) ${first[2]} $AE = ${k} \\cdot ${AC} = ${p * i}$ cm, deci $EC = ${AC} - ${p * i} = ${q * i}$ cm.`,
        `b) Raportul ariilor a două triunghiuri asemenea este pătratul raportului de asemănare: $\\frac{${AT('ADE')}}{${AT('ABC')}} = k^2 = \\left(${k}\\right)^2 = ${frac(p * p, s * s)}$.`,
      ),
      verify: () => verify() && close(dist(E, t.C), q * i),
      fig,
    }
  }
  const S = s * s * int(rng, 1, 6)
  const small = (S * p * p) / (s * s)
  return {
    text: `${intro} Dacă $BC = ${BC}$ cm și $${AT('ABC')} = ${S}${cm2}$, aflați lungimea lui $[DE]$, aria $${T('ADE')}$ și aria patrulaterului $DECB$.`,
    solution: lines(
      ...first,
      `Raportul ariilor a două triunghiuri asemenea este pătratul raportului de asemănare: $\\frac{${AT('ADE')}}{${AT('ABC')}} = \\left(${k}\\right)^2 = ${frac(p * p, s * s)}$.`,
      `$${AT('ADE')} = ${frac(p * p, s * s)} \\cdot ${S} = ${small}${cm2}$ și $${AQ('DECB')} = ${S} - ${small} = ${S - small}${cm2}$.`,
    ),
    verify: () => verify() && close(area(D, E, t.C, t.B) / area(t.A, t.B, t.C), (S - small) / S),
    fig,
  }
}

/** p. 85, ex. 15 and 20: the triangles of a trapezoid: EAB ~ EDC, OAB ~ OCD */
export function trapezoidTriangles(rng: Rng): Made {
  const [m, n] = ((): [number, number] => {
    let r: [number, number]
    do r = ratio(rng, 5); while (3 * r[0] > 2 * r[1])
    return r
  })()
  const what = int(rng, 0, 2)
  const k = frac(m, n)
  if (what === 0) {
    // ex. 15 a, c: the legs meet at E
    const [u, v, w] = sides(rng, 2, 9) // ED, EC, DC of the pattern triangle
    const t = tri(n * w, n * v, n * u)
    const E = t.A, D = t.B, C = t.C, A = along(E, D, m / n), B = along(E, C, m / n)
    const fig = plane({ A, B, C, D, E }, 180, { s: 'A-B-C-D-A E-A E-B' })
    const [AD, BC, AB, DC] = [(n - m) * u, (n - m) * v, m * w, n * w]
    const big = rng() < 0.5
    return {
      text: `Fie trapezul $ABCD$ cu $AB \\parallel CD$, $AD \\cap BC = \\{E\\}$. Aflați perimetrul $${T(big ? 'EDC' : 'EAB')}$ dacă se știe că $AD = ${AD}$ cm, $BC = ${BC}$ cm, $AB = ${AB}$ cm și $DC = ${DC}$ cm.`,
      solution: lines(
        `În $${T('EDC')}$, $AB \\parallel DC$, deci, din teorema fundamentală a asemănării, $${SIM('EAB', 'EDC')}$: $\\frac{EA}{ED} = \\frac{EB}{EC} = \\frac{AB}{DC} = \\frac{${AB}}{${DC}} = ${k}$.`,
        `$ED = EA + ${AD}$: $${n} \\cdot EA = ${times(m)}(EA + ${AD})$, deci $EA = ${m * u}$ cm și $ED = ${n * u}$ cm.`,
        `$EC = EB + ${BC}$: $${n} \\cdot EB = ${times(m)}(EB + ${BC})$, deci $EB = ${m * v}$ cm și $EC = ${n * v}$ cm.`,
        big
          ? `$${P('EDC')} = ED + EC + DC = ${n * u} + ${n * v} + ${DC} = ${n * (u + v + w)}$ cm.`
          : `$${P('EAB')} = EA + EB + AB = ${m * u} + ${m * v} + ${AB} = ${m * (u + v + w)}$ cm.`,
      ),
      verify: () => close(dist(A, D), AD) && close(dist(B, C), BC) && close(dist(A, B), AB) && close(dist(E, A) + dist(E, B) + dist(A, B), m * (u + v + w)) && close(dist(E, D) + dist(E, C) + dist(D, C), n * (u + v + w)),
      fig,
    }
  }
  if (what === 1) {
    // ex. 15 b: the diagonals meet at O
    let s: number, t0: number, w: number, t: Record<'A' | 'B' | 'C', Pt>
    do { // OA, OB, AB of the pattern triangle; O above the middle part of AB, so that the trapezoid does not lean
      ;[s, t0, w] = sides(rng, 2, 9)
      t = tri(m * w, m * t0, m * s)
    } while (t.A[0] < 0.3 * m * w || t.A[0] > 0.7 * m * w)
    const A = t.B, B = t.C, O = t.A
    const C = along(A, O, (m + n) / m), D = along(B, O, (m + n) / m)
    const fig = plane({ A, B, C, D, O }, 180, { s: 'A-B-C-D-A A-C B-D' })
    const [AB, DC, AC, DB] = [m * w, n * w, (m + n) * s, (m + n) * t0]
    return {
      text: `Fie trapezul $ABCD$ cu $AB \\parallel CD$, $AC \\cap BD = \\{O\\}$. Aflați perimetrul $${T('OAB')}$ dacă se știe că $AB = ${AB}$ cm, $DC = ${DC}$ cm, $AC = ${AC}$ cm și $DB = ${DB}$ cm.`,
      solution: lines(
        `$AB \\parallel CD$, deci, din teorema fundamentală a asemănării (în $${T('OCD')}$, cu prelungirile laturilor), $${SIM('OAB', 'OCD')}$: $\\frac{OA}{OC} = \\frac{OB}{OD} = \\frac{AB}{CD} = \\frac{${AB}}{${DC}} = ${k}$.`,
        `$OA + OC = ${AC}$ și $OC = ${frac(n, m)} \\cdot OA$, deci $\\frac{${m + n}}{${m}} \\cdot OA = ${AC}$ și $OA = ${m * s}$ cm.`,
        `La fel, $\\frac{${m + n}}{${m}} \\cdot OB = ${DB}$, deci $OB = ${m * t0}$ cm.`,
        `$${P('OAB')} = OA + OB + AB = ${m * s} + ${m * t0} + ${AB} = ${m * (s + t0 + w)}$ cm.`,
      ),
      verify: () => close(dist(D, C), DC) && close(dist(A, C), AC) && close(dist(B, D), DB) && close(dist(O, A) + dist(O, B) + dist(A, B), m * (s + t0 + w)) && close((D[1] - C[1]) * (B[0] - A[0]), (D[0] - C[0]) * (B[1] - A[1])),
      fig,
    }
  }
  // ex. 20: the areas of the triangles AOB, DOC, BOC
  const g = int(rng, 1, 6), tt = int(rng, 1, 4)
  const [AB, DC, h] = [m * g, n * g, (m + n) * tt]
  const h1 = m * tt, h2 = n * tt
  const x0 = -(DC - AB) / 2 + (rng() - 0.5) * AB * 0.6
  const A: Pt = [0, h], B: Pt = [AB, h], D: Pt = [x0, 0], C: Pt = [x0 + DC, 0]
  const O = meet(A, C, B, D)
  const fig = plane({ A, B, C, D, O }, 170, { s: 'A-B-C-D-A A-C B-D', l: { O: 'e' } })
  const [sAOB, sDOC, sBOC] = [(AB * h1) / 2, (DC * h2) / 2, (AB * h2) / 2]
  return {
    text: `În trapezul $ABCD$, $AB \\parallel CD$, se cunosc $AB = ${AB}$ cm, $DC = ${DC}$ cm și înălțimea trapezului de lungime $${h}$ cm. Să se calculeze ariile triunghiurilor $AOB$, $DOC$ și $BOC$, unde $\\{O\\} = AC \\cap BD$.`,
    solution: lines(
      `$AB \\parallel CD \\Rightarrow ${SIM('OAB', 'OCD')}$, cu raportul de asemănare $k = \\frac{AB}{CD} = \\frac{${AB}}{${DC}} = ${k}$; înălțimile din $O$ ale celor două triunghiuri sunt în același raport.`,
      `Ele sunt pe aceeași perpendiculară pe baze, deci $h_1 + h_2 = ${h}$ și $h_1 = ${k} \\cdot h_2$: $h_1 = ${h1}$ cm, $h_2 = ${h2}$ cm.`,
      `$${AT('AOB')} = \\frac{AB \\cdot h_1}{2} = \\frac{${AB} \\cdot ${h1}}{2} = ${fmt(sAOB)}${cm2}$, $${AT('DOC')} = \\frac{DC \\cdot h_2}{2} = \\frac{${DC} \\cdot ${h2}}{2} = ${fmt(sDOC)}${cm2}$.`,
      `$${AT('ABC')} = \\frac{AB \\cdot ${h}}{2} = ${fmt((AB * h) / 2)}${cm2}$, deci $${AT('BOC')} = ${AT('ABC')} - ${AT('AOB')} = ${fmt((AB * h) / 2)} - ${fmt(sAOB)} = ${fmt(sBOC)}${cm2}$.`,
    ),
    verify: () => close(area(A, O, B), sAOB) && close(area(D, O, C), sDOC) && close(area(B, O, C), sBOC),
    fig,
  }
}

/** p. 85, ex. 17: the parallel to AC through the centroid */
export function centroidParallel(rng: Rng): Made {
  let i: number, j: number, g: number, bc: number
  for (;;) {
    ;[i, j, g] = [int(rng, 2, 6), int(rng, 2, 10), int(rng, 2, 12)]
    const [AN, AB, BN] = [3 * i, 3 * j, 3 * g]
    if (BN <= Math.abs(AB - AN) + 1 || BN >= AB + AN - 1) continue
    const bc2 = (4 * BN * BN - 2 * AB * AB + 4 * AN * AN) / 2
    if (bc2 <= 0) continue
    bc = Math.sqrt(bc2)
    if (fair(AB, bc, 2 * AN)) break
  }
  const [AC, AB, GN] = [6 * i, 3 * j, g]
  const AN = 3 * i, BN = 3 * g
  const x = (AB * AB - BN * BN + AN * AN) / (2 * AN)
  const A: Pt = [0, 0], C: Pt = [AC, 0], N: Pt = [AN, 0], B: Pt = [x, Math.sqrt(AB * AB - x * x)]
  const M = mid(B, C), G = meet(A, M, B, N), Pp = meet(G, [G[0] + 1, G[1]], A, B)
  const fig = plane({ A, B, C, M, N, G, P: Pp }, 200, { s: 'A-B-C-A A-M B-N P-G', l: { G: 'se' } })
  const [pBPG, pANGP] = [2 * j + 2 * i + 2 * g, 3 * i + g + 2 * i + j]
  return {
    text: `În $${T('ABC')}$ fie $M$ și $N$ mijloacele laturilor $(BC)$ și $(AC)$, iar $AM \\cap BN = \\{G\\}$. Prin $G$ se duce $PG \\parallel AC$, $P \\in (AB)$. Dacă $AC = ${AC}$ cm, $AB = ${AB}$ cm și $GN = ${GN}$ cm, aflați $${P('BPG')}$ și $${PQ('ANGP')}$.`,
    solution: lines(
      `$AM$ și $BN$ sunt mediane, deci $G$ este centrul de greutate: $BG = 2 \\cdot GN = ${2 * g}$ cm, $BN = 3 \\cdot GN = ${3 * g}$ cm; $AN = \\frac{AC}{2} = ${AN}$ cm.`,
      `În $${T('BAN')}$, $PG \\parallel AN$, deci $${SIM('BPG', 'BAN')}$, cu $k = \\frac{BG}{BN} = \\frac{2}{3}$.`,
      `$BP = \\frac{2}{3} \\cdot ${AB} = ${2 * j}$ cm, $PG = \\frac{2}{3} \\cdot ${AN} = ${2 * i}$ cm, $PA = ${AB} - ${2 * j} = ${j}$ cm.`,
      `$${P('BPG')} = ${2 * j} + ${2 * i} + ${2 * g} = ${pBPG}$ cm și $${PQ('ANGP')} = AN + NG + GP + PA = ${AN} + ${g} + ${2 * i} + ${j} = ${pANGP}$ cm.`,
    ),
    verify: () => close(dist(G, N), GN) && close(dist(B, Pp) + dist(Pp, G) + dist(B, G), pBPG) && close(dist(A, N) + dist(N, G) + dist(G, Pp) + dist(Pp, A), pANGP),
    fig,
  }
}

/** p. 85, ex. 18: AD/AB = AE/AC gives DE ∥ BC; DE and the ratio of the areas */
export function reciprocalAreas(rng: Rng): Made {
  const [a0, b0, c0] = sides(rng, 2, 8) // BC, AC, AB of the pattern triangle
  const q = pick(rng, [3, 4, 5, 7]) // 6 has no p with 1/4 ≤ p/q ≤ 4/5 coprime to it
  let p: number
  do p = int(rng, 1, q - 1); while (gcd(p, q) !== 1 || 4 * p < q || 5 * p > 4 * q)
  const [AB, AC, BC, AD, EC] = [q * c0, q * b0, q * a0, p * c0, (q - p) * b0]
  const t = tri(BC, AC, AB)
  const D = along(t.A, t.B, p / q), E = along(t.A, t.C, p / q)
  const fig = plane({ ...t, D, E }, 190, { s: 'A-B-C-A D-E' })
  const k = frac(p, q)
  const head = [
    `$AE = AC - EC = ${AC} - ${EC} = ${p * b0}$ cm. $\\frac{AD}{AB} = \\frac{${AD}}{${AB}} = ${k}$ și $\\frac{AE}{AC} = \\frac{${p * b0}}{${AC}} = ${k}$, deci, din reciproca teoremei lui Thales, $DE \\parallel BC$.`,
    `Din teorema fundamentală a asemănării, $${SIM('ADE', 'ABC')}$, cu $k = ${k}$: $DE = ${k} \\cdot ${BC} = ${p * a0}$ cm.`,
  ]
  const text = `Fie $${T('ABC')}$ cu $AB = ${AB}$ cm, $AC = ${AC}$ cm și $BC = ${BC}$ cm. Dacă $D \\in (AB)$ și $E \\in (AC)$ cu $AD = ${AD}$ cm și $EC = ${EC}$ cm,`
  if (rng() < 0.5) {
    return {
      text: `${text} să se afle lungimea lui $[DE]$ și raportul ariilor $${T('ADE')}$ și $DECB$.`,
      solution: lines(
        ...head,
        `$\\frac{${AT('ADE')}}{${AT('ABC')}} = k^2 = ${frac(p * p, q * q)}$. Dacă $${AT('ADE')} = ${p * p}S$, atunci $${AT('ABC')} = ${q * q}S$ și $${AQ('DECB')} = ${q * q}S - ${p * p}S = ${q * q - p * p}S$.`,
        `$\\frac{${AT('ADE')}}{${AQ('DECB')}} = ${frac(p * p, q * q - p * p)}$.`,
      ),
      verify: () => close(dist(D, E), p * a0) && close(area(t.A, D, E) / area(D, E, t.C, t.B), (p * p) / (q * q - p * p)),
      fig,
    }
  }
  return {
    text: `${text} să se afle perimetrul $${T('ADE')}$ și raportul ariilor $${T('ADE')}$ și $${T('ABC')}$.`,
    solution: lines(
      ...head,
      `$${P('ADE')} = ${AD} + ${p * a0} + ${p * b0} = ${p * (a0 + b0 + c0)}$ cm.`,
      `Raportul ariilor a două triunghiuri asemenea este pătratul raportului de asemănare: $\\frac{${AT('ADE')}}{${AT('ABC')}} = \\left(${k}\\right)^2 = ${frac(p * p, q * q)}$.`,
    ),
    verify: () => close(dist(t.A, D) + dist(D, E) + dist(t.A, E), p * (a0 + b0 + c0)) && close(area(t.A, D, E) / area(t.A, t.B, t.C), (p * p) / (q * q)),
    fig,
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** right triangles with whole sides, legs up to 40, both ways round: [AB, AC, BC] */
const TRIPLES: [number, number, number][] = []
for (let x = 3; x <= 40; x++) for (let y = 3; y <= 40; y++) {
  const z = Math.round(Math.hypot(x, y))
  if (z * z === x * x + y * y && z <= 50) TRIPLES.push([x, y, z])
}
/** with BE = e: AF = c(a − 2e)/a and AN = b(a − 2e)/a with at most two decimals */
const PARALLEL_MEDIAN: [number, number, number, number][] = TRIPLES.flatMap(([c, b, a]) =>
  Array.from({ length: Math.ceil(a / 2) - 1 }, (_, i) => i + 1).filter((e) => 2 * e < a && 6 * e >= a && nice((c * (a - 2 * e)) / a) && nice((b * (a - 2 * e)) / a)).map((e): [number, number, number, number] => [c, b, a, e]))

/** p. 85, ex. 16: the parallel to the median AM of a right triangle (Pythagoras for BC) */
export function parallelToMedian(rng: Rng): Made {
  const [c, b, a, e] = pick(rng, PARALLEL_MEDIAN)
  const A: Pt = [0, 0], B: Pt = [0, c], C: Pt = [b, 0], M = mid(B, C), E = along(B, C, e / a)
  const dir: Pt = [E[0] + A[0] - M[0], E[1] + A[1] - M[1]]
  const F = meet(E, dir, A, B), N = meet(E, dir, A, C)
  const fig = plane({ A, B, C, M, E, F, N }, 220, { s: 'A-B-C-N A-M E-N', ra: ['BAC'], l: { F: 'w', N: 's', A: 's' } })
  const [AF, AN, FN] = [(c * (a - 2 * e)) / a, (b * (a - 2 * e)) / a, a - 2 * e]
  const per = AF + AN + FN
  return {
    text: `Fie $${T('ABC')}$ dreptunghic în $A$ cu $AB = ${c}$ cm, $AC = ${b}$ cm și $M$ mijlocul lui $(BC)$. Prin $E \\in (BC)$, cu $BE = ${e}$ cm, se duce o paralelă la $AM$ care intersectează dreptele $AB$ și $AC$ în $F$, respectiv $N$. Aflați lungimea lui $BC$ și perimetrul $${T('FAN')}$.`,
    solution: lines(
      `Din teorema lui Pitagora: $BC^2 = AB^2 + AC^2 = ${c * c} + ${b * b} = ${a * a}$, deci $BC = ${a}$ cm.`,
      `$AM$ este mediana corespunzătoare ipotenuzei: $AM = BM = MC = \\frac{BC}{2} = ${fmt(a / 2)}$ cm. Cum $BE < BM$, $E \\in (BM)$, $F \\in (AB)$, iar $N$ este pe prelungirea lui $CA$, dincolo de $A$.`,
      `În $${T('BAM')}$, $FE \\parallel AM \\Rightarrow ${SIM('BFE', 'BAM')}$, cu $k = \\frac{BE}{BM} = ${frac(2 * e, a)}$: $BF = ${frac(2 * e, a)} \\cdot ${c} = ${num(2 * e * c, a)}$ cm, $FE = ${frac(2 * e, a)} \\cdot ${fmt(a / 2)} = ${e}$ cm, $AF = ${c} - ${num(2 * e * c, a)} = ${num(c * (a - 2 * e), a)}$ cm.`,
      `În $${T('CAM')}$, $NE \\parallel AM \\Rightarrow ${SIM('CNE', 'CAM')}$, cu $k = \\frac{CE}{CM} = \\frac{${a - e}}{${fmt(a / 2)}} = ${frac(2 * (a - e), a)}$: $CN = ${frac(2 * (a - e), a)} \\cdot ${b} = ${num(2 * (a - e) * b, a)}$ cm, $NE = ${frac(2 * (a - e), a)} \\cdot ${fmt(a / 2)} = ${a - e}$ cm.`,
      `$AN = CN - AC = ${num(2 * (a - e) * b, a)} - ${b} = ${num(b * (a - 2 * e), a)}$ cm, $FN = NE - FE = ${a - e} - ${e} = ${FN}$ cm.`,
      `$${P('FAN')} = AF + AN + FN = ${num(c * (a - 2 * e), a)} + ${num(b * (a - 2 * e), a)} + ${FN} = ${fmt(per)}$ cm.`,
    ),
    verify: () => close(dist(B, C), a) && close(dist(A, F), AF) && close(dist(A, N), AN) && close(dist(F, N), FN) && close(dist(A, F) + dist(A, N) + dist(F, N), per),
    fig,
  }
}

/** p. 85, ex. 25 (the square in a right triangle) and p. 86, ex. 28 (the rectangle EBFD: two routes) */
export function inscribedInRight(rng: Rng): Made {
  if (rng() < 0.5) {
    let a: number, c: number
    do [a, c] = [int(rng, 6, 40), int(rng, 6, 40)]; while (a === c || Math.max(a, c) > 2.2 * Math.min(a, c))
    const x = (a * c) / (a + c)
    const D: Pt = [0, 0], A: Pt = [0, a], C: Pt = [c, 0], F: Pt = [0, x], G: Pt = [x, 0], E: Pt = [x, x]
    const fig = plane({ A, D, C, E, F, G }, 170, { s: 'A-D-C-A E-F E-G', ra: ['ADC'] })
    return {
      text: `Un teren are forma unui triunghi $ADC$, dreptunghic în $D$, cu $E \\in [AC]$, $F \\in [AD]$, $G \\in [CD]$. Știind că $EFDG$ este un pătrat pe care se află o casă și că $AD = ${a}$ m, $DC = ${c}$ m, aflați aria ocupată de casă.`,
      solution: lines(
        `Fie $x$ latura pătratului. $EF \\perp AD$ și $CD \\perp AD$, deci $EF \\parallel DC$ și, din teorema fundamentală a asemănării, $${SIM('AFE', 'ADC')}$: $\\frac{AF}{AD} = \\frac{FE}{DC}$.`,
        `$AF = ${a} - x$, deci $\\frac{${a} - x}{${a}} = \\frac{x}{${c}}$, adică $${c} \\cdot (${a} - x) = ${a}x$, $${a * c} = ${a + c}x$ și $x = ${num(a * c, a + c)}$ m.`,
        `Aria casei: $x^2 = \\left(${num(a * c, a + c)}\\right)^2 = ${num(a * a * c * c, (a + c) * (a + c))}\\text{ m}^2$.`,
      ),
      verify: () => close(x / a + x / c, 1) && close(area(E, F, D, G), (a * a * c * c) / ((a + c) * (a + c))) && close(meet(A, C, F, E)[0], x),
      fig,
    }
  }
  const n = int(rng, 1, 4), tt = int(rng, 2, 6)
  const AC = n === 1 ? int(rng, 4, 30) : (n + 1) * tt
  const B: Pt = [0, 0], A: Pt = [0, 4], C: Pt = [3, 0]
  const D = along(A, C, n / (n + 1)), E: Pt = [0, D[1]], F: Pt = [D[0], 0]
  const fig = plane({ A, B, C, D, E, F }, 150, { s: 'A-B-C-A E-D-F', ra: ['ABC', 'BED', 'DFB'] })
  const AD = (n * AC) / (n + 1)
  const ask = n === 1 ? 'cele două trasee au aceeași lungime' : `traseul $DEA$ este de ${WORD[n]} ori mai lung decât $DFC$`
  return {
    text: `În triunghiul $ABC$, dreptunghic în $B$, $D \\in (AC)$, $E \\in AB$, $F \\in BC$, cu $DE \\perp AB$ și $DF \\perp BC$. Doi bicicliști pleacă din $D$ și merg cu aceeași viteză pe trasee diferite, $DEA$ și $DFC$. Știind că $AC = ${AC}$ km, aflați $AD$ și $DC$ dacă ${ask}.`,
    solution: lines(
      `$DE \\parallel BC$ (ambele perpendiculare pe $AB$) $\\Rightarrow ${SIM('AED', 'ABC')}$, cu raportul $\\frac{AD}{AC}$; $DF \\parallel AB \\Rightarrow ${SIM('DFC', 'ABC')}$, cu raportul $\\frac{DC}{AC}$.`,
      `Atunci $DE + EA = \\frac{AD}{AC} \\cdot (BC + AB)$ și $CF + FD = \\frac{DC}{AC} \\cdot (BC + AB)$, deci $\\frac{DE + EA}{CF + FD} = \\frac{AD}{DC}$.`,
      n === 1
        ? `Traseele au aceeași lungime, deci $AD = DC$: $D$ este mijlocul lui $[AC]$, $AD = DC = ${num(AC, 2)}$ km.`
        : `$\\frac{AD}{DC} = ${n}$, deci $AD = ${n} \\cdot DC$ și $AD + DC = ${n + 1} \\cdot DC = ${AC}$: $DC = ${num(AC, n + 1)}$ km și $AD = ${num(n * AC, n + 1)}$ km.`,
    ),
    verify: () => close((dist(D, E) + dist(E, A)) / (dist(C, F) + dist(F, D)), n) && close(AD + AC / (n + 1), AC),
    fig,
  }
}

/** p. 85, ex. 26: the ditch BEFD in a rectangular yard, EF ∥ DB, from a ratio of areas */
export function ditch(rng: Rng): Made {
  const r = pick(rng, [1, 1, 2, 3, 8, 15])
  const n = r + 1
  const L = int(rng, 6, 40)
  const [kk, mm] = rootParts(n)
  const ce = L / Math.sqrt(n)
  const H = 0.62 * L
  const A: Pt = [0, H], D: Pt = [L, H], B: Pt = [0, 0], C: Pt = [L, 0]
  const E: Pt = [L - ce, 0], F: Pt = [L, (H * ce) / L]
  const fig = plane({ A, B, C, D, E, F }, 200, { s: 'A-B-C-D-A B-D E-F' })
  const kTex = surd(1, kk * mm, mm)
  return {
    text: `Curtea dreptunghiulară $ABCD$ este traversată de un șanț cu apă, $BEFD$, cu $E \\in [BC]$, $F \\in [DC]$ și $EF \\parallel DB$. Știind că $AD = ${L}$ m și că aria șanțului este ${r === 1 ? 'egală cu aria' : `de ${r} ori mai mare decât aria`} $${T('EFC')}$, calculați $EC$.`,
    solution: lines(
      `$EF \\parallel DB$, deci, din teorema fundamentală a asemănării, $${SIM('CEF', 'CBD')}$, cu raportul de asemănare $k = \\frac{CE}{CB}$, iar $\\frac{${AT('EFC')}}{${AT('BDC')}} = k^2$.`,
      `$${AT('BDC')} = ${AT('EFC')} + ${AQ('BEFD')} = ${AT('EFC')} + ${r === 1 ? '' : r}${AT('EFC')} = ${n}${AT('EFC')}$, deci $k^2 = \\frac{1}{${n}}$ și $k = ${kTex}$.`,
      `$CB = AD = ${L}$ m, deci $EC = ${kTex} \\cdot ${L} = ${surd(L, kk * mm, mm)}$ m.`,
    ),
    verify: () => close(area(B, E, F, D), r * area(E, F, C)) && close(dist(E, C), ce) && close((kk * Math.sqrt(mm)) ** 2, n),
    fig,
  }
}

/** p. 86, ex. 27 (the lamp post and the man's shadow) and ex. 29 (the school's shadow) */
export function shadows(rng: Rng): Made {
  if (rng() < 0.6) {
    let h: number, d: number, s: number, ab: number
    do {
      ;[h, d, s] = [pick(rng, [1.5, 1.6, 1.7, 1.75, 1.8, 1.9]), int(rng, 2, 12), pick(rng, [1.2, 1.5, 2, 2.5, 3, 4])]
      ab = (h * (d + s)) / s
    } while (!nice(ab) || ab > 12)
    const B: Pt = [0, 0], A: Pt = [0, ab], D: Pt = [d, 0], C: Pt = [d, h], E: Pt = [d + s, 0]
    const fig = plane({ A, B, C, D, E }, 180, { s: 'A-B-E-A C-D', ra: ['ABE', 'CDE'] })
    return {
      text: `În figură, $AB$ este un stâlp de iluminat și $CD$ un om cu înălțimea de $${fmt(h)}$ m; $B$, $D$, $E$ sunt coliniare, iar $E$ este capătul umbrei omului. Dacă omul se află la $${d}$ m de stâlp și umbra omului are $${fmt(s)}$ m, aflați înălțimea stâlpului.`,
      solution: lines(
        `Stâlpul și omul sunt perpendiculari pe sol, deci $CD \\parallel AB$. În $${T('EBA')}$, din teorema fundamentală a asemănării, $${SIM('EDC', 'EBA')}$: $\\frac{ED}{EB} = \\frac{CD}{AB}$.`,
        `$EB = BD + DE = ${d} + ${fmt(s)} = ${fmt(d + s)}$ m, deci $\\frac{${fmt(s)}}{${fmt(d + s)}} = \\frac{${fmt(h)}}{AB}$ și $AB = \\frac{${fmt(h)} \\cdot ${fmt(d + s)}}{${fmt(s)}} = ${fmt(ab)}$ m.`,
      ),
      verify: () => close(dist(A, B) / dist(B, E), dist(C, D) / dist(D, E)) && close(meet(A, E, C, D)[1], h),
      fig,
    }
  }
  let h: number, S: number, s: number, H: number
  do {
    ;[h, S, s] = [pick(rng, [1.2, 1.3, 1.4, 1.5, 1.6]), int(rng, 6, 30), pick(rng, [0.8, 1, 1.2, 1.5, 1.6, 2, 2.4])]
    H = (h * S) / s
  } while (!nice(H) || H < 5 || H > 30)
  return {
    text: `Să se calculeze înălțimea școlii dacă, la un moment dat, lungimea umbrei acesteia este de $${S}$ m, iar umbra unui copil de $${fmt(h)}$ m înălțime are lungimea de $${fmt(s)}$ m.`,
    solution: lines(
      'Razele soarelui sunt paralele, iar școala și copilul sunt perpendiculari pe sol, deci triunghiurile dreptunghice formate de fiecare cu umbra sa și cu raza soarelui au unghiurile respectiv congruente: sunt asemenea.',
      `Laturile corespunzătoare sunt proporționale: $\\frac{H}{${fmt(h)}} = \\frac{${S}}{${fmt(s)}}$, deci $H = \\frac{${fmt(h)} \\cdot ${S}}{${fmt(s)}} = ${fmt(H)}$ m.`,
    ),
    verify: () => close(H / S, h / s),
    noFig: true,
  }
}

/** p. 86, ex. 37: the bisector NQ, then QR ∥ NP */
export function bisectorParallel(rng: Rng): Made {
  let m: number, n: number, r: number, u: number
  do {
    ;[m, n] = [int(rng, 1, 5), int(rng, 1, 5)]
    ;[r, u] = [int(rng, 2, 9), int(rng, 2, 9)]
  } while (m === n || gcd(m, n) !== 1 || !fair(m * r, n * r, (m + n) * u) || n * r > 50 || (m + n) * u > 50)
  const [MN, NP, MP] = [m * r, n * r, (m + n) * u]
  const t = tri(NP, MP, MN)
  const M = t.A, N = t.B, Pp = t.C
  const Q = along(M, Pp, m / (m + n)), R = along(M, N, m / (m + n))
  const fig = plane({ M, N, P: Pp, Q, R }, 190, { s: 'M-N-P-M N-Q Q-R' })
  const k = frac(m, m + n)
  const head = [
    `Din teorema bisectoarei, în $${T('MNP')}$: $\\frac{MQ}{QP} = \\frac{MN}{NP} = \\frac{${MN}}{${NP}} = ${frac(m, n)}$, deci $MQ = \\frac{${m}}{${m + n}} \\cdot MP = \\frac{${m}}{${m + n}} \\cdot ${MP} = ${m * u}$ cm și $QP = ${MP} - ${m * u} = ${n * u}$ cm.`,
    `$QR \\parallel NP$, deci, din teorema fundamentală a asemănării, $${SIM('MRQ', 'MNP')}$, cu raportul de asemănare $k = \\frac{MQ}{MP} = \\frac{${m * u}}{${MP}} = ${k}$.`,
  ]
  const text = `În $${T('MNP')}$ se duce bisectoarea $NQ$, $Q \\in [MP]$. Dacă $MP = ${MP}$ cm, $MN = ${MN}$ cm, $NP = ${NP}$ cm și $QR \\parallel NP$, $R \\in [MN]$, aflați:`
  if (rng() < 0.5) {
    const per = m * (r + u)
    return {
      text: `${text} a) lungimile $[MQ]$ și $[QP]$; b) perimetrul $${T('MRQ')}$.`,
      solution: lines(
        `a) ${head[0]}`,
        `b) ${head[1]} Raportul perimetrelor este $k$: $${P('MRQ')} = ${k} \\cdot (${MN} + ${NP} + ${MP}) = ${k} \\cdot ${MN + NP + MP} = ${per}$ cm.`,
      ),
      verify: () => close(dist(M, Q) / dist(Q, Pp), dist(M, N) / dist(N, Pp)) && close(dist(M, R) + dist(R, Q) + dist(M, Q), per),
      fig,
    }
  }
  const rq = m * n * r
  return {
    text: `${text} a) lungimile $[MQ]$ și $[QP]$; b) lungimile $[RQ]$ și $[NR]$.`,
    solution: lines(
      `a) ${head[0]}`,
      `b) ${head[1]} $RQ = k \\cdot NP = ${k} \\cdot ${NP} = ${num(rq, m + n)}$ cm, $MR = k \\cdot MN = ${k} \\cdot ${MN} = ${num(m * m * r, m + n)}$ cm, iar $NR = ${MN} - ${num(m * m * r, m + n)} = ${num(rq, m + n)}$ cm.`,
      `(Așa cum era de așteptat: $\\angle RQN = \\angle QNP = \\angle RNQ$, deci $${T('NRQ')}$ este isoscel, $NR = RQ$.)`,
    ),
    verify: () => close(dist(R, Q), rq / (m + n)) && close(dist(N, R), rq / (m + n)) && close(dist(M, Q), m * u),
    fig,
  }
}

/** p. 86, ex. 41: the median AM cuts the height BD; PD/BP from AD/DC */
export function medianHeight(rng: Rng): Made {
  let p: number, q: number
  do [p, q] = [int(rng, 1, 9), int(rng, 1, 9)]; while (p === q || gcd(p, q) !== 1 || Math.max(p, q) > 4 * Math.min(p, q))
  const sc = 6 / (p + q)
  const A: Pt = [0, 0], C: Pt = [(p + q) * sc, 0], D: Pt = [p * sc, 0], B: Pt = [p * sc, 3.6]
  const M = mid(B, C), Pp = meet(A, M, B, D)
  const fig = plane({ A, B, C, D, M, P: Pp }, 180, { s: 'A-B-C-A A-M B-D', ra: ['BDC'], l: { P: 'nw' } })
  const intro = 'În $\\triangle ABC$ se duc mediana $AM$, $M \\in [BC]$, și înălțimea $BD$, $D \\in [AC]$, și fie $AM \\cap BD = \\{P\\}$.'
  const steps = [
    'Ducem $ME \\perp AC$, $E \\in AC$. Cum și $BD \\perp AC$, $ME \\parallel BD$; $M$ este mijlocul lui $[BC]$, deci $ME$ este linie mijlocie în $\\triangle BDC$: $E$ este mijlocul lui $[DC]$ și $ME = \\frac{BD}{2}$.',
    `Fie $AD = ${co(p)}x$ și $DC = ${co(q)}x$. Atunci $DE = ${num(q, 2)}x$ și $AE = ${num(2 * p + q, 2)}x$.`,
    `$PD \\parallel ME \\Rightarrow ${SIM('APD', 'AME')}$: $\\frac{PD}{ME} = \\frac{AD}{AE} = ${frac(2 * p, 2 * p + q)}$, deci $PD = ${frac(2 * p, 2 * p + q)} \\cdot \\frac{BD}{2} = ${frac(p, 2 * p + q)} \\cdot BD$ și $BP = BD - PD = ${frac(p + q, 2 * p + q)} \\cdot BD$.`,
  ]
  if (rng() < 0.5) {
    return {
      text: `${intro} Dacă $\\frac{AD}{DC} = ${frac(p, q)}$, aflați $\\frac{PD}{BP}$.`,
      solution: lines(...steps, `$\\frac{PD}{BP} = ${frac(p, p + q)}$.`),
      verify: () => close(dist(Pp, D) / dist(B, Pp), p / (p + q)),
      fig,
    }
  }
  const tt = int(rng, 1, 5), BD = (2 * p + q) * tt
  return {
    text: `${intro} Dacă $\\frac{AD}{DC} = ${frac(p, q)}$ și $BD = ${BD}$ cm, aflați lungimile segmentelor $[PD]$ și $[BP]$.`,
    solution: lines(...steps, `$PD = ${frac(p, 2 * p + q)} \\cdot ${BD} = ${p * tt}$ cm și $BP = ${BD} - ${p * tt} = ${(p + q) * tt}$ cm.`),
    verify: () => close((dist(Pp, D) / dist(B, D)) * BD, p * tt) && close((dist(B, Pp) / dist(B, D)) * BD, (p + q) * tt),
    fig,
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-similar-triangles', label: 'Triunghiuri asemenea; teorema fundamentală a asemănării; raportul ariilor', topic: 'Geometrie',
    forms: {
      1: [similarPerimeter, similarAngles, parallelCut, sidesFromPerimeter],
      2: [crossedTriangles, enlargedTriangle, ratioOfAreas, trapezoidTriangles, centroidParallel, reciprocalAreas],
      3: [parallelToMedian, inscribedInRight, ditch, shadows, bisectorParallel, medianHeight],
    },
  },
]
