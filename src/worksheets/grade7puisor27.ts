// Grade VII geometry after the workbook "cu puișorul", photographed by the user on 5 December 2026
// (`clasa7\Culegerea cu puisorul\Geometrie\6 Cercul (p. 73-80)\6.3 Poligoane regulate inscrise in cerc (p. 76-77)`,
// answers p. 128): lesson 6.3, regular polygons inscribed in a circle (p. 76: the theory and ex. 1–2; p. 77: ex. 3–17;
// the rest of p. 76 is lesson 6.2). One new kind, `vii-regular-polygons`. The lesson has no stars, so the levels go
// by content: level 1 = ex. 1 (congruent arcs: the polygon, an arc, an angle), ex. 6–7 (the sum of the angles and
// one angle), ex. 9 (angles at the centre, given for any n); level 2 = ex. 8 (the number of sides from an angle, and
// from the angle at the centre), ex. 10 (the radius from the diagonal or the side of the square), ex. 11 (the areas
// of the square and of AOB; also from the radius), ex. 14 (inscribed angles in a regular polygon, any n), ex. 15–16
// (nature and perimeter of AOB, ABCO, ABCD in the hexagon); level 3 = ex. 12 (the height and the areas of ABC and
// AOB in the equilateral triangle; also from the radius), ex. 17 (AD diameter, ∡AFD, FD and the area of AFDC, with
// Pythagoras as the book's 12√3 needs) and ex. 13 as numbers (the hexagon DEFGKM cut from the triangle by the
// thirds of its sides: why it is regular, its perimeter, the radius of its circle, its area).
// Ex. 1, 9 and 14 have no numbers in the book: here the polygon has n sides, n written in the statement.
// Left out: ex. 2–5 (constructions). The side and apothem from the radius (and the disc minus the polygon) are not
// repeated: `vii-circle` in grade7.ts has them. No errors found in the book's answers.
// Figures: ex. 1, 6–8 have none (the drawing would show the regular polygon asked, or there is nothing to draw); the
// others draw their own figure: the polygon, its circle and O, with no angle marked (ex. 17 b asks the right angle).
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { de, frac, int, pick, root, shuffle, surd, type Rng } from './tex'
import { close, lines } from './grade7puisor5'
import { plane, type Fig, type Pt } from '../models/figure'

type Pts = Record<string, Pt>
/** 12, 7{,}5 */
const fmt = (x: number) => {
  const r = Math.round(x * 100) / 100
  return Number.isInteger(r) ? `${r}` : `${r}`.replace('.', '{,}')
}
const ang = (s: string) => `\\angle ${s}`
const deg = (x: number) => `${fmt(x)}^\\circ`
const arc = (s: string) => `\\overset{\\frown}{${s}}`
const area = (s: string) => `\\mathcal{A}_{${s}}`
const per = (s: string) => `\\mathcal{P}_{${s}}`
const rad = (d: number) => (d * Math.PI) / 180
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
/** the angle u-w-v at w, in degrees */
const angAt = (u: Pt, w: Pt, v: Pt) => {
  const t = Math.atan2(u[1] - w[1], u[0] - w[0]) - Math.atan2(v[1] - w[1], v[0] - w[0])
  const d = Math.abs((t * 180) / Math.PI) % 360
  return d > 180 ? 360 - d : d
}
const angOf = (p: Pts, s: string) => angAt(p[s[0]], p[s[1]], p[s[2]])
/** the area of a triangle from its corners */
const triArea = (a: Pt, b: Pt, c: Pt) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2

const LET = 'ABCDEFGHIJKL'
/** the vertex i (taken round) of a polygon with n sides */
const V = (n: number, i: number) => LET[((i % n) + n) % n]
/** the regular polygon with n sides inscribed in the circle of centre O and radius R, counterclockwise from A;
 * the side AB at the bottom (the triangle with A on top) */
function ngon(n: number, R = 1): Pts {
  const start = n === 3 ? 90 : 270 - 180 / n
  const p: Pts = { O: [0, 0] }
  for (let i = 0; i < n; i++) p[LET[i]] = [R * Math.cos(rad(start + (i * 360) / n)), R * Math.sin(rad(start + (i * 360) / n))]
  return p
}
const polyName = (n: number) => LET.slice(0, n)
const closed = (n: number) => `${polyName(n).split('').join('-')}-A`
/** the polygon in its circle, O marked */
const circleFig = (p: Pts, more: Omit<Fig, 'w' | 'h' | 'p'> = {}) =>
  plane(p, 150, { c: [{ at: 'O', r: dist(p.O, p.A) }], dot: 'O', ...more })

/** the name a regular polygon has in the book */
const NAMED: Record<number, [string, string]> = {
  3: ['triunghi echilateral', 'un triunghi echilateral'], 4: ['pătrat', 'un pătrat'], 5: ['pentagon regulat', 'un pentagon regulat'],
  6: ['hexagon regulat', 'un hexagon regulat'], 8: ['octogon regulat', 'un octogon regulat'], 10: ['decagon regulat', 'un decagon regulat'],
  12: ['dodecagon regulat', 'un dodecagon regulat'],
}
const kindOf = (n: number) => NAMED[n]?.[0] ?? `poligon regulat cu ${de(n)} laturi`
/** n dividing 360, so that every angle is a whole number of degrees */
const NUMBERED = [9, 15, 18, 20, 24, 30, 36, 40, 45, 60, 72]

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 76, ex. 1: points dividing a circle into n congruent arcs make a regular polygon; an arc, an angle */
export function arcsPolygon(rng: Rng): Made {
  const n = pick(rng, [3, 4, 5, 6, 8, 9, 10, 12])
  const name = polyName(n), u = 360 / n
  const k = n >= 5 ? int(rng, 2, Math.ceil(n / 2) - 1) : 0
  const j = int(rng, 0, n - 1)
  const [X, Y, Z] = [V(n, j - 1), V(n, j), V(n, j + 1)]
  const pts = name.split('').map((c) => `$${c}$`).join(', ')
  const arcs = name.split('').map((c, i) => arc(`${c}${V(n, i + 1)}`))
  const shown = n <= 5 ? arcs.join(' = ') : `${arcs[0]} = ${arcs[1]} = \\ldots = ${arcs[n - 1]}`
  const askArc = k ? `măsura arcului mic $AB$ și măsura arcului mic $A${V(n, k)}$` : 'măsura arcului mic $AB$'
  const p = ngon(n)
  return {
    text: `Punctele ${pts} se află, în această ordine, pe cercul de centru $O$ și îl împart în ${n} arce congruente: $${shown}$. a) Ce fel de poligon este $${name}$? b) Aflați ${askArc}. c) Aflați măsura unghiului $${X}${Y}${Z}$.`,
    solution: lines(
      `a) Arcele congruente au coardele congruente, deci toate laturile poligonului $${name}$ sunt congruente. Fiecare unghi al poligonului este un unghi înscris care cuprinde ${n - 2} dintre arce, deci toate unghiurile sunt congruente. $${name}$ este ${kindOf(n)}.`,
      `b) $${arc('AB')} = 360^\\circ : ${n} = ${deg(u)}$.${k ? ` Arcul mic $A${V(n, k)}$ este format din ${k} arce: $${arc(`A${V(n, k)}`)} = ${k} \\cdot ${deg(u)} = ${deg(k * u)}$.` : ''}`,
      `c) Unghiul înscris $${X}${Y}${Z}$ cuprinde arcul $${X}${Z}$ care nu conține punctul $${Y}$, format din ${n - 2} arce: $${n - 2} \\cdot ${deg(u)} = ${deg((n - 2) * u)}$. Deci $${ang(X + Y + Z)} = ${deg((n - 2) * u)} : 2 = ${deg(((n - 2) * u) / 2)}$.`,
    ),
    verify: () => close(angOf(p, 'AOB'), u) && (!k || close(angAt(p.A, p.O, p[V(n, k)]), k * u))
      && close(angOf(p, X + Y + Z), ((n - 2) * 180) / n) && close(dist(p.A, p.B), dist(p[Y], p[Z])),
    noFig: true,
  }
}

/** p. 77, ex. 6 and 7: the sum of the angles, one angle and the angle at the centre of regular polygons */
export function polygonAngles(rng: Rng): Made {
  const named = shuffle(rng, [5, 6, 8, 10, 12]).slice(0, 2)
  const ns = shuffle(rng, [...named, pick(rng, NUMBERED)])
  const what = (n: number) => (NAMED[n] ? NAMED[n][1] : `un poligon regulat cu ${de(n)} laturi`)
  const L = 'abc'
  return {
    text: `Calculați suma măsurilor unghiurilor, măsura unui unghi și măsura unghiului la centru corespunzător unei laturi pentru poligonul regulat înscris într-un cerc, dacă acesta este: ${ns.map((n, i) => `${L[i]}) ${what(n)}`).join('; ')}.`,
    solution: lines(
      'Suma măsurilor unghiurilor unui poligon convex cu $n$ laturi este $(n-2) \\cdot 180^\\circ$; poligonul regulat are toate unghiurile congruente, iar laturile lui împart cercul în $n$ arce congruente.',
      ...ns.map((n, i) => {
        const s = (n - 2) * 180
        return `${L[i]}) $n = ${n}$: $S = (${n} - 2) \\cdot 180^\\circ = ${deg(s)}$, un unghi are $${deg(s)} : ${n} = ${deg(s / n)}$, unghiul la centru are $360^\\circ : ${n} = ${deg(360 / n)}$.`
      }),
    ),
    verify: () => ns.every((n) => {
      const p = ngon(n)
      const one = angAt(p[V(n, -1)], p.A, p.B)
      return close(one * n, (n - 2) * 180) && close(angOf(p, 'AOB'), 360 / n) && Number.isInteger(((n - 2) * 180) / n)
    }),
    noFig: true,
  }
}

/** p. 77, ex. 9 (for n sides): the angle at the centre, the angle between a side and a radius, a larger angle at O */
export function centralAngles(rng: Rng): Made {
  const n = pick(rng, [5, 6, 8, 9, 10, 12])
  const i = int(rng, 0, n - 1), k = int(rng, 2, Math.ceil(n / 2) - 1)
  const [X, Y, Z] = [V(n, i), V(n, i + 1), V(n, i + k)]
  const c = 360 / n
  const p = ngon(n)
  return {
    text: `Poligonul regulat $${polyName(n)}$, cu ${de(n)} laturi, este înscris în cercul de centru $O$. Aflați măsurile unghiurilor $${X}O${Y}$, $O${X}${Y}$ și $${X}O${Z}$.`,
    solution: lines(
      `Laturile poligonului împart cercul în ${n} arce congruente, fiecare de $360^\\circ : ${n} = ${deg(c)}$. Unghiul la centru are măsura arcului cuprins: $${ang(`${X}O${Y}`)} = ${deg(c)}$.`,
      `$O${X} = O${Y}$ (raze), deci triunghiul $${X}O${Y}$ este isoscel: $${ang(`O${X}${Y}`)} = (180^\\circ - ${deg(c)}) : 2 = ${deg((180 - c) / 2)}$.`,
      `Arcul mic $${X}${Z}$ este format din ${k} arce: $${ang(`${X}O${Z}`)} = ${k} \\cdot ${deg(c)} = ${deg(k * c)}$.`,
    ),
    verify: () => close(angAt(p[X], p.O, p[Y]), c) && close(angAt(p.O, p[X], p[Y]), 90 - 180 / n) && close(angAt(p[X], p.O, p[Z]), k * c),
    fig: circleFig(p, { s: `${closed(n)} ${X}-O-${Y} O-${Z}` }),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** n with 360 : n a whole number or a half (an angle in tenths) */
const SIDES = [9, 10, 12, 15, 16, 18, 20, 24, 30, 36, 40, 45, 48, 60, 72, 80, 90]
/** p. 77, ex. 8: the number of sides from one angle of the polygon, and from the angle at the centre */
export function sidesFromAngle(rng: Rng): Made {
  const [a, b, c] = shuffle(rng, [...SIDES]).slice(0, 3)
  const x = (n: number) => 180 - 360 / n
  const fromAngle = (n: number, l: string) =>
    `${l}) $\\frac{(n-2) \\cdot 180^\\circ}{n} = ${deg(x(n))} \\Rightarrow 180^\\circ \\cdot n - 360^\\circ = ${deg(x(n))} \\cdot n \\Rightarrow ${deg(180 - x(n))} \\cdot n = 360^\\circ \\Rightarrow n = 360 : ${fmt(180 - x(n))} = ${n}$ laturi.`
  return {
    text: `Aflați numărul de laturi ale unui poligon regulat înscris într-un cerc, dacă: a) un unghi al poligonului are $${deg(x(a))}$; b) un unghi al poligonului are $${deg(x(b))}$; c) unghiul la centru corespunzător unei laturi are $${deg(360 / c)}$.`,
    solution: lines(
      'Un poligon regulat cu $n$ laturi are suma unghiurilor $(n-2) \\cdot 180^\\circ$ și toate unghiurile congruente; laturile lui împart cercul în $n$ arce congruente.',
      fromAngle(a, 'a'),
      fromAngle(b, 'b'),
      `c) $360^\\circ : n = ${deg(360 / c)} \\Rightarrow n = 360 : ${fmt(360 / c)} = ${c}$ laturi.`,
    ),
    verify: () => [a, b].every((n) => { const p = ngon(n); return close(angAt(p[V(n, -1)], p.A, p.B), x(n)) })
      && close(angOf(ngon(c), 'AOB'), 360 / c) && new Set([a, b, c]).size === 3,
    noFig: true,
  }
}

/** p. 77, ex. 10: the radius of the circle of a square, from its diagonal and from its side */
export function squareRadius(rng: Rng): Made {
  const d = int(rng, 3, 40), l = int(rng, 2, 30)
  const p = ngon(4)
  return {
    text: `Aflați raza cercului în care este înscris pătratul $ABCD$ dacă: a) diagonala pătratului are ${d} cm; b) latura pătratului are ${l} cm.`,
    solution: lines(
      'Unghiul $ABC$ este drept și înscris în cerc, deci cuprinde un semicerc: diagonala $AC$ este diametru, iar $R = AC : 2$.',
      `a) $R = ${d} : 2 = ${fmt(d / 2)}$ cm.`,
      `b) În triunghiul dreptunghic $ABC$, cu teorema lui Pitagora: $AC^2 = AB^2 + BC^2 = ${l}^2 + ${l}^2 = ${2 * l * l}$, deci $AC = ${root(2 * l * l)}$ cm și $R = \\frac{AC}{2} = ${surd(l, 2, 2)}$ cm.`,
    ),
    verify: () => {
      const k = l / dist(p.A, p.B) // the square of side l
      return close(angOf(p, 'ABC'), 90) && close(dist(p.A, p.C), 2 * dist(p.O, p.A)) && close(k * dist(p.O, p.A), (l * Math.SQRT2) / 2)
    },
    fig: circleFig(p, { s: `${closed(4)} A-C B-D` }),
  }
}

/** p. 77, ex. 11: the areas of the square and of a triangle with the vertex O; from the side or from the radius */
export function squareAreas(rng: Rng): Made {
  const i = int(rng, 0, 3)
  const [X, Y] = [V(4, i), V(4, i + 1)], T = `${X}O${Y}`
  const p = ngon(4)
  if (rng() < 0.5) {
    const l = int(rng, 2, 40)
    return {
      text: `Pătratul $ABCD$ cu latura de ${l} cm este înscris în cercul de centru $O$. Aflați aria pătratului și aria triunghiului $${T}$.`,
      solution: lines(
        `$${area('ABCD')} = ${l}^2 = ${l * l}$ cm².`,
        `Centrul $O$ al cercului este intersecția diagonalelor (diametre ale cercului). Diagonalele pătratului sunt congruente, perpendiculare și se înjumătățesc, deci împart pătratul în 4 triunghiuri congruente: $${area(`\\triangle ${T}`)} = ${l * l} : 4 = ${fmt((l * l) / 4)}$ cm².`,
      ),
      verify: () => { const k = l / dist(p.A, p.B); return close(k * k * triArea(p[X], p.O, p[Y]), (l * l) / 4) },
      fig: circleFig(p, { s: `${closed(4)} A-C B-D` }),
    }
  }
  const R = int(rng, 2, 30)
  return {
    text: `Pătratul $ABCD$ este înscris în cercul de centru $O$ și rază ${R} cm. Aflați aria triunghiului $${T}$, aria pătratului și latura pătratului.`,
    solution: lines(
      `Diagonalele pătratului sunt diametre ale cercului, perpendiculare în $O$: $O${X} = O${Y} = ${R}$ cm și $${ang(T)} = 90^\\circ$.`,
      `$${area(`\\triangle ${T}`)} = \\frac{O${X} \\cdot O${Y}}{2} = \\frac{${R} \\cdot ${R}}{2} = ${fmt((R * R) / 2)}$ cm². Diagonalele împart pătratul în 4 triunghiuri congruente: $${area('ABCD')} = 4 \\cdot ${fmt((R * R) / 2)} = ${2 * R * R}$ cm².`,
      `Cu teorema lui Pitagora în triunghiul $${T}$: $${X}${Y}^2 = ${R}^2 + ${R}^2 = ${2 * R * R}$, deci $${X}${Y} = ${root(2 * R * R)}$ cm.`,
    ),
    verify: () => close(R * R * triArea(p[X], p.O, p[Y]), (R * R) / 2) && close(R * R * dist(p.A, p.B) ** 2, 2 * R * R)
      && close(R * dist(p.A, p.B), R * Math.SQRT2),
    fig: circleFig(p, { s: `${closed(4)} A-C B-D` }),
  }
}

/** p. 77, ex. 14 (for n sides): inscribed angles and an angle at the centre in a regular polygon */
export function inscribedAngles(rng: Rng): Made {
  const n = pick(rng, [5, 6, 8, 9, 10, 12])
  const u = 360 / n
  const seen = new Set<string>()
  const triples: [number, number, number][] = []
  while (triples.length < 3) {
    const [x, y, z] = shuffle(rng, Array.from({ length: n }, (_, i) => i)).slice(0, 3)
    const key = `${Math.min(x, z)}${y}${Math.max(x, z)}`
    if (!seen.has(key)) { seen.add(key); triples.push([x, y, z]) }
  }
  /** the arcs (of 360/n each) between x and z that do not contain y */
  const steps = ([x, y, z]: [number, number, number]) => {
    const s = (((z - x) % n) + n) % n
    return (((y - x) % n) + n) % n < s ? n - s : s
  }
  let [cx, cz] = shuffle(rng, Array.from({ length: n }, (_, i) => i)).slice(0, 2)
  if (cx > cz) [cx, cz] = [cz, cx]
  const cs = Math.min(cz - cx, n - (cz - cx))
  const name = (t: [number, number, number]) => t.map((i) => LET[i]).join('')
  const C = `${LET[cx]}O${LET[cz]}`
  const all = shuffle(rng, [...triples.map((t) => ['i', t] as const), ['c', [cx, -1, cz]] as const])
  const p = ngon(n)
  return {
    text: `Fie $${polyName(n)}$ un poligon regulat cu ${de(n)} laturi, înscris în cercul de centru $O$. Aflați măsurile unghiurilor ${all.map(([w, t]) => `$${w === 'c' ? C : name(t as [number, number, number])}$`).join(', ')}.`,
    solution: lines(
      `Laturile poligonului împart cercul în ${n} arce congruente, fiecare de $360^\\circ : ${n} = ${deg(u)}$. Un unghi înscris are jumătate din măsura arcului cuprins între laturile lui, iar un unghi la centru are măsura arcului cuprins.`,
      ...all.map(([w, t]) => {
        if (w === 'c') return `$${ang(C)}$: arcul mic $${LET[cx]}${LET[cz]}$ are ${cs} ${cs === 1 ? 'arc' : 'arce'}, $${ang(C)} = ${cs} \\cdot ${deg(u)} = ${deg(cs * u)}$.`
        const tt = t as [number, number, number], s = steps(tt)
        return `$${ang(name(tt))}$ cuprinde arcul $${LET[tt[0]]}${LET[tt[2]]}$ fără punctul $${LET[tt[1]]}$, format din ${s} ${s === 1 ? 'arc' : 'arce'}: $${ang(name(tt))} = \\frac{${s} \\cdot ${deg(u)}}{2} = ${deg((s * u) / 2)}$.`
      }),
    ),
    verify: () => triples.every((t) => close(angOf(p, name(t)), (steps(t) * 180) / n)) && close(angAt(p[LET[cx]], p.O, p[LET[cz]]), cs * u),
    fig: circleFig(p, { s: closed(n) }),
  }
}

/** p. 77, ex. 15 and 16: the nature and the perimeter of a triangle, a rhombus and a trapezoid in the hexagon */
export function hexagonPerimeters(rng: Rng): Made {
  const byR = rng() < 0.5
  const l = int(rng, 2, 40)
  const [a, b, c] = [int(rng, 0, 5), int(rng, 0, 5), int(rng, 0, 5)]
  const tri = `${V(6, a)}O${V(6, a + 1)}`
  const rho = `${V(6, b)}${V(6, b + 1)}${V(6, b + 2)}O`
  const tra = `${V(6, c)}${V(6, c + 1)}${V(6, c + 2)}${V(6, c + 3)}`
  const [P, Q, S, W] = tra.split('')
  const p = ngon(6, l)
  const shuffled = shuffle(rng, [tri, rho, tra])
  return {
    text: byR
      ? `Hexagonul regulat $ABCDEF$ este înscris în cercul de centru $O$ și rază ${l} cm. Precizați natura și calculați perimetrul poligoanelor: ${shuffled.map((s, i) => `${'abc'[i]}) $${s}$`).join('; ')}.`
      : `Hexagonul regulat $ABCDEF$, înscris în cercul de centru $O$, are latura de ${l} cm. Precizați natura și calculați perimetrul poligoanelor: ${shuffled.map((s, i) => `${'abc'[i]}) $${s}$`).join('; ')}.`,
    solution: lines(
      `Unghiurile la centru ale hexagonului au $360^\\circ : 6 = 60^\\circ$, deci cele 6 triunghiuri cu vârful în $O$ sunt echilaterale: ${byR ? `latura hexagonului este egală cu raza, $\\ell_6 = R = ${l}$ cm` : `$OA = OB = \\ldots = OF = ${l}$ cm`}.`,
      ...shuffled.map((s, i) => {
        const L = 'abc'[i]
        if (s === tri) return `${L}) $${tri}$ este triunghi echilateral: $${per(`\\triangle ${tri}`)} = 3 \\cdot ${l} = ${3 * l}$ cm.`
        if (s === rho) return `${L}) $${rho}$ are toate laturile egale cu ${l} cm, deci este romb: $${per(rho)} = 4 \\cdot ${l} = ${4 * l}$ cm.`
        return `${L}) $${P}${W}$ este diametru ($${ang(`${P}O${W}`)} = 3 \\cdot 60^\\circ = 180^\\circ$): $${P}${W} = 2 \\cdot ${l} = ${2 * l}$ cm. $${ang(`${Q}${P}${W}`)} = 60^\\circ$ și $${ang(`${P}${Q}${S}`)} = 120^\\circ$ sunt suplementare, deci $${Q}${S} \\parallel ${P}${W}$, iar $${P}${Q} = ${S}${W}$: $${tra}$ este trapez isoscel, $${per(tra)} = 3 \\cdot ${l} + ${2 * l} = ${5 * l}$ cm.`
      }),
    ),
    verify: () => {
      const [t0, t1] = tri.replace('O', '').split('')
      const rr = rho.split('')
      const tt = tra.split('')
      const len = (s: string[]) => s.reduce((sum, x, k) => sum + dist(p[x], p[s[(k + 1) % s.length]]), 0)
      return close(len([t0, 'O', t1]), 3 * l) && close(len(rr), 4 * l)
        && rr.every((x, k) => close(dist(p[x], p[rr[(k + 1) % 4]]), l)) && close(len(tt), 5 * l)
        && close(angAt(p[tt[0]], p.O, p[tt[3]]), 180) && close(angOf(p, tt[1] + tt[0] + tt[3]) + angOf(p, tt[0] + tt[1] + tt[2]), 180)
    },
    fig: circleFig(p, { s: `${closed(6)} ${tri[0]}-O-${tri[2]} ${rho[0]}-O-${rho[2]} ${P}-${W}` }),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 77, ex. 12: the height, the radius and the areas of ABC and AOB in the equilateral triangle; also from R */
export function equilateralAreas(rng: Rng): Made {
  const p = ngon(3)
  p.M = [(p.B[0] + p.C[0]) / 2, (p.B[1] + p.C[1]) / 2]
  const fig = circleFig(p, { s: 'A-B-C-A A-M O-B O-C', ra: ['AMB'], dot: 'O M' })
  const intro = 'Fie $M$ mijlocul lui $BC$. În triunghiul echilateral, mediana $AM$ este și înălțime, iar centrul $O$ al cercului circumscris este și centru de greutate: $O \\in AM$, $AO = \\frac{2}{3} \\cdot AM$, $OM = \\frac{1}{3} \\cdot AM$.'
  if (rng() < 0.5) {
    const l = int(rng, 2, 30)
    return {
      text: `Triunghiul echilateral $ABC$ cu latura de ${l} cm este înscris în cercul de centru $O$. Calculați: a) înălțimea triunghiului; b) ariile triunghiurilor $ABC$ și $AOB$; c) raza cercului.`,
      solution: lines(
        intro,
        `a) $BM = ${fmt(l / 2)}$ cm. Cu teorema lui Pitagora în triunghiul $AMB$: $AM^2 = AB^2 - BM^2 = ${l * l} - ${frac(l * l, 4)} = ${frac(3 * l * l, 4)}$, deci $AM = ${surd(l, 2, 3)}$ cm.`,
        `b) $${area('\\triangle ABC')} = \\frac{BC \\cdot AM}{2} = ${surd(l * l, 4, 3)}$ cm². $OA = OB = OC$ și $AB = BC = CA$, deci triunghiurile $AOB$, $BOC$, $COA$ sunt congruente (LLL) și împart triunghiul $ABC$ în trei: $${area('\\triangle AOB')} = ${surd(l * l, 4, 3)} : 3 = ${surd(l * l, 12, 3)}$ cm².`,
        `c) $R = AO = \\frac{2}{3} \\cdot ${surd(l, 2, 3)} = ${surd(l, 3, 3)}$ cm.`,
      ),
      verify: () => {
        const k = l / dist(p.A, p.B)
        return close(k * dist(p.A, p.M), (l * Math.sqrt(3)) / 2) && close(k * k * triArea(p.A, p.B, p.C), (l * l * Math.sqrt(3)) / 4)
          && close(k * k * triArea(p.A, p.O, p.B), (l * l * Math.sqrt(3)) / 12) && close(k * dist(p.O, p.A), (l * Math.sqrt(3)) / 3)
      },
      fig,
    }
  }
  const R = int(rng, 2, 30)
  return {
    text: `Triunghiul echilateral $ABC$ este înscris în cercul de centru $O$ și rază ${R} cm. Calculați: a) înălțimea triunghiului; b) latura triunghiului; c) ariile triunghiurilor $ABC$ și $BOC$.`,
    solution: lines(
      intro,
      `a) $AO = R = ${R}$ cm este $\\frac{2}{3}$ din înălțime, deci $OM = ${R} : 2 = ${fmt(R / 2)}$ cm și $AM = ${R} + ${fmt(R / 2)} = ${fmt((3 * R) / 2)}$ cm.`,
      `b) Cu teorema lui Pitagora în triunghiul $AMB$, cu $BM = \\frac{\\ell}{2}$: $AM = \\frac{\\ell\\sqrt{3}}{2}$, deci $\\ell = \\frac{2 \\cdot AM}{\\sqrt{3}} = \\frac{${3 * R}}{\\sqrt{3}} = \\frac{${3 * R}\\sqrt{3}}{3} = ${surd(R, 1, 3)}$ cm.`,
      `c) $${area('\\triangle ABC')} = \\frac{BC \\cdot AM}{2} = \\frac{${surd(R, 1, 3)} \\cdot ${frac(3 * R, 2)}}{2} = ${surd(3 * R * R, 4, 3)}$ cm². $${area('\\triangle BOC')} = \\frac{BC \\cdot OM}{2} = \\frac{${surd(R, 1, 3)} \\cdot ${frac(R, 2)}}{2} = ${surd(R * R, 4, 3)}$ cm².`,
    ),
    verify: () => close(R * dist(p.A, p.M), (3 * R) / 2) && close(R * dist(p.B, p.C), R * Math.sqrt(3))
      && close(R * R * triArea(p.A, p.B, p.C), (3 * R * R * Math.sqrt(3)) / 4) && close(R * R * triArea(p.B, p.O, p.C), (R * R * Math.sqrt(3)) / 4),
    fig,
  }
}

/** p. 77, ex. 17: a diameter of the hexagon, the angle in the semicircle, the rectangle on two diameters */
export function hexagonDiameter(rng: Rng): Made {
  const r = int(rng, 0, 5)
  const [X, Fm, Dm, Cm] = [V(6, r), V(6, r - 1), V(6, r + 3), V(6, r + 2)]
  const l = int(rng, 2, 30), byR = rng() < 0.5
  const p = ngon(6, l)
  const Q = `${X}${Fm}${Dm}${Cm}`, diam = [X, Dm].sort().join('')
  return {
    text: byR
      ? `Hexagonul regulat $ABCDEF$ este înscris în cercul de centru $O$ și rază ${l} cm. a) Ce este $${diam}$ pentru cerc? b) Aflați măsura unghiului $${X}${Fm}${Dm}$. c) Calculați lungimea segmentului $${Fm}${Dm}$ și aria patrulaterului $${Q}$.`
      : `Hexagonul regulat $ABCDEF$ are centrul $O$ și latura de ${l} cm. a) Ce este $${diam}$ pentru cercul circumscris hexagonului? b) Aflați măsura unghiului $${X}${Fm}${Dm}$. c) Calculați lungimea segmentului $${Fm}${Dm}$ și aria patrulaterului $${Q}$.`,
    solution: lines(
      `a) Cele 6 triunghiuri cu vârful în $O$ sunt echilaterale (unghiurile la centru au $60^\\circ$), deci ${byR ? `$\\ell_6 = R = ${l}$ cm` : `$R = \\ell_6 = ${l}$ cm`}. $${ang(`${X}O${Dm}`)} = 3 \\cdot 60^\\circ = 180^\\circ$, deci $${X}$, $O$, $${Dm}$ sunt coliniare: $${X}${Dm}$ este diametru, $${X}${Dm} = 2 \\cdot ${l} = ${2 * l}$ cm.`,
      `b) Unghiul $${X}${Fm}${Dm}$ este înscris în semicerc: $${ang(X + Fm + Dm)} = 90^\\circ$.`,
      `c) Cu teorema lui Pitagora în triunghiul $${X}${Fm}${Dm}$: $${Fm}${Dm}^2 = ${X}${Dm}^2 - ${X}${Fm}^2 = ${4 * l * l} - ${l * l} = ${3 * l * l}$, deci $${Fm}${Dm} = ${surd(l, 1, 3)}$ cm.`,
      `La fel, $${Fm}${Cm}$ este diametru. Diagonalele $${X}${Dm}$ și $${Fm}${Cm}$ ale patrulaterului $${Q}$ sunt congruente și se înjumătățesc în $O$, deci $${Q}$ este dreptunghi: $${area(Q)} = ${X}${Fm} \\cdot ${Fm}${Dm} = ${l} \\cdot ${surd(l, 1, 3)} = ${surd(l * l, 1, 3)}$ cm².`,
    ),
    verify: () => close(dist(p[X], p[Dm]), 2 * l) && close(angOf(p, X + Fm + Dm), 90) && close(dist(p[Fm], p[Dm]), l * Math.sqrt(3))
      && close(triArea(p[X], p[Fm], p[Dm]) + triArea(p[X], p[Dm], p[Cm]), l * l * Math.sqrt(3)) && close(dist(p[Fm], p[Cm]), 2 * l),
    fig: circleFig(p, { s: `${closed(6)} ${X}-${Dm} ${Fm}-${Dm} ${Fm}-${Cm} ${X}-${Cm}` }),
  }
}

/** p. 77, ex. 13 as numbers: the thirds of the sides of an equilateral triangle make a regular hexagon */
export function thirdsHexagon(rng: Rng): Made {
  const k = int(rng, 1, 25), a = 3 * k
  const T = ngon(3)
  const s = a / dist(T.A, T.B)
  const p: Pts = { A: T.A, B: T.B, C: T.C }
  for (const q of Object.keys(p)) p[q] = [p[q][0] * s, p[q][1] * s]
  const at = (u: Pt, v: Pt, t: number): Pt => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]
  Object.assign(p, {
    D: at(p.A, p.B, 1 / 3), M: at(p.A, p.B, 2 / 3), E: at(p.A, p.C, 1 / 3), F: at(p.A, p.C, 2 / 3),
    K: at(p.B, p.C, 1 / 3), G: at(p.B, p.C, 2 / 3), O: [0, 0],
  })
  const hex = ['D', 'E', 'F', 'G', 'K', 'M']
  const big = surd(a * a, 4, 3), small = surd(k * k, 4, 3)
  return {
    text: `Pe laturile triunghiului echilateral $ABC$ cu latura de ${a} cm se iau punctele $E, F \\in [AC]$ astfel încât $AE = EF = FC$, $K, G \\in [BC]$ astfel încât $BK = KG = GC$ și $D, M \\in [AB]$ astfel încât $AD = DM = MB$. Arătați că $DEFGKM$ este hexagon regulat și calculați perimetrul lui, raza cercului circumscris lui și aria lui.`,
    solution: lines(
      `Fiecare latură a triunghiului este împărțită în trei segmente de $${a} : 3 = ${k}$ cm. $AD = AE = ${k}$ cm și $${ang('A')} = 60^\\circ$, deci triunghiul $ADE$ este echilateral și $DE = ${k}$ cm; la fel triunghiurile $CFG$ și $BKM$: $FG = KM = ${k}$ cm. Cum $EF = GK = MD = ${k}$ cm, hexagonul are toate laturile congruente.`,
      `Fiecare unghi al hexagonului este suplementul unui unghi de $60^\\circ$ al unui triunghi echilateral (de exemplu $${ang('DEF')} = 180^\\circ - ${ang('AED')} = 120^\\circ$), deci toate unghiurile sunt congruente: $DEFGKM$ este hexagon regulat.`,
      `$${per('DEFGKM')} = 6 \\cdot ${k} = ${6 * k}$ cm. Latura hexagonului regulat este egală cu raza cercului circumscris: $R = ${k}$ cm.`,
      `$${area('DEFGKM')} = ${area('\\triangle ABC')} - 3 \\cdot ${area('\\triangle ADE')} = ${big} - 3 \\cdot ${small} = ${surd(6 * k * k, 4, 3)}$ cm².`,
    ),
    verify: () => {
      const sides = hex.map((x, i) => dist(p[x], p[hex[(i + 1) % 6]]))
      const angles = hex.map((x, i) => angAt(p[hex[(i + 5) % 6]], p[x], p[hex[(i + 1) % 6]]))
      const shoelace = Math.abs(hex.reduce((s2, x, i) => s2 + p[x][0] * p[hex[(i + 1) % 6]][1] - p[hex[(i + 1) % 6]][0] * p[x][1], 0)) / 2
      return sides.every((d) => close(d, k)) && angles.every((x) => close(x, 120)) && hex.every((x) => close(dist(p.O, p[x]), k))
        && close(shoelace, (6 * k * k * Math.sqrt(3)) / 4)
    },
    fig: plane(p, 170, { s: 'A-B-C-A D-E-F-G-K-M-D', c: [{ at: 'O', r: k }], dot: 'O', l: { M: '', F: '' }, t: [{ at: [p.M[0] - 0.36 * k, p.M[1] - 0.1 * k], s: 'M', italic: true, size: 14 }, { at: [p.F[0] + 0.33 * k, p.F[1] - 0.1 * k], s: 'F', italic: true, size: 14 }] }),
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-regular-polygons', label: 'Poligoane regulate înscrise în cerc: unghiuri, laturi, arii', topic: 'Geometrie',
    forms: {
      1: [arcsPolygon, polygonAngles, centralAngles],
      2: [sidesFromAngle, squareRadius, squareAreas, inscribedAngles, hexagonPerimeters],
      3: [equilateralAreas, hexagonDiameter, thirdsHexagon],
    },
  },
]
