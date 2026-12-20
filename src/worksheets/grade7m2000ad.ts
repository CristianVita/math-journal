// Grade VII geometry after the workbook "Mate 2000+ Consolidare" (Paralela 45), part II, photographed by the user
// (`clasa7\Mate2000+ Consolidare partea a II-a\Geometrie`, folders 20-25, pp. 125-140): lesson II.7 "Triunghi echilateral,
// patrat, hexagon regulat" (ex. 1-35) with its self-evaluation test (pp. 129-130), lesson II.8 "Aria patrulaterului"
// (ex. 1-48), lesson II.9 "Probleme aplicate" (p. 136), the recap tests 1-4 (pp. 137-138) and the self-evaluation test of
// lessons 8-9 (pp. 139-140). The forms join existing kinds of "cu puisorul" (`joins`, see KINDS).
// Levels. Lesson 8 follows the stars of the book: ex. 1-14 = 1, ex. 15-36 = 2, ex. 37-48 = 3. Lesson 7 has a single
// header "*" (p. 126) although ex. 13-35 are much harder, so here ex. 1-12 = 1, ex. 13-18 = 2, ex. 19-35 = 3 (our choice).
// Tests without stars: the one-step "completati" items and grid items are at level 2, the longer ones at 3 (as in
// grade7m2000q). Applied problems (p. 136) = 3. Each `verify` rebuilds the figure in coordinates; compared with the printed
// answers (pp. 199-205) where they exist (the self-evaluation tests have none).
// Left out: lesson 7 ex. 23 (see below), 25 and 28 (proofs of general facts), 29 (only the side of an equilateral
// triangle), self-test III.1 (half of a regular hexagon, already `halfHexagon` in grade7m2000o); p. 136 ex. 1, 2 and 4
// (the dimensions can only be read from a composed drawing); the proofs of tests 1 ex. 4 a) and 4 ex. 3 c) are kept as
// the numbers that follow from them.
// Possible mistakes or doubtful points in the book:
// - p. 128, ex. 23: AB = side of the inscribed triangle (R√3) and BC = apothem of the inscribed square (R√2/2) cannot
//   be the sides of a rectangle inscribed in the same circle (AB² + BC² = 3,5R², not 4R²).
// - p. 128, ex. 27: the position of the parallel chords (same side of O or not) is not said, so there are two answers;
//   here O is inside the trapezoid.
// - p. 133, ex. 23 and p. 138, test 4 ex. 1: the angle between the diagonals is 45° or 135° (both are asked here).
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { frac, gcd, int, pick, reduce, root, rootParts, surd, type Rng } from './tex'
import { L, close, lines } from './grade7puisor5'
import { foot, meet, mid, plane, type Fig, type Pt } from '../models/figure'

type Pts = Record<string, Pt>

// ───────────────────────── exact numbers (p/q)·√r ─────────────────────────

type E = readonly [number, number, number]
/** stretches a needle-thin figure sideways, so that the letters do not overlap (only for axis-aligned right angles) */
function widen<T extends Record<string, Pt>>(p: T): T {
  const xs = Object.values(p).map((q) => q[0]), ys = Object.values(p).map((q) => q[1])
  const k = Math.max(1, (Math.max(...ys) - Math.min(...ys)) / (Math.max(...xs) - Math.min(...xs)) / 1.1)
  return Object.fromEntries(Object.entries(p).map(([n, [x, y]]) => [n, [x * k, y]])) as T
}
const mk = (p: number, q = 1, r = 1): E => {
  const [k, m] = rootParts(r)
  const [n, d] = reduce(p * k, q)
  return [n, d, n === 0 ? 1 : m]
}
const mul = (...xs: E[]): E => xs.reduce<E>((a, b) => mk(a[0] * b[0], a[1] * b[1], a[2] * b[2]), mk(1))
const div = (a: E, b: E): E => mul(a, mk(b[1], b[0] * b[2], b[2]))
const sq = (a: E) => mul(a, a)
/** √(p/q) */
const sqrtQ = (p: number, q = 1): E => mk(1, q, p * q)
const tx = (a: E) => surd(a[0], a[1], a[2])
const val = (a: E) => (a[0] / a[1]) * Math.sqrt(a[2])
/** a + b + …, like radicals added together */
const sum = (...xs: E[]) => {
  const by = new Map<number, [number, number]>()
  for (const [p, q, r] of xs) {
    const [a, b] = by.get(r) ?? [0, 1]
    by.set(r, reduce(a * q + p * b, b * q))
  }
  return [...by].filter(([, [p]]) => p !== 0).map(([r, [p, q]], i) => {
    const t = surd(p, q, r)
    return i === 0 ? t : t.startsWith('-') ? `- ${t.slice(1)}` : `+ ${t}`
  }).join(' ') || '0'
}

// ───────────────────────── writing and measuring ─────────────────────────

const fmt = (x: number) => `${Math.round(x * 1e4) / 1e4}`.replace('.', '{,}')
/** p/q as a decimal when it has at most two decimals, else as a fraction (p, q whole) */
const num = (p: number, q = 1) => (Math.abs((p * 100) / q - Math.round((p * 100) / q)) < 1e-9 ? fmt(p / q) : frac(p, q))
/** p/q as a finite or periodic decimal: 16/9 → 1{,}(7) */
function decimal(p: number, q: number) {
  let out = `${Math.floor(p / q)}`, r = p % q
  if (!r) return out
  const seen = new Map<number, number>()
  let d = ''
  while (r && !seen.has(r)) {
    seen.set(r, d.length)
    d += Math.floor((r * 10) / q)
    r = (r * 10) % q
  }
  if (r) d = `${d.slice(0, seen.get(r))}(${d.slice(seen.get(r))})`
  out += `{,}${d}`
  return out
}
const cm = '\\text{ cm}'
const cm2 = '\\text{ cm}^2'
const ar = (s: string) => `\\mathcal{A}_{${s}}`
const ang = (s: string) => `\\sphericalangle ${s}`
/** `$x$ cm` */
const c = (x: number | string) => `$${typeof x === 'number' ? fmt(x) : x}$ cm`
const s2 = (x: number | string) => `$${typeof x === 'number' ? fmt(x) : x}${cm2}$`

const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
const area = (...q: Pt[]) => Math.abs(q.reduce((s, p, i) => {
  const r = q[(i + 1) % q.length]
  return s + p[0] * r[1] - r[0] * p[1]
}, 0)) / 2
const lineDist = (p: Pt, a: Pt, b: Pt) => dist(p, foot(p, a, b))
const dot = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[0] - o[0]) + (a[1] - o[1]) * (b[1] - o[1])
const perp = (o: Pt, a: Pt, b: Pt) => Math.abs(dot(o, a, b)) < 1e-7 * dist(o, a) * dist(o, b)
const angleAt = (v: Pt, a: Pt, b: Pt) => (Math.acos(Math.max(-1, Math.min(1, dot(v, a, b) / (dist(v, a) * dist(v, b))))) * 180) / Math.PI
const rad = (d: number) => (d * Math.PI) / 180
const polar = (r: number, deg: number): Pt => [r * Math.cos(rad(deg)), r * Math.sin(rad(deg))]

/** a plane figure about 140 px high and at most 190 px wide */
function draw(p: Pts, s: string, more: Omit<Fig, 'w' | 'h' | 'p' | 's'> = {}): Fig {
  const q = [...Object.values(p), ...(more.c ?? []).flatMap((k) => {
    const [x, y] = typeof k.at === 'string' ? p[k.at] : k.at
    return [[x - k.r, y - k.r], [x + k.r, y + k.r]] as Pt[]
  })]
  const w = Math.max(...q.map((a) => a[0])) - Math.min(...q.map((a) => a[0])) || 1
  const h = Math.max(...q.map((a) => a[1])) - Math.min(...q.map((a) => a[1])) || 1
  return plane(p, Math.round(Math.max(70, Math.min(190, 20 + (130 * w) / h))), { s, ...more })
}
/** A B C D as points */
const q4 = (A: Pt, B: Pt, C: Pt, D: Pt): Pts => ({ A, B, C, D })
/** the parallelogram with AB = a, AD = b and the angle A */
const para = (a: number, b: number, deg: number): Pts => {
  const [x, y] = polar(b, deg)
  return q4([0, 0], [a, 0], [a + x, y], [x, y])
}
/** the isosceles trapezoid with the bases AB = a (below), CD = b and the height h */
const isoT = (a: number, b: number, h: number): Pts => q4([0, 0], [a, 0], [(a + b) / 2, h], [(a - b) / 2, h])
/** the right trapezoid with the right angles at A and D, AB = a, CD = b, AD = h */
const rightT = (a: number, b: number, h: number): Pts => q4([0, 0], [a, 0], [b, h], [0, h])
const Q = 'A-B-C-D-A'

const triples = (max: number): [number, number, number][] => {
  const out: [number, number, number][] = []
  for (let x = 3; x <= max; x++) for (let y = 3; y <= max; y++) {
    const z = Math.round(Math.hypot(x, y))
    if (z * z === x * x + y * y) out.push([x, y, z])
  }
  return out
}
const TRIPLES = triples(60)
const triple = (rng: Rng, ok: (t: [number, number, number]) => boolean = () => true) => pick(rng, TRIPLES.filter(ok))
/** triangles with whole sides and whole area, not isosceles */
const HERON: [number, number, number, number][] = []
for (let x = 4; x <= 45; x++) for (let y = x + 1; y <= 45; y++) for (let z = y + 1; z <= Math.min(45, x + y - 1); z++) {
  const s = (x + y + z) / 2
  const t = Math.sqrt(s * (s - x) * (s - y) * (s - z))
  if (t > 0 && Math.abs(t - Math.round(t)) < 1e-7) HERON.push([x, y, z, Math.round(t)])
}
/** the triangle with the sides AB = c, BC = a, CA = b, AB on the axis */
const tri = (cc: number, a: number, b: number): Pts => {
  const x = (cc * cc + b * b - a * a) / (2 * cc)
  return { A: [0, 0], B: [cc, 0], C: [x, Math.sqrt(b * b - x * x)] }
}

// ═════════════════════ lesson II.7: regular polygons (pp. 125-128) ═════════════════════

type N = 3 | 4 | 6
/** per radius: side, apothem; per side²: area */
const SIDE: Record<N, E> = { 3: mk(1, 1, 3), 4: mk(1, 1, 2), 6: mk(1) }
const APO: Record<N, E> = { 3: mk(1, 2), 4: mk(1, 2, 2), 6: mk(1, 2, 3) }
const AREA: Record<N, E> = { 3: mk(3, 4, 3), 4: mk(2), 6: mk(3, 2, 3) }
const NAME: Record<N, string> = { 3: 'triunghi echilateral', 4: 'pătrat', 6: 'hexagon regulat' }
const THE: Record<N, string> = { 3: 'triunghiului echilateral', 4: 'pătratului', 6: 'hexagonului regulat' }
const lf = (n: N) => (n === 3 ? '\\ell_3 = R\\sqrt{3}' : n === 4 ? '\\ell_4 = R\\sqrt{2}' : '\\ell_6 = R')
const af = (n: N) => (n === 3 ? 'a_3 = \\frac{R}{2}' : n === 4 ? 'a_4 = \\frac{R\\sqrt{2}}{2}' : 'a_6 = \\frac{R\\sqrt{3}}{2}')
const Af = (n: N) => (n === 3 ? '\\mathcal{A}_3 = \\frac{3R^2\\sqrt{3}}{4}' : n === 4 ? '\\mathcal{A}_4 = 2R^2' : '\\mathcal{A}_6 = \\frac{3R^2\\sqrt{3}}{2}')
/** side, apothem and area of the polygon in the circle of radius R, measured on its vertices */
const measure = (n: N, R: number) => {
  const p = Array.from({ length: n }, (_, i) => polar(R, 270 - 180 / n + (360 * i) / n))
  return { side: dist(p[0], p[1]), apo: dist([0, 0], mid(p[0], p[1])), area: area(...p) }
}
const surdR = (rng: Rng, lo = 2, hi = 14, rs = [1, 2, 3, 6]) => mk(int(rng, lo, hi), 1, pick(rng, rs))
/** side, apothem, area per the side of a polygon */
const perSide = (n: N) => ({ apo: div(APO[n], SIDE[n]), area: div(AREA[n], sq(SIDE[n])) })

/** p. 126, ex. 1, 2, 7: the chord and the triangle AOB from the central angle */
export function chordFromAngle(rng: Rng): Made {
  const R = surdR(rng, 2, 18, [1, 2, 3]), th = pick(rng, [60, 90, 120]), how = pick(rng, ['unghi', 'arc'] as const)
  const k = th === 60 ? mk(1) : th === 90 ? mk(1, 1, 2) : mk(1, 1, 3)
  const l = mul(R, k), S = mul(sq(R), th === 90 ? mk(1, 2) : mk(1, 4, 3))
  return {
    text: how === 'unghi'
      ? `Pe cercul de centru $O$ și rază $R = ${tx(R)}$ cm se iau punctele $A$ și $B$ astfel încât $${ang('AOB')} = ${th}^\\circ$. Aflați lungimea coardei $AB$ și aria triunghiului $AOB$.`
      : `Arcul mic $AB$ al unui cerc de centru $O$ și rază $${tx(R)}$ cm are măsura de $${th}^\\circ$. Aflați lungimea coardei $AB$ și aria triunghiului $AOB$.`,
    solution: lines(
      `Unghiul la centru are măsura arcului: $${ang('AOB')} = ${th}^\\circ$, iar $OA = OB = R$.`,
      th === 60 ? `Triunghiul $AOB$ este echilateral: $AB = R = ${tx(l)}$ cm.`
        : th === 90 ? `Triunghiul $AOB$ este dreptunghic isoscel: $AB = R\\sqrt{2} = ${tx(l)}$ cm.`
          : `$AB$ este latura triunghiului echilateral înscris în cerc: $AB = R\\sqrt{3} = ${tx(l)}$ cm.`,
      `$${ar('AOB')} = \\frac{OA \\cdot OB \\cdot \\sin ${th === 120 ? 60 : th}^\\circ}{2} = ${tx(S)}${cm2}$${th === 120 ? ' (sinusul unghiului de $120^\\circ$ este egal cu $\\sin 60^\\circ$)' : ''}.`,
    ),
    verify: () => close(dist(polar(val(R), 0), polar(val(R), th)), val(l)) && close(area([0, 0], polar(val(R), 0), polar(val(R), th)), val(S)),
    noFig: true,
  }
}

type Key = 'R' | 'l3' | 'a3' | 'A3' | 'l4' | 'a4' | 'A4' | 'l6' | 'a6' | 'A6'
const el = (k: Key, R: E): E => {
  if (k === 'R') return R
  const n = Number(k[1]) as N
  return k[0] === 'l' ? mul(R, SIDE[n]) : k[0] === 'a' ? mul(R, APO[n]) : mul(sq(R), AREA[n])
}
const sym = (k: Key) => (k === 'R' ? 'R' : k[0] === 'l' ? `\\ell_${k[1]}` : k[0] === 'a' ? `a_${k[1]}` : `\\mathcal{A}_${k[1]}`)
const formula = (k: Key) => (k === 'R' ? 'R' : k[0] === 'l' ? lf(Number(k[1]) as N) : k[0] === 'a' ? af(Number(k[1]) as N) : Af(Number(k[1]) as N))
const unit = (k: Key) => (k[0] === 'A' ? cm2 : cm)
const fromR = (k: Key, R: E) => (k === 'R' ? `R = ${tx(R)}` : `${formula(k)} = ${tx(el(k, R))}`)

/** p. 126, ex. 3-6 and p. 127, ex. 10-12: the triangle, the square and the hexagon in the same circle, from one element */
export function sameCircleThree(rng: Rng): Made {
  const R = surdR(rng, 2, 12)
  const given = pick(rng, ['R', 'a3', 'l3', 'a4', 'l4', 'a6', 'A3', 'A4', 'A6'] as const)
  const pool = (['R', 'l3', 'a3', 'A3', 'l4', 'a4', 'A4', 'l6', 'a6', 'A6'] as Key[]).filter((k) => k !== given)
  const ask: Key[] = []
  while (ask.length < 4) {
    const k = pick(rng, pool)
    if (!ask.includes(k)) ask.push(k)
  }
  const first = given === 'R' ? '' : `Din $${formula(given)} = ${tx(el(given, R))}$ rezultă $R = ${tx(R)}$ cm.`
  return {
    text: `În același cerc $\\mathcal{C}(O, R)$ se înscriu un triunghi echilateral, un pătrat și un hexagon regulat. Știind că $${sym(given)} = ${tx(el(given, R))}${unit(given)}$, calculați: ${ask.map((k, i) => `${L[i]}) $${sym(k)}$`).join('; ')}.`,
    solution: lines(first, ...ask.map((k, i) => `${L[i]}) $${fromR(k, R)}${unit(k)}$.`)),
    verify: () => {
      const meas = (k: Key, r: number) => (k === 'R' ? r : measure(Number(k[1]) as N, r)[k[0] === 'l' ? 'side' : k[0] === 'a' ? 'apo' : 'area'])
      const r = given === 'R' ? val(R) : given[0] === 'A' ? Math.sqrt(val(el(given, R)) / meas(given, 1)) : val(el(given, R)) / meas(given, 1)
      return ask.every((k) => close(meas(k, r), val(el(k, R))))
    },
    noFig: true,
  }
}

/** p. 126, ex. 9: the table of one polygon, each column from another element */
export function polygonTable(rng: Rng): Made {
  const n = pick(rng, [3, 4, 6] as const)
  const keys: Key[] = ['R', `l${n}` as Key, `a${n}` as Key, `A${n}` as Key]
  const cols = [...keys].sort(() => rng() - 0.5).slice(0, 3).map((k) => ({ k, R: surdR(rng, 2, 12) }))
  return {
    text: `Pentru un ${NAME[n]} înscris în cercul de rază $R$, calculați celelalte elemente dintre $R$, $\\ell_${n}$, $a_${n}$ și $${sym(keys[3])}$ (lungimile în centimetri), știind că: ${cols.map((x, i) => `${L[i]}) $${sym(x.k)} = ${tx(el(x.k, x.R))}$`).join('; ')}.`,
    solution: lines(...cols.map((x, i) => `${L[i]}) ${x.k === 'R' ? '' : `din $${formula(x.k)} = ${tx(el(x.k, x.R))}$ rezultă $R = ${tx(x.R)}$; apoi `}${keys.filter((k) => k !== x.k).map((k) => `$${fromR(k, x.R)}$`).join(', ')}.`)),
    verify: () => cols.every((x) => {
      const m = measure(n, val(x.R))
      return close(m.side, val(el(keys[1], x.R))) && close(m.apo, val(el(keys[2], x.R))) && close(m.area, val(el(keys[3], x.R)))
    }),
    noFig: true,
  }
}

/** p. 126, ex. 8: the side and the height of the equilateral triangle from its area */
export function triangleFromArea(rng: Rng): Made {
  const l = surdR(rng, 2, 20, [1, 2, 3, 6]), S = mul(sq(l), mk(1, 4, 3)), h = mul(l, mk(1, 2, 3))
  return {
    text: `Calculați lungimea laturii și lungimea înălțimii unui triunghi echilateral, știind că aria sa este egală cu $${tx(S)}${cm2}$.`,
    solution: lines(
      `$\\mathcal{A} = \\frac{\\ell^2\\sqrt{3}}{4} = ${tx(S)}$, deci $\\ell^2 = ${tx(sq(l))}$ și $\\ell = ${tx(l)}$ cm.`,
      `$h = \\frac{\\ell\\sqrt{3}}{2} = ${tx(h)}$ cm.`,
    ),
    verify: () => {
      const p = tri(val(l), val(l), val(l))
      return close(area(p.A, p.B, p.C), val(S)) && close(p.C[1], val(h))
    },
    noFig: true,
  }
}

/** p. 127, ex. 13, 15: a square with the same perimeter as a triangle or a hexagon */
export function perimeterToRadius(rng: Rng): Made {
  const n = pick(rng, [3, 6] as const), side = surdR(rng, 2, 30, [1, 2, 3]), P = mul(mk(4), side), R = div(side, mk(1, 1, 2)), other = div(P, mk(n))
  return {
    text: `Un pătrat are perimetrul egal cu perimetrul unui ${NAME[n]}, a cărui valoare este $${tx(P)}$ cm. Determinați raza cercului circumscris pătratului și latura ${THE[n]}.`,
    solution: lines(
      `Latura pătratului este $\\ell_4 = ${tx(P)} : 4 = ${tx(side)}$ cm.`,
      `$\\ell_4 = R\\sqrt{2}$, deci $R = \\frac{\\ell_4}{\\sqrt{2}} = ${tx(R)}$ cm.`,
      `$\\ell_${n} = ${tx(P)} : ${n} = ${tx(other)}$ cm.`,
    ),
    verify: () => close(4 * measure(4, val(R)).side, val(P)) && close(n * val(other), val(P)),
    noFig: true,
  }
}

/** p. 127, ex. 14: a hexagon and a triangle with equal areas */
export function equivalentTriHex(rng: Rng): Made {
  const [n, m] = pick(rng, [[6, 3], [3, 6]] as const) // the polygon asked for, the one given
  const R = surdR(rng, 2, 16), S = mul(sq(R), AREA[n])
  return {
    text: `Un ${NAME[n]} este echivalent (are aceeași arie) cu un ${NAME[m]} a cărui arie este egală cu $${tx(S)}${cm2}$. Determinați raza cercului circumscris ${THE[n]}.`,
    solution: lines(
      `Aria ${THE[n]} este egală cu $${tx(S)}${cm2}$.`,
      `$${Af(n)} = ${tx(S)}$, deci $R^2 = ${tx(sq(R))}$ și $R = ${tx(R)}$ cm.`,
    ),
    verify: () => close(measure(n, val(R)).area, val(S)),
    noFig: true,
  }
}

/** the side or the apothem of the polygon X equals the apothem or the side of the polygon Y, given by its area */
function linked(rng: Rng, how: 'side' | 'apo'): Made {
  const X = pick(rng, [3, 4, 6] as const), Y = pick(rng, ([3, 4, 6] as const).filter((n) => n !== X))
  const lY = surdR(rng, 2, 14, [1, 2, 3, 6]), AY = mul(sq(lY), perSide(Y).area)
  const aY = mul(lY, perSide(Y).apo)
  const lX = how === 'side' ? aY : div(lY, perSide(X).apo)
  const PX = mul(mk(X), lX), AX = mul(sq(lX), perSide(X).area), aX = mul(lX, perSide(X).apo)
  const rel = how === 'side'
    ? `Un ${NAME[X]} are lungimea laturii egală cu lungimea apotemei unui ${NAME[Y]} a cărui arie este egală cu $${tx(AY)}${cm2}$.`
    : `Un ${NAME[X]} are lungimea apotemei egală cu lungimea laturii unui ${NAME[Y]} a cărui arie este egală cu $${tx(AY)}${cm2}$.`
  const fa = (n: N) => (n === 3 ? '\\frac{\\ell_3\\sqrt{3}}{6}' : n === 4 ? '\\frac{\\ell_4}{2}' : '\\frac{\\ell_6\\sqrt{3}}{2}')
  const fA = (n: N) => (n === 3 ? '\\frac{\\ell_3^2\\sqrt{3}}{4}' : n === 4 ? '\\ell_4^2' : '\\frac{3\\ell_6^2\\sqrt{3}}{2}')
  return {
    text: `${rel} Calculați perimetrul și aria ${THE[X]}${how === 'side' ? ', precum și apotema lui' : ''}.`,
    solution: lines(
      `Pentru ${NAME[Y]}: $${ar('')} = ${fA(Y)} = ${tx(AY)}$, deci $\\ell_${Y} = ${tx(lY)}$ cm.`,
      how === 'side'
        ? `Apotema lui este $a_${Y} = ${fa(Y)} = ${tx(aY)}$ cm, deci latura ${THE[X]} este $\\ell_${X} = ${tx(lX)}$ cm.`
        : `Apotema ${THE[X]} este $a_${X} = ${tx(lY)}$ cm și $a_${X} = ${fa(X)}$, deci $\\ell_${X} = ${tx(lX)}$ cm.`,
      `$\\mathcal{P} = ${X} \\cdot ${tx(lX)} = ${tx(PX)}$ cm și $${ar('')} = ${fA(X)} = ${tx(AX)}${cm2}$${how === 'side' ? `; apotema: $a_${X} = ${tx(aX)}$ cm` : ''}.`,
    ),
    verify: () => {
      const unitX = measure(X, 1), unitY = measure(Y, 1)
      const RY = Math.sqrt(val(AY) / unitY.area)
      const want = how === 'side' ? unitY.apo * RY : unitY.side * RY
      const RX = want / (how === 'side' ? unitX.side : unitX.apo)
      return close(X * unitX.side * RX, val(PX)) && close(unitX.area * RX * RX, val(AX)) && close(unitX.apo * RX, val(aX))
    },
    noFig: true,
  }
}
/** p. 127, ex. 16-18: the side of one polygon is the apothem of the other */
export function sideEqualsApothem(rng: Rng): Made { return linked(rng, 'side') }
/** p. 128, ex. 19-21: the apothem of one polygon is the side of the other */
export function apothemEqualsSide(rng: Rng): Made { return linked(rng, 'apo') }

/** p. 128, ex. 22, 32: the diagonals of the hexagon from the area of the inscribed triangle */
export function hexagonDiagonals(rng: Rng): Made {
  const R = surdR(rng, 2, 16), S = mul(sq(R), AREA[3])
  const long = pick(rng, ['AD', 'CF', 'BE']), short = pick(rng, ['AE', 'AC', 'BD', 'BF'])
  const p: Pts = { O: [0, 0] }
  'ABCDEF'.split('').forEach((n, i) => { p[n] = polar(1, 240 + 60 * i) })
  return {
    text: `Hexagonul regulat $ABCDEF$ și un triunghi echilateral sunt înscrise în același cerc. Aria triunghiului echilateral este egală cu $${tx(S)}${cm2}$. Calculați lungimile diagonalelor $${long}$ și $${short}$ ale hexagonului.`,
    solution: lines(
      `$\\frac{3R^2\\sqrt{3}}{4} = ${tx(S)}$, deci $R^2 = ${tx(sq(R))}$ și $R = ${tx(R)}$ cm.`,
      `$${long}$ este diagonală mare, adică diametru: $${long} = 2R = ${tx(mul(mk(2), R))}$ cm.`,
      `$${short}$ este diagonală mică, latura unui triunghi echilateral înscris: $${short} = R\\sqrt{3} = ${tx(mul(R, SIDE[3]))}$ cm.`,
    ),
    verify: () => {
      const r = Math.sqrt(val(S) / measure(3, 1).area)
      const d = (s: string) => r * dist(p[s[0]], p[s[1]])
      return close(d(long), val(mul(mk(2), R))) && close(d(short), val(mul(R, SIDE[3])))
    },
    noFig: true,
  }
}

/** p. 128, ex. 33: the rectangle in the circle, with sides ℓ₃ and ℓ₆ */
export function rectangleTriHex(rng: Rng): Made {
  const R = surdR(rng, 2, 18, [1, 2, 3]), a = mul(R, SIDE[3]), S = mul(a, R), byAB = rng() < 0.5
  const r = val(R)
  const p: Pts = { A: polar(r, 210), B: polar(r, 330), C: polar(r, 30), D: polar(r, 150), O: [0, 0] }
  return {
    text: `Dreptunghiul $ABCD$ este înscris în cercul de centru $O$. Lungimea $AB$ este egală cu latura triunghiului echilateral înscris în același cerc, iar lățimea $BC$ este egală cu latura hexagonului regulat înscris. Știind că ${byAB ? `$AB = ${tx(a)}$ cm` : `$BC = ${tx(R)}$ cm`}, calculați aria dreptunghiului și lungimea diagonalei sale.`,
    solution: lines(
      `$AB = R\\sqrt{3}$ și $BC = R$. ${byAB ? `Din $R\\sqrt{3} = ${tx(a)}$ rezultă $R = ${tx(R)}$ cm, deci $BC = ${tx(R)}$ cm.` : `Deci $R = ${tx(R)}$ cm și $AB = ${tx(a)}$ cm.`}`,
      `$${ar('ABCD')} = AB \\cdot BC = ${tx(S)}${cm2}$.`,
      `Unghiul $ABC$ este drept, deci $AC$ este diametru: $AC = 2R = ${tx(mul(mk(2), R))}$ cm.`,
    ),
    verify: () => close(dist(p.A, p.B), val(a)) && close(dist(p.B, p.C), r) && close(dist(p.A, p.C), 2 * r) && close(area(p.A, p.B, p.C, p.D), val(S)),
    fig: draw(p, Q, { c: [{ at: 'O', r }], dot: 'O' }),
  }
}

/** p. 128, ex. 24: the midpoint D of AB and the point E of BC with BE = m·EC */
export function triangleOnSide(rng: Rng): Made {
  const m = pick(rng, [2, 3, 4, 5]), k = int(rng, 1, 8), s = 2 * (m + 1) * k
  const S = mk(s * s, 4, 3), ABE = mul(S, mk(m, m + 1)), ADE = mul(ABE, mk(1, 2))
  const p: Pts = tri(s, s, s)
  p.D = mid(p.A, p.B)
  p.E = [p.B[0] + ((p.C[0] - p.B[0]) * m) / (m + 1), (p.C[1] * m) / (m + 1)]
  return {
    text: `Fie triunghiul echilateral $ABC$ cu latura de ${c(s)}, $D$ mijlocul laturii $AB$ și $E \\in BC$ astfel încât $BE = ${m} \\cdot EC$. Calculați aria triunghiului $ADE$.`,
    solution: lines(
      `$${ar('ABC')} = \\frac{${s}^2\\sqrt{3}}{4} = ${tx(S)}${cm2}$.`,
      `Triunghiurile $ABE$ și $ABC$ au aceeași înălțime din $A$, deci $${ar('ABE')} = \\frac{BE}{BC} \\cdot ${ar('ABC')} = \\frac{${m}}{${m + 1}} \\cdot ${tx(S)} = ${tx(ABE)}${cm2}$.`,
      `$ED$ este mediană în triunghiul $ABE$, deci $${ar('ADE')} = \\frac{${ar('ABE')}}{2} = ${tx(ADE)}${cm2}$.`,
    ),
    verify: () => close(area(p.A, p.D, p.E), val(ADE)) && close(dist(p.B, p.E), m * dist(p.E, p.C)),
    fig: draw(p, 'A-B-C-A A-E D-E'),
  }
}

/** p. 128, ex. 26, 34 and p. 130, III.3: the square in the circle inscribed in an equilateral triangle */
export function squareInTriangleCircle(rng: Rng): Made {
  const t = int(rng, 2, 100), S = mk(3 * t, 1, 3), r = sqrtQ(t), R = val(r)
  const s = 2 * Math.sqrt(3) * R
  const p: Pts = { A: [0, 2 * R], B: [-s / 2, -R], C: [s / 2, -R], O: [0, 0], E: polar(R, 225), F: polar(R, 315), G: polar(R, 45), H: polar(R, 135) }
  return {
    text: `Triunghiul echilateral $ABC$, cu aria egală cu $${tx(S)}${cm2}$, este circumscris cercului de centru $O$, iar în cerc este înscris pătratul $EFGH$. Determinați aria pătratului.`,
    solution: lines(
      `Cercul este înscris în triunghi, deci raza lui este apotema triunghiului: $R = \\frac{\\ell\\sqrt{3}}{6}$, unde $\\ell$ este latura triunghiului.`,
      `$\\frac{\\ell^2\\sqrt{3}}{4} = ${tx(S)}$, deci $\\ell^2 = ${12 * t}$ și $R^2 = \\frac{\\ell^2}{12} = ${t}$.`,
      `Pătratul înscris în cerc are latura $R\\sqrt{2}$, deci aria lui este $2R^2 = ${2 * t}${cm2}$.`,
    ),
    verify: () => close(area(p.A, p.B, p.C), val(S)) && close(lineDist(p.O, p.B, p.C), R) && close(area(p.E, p.F, p.G, p.H), 2 * t),
    fig: draw(p, 'A-B-C-A E-F-G-H-E', { c: [{ at: 'O', r: R }], dot: 'O' }),
  }
}

/** p. 128, ex. 27: the trapezoid with the bases ℓ₃ and ℓ₆ on the two sides of the centre */
export function chordsTrapezoid(rng: Rng): Made {
  const k = int(rng, 1, 20), R = 2 * k
  const h = [mk(k, 1, 3), mk(k)]
  const a1 = 4 * k * k, a2 = mk(2 * k * k, 1, 3)
  const p: Pts = { A: polar(R, 210), B: polar(R, 330), C: polar(R, 60), D: polar(R, 120), O: [0, 0] }
  return {
    text: `Trapezul $ABCD$, cu $AB \\parallel CD$, este înscris într-un cerc de centru $O$ și rază ${c(R)}, iar $O$ se află în interiorul trapezului. Baza $AB$ este egală cu latura triunghiului echilateral înscris în cerc, iar baza $CD$ cu latura hexagonului regulat înscris. Aflați aria trapezului $ABCD$.`,
    solution: lines(
      `$AB = R\\sqrt{3} = ${tx(mk(R, 1, 3))}$ cm, $CD = R = ${R}$ cm.`,
      `Distanțele de la $O$ la baze sunt apotemele: la $AB$ este $a_3 = \\frac{R}{2} = ${k}$ cm, la $CD$ este $a_6 = \\frac{R\\sqrt{3}}{2} = ${tx(h[0])}$ cm. Cum $O$ este între baze, $h = ${sum(h[1], h[0])}$ cm.`,
      `$${ar('ABCD')} = \\frac{(AB + CD) \\cdot h}{2} = ${sum(mk(a1), a2)}${cm2}$.`,
    ),
    verify: () => close(dist(p.A, p.B), R * Math.sqrt(3)) && close(dist(p.C, p.D), R) && close(area(p.A, p.B, p.C, p.D), a1 + val(a2)),
    fig: draw(p, Q, { c: [{ at: 'O', r: R }], dot: 'O' }),
  }
}

/** p. 128, ex. 30, 31: the triangle or the hexagon with the perimeter of a square given by its apothem */
export function perimeterSquareApothem(rng: Rng): Made {
  const n = pick(rng, [3, 6] as const), a = surdR(rng, 2, 20, [1, 2, 3, 6]), P = mul(mk(8), a), l = div(P, mk(n))
  const ap = mul(l, perSide(n).apo), S = mul(sq(l), perSide(n).area)
  return {
    text: `Perimetrul unui ${NAME[n]} este egal cu perimetrul unui pătrat cu apotema de $${tx(a)}$ cm. Calculați apotema și aria ${THE[n]}.`,
    solution: lines(
      `Latura pătratului este dublul apotemei: $\\ell_4 = ${tx(mul(mk(2), a))}$ cm, deci $\\mathcal{P} = 4\\ell_4 = ${tx(P)}$ cm.`,
      `$\\ell_${n} = ${tx(P)} : ${n} = ${tx(l)}$ cm.`,
      `$a_${n} = ${n === 3 ? '\\frac{\\ell_3\\sqrt{3}}{6}' : '\\frac{\\ell_6\\sqrt{3}}{2}'} = ${tx(ap)}$ cm și $\\mathcal{A}_${n} = ${n === 3 ? '\\frac{\\ell_3^2\\sqrt{3}}{4}' : '\\frac{3\\ell_6^2\\sqrt{3}}{2}'} = ${tx(S)}${cm2}$.`,
    ),
    verify: () => {
      const R4 = val(a) / measure(4, 1).apo, Rn = (4 * measure(4, R4).side) / n / measure(n, 1).side
      return close(measure(n, Rn).apo, val(ap)) && close(measure(n, Rn).area, val(S))
    },
    noFig: true,
  }
}

/** p. 128, ex. 35: the isosceles triangle with sides taken from two circles */
export function isoscelesFromPolygons(rng: Rng): Made {
  const [x, y, z] = triple(rng, ([, , h]) => h <= 40)
  const leg = mk(z, 1, 3), base = mk(2 * x, 1, 3), S = 3 * x * y
  const p: Pts = { A: [0, y * Math.sqrt(3)], B: [-x * Math.sqrt(3), 0], C: [x * Math.sqrt(3), 0] }
  return {
    text: `Laturile congruente ale unui triunghi isoscel au lungimea egală cu latura unui triunghi echilateral înscris într-un cerc de rază ${c(z)}, iar baza are lungimea egală cu latura pătratului înscris într-un cerc de rază $${tx(mk(x, 1, 6))}$ cm. Aflați aria triunghiului isoscel.`,
    solution: lines(
      `Laturile congruente: $\\ell_3 = R\\sqrt{3} = ${tx(leg)}$ cm. Baza: $\\ell_4 = R\\sqrt{2} = ${tx(mk(x, 1, 6))} \\cdot \\sqrt{2} = ${tx(base)}$ cm.`,
      `Înălțimea pe bază: $h = \\sqrt{(${tx(leg)})^2 - (${tx(mk(x, 1, 3))})^2} = \\sqrt{${3 * y * y}} = ${tx(mk(y, 1, 3))}$ cm.`,
      `$${ar('')} = \\frac{${tx(base)} \\cdot ${tx(mk(y, 1, 3))}}{2} = ${S}${cm2}$.`,
    ),
    verify: () => close(dist(p.A, p.B), val(leg)) && close(dist(p.B, p.C), val(base)) && close(area(p.A, p.B, p.C), S),
    fig: draw(p, 'A-B-C-A'),
  }
}

// ───────────── the self-evaluation test of lesson 7 (pp. 129-130) ─────────────

/** p. 129, I.1-I.3: chord, distance from the centre, radius */
export function chordDistanceRadius(rng: Rng): Made {
  const [x, y, z] = triple(rng, ([, , h]) => h <= 65), v = pick(rng, ['coarda', 'dist', 'raza'] as const)
  const M: Pt = [0, -y], p: Pts = { O: [0, 0], A: [-x, -y], B: [x, -y], M }
  const q = v === 'coarda'
    ? [`O coardă a unui cerc cu raza de ${c(z)} se află la distanța de ${c(y)} de centrul cercului. Aflați lungimea coardei.`, `$\\frac{AB}{2} = \\sqrt{${z}^2 - ${y}^2} = ${x}$, deci $AB = ${2 * x}$ cm.`]
    : v === 'dist'
      ? [`O coardă a unui cerc cu raza de ${c(z)} are lungimea de ${c(2 * x)}. Aflați distanța de la centrul cercului la coardă.`, `$OM = \\sqrt{${z}^2 - ${x}^2} = ${y}$ cm.`]
      : [`O coardă cu lungimea de ${c(2 * x)} se află la ${c(y)} de centrul cercului. Aflați raza cercului.`, `$R = \\sqrt{${x}^2 + ${y}^2} = ${z}$ cm.`]
  return {
    text: q[0],
    solution: lines('Perpendiculara $OM$ din centru pe coarda $AB$ cade în mijlocul coardei, deci triunghiul $OMA$ este dreptunghic cu ipotenuza $R$.', q[1]),
    verify: () => close(dist(p.O, p.A), z) && close(dist(p.A, p.B), 2 * x) && close(lineDist(p.O, p.A, p.B), y),
    fig: draw(p, 'A-B O-A O-M', { c: [{ at: 'O', r: z }], dot: 'O', ra: ['OMA'] }),
  }
}

/** p. 129, I.4 and I.5: the arc of a chord; the chord BC when AB is a diameter */
export function arcChordDiameter(rng: Rng): Made {
  const th = pick(rng, [60, 90, 120]), R = int(rng, 4, 40)
  const k = th === 60 ? mk(1) : th === 90 ? mk(1, 1, 2) : mk(1, 1, 3)
  if (rng() < 0.5) {
    const l = mul(mk(R), k)
    return {
      text: `Coarda $AB$ a unui cerc cu raza de ${c(R)} are lungimea de $${tx(l)}$ cm. Aflați măsura arcului mic $AB$.`,
      solution: lines(
        th === 60 ? '$AB = R$: triunghiul $AOB$ este echilateral.' : th === 90 ? '$AB = R\\sqrt{2}$: din reciproca teoremei lui Pitagora, triunghiul $AOB$ este dreptunghic în $O$.' : '$AB = R\\sqrt{3}$ este latura triunghiului echilateral înscris.',
        `Deci arcul mic $AB$ are $${th}^\\circ$.`,
      ),
      verify: () => close(angleAt([0, 0], [R, 0], polar(R, th)), th) && close(dist([R, 0], polar(R, th)), val(l)),
      noFig: true,
    }
  }
  const d = 2 * R, BC = th === 60 ? mk(R, 1, 3) : th === 90 ? mk(R, 1, 2) : mk(R)
  const p: Pts = { O: [0, 0], A: [-R, 0], B: [R, 0], C: polar(R, 180 - th) }
  return {
    text: `Pe cercul de centru $O$ și diametru $AB = ${d}$ cm se ia punctul $C$ astfel încât arcul mic $AC$ să aibă măsura de $${th}^\\circ$. Calculați lungimea segmentului $BC$.`,
    solution: lines(
      `$${ang('ACB')} = 90^\\circ$ (unghi înscris într-un semicerc) și $${ang('ABC')} = \\frac{${th}^\\circ}{2} = ${th / 2}^\\circ$.`,
      `$BC = AB \\cdot \\cos ${th / 2}^\\circ = ${tx(BC)}$ cm.`,
    ),
    verify: () => close(dist(p.B, p.C), val(BC)) && close(angleAt(p.O, p.A, p.C), th) && perp(p.C, p.A, p.B),
    fig: draw(p, 'A-B-C-A', { c: [{ at: 'O', r: R }], dot: 'O' }),
  }
}

/** p. 129, II.2 (and II.1): equal apothems of two different polygons */
export function equalApothems(rng: Rng): Made {
  const X = pick(rng, [3, 4, 6] as const), Y = pick(rng, ([3, 4, 6] as const).filter((n) => n !== X))
  const lY = surdR(rng, 2, 14), a = mul(lY, perSide(Y).apo), lX = div(a, perSide(X).apo), S = mul(sq(lX), perSide(X).area)
  return {
    text: `Un ${NAME[X]} are apotema de lungime egală cu lungimea apotemei unui ${NAME[Y]} cu latura de $${tx(lY)}$ cm. Calculați latura și aria ${THE[X]}.`,
    solution: lines(
      `Apotema ${THE[Y]} este $a_${Y} = ${tx(a)}$ cm, deci și $a_${X} = ${tx(a)}$ cm.`,
      `Rezultă $\\ell_${X} = ${tx(lX)}$ cm și $${ar('')} = ${tx(S)}${cm2}$.`,
    ),
    verify: () => {
      const RY = val(lY) / measure(Y, 1).side, RX = (measure(Y, 1).apo * RY) / measure(X, 1).apo
      return close(measure(X, RX).side, val(lX)) && close(measure(X, RX).area, val(S))
    },
    noFig: true,
  }
}

/** p. 129, II.4: the area of a quadrilateral in a circle from its arcs */
export function quadFromArcs(rng: Rng): Made {
  const R = 2 * int(rng, 2, 20), [t1, t2] = pick(rng, [[90, 60], [90, 120], [60, 90], [120, 60], [60, 120], [120, 90]])
  const t4 = 360 - t1 - 2 * t2
  const arcs = [t1, t2, t2, t4]
  const chord = mk(R, 1, t1 === 60 ? 1 : t1 === 90 ? 2 : 3)
  const k = (R * R) / 4
  const parts = arcs.map((t) => (t === 30 || t === 150 ? mk(k) : t === 90 ? mk(2 * k) : mk(k, 1, 3)))
  const names = ['AOB', 'BOC', 'COD', 'DOA']
  const p: Pts = { O: [0, 0] }
  let a = 200
  'ABCD'.split('').forEach((n, i) => { p[n] = polar(R, a); a += arcs[i] })
  return {
    text: `Punctele $A$, $B$, $C$, $D$ se află, în această ordine, pe un cerc de centru $O$ și rază $R = ${R}$ cm, astfel încât $AB = ${tx(chord)}$ cm, iar arcele mici $BC$ și $CD$ au fiecare măsura de $${t2}^\\circ$. Calculați aria patrulaterului $ABCD$.`,
    solution: lines(
      `Din $AB = ${tx(chord)}$ cm rezultă că arcul mic $AB$ are $${t1}^\\circ$. Arcul $DA$ are $360^\\circ - ${t1}^\\circ - 2 \\cdot ${t2}^\\circ = ${t4}^\\circ$.`,
      `$O$ este în interiorul patrulaterului; aria lui este suma ariilor triunghiurilor $${names.join('$, $')}$, fiecare egală cu $\\frac{R^2 \\cdot \\sin u}{2}$, unde $u$ este unghiul la centru: ${parts.map((x, i) => `$${ar(names[i])} = ${tx(x)}$`).join(', ')}.`,
      `$${ar('ABCD')} = ${sum(...parts)}${cm2}$.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), parts.reduce((s, x) => s + val(x), 0)) && close(dist(p.A, p.B), val(chord)),
    fig: draw(p, Q, { c: [{ at: 'O', r: R }], dot: 'O' }),
  }
}

/** p. 130, III.2: the hexagon around an equilateral triangle with squares on its sides */
export function squaresOnTriangle(rng: Rng): Made {
  const s = int(rng, 2, 30), h = (s * Math.sqrt(3)) / 2
  const A: Pt = [0, h], B: Pt = [-s / 2, 0], C: Pt = [s / 2, 0]
  // the outer side PQ of the square on the edge UV, away from the third vertex
  const out = (U: Pt, V: Pt, W: Pt): [Pt, Pt] => {
    let n: Pt = [-(V[1] - U[1]), V[0] - U[0]]
    if (n[0] * (W[0] - U[0]) + n[1] * (W[1] - U[1]) > 0) n = [-n[0], -n[1]]
    return [[U[0] + n[0], U[1] + n[1]], [V[0] + n[0], V[1] + n[1]]]
  }
  const [F, E] = out(A, B, C), [H, G] = out(A, C, B), [N, M] = out(B, C, A)
  const p: Pts = { A, B, C, E, F, H, G, M, N }
  return {
    text: `În exteriorul triunghiului echilateral $ABC$ cu latura de ${c(s)} se construiesc pătratele $ABEF$, $ACGH$ și $BCMN$. Calculați aria poligonului $EFHGMN$.`,
    solution: lines(
      `Cele trei pătrate au aria $3 \\cdot ${s}^2 = ${3 * s * s}${cm2}$, iar $${ar('ABC')} = \\frac{${s}^2\\sqrt{3}}{4}$.`,
      `Triunghiurile $AFH$, $BEN$, $CGM$ au câte două laturi de ${c(s)} și unghiul dintre ele $360^\\circ - 90^\\circ - 90^\\circ - 60^\\circ = 120^\\circ$, deci fiecare are aria $\\frac{${s}^2\\sqrt{3}}{4}$.`,
      `$${ar('EFHGMN')} = ${3 * s * s} + 4 \\cdot \\frac{${s}^2\\sqrt{3}}{4} = ${sum(mk(3 * s * s), mk(s * s, 1, 3))}${cm2}$.`,
    ),
    verify: () => close(area(E, F, H, G, M, N), 3 * s * s + s * s * Math.sqrt(3)) && close(dist(A, F), s) && close(dist(B, N), s),
    fig: draw(p, 'A-B-C-A A-B-E-F-A A-C-G-H-A B-C-M-N-B E-F-H-G-M-N-E'),
  }
}

/** p. 130, III.4: the square built outside an equilateral triangle */
export function triangleSquareOutside(rng: Rng): Made {
  const l = surdR(rng, 2, 18, [1, 2, 3]), BM = mul(l, mk(1, 1, 2)), s = val(l)
  const S = [sq(l), mul(sq(l), mk(1, 4, 3))], OQ = [mul(l, mk(1, 2)), mul(l, mk(1, 6, 3))]
  const p: Pts = { A: [s / 2, (s * Math.sqrt(3)) / 2], B: [0, 0], C: [s, 0], M: [s, -s], N: [0, -s], O: [s / 2, (s * Math.sqrt(3)) / 6], Q: [s / 2, -s / 2] }
  return {
    text: `În exteriorul triunghiului echilateral $ABC$ se construiește pătratul $BCMN$, cu $BM = ${tx(BM)}$ cm. Fie $O$ centrul cercului circumscris triunghiului și $\\{Q\\} = BM \\cap CN$. Calculați: a) aria poligonului $ABNMC$; b) lungimea segmentului $OQ$; c) măsura unghiului $OCN$.`,
    solution: lines(
      `Diagonala pătratului este $BM = BC\\sqrt{2}$, deci $BC = ${tx(l)}$ cm.`,
      `a) $${ar('ABNMC')} = ${ar('BCMN')} + ${ar('ABC')} = ${sum(...S)}${cm2}$.`,
      `b) $O$ și $Q$ sunt pe mediatoarea lui $BC$, de o parte și de alta a ei: $OQ = \\frac{BC\\sqrt{3}}{6} + \\frac{BC}{2} = ${sum(...OQ)}$ cm.`,
      `c) $${ang('OCN')} = ${ang('OCB')} + ${ang('BCN')} = 30^\\circ + 45^\\circ = 75^\\circ$.`,
    ),
    verify: () => close(area(p.A, p.B, p.N, p.M, p.C), val(S[0]) + val(S[1])) && close(dist(p.O, p.Q), val(OQ[0]) + val(OQ[1])) && close(angleAt(p.C, p.O, p.N), 75),
    fig: draw(p, 'A-B-N-M-C-A B-C B-M C-N', { dot: 'O Q' }),
  }
}

// ═════════════════════ lesson II.8: the area of a quadrilateral (pp. 131-135) ═════════════════════

/** p. 132, ex. 1: the areas of three figures */
export function areaList(rng: Rng): Made {
  const a = int(rng, 4, 20), b = a + int(rng, 1, 12), h = int(rng, 3, 12)
  const items: [string, string, number, number][] = [
    [`pătrat cu latura de ${c(a)}`, `${a}^2`, a * a, area([0, 0], [a, 0], [a, a], [0, a])],
    [`dreptunghi cu dimensiunile de ${c(a)} și ${c(b)}`, `${a} \\cdot ${b}`, a * b, area([0, 0], [b, 0], [b, a], [0, a])],
    [`romb cu diagonalele de ${c(a)} și ${c(b)}`, `\\frac{${a} \\cdot ${b}}{2}`, (a * b) / 2, area([-a / 2, 0], [0, -b / 2], [a / 2, 0], [0, b / 2])],
    [`paralelogram cu baza de ${c(b)} și înălțimea corespunzătoare de ${c(h)}`, `${b} \\cdot ${h}`, b * h, area([0, 0], [b, 0], [b + 3, h], [3, h])],
    [`trapez cu bazele de ${c(b)} și ${c(a)} și înălțimea de ${c(h)}`, `\\frac{(${b} + ${a}) \\cdot ${h}}{2}`, ((a + b) * h) / 2, area([0, 0], [b, 0], [2 + a, h], [2, h])],
  ]
  const chosen = [...items].sort(() => rng() - 0.5).slice(0, 3)
  return {
    text: `Calculați aria unui: ${chosen.map((x, i) => `${L[i]}) ${x[0]}`).join('; ')}.`,
    solution: lines(...chosen.map((x, i) => `${L[i]}) $${ar('')} = ${x[1]} = ${fmt(x[2])}${cm2}$.`)),
    verify: () => chosen.every((x) => close(x[2], x[3])),
    noFig: true,
  }
}

/** p. 132, ex. 2-4: the parallelogram or the rhombus from two sides and an angle */
export function sineArea(rng: Rng): Made {
  const deg = pick(rng, [30, 45, 60, 120, 135, 150]), rhombus = rng() < 0.3
  const sinE = deg === 30 || deg === 150 ? mk(1, 2) : deg === 45 || deg === 135 ? mk(1, 2, 2) : mk(1, 2, 3)
  const acute = Math.min(deg, 180 - deg)
  const r = acute === 45 ? pick(rng, [1, 2]) : acute === 60 ? pick(rng, [1, 3]) : 1
  const a = mk(int(rng, 4, 16), 1, r), b = rhombus ? a : mk(int(rng, 3, 14))
  const S = mul(a, b, sinE), p = para(val(a), val(b), deg)
  return {
    text: rhombus
      ? `Calculați aria unui romb cu latura de $${tx(a)}$ cm și măsura unui unghi de $${deg}^\\circ$.`
      : `Calculați aria unui paralelogram cu laturile de $${tx(a)}$ cm și $${tx(b)}$ cm și măsura unui unghi de $${deg}^\\circ$.`,
    solution: lines(
      `Aria paralelogramului este produsul a două laturi consecutive și al sinusului unghiului ascuțit dintre ele.${deg > 90 ? ` Unghiul ascuțit are $180^\\circ - ${deg}^\\circ = ${acute}^\\circ$.` : ''}`,
      `$${ar('')} = ${tx(a)} \\cdot ${tx(b)} \\cdot \\sin ${acute}^\\circ = ${tx(S)}${cm2}$.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), val(S)),
    noFig: true,
  }
}

/** p. 132, ex. 5, 9: the rhombus from a diagonal and the side or the area */
export function rhombusDiagSide(rng: Rng): Made {
  const [x, y, z] = triple(rng, ([, , h]) => h <= 41), byArea = rng() < 0.5, S = 2 * x * y
  const p: Pts = q4([-x, 0], [0, -y], [x, 0], [0, y])
  return {
    text: byArea
      ? `Calculați perimetrul unui romb care are o diagonală de ${c(2 * x)} și aria egală cu ${s2(S)}.`
      : `Calculați aria unui romb cu o diagonală egală cu ${c(2 * x)} și latura de ${c(z)}.`,
    solution: byArea
      ? lines(`Cealaltă diagonală: $d_2 = \\frac{2 \\cdot ${S}}{${2 * x}} = ${2 * y}$ cm.`, `Diagonalele sunt perpendiculare și se înjumătățesc: $l = \\sqrt{${x}^2 + ${y}^2} = ${z}$ cm, deci $\\mathcal{P} = 4 \\cdot ${z} = ${4 * z}$ cm.`)
      : lines(`Diagonalele sunt perpendiculare și se înjumătățesc: $\\frac{d_2}{2} = \\sqrt{${z}^2 - ${x}^2} = ${y}$, deci $d_2 = ${2 * y}$ cm.`, `$${ar('')} = \\frac{d_1 \\cdot d_2}{2} = \\frac{${2 * x} \\cdot ${2 * y}}{2} = ${S}${cm2}$.`),
    verify: () => close(area(p.A, p.B, p.C, p.D), S) && close(dist(p.A, p.B), z) && close(dist(p.A, p.C), 2 * x),
    noFig: true,
  }
}

/** p. 132, ex. 6: the right trapezoid from the small base and the two non-parallel sides */
export function rightTrapezoidSmallBase(rng: Rng): Made {
  const [d, h, l] = triple(rng, ([x, y]) => x <= 30 && y <= 30), b = int(rng, 4, 20), S = ((2 * b + d) * h) / 2
  const p = rightT(b + d, b, h)
  return {
    text: `Calculați aria unui trapez dreptunghic cu baza mică de ${c(b)} și laturile neparalele de ${c(h)} și, respectiv, ${c(l)}.`,
    solution: lines(
      `Latura mai scurtă este perpendiculară pe baze, deci $h = ${h}$ cm. Ducem înălțimea din vârful bazei mici: se formează un triunghi dreptunghic cu ipotenuza ${c(l)} și o catetă ${c(h)}, deci cealaltă catetă este $\\sqrt{${l}^2 - ${h}^2} = ${d}$ cm.`,
      `Baza mare: $B = ${b} + ${d} = ${b + d}$ cm. $${ar('')} = \\frac{(${b + d} + ${b}) \\cdot ${h}}{2} = ${fmt(S)}${cm2}$.`,
    ),
    verify: () => close(dist(p.B, p.C), l) && close(area(p.A, p.B, p.C, p.D), S),
    noFig: true,
  }
}

/** p. 132, ex. 7 and p. 133, ex. 14 a): the isosceles trapezoid from its bases and a leg */
export function isoTrapezoidLeg(rng: Rng): Made {
  const [d, h, l] = triple(rng, ([x, y]) => x <= 30 && y <= 30), b = int(rng, 4, 30), B = b + 2 * d, S = (b + d) * h
  const p = isoT(B, b, h)
  return {
    text: `Calculați aria unui trapez isoscel cu bazele de ${c(b)} și ${c(B)}, iar una dintre laturile neparalele de ${c(l)}.`,
    solution: lines(
      `Ducem înălțimile din capetele bazei mici; pe baza mare rămân două segmente egale cu $\\frac{${B} - ${b}}{2} = ${d}$ cm.`,
      `$h = \\sqrt{${l}^2 - ${d}^2} = ${h}$ cm, deci $${ar('')} = \\frac{(${B} + ${b}) \\cdot ${h}}{2} = ${S}${cm2}$.`,
    ),
    verify: () => close(dist(p.B, p.C), l) && close(area(p.A, p.B, p.C, p.D), S),
    noFig: true,
  }
}

/** p. 132, ex. 8 and p. 133, ex. 14 b): the isosceles trapezoid with the small base, the leg and an angle */
export function isoTrapezoidAngle(rng: Rng): Made {
  const v = pick(rng, [30, 45, 60]), k = int(rng, 2, 14)
  const l = v === 30 ? mk(2 * int(rng, 2, 10)) : v === 45 ? mk(int(rng, 2, 14), 1, 2) : mk(k, 1, 3)
  const b = v === 30 ? mk(k, 1, 3) : v === 45 ? mk(k) : l
  const h = mul(l, v === 30 ? mk(1, 2) : v === 45 ? mk(1, 2, 2) : mk(1, 2, 3))
  const d = mul(l, v === 30 ? mk(1, 2, 3) : v === 45 ? mk(1, 2, 2) : mk(1, 2))
  const Bval = val(b) + 2 * val(d), Bt = sum(b, mul(mk(2), d))
  const m = mul(sum3(b, d), h), p = isoT(Bval, val(b), val(h))
  return {
    text: v === 60
      ? `Trapezul isoscel $ABCD$, cu $AB \\parallel CD$ și $AB < CD$, are $AB = AD = ${tx(b)}$ cm și $${ang('C')} = 60^\\circ$. Calculați aria trapezului.`
      : `Calculați aria unui trapez isoscel cu baza mică de $${tx(b)}$ cm, una dintre laturile neparalele de $${tx(l)}$ cm și măsura unui unghi de $${v}^\\circ$.`,
    solution: lines(
      `Ducem înălțimile din capetele bazei mici. În triunghiul dreptunghic format, $h = ${tx(l)} \\cdot \\sin ${v}^\\circ = ${tx(h)}$ cm, iar cateta de pe baza mare este $${tx(l)} \\cdot \\cos ${v}^\\circ = ${tx(d)}$ cm.`,
      `Baza mare: $${tx(b)} + 2 \\cdot ${tx(d)} = ${Bt}$ cm.`,
      `$${ar('')} = \\frac{(B + b) \\cdot h}{2} = ${tx(m)}${cm2}$.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), val(m)) && close(dist(p.B, p.C), val(l)) && close(angleAt(p.A, p.B, p.D), v),
    noFig: true,
  }
}
/** b + d when both have the same radical */
function sum3(b: E, d: E): E {
  if (b[2] !== d[2]) throw new Error('different radicals')
  return mk(b[0] * d[1] + d[0] * b[1], b[1] * d[1], b[2])
}

/** p. 132, ex. 10 a)-d): the area of a parallelogram from different data */
export function parallelogramArea(rng: Rng): Made {
  const v = pick(rng, ['a', 'b', 'c', 'd'] as const)
  if (v === 'a' || v === 'b') {
    const s = int(rng, 6, 30), h = int(rng, 3, 15), p = para(s, h + 3, (Math.asin(h / (h + 3)) * 180) / Math.PI)
    const [side, seg, pr] = v === 'a' ? ['AB', 'DM', 'M = \\text{pr}_{AB} D'] : ['AD', 'CN', 'N = \\text{pr}_{AD} C']
    return {
      text: `Calculați aria paralelogramului $ABCD$, știind că $${side} = ${s}$ cm și $${seg} = ${h}$ cm, unde $${pr}$.`,
      solution: `$${seg}$ este înălțimea corespunzătoare laturii $${side}$: $${ar('ABCD')} = ${side} \\cdot ${seg} = ${s} \\cdot ${h} = ${s * h}${cm2}$.`,
      verify: () => close(area(p.A, p.B, p.C, p.D), s * h) && close(lineDist(p.D, p.A, p.B), h),
      noFig: true,
    }
  }
  if (v === 'c') {
    const k = int(rng, 2, 9), j = int(rng, 1, 7), a = mk(k, 1, 6), b = mk(j, 1, 2), S = 3 * k * j, p = para(val(a), val(b), 120)
    return {
      text: `Calculați aria paralelogramului $ABCD$, știind că $AB = ${tx(a)}$ cm, $BC = ${tx(b)}$ cm și $${ang('ABC')} = 60^\\circ$.`,
      solution: `$${ar('ABCD')} = AB \\cdot BC \\cdot \\sin 60^\\circ = ${tx(a)} \\cdot ${tx(b)} \\cdot \\frac{\\sqrt{3}}{2} = ${S}${cm2}$.`,
      verify: () => close(area(p.A, p.B, p.C, p.D), S) && close(angleAt(p.B, p.A, p.C), 60),
      noFig: true,
    }
  }
  const k = int(rng, 3, 14), e = 2 * int(rng, 3, 14), d1 = mk(k, 1, 2), S = (k * e) / 2
  const A: Pt = [-val(d1) / 2, 0], C: Pt = [val(d1) / 2, 0], B = polar(e / 2, 225), D = polar(e / 2, 45)
  return {
    text: `Calculați aria paralelogramului $ABCD$, cu $\\{O\\} = AC \\cap BD$, știind că $AC = ${tx(d1)}$ cm, $BD = ${e}$ cm și $${ang('COD')} = 45^\\circ$.`,
    solution: `$${ar('ABCD')} = \\frac{AC \\cdot BD \\cdot \\sin 45^\\circ}{2} = \\frac{${tx(d1)} \\cdot ${e} \\cdot \\frac{\\sqrt{2}}{2}}{2} = ${fmt(S)}${cm2}$.`,
    verify: () => close(area(A, B, C, D), S) && close(angleAt([0, 0], C, D), 45),
    noFig: true,
  }
}

/** p. 133, ex. 10 e): the parallelogram from two sides and a diagonal */
export function parallelogramThreeSides(rng: Rng): Made {
  const [x, y, z, T] = pick(rng, HERON)
  const [ab, bc, ac] = pick(rng, [[x, y, z], [y, x, z], [z, y, x]])
  const t = tri(ab, bc, ac)
  const p: Pts = q4(t.A, t.B, t.C, [t.C[0] - ab, t.C[1]])
  const s = (ab + bc + ac) / 2
  return {
    text: `Calculați aria paralelogramului $ABCD$ cu $AB = ${ab}$ cm, $BC = ${bc}$ cm și $AC = ${ac}$ cm.`,
    solution: lines(
      `Diagonala $AC$ împarte paralelogramul în două triunghiuri congruente. Pentru triunghiul $ABC$, semiperimetrul este $p = ${fmt(s)}$, iar din formula lui Heron:`,
      `$${ar('ABC')} = \\sqrt{p(p - AB)(p - BC)(p - AC)} = ${T}${cm2}$.`,
      `$${ar('ABCD')} = 2 \\cdot ${T} = ${2 * T}${cm2}$.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), 2 * T) && close(dist(p.B, p.C), bc),
    noFig: true,
  }
}

/** p. 133, ex. 11: the area of a rectangle from different data */
export function rectangleArea(rng: Rng): Made {
  const v = pick(rng, ['a', 'b', 'c', 'd'] as const)
  let text = '', solution = '', S = 0, a = 0, b = 0
  if (v === 'a') {
    const k = int(rng, 2, 12), j = int(rng, 2, 12)
    a = k * Math.SQRT2; b = j * Math.SQRT2; S = 2 * k * j
    text = `$AB = ${tx(mk(k, 1, 2))}$ cm și $BC = ${tx(mk(j, 1, 2))}$ cm`
    solution = `$${ar('ABCD')} = AB \\cdot BC = ${S}${cm2}$.`
  } else if (v === 'b') {
    const [x, y, z] = triple(rng)
    a = x; b = y; S = x * y
    text = `$BC = ${y}$ cm și $BD = ${z}$ cm`
    solution = `Din teorema lui Pitagora în triunghiul $BCD$: $CD = \\sqrt{${z}^2 - ${y}^2} = ${x}$ cm, deci $${ar('ABCD')} = ${x} \\cdot ${y} = ${S}${cm2}$.`
  } else if (v === 'c') {
    const k = int(rng, 3, 30), r = pick(rng, [2, 3]), Q1 = mk(k, 1, r)
    a = int(rng, 5, 12); S = 4 * val(Q1); b = S / a
    text = `$${ar('AOD')} = ${tx(Q1)}${cm2}$, unde $\\{O\\} = AC \\cap BD$`
    solution = `Diagonalele se înjumătățesc, deci cele patru triunghiuri cu vârful în $O$ au arii egale: $${ar('ABCD')} = 4 \\cdot ${ar('AOD')} = ${tx(mul(mk(4), Q1))}${cm2}$.`
  } else {
    const [n, q] = pick(rng, [[3, 4], [3, 5], [4, 5], [1, 2], [5, 13], [2, 3]]), k = int(rng, 1, 6), d = q * k * 2
    const AD = mk(d * n, q), AB = mk(d, q, q * q - n * n)
    a = val(AB); b = val(AD); S = a * b
    text = `$AC = ${d}$ cm și $\\cos(${ang('ADB')}) = ${fmt(n / q).length <= 4 ? fmt(n / q) : frac(n, q)}$`
    solution = `$BD = AC = ${d}$ cm. În triunghiul dreptunghic $ABD$: $AD = BD \\cdot \\cos(${ang('ADB')}) = ${tx(AD)}$ cm și $AB = \\sqrt{BD^2 - AD^2} = ${tx(AB)}$ cm. $${ar('ABCD')} = AB \\cdot AD = ${tx(mul(AB, AD))}${cm2}$.`
  }
  const p: Pts = q4([0, 0], [a, 0], [a, b], [0, b])
  return { text: `Calculați aria dreptunghiului $ABCD$, dacă ${text}.`, solution, verify: () => close(area(p.A, p.B, p.C, p.D), S), noFig: true }
}

/** p. 133, ex. 12: the area of a rhombus from different data */
export function rhombusArea(rng: Rng): Made {
  const v = pick(rng, ['a', 'b', 'c', 'd', 'e'] as const), k = int(rng, 4, 20)
  let text = '', solution = '', p: Pts, S: E
  if (v === 'a') {
    const h = int(rng, 3, k - 1)
    p = para(k, k, (Math.asin(h / k) * 180) / Math.PI); S = mk(k * h)
    text = `$AB = ${k}$ cm și $DM = ${h}$ cm, unde $M = \\text{pr}_{AB} D$`
    solution = `$${ar('ABCD')} = AB \\cdot DM = ${k} \\cdot ${h} = ${k * h}${cm2}$.`
  } else if (v === 'b') {
    const a = mk(k, 1, 2)
    p = para(val(a), val(a), 135); S = mk(k * k, 1, 2)
    text = `$AB = ${tx(a)}$ cm și $${ang('ABC')} = 45^\\circ$`
    solution = `$${ar('ABCD')} = AB^2 \\cdot \\sin 45^\\circ = ${tx(sq(a))} \\cdot \\frac{\\sqrt{2}}{2} = ${tx(S)}${cm2}$.`
  } else if (v === 'c') {
    p = para(k, k, 60); S = mk(k * k, 2, 3)
    text = `$AB = ${k}$ cm și $${ang('ABC')} = 120^\\circ$`
    solution = `Unghiul $BAD$ are $60^\\circ$, deci $${ar('ABCD')} = AB^2 \\cdot \\sin 60^\\circ = ${tx(S)}${cm2}$.`
  } else if (v === 'd') {
    const e = int(rng, 4, 24)
    p = q4([-k / 2, 0], [0, -e / 2], [k / 2, 0], [0, e / 2]); S = mk(k * e, 2)
    text = `$AC = ${k}$ cm și $BD = ${e}$ cm`
    solution = `$${ar('ABCD')} = \\frac{AC \\cdot BD}{2} = ${tx(S)}${cm2}$.`
  } else {
    p = para(k, k, 60); S = mk(k * k, 2, 3)
    text = `$BD = ${k}$ cm și $${ang('BAD')} = 60^\\circ$`
    solution = `Triunghiul $ABD$ este isoscel cu un unghi de $60^\\circ$, deci echilateral: $AB = BD = ${k}$ cm. $${ar('ABCD')} = 2 \\cdot \\frac{${k}^2\\sqrt{3}}{4} = ${tx(S)}${cm2}$.`
  }
  return { text: `Calculați aria rombului $ABCD$, dacă ${text}.`, solution, verify: () => close(area(p.A, p.B, p.C, p.D), val(S)), noFig: true }
}

/** p. 133, ex. 13 a), c): the right trapezoid with an angle of 45 or 60 degrees */
export function rightTrapezoidAngle(rng: Rng): Made {
  const v = pick(rng, [45, 60]), b = int(rng, 4, 20), k = int(rng, 3, 16)
  // AB < CD, the right angles at A and D, C on the top right; drawn with CD below
  const d = k, CD = b + d, h = v === 45 ? mk(k) : mk(k, 1, 3)
  const S = mul(mk(2 * b + d, 2), h)
  const BC = v === 45 ? mk(k, 1, 2) : mk(2 * k)
  const p: Pts = q4([0, val(h)], [b, val(h)], [CD, 0], [0, 0])
  return {
    text: v === 45
      ? `Fie $ABCD$ un trapez dreptunghic cu $AB \\parallel CD$, $AB < CD$, $${ang('A')} = ${ang('D')} = 90^\\circ$, $BC = ${tx(BC)}$ cm, $CD = ${CD}$ cm și $${ang('C')} = 45^\\circ$. Calculați aria trapezului.`
      : `Fie $ABCD$ un trapez dreptunghic cu $AB \\parallel CD$, $AB < CD$, $${ang('A')} = ${ang('D')} = 90^\\circ$, $AB = ${b}$ cm, $CD = ${CD}$ cm și $${ang('C')} = 60^\\circ$. Calculați aria trapezului.`,
    solution: lines(
      `Ducem $BE \\perp CD$; atunci $DE = AB$.`,
      v === 45
        ? `În triunghiul $BEC$, $BE = EC = BC \\cdot \\sin 45^\\circ = ${k}$ cm, deci $AB = ${CD} - ${k} = ${b}$ cm.`
        : `$EC = ${CD} - ${b} = ${k}$ cm și $BE = EC \\cdot \\operatorname{tg} 60^\\circ = ${tx(h)}$ cm.`,
      `$${ar('ABCD')} = \\frac{(${CD} + ${b}) \\cdot BE}{2} = ${tx(S)}${cm2}$.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), val(S)) && close(angleAt(p.C, p.B, p.D), v) && close(dist(p.B, p.C), val(BC)),
    fig: draw(p, Q, { ra: ['BAD', 'ADC'] }),
  }
}

/** p. 133, ex. 13 b), 14 c), 18, 19: trapezoids with perpendicular diagonals */
export function perpDiagonalTrapezoid(rng: Rng): Made {
  if (rng() < 0.5) {
    const m = int(rng, 4, 30), d = int(rng, 1, m - 1), a = m + d, b = m - d, p = isoT(a, b, m)
    const byMid = rng() < 0.5
    return {
      text: byMid
        ? `Aflați aria unui trapez isoscel cu diagonalele perpendiculare și linia mijlocie de ${c(m)}.`
        : `Aflați aria unui trapez isoscel cu diagonalele perpendiculare și bazele de ${c(a)} și ${c(b)}.`,
      solution: lines(
        'În trapezul isoscel cu diagonalele perpendiculare, înălțimea este egală cu linia mijlocie (jumătate din suma bazelor).',
        `$h = ${byMid ? m : `\\frac{${a} + ${b}}{2} = ${m}`}$ cm, deci $${ar('')} = l_m \\cdot h = ${m}^2 = ${m * m}${cm2}$.`,
      ),
      verify: () => close(area(p.A, p.B, p.C, p.D), m * m) && perp(meet(p.A, p.C, p.B, p.D), p.A, p.B),
      noFig: true,
    }
  }
  const [x, y] = pick(rng, [[3, 4], [2, 3], [1, 2], [3, 5]]), k = int(rng, 1, 6)
  const b = x * x * k, a = y * y * k, h = x * y * k, S = ((a + b) * h) / 2, p = rightT(a, b, h)
  return {
    text: `Aflați aria unui trapez dreptunghic cu diagonalele perpendiculare, având bazele de ${c(b)} și ${c(a)}.`,
    solution: lines(
      'Fie $ABCD$ trapezul, cu unghiurile drepte în $A$ și $D$. Din $AC \\perp BD$ rezultă că triunghiurile dreptunghice $ADC$ și $BAD$ sunt asemenea, deci $\\frac{DC}{AD} = \\frac{AD}{AB}$, adică $h^2 = AB \\cdot CD$.',
      `$h = \\sqrt{${a} \\cdot ${b}} = ${h}$ cm, deci $${ar('')} = \\frac{(${a} + ${b}) \\cdot ${h}}{2} = ${fmt(S)}${cm2}$.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), S) && perp(meet(p.A, p.C, p.B, p.D), p.A, p.B),
    noFig: true,
  }
}

/** p. 133, ex. 15, 16: the rectangle from the perimeter and the ratio of its sides */
export function rectangleRatios(rng: Rng): Made {
  const byPct = rng() < 0.5
  const pct = pick(rng, [20, 25, 50, 75]), [u, v] = byPct ? reduce(100, 100 + pct) : pick(rng, [[5, 7], [2, 3], [3, 4], [3, 5], [4, 7], [5, 8]])
  const k = int(rng, 1, 9), w = u * k, l = v * k, P = 2 * (w + l), S = w * l
  return {
    text: byPct
      ? `Lungimea unui dreptunghi este cu $${pct}\\%$ mai mare decât lățimea, iar perimetrul este de ${c(P)}. Aflați aria dreptunghiului.`
      : `Un dreptunghi are dimensiunile direct proporționale cu numerele $${u}$ și $${v}$, iar perimetrul egal cu ${c(P)}. Aflați aria dreptunghiului.`,
    solution: lines(
      byPct
        ? `$L = l + \\frac{${pct}}{100} \\cdot l = ${frac(v, u)} \\cdot l$ și $L + l = ${P / 2}$, deci $l = ${w}$ cm și $L = ${l}$ cm.`
        : `$\\frac{a}{${u}} = \\frac{b}{${v}} = k$ și $2(a + b) = ${P}$, deci $k = ${k}$, $a = ${w}$ cm, $b = ${l}$ cm.`,
      `$${ar('')} = ${w} \\cdot ${l} = ${S}${cm2}$.`,
    ),
    verify: () => close(area([0, 0], [l, 0], [l, w], [0, w]), S) && 2 * (l + w) === P && (!byPct || close(l, w * (1 + pct / 100))) && l * u === w * v,
    noFig: true,
  }
}

/** p. 133, ex. 17 and p. 137-138, tests 1.2, 3.3: the rhombus and the distance between two parallel sides */
export function rhombusDistance(rng: Rng): Made {
  const [x, y, z] = triple(rng, ([, , h]) => h <= 45), S = 2 * x * y
  const p: Pts = q4([-y, 0], [0, -x], [y, 0], [0, x])
  return {
    text: `Rombul $ABCD$ are latura $AB = ${z}$ cm și diagonala $BD = ${2 * x}$ cm. Calculați: a) aria rombului; b) distanța dintre două laturi opuse.`,
    solution: lines(
      `a) Fie $\\{O\\} = AC \\cap BD$. $BO = ${x}$ cm și $AO = \\sqrt{${z}^2 - ${x}^2} = ${y}$ cm, deci $AC = ${2 * y}$ cm și $${ar('ABCD')} = \\frac{AC \\cdot BD}{2} = ${S}${cm2}$.`,
      `b) $${ar('ABCD')} = AB \\cdot d$, deci $d = \\frac{${S}}{${z}} = ${num(S, z)}$ cm.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), S) && close(dist(p.A, p.B), z) && close(lineDist(p.D, p.B, p.C), S / z),
    fig: draw(p, Q + ' A-C B-D'),
  }
}

/** p. 133, ex. 20, 21: a quadrilateral split by the diagonal AC */
export function quadTwoTriangles(rng: Rng): Made {
  const right = rng() < 0.5
  // AC = e; the triangle ABC is isosceles with height h2
  const pool: [number, number, number, number, number, number][] = []
  for (const [a, b, e] of TRIPLES) {
    if (right) {
      for (const [x, h2, z] of TRIPLES) if (z === e && x !== a) pool.push([a, b, e, x, h2, z])
    } else {
      // ADC: AD = AC = e, DC = 2a, height b; ABC: AB = BC = z, base AC = e
      for (const [x, h2, z] of TRIPLES) if (2 * x === e && z !== e) pool.push([a, b, e, x, h2, z])
    }
  }
  const [a, b, e, x, h2, z] = pick(rng, pool)
  const first = right ? (a * b) / 2 : a * b, second = x * h2
  const A: Pt = [0, 0], C: Pt = [e, 0]
  const D: Pt = right ? [(a * a) / e, (a * b) / e] : [e - (2 * a * a) / e, (2 * a * b) / e]
  let B: Pt = [e / 2, -h2]
  if (right) {
    // AB = AC = e, BC = 2x
    const cosA = 1 - (2 * x * x) / (e * e)
    B = [e * cosA, -e * Math.sqrt(1 - cosA * cosA)]
  }
  const p: Pts = q4(A, B, C, D)
  return {
    text: right
      ? `În patrulaterul convex $ABCD$ se cunosc $${ang('ADC')} = 90^\\circ$, $AB \\equiv AC$, $AD = ${a}$ cm, $DC = ${b}$ cm și $BC = ${2 * x}$ cm. Calculați aria patrulaterului.`
      : `Patrulaterul convex $ABCD$ are $DC = ${2 * a}$ cm, $AB = BC = ${z}$ cm și $AD \\equiv AC$, $AD = ${e}$ cm. Calculați aria patrulaterului.`,
    solution: right
      ? lines(
        `În triunghiul dreptunghic $ADC$: $AC = \\sqrt{${a}^2 + ${b}^2} = ${e}$ cm și $${ar('ADC')} = \\frac{${a} \\cdot ${b}}{2} = ${fmt(first)}${cm2}$.`,
        `Triunghiul $ABC$ este isoscel ($AB = AC = ${e}$ cm); înălțimea din $A$: $\\sqrt{${e}^2 - ${x}^2} = ${h2}$ cm, deci $${ar('ABC')} = \\frac{${2 * x} \\cdot ${h2}}{2} = ${second}${cm2}$.`,
        `$${ar('ABCD')} = ${fmt(first)} + ${second} = ${fmt(first + second)}${cm2}$.`,
      )
      : lines(
        `$AC = AD = ${e}$ cm. Triunghiul $ADC$ este isoscel; înălțimea din $A$: $\\sqrt{${e}^2 - ${a}^2} = ${b}$ cm, deci $${ar('ADC')} = \\frac{${2 * a} \\cdot ${b}}{2} = ${first}${cm2}$.`,
        `În triunghiul isoscel $ABC$ înălțimea din $B$ este $\\sqrt{${z}^2 - ${x}^2} = ${h2}$ cm, deci $${ar('ABC')} = \\frac{${e} \\cdot ${h2}}{2} = ${second}${cm2}$.`,
        `$${ar('ABCD')} = ${first} + ${second} = ${first + second}${cm2}$.`,
      ),
    verify: () => close(area(p.A, p.C, p.D), first) && close(area(p.A, p.B, p.C), second) && close(dist(p.C, p.D), right ? b : 2 * a)
      && close(dist(p.A, p.D), right ? a : e) && close(dist(p.A, p.B), right ? e : z) && close(dist(p.B, p.C), right ? 2 * x : z),
    noFig: true,
  }
}

/** p. 133, ex. 22, 23 and p. 138, test 4.1: the angles from the area */
export function anglesFromArea(rng: Rng): Made {
  const deg = pick(rng, [30, 45, 60]), diag = rng() < 0.5
  const k = deg === 30 ? mk(1, 2) : deg === 45 ? mk(1, 2, 2) : mk(1, 2, 3)
  const a = diag ? 2 * int(rng, 3, 12) : int(rng, 4, 20), b = int(rng, 3, 18)
  const S = mul(mk(a * b, diag ? 2 : 1), k)
  const name = deg === 30 ? '\\frac{1}{2}' : deg === 45 ? '\\frac{\\sqrt{2}}{2}' : '\\frac{\\sqrt{3}}{2}'
  const p = diag ? q4([-a / 2, 0], polar(b / 2, 180 + deg), [a / 2, 0], polar(b / 2, deg)) : para(a, b, deg)
  return {
    text: diag
      ? `Un paralelogram are aria egală cu $${tx(S)}${cm2}$, iar diagonalele de ${c(a)} și ${c(b)}. Aflați măsurile unghiurilor dintre diagonale.`
      : `Un paralelogram are aria egală cu $${tx(S)}${cm2}$, iar laturile de ${c(a)} și ${c(b)}. Aflați măsurile unghiurilor paralelogramului.`,
    solution: lines(
      diag
        ? `$${ar('')} = \\frac{d_1 \\cdot d_2 \\cdot \\sin u}{2}$, deci $\\sin u = \\frac{2 \\cdot ${tx(S)}}{${a} \\cdot ${b}} = ${name}$ și unghiul ascuțit are $u = ${deg}^\\circ$.`
        : `$${ar('')} = AB \\cdot AD \\cdot \\sin A$, deci $\\sin A = \\frac{${tx(S)}}{${a} \\cdot ${b}} = ${name}$ și unghiul ascuțit are $${deg}^\\circ$.`,
      `Unghiurile sunt de $${deg}^\\circ$ și $${180 - deg}^\\circ$${diag ? '' : ', cele opuse fiind congruente'}.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), val(S)),
    noFig: true,
  }
}

/** p. 133, ex. 24, p. 134, ex. 29, 30 and p. 139, I.6: the rectangle from its diagonal */
export function rectangleDiagonalAngle(rng: Rng): Made {
  const v = pick(rng, ['dd', 'acd', 'side'] as const), k = int(rng, 2, 14)
  const d = v === 'dd' && rng() < 0.4 ? mk(2 * k, 1, 6) : mk(2 * k)
  const half = val(d) / 2
  const S = mul(sq(d), mk(1, 4, 3))
  const th = pick(rng, [60, 120])
  const a = half * Math.sqrt(3), b = half
  const p: Pts = q4([0, 0], [a, 0], [a, b], [0, b])
  const AB = mk(k, 1, 3)
  return {
    text: v === 'dd'
      ? `Calculați aria unui dreptunghi care are diagonala de $${tx(d)}$ cm și măsura unghiului dintre diagonale de $${th}^\\circ$.`
      : v === 'acd'
        ? `Calculați aria dreptunghiului $ABCD$ care are diagonala de $${tx(d)}$ cm și $${ang('ACD')} = 30^\\circ$.`
        : `Un dreptunghi $ABCD$ are $AB = ${tx(AB)}$ cm și diagonala de $${tx(d)}$ cm. Calculați aria dreptunghiului și măsura unghiului ascuțit dintre diagonale.`,
    solution: lines(
      v === 'dd'
        ? `Diagonalele se înjumătățesc și sunt congruente: unghiul ascuțit dintre ele are $60^\\circ$. $${ar('')} = \\frac{d^2 \\cdot \\sin 60^\\circ}{2} = ${tx(S)}${cm2}$.`
        : v === 'acd'
          ? `În triunghiul dreptunghic $ACD$: $AD = \\frac{AC}{2} = ${tx(mul(d, mk(1, 2)))}$ cm și $CD = AC \\cdot \\cos 30^\\circ = ${tx(mul(d, mk(1, 2, 3)))}$ cm, deci $${ar('')} = AD \\cdot CD = ${tx(S)}${cm2}$.`
          : `$AD = \\sqrt{AC^2 - AB^2} = ${tx(mul(d, mk(1, 2)))}$ cm, deci $${ar('')} = ${tx(S)}${cm2}$. Cum $AD$ este jumătate din diagonală, triunghiul $AOD$ este echilateral și unghiul dintre diagonale are $60^\\circ$.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), val(S)) && close(dist(p.A, p.C), val(d)) && close(angleAt(mid(p.A, p.C), p.A, p.D), 60) && (v !== 'side' || close(a, val(AB))),
    noFig: true,
  }
}

/** p. 133, ex. 25: the parallelogram with AC perpendicular to AB */
export function parallelogramDiagonalPerp(rng: Rng): Made {
  const [x, y, z] = triple(rng, ([, , h]) => h <= 65), S = x * y
  const p: Pts = q4([0, 0], [x, 0], [0, y], [-x, y])
  return {
    text: `Paralelogramul $ABCD$ are diagonala $AC \\perp AB$ și laturile $AB = ${x}$ cm și $BC = ${z}$ cm. Calculați aria paralelogramului.`,
    solution: lines(
      `În triunghiul dreptunghic $BAC$: $AC = \\sqrt{${z}^2 - ${x}^2} = ${y}$ cm.`,
      `$AC$ este înălțimea corespunzătoare laturii $AB$: $${ar('ABCD')} = AB \\cdot AC = ${S}${cm2}$.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), S) && close(dist(p.B, p.C), z) && perp(p.A, p.B, p.C),
    fig: draw(p, Q + ' A-C'),
  }
}

/** p. 134, ex. 26: the parallelogram with BD = AD */
export function parallelogramIsosDiagonal(rng: Rng): Made {
  const [x, h, e] = triple(rng, ([a, b]) => a <= 30 && b <= 40), AB = 2 * x, P = 2 * (AB + e), S = AB * h
  const p: Pts = q4([0, 0], [AB, 0], [AB + x, h], [x, h])
  return {
    text: `Paralelogramul $ABCD$ are perimetrul de ${c(P)}. Știind că $BD = AD = ${e}$ cm, calculați înălțimea paralelogramului corespunzătoare laturii $AB$ și aria sa.`,
    solution: lines(
      `$AB + AD = ${P / 2}$, deci $AB = ${P / 2} - ${e} = ${AB}$ cm.`,
      `Triunghiul $ABD$ este isoscel cu baza $AB$: înălțimea din $D$ cade în mijlocul bazei, deci $h = \\sqrt{${e}^2 - ${x}^2} = ${h}$ cm.`,
      `$${ar('ABCD')} = AB \\cdot h = ${S}${cm2}$.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), S) && close(dist(p.B, p.D), e) && close(dist(p.A, p.D), e),
    fig: draw(p, Q + ' B-D'),
  }
}

/** p. 134, ex. 27: both heights of a parallelogram */
export function parallelogramHeights(rng: Rng): Made {
  const [x, y, z, T] = pick(rng, HERON), S = 2 * T
  const [ab, bc, ac] = pick(rng, [[x, y, z], [y, z, x], [x, z, y]])
  const t = tri(ab, bc, ac)
  const p: Pts = q4(t.A, t.B, t.C, [t.C[0] - ab, t.C[1]])
  return {
    text: `Un paralelogram $ABCD$ are laturile $AB = ${ab}$ cm, $BC = ${bc}$ cm și diagonala $AC = ${ac}$ cm. Calculați înălțimile paralelogramului și aria sa.`,
    solution: lines(
      `Aria triunghiului $ABC$ (formula lui Heron) este $${T}${cm2}$, deci $${ar('ABCD')} = ${S}${cm2}$.`,
      `Înălțimea corespunzătoare laturii $AB$: $\\frac{${S}}{${ab}} = ${num(S, ab)}$ cm; cea corespunzătoare laturii $BC$: $\\frac{${S}}{${bc}} = ${num(S, bc)}$ cm.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), S) && close(lineDist(p.D, p.A, p.B), S / ab) && close(lineDist(p.A, p.B, p.C), S / bc),
    noFig: true,
  }
}

/** p. 134, ex. 28: angle A = 60, BD perpendicular to AD, the bisector of A */
export function parallelogramBisector(rng: Rng): Made {
  const a = 2 * int(rng, 3, 40), S = mk(a * a, 4, 3), AM = mk(a, 3, 3)
  const p = para(a, a / 2, 60)
  p.M = meet(p.B, p.D, p.A, polar(1, 30))
  return {
    text: `Paralelogramul $ABCD$ are $${ang('A')} = 60^\\circ$, latura $AB = ${a}$ cm și diagonala $BD \\perp AD$. Calculați aria paralelogramului. Dacă bisectoarea unghiului $A$ intersectează diagonala $BD$ în $M$, calculați lungimea segmentului $AM$.`,
    solution: lines(
      `Triunghiul $ADB$ este dreptunghic în $D$ cu $${ang('A')} = 60^\\circ$, deci $AD = \\frac{AB}{2} = ${a / 2}$ cm și $BD = ${tx(mk(a, 2, 3))}$ cm.`,
      `$${ar('ABCD')} = AD \\cdot BD = ${tx(S)}${cm2}$.`,
      `În triunghiul dreptunghic $ADM$, $${ang('DAM')} = 30^\\circ$, deci $AM = \\frac{AD}{\\cos 30^\\circ} = ${tx(AM)}$ cm.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), val(S)) && perp(p.D, p.A, p.B) && close(dist(p.A, p.M), val(AM)) && close(angleAt(p.A, p.B, p.M), 30),
    fig: draw(p, Q + ' B-D A-M', { ra: ['ADB'] }),
  }
}

/** p. 134, ex. 31: the right trapezoid and the distance from the midpoint of the height side */
export function rightTrapezoidMidpoint(rng: Rng): Made {
  const [d, h, l] = triple(rng, ([x, y]) => x <= 24 && y <= 24), b = int(rng, 4, 20), a = b + d, S = ((a + b) * h) / 2
  const p = rightT(a, b, h)
  p.M = mid(p.A, p.D)
  return {
    text: `În trapezul dreptunghic $ABCD$, cu $AB \\parallel CD$, $AB > CD$, $${ang('A')} = ${ang('D')} = 90^\\circ$, se cunosc $AD = ${h}$ cm, $AB = ${a}$ cm și $BC = ${l}$ cm. Aflați: a) aria trapezului; b) distanța de la mijlocul $M$ al laturii $AD$ la dreapta $BC$.`,
    solution: lines(
      `a) Ducem $CE \\perp AB$: $EB = \\sqrt{${l}^2 - ${h}^2} = ${d}$, deci $CD = ${a} - ${d} = ${b}$ cm. $${ar('ABCD')} = \\frac{(${a} + ${b}) \\cdot ${h}}{2} = ${fmt(S)}${cm2}$.`,
      `b) $${ar('MAB')} + ${ar('MDC')} = \\frac{AM \\cdot AB}{2} + \\frac{DM \\cdot CD}{2} = ${fmt(S / 2)}$, deci $${ar('MBC')} = ${fmt(S)} - ${fmt(S / 2)} = ${fmt(S / 2)}${cm2}$.`,
      `Distanța este $\\frac{2 \\cdot ${fmt(S / 2)}}{BC} = ${num((a + b) * h, 2 * l)}$ cm.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), S) && close(dist(p.B, p.C), l) && close(lineDist(p.M, p.B, p.C), S / l),
    fig: draw(p, Q + ' M-B M-C', { ra: ['BAD', 'ADC'], dot: 'M' }),
  }
}

/** p. 134, ex. 32: the triangle formed by the non-parallel sides against the trapezoid */
export function trapezoidExtended(rng: Rng): Made {
  const [d, h, l] = triple(rng, ([x, y]) => x <= 24 && y <= 40), r = pick(rng, [2, 3])
  const b = r * d, a = b + 2 * d, S = ((a + b) * h) / 2
  const pct = r === 2 ? 75 : 64 // 100 · (1 − (b/a)²)
  const p = isoT(a, b, h)
  p.M = meet(p.A, p.D, p.B, p.C)
  const H = p.M[1]
  return {
    text: `Trapezul $ABCD$ are bazele $AB = ${a}$ cm și $CD = ${b}$ cm, iar laturile neparalele $AD = BC = ${l}$ cm. Calculați aria trapezului. Dacă $AD \\cap BC = \\{M\\}$, aflați cât la sută din aria triunghiului $ABM$ reprezintă aria trapezului.`,
    solution: lines(
      `$h = \\sqrt{${l}^2 - ${d}^2} = ${h}$ cm, deci $${ar('ABCD')} = \\frac{(${a} + ${b}) \\cdot ${h}}{2} = ${S}${cm2}$.`,
      `$CD \\parallel AB$, deci $\\triangle MDC \\sim \\triangle MAB$: înălțimea $H$ din $M$ a triunghiului $MAB$ verifică $\\frac{H - ${h}}{H} = \\frac{${b}}{${a}}$, deci $H = ${num(a * h, a - b)}$ cm și $${ar('ABM')} = \\frac{${a} \\cdot H}{2} = ${num(a * a * h, 2 * (a - b))}${cm2}$.`,
      `$\\frac{${ar('ABCD')}}{${ar('ABM')}} \\cdot 100 = ${fmt(pct)}$, deci $${fmt(pct)}\\%$.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), S) && close(dist(p.A, p.D), l) && close((area(p.A, p.B, p.C, p.D) / area(p.A, p.B, p.M)) * 100, pct) && close(H, (a * h) / (a - b)),
    fig: draw(p, Q + ' D-M-C'),
  }
}

/** p. 134, ex. 33: the isosceles trapezoid with the diagonal perpendicular to the leg */
export function isoTrapezoidPerpDiagonal(rng: Rng): Made {
  const pool: [number, number, number][] = []
  for (const [x, y, z] of triples(120)) if (x > y && z <= 150 && (x * x - y * y) % z === 0) pool.push([x, y, z])
  const [ac, bc, ab] = pick(rng, pool)
  const cd = (ac * ac - bc * bc) / ab, h = (ac * bc) / ab, S = ((ab + cd) * h) / 2
  const p = isoT(ab, cd, h)
  return {
    text: `Trapezul isoscel $ABCD$, cu $AB \\parallel CD$, $AB > CD$, are diagonala $AC \\perp BC$. Calculați aria trapezului, știind că $AC = ${ac}$ cm și $BC = ${bc}$ cm.`,
    solution: lines(
      `În triunghiul dreptunghic $ACB$: $AB = \\sqrt{${ac}^2 + ${bc}^2} = ${ab}$ cm, iar înălțimea din $C$ este $CF = \\frac{AC \\cdot BC}{AB} = ${num(ac * bc, ab)}$ cm.`,
      `$AF = \\frac{AC^2}{AB} = ${num(ac * ac, ab)}$ cm, iar $AF$ este egal cu semisuma bazelor (trapez isoscel).`,
      `$${ar('ABCD')} = AF \\cdot CF = ${num(ac * ac * ac * bc, ab * ab)}${cm2}$ (baza mică este $CD = ${cd}$ cm).`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), S) && close(dist(p.A, p.C), ac) && close(dist(p.B, p.C), bc) && perp(p.C, p.A, p.B),
    fig: draw(p, Q + ' A-C', { ra: ['ACB'] }),
  }
}

/** p. 134, ex. 34: the rectangle from CD and the distance AE to the diagonal */
export function rectangleAltitude(rng: Rng): Made {
  const k = int(rng, 1, 10), sixty = rng() < 0.5
  if (sixty) {
    const cd = 2 * k * 3, AE = mk(cd, 2, 3), S = mk(cd * cd, 1, 3)
    const p: Pts = q4([0, val(mk(cd, 1, 3))], [0, 0], [cd, 0], [cd, val(mk(cd, 1, 3))])
    p.E = foot(p.A, p.B, p.D)
    return {
      text: `Fie $ABCD$ un dreptunghi, cu $AB < BC$ și $CD = ${cd}$ cm. Știind că $AE \\perp BD$, $E \\in BD$, astfel încât $AE = ${tx(AE)}$ cm, aflați aria dreptunghiului.`,
      solution: lines(
        `$AB = CD = ${cd}$ cm. În triunghiul dreptunghic $AEB$: $\\sin(${ang('ABE')}) = \\frac{AE}{AB} = \\frac{\\sqrt{3}}{2}$, deci $${ang('ABD')} = 60^\\circ$.`,
        `$AD = AB \\cdot \\operatorname{tg} 60^\\circ = ${tx(mk(cd, 1, 3))}$ cm, deci $${ar('ABCD')} = ${tx(S)}${cm2}$.`,
      ),
      verify: () => close(dist(p.A, p.E), val(AE)) && close(area(p.A, p.B, p.C, p.D), val(S)),
      fig: draw(p, Q + ' B-D A-E', { ra: ['AEB'] }),
    }
  }
  const [u, v, w] = pick(rng, [[4, 3, 5], [12, 5, 13], [15, 8, 17]] as const)
  const s = int(rng, 1, 3), cd = v * w * s, ad = u * w * s, AE = u * v * s, S = cd * ad
  const p: Pts = q4([0, ad], [0, 0], [cd, 0], [cd, ad])
  p.E = foot(p.A, p.B, p.D)
  return {
    text: `Fie $ABCD$ un dreptunghi, cu $AB < BC$ și $CD = ${cd}$ cm. Știind că $AE \\perp BD$, $E \\in BD$, și $AE = ${AE}$ cm, aflați aria dreptunghiului.`,
    solution: lines(
      `$AB = CD = ${cd}$ cm și $BE = \\sqrt{AB^2 - AE^2} = ${Math.round(Math.sqrt(cd * cd - AE * AE))}$ cm.`,
      `$\\triangle ABE \\sim \\triangle DBA$, deci $\\frac{AE}{AD} = \\frac{BE}{AB}$, de unde $AD = \\frac{AE \\cdot AB}{BE} = ${ad}$ cm.`,
      `$${ar('ABCD')} = ${cd} \\cdot ${ad} = ${S}${cm2}$.`,
    ),
    verify: () => close(dist(p.A, p.E), AE) && close(area(p.A, p.B, p.C, p.D), S) && cd < ad,
    fig: draw(p, Q + ' B-D A-E', { ra: ['AEB'] }),
  }
}

/** p. 134, ex. 35: the parallelogram with AB perpendicular to BD */
export function parallelogramSegments(rng: Rng): Made {
  const [x, y, z] = pick(rng, [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]] as const)
  const k = z <= 5 ? int(rng, 1, 5) : 1
  const ab = x * z * k, bd = y * z * k, AM = x * x * k, MD = y * y * k, AD = AM + MD, S = ab * bd
  // B at the origin, A on the left, D above
  const A: Pt = [-ab, 0], B: Pt = [0, 0], D: Pt = [0, bd]
  const p: Pts = q4(A, B, [ab, bd], D)
  p.M = foot(B, A, D)
  return {
    text: `În paralelogramul $ABCD$, $AB \\perp BD$ și $BM \\perp AD$, $M \\in AD$. Știind că $AB = ${ab}$ cm și $MD = ${MD}$ cm, aflați aria paralelogramului.`,
    solution: lines(
      `În triunghiul dreptunghic $ABD$, din teorema catetei $AB^2 = AM \\cdot AD$. Notăm $AM = x$: $x(x + ${MD}) = ${ab * ab}$.`,
      `$\\left(x + ${fmt(MD / 2)}\\right)^2 = ${ab * ab} + ${fmt((MD * MD) / 4)} = ${fmt(ab * ab + (MD * MD) / 4)} = ${fmt(AM + MD / 2)}^2$, deci $x = ${AM}$ și $AD = ${AD}$ cm.`,
      `$BD = \\sqrt{AD^2 - AB^2} = ${bd}$ cm, iar $${ar('ABCD')} = AB \\cdot BD = ${S}${cm2}$.`,
    ),
    verify: () => close(dist(p.M, p.D), MD) && close(dist(p.A, p.M), AM) && close(area(p.A, p.B, p.C, p.D), S) && perp(p.M, p.B, p.D),
    fig: draw(p, Q + ' B-D B-M', { ra: ['AMB', 'ABD'] }),
  }
}

/** p. 134, ex. 36: the side of the rhombus is the mean proportional of the diagonals */
export function rhombusMeanProportional(rng: Rng): Made {
  const a = int(rng, 2, 60), S = (a * a) / 2, p = para(a, a, 30)
  return {
    text: `Rombul $ABCD$ are latura $AB = ${a}$ cm, medie proporțională a diagonalelor $AC$ și $BD$. Calculați măsurile unghiurilor rombului și aria lui.`,
    solution: lines(
      `$AB^2 = AC \\cdot BD = ${a * a}$, deci $${ar('ABCD')} = \\frac{AC \\cdot BD}{2} = \\frac{${a * a}}{2} = ${fmt(S)}${cm2}$.`,
      `Dar $${ar('ABCD')} = AB^2 \\cdot \\sin u$, unde $u$ este unghiul ascuțit. Rezultă $\\sin u = \\frac{1}{2}$, deci unghiurile rombului sunt de $30^\\circ$ și $150^\\circ$.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), S) && close(dist(p.A, p.C) * dist(p.B, p.D), a * a),
    noFig: true,
  }
}

// ───────────────────────── level 3 of lesson 8 ─────────────────────────

/** p. 134, ex. 37: the right trapezoid with perpendicular diagonals from the ratio of the bases and the area */
export function rightTrapezoidRatio(rng: Rng): Made {
  const [x, y] = pick(rng, [[1, 2], [2, 3], [3, 4], [1, 3]] as const), s = int(rng, 1, 3)
  const P = x * x, R = y * y, t = (R - P) * s, m = x * y
  const b = P * t, a = R * t, h = m * t, S = ((a + b) * h) / 2
  const d1 = P * m * s, d2 = R * m * s
  const p = rightT(a, b, h)
  p.M = meet(p.A, p.D, p.B, p.C)
  return {
    text: `Într-un trapez dreptunghic $ABCD$ ($AB > CD$, $${ang('A')} = ${ang('D')} = 90^\\circ$) cu diagonalele perpendiculare, raportul bazelor este $\\frac{CD}{AB} = ${frac(P, R)}$. Știind că aria trapezului este de ${s2(S)}, aflați: a) lungimile bazelor și înălțimea; b) distanțele de la punctul $M$, în care se intersectează dreptele laturilor neparalele, la bazele trapezului.`,
    solution: lines(
      `a) Fie $CD = ${P}k$, $AB = ${R}k$. Din diagonale perpendiculare, $AD^2 = AB \\cdot CD$, deci $AD = ${m}k$. $${ar('ABCD')} = \\frac{(${P}k + ${R}k) \\cdot ${m}k}{2} = ${S}$, deci $k = ${t}$: $CD = ${b}$ cm, $AB = ${a}$ cm, $h = ${h}$ cm.`,
      `b) $\\triangle MDC \\sim \\triangle MAB$, deci $\\frac{MD}{MA} = \\frac{CD}{AB}$ și $MA - MD = ${h}$. Rezultă $MD = ${d1}$ cm (până la baza mică) și $MA = ${d2}$ cm (până la baza mare).`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), S) && perp(meet(p.A, p.C, p.B, p.D), p.A, p.B) && close(dist(p.M, p.D), d1) && close(dist(p.M, p.A), d2),
    fig: draw(p, Q + ' D-M-C A-C B-D'),
  }
}

/** p. 134, ex. 38: the parallelogram from one side and both diagonals */
export function parallelogramTwoDiagonals(rng: Rng): Made {
  const pool: [number, number, number, number][] = []
  for (const [x, y, z, T] of HERON) {
    for (const [ao, od, ad] of [[x, y, z], [z, y, x], [z, x, y]]) {
      // AB² = 2(AO² + DO²) − AD² must exceed AD²
      if (ao > od && ao * ao + od * od > ad * ad) pool.push([ao, od, ad, T])
    }
  }
  const [ao, od, ad, T] = pick(rng, pool)
  const O: Pt = [0, 0], A: Pt = [-ao, 0], C: Pt = [ao, 0]
  const u = (ad * ad - ao * ao - od * od) / (-2 * ao * od)
  const D: Pt = [-od * u, od * Math.sqrt(1 - u * u)]
  const p: Pts = q4(A, [-D[0], -D[1]], C, D)
  const S = 4 * T
  return {
    text: `Fie $ABCD$ un paralelogram cu $AD < AB$, $AD = ${ad}$ cm, $AC = ${2 * ao}$ cm și $BD = ${2 * od}$ cm. Calculați: a) aria paralelogramului; b) distanța de la $A$ la dreapta $BD$ și distanța de la $B$ la dreapta $AC$.`,
    solution: lines(
      `a) Fie $\\{O\\} = AC \\cap BD$: $AO = ${ao}$, $DO = ${od}$, $AD = ${ad}$. Din formula lui Heron, $${ar('AOD')} = ${T}${cm2}$, deci $${ar('ABCD')} = 4 \\cdot ${T} = ${S}${cm2}$.`,
      `b) $${ar('AOD')} = \\frac{DO \\cdot d(A, BD)}{2}$, deci $d(A, BD) = ${num(2 * T, od)}$ cm; $${ar('AOB')} = ${T}$ și $d(B, AC) = \\frac{2 \\cdot ${T}}{${ao}} = ${num(2 * T, ao)}$ cm.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), S) && close(dist(p.A, p.D), ad) && close(lineDist(p.A, p.B, p.D), (2 * T) / od) && close(lineDist(p.B, p.A, p.C), (2 * T) / ao) && dist(p.A, p.B) > ad && O[0] === 0,
    fig: draw({ ...p, O }, Q + ' A-C B-D'),
  }
}

/** p. 134, ex. 39: BD ⊥ AD and A = 2·ABD */
export function parallelogramSqrtSeven(rng: Rng): Made {
  const x = int(rng, 2, 48), AC = mk(x, 1, 7), S = mk(x * x, 1, 3)
  const p = para(2 * x, x, 60)
  return {
    text: `În paralelogramul $ABCD$, $BD \\perp AD$, $AC = ${tx(AC)}$ cm și $${ang('A')} = 2 \\cdot ${ang('ABD')}$. Calculați: a) lungimile laturilor; b) aria paralelogramului; c) cât la sută din aria paralelogramului reprezintă aria triunghiului $AOD$, unde $\\{O\\} = AC \\cap BD$.`,
    solution: lines(
      `a) În triunghiul $ADB$, dreptunghic în $D$, $${ang('A')} + ${ang('ABD')} = 90^\\circ$, deci $${ang('ABD')} = 30^\\circ$ și $${ang('A')} = 60^\\circ$. Notăm $AD = x$: $AB = 2x$, $BD = x\\sqrt{3}$, $DO = \\frac{x\\sqrt{3}}{2}$.`,
      `În triunghiul $AOD$: $AO^2 = x^2 + \\frac{3x^2}{4} = \\frac{7x^2}{4}$, deci $AC = x\\sqrt{7}$. Rezultă $x = ${x}$: $AD = BC = ${x}$ cm, $AB = CD = ${2 * x}$ cm.`,
      `b) $${ar('ABCD')} = AD \\cdot BD = ${tx(S)}${cm2}$.`,
      'c) Diagonalele împart paralelogramul în patru triunghiuri de arii egale, deci $25\\%$.',
    ),
    verify: () => close(dist(p.A, p.C), val(AC)) && close(area(p.A, p.B, p.C, p.D), val(S)) && perp(p.D, p.A, p.B) && close(area(p.A, mid(p.A, p.C), p.D) / val(S), 0.25),
    fig: draw(p, Q + ' A-C B-D', { ra: ['ADB'] }),
  }
}

/** p. 135, ex. 40: the isosceles trapezoid and the triangles made by its diagonals */
export function isoTrapezoidParts(rng: Rng): Made {
  const pool: [number, number, number, number, number][] = []
  for (const [d, h, l] of triples(40)) for (let b = 2; b <= 30; b++) {
    const a = b + 2 * d
    const whole = (n: number, q: number) => Math.abs((n / q) * 100 - Math.round((n / q) * 100)) < 1e-9
    if (whole(a * a * h, 2 * (a + b)) && whole(b * b * h, 2 * (a + b))) pool.push([d, h, l, a, b])
  }
  const [, h, l, a, b] = pick(rng, pool)
  const S = ((a + b) * h) / 2, P = a + b + 2 * l
  const AOB = (a * a * h) / (2 * (a + b)), COD = (b * b * h) / (2 * (a + b)), AOD = (a * b * h) / (2 * (a + b))
  const p = isoT(a, b, h)
  const O = meet(p.A, p.C, p.B, p.D)
  return {
    text: `Trapezul isoscel $ABCD$, cu $AB \\parallel CD$, are $AB = ${a}$ cm, $CD = ${b}$ cm și înălțimea de ${c(h)}. Fie $\\{O\\} = AC \\cap BD$. Aflați: a) aria și perimetrul trapezului; b) ariile triunghiurilor $COD$ și $AOB$; c) aria triunghiului $AOD$; d) distanța de la punctul $C$ la dreapta $AD$.`,
    solution: lines(
      `a) $${ar('ABCD')} = \\frac{(${a} + ${b}) \\cdot ${h}}{2} = ${fmt(S)}${cm2}$. $AD = \\sqrt{${h}^2 + ${(a - b) / 2}^2} = ${l}$ cm, deci $\\mathcal{P} = ${P}$ cm.`,
      `b) $\\triangle AOB \\sim \\triangle COD$, deci înălțimea $h$ se împarte în raportul $\\frac{${a}}{${b}}$: $${ar('AOB')} = ${fmt(AOB)}${cm2}$, $${ar('COD')} = ${fmt(COD)}${cm2}$.`,
      `c) $${ar('AOD')} = \\frac{${ar('ABCD')} - ${ar('AOB')} - ${ar('COD')}}{2} = ${fmt(AOD)}${cm2}$.`,
      `d) $${ar('ACD')} = \\frac{${b} \\cdot ${h}}{2} = ${fmt((b * h) / 2)}${cm2}$, deci distanța este $\\frac{2 \\cdot ${fmt((b * h) / 2)}}{${l}} = ${num(b * h, l)}$ cm.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), S) && close(area(p.A, O, p.B), AOB) && close(area(p.C, O, p.D), COD) && close(area(p.A, O, p.D), AOD) && close(lineDist(p.C, p.A, p.D), (b * h) / l) && close(dist(p.A, p.D), l),
    fig: draw({ ...p, O }, Q + ' A-C B-D'),
  }
}

/** p. 135, ex. 41: the right trapezoid with perpendicular diagonals: area, leg, the triangles */
export function rightTrapezoidParts(rng: Rng): Made {
  const pool: [number, number, number, number, number][] = []
  for (const [x, y] of [[3, 2], [2, 1], [4, 3], [3, 1], [4, 1], [5, 3]]) for (let k = 1; k <= 25; k++) {
    const a = k * x * x, b = k * y * y, h = k * x * y
    const ok = (n: number) => Math.abs((n / (2 * (a + b))) * 100 - Math.round((n / (2 * (a + b))) * 100)) < 1e-9
    if (a <= 200 && ok(a * a * h) && ok(b * b * h) && ok(a * b * h)) pool.push([x, y, a, b, h])
  }
  const [, , a, b, h] = pick(rng, pool)
  const S = ((a + b) * h) / 2, AOB = (a * a * h) / (2 * (a + b)), COD = (b * b * h) / (2 * (a + b)), AOD = (a * b * h) / (2 * (a + b))
  const p = rightT(a, b, h), O = meet(p.A, p.C, p.B, p.D), leg = root(h * h + (a - b) * (a - b))
  return {
    text: `Trapezul dreptunghic $ABCD$, cu $AB \\parallel CD$, $AB > CD$ și $${ang('A')} = ${ang('D')} = 90^\\circ$, are diagonalele perpendiculare, $AB = ${a}$ cm și $CD = ${b}$ cm. a) Calculați aria trapezului și lungimea laturii $BC$. b) Dacă $\\{O\\} = AC \\cap BD$, aflați ariile triunghiurilor $AOB$ și $COD$. c) Arătați că triunghiurile $AOD$ și $BOC$ sunt echivalente și aflați aria lor.`,
    solution: lines(
      `a) Din $AC \\perp BD$: $AD^2 = AB \\cdot CD$, deci $AD = ${h}$ cm. $${ar('ABCD')} = ${fmt(S)}${cm2}$, $BC = \\sqrt{${h}^2 + ${a - b}^2} = ${leg}$ cm.`,
      `b) $\\triangle AOB \\sim \\triangle COD$ și înălțimea se împarte în raportul bazelor: $${ar('AOB')} = ${fmt(AOB)}${cm2}$, $${ar('COD')} = ${fmt(COD)}${cm2}$.`,
      `c) $${ar('ABD')} = ${ar('ABC')}$ (aceeași bază și aceeași înălțime), de unde, scăzând $${ar('AOB')}$, $${ar('AOD')} = ${ar('BOC')} = ${fmt(AOD)}${cm2}$.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), S) && perp(O, p.A, p.B) && close(area(p.A, O, p.B), AOB) && close(area(p.C, O, p.D), COD) && close(area(p.A, O, p.D), AOD) && close(area(p.B, O, p.C), AOD),
    fig: draw({ ...p, O }, Q + ' A-C B-D', { ra: ['BAD', 'ADC'] }),
  }
}

/** p. 135, ex. 42: the triangle with the midpoint of a non-parallel side is half of the trapezoid */
export function trapezoidHalfTriangle(rng: Rng): Made {
  const b = int(rng, 4, 20), a = b + int(rng, 2, 20), h = 2 * int(rng, 2, 10), S = ((a + b) * h) / 2
  const p: Pts = q4([0, 0], [a, 0], [b + 2, h], [2, h])
  p.M = mid(p.A, p.D)
  return {
    text: `Trapezul $ABCD$, cu $AB \\parallel CD$, are $AB = ${a}$ cm, $CD = ${b}$ cm și înălțimea de ${c(h)}. Punctul $M \\in AD$ este mijlocul laturii $AD$. Calculați aria triunghiului $MBC$.`,
    solution: lines(
      `$${ar('ABCD')} = \\frac{(${a} + ${b}) \\cdot ${h}}{2} = ${S}${cm2}$.`,
      `$${ar('MAB')} = \\frac{${a} \\cdot ${h / 2}}{2} = ${fmt((a * h) / 4)}$ și $${ar('MDC')} = \\frac{${b} \\cdot ${h / 2}}{2} = ${fmt((b * h) / 4)}$, deci $${ar('MBC')} = ${S} - ${fmt((a * h) / 4)} - ${fmt((b * h) / 4)} = ${fmt(S / 2)}${cm2}$, jumătate din aria trapezului.`,
    ),
    verify: () => close(area(p.M, p.B, p.C), S / 2),
    fig: draw(p, Q + ' M-B M-C', { dot: 'M' }),
  }
}

/** p. 135, ex. 43, 46: the trapezoid from its four sides and the triangle above it */
export function trapezoidFourSidesApex(rng: Rng): Made {
  const pool: [number, number, number, number, number, number][] = []
  for (const [x, y, z, T] of HERON) {
    if (x + y + z > 90) continue
    for (const [ad, bc, w] of [[x, y, z], [z, y, x], [x, z, y]]) {
      for (const [n, q] of [[1, 1], [2, 1], [1, 2], [8, 7], [3, 2], [2, 3], [4, 3]]) {
        if ((w * n) % q !== 0) continue
        const cd = (w * n) / q
        if (((T * (2 * n + q)) % q) === 0 && (T * n * n * 100) % (q * q) === 0 && cd >= 6) pool.push([ad, bc, cd, cd + w, n / q, T])
      }
    }
  }
  const [ad, bc, cd, ab, k, T] = pick(rng, pool)
  const S = T * (2 * k + 1), MCD = k * k * T, w = ab - cd
  const t = tri(w, bc, ad) // the triangle A, E, C' with AE = AB − CD
  const D: Pt = t.C
  const p: Pts = q4([0, 0], [ab, 0], [D[0] + cd, D[1]], D)
  p.M = meet(p.A, p.D, p.B, p.C)
  return {
    text: `Trapezul $ABCD$, cu $AB \\parallel CD$, are $AB = ${ab}$ cm, $CD = ${cd}$ cm, $BC = ${bc}$ cm și $AD = ${ad}$ cm. Fie $AD \\cap BC = \\{M\\}$. Aflați: a) aria trapezului; b) aria triunghiului $MCD$.`,
    solution: lines(
      `Ducem prin $C$ paralela $CE$ la $AD$, $E \\in AB$. $AECD$ este paralelogram, deci $CE = ${ad}$, $EB = ${ab} - ${cd} = ${w}$. Din formula lui Heron, $${ar('EBC')} = ${T}${cm2}$.`,
      `a) Înălțimea trapezului este înălțimea triunghiului $EBC$: $h = \\frac{2 \\cdot ${T}}{${w}}$, deci $${ar('ABCD')} = \\frac{(${ab} + ${cd}) \\cdot h}{2} = ${fmt(S)}${cm2}$.`,
      `b) $\\triangle MDC \\sim \\triangle CEB$ cu raportul $\\frac{CD}{EB} = ${frac(cd, w)}$, deci $${ar('MCD')} = \\left(${frac(cd, w)}\\right)^2 \\cdot ${T} = ${num(T * cd * cd, w * w)}${cm2}$.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), S) && close(dist(p.B, p.C), bc) && close(dist(p.A, p.D), ad) && close(area(p.M, p.C, p.D), MCD),
    fig: draw(p, Q + ' D-M-C'),
  }
}

/** p. 135, ex. 44 and p. 138, test 4.3: the areas of the triangles in a trapezoid */
export function trapezoidDiagonalAreas(rng: Rng): Made {
  const pool: [number, number, number][] = []
  const fine = (n: number, q: number) => Math.abs((n / q) * 100 - Math.round((n / q) * 100)) < 1e-9
  for (let b = 6; b <= 30; b++) for (let a = b + 3; a <= 45; a++) for (let h = 4; h <= 20; h += 1) {
    if (fine(a * b * h, 2 * (a + b)) && fine(b * b * h, 2 * (a - b)) && fine(a * a * h, 2 * (a - b))) pool.push([a, b, h])
  }
  const [a, b, h] = pick(rng, pool)
  const S = ((a + b) * h) / 2, AOD = (a * b * h) / (2 * (a + b)), MDC = (b * b * h) / (2 * (a - b)), MAB = (a * a * h) / (2 * (a - b))
  const p: Pts = q4([0, 0], [a, 0], [(a - b) / 3 + b, h], [(a - b) / 3, h])
  const O = meet(p.A, p.C, p.B, p.D)
  p.M = meet(p.A, p.D, p.B, p.C)
  return {
    text: `În trapezul $ABCD$, cu $AB \\parallel CD$, $AB = ${a}$ cm, $CD = ${b}$ cm, iar înălțimea este de ${c(h)}. Fie $\\{O\\} = AC \\cap BD$ și $\\{M\\} = AD \\cap BC$. Aflați: a) aria trapezului; b) ariile triunghiurilor $AOD$ și $BOC$; c) ariile triunghiurilor $MDC$ și $MAB$.`,
    solution: lines(
      `a) $${ar('ABCD')} = \\frac{(${a} + ${b}) \\cdot ${h}}{2} = ${fmt(S)}${cm2}$.`,
      `b) $\\triangle AOB \\sim \\triangle COD$: înălțimea din $O$ pe $AB$ este $\\frac{${a}}{${a + b}} \\cdot ${h}$, iar $${ar('AOD')} = ${ar('ABD')} - ${ar('AOB')} = ${fmt(AOD)}${cm2}$. Cum $${ar('ABD')} = ${ar('ABC')}$, și $${ar('BOC')} = ${fmt(AOD)}${cm2}$.`,
      `c) $\\triangle MDC \\sim \\triangle MAB$ cu raportul $${frac(b, a)}$: înălțimile din $M$ sunt $${num(b * h, a - b)}$ și $${num(a * h, a - b)}$ cm, deci $${ar('MDC')} = ${fmt(MDC)}${cm2}$ și $${ar('MAB')} = ${fmt(MAB)}${cm2}$.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), S) && close(area(p.A, O, p.D), AOD) && close(area(p.B, O, p.C), AOD) && close(area(p.M, p.D, p.C), MDC) && close(area(p.M, p.A, p.B), MAB),
    fig: draw(widen({ ...p, O }), Q + ' A-C B-D D-M-C'),
  }
}

/** p. 135, ex. 45 and p. 138, test 3.4: the isosceles trapezoid with OC ⊥ O'B */
export function isoTrapezoidMidlineAxis(rng: Rng): Made {
  const [u, v] = pick(rng, [[3, 2], [5, 4], [2, 1], [7, 5], [4, 1]] as const), k = int(rng, 1, 8)
  const m = u * v % 2 === 0 ? 4 * k : 2 * k
  const a = u * m, b = v * m
  const h = sqrtQ(a * b, 4), S = mul(mk(a + b, 2), h), leg = sqrtQ(a * a - a * b + b * b, 4)
  const MCD = mul(mk(b * b, 2 * (a - b)), h), pct = ((a * a - b * b) * 100) / (b * b)
  const p = isoT(a, b, val(h))
  p.O = [a / 2, 0]
  p["O'"] = [a / 2, val(h)]
  p.M = meet(p.A, p.D, p.B, p.C)
  return {
    text: `Într-un trapez isoscel $ABCD$, cu $AB \\parallel CD$, avem $AB = ${a}$ cm, $CD = ${b}$ cm, iar $OO'$ este mediatoarea bazelor ($O \\in AB$, $O' \\in CD$). Dacă $OC \\perp O'B$, aflați: a) aria și perimetrul trapezului; b) aria triunghiului $MCD$, unde $\\{M\\} = AD \\cap BC$; c) cât la sută din aria triunghiului $MCD$ este aria trapezului.`,
    solution: lines(
      `a) Punem $h = OO'$. Din $OC \\perp O'B$, triunghiurile dreptunghice $O'CO$ și $OBO'$ sunt asemenea: $h^2 = \\frac{AB}{2} \\cdot \\frac{CD}{2} = ${(a * b) / 4}$, deci $h = ${tx(h)}$ cm. $${ar('ABCD')} = ${tx(S)}${cm2}$.`,
      `$AD = \\sqrt{h^2 + \\left(\\frac{${a} - ${b}}{2}\\right)^2} = ${tx(leg)}$ cm, deci $\\mathcal{P} = ${sum(mk(a + b), mul(mk(2), leg))}$ cm.`,
      `b) Înălțimea din $M$ a triunghiului $MCD$ este $\\frac{CD \\cdot h}{AB - CD}$, deci $${ar('MCD')} = ${tx(MCD)}${cm2}$.`,
      `c) $\\frac{${ar('ABCD')}}{${ar('MCD')}} \\cdot 100 = ${fmt(pct)}$, deci $${fmt(pct)}\\%$.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), val(S)) && perp(meet(p.O, p.C, p["O'"], p.B), p.C, p.B) && close(dist(p.A, p.D), val(leg)) && close(area(p.M, p.C, p.D), val(MCD)) && close((val(S) / val(MCD)) * 100, pct),
    fig: draw(p, Q + " O-O' O-C O'-B D-M-C"),
  }
}

/** p. 135, ex. 47: the rhombus from a side and the angle BCA */
export function rhombusHalfAngle(rng: Rng): Made {
  const a = 2 * int(rng, 2, 30), th = pick(rng, [30, 60])
  const ac = th === 30 ? mk(a, 1, 3) : mk(a), bd = th === 30 ? mk(a) : mk(a, 1, 3)
  const S = mk(a * a, 2, 3), h = mk(a, 2, 3)
  const p: Pts = q4([-val(ac) / 2, 0], [0, -val(bd) / 2], [val(ac) / 2, 0], [0, val(bd) / 2])
  return {
    text: `Fie rombul $ABCD$, cu $AB = ${a}$ cm și $${ang('BCA')} = ${th}^\\circ$. Calculați: a) lungimile diagonalelor; b) perimetrul și aria rombului; c) distanța dintre două laturi opuse.`,
    solution: lines(
      `a) Diagonala $AC$ este bisectoarea unghiului $C$, deci $${ang('BCD')} = ${2 * th}^\\circ$. În triunghiul dreptunghic $BOC$: $BO = BC \\cdot \\sin ${th}^\\circ$, $CO = BC \\cdot \\cos ${th}^\\circ$, deci $AC = ${tx(ac)}$ cm și $BD = ${tx(bd)}$ cm.`,
      `b) $\\mathcal{P} = ${4 * a}$ cm și $${ar('ABCD')} = \\frac{AC \\cdot BD}{2} = ${tx(S)}${cm2}$.`,
      `c) $d = \\frac{${ar('ABCD')}}{AB} = ${tx(h)}$ cm.`,
    ),
    verify: () => close(dist(p.A, p.B), a) && close(angleAt(p.C, p.B, p.A), th) && close(area(p.A, p.B, p.C, p.D), val(S)) && close(lineDist(p.D, p.A, p.B), val(h)),
    fig: draw(p, Q + ' A-C B-D'),
  }
}

/** p. 135, ex. 48: the altitude of the triangle ADC cuts BC in F */
export function rectangleAltitudeF(rng: Rng): Made {
  const k = int(rng, 2, 40), AB = mk(k, 1, 3), AD = 3 * k
  const w = val(AB)
  const p: Pts = q4([0, 0], [w, 0], [w, AD], [0, AD])
  p.E = foot(p.D, p.A, p.C)
  p.F = meet(p.D, p.E, p.B, p.C)
  const ask = pick(rng, ['CF', 'ECF'] as const)
  return {
    text: `În dreptunghiul $ABCD$, cu $AB = ${tx(AB)}$ cm și $AD = ${AD}$ cm, se duce înălțimea $DE$ a triunghiului $ADC$, $E \\in AC$, care intersectează latura $BC$ în punctul $F$. Calculați: a) lungimea segmentului $CF$ și măsura unghiului $DAE$; b) ${ask === 'CF' ? 'valoarea raportului $\\frac{' + ar('CEF') + '}{' + ar('DEC') + '}$' : 'ariile triunghiurilor $CEF$ și $DEC$'}.`,
    solution: lines(
      `a) $\\operatorname{tg}(${ang('DAC')}) = \\frac{DC}{AD} = \\frac{\\sqrt{3}}{3}$, deci $${ang('DAE')} = 30^\\circ$. Atunci $${ang('ADE')} = 60^\\circ$ și $${ang('CDF')} = 30^\\circ$, deci $CF = DC \\cdot \\operatorname{tg} 30^\\circ = ${k}$ cm.`,
      ask === 'CF'
        ? `b) Triunghiurile $CEF$ și $DEC$ au aceeași înălțime din $C$ pe dreapta $DF$, deci raportul ariilor este $\\frac{EF}{DE}$. În triunghiul $DCF$, $DC^2 = DE \\cdot DF$ și $CF^2 = EF \\cdot DF$, deci $\\frac{EF}{DE} = \\left(\\frac{CF}{DC}\\right)^2 = \\frac{1}{3}$.`
        : `b) $CE = DC \\cdot \\sin 30^\\circ = ${tx(mk(k, 2, 3))}$, $DE = DC \\cdot \\cos 30^\\circ = ${tx(mk(3 * k, 2))}$, $EF = CF \\cdot \\sin 30^\\circ = ${tx(mk(k, 2))}$ cm. $${ar('CEF')} = \\frac{CE \\cdot EF}{2} = ${tx(mk(k * k, 8, 3))}${cm2}$, $${ar('DEC')} = \\frac{CE \\cdot DE}{2} = ${tx(mk(3 * k * k, 8, 3))}${cm2}$.`,
    ),
    verify: () => close(dist(p.C, p.F), k) && close(angleAt(p.A, p.D, p.E), 30) && close(area(p.C, p.E, p.F) / area(p.D, p.E, p.C), 1 / 3) && close(area(p.C, p.E, p.F), (k * k * Math.sqrt(3)) / 8),
    fig: draw(p, Q + ' A-C D-F', { ra: ['DEC'] }),
  }
}

// ═════════════════════ applied problems (p. 136) ═════════════════════

/** p. 136, ex. 6: a plot shaped as an isosceles trapezoid */
export function trapezoidLand(rng: Rng): Made {
  const [p0, q0] = pick(rng, [[3, 5], [1, 2], [2, 3], [3, 4], [1, 3]] as const)
  const pool = triples(60).filter(([d, , l]) => (2 * d * q0) % (q0 - p0) === 0 && l <= 75)
  const [d0, h0, l0] = pick(rng, pool), k = pick(rng, [2, 4, 5])
  const d = d0 * k, h = h0 * k, l = l0 * k, B = (2 * d * q0) / (q0 - p0), b = B - 2 * d, P = B + b + 2 * l
  const p = isoT(B, b, h)
  return {
    text: `Un teren în formă de trapez are baza mică egală cu $${frac(p0, q0)}$ din baza mare, iar laturile neparalele au fiecare lungimea de ${l % 100 === 0 ? `$${l / 100}$ hm` : `$${l}$ m`}. Perimetrul terenului este de $${P}$ m. Aflați baza mare, baza mică, înălțimea și aria terenului.`,
    solution: lines(
      `${l % 100 === 0 ? `$${l / 100}$ hm $= ${l}$ m. ` : ''}$B + b = ${P} - 2 \\cdot ${l} = ${B + b}$ și $b = ${frac(p0, q0)} \\cdot B$, deci $B = ${B}$ m și $b = ${b}$ m.`,
      `$h = \\sqrt{${l}^2 - \\left(\\frac{${B} - ${b}}{2}\\right)^2} = ${h}$ m.`,
      `$${ar('')} = \\frac{(${B} + ${b}) \\cdot ${h}}{2} = ${((B + b) * h) / 2}$ m².`,
    ),
    verify: () => close(dist(p.B, p.C), l) && close(dist(p.A, p.B) + dist(p.B, p.C) + dist(p.C, p.D) + dist(p.D, p.A), P) && b * q0 === B * p0 && close(area(p.A, p.B, p.C, p.D), ((B + b) * h) / 2),
    noFig: true,
  }
}

/** p. 136, ex. 7: a triangular plot with a given perimeter */
export function triangleLand(rng: Rng): Made {
  const c1 = int(rng, 20, 75) * 40 // the longest side in cm, a multiple of 40
  const a = int(rng, Math.round(c1 * 0.55), Math.round(c1 * 0.85)), b = int(rng, c1 - a + 100, c1 - 30)
  const P = a + b + c1, f = (n: number) => fmt(n / 100), h = c1 / 4, S = (c1 * h) / 2 / 10000
  return {
    text: `Un teren în formă de triunghi cu perimetrul de $${f(P)}$ m are o latură de $${f(a)}$ m, iar alta de $${f(b)}$ m. Cât de lungă este a treia latură? Dacă înălțimea dusă la latura cea mai mare este $\\frac{1}{4}$ din ea, care este aria terenului?`,
    solution: lines(
      `A treia latură: $${f(P)} - ${f(a)} - ${f(b)} = ${f(c1)}$ m, care este latura cea mai mare.`,
      `$h = ${f(c1)} : 4 = ${f(h)}$ m, deci $${ar('')} = \\frac{${f(c1)} \\cdot ${f(h)}}{2} = ${fmt(S)}$ m².`,
    ),
    verify: () => c1 >= Math.max(a, b) && a + b > c1 && close(area([0, 0], [c1 / 100, 0], [1, h / 100]), S),
    noFig: true,
  }
}

/** p. 136, ex. 5: the garden crossed by two alleys */
export function gardenAlleys(rng: Rng): Made {
  const w = pick(rng, [1, 1.5, 2, 2.5]), x = int(rng, 24, 36), t = int(rng, 14, 24)
  const Ll = x + w + int(rng, 12, 22) + 0.5, l = t + w + int(rng, 12, 20)
  const r = Ll - x - w, bt = l - t - w
  const parts = [x * t, r * t, x * bt, r * bt]
  const total = (Ll - w) * (l - w)
  const p: Pts = {
    A: [0, 0], B: [Ll, 0], C: [Ll, l], D: [0, l],
    E: [x, 0], F: [x + w, 0], G: [x + w, l], H: [x, l],
    I: [0, bt], J: [Ll, bt], K: [Ll, bt + w], M: [0, bt + w],
  }
  const hidden = Object.fromEntries('EFGHIJKM'.split('').map((n) => [n, '' as const]))
  return {
    text: `O grădină dreptunghiulară cu lungimea de $${fmt(Ll)}$ m și lățimea de ${c(l).replace(' cm', ' m')} este tăiată de două alei perpendiculare, fiecare de lățime $${fmt(w)}$ m, paralele cu laturile. Parcela din stânga sus are lungimea de $${x}$ m și lățimea de $${t}$ m. Aflați aria fiecăreia dintre cele patru parcele și aria totală cultivată.`,
    solution: lines(
      `Parcelele din dreapta au lungimea $${fmt(Ll)} - ${x} - ${fmt(w)} = ${fmt(r)}$ m, iar cele de jos au lățimea $${fmt(l)} - ${t} - ${fmt(w)} = ${fmt(bt)}$ m.`,
      `Stânga sus: $${x} \\cdot ${t} = ${parts[0]}$ m²; dreapta sus: $${fmt(r)} \\cdot ${t} = ${fmt(parts[1])}$ m²; stânga jos: $${x} \\cdot ${fmt(bt)} = ${fmt(parts[2])}$ m²; dreapta jos: $${fmt(r)} \\cdot ${fmt(bt)} = ${fmt(parts[3])}$ m².`,
      `Aria cultivată: $(${fmt(Ll)} - ${fmt(w)}) \\cdot (${fmt(l)} - ${fmt(w)}) = ${fmt(total)}$ m².`,
    ),
    verify: () => close(parts.reduce((s, v) => s + v, 0), total) && close(Ll * l - w * l - w * Ll + w * w, total) && r > 0 && bt > 0,
    fig: draw(p, 'A-B-C-D-A E-H F-G I-J M-K', { l: hidden }),
  }
}

// ═════════════════════ recap tests (pp. 137-138) and self-test of lessons 8-9 (pp. 139-140) ═════════════════════

/** p. 137, test 1.3: the altitude of the right triangle with the legs in a given ratio */
export function rightTriangleRatio(rng: Rng): Made {
  const k = pick(rng, [1, 2, 3, 4]), m = 1 + k * k, s = int(rng, 1, 8)
  const ND = mk(s, 1, m), MN = s * m, MP = k * MN, S = (MN * MP) / 2
  const p: Pts = { M: [0, 0], N: [MN, 0], P: [0, MP] }
  p.D = foot(p.M, p.N, p.P)
  return {
    text: `În triunghiul dreptunghic $MNP$, cu $${ang('M')} = 90^\\circ$, $MD \\perp NP$, $D \\in NP$, se cunosc $\\frac{MP}{MN} = ${k}$ și $ND = ${tx(ND)}$ cm. Calculați: a) perimetrul triunghiului; b) aria triunghiului.`,
    solution: lines(
      `Notăm $MN = x$, deci $MP = ${k === 1 ? '' : k}x$ și $NP = ${tx(mk(1, 1, m))}x$. Din teorema catetei $MN^2 = ND \\cdot NP$, deci $x^2 = ${tx(ND)} \\cdot ${tx(mk(1, 1, m))}x = ${MN}x$ și $x = ${MN}$.`,
      `a) $\\mathcal{P} = MN + MP + NP = ${sum(mk(MN + MP), mk(MN, 1, m))}$ cm.`,
      `b) $${ar('MNP')} = \\frac{MN \\cdot MP}{2} = ${fmt(S)}${cm2}$.`,
    ),
    verify: () => close(dist(p.N, p.D), val(ND)) && close(area(p.M, p.N, p.P), S) && close(dist(p.N, p.P), MN * Math.sqrt(m)),
    fig: draw(p, 'M-N-P-M M-D', { ra: ['NMP', 'MDN'] }),
  }
}

/** p. 137, test 2.2: the right triangle from BC and BD: area, median and bisector */
export function rightTriangleMedianBisector(rng: Rng): Made {
  const [x, y, z] = pick(rng, [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10]] as const), k = int(rng, 1, 6) * z
  const ab = (x * k), ac = y * k, bc = z * k, BD = (ab * ab) / bc
  const S = (ab * ac) / 2
  const median = sqrtQ(4 * ab * ab + ac * ac, 4)
  const AEn = ac * ab, AEd = ac + bc
  const bis = sqrtQ(ac * ac * AEd * AEd + AEn * AEn, AEd * AEd)
  const p: Pts = { A: [0, 0], B: [ab, 0], C: [0, ac] }
  p.D = foot(p.A, p.B, p.C)
  const E: Pt = [AEn / AEd, 0]
  return {
    text: `În triunghiul dreptunghic $ABC$, cu $${ang('A')} = 90^\\circ$, $AD \\perp BC$, $D \\in BC$, se cunosc $BC = ${bc}$ cm și $BD = ${num(BD)}$ cm. Calculați: a) aria triunghiului; b) lungimea medianei din $B$; c) lungimea bisectoarei din $C$.`,
    solution: lines(
      `a) Din teorema catetei $AB^2 = BD \\cdot BC$, deci $AB = ${ab}$ cm, iar $AC = \\sqrt{BC^2 - AB^2} = ${ac}$ cm. $${ar('ABC')} = ${fmt(S)}${cm2}$.`,
      `b) Mediana $BF$, $F$ mijlocul lui $AC$: $BF = \\sqrt{AB^2 + AF^2} = ${tx(median)}$ cm.`,
      `c) Bisectoarea $CE$, $E \\in AB$: $\\frac{AE}{EB} = \\frac{AC}{BC}$, deci $AE = \\frac{AB \\cdot AC}{AC + BC} = ${num(AEn, AEd)}$ cm și $CE = \\sqrt{AC^2 + AE^2} = ${tx(bis)}$ cm.`,
    ),
    verify: () => close(dist(p.B, p.D), BD) && close(area(p.A, p.B, p.C), S) && close(dist(p.B, mid(p.A, p.C)), val(median)) && close(angleAt(p.C, p.A, E), angleAt(p.C, E, p.B)) && close(dist(p.C, E), val(bis)),
    fig: draw(p, 'A-B-C-A A-D', { ra: ['BAC', 'ADB'] }),
  }
}

/** p. 137, test 2.1: the legs from their sum and the ratio of their projections */
export function legsFromProjectionRatio(rng: Rng): Made {
  const [x, y, z] = pick(rng, [[4, 3, 5], [3, 4, 5], [12, 5, 13], [5, 12, 13], [15, 8, 17], [8, 15, 17]] as const)
  const k = int(rng, 1, z <= 5 ? 20 : 6), a = x * k, b = y * k, S = (a * b) / 2, P = (x + y + z) * k
  const [n, q] = reduce(x * x, y * y)
  const p: Pts = { A: [0, 0], B: [a, 0], C: [0, b] }
  const D = foot(p.A, p.B, p.C)
  return {
    text: `Într-un triunghi dreptunghic suma catetelor este de ${c(a + b)}, iar raportul proiecțiilor primei catete și celei de-a doua pe ipotenuză este egal cu $${decimal(n, q)}$. Calculați aria și perimetrul triunghiului.`,
    solution: lines(
      `$${decimal(n, q)} = ${frac(n, q)}$. Din teorema catetei, raportul pătratelor catetelor este egal cu raportul proiecțiilor: $\\left(\\frac{c_1}{c_2}\\right)^2 = ${frac(n, q)}$, deci $\\frac{c_1}{c_2} = ${frac(x, y)}$.`,
      `Cum $c_1 + c_2 = ${a + b}$, obținem $c_1 = ${a}$ cm și $c_2 = ${b}$ cm, iar ipotenuza $\\sqrt{${a}^2 + ${b}^2} = ${z * k}$ cm.`,
      `$${ar('')} = ${fmt(S)}${cm2}$ și $\\mathcal{P} = ${P}$ cm.`,
    ),
    verify: () => close(dist(p.B, D) / dist(p.C, D), n / q) && close(area(p.A, p.B, p.C), S) && close(a + b + dist(p.B, p.C), P),
    noFig: true,
  }
}

/** p. 137, test 2.3: the rectangle from DM and the tangent of DAM */
export function rectangleTangent(rng: Rng): Made {
  const pool: [number, number, number, number, number][] = []
  for (const [n, q] of [[2, 3], [1, 2], [3, 4], [1, 3], [2, 5], [3, 5]]) for (let m = 1; m <= 24; m++) {
    const AM = (m * q) / n
    if (Number.isInteger(AM) && Number.isInteger((AM * AM) / m) && AM <= 40) pool.push([n, q, m, AM, (AM * AM) / m])
  }
  const [n, q, m, AM, MB] = pick(rng, pool)
  const BD = m + MB, AD2 = m * m + AM * AM, AB2 = MB * MB + AM * AM
  const AD = sqrtQ(AD2), AB = sqrtQ(AB2), S = mul(AD, AB), sin = div(AD, mk(BD))
  const p: Pts = q4([0, 0], [val(AB), 0], [val(AB), val(AD)], [0, val(AD)])
  p.M = foot(p.A, p.B, p.D)
  return {
    text: `În dreptunghiul $ABCD$ ($AB > AD$), $AM \\perp BD$, $M \\in BD$, se cunosc $DM = ${m}$ cm și $\\operatorname{tg}(${ang('DAM')}) = ${frac(n, q)}$. Calculați: a) lungimile laturilor $AD$ și $AB$; b) aria dreptunghiului; c) $\\sin(${ang('BDC')})$.`,
    solution: lines(
      `a) $\\operatorname{tg}(${ang('DAM')}) = \\frac{DM}{AM}$, deci $AM = ${AM}$ cm; din teorema înălțimii, $AM^2 = DM \\cdot MB$, deci $MB = ${MB}$ cm și $BD = ${BD}$ cm.`,
      `$AD = \\sqrt{DM^2 + AM^2} = ${tx(AD)}$ cm, $AB = \\sqrt{AM^2 + MB^2} = ${tx(AB)}$ cm.`,
      `b) $${ar('ABCD')} = AB \\cdot AD = ${tx(S)}${cm2}$.`,
      `c) $${ang('BDC')} = ${ang('ABD')}$, deci $\\sin(${ang('BDC')}) = \\frac{AD}{BD} = ${tx(sin)}$.`,
    ),
    verify: () => close(dist(p.D, p.M), m) && close(dist(p.D, p.M) / dist(p.A, p.M), n / q) && close(area(p.A, p.B, p.C, p.D), val(S)) && close(Math.sin(rad(angleAt(p.D, p.B, p.C))), val(sin)),
    fig: draw(p, Q + ' B-D A-M', { ra: ['AMB'] }),
  }
}

/** p. 137, test 2.4: the isosceles trapezoid with BD ⊥ BC */
export function isoTrapezoidPerpLeg(rng: Rng): Made {
  const pool: [number, number, number][] = []
  for (let cd = 8; cd <= 60; cd++) for (let l = 3; l < cd; l++) {
    const ab = cd - (2 * l * l) / cd
    if (Number.isInteger(ab) && ab > 0) pool.push([ab, cd, l])
  }
  const [a, b, l] = pick(rng, pool)
  const h = sqrtQ(l * l * (b * b - l * l), b * b), S = mul(mk(a + b, 2), h), P = a + b + 2 * l
  const p: Pts = q4([(b - a) / 2, val(h)], [(b + a) / 2, val(h)], [b, 0], [0, 0])
  return {
    text: `Fie $ABCD$ un trapez isoscel cu $AB \\parallel CD$, $AB = ${a}$ cm și $CD = ${b}$ cm. Știind că $BD \\perp BC$, calculați: a) perimetrul trapezului; b) aria trapezului; c) $\\sin(${ang('ABD')})$.`,
    solution: lines(
      `a) Fie $BE \\perp CD$: $EC = \\frac{CD - AB}{2} = ${fmt((b - a) / 2)}$. În triunghiul dreptunghic $DBC$, din teorema catetei $BC^2 = EC \\cdot CD$, deci $BC = ${l}$ cm și $\\mathcal{P} = ${P}$ cm.`,
      `b) $BE = \\sqrt{BC^2 - EC^2} = ${tx(h)}$ cm, deci $${ar('ABCD')} = ${tx(S)}${cm2}$.`,
      `c) $${ang('ABD')} = ${ang('BDC')}$, deci $\\sin(${ang('ABD')}) = \\frac{BC}{CD} = ${frac(l, b)}$.`,
    ),
    verify: () => close(dist(p.B, p.C), l) && perp(p.B, p.D, p.C) && close(area(p.A, p.B, p.C, p.D), val(S)) && close(Math.sin(rad(angleAt(p.B, p.A, p.D))), l / b),
    fig: draw(p, Q + ' B-D'),
  }
}

/** p. 138, test 3.1: the equilateral triangle inscribed in a square */
export function equilateralInSquare(rng: Rng): Made {
  const s = int(rng, 2, 40), x = s * (2 - Math.sqrt(3))
  const p: Pts = q4([0, 0], [s, 0], [s, s], [0, s])
  p.M = [s, x]
  p.N = [x, s]
  const S = sum(mk(2 * s * s, 1, 3), mk(-3 * s * s))
  return {
    text: `În pătratul $ABCD$ cu latura de ${c(s)} se înscrie triunghiul echilateral $AMN$, cu $M \\in BC$ și $N \\in CD$. Calculați aria triunghiului $AMN$.`,
    solution: lines(
      `Triunghiurile dreptunghice $ABM$ și $ADN$ sunt congruente (I.C.), deci $BM = DN = x$ și $CM = CN = ${s} - x$.`,
      `$AM = MN$ dă $${s}^2 + x^2 = 2(${s} - x)^2$, adică $x^2 - ${4 * s}x + ${s * s} = 0$, deci $(x - ${2 * s})^2 = ${3 * s * s}$ și $x = ${2 * s} - ${tx(mk(s, 1, 3))}$.`,
      `$${ar('AMN')} = \\frac{AM^2\\sqrt{3}}{4} = \\frac{(${s}^2 + x^2)\\sqrt{3}}{4} = ${S}${cm2}$.`,
    ),
    verify: () => close(dist(p.A, p.M), dist(p.M, p.N)) && close(dist(p.A, p.M), dist(p.A, p.N)) && close(area(p.A, p.M, p.N), s * s * (2 * Math.sqrt(3) - 3)),
    fig: draw(p, Q + ' A-M-N-A'),
  }
}

/** p. 138, test 3.2: the right trapezoid and the quadrilateral of the midpoints */
export function rightTrapezoidMidpoints(rng: Rng): Made {
  const pool: [number, number, number, number][] = []
  for (const [d, h, l] of triples(30)) for (let b = 4; b <= 24; b++) if (h * h !== b * (b + d)) pool.push([d, h, l, b])
  const [d, h, l, b] = pick(rng, pool), a = b + d, S = ((a + b) * h) / 2
  const p: Pts = q4([0, 0], [b, 0], [a, h], [0, h])
  p.M = mid(p.A, p.B); p.N = mid(p.B, p.C); p.P = mid(p.C, p.D); p.R = mid(p.D, p.A)
  return {
    text: `Fie $ABCD$ un trapez dreptunghic cu $${ang('A')} = ${ang('D')} = 90^\\circ$, $AB \\parallel CD$, $AB = ${b}$ cm, $CD = ${a}$ cm și $BC = ${l}$ cm. a) Calculați aria trapezului. b) Determinați natura patrulaterului cu vârfurile în mijloacele laturilor trapezului. c) Calculați aria acestui patrulater.`,
    solution: lines(
      `a) $AD = \\sqrt{BC^2 - (CD - AB)^2} = \\sqrt{${l}^2 - ${d}^2} = ${h}$ cm, deci $${ar('ABCD')} = ${fmt(S)}${cm2}$.`,
      'b) Fie $M$, $N$, $P$, $R$ mijloacele laturilor $AB$, $BC$, $CD$, $DA$. $MN$ și $RP$ sunt linii mijlocii în triunghiurile $ABC$ și $ADC$, deci $MN \\parallel AC \\parallel RP$ și $MN = RP = \\frac{AC}{2}$: $MNPR$ este paralelogram.',
      `c) Aria paralelogramului de mijloace este jumătate din aria patrulaterului: $${ar('MNPR')} = ${fmt(S / 2)}${cm2}$.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), S) && close(area(p.M, p.N, p.P, p.R), S / 2) && close(dist(p.M, p.N), dist(p.P, p.R)) && close(dist(p.N, p.P), dist(p.R, p.M)) && !perp(p.N, p.M, p.P) && !close(dist(p.M, p.N), dist(p.N, p.P)),
    fig: draw(p, Q + ' M-N-P-R-M', { ra: ['BAD', 'ADC'] }),
  }
}

/** p. 137, test 1.4: the midpoint of AB, the line DE and the symmetric of E */
export function parallelogramSymmetric(rng: Rng): Made {
  const k = int(rng, 2, 60), S = 4 * k, base = int(rng, 4, 12)
  const h = S / base
  const p: Pts = q4([0, 0], [base, 0], [base + 2, h], [2, h])
  p.E = mid(p.A, p.B)
  p.F = meet(p.D, p.E, p.B, p.C)
  p.G = [(3 * base) / 2, 0]
  return {
    text: `În paralelogramul $ABCD$ cu aria de ${s2(S)}, $E$ este mijlocul laturii $AB$, $DE \\cap BC = \\{F\\}$, iar $G$ este simetricul punctului $E$ față de $B$. Calculați aria triunghiului $BEF$, aria trapezului $AGCD$ și raportul lor.`,
    solution: lines(
      '$\\triangle AED \\equiv \\triangle BEF$ (U.L.U.), deci $BF = AD = BC$; astfel $CEFG$ are diagonalele care se înjumătățesc în $B$ și este paralelogram.',
      `$${ar('BEF')} = ${ar('AED')} = \\frac{${ar('ABCD')}}{4} = ${k}${cm2}$.`,
      `$AG = AB + BG = \\frac{3}{2}AB$, deci $${ar('AGCD')} = \\frac{AG + CD}{2} \\cdot h = \\frac{5}{4} \\cdot AB \\cdot h = ${5 * k}${cm2}$. Raportul este $\\frac{1}{5}$.`,
    ),
    verify: () => close(area(p.B, p.E, p.F), k) && close(area(p.A, p.G, p.C, p.D), 5 * k) && close(area(p.A, p.B, p.C, p.D), S),
    fig: draw(p, Q + ' D-F B-F B-G E-C-G-F-E'),
  }
}

/** p. 138, test 4.4: the triangle cut from a square by two points near the corner C */
export function squareCornerTriangle(rng: Rng): Made {
  const n = pick(rng, [2, 3, 4]), t = int(rng, 1, 12), s = n * t, S = s * t - (t * t) / 2
  const p: Pts = q4([0, 0], [s, 0], [s, s], [0, s])
  p.M = [s, s - t]
  p.N = [s - t, s]
  const AN2 = s * s + (s - t) * (s - t)
  const d = div(mk(Math.round(2 * S)), sqrtQ(AN2))
  return {
    text: `Fie $ABCD$ un pătrat cu latura de ${c(s)} și punctele $M \\in BC$, $N \\in CD$ astfel încât $NC = MC = \\frac{1}{${n}} \\cdot BC$. Calculați: a) aria triunghiului $AMN$; b) distanța de la punctul $M$ la dreapta $AN$.`,
    solution: lines(
      `a) $MC = NC = ${t}$ cm, $BM = DN = ${s - t}$ cm. $${ar('AMN')} = ${s}^2 - 2 \\cdot \\frac{${s} \\cdot ${s - t}}{2} - \\frac{${t} \\cdot ${t}}{2} = ${fmt(S)}${cm2}$.`,
      `b) $AN = \\sqrt{${s}^2 + ${s - t}^2} = ${root(AN2)}$ cm, deci distanța este $\\frac{2 \\cdot ${fmt(S)}}{AN} = ${tx(d)}$ cm.`,
    ),
    verify: () => close(area(p.A, p.M, p.N), S) && close(lineDist(p.M, p.A, p.N), val(d)),
    fig: draw(p, Q + ' A-M-N-A'),
  }
}

/** p. 139, III.1: the triangle EFC in a square */
export function squarePointsTriangle(rng: Rng): Made {
  const k = int(rng, 1, 8), n = pick(rng, [3, 4]), s = 2 * n * k, e = (s * (n - 1)) / n
  const S = (s * s + s * e) / 4
  const p: Pts = q4([0, 0], [s, 0], [s, s], [0, s])
  p.E = [0, e]
  p.F = [s / 2, 0]
  const d = div(mk(Math.round(4 * S), s), mk(1, 1, 5))
  return {
    text: `Fie $ABCD$ un pătrat de latură $AB = ${s}$ cm. Pe latura $AD$ se ia $E$ astfel încât $AE = ${e}$ cm, iar pe latura $AB$ se ia $F$ astfel încât $AF \\equiv FB$. Calculați aria triunghiului $EFC$ și distanța de la punctul $E$ la dreapta $FC$.`,
    solution: lines(
      `$${ar('EFC')} = ${ar('ABCD')} - ${ar('AEF')} - ${ar('FBC')} - ${ar('CDE')} = ${s * s} - ${(e * s) / 4} - ${(s * s) / 4} - ${(s * (s - e)) / 2} = ${S}${cm2}$.`,
      `$FC = \\sqrt{FB^2 + BC^2} = ${tx(mk(s, 2, 5))}$ cm, deci distanța este $\\frac{2 \\cdot ${S}}{FC} = ${tx(d)}$ cm.`,
    ),
    verify: () => close(area(p.E, p.F, p.C), S) && close(lineDist(p.E, p.F, p.C), val(d)),
    fig: draw(p, Q + ' E-F-C-E'),
  }
}

/** p. 138, test 4.2: the right triangle from the perimeter and the ratio of the legs */
export function rightTrianglePerimeterRatio(rng: Rng): Made {
  const [x, y, z] = pick(rng, [[3, 4, 5], [4, 3, 5], [5, 12, 13], [8, 15, 17], [12, 5, 13]] as const)
  const k = int(rng, 2, z <= 5 ? 24 : 8), a = x * k, b = y * k, cc = z * k, P = a + b + cc, S = (a * b) / 2
  const p: Pts = { A: [0, 0], B: [a, 0], C: [0, b] }
  return {
    text: `Triunghiul dreptunghic $ABC$ are $${ang('A')} = 90^\\circ$, perimetrul egal cu ${c(P)} și $\\frac{AB}{AC} = ${frac(x, y)}$. Calculați lungimile laturilor și aria triunghiului.`,
    solution: lines(
      `Fie $AB = ${x}t$, $AC = ${y}t$. Atunci $BC = \\sqrt{(${x}t)^2 + (${y}t)^2} = ${z}t$.`,
      `$\\mathcal{P} = ${x + y + z}t = ${P}$, deci $t = ${k}$: $AB = ${a}$ cm, $AC = ${b}$ cm, $BC = ${cc}$ cm.`,
      `$${ar('ABC')} = ${fmt(S)}${cm2}$.`,
    ),
    verify: () => close(dist(p.A, p.B) + dist(p.B, p.C) + dist(p.C, p.A), P) && close(area(p.A, p.B, p.C), S) && a * y === b * x,
    noFig: true,
  }
}

/** p. 140, III.2: the rectangle from the diagonal and the distance between the feet of two perpendiculars */
export function rectangleProjections(rng: Rng): Made {
  const pool: [number, number][] = []
  for (let d = 10; d <= 400; d++) for (let f = 1; f < d; f++) {
    const u = (d * (d - f)) / 2, v = (d * (d + f)) / 2
    if ((d - f) % 2 === 0 && Number.isInteger(Math.sqrt(u)) && Number.isInteger(Math.sqrt(v))) pool.push([d, f])
  }
  const [d, f] = pick(rng, pool)
  const ab = Math.sqrt((d * (d - f)) / 2), ad = Math.sqrt((d * (d + f)) / 2), S = ab * ad, be = (d - f) / 2
  const p: Pts = q4([0, 0], [ab, 0], [ab, ad], [0, ad])
  p.E = foot(p.A, p.B, p.D)
  p.F = foot(p.C, p.B, p.D)
  return {
    text: `În dreptunghiul $ABCD$, cu diagonalele egale cu ${c(d)}, se duc $AE \\perp BD$ și $CF \\perp BD$, $E, F \\in BD$, astfel încât $EF = ${f}$ cm. Aflați aria dreptunghiului.`,
    solution: lines(
      `$\\triangle ABE \\equiv \\triangle CDF$, deci $BE = DF = \\frac{BD - EF}{2} = ${be}$ cm.`,
      `Din teorema catetei în triunghiul $ABD$: $AB^2 = BE \\cdot BD = ${be * d}$, $AD^2 = DE \\cdot BD = ${(d - be) * d}$, deci $AB = ${ab}$ cm și $AD = ${ad}$ cm.`,
      `$${ar('ABCD')} = ${ab} \\cdot ${ad} = ${S}${cm2}$.`,
    ),
    verify: () => close(dist(p.E, p.F), f) && close(dist(p.B, p.D), d) && close(area(p.A, p.B, p.C, p.D), S),
    fig: draw(p, Q + ' B-D A-E C-F', { ra: ['AEB', 'CFD'] }),
  }
}

/** p. 140, III.3: the parallelogram from a side and the ratio of its diagonals */
export function parallelogramDiagonalRatio(rng: Rng): Made {
  const pool: [number, number, number, number][] = []
  for (const [x, y, z, T] of HERON) {
    for (const [s, b, ab] of [[x, y, z], [x, z, y], [y, z, x]]) if (2 * s > b) pool.push([s, b, ab, T])
  }
  const [s, b, ab, T] = pick(rng, pool)
  const [n, q] = reduce(s, b), m = gcd(s, b), diff = 4 * s - 2 * b, S = 4 * T
  const u = (ab * ab - s * s - b * b) / (-2 * s * b)
  const O: Pt = [0, 0], A: Pt = [-s, 0], B: Pt = [-b * u, -b * Math.sqrt(1 - u * u)]
  const p: Pts = q4(A, B, [s, 0], [-B[0], -B[1]])
  return {
    text: `Într-un paralelogram $ABCD$, $AB = ${ab}$ cm, iar raportul diagonalelor (mica supra mare) este $${frac(n, q)}$. Știind că diferența dintre dublul diagonalei mici și diagonala mare este de ${c(diff)}, aflați aria paralelogramului.`,
    solution: lines(
      `Fie diagonalele $${n}t$ și $${q}t$: $2 \\cdot ${n}t - ${q}t = ${diff}$, deci $t = ${2 * m}$ și diagonalele sunt de $${2 * s}$ cm și $${2 * b}$ cm.`,
      `Fie $O$ intersecția diagonalelor. Triunghiul $AOB$ are laturile $${s}$, $${b}$, $${ab}$, iar din formula lui Heron aria lui este $${T}${cm2}$.`,
      `$${ar('ABCD')} = 4 \\cdot ${T} = ${S}${cm2}$.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), S) && close(dist(p.A, p.B), ab) && close(dist(p.A, p.C) * q, dist(p.B, p.D) * n) && O[0] === 0,
    fig: draw({ ...p, O }, Q + ' A-C B-D'),
  }
}

/** p. 140, III.4: the right trapezoid with the small diagonal perpendicular to the oblique side */
export function rightTrapezoidSmallDiagonal(rng: Rng): Made {
  const [u, v] = pick(rng, [[2, 3], [1, 2], [3, 4], [3, 5], [4, 5]] as const), k = int(rng, 1, 12)
  const n = (v - u) * k, b = u * k, B = v * k
  const h = sqrtQ(b * n), l = sqrtQ(n * n + b * n), d1 = sqrtQ(b * b + b * n), d2 = sqrtQ(B * B + b * n), S = mul(mk(B + b, 2), h)
  const p: Pts = q4([0, 0], [B, 0], [b, val(h)], [0, val(h)])
  return {
    text: `Într-un trapez dreptunghic, diagonala mică este perpendiculară pe latura neparalelă oblică. Raportul bazelor este $${frac(u, v)}$, iar diferența dintre baza mare și baza mică este de ${c(n)}. Aflați: a) perimetrul trapezului și lungimile diagonalelor; b) aria trapezului.`,
    solution: lines(
      `Fie $AB$ baza mare, $CD$ baza mică, $AD \\perp AB$: $AB - CD = ${n}$ și $\\frac{CD}{AB} = ${frac(u, v)}$, deci $AB = ${B}$, $CD = ${b}$ cm. Ducem $CE \\perp AB$: $EB = ${n}$.`,
      `$AC \\perp BC$, iar în triunghiul $ACB$ din teorema înălțimii $CE^2 = AE \\cdot EB$, deci $h = ${tx(h)}$ cm; $BC = ${tx(l)}$ cm.`,
      `a) $\\mathcal{P} = ${sum(mk(B + b), h, l)}$ cm; $AC = ${tx(d1)}$ cm, $BD = ${tx(d2)}$ cm.`,
      `b) $${ar('ABCD')} = \\frac{(${B} + ${b}) \\cdot h}{2} = ${tx(S)}${cm2}$.`,
    ),
    verify: () => perp(p.C, p.A, p.B) && close(dist(p.A, p.C), val(d1)) && close(dist(p.B, p.D), val(d2)) && close(dist(p.B, p.C), val(l)) && close(area(p.A, p.B, p.C, p.D), val(S)),
    fig: draw(p, Q + ' A-C', { ra: ['BAD', 'ADC', 'ACB'] }),
  }
}

/** p. 139, II.2: the right triangle from a leg and the median to the hypotenuse */
export function rightTriangleMedian(rng: Rng): Made {
  const [x, y, z] = triple(rng, ([, , h]) => h % 2 === 0 && h <= 90), m = z / 2, S = (x * y) / 2
  const p: Pts = { A: [0, 0], B: [x, 0], C: [0, y] }
  p.D = mid(p.B, p.C)
  return {
    text: `În triunghiul dreptunghic $ABC$, $${ang('A')} = 90^\\circ$, $AB = ${x}$ cm, iar mediana $AD$ are lungimea de ${c(m)}. Aflați aria triunghiului.`,
    solution: lines(
      `Mediana din unghiul drept este jumătate din ipotenuză, deci $BC = ${z}$ cm.`,
      `$AC = \\sqrt{${z}^2 - ${x}^2} = ${y}$ cm și $${ar('ABC')} = \\frac{${x} \\cdot ${y}}{2} = ${S}${cm2}$.`,
    ),
    verify: () => close(dist(p.A, p.D), m) && close(area(p.A, p.B, p.C), S),
    noFig: true,
  }
}

/** p. 139, II.1, II.3, II.4: the area and the perimeter of triangles */
export function isoscelesAreaPerimeter(rng: Rng): Made {
  const v = pick(rng, ['side', 'legs', 'area'] as const)
  const [x, h, l] = triple(rng, ([a, b]) => a <= 40 && b <= 45), base = 2 * x, S = x * h
  const p: Pts = { A: [x, h], B: [0, 0], C: [base, 0] }
  const q = v === 'side'
    ? [`Triunghiul $ABC$ are aria egală cu ${s2(S)}, iar distanța de la $B$ la dreapta $AC$ este de ${c(num(2 * S, l))}. Aflați lungimea laturii $AC$.`, `$${ar('ABC')} = \\frac{AC \\cdot d(B, AC)}{2}$, deci $AC = \\frac{2 \\cdot ${S}}{${num(2 * S, l)}} = ${l}$ cm.`]
    : v === 'legs'
      ? [`Triunghiul isoscel $ABC$, cu $AB \\equiv AC$, are baza $BC = ${base}$ cm și $AC = ${l}$ cm. Calculați aria triunghiului.`, `Înălțimea din $A$ cade în mijlocul bazei: $h = \\sqrt{${l}^2 - ${x}^2} = ${h}$ cm, deci $${ar('ABC')} = ${S}${cm2}$.`]
      : [`În triunghiul isoscel $ABC$, cu baza $BC = ${base}$ cm și aria de ${s2(S)}, aflați perimetrul.`, `$h = \\frac{2 \\cdot ${S}}{${base}} = ${h}$ cm, $AB = AC = \\sqrt{${h}^2 + ${x}^2} = ${l}$ cm, deci $\\mathcal{P} = ${base + 2 * l}$ cm.`]
  return {
    text: q[0],
    solution: q[1],
    verify: () => close(area(p.A, p.B, p.C), S) && close(dist(p.A, p.C), l) && close(lineDist(p.B, p.A, p.C), (2 * S) / l),
    noFig: true,
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-ad-polygons', label: 'Triunghiul echilateral, pătratul, hexagonul (Mate 2000+)', topic: 'Geometrie', joins: 'vii-polygon-elements',
    forms: {
      1: [sameCircleThree, polygonTable, chordFromAngle, triangleFromArea],
      2: [perimeterToRadius, equivalentTriHex, sideEqualsApothem, arcChordDiameter, chordDistanceRadius],
      3: [apothemEqualsSide, hexagonDiagonals, rectangleTriHex, triangleOnSide, squareInTriangleCircle, chordsTrapezoid, perimeterSquareApothem,
        isoscelesFromPolygons, equalApothems, quadFromArcs, squaresOnTriangle, triangleSquareOutside],
    },
  },
  {
    id: 'vii-m2000-ad-areas', label: 'Arii de patrulatere și probleme aplicate (Mate 2000+)', topic: 'Geometrie', joins: 'vii-quad-areas',
    forms: {
      1: [areaList, sineArea],
      2: [quadTwoTriangles, anglesFromArea],
      3: [triangleLand, gardenAlleys],
    },
  },
  {
    id: 'vii-m2000-ad-parallelogram', label: 'Aria paralelogramului (Mate 2000+)', topic: 'Geometrie', joins: 'vii-parallelogram',
    forms: {
      1: [parallelogramArea, parallelogramThreeSides],
      2: [parallelogramDiagonalPerp, parallelogramIsosDiagonal, parallelogramHeights, parallelogramBisector, parallelogramSegments],
      3: [parallelogramTwoDiagonals, parallelogramSqrtSeven, parallelogramSymmetric, parallelogramDiagonalRatio],
    },
  },
  {
    id: 'vii-m2000-ad-rhombus', label: 'Aria rombului (Mate 2000+)', topic: 'Geometrie', joins: 'vii-rhombus',
    forms: { 1: [rhombusDiagSide, rhombusArea], 2: [rhombusDistance, rhombusMeanProportional], 3: [rhombusHalfAngle] },
  },
  {
    id: 'vii-m2000-ad-rectangle', label: 'Aria dreptunghiului (Mate 2000+)', topic: 'Geometrie', joins: 'vii-rectangle',
    forms: { 1: [rectangleArea], 2: [rectangleRatios, rectangleDiagonalAngle, rectangleAltitude], 3: [rectangleAltitudeF, rectangleTangent, rectangleProjections] },
  },
  {
    id: 'vii-m2000-ad-square', label: 'Pătratul: arii și distanțe (Mate 2000+)', topic: 'Geometrie', joins: 'vii-square',
    forms: { 1: [], 2: [], 3: [equilateralInSquare, squareCornerTriangle, squarePointsTriangle] },
  },
  {
    id: 'vii-m2000-ad-trapezoid', label: 'Aria trapezului (Mate 2000+)', topic: 'Geometrie', joins: 'vii-trapezoid',
    forms: {
      1: [rightTrapezoidSmallBase, isoTrapezoidLeg, isoTrapezoidAngle, rightTrapezoidAngle],
      2: [perpDiagonalTrapezoid, rightTrapezoidMidpoint, trapezoidExtended, isoTrapezoidPerpDiagonal],
      3: [rightTrapezoidRatio, isoTrapezoidParts, rightTrapezoidParts, trapezoidHalfTriangle, trapezoidFourSidesApex, trapezoidDiagonalAreas,
        isoTrapezoidMidlineAxis, trapezoidLand, isoTrapezoidPerpLeg, rightTrapezoidMidpoints, rightTrapezoidSmallDiagonal],
    },
  },
  {
    id: 'vii-m2000-ad-triangle', label: 'Triunghiul dreptunghic și isoscel: teste (Mate 2000+)', topic: 'Geometrie', joins: 'vii-pythagoras-book',
    forms: {
      1: [],
      2: [rightTriangleMedian, isoscelesAreaPerimeter],
      3: [rightTriangleRatio, rightTriangleMedianBisector, legsFromProjectionRatio, rightTrianglePerimeterRatio],
    },
  },
]
