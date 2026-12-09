// Grade VII geometry after the workbook "cu puișorul", photographed by the user on 5–6 December 2026
// (`clasa7\Culegerea cu puisorul\Geometrie\8 Relatii metrice in triunghiul dreptunghic (p. 92-106)\8.3 Teorema lui
// Pitagora si reciproca (p. 94-97)`, answers p. 130–131): lesson 8.3, the theorem of Pythagoras and its converse
// (pp. 94–97, ex. 1–58). One new kind, `vii-pythagoras-book` (the older `vii-pythagoras` of generators.ts keeps its
// bare hypotenuse or leg of a whole right triangle ABC, `vii-trig` the legs from the hypotenuse and 30°, `vii-metric`
// of grade7.ts the height and leg theorems, the circumradius, the height from the legs; none of these repeats them).
// Levels by the book's stars: * ex. 1–5 (level 1: ex. 1–2, 3, 5); ** ex. 6–47 (level 2: ex. 6, 9, 11, 12, 14–15, 28,
// then, added on 9 December at the end of the list, ex. 18, 19, 20, 24, 25, 26, 29, 30, 33, 34, 35, 37–38 (one form),
// 40, 41, 44, 46); *** ex. 48–58 (level 3: ex. 48, 49, 55, with the longest ** ones: ex. 23, 27, 45; added on
// 9 December: ex. 32 (a quadratic, one or two solutions), 39 (three areas), 42 (the conjugate), 43 and 47 (an
// equation, like ex. 45), 50, 51, 52, 53 (a)–c)), 54, 57).
// Left out: ex. 4 (the legs from the hypotenuse and 30°: `vii-trig`, level 2), ex. 7 and 16 (`vii-metric`: the
// height from the legs, the circumradius), ex. 8, 10, 13 (the height and leg theorems of lessons 8.1–8.2), ex. 17,
// 21 (the rhombus: `vii-quad-areas` and `vii-rhombus`), ex. 22 (`vii-quadrilaterals`, the isosceles trapezoid with
// 60°), ex. 36 (tangents: `vii-tangents`). The proofs, as exercises with numbers (9 December, asked by the user):
// ex. 31 at the end of level 2, ex. 56, 58, 53 d) at the end of level 3 (ex. 56 on the whole trapezoids with AO = AD,
// searched in `BISECTOR_TRAPEZOIDS`).
// Book notes: ex. 27 has AB = 18 < AC = 24, so the perpendicular from M meets the line AB beyond A, not the side
// (the answer 80 cm still holds); the form takes AB as the longer leg, E ∈ [AB]. Ex. 49 gives ∡A = 127°, ∡C = 37°,
// the angles of the 3-4-5 triangle rounded; the form says only ∡A − ∡C = 90°, which is what the solution uses.
// Ex. 32 has two parallelograms (x = BE = 8 or 4: AB = 8√2 or 4√2 cm, BD = 4√29 or 4√17 cm), the book answers only
// the first; the form gives both, or one when AC > BC. Ex. 38: the book's "A_ABECD = 6 + 9√3" is the pentagon ABCDE
// (the rectangle and △EAD; ABECD crosses itself when E is beyond AD); the form asks for ABCDE. Ex. 53 b): BG and AH
// meet only as lines (M beyond B, BM = 24√2 > BG = 8√2), the form says "the lines". Ex. 57 says n ∈ ℕ (n = 0 gives
// 2^{-1}); the form says ℕ*. Ex. 20 keeps the book's 3-4-5 triples (the decimal projections). All answers used
// recomputed (1–3, 5, 6, 9, 11, 12, 14, 15, 18–20, 23–30, 32–35, 37–55, 57): no other errors.
// Figures: every form draws its own from the statement's numbers, except ex. 14–15, 25 and 57 (`noFig`: a figure
// would show the right angle the converse is to find). Each form names its exercise.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { addExact, exact, exactTex, exactValue, frac, gcd, int, pick, poly, root, rootParts, surd, type Exact, type Rng } from './tex'
import { close, lines } from './grade7puisor5'
import { along, foot, meet, mid, plane, type Fig, type Pt } from '../models/figure'

/** 12, 7{,}5 */
const fmt = (x: number) => {
  const r = Math.round(x * 100) / 100
  return Number.isInteger(r) ? `${r}` : `${r}`.replace('.', '{,}')
}
/** p/q as a decimal when it has at most two decimals, else as a fraction (p, q whole) */
const num = (p: number, q = 1) => (Math.abs(Math.round((p * 100) / q) - (p * 100) / q) < 1e-7 ? fmt(p / q) : frac(p, q))
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
const isSquare = (n: number) => Math.round(Math.sqrt(n)) ** 2 === n
/** √n in school form, with the step: \sqrt{48} = 4\sqrt{3}, \sqrt{49} = 7, \sqrt{15} */
const rootEq = (n: number) => {
  const [k, m] = rootParts(n)
  if (k === 1) return `\\sqrt{${n}}`
  return `\\sqrt{${n}} = ${surd(k, 1, m)}`
}
/** (k√m)² written for a sum of squares: 6^2, (2\sqrt{3})^2, (\sqrt{5})^2 */
const sqTex = (k: number, m: number) => (m === 1 ? `${k}^2` : `(${surd(k, 1, m)})^2`)
const cm = '\\text{ cm}'
const cm2 = '\\text{ cm}^2'

/** all the right triangles with whole sides, legs in increasing order, hypotenuse at most 75 */
const TRIPLES: [number, number, number][] = []
for (let c = 5; c <= 75; c++) for (let a = 3; 2 * a * a < c * c; a++) {
  const b = Math.sqrt(c * c - a * a)
  if (Number.isInteger(b)) TRIPLES.push([a, b, c])
}
const PRIMITIVE = TRIPLES.filter(([a, b]) => gcd(a, b) === 1)
const triple = (rng: Rng, maxHyp = 60) => pick(rng, TRIPLES.filter((t) => t[2] <= maxHyp))

/** a plane figure at most 210 px wide and 170 px high (circles included) */
function fit(pts: Record<string, Pt>, more: Parameters<typeof plane>[2] = {}): Fig {
  const all = [...Object.values(pts), ...(more?.c ?? []).flatMap((c) => {
    const [x, y] = typeof c.at === 'string' ? pts[c.at] : c.at
    return [[x - c.r, y - c.r], [x + c.r, y + c.r]] as Pt[]
  })]
  const w = Math.max(...all.map((q) => q[0])) - Math.min(...all.map((q) => q[0]))
  const h = Math.max(...all.map((q) => q[1])) - Math.min(...all.map((q) => q[1]))
  return plane(pts, Math.round(Math.min(210, 20 + (150 * w) / Math.max(h, 1e-9))), more)
}
/** the segment of two vertices, in the order they have in the triangle's name ("PQR": PR, not RP) */
const segOf = (name: string) => (x: string, y: string) => (name.indexOf(x) < name.indexOf(y) ? x + y : y + x)
/** a right triangle with the right angle at R, the longer leg lying down */
function rightFig(R: string, X: string, Y: string, RX: number, RY: number): Fig {
  const [up, flat, lu, lf] = RX <= RY ? [X, Y, RX, RY] : [Y, X, RY, RX]
  return fit({ [R]: [0, 0], [up]: [0, lu], [flat]: [lf, 0] }, { s: `${R}-${up}-${flat}-${R}`, ra: [`${up}${R}${flat}`] })
}
const NAMES = ['ABC', 'MNP', 'PQR', 'DEF', 'XYZ', 'RST', 'EFG']

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 94, ex. 1 and 2: the third side of a right triangle, a radical among the data or in the answer */
export function thirdSide(rng: Rng): Made {
  const name = pick(rng, NAMES)
  const seg = segOf(name)
  const r = int(rng, 0, 2)
  const R = name[r]
  const [X, Y] = name.replace(R, '').split('')
  const [l1, l2, hyp] = [seg(R, X), seg(R, Y), seg(X, Y)]
  const intro = `Fie $\\triangle ${name}$, $\\angle ${R} = 90^\\circ$`
  const why = `Din teorema lui Pitagora în $\\triangle ${name}$, dreptunghic în $${R}$:`
  if (rng() < 0.5) {
    // ex. 1: the legs, one of them k√m; the hypotenuse
    let p: number, m: number, q: number
    do [p, m, q] = [int(rng, 1, 6), pick(rng, [2, 3, 5, 6, 7]), int(rng, 2, 14)]; while (p * p * m > 9 * q * q || q * q > 9 * p * p * m)
    const H2 = p * p * m + q * q
    const radFirst = rng() < 0.5
    const [a, b] = radFirst ? [l1, l2] : [l2, l1]
    const [lenA, lenB] = [Math.sqrt(p * p * m), q]
    return {
      text: `${intro}, $${a} = ${surd(p, 1, m)}$ cm și $${b} = ${q}$ cm. Aflați $${hyp}$.`,
      solution: lines(why, `$$${hyp}^2 = ${a}^2 + ${b}^2 = ${sqTex(p, m)} + ${q}^2 = ${p * p * m} + ${q * q} = ${H2},$$`, `$$${hyp} = ${rootEq(H2)}${cm}.$$`),
      verify: () => {
        const [k, mm] = rootParts(H2)
        const f = rightFig(R, radFirst ? X : Y, radFirst ? Y : X, lenA, lenB)
        return close(k * k * mm, H2) && close(dist(f.p[X], f.p[Y]) / dist(f.p[R], f.p[radFirst ? Y : X]), Math.sqrt(H2) / lenB)
      },
      fig: rightFig(R, radFirst ? X : Y, radFirst ? Y : X, lenA, lenB),
    }
  }
  // ex. 2: the hypotenuse and a leg; the other leg is a radical
  let h: number, l: number
  do [h, l] = [int(rng, 6, 30), int(rng, 2, 29)]; while (l >= h || isSquare(h * h - l * l) || 4 * l < h || l * l > 0.85 * h * h)
  const L2 = h * h - l * l
  const [given, asked] = rng() < 0.5 ? [l1, l2] : [l2, l1]
  const gv = given === l1 ? X : Y
  return {
    text: `${intro}, $${hyp} = ${h}$ cm și $${given} = ${l}$ cm. Aflați $${asked}$.`,
    solution: lines(why, `$$${asked}^2 = ${hyp}^2 - ${given}^2 = ${h}^2 - ${l}^2 = ${h * h} - ${l * l} = ${L2},$$`, `$$${asked} = ${rootEq(L2)}${cm}.$$`),
    verify: () => close(l * l + L2, h * h) && !isSquare(L2),
    fig: rightFig(R, gv, gv === X ? Y : X, l, Math.sqrt(L2)),
  }
}

/** p. 94, ex. 3: the leg opposite 30° is half the hypotenuse; the other leg by Pythagoras */
export function thirtyLeg(rng: Rng): Made {
  const name = pick(rng, NAMES)
  const seg = segOf(name)
  const R = name[0]
  const [P, Q] = rng() < 0.5 ? [name[1], name[2]] : [name[2], name[1]]
  // the angle of 30° at P, of 60° at Q; the given angle is one of them
  const at30 = rng() < 0.5
  const x = int(rng, 2, 20)
  const [short, long, hyp] = [seg(R, Q), seg(R, P), seg(P, Q)]
  const both = rng() < 0.5
  const ang = at30 ? `\\angle ${P} = 30^\\circ` : `\\angle ${Q} = 60^\\circ`
  return {
    text: `Fie $\\triangle ${name}$, $\\angle ${R} = 90^\\circ$, $${ang}$, $${short} = ${x}$ cm. Aflați ${both ? `$${hyp}$ și $${long}$` : `$${long}$`}.`,
    solution: lines(
      at30 ? '' : `$\\angle ${P} = 90^\\circ - 60^\\circ = 30^\\circ$.`,
      `Cateta $${short}$ se opune unghiului de $30^\\circ$, deci este jumătate din ipotenuză: $${hyp} = 2 \\cdot ${short} = ${2 * x}$ cm.`,
      `Din teorema lui Pitagora în $\\triangle ${name}$:`,
      `$$${long}^2 = ${hyp}^2 - ${short}^2 = ${2 * x}^2 - ${x}^2 = ${4 * x * x} - ${x * x} = ${3 * x * x},$$`,
      `$$${long} = ${rootEq(3 * x * x)}${cm}.$$`,
    ),
    verify: () => close(Math.sqrt(3) * x, Math.tan(Math.PI / 3) * x) && rootParts(3 * x * x)[1] === 3 && rootParts(3 * x * x)[0] === x,
    fig: rightFig(R, Q, P, x, x * Math.sqrt(3)),
  }
}

/** p. 94, ex. 5: the height of an equilateral triangle (and its area) */
export function equilateralHeight(rng: Rng): Made {
  const [A, B, C, D] = pick(rng, [['A', 'B', 'C', 'D'], ['M', 'N', 'P', 'Q'], ['E', 'F', 'G', 'H'], ['R', 'S', 'T', 'U']])
  const a = int(rng, 3, 30)
  const withArea = rng() < 0.5
  const H = (a * Math.sqrt(3)) / 2
  const fig = fit({ [A]: [a / 2, H], [B]: [0, 0], [C]: [a, 0], [D]: [a / 2, 0] }, { s: `${A}-${B}-${C}-${A}`, d: `${A}-${D}`, ra: [`${A}${D}${C}`] })
  const half = a % 2 === 0 ? `${a / 2}^2` : `\\left(${frac(a, 2)}\\right)^2`
  const sq = a % 2 === 0 ? `${a * a} - ${(a * a) / 4} = ${(3 * a * a) / 4}` : `${a * a} - ${frac(a * a, 4)} = ${frac(3 * a * a, 4)}`
  const AD = surd(a, 2, 3)
  return {
    text: `Fie $\\triangle ${A}${B}${C}$ echilateral cu $${A}${B} = ${a}$ cm și $${A}${D} \\perp ${B}${C}$, $${D} \\in [${B}${C}]$. Aflați lungimea lui $[${A}${D}]$${withArea ? ' și aria triunghiului' : ''}.`,
    solution: lines(
      `Într-un triunghi echilateral, înălțimea este și mediană: $${B}${D} = \\frac{${B}${C}}{2} = ${num(a, 2)}$ cm.`,
      `Din teorema lui Pitagora în $\\triangle ${A}${D}${B}$, dreptunghic în $${D}$:`,
      `$$${A}${D}^2 = ${A}${B}^2 - ${B}${D}^2 = ${a}^2 - ${half} = ${sq},$$`,
      a % 2 === 0
        ? `$$${A}${D} = ${rootEq((3 * a * a) / 4)}${cm}.$$`
        : `$$${A}${D} = \\sqrt{${frac(3 * a * a, 4)}} = \\frac{\\sqrt{${3 * a * a}}}{2} = ${AD}${cm}.$$`,
      withArea ? `$$\\mathcal{A}_{\\triangle ${A}${B}${C}} = \\frac{${B}${C} \\cdot ${A}${D}}{2} = \\frac{${a} \\cdot ${AD}}{2} = ${surd(a * a, 4, 3)}${cm2}.$$` : '',
    ),
    verify: () => close(dist(fig.p[A], fig.p[D]) / dist(fig.p[B], fig.p[C]), Math.sqrt(3) / 2) && close(exactValue(exact(a, 2, 3)), H),
    fig,
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 94, ex. 6: the leg next to 30° given; the perimeter and the area */
export function thirtyPerimeterArea(rng: Rng): Made {
  const AB = int(rng, 3, 48)
  const at30 = rng() < 0.5
  const ask = pick(rng, ['both', 'P', 'A'] as const)
  const x2 = frac(AB * AB, 3) // AC² = AB²/3
  const AC = surd(AB, 3, 3)
  const P = addExact(exact(AB, 1), exact(AB, 1, 3)) // AB + 3x = AB + AB√3
  const A = surd(AB * AB, 6, 3)
  const fig = rightFig('A', 'C', 'B', AB / Math.sqrt(3), AB)
  return {
    text: `Fie $\\triangle ABC$, $\\angle A = 90^\\circ$, ${at30 ? '$\\angle B = 30^\\circ$' : '$\\angle C = 60^\\circ$'}, $AB = ${AB}$ cm. Să se afle ${ask === 'both' ? 'perimetrul și aria' : ask === 'P' ? 'perimetrul' : 'aria'} triunghiului.`,
    solution: lines(
      at30 ? '' : '$\\angle B = 90^\\circ - 60^\\circ = 30^\\circ$.',
      'Cateta $AC$ se opune unghiului de $30^\\circ$, deci este jumătate din ipotenuză. Notăm $AC = x$, atunci $BC = 2x$.',
      'Din teorema lui Pitagora în $\\triangle ABC$:',
      `$$BC^2 = AB^2 + AC^2 \\Rightarrow 4x^2 = ${AB * AB} + x^2 \\Rightarrow 3x^2 = ${AB * AB} \\Rightarrow x^2 = ${x2},$$`,
      AB % 3 === 0
        ? `$$AC = x = ${rootEq((AB * AB) / 3)}${cm}, \\quad BC = 2x = ${surd((2 * AB) / 3, 1, 3)}${cm}.$$`
        : `$$AC = x = \\frac{${AB}}{\\sqrt{3}} = ${AC}${cm}, \\quad BC = 2x = ${surd(2 * AB, 3, 3)}${cm}.$$`,
      ask === 'A' ? '' : `$$\\mathcal{P}_{\\triangle ABC} = AB + AC + BC = ${AB} + ${AC} + ${surd(2 * AB, 3, 3)} = ${exactTex(P)}${cm}${ask === 'P' ? '.' : ','}$$`,
      ask === 'P' ? '' : `$$\\mathcal{A}_{\\triangle ABC} = \\frac{AB \\cdot AC}{2} = \\frac{${AB} \\cdot ${AC}}{2} = ${A}${cm2}.$$`,
    ),
    verify: () => {
      const ac = AB * Math.tan(Math.PI / 6), bc = AB / Math.cos(Math.PI / 6)
      return close(exactValue(P), AB + ac + bc) && close(exactValue(exact(AB * AB, 6, 3)), (AB * ac) / 2) && close(dist(fig.p.B, fig.p.C), bc * (dist(fig.p.A, fig.p.B) / AB))
    },
    fig,
  }
}

/** right triangles that share the leg h: h → the other legs */
const SHARED = (() => {
  const m = new Map<number, number[]>()
  for (const [a, b] of TRIPLES) for (const [h, o] of [[a, b], [b, a]]) m.set(h, [...(m.get(h) ?? []), o])
  return m
})()

/** p. 94, ex. 9: the right trapezoid from the small base, the height and the diagonal AC */
export function rightTrapezoidDiagonal(rng: Rng): Made {
  let h: number, u: number, v: number
  for (;;) {
    h = pick(rng, [...SHARED.keys()].filter((k) => k <= 60 && SHARED.get(k)!.length >= 2))
    const o = SHARED.get(h)!
    ;[u, v] = [pick(rng, o), pick(rng, o)]
    if (u > v && u - v >= 2 && u <= 4 * h && h <= 3 * u && u <= 80) break
  }
  const AB = u - v, AC = Math.hypot(h, u), BC = Math.hypot(h, v)
  const D: Pt = [0, 0], C: Pt = [u, 0], A: Pt = [0, h], B: Pt = [AB, h], E: Pt = [AB, 0]
  const fig = fit({ A, B, C, D, E }, { s: 'A-B-C-D-A A-C', d: 'B-E', ra: ['ADC', 'BEC'] })
  const area = rng() < 0.5
  return {
    text: `În trapezul dreptunghic $ABCD$, $AB \\parallel CD$, $\\angle A = \\angle D = 90^\\circ$, se cunosc $AB = ${AB}$ cm, $AD = ${h}$ cm și $AC = ${AC}$ cm. Aflați ${area ? 'aria' : 'perimetrul'} trapezului.`,
    solution: lines(
      'Din teorema lui Pitagora în $\\triangle ADC$, dreptunghic în $D$:',
      `$$DC^2 = AC^2 - AD^2 = ${AC * AC} - ${h * h} = ${u * u} \\Rightarrow DC = ${u}${cm}.$$`,
      area ? '' : `Ducem $BE \\perp DC$, $E \\in DC$. $ABED$ este dreptunghi, deci $BE = AD = ${h}$ cm și $DE = AB = ${AB}$ cm, iar $EC = DC - DE = ${u} - ${AB} = ${v}$ cm.`,
      area ? '' : 'Din teorema lui Pitagora în $\\triangle BEC$, dreptunghic în $E$:',
      area ? '' : `$$BC^2 = BE^2 + EC^2 = ${h * h} + ${v * v} = ${BC * BC} \\Rightarrow BC = ${BC}${cm}.$$`,
      area
        ? `$$\\mathcal{A}_{ABCD} = \\frac{(AB + DC) \\cdot AD}{2} = \\frac{(${AB} + ${u}) \\cdot ${h}}{2} = ${num((AB + u) * h, 2)}${cm2}.$$`
        : `$$\\mathcal{P}_{ABCD} = AB + BC + CD + DA = ${AB} + ${BC} + ${u} + ${h} = ${AB + BC + u + h}${cm}.$$`,
    ),
    verify: () => close(dist(A, C), AC) && close(dist(B, C), BC) && Number.isInteger(BC) && Number.isInteger(AC),
    fig,
  }
}

/** p. 94, ex. 11: the isosceles trapezoid from its bases and height: the perimeter (and a diagonal) */
export function isoscelesTrapezoid(rng: Rng): Made {
  const d = int(rng, 1, 8), h = int(rng, 2, 12), b = int(rng, 2, 14)
  const DC = b + 2 * d
  const L2 = d * d + h * h, [k, m] = rootParts(L2)
  const P = addExact(exact(b + DC, 1), exact(2 * k, 1, m))
  const diag = rng() < 0.4
  const D2 = h * h + (b + d) * (b + d)
  const D: Pt = [0, 0], C: Pt = [DC, 0], A: Pt = [d, h], B: Pt = [d + b, h], E: Pt = [d, 0], F: Pt = [d + b, 0]
  const fig = fit({ A, B, C, D, E, F }, { s: `A-B-C-D-A${diag ? ' A-C' : ''}`, d: 'A-E B-F', ra: ['AED', 'BFC'] })
  return {
    text: `Aflați perimetrul ${diag ? 'și lungimea diagonalei $AC$ ale ' : ''}trapezului $ABCD$ isoscel, $AB \\parallel CD$, știind că $AB = ${b}$ cm, $DC = ${DC}$ cm și înălțimea trapezului este de ${h} cm.`,
    solution: lines(
      'Ducem $AE \\perp DC$ și $BF \\perp DC$, $E, F \\in DC$. $ABFE$ este dreptunghi, deci $EF = AB$; triunghiurile dreptunghice $AED$ și $BFC$ sunt congruente (I.C.), deci',
      `$$DE = FC = \\frac{DC - AB}{2} = \\frac{${DC} - ${b}}{2} = ${d}${cm}.$$`,
      'Din teorema lui Pitagora în $\\triangle AED$, dreptunghic în $E$:',
      `$$AD^2 = AE^2 + DE^2 = ${h}^2 + ${d}^2 = ${L2} \\Rightarrow AD = BC = ${rootEq(L2)}${cm}.$$`,
      `$$\\mathcal{P}_{ABCD} = AB + DC + 2 \\cdot AD = ${b} + ${DC} + ${m === 1 ? 2 * k : `2 \\cdot ${surd(k, 1, m)}`} = ${exactTex(P)}${cm}.$$`,
      diag ? `În $\\triangle AEC$, dreptunghic în $E$: $EC = DC - DE = ${b + d}$ cm și $AC^2 = AE^2 + EC^2 = ${h * h} + ${(b + d) * (b + d)} = ${D2}$, deci $AC = ${rootEq(D2)}$ cm.` : '',
    ),
    verify: () => close(exactValue(P), dist(A, B) + dist(B, C) + dist(C, D) + dist(D, A)) && close(dist(A, C) ** 2, D2),
    fig,
  }
}

/** p. 94, ex. 12: the two heights AD and BE of an isosceles triangle */
export function isoscelesHeights(rng: Rng): Made {
  let half: number, AD: number, AB: number
  do {
    const [a, b, c] = triple(rng, 75)
    ;[half, AD] = rng() < 0.5 ? [a, b] : [b, a]
    AB = c
  } while (AD <= half || AD > 4 * half)
  const BC = 2 * half
  // given the sides, or the lateral side and the height AD
  // given the two sides, the lateral side and the height AD, or the base and the height AD
  const given = pick(rng, ['sides', 'sides', 'height', 'base'] as const)
  const fromHeight = given === 'height'
  const A: Pt = [half, AD], B: Pt = [0, 0], C: Pt = [BC, 0], D: Pt = [half, 0]
  const E = foot(B, A, C)
  const fig = fit({ A, B, C, D, E }, { s: 'A-B-C-A', d: 'A-D B-E', ra: ['ADC', 'BEC'] })
  return {
    text: fromHeight
      ? `În $\\triangle ABC$ isoscel, $[AB] \\equiv [AC]$, $AB = ${AB}$ cm, iar înălțimea $AD$, $D \\in [BC]$, are lungimea de ${AD} cm. Aflați baza $BC$ și înălțimea $BE$, $E \\in [AC]$.`
      : given === 'base'
        ? `În $\\triangle ABC$ isoscel, $[AB] \\equiv [AC]$, baza este $BC = ${BC}$ cm, iar înălțimea $AD$, $D \\in [BC]$, are lungimea de ${AD} cm. Aflați latura $AB$ și înălțimea $BE$, $E \\in [AC]$.`
        : `Să se afle înălțimile $AD$ și $BE$ ale $\\triangle ABC$ isoscel, $[AB] \\equiv [AC]$, $D \\in [BC]$, $E \\in [AC]$, dacă se cunosc $AB = ${AB}$ cm, $BC = ${BC}$ cm.`,
    solution: lines(
      fromHeight
        ? `Din teorema lui Pitagora în $\\triangle ADB$, dreptunghic în $D$: $BD^2 = AB^2 - AD^2 = ${AB * AB} - ${AD * AD} = ${half * half}$, deci $BD = ${half}$ cm. Înălțimea $AD$ este și mediană, deci $BC = 2 \\cdot BD = ${BC}$ cm.`
        : `În triunghiul isoscel $ABC$, înălțimea $AD$ este și mediană: $BD = DC = \\frac{BC}{2} = ${half}$ cm.`,
      fromHeight ? '' : 'Din teorema lui Pitagora în $\\triangle ADB$, dreptunghic în $D$:',
      given === 'sides' ? `$$AD^2 = AB^2 - BD^2 = ${AB * AB} - ${half * half} = ${AD * AD} \\Rightarrow AD = ${AD}${cm}.$$` : '',
      given === 'base' ? `$$AB^2 = AD^2 + BD^2 = ${AD * AD} + ${half * half} = ${AB * AB} \\Rightarrow AB = AC = ${AB}${cm}.$$` : '',
      'Scriem aria triunghiului în două moduri:',
      `$$\\mathcal{A}_{\\triangle ABC} = \\frac{BC \\cdot AD}{2} = \\frac{AC \\cdot BE}{2} \\Rightarrow BE = \\frac{BC \\cdot AD}{AC} = \\frac{${BC} \\cdot ${AD}}{${AB}} = ${num(BC * AD, AB)}${cm}.$$`,
    ),
    verify: () => close(dist(B, E), (BC * AD) / AB) && close(dist(A, B), AB) && E[1] > 0 && E[1] < AD,
    fig,
  }
}

/** p. 94, ex. 14 and 15: three sides; the converse of Pythagoras, then the height on the longest side */
export function converseHeight(rng: Rng): Made {
  let a: number, b: number, c: number
  do {
    const [p, q, r] = pick(rng, PRIMITIVE.filter((t) => t[2] <= 65))
    const k = int(rng, 1, 3)
    ;[a, b, c] = [p * k, q * k, r * k]
  } while (c > 75)
  // the right angle at V; the hypotenuse is the side opposite V
  const V = pick(rng, ['A', 'B', 'C'])
  const [X, Y] = 'ABC'.replace(V, '').split('')
  const seg = segOf('ABC')
  const hyp = seg(X, Y), [l1, l2] = rng() < 0.5 ? [seg(V, X), seg(V, Y)] : [seg(V, Y), seg(V, X)]
  const len: Record<string, number> = { [hyp]: c, [l1]: a, [l2]: b }
  const order = ['AB', 'BC', 'AC']
  const data = order.map((s) => `$${s} = ${len[s]}$ cm`)
  const listed = `${data[0]}, ${data[1]} și ${data[2]}`
  const text = rng() < 0.5
    ? `Fie $\\triangle ABC$ cu ${listed}. Aflați înălțimea corespunzătoare laturii $${hyp}$.`
    : `În $\\triangle ABC$ se cunosc ${listed}. Aflați înălțimea corespunzătoare laturii $${hyp}$.`
  return {
    text,
    solution: lines(
      `$${hyp}^2 = ${c * c}$ și $${l1}^2 + ${l2}^2 = ${a * a} + ${b * b} = ${a * a + b * b}$.`,
      `Cum $${hyp}^2 = ${l1}^2 + ${l2}^2$, din reciproca teoremei lui Pitagora $\\triangle ABC$ este dreptunghic în $${V}$.`,
      `Fie $${V}D \\perp ${hyp}$, $D \\in ${hyp}$. Scriem aria în două moduri:`,
      `$$\\frac{${hyp} \\cdot ${V}D}{2} = \\frac{${l1} \\cdot ${l2}}{2} \\Rightarrow ${V}D = \\frac{${l1} \\cdot ${l2}}{${hyp}} = \\frac{${a} \\cdot ${b}}{${c}} = ${num(a * b, c)}${cm}.$$`,
    ),
    verify: () => {
      const s = (a + b + c) / 2
      const heron = Math.sqrt(s * (s - a) * (s - b) * (s - c))
      return close((2 * heron) / c, (a * b) / c) && a * a + b * b === c * c
    },
    noFig: true,
  }
}

/** p. 95, ex. 28: the triangle MNP in the square; the converse of Pythagoras and its area */
export function squareTriangle(rng: Rng): Made {
  let u: number, v: number
  do [u, v] = [int(rng, 1, 12), int(rng, 1, 12)]; while (u === v || Math.max(u, v) > 4 * Math.min(u, v))
  const s = u + v, S = u * u + v * v
  const A: Pt = [0, 0], B: Pt = [s, 0], C: Pt = [s, s], D: Pt = [0, s]
  const M: Pt = [u, 0], N: Pt = [s, u], P: Pt = [0, s - u], Q: Pt = [s, s - u]
  const fig = fit({ A, B, C, D, M, N, P }, { s: 'A-B-C-D-A M-N-P-M' })
  const PN2 = s * s + (u - v) * (u - v)
  return {
    text: `În pătratul $ABCD$ se înscrie $\\triangle MNP$ astfel încât $M \\in [AB]$, $N \\in [BC]$, $P \\in [AD]$. Dacă $[AM] \\equiv [BN] \\equiv [PD]$, $AM = ${u}$ cm și $NC = ${v}$ cm, arătați că $\\triangle MNP$ este dreptunghic și calculați aria acestuia.`,
    solution: lines(
      `Latura pătratului este $BC = BN + NC = ${u} + ${v} = ${s}$ cm, deci $MB = AB - AM = ${v}$ cm și $AP = AD - PD = ${v}$ cm.`,
      `Din teorema lui Pitagora în $\\triangle MAP$ și $\\triangle NBM$, dreptunghice în $A$, respectiv $B$: $MP^2 = AM^2 + AP^2 = ${u * u} + ${v * v} = ${S}$ și $MN^2 = BN^2 + BM^2 = ${u * u} + ${v * v} = ${S}$.`,
      `Ducem $PQ \\perp BC$, $Q \\in BC$: $ABQP$ este dreptunghi, deci $PQ = AB = ${s}$ cm, $BQ = AP = ${v}$ cm și $QN = ${Math.abs(u - v)}$ cm. În $\\triangle PQN$: $PN^2 = PQ^2 + QN^2 = ${s * s} + ${(u - v) * (u - v)} = ${PN2}$.`,
      `Cum $MN^2 + MP^2 = ${S} + ${S} = ${PN2} = PN^2$, din reciproca teoremei lui Pitagora $\\triangle MNP$ este dreptunghic în $M$ (și isoscel).`,
      `$$\\mathcal{A}_{\\triangle MNP} = \\frac{MN \\cdot MP}{2} = \\frac{MN^2}{2} = \\frac{${S}}{2} = ${num(S, 2)}${cm2}.$$`,
    ),
    verify: () => {
      const dot = (N[0] - M[0]) * (P[0] - M[0]) + (N[1] - M[1]) * (P[1] - M[1])
      return close(dot, 0) && close(dist(M, N) * dist(M, P) / 2, S / 2) && close(dist(P, Q) ** 2 + dist(Q, N) ** 2, PN2)
    },
    fig,
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 95, ex. 23: a right trapezoid whose AB, CD, BC are proportional to given numbers; a) a distance, b) DB */
export function proportionalTrapezoid(rng: Rng): Made {
  let h: number, pr: number, r: number, s: number
  const byDistance = rng() < 0.5
  do {
    const [p, q, rr] = byDistance ? [3, 4, 5] : pick(rng, [[3, 4, 5], [5, 12, 13], [8, 15, 17]])
    ;[h, pr] = rng() < 0.5 ? [p, q] : [q, p]
    r = rr
    s = int(rng, 1, 7)
  } while (gcd(gcd(s, s + pr), r) !== 1 || s + pr > 2.6 * h * (byDistance ? 1 : 1.3))
  const c = s + pr // DC : AB : BC = c : s : r
  const intro = `Să se afle aria unui trapez dreptunghic $ABCD$, $AB \\parallel CD$, $AD \\perp DC$, dacă $AB$, $CD$, $BC$ sunt direct proporționale cu numerele ${s}, ${c}, ${r} și`
  const setup = [
    `Fie $AB = ${s}k$, $CD = ${c}k$, $BC = ${r}k$. Ducem $BE \\perp DC$, $E \\in DC$; $ABED$ este dreptunghi, deci $DE = AB = ${s}k$, $EC = ${c}k - ${s}k = ${pr}k$ și $BE = AD$.`,
    `Din teorema lui Pitagora în $\\triangle BEC$: $BE^2 = BC^2 - EC^2 = ${r * r}k^2 - ${pr * pr}k^2 = ${h * h}k^2$, deci $AD = BE = ${h}k$.`,
  ]
  const areaK = (s + c) * h // area = areaK·k²/2
  if (byDistance) {
    const k = int(rng, 1, 8)
    const d = (c * h * k) / r
    const D: Pt = [0, 0], C: Pt = [c * k, 0], A: Pt = [0, h * k], B: Pt = [s * k, h * k]
    const F = foot(D, B, C)
    const fig = fit({ A, B, C, D, F }, { s: 'A-B-C-D-A D-B', d: 'D-F', ra: ['ADC', 'DFC'] })
    return {
      text: `${intro} distanța de la $D$ la latura $BC$ este de $${fmt(d)}$ cm.`,
      solution: lines(
        ...setup,
        `Fie $DF \\perp BC$, $F \\in BC$. Scriem aria $\\triangle DBC$ în două moduri: $\\frac{DC \\cdot BE}{2} = \\frac{BC \\cdot DF}{2}$, deci $DF = \\frac{DC \\cdot BE}{BC} = \\frac{${c}k \\cdot ${h}k}{${r}k} = ${frac(c * h, r)}k$.`,
        `$$${frac(c * h, r)}k = ${fmt(d)} \\Rightarrow k = ${k}.$$`,
        `$$\\mathcal{A}_{ABCD} = \\frac{(AB + CD) \\cdot AD}{2} = \\frac{(${s * k} + ${c * k}) \\cdot ${h * k}}{2} = ${num(areaK * k * k, 2)}${cm2}.$$`,
      ),
      verify: () => close(dist(D, F), d) && close(dist(B, C), r * k) && close(((dist(A, B) + dist(C, D)) * dist(A, D)) / 2, (areaK * k * k) / 2),
      fig,
    }
  }
  const n = int(rng, 2, 10) // k² = n
  const DB2 = (h * h + s * s) * n
  const [dk, dm] = rootParts(DB2)
  const k = Math.sqrt(n)
  const D: Pt = [0, 0], C: Pt = [c * k, 0], A: Pt = [0, h * k], B: Pt = [s * k, h * k]
  const fig = fit({ A, B, C, D }, { s: 'A-B-C-D-A D-B', ra: ['ADC'] })
  return {
    text: `${intro} $DB = ${surd(dk, 1, dm)}$ cm.`,
    solution: lines(
      ...setup,
      'Din teorema lui Pitagora în $\\triangle DAB$, dreptunghic în $A$:',
      `$$DB^2 = AD^2 + AB^2 = ${h * h}k^2 + ${s * s}k^2 = ${h * h + s * s}k^2 \\Rightarrow ${h * h + s * s}k^2 = ${DB2} \\Rightarrow k^2 = ${n}.$$`,
      `$$\\mathcal{A}_{ABCD} = \\frac{(AB + CD) \\cdot AD}{2} = \\frac{(${s}k + ${c}k) \\cdot ${h}k}{2} = ${frac(areaK, 2)}k^2 = ${frac(areaK, 2)} \\cdot ${n} = ${num(areaK * n, 2)}${cm2}.$$`,
    ),
    verify: () => close(dist(D, B) ** 2, DB2) && close(dist(B, C), r * k) && close(((dist(A, B) + dist(C, D)) * dist(A, D)) / 2, (areaK * n) / 2),
    fig,
  }
}

/** p. 95, ex. 27: the perpendicular bisector of the hypotenuse meets the longer leg AB in E */
export function perpendicularBisector(rng: Rng): Made {
  let AC: number, AB: number, BC: number
  do {
    const [p, q, r] = pick(rng, PRIMITIVE.filter((t) => t[2] <= 65))
    const k = int(rng, 1, 10)
    ;[AC, AB, BC] = [p * k, q * k, r * k]
  } while (BC > 80 || AB > 3.5 * AC)
  const x = (BC * BC) / (2 * AB) // BE = EC
  const A: Pt = [0, 0], B: Pt = [AB, 0], C: Pt = [0, AC], M = mid(B, C), E: Pt = [AB - x, 0]
  const fig = fit({ A, B, C, M, E }, { s: 'A-B-C-A M-E', d: 'E-C', ra: ['BAC', 'EMB'] })
  const ask = pick(rng, ['AEC', 'BEC', 'BEC', 'area', 'AE'] as const)
  const aec = ask === 'AEC'
  const goal = ask === 'area' ? 'aria $\\triangle BEC$' : ask === 'AE' ? 'lungimea segmentului $AE$' : `perimetrul $\\triangle ${ask}$`
  return {
    text: `În $\\triangle ABC$ dreptunghic în $\\angle A$, $AB = ${AB}$ cm, $AC = ${AC}$ cm și $M$ este mijlocul laturii $BC$. Din $M$ se ridică perpendiculara pe $BC$ care intersectează $AB$ în $E$. Să se afle ${goal}.`,
    solution: lines(
      `Din teorema lui Pitagora în $\\triangle ABC$: $BC^2 = AB^2 + AC^2 = ${AB * AB} + ${AC * AC} = ${BC * BC}$, deci $BC = ${BC}$ cm.`,
      `$E$ se află pe mediatoarea segmentului $[BC]$, deci $EB = EC$. Notăm $EB = EC = x$; atunci $AE = AB - x = ${AB} - x$.`,
      'Din teorema lui Pitagora în $\\triangle EAC$, dreptunghic în $A$:',
      `$$x^2 = (${AB} - x)^2 + ${AC}^2 \\Rightarrow x^2 = ${AB * AB} - ${2 * AB}x + x^2 + ${AC * AC} \\Rightarrow ${2 * AB}x = ${BC * BC} \\Rightarrow x = ${num(BC * BC, 2 * AB)}.$$`,
      ask === 'AEC'
        ? `$$\\mathcal{P}_{\\triangle AEC} = AE + EC + AC = (AB - x) + x + AC = AB + AC = ${AB + AC}${cm}.$$`
        : ask === 'BEC'
          ? `$$\\mathcal{P}_{\\triangle BEC} = 2x + BC = 2 \\cdot ${num(BC * BC, 2 * AB)} + ${BC} = ${num(BC * BC + BC * AB, AB)}${cm}.$$`
          : ask === 'area'
            ? `Cum $AC \\perp AB$, $AC$ este înălțimea $\\triangle BEC$ din $C$: $$\\mathcal{A}_{\\triangle BEC} = \\frac{BE \\cdot AC}{2} = \\frac{${num(BC * BC, 2 * AB)} \\cdot ${AC}}{2} = ${num(BC * BC * AC, 4 * AB)}${cm2}.$$`
            : `$$AE = AB - x = ${AB} - ${num(BC * BC, 2 * AB)} = ${num(2 * AB * AB - BC * BC, 2 * AB)}${cm}.$$`,
    ),
    verify: () => {
      const dot = (E[0] - M[0]) * (C[0] - B[0]) + (E[1] - M[1]) * (C[1] - B[1])
      const per = aec ? dist(A, E) + dist(E, C) + dist(A, C) : dist(B, E) + dist(E, C) + dist(B, C)
      return close(dot, 0) && E[0] >= 0 && close(per, aec ? AB + AC : 2 * x + BC)
        && close((dist(B, E) * AC) / 2, (BC * BC * AC) / (4 * AB)) && close(dist(A, E), (2 * AB * AB - BC * BC) / (2 * AB))
    },
    fig,
  }
}

/** p. 96, ex. 45: the bulb D on AB at equal distances from AC and BC (the terrace) */
export function bulbOnLeg(rng: Rng): Made {
  let AB: number, BC: number, AC: number
  do {
    const [p, q, r] = triple(rng, 75)
    ;[AB, BC] = rng() < 0.5 ? [p, q] : [q, p]
    AC = r
  } while (AB > 3 * BC || BC > 3 * AB)
  const fromA = rng() < 0.5
  const AE = AC - BC
  const x = (AB * AB - AE * AE) / (2 * AB)
  const B: Pt = [0, 0], C: Pt = [BC, 0], A: Pt = [0, AB], D: Pt = [0, x]
  const E = foot(D, A, C)
  const fig = fit({ A, B, C, D, E }, { s: 'A-B-C-A D-E', d: 'D-C', ra: ['ABC', 'DEA'] })
  return {
    text: `O casă are o terasă în formă de triunghi dreptunghic $ABC$, $\\angle B = 90^\\circ$, cu $AC = ${AC}$ m și $BC = ${BC}$ m. Vrem să amplasăm un bec $D$ pe $AB$, la egală distanță de $AC$ și $BC$. La ce distanță de ${fromA ? 'vârful $A$' : 'vârful $B$'} trebuie pus becul?`,
    solution: lines(
      `Din teorema lui Pitagora în $\\triangle ABC$: $AB^2 = AC^2 - BC^2 = ${AC * AC} - ${BC * BC} = ${AB * AB}$, deci $AB = ${AB}$ m.`,
      'Fie $DE \\perp AC$, $E \\in AC$. Cum $AB \\perp BC$, distanța de la $D$ la $BC$ este $DB$; vrem $DB = DE = x$.',
      `Triunghiurile dreptunghice $DBC$ și $DEC$ au ipotenuza $DC$ comună și $DB = DE$, deci sunt congruente (I.C.): $CE = CB = ${BC}$ m și $AE = AC - CE = ${AE}$ m.`,
      'Din teorema lui Pitagora în $\\triangle AED$, dreptunghic în $E$, cu $AD = AB - x$:',
      `$$(${AB} - x)^2 = x^2 + ${AE}^2 \\Rightarrow ${AB * AB} - ${2 * AB}x = ${AE * AE} \\Rightarrow x = ${num(AB * AB - AE * AE, 2 * AB)}.$$`,
      fromA
        ? `Becul se pune pe $AB$ la $AD = AB - x = ${AB} - ${num(AB * AB - AE * AE, 2 * AB)} = ${num(AB * AB + AE * AE, 2 * AB)}$ m de $A$.`
        : `Becul se pune pe $AB$ la $BD = ${num(AB * AB - AE * AE, 2 * AB)}$ m de $B$.`,
    ),
    verify: () => close(dist(D, E), x) && close(dist(D, B), x) && x > 0 && x < AB && close(AB - x, (AB * AB + AE * AE) / (2 * AB)),
    fig,
  }
}

/** p. 96, ex. 48: the radius of the circle around an isosceles trapezoid (the centre may be outside) */
export function circumTrapezoid(rng: Rng): Made {
  let a: number, c: number, h: number, AD: number
  do {
    const [p, q, r] = pick(rng, TRIPLES.filter((t) => t[2] <= 30))
    const [d, hh] = rng() < 0.5 ? [p, q] : [q, p]
    a = int(rng, 1, 10)
    c = a + d
    h = hh
    AD = r
  } while (c > 20 || h > 1.6 * c)
  const pNum = a * a + h * h - c * c // OM = p/(2h), signed towards AB
  const N2 = pNum * pNum + 4 * h * h * c * c // R = √N2 / (2h)
  const [k, m] = rootParts(N2)
  const R = Math.sqrt(N2) / (2 * h)
  const y = pNum / (2 * h)
  const Dp: Pt = [-c, 0], Cp: Pt = [c, 0], Ap: Pt = [-a, h], Bp: Pt = [a, h], M: Pt = [0, 0], N: Pt = [0, h], O: Pt = [0, y]
  const fig = fit({ A: Ap, B: Bp, C: Cp, D: Dp, M, N, O }, { s: 'A-B-C-D-A', d: `${y < 0 ? 'O' : 'M'}-N O-D`, c: [{ at: 'O', r: R }], dot: 'O' })
  const x = frac(Math.abs(pNum), 2 * h)
  return {
    text: `Să se afle raza cercului circumscris unui trapez $ABCD$ dacă se știe că $AB \\parallel CD$, $AB = ${2 * a}$ cm, $DC = ${2 * c}$ cm și $AD = ${AD}$ cm.`,
    solution: lines(
      `Un trapez inscriptibil este isoscel. Ducem $AE \\perp DC$, $E \\in DC$: $DE = \\frac{DC - AB}{2} = ${c - a}$ cm, iar din teorema lui Pitagora în $\\triangle AED$: $AE^2 = AD^2 - DE^2 = ${AD * AD} - ${(c - a) * (c - a)} = ${h * h}$, deci $AE = ${h}$ cm.`,
      `Fie $N$ și $M$ mijloacele bazelor $[AB]$ și $[DC]$; $MN \\perp DC$, $MN = ${h}$ cm. Centrul $O$ al cercului este egal depărtat de $D$ și $C$, de $A$ și $B$, deci se află pe dreapta $MN$. Notăm $OM = x$, cu $O$ de aceeași parte a lui $DC$ ca $AB$ (dacă $x$ iese negativ, $O$ este de cealaltă parte).`,
      'Din teorema lui Pitagora în $\\triangle OMD$ și $\\triangle ONA$, cu $OD = OA = R$:',
      `$$x^2 + ${c}^2 = (${h} - x)^2 + ${a}^2 \\Rightarrow ${c * c} = ${h * h} - ${2 * h}x + ${a * a} \\Rightarrow x = ${frac(pNum, 2 * h)}.$$`,
      pNum < 0 ? `Deci $O$ este în exteriorul trapezului, de cealaltă parte a lui $DC$, cu $OM = ${x}$ cm.` : pNum === 0 ? 'Deci $O = M$, mijlocul bazei mari.' : '',
      `$$R^2 = OM^2 + DM^2 = ${pNum === 0 ? '0' : `\\left(${x}\\right)^2`} + ${c}^2 = ${frac(N2, 4 * h * h)} \\Rightarrow R = ${isSquare(N2) ? '' : `\\sqrt{${frac(N2, 4 * h * h)}} = `}${surd(k, 2 * h, m)}${cm}.$$`,
    ),
    verify: () => close(dist(O, Ap), R) && close(dist(O, Dp), R) && close(dist(O, Cp), R) && close(dist(Ap, Dp), AD) && close(k * Math.sqrt(m) / (2 * h), R),
    fig,
  }
}

/** p. 96, ex. 49: ∡A − ∡C = 90°, so the parallel BE to AD makes a right angle at B; the base DC */
export function complementTrapezoid(rng: Rng): Made {
  let p: number, q: number, r: number, b: number
  do {
    const [x, y, z] = pick(rng, PRIMITIVE.filter((t) => t[2] <= 25))
    const k = int(rng, 1, 3)
    ;[p, q] = rng() < 0.5 ? [x * k, y * k] : [y * k, x * k]
    r = z * k
    b = int(rng, 2, 12)
  } while (r > 45 || b > r)
  // AD = p, BC = q, EC = r; D at the origin, DC on the x axis
  const DC = b + r
  const D: Pt = [0, 0], C: Pt = [DC, 0], A: Pt = [(p * p) / r, (p * q) / r], B: Pt = [(p * p) / r + b, (p * q) / r], E: Pt = [b, 0]
  const fig = fit({ A, B, C, D, E }, { s: 'A-B-C-D-A', d: 'B-E' })
  const withArea = rng() < 0.4
  const hgt = (p * q) / r
  return {
    text: `Fie trapezul $ABCD$, $AB \\parallel CD$, în care $\\angle A - \\angle C = 90^\\circ$, $AD = ${p}$ cm, $AB = ${b}$ cm, $BC = ${q}$ cm. Aflați lungimea laturii $DC$${withArea ? ' și aria trapezului' : ''}.`,
    solution: lines(
      'Cum $AB \\parallel CD$, $\\angle D = 180^\\circ - \\angle A$, deci $\\angle D + \\angle C = 180^\\circ - (\\angle A - \\angle C) = 90^\\circ$.',
      `Ducem $BE \\parallel AD$, $E \\in DC$. $ABED$ este paralelogram: $BE = AD = ${p}$ cm, $DE = AB = ${b}$ cm, iar $\\angle BEC = \\angle D$ (unghiuri corespondente).`,
      'În $\\triangle BEC$: $\\angle BEC + \\angle C = 90^\\circ$, deci $\\angle EBC = 90^\\circ$. Din teorema lui Pitagora:',
      `$$EC^2 = BE^2 + BC^2 = ${p * p} + ${q * q} = ${r * r} \\Rightarrow EC = ${r}${cm}, \\quad DC = DE + EC = ${b} + ${r} = ${DC}${cm}.$$`,
      withArea ? `Înălțimea trapezului este înălțimea din $B$ a $\\triangle EBC$: $h = \\frac{BE \\cdot BC}{EC} = \\frac{${p} \\cdot ${q}}{${r}} = ${num(p * q, r)}$ cm.` : '',
      withArea ? `$$\\mathcal{A}_{ABCD} = \\frac{(AB + DC) \\cdot h}{2} = \\frac{${b + DC} \\cdot ${num(p * q, r)}}{2} = ${num((b + DC) * p * q, 2 * r)}${cm2}.$$` : '',
    ),
    verify: () => {
      const angDAB = Math.acos(((D[0] - A[0]) * (B[0] - A[0]) + (D[1] - A[1]) * (B[1] - A[1])) / (dist(A, D) * dist(A, B)))
      const angC = Math.acos(((B[0] - C[0]) * (D[0] - C[0]) + (B[1] - C[1]) * (D[1] - C[1])) / (dist(C, B) * dist(C, D)))
      return close(angDAB - angC, Math.PI / 2) && close(dist(A, D), p) && close(dist(B, C), q) && close(dist(A, B), b) && close(dist(D, C), DC) && close(hgt, A[1])
    },
    fig,
  }
}

/** p. 97, ex. 55: P on the hypotenuse projects to E and F on the legs; EF is least when AP ⊥ BC */
export function shortestProjection(rng: Rng): Made {
  let AB: number, AC: number, BC: number
  do {
    const [p, q, r] = pick(rng, PRIMITIVE.filter((t) => t[2] <= 65))
    const k = int(rng, 1, 8)
    ;[AB, AC] = rng() < 0.5 ? [p * k, q * k] : [q * k, p * k]
    BC = r * k
  } while (BC > 100 || Math.max(AB, AC) > 3.5 * Math.min(AB, AC))
  // given the two legs, or a leg and the hypotenuse
  const withHyp = rng() < 0.4
  const A: Pt = [0, 0], B: Pt = [0, AB], C: Pt = [AC, 0]
  const P = along(B, C, 0.62), E: Pt = [0, P[1]], F: Pt = [P[0], 0]
  const fig = fit({ A, B, C, P, E, F }, { s: 'A-B-C-A P-E P-F E-F', d: 'A-P', ra: ['BAC'] })
  const ap = num(AB * AC, BC)
  return {
    text: `În $\\triangle ABC$ cu $\\angle A = 90^\\circ$ se ia pe latura $BC$ un punct arbitrar $P$ care se proiectează pe laturile $AB$ și $AC$ în $E$, respectiv $F$. Care este poziția punctului $P$ astfel încât lungimea segmentului $EF$ să fie minimă? Determinați această lungime dacă $AB = ${AB}$ cm și ${withHyp ? `$BC = ${BC}$` : `$AC = ${AC}$`} cm.`,
    solution: lines(
      '$AEPF$ are trei unghiuri drepte ($A$, $E$, $F$), deci este dreptunghi, iar diagonalele lui sunt egale: $EF = AP$.',
      '$AP$ este cea mai mică atunci când $AP \\perp BC$ (perpendiculara este mai scurtă decât orice oblică), adică atunci când $P$ este piciorul înălțimii din $A$.',
      withHyp
        ? `Din teorema lui Pitagora: $AC^2 = BC^2 - AB^2 = ${BC * BC} - ${AB * AB} = ${AC * AC}$, deci $AC = ${AC}$ cm.`
        : `Din teorema lui Pitagora: $BC^2 = AB^2 + AC^2 = ${AB * AB} + ${AC * AC} = ${BC * BC}$, deci $BC = ${BC}$ cm.`,
      'Scriem aria în două moduri:',
      `$$\\frac{BC \\cdot AP}{2} = \\frac{AB \\cdot AC}{2} \\Rightarrow AP = \\frac{${AB} \\cdot ${AC}}{${BC}} = ${ap}${cm}, \\quad EF_{\\min} = ${ap}${cm}.$$`,
    ),
    verify: () => {
      // scan P along BC: the least EF is the distance from A to BC
      let least = Infinity
      for (let i = 0; i <= 4000; i++) {
        const X = along([0, AB], [AC, 0], i / 4000)
        least = Math.min(least, Math.hypot(X[0], X[1]))
      }
      return Math.abs(least - (AB * AC) / BC) < 1e-3 * BC && close(dist(E, F), dist(A, P))
    },
    fig,
  }
}

// ───────────────────── the rest of the lesson (added 9 December 2026) ─────────────────────

/** (p/q)² for a sum of squares: 6^2, \left(7{,}5\right)^2, \left(\frac{5}{3}\right)^2 */
const sqN = (p: number, q = 1) => {
  const t = num(p, q)
  return /^\d+$/.test(t) ? `${t}^2` : `\\left(${t}\\right)^2`
}
const sum = (...xs: Exact[]) => xs.reduce((s, x) => addExact(s, x), new Map() as Exact)
/** √n as an exact value */
const rootX = (n: number, d = 1): Exact => {
  const [k, m] = rootParts(n)
  return exact(k, d, m)
}
const dot = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[0] - o[0]) + (a[1] - o[1]) * (b[1] - o[1])
/** the distance from p to the line ab */
const lineDist = (p: Pt, a: Pt, b: Pt) => dist(p, foot(p, a, b))
/** the area of a polygon (shoelace) */
const area = (...ps: Pt[]) => Math.abs(ps.reduce((s, q, i) => {
  const r = ps[(i + 1) % ps.length]
  return s + q[0] * r[1] - r[0] * q[1]
}, 0)) / 2
/** the parameter of q on the segment ab (0 at a, 1 at b), q assumed on the line */
const param = (q: Pt, a: Pt, b: Pt) => dot(a, q, b) / dot(a, b, b)

/** the parallelogram ABCD with AD ⊥ AC and E the foot of the height from A on DC: DC lying down, or AD when that
 * makes the figure less flat */
function perpParallel(AD: number, AC: number, DC: number): Record<'A' | 'B' | 'C' | 'D' | 'E', Pt> {
  const flat = (w: number, h: number) => Math.abs(Math.log(w / h / 1.5))
  if (flat((AD * AD) / DC + DC, (AD * AC) / DC) <= flat(2 * AD, AC)) {
    const A: Pt = [(AD * AD) / DC, (AD * AC) / DC]
    return { A, B: [A[0] + DC, A[1]], C: [DC, 0], D: [0, 0], E: [A[0], 0] }
  }
  const A: Pt = [AD, 0], C: Pt = [AD, AC], D: Pt = [0, 0]
  return { A, B: [2 * AD, AC], C, D, E: foot(A, D, C) }
}

/** p. 94, ex. 18: the parallelogram with AD ⊥ AC: the height on DC and the diagonals */
export function perpParallelogram(rng: Rng): Made {
  const [p, q, r] = triple(rng, 75)
  const [AD, AC] = rng() < 0.5 ? [p, q] : [q, p]
  const DC = r
  const givenAC = rng() < 0.35
  const { A, B, C, D, E } = perpParallel(AD, AC, DC), O = mid(A, C)
  const fig = fit({ A, B, C, D, E, O }, { s: 'A-B-C-D-A A-C B-D', d: 'A-E', ra: ['DAC', 'AEC'] })
  const N = 4 * AD * AD + AC * AC
  const [k, m] = rootParts(N)
  return {
    text: givenAC
      ? `În paralelogramul $ABCD$ se știe că $AD \\perp AC$, $AD = ${AD}$ cm și $AC = ${AC}$ cm. Să se afle latura $DC$, înălțimea paralelogramului corespunzătoare ei și diagonala $BD$.`
      : `În paralelogramul $ABCD$ se știe că $AD \\perp AC$, $AD = ${AD}$ cm și $DC = ${DC}$ cm. Să se afle înălțimea paralelogramului corespunzătoare laturii $DC$ și diagonalele paralelogramului.`,
    solution: lines(
      givenAC
        ? `Din teorema lui Pitagora în $\\triangle DAC$, dreptunghic în $A$: $DC^2 = AD^2 + AC^2 = ${AD * AD} + ${AC * AC} = ${DC * DC}$, deci $DC = ${DC}$ cm.`
        : `Din teorema lui Pitagora în $\\triangle DAC$, dreptunghic în $A$: $AC^2 = DC^2 - AD^2 = ${DC * DC} - ${AD * AD} = ${AC * AC}$, deci $AC = ${AC}$ cm.`,
      'Fie $AE \\perp DC$, $E \\in DC$, înălțimea corespunzătoare laturii $DC$. Scriem aria $\\triangle DAC$ în două moduri:',
      `$$\\frac{DC \\cdot AE}{2} = \\frac{AD \\cdot AC}{2} \\Rightarrow AE = \\frac{${AD} \\cdot ${AC}}{${DC}} = ${num(AD * AC, DC)}${cm}.$$`,
      `Fie $O$ punctul de intersecție a diagonalelor; diagonalele se înjumătățesc, deci $AO = \\frac{AC}{2} = ${num(AC, 2)}$ cm. Din teorema lui Pitagora în $\\triangle DAO$, dreptunghic în $A$:`,
      `$$DO^2 = AD^2 + AO^2 = ${AD}^2 + ${sqN(AC, 2)} = ${num(N, 4)} \\Rightarrow DO = ${surd(k, 2, m)}${cm},$$`,
      `$$BD = 2 \\cdot DO = ${surd(k, 1, m)}${cm}${givenAC ? '' : `, \\quad AC = ${AC}${cm}`}.$$`,
    ),
    verify: () => close(dot(A, D, C), 0) && close(dist(A, E), (AD * AC) / DC) && close(dist(B, D) ** 2, N) && close(dist(D, C), DC) && close(k * k * m, N),
    fig,
  }
}

/** p. 94, ex. 19: the right trapezoid with ∡C = 45°, from BC and AB: the perimeter (or the area) */
export function trapezoid45(rng: Rng): Made {
  const book = rng() < 0.5 // BC whole and AB = m√2, as in the book; else BC = k√2 and AB whole
  const askArea = rng() < 0.4
  let BCt: string, ABt: string, xStep: string, x: number, ABv: number, AB: Exact, X: Exact
  if (book) {
    const m = int(rng, 1, 8), b = int(rng, 2, 30)
    x = b / Math.SQRT2
    ABv = m * Math.SQRT2
    ;[BCt, ABt, AB, X] = [`${b}`, surd(m, 1, 2), exact(m, 1, 2), exact(b, 2, 2)]
    xStep = `$$2x^2 = ${b * b} \\Rightarrow x^2 = ${num(b * b, 2)} \\Rightarrow x = \\frac{${b}}{\\sqrt{2}} = ${surd(b, 2, 2)}${cm}.$$`
  } else {
    const k = int(rng, 2, 20), m = int(rng, 1, 20)
    x = k
    ABv = m
    ;[BCt, ABt, AB, X] = [surd(k, 1, 2), `${m}`, exact(m, 1), exact(k, 1)]
    xStep = `$$2x^2 = (${surd(k, 1, 2)})^2 = ${2 * k * k} \\Rightarrow x^2 = ${k * k} \\Rightarrow x = ${k}${cm}.$$`
  }
  if (ABv > 3 * x || x > 3 * ABv + 4) return trapezoid45(rng)
  const DC = sum(AB, X)
  const P = sum(AB, AB, X, X, book ? exact(Number(BCt), 1) : exact(x, 1, 2))
  const Ar = ((2 * ABv + x) * x) / 2 // (AB + DC)·AD/2
  const D: Pt = [0, 0], C: Pt = [ABv + x, 0], A: Pt = [0, x], B: Pt = [ABv, x], E: Pt = [ABv, 0]
  const fig = fit({ A, B, C, D, E }, { s: 'A-B-C-D-A', d: 'B-E', ra: ['ADC', 'BEC'] })
  const areaTex = book ? `\\frac{(${ABt} + ${exactTex(DC)}) \\cdot ${surd(Number(BCt), 2, 2)}}{2}` : `\\frac{(${ABt} + ${exactTex(DC)}) \\cdot ${x}}{2}`
  return {
    text: `În trapezul $ABCD$, $AB \\parallel CD$, se știu $\\angle A = 90^\\circ$, $\\angle C = 45^\\circ$, $BC = ${BCt}$ cm și $AB = ${ABt}$ cm. Să se afle ${askArea ? 'aria' : 'perimetrul'} trapezului.`,
    solution: lines(
      'Cum $AB \\parallel CD$ și $\\angle A = 90^\\circ$, și $\\angle D = 90^\\circ$. Ducem $BE \\perp DC$, $E \\in DC$; $ABED$ este dreptunghi, deci $DE = AB$ și $BE = AD$.',
      'În $\\triangle BEC$, dreptunghic în $E$, $\\angle C = 45^\\circ$, deci $\\angle EBC = 45^\\circ$ și $BE = EC$. Notăm $BE = EC = x$; din teorema lui Pitagora, $BC^2 = BE^2 + EC^2 = 2x^2$:',
      xStep,
      `Deci $AD = BE = ${exactTex(X)}$ cm și $DC = DE + EC = ${ABt} + ${exactTex(X)} = ${exactTex(DC)}$ cm.`,
      askArea
        ? `$$\\mathcal{A}_{ABCD} = \\frac{(AB + DC) \\cdot AD}{2} = ${areaTex} = ${num(Math.round(Ar * 4), 4)}${cm2}.$$`
        : `$$\\mathcal{P}_{ABCD} = AB + BC + CD + DA = ${ABt} + ${BCt} + ${exactTex(DC)} + ${exactTex(X)} = ${exactTex(P)}${cm}.$$`,
    ),
    verify: () => {
      const per = dist(A, B) + dist(B, C) + dist(C, D) + dist(D, A)
      return close(per, exactValue(P)) && close(dist(B, C) ** 2, 2 * x * x) && close(((dist(A, B) + dist(D, C)) * dist(A, D)) / 2, Math.round(Ar * 4) / 4) && Number.isInteger(Math.round(Ar * 4)) && close(Ar * 4, Math.round(Ar * 4))
    },
    fig,
  }
}

/** p. 94, ex. 20: the right trapezoid with DB, BC, DC: the converse gives DB ⊥ BC; the area (or the perimeter) */
export function converseRightTrapezoid(rng: Rng): Made {
  // 3-4-5 scaled: the projections BD²/DC, BD·BC/DC and the area are decimals, as in the book (15, 20, 25)
  const k0 = int(rng, 1, 24)
  const [p, q, r] = [3 * k0, 4 * k0, 5 * k0]
  const [BD, BC] = rng() < 0.5 ? [p, q] : [q, p]
  const DC = r
  const ask = pick(rng, ['aria', 'perimetrul', 'aria și perimetrul'])
  const askArea = ask !== 'perimetrul', askP = ask !== 'aria'
  const AB = (BD * BD) / DC, AD = (BD * BC) / DC
  const D: Pt = [0, 0], C: Pt = [DC, 0], A: Pt = [0, AD], B: Pt = [AB, AD], E: Pt = [AB, 0]
  const fig = fit({ A, B, C, D, E }, { s: 'A-B-C-D-A D-B', d: 'B-E', ra: ['DAB', 'BEC'] })
  const perN = BD * BD + BD * BC + (BC + DC) * DC // the perimeter times DC
  return {
    text: `Fie trapezul dreptunghic $ABCD$, $AB \\parallel DC$, $\\angle A = 90^\\circ$, în care $DB = ${BD}$ cm, $BC = ${BC}$ cm, $DC = ${DC}$ cm. Aflați ${ask} trapezului.`,
    solution: lines(
      `$DB^2 + BC^2 = ${BD * BD} + ${BC * BC} = ${DC * DC} = DC^2$, deci, din reciproca teoremei lui Pitagora, $\\triangle DBC$ este dreptunghic în $B$.`,
      'Ducem $BE \\perp DC$, $E \\in DC$; $ABED$ este dreptunghi, deci $AD = BE$. Scriem aria $\\triangle DBC$ în două moduri:',
      `$$\\frac{DC \\cdot BE}{2} = \\frac{DB \\cdot BC}{2} \\Rightarrow AD = BE = \\frac{${BD} \\cdot ${BC}}{${DC}} = ${num(BD * BC, DC)}${cm}.$$`,
      'Din teorema lui Pitagora în $\\triangle DAB$, dreptunghic în $A$:',
      `$$AB^2 = DB^2 - AD^2 = ${BD * BD} - ${sqN(BD * BC, DC)} = ${num(BD ** 4, DC * DC)} \\Rightarrow AB = ${num(BD * BD, DC)}${cm}.$$`,
      askArea ? `$$\\mathcal{A}_{ABCD} = \\frac{(AB + DC) \\cdot AD}{2} = \\frac{(${num(BD * BD, DC)} + ${DC}) \\cdot ${num(BD * BC, DC)}}{2} = ${num((BD * BD + DC * DC) * BD * BC, 2 * DC * DC)}${cm2}.$$` : '',
      askP ? `$$\\mathcal{P}_{ABCD} = AB + BC + CD + DA = ${num(BD * BD, DC)} + ${BC} + ${DC} + ${num(BD * BC, DC)} = ${num(perN, DC)}${cm}.$$` : '',
    ),
    verify: () => close(dist(D, B), BD) && close(dist(B, C), BC) && close(dot(B, D, C), 0) && close(((dist(A, B) + dist(D, C)) * dist(A, D)) / 2, ((BD * BD + DC * DC) * BD * BC) / (2 * DC * DC)) && close(dist(A, B) + dist(B, C) + dist(C, D) + dist(D, A), perN / DC) && !num(perN, DC).includes('frac') && !num(BD * BD, DC).includes('frac') && !num((BD * BD + DC * DC) * BD * BC, 2 * DC * DC).includes('frac'),
    fig,
  }
}

/** p. 95, ex. 24: the distance from the midpoint of a side of a square to a diagonal: the side (perimeter, area) */
export function squareMidpointDiagonal(rng: Rng): Made {
  const side = pick(rng, ['AB', 'BC', 'CD', 'AD'])
  const diag = pick(rng, ['AC', 'BD'])
  const V = [...side].find((c) => diag.includes(c))!
  const byRoot = rng() < 0.4
  const k = byRoot ? int(rng, 1, 15) : int(rng, 1, 25)
  const ask = pick(rng, ['latura', 'perimetrul', 'aria'])
  // MN = d: d = k (whole) or k√2; VM = d√2; the side is 2·VM
  const s = byRoot ? 4 * k : 2 * k * Math.SQRT2
  const dT = byRoot ? surd(k, 1, 2) : `${k}`
  const d2 = byRoot ? 2 * k * k : k * k
  const sideT = byRoot ? `${4 * k}` : surd(2 * k, 1, 2)
  const Q: Record<string, Pt> = { A: [0, 0], B: [s, 0], C: [s, s], D: [0, s] }
  const M = mid(Q[side[0]], Q[side[1]])
  const N = foot(M, Q[diag[0]], Q[diag[1]])
  const fig = fit({ ...Q, M, N }, { s: `A-B-C-D-A ${diag[0]}-${diag[1]}`, d: 'M-N', ra: [`MN${V}`] })
  const VM = `${V}M`
  return {
    text: `În pătratul $ABCD$, fie $M$ mijlocul laturii $${side}$. Dacă distanța de la $M$ la diagonala $${diag}$ este de $${dT}$ cm, să se afle ${ask} pătratului.`,
    solution: lines(
      `Fie $MN \\perp ${diag}$, $N \\in ${diag}$, deci $MN = ${dT}$ cm. Diagonala pătratului este bisectoarea unghiului $${V}$, deci $\\angle M${V}N = 45^\\circ$, iar $\\triangle MN${V}$, dreptunghic în $N$, este isoscel: $${V}N = MN = ${dT}$ cm.`,
      `Din teorema lui Pitagora în $\\triangle MN${V}$:`,
      `$$${VM}^2 = MN^2 + ${V}N^2 = ${d2} + ${d2} = ${2 * d2} \\Rightarrow ${VM} = ${rootEq(2 * d2)}${cm}.$$`,
      `$M$ este mijlocul lui $[${side}]$, deci latura pătratului este $${side} = 2 \\cdot ${VM} = ${sideT}$ cm.`,
      ask === 'perimetrul' ? `$$\\mathcal{P}_{ABCD} = 4 \\cdot ${side} = ${byRoot ? 16 * k : surd(8 * k, 1, 2)}${cm}.$$` : '',
      ask === 'aria' ? `$$\\mathcal{A}_{ABCD} = ${side}^2 = ${byRoot ? 16 * k * k : 8 * k * k}${cm2}.$$` : '',
    ),
    verify: () => close(dist(M, N), Math.sqrt(d2)) && close(dist(Q.A, Q.B), s) && close(s * s, byRoot ? 16 * k * k : 8 * k * k) && close(dist(Q[V], M), Math.sqrt(2 * d2)),
    fig,
  }
}

/** p. 95, ex. 25: the sides proportional to a Pythagorean triple and the area: the perimeter (or the longest height) */
export function proportionalSidesArea(rng: Rng): Made {
  const [p, q, r] = pick(rng, PRIMITIVE.filter((t) => t[2] <= 41))
  const k = int(rng, 1, 8)
  const S = (p * q * k * k) / 2
  const shown = pick(rng, [[p, q, r], [p, q, r], [q, p, r], [r, p, q], [p, r, q]])
  const askH = rng() < 0.4
  return {
    text: `Aflați ${askH ? 'înălțimea corespunzătoare celei mai mari laturi a' : 'perimetrul'} triunghiului $ABC$ dacă se știe că laturile lui sunt direct proporționale cu numerele ${shown[0]}, ${shown[1]} și ${shown[2]}, iar aria lui este de $${S}${cm2}$.`,
    solution: lines(
      `Laturile sunt $${p}k$, $${q}k$ și $${r}k$, cu $k > 0$. Cum $(${p}k)^2 + (${q}k)^2 = ${p * p}k^2 + ${q * q}k^2 = ${r * r}k^2 = (${r}k)^2$, din reciproca teoremei lui Pitagora triunghiul este dreptunghic, cu catetele $${p}k$ și $${q}k$.`,
      `$$\\mathcal{A}_{\\triangle ABC} = \\frac{${p}k \\cdot ${q}k}{2} = ${(p * q) / 2}k^2 = ${S} \\Rightarrow k^2 = ${k * k} \\Rightarrow k = ${k}.$$`,
      `Laturile sunt de $${p * k}$ cm, $${q * k}$ cm și $${r * k}$ cm.`,
      askH
        ? `Înălțimea corespunzătoare ipotenuzei, din aria scrisă în două moduri: $$h = \\frac{${p * k} \\cdot ${q * k}}{${r * k}} = ${num(p * q * k, r)}${cm}.$$`
        : `$$\\mathcal{P}_{\\triangle ABC} = ${p * k} + ${q * k} + ${r * k} = ${(p + q + r) * k}${cm}.$$`,
    ),
    verify: () => {
      const [a, b, c] = [p * k, q * k, r * k]
      const s = (a + b + c) / 2
      const heron = Math.sqrt(s * (s - a) * (s - b) * (s - c))
      return close(heron, S) && close((2 * heron) / c, (p * q * k) / r) && a * a + b * b === c * c
    },
    noFig: true,
  }
}

/** p. 95, ex. 26: ∡C = 30°, M the midpoint of a leg, its distance to BC given: the sides */
export function midpointThirty(rng: Rng): Made {
  const variant = pick(rng, ['root', 'whole', 'onAC'] as const)
  const atC = rng() < 0.5
  const k = int(rng, 1, 12), d = int(rng, 2, 24)
  const AB = variant === 'root' ? 4 * k : (4 * d) / Math.sqrt(3)
  const A: Pt = [0, 0], B: Pt = [0, AB], C: Pt = [AB * Math.sqrt(3), 0]
  const M = variant === 'onAC' ? mid(A, C) : mid(A, B)
  const N = foot(M, B, C)
  const fig = fit({ A, B, C, M, N }, { s: 'A-B-C-A', d: 'M-N', ra: ['BAC', 'MNC'] })
  const dT = variant === 'root' ? surd(k, 1, 3) : `${d}`
  const [ABt, BCt, ACt] = variant === 'root' ? [`${4 * k}`, `${8 * k}`, surd(4 * k, 1, 3)] : [surd(4 * d, 3, 3), surd(8 * d, 3, 3), `${4 * d}`]
  const angles = atC ? '$\\angle B = 90^\\circ - 30^\\circ = 60^\\circ$.' : '$\\angle C = 90^\\circ - 60^\\circ = 30^\\circ$.'
  const onAB = variant !== 'onAC'
  const body = onAB
    ? [
      'Fie $MN \\perp BC$, $N \\in BC$. În $\\triangle MNB$, dreptunghic în $N$, $\\angle BMN = 90^\\circ - 60^\\circ = 30^\\circ$, deci $BN = \\frac{MB}{2}$. Notăm $MB = x$; atunci $BN = \\frac{x}{2}$ și, din teorema lui Pitagora,',
      '$$MN^2 = MB^2 - BN^2 = x^2 - \\frac{x^2}{4} = \\frac{3x^2}{4} \\Rightarrow MN = \\frac{x\\sqrt{3}}{2}.$$',
      variant === 'root'
        ? `$$\\frac{x\\sqrt{3}}{2} = ${dT} \\Rightarrow x = ${2 * k}${cm}.$$`
        : `$$\\frac{x\\sqrt{3}}{2} = ${d} \\Rightarrow x = \\frac{${2 * d}}{\\sqrt{3}} = ${surd(2 * d, 3, 3)}${cm}.$$`,
      `$AB = 2 \\cdot MB = ${ABt}$ cm. Cateta $AB$ se opune unghiului $C$ de $30^\\circ$, deci $BC = 2 \\cdot AB = ${BCt}$ cm.`,
      `Din teorema lui Pitagora: $AC^2 = BC^2 - AB^2 = 4AB^2 - AB^2 = 3AB^2$, deci $AC = AB\\sqrt{3} = ${ACt}$ cm.`,
    ]
    : [
      `Fie $MN \\perp BC$, $N \\in BC$. În $\\triangle MNC$, dreptunghic în $N$, cateta $MN$ se opune unghiului de $30^\\circ$, deci $MC = 2 \\cdot MN = ${2 * d}$ cm și $AC = 2 \\cdot MC = ${4 * d}$ cm.`,
      'Cateta $AB$ se opune unghiului $C$ de $30^\\circ$: notăm $AB = y$, deci $BC = 2y$. Din teorema lui Pitagora:',
      `$$BC^2 = AB^2 + AC^2 \\Rightarrow 4y^2 = y^2 + ${16 * d * d} \\Rightarrow y^2 = ${frac(16 * d * d, 3)} \\Rightarrow y = \\frac{${4 * d}}{\\sqrt{3}} = ${ABt}.$$`,
      `Deci $AB = ${ABt}$ cm, $BC = ${BCt}$ cm și $AC = ${ACt}$ cm.`,
    ]
  return {
    text: `În $\\triangle ABC$ dreptunghic în $\\angle A$, ${atC ? '$\\angle C = 30^\\circ$' : '$\\angle B = 60^\\circ$'} și $M$ este mijlocul laturii $${onAB ? 'AB' : 'AC'}$. Dacă distanța de la $M$ la latura $BC$ este de $${dT}$ cm, să se afle laturile triunghiului $ABC$.`,
    solution: lines(angles, ...body),
    verify: () => close(dist(M, N), variant === 'root' ? k * Math.sqrt(3) : d) && close(dist(B, C), 2 * AB) && close(dist(A, C), variant === 'root' ? 4 * k * Math.sqrt(3) : 4 * d),
    fig,
  }
}

/** pairs AM, MB with AM·MB a square: BC² = AM·MB makes ∡DMC right */
const SQ_PAIRS: [number, number, number][] = []
for (let u = 1; u <= 32; u++) for (let v = 1; v <= 32; v++) {
  const h = Math.sqrt(u * v)
  if (u !== v && Number.isInteger(h) && h <= 30 && Math.max(u, v) <= 9 * Math.min(u, v)) SQ_PAIRS.push([u, v, h])
}

/** p. 95, ex. 29: M on AB of the rectangle with AM·MB = BC²: △MDC is right (the converse); its perimeter or area */
export function rectangleRightAtM(rng: Rng): Made {
  const book = rng() < 0.4
  const [u, v, h] = book ? (() => { const b = int(rng, 2, 25); return [b, b, b] })() : pick(rng, SQ_PAIRS)
  const askArea = rng() < 0.35
  const A: Pt = [0, 0], B: Pt = [u + v, 0], C: Pt = [u + v, h], D: Pt = [0, h], M: Pt = [u, 0]
  const fig = fit({ A, B, C, D, M }, { s: 'A-B-C-D-A M-D M-C' })
  const [MD2, MC2, DC] = [u * u + h * h, v * v + h * h, u + v]
  const P = sum(exact(DC, 1), rootX(MD2), rootX(MC2))
  return {
    text: book
      ? `În dreptunghiul $ABCD$, $AB$ este de două ori mai mare decât $BC$, $BC = ${h}$ cm și $M$ este mijlocul lui $[AB]$. Arătați că $\\triangle MDC$ este dreptunghic și calculați ${askArea ? 'aria' : 'perimetrul'} lui.`
      : `În dreptunghiul $ABCD$ cu $BC = ${h}$ cm se ia punctul $M \\in [AB]$ astfel încât $AM = ${u}$ cm și $MB = ${v}$ cm. Arătați că $\\triangle MDC$ este dreptunghic și calculați ${askArea ? 'aria' : 'perimetrul'} lui.`,
    solution: lines(
      book
        ? `$AB = 2 \\cdot BC = ${2 * h}$ cm, deci $AM = MB = ${h}$ cm și $DC = AB = ${2 * h}$ cm, $AD = BC = ${h}$ cm.`
        : `$DC = AB = AM + MB = ${DC}$ cm și $AD = BC = ${h}$ cm.`,
      'Din teorema lui Pitagora în $\\triangle MAD$ și $\\triangle MBC$, dreptunghice în $A$, respectiv $B$:',
      `$$MD^2 = AM^2 + AD^2 = ${u * u} + ${h * h} = ${MD2}, \\quad MC^2 = MB^2 + BC^2 = ${v * v} + ${h * h} = ${MC2}.$$`,
      `Cum $MD^2 + MC^2 = ${MD2} + ${MC2} = ${DC * DC} = DC^2$, din reciproca teoremei lui Pitagora $\\triangle MDC$ este dreptunghic în $M$.`,
      askArea
        ? `$$\\mathcal{A}_{\\triangle MDC} = \\frac{DC \\cdot AD}{2} = \\frac{${DC} \\cdot ${h}}{2} = ${num(DC * h, 2)}${cm2}.$$`
        : `$MD = ${root(MD2)}$ cm, $MC = ${root(MC2)}$ cm, deci $$\\mathcal{P}_{\\triangle MDC} = MD + MC + DC = ${exactTex(P)}${cm}.$$`,
    ),
    verify: () => close(dot(M, D, C), 0) && close(dist(M, D) + dist(M, C) + dist(D, C), exactValue(P)) && close(area(M, D, C), (DC * h) / 2),
    fig,
  }
}

/** p. 95, ex. 30: the parallelogram from AD, AC, DC: the converse gives AD ⊥ AC; the area and the heights */
export function converseParallelogram(rng: Rng): Made {
  const [p, q, r] = triple(rng, 60)
  const [AD, AC] = rng() < 0.5 ? [p, q] : [q, p]
  const DC = r
  const name = rng() < 0.5 ? 'DC' : 'AB'
  const { A, B, C, D, E } = perpParallel(AD, AC, DC)
  const fig = fit({ A, B, C, D, E }, { s: 'A-B-C-D-A A-C', d: 'A-E', ra: ['AEC'] })
  return {
    text: `Să se afle aria paralelogramului $ABCD$ și lungimea înălțimilor sale dacă $AD = ${AD}$ cm, $AC = ${AC}$ cm și $${name} = ${DC}$ cm.`,
    solution: lines(
      `${name === 'AB' ? `$DC = AB = ${DC}$ cm. ` : ''}În $\\triangle DAC$: $AD^2 + AC^2 = ${AD * AD} + ${AC * AC} = ${DC * DC} = DC^2$, deci, din reciproca teoremei lui Pitagora, $\\triangle DAC$ este dreptunghic în $A$.`,
      `Diagonala $AC$ împarte paralelogramul în două triunghiuri congruente: $$\\mathcal{A}_{ABCD} = 2 \\cdot \\frac{AD \\cdot AC}{2} = ${AD} \\cdot ${AC} = ${AD * AC}${cm2}.$$`,
      `Cum $AC \\perp AD$, înălțimea corespunzătoare laturilor $AD$ și $BC$ este $AC = ${AC}$ cm.`,
      `Înălțimea corespunzătoare laturilor $DC$ și $AB$: $$AE = \\frac{\\mathcal{A}_{ABCD}}{DC} = \\frac{${AD * AC}}{${DC}} = ${num(AD * AC, DC)}${cm}.$$`,
    ),
    verify: () => close(dot(A, D, C), 0) && close(dist(A, E) * DC, AD * AC) && close(area(A, B, C, D), AD * AC),
    fig,
  }
}

/** p. 95, ex. 33: the right trapezoid with BD ⊥ BC and ∡C = 60°: the midline (perimeter, area) from one side */
export function trapezoidSixty(rng: Rng): Made {
  const k = int(rng, 1, 15)
  const given = pick(rng, ['AD', 'BC', 'DC', 'AB'] as const)
  const ask = pick(rng, ['lm', 'P', 'A'] as const)
  const val = { AD: surd(k, 1, 3), BC: `${2 * k}`, DC: `${4 * k}`, AB: `${3 * k}` }[given]
  const eq = { AD: `x\\sqrt{3} = ${surd(k, 1, 3)}`, BC: `2x = ${2 * k}`, DC: `4x = ${4 * k}`, AB: `3x = ${3 * k}` }[given]
  const h = k * Math.sqrt(3)
  const D: Pt = [0, 0], C: Pt = [4 * k, 0], A: Pt = [0, h], B: Pt = [3 * k, h], E: Pt = [3 * k, 0]
  const fig = fit({ A, B, C, D, E }, { s: 'A-B-C-D-A B-D', d: 'B-E', ra: ['ADC', 'DBC'] })
  const P = sum(exact(9 * k, 1), exact(k, 1, 3))
  return {
    text: `Să se afle ${{ lm: 'lungimea liniei mijlocii a', P: 'perimetrul', A: 'aria' }[ask]} trapezului $ABCD$ dreptunghic ($AB \\parallel CD$) dacă $\\angle A = \\angle D = 90^\\circ$, $BD \\perp BC$, $\\angle C = 60^\\circ$ și $${given} = ${val}$ cm.`,
    solution: lines(
      'Ducem $BE \\perp DC$, $E \\in DC$; $ABED$ este dreptunghi, deci $BE = AD$ și $DE = AB$.',
      'În $\\triangle BEC$, dreptunghic în $E$, $\\angle EBC = 30^\\circ$, deci $EC = \\frac{BC}{2}$. Notăm $EC = x$, $BC = 2x$; din teorema lui Pitagora, $BE^2 = BC^2 - EC^2 = 4x^2 - x^2 = 3x^2$, deci $AD = BE = x\\sqrt{3}$.',
      'În $\\triangle DBC$, dreptunghic în $B$, $\\angle BDC = 30^\\circ$, deci $DC = 2 \\cdot BC = 4x$ și $AB = DE = DC - EC = 3x$.',
      `Din $${given} = ${val}$ cm: $${eq} \\Rightarrow x = ${k}$. Deci $AB = ${3 * k}$ cm, $BC = ${2 * k}$ cm, $DC = ${4 * k}$ cm, $AD = ${surd(k, 1, 3)}$ cm.`,
      ask === 'lm' ? `$$m = \\frac{AB + DC}{2} = \\frac{${3 * k} + ${4 * k}}{2} = ${num(7 * k, 2)}${cm}.$$` : '',
      ask === 'P' ? `$$\\mathcal{P}_{ABCD} = AB + BC + CD + DA = ${3 * k} + ${2 * k} + ${4 * k} + ${surd(k, 1, 3)} = ${exactTex(P)}${cm}.$$` : '',
      ask === 'A' ? `$$\\mathcal{A}_{ABCD} = \\frac{(AB + DC) \\cdot AD}{2} = \\frac{${7 * k} \\cdot ${surd(k, 1, 3)}}{2} = ${surd(7 * k * k, 2, 3)}${cm2}.$$` : '',
    ),
    verify: () => close(dot(B, D, C), 0) && close(dist(A, B) + dist(B, C) + dist(C, D) + dist(D, A), exactValue(P)) && close(area(A, B, C, D), (7 * k * h) / 2) && close(Math.atan2(B[1] - C[1], C[0] - B[0]), Math.PI / 3),
    fig,
  }
}

/** p. 95, ex. 34: AB = AD = DC/2: ABKD is a rhombus; BD from its diagonals (and the trapezoid's area) */
export function rhombusInTrapezoid(rng: Rng): Made {
  const a = int(rng, 3, 20), m = int(rng, 1, a - 1)
  const withArea = rng() < 0.4
  const x = a - (2 * m * m) / a, y = Math.sqrt(a * a - x * x)
  const D: Pt = [0, 0], K: Pt = [a, 0], C: Pt = [2 * a, 0], A: Pt = [x, y], B: Pt = [x + a, y], O = mid(A, K)
  const fig = fit({ A, B, C, D, K, O }, { s: 'A-B-C-D-A A-K B-D', ra: ['AOB'] })
  const [k, mm] = rootParts(a * a - m * m)
  return {
    text: `Fie trapezul $ABCD$, $AB \\parallel CD$, cu $AB = ${a}$ cm, $BC = ${2 * m}$ cm, $DC = ${2 * a}$ cm și $AD = ${a}$ cm. Arătați că $ABKD$ este romb, unde $K$ este mijlocul laturii $DC$, și aflați lungimea lui $[BD]$${withArea ? ' și aria trapezului' : ''}.`,
    solution: lines(
      `$DK = KC = \\frac{DC}{2} = ${a}$ cm $= AB$. Cum $AB \\parallel DK$ și $AB = DK$, $ABKD$ este paralelogram; având $AD = AB = ${a}$ cm, $ABKD$ este romb.`,
      `Analog $AB \\parallel KC$ și $AB = KC$, deci $ABCK$ este paralelogram și $AK = BC = ${2 * m}$ cm.`,
      `Diagonalele rombului sunt perpendiculare și se înjumătățesc: fie $AK \\cap BD = \\{O\\}$, $AO = ${m}$ cm. Din teorema lui Pitagora în $\\triangle AOB$, dreptunghic în $O$:`,
      `$$BO^2 = AB^2 - AO^2 = ${a * a} - ${m * m} = ${a * a - m * m} \\Rightarrow BO = ${rootEq(a * a - m * m)}${cm}, \\quad BD = 2 \\cdot BO = ${surd(2 * k, 1, mm)}${cm}.$$`,
      withArea ? `$$\\mathcal{A}_{ABKD} = \\frac{AK \\cdot BD}{2} = \\frac{${2 * m} \\cdot ${surd(2 * k, 1, mm)}}{2} = ${surd(2 * m * k, 1, mm)}${cm2}.$$` : '',
      withArea ? `$\\triangle BKC$ și $\\triangle ABK$ sunt jumătăți ale paralelogramului $ABCK$, deci $\\mathcal{A}_{BKC} = \\mathcal{A}_{ABK} = \\frac{\\mathcal{A}_{ABKD}}{2}$ și $$\\mathcal{A}_{ABCD} = \\frac{3}{2} \\cdot \\mathcal{A}_{ABKD} = ${surd(3 * m * k, 1, mm)}${cm2}.$$` : '',
    ),
    verify: () => close(dist(A, D), a) && close(dist(B, C), 2 * m) && close(dist(B, D), 2 * k * Math.sqrt(mm)) && close(area(A, B, C, D), 3 * m * k * Math.sqrt(mm)) && y > 0,
    fig,
  }
}

/** DE, EC with DE·EC a square (the height AE whole), DC ≤ 60 */
const SPLITS: [number, number, number][] = []
for (let u = 1; u <= 7; u++) for (let v = 1; v <= 7; v++) for (let s = 1; s <= 20; s++) {
  if (gcd(u, v) === 1 && s * (u * u + v * v) <= 60 && s * v * v >= 3 && u * v * s >= 2) SPLITS.push([s * u * u, s * v * v, s * u * v])
}

/** p. 95, ex. 35: the trapezoid with AC ⊥ AD and the heights AE, BF: AE, AC, BD */
export function trapezoidHeights(rng: Rng): Made {
  let p: number, q: number, h: number, r: number, t: number
  do {
    ;[p, q, h] = pick(rng, SPLITS)
    t = rng() < 0.5 ? int(rng, 1, 3) : 0
    r = t ? t * p : int(rng, 1, q - 1)
  } while (r >= q || h > 1.2 * (p + q) || 4 * h < p + q || q - r < 0.15 * (p + q))
  const DC = p + q
  const D: Pt = [0, 0], C: Pt = [DC, 0], A: Pt = [p, h], B: Pt = [DC - r, h], E: Pt = [p, 0], F: Pt = [DC - r, 0]
  const fig = fit({ A, B, C, D, E, F }, { s: 'A-B-C-D-A A-C B-D', d: 'A-E B-F', ra: ['DAC', 'AED', 'BFC'] })
  const cf = t === 0 ? `$CF = ${r}$ cm` : t === 1 ? '$CF = DE$' : `$CF = ${t} \\cdot DE$`
  const [AC2, BD2] = [h * h + q * q, h * h + (DC - r) ** 2]
  return {
    text: `Fie trapezul $ABCD$, $AB \\parallel CD$, în care $AC \\perp AD$, $AB < DC$, iar $AE$ și $BF$ sunt înălțimi. Dacă $DE = ${p}$ cm, $DC = ${DC}$ cm și ${cf}, să se afle $AE$, $AC$ și $BD$.`,
    solution: lines(
      `$EC = DC - DE = ${DC} - ${p} = ${q}$ cm. În $\\triangle DAC$, dreptunghic în $A$, $AE$ este înălțime; din teorema înălțimii:`,
      `$$AE^2 = DE \\cdot EC = ${p} \\cdot ${q} = ${h * h} \\Rightarrow AE = ${h}${cm}.$$`,
      `Din teorema lui Pitagora în $\\triangle AEC$, dreptunghic în $E$: $$AC^2 = AE^2 + EC^2 = ${h * h} + ${q * q} = ${AC2} \\Rightarrow AC = ${rootEq(AC2)}${cm}.$$`,
      `$BF = AE = ${h}$ cm (distanța dintre baze), $CF = ${r}$ cm, deci $DF = DC - CF = ${DC - r}$ cm. Din teorema lui Pitagora în $\\triangle BFD$, dreptunghic în $F$:`,
      `$$BD^2 = BF^2 + DF^2 = ${h * h} + ${(DC - r) ** 2} = ${BD2} \\Rightarrow BD = ${rootEq(BD2)}${cm}.$$`,
    ),
    verify: () => close(dot(A, D, C), 0) && close(dist(A, C) ** 2, AC2) && close(dist(B, D) ** 2, BD2) && dist(A, B) > 0 && B[0] > A[0],
    fig,
  }
}

/** p. 95, ex. 37 and 38: the equilateral BCE on the side BC of a rectangle, outside or on the side of AD */
export function rectangleEquilateralSide(rng: Rng): Made {
  const outside = rng() < 0.5
  let a: number, b: number
  do [a, b] = [int(rng, 1, 16), int(rng, 2, 20)]
  while (outside ? a > 1.6 * b || b > 5 * a : (b * Math.sqrt(3)) / 2 - a < 0.4 || b > 6 * a)
  const H = (b * Math.sqrt(3)) / 2
  const B: Pt = [0, 0], C: Pt = [b, 0], A: Pt = [0, a], D: Pt = [b, a], E: Pt = [b / 2, outside ? -H : H], F: Pt = [b / 2, 0], G: Pt = [b / 2, a]
  const fig = fit({ A, B, C, D, E, F, G }, { s: 'A-B-C-D-A B-E-C E-A E-D', d: outside ? 'E-G' : 'F-E', ra: ['EFC'] })
  const EG = outside ? sum(exact(a, 1), exact(b, 2, 3)) : sum(exact(b, 2, 3), exact(-a, 1))
  const EGt = outside ? exactTex(EG) : `${surd(b, 2, 3)} - ${a}`
  const EAD = outside ? sum(exact(a * b, 2), exact(b * b, 4, 3)) : sum(exact(b * b, 4, 3), exact(-a * b, 2))
  const EADt = outside ? exactTex(EAD) : `${surd(b * b, 4, 3)} - ${num(a * b, 2)}`
  const pent = outside ? sum(exact(a * b, 1), exact(b * b, 4, 3)) : sum(exact(a * b, 2), exact(b * b, 4, 3))
  return {
    text: outside
      ? `În exteriorul dreptunghiului $ABCD$ cu $AB = ${a}$ cm, $BC = ${b}$ cm se construiește triunghiul $BCE$ echilateral. Să se afle aria triunghiului $EAD$ și aria poligonului $ABECD$.`
      : `Pe latura $BC$ a dreptunghiului $ABCD$ cu $AB = ${a}$ cm, $BC = ${b}$ cm se construiește triunghiul echilateral $BCE$, astfel încât punctele $E$, $A$ și $D$ sunt de aceeași parte a dreptei $BC$. Să se afle aria triunghiului $EAD$ și aria pentagonului $ABCDE$.`,
    solution: lines(
      'Fie $F$ mijlocul lui $BC$; în triunghiul echilateral $BCE$, mediana $EF$ este și înălțime. Din teorema lui Pitagora în $\\triangle EFB$, dreptunghic în $F$:',
      `$$EF^2 = EB^2 - BF^2 = ${b}^2 - ${sqN(b, 2)} = ${num(3 * b * b, 4)} \\Rightarrow EF = ${surd(b, 2, 3)}${cm}.$$`,
      `Dreapta $EF$ este perpendiculară pe $AD$ în $G$, mijlocul lui $AD$, iar $FG = AB = ${a}$ cm. ${outside ? '$E$ și $AD$ sunt de o parte și de alta a dreptei $BC$, deci distanța de la $E$ la $AD$ este $EG = EF + FG' : `Cum $EF = ${surd(b, 2, 3)}$ cm $> ${a}$ cm, $E$ este dincolo de $AD$, iar distanța de la $E$ la $AD$ este $EG = EF - FG`} = ${EGt}$ cm.`,
      `$$\\mathcal{A}_{\\triangle EAD} = \\frac{AD \\cdot EG}{2} = \\frac{${b} \\cdot (${EGt})}{2} = ${EADt}${cm2}.$$`,
      outside
        ? `$$\\mathcal{A}_{ABECD} = \\mathcal{A}_{ABCD} + \\mathcal{A}_{\\triangle BCE} = ${a * b} + \\frac{${b} \\cdot ${surd(b, 2, 3)}}{2} = ${exactTex(pent)}${cm2}.$$`
        : `$$\\mathcal{A}_{ABCDE} = \\mathcal{A}_{ABCD} + \\mathcal{A}_{\\triangle EAD} = ${a * b} + ${EADt} = ${exactTex(pent)}${cm2}.$$`,
    ),
    verify: () => close(dist(B, E), b) && close(dist(C, E), b) && close(area(E, A, D), exactValue(EAD)) && close(outside ? area(A, B, E, C, D) : area(A, B, C, D, E), exactValue(pent)) && exactValue(EAD) > 0,
    fig,
  }
}

/** p. 95, ex. 40: the equilateral ABE inscribed in the rectangle ABCD, E ∈ [CD] */
export function rectangleInscribedEquilateral(rng: Rng): Made {
  const by = pick(rng, ['area', 'root', 'whole'] as const)
  const a0 = int(rng, 2, 40), k = int(rng, 1, 25), d = int(rng, 2, 40)
  const x = by === 'area' ? a0 : by === 'root' ? 2 * k : (2 * d) / Math.sqrt(3)
  const h = (x * Math.sqrt(3)) / 2
  const A: Pt = [0, 0], B: Pt = [x, 0], C: Pt = [x, h], D: Pt = [0, h], E: Pt = [x / 2, h], M: Pt = [x / 2, 0]
  const fig = fit({ A, B, C, D, E, M }, { s: 'A-B-C-D-A A-E-B', d: 'E-M', ra: ['EMB'] })
  const common = [
    'Fie $M$ mijlocul lui $AB$; în triunghiul echilateral, $EM \\perp AB$, iar $EM = BC$ (distanța dintre $AB$ și $CD$). Notăm $AB = x$; din teorema lui Pitagora în $\\triangle EMB$:',
    '$$EM^2 = EB^2 - MB^2 = x^2 - \\frac{x^2}{4} = \\frac{3x^2}{4} \\Rightarrow EM = \\frac{x\\sqrt{3}}{2}.$$',
  ]
  if (by === 'area') {
    const S = surd(a0 * a0, 2, 3)
    const perT = rng() < 0.5
    return {
      text: `Fie dreptunghiul $ABCD$ în care se poate înscrie triunghiul echilateral $ABE$, $E \\in [CD]$. Dacă aria dreptunghiului este $${S}${cm2}$, să se afle ${perT ? 'perimetrul' : 'latura'} și aria triunghiului echilateral.`,
      solution: lines(
        ...common,
        `$$\\mathcal{A}_{ABCD} = AB \\cdot BC = x \\cdot \\frac{x\\sqrt{3}}{2} = \\frac{x^2\\sqrt{3}}{2} = ${S} \\Rightarrow x^2 = ${a0 * a0} \\Rightarrow x = ${a0}${cm}${perT ? `, \\quad \\mathcal{P}_{\\triangle ABE} = 3x = ${3 * a0}${cm}` : ''}.$$`,
        `$$\\mathcal{A}_{\\triangle ABE} = \\frac{AB \\cdot EM}{2} = \\frac{\\mathcal{A}_{ABCD}}{2} = ${surd(a0 * a0, 4, 3)}${cm2}.$$`,
      ),
      verify: () => close(dist(A, E), a0) && close(dist(B, E), a0) && close(x * h, (a0 * a0 * Math.sqrt(3)) / 2) && close(area(A, B, E), (a0 * a0 * Math.sqrt(3)) / 4),
      fig,
    }
  }
  const BCt = by === 'root' ? surd(k, 1, 3) : `${d}`
  const triA = by === 'root' ? surd(k * k, 1, 3) : surd(d * d, 3, 3)
  const per = by === 'root' ? sum(exact(4 * k, 1), exact(2 * k, 1, 3)) : sum(exact(2 * d, 1), exact(4 * d, 3, 3))
  return {
    text: `Fie dreptunghiul $ABCD$ în care se poate înscrie triunghiul echilateral $ABE$, $E \\in [CD]$. Dacă $BC = ${BCt}$ cm, să se afle aria triunghiului echilateral și perimetrul dreptunghiului.`,
    solution: lines(
      ...common,
      by === 'root'
        ? `$$\\frac{x\\sqrt{3}}{2} = ${BCt} \\Rightarrow x = ${2 * k}${cm}.$$`
        : `$$\\frac{x\\sqrt{3}}{2} = ${d} \\Rightarrow x = \\frac{${2 * d}}{\\sqrt{3}} = ${surd(2 * d, 3, 3)}${cm}.$$`,
      `$$\\mathcal{A}_{\\triangle ABE} = \\frac{AB \\cdot EM}{2} = \\frac{${by === 'root' ? 2 * k : surd(2 * d, 3, 3)} \\cdot ${BCt}}{2} = ${triA}${cm2},$$`,
      `$$\\mathcal{P}_{ABCD} = 2(AB + BC) = 2(${by === 'root' ? 2 * k : surd(2 * d, 3, 3)} + ${BCt}) = ${exactTex(per)}${cm}.$$`,
    ),
    verify: () => close(dist(A, E), x) && close(h, by === 'root' ? k * Math.sqrt(3) : d) && close(area(A, B, E), by === 'root' ? k * k * Math.sqrt(3) : (d * d) / Math.sqrt(3)) && close(2 * (x + h), exactValue(per)),
    fig,
  }
}

/** p. 96, ex. 41: the square ADEF inscribed in the right isosceles triangle ABC, from the hypotenuse */
export function squareInRightIsosceles(rng: Rng): Made {
  const byRoot = rng() < 0.4
  const c = int(rng, 2, 40), k = int(rng, 1, 30)
  const both = rng() < 0.5
  const L = byRoot ? k : c / Math.SQRT2 // the legs
  const A: Pt = [0, 0], B: Pt = [L, 0], C: Pt = [0, L], D: Pt = [L / 2, 0], E: Pt = [L / 2, L / 2], F: Pt = [0, L / 2]
  const fig = fit({ A, B, C, D, E, F }, { s: 'A-B-C-A D-E-F', ra: ['BAC'] })
  const cT = byRoot ? surd(k, 1, 2) : `${c}`
  const c2 = byRoot ? 2 * k * k : c * c
  const xT = byRoot ? num(k, 2) : surd(c, 4, 2)
  return {
    text: `Să se afle ${both ? 'perimetrul și aria' : 'latura'} pătratului $ADEF$ înscris în $\\triangle ABC$ dreptunghic isoscel, $\\angle A = 90^\\circ$, $D \\in [AB]$, $E \\in [BC]$, $F \\in [AC]$, cunoscând lungimea ipotenuzei triunghiului de $${cT}$ cm.`,
    solution: lines(
      'Notăm cu $x$ latura pătratului. În $\\triangle DBE$, $\\angle BDE = 90^\\circ$ și $\\angle B = 45^\\circ$, deci $\\triangle DBE$ este dreptunghic isoscel: $DB = DE = x$. Atunci $AB = AD + DB = 2x$ și $AC = AB = 2x$.',
      'Din teorema lui Pitagora în $\\triangle ABC$:',
      `$$BC^2 = AB^2 + AC^2 = 4x^2 + 4x^2 = 8x^2 \\Rightarrow 8x^2 = ${c2} \\Rightarrow x^2 = ${num(c2, 8)} \\Rightarrow x = ${byRoot ? xT : `\\frac{${c}}{2\\sqrt{2}} = ${xT}`}${cm}.$$`,
      both ? `$$\\mathcal{P}_{ADEF} = 4x = ${byRoot ? 2 * k : surd(c, 1, 2)}${cm}, \\quad \\mathcal{A}_{ADEF} = x^2 = ${num(c2, 8)}${cm2}.$$` : '',
    ),
    verify: () => close(dist(B, C) ** 2, c2) && close(dist(A, D), Math.sqrt(c2 / 8)) && close(lineDist(E, B, C), 0) && close(dist(D, E), dist(A, D)),
    fig,
  }
}

/** p. 96, ex. 44: the swimmer's point E on the diagonal BD: which edge, DC or BC, is nearer */
export function poolDiagonal(rng: Rng): Made {
  let AB: number, AD: number, BD: number, k: number
  do {
    ;[AB, AD, BD] = (([p, q, r]) => (rng() < 0.5 ? [p, q, r] : [q, p, r]))(triple(rng, 60))
    k = int(rng, 2, 4)
  } while (AD === k * AB || AB > 2 * AD || AD > 2 * AB)
  const unit = pick(rng, ['dam', 'm'])
  const U = `\\text{ ${unit}}`
  const B: Pt = [0, 0], C: Pt = [AD, 0], A: Pt = [0, AB], D: Pt = [AD, AB], E = along(B, D, k / (k + 1))
  const fig = fit({ A, B, C, D, E }, { s: 'A-B-C-D-A B-D', dot: 'E' })
  const [EM, EN] = [AD / (k + 1), (k * AB) / (k + 1)]
  const nearDC = EM < EN
  return {
    text: `Într-o piscină dreptunghiulară $ABCD$ cu dimensiunile $AB = ${AB}$ ${unit} și $AD = ${AD}$ ${unit}, o persoană a înotat pe distanța $BE$, $E \\in [BD]$, care este de ${k} ori mai mare decât $ED$. Care margine a piscinei este mai apropiată de punctul $E$, $DC$ sau $BC$?`,
    solution: lines(
      `Din teorema lui Pitagora în $\\triangle BAD$, dreptunghic în $A$: $BD^2 = AB^2 + AD^2 = ${AB * AB} + ${AD * AD} = ${BD * BD}$, deci $BD = ${BD}$ ${unit}.`,
      `$BE + ED = BD$ și $BE = ${k} \\cdot ED$, deci $ED = \\frac{BD}{${k + 1}} = ${num(BD, k + 1)}$ ${unit} și $BE = ${num(k * BD, k + 1)}$ ${unit}.`,
      `Fie $EM \\perp DC$, $M \\in DC$, și $EN \\perp BC$, $N \\in BC$. Cum $EM \\parallel BC$, $\\triangle DME \\sim \\triangle DCB$:`,
      `$$\\frac{EM}{BC} = \\frac{DE}{DB} \\Rightarrow EM = \\frac{${AD} \\cdot ${num(BD, k + 1)}}{${BD}} = ${num(AD, k + 1)}${U}.$$`,
      'Cum $EN \\parallel DC$, $\\triangle BNE \\sim \\triangle BCD$:',
      `$$\\frac{EN}{DC} = \\frac{BE}{BD} \\Rightarrow EN = \\frac{${AB} \\cdot ${num(k * BD, k + 1)}}{${BD}} = ${num(k * AB, k + 1)}${U}.$$`,
      `Cum $${nearDC ? `EM < EN` : `EN < EM`}$, marginea cea mai apropiată de $E$ este $${nearDC ? 'DC' : 'BC'}$.`,
    ),
    verify: () => close(AD - E[0], EM) && close(E[1], EN) && close(dist(B, E), k * dist(E, D)) && close(dist(B, D), BD),
    fig,
  }
}

/** p. 96, ex. 46: the isosceles trapezoid field from the bases and the area: the acute angle and the fence */
export function trapezoidField(rng: Rng): Made {
  const ang = pick(rng, [60, 60, 45, 30])
  const p = ang === 30 ? 3 * int(rng, 1, 4) : int(rng, 1, 10)
  const b = int(rng, 2, 20)
  const Bb = b + 2 * p
  const U = '\\text{ dam}'
  const S = ang === 60 ? surd((b + p) * p, 1, 3) : ang === 45 ? `${(b + p) * p}` : surd((b + p) * p, 3, 3)
  const hT = ang === 60 ? surd(p, 1, 3) : ang === 45 ? `${p}` : surd(p, 3, 3)
  const h2 = ang === 60 ? 3 * p * p : ang === 45 ? p * p : (p * p) / 3
  const legT = ang === 60 ? `${2 * p}` : ang === 45 ? surd(p, 1, 2) : surd(2 * p, 3, 3)
  const leg = Math.sqrt(h2 + p * p)
  const fence = ang === 60 ? sum(exact(b + Bb + 4 * p, 1)) : ang === 45 ? sum(exact(b + Bb, 1), exact(2 * p, 1, 2)) : sum(exact(b + Bb, 1), exact(4 * p, 3, 3))
  const h = Math.sqrt(h2)
  const D: Pt = [0, 0], C: Pt = [Bb, 0], A: Pt = [p, h], B: Pt = [p + b, h], E: Pt = [p, 0]
  const fig = fit({ A, B, C, D, E }, { s: 'A-B-C-D-A', d: 'A-E', ra: ['AED'] })
  const why = ang === 60
    ? `Cateta $DE = ${p}$ dam este jumătate din ipotenuza $AD = ${2 * p}$ dam, deci se opune unui unghi de $30^\\circ$: $\\angle DAE = 30^\\circ$ și $\\angle D = 60^\\circ$.`
    : ang === 45
      ? '$AE = DE$, deci $\\triangle AED$ este dreptunghic isoscel și $\\angle D = 45^\\circ$.'
      : `Cateta $AE = ${hT}$ dam este jumătate din ipotenuza $AD = ${legT}$ dam, deci $\\angle D = 30^\\circ$.`
  return {
    text: `Un teren are forma unui trapez isoscel cu baza mică $b = ${b}$ dam și baza mare $B = ${Bb}$ dam. a) Aflați măsura unghiului ascuțit al terenului dacă aria terenului este de $${S}\\text{ dam}^2$. b) Calculați lungimea gardului care înconjoară terenul.`,
    solution: lines(
      `Notăm terenul $ABCD$, $AB \\parallel CD$, $AB = ${b}$ dam, $CD = ${Bb}$ dam, și ducem $AE \\perp DC$, $E \\in DC$.`,
      `a) $$\\mathcal{A} = \\frac{(AB + CD) \\cdot AE}{2} = ${b + p} \\cdot AE = ${S} \\Rightarrow AE = ${hT}${U}.$$`,
      `$DE = \\frac{CD - AB}{2} = ${p}$ dam. Din teorema lui Pitagora în $\\triangle AED$, dreptunghic în $E$:`,
      `$$AD^2 = AE^2 + DE^2 = ${h2} + ${p * p} = ${h2 + p * p} \\Rightarrow AD = ${legT}${U}.$$`,
      why,
      `b) Lungimea gardului este perimetrul: $$\\mathcal{P} = AB + CD + 2 \\cdot AD = ${b} + ${Bb} + 2 \\cdot ${legT} = ${exactTex(fence)}${U}.$$`,
    ),
    verify: () => close(Math.atan2(A[1], A[0]) * (180 / Math.PI), ang) && close(dist(A, D), leg) && close(area(A, B, C, D), ((b + Bb) * h) / 2) && close(dist(A, B) + dist(B, C) + dist(C, D) + dist(D, A), exactValue(fence)) && Number.isInteger(h2),
    fig,
  }
}

// level 3

/** p. 95, ex. 32: the parallelogram from BC, AC and ∡B = 45° (one or two solutions): the perimeter and BD */
export function parallelogram45(rng: Rng): Made {
  let b: number, x: number
  do [b, x] = [2 * int(rng, 2, 12), int(rng, 1, 30)]; while (x === b / 2 || x === b || x > 1.5 * b || Math.abs(x - b) < 0.15 * b)
  const n = x * x + (b - x) ** 2
  const c = (b * b - n) / 2
  const Dd = Math.abs(x - b / 2)
  const sols = [b / 2 + Dd, b / 2 - Dd].filter((s) => s > 0)
  const B: Pt = [0, 0], C: Pt = [b, 0], A: Pt = [sols[0], sols[0]], D: Pt = [sols[0] + b, sols[0]], E: Pt = [sols[0], 0]
  const fig = fit({ A, B, C, D, E }, { s: 'A-B-C-D-A A-C', d: sols[0] > b ? 'A-E C-E' : 'A-E', ra: ['AEB'] })
  const one = (s: number) => {
    const BD2 = (s + b) ** 2 + s * s
    return `Pentru $x = ${s}$: $AB = ${surd(s, 1, 2)}$ cm, $\\mathcal{P}_{ABCD} = 2(AB + BC) = ${exactTex(sum(exact(2 * b, 1), exact(2 * s, 1, 2)))}$ cm; cu $DF \\perp BC$, $F \\in BC$: $DF = AE = ${s}$ cm, $BF = BE + EF = x + AD = ${s + b}$ cm, deci $BD^2 = BF^2 + DF^2 = ${(s + b) ** 2} + ${s * s} = ${BD2}$ și $BD = ${rootEq(BD2)}$ cm.`
  }
  return {
    text: `În paralelogramul $ABCD$ se cunosc $BC = ${b}$ cm, $AC = ${root(n)}$ cm și $\\angle B = 45^\\circ$. Să se afle perimetrul paralelogramului și lungimea diagonalei $BD$.`,
    solution: lines(
      'Fie $AE \\perp BC$, $E \\in BC$. În $\\triangle AEB$, dreptunghic în $E$, $\\angle B = 45^\\circ$, deci $\\angle BAE = 45^\\circ$ și $AE = BE$. Notăm $AE = BE = x$; din teorema lui Pitagora, $AB^2 = x^2 + x^2 = 2x^2$, deci $AB = x\\sqrt{2}$.',
      `$EC = |${b} - x|$ și, din teorema lui Pitagora în $\\triangle AEC$, dreptunghic în $E$:`,
      `$$AC^2 = AE^2 + EC^2 \\Rightarrow ${n} = x^2 + (${b} - x)^2 = 2x^2 - ${2 * b}x + ${b * b} \\Rightarrow ${poly([[1, 'x^2'], [-b, 'x'], [c, '']])} = 0.$$`,
      `$$(x - ${b / 2})^2 = ${b * b / 4 - c} \\Rightarrow x - ${b / 2} = ${Dd} \\text{ sau } x - ${b / 2} = -${Dd}.$$`,
      sols.length === 2
        ? `Deci $x = ${sols[0]}$ sau $x = ${sols[1]}$; ambele valori convin, iar problema are două soluții.`
        : `Deci $x = ${sols[0]}$ (valoarea $x = ${b / 2 - Dd}$ nu convine, o lungime fiind pozitivă).`,
      ...sols.map(one),
    ),
    verify: () => sols.every((s) => {
      const a: Pt = [s, s], d: Pt = [s + b, s]
      return close(dist(a, C) ** 2, n) && close(Math.atan2(a[1], a[0]), Math.PI / 4) && close(dist(B, d) ** 2, (s + b) ** 2 + s * s)
    }) && close(dist(A, C) ** 2, n),
    fig,
  }
}

/** p. 95, ex. 39: the right isosceles BCE on the side BC of a rectangle, E beyond AD: three areas (and a perimeter) */
export function rectangleRightIsosceles(rng: Rng): Made {
  let a: number, h: number
  do [a, h] = [int(rng, 1, 14), int(rng, 2, 16)]; while (h <= a || h > 4 * a)
  const withP = rng() < 0.5
  const B: Pt = [0, 0], C: Pt = [2 * h, 0], A: Pt = [0, a], D: Pt = [2 * h, a], E: Pt = [h, h], G: Pt = [a, a], H: Pt = [2 * h - a, a], F: Pt = [h, 0]
  const fig = fit({ A, B, C, D, E, F, G, H }, { s: 'A-B-C-D-A B-E-C', d: 'E-F', ra: ['BEC', 'EFC'] })
  const P = sum(exact(4 * h - 2 * a, 1), exact(2 * a, 1, 2))
  return {
    text: `În dreptunghiul $ABCD$ cu $AB = ${a}$ cm și $BC = ${2 * h}$ cm se construiește triunghiul $BCE$ dreptunghic isoscel de bază $BC$, astfel încât $A$, $E$ și $D$ sunt de aceeași parte a dreptei $BC$. Să se afle $\\mathcal{A}_{\\triangle EAD}$, $\\mathcal{A}_{\\triangle AEB}$${withP ? ', $\\mathcal{A}_{GHCB}$ și perimetrul patrulaterului $GHCB$' : ' și $\\mathcal{A}_{GHCB}$'}, unde $EB \\cap AD = \\{G\\}$ și $EC \\cap AD = \\{H\\}$.`,
    solution: lines(
      `Fie $F$ mijlocul lui $BC$. În triunghiul dreptunghic isoscel $BCE$, mediana $EF$ este și înălțime și $EF = \\frac{BC}{2} = ${h}$ cm (mediana corespunzătoare ipotenuzei). Din teorema lui Pitagora, $EB^2 + EC^2 = BC^2$ cu $EB = EC$, deci $2 \\cdot EB^2 = ${4 * h * h}$ și $EB = EC = ${surd(h, 1, 2)}$ cm.`,
      `Distanța de la $E$ la $AD$ este $EF - AB = ${h} - ${a} = ${h - a}$ cm, deci $$\\mathcal{A}_{\\triangle EAD} = \\frac{AD \\cdot ${h - a}}{2} = \\frac{${2 * h} \\cdot ${h - a}}{2} = ${h * (h - a)}${cm2}.$$`,
      `Distanța de la $E$ la $AB$ este $BF = ${h}$ cm, deci $$\\mathcal{A}_{\\triangle AEB} = \\frac{AB \\cdot BF}{2} = \\frac{${a} \\cdot ${h}}{2} = ${num(a * h, 2)}${cm2}.$$`,
      `În $\\triangle GAB$, dreptunghic în $A$, $\\angle ABG = 90^\\circ - \\angle EBC = 45^\\circ$, deci $AG = AB = ${a}$ cm; analog $HD = ${a}$ cm, iar $GH = AD - AG - HD = ${2 * h - 2 * a}$ cm. $GHCB$ este trapez cu bazele $GH$, $BC$ și înălțimea $AB$:`,
      `$$\\mathcal{A}_{GHCB} = \\frac{(GH + BC) \\cdot AB}{2} = \\frac{(${2 * h - 2 * a} + ${2 * h}) \\cdot ${a}}{2} = ${a * (2 * h - a)}${cm2}.$$`,
      withP ? `Din teorema lui Pitagora în $\\triangle GAB$: $BG^2 = AG^2 + AB^2 = ${2 * a * a}$, deci $BG = ${surd(a, 1, 2)}$ cm; analog $CH = ${surd(a, 1, 2)}$ cm. $$\\mathcal{P}_{GHCB} = GH + HC + CB + BG = ${2 * h - 2 * a} + ${surd(a, 1, 2)} + ${2 * h} + ${surd(a, 1, 2)} = ${exactTex(P)}${cm}.$$` : '',
    ),
    verify: () => close(dot(E, B, C), 0) && close(dist(E, B), dist(E, C)) && close(lineDist(G, B, E), 0) && close(lineDist(H, C, E), 0) && close(area(E, A, D), h * (h - a)) && close(area(A, E, B), (a * h) / 2) && close(area(G, H, C, B), a * (2 * h - a)) && close(dist(G, H) + dist(H, C) + dist(C, B) + dist(B, G), exactValue(P)),
    fig,
  }
}

/** p. 96, ex. 42: the square inscribed in an equilateral triangle (two vertices on a side) */
export function squareInEquilateral(rng: Rng): Made {
  const a = int(rng, 2, 60)
  const ask = pick(rng, ['latura', 'perimetrul', 'aria'])
  const x = a * (2 * Math.sqrt(3) - 3), y = x / Math.sqrt(3)
  const B: Pt = [0, 0], C: Pt = [a, 0], A: Pt = [a / 2, (a * Math.sqrt(3)) / 2]
  const D: Pt = [y, 0], E: Pt = [y + x, 0], F: Pt = [y + x, x], G: Pt = [y, x]
  const fig = fit({ A, B, C, D, E, F, G }, { s: 'A-B-C-A D-E-F-G-D' })
  return {
    text: `Să se afle ${ask} pătratului înscris în triunghiul echilateral de latură $${a}$ cm (două vârfuri ale pătratului sunt pe o latură a triunghiului, celelalte două pe celelalte laturi).`,
    solution: lines(
      'Fie triunghiul $ABC$ și pătratul $DEFG$, cu $D, E \\in [BC]$, $F \\in [AC]$, $G \\in [AB]$; notăm latura pătratului cu $x$.',
      'În $\\triangle GDB$, dreptunghic în $D$, $\\angle B = 60^\\circ$, deci $\\angle BGD = 30^\\circ$ și $BG = 2 \\cdot BD$. Notăm $BD = y$; din teorema lui Pitagora, $GD^2 = BG^2 - BD^2 = 4y^2 - y^2 = 3y^2$, deci $x = y\\sqrt{3}$ și $BD = \\frac{x}{\\sqrt{3}} = \\frac{x\\sqrt{3}}{3}$. Analog $EC = \\frac{x\\sqrt{3}}{3}$.',
      `$$BC = BD + DE + EC \\Rightarrow ${a} = x + \\frac{2x\\sqrt{3}}{3} = \\frac{x(3 + 2\\sqrt{3})}{3} \\Rightarrow x = \\frac{${3 * a}}{2\\sqrt{3} + 3}.$$`,
      `Amplificăm cu $2\\sqrt{3} - 3$; cum $(2\\sqrt{3} + 3)(2\\sqrt{3} - 3) = 12 - 9 = 3$: $$x = \\frac{${3 * a}(2\\sqrt{3} - 3)}{3} = ${surd(2 * a, 1, 3)} - ${3 * a}${cm}.$$`,
      ask === 'perimetrul' ? `$$\\mathcal{P} = 4x = ${surd(8 * a, 1, 3)} - ${12 * a}${cm}.$$` : '',
      ask === 'aria' ? `$$\\mathcal{A} = x^2 = ${a * a}(2\\sqrt{3} - 3)^2 = ${a * a}(12 - 12\\sqrt{3} + 9) = ${21 * a * a} - ${surd(12 * a * a, 1, 3)}${cm2}.$$` : '',
    ),
    verify: () => close(lineDist(G, A, B), 0) && close(lineDist(F, A, C), 0) && close(dist(D, E), x) && close(dist(F, G), x) && close(x * x, 21 * a * a - 12 * a * a * Math.sqrt(3)) && x > 0,
    fig,
  }
}

/** p. 96, ex. 43: the point of the height of an isosceles triangle equally far from the sides (the incentre) */
export function incentreOnHeight(rng: Rng): Made {
  let p: number, q: number, r: number, half: number, h: number
  do {
    ;[p, q, r] = triple(rng, 75)
    ;[half, h] = rng() < 0.5 ? [p, q] : [q, p]
  } while (h < 0.45 * half || h > 3 * half)
  const AB = r, t = AB - half
  const x = (h * h - t * t) / (2 * h)
  const byDistance = rng() < 0.4
  const B: Pt = [0, 0], C: Pt = [2 * half, 0], A: Pt = [half, h], D: Pt = [half, 0], O: Pt = [half, x]
  const E = foot(O, A, B)
  const fig = fit({ A, B, C, D, O, E }, { s: 'A-B-C-A', d: 'A-D O-E O-B', ra: ['ADC', 'OEA'], dot: 'O' })
  return {
    text: byDistance
      ? `Fie $\\triangle ABC$ isoscel, $[AB] \\equiv [AC]$, $AB = ${AB}$ cm, $BC = ${2 * half}$ cm, și $O$ punctul de pe înălțimea $AD$ ($D \\in BC$) egal depărtat de laturile triunghiului. Aflați distanța de la $O$ la laturi și lungimea $AO$.`
      : `Fie $\\triangle ABC$ isoscel, $[AB] \\equiv [AC]$, $AB = ${AB}$ cm, $BC = ${2 * half}$ cm. Să se afle poziția punctului de pe înălțimea $AD$ ($D \\in BC$) egal depărtat de laturile triunghiului.`,
    solution: lines(
      `În triunghiul isoscel $ABC$, înălțimea $AD$ este și mediană: $BD = ${half}$ cm. Din teorema lui Pitagora în $\\triangle ADB$: $AD^2 = AB^2 - BD^2 = ${AB * AB} - ${half * half} = ${h * h}$, deci $AD = ${h}$ cm.`,
      `Fie $O \\in (AD)$ egal depărtat de laturi și $OE \\perp AB$, $E \\in AB$; $OD = OE = x$. Triunghiurile dreptunghice $OBD$ și $OBE$ au ipotenuza $OB$ comună și $OD = OE$, deci sunt congruente (I.C.): $BE = BD = ${half}$ cm și $AE = AB - BE = ${t}$ cm.`,
      'Din teorema lui Pitagora în $\\triangle AEO$, dreptunghic în $E$, cu $AO = AD - x$:',
      `$$(${h} - x)^2 = ${t}^2 + x^2 \\Rightarrow ${h * h} - ${2 * h}x = ${t * t} \\Rightarrow x = ${num(h * h - t * t, 2 * h)}.$$`,
      `Punctul se află pe $AD$ la $OD = ${num(h * h - t * t, 2 * h)}$ cm de $BC$, adică la $AO = ${num(h * h + t * t, 2 * h)}$ cm de $A$; distanța lui la fiecare latură este $${num(h * h - t * t, 2 * h)}$ cm.`,
    ),
    verify: () => close(lineDist(O, A, B), x) && close(lineDist(O, A, C), x) && close(dist(O, D), x) && x > 0 && x < h && close(x, (half * h) / (AB + half)),
    fig,
  }
}

/** a, c, u, v, t: the rectangle MEBF in the right triangle ABC (AB = a, BC = c), ME = u·t, MF = v·t */
const HOUSES: [number, number, number, number, number][] = []
for (let a = 4; a <= 40; a++) for (let c = 4; c <= 40; c++) for (const [u, v] of [[2, 1], [1, 2], [3, 1], [1, 3]]) {
  const t = (a * c) / (c * v + a * u)
  if (Number.isInteger(t) && Math.max(a, c) <= 2.5 * Math.min(a, c)) HOUSES.push([a, c, u, v, t])
}

/** p. 96, ex. 47: the rectangular house MEBF in the right triangle ABC with ME = k·MF: AM and BM */
export function houseInTriangle(rng: Rng): Made {
  const [a, c, u, v, t] = pick(rng, HOUSES)
  const U = '\\text{ m}'
  const xs = (n: number) => (n === 1 ? 'x' : `${n}x`)
  const B: Pt = [0, 0], A: Pt = [0, a], C: Pt = [c, 0], E: Pt = [0, v * t], M: Pt = [u * t, v * t], F: Pt = [u * t, 0]
  const fig = fit({ A, B, C, E, M, F }, { s: 'A-B-C-A M-E M-F', ra: ['ABC'] })
  const [AE, EM, BE] = [a - v * t, u * t, v * t]
  const ratio = u > 1 ? `ME = ${u} \\cdot MF` : `MF = ${v} \\cdot ME`
  const [AM2, BM2] = [AE * AE + EM * EM, BE * BE + EM * EM]
  return {
    text: `Pe un teren în formă de triunghi $ABC$ dreptunghic în $\\angle B$, vrem să construim o casă $MEBF$ în formă de dreptunghi, cu $M \\in [AC]$, $E \\in [AB]$, $F \\in [BC]$ și $${ratio}$. Dacă $AB = ${a}$ m și $BC = ${c}$ m, calculați lungimile segmentelor $AM$ și $BM$.`,
    solution: lines(
      `Notăm $${u > 1 ? `MF = x$, deci $ME = ${xs(u)}` : `ME = x$, deci $MF = ${xs(v)}`}$. $MEBF$ este dreptunghi, deci $EB = MF = ${xs(v)}$, $AE = ${a} - ${xs(v)}$ și $ME \\parallel BC$.`,
      'Din $ME \\parallel BC$, $\\triangle AEM \\sim \\triangle ABC$:',
      `$$\\frac{AE}{AB} = \\frac{EM}{BC} \\Rightarrow \\frac{${a} - ${xs(v)}}{${a}} = \\frac{${xs(u)}}{${c}} \\Rightarrow ${a * c} - ${xs(c * v)} = ${xs(a * u)} \\Rightarrow ${a * c} = ${xs(c * v + a * u)} \\Rightarrow x = ${t}.$$`,
      `Deci $EB = ${BE}$ m, $EM = ${EM}$ m și $AE = ${AE}$ m. Din teorema lui Pitagora în $\\triangle AEM$ și $\\triangle BEM$, dreptunghice în $E$:`,
      `$$AM^2 = AE^2 + EM^2 = ${AE * AE} + ${EM * EM} = ${AM2} \\Rightarrow AM = ${rootEq(AM2)}${U},$$`,
      `$$BM^2 = BE^2 + EM^2 = ${BE * BE} + ${EM * EM} = ${BM2} \\Rightarrow BM = ${rootEq(BM2)}${U}.$$`,
    ),
    verify: () => close(lineDist(M, A, C), 0) && close(dist(M, E) * v, dist(M, F) * u) && close(dist(A, M) ** 2, AM2) && close(dist(B, M) ** 2, BM2) && AE > 0 && EM < c,
    fig,
  }
}

/** p. 96, ex. 50: the equilateral AED and BFC inside the rectangle ABCD, AB = k√3: the common part (a rhombus) */
export function equilateralOverlap(rng: Rng): Made {
  let s: number, k: number
  do [s, k] = [int(rng, 2, 20), int(rng, 1, 19)]; while (2 * k <= s || k >= s)
  const withP = rng() < 0.4
  const w = k * Math.sqrt(3), H = (s * Math.sqrt(3)) / 2
  const A: Pt = [0, 0], B: Pt = [w, 0], C: Pt = [w, s], D: Pt = [0, s], E: Pt = [H, s / 2], F: Pt = [w - H, s / 2]
  const P = meet(A, E, B, F), Q = meet(D, E, C, F), G: Pt = [0, s / 2], Hh: Pt = [w, s / 2]
  const fig = fit({ A, B, C, D, E, F, P, Q, G, H: Hh }, { s: 'A-B-C-D-A A-E-D B-F-C', d: 'G-H', hatch: ['E-P-F-Q'] })
  const d = s - k
  return {
    text: `În interiorul dreptunghiului $ABCD$ se construiesc triunghiurile $AED$ și $BFC$ echilaterale. Dacă $AB = ${surd(k, 1, 3)}$ cm și $BC = ${s}$ cm, să se afle aria${withP ? ' și perimetrul' : ''} suprafeței comune interioare triunghiurilor.`,
    solution: lines(
      'Fie $G$ și $H$ mijloacele laturilor $AD$ și $BC$. În triunghiul echilateral $AED$, mediana $EG$ este și înălțime; din teorema lui Pitagora în $\\triangle AGE$:',
      `$$EG^2 = AE^2 - AG^2 = ${s}^2 - ${sqN(s, 2)} = ${num(3 * s * s, 4)} \\Rightarrow EG = ${surd(s, 2, 3)}${cm}.$$`,
      `Analog $FH \\perp BC$ și $FH = ${surd(s, 2, 3)}$ cm. Punctele $G$, $F$, $E$, $H$ sunt pe dreapta $GH \\parallel AB$, cu $GH = AB = ${surd(k, 1, 3)}$ cm, deci $$EF = EG + FH - GH = ${surd(s, 1, 3)} - ${surd(k, 1, 3)} = ${surd(d, 1, 3)}${cm}.$$`,
      'Fie $AE \\cap BF = \\{P\\}$ și $DE \\cap CF = \\{Q\\}$; partea comună este patrulaterul $EPFQ$. $\\angle EAB = \\angle FCD = 90^\\circ - 60^\\circ = 30^\\circ$ și $AB \\parallel CD$, deci $AE \\parallel CF$; analog $DE \\parallel BF$. Așadar $EPFQ$ este paralelogram; figura este simetrică față de $GH$, deci $EP = EQ$ și $EPFQ$ este romb, cu $\\angle PEQ = 60^\\circ$.',
      `$\\triangle EPQ$ este echilateral, iar $EF$ este de două ori înălțimea lui. Notând $PQ = l$, înălțimea este (ca mai sus, din teorema lui Pitagora) $\\frac{l\\sqrt{3}}{2}$, deci $EF = l\\sqrt{3}$ și $l = \\frac{EF}{\\sqrt{3}} = ${d}$ cm.`,
      `$$\\mathcal{A}_{EPFQ} = \\frac{EF \\cdot PQ}{2} = \\frac{${surd(d, 1, 3)} \\cdot ${d}}{2} = ${surd(d * d, 2, 3)}${cm2}.$$`,
      withP ? `$$\\mathcal{P}_{EPFQ} = 4 \\cdot PQ = ${4 * d}${cm}.$$` : '',
    ),
    verify: () => {
      const [tA, tB] = [param(P, A, E), param(P, B, F)]
      return close(area(E, P, F, Q), (d * d * Math.sqrt(3)) / 2) && tA > 0 && tA < 1 && tB > 0 && tB < 1 && close(dist(P, Q), d) && close(4 * dist(E, P), 4 * d) && H <= w + 1e-9
    },
    fig,
  }
}

/** p. 96, ex. 51: the right isosceles AEB and DFC inside the rectangle ABCD: the common part (a square) */
export function rightIsoscelesOverlap(rng: Rng): Made {
  let a: number, b: number
  do [a, b] = [int(rng, 4, 30), int(rng, 2, 29)]; while (2 * b <= a || b >= a)
  const withP = rng() < 0.4
  const A: Pt = [0, 0], B: Pt = [a, 0], C: Pt = [a, b], D: Pt = [0, b], E: Pt = [a / 2, a / 2], F: Pt = [a / 2, b - a / 2]
  const P = meet(A, E, D, F), Q = meet(B, E, C, F), M: Pt = [a / 2, 0], N: Pt = [a / 2, b]
  const fig = fit({ A, B, C, D, E, F, P, Q, M, N }, { s: 'A-B-C-D-A A-E-B D-F-C', d: 'M-N', hatch: ['E-P-F-Q'] })
  const d = a - b
  return {
    text: `În interiorul dreptunghiului $ABCD$ se construiesc triunghiurile isoscele dreptunghice $AEB$ și $DFC$ de ipotenuze $AB$ și $CD$. Dacă $AB = ${a}$ cm și $BC = ${b}$ cm, să se afle aria${withP ? ' și perimetrul' : ''} suprafeței comune interioare triunghiurilor.`,
    solution: lines(
      `Fie $M$ și $N$ mijloacele laturilor $AB$ și $CD$. În $\\triangle AEB$, dreptunghic isoscel, mediana $EM$ este și înălțime și $EM = \\frac{AB}{2} = ${num(a, 2)}$ cm (mediana corespunzătoare ipotenuzei); analog $FN \\perp CD$, $FN = ${num(a, 2)}$ cm.`,
      `Punctele $M$, $F$, $E$, $N$ sunt pe $MN \\perp AB$, $MN = BC = ${b}$ cm, deci $EF = EM + FN - MN = ${a} - ${b} = ${d}$ cm.`,
      'Fie $AE \\cap DF = \\{P\\}$ și $BE \\cap CF = \\{Q\\}$; partea comună este patrulaterul $EPFQ$. $\\angle PEQ = \\angle AEB = 90^\\circ$, $\\angle PFQ = \\angle DFC = 90^\\circ$, iar $\\angle EAD = \\angle FDA = 45^\\circ$ dă $\\angle APD = 90^\\circ$ (analog în $Q$). Figura este simetrică față de $MN$, deci $EPFQ$ este pătrat cu diagonala $EF$.',
      `Notând latura pătratului $l$, din teorema lui Pitagora în $\\triangle EPF$: $l^2 + l^2 = EF^2 = ${d * d}$, deci $l^2 = ${num(d * d, 2)}$ și $l = ${surd(d, 2, 2)}$ cm.`,
      `$$\\mathcal{A}_{EPFQ} = l^2 = ${num(d * d, 2)}${cm2}.$$`,
      withP ? `$$\\mathcal{P}_{EPFQ} = 4l = ${surd(2 * d, 1, 2)}${cm}.$$` : '',
    ),
    verify: () => {
      const [tA, tD] = [param(P, A, E), param(P, D, F)]
      return close(area(E, P, F, Q), (d * d) / 2) && tA > 0 && tA < 1 && tD > 0 && tD < 1 && close(dot(P, E, F), 0) && close(4 * dist(E, P), 2 * d * Math.SQRT2)
    },
    fig,
  }
}

/** n, q, s for ex. 52: AQ = AD/n, MB = (n−1)·MA, PC = (q−1)·DC/q, BN = NC/(q−1) */
const SQUARE52: [number, number, number][] = []
for (let n = 2; n <= 6; n++) for (let q = 2; q <= 5; q++) {
  const l = (n * q) / gcd(n, q)
  for (let s = l; s <= 60; s += l) if (s >= 6) SQUARE52.push([n, q, s])
}

/** p. 96, ex. 52: MNPQ in the square from the diagonal and the ratios: its perimeter and the distance QM–PN */
export function squareQuadrilateral(rng: Rng): Made {
  const [n, q, s] = pick(rng, SQUARE52)
  const u = s / n, v = ((q - 1) * s) / q
  const A: Pt = [0, 0], B: Pt = [s, 0], C: Pt = [s, s], D: Pt = [0, s], M: Pt = [u, 0], N: Pt = [s, s - v], P: Pt = [s - v, s], Q: Pt = [0, u]
  const fig = fit({ A, B, C, D, M, N, P, Q }, { s: 'A-B-C-D-A M-N-P-Q-M', d: 'A-C' })
  const L2 = (s - u) ** 2 + (s - v) ** 2
  const per = sum(exact(u, 1, 2), exact(v, 1, 2), rootX(L2), rootX(L2))
  const pc = q === 2 ? 'PC = \\frac{DC}{2}' : `PC = \\frac{${q - 1} \\cdot DC}{${q}}`
  const bn = q === 2 ? 'BN = NC' : `BN = \\frac{NC}{${q - 1}}`
  const mb = n === 2 ? 'MB = MA' : `MB = ${n - 1} \\cdot MA`
  return {
    text: `Fie $ABCD$ un pătrat cu diagonala de $${surd(s, 1, 2)}$ cm. Se aleg punctele $Q \\in [AD]$ astfel încât $AQ = \\frac{AD}{${n}}$, $P \\in [DC]$ astfel încât $${pc}$, $N \\in [BC]$ astfel încât $${bn}$ și $M \\in [AB]$ astfel încât $${mb}$. Calculați perimetrul $MNPQ$ și distanța dintre $QM$ și $PN$.`,
    solution: lines(
      `Din teorema lui Pitagora în $\\triangle ABC$: $AC^2 = AB^2 + BC^2 = 2AB^2$, deci $2AB^2 = ${2 * s * s}$ și latura pătratului este $AB = ${s}$ cm.`,
      `$AQ = ${u}$ cm și $DQ = ${s - u}$ cm; din $MA + MB = ${s}$ și $${mb}$: $MA = ${u}$ cm, $MB = ${s - u}$ cm. $PC = ${v}$ cm și $DP = ${s - v}$ cm; din $BN + NC = ${s}$ și $${bn}$: $NC = ${v}$ cm, $BN = ${s - v}$ cm.`,
      `Din teorema lui Pitagora: în $\\triangle QAM$, $QM^2 = ${u * u} + ${u * u} = ${2 * u * u}$, $QM = ${surd(u, 1, 2)}$ cm; în $\\triangle PCN$, $PN = ${surd(v, 1, 2)}$ cm; în $\\triangle MBN$, $MN^2 = ${(s - u) ** 2} + ${(s - v) ** 2} = ${L2}$; în $\\triangle PDQ$, $PQ^2 = ${(s - v) ** 2} + ${(s - u) ** 2} = ${L2}$. Deci $MN = PQ = ${root(L2)}$ cm și`,
      `$$\\mathcal{P}_{MNPQ} = ${exactTex(per)}${cm}.$$`,
      `Triunghiurile $QAM$ și $PCN$ sunt dreptunghice isoscele, deci $\\angle AQM = 45^\\circ = \\angle ADB$ și $QM \\parallel BD$; analog $PN \\parallel BD$. Diagonala $AC \\perp BD$ taie perpendicular $QM$ în $X$ și $PN$ în $Y$. $AX$ este mediana corespunzătoare ipotenuzei în $\\triangle QAM$: $AX = \\frac{QM}{2} = ${surd(u, 2, 2)}$ cm; analog $CY = ${surd(v, 2, 2)}$ cm.`,
      `$$d(QM, PN) = XY = AC - AX - CY = ${surd(s, 1, 2)} - ${surd(u, 2, 2)} - ${surd(v, 2, 2)} = ${surd(2 * s - u - v, 2, 2)}${cm}.$$`,
    ),
    verify: () => close(dist(M, N) + dist(N, P) + dist(P, Q) + dist(Q, M), exactValue(per)) && close(lineDist(P, Q, M), ((2 * s - u - v) * Math.SQRT2) / 2) && close(lineDist(N, Q, M), ((2 * s - u - v) * Math.SQRT2) / 2) && Number.isInteger(u) && Number.isInteger(v),
    fig,
  }
}

/** p. 96, ex. 53: the squares ABDE and BCGH on the line AC: EG, the point M = BG ∩ AH, the triangle PRG */
export function squaresOnLine(rng: Rng): Made {
  let a: number, b: number
  if (rng() < 0.4) {
    const [p, q] = pick(rng, TRIPLES.filter((t) => t[2] <= 30 && t[1] >= 1.3 * t[0]))
    ;[a, b] = rng() < 0.5 ? [p, q] : [q, p]
  } else do [a, b] = [int(rng, 2, 16), int(rng, 2, 16)]; while (Math.abs(a - b) < 0.25 * Math.max(a, b) || Math.max(a, b) > 3 * Math.min(a, b))
  const A: Pt = [0, 0], B: Pt = [a, 0], C: Pt = [a + b, 0], D: Pt = [a, a], E: Pt = [0, a], G: Pt = [a + b, b], H: Pt = [a, b]
  const P = meet(C, H, B, G), R = meet(C, H, E, G), M = meet(B, G, A, H)
  const fig = fit({ A, B, C, D, E, G, H, P, R }, { s: 'A-C-G-H-B A-E-D-B B-E E-G B-G C-H', d: 'A-H' })
  const EG2 = 2 * (a * a + b * b)
  const [k, m] = rootParts(EG2)
  const per = sum(exact(a, 2, 2), exact(b, 2, 2), exact(k, 2, m))
  const g = Math.abs(a - b)
  return {
    text: `Pe o dreaptă se aleg punctele $A$, $B$, $C$, în această ordine, astfel încât $AB = ${a}$ cm, $BC = ${b}$ cm, și se construiesc pătratele $ABDE$ și $BCGH$ de aceeași parte a dreptei $AC$. a) Arătați că $\\triangle BEG$ este dreptunghic și aflați $EG$. b) Dreptele $BG$ și $AH$ se intersectează în $M$. Calculați $BM$ și $MG$. c) Calculați perimetrul $\\triangle PRG$, unde $CH \\cap BG = \\{P\\}$ și $CH \\cap EG = \\{R\\}$.`,
    solution: lines(
      `a) $BE$ și $BG$ sunt diagonale în pătratele $ABDE$ și $BCGH$, deci $\\angle EBA = \\angle GBC = 45^\\circ$ și $\\angle EBG = 180^\\circ - 45^\\circ - 45^\\circ = 90^\\circ$. Din teorema lui Pitagora: $BE^2 = ${a}^2 + ${a}^2 = ${2 * a * a}$, $BE = ${surd(a, 1, 2)}$ cm, $BG = ${surd(b, 1, 2)}$ cm și`,
      `$$EG^2 = BE^2 + BG^2 = ${2 * a * a} + ${2 * b * b} = ${EG2} \\Rightarrow EG = ${rootEq(EG2)}${cm}.$$`,
      `b) $AB \\parallel HG$, deci $\\triangle MBA \\sim \\triangle MGH$ și $\\frac{MB}{MG} = \\frac{AB}{GH} = \\frac{${a}}{${b}}$. Notăm $MB = ${a}t$, $MG = ${b}t$. ${a < b ? '$M$ este pe prelungirea segmentului $GB$, dincolo de $B$: $MG - MB = BG$' : '$M$ este pe prelungirea segmentului $BG$, dincolo de $G$: $MB - MG = BG$'}, deci $${g === 1 ? '' : g}t = ${surd(b, 1, 2)}$, $t = ${surd(b, g, 2)}$ și`,
      `$$BM = ${surd(a * b, g, 2)}${cm}, \\quad MG = ${surd(b * b, g, 2)}${cm}.$$`,
      `c) $CH$ și $BG$ sunt diagonalele pătratului $BCGH$, deci $P$ este mijlocul lui $BG$ și $CH \\perp BG$. Cum și $EB \\perp BG$, $PR \\parallel BE$ trece prin mijlocul lui $BG$, deci $R$ este mijlocul lui $EG$ și $PR$ este linie mijlocie în $\\triangle GEB$:`,
      `$PR = \\frac{BE}{2} = ${surd(a, 2, 2)}$ cm, $PG = \\frac{BG}{2} = ${surd(b, 2, 2)}$ cm, $RG = \\frac{EG}{2} = ${surd(k, 2, m)}$ cm, $$\\mathcal{P}_{\\triangle PRG} = ${exactTex(per)}${cm}.$$`,
    ),
    verify: () => close(dot(B, E, G), 0) && close(dist(E, G) ** 2, EG2) && close(dist(B, M), (a * b * Math.SQRT2) / g) && close(dist(M, G), (b * b * Math.SQRT2) / g) && close(dist(P, R) + dist(R, G) + dist(G, P), exactValue(per)) && close(dist(R, E), dist(R, G)),
    fig,
  }
}

/** p. 97, ex. 54: the sum of the distances from an interior point to the sides of an equilateral triangle */
export function equilateralDistances(rng: Rng): Made {
  const kind = pick(rng, ['side', 'perimeter', 'sum'] as const)
  const a = int(rng, 2, 60), k = int(rng, 1, 30)
  const l = kind === 'sum' ? 2 * k : a
  const B: Pt = [0, 0], C: Pt = [l, 0], A: Pt = [l / 2, (l * Math.sqrt(3)) / 2], D: Pt = [0.42 * l, 0.24 * l]
  const M = foot(D, A, B), P = foot(D, A, C), N = foot(D, B, C)
  const fig = fit({ A, B, C, D, M, N, P }, { s: 'A-B-C-A', d: 'D-M D-P D-N', ra: ['DMA', 'DPC', 'DNC'], dot: 'D' })
  const proof = [
    'Fie $DM \\perp AB$, $DP \\perp AC$, $DN \\perp BC$ ($M \\in AB$, $P \\in AC$, $N \\in BC$) și $l$ latura triunghiului. Fie $AT \\perp BC$, $T \\in BC$; $T$ este mijlocul lui $BC$, iar din teorema lui Pitagora în $\\triangle ATB$: $AT^2 = l^2 - \\frac{l^2}{4} = \\frac{3l^2}{4}$, deci $AT = \\frac{l\\sqrt{3}}{2}$.',
    'Împărțim triunghiul în trei triunghiuri cu vârful $D$: $$\\mathcal{A}_{\\triangle ABC} = \\mathcal{A}_{\\triangle DAB} + \\mathcal{A}_{\\triangle DAC} + \\mathcal{A}_{\\triangle DBC} = \\frac{l \\cdot (DM + DP + DN)}{2}.$$',
    'Cum $\\mathcal{A}_{\\triangle ABC} = \\frac{l \\cdot AT}{2}$, rezultă $DM + DP + DN = AT$, oricare ar fi $D$ în interior.',
  ]
  const sumOk = () => close(dist(D, M) + dist(D, P) + dist(D, N), (l * Math.sqrt(3)) / 2) && close(dist(A, B), l)
  if (kind === 'sum') {
    const both = rng() < 0.5
    return {
      text: `Fie $\\triangle ABC$ echilateral și $D$ un punct din interiorul lui pentru care $d(D; AB) + d(D; AC) + d(D; BC) = ${surd(k, 1, 3)}$ cm. Aflați aria${both ? ' și perimetrul' : ''} triunghiului.`,
      solution: lines(
        ...proof,
        `$$\\frac{l\\sqrt{3}}{2} = ${surd(k, 1, 3)} \\Rightarrow l = ${2 * k}${cm}.$$`,
        `$$\\mathcal{A}_{\\triangle ABC} = \\frac{l \\cdot AT}{2} = \\frac{${2 * k} \\cdot ${surd(k, 1, 3)}}{2} = ${surd(k * k, 1, 3)}${cm2}${both ? `, \\quad \\mathcal{P}_{\\triangle ABC} = 3l = ${6 * k}${cm}` : ''}.$$`,
      ),
      verify: () => sumOk() && close(area(A, B, C), k * k * Math.sqrt(3)),
      fig,
    }
  }
  return {
    text: `Fie $\\triangle ABC$ echilateral cu ${kind === 'side' ? `$AB = ${a}$ cm` : `perimetrul de $${3 * a}$ cm`}. Dacă $D$ este un punct din interiorul triunghiului, calculați $d(D; AB) + d(D; AC) + d(D; BC)$.`,
    solution: lines(
      kind === 'perimeter' ? `Latura triunghiului este $l = \\frac{${3 * a}}{3} = ${a}$ cm.` : '',
      ...proof,
      `$$d(D; AB) + d(D; AC) + d(D; BC) = AT = ${a % 2 === 0 ? `\\frac{${a}\\sqrt{3}}{2} = ` : ''}${surd(a, 2, 3)}${cm}.$$`,
    ),
    verify: sumOk,
    fig,
  }
}

/** coefficient lists c[i] (i = 0..3 for β^(n−1+i)) with value Σ c_i β^i = m, 2–3 terms */
function powerSums(beta: number, m: number) {
  const out: number[][] = []
  const C = beta === 2 ? [-1, 0, 1] : [-2, -1, 0, 1, 2]
  for (const c0 of C) for (const c1 of C) for (const c2 of C) for (const c3 of C) {
    const c = [c0, c1, c2, c3]
    const terms = c.filter((x) => x !== 0).length
    const top = [...c].reverse().find((x) => x !== 0)
    if (terms >= 2 && terms <= 3 && top! > 0 && c0 + c1 * beta + c2 * beta ** 2 + c3 * beta ** 3 === m) out.push(c)
  }
  return out
}
const POW = ['{n-1}', 'n', '{n+1}', '{n+2}']
/** Σ c_i β^(n−1+i), highest first: 2^{n+1} - 2^n + 2^{n-1} */
const powTex = (beta: number, c: number[]) => poly(c.map((x, i) => [x, `${beta}^${POW[i]}`] as [number, string]).reverse()).replace(/(\d+)(\d\^)/g, '$1 \\cdot $2')
/** Σ c_i β^i, highest first: 2^2 - 2 + 1 */
const innerTex = (beta: number, c: number[]) => {
  const pw = ['', `${beta}`, `${beta}^2`, `${beta}^3`]
  let out = ''
  for (let i = 3; i >= 0; i--) {
    const x = c[i]
    if (x === 0) continue
    const body = i === 0 ? `${Math.abs(x)}` : Math.abs(x) === 1 ? pw[i] : `${Math.abs(x)} \\cdot ${pw[i]}`
    out += out ? (x < 0 ? ' - ' : ' + ') + body : (x < 0 ? '-' : '') + body
  }
  return out
}

/** p. 97, ex. 57: sides written with powers of 2 or 3: is the triangle right? (the converse) */
export function powerSides(rng: Rng): Made {
  const beta = pick(rng, [2, 2, 3])
  // the sides as k·√r·t, t = β^(n−1); the integer ones (r = 1) are written as sums of powers
  let sides: [number, number][] = []
  for (;;) {
    if (rng() < 0.5) {
      const [p, q, r] = pick(rng, PRIMITIVE.filter((t) => t[2] <= 29))
      sides = [[p, 1], [q, 1], [r, 1]]
    } else {
      const u = int(rng, 1, 6), w = int(rng, u + 1, 10)
      const [k, m] = rootParts(w * w - u * u)
      sides = [[u, 1], [k, m], [w, 1]]
      if (rng() < 0.4) {
        const [k2, m2] = rootParts(u * u + w * w)
        sides = [[u, 1], [w, 1], [k2, m2]]
      }
    }
    if (sides.every(([k, m]) => m !== 1 || powerSums(beta, k).length > 0)) break
  }
  const right = rng() < 0.65
  if (!right) {
    const i = sides.findIndex(([, m]) => m === 1)
    for (const dk of rng() < 0.5 ? [1, -1, 2] : [-1, 1, 2]) {
      const k = sides[i][0] + dk
      if (k > 0 && powerSums(beta, k).length > 0) {
        const tried: [number, number][] = sides.map((s, j) => (j === i ? [k, 1] : s))
        const sq = tried.map(([kk, m]) => kk * kk * m).sort((x, y) => x - y)
        const len = tried.map(([kk, m]) => kk * Math.sqrt(m)).sort((x, y) => x - y)
        if (sq[0] + sq[1] !== sq[2] && len[0] + len[1] > len[2]) {
          sides = tried
          break
        }
      }
    }
  }
  const order = pick(rng, [[0, 1, 2], [1, 0, 2], [2, 0, 1], [0, 2, 1], [1, 2, 0]])
  const names = ['AB', 'BC', 'AC']
  const byName: Record<string, [number, number]> = {}
  names.forEach((nm, j) => (byName[nm] = sides[order[j]]))
  const t = `${beta}^{n-1}`
  const coef: Record<string, number[] | null> = {}
  const shown: Record<string, string> = {}
  for (const nm of names) {
    const [k, m] = byName[nm]
    if (m === 1) {
      coef[nm] = pick(rng, powerSums(beta, k))
      shown[nm] = powTex(beta, coef[nm]!)
    } else {
      coef[nm] = null
      shown[nm] = `${surd(k, 1, m)} \\cdot ${t}`
    }
  }
  const sq = (nm: string) => byName[nm][0] ** 2 * byName[nm][1]
  const hyp = [...names].sort((x, y) => sq(y) - sq(x))[0]
  const [l1, l2] = names.filter((x) => x !== hyp)
  const isRight = sq(l1) + sq(l2) === sq(hyp)
  const V = { BC: 'A', AC: 'B', AB: 'C' }[hyp]
  const kt = (nm: string) => {
    const [k, m] = byName[nm]
    return m === 1 ? (k === 1 ? 't' : `${k}t`) : `${surd(k, 1, m)}\\,t`
  }
  return {
    text: `Triunghiul cu laturile exprimate de numerele $AB = ${shown.AB}$, $BC = ${shown.BC}$, $AC = ${shown.AC}$, $n \\in \\mathbb{N}^*$, este dreptunghic?`,
    solution: lines(
      `Scoatem factor comun $${t}$ și notăm $t = ${t}$, $t > 0$:`,
      ...names.filter((nm) => coef[nm]).map((nm) => `$$${nm} = ${t}(${innerTex(beta, coef[nm]!)}) = ${kt(nm)}.$$`),
      `Laturile sunt $AB = ${kt('AB')}$, $BC = ${kt('BC')}$, $AC = ${kt('AC')}$, iar cea mai mare este $${hyp}$:`,
      `$$${l1}^2 + ${l2}^2 = ${sq(l1)}t^2 + ${sq(l2)}t^2 = ${sq(l1) + sq(l2)}t^2, \\quad ${hyp}^2 = ${sq(hyp)}t^2.$$`,
      isRight
        ? `Cum $${l1}^2 + ${l2}^2 = ${hyp}^2$, din reciproca teoremei lui Pitagora triunghiul este dreptunghic în $${V}$, oricare ar fi $n \\in \\mathbb{N}^*$. Răspuns: da.`
        : `Cum $${l1}^2 + ${l2}^2 \\neq ${hyp}^2$ (iar $${hyp}$ este cea mai mare latură), triunghiul nu este dreptunghic, pentru niciun $n$. Răspuns: nu.`,
    ),
    verify: () => {
      for (let n = 1; n <= 4; n++) {
        for (const nm of names) {
          const c = coef[nm]
          if (c && c.reduce((s, x, i) => s + x * beta ** (n - 1 + i), 0) !== byName[nm][0] * beta ** (n - 1)) return false
        }
      }
      const len = names.map((nm) => byName[nm][0] * Math.sqrt(byName[nm][1])).sort((x, y) => x - y)
      return isRight === close(len[0] ** 2 + len[1] ** 2, len[2] ** 2) && len[0] + len[1] > len[2] && isRight === (right || isRight)
    },
    noFig: true,
  }
}

// ───────────── the proofs, as exercises with numbers (added 9 December 2026, at the user's request) ─────────────

/** p. 95, ex. 31: AB² + AC² = DB² + DC² in a right trapezoid, shown on numbers (or used to find BD) */
export function rightTrapezoidRelation(rng: Rng): Made {
  const useIt = rng() < 0.4
  let a: number, c: number, h: number, AC2: number
  if (useIt) {
    const [p, q, r] = triple(rng, 40)
    ;[h, c] = rng() < 0.5 ? [p, q] : [q, p]
    AC2 = r * r
    do a = int(rng, 2, 30); while (Math.abs(a - c) < 2 || a > 3 * c || c > 3 * a)
  } else {
    do [a, c, h] = [int(rng, 2, 20), int(rng, 2, 24), int(rng, 2, 16)]; while (Math.abs(a - c) < 2 || a > 3 * c || c > 3 * a || h > 2 * Math.max(a, c))
    AC2 = h * h + c * c
  }
  const BD2 = h * h + a * a
  const D: Pt = [0, 0], C: Pt = [c, 0], A: Pt = [0, h], B: Pt = [a, h]
  const fig = fit({ A, B, C, D }, { s: 'A-B-C-D-A A-C B-D', ra: ['DAB', 'ADC'] })
  const general = 'În general, din teorema lui Pitagora în $\\triangle ADC$ și $\\triangle DAB$: $AC^2 = AD^2 + DC^2$ și $DB^2 = AD^2 + AB^2$, deci $$AB^2 + AC^2 = AB^2 + AD^2 + DC^2 = DB^2 + DC^2.$$'
  return useIt
    ? {
        text: `În trapezul dreptunghic $ABCD$, $AB \\parallel CD$, $\\angle A = \\angle D = 90^\\circ$, se cunosc $AB = ${a}$ cm, $DC = ${c}$ cm și $AC = ${Math.sqrt(AC2)}$ cm. a) Arătați că $AB^2 + AC^2 = DB^2 + DC^2$. b) Folosind relația de la a), aflați lungimea diagonalei $BD$.`,
        solution: lines(
          `a) ${general}`,
          `b) $DB^2 = AB^2 + AC^2 - DC^2 = ${a * a} + ${AC2} - ${c * c} = ${BD2}$, deci $BD = ${rootEq(BD2)}$ cm.`,
        ),
        verify: () => close(dist(A, C) ** 2, AC2) && close(dist(B, D) ** 2, BD2) && close(a * a + AC2, BD2 + c * c),
        fig,
      }
    : {
        text: `În trapezul dreptunghic $ABCD$, $AB \\parallel CD$, $\\angle A = \\angle D = 90^\\circ$, se cunosc $AB = ${a}$ cm, $DC = ${c}$ cm și $AD = ${h}$ cm. a) Calculați lungimile diagonalelor $AC$ și $BD$. b) Arătați că $AB^2 + AC^2 = DB^2 + DC^2$.`,
        solution: lines(
          'a) Din teorema lui Pitagora în $\\triangle ADC$, dreptunghic în $D$, și în $\\triangle DAB$, dreptunghic în $A$:',
          `$$AC^2 = AD^2 + DC^2 = ${h * h} + ${c * c} = ${AC2} \\Rightarrow AC = ${rootEq(AC2)}${cm},$$`,
          `$$DB^2 = AD^2 + AB^2 = ${h * h} + ${a * a} = ${BD2} \\Rightarrow BD = ${rootEq(BD2)}${cm}.$$`,
          `b) $AB^2 + AC^2 = ${a * a} + ${AC2} = ${a * a + AC2}$ și $DB^2 + DC^2 = ${BD2} + ${c * c} = ${BD2 + c * c}$, deci relația este adevărată.`,
          general,
        ),
        verify: () => close(dist(A, C) ** 2, AC2) && close(dist(B, D) ** 2, BD2) && close(a * a + AC2, BD2 + c * c),
        fig,
      }
}

/** the trapezoids of ex. 56 with whole sides: AB, CD, AD, the projections of AD and BC on AB, the height, AC */
const BISECTOR_TRAPEZOIDS = (() => {
  const out: [number, number, number, number, number, number, number][] = []
  const seen = new Set<string>()
  for (const [x, y, AD] of TRIPLES.filter((t) => t[2] <= 50)) for (const [p, h] of [[x, y], [y, x]]) for (let AB = AD + 1; AB <= 90; AB++) {
    const c = (2 * AB * (AD * AD - AB * p)) / (AB * AB - AD * AD)
    if (!Number.isInteger(c) || c < 2 || c > 0.8 * AB) continue
    const q = AB - p - c
    if (q < 1 || h > 2.2 * AB || 3 * h < AB) continue
    const key = `${AB},${c},${AD},${p}`
    if (!seen.has(key)) seen.add(key), out.push([AB, c, AD, p, q, h, (AD * (AB + c)) / AB])
  }
  return out
})()

/** p. 97, ex. 56: in the trapezoid, AO = AD (O = AC ∩ BD), so the bisector of ∡DAC is perpendicular to BD */
export function bisectorTrapezoid(rng: Rng): Made {
  let base: (typeof BISECTOR_TRAPEZOIDS)[number], k: number
  do {
    base = pick(rng, BISECTOR_TRAPEZOIDS)
    k = pick(rng, [0.5, 1, 1, 1.5, 2, 2, 2.5, 3, 4, 5])
  } while (base[0] * k > 120 || base[0] * k < 10)
  const [AB, c, AD, p, q, h, AC] = base.map((v) => v * k)
  const BC2 = q * q + h * h
  const viaBC = Number.isInteger(BC2) && rng() < 0.55
  const ask = pick(rng, ['', 'BD', 'area'] as const)
  const BD2 = (AB - p) ** 2 + h * h
  const A: Pt = [0, 0], B: Pt = [AB, 0], D: Pt = [p, h], C: Pt = [p + c, h], E: Pt = [p, 0], F: Pt = [p + c, 0]
  const O = meet(A, C, B, D)
  const fig = fit({ A, B, C, D, O }, { s: 'A-B-C-D-A A-C B-D' })
  const f = fmt
  const BCt = isSquare(BC2) ? f(Math.sqrt(BC2)) : root(BC2)
  const goal = ask === 'BD' ? ' Aflați apoi lungimea diagonalei $BD$.' : ask === 'area' ? ' Aflați apoi aria trapezului.' : ''
  return {
    text: viaBC
      ? `Bazele unui trapez sunt $AB = ${f(AB)}$ cm și $CD = ${f(c)}$ cm, lungimile laturilor neparalele sunt $AD = ${f(AD)}$ cm și $BC = ${BCt}$ cm, iar proiecția segmentului $BC$ pe dreapta $AB$ are lungimea de $${f(q)}$ cm. Să se arate că bisectoarea unghiului $DAC$ este perpendiculară pe diagonala $BD$.${goal}`
      : `În trapezul $ABCD$, $AB \\parallel CD$, se cunosc $AB = ${f(AB)}$ cm, $CD = ${f(c)}$ cm, $AD = ${f(AD)}$ cm, iar înălțimea trapezului este de $${f(h)}$ cm, cu piciorul înălțimii din $D$ pe baza $AB$. Să se arate că bisectoarea unghiului $DAC$ este perpendiculară pe diagonala $BD$.${goal}`,
    solution: lines(
      viaBC
        ? `Fie $CF \\perp AB$ și $DE \\perp AB$, $E, F \\in AB$. Proiecția lui $BC$ pe $AB$ este $BF = ${f(q)}$ cm. Din teorema lui Pitagora în $\\triangle BFC$: $CF^2 = BC^2 - BF^2 = ${f(BC2)} - ${f(q * q)} = ${f(h * h)}$, deci $CF = ${f(h)}$ cm. $DCFE$ este dreptunghi: $EF = DC = ${f(c)}$ cm, $DE = CF = ${f(h)}$ cm, iar $AE = AB - EF - FB = ${f(AB)} - ${f(c)} - ${f(q)} = ${f(p)}$ cm.`
        : `Fie $DE \\perp AB$ și $CF \\perp AB$, $E, F \\in AB$, $DE = CF = ${f(h)}$ cm. Din teorema lui Pitagora în $\\triangle AED$: $AE^2 = AD^2 - DE^2 = ${f(AD * AD)} - ${f(h * h)} = ${f(p * p)}$, deci $AE = ${f(p)}$ cm. $DCFE$ este dreptunghi, deci $EF = DC = ${f(c)}$ cm.`,
      `$AF = AE + EF = ${f(p + c)}$ cm. Din teorema lui Pitagora în $\\triangle AFC$: $$AC^2 = AF^2 + CF^2 = ${f((p + c) ** 2)} + ${f(h * h)} = ${f(AC * AC)} \\Rightarrow AC = ${f(AC)}${cm}.$$`,
      `Fie $\\{O\\} = AC \\cap BD$. Cum $AB \\parallel CD$, $\\triangle OAB \\sim \\triangle OCD$, deci $\\frac{OA}{OC} = \\frac{AB}{CD} = \\frac{${f(AB)}}{${f(c)}}$ și $$OA = \\frac{AB}{AB + CD} \\cdot AC = \\frac{${f(AB)}}{${f(AB + c)}} \\cdot ${f(AC)} = ${f(AD)}${cm} = AD.$$`,
      'Triunghiul $AOD$ este isoscel, cu $AO = AD$, deci bisectoarea unghiului $DAO$, adică a unghiului $DAC$, este și înălțime în acest triunghi: este perpendiculară pe $DO$, adică pe diagonala $BD$.',
      ask === 'BD' ? `$EB = AB - AE = ${f(AB - p)}$ cm; din teorema lui Pitagora în $\\triangle DEB$: $BD^2 = DE^2 + EB^2 = ${f(h * h)} + ${f((AB - p) ** 2)} = ${f(BD2)}$, deci $BD = ${isSquare(BD2) ? f(Math.sqrt(BD2)) : Number.isInteger(BD2) ? rootEq(BD2) : `\\sqrt{${f(BD2)}}`}$ cm.` : '',
      ask === 'area' ? `$$\\mathcal{A}_{ABCD} = \\frac{(AB + CD) \\cdot DE}{2} = \\frac{${f(AB + c)} \\cdot ${f(h)}}{2} = ${f(((AB + c) * h) / 2)}${cm2}.$$` : '',
    ),
    verify: () => {
      const u = (P: Pt, Q: Pt): Pt => [(Q[0] - P[0]) / dist(P, Q), (Q[1] - P[1]) / dist(P, Q)]
      const ud = u(A, D), uc = u(A, C), bis: Pt = [ud[0] + uc[0], ud[1] + uc[1]]
      const perp = bis[0] * (D[0] - B[0]) + bis[1] * (D[1] - B[1])
      return close(perp, 0) && close(dist(A, O), AD) && close(dist(A, D), AD) && close(dist(A, C), AC) && close(dist(B, D) ** 2, BD2)
        && close(dist(B, C) ** 2, BC2) && close(dist(E, F), c) && close(dist(F, B), q) && close(area(A, B, C, D), ((AB + c) * h) / 2)
    },
    fig,
  }
}

/** p. 97, ex. 58: CD/BD = AC²/AB² and AC²·BD² + AB²·CD² = AD²·BC², on a right triangle with numbers */
export function heightRelations(rng: Rng): Made {
  const [p, q, r] = pick(rng, PRIMITIVE.filter((t) => t[2] <= 61))
  const k = pick(rng, [1, 2, 3, 4, 5, r].filter((x) => x * r <= 120))
  const [AB, AC] = rng() < 0.5 ? [p * k, q * k] : [q * k, p * k]
  const BC = r * k
  const given = pick(rng, ['legs', 'hyp'] as const)
  const BD = (AB * AB) / BC, CD = (AC * AC) / BC, AD = (AB * AC) / BC
  const B: Pt = [0, 0], C: Pt = [BC, 0], D: Pt = [BD, 0], A: Pt = [BD, AD]
  const fig = fit({ A, B, C, D }, { s: 'A-B-C-A', d: 'A-D', ra: ['ADC'] })
  const n = (x: number, y = 1) => num(x, y)
  return {
    text: `Fie triunghiul dreptunghic $ABC$ cu $\\angle A = 90^\\circ$ și $AD \\perp BC$, $D \\in [BC]$, în care $AB = ${AB}$ cm și ${given === 'legs' ? `$AC = ${AC}$` : `$BC = ${BC}$`} cm. a) Calculați lungimile segmentelor $BD$, $CD$ și $AD$. b) Arătați că $\\frac{CD}{BD} = \\frac{AC^2}{AB^2}$. c) Arătați că $AC^2 \\cdot BD^2 + AB^2 \\cdot CD^2 = AD^2 \\cdot BC^2$.`,
    solution: lines(
      given === 'legs'
        ? `a) Din teorema lui Pitagora: $BC^2 = AB^2 + AC^2 = ${AB * AB} + ${AC * AC} = ${BC * BC}$, deci $BC = ${BC}$ cm.`
        : `a) Din teorema lui Pitagora: $AC^2 = BC^2 - AB^2 = ${BC * BC} - ${AB * AB} = ${AC * AC}$, deci $AC = ${AC}$ cm.`,
      `Din teorema catetei: $AB^2 = BD \\cdot BC$, deci $BD = \\frac{${AB * AB}}{${BC}} = ${n(AB * AB, BC)}$ cm, iar $CD = BC - BD = ${n(AC * AC, BC)}$ cm.`,
      `Din teorema înălțimii (sau din arie): $AD = \\frac{AB \\cdot AC}{BC} = \\frac{${AB} \\cdot ${AC}}{${BC}} = ${n(AB * AC, BC)}$ cm.`,
      `b) Pe numere: $\\frac{CD}{BD} = ${frac(AC * AC, AB * AB)}$ și $\\frac{AC^2}{AB^2} = \\frac{${AC * AC}}{${AB * AB}} = ${frac(AC * AC, AB * AB)}$. În general, din teorema catetei $AC^2 = CD \\cdot BC$ și $AB^2 = BD \\cdot BC$, deci $\\frac{AC^2}{AB^2} = \\frac{CD \\cdot BC}{BD \\cdot BC} = \\frac{CD}{BD}$.`,
      'c) Înlocuim $AC^2 = CD \\cdot BC$ și $AB^2 = BD \\cdot BC$:',
      '$$AC^2 \\cdot BD^2 + AB^2 \\cdot CD^2 = CD \\cdot BC \\cdot BD^2 + BD \\cdot BC \\cdot CD^2 = BC \\cdot BD \\cdot CD \\cdot (BD + CD) = BC^2 \\cdot BD \\cdot CD.$$',
      'Din teorema înălțimii, $AD^2 = BD \\cdot CD$, deci suma este egală cu $AD^2 \\cdot BC^2$.',
    ),
    verify: () => close(dist(A, B), AB) && close(dist(A, C), AC) && close(dot(A, B, C), 0) && close(CD / BD, (AC * AC) / (AB * AB))
      && close(AC * AC * BD * BD + AB * AB * CD * CD, AD * AD * BC * BC),
    fig,
  }
}

/** p. 96, ex. 53 d): the squares ABDE and BCGH on a line: CD ⊥ AH and AD ⊥ CH; the distances from C and A */
export function squaresOrthocentre(rng: Rng): Made {
  let a: number, b: number
  do [a, b] = [int(rng, 2, 18), int(rng, 2, 18)]; while (Math.abs(a - b) < 0.25 * Math.max(a, b) || Math.max(a, b) > 3 * Math.min(a, b))
  const viaAC = rng() < 0.4
  const A: Pt = [0, 0], B: Pt = [a, 0], C: Pt = [a + b, 0], D: Pt = [a, a], E: Pt = [0, a], G: Pt = [a + b, b], H: Pt = [a, b]
  const fig = fit({ A, B, C, D, E, G, H }, { s: 'A-C-G-H-B A-E-D-B A-H C-H', d: 'C-D A-D' })
  const n = a * a + b * b, [k, m] = rootParts(n)
  // d(C, AH) = AC·BH/AH = (a + b)b/(k√m); d(A, CH) = AC·BH/CH = (a + b)/√2
  const dC = surd((a + b) * b, k * m, m), dA = surd(a + b, 2, 2)
  return {
    text: `Pe o dreaptă se aleg punctele $A$, $B$, $C$, în această ordine, astfel încât ${viaAC ? `$AB = ${a}$ cm, $AC = ${a + b}$ cm` : `$AB = ${a}$ cm, $BC = ${b}$ cm`}, și se construiesc pătratele $ABDE$ și $BCGH$ de aceeași parte a dreptei $AC$. a) Arătați că $CD \\perp AH$ și $AD \\perp CH$. b) Calculați distanța de la punctul $C$ la dreapta $AH$ și distanța de la punctul $A$ la dreapta $CH$.`,
    solution: lines(
      viaAC ? `$BC = AC - AB = ${a + b} - ${a} = ${b}$ cm.` : '',
      `a) Punctele $D$ și $H$ sunt pe perpendiculara în $B$ pe $AC$. Triunghiurile dreptunghice $ABH$ și $DBC$ au $AB = DB = ${a}$ cm și $BH = BC = ${b}$ cm, deci sunt congruente (C.C.) și $\\angle BAH = \\angle BDC$.`,
      'Fie $\\{X\\} = CD \\cap AH$. În $\\triangle AXC$: $\\angle XAC + \\angle XCA = \\angle BDC + \\angle BCD = 90^\\circ$ (în $\\triangle DBC$, dreptunghic în $B$), deci $\\angle AXC = 90^\\circ$, adică $CD \\perp AH$.',
      'Diagonalele $AD$ și $CH$ ale pătratelor fac unghiuri de $45^\\circ$ cu $AC$: $\\angle DAB = \\angle HCB = 45^\\circ$. Fie $\\{Y\\} = AD \\cap CH$; în $\\triangle AYC$, $\\angle AYC = 180^\\circ - 45^\\circ - 45^\\circ = 90^\\circ$, deci $AD \\perp CH$.',
      `b) Din teorema lui Pitagora: $AH^2 = AB^2 + BH^2 = ${a * a} + ${b * b} = ${n}$, $AH = ${rootEq(n)}$ cm, iar $CH = ${surd(b, 1, 2)}$ cm (diagonala pătratului $BCGH$).`,
      `Scriem aria $\\triangle AHC$ în două moduri, cu înălțimile $HB$, $CX$ și $AY$: $\\mathcal{A}_{\\triangle AHC} = \\frac{AC \\cdot HB}{2} = \\frac{${a + b} \\cdot ${b}}{2} = ${num((a + b) * b, 2)}${cm2}$, deci`,
      `$$d(C, AH) = CX = \\frac{AC \\cdot HB}{AH} = \\frac{${(a + b) * b}}{${root(n)}} = ${dC}${cm}, \\quad d(A, CH) = AY = \\frac{AC \\cdot HB}{CH} = \\frac{${(a + b) * b}}{${surd(b, 1, 2)}} = ${dA}${cm}.$$`,
    ),
    verify: () => close(dot(B, A, H) + 0, 0) && close((D[0] - C[0]) * (H[0] - A[0]) + (D[1] - C[1]) * (H[1] - A[1]), 0)
      && close((D[0] - A[0]) * (H[0] - C[0]) + (D[1] - A[1]) * (H[1] - C[1]), 0)
      && close(lineDist(C, A, H), ((a + b) * b) / Math.sqrt(n)) && close(lineDist(A, C, H), (a + b) / Math.SQRT2)
      && close(((a + b) * b * Math.sqrt(m)) / (k * m), lineDist(C, A, H)) && dist(E, G) > 0,
    fig,
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-pythagoras-book', label: 'Teorema lui Pitagora și reciproca ei', topic: 'Geometrie',
    forms: {
      1: [thirdSide, thirtyLeg, equilateralHeight],
      2: [
        thirtyPerimeterArea, rightTrapezoidDiagonal, isoscelesTrapezoid, isoscelesHeights, converseHeight, squareTriangle,
        perpParallelogram, trapezoid45, converseRightTrapezoid, squareMidpointDiagonal, proportionalSidesArea, midpointThirty,
        rectangleRightAtM, converseParallelogram, trapezoidSixty, rhombusInTrapezoid, trapezoidHeights, rectangleEquilateralSide,
        rectangleInscribedEquilateral, squareInRightIsosceles, poolDiagonal, trapezoidField, rightTrapezoidRelation,
      ],
      3: [
        proportionalTrapezoid, perpendicularBisector, bulbOnLeg, circumTrapezoid, complementTrapezoid, shortestProjection,
        parallelogram45, rectangleRightIsosceles, squareInEquilateral, incentreOnHeight, houseInTriangle, equilateralOverlap,
        rightIsoscelesOverlap, squareQuadrilateral, squaresOnLine, equilateralDistances, powerSides,
        bisectorTrapezoid, heightRelations, squaresOrthocentre,
      ],
    },
  },
]
