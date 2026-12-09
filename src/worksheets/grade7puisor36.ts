// Grade VII geometry after the workbook "cu puișorul", photographed by the user on 5 December 2026
// (`clasa7\Culegerea cu puisorul\Geometrie\8 Relatii metrice in triunghiul dreptunghic (p. 92-106)\8.6 Calculul
// elementelor in poligoane regulate (p. 104-105)`, answers p. 132): lesson 8.6, the side, the apothem, the perimeter
// and the area of the equilateral triangle, the square and the regular hexagon, from the radius and back.
// One new kind, `vii-polygon-elements`. The older kinds are not repeated: `vii-circle` (grade7.ts) has the side and
// the apothem from a whole radius and the disc minus the polygon, `vii-regular-polygons` (grade7puisor27.ts, 6.3) the
// angles, the square and the hexagon from the radius, the equilateral triangle from its side. These forms go back
// (to the radius from the side, the apothem, the area, the perimeter) or chain two polygons and two circles.
// Levels by the book's stars: ex. 1–4 (*) at level 1, ex. 5–14 (**) at level 2; p. 105 (ex. 15–27) has no star mark
// and holds the longest problems: level 3.
// Level 1: ex. 1 b, 2 c, 3 a (radius from the side or the apothem), ex. 1 c, 2 a, 4 (radius from the area), ex. 3 b
// as the three polygons in the circle of a given diameter, and the same from the perimeter (added: the book's
// formulas read backwards from the perimeter). Ex. 1 a, 2 b (the area from the radius) are `vii-circle`'s.
// Level 2: ex. 5 and 11 (two polygons in the same circle), ex. 13 (the rectangle in the circle), ex. 6–7 (the
// circle inscribed in a polygon given by its area), ex. 9–10 (a polygon in the circle inscribed in another), ex. 8 and
// 14 (the circle inscribed in a rhombus, a polygon in it), ex. 12 (the circle of the triangle AOB in the hexagon).
// Level 3: ex. 15, 16, 25 (circumscribed and inscribed polygon, the ratio of the areas, with a numeric radius: the
// book's "arătați că raportul este constant" becomes a computation, the solution notes the ratio does not depend on
// R), ex. 17 (a polygon whose area is another's, times √3), ex. 18 (the disc inscribed, the circle circumscribed),
// ex. 19 and 21 (differences and sums of sides or radii in the equilateral triangle), ex. 20 (the triangle of sides
// ℓ₃, ℓ₄, ℓ₆), ex. 22 (the two hexagons), ex. 23 (ABC, ACF, EFCD in the hexagon), ex. 24 (the quadrilateral on a
// diameter), ex. 26 (the hexagon circumscribed, the triangle of midpoints).
// Left out: ex. 27 (three arcs inside the triangle "tangent to the heights": the configuration is not clear from the
// statement and needs circle segments); ex. 26 a) keeps only MBCN (PEDN, AMPF are the same proof). The evaluation
// test on p. 106 is skipped. Letters are added where the book has none (the polygon ABC…, the centre O), so that the
// solutions can use the figure.
// Book errors: ex. 5 asks in metres (radius 6 m), the answer gives 36 cm² (it is 36 m²). All the other answers check.
// Figures: the polygon in its circle, O, the apothem OM where the statement names a polygon; none where two
// polygons share a circle without names (ex. 5, 11, 15–17, 19, 20: the drawing is the student's task or there are two
// separate figures) and for the three polygons of ex. 3 b.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { int, pick, reduce, rootParts, rightTriangle, surd, type Rng } from './tex'
import { close, lines } from './grade7puisor5'
import { foot, mid, plane, type Fig, type Pt } from '../models/figure'

type Pts = Record<string, Pt>
type N = 3 | 4 | 6

// ───────────────────────── exact numbers (p/q)·√r ─────────────────────────

/** (p/q)·√r, r without square factors, the fraction in lowest terms */
type E = readonly [number, number, number]
const mk = (p: number, q = 1, r = 1): E => {
  const [k, m] = rootParts(r)
  const [n, d] = reduce(p * k, q)
  return [n, d, m]
}
const mul = (...xs: E[]): E => xs.reduce<E>((a, b) => mk(a[0] * b[0], a[1] * b[1], a[2] * b[2]), mk(1))
const div = (a: E, b: E): E => mul(a, [b[1], b[0] * b[2], b[2]])
const sq = (a: E) => mul(a, a)
/** the square root of a rational number */
const sqrtQ = (a: E): E => {
  if (a[2] !== 1) throw new Error('the square root of an irrational number')
  return mk(1, a[1], a[0] * a[1])
}
const tx = (a: E) => surd(a[0], a[1], a[2])
const num = (a: E) => (a[0] / a[1]) * Math.sqrt(a[2])
/** c·π: \pi, 12\pi, 4\sqrt{3}\pi, \frac{64\pi}{3} */
const piT = (a: E) => {
  const top = `${a[0] === 1 ? '' : a[0]}${a[2] === 1 ? '' : `\\sqrt{${a[2]}}`}\\pi`
  return a[1] === 1 ? top : `\\frac{${top}}{${a[1]}}`
}
/** x divided by a radical: \frac{9}{\sqrt{3}}, or 7/2 : √3 when x is a fraction */
const over = (x: E, r: string) => (x[1] === 1 ? `\\frac{${tx(x)}}{${r}}` : `${tx(x)} : ${r}`)

// ───────────────────────── the three polygons ─────────────────────────

const POLY: Record<N, {
  a: string; the: string; of: string; L: string
  /** ℓ = R·sideK, a = R·apoK, A = R²·areaK, A = ℓ²·lA; the circumscribed polygon of a circle of radius r: ℓ = r·circK */
  sideK: E; apoK: E; areaK: E; lA: E; circK: E
}> = {
  3: { a: 'un triunghi echilateral', the: 'triunghiul echilateral', of: 'triunghiului echilateral', L: 'ABC', sideK: mk(1, 1, 3), apoK: mk(1, 2), areaK: mk(3, 4, 3), lA: mk(1, 4, 3), circK: mk(2, 1, 3) },
  4: { a: 'un pătrat', the: 'pătratul', of: 'pătratului', L: 'ABCD', sideK: mk(1, 1, 2), apoK: mk(1, 2, 2), areaK: mk(2), lA: mk(1), circK: mk(2) },
  6: { a: 'un hexagon regulat', the: 'hexagonul regulat', of: 'hexagonului regulat', L: 'ABCDEF', sideK: mk(1), apoK: mk(1, 2, 3), areaK: mk(3, 2, 3), lA: mk(3, 2, 3), circK: mk(2, 3, 3) },
}
const NS: N[] = [3, 4, 6]
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
const sideOf = (n: N, R: E) => mul(R, POLY[n].sideK)
const apoOf = (n: N, R: E) => mul(R, POLY[n].apoK)
const areaOf = (n: N, R: E) => mul(sq(R), POLY[n].areaK)
const rOfSide = (n: N, l: E) => div(l, POLY[n].sideK)

// the steps, as the book's formulas (LaTeX, without $)
const sideR = (n: N, R: E, s = 'R') =>
  `\\ell_${n} = ${n === 3 ? `${s}\\sqrt{3}` : n === 4 ? `${s}\\sqrt{2}` : s} = ${tx(sideOf(n, R))}`
const apoR = (n: N, R: E, s = 'R') =>
  `a_${n} = ${n === 3 ? `\\frac{${s}}{2}` : n === 4 ? `\\frac{${s}\\sqrt{2}}{2}` : `\\frac{${s}\\sqrt{3}}{2}`} = ${tx(apoOf(n, R))}`
const areaR = (n: N, R: E, s = 'R') =>
  `\\mathcal{A}_${n} = ${n === 3 ? `\\frac{3${s}^2\\sqrt{3}}{4}` : n === 4 ? `2${s}^2` : `\\frac{3${s}^2\\sqrt{3}}{2}`} = ${tx(areaOf(n, R))}`
/** the radius from the side */
const RofSide = (n: N, l: E, s = 'R') => n === 6
  ? `${s} = \\ell_6 = ${tx(l)}`
  : `\\ell_${n} = ${s}\\sqrt{${n === 3 ? 3 : 2}} \\Rightarrow ${s} = ${over(l, `\\sqrt{${n === 3 ? 3 : 2}}`)} = ${tx(rOfSide(n, l))}`
/** the radius from the apothem */
const RofApo = (n: N, a: E, s = 'R') => {
  const R = div(a, POLY[n].apoK)
  if (n === 3) return `a_3 = \\frac{${s}}{2} \\Rightarrow ${s} = 2a_3 = ${tx(R)}`
  if (n === 4) return `a_4 = \\frac{\\ell_4}{2} \\Rightarrow \\ell_4 = 2a_4 = ${tx(mul(mk(2), a))}$ cm, $${RofSide(4, mul(mk(2), a), s)}`
  return `a_6 = \\frac{${s}\\sqrt{3}}{2} \\Rightarrow ${s} = \\frac{2a_6}{\\sqrt{3}} = ${over(mul(mk(2), a), '\\sqrt{3}')} = ${tx(R)}`
}
/** the side from the area */
const sideOfArea = (n: N, A: E) => {
  const l2 = div(A, POLY[n].lA), l = sqrtQ(l2)
  if (n === 4) return `\\mathcal{A}_4 = \\ell_4^2 = ${tx(A)} \\Rightarrow \\ell_4 = ${tx(l)}`
  const f = n === 3 ? '\\frac{\\ell_3^2\\sqrt{3}}{4}' : '6 \\cdot \\frac{\\ell_6^2\\sqrt{3}}{4} = \\frac{3\\ell_6^2\\sqrt{3}}{2}'
  return `\\mathcal{A}_${n} = ${f} = ${tx(A)} \\Rightarrow \\ell_${n}^2 = ${tx(l2)} \\Rightarrow \\ell_${n} = ${tx(l)}`
}
/** the apothem from the side */
const apoSide = (n: N, l: E) =>
  `a_${n} = ${n === 3 ? '\\frac{\\ell_3\\sqrt{3}}{6}' : n === 4 ? '\\frac{\\ell_4}{2}' : '\\frac{\\ell_6\\sqrt{3}}{2}'} = ${tx(apoOf(n, rOfSide(n, l)))}`
/** the area from the side, symbol ℓ */
const areaSide = (n: N, l: E, sym = '\\ell') =>
  `${n === 3 ? `\\frac{${sym}^2\\sqrt{3}}{4}` : n === 4 ? `${sym}^2` : `\\frac{3${sym}^2\\sqrt{3}}{2}`} = ${tx(mul(sq(l), POLY[n].lA))}`

// ───────────────────────── geometry, for the checks and the figures ─────────────────────────

const rad = (d: number) => (d * Math.PI) / 180
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
const shoelace = (q: Pt[]) => Math.abs(q.reduce((s, x, i) => s + x[0] * q[(i + 1) % q.length][1] - q[(i + 1) % q.length][0] * x[1], 0)) / 2
/** the regular polygon with n sides inscribed in the circle of centre O (the origin) and radius R; AB at the bottom,
 * the triangle with A on top */
function ngon(n: number, R = 1, names = 'ABCDEF', start = n === 3 ? 90 : 270 - 180 / n): Pts {
  const p: Pts = { O: [0, 0] }
  for (let i = 0; i < n; i++) p[names[i]] = [R * Math.cos(rad(start + (i * 360) / n)), R * Math.sin(rad(start + (i * 360) / n))]
  return p
}
/** side, apothem, area and perimeter, measured on the drawing */
const measure = (p: Pts, n: number, names = 'ABCDEF') => {
  const side = dist(p[names[0]], p[names[1]])
  return { side, apo: dist(p.O, mid(p[names[0]], p[names[1]])), area: shoelace(names.slice(0, n).split('').map((c) => p[c])), per: n * side }
}
/** the regular polygon whose apothem is r (circumscribed to the circle of radius r) */
const outer = (n: number, r: number) => ngon(n, r / Math.cos(Math.PI / n))
const chain = (names: string) => `${names.split('').join('-')}-${names[0]}`
/** the polygon in its circle, O and the apothem OM (M the midpoint of AB) */
function polyFig(n: N, more: Omit<Fig, 'w' | 'h' | 'p'> = {}, apothem = true): Fig {
  const p = ngon(n)
  if (apothem) p.M = mid(p.A, p.B)
  return plane(p, 150, {
    s: `${chain(POLY[n].L)}${apothem ? ' O-A O-M' : ''} ${more.s ?? ''}`.trim(),
    ra: apothem ? ['OMB'] : undefined, dot: 'O',
    ...more,
    c: [{ at: 'O', r: 1 }, ...(more.c ?? [])],
  })
}

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 104, ex. 1 b, 2 c, 3 a: the radius of the circumscribed circle from the side or the apothem */
export function radiusFromSide(rng: Rng): Made {
  const n = pick(rng, NS), g = POLY[n], byApo = rng() < 0.5
  const given = byApo && n === 6 && rng() < 0.5 ? mk(int(rng, 1, 15), 1, 3) : mk(int(rng, 2, 30))
  const R = byApo ? div(given, g.apoK) : rOfSide(n, given)
  const other = byApo ? sideOf(n, R) : apoOf(n, R)
  return {
    text: `${cap(g.the)} $${g.L}$ are ${byApo ? 'apotema' : 'latura'} de $${tx(given)}$ cm. Aflați raza cercului circumscris ${g.of} și ${byApo ? 'latura' : 'apotema'} lui.`,
    solution: lines(
      `Fie $O$ centrul cercului circumscris și $M$ mijlocul laturii $AB$: raza este $R = OA$, iar apotema este $a_${n} = OM$, distanța de la centru la latură.`,
      byApo ? `$${RofApo(n, given)}$ cm.` : `$${RofSide(n, given)}$ cm.`,
      byApo ? (n === 4 ? '' : `$${sideR(n, R)}$ cm.`) : `$${apoR(n, R)}$ cm.`,
    ),
    verify: () => {
      const m = measure(ngon(n, num(R)), n)
      return close(byApo ? m.apo : m.side, num(given)) && close(byApo ? m.side : m.apo, num(other))
    },
    fig: polyFig(n),
  }
}

/** p. 104, ex. 1 c, 2 a, 4: the side and the radius from the area */
export function radiusFromArea(rng: Rng): Made {
  const n = pick(rng, NS), g = POLY[n]
  const A = n === 4 ? mk(int(rng, 3, 150)) : mul(sq(mk(int(rng, 2, 20))), g.lA)
  const l = sqrtQ(div(A, g.lA)), R = rOfSide(n, l)
  return {
    text: `${cap(g.the)} $${g.L}$, înscris în cercul de centru $O$, are aria de $${tx(A)}$ cm². Aflați latura ${g.of} și raza cercului.`,
    solution: lines(
      `$${sideOfArea(n, A)}$ cm.`,
      `Raza cercului circumscris este $R = OA$: $${RofSide(n, l)}$ cm.`,
    ),
    verify: () => {
      const m = measure(ngon(n, num(R)), n)
      return close(m.area, num(A)) && close(m.side, num(l))
    },
    fig: polyFig(n, {}, false),
  }
}

/** p. 104, ex. 3 b for all three: the perimeters or the apothems of the polygons inscribed in a circle of given diameter */
export function threePolygons(rng: Rng): Made {
  const D = int(rng, 3, 60), R = mk(D, 2), apo = rng() < 0.5
  return {
    text: `În cercul de diametru $${D}$ cm se înscriu un triunghi echilateral, un pătrat și un hexagon regulat. Calculați ${apo ? 'apotemele' : 'perimetrele'} celor trei poligoane.`,
    solution: lines(
      `Raza cercului este $R = ${D} : 2 = ${tx(R)}$ cm.`,
      ...NS.map((n) => (apo
        ? `${cap(POLY[n].a.replace(/^un /, ''))}: $${apoR(n, R)}$ cm.`
        : `${cap(POLY[n].a.replace(/^un /, ''))}: $${sideR(n, R)}$ cm, $\\mathcal{P}_${n} = ${n}\\ell_${n} = ${tx(mul(mk(n), sideOf(n, R)))}$ cm.`)),
    ),
    verify: () => NS.every((n) => {
      const m = measure(ngon(n, D / 2), n)
      return apo ? close(m.apo, num(apoOf(n, R))) : close(m.per, num(mul(mk(n), sideOf(n, R))))
    }),
    noFig: true,
  }
}

/** added (the book's formulas from the perimeter): the radius and the apothem or the area */
export function fromPerimeter(rng: Rng): Made {
  const n = pick(rng, NS), g = POLY[n], s = int(rng, 2, 30), P = n * s, askApo = rng() < 0.5
  const R = rOfSide(n, mk(s))
  return {
    text: `${cap(g.the)} $${g.L}$, înscris în cercul de centru $O$, are perimetrul de $${P}$ cm. Aflați raza cercului și ${askApo ? 'apotema' : 'aria'} ${g.of}.`,
    solution: lines(
      `$\\ell_${n} = \\mathcal{P} : ${n} = ${P} : ${n} = ${s}$ cm.`,
      `$${RofSide(n, mk(s))}$ cm.`,
      askApo ? `Apotema este $OM$, cu $M$ mijlocul lui $AB$: $${apoR(n, R)}$ cm.` : `$${areaR(n, R)}$ cm².`,
    ),
    verify: () => {
      const m = measure(ngon(n, num(R)), n)
      return close(m.per, P) && close(askApo ? m.apo : m.area, num(askApo ? apoOf(n, R) : areaOf(n, R)))
    },
    fig: askApo ? polyFig(n) : polyFig(n, {}, false),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 104, ex. 11 and 5: two polygons in the same circle; the square on the side of an inscribed polygon */
export function sameCircle(rng: Rng): Made {
  if (rng() < 0.3) {
    // ex. 5
    const n = pick(rng, [3, 6] as N[]), R = mk(int(rng, 2, 30)), u = pick(rng, ['cm', 'm', 'dm'])
    const l = sideOf(n, R)
    return {
      text: `Aflați aria pătratului cu latura egală cu latura ${POLY[n].of} înscris în cercul de rază $${tx(R)}$ ${u}.`,
      solution: lines(
        `Latura ${POLY[n].of} înscris: $${sideR(n, R)}$ ${u}.`,
        `Aria pătratului cu latura $${tx(l)}$ ${u}: $\\mathcal{A} = (${tx(l)})^2 = ${tx(sq(l))}$ ${u}².`,
      ),
      verify: () => close(measure(ngon(n, num(R)), n).side ** 2, num(sq(l))),
      noFig: true,
    }
  }
  const [n1, n2] = pick(rng, [[3, 6], [6, 3], [3, 4], [4, 3], [4, 6], [6, 4]] as [N, N][])
  const l1 = mk(int(rng, 2, 30)), byArea = rng() < 0.6
  const A1 = mul(sq(l1), POLY[n1].lA), R = rOfSide(n1, l1), A2 = areaOf(n2, R)
  return {
    text: `${cap(POLY[n1].a)} și ${POLY[n2].a} sunt înscrise în același cerc. Aflați aria ${POLY[n2].of}, dacă ${byArea ? `aria ${POLY[n1].of} este de $${tx(A1)}$ cm²` : `latura ${POLY[n1].of} este de $${tx(l1)}$ cm`}.`,
    solution: lines(
      byArea ? `$${sideOfArea(n1, A1)}$ cm.` : '',
      `Raza cercului: $${RofSide(n1, l1)}$ cm.`,
      `$${areaR(n2, R)}$ cm².`,
    ),
    verify: () => {
      const m1 = measure(ngon(n1, num(R)), n1), m2 = measure(ngon(n2, num(R)), n2)
      return close(m1.side, num(l1)) && close(m1.area, num(A1)) && close(m2.area, num(A2))
    },
    noFig: true,
  }
}

/** p. 104, ex. 13: a rectangle inscribed in a circle, a regular polygon in the same circle */
export function rectangleCircle(rng: Rng): Made {
  const [a0, b0, c0] = rightTriangle(rng, 50), t = c0 % 2 ? 2 : 1, [a, b, c] = [a0 * t, b0 * t, c0 * t]
  const n = pick(rng, NS), R = mk(c, 2)
  const p: Pts = { O: [0, 0], A: [-a / 2, -b / 2], B: [a / 2, -b / 2], C: [a / 2, b / 2], D: [-a / 2, b / 2] }
  return {
    text: `Dreptunghiul $ABCD$, cu $AB = ${a}$ cm și $BC = ${b}$ cm, este înscris în cercul de centru $O$. Aflați aria ${POLY[n].of} înscris în același cerc.`,
    solution: lines(
      'Unghiul $ABC$ este drept și înscris în cerc, deci cuprinde un semicerc: diagonala $AC$ este diametru.',
      `Cu teorema lui Pitagora în triunghiul $ABC$: $AC^2 = AB^2 + BC^2 = ${a * a} + ${b * b} = ${c * c}$, deci $AC = ${c}$ cm și $R = \\frac{AC}{2} = ${tx(R)}$ cm.`,
      `$${areaR(n, R)}$ cm².`,
    ),
    verify: () => close(dist(p.A, p.C), c) && close(dist(p.O, p.B), c / 2) && close(measure(ngon(n, c / 2), n).area, num(areaOf(n, R))),
    fig: plane(p, 150, { s: 'A-B-C-D-A A-C', c: [{ at: 'O', r: c / 2 }], dot: 'O' }),
  }
}

/** p. 104, ex. 6 and 7: the length of the circle (the area of the disc) inscribed in a polygon given by its area */
export function inscribedCircle(rng: Rng): Made {
  const n = pick(rng, NS), g = POLY[n], len = rng() < 0.5
  const A = n === 4 ? mk(int(rng, 2, 20) ** 2 * pick(rng, [1, 1, 2, 3])) : mul(sq(mk(int(rng, 2, 20))), g.lA)
  const l = sqrtQ(div(A, g.lA)), R = rOfSide(n, l), r = apoOf(n, R)
  const ans = len ? mul(mk(2), r) : sq(r)
  const p = ngon(n)
  p.M = mid(p.A, p.B)
  const a1 = dist(p.O, p.M)
  return {
    text: `Aflați ${len ? 'lungimea cercului înscris' : 'aria discului înscris'} în ${g.the} $${g.L}$ care are aria de $${tx(A)}$ cm².`,
    solution: lines(
      `Centrul cercului înscris în poligonul regulat este centrul $O$ al cercului circumscris, iar raza lui este apotema $OM$ ($M$ mijlocul lui $AB$ este punctul de tangență): $r = a_${n}$.`,
      `$${sideOfArea(n, A)}$ cm.`,
      `$${apoSide(n, l)}$ cm.`,
      len ? `$L = 2\\pi r = 2\\pi \\cdot ${tx(r)} = ${piT(ans)}$ cm.` : `$\\mathcal{A} = \\pi r^2 = \\pi \\cdot (${tx(r)})^2 = ${piT(ans)}$ cm².`,
    ),
    verify: () => {
      const m = measure(ngon(n, num(R)), n)
      return close(m.area, num(A)) && close(len ? 2 * Math.PI * m.apo : Math.PI * m.apo ** 2, num(ans) * Math.PI)
    },
    fig: plane(p, 150, { s: `${chain(g.L)} O-M`, c: [{ at: 'O', r: a1 }], dot: 'O M', ra: ['OMB'] }),
  }
}

/** p. 104, ex. 9 and 10: a polygon inscribed in the circle inscribed in another polygon */
export function circleInPolygon(rng: Rng): Made {
  const n1 = pick(rng, NS), n2 = pick(rng, NS.filter((x) => x !== n1)), g1 = POLY[n1], g2 = POLY[n2]
  const k = int(rng, 2, 24), byArea = rng() < 0.5
  const l1 = n1 === 3 && !byArea && rng() < 0.5 ? mk(k, 1, 3) : mk(k)
  const A1 = mul(sq(l1), g1.lA), R1 = rOfSide(n1, l1), r = apoOf(n1, R1), A2 = areaOf(n2, r)
  const L2 = 'MNPQRS'.slice(0, n2)
  const p = ngon(n1, 1)
  const ap = Math.cos(Math.PI / n1)
  Object.assign(p, ngon(n2, ap, 'MNPQRS', 90 + 25))
  return {
    text: `Aflați aria ${g2.of} $${L2}$ înscris în cercul înscris în ${g1.the} $${g1.L}$ ${byArea ? `de arie $${tx(A1)}$ cm²` : `de latură $${tx(l1)}$ cm`}.`,
    solution: lines(
      byArea ? `$${sideOfArea(n1, A1)}$ cm.` : '',
      `Raza cercului înscris în ${g1.the} $${g1.L}$ este apotema lui: $r = ${apoSide(n1, l1)}$ cm.`,
      `${cap(g2.the)} $${L2}$ este înscris în cercul de rază $r$: $${areaR(n2, r, 'r')}$ cm².`,
    ),
    verify: () => {
      const m1 = measure(ngon(n1, num(R1)), n1)
      const m2 = measure(ngon(n2, m1.apo, 'MNPQRS'), n2, 'MNPQRS')
      return close(m1.side, num(l1)) && close(m1.area, num(A1)) && close(m2.area, num(A2))
    },
    fig: plane(p, 160, { s: `${chain(g1.L)} ${chain(L2)}`, c: [{ at: 'O', r: ap }], dot: 'O' }),
  }
}

/** p. 104, ex. 8 and 14: the circle inscribed in a rhombus, a regular polygon inscribed in that circle */
export function rhombusCircle(rng: Rng): Made {
  // not too flat a rhombus (the half-diagonals at most 1 : 2.5 apart), at most 20 tries
  let [a, b, c] = rightTriangle(rng, 30)
  for (let i = 0; i < 20 && Math.min(a, b) / Math.max(a, b) < 0.4; i++) [a, b, c] = rightTriangle(rng, 30)
  const n = pick(rng, NS), byAreaGiven = rng() < 0.5
  const r = mk(a * b, c), An = areaOf(n, r)
  const p: Pts = { O: [0, 0], A: [-a, 0], B: [0, -b], C: [a, 0], D: [0, b] }
  p.E = foot(p.O, p.A, p.B)
  const text = byAreaGiven
    ? `Rombul $ABCD$ are aria de $${2 * a * b}$ cm² și diagonala $AC = ${2 * a}$ cm. Aflați: a) $BD$ și $AB$; b) raza cercului înscris în romb; c) aria ${POLY[n].of} înscris în cercul de la punctul b).`
    : `Un cerc este înscris în rombul $ABCD$ cu latura $AB = ${c}$ cm și diagonala $AC = ${2 * a}$ cm. Aflați aria ${POLY[n].of} înscris în cerc.`
  return {
    text,
    solution: lines(
      'Fie $O$ intersecția diagonalelor: diagonalele rombului sunt perpendiculare și se înjumătățesc.',
      byAreaGiven
        ? `a) $\\mathcal{A}_{ABCD} = \\frac{AC \\cdot BD}{2} \\Rightarrow BD = \\frac{2 \\cdot ${2 * a * b}}{${2 * a}} = ${2 * b}$ cm. $OA = ${a}$ cm, $OB = ${b}$ cm și, cu teorema lui Pitagora în triunghiul $AOB$: $AB^2 = ${a * a} + ${b * b} = ${c * c}$, $AB = ${c}$ cm.`
        : `$OA = ${a}$ cm și, cu teorema lui Pitagora în triunghiul $AOB$: $OB^2 = AB^2 - OA^2 = ${c * c} - ${a * a} = ${b * b}$, $OB = ${b}$ cm.`,
      `${byAreaGiven ? 'b) ' : ''}Diagonalele rombului sunt bisectoarele unghiurilor lui, deci $O$ este centrul cercului înscris, iar raza este distanța de la $O$ la $AB$: înălțimea $OE$ a triunghiului dreptunghic $AOB$, $E \\in AB$. $r = OE = \\frac{OA \\cdot OB}{AB} = \\frac{${a} \\cdot ${b}}{${c}} = ${tx(r)}$ cm.`,
      `${byAreaGiven ? 'c) ' : ''}${cap(POLY[n].the)} este înscris în cercul de rază $r$: $${areaR(n, r, 'r')}$ cm².`,
    ),
    verify: () => close(dist(p.A, p.B), c) && close(shoelace([p.A, p.B, p.C, p.D]), 2 * a * b) && close(dist(p.O, p.E), num(r))
      && close(measure(ngon(n, dist(p.O, p.E)), n).area, num(An)),
    fig: plane(p, 160, { s: 'A-B-C-D-A A-C B-D O-E', c: [{ at: 'O', r: num(r) }], dot: 'O', ra: ['OEB'] }),
  }
}

/** p. 104, ex. 12: the circle circumscribed to (inscribed in) the triangle AOB of a regular hexagon */
export function hexagonAOB(rng: Rng): Made {
  const R = mk(int(rng, 2, 30)), ask = pick(rng, ['disc', 'len', 'in'] as const), byPer = rng() < 0.4
  const A = areaOf(6, R)
  const Rt = rOfSide(3, R), rt = mul(Rt, mk(1, 2))
  const ans = ask === 'disc' ? sq(Rt) : ask === 'len' ? mul(mk(2), Rt) : sq(rt)
  const what = ask === 'disc' ? 'aria discului mărginit de cercul circumscris' : ask === 'len' ? 'lungimea cercului circumscris' : 'aria discului mărginit de cercul înscris în'
  const p = ngon(6)
  const G: Pt = [(p.A[0] + p.B[0]) / 3, (p.A[1] + p.B[1]) / 3]
  const rr = ask === 'in' ? dist(G, mid(p.A, p.B)) : dist(G, p.A)
  return {
    text: `${byPer ? `Perimetrul hexagonului regulat $ABCDEF$ este de $${tx(mul(mk(6), R))}$ cm` : `Aria hexagonului regulat $ABCDEF$ este de $${tx(A)}$ cm²`}. Aflați ${what} triunghiul${ask === 'in' ? '' : 'ui'} $AOB$, $O$ fiind intersecția diagonalelor mari ale hexagonului.`,
    solution: lines(
      byPer ? `$\\ell_6 = ${tx(mul(mk(6), R))} : 6 = ${tx(R)}$ cm.` : `$${sideOfArea(6, A)}$ cm.`,
      `Diagonalele mari ale hexagonului regulat sunt diametre ale cercului circumscris, deci $OA = OB = R = \\ell_6 = ${tx(R)}$ cm, iar $\\angle AOB = 360^\\circ : 6 = 60^\\circ$: triunghiul $AOB$ este echilateral, cu latura de $${tx(R)}$ cm.`,
      ask === 'in'
        ? `Raza cercului înscris în triunghiul echilateral este apotema lui: $r = a_3 = \\frac{\\ell_3\\sqrt{3}}{6} = ${tx(rt)}$ cm, deci $\\mathcal{A} = \\pi r^2 = ${piT(ans)}$ cm².`
        : `Raza cercului circumscris triunghiului $AOB$: $${RofSide(3, R, "R'")}$ cm, deci ${ask === 'disc' ? `$\\mathcal{A} = \\pi R'^2 = ${piT(ans)}$ cm².` : `$L = 2\\pi R' = ${piT(ans)}$ cm.`}`,
    ),
    verify: () => {
      const m = measure(ngon(6, num(R)), 6), k = num(R)
      const want = ask === 'len' ? 2 * Math.PI * rr * k : Math.PI * (rr * k) ** 2
      return close(m.area, num(A)) && close(m.per, 6 * num(R)) && close(want, num(ans) * Math.PI) && close(dist(G, p.O), dist(G, p.B))
    },
    fig: plane({ ...p, G }, 150, { s: 'A-B-C-D-E-F-A A-D B-E C-F', c: [{ at: 'O', r: 1 }, { at: G, r: rr }], dot: 'O', l: { G: '' } }),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 105, ex. 15, 16, 25: a polygon circumscribed and one inscribed in the same circle, the ratio of their areas */
export function areaRatio(rng: Rng): Made {
  const n1 = pick(rng, NS), n2 = pick(rng, NS), g1 = POLY[n1], g2 = POLY[n2]
  const k = int(rng, 2, 30), R = mk(k), byDisc = rng() < 0.4
  const lc = mul(R, g1.circK), Ac = mul(sq(lc), g1.lA), Ai = areaOf(n2, R)
  const ratio = byDisc ? div(Ai, Ac) : div(Ac, Ai)
  const text = byDisc
    ? `Un disc are aria de $${k * k}\\pi$ cm². Aflați raportul dintre aria ${g2.of} înscris în cerc și aria ${g1.of} circumscris cercului.`
    : `Unui cerc de rază $${k}$ cm i se circumscrie ${g1.a} și i se înscrie ${g2.a}. Calculați ariile celor două poligoane și raportul dintre aria ${g1.of} circumscris și aria ${g2.of} înscris.`
  const sideStep = n1 === 3
    ? `\\frac{\\ell\\sqrt{3}}{6} = R \\Rightarrow \\ell = \\frac{6R}{\\sqrt{3}} = 2R\\sqrt{3} = ${tx(lc)}`
    : n1 === 4 ? `\\frac{\\ell}{2} = R \\Rightarrow \\ell = 2R = ${tx(lc)}` : `\\frac{\\ell\\sqrt{3}}{2} = R \\Rightarrow \\ell = \\frac{2R}{\\sqrt{3}} = ${tx(lc)}`
  return {
    text,
    solution: lines(
      byDisc ? `$\\pi R^2 = ${k * k}\\pi \\Rightarrow R = ${k}$ cm.` : '',
      `Cercul este înscris în ${g1.the} circumscris, deci raza lui este apotema acestuia. Notăm cu $\\ell$ latura ${g1.of} circumscris: $${sideStep}$ cm, iar aria lui este $\\mathcal{A}_1 = ${areaSide(n1, lc)}$ cm².`,
      `${cap(g2.the)} înscris: $\\mathcal{A}_2 = ${areaR(n2, R).replace(/^\\mathcal\{A\}_\d = /, '')}$ cm².`,
      byDisc
        ? `$\\frac{\\mathcal{A}_2}{\\mathcal{A}_1} = \\frac{${tx(Ai)}}{${tx(Ac)}} = ${tx(ratio)}$. Raportul nu depinde de raza cercului: aceleași calcule cu $R$ în loc de ${k} dau același rezultat.`
        : `$\\frac{\\mathcal{A}_1}{\\mathcal{A}_2} = \\frac{${tx(Ac)}}{${tx(Ai)}} = ${tx(ratio)}$. Raportul nu depinde de raza cercului: aceleași calcule cu $R$ în loc de ${k} dau același rezultat.`,
    ),
    verify: () => {
      const mc = measure(outer(n1, k), n1), mi = measure(ngon(n2, k), n2)
      return close(mc.apo, k) && close(mc.area, num(Ac)) && close(mi.area, num(Ai))
        && close(byDisc ? mi.area / mc.area : mc.area / mi.area, num(ratio))
    },
    noFig: true,
  }
}

/** p. 105, ex. 17: the side of a polygon whose area is that of a polygon inscribed in a circle (times √3) */
export function equalAreaSide(rng: Rng): Made {
  const [nIn, nT, f] = pick(rng, [[4, 3, 3], [4, 6, 3], [3, 4, 3], [6, 3, 1], [6, 4, 3], [3, 6, 1]] as [N, N, number][])
  const R = mk(int(rng, 2, 30)), Ain = areaOf(nIn, R), T = mul(Ain, mk(1, 1, f))
  const l = sqrtQ(div(T, POLY[nT].lA))
  const of = POLY[nT].of
  return {
    text: `Într-un cerc de rază $${tx(R)}$ cm se înscrie ${POLY[nIn].a}. Să se afle lungimea laturii ${of} care are aria egală cu ${f === 3 ? `produsul dintre aria ${POLY[nIn].of} și $\\sqrt{3}$` : `aria ${POLY[nIn].of}`}.`,
    solution: lines(
      `$${areaR(nIn, R)}$ cm².`,
      `Aria ${of} este ${f === 3 ? `$${tx(Ain)} \\cdot \\sqrt{3} = ${tx(T)}$` : `$${tx(T)}$`} cm².`,
      `$${sideOfArea(nT, T)}$ cm.`,
    ),
    verify: () => {
      const a = measure(ngon(nIn, num(R)), nIn).area * Math.sqrt(f)
      const t = measure(ngon(nT, num(l) / (2 * Math.sin(Math.PI / nT))), nT)
      return close(t.side, num(l)) && close(t.area, a) && close(a, num(T))
    },
    noFig: true,
  }
}

/** p. 105, ex. 18: the disc inscribed in a polygon, a polygon inscribed in the circle circumscribed to it */
export function discToPolygon(rng: Rng): Made {
  const n1 = pick(rng, NS), n2 = pick(rng, NS.filter((x) => x !== n1)), g1 = POLY[n1]
  const k = int(rng, 1, 20), r = mk(k), byLen = rng() < 0.35
  const R = div(r, g1.apoK), A2 = areaOf(n2, R)
  const p = ngon(n1)
  p.M = mid(p.A, p.B)
  return {
    text: `${byLen ? `Lungimea cercului înscris într-${g1.a} este de $${2 * k}\\pi$ cm` : `Aria discului înscris într-${g1.a} este de $${k * k === 1 ? '' : k * k}\\pi$ cm²`}. Să se afle aria ${POLY[n2].of} înscris în cercul circumscris ${g1.of}.`,
    solution: lines(
      byLen ? `$2\\pi r = ${2 * k}\\pi \\Rightarrow r = ${k}$ cm.` : `$\\pi r^2 = ${k * k === 1 ? '' : k * k}\\pi \\Rightarrow r = ${k}$ cm.`,
      `Cercurile înscris și circumscris ale ${g1.of} au același centru $O$; raza cercului înscris este apotema: $a_${n1} = r = ${k}$ cm.`,
      `$${RofApo(n1, r)}$ cm.`,
      `${cap(POLY[n2].the)} este înscris în cercul de rază $R$: $${areaR(n2, R)}$ cm².`,
    ),
    verify: () => {
      const m1 = measure(ngon(n1, num(R)), n1)
      return close(m1.apo, k) && close(measure(ngon(n2, num(R)), n2).area, num(A2))
    },
    fig: plane(p, 150, { s: `${chain(g1.L)} O-A O-M`, c: [{ at: 'O', r: 1 }, { at: 'O', r: dist(p.O, p.M) }], dot: 'O', ra: ['OMB'] }),
  }
}

/** p. 105, ex. 19 and 21: differences and sums of the sides (of the radii) in the equilateral triangle */
export function triangleRadii(rng: Rng): Made {
  const d = int(rng, 1, 40), v = pick(rng, ['sideDiff', 'sideSum', 'radDiff', 'radSum'] as const)
  if (v === 'sideDiff' || v === 'sideSum') {
    const diff = v === 'sideDiff'
    // ℓ' = 2R√3 (circumscribed), ℓ = R√3 (inscribed): ℓ' − ℓ = R√3, ℓ' + ℓ = 3R√3
    const R = diff ? div(mk(d), mk(1, 1, 3)) : div(mk(d), mk(3, 1, 3))
    const disc = sq(R), len = mul(mk(2), R)
    return {
      text: `${diff ? 'Diferența' : 'Suma'} dintre latura triunghiului echilateral circumscris și latura triunghiului echilateral înscris în același cerc este de $${d}$ cm. Aflați aria discului și lungimea cercului.`,
      solution: lines(
        'Fie $R$ raza cercului. Latura triunghiului înscris este $\\ell_3 = R\\sqrt{3}$. Cercul este înscris în triunghiul circumscris, deci raza lui este apotema acestuia: $\\frac{\\ell\'\\sqrt{3}}{6} = R \\Rightarrow \\ell\' = \\frac{6R}{\\sqrt{3}} = 2R\\sqrt{3}$.',
        diff
          ? `$\\ell' - \\ell_3 = 2R\\sqrt{3} - R\\sqrt{3} = R\\sqrt{3} = ${d} \\Rightarrow R = \\frac{${d}}{\\sqrt{3}} = ${tx(R)}$ cm.`
          : `$\\ell' + \\ell_3 = 2R\\sqrt{3} + R\\sqrt{3} = 3R\\sqrt{3} = ${d} \\Rightarrow R = \\frac{${d}}{3\\sqrt{3}} = ${tx(R)}$ cm.`,
        `$\\mathcal{A} = \\pi R^2 = ${piT(disc)}$ cm², $L = 2\\pi R = ${piT(len)}$ cm.`,
      ),
      verify: () => {
        const k = num(R), li = measure(ngon(3, k), 3).side, lo = measure(outer(3, k), 3).side
        return close(diff ? lo - li : lo + li, d) && close(Math.PI * k * k, num(disc) * Math.PI) && close(2 * Math.PI * k, num(len) * Math.PI)
      },
      noFig: true,
    }
  }
  const diff = v === 'radDiff'
  // R = 2r: R − r = r, R + r = 3r
  const r = diff ? mk(d) : mk(d, 3), R = mul(mk(2), r), A = areaOf(3, R)
  const p = ngon(3)
  p.M = mid(p.B, p.C)
  const ri = dist(p.O, p.M)
  return {
    text: `${diff ? 'Diferența' : 'Suma'} dintre raza cercului circumscris și raza cercului înscris în triunghiul echilateral $ABC$ este de $${d}$ cm. Aflați aria triunghiului.`,
    solution: lines(
      'Fie $O$ centrul cercurilor și $M$ mijlocul lui $BC$. În triunghiul echilateral, mediana $AM$ este și înălțime, iar $O$ este și centru de greutate: $R = OA = \\frac{2}{3} AM$ și $r = OM = \\frac{1}{3} AM$, deci $R = 2r$.',
      diff ? `$R - r = 2r - r = r = ${d}$ cm, deci $R = ${tx(R)}$ cm.` : `$R + r = 2r + r = 3r = ${d}$, deci $r = ${tx(r)}$ cm și $R = ${tx(R)}$ cm.`,
      `$${areaR(3, R)}$ cm².`,
    ),
    verify: () => {
      const k = num(R), m = measure(ngon(3, k), 3)
      return close(diff ? k - m.apo : k + m.apo, d) && close(m.area, num(A))
    },
    fig: plane(p, 150, { s: 'A-B-C-A A-M O-B', c: [{ at: 'O', r: 1 }, { at: 'O', r: ri }], dot: 'O', ra: ['AMC'] }),
  }
}

/** p. 105, ex. 20: the triangle with the sides ℓ₃, ℓ₄, ℓ₆ of the same circle is right-angled */
export function threeSidesTriangle(rng: Rng): Made {
  const k = int(rng, 2, 40), byDiam = rng() < 0.4, withPer = rng() < 0.5
  const R = mk(k), l3 = sideOf(3, R), l4 = sideOf(4, R)
  const A = mul(l4, R, mk(1, 2))
  return {
    text: `Aflați ${withPer ? 'perimetrul și aria' : 'aria'} triunghiului care are ca laturi latura triunghiului echilateral, latura pătratului și, respectiv, latura hexagonului regulat, poligoane înscrise în cercul ${byDiam ? `de diametru $${2 * k}$ cm` : `de rază $R = ${k}$ cm`}.`,
    solution: lines(
      byDiam ? `$R = ${2 * k} : 2 = ${k}$ cm.` : '',
      `$${sideR(3, R)}$ cm, $${sideR(4, R)}$ cm, $${sideR(6, R)}$ cm.`,
      `$\\ell_4^2 + \\ell_6^2 = 2R^2 + R^2 = 3R^2 = \\ell_3^2$, deci, după reciproca teoremei lui Pitagora, triunghiul este dreptunghic, cu catetele $\\ell_4$ și $\\ell_6$.`,
      withPer ? `$\\mathcal{P} = ${tx(l3)} + ${tx(l4)} + ${k}$ cm.` : '',
      `$\\mathcal{A} = \\frac{\\ell_4 \\cdot \\ell_6}{2} = \\frac{${tx(l4)} \\cdot ${k}}{2} = ${tx(A)}$ cm².`,
    ),
    verify: () => {
      const [a, b, c] = [3, 4, 6].map((n) => measure(ngon(n, k), n).side)
      const s = (a + b + c) / 2
      return close(Math.sqrt(s * (s - a) * (s - b) * (s - c)), num(A)) && close(a * a, b * b + c * c)
    },
    noFig: true,
  }
}

/** p. 105, ex. 22: the regular hexagon circumscribed to a circle and the one inscribed at the midpoints of its sides */
export function twoHexagons(rng: Rng): Made {
  const L = int(rng, 2, 60), byArea = rng() < 0.6
  const BMN = mk(L * L, 16, 3), r = mk(L, 2, 3), BM = mk(L, 2)
  const p = ngon(6, 1)
  const big = 'ABCDEF', small = 'MNPQRS'
  for (let i = 0; i < 6; i++) p[small[i]] = mid(p[big[i]], p[big[(i + 1) % 6]])
  const statement = 'Unui cerc de centru $O$ i se circumscrie hexagonul regulat $ABCDEF$ și i se înscrie hexagonul regulat $MNPQRS$ astfel încât $M, N, P, Q, R, S$ sunt mijloacele laturilor $AB$, $BC$, $CD$, $DE$, $EF$ și, respectiv, $FA$.'
  return {
    text: `${statement} Dacă ${byArea ? `aria triunghiului $BMN$ este de $${tx(BMN)}$ cm²` : `raza cercului este de $${tx(r)}$ cm`}, aflați lungimile laturilor celor două hexagoane.`,
    solution: byArea
      ? lines(
        `Unghiul hexagonului regulat are $120^\\circ$ și $BM = BN = \\frac{AB}{2}$, deci triunghiul $BMN$ este isoscel, cu $\\angle BMN = \\angle BNM = 30^\\circ$. Fie $T$ mijlocul lui $MN$: $BT \\perp MN$, iar în triunghiul dreptunghic $BTM$ cateta opusă unghiului de $30^\\circ$ este $BT = \\frac{BM}{2}$; cu teorema lui Pitagora, $MT = \\frac{BM\\sqrt{3}}{2}$, deci $MN = BM\\sqrt{3}$.`,
        `$\\mathcal{A}_{BMN} = \\frac{MN \\cdot BT}{2} = \\frac{BM\\sqrt{3} \\cdot BM}{4} = \\frac{BM^2\\sqrt{3}}{4} = ${tx(BMN)} \\Rightarrow BM^2 = ${tx(sq(BM))} \\Rightarrow BM = ${tx(BM)}$ cm.`,
        `$AB = 2 \\cdot BM = ${L}$ cm și $MN = BM\\sqrt{3} = ${tx(r)}$ cm.`,
      )
      : lines(
        `Cercul este înscris în hexagonul $ABCDEF$, deci raza lui este apotema acestuia: $a_6 = \\frac{AB\\sqrt{3}}{2} = ${tx(r)} \\Rightarrow AB = \\frac{2 \\cdot ${tx(r)}}{\\sqrt{3}} = ${L}$ cm.`,
        `Hexagonul $MNPQRS$ este înscris în cerc, deci latura lui este egală cu raza: $MN = \\ell_6 = r = ${tx(r)}$ cm.`,
      ),
    verify: () => {
      const s = L
      return close(s * s * shoelace([p.B, p.M, p.N]), num(BMN)) && close(s * dist(p.M, p.N), num(r)) && close(s * dist(p.O, p.M), num(r))
        && close(s * dist(p.A, p.B), L) && close(dist(p.O, p.P), dist(p.O, p.S))
    },
    fig: plane(p, 170, { s: 'A-B-C-D-E-F-A M-N-P-Q-R-S-M', c: [{ at: 'O', r: Math.sqrt(3) / 2 }], dot: 'O' }),
  }
}

/** p. 105, ex. 23: the areas of ABC, ACF and EFCD in a regular hexagon, from AC (CF, the perimeter) */
export function hexagonACF(rng: Rng): Made {
  const k = int(rng, 2, 40), R = mk(k), giv = pick(rng, ['AC', 'CF', 'P'] as const)
  const AC = sideOf(3, R)
  const [aABC, aACF, aEFCD] = [mk(k * k, 4, 3), mk(k * k, 2, 3), mk(3 * k * k, 4, 3)]
  const p = ngon(6, k)
  const givenText = giv === 'AC' ? `$AC = ${tx(AC)}$ cm` : giv === 'CF' ? `$CF = ${2 * k}$ cm` : `perimetrul hexagonului este de $${6 * k}$ cm`
  const first = giv === 'AC'
    ? `Arcele $AC$, $CE$, $EA$ au câte $120^\\circ$, deci triunghiul $ACE$ este echilateral, înscris în același cerc: $AC = \\ell_3 = R\\sqrt{3} = ${tx(AC)} \\Rightarrow R = ${k}$ cm.`
    : giv === 'CF'
      ? `$\\angle COF = 3 \\cdot 60^\\circ = 180^\\circ$, deci $CF$ este diametru: $R = ${2 * k} : 2 = ${k}$ cm.`
      : `$\\ell_6 = ${6 * k} : 6 = ${k}$ cm, iar $R = \\ell_6 = ${k}$ cm.`
  return {
    text: `Într-un cerc de centru $O$ se înscrie hexagonul regulat $ABCDEF$. Dacă ${givenText}, să se calculeze ariile triunghiurilor $ABC$, $ACF$ și aria patrulaterului $EFCD$.`,
    solution: lines(
      first,
      `Laturile hexagonului sunt egale cu raza: $AB = BC = \\ldots = ${k}$ cm. $ABCO$ are toate laturile de $${k}$ cm, deci este romb; diagonala $AC$ îl împarte în două triunghiuri congruente, iar diagonala $OB$ în triunghiurile echilaterale $AOB$ și $BOC$: $\\mathcal{A}_{\\triangle ABC} = \\mathcal{A}_{\\triangle AOB} = \\frac{${k}^2\\sqrt{3}}{4} = ${tx(aABC)}$ cm².`,
      `$CF$ este diametru, deci $\\angle CAF = 90^\\circ$ (unghi înscris în semicerc): $\\mathcal{A}_{\\triangle ACF} = \\frac{AF \\cdot AC}{2} = \\frac{${k} \\cdot ${tx(AC)}}{2} = ${tx(aACF)}$ cm².`,
      `$EFCD$ este trapez isoscel cu bazele $CF = ${2 * k}$ cm și $DE = ${k}$ cm; înălțimea lui este înălțimea triunghiului echilateral $DOE$, adică apotema hexagonului: $h = \\frac{${k}\\sqrt{3}}{2} = ${tx(mk(k, 2, 3))}$ cm. $\\mathcal{A}_{EFCD} = \\frac{(${2 * k} + ${k}) \\cdot ${tx(mk(k, 2, 3))}}{2} = ${tx(aEFCD)}$ cm².`,
    ),
    verify: () => close(dist(p.A, p.C), num(AC)) && close(dist(p.C, p.F), 2 * k) && close(shoelace([p.A, p.B, p.C]), num(aABC))
      && close(shoelace([p.A, p.C, p.F]), num(aACF)) && close(shoelace([p.E, p.F, p.C, p.D]), num(aEFCD)),
    fig: plane(p, 150, { s: 'A-B-C-D-E-F-A A-C C-F', c: [{ at: 'O', r: k }], dot: 'O' }),
  }
}

/** p. 105, ex. 24: the quadrilateral on a diameter with ∠CAB = 30° and the bisector BD: three equilateral triangles */
export function quadOnDiameter(rng: Rng): Made {
  const k = int(rng, 2, 40), R = mk(k), byDiam = rng() < 0.4, withPer = rng() < 0.5
  const A4 = mk(3 * k * k, 4, 3)
  const p: Pts = { O: [0, 0], A: [-k, 0], B: [k, 0], C: [k * Math.cos(rad(60)), k * Math.sin(rad(60))], D: [k * Math.cos(rad(120)), k * Math.sin(rad(120))] }
  return {
    text: `În patrulaterul $ABCD$, înscris ${byDiam ? `în cercul de centru $O$ și diametru $AB = ${2 * k}$ cm` : `în cercul de centru $O$ și rază $${k}$ cm, $[AB]$ este diametru al cercului, iar`} $BD$ este bisectoarea unghiului $ABC$. Dacă $\\angle CAB = 30^\\circ$, aflați: a) ${withPer ? 'perimetrul și aria' : 'aria'} patrulaterului $ABCD$; b) aria triunghiului echilateral înscris în cercul circumscris patrulaterului.`,
    solution: lines(
      `a) $AB$ este diametru, deci $\\angle ACB = 90^\\circ$ și $\\angle ABC = 90^\\circ - 30^\\circ = 60^\\circ$; $BD$ este bisectoare: $\\angle ABD = \\angle DBC = 30^\\circ$.`,
      `Unghiurile înscrise au jumătate din arcele cuprinse: $\\overset{\\frown}{BC} = 2 \\cdot \\angle CAB = 60^\\circ$, $\\overset{\\frown}{DC} = 2 \\cdot \\angle DBC = 60^\\circ$, $\\overset{\\frown}{AD} = 2 \\cdot \\angle ABD = 60^\\circ$. Deci $\\angle BOC = \\angle COD = \\angle DOA = 60^\\circ$ și, cum $OA = OB = OC = OD = ${k}$ cm, triunghiurile $BOC$, $COD$, $DOA$ sunt echilaterale cu latura de $${k}$ cm.`,
      withPer ? `$\\mathcal{P}_{ABCD} = AB + BC + CD + DA = ${2 * k} + 3 \\cdot ${k} = ${5 * k}$ cm.` : '',
      `$\\mathcal{A}_{ABCD} = 3 \\cdot \\frac{${k}^2\\sqrt{3}}{4} = ${tx(A4)}$ cm² ($ABCD$ este un trapez isoscel).`,
      `b) Cercul circumscris patrulaterului are raza $R = ${k}$ cm: $${areaR(3, R)}$ cm².`,
    ),
    verify: () => {
      const ang = (u: Pt, w: Pt, v: Pt) => Math.abs(Math.atan2(u[1] - w[1], u[0] - w[0]) - Math.atan2(v[1] - w[1], v[0] - w[0])) * 180 / Math.PI
      return close(ang(p.C, p.A, p.B), 30) && close(ang(p.A, p.B, p.D), ang(p.D, p.B, p.C)) && close(shoelace([p.A, p.B, p.C, p.D]), num(A4))
        && close(dist(p.A, p.B) + dist(p.B, p.C) + dist(p.C, p.D) + dist(p.D, p.A), 5 * k) && close(measure(ngon(3, k), 3).area, num(areaOf(3, R)))
    },
    fig: plane(p, 150, { s: 'A-B-C-D-A A-C B-D', c: [{ at: 'O', r: k }], dot: 'O' }),
  }
}

/** p. 105, ex. 26: the hexagon circumscribed to a circle, the triangle of the midpoints MNP, the trapezoid MBCN */
export function hexagonTrapezoid(rng: Rng): Made {
  const L = int(rng, 2, 40), ask = pick(rng, ['disc', 'len', 'tri'] as const)
  const MBCN = mk(5 * L * L, 16, 3), r = mk(L, 2, 3)
  const ans = ask === 'disc' ? sq(r) : ask === 'len' ? mul(mk(2), r) : areaOf(3, r)
  const p = ngon(6, 1)
  p.M = mid(p.A, p.B); p.N = mid(p.D, p.C); p.P = mid(p.E, p.F)
  const what = ask === 'disc' ? 'aria discului' : ask === 'len' ? 'lungimea cercului' : 'aria triunghiului $MNP$'
  return {
    text: `Unui cerc de centru $O$ i se circumscrie hexagonul regulat $ABCDEF$ și i se înscrie triunghiul echilateral $MNP$ astfel încât $M$, $N$, $P$ sunt mijloacele laturilor $AB$, $DC$ și, respectiv, $EF$. a) Arătați că $MBCN$ este trapez isoscel. b) Dacă aria patrulaterului $MBCN$ este de $${tx(MBCN)}$ cm², aflați ${what}.`,
    solution: lines(
      'a) Fie $\\ell$ latura hexagonului. $AD$ este diagonală mare, $AD = 2\\ell$, $AD \\parallel BC$ și $AB = CD$, deci $ABCD$ este trapez isoscel. $MN$ unește mijloacele laturilor neparalele, deci este linia mijlocie: $MN \\parallel BC$ și $MN = \\frac{AD + BC}{2} = \\frac{3\\ell}{2}$. Cum $MB = NC = \\frac{\\ell}{2}$, $MBCN$ este trapez isoscel.',
      `b) Înălțimea trapezului $ABCD$ este distanța de la $O$ la $BC$, apotema $\\frac{\\ell\\sqrt{3}}{2}$; linia mijlocie o înjumătățește, deci înălțimea lui $MBCN$ este $\\frac{\\ell\\sqrt{3}}{4}$. $\\mathcal{A}_{MBCN} = \\frac{(\\ell + \\frac{3\\ell}{2}) \\cdot \\frac{\\ell\\sqrt{3}}{4}}{2} = \\frac{5\\ell^2\\sqrt{3}}{16} = ${tx(MBCN)} \\Rightarrow \\ell^2 = ${L * L} \\Rightarrow \\ell = ${L}$ cm.`,
      `Cercul este înscris în hexagon, deci raza lui este apotema: $r = \\frac{\\ell\\sqrt{3}}{2} = ${tx(r)}$ cm.`,
      ask === 'disc' ? `$\\mathcal{A} = \\pi r^2 = ${piT(ans)}$ cm².`
        : ask === 'len' ? `$L = 2\\pi r = ${piT(ans)}$ cm.`
          : `Triunghiul $MNP$ este înscris în cercul de rază $r$: $${areaR(3, r, 'r')}$ cm².`,
    ),
    verify: () => {
      const s = L, rr = s * dist(p.O, p.M)
      const got = ask === 'disc' ? Math.PI * rr * rr : ask === 'len' ? 2 * Math.PI * rr : s * s * shoelace([p.M, p.N, p.P])
      return close(s * s * shoelace([p.M, p.B, p.C, p.N]), num(MBCN)) && close(rr, num(r)) && close(got, num(ans) * (ask === 'tri' ? 1 : Math.PI))
        && close(dist(p.M, p.N), dist(p.N, p.P)) && close(dist(p.O, p.N), dist(p.O, p.P))
    },
    fig: plane(p, 160, { s: 'A-B-C-D-E-F-A M-N-P-M', c: [{ at: 'O', r: Math.sqrt(3) / 2 }], dot: 'O' }),
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-polygon-elements', label: 'Poligoane regulate: latura, apotema, aria și raza cercului', topic: 'Geometrie',
    forms: {
      1: [radiusFromSide, radiusFromArea, threePolygons, fromPerimeter],
      2: [sameCircle, rectangleCircle, inscribedCircle, circleInPolygon, rhombusCircle, hexagonAOB],
      3: [areaRatio, equalAreaSide, discToPolygon, triangleRadii, threeSidesTriangle, twoHexagons, hexagonACF, quadOnDiameter, hexagonTrapezoid],
    },
  },
]
