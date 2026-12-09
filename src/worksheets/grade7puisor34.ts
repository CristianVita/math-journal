// Grade VII geometry after the workbook "cu puișorul", photographed by the user on 5–6 December 2026
// (`clasa7\Culegerea cu puisorul\Geometrie\8 Relatii metrice …\8.4 Notiuni de trigonometrie (p. 97-99)`, answers
// p. 131): lesson 8.4, sine, cosine, tangent and cotangent of an acute angle in a right triangle (pp. 97–99,
// ex. 1–44, only those of 8.4: p. 97 begins with ex. 54–58 of 8.3). One new kind, `vii-trig-book`, next to the older
// `vii-trig` of generators.ts (sin, cos, tg of B from three whole sides; the legs from 30°; sums of the special
// values), whose patterns are not repeated here; solving right triangles is lesson 8.5.
// Levels by the book's stars: * ex. 1–3 (level 1, with the relations of the "Noțiuni de bază" box: one ratio gives
// the others, complementary angles); ** ex. 4–39 (level 2: ex. 4 with 5, 6, 9, 10, 22, 24, 25 with 26, the rhombus
// 27–31, the trapezoids 15 and 23); *** ex. 40–44 (level 3: 43 with 44, plus the longer ** ones: 11, 33, 8 with 16,
// 12 with 18).
// Left out: ex. 7 (the rhombus diagonal from sin A: two answers, the book takes A acute without saying), 13, 20
// (parallelograms: a triangle solved as in ex. 8), 14, 17, 21, 34–38, 41, 42 (trapezoids solved as in lesson 8.5,
// kept only 15 and 23), 19 (the angle of the diagonals of a rectangle: as ex. 27), 32 (the rhombus from its area:
// no ratio), 39 and 40 (the circle: chapter "Cercul").
// Book errors: none in the exercises used (all answers recomputed: 1–6, 8–12, 15, 16, 18, 22–31, 33, 43, 44). Not
// in school form: ex. 18, sin B = 3,5√3/√79 (here rationalized), ex. 26, sin B = 15/39 (here 5/13).
// Figures: every form draws its own, without the unknown lengths, except the complementary angles (pure
// calculation), ex. 24 (`noFig`: the right angle is what the student finds) and ex. 16 (no letters in the statement);
// the auxiliary heights that are the student's idea (ex. 8, 12, 18, 33, 26) are not drawn.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { frac, gcd, int, pick, rightTriangle, root, rootParts, shuffle, surd, type Rng } from './tex'
import { close, lines } from './grade7puisor5'
import { foot, plane, type Fig, type Pt } from '../models/figure'

type F = 'sin' | 'cos' | 'tg' | 'ctg'
const FS: F[] = ['sin', 'cos', 'tg', 'ctg']
const FN: Record<F, string> = { sin: '\\sin', cos: '\\cos', tg: '\\operatorname{tg}', ctg: '\\operatorname{ctg}' }
/** \sin B, \operatorname{tg}(\angle ABD) */
const tr = (f: F, X: string) => (X.length === 1 ? `${FN[f]} ${X}` : `${FN[f]}(\\angle ${X})`)
/** the value of f at an angle in radians */
const val = (f: F, t: number) => (f === 'sin' ? Math.sin(t) : f === 'cos' ? Math.cos(t) : f === 'tg' ? Math.tan(t) : 1 / Math.tan(t))
/** the sides that make f: [numerator, denominator], from the opposite leg, the adjacent leg and the hypotenuse */
const sidesOf = <T,>(f: F, o: T, a: T, h: T): [T, T] => (f === 'sin' ? [o, h] : f === 'cos' ? [a, h] : f === 'tg' ? [o, a] : [a, o])
/** the cofunction: sin(90° − x) = cos x */
const CO: Record<F, F> = { sin: 'cos', cos: 'sin', tg: 'ctg', ctg: 'tg' }
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
/** the angle at q of the triangle p q r */
const ang = (p: Pt, q: Pt, r: Pt) => {
  const [ux, uy, vx, vy] = [p[0] - q[0], p[1] - q[1], r[0] - q[0], r[1] - q[1]]
  return Math.atan2(Math.abs(ux * vy - uy * vx), ux * vx + uy * vy)
}
/** the area of a polygon (shoelace) */
const area = (...q: Pt[]) => Math.abs(q.reduce((s, p, i) => s + p[0] * q[(i + 1) % q.length][1] - q[(i + 1) % q.length][0] * p[1], 0)) / 2
/** 12, 7{,}5 */
const fmt = (x: number) => {
  const r = Math.round(x * 100) / 100
  return Number.isInteger(r) ? `${r}` : `${r}`.replace('.', '{,}')
}
/** p/q, the reduction shown: \frac{8}{10} = \frac{4}{5} */
const ratio = (p: number, q: number) => (gcd(p, q) === 1 ? frac(p, q) : `\\frac{${p}}{${q}} = ${frac(p, q)}`)
/** a primitive right triangle [leg, leg, hypotenuse], the legs in either order */
function primitive(rng: Rng, maxHyp = 41): [number, number, number] {
  const [a, b, c] = rightTriangle(rng, maxHyp)
  const g = gcd(gcd(a, b), c)
  return [a / g, b / g, c / g]
}
/** √n as the school writes it, the steps shown: \sqrt{225} = 15, \sqrt{8} = 2\sqrt{2} */
const sq = (n: number) => (root(n) === `\\sqrt{${n}}` ? root(n) : `\\sqrt{${n}} = ${root(n)}`)
/** the value of an exact surd (p/q)√r */
const sv = (p: number, q: number, r: number) => (p / q) * Math.sqrt(r)
const cm2 = '\\text{ cm}^2'
const RIGHT_A = 'triunghiul $ABC$ cu $\\angle A = 90^\\circ$'
/** in the right triangle at A: the leg opposite the angle X (B or C) and the adjacent one */
const opp = (X: string) => (X === 'B' ? 'AC' : 'AB')
const adj = (X: string) => (X === 'B' ? 'AB' : 'AC')
/** a right triangle at A: A at the origin, B to the right, C up */
const rightAt = (AB: number, AC: number): Record<'A' | 'B' | 'C', Pt> => ({ A: [0, 0], B: [AB, 0], C: [0, AC] })
/** the angle B or C of the right triangle at A */
const angleOf = (t: Record<'A' | 'B' | 'C', Pt>, X: string) => (X === 'B' ? ang(t.A, t.B, t.C) : ang(t.A, t.C, t.B))
const rightFig = (AB: number, AC: number, w = 170): Fig => plane(rightAt(AB, AC), w, { s: 'A-B-C-A', ra: ['BAC'] })

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 97, ex. 1: two sides of a right triangle, Pythagoras for the third, then two ratios */
export function twoSidesRatios(rng: Rng): Made {
  const [AB, AC, BC] = rightTriangle(rng, 60)
  const len: Record<string, number> = { AB, AC, BC }
  const miss = pick(rng, ['AB', 'AC', 'BC'])
  const given = ['AB', 'AC', 'BC'].filter((s) => s !== miss)
  const [X, Y] = rng() < 0.5 ? ['B', 'C'] : ['C', 'B']
  const [f1, f2] = [pick(rng, FS), pick(rng, FS)]
  const pyth = miss === 'BC'
    ? `$BC = \\sqrt{AB^2 + AC^2} = \\sqrt{${AB * AB} + ${AC * AC}} = ${sq(BC * BC)}$ cm.`
    : `$${miss} = \\sqrt{BC^2 - ${given[0]}^2} = \\sqrt{${BC * BC} - ${len[given[0]] ** 2}} = ${sq(len[miss] ** 2)}$ cm.`
  const one = (f: F, Z: string) => {
    const [n, d] = sidesOf(f, opp(Z), adj(Z), 'BC')
    return { tex: `$${tr(f, Z)} = \\frac{${n}}{${d}} = ${ratio(len[n], len[d])}$`, v: len[n] / len[d] }
  }
  const [r1, r2] = [one(f1, X), one(f2, Y)]
  const t = rightAt(AB, AC)
  return {
    text: `Fie ${RIGHT_A}, $${given[0]} = ${len[given[0]]}$ cm și $${given[1]} = ${len[given[1]]}$ cm. Calculați $${tr(f1, X)}$ și $${tr(f2, Y)}$.`,
    solution: lines(`Din teorema lui Pitagora: ${pyth}`, `${r1.tex}, iar ${r2.tex}.`),
    verify: () => close(dist(t.B, t.C), BC) && close(val(f1, angleOf(t, X)), r1.v) && close(val(f2, angleOf(t, Y)), r2.v),
    fig: rightFig(AB, AC),
  }
}

/** p. 97, ex. 2: the height AD on the hypotenuse; a ratio of B and one of C from the triangle ADC (or ADB) */
export function heightRatios(rng: Rng): Made {
  let x: number, y: number, z: number
  do [x, y, z] = rightTriangle(rng, 50); while (x > 2 * y || y > 2 * x)
  const X = pick(rng, ['B', 'C']), Y = X === 'B' ? 'C' : 'B' // the triangle A D X is known
  const hyp = `A${X}`, fo = X === 'C' ? 'DC' : 'BD'
  const len: Record<string, number> = { AD: x, [fo]: y, [hyp]: z }
  const given = pick(rng, [[hyp, 'AD'], [hyp, fo], ['AD', fo]])
  const miss = [hyp, 'AD', fo].find((s) => !given.includes(s))!
  const pyth = miss === hyp
    ? `$${hyp} = \\sqrt{AD^2 + ${fo}^2} = \\sqrt{${x * x} + ${y * y}} = ${sq(z * z)}$ cm`
    : `$${miss} = \\sqrt{${hyp}^2 - ${given.find((s) => s !== hyp)}^2} = \\sqrt{${z * z} - ${len[given.find((s) => s !== hyp)!] ** 2}} = ${sq(len[miss] ** 2)}$ cm`
  const [f1, f2] = [pick(rng, FS), pick(rng, FS)]
  const [n1, d1] = sidesOf(f1, fo, 'AD', hyp) // the angle Y, equal to the angle DAX
  const [n2, d2] = sidesOf(f2, 'AD', fo, hyp) // the angle X
  const D: Pt = [0, 0], A: Pt = [0, x]
  const P: Record<string, Pt> = X === 'C' ? { A, B: [-(x * x) / y, 0], C: [y, 0], D } : { A, B: [-y, 0], C: [(x * x) / y, 0], D }
  const at = (Z: string) => ang(A, P[Z], P[Z === 'B' ? 'C' : 'B'])
  return {
    text: `Fie ${RIGHT_A}, $AD \\perp BC$, $D \\in [BC]$, $${given[0]} = ${len[given[0]]}$ cm și $${given[1]} = ${len[given[1]]}$ cm. Calculați $${tr(f1, Y)}$ și $${tr(f2, X)}$.`,
    solution: lines(
      `Triunghiul $AD${X}$ este dreptunghic în $D$; din teorema lui Pitagora, ${pyth}.`,
      `$\\angle ${Y} = \\angle DA${X}$, pentru că amândouă sunt complementare cu $\\angle ${X}$. În $\\triangle AD${X}$: $${tr(f1, Y)} = ${tr(f1, `DA${X}`)} = \\frac{${n1}}{${d1}} = ${ratio(len[n1], len[d1])}$.`,
      `$${tr(f2, X)} = \\frac{${n2}}{${d2}} = ${ratio(len[n2], len[d2])}$.`,
    ),
    verify: () => close(ang(P.B, A, P.C), Math.PI / 2) && close(dist(A, P[X]), z) && close(val(f1, at(Y)), len[n1] / len[d1]) && close(val(f2, at(X)), len[n2] / len[d2]),
    fig: plane(P, 210, { s: 'A-B-C-A A-D', ra: ['ADC', 'BAC'] }),
  }
}

/** p. 97, ex. 3: the ratios of the angles that the diagonals make in a rectangle */
export function rectangleRatios(rng: Rng): Made {
  const [a, b, c] = rightTriangle(rng, 60) // AB, BC, the diagonal
  const len: Record<string, number> = { AB: a, CD: a, BC: b, AD: b, AC: c, BD: c }
  // the angle, its right triangle, the opposite leg, the adjacent leg, the hypotenuse
  const ANG: [string, string, string, string, string][] = [
    ['ABD', 'ABD', 'AD', 'AB', 'BD'], ['ADB', 'ABD', 'AB', 'AD', 'BD'], ['ACB', 'ABC', 'AB', 'BC', 'AC'],
    ['BAC', 'ABC', 'BC', 'AB', 'AC'], ['CAD', 'ACD', 'CD', 'AD', 'AC'], ['BDC', 'BCD', 'BC', 'CD', 'BD'],
  ]
  const [u, w] = shuffle(rng, [...ANG]).slice(0, 2)
  const [f1, f2] = [pick(rng, FS), pick(rng, FS)]
  const given = pick(rng, [['AB', 'BC'], ['AB', 'AC'], ['BC', 'BD']])
  const pyth = given[1] === 'BC'
    ? `$AC = BD = \\sqrt{AB^2 + BC^2} = \\sqrt{${a * a} + ${b * b}} = ${sq(c * c)}$ cm`
    : given[0] === 'AB'
      ? `$BC = \\sqrt{AC^2 - AB^2} = \\sqrt{${c * c} - ${a * a}} = ${sq(b * b)}$ cm`
      : `$CD = \\sqrt{BD^2 - BC^2} = \\sqrt{${c * c} - ${b * b}} = ${sq(a * a)}$ cm`
  const P: Record<string, Pt> = { A: [0, 0], B: [a, 0], C: [a, b], D: [0, b] }
  const one = (f: F, [n, t, o, j, h]: [string, string, string, string, string]) => {
    const [p, q] = sidesOf(f, o, j, h)
    return {
      tex: `În $\\triangle ${t}$, dreptunghic: $${tr(f, n)} = \\frac{${p}}{${q}} = ${ratio(len[p], len[q])}$.`,
      ok: () => close(val(f, ang(P[n[0]], P[n[1]], P[n[2]])), len[p] / len[q]),
    }
  }
  const [r1, r2] = [one(f1, u), one(f2, w)]
  return {
    text: `Fie $ABCD$ dreptunghi, $${given[0]} = ${len[given[0]]}$ cm, $${given[1]} = ${len[given[1]]}$ cm. Calculați $${tr(f1, u[0])}$ și $${tr(f2, w[0])}$.`,
    solution: lines(
      `Într-un dreptunghi laturile opuse sunt congruente și diagonalele sunt congruente: $AD = BC$, $CD = AB$, $AC = BD$.`,
      `Din teorema lui Pitagora: ${pyth}.`,
      r1.tex,
      r2.tex,
    ),
    verify: () => close(dist(P.A, P.C), c) && close(dist(P.B, P.D), c) && r1.ok() && r2.ok(),
    fig: plane(P, 190, { s: 'A-B-C-D-A A-C B-D' }),
  }
}

/** p. 97, "Noțiuni de bază": one ratio of an acute angle gives the others, and those of its complement */
export function oneRatioGivesAll(rng: Rng): Made {
  const [u, v, w] = primitive(rng, 65) // the opposite leg, the adjacent leg, the hypotenuse, in units of k
  const X = pick(rng, ['B', 'C']), Y = X === 'B' ? 'C' : 'B'
  const f = pick(rng, FS)
  const len: Record<string, number> = { [opp(X)]: u, [adj(X)]: v, BC: w }
  const [n, d] = sidesOf(f, opp(X), adj(X), 'BC')
  const third = ['AB', 'AC', 'BC'].find((s) => s !== n && s !== d)!
  const pyth = third === 'BC'
    ? `$BC = \\sqrt{(${u}k)^2 + (${v}k)^2} = \\sqrt{${u * u + v * v}k^2} = ${w}k$`
    : `$${third} = \\sqrt{(${w}k)^2 - (${len[n === 'BC' ? d : n]}k)^2} = \\sqrt{${len[third] ** 2}k^2} = ${len[third]}k$`
  const rest = FS.filter((g) => g !== f)
  const g = pick(rng, FS)
  const out = (h: F) => {
    const [p, q] = sidesOf(h, opp(X), adj(X), 'BC')
    return `$${tr(h, X)} = \\frac{${p}}{${q}} = \\frac{${len[p]}k}{${len[q]}k} = ${frac(len[p], len[q])}$`
  }
  const [p2, q2] = sidesOf(CO[g], opp(X), adj(X), 'BC')
  const t = rightAt(len.AB, len.AC)
  return {
    text: `În ${RIGHT_A} se știe că $${tr(f, X)} = ${frac(len[n], len[d])}$. Calculați $${tr(rest[0], X)}$, $${tr(rest[1], X)}$, $${tr(rest[2], X)}$ și $${tr(g, Y)}$.`,
    solution: lines(
      `$${tr(f, X)} = \\frac{${n}}{${d}} = ${frac(len[n], len[d])}$, deci putem nota $${n} = ${len[n]}k$ și $${d} = ${len[d]}k$, cu $k > 0$.`,
      `Din teorema lui Pitagora: ${pyth}.`,
      `${rest.map(out).join(', ')}.`,
      `Unghiurile $${X}$ și $${Y}$ sunt complementare, deci $${tr(g, Y)} = ${FN[g]}(90^\\circ - ${X}) = ${tr(CO[g], X)} = ${frac(len[p2], len[q2])}$.`,
    ),
    verify: () => close(val(f, angleOf(t, X)), len[n] / len[d]) && rest.every((h) => {
      const [p, q] = sidesOf(h, opp(X), adj(X), 'BC')
      return close(val(h, angleOf(t, X)), len[p] / len[q])
    }) && close(val(g, angleOf(t, Y)), len[p2] / len[q2]) && close(dist(t.B, t.C), w),
    fig: rightFig(len.AB, len.AC, 150),
  }
}

/** p. 97, "Noțiuni de bază": sin²x + cos²x = 1, tg x · ctg x = 1 and the ratios of complementary angles */
export function complementary(rng: Rng): Made {
  const d = (x: number) => `${x}^\\circ`
  const r = (x: number) => (x * Math.PI) / 180
  // the expression, whether it is a sum, its value from the definitions, the reason it is 1
  type Term = { e: string; sum?: boolean; v: number; why: string }
  const TERMS: ((x: number) => Term)[] = [
    (x) => ({ e: `\\frac{\\sin ${d(x)}}{\\cos ${d(90 - x)}}`, v: Math.sin(r(x)) / Math.cos(r(90 - x)), why: `$\\cos ${d(90 - x)} = \\sin ${d(x)}$, deci $\\frac{\\sin ${d(x)}}{\\cos ${d(90 - x)}} = 1$` }),
    (x) => ({ e: `\\sin^2 ${d(x)} + \\cos^2 ${d(x)}`, sum: true, v: Math.sin(r(x)) ** 2 + Math.cos(r(x)) ** 2, why: `$\\sin^2 ${d(x)} + \\cos^2 ${d(x)} = 1$` }),
    (x) => ({ e: `\\sin^2 ${d(x)} + \\sin^2 ${d(90 - x)}`, sum: true, v: Math.sin(r(x)) ** 2 + Math.sin(r(90 - x)) ** 2, why: `$\\sin ${d(90 - x)} = \\cos ${d(x)}$, deci $\\sin^2 ${d(x)} + \\sin^2 ${d(90 - x)} = \\sin^2 ${d(x)} + \\cos^2 ${d(x)} = 1$` }),
    (x) => ({ e: `\\frac{\\cos ${d(x)}}{\\sin ${d(90 - x)}}`, v: Math.cos(r(x)) / Math.sin(r(90 - x)), why: `$\\sin ${d(90 - x)} = \\cos ${d(x)}$, deci $\\frac{\\cos ${d(x)}}{\\sin ${d(90 - x)}} = 1$` }),
  ]
  const TG: ((x: number) => Term)[] = [
    (x) => ({ e: `\\operatorname{tg} ${d(x)} \\cdot \\operatorname{tg} ${d(90 - x)}`, v: Math.tan(r(x)) * Math.tan(r(90 - x)), why: `$\\operatorname{tg} ${d(90 - x)} = \\operatorname{ctg} ${d(x)}$, deci $\\operatorname{tg} ${d(x)} \\cdot \\operatorname{tg} ${d(90 - x)} = \\operatorname{tg} ${d(x)} \\cdot \\operatorname{ctg} ${d(x)} = 1$` }),
    (x) => ({ e: `\\operatorname{tg} ${d(x)} \\cdot \\operatorname{ctg} ${d(x)}`, v: Math.tan(r(x)) / Math.tan(r(x)), why: `$\\operatorname{ctg} ${d(x)} = \\frac{1}{\\operatorname{tg} ${d(x)}}$, deci $\\operatorname{tg} ${d(x)} \\cdot \\operatorname{ctg} ${d(x)} = 1$` }),
    (x) => ({ e: `\\frac{\\operatorname{ctg} ${d(x)}}{\\operatorname{tg} ${d(90 - x)}}`, v: 1 / Math.tan(r(x)) / Math.tan(r(90 - x)), why: `$\\operatorname{tg} ${d(90 - x)} = \\operatorname{ctg} ${d(x)}$, deci $\\frac{\\operatorname{ctg} ${d(x)}}{\\operatorname{tg} ${d(90 - x)}} = 1$` }),
  ]
  const angle = () => { let x: number; do x = int(rng, 10, 80); while (x === 45); return x }
  const first = pick(rng, TERMS)
  const others = shuffle(rng, [...TERMS.filter((t) => t !== first), ...TG]).slice(0, 2)
  const terms = [first, ...shuffle(rng, others)].map((t) => t(angle()))
  const cs = terms.map((_, i) => int(rng, 1, 5) * (i > 0 && rng() < 0.4 ? -1 : 1))
  const show = (t: Term, c: number, i: number) => {
    const sign = i === 0 ? '' : c < 0 ? ' - ' : ' + ', a = Math.abs(c)
    const body = a === 1 ? (t.sum && c < 0 ? `(${t.e})` : t.e) : t.sum ? `${a}(${t.e})` : `${a} \\cdot ${t.e}`
    return sign + body
  }
  const expr = terms.map((t, i) => show(t, cs[i], i)).join('')
  const ones = cs.map((c, i) => (i === 0 ? `${c}` : c < 0 ? ` - ${-c}` : ` + ${c}`)).join('')
  const total = cs.reduce((s, c) => s + c, 0)
  return {
    text: `Folosind relațiile dintre rapoartele trigonometrice ale aceluiași unghi și ale unghiurilor complementare, calculați: $${expr}$.`,
    solution: lines(...terms.map((t) => `${t.why}.`), `Expresia este egală cu $${ones} = ${total}$.`),
    verify: () => close(terms.reduce((s, t, i) => s + cs[i] * t.v, 0), total),
    noFig: true,
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 97, ex. 4 (and 5): one side and one ratio: the other sides, the perimeter and the area */
export function sideAndRatio(rng: Rng): Made {
  const [u, v, w] = primitive(rng, 30)
  const k = int(rng, 2, Math.max(2, Math.floor(60 / w)))
  const X = pick(rng, ['B', 'C'])
  const f = pick(rng, FS)
  const len: Record<string, number> = { [opp(X)]: u * k, [adj(X)]: v * k, BC: w * k }
  const [n, d] = sidesOf(f, opp(X), adj(X), 'BC')
  const S = pick(rng, [n, d]), T = S === n ? d : n
  const third = ['AB', 'AC', 'BC'].find((s) => s !== n && s !== d)!
  const r = frac(len[n], len[d])
  const find = S === n
    ? `$${T} = \\frac{${S}}{${tr(f, X)}} = ${len[S]} : ${r} = ${len[T]}$ cm`
    : `$${T} = ${S} \\cdot ${tr(f, X)} = ${len[S]} \\cdot ${r} = ${len[T]}$ cm`
  const pyth = third === 'BC'
    ? `$BC = \\sqrt{${len.AB ** 2} + ${len.AC ** 2}} = ${sq(len.BC ** 2)}$ cm`
    : `$${third} = \\sqrt{${len.BC ** 2} - ${len[third === 'AB' ? 'AC' : 'AB'] ** 2}} = ${sq(len[third] ** 2)}$ cm`
  const legs = S === 'BC' && rng() < 0.5
  const P = len.AB + len.AC + len.BC, A = (len.AB * len.AC) / 2
  const t = rightAt(len.AB, len.AC)
  return {
    text: legs
      ? `Să se afle lungimile catetelor unui triunghi dreptunghic $ABC$, $\\angle A = 90^\\circ$, în care se cunosc $BC = ${len.BC}$ cm și $${tr(f, X)} = ${r}$.`
      : `Aflați perimetrul și aria triunghiului dreptunghic $ABC$, $\\angle A = 90^\\circ$, dacă $${S} = ${len[S]}$ cm și $${tr(f, X)} = ${r}$.`,
    solution: lines(
      `$${tr(f, X)} = \\frac{${n}}{${d}}$, deci $\\frac{${n === S ? len[S] : n}}{${d === S ? len[S] : d}} = ${r}$ și ${find}.`,
      `Din teorema lui Pitagora: ${pyth}.`,
      legs ? '' : `$\\mathcal{P} = ${len.AB} + ${len.AC} + ${len.BC} = ${P}$ cm, $\\mathcal{A} = \\frac{AB \\cdot AC}{2} = \\frac{${len.AB} \\cdot ${len.AC}}{2} = ${fmt(A)}${cm2}$.`,
    ),
    verify: () => close(val(f, angleOf(t, X)), len[n] / len[d]) && close(dist(t.B, t.C), len.BC) && close(dist(t.A, t.B) + dist(t.B, t.C) + dist(t.C, t.A), P) && close(area(t.A, t.B, t.C), A),
    fig: rightFig(len.AB, len.AC),
  }
}

/** p. 98, ex. 6: an isosceles triangle, its base or its side and a ratio of a base angle: perimeter and area */
export function isoscelesRatio(rng: Rng): Made {
  const [m0, h0, b0] = primitive(rng, 30) // half the base, the height, the side, in units of t
  const k = int(rng, 1, Math.max(1, Math.floor(50 / b0)))
  const f = pick(rng, FS)
  const len: Record<string, number> = { BD: m0, AD: h0, AB: b0 }
  const [n, d] = sidesOf(f, 'AD', 'BD', 'AB')
  const third = ['AD', 'BD', 'AB'].find((s) => s !== n && s !== d)!
  const givenBase = rng() < 0.5
  const [m, h, b] = [m0 * k, h0 * k, b0 * k]
  const pyth = third === 'AB' ? `$AB = \\sqrt{(${m0}t)^2 + (${h0}t)^2} = ${b0}t$` : `$${third} = \\sqrt{(${b0}t)^2 - (${len[third === 'AD' ? 'BD' : 'AD']}t)^2} = ${len[third]}t$`
  const B: Pt = [-m, 0], C: Pt = [m, 0], A: Pt = [0, h], D: Pt = [0, 0]
  return {
    text: `În triunghiul isoscel $ABC$, $[AB] \\equiv [AC]$, se știe ${givenBase ? `$BC = ${2 * m}$ cm` : `$AB = ${b}$ cm`}, $${tr(f, 'B')} = ${frac(len[n], len[d])}$. Să se calculeze perimetrul și aria triunghiului.`,
    solution: lines(
      `Ducem înălțimea $AD$, $D \\in [BC]$; în triunghiul isoscel ea este și mediană, deci $BD = DC = \\frac{BC}{2}$.`,
      `În $\\triangle ADB$, dreptunghic în $D$: $${tr(f, 'B')} = \\frac{${n}}{${d}} = ${frac(len[n], len[d])}$, deci $${n} = ${len[n]}t$, $${d} = ${len[d]}t$ și, din teorema lui Pitagora, ${pyth}.`,
      givenBase ? `$BD = \\frac{${2 * m}}{2} = ${m}$ cm, deci $${m0}t = ${m}$, $t = ${k}$.` : `$${b0}t = ${b}$, deci $t = ${k}$.`,
      `$AB = AC = ${b}$ cm, $BC = ${2 * m}$ cm, $AD = ${h}$ cm.`,
      `$\\mathcal{P} = ${b} + ${b} + ${2 * m} = ${2 * b + 2 * m}$ cm, $\\mathcal{A} = \\frac{BC \\cdot AD}{2} = \\frac{${2 * m} \\cdot ${h}}{2} = ${m * h}${cm2}$.`,
    ),
    verify: () => close(dist(A, B), b) && close(dist(A, C), b) && close(val(f, ang(A, B, C)), len[n] / len[d]) && close(area(A, B, C), m * h) && close(dist(A, D), h),
    fig: plane({ A, B, C, D }, 190, { s: 'A-B-C-A A-D', ra: ['ADC'] }),
  }
}

/** p. 98, ex. 9: a ratio and the difference of two sides: the area */
export function ratioAndDifference(rng: Rng): Made {
  const [u, v, w] = primitive(rng, 30)
  const k = int(rng, 2, Math.max(2, Math.floor(60 / w)))
  const X = pick(rng, ['B', 'C'])
  const f = pick(rng, FS)
  const len: Record<string, number> = { [opp(X)]: u, [adj(X)]: v, BC: w }
  const [n, d] = sidesOf(f, opp(X), adj(X), 'BC')
  const third = ['AB', 'AC', 'BC'].find((s) => s !== n && s !== d)!
  const [s1, s2] = shuffle(rng, ['AB', 'AC', 'BC']).slice(0, 2).sort((p, q) => len[p] - len[q])
  const diff = (len[s2] - len[s1]) * k
  const askArea = rng() < 0.6
  const [AB, AC, BC] = [len.AB * k, len.AC * k, w * k]
  const pyth = third === 'BC' ? `$BC = \\sqrt{(${len.AB}t)^2 + (${len.AC}t)^2} = ${w}t$` : `$${third} = \\sqrt{(${w}t)^2 - (${len[third === 'AB' ? 'AC' : 'AB']}t)^2} = ${len[third]}t$`
  const t = rightAt(AB, AC)
  return {
    text: `Să se calculeze ${askArea ? 'aria' : 'perimetrul'} triunghiului $ABC$ dreptunghic în $A$ dacă $${tr(f, X)} = ${frac(len[n], len[d])}$ și lungimea laturii $${s1}$ este cu $${diff}$ cm mai mică decât lungimea laturii $${s2}$.`,
    solution: lines(
      `$${tr(f, X)} = \\frac{${n}}{${d}} = ${frac(len[n], len[d])}$, deci notăm $${n} = ${len[n]}t$, $${d} = ${len[d]}t$; din teorema lui Pitagora, ${pyth}.`,
      `$${s2} - ${s1} = ${len[s2]}t - ${len[s1]}t = ${len[s2] - len[s1] === 1 ? '' : len[s2] - len[s1]}t = ${diff}$${len[s2] - len[s1] === 1 ? '' : `, deci $t = ${k}$`}: $AB = ${AB}$ cm, $AC = ${AC}$ cm, $BC = ${BC}$ cm.`,
      askArea ? `$\\mathcal{A} = \\frac{AB \\cdot AC}{2} = \\frac{${AB} \\cdot ${AC}}{2} = ${fmt((AB * AC) / 2)}${cm2}$.` : `$\\mathcal{P} = ${AB} + ${AC} + ${BC} = ${AB + AC + BC}$ cm.`,
    ),
    verify: () => close(val(f, angleOf(t, X)), len[n] / len[d]) && close(dist(t[s2[0] as 'A'], t[s2[1] as 'B']) - dist(t[s1[0] as 'A'], t[s1[1] as 'B']), diff) && close(dist(t.B, t.C), BC),
    fig: rightFig(AB, AC),
  }
}

/** p. 98, ex. 10: sin C = sin B / k, so AC = k · AB; the hypotenuse gives the legs and the height */
export function ratioOfSines(rng: Rng): Made {
  const k = int(rng, 2, 3), a = int(rng, 2, 12) // k = 4, 5 squeeze D onto C in the figure
  const X = pick(rng, ['B', 'C']), Y = X === 'B' ? 'C' : 'B' // f X = f Y / k: the leg opposite to (sin) or next to (cos) X is the short one
  const f = pick(rng, ['sin', 'cos'] as F[])
  const short = f === 'sin' ? opp(X) : adj(X), long = short === 'AB' ? 'AC' : 'AB'
  const n = 1 + k * k
  const len: Record<string, number> = { [short]: a, [long]: k * a }
  const BCt = surd(a, 1, n), AD = surd(k * a, n, n)
  const t = rightAt(len.AB, len.AC)
  const D = foot(t.A, t.B, t.C)
  const [sn] = sidesOf(f, opp(X), adj(X), 'BC'), [ln] = sidesOf(f, opp(Y), adj(Y), 'BC')
  return {
    text: `Să se calculeze lungimea înălțimii $AD$ a triunghiului dreptunghic $ABC$, $\\angle A = 90^\\circ$, $D \\in [BC]$, dacă $${tr(f, X)} = \\frac{${tr(f, Y)}}{${k}}$ și $BC = ${BCt}$ cm.`,
    solution: lines(
      `$${tr(f, X)} = \\frac{${sn}}{BC}$ și $${tr(f, Y)} = \\frac{${ln}}{BC}$, deci $\\frac{${sn}}{BC} = \\frac{${ln}}{${k} \\cdot BC}$, adică $${long} = ${k} \\cdot ${short}$.`,
      `Din teorema lui Pitagora: $BC^2 = ${short}^2 + ${k * k} \\cdot ${short}^2 = ${n} \\cdot ${short}^2$, deci $${short}^2 = \\frac{${a * a * n}}{${n}} = ${a * a}$, $${short} = ${a}$ cm și $${long} = ${k * a}$ cm.`,
      `$AD = \\frac{AB \\cdot AC}{BC} = \\frac{${a} \\cdot ${k * a}}{${BCt}} = ${AD}$ cm.`,
    ),
    verify: () => close(val(f, angleOf(t, X)), val(f, angleOf(t, Y)) / k) && close(dist(t.B, t.C), a * Math.sqrt(n)) && close(dist(t.A, D), sv(k * a, n, n)),
    fig: plane({ ...t, D }, 190, { s: 'A-B-C-A A-D', ra: ['BAC', 'ADC'] }),
  }
}

/** p. 99, ex. 24: three sides, the converse of Pythagoras, the height on the hypotenuse and two ratios */
export function converseAndRatios(rng: Rng): Made {
  const [a, b, c] = rightTriangle(rng, 60)
  const [R, P, Q] = shuffle(rng, ['A', 'B', 'C']) // the right angle at R, legs RP = a, RQ = b
  const nm = (x: string, y: string) => [x, y].sort().join('')
  const len: Record<string, number> = { [nm(R, P)]: a, [nm(R, Q)]: b, [nm(P, Q)]: c }
  const [f1, f2] = [pick(rng, FS), pick(rng, FS)]
  const E = 'E'
  const [n1, d1] = sidesOf(f1, nm(R, Q), nm(R, P), nm(P, Q))
  const [n2, d2] = sidesOf(f2, nm(R, P), nm(R, Q), nm(P, Q))
  const pt: Record<string, Pt> = { [R]: [0, 0], [P]: [a, 0], [Q]: [0, b] }
  const h = foot(pt[R], pt[P], pt[Q])
  return {
    text: `În triunghiul $ABC$ se cunosc laturile $AB = ${len.AB}$ cm, $AC = ${len.AC}$ cm, $BC = ${len.BC}$ cm. Să se afle lungimea înălțimii $${R}${E}$, $${E} \\in [${nm(P, Q)}]$, $${tr(f1, P)}$ și $${tr(f2, Q)}$.`,
    solution: lines(
      `$${nm(R, P)}^2 + ${nm(R, Q)}^2 = ${a * a} + ${b * b} = ${c * c} = ${nm(P, Q)}^2$, deci, din reciproca teoremei lui Pitagora, triunghiul este dreptunghic în $${R}$.`,
      `$${R}${E} = \\frac{${nm(R, P)} \\cdot ${nm(R, Q)}}{${nm(P, Q)}} = \\frac{${a} \\cdot ${b}}{${c}} = ${frac(a * b, c)}$ cm.`,
      `$${tr(f1, P)} = \\frac{${n1}}{${d1}} = ${ratio(len[n1], len[d1])}$, $${tr(f2, Q)} = \\frac{${n2}}{${d2}} = ${ratio(len[n2], len[d2])}$.`,
    ),
    verify: () => close(dist(pt.A, pt.B), len.AB) && close(dist(pt.A, pt.C), len.AC) && close(dist(pt.B, pt.C), len.BC) && close(dist(pt[R], h), (a * b) / c)
      && close(val(f1, ang(pt[R], pt[P], pt[Q])), len[n1] / len[d1]) && close(val(f2, ang(pt[R], pt[Q], pt[P])), len[n2] / len[d2]),
    noFig: true,
  }
}

/** right triangles with whole sides, by one leg: leg → the other legs */
const BY_LEG = (() => {
  const m = new Map<number, number[]>()
  for (let h = 3; h <= 40; h++) for (let p = 3; p <= 60; p++) if (Number.isInteger(Math.hypot(h, p))) m.set(h, [...(m.get(h) ?? []), p])
  return [...m].filter(([, ps]) => ps.length >= 2)
})()

/** p. 99, ex. 25 and 26: three sides of an acute triangle, the height from A, the ratios of B and C, the area */
export function obliqueHeight(rng: Rng): Made {
  let h: number, p: number, q: number
  do {
    const [hh, ps] = pick(rng, BY_LEG)
    ;[h, p, q] = [hh, pick(rng, ps), pick(rng, ps)]
  } while (p === q || h < 0.25 * (p + q) || p + q > 70)
  const [AB, AC, BC] = [Math.hypot(h, p), Math.hypot(h, q), p + q]
  const B: Pt = [0, 0], C: Pt = [BC, 0], A: Pt = [p, h], E: Pt = [p, 0]
  const len: Record<string, number> = { AE: h, BE: p, EC: q, AB, AC }
  const [f1, f2] = [pick(rng, FS), pick(rng, FS)]
  const [n1, d1] = sidesOf(f1, 'AE', 'BE', 'AB')
  const [n2, d2] = sidesOf(f2, 'AE', 'EC', 'AC')
  const withHeight = rng() < 0.5
  const steps = [
    `${withHeight ? 'Fie' : 'Ducem'} $AE \\perp BC$, $E \\in [BC]$, și notăm $BE = x$, $EC = ${BC} - x$.`,
    `Din teorema lui Pitagora în triunghiurile $ABE$ și $ACE$: $AE^2 = ${AB}^2 - x^2 = ${AC}^2 - (${BC} - x)^2$, adică $${AB * AB} - x^2 = ${AC * AC} - ${BC * BC} + ${2 * BC}x - x^2$, deci $${2 * BC}x = ${AB * AB - AC * AC + BC * BC}$ și $x = ${p}$ cm.`,
    `$EC = ${q}$ cm, $AE = \\sqrt{${AB * AB} - ${p * p}} = ${sq(h * h)}$ cm, $\\mathcal{A} = \\frac{BC \\cdot AE}{2} = \\frac{${BC} \\cdot ${h}}{2} = ${fmt((BC * h) / 2)}${cm2}$.`,
  ]
  const r1 = `$${tr(f1, 'B')} = \\frac{${n1}}{${d1}} = ${ratio(len[n1], len[d1])}$`, r2 = `$${tr(f2, 'C')} = \\frac{${n2}}{${d2}} = ${ratio(len[n2], len[d2])}$`
  const ok = () => close(dist(A, B), AB) && close(dist(A, C), AC) && close(area(A, B, C), (BC * h) / 2) && close(val(f1, ang(A, B, C)), len[n1] / len[d1]) && close(val(f2, ang(A, C, B)), len[n2] / len[d2])
  if (withHeight) {
    return {
      text: `În $\\triangle ABC$ se cunosc $AB = ${AB}$ cm, $AC = ${AC}$ cm, $BC = ${BC}$ cm. Aflați aria triunghiului, $${tr(f2, 'C')}$ și înălțimea $AE$, $E \\in [BC]$.`,
      solution: lines(...steps, `În $\\triangle AEC$, dreptunghic în $E$: ${r2}.`),
      verify: ok,
      fig: plane({ A, B, C, E }, 220, { s: 'A-B-C-A A-E', ra: ['AEC'] }),
    }
  }
  return {
    text: `Să se afle $${tr(f1, 'B')}$, $${tr(f2, 'C')}$ și aria triunghiului $ABC$ dacă lungimile laturilor sale sunt $AB = ${AB}$ cm, $BC = ${BC}$ cm și $AC = ${AC}$ cm.`,
    solution: lines(...steps, `În $\\triangle ABE$, dreptunghic în $E$: ${r1}; în $\\triangle AEC$: ${r2}.`),
    verify: ok,
    fig: plane({ A, B, C }, 220, { s: 'A-B-C-A' }),
  }
}

/** p. 98, ex. 22: sin B = p/q and the area of a right triangle: its perimeter */
export function ratioAndArea(rng: Rng): Made {
  const [p, q] = pick(rng, [[1, 3], [1, 4], [2, 3], [1, 5], [2, 5], [3, 4], [3, 5], [4, 5], [3, 7]])
  const [s, r] = rootParts(q * q - p * p)
  const tt = int(rng, 1, 6)
  const X = pick(rng, ['B', 'C'])
  const f = pick(rng, ['sin', 'cos'] as F[])
  const near = f === 'sin' ? opp(X) : adj(X), far = near === 'AB' ? 'AC' : 'AB'
  // near = p x, BC = q x, far = s√r x, with x = tt√r
  const len: Record<string, number> = { [near]: p * tt * Math.sqrt(r), BC: q * tt * Math.sqrt(r), [far]: s * r * tt }
  const A = surd(p * s * r * tt * tt, 2, r)
  const x = surd(tt, 1, r)
  const P = r === 1 ? `${(p + q + s) * tt}` : `${s * r * tt} + ${surd((p + q) * tt, 1, r)}`
  const t = rightAt(len.AB, len.AC)
  return {
    text: `În triunghiul dreptunghic $ABC$ ($\\angle A = 90^\\circ$) cu $${tr(f, X)} = ${frac(p, q)}$ se cunoaște aria, de $${A}${cm2}$. Aflați perimetrul triunghiului.`,
    solution: lines(
      `$${tr(f, X)} = \\frac{${near}}{BC} = ${frac(p, q)}$, deci notăm $${near} = ${p === 1 ? '' : p}x$ și $BC = ${q}x$, $x > 0$.`,
      `Din teorema lui Pitagora: $${far} = \\sqrt{${q * q}x^2 - ${p * p}x^2} = ${surd(s, 1, r)}x$.`,
      `$\\mathcal{A} = \\frac{AB \\cdot AC}{2} = \\frac{${p === 1 ? '' : p}x \\cdot ${surd(s, 1, r)}x}{2} = ${surd(p * s, 2, r)}x^2 = ${A}$, deci $x^2 = ${tt * tt * r}$ și $x = ${x}$ cm.`,
      `$${near} = ${surd(p * tt, 1, r)}$ cm, $BC = ${surd(q * tt, 1, r)}$ cm, $${far} = ${s * r * tt}$ cm, iar $\\mathcal{P} = ${P}$ cm.`,
    ),
    verify: () => close(val(f, angleOf(t, X)), p / q) && close(area(t.A, t.B, t.C), sv(p * s * r * tt * tt, 2, r))
      && close(dist(t.A, t.B) + dist(t.B, t.C) + dist(t.C, t.A), r === 1 ? (p + q + s) * tt : s * r * tt + sv((p + q) * tt, 1, r)),
    fig: rightFig(len.AB, len.AC),
  }
}

/** p. 99, ex. 27–31: the rhombus, its diagonals perpendicular and halved, with a ratio of one of its angles */
export function rhombusRatio(rng: Rng): Made {
  const [u, v, w] = primitive(rng, 30) // AO, BO, AB in units of k
  const k = int(rng, 1, Math.max(1, Math.floor(40 / w)))
  const [AO, BO, L] = [u * k, v * k, w * k]
  const O: Pt = [0, 0], A: Pt = [-AO, 0], C: Pt = [AO, 0], B: Pt = [0, -BO], D: Pt = [0, BO]
  const S = 2 * AO * BO
  const fig = plane({ A, B, C, D, O }, 200, { s: 'A-B-C-D-A A-C B-D', ra: ['AOB'] })
  const props = 'Diagonalele rombului sunt perpendiculare și se înjumătățesc în $O$.'
  const kind = int(rng, 0, 4)
  if (kind === 0) { // ex. 27
    return {
      text: `Fie $ABCD$ un romb cu $AC = ${2 * AO}$ cm și $BD = ${2 * BO}$ cm. Aflați $\\sin(\\angle ABC)$.`,
      solution: lines(
        `${props} În $\\triangle AOB$, dreptunghic în $O$: $AB = \\sqrt{${AO}^2 + ${BO}^2} = ${sq(L * L)}$ cm.`,
        `$\\mathcal{A}_{ABCD} = \\frac{AC \\cdot BD}{2} = \\frac{${2 * AO} \\cdot ${2 * BO}}{2} = ${S}${cm2}$. Fie $AH \\perp BC$, $H \\in BC$: $\\mathcal{A}_{ABCD} = BC \\cdot AH$, deci $AH = \\frac{${S}}{${L}} = ${frac(S, L)}$ cm.`,
        `În $\\triangle ABH$, dreptunghic în $H$: $\\sin(\\angle ABC) = \\frac{AH}{AB} = ${frac(S, L)} : ${L} = ${frac(S, L * L)}$.`,
      ),
      verify: () => close(Math.sin(ang(A, B, C)), S / (L * L)) && close(dist(A, B), L),
      fig,
    }
  }
  if (kind === 1) { // ex. 28
    const sA = frac(2 * u * v, w * w)
    return {
      text: `Să se afle aria rombului $ABCD$ în care se cunosc $AB = ${L}$ cm și $\\sin(\\angle A) = ${sA}$.`,
      solution: lines(
        `Fie $DH \\perp AB$, $H \\in AB$. În $\\triangle ADH$, dreptunghic în $H$: $\\sin(\\angle A) = \\frac{DH}{AD}$, deci $DH = ${L} \\cdot ${sA} = ${frac(S, L)}$ cm.`,
        `$\\mathcal{A}_{ABCD} = AB \\cdot DH = ${L} \\cdot ${frac(S, L)} = ${S}${cm2}$.`,
      ),
      verify: () => close(Math.sin(ang(D, A, B)), (2 * u * v) / (w * w)) && close(area(A, B, C, D), S),
      fig,
    }
  }
  if (kind === 2) { // ex. 29
    return {
      text: `Să se afle aria rombului $ABCD$ în care $AC = ${2 * AO}$ cm și $\\cos(\\angle ABD) = ${frac(v, w)}$.`,
      solution: lines(
        `${props} În $\\triangle AOB$, dreptunghic în $O$: $\\cos(\\angle ABO) = \\frac{BO}{AB} = ${frac(v, w)}$, deci notăm $BO = ${v}t$, $AB = ${w}t$, iar din teorema lui Pitagora $AO = \\sqrt{${w * w}t^2 - ${v * v}t^2} = ${u}t$.`,
        `$AO = \\frac{AC}{2} = ${AO}$ cm, deci $t = ${k}$, $BO = ${BO}$ cm și $BD = ${2 * BO}$ cm.`,
        `$\\mathcal{A}_{ABCD} = \\frac{AC \\cdot BD}{2} = \\frac{${2 * AO} \\cdot ${2 * BO}}{2} = ${S}${cm2}$.`,
      ),
      verify: () => close(Math.cos(ang(A, B, D)), v / w) && close(area(A, B, C, D), S),
      fig,
    }
  }
  if (kind === 3) { // ex. 30
    return {
      text: `Să se afle lungimea laturii rombului $ABCD$ dacă aria lui este $${S}${cm2}$ și $\\operatorname{tg}(\\angle ADB) = ${frac(u, v)}$.`,
      solution: lines(
        `${props} În $\\triangle AOD$, dreptunghic în $O$: $\\operatorname{tg}(\\angle ADO) = \\frac{AO}{DO} = ${frac(u, v)}$, deci notăm $AO = ${u}t$, $DO = ${v}t$.`,
        `$\\mathcal{A}_{ABCD} = \\frac{AC \\cdot BD}{2} = \\frac{${2 * u}t \\cdot ${2 * v}t}{2} = ${2 * u * v}t^2 = ${S}$, deci $t^2 = ${k * k}$, $t = ${k}$: $AO = ${AO}$ cm, $DO = ${BO}$ cm.`,
        `Din teorema lui Pitagora: $AD = \\sqrt{${AO}^2 + ${BO}^2} = ${sq(L * L)}$ cm.`,
      ),
      verify: () => close(Math.tan(ang(A, D, B)), u / v) && close(area(A, B, C, D), S) && close(dist(A, D), L),
      fig,
    }
  }
  return { // ex. 31
    text: `Să se afle aria rombului $ABCD$ dacă se știe $AB = ${L}$ cm și $\\operatorname{tg}(\\angle ACD) = ${frac(v, u)}$.`,
    solution: lines(
      `${props} În $\\triangle COD$, dreptunghic în $O$: $\\operatorname{tg}(\\angle OCD) = \\frac{OD}{OC} = ${frac(v, u)}$, deci notăm $OD = ${v}t$, $OC = ${u}t$, iar din teorema lui Pitagora $CD = ${w}t$.`,
      `$CD = AB = ${L}$ cm, deci $t = ${k}$: $OC = ${AO}$ cm, $OD = ${BO}$ cm, $AC = ${2 * AO}$ cm, $BD = ${2 * BO}$ cm.`,
      `$\\mathcal{A}_{ABCD} = \\frac{AC \\cdot BD}{2} = \\frac{${2 * AO} \\cdot ${2 * BO}}{2} = ${S}${cm2}$.`,
    ),
    verify: () => close(Math.tan(ang(A, C, D)), v / u) && close(area(A, B, C, D), S) && close(dist(C, D), L),
    fig,
  }
}

/** p. 98, ex. 15 and 23: the height of a right or isosceles trapezoid and a ratio of the angle at the big base */
export function trapezoidRatio(rng: Rng): Made {
  const [e0, h0, c0] = primitive(rng, 30) // the projection of the leg, the height, the leg, in units of t
  const k = int(rng, 1, 3)
  const [e, h, c] = [e0 * k, h0 * k, c0 * k]
  const x = int(rng, 2, 16) // the small base AB
  const kind = int(rng, 0, 2)
  const kt = (n: number) => `${n === 1 ? '' : n}t`
  if (kind < 2) { // ex. 15: right trapezoid, A = D = 90°, BE ⊥ DC
    const D: Pt = [0, 0], C: Pt = [x + e, 0], A: Pt = [0, h], B: Pt = [x, h], E: Pt = [x, 0]
    const m = x + e / 2, P = x + (x + e) + c + h
    const tg = kind === 0
    const r = tg ? frac(h0, e0) : frac(e0, c0)
    return {
      text: `În trapezul dreptunghic $ABCD$, $AB \\parallel CD$, $\\angle A = \\angle D = 90^\\circ$, se cunosc lungimea liniei mijlocii, de $${fmt(m)}$ cm, ${tg ? `$BC = ${c}$ cm și $\\operatorname{tg}(\\angle C) = ${r}$` : `$AD = ${h}$ cm și $\\cos(\\angle C) = ${r}$`}. Să se afle perimetrul trapezului.`,
      solution: lines(
        `Ducem $BE \\perp DC$, $E \\in [DC]$; $ABED$ este dreptunghi, deci $BE = AD$ și $DE = AB$.`,
        tg
          ? `În $\\triangle BEC$, dreptunghic în $E$: $\\operatorname{tg} C = \\frac{BE}{EC} = ${r}$, deci notăm $BE = ${kt(h0)}$, $EC = ${kt(e0)}$, iar din teorema lui Pitagora $BC = ${kt(c0)} = ${c}$, $t = ${k}$: $BE = ${h}$ cm, $EC = ${e}$ cm.`
          : `În $\\triangle BEC$, dreptunghic în $E$: $\\cos C = \\frac{EC}{BC} = ${r}$, deci notăm $EC = ${kt(e0)}$, $BC = ${kt(c0)}$, iar din teorema lui Pitagora $BE = ${kt(h0)}$. Cum $BE = AD = ${h}$, $t = ${k}$: $EC = ${e}$ cm, $BC = ${c}$ cm.`,
        `$AB + DC = 2 \\cdot ${fmt(m)} = ${2 * m}$ și $DC - AB = EC = ${e}$, deci $DC = ${x + e}$ cm și $AB = ${x}$ cm.`,
        `$\\mathcal{P} = AB + BC + CD + DA = ${x} + ${c} + ${x + e} + ${h} = ${P}$ cm.`,
      ),
      verify: () => close((dist(A, B) + dist(D, C)) / 2, m) && close(dist(B, C), c) && close(tg ? Math.tan(ang(B, C, D)) : Math.cos(ang(B, C, D)), tg ? h0 / e0 : e0 / c0) && close(dist(A, B) + dist(B, C) + dist(C, D) + dist(D, A), P),
      fig: plane({ A, B, C, D, E }, 210, { s: 'A-B-C-D-A', d: 'B-E', ra: ['ADC', 'BEC'] }),
    }
  }
  // ex. 23: isosceles trapezoid, AB the small base, AE ⊥ DC
  const D: Pt = [0, 0], C: Pt = [2 * e + x, 0], A: Pt = [e, h], B: Pt = [e + x, h], E: Pt = [e, 0]
  const P = 2 * x + 2 * e + 2 * c
  return {
    text: `Să se afle perimetrul trapezului isoscel $ABCD$, $AB \\parallel CD$, dacă se cunosc $AB = ${x}$ cm, $DC = ${x + 2 * e}$ cm și $\\sin(\\angle D) = ${frac(h0, c0)}$.`,
    solution: lines(
      `Ducem $AE \\perp DC$, $E \\in [DC]$. Trapezul fiind isoscel, $DE = \\frac{DC - AB}{2} = \\frac{${x + 2 * e} - ${x}}{2} = ${e}$ cm.`,
      `În $\\triangle AED$, dreptunghic în $E$: $\\sin D = \\frac{AE}{AD} = ${frac(h0, c0)}$, deci notăm $AE = ${kt(h0)}$, $AD = ${kt(c0)}$; din teorema lui Pitagora $DE = ${kt(e0)} = ${e}$, deci $t = ${k}$ și $AD = ${c}$ cm.`,
      `$\\mathcal{P} = AB + DC + 2 \\cdot AD = ${x} + ${x + 2 * e} + 2 \\cdot ${c} = ${P}$ cm.`,
    ),
    verify: () => close(dist(A, D), dist(B, C)) && close(Math.sin(ang(A, D, C)), h0 / c0) && close(dist(A, B) + dist(B, C) + dist(C, D) + dist(D, A), P),
    fig: plane({ A, B, C, D, E }, 210, { s: 'A-B-C-D-A', d: 'A-E', ra: ['AEC'] }),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 98, ex. 11: cos B = tg C / k, so BC = k · AC; one leg with a radical gives the perimeter */
export function cosOverTan(rng: Rng): Made {
  const k = int(rng, 2, 5), a = int(rng, 2, 10)
  const X = pick(rng, ['B', 'C']), Y = X === 'B' ? 'C' : 'B'
  const cosTg = rng() < 0.5 // cos X = tg Y / k, or sin X = ctg Y / k
  const [f, g]: [F, F] = cosTg ? ['cos', 'tg'] : ['sin', 'ctg']
  const s = cosTg ? opp(X) : adj(X), gv = s === 'AB' ? 'AC' : 'AB' // BC = k · s, gv = s √(k² − 1)
  const [fn] = sidesOf(f, opp(X), adj(X), 'BC'), [gn, gd] = sidesOf(g, opp(Y), adj(Y), 'BC')
  const G = surd(a, 1, k * k - 1)
  const len: Record<string, number> = { [s]: a, [gv]: a * Math.sqrt(k * k - 1) }
  const t = rightAt(len.AB, len.AC)
  return {
    text: `Să se afle perimetrul $\\triangle ABC$, cu $\\angle A = 90^\\circ$, dacă $${tr(f, X)} = \\frac{${tr(g, Y)}}{${k}}$ și $${gv} = ${G}$ cm.`,
    solution: lines(
      `$${tr(f, X)} = \\frac{${fn}}{BC}$ și $${tr(g, Y)} = \\frac{${gn}}{${gd}}$, deci $\\frac{${fn}}{BC} = \\frac{${gn}}{${k} \\cdot ${s}}$, adică $BC = ${k} \\cdot ${s}$.`,
      `Din teorema lui Pitagora: $${gv}^2 = BC^2 - ${s}^2 = ${k * k} \\cdot ${s}^2 - ${s}^2 = ${k * k - 1} \\cdot ${s}^2$, deci $${s}^2 = \\frac{${a * a * (k * k - 1)}}{${k * k - 1}} = ${a * a}$, $${s} = ${a}$ cm și $BC = ${k * a}$ cm.`,
      `$\\mathcal{P} = ${a} + ${k * a} + ${G} = ${(k + 1) * a} + ${G}$ cm.`,
    ),
    verify: () => close(val(f, angleOf(t, X)), val(g, angleOf(t, Y)) / k) && close(dist(t.A, t.B) + dist(t.B, t.C) + dist(t.C, t.A), (k + 1) * a + sv(a, 1, k * k - 1)),
    fig: rightFig(len.AB, len.AC),
  }
}

/** p. 99, ex. 33: the ratios of the angle at the apex of an isosceles triangle, through the height from B */
export function isoscelesApex(rng: Rng): Made {
  let b: number, m: number
  do [b, m] = [int(rng, 5, 40), int(rng, 2, 20)]; while (b * b <= 2 * m * m || 2 * m * m < 0.3 * b * b || rootParts(b * b - m * m)[0] === 1)
  const [s, r] = rootParts(b * b - m * m)
  const h = surd(s, 1, r)
  const q = b * b - 2 * m * m
  const all: Record<'sin' | 'cos' | 'tg', [string, number]> = {
    sin: [surd(2 * m * s, b * b, r), sv(2 * m * s, b * b, r)],
    cos: [frac(q, b * b), q / (b * b)],
    tg: [surd(2 * m * s, q, r), sv(2 * m * s, q, r)],
  }
  const ask = shuffle(rng, ['sin', 'cos', 'tg'] as const).slice(0, rng() < 0.5 ? 1 : 2) as ('sin' | 'cos' | 'tg')[]
  const A: Pt = [0, Math.sqrt(b * b - m * m)], B: Pt = [-m, 0], C: Pt = [m, 0]
  const BE = surd(2 * m * s, b, r)
  const name = { sin: 'BE}{AB', cos: 'AE}{AB', tg: 'BE}{AE' }
  return {
    text: `Fie $\\triangle ABC$ isoscel, $AB = AC = ${b}$ cm, $BC = ${2 * m}$ cm. Aflați ${ask.map((f) => `$${tr(f, 'A')}$`).join(' și ')}.`,
    solution: lines(
      `Ducem $AD \\perp BC$, $D \\in [BC]$; triunghiul fiind isoscel, $BD = ${m}$ cm, iar din teorema lui Pitagora $AD = \\sqrt{${b * b} - ${m * m}} = ${sq(b * b - m * m)}$ cm.`,
      `$\\mathcal{A}_{ABC} = \\frac{BC \\cdot AD}{2} = \\frac{${2 * m} \\cdot ${h}}{2} = ${surd(m * s, 1, r)}${cm2}$.`,
      `Ducem $BE \\perp AC$, $E \\in [AC]$: $BE = \\frac{2\\mathcal{A}_{ABC}}{AC} = ${gcd(2 * m * s, b) === 1 ? '' : `\\frac{${surd(2 * m * s, 1, r)}}{${b}} = `}${BE}$ cm.`,
      `În $\\triangle ABE$, dreptunghic în $E$: $AE = \\sqrt{AB^2 - BE^2} = \\sqrt{${b * b} - ${frac(4 * m * m * s * s * r, b * b)}} = ${frac(q, b)}$ cm.`,
      `${ask.map((f) => `$${tr(f, 'A')} = \\frac{${name[f]}} = ${all[f][0]}$`).join(', ')}.`,
    ),
    verify: () => close(dist(A, B), b) && ask.every((f) => close(val(f, ang(B, A, C)), all[f][1])),
    fig: plane({ A, B, C }, 180, { s: 'A-B-C-A' }),
  }
}

/** p. 98, ex. 8 and 16: a triangle with the angles 45°, 60°, 75° and one side: the height from the 75° vertex, the area */
export function angles456075(rng: Rng): Made {
  const tt = int(rng, 1, 12), r = pick(rng, [1, 2, 3])
  const g = surd(tt, 1, r) // the given side, g² = tt² r
  const g2 = tt * tt * r
  const opp60 = rng() < 0.5 // the given side is opposite the 60° angle (else opposite 45°)
  const book16 = rng() < 0.4
  const [V45, V60, V75] = book16 ? ['A', 'B', 'C'] : shuffle(rng, ['A', 'B', 'C'])
  const H = 'H'
  // the height h = V75 H, V45 H = h, V60 H = h / √3
  const h2 = opp60 ? g2 / 2 : (3 * g2) / 4 // h²
  const [hs, hr] = rootParts(opp60 ? 2 * g2 : 3 * g2), hT = surd(hs, 2, hr) // h = √(2g²)/2 or √(3g²)/2
  const [ps, pr] = rootParts(opp60 ? 6 * g2 : g2), pT = opp60 ? surd(ps, 6, pr) : surd(ps, 2, pr) // V60 H
  const [cn, cd] = [g2, opp60 ? 12 : 8]
  const g0 = gcd(cn, cd), [n, d] = [cn / g0, cd / g0]
  const areaT = d === 1 ? `${n === 1 ? '' : n}(3 + \\sqrt{3})` : `\\frac{${n === 1 ? '' : n}(3 + \\sqrt{3})}{${d}}`
  const sideName = (x: string, y: string) => [x, y].sort().join('')
  const known = opp60 ? sideName(V45, V75) : sideName(V60, V75)
  const angles = `$\\angle ${V45} = 45^\\circ$, $\\angle ${V60} = 60^\\circ$, $\\angle ${V75} = 75^\\circ$`
  const head = book16
    ? `Unghiurile sunt $15^\\circ \\cdot n$, $15^\\circ \\cdot (n + 1)$, $15^\\circ \\cdot (n + 2)$: diferența dintre cel mai mare și cel mai mic este $2 \\cdot 15^\\circ = 30^\\circ$, iar suma $15^\\circ \\cdot (3n + 3) = 180^\\circ$ dă $n = 3$. Unghiurile sunt $45^\\circ$, $60^\\circ$, $75^\\circ$; fie ${angles}. Latura ${opp60 ? 'mijlocie' : 'cea mai mică'} este cea opusă unghiului de $${opp60 ? 60 : 45}^\\circ$: $${known} = ${g}$ cm.`
    : `$\\angle ${V60} = 180^\\circ - 75^\\circ - 45^\\circ = 60^\\circ$.`
  const P: Record<string, Pt> = {}
  const hv = Math.sqrt(h2)
  P[V45] = [0, 0]; P[V60] = [hv + hv / Math.sqrt(3), 0]; P[V75] = [hv, hv]
  const fig = plane(P, 200, { s: 'A-B-C-A' })
  const steps = [
    head,
    `Ducem $${V75}${H} \\perp ${sideName(V45, V60)}$, $${H} \\in [${sideName(V45, V60)}]$; unghiurile $${V45}$ și $${V60}$ sunt ascuțite.`,
    opp60
      ? `În $\\triangle ${V75}${H}${V45}$, dreptunghic în $${H}$, $\\angle ${V45} = 45^\\circ$, deci el este isoscel: $${V75}${H} = ${V45}${H} = ${known} \\cdot \\sin 45^\\circ = ${g} \\cdot \\frac{\\sqrt{2}}{2} = ${hT}$ cm.`
      : `În $\\triangle ${V75}${H}${V60}$, dreptunghic în $${H}$: $${V60}${H} = ${known} \\cdot \\cos 60^\\circ = ${pT}$ cm și $${V75}${H} = ${known} \\cdot \\sin 60^\\circ = ${g} \\cdot \\frac{\\sqrt{3}}{2} = ${hT}$ cm.`,
    opp60
      ? `În $\\triangle ${V75}${H}${V60}$, dreptunghic în $${H}$: $\\operatorname{tg} 60^\\circ = \\frac{${V75}${H}}{${V60}${H}}$, deci $${V60}${H} = \\frac{${hT}}{\\sqrt{3}} = ${pT}$ cm.`
      : `În $\\triangle ${V75}${H}${V45}$, dreptunghic isoscel ($\\angle ${V45} = 45^\\circ$): $${V45}${H} = ${V75}${H} = ${hT}$ cm.`,
    `$${sideName(V45, V60)} = ${hT} + ${pT}$ cm, iar $\\mathcal{A} = \\frac{${sideName(V45, V60)} \\cdot ${V75}${H}}{2} = \\frac{(${hT} + ${pT}) \\cdot ${hT}}{2} = ${areaT}${cm2}$.`,
  ]
  const verify = () => close(ang(P[V60], P[V45], P[V75]), Math.PI / 4) && close(ang(P[V45], P[V60], P[V75]), Math.PI / 3)
    && close(dist(P[known[0]], P[known[1]]), sv(tt, 1, r)) && close(area(P.A, P.B, P.C), (n / d) * (3 + Math.sqrt(3)))
  if (book16) {
    return {
      text: `Unghiurile unui triunghi sunt direct proporționale cu trei numere consecutive, iar diferența dintre cel mai mare și cel mai mic dintre ele este de $30^\\circ$. Dacă latura ${opp60 ? 'de lungime mijlocie' : 'cea mai mică'} are $${g}$ cm, aflați aria triunghiului.`,
      solution: lines(...steps),
      verify,
      noFig: true,
    }
  }
  return {
    text: `În $\\triangle ABC$ oarecare se știe $\\angle ${V75} = 75^\\circ$, $\\angle ${V45} = 45^\\circ$ și $${known} = ${g}$ cm. Să se afle aria triunghiului.`,
    solution: lines(...steps),
    verify,
    fig,
  }
}

/** p. 99, ex. 43 and 44: a rectangle and a right isosceles triangle on one of its sides */
export function rectangleIsosceles(rng: Rng): Made {
  const a = int(rng, 2, 10)
  if (rng() < 0.5) { // ex. 43: BC = k · AB, E on the side of A, D, beyond AD
    const k = int(rng, 3, 6)
    const B: Pt = [0, 0], C: Pt = [k * a, 0], D: Pt = [k * a, a], A: Pt = [0, a], E: Pt = [(k * a) / 2, (k * a) / 2]
    const nn = k * k + (k - 2) ** 2
    const [s, r] = rootParts(nn)
    const AE = surd(a * s, 2, r)
    const f = pick(rng, ['sin', 'cos', 'tg'] as F[])
    const res = f === 'sin' ? surd(k - 2, s * r, r) : f === 'cos' ? surd(k, s * r, r) : frac(k - 2, k)
    const num = f === 'sin' ? (k - 2) / (s * Math.sqrt(r)) : f === 'cos' ? k / (s * Math.sqrt(r)) : (k - 2) / k
    const [n, dn] = sidesOf(f, 'EF', 'AF', 'AE')
    const lens: Record<string, string> = { EF: fmt(((k - 2) * a) / 2), AF: fmt((k * a) / 2), AE }
    return {
      text: `Fie dreptunghiul $ABCD$ cu $AB = ${a}$ cm și $BC = ${k * a}$ cm. Se alege punctul $E$ de aceeași parte a dreptei $BC$ cu punctele $A$ și $D$ astfel încât $\\triangle BEC$ să fie dreptunghic isoscel de bază $BC$. Să se calculeze $${tr(f, 'EAD')}$.`,
      solution: lines(
        `Fie $M$ mijlocul lui $[BC]$. În triunghiul dreptunghic isoscel $BEC$, mediana $EM$ este și înălțime, iar $EM = \\frac{BC}{2} = ${fmt((k * a) / 2)}$ cm $> AB$, deci $E$ este dincolo de $AD$.`,
        `$EM \\perp AD$; fie $EM \\cap AD = \\{F\\}$: $AF = BM = ${fmt((k * a) / 2)}$ cm, $FM = AB = ${a}$ cm, $EF = ${fmt((k * a) / 2)} - ${a} = ${fmt(((k - 2) * a) / 2)}$ cm.`,
        `În $\\triangle AFE$, dreptunghic în $F$: $AE = \\sqrt{AF^2 + EF^2} = ${AE}$ cm.`,
        `$${tr(f, 'EAD')} = \\frac{${n}}{${dn}} = \\frac{${lens[n]}}{${lens[dn]}} = ${res}$.`,
      ),
      verify: () => close(dist(E, B), dist(E, C)) && close(ang(B, E, C), Math.PI / 2) && close(val(f, ang(E, A, D)), num) && close(dist(A, E), sv(a * s, 2, r)),
      fig: plane({ A, B, C, D, E }, 190, { s: 'A-B-C-D-A B-E-C A-E', ra: ['BEC'] }),
    }
  }
  // ex. 44: AD = k · AB, AED right isosceles outside, on AD
  const k = int(rng, 2, 4)
  const A: Pt = [0, 0], B: Pt = [0, a], C: Pt = [k * a, a], D: Pt = [k * a, 0], E: Pt = [(k * a) / 2, -(k * a) / 2]
  const n2 = k * k + 2 * k + 2
  const [s, r] = rootParts(2 * n2) // EB = a √(2 n2) / 2
  const EA = surd(k * a, 2, 2), EB = surd(a * s, 2, r)
  const intro = `Fie dreptunghiul $ABCD$ cu $AB = ${a}$ cm și $AD = ${k * a}$ cm. În exteriorul dreptunghiului se construiește $\\triangle AED$ dreptunghic isoscel de bază $AD$.`
  const common = `Fie $N$ mijlocul lui $[AD]$: $EN \\perp AD$ și $EN = AN = \\frac{AD}{2} = ${fmt((k * a) / 2)}$ cm, $EA = ED = ${EA}$ cm. Dreapta $EN$ taie $BC$ în $P$, mijlocul lui $[BC]$, cu $EP = ${fmt((k * a) / 2)} + ${a} = ${fmt(((k + 2) * a) / 2)}$ cm, iar $EB = EC = \\sqrt{BP^2 + EP^2} = ${EB}$ cm.`
  const fig = plane({ A, B, C, D, E }, 180, { s: 'A-B-C-D-A A-E-D E-B E-C', ra: ['AED'] })
  if (rng() < 0.5) {
    const S = (k * a * a) / 4
    return {
      text: `${intro} Să se calculeze $\\sin(\\angle AEB)$.`,
      solution: lines(
        common,
        `Distanța de la $E$ la dreapta $AB$ este $AN = ${fmt((k * a) / 2)}$ cm, deci $\\mathcal{A}_{AEB} = \\frac{AB \\cdot AN}{2} = \\frac{${a} \\cdot ${fmt((k * a) / 2)}}{2} = ${fmt(S)}${cm2}$.`,
        `Fie $BG \\perp EA$; $BG = \\frac{2\\mathcal{A}_{AEB}}{EA}$ și $\\sin(\\angle AEB) = \\frac{BG}{EB} = \\frac{2\\mathcal{A}_{AEB}}{EA \\cdot EB} = \\frac{${fmt(2 * S)}}{${EA} \\cdot ${EB}} = ${surd(1, n2, n2)}$.`,
      ),
      verify: () => close(ang(A, E, D), Math.PI / 2) && close(Math.sin(ang(A, E, B)), 1 / Math.sqrt(n2)) && close(area(A, E, B), S),
      fig,
    }
  }
  const S = (k * a * ((k + 2) * a)) / 4
  const BG = surd(k * (k + 2) * a * s, 2 * n2, r), EG = surd((k + 1) * a * s, n2, r)
  return {
    text: `${intro} Să se calculeze $\\operatorname{tg}(\\angle BEC)$.`,
    solution: lines(
      common,
      `$\\mathcal{A}_{BEC} = \\frac{BC \\cdot EP}{2} = \\frac{${k * a} \\cdot ${fmt(((k + 2) * a) / 2)}}{2} = ${fmt(S)}${cm2}$. Fie $BG \\perp EC$, $G \\in [EC]$: $BG = \\frac{2\\mathcal{A}_{BEC}}{EC} = \\frac{${fmt(2 * S)}}{${EB}} = ${BG}$ cm.`,
      `În $\\triangle BGE$, dreptunghic în $G$: $EG = \\sqrt{EB^2 - BG^2} = \\sqrt{${frac(a * a * n2, 2)} - ${frac(k * k * (k + 2) * (k + 2) * a * a, 2 * n2)}} = ${EG}$ cm.`,
      `$\\operatorname{tg}(\\angle BEC) = \\frac{BG}{EG} = ${frac(k * (k + 2), 2 * (k + 1))}$.`,
    ),
    verify: () => close(Math.tan(ang(B, E, C)), (k * (k + 2)) / (2 * (k + 1))) && close(dist(E, B), sv(a * s, 2, r)) && close(dist(B, foot(B, E, C)), sv(k * (k + 2) * a * s, 2 * n2, r)) && close(dist(E, foot(B, E, C)), sv((k + 1) * a * s, n2, r)),
    fig,
  }
}

/** p. 98, ex. 18 and 12: a triangle with A = 60°, the height from C, the area, BC and sin B or the height AD */
export function angle60(rng: Rng): Made {
  let b: number, c: number
  do [b, c] = [2 * int(rng, 2, 10), int(rng, 3, 20)]; while (c <= b / 2 + 1 || b === c)
  const n = b * b + c * c - b * c
  const [s, r] = rootParts(3 * n)
  const A: Pt = [0, 0], B: Pt = [c, 0], C: Pt = [b / 2, (b * Math.sqrt(3)) / 2]
  const S = surd(b * c, 4, 3), BC = root(n)
  const head = [
    `Ducem $CE \\perp AB$, $E \\in [AB]$. În $\\triangle AEC$, dreptunghic în $E$: $AE = AC \\cdot \\cos 60^\\circ = ${b / 2}$ cm și $CE = AC \\cdot \\sin 60^\\circ = ${surd(b, 2, 3)}$ cm.`,
  ]
  const bc = `$EB = AB - AE = ${c} - ${b / 2} = ${c - b / 2}$ cm, iar în $\\triangle CEB$: $BC = \\sqrt{CE^2 + EB^2} = \\sqrt{${frac(3 * b * b, 4)} + ${(c - b / 2) ** 2}} = ${sq(n)}$ cm.`
  if (rng() < 0.5) { // ex. 18
    return {
      text: `Să se afle aria triunghiului $ABC$ și $\\sin B$ dacă se știe $AB = ${c}$ cm, $AC = ${b}$ cm, $\\angle A = 60^\\circ$.`,
      solution: lines(
        ...head,
        `$\\mathcal{A} = \\frac{AB \\cdot CE}{2} = \\frac{${c} \\cdot ${surd(b, 2, 3)}}{2} = ${S}${cm2}$.`,
        bc,
        `$\\sin B = \\frac{CE}{BC} = \\frac{${surd(b, 2, 3)}}{${BC}} = ${surd(b * s, 2 * n, r)}$.`,
      ),
      verify: () => close(ang(B, A, C), Math.PI / 3) && close(area(A, B, C), sv(b * c, 4, 3)) && close(Math.sin(ang(A, B, C)), sv(b * s, 2 * n, r)),
      fig: plane({ A, B, C }, 200, { s: 'A-B-C-A' }),
    }
  }
  // ex. 12
  return {
    text: `Aria triunghiului $ABC$ cu $\\angle A = 60^\\circ$ este de $${S}${cm2}$. Să se afle lungimile laturii $BC$ și a înălțimii $AD$, $D \\in BC$, dacă $AB = ${c}$ cm.`,
    solution: lines(
      `Fie $CE \\perp AB$, $E \\in AB$. În $\\triangle AEC$, dreptunghic în $E$: $CE = AC \\cdot \\sin 60^\\circ = \\frac{AC\\sqrt{3}}{2}$.`,
      `$\\mathcal{A} = \\frac{AB \\cdot CE}{2} = \\frac{${c} \\cdot AC\\sqrt{3}}{4} = ${S}$, deci $AC = ${b}$ cm, $CE = ${surd(b, 2, 3)}$ cm și $AE = AC \\cdot \\cos 60^\\circ = ${b / 2}$ cm.`,
      bc,
      `$AD = \\frac{2\\mathcal{A}}{BC} = \\frac{${surd(b * c, 2, 3)}}{${BC}} = ${surd(b * c * s, 2 * n, r)}$ cm.`,
    ),
    verify: () => close(ang(B, A, C), Math.PI / 3) && close(area(A, B, C), sv(b * c, 4, 3)) && close(dist(B, C), Math.sqrt(n)) && close(dist(A, foot(A, B, C)), sv(b * c * s, 2 * n, r)),
    fig: plane({ A, B, C }, 200, { s: 'A-B-C-A' }),
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-trig-book', label: 'Sinusul, cosinusul, tangenta și cotangenta unui unghi ascuțit', topic: 'Geometrie',
    forms: {
      1: [twoSidesRatios, heightRatios, rectangleRatios, oneRatioGivesAll, complementary],
      2: [sideAndRatio, isoscelesRatio, ratioAndDifference, ratioOfSines, converseAndRatios, obliqueHeight, ratioAndArea, rhombusRatio, trapezoidRatio],
      3: [cosOverTan, isoscelesApex, angles456075, rectangleIsosceles, angle60],
    },
  },
]
