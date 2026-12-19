// Grade VII geometry after the workbook "Mate 2000+ Consolidare" (photographed by the user, 18 December 2026,
// pp. 143–150; the book's part I, chapter II "Cercul"): lesson 3 (regular polygons inscribed in a circle, p. 143–145,
// ex. 1–9), lesson 4 (the length of a circle, the area of a disc, the arc and the sector, p. 145–146, ex. 1–13), the
// four revision tests (pp. 146–148) and the self-assessment test (pp. 149–150). The forms are appended to three
// existing kinds by `joins`: `vii-regular-polygons`, `vii-circle-length-area` and `vii-inscribed-angle` (the arcs and
// the inscribed angles of the tests). Levels by the book's stars: Înțelegere * = 1, Aplicare ** = 2; the tests have no
// stars: direct calculations of arcs and angles at level 2, those that need a longer chain (bisectors, heights, ratios
// of arcs, chords) at level 3. The book has no *** exercises in these two lessons.
// Left out: lesson 3 ex. 4 (a drawing), ex. 5 (equilateral triangles built outside a triangle: no circle in it, so
// the chapter filter would not take it); the theory exercises on the previous page (23–30, proofs); test 2 ex. 3 is
// kept as numbers (the angle between EG and FH, always 90 degrees); the self-assessment I.1, I.3 (trivial) and II.1–II.4
// are merged into one form of four short questions (`quickArcs`); its I.4 (the angle AOC = 140: B can be on either
// arc, 70 or 110) is left out. Test 3, ex. 2 asks the arc CP in the book next to CN; here CN and CM (the six arcs).
// Test 1, ex. 3 is turned into three configurations (the diagonal NQ under 120, 60 or 90 degrees) whose chords are
// whole multiples of R or R√2, R√3. Ex. 10 of lesson 4 has R = 141,3 in the book (a very untidy sector area):
// here R is whole (the book's answer is R = 45, 472,5π: the statement should read 282,6 cm, π = 3,14). Compared with the
// answers (pp. 198-200, 19 Dec.), book mistakes: lesson 4 ex. 3 f) the sector area is 125π/3 (the book says 25π/6); ex. 7 the
// answer gives the arcs (120°, 90°, 60°, 45°) but the exercise asks the lengths (8π, 6π, 4π, 3π); ex. 10 (above). The
// self-assessment test has no answers in the book (the self-assessment's "arcul ABC" is read as the arc through B).
// Figures: drawn from the statement's numbers; none where the drawing would show the answer (the arcs asked, the
// regular polygon asked) and for the exercises made of several unrelated short questions.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { de, gcd, int, pick, reduce, shuffle, surd, type Rng } from './tex'
import { lines } from './grade7puisor5'
import { plane, type Fig, type Pt } from '../models/figure'

type Pts = Record<string, Pt>
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a))
/** 12, 7{,}5 */
const fmt = (x: number) => {
  const r = Math.round(x * 100) / 100
  return Number.isInteger(r) ? `${r}` : `${r}`.replace('.', '{,}')
}
/** the value has at most two decimals */
const tidy = (x: number) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-7
const cm = '\\text{ cm}'
const cm2 = '\\text{ cm}^2'
const ang = (s: string) => `\\angle ${s}`
const deg = (x: number) => `${fmt(x)}^\\circ`
const arc = (s: string) => `\\overset{\\frown}{${s}}`
const rad = (d: number) => (d * Math.PI) / 180
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
/** the angle u-w-v at w, in degrees */
const angAt = (u: Pt, w: Pt, v: Pt) => {
  const t = Math.atan2(u[1] - w[1], u[0] - w[0]) - Math.atan2(v[1] - w[1], v[0] - w[0])
  const d = Math.abs((t * 180) / Math.PI) % 360
  return d > 180 ? 360 - d : d
}
const angOf = (p: Pts, n: string) => angAt(p[n[0]], p[n[1]], p[n[2]])
/** the (smaller) central angle of two points of the circle centred at the origin */
const cen = (p: Pts, a: string, b: string) => angAt(p[a], [0, 0], p[b])
const co = (k: number) => (k === 1 ? '' : `${k} \\cdot `)
const lst = (xs: string[]) => xs.map((t, i) => `${'abcdefgh'[i]}) ${t}`).join('; ')
/** c·π with the coefficient written out */
const piT = (c: string) => (c === '1' ? '\\pi' : `${c}\\pi`)
/** (p/q)·π: 25π, \frac{25\pi}{6} */
const piFrac = (p: number, q: number) => {
  const [n, d] = reduce(p, q)
  return d === 1 ? piT(String(n)) : `\\frac{${n === 1 ? '' : n}\\pi}{${d}}`
}
const sq = (x: string) => (/[{\\]/.test(x) ? `(${x})^2` : `${x}^2`)
const polar = (r: number, d: number): Pt => [r * Math.cos(rad(d)), r * Math.sin(rad(d))]
const ANGLES = [20, 24, 30, 36, 40, 45, 60, 72, 80, 90, 100, 108, 120, 135, 144, 150, 160]

/** points on the unit circle (centre O at the origin), the first at `start` degrees, the next ones clockwise by the arcs */
function onC(names: string[], start: number, arcs: number[]): Pts {
  const p: Pts = { O: [0, 0] }
  let t = start
  names.forEach((n, i) => {
    p[n] = polar(1, t)
    if (i < arcs.length) t -= arcs[i]
  })
  return p
}
/** the triangle of the angles A, B, C on the unit circle (the arcs AB, BC, CA are 2C, 2A, 2B) */
const triPts = (A: number, _B: number, C: number) => onC(['A', 'B', 'C'], 90, [2 * C, 2 * A])
/** the figure: the circle of radius 1 and the points */
const cfig = (p: Pts, more: Omit<Fig, 'w' | 'h' | 'p'> = {}, w = 150): Fig => plane(p, w, { c: [{ at: 'O', r: 1 }], dot: 'O', ...more })
/** the other end of the line from a point of the circle, in the given direction */
const secondHit = (from: Pt, d: Pt): Pt => {
  const t = (-2 * (from[0] * d[0] + from[1] * d[1])) / (d[0] * d[0] + d[1] * d[1])
  return [from[0] + t * d[0], from[1] + t * d[1]]
}
const unit = (a: Pt, b: Pt): Pt => {
  const d = dist(a, b)
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
}
const footOn = (p: Pt, a: Pt, b: Pt): Pt => {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
  const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)
  return [a[0] + t * dx, a[1] + t * dy]
}

/** a sector of the circle, symmetric about the vertical, with its angle marked */
function sectorFig(u: number): Fig {
  const p: Pts = { O: [0, 0], A: polar(1, 90 + u / 2), B: polar(1, 90 - u / 2) }
  return plane(p, 150, { s: 'A-O-B', c: [{ at: 'O', r: 1 }], dot: 'O', ang: ['AOB'] })
}

// ═════════════════════════ lesson 3: regular polygons (host vii-regular-polygons) ═════════════════════════

/** a regular n-gon on the unit circle, vertices A0, A1, ... counterclockwise */
const ngonAngle = (n: number) => {
  const v = (k: number): Pt => polar(1, (360 * k) / n)
  return angAt(v(n - 1), v(0), v(1))
}
const N_SUM = [6, 8, 10, 12, 15, 16, 18, 20, 24, 30, 32, 40]
const N_DIV = [5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 60, 72]

/** p. 144, ex. 1, 2, 3, 6, 7, 8 and p. 145 ex. 7, 8: four regular polygons, the sum of the angles, an angle, or the number of sides */
export function polygonList(rng: Rng): Made {
  const v = pick(rng, ['sum', 'angle', 'sides'] as const)
  const ns = shuffle(rng, v === 'sum' ? N_SUM : N_DIV).slice(0, 4).sort((a, b) => a - b)
  const intro = 'Determinați'
  if (v === 'sides') {
    const us = ns.map((n) => 180 - 360 / n)
    return {
      text: `${intro} numărul de laturi ale unui poligon regulat înscris într-un cerc, cu măsura fiecărui unghi de: ${lst(us.map((u) => `$${deg(u)}$`))}.`,
      solution: lines(
        'Fie $AB$ o latură. Triunghiul $AOB$ este isoscel ($OA = OB$), iar $OA$ este bisectoarea unghiului poligonului, deci unghiurile de la bază au câte jumătate din unghiul poligonului. Unghiul la centru corespunzător unei laturii este $180^\\circ$ minus unghiul poligonului și este egal cu $360^\\circ : n$.',
        ...us.map((u, i) => `${'abcd'[i]}) $${ang('AOB')} = 180^\\circ - ${deg(u)} = ${deg(180 - u)}$, deci $n = 360^\\circ : ${deg(180 - u)} = ${ns[i]}$ laturi.`),
      ),
      verify: () => ns.every((n, i) => near(ngonAngle(n), us[i]) && near(360 / n, 180 - us[i])),
      noFig: true,
    }
  }
  if (v === 'sum') {
    return {
      text: `${intro} suma măsurilor unghiurilor unui poligon regulat înscris într-un cerc, cu: ${lst(ns.map((n) => `${de(n)} laturi`))}.`,
      solution: lines(
        'Suma măsurilor unghiurilor unui poligon convex cu $n$ laturi este $S_n = (n - 2) \\cdot 180^\\circ$.',
        ...ns.map((n, i) => `${'abcd'[i]}) $S_{${n}} = (${n} - 2) \\cdot 180^\\circ = ${n - 2} \\cdot 180^\\circ = ${deg((n - 2) * 180)}$.`),
      ),
      verify: () => ns.every((n) => near(n * ngonAngle(n), (n - 2) * 180)),
      noFig: true,
    }
  }
  return {
    text: `${intro} măsurile unghiurilor unui poligon regulat înscris într-un cerc, cu: ${lst(ns.map((n) => `${de(n)} laturi`))}.`,
    solution: lines(
      'Un poligon regulat are toate unghiurile congruente, deci un unghi are măsura $u_n = \\frac{(n - 2) \\cdot 180^\\circ}{n}$.',
      ...ns.map((n, i) => `${'abcd'[i]}) $u_{${n}} = \\frac{${n - 2} \\cdot 180^\\circ}{${n}} = ${deg(((n - 2) * 180) / n)}$.`),
    ),
    verify: () => ns.every((n) => near(ngonAngle(n), ((n - 2) * 180) / n)),
    noFig: true,
  }
}

/** p. 145, ex. 9: the number of sides of a regular polygon from its number of diagonals */
export function polygonDiagonals(rng: Rng): Made {
  const ns = shuffle(rng, [6, 8, 9, 10, 12, 15, 16, 18, 20, 24]).slice(0, 4).sort((a, b) => a - b)
  const ds = ns.map((n) => (n * (n - 3)) / 2)
  return {
    text: `Determinați numărul de laturi ale unui poligon regulat înscris într-un cerc, care are numărul de diagonale egal cu: ${lst(ds.map((d) => `$${d}$`))}.`,
    solution: lines(
      'Dintr-un vârf al unui poligon cu $n$ laturi pleacă $n - 3$ diagonale (nu se duc diagonale la vârful însuși și la cele două vecine), iar fiecare diagonală are două capete: numărul diagonalelor este $d = \\frac{n(n - 3)}{2}$, deci $n(n - 3) = 2d$.',
      ...ns.map((n, i) => `${'abcd'[i]}) $n(n - 3) = 2 \\cdot ${ds[i]} = ${2 * ds[i]} = ${n} \\cdot ${n - 3}$; factorii diferă prin $3$, deci $n = ${n}$ laturi.`),
    ),
    verify: () => ns.every((n, i) => (n * (n - 1)) / 2 - n === ds[i] && n * (n - 3) === 2 * ds[i]),
    noFig: true,
  }
}

// ═════════════════════════ lesson 4: length of a circle, area of a disc (host vii-circle-length-area) ═════════════════════════

interface Rad { tex: string; v: number; len: string; lenN: number; area: string; areaN: number }
/** a radius: whole, with one decimal, k√m, k√m/2; the length and the area written out */
function radiusOf(rng: Rng, kind: 'int' | 'dec' | 'surd' | 'half'): Rad {
  if (kind === 'int') {
    const r = int(rng, 2, 30)
    return { tex: `${r}`, v: r, len: piT(`${2 * r}`), lenN: 2 * r, area: piT(`${r * r}`), areaN: r * r }
  }
  if (kind === 'dec') {
    let t = int(rng, 11, 79)
    if (t % 10 === 0) t++
    return { tex: fmt(t / 10), v: t / 10, len: piT(fmt(t / 5)), lenN: t / 5, area: piT(fmt((t * t) / 100)), areaN: (t * t) / 100 }
  }
  const k = int(rng, 1, 7), m = pick(rng, [2, 3, 5, 6, 7])
  if (kind === 'surd') return { tex: surd(k, 1, m), v: k * Math.sqrt(m), len: piT(surd(2 * k, 1, m)), lenN: 2 * k * Math.sqrt(m), area: piT(`${k * k * m}`), areaN: k * k * m }
  const h = 2 * int(rng, 0, 4) + 1
  return { tex: surd(h, 2, m), v: (h * Math.sqrt(m)) / 2, len: piT(surd(h, 1, m)), lenN: h * Math.sqrt(m), area: piFrac(h * h * m, 4), areaN: (h * h * m) / 4 }
}

/** p. 145, ex. 1 and 4: the length of a circle and the area of a disc, from four radii (whole, k√m, decimal, k√m/2) */
export function lengthAreaList(rng: Rng): Made {
  const rs = (['int', 'surd', 'dec', 'half'] as const).map((k) => radiusOf(rng, k))
  const len = rng() < 0.5
  return {
    text: len
      ? `Determinați lungimea unui cerc având raza egală cu: ${lst(rs.map((r) => `$${r.tex}$ cm`))}.`
      : `Determinați aria unui disc având raza egală cu: ${lst(rs.map((r) => `$${r.tex}$ cm`))}.`,
    solution: lines(...rs.map((r, i) => len
      ? `${'abcd'[i]}) $L = 2\\pi R = 2\\pi \\cdot ${r.tex} = ${r.len}${cm}$.`
      : `${'abcd'[i]}) $\\mathcal{A} = \\pi R^2 = \\pi \\cdot ${sq(r.tex)} = ${r.area}${cm2}$.`)),
    verify: () => rs.every((r) => near(r.lenN, 2 * r.v) && near(r.areaN, r.v * r.v)),
    noFig: true,
  }
}

/** p. 145, ex. 2: the radius of a circle from its length, written as kπ or k√mπ */
export function radiusFromLength(rng: Rng): Made {
  const c1 = 2 * int(rng, 3, 30), c3 = 2 * int(rng, 2, 25) + 1
  const [k2, m2] = [2 * int(rng, 1, 9), pick(rng, [2, 3, 5, 6, 7])]
  const [k4, m4] = [int(rng, 1, 5) * 2 - 1, pick(rng, [2, 3, 5, 6, 7])]
  const ls = [`${c1}`, `${k2}\\sqrt{${m2}}`, `${c3}`, `${k4 === 1 ? '' : k4}\\sqrt{${m4}}`]
  const rs = [fmt(c1 / 2), surd(k2, 2, m2), fmt(c3 / 2), surd(k4, 2, m4)]
  const num = [c1 / 2, (k2 / 2) * Math.sqrt(m2), c3 / 2, (k4 / 2) * Math.sqrt(m4)]
  const lv = [c1, k2 * Math.sqrt(m2), c3, k4 * Math.sqrt(m4)]
  return {
    text: `Determinați raza unui cerc care are lungimea egală cu: ${lst(ls.map((l) => `$${l}\\pi$ cm`))}.`,
    solution: lines(
      'Din $L = 2\\pi R$ obținem $R = \\frac{L}{2\\pi}$.',
      ...ls.map((l, i) => `${'abcd'[i]}) $2\\pi R = ${l}\\pi \\Rightarrow R = \\frac{${l}}{2} = ${rs[i]}${cm}$.`),
    ),
    verify: () => num.every((r, i) => near(2 * Math.PI * r, lv[i] * Math.PI)),
    noFig: true,
  }
}

/** p. 145, ex. 3: the length of an arc and the area of a sector, from R and the angle at the centre */
export function arcSectorList(rng: Rng): Made {
  const items = shuffle(rng, [30, 36, 40, 45, 60, 72, 90, 100, 120, 135, 150, 160]).slice(0, 3).map((n) => ({ R: int(rng, 2, 24), n }))
  return {
    text: `Fie $A, B \\in \\mathcal{C}(O, R)$ astfel încât $${ang('AOB')} = n^\\circ$. Determinați lungimea arcului $AB$ și aria sectorului de cerc $AOB$, dacă: ${lst(items.map(({ R, n }) => `$R = ${R}$ cm și $n^\\circ = ${n}^\\circ$`))}.`,
    solution: lines(
      'Lungimea arcului este $\\ell_{AB} = \\frac{\\pi R n}{180}$, iar aria sectorului este $\\mathcal{A} = \\frac{\\pi R^2 n}{360}$.',
      ...items.map(({ R, n }, i) => `${'abc'[i]}) $\\ell_{AB} = \\frac{\\pi \\cdot ${R} \\cdot ${n}}{180} = ${piFrac(R * n, 180)}${cm}$; $\\mathcal{A} = \\frac{\\pi \\cdot ${R * R} \\cdot ${n}}{360} = ${piFrac(R * R * n, 360)}${cm2}$.`),
    ),
    verify: () => items.every(({ R, n }) => {
      const [a, b] = reduce(R * n, 180), [c, d] = reduce(R * R * n, 360)
      return near((a / b) * Math.PI, (2 * Math.PI * R * n) / 360) && near((c / d) * Math.PI, (Math.PI * R * R * n) / 360)
    }),
    noFig: true,
  }
}

/** `count` angles n (from the list) for which the coefficient k(n) is a whole number */
function wholeFor(rng: Rng, radii: number[], k: (R: number, n: number) => number, count: number): { R: number; ns: number[] } {
  const pool = [20, 30, 36, 40, 45, 60, 72, 90, 100, 120, 135, 150, 160, 180]
  for (let tries = 0; tries < 200; tries++) {
    const R = pick(rng, radii)
    const ok = pool.filter((n) => Number.isInteger(k(R, n)))
    if (ok.length >= count) return { R, ns: shuffle(rng, ok).slice(0, count).sort((a, b) => a - b) }
  }
  return { R: 12, ns: [30, 60, 90, 120].slice(0, count) }
}

/** p. 145, ex. 5: the angle at the centre of a sector of radius R, from its area */
export function sectorAngle(rng: Rng): Made {
  const { R, ns } = wholeFor(rng, [6, 9, 10, 12, 15, 18, 20, 24, 30], (r, n) => (r * r * n) / 360, 4)
  const ks = ns.map((n) => (R * R * n) / 360)
  return {
    text: `Determinați măsura unghiului la centru al unui sector de cerc cu raza egală cu $${R}$ cm și aria: ${lst(ks.map((k) => `$${k}\\pi${cm2}$`))}.`,
    solution: lines(
      'Aria sectorului este $\\frac{\\pi R^2 n}{360}$, de unde $n = \\frac{360 \\cdot \\mathcal{A}}{\\pi R^2}$.',
      ...ks.map((k, i) => `${'abcd'[i]}) $\\frac{\\pi \\cdot ${R * R} \\cdot n}{360} = ${k}\\pi \\Rightarrow n = \\frac{${k} \\cdot 360}{${R * R}} = ${ns[i]}$, deci unghiul are $${deg(ns[i])}$.`),
    ),
    verify: () => ns.every((n, i) => near((Math.PI * R * R * n) / 360, ks[i] * Math.PI)),
    noFig: true,
  }
}

/** p. 146, ex. 6: the measures of arcs of a circle of radius R, from their lengths */
export function arcMeasure(rng: Rng): Made {
  const { R, ns } = wholeFor(rng, [12, 15, 18, 20, 24, 30, 36, 40, 45, 48, 60], (r, n) => (r * n) / 180, 4)
  const ks = ns.map((n) => (R * n) / 180)
  return {
    text: `Determinați măsurile arcelor de cerc incluse în cercul $\\mathcal{C}(O, R)$, $R = ${R}$ cm, care au lungimile: ${lst(ks.map((k) => `$${k}\\pi$ cm`))}.`,
    solution: lines(
      'Lungimea unui arc de $n$ grade este $\\ell = \\frac{\\pi R n}{180}$, de unde $n = \\frac{180 \\cdot \\ell}{\\pi R}$.',
      ...ks.map((k, i) => `${'abcd'[i]}) $\\frac{\\pi \\cdot ${R} \\cdot n}{180} = ${k}\\pi \\Rightarrow n = \\frac{${k} \\cdot 180}{${R}} = ${ns[i]}$, deci arcul are $${deg(ns[i])}$.`),
    ),
    verify: () => ns.every((n, i) => near((2 * Math.PI * R * n) / 360, ks[i] * Math.PI)),
    noFig: true,
  }
}

/** p. 146, ex. 7: the length of the arc cut by a side of a regular polygon inscribed in a circle */
export function polygonArc(rng: Rng): Made {
  const R = int(rng, 3, 60)
  const ns = shuffle(rng, [3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24]).slice(0, 4).sort((a, b) => a - b)
  return {
    text: `Fie $A, B$ două puncte distincte pe cercul $\\mathcal{C}(O, R)$, $R = ${R}$ cm. Determinați lungimea arcului mic $${arc('AB')}$, dacă $AB$ reprezintă latura unui poligon regulat înscris în cerc, care are: ${lst(ns.map((n) => `${de(n)} laturi`))}.`,
    solution: lines(
      'Laturile poligonului regulat împart cercul în $n$ arce congruente, deci arcul mic $AB$ este a $n$-a parte din cerc: $\\ell = \\frac{2\\pi R}{n}$.',
      ...ns.map((n, i) => `${'abcd'[i]}) $\\ell = \\frac{2\\pi \\cdot ${R}}{${n}} = ${piFrac(2 * R, n)}${cm}$.`),
    ),
    verify: () => ns.every((n) => { const [a, b] = reduce(2 * R, n); return near((a / b) * Math.PI, (2 * Math.PI * R) / n) }),
    noFig: true,
  }
}

/** p. 146, ex. 8: the radius from the area of the disc, the two parts of the disc cut by an angle at the centre */
export function portionsOfDisc(rng: Rng): Made {
  const R = int(rng, 6, 120), u = pick(rng, ANGLES)
  const s1 = piFrac(R * R * u, 360), s2 = piFrac(R * R * (360 - u), 360)
  return {
    text: `Într-un cerc de centru $O$ cu aria de $${R * R}\\pi${cm2}$, se înscrie unghiul la centru $${ang('AOB')}$ cu măsura de $${deg(u)}$. Calculați raza cercului și aria porțiunilor de disc determinate de cele două raze $OA$ și $OB$.`,
    solution: lines(
      `$\\pi R^2 = ${R * R}\\pi \\Rightarrow R^2 = ${R * R} \\Rightarrow R = ${R}$ cm.`,
      `Sectorul corespunzător unghiului de $${deg(u)}$: $\\mathcal{A}_1 = \\frac{\\pi \\cdot ${R * R} \\cdot ${u}}{360} = ${s1}${cm2}$.`,
      `Cealaltă porțiune corespunde unghiului $360^\\circ - ${deg(u)} = ${deg(360 - u)}$: $\\mathcal{A}_2 = \\frac{\\pi \\cdot ${R * R} \\cdot ${360 - u}}{360} = ${s2}${cm2}$ (sau $${R * R}\\pi - ${s1}$).`,
    ),
    verify: () => near(Math.sqrt(R * R), R) && near((Math.PI * R * R * u) / 360 + (Math.PI * R * R * (360 - u)) / 360, Math.PI * R * R),
    fig: sectorFig(u),
  }
}

/** p. 146, ex. 9: the area of the disc, from the area of a sector and its angle at the centre */
export function discFromSector(rng: Rng): Made {
  for (;;) {
    const R = int(rng, 3, 60), u = pick(rng, ANGLES)
    const S = (R * R * u) / 360
    if (!tidy(S) || S === R * R) continue
    return {
      text: `Un sector circular are aria de $${fmt(S)}\\pi${cm2}$ și un unghi la centru de $${deg(u)}$. Calculați aria discului din care provine sectorul.`,
      solution: lines(
        `Aria sectorului este $\\frac{\\pi R^2 \\cdot ${u}}{360} = ${fmt(S)}\\pi$, deci $R^2 = \\frac{${fmt(S)} \\cdot 360}{${u}} = ${R * R}$.`,
        `Aria discului: $\\mathcal{A} = \\pi R^2 = ${R * R}\\pi${cm2}$.`,
      ),
      verify: () => near((Math.PI * R * R * u) / 360, S * Math.PI) && near((S * 360) / u, R * R),
      fig: sectorFig(u),
    }
  }
}

/** p. 146, ex. 10: the area of a sector, from the length of the circle and the angle at the centre */
export function sectorFromLength(rng: Rng): Made {
  for (;;) {
    const R = int(rng, 4, 150), u = pick(rng, ANGLES)
    const S = (R * R * u) / 360
    if (!tidy(S)) continue
    return {
      text: `Într-un cerc cu lungimea de $${2 * R}\\pi$ cm se înscrie un unghi la centru $${ang('AOB')}$ cu măsura de $${deg(u)}$. Calculați aria sectorului circular determinat de razele $OA$ și $OB$.`,
      solution: lines(
        `$2\\pi R = ${2 * R}\\pi \\Rightarrow R = ${R}$ cm.`,
        `$\\mathcal{A}_{\\text{sector}} = \\frac{\\pi R^2 \\cdot ${u}}{360} = \\frac{\\pi \\cdot ${R * R} \\cdot ${u}}{360} = ${piT(fmt(S))}${cm2}$.`,
      ),
      verify: () => near((Math.PI * R * R * u) / 360, S * Math.PI),
      fig: sectorFig(u),
    }
  }
}

/** p. 146, ex. 11: the angle at the centre, from the length of the circle and the area of the sector */
export function angleFromLengthSector(rng: Rng): Made {
  for (;;) {
    const R = int(rng, 6, 140), u = pick(rng, ANGLES.filter((x) => x < 180))
    const S = (R * R * u) / 360
    if (!tidy(S)) continue
    return {
      text: `Într-un cerc de centru $O$ cu lungimea de $${2 * R}\\pi$ se înscrie un unghi la centru $${ang('AOB')}$. Știind că aria sectorului cuprins între cele două raze este de $${fmt(S)}\\pi${cm2}$, calculați măsura unghiului $${ang('AOB')}$.`,
      solution: lines(
        `$2\\pi R = ${2 * R}\\pi \\Rightarrow R = ${R}$ cm.`,
        `$\\frac{\\pi R^2 \\cdot n}{360} = ${fmt(S)}\\pi \\Rightarrow \\frac{${R * R} \\cdot n}{360} = ${fmt(S)} \\Rightarrow n = \\frac{${fmt(S)} \\cdot 360}{${R * R}} = ${u}$, deci $${ang('AOB')} = ${deg(u)}$.`,
      ),
      verify: () => near((Math.PI * R * R * u) / 360, S * Math.PI) && near((S * 360) / (R * R), u),
      noFig: true,
    }
  }
}

/** p. 146, ex. 12: the length of an arc and the area of a sector, from an angle given in degrees and minutes */
export function arcWithMinutes(rng: Rng): Made {
  for (;;) {
    const R = pick(rng, [30, 36, 42, 48, 54, 60, 66, 72, 75, 90, 96, 120]), d = int(rng, 20, 170), k = int(rng, 1, 9)
    const u = d + k / 10, m = 6 * k
    const l = (R * u) / 180, S = (R * R * u) / 360
    if (!tidy(l) || !tidy(S)) continue
    return {
      text: `În cercul $\\mathcal{C}(O, R)$, $R = ${R}$ cm, se înscrie un unghi la centru $${ang('AOB')}$ cu măsura de $${d}^\\circ ${m}'$. Calculați lungimea arcului $${arc('AB')}$ și aria sectorului determinat de cele două raze.`,
      solution: lines(
        `$${m}' = \\frac{${m}}{60}$ de grad $= ${fmt(k / 10)}^\\circ$, deci $${ang('AOB')} = ${d}^\\circ ${m}' = ${deg(u)}$.`,
        `$\\ell_{AB} = \\frac{\\pi R n}{180} = \\frac{\\pi \\cdot ${R} \\cdot ${fmt(u)}}{180} = ${piT(fmt(l))}${cm}$.`,
        `$\\mathcal{A}_{\\text{sector}} = \\frac{\\pi R^2 n}{360} = \\frac{\\pi \\cdot ${R * R} \\cdot ${fmt(u)}}{360} = ${piT(fmt(S))}${cm2}$.`,
      ),
      verify: () => near((2 * Math.PI * R * (d + m / 60)) / 360, l * Math.PI) && near((Math.PI * R * R * (d + m / 60)) / 360, S * Math.PI),
      fig: sectorFig(u),
    }
  }
}

/** p. 146, ex. 13: the angle at the centre, from the radius and the area of the sector */
export function angleFromSectorArea(rng: Rng): Made {
  for (;;) {
    const R = int(rng, 12, 60), u = pick(rng, ANGLES.filter((x) => x < 180))
    const S = (R * R * u) / 360
    if (!tidy(S)) continue
    return {
      text: `Într-un cerc de centru $O$ și rază $R = ${R}$ cm se înscrie unghiul la centru $${ang('AOB')}$. Știind că aria sectorului determinat de cele două raze $OA$ și $OB$ este egală cu $${fmt(S)}\\pi${cm2}$, aflați măsura unghiului $${ang('AOB')}$.`,
      solution: lines(
        `$\\frac{\\pi R^2 \\cdot n}{360} = ${fmt(S)}\\pi \\Rightarrow \\frac{${R * R} \\cdot n}{360} = ${fmt(S)}$.`,
        `$n = \\frac{${fmt(S)} \\cdot 360}{${R * R}} = ${u}$, deci $${ang('AOB')} = ${deg(u)}$.`,
      ),
      verify: () => near((Math.PI * R * R * u) / 360, S * Math.PI) && near((S * 360) / (R * R), u),
      noFig: true,
    }
  }
}

// ═════════════════════════ the tests: arcs and inscribed angles (host vii-inscribed-angle) ═════════════════════════

/** arcs (multiples of 10) a, b, c with d = 360 − a − b − c, all within [lo, hi] */
function fourArcs(rng: Rng, lo: number, hi: number): [number, number, number, number] {
  for (;;) {
    const [a, b, c] = [0, 1, 2].map(() => 10 * int(rng, lo / 10, hi / 10))
    const d = 360 - a - b - c
    if (d >= lo && d <= hi) return [a, b, c, d]
  }
}

/** test 1, ex. 1: four points A, B, C, D clockwise with three arcs given: the angles of the triangles ABC and BCD */
export function arcsTriangles(rng: Rng): Made {
  const [a, b, c, d] = fourArcs(rng, 30, 150)
  const p = onC(['A', 'B', 'C', 'D'], 90, [a, b, c])
  const A1 = b / 2, B1 = (c + d) / 2, C1 = a / 2, B2 = c / 2, C2 = (d + a) / 2, D2 = b / 2
  return {
    text: `Pe un cerc $\\mathcal{C}(O, R)$ se iau punctele $A, B, C, D$ (în această ordine), în sensul mișcării acelor de ceasornic, astfel încât $${arc('AB')} = ${deg(a)}$, $${arc('BC')} = ${deg(b)}$ și $${arc('CD')} = ${deg(c)}$. Calculați: a) măsurile unghiurilor triunghiului $ABC$; b) măsurile unghiurilor triunghiului $BCD$.`,
    solution: lines(
      `Cercul are $360^\\circ$, deci $${arc('DA')} = 360^\\circ - ${deg(a)} - ${deg(b)} - ${deg(c)} = ${deg(d)}$. Un unghi înscris în cerc are jumătate din măsura arcului cuprins între laturile sale.`,
      `a) $${ang('BAC')}$ cuprinde arcul $BC$: $${ang('BAC')} = ${deg(b)} : 2 = ${deg(A1)}$. $${ang('ACB')}$ cuprinde arcul $AB$: $${ang('ACB')} = ${deg(a)} : 2 = ${deg(C1)}$. $${ang('ABC')}$ cuprinde arcul $AC$ care trece prin $D$: $${arc('AC')} = ${deg(c)} + ${deg(d)} = ${deg(c + d)}$, deci $${ang('ABC')} = ${deg(B1)}$ (verificare: $${deg(A1)} + ${deg(B1)} + ${deg(C1)} = 180^\\circ$).`,
      `b) $${ang('CBD')} = ${deg(c)} : 2 = ${deg(B2)}$ (arcul $CD$); $${ang('BDC')} = ${deg(b)} : 2 = ${deg(D2)}$ (arcul $BC$); $${ang('BCD')}$ cuprinde arcul $BD$ care trece prin $A$: $${arc('BD')} = ${deg(a)} + ${deg(d)} = ${deg(a + d)}$, deci $${ang('BCD')} = ${deg(C2)}$ (verificare: $${deg(B2)} + ${deg(C2)} + ${deg(D2)} = 180^\\circ$).`,
    ),
    verify: () => near(angOf(p, 'BAC'), A1) && near(angOf(p, 'ABC'), B1) && near(angOf(p, 'ACB'), C1)
      && near(angOf(p, 'CBD'), B2) && near(angOf(p, 'BCD'), C2) && near(angOf(p, 'BDC'), D2) && near(A1 + B1 + C1, 180) && near(B2 + C2 + D2, 180),
    fig: cfig(p, { s: 'A-B-C-A B-C-D-B' }),
  }
}

/** test 1, ex. 2; test 4, ex. 1: the angles at the centre from two angles of the triangle inscribed in the circle */
export function centralFromTriangle(rng: Rng): Made {
  let A = 0, B = 0, C = 0
  do { A = int(rng, 40, 80); B = int(rng, 40, 80); C = 180 - A - B } while (C < 40 || C > 80)
  const p = triPts(A, B, C)
  const given = rng() < 0.5
  return {
    text: given
      ? `Punctul $O$ este centrul cercului circumscris triunghiului $ABC$ în care $${ang('A')} = ${deg(A)}$ și $${ang('B')} = ${deg(B)}$. Calculați măsurile unghiurilor $AOB$, $BOC$ și $COA$.`
      : `Pe cercul de centru $O$ se iau punctele $A, B, C$ astfel încât măsurile unghiurilor $BAC$ și, respectiv, $ABC$ ale triunghiului $ABC$ sunt egale cu $${deg(A)}$ și, respectiv, $${deg(B)}$. Determinați măsurile unghiurilor $AOB$, $BOC$ și $COA$.`,
    solution: lines(
      `Unghiul al treilea al triunghiului: $${ang('C')} = 180^\\circ - ${deg(A)} - ${deg(B)} = ${deg(C)}$.`,
      `Un unghi înscris are jumătate din măsura arcului cuprins între laturile sale, iar unghiul la centru are măsura arcului. Triunghiul are toate unghiurile ascuțite, deci $O$ este în interiorul lui și:`,
      `$${ang('AOB')} = 2 \\cdot ${ang('C')} = ${deg(2 * C)}$; $${ang('BOC')} = 2 \\cdot ${ang('A')} = ${deg(2 * A)}$; $${ang('COA')} = 2 \\cdot ${ang('B')} = ${deg(2 * B)}$ (suma: $${deg(2 * A + 2 * B + 2 * C)}$).`,
    ),
    verify: () => near(angOf(p, 'BAC'), A) && near(angOf(p, 'ABC'), B) && near(angOf(p, 'ACB'), C)
      && near(cen(p, 'A', 'B'), 2 * C) && near(cen(p, 'B', 'C'), 2 * A) && near(cen(p, 'C', 'A'), 2 * B),
    fig: cfig(p, { s: 'A-B-C-A O-A O-B O-C', ang: ['BAC', 'ABC'] }),
  }
}

/** test 4, ex. 4: the angles of the triangle, from two angles at the centre (O inside the triangle) */
export function centralToTriangle(rng: Rng): Made {
  let x = 0, y = 0, z = 0
  do { x = 10 * int(rng, 6, 16); y = 10 * int(rng, 6, 16); z = 360 - x - y } while (z < 60 || z >= 180 || z % 10 !== 0)
  const p = onC(['A', 'B', 'C'], 90, [x, y])
  return {
    text: `Într-un cerc de centru $O$, unghiurile la centru $${ang('AOB')}$ și $${ang('BOC')}$ au măsurile egale cu $${deg(x)}$ și, respectiv, $${deg(y)}$, iar $O$ se află în interiorul triunghiului $ABC$. Calculați măsurile unghiurilor triunghiului $ABC$.`,
    solution: lines(
      `Cele trei unghiuri la centru $AOB$, $BOC$, $COA$ au suma $360^\\circ$ (centrul este în interiorul triunghiului): $${ang('COA')} = 360^\\circ - ${deg(x)} - ${deg(y)} = ${deg(z)}$.`,
      `Unghiurile triunghiului sunt unghiuri înscrise, cu jumătate din măsura arcului cuprins între laturi: $${ang('C')} = ${deg(x)} : 2 = ${deg(x / 2)}$ (arcul $AB$), $${ang('A')} = ${deg(y)} : 2 = ${deg(y / 2)}$ (arcul $BC$), $${ang('B')} = ${deg(z)} : 2 = ${deg(z / 2)}$ (arcul $CA$).`,
    ),
    verify: () => near(cen(p, 'A', 'B'), x) && near(cen(p, 'B', 'C'), y) && near(angOf(p, 'ACB'), x / 2) && near(angOf(p, 'BAC'), y / 2) && near(angOf(p, 'ABC'), z / 2),
    fig: cfig(p, { s: 'A-B-C-A O-A O-B O-C', ang: ['AOB', 'BOC'] }),
  }
}

/** test 4, ex. 2: the angles of a quadrilateral inscribed in a circle and the angles at the centre, from three arcs */
export function arcsQuadAngles(rng: Rng): Made {
  const [a, b, c, d] = fourArcs(rng, 40, 140)
  const p = onC(['A', 'B', 'C', 'D'], 90, [a, b, c])
  const [A1, B1, C1, D1] = [(b + c) / 2, (c + d) / 2, (d + a) / 2, (a + b) / 2]
  return {
    text: `Pe cercul de centru $O$ se iau punctele $A, B, C, D$ în sensul acelor de ceasornic, astfel încât $${arc('AB')} = ${deg(a)}$, $${arc('BC')} = ${deg(b)}$, $${arc('CD')} = ${deg(c)}$. Calculați: a) măsurile unghiurilor patrulaterului $ABCD$; b) măsurile unghiurilor $AOB$, $BOC$, $COD$ și, respectiv, $DOA$.`,
    solution: lines(
      `$${arc('DA')} = 360^\\circ - ${deg(a)} - ${deg(b)} - ${deg(c)} = ${deg(d)}$.`,
      `a) Fiecare unghi al patrulaterului este înscris și cuprinde arcul care nu conține vârful: $${ang('A')} = \\frac{${arc('BCD')}}{2} = \\frac{${b} + ${c}}{2} = ${deg(A1)}$; $${ang('B')} = \\frac{${c} + ${d}}{2} = ${deg(B1)}$; $${ang('C')} = \\frac{${d} + ${a}}{2} = ${deg(C1)}$; $${ang('D')} = \\frac{${a} + ${b}}{2} = ${deg(D1)}$ (opuse suplementare: $${deg(A1)} + ${deg(C1)} = 180^\\circ$).`,
      `b) Un unghi la centru are măsura arcului cuprins între razele lui: $${ang('AOB')} = ${deg(a)}$, $${ang('BOC')} = ${deg(b)}$, $${ang('COD')} = ${deg(c)}$, $${ang('DOA')} = ${deg(d)}$.`,
    ),
    verify: () => near(angOf(p, 'DAB'), A1) && near(angOf(p, 'ABC'), B1) && near(angOf(p, 'BCD'), C1) && near(angOf(p, 'CDA'), D1)
      && near(cen(p, 'A', 'B'), a) && near(cen(p, 'D', 'A'), d) && near(A1 + C1, 180),
    fig: cfig(p, { s: 'A-B-C-D-A' }),
  }
}

interface Task { text: string; sol: string; ok: () => boolean }
/** the short questions of the self-assessment test */
function quickTask(rng: Rng, which: number): Task {
  if (which === 0) {
    const R = int(rng, 2, 30), p = onC(['A', 'B'], 90, [60])
    return {
      text: `pe un cerc de centru $O$ și rază $R = ${R}$ cm se iau punctele $A$ și $B$ astfel încât $${arc('AB')} = 60^\\circ$; aflați lungimea coardei $AB$`,
      sol: `$${ang('AOB')} = ${arc('AB')} = 60^\\circ$ și $OA = OB = ${R}$ cm, deci triunghiul $AOB$ este echilateral și $AB = ${R}$ cm.`,
      ok: () => near(dist(p.A, p.B) * R, R),
    }
  }
  if (which === 1) {
    const b = int(rng, 40, 80), p = (() => { const q = onC(['A', 'C'], 90, [2 * b]); q.B = polar(1, -90 - b); return q })()
    return {
      text: `punctele $A, B, C$ aparțin aceluiași cerc astfel încât $${ang('ABC')} = ${deg(b)}$; aflați măsura arcului $ABC$ (care conține punctul $B$)`,
      sol: `Unghiul înscris $ABC$ cuprinde arcul $AC$ care nu conține $B$: $${arc('AC')} = 2 \\cdot ${deg(b)} = ${deg(2 * b)}$. Arcul $ABC$ este restul cercului: $360^\\circ - ${deg(2 * b)} = ${deg(360 - 2 * b)}$.`,
      ok: () => near(angOf(p, 'ABC'), b) && near(360 - cen(p, 'A', 'C'), 360 - 2 * b),
    }
  }
  if (which === 2) {
    let B = 0, C = 0
    do { B = int(rng, 40, 80); C = int(rng, 40, 80) } while (B + C <= 95 || B + C >= 140)
    const A = 180 - B - C, p = triPts(A, B, C)
    return {
      text: `pe cercul de centru $O$ se iau punctele $A, B, C$ astfel încât unghiurile triunghiului $ABC$ să fie $${ang('B')} = ${deg(B)}$, $${ang('C')} = ${deg(C)}$; aflați măsura arcului mic $${arc('BC')}$`,
      sol: `$${ang('A')} = 180^\\circ - ${deg(B)} - ${deg(C)} = ${deg(A)}$, iar arcul $BC$ are măsura dublă: $${arc('BC')} = 2 \\cdot ${deg(A)} = ${deg(2 * A)}$.`,
      ok: () => near(cen(p, 'B', 'C'), 2 * A),
    }
  }
  if (which === 3) {
    let x = 0, y = 0
    do { x = 10 * int(rng, 6, 15); y = 10 * int(rng, 6, 15) } while (x + y <= 200 || x + y >= 320)
    const p = onC(['A', 'B', 'C'], 90, [x, y]), ccw = rng() < 0.5
    return ccw
      ? {
        text: `pe cercul de centru $O$ se iau punctele $A, B, C$ invers mersului acelor de ceasornic, astfel încât $${arc('AC')} = ${deg(x)}$ și $${arc('BC')} = ${deg(y)}$; aflați măsura unghiului $ACB$`,
        sol: `$${arc('AB')} = 360^\\circ - ${deg(x)} - ${deg(y)} = ${deg(360 - x - y)}$, iar $${ang('ACB')}$ este înscris și cuprinde arcul $AB$: $${ang('ACB')} = ${deg(360 - x - y)} : 2 = ${deg((360 - x - y) / 2)}$.`,
        ok: () => { const q = onC(['A', 'B', 'C'], 90, []); q.B = polar(1, 90 + 360 - x - y); q.C = polar(1, 90 + 360 - x); return near(cen(q, 'C', 'A'), x) && near(cen(q, 'B', 'C'), y) && near(angOf(q, 'ACB'), (360 - x - y) / 2) },
      }
      : {
        text: `pe cercul de centru $O$ se iau punctele $A, B, C$ în sensul acelor de ceasornic, astfel încât $${ang('AOB')} = ${deg(x)}$ și $${ang('BOC')} = ${deg(y)}$; aflați măsura unghiului $ABC$`,
        sol: `Arcul $AC$ care nu conține $B$ are $360^\\circ - ${deg(x)} - ${deg(y)} = ${deg(360 - x - y)}$, iar $${ang('ABC')}$ este înscris: $${ang('ABC')} = ${deg(360 - x - y)} : 2 = ${deg((360 - x - y) / 2)}$.`,
        ok: () => near(angOf(p, 'ABC'), (360 - x - y) / 2),
      }
  }
  const g = int(rng, 4, 10) * 10, p: Pts = { O: [0, 0], A: polar(1, 90), B: polar(1, 90 - (180 - g)), C: polar(1, 90 + (180 - g)) }
  return {
    text: `în cercul de centru $O$ este înscris triunghiul isoscel $ABC$ cu $AB \\equiv AC$, astfel încât $${ang('BAC')} = ${deg(g)}$; aflați măsurile arcelor mici $${arc('AB')}$ și $${arc('AC')}$`,
    sol: `$${arc('BC')} = 2 \\cdot ${deg(g)} = ${deg(2 * g)}$. Coardele $AB$ și $AC$ sunt egale, deci arcele lor sunt congruente: $${arc('AB')} = ${arc('AC')} = (360^\\circ - ${deg(2 * g)}) : 2 = ${deg(180 - g)}$.`,
    ok: () => near(dist(p.A, p.B), dist(p.A, p.C)) && near(angOf(p, 'BAC'), g) && near(cen(p, 'A', 'B'), 180 - g),
  }
}
/** self-assessment test, I and II: four short questions on arcs and angles of a circle */
export function quickArcs(rng: Rng): Made {
  const tasks = shuffle(rng, [0, 1, 2, 3, 4]).slice(0, 4).map((w) => quickTask(rng, w))
  return {
    text: `Rezolvați: ${lst(tasks.map((t) => t.text))}.`,
    solution: lines(...tasks.map((t, i) => `${'abcd'[i]}) ${t.sol}`)),
    verify: () => tasks.every((t) => t.ok()),
    noFig: true,
  }
}

/** self-assessment test, III.4: two diameters and an inscribed angle; the four arcs */
export function twoDiameters(rng: Rng): Made {
  const x = int(rng, 15, 80)
  const th = 180 - 2 * x
  const p: Pts = { O: [0, 0], N: polar(1, 0), M: polar(1, 180), P: polar(1, th), Q: polar(1, th + 180) }
  return {
    text: `În cercul de centru $O$ se consideră diametrele $MN$ și $PQ$. Dacă măsura unghiului $MNP$ este egală cu $${deg(x)}$, aflați măsurile arcelor $${arc('MP')}$, $${arc('MQ')}$, $${arc('PN')}$, $${arc('QN')}$.`,
    solution: lines(
      `$${ang('MNP')}$ este înscris și cuprinde arcul $MP$: $${arc('MP')} = 2 \\cdot ${deg(x)} = ${deg(2 * x)}$.`,
      `$MN$ este diametru, deci $${arc('MPN')} = 180^\\circ$ și $${arc('PN')} = 180^\\circ - ${deg(2 * x)} = ${deg(180 - 2 * x)}$.`,
      `Diametrele $MN$ și $PQ$ se taie în $O$: unghiurile opuse la vârf $MOQ$ și $NOP$ sunt congruente, la fel $QON$ și $MOP$. Deci $${arc('MQ')} = ${arc('PN')} = ${deg(180 - 2 * x)}$ și $${arc('QN')} = ${arc('MP')} = ${deg(2 * x)}$.`,
    ),
    verify: () => near(angOf(p, 'MNP'), x) && near(cen(p, 'M', 'P'), 2 * x) && near(cen(p, 'P', 'N'), 180 - 2 * x) && near(cen(p, 'M', 'Q'), 180 - 2 * x) && near(cen(p, 'Q', 'N'), 2 * x),
    fig: cfig(p, { s: 'M-N P-Q P-N', ang: ['MNP'] }),
  }
}

// ─────────────────────────────── level 3 ───────────────────────────────

/** test 1, ex. 3: MNPQ inscribed, the arcs MN and PQ, the diagonal NQ under a known angle at the centre */
export function quadByArcs(rng: Rng): Made {
  const cfg = pick(rng, [
    { c: 120, y: 120, xs: [40, 60, 80] }, { c: 60, y: 120, xs: [20, 30, 40] }, { c: 90, y: 90, xs: [30, 45, 60] },
  ])
  const x = pick(rng, cfg.xs), { c, y } = cfg
  const d = int(rng, 4, 40)
  const QM = c - x, NP = 360 - c - y
  const p = onC(['M', 'N', 'P', 'Q'], 90, [x, NP, y])
  const I = (() => {
    const [m, n, pp, q] = [p.M, p.N, p.P, p.Q]
    const t = ((n[0] - m[0]) * (q[1] - n[1]) - (n[1] - m[1]) * (q[0] - n[0])) / ((pp[0] - m[0]) * (q[1] - n[1]) - (pp[1] - m[1]) * (q[0] - n[0]))
    return [m[0] + t * (pp[0] - m[0]), m[1] + t * (pp[1] - m[1])] as Pt
  })()
  const alpha = (x + y) / 2
  const chordC = 2 * Math.sin(rad(c / 2))
  const R = d / chordC
  const per = R * (dist(p.N, p.P) + dist(p.P, p.Q) + dist(p.Q, p.N))
  const perTex = c === 120 ? `${3 * d}` : c === 60 ? `${d}(3 + \\sqrt{3})` : `${d}(2 + \\sqrt{2})`
  const perVal = c === 120 ? 3 * d : c === 60 ? d * (3 + Math.sqrt(3)) : d * (2 + Math.SQRT2)
  const sides = c === 120
    ? `$${arc('NP')} = ${arc('PQ')} = ${arc('NQ')} = 120^\\circ$ (arcul $NQ$ are măsura unghiului la centru), deci coardele $NP$, $PQ$, $NQ$ sunt egale și triunghiul $NPQ$ este echilateral cu latura de ${d} cm. Perimetrul: $3 \\cdot ${d} = ${3 * d}${cm}$.`
    : c === 60
      ? `$${ang('NOQ')} = 60^\\circ$ și $OQ = ON$, deci triunghiul $NOQ$ este echilateral: $R = NQ = ${d}$ cm. $${arc('NP')} = 180^\\circ$, deci $NP$ este diametru: $NP = ${2 * d}$ cm și $${ang('NQP')} = 90^\\circ$ (înscris în semicerc). Din teorema lui Pitagora: $PQ^2 = ${2 * d}^2 - ${d}^2 = ${3 * d * d}$, $PQ = ${d}\\sqrt{3}$ cm. Perimetrul: $${d} + ${2 * d} + ${d}\\sqrt{3} = ${perTex}${cm}$.`
      : `$${ang('NOQ')} = 90^\\circ$ și $OQ = ON = R$, deci $NQ^2 = 2R^2$, adică $${d * d} = 2R^2$. $${arc('NP')} = 180^\\circ$, deci $NP$ este diametru: $NP = 2R$, $NP^2 = 4R^2 = ${2 * d * d}$, $NP = ${d}\\sqrt{2}$ cm, iar $${ang('NQP')} = 90^\\circ$ (înscris în semicerc): $PQ^2 = NP^2 - NQ^2 = ${2 * d * d} - ${d * d} = ${d * d}$, $PQ = ${d}$ cm. Perimetrul: $${d} + ${d}\\sqrt{2} + ${d} = ${perTex}${cm}$.`
  return {
    text: `Patrulaterul $MNPQ$ este înscris în cercul de centru $O$. Latura $MN$ subîntinde un arc de $${deg(x)}$, latura $PQ$ subîntinde un arc de $${deg(y)}$, iar diagonala $NQ = ${d}$ cm corespunde unui unghi la centru de $${deg(c)}$. Calculați: a) măsura unghiului format de diagonalele $MP$ și $NQ$; b) perimetrul triunghiului $NPQ$.`,
    solution: lines(
      `Diagonala $NQ$ corespunde arcului $NMQ$ (care conține $M$, pentru că $PQ$ nu încape în arcul de $${deg(c)}$): $${arc('MN')} + ${arc('QM')} = ${deg(c)}$, deci $${arc('QM')} = ${deg(c)} - ${deg(x)} = ${deg(QM)}$. Restul cercului: $${arc('NP')} = 360^\\circ - ${deg(c)} - ${deg(y)} = ${deg(NP)}$.`,
      `a) Fie $I$ intersecția diagonalelor. În triunghiul $MIN$: $${ang('NMP')} = \\frac{${arc('NP')}}{2} = ${deg(NP / 2)}$ și $${ang('MNQ')} = \\frac{${arc('QM')}}{2} = ${deg(QM / 2)}$, deci $${ang('MIN')} = 180^\\circ - ${deg(NP / 2)} - ${deg(QM / 2)} = ${deg(alpha)}$ (egal cu $\\frac{${x} + ${y}}{2}$). Unghiul alăturat: $${ang('NIP')} = 180^\\circ - ${deg(alpha)} = ${deg(180 - alpha)}$.`,
      `b) ${sides}`,
    ),
    verify: () => near(cen(p, 'M', 'N'), x) && near(cen(p, 'P', 'Q'), y) && near(angAt(p.M, I, p.N), alpha) && near(per, perVal)
      && near(R * dist(p.N, p.Q), d) && near(QM + x, c),
    fig: cfig(p, { s: 'M-N-P-Q-M M-P N-Q' }),
  }
}

/** test 2, ex. 1; self-assessment III.3: the arcs cut on the circle by the bisectors of a triangle */
export function bisectorArcs(rng: Rng): Made {
  let A = 0, B = 0, C = 0
  do { A = int(rng, 30, 100); B = int(rng, 30, 100); C = 180 - A - B } while (C < 30 || C > 100)
  const p = triPts(A, B, C)
  const dir = (v: string, a: string, b: string) => { const u = unit(p[v], p[a]), w = unit(p[v], p[b]); return [u[0] + w[0], u[1] + w[1]] as Pt }
  const M = secondHit(p.A, dir('A', 'B', 'C')), N = secondHit(p.B, dir('B', 'A', 'C')), P = secondHit(p.C, dir('C', 'A', 'B'))
  const q: Pts = { ...p, M, N, P }
  const given = pick(rng, [['A', 'C'], ['B', 'C'], ['A', 'B']] as const)
  const val = { A, B, C }
  return {
    text: `În triunghiul $ABC$ cu $${ang(given[0])} = ${deg(val[given[0]])}$ și $${ang(given[1])} = ${deg(val[given[1]])}$, bisectoarele duse din vârfurile $A$, $B$, respectiv $C$, intersectează cercul circumscris triunghiului în punctele $M$, $N$ și, respectiv, $P$. Aflați măsurile arcelor mici $${arc('AP')}$, $${arc('AN')}$, $${arc('BP')}$, $${arc('BM')}$, $${arc('CM')}$ și $${arc('CN')}$.`,
    solution: lines(
      `Unghiul al treilea: $${ang(['A', 'B', 'C'].find((l) => !(given as readonly string[]).includes(l))!)} = 180^\\circ - ${deg(val[given[0]])} - ${deg(val[given[1]])} = ${deg(180 - val[given[0]] - val[given[1]])}$, deci $${ang('A')} = ${deg(A)}$, $${ang('B')} = ${deg(B)}$, $${ang('C')} = ${deg(C)}$.`,
      `Bisectoarea $AM$ împarte $${ang('A')}$ în două unghiuri de câte $${deg(A / 2)}$; ele sunt înscrise și cuprind arcele $BM$ și $MC$: $${arc('BM')} = ${arc('CM')} = 2 \\cdot ${deg(A / 2)} = ${deg(A)}$.`,
      `La fel, $BN$ împarte $${ang('B')}$ în unghiuri de $${deg(B / 2)}$: $${arc('AN')} = ${arc('CN')} = ${deg(B)}$.`,
      `$CP$ împarte $${ang('C')}$ în unghiuri de $${deg(C / 2)}$: $${arc('AP')} = ${arc('BP')} = ${deg(C)}$.`,
      `Verificare: $2(${A} + ${B} + ${C}) = 360$, cât tot cercul.`,
    ),
    verify: () => near(cen(q, 'B', 'M'), A) && near(cen(q, 'M', 'C'), A) && near(cen(q, 'A', 'N'), B) && near(cen(q, 'N', 'C'), B)
      && near(cen(q, 'A', 'P'), C) && near(cen(q, 'P', 'B'), C) && near(A + B + C, 180),
    fig: cfig(q, { s: 'A-B-C-A A-M B-N C-P' }),
  }
}

const DEC: Record<number, string> = { 2: '0{,}5', 3: '0{,}(3)', 4: '0{,}25', 5: '0{,}2', 6: '0{,}1(6)', 8: '0{,}125', 9: '0{,}(1)', 10: '0{,}1', 12: '0{,}08(3)' }
const DK = [2, 3, 4, 5, 6, 8, 9, 10, 12]
interface QuadRel { M: number; N: number; P: number; Q: number; t: number; s: number; t2: number; s2: number; a: number; b: number }
let QUADS: QuadRel[] | undefined
function quadTable(): QuadRel[] {
  if (QUADS) return QUADS
  QUADS = []
  for (let P = 30; P <= 150; P++) {
    const M = 180 - P
    for (let N = 30; N <= 150; N++) {
      const Q = 180 - N
      for (const t of DK) for (const s of DK) {
        if (t === s || M * s !== P * t) continue
        for (const t2 of DK) for (const s2 of DK) {
          if (t2 === s2 || N * s2 !== P * t2) continue
          for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) {
            if (a !== b && Q * a === N * b && gcd(a, b) === 1) QUADS.push({ M, N, P, Q, t, s, t2, s2, a, b })
          }
        }
      }
    }
  }
  return QUADS
}

/** test 2, ex. 2: the angles of an inscribed quadrilateral from three relations between them (decimals, some periodic) */
export function quadRatios(rng: Rng): Made {
  const e = pick(rng, quadTable())
  const { M, N, P, Q, t, s, t2, s2, a, b } = e
  const lo = Math.max(0, 2 * M - 2 * Q), hi = Math.min(2 * M, 2 * N)
  const c = (lo + hi) / 2
  const arcs = [2 * Q - (2 * M - c), 2 * M - c, c]
  const p = onC(['M', 'N', 'P', 'Q'], 90, arcs)
  const fr = (n: number) => `\\frac{1}{${n}}`
  const [r1, r2] = [reduce(t, s), reduce(t2, s2)]
  return {
    text: `Patrulaterul convex $MNPQ$ este înscris în cercul $\\mathcal{C}(O, R)$ astfel încât măsurile unghiurilor sale îndeplinesc condițiile $${DEC[t]} \\cdot ${ang('M')} = ${DEC[s]} \\cdot ${ang('P')}$; $${co(a)}${ang('Q')} = ${co(b)}${ang('N')}$ și $${DEC[t2]} \\cdot ${ang('N')} = ${DEC[s2]} \\cdot ${ang('P')}$. Calculați măsurile unghiurilor patrulaterului $MNPQ$.`,
    solution: lines(
      `Scriem zecimalele ca fracții: $${DEC[t]} = ${fr(t)}$, $${DEC[s]} = ${fr(s)}$, $${DEC[t2]} = ${fr(t2)}$, $${DEC[s2]} = ${fr(s2)}$.`,
      `Din prima relație: $${fr(t)} \\cdot ${ang('M')} = ${fr(s)} \\cdot ${ang('P')} \\Rightarrow ${ang('M')} = \\frac{${t}}{${s}} \\cdot ${ang('P')}$.`,
      `Unghiurile opuse ale unui patrulater înscris sunt suplementare: $${ang('M')} + ${ang('P')} = 180^\\circ$, deci $\\frac{${t}}{${s}} \\cdot ${ang('P')} + ${ang('P')} = 180^\\circ \\Rightarrow \\frac{${t + s}}{${s}} \\cdot ${ang('P')} = 180^\\circ \\Rightarrow ${ang('P')} = ${deg(P)}$ și $${ang('M')} = 180^\\circ - ${deg(P)} = ${deg(M)}$.`,
      `Din a treia relație: $${fr(t2)} \\cdot ${ang('N')} = ${fr(s2)} \\cdot ${ang('P')} \\Rightarrow ${ang('N')} = \\frac{${t2}}{${s2}} \\cdot ${deg(P)} = ${deg(N)}$.`,
      `$${ang('Q')} = 180^\\circ - ${ang('N')} = ${deg(Q)}$. Verificare cu a doua relație: $${a} \\cdot ${Q} = ${a * Q} = ${b} \\cdot ${N}$.`,
    ),
    verify: () => arcs.every((x) => x > 0) && near(angOf(p, 'QMN'), M) && near(angOf(p, 'MNP'), N) && near(angOf(p, 'NPQ'), P) && near(angOf(p, 'PQM'), Q)
      && near(M / t, P / s) && near(N / t2, P / s2) && near(a * Q, b * N) && r1[0] / r1[1] === M / P && r2[0] / r2[1] === N / P,
    fig: cfig(p, { s: 'M-N-P-Q-M' }),
  }
}

/** test 2, ex. 3 with numbers: the midpoints of the four arcs, EG ⊥ FH */
export function midpointArcsPerp(rng: Rng): Made {
  const [a, b, c, d] = fourArcs(rng, 50, 130)
  const p = onC(['M', 'N', 'P', 'Q'], 90, [a, b, c])
  const mids: [string, number][] = [['E', a / 2], ['F', a + b / 2], ['G', a + b + c / 2], ['H', a + b + c + d / 2]]
  for (const [n, t] of mids) p[n] = polar(1, 90 - t)
  const [EF, FG, GH, HE] = [(a + b) / 2, (b + c) / 2, (c + d) / 2, (d + a) / 2]
  const w = [p.G[0] - p.E[0], p.G[1] - p.E[1]], z = [p.H[0] - p.F[0], p.H[1] - p.F[1]]
  return {
    text: `Pe cercul $\\mathcal{C}(O, R)$ se iau punctele $M, N, P, Q$, în această ordine, în sensul mișcării acelor de ceasornic, astfel încât $${arc('MN')} = ${deg(a)}$, $${arc('NP')} = ${deg(b)}$ și $${arc('PQ')} = ${deg(c)}$. Punctele $E, F, G$, respectiv $H$ sunt mijloacele arcelor mici $${arc('MN')}$, $${arc('NP')}$, $${arc('PQ')}$ și, respectiv, $${arc('QM')}$. Aflați măsurile arcelor $${arc('EF')}$, $${arc('FG')}$, $${arc('GH')}$, $${arc('HE')}$ și măsura unghiului format de dreptele $EG$ și $FH$.`,
    solution: lines(
      `$${arc('QM')} = 360^\\circ - ${deg(a)} - ${deg(b)} - ${deg(c)} = ${deg(d)}$. Mijlocul unui arc îl împarte în două arce egale, deci $E, F, G, H$ împart arcele $MN$, $NP$, $PQ$, $QM$ în jumătăți.`,
      `$${arc('EF')} = \\frac{${a}}{2} + \\frac{${b}}{2} = ${deg(EF)}$; $${arc('FG')} = \\frac{${b}}{2} + \\frac{${c}}{2} = ${deg(FG)}$; $${arc('GH')} = \\frac{${c}}{2} + \\frac{${d}}{2} = ${deg(GH)}$; $${arc('HE')} = \\frac{${d}}{2} + \\frac{${a}}{2} = ${deg(HE)}$.`,
      `Fie $I$ intersecția dreptelor $EG$ și $FH$. În triunghiul $EIF$: $${ang('IEF')} = ${ang('GEF')} = \\frac{${arc('FG')}}{2} = ${deg(FG / 2)}$ și $${ang('IFE')} = ${ang('HFE')} = \\frac{${arc('HE')}}{2} = ${deg(HE / 2)}$.`,
      `$${ang('EIF')} = 180^\\circ - ${deg(FG / 2)} - ${deg(HE / 2)} = ${deg(180 - FG / 2 - HE / 2)}$, deci $EG \\perp FH$.`,
    ),
    verify: () => near(cen(p, 'E', 'F'), EF) && near(cen(p, 'F', 'G'), FG) && near(cen(p, 'G', 'H'), GH) && near(cen(p, 'H', 'E'), HE)
      && Math.abs(w[0] * z[0] + w[1] * z[1]) < 1e-9 && near(EF + FG + GH + HE, 360),
    fig: cfig(p, { s: 'M-N-P-Q-M E-G F-H' }),
  }
}

/** a relation between two arcs written as the book does: 3·AB = 2·BC (the arcs are in the ratio x : y) */
const rel = (X: string, x: number, Y: string, y: number) => {
  const [x1, y1] = reduce(x, y)
  return `${co(y1)}${arc(X)} = ${co(x1)}${arc(Y)}`
}

/** test 3, ex. 1: the angles of an inscribed triangle, from two relations between its arcs */
export function arcRatiosTriangle(rng: Rng): Made {
  let i = 0, j = 0, k = 0
  for (;;) {
    i = int(rng, 1, 6); j = int(rng, 1, 6); k = int(rng, 1, 6)
    const s = i + j + k
    if (s >= 4 && 360 % s === 0 && !(i === j && j === k) && (360 / s) * Math.max(i, j, k) <= 180) break
  }
  const u = 360 / (i + j + k)
  const [x, y, z] = [i * u, j * u, k * u]
  const p = onC(['M', 'N', 'P'], 90, [x, y])
  return {
    text: `Triunghiul $MNP$ este înscris în cercul $\\mathcal{C}(O, R)$. Determinați măsurile unghiurilor triunghiului $MNP$, știind că $${rel('MN', i, 'NP', j)}$ și $${rel('NP', j, 'MP', k)}$ (arcele $MN$, $NP$, $MP$ sunt cele care nu conțin al treilea vârf).`,
    solution: lines(
      `Din cele două relații, arcele $MN$, $NP$, $MP$ sunt proporționale cu $${i}$, $${j}$, $${k}$: $${arc('MN')} = ${i}u$, $${arc('NP')} = ${j}u$, $${arc('MP')} = ${k}u$.`,
      `Cele trei arce acoperă tot cercul: $(${i} + ${j} + ${k})u = 360^\\circ \\Rightarrow u = ${deg(u)}$, deci $${arc('MN')} = ${deg(x)}$, $${arc('NP')} = ${deg(y)}$, $${arc('MP')} = ${deg(z)}$.`,
      `Unghiurile înscrise au jumătate din arcul cuprins: $${ang('P')} = ${deg(x)} : 2 = ${deg(x / 2)}$, $${ang('M')} = ${deg(y)} : 2 = ${deg(y / 2)}$, $${ang('N')} = ${deg(z)} : 2 = ${deg(z / 2)}$.`,
    ),
    verify: () => near(cen(p, 'M', 'N'), x) && near(angOf(p, 'MPN'), x / 2) && near(angOf(p, 'NMP'), y / 2) && near(angOf(p, 'MNP'), z / 2)
      && near(x * j, y * i) && near(y * k, z * j) && near(x + y + z, 360),
    noFig: true,
  }
}

/** test 3, ex. 2: the arcs cut on the circle by the heights of an acute triangle */
export function heightArcs(rng: Rng): Made {
  let A = 0, B = 0, C = 0
  do { B = int(rng, 40, 80); C = int(rng, 40, 80); A = 180 - B - C } while (A < 40 || A > 80)
  const p = triPts(A, B, C)
  const hit = (v: string, a: string, b: string) => secondHit(p[v], unit(p[v], footOn(p[v], p[a], p[b])))
  const M = hit('A', 'B', 'C'), N = hit('B', 'A', 'C'), P = hit('C', 'A', 'B')
  const q: Pts = { ...p, M, N, P }
  const [x, y, z] = [180 - 2 * A, 180 - 2 * B, 180 - 2 * C]
  return {
    text: `În triunghiul ascuțitunghic $ABC$, înălțimile duse din vârfurile $A$, $B$ și, respectiv, $C$, intersectează cercul circumscris triunghiului în punctele $M$, $N$ și, respectiv, $P$. Știind că $${ang('B')} = ${deg(B)}$ și $${ang('C')} = ${deg(C)}$, determinați măsurile arcelor mici $${arc('AP')}$, $${arc('AN')}$, $${arc('BM')}$, $${arc('BP')}$, $${arc('CN')}$ și $${arc('CM')}$.`,
    solution: lines(
      `$${ang('A')} = 180^\\circ - ${deg(B)} - ${deg(C)} = ${deg(A)}$.`,
      `În triunghiul dreptunghic format de înălțimea $AM$ cu latura $AB$, unghiul ascuțit $${ang('BAM')} = 90^\\circ - ${ang('B')} = ${deg(90 - B)}$; el este înscris, deci $${arc('BM')} = 2 \\cdot ${deg(90 - B)} = ${deg(y)}$. La fel $${ang('CAM')} = 90^\\circ - ${deg(C)} = ${deg(90 - C)}$ și $${arc('CM')} = ${deg(z)}$.`,
      `Înălțimea $BN$: $${ang('ABN')} = 90^\\circ - ${deg(A)} = ${deg(90 - A)}$, deci $${arc('AN')} = ${deg(x)}$; $${ang('CBN')} = 90^\\circ - ${deg(C)}$, deci $${arc('CN')} = ${deg(z)}$.`,
      `Înălțimea $CP$: $${ang('ACP')} = 90^\\circ - ${deg(A)}$, deci $${arc('AP')} = ${deg(x)}$; $${ang('BCP')} = 90^\\circ - ${deg(B)}$, deci $${arc('BP')} = ${deg(y)}$.`,
    ),
    verify: () => near(cen(q, 'A', 'P'), x) && near(cen(q, 'A', 'N'), x) && near(cen(q, 'B', 'M'), y) && near(cen(q, 'B', 'P'), y) && near(cen(q, 'C', 'N'), z) && near(cen(q, 'C', 'M'), z),
    fig: cfig(q, { s: 'A-B-C-A A-M B-N C-P' }),
  }
}

let INV: number[][] | undefined
function invTable(): number[][] {
  if (INV) return INV
  INV = []
  for (const a of DK) for (const b of DK) for (const c of DK) for (const d of DK) {
    if (new Set([a, b, c, d]).size < 4) continue
    const s = a + b + c + d
    if ([a, b, c, d].every((x) => (360 * x) % s === 0 && (360 * x) / s >= 20 && (360 * x) / s <= 170)) INV.push([a, b, c, d])
  }
  return INV
}

/** test 3, ex. 3: the four arcs inversely proportional to numbers written as decimals */
export function inverseProportionArcs(rng: Rng): Made {
  const ds = pick(rng, invTable())
  const s = ds.reduce((x, y) => x + y, 0), k = 360 / s
  const [a, b, c, d] = ds.map((x) => x * k)
  const p = onC(['A', 'B', 'C', 'D'], 90, [a, b, c])
  const fr = (n: number) => `\\frac{1}{${n}}`
  const names = ['AB', 'BC', 'CD', 'DA']
  const A1 = (b + c) / 2, B1 = (c + d) / 2, C1 = (d + a) / 2, D1 = (a + b) / 2
  return {
    text: `Patrulaterul convex $ABCD$ are vârfurile pe un cerc $\\mathcal{C}(O, R)$ astfel încât măsurile arcelor $${arc('AB')}$, $${arc('BC')}$, $${arc('CD')}$ și, respectiv, $${arc('DA')}$ sunt invers proporționale cu numerele $${DEC[ds[0]]}$; $${DEC[ds[1]]}$; $${DEC[ds[2]]}$ și, respectiv, $${DEC[ds[3]]}$. Calculați: a) măsurile arcelor $${arc('AB')}$, $${arc('BC')}$, $${arc('CD')}$ și $${arc('DA')}$; b) măsurile unghiurilor patrulaterului $ABCD$; c) măsurile unghiurilor făcute de diagonala $AC$ cu laturile patrulaterului.`,
    solution: lines(
      `a) Scriem numerele ca fracții: ${ds.map((x) => `$${DEC[x]} = ${fr(x)}$`).join(', ')}. Arcele sunt invers proporționale cu ele, deci direct proporționale cu inversele lor, $${ds.join(', ')}$: $${arc('AB')} = ${ds[0]}k$, $${arc('BC')} = ${ds[1]}k$, $${arc('CD')} = ${ds[2]}k$, $${arc('DA')} = ${ds[3]}k$.`,
      `$(${ds.join(' + ')})k = 360^\\circ \\Rightarrow ${s}k = 360^\\circ \\Rightarrow k = ${deg(k)}$, deci ${names.map((n, i) => `$${arc(n)} = ${deg(ds[i] * k)}$`).join(', ')}.`,
      `b) Unghiurile patrulaterului sunt înscrise: $${ang('A')} = \\frac{${b} + ${c}}{2} = ${deg(A1)}$, $${ang('B')} = \\frac{${c} + ${d}}{2} = ${deg(B1)}$, $${ang('C')} = \\frac{${d} + ${a}}{2} = ${deg(C1)}$, $${ang('D')} = \\frac{${a} + ${b}}{2} = ${deg(D1)}$.`,
      `c) $${ang('CAB')} = \\frac{${arc('BC')}}{2} = ${deg(b / 2)}$; $${ang('CAD')} = \\frac{${arc('CD')}}{2} = ${deg(c / 2)}$; $${ang('ACB')} = \\frac{${arc('AB')}}{2} = ${deg(a / 2)}$; $${ang('ACD')} = \\frac{${arc('DA')}}{2} = ${deg(d / 2)}$.`,
    ),
    verify: () => near(a * ds[1], b * ds[0]) && near(c * ds[3], d * ds[2]) && near(angOf(p, 'DAB'), A1) && near(angOf(p, 'ABC'), B1) && near(angOf(p, 'BCD'), C1) && near(angOf(p, 'CDA'), D1)
      && near(angOf(p, 'CAB'), b / 2) && near(angOf(p, 'CAD'), c / 2) && near(angOf(p, 'ACB'), a / 2) && near(angOf(p, 'ACD'), d / 2),
    fig: cfig(p, { s: 'A-B-C-D-A A-C' }),
  }
}

/** test 4, ex. 3; self-assessment III.1: the arcs, the angles and the angles with the diagonals, from three arcs */
export function arcsQuadFull(rng: Rng): Made {
  const [a, b, c, d] = fourArcs(rng, 30, 160)
  const p = onC(['A', 'B', 'C', 'D'], 90, [a, b, c])
  const [A1, B1, C1, D1] = [(b + c) / 2, (c + d) / 2, (d + a) / 2, (a + b) / 2]
  const diag: [string, string, number][] = [
    ['BAC', 'BC', b / 2], ['CAD', 'CD', c / 2], ['ACB', 'AB', a / 2], ['ACD', 'DA', d / 2],
    ['ABD', 'DA', d / 2], ['DBC', 'CD', c / 2], ['BDA', 'AB', a / 2], ['BDC', 'BC', b / 2],
  ]
  return {
    text: `Pe un cerc se iau punctele $A, B, C, D$ în sensul mișcării acelor de ceasornic, astfel încât $${arc('AB')} = ${deg(a)}$, $${arc('BC')} = ${deg(b)}$, $${arc('CD')} = ${deg(c)}$. Calculați: a) măsurile arcelor $${arc('AD')}$, $${arc('ADC')}$, $${arc('BCD')}$, $${arc('ABC')}$ și, respectiv, $${arc('BAD')}$; b) măsurile unghiurilor patrulaterului $ABCD$; c) măsurile unghiurilor formate de diagonale cu laturile patrulaterului $ABCD$.`,
    solution: lines(
      `a) $${arc('AD')} = 360^\\circ - ${deg(a)} - ${deg(b)} - ${deg(c)} = ${deg(d)}$. Un arc cu trei litere trece prin litera din mijloc: $${arc('ADC')} = ${arc('AD')} + ${arc('DC')} = ${deg(d)} + ${deg(c)} = ${deg(d + c)}$; $${arc('BCD')} = ${deg(b)} + ${deg(c)} = ${deg(b + c)}$; $${arc('ABC')} = ${deg(a)} + ${deg(b)} = ${deg(a + b)}$; $${arc('BAD')} = ${deg(a)} + ${deg(d)} = ${deg(a + d)}$.`,
      `b) Un unghi al patrulaterului are jumătate din arcul care nu conține vârful: $${ang('A')} = ${deg(b + c)} : 2 = ${deg(A1)}$; $${ang('B')} = ${deg(c + d)} : 2 = ${deg(B1)}$; $${ang('C')} = ${deg(d + a)} : 2 = ${deg(C1)}$; $${ang('D')} = ${deg(a + b)} : 2 = ${deg(D1)}$.`,
      `c) Fiecare unghi dintre o diagonală și o latură este înscris și cuprinde un arc al unei laturi: ${diag.map(([n, ar, v]) => `$${ang(n)} = \\frac{${arc(ar)}}{2} = ${deg(v)}$`).join('; ')}.`,
    ),
    verify: () => near(cen(p, 'A', 'D'), d) && near(angOf(p, 'DAB'), A1) && near(angOf(p, 'ABC'), B1) && near(angOf(p, 'BCD'), C1) && near(angOf(p, 'CDA'), D1)
      && diag.every(([n, , v]) => near(angOf(p, n), v)) && near(d + c + b + a, 360),
    fig: cfig(p, { s: 'A-B-C-D-A A-C B-D' }),
  }
}

/** self-assessment test, III.2: the arcs cut by a triangle's height extended to the circle */
export function altitudeArcs(rng: Rng): Made {
  let A = 0, B = 0, C = 0
  do { B = int(rng, 30, 80); A = int(rng, 40, 100); C = 180 - A - B } while (C < 30 || C > 80)
  const p = triPts(A, B, C)
  const D = secondHit(p.A, unit(p.A, footOn(p.A, p.B, p.C)))
  const q: Pts = { ...p, D }
  return {
    text: `Pe un cerc de centru $O$ se iau punctele $A, B, C$ astfel încât triunghiul $ABC$ are $${ang('A')} = ${deg(A)}$ și $${ang('B')} = ${deg(B)}$. Dacă $AD \\perp BC$, $D \\in \\mathcal{C}(O, R)$, calculați: a) măsura arcului mic $${arc('AB')}$; b) măsura arcului mic $${arc('CD')}$.`,
    solution: lines(
      `$${ang('C')} = 180^\\circ - ${deg(A)} - ${deg(B)} = ${deg(C)}$.`,
      `a) $${ang('C')}$ este înscris și cuprinde arcul $AB$: $${arc('AB')} = 2 \\cdot ${deg(C)} = ${deg(2 * C)}$.`,
      `b) Fie $E$ piciorul înălțimii din $A$. În triunghiul dreptunghic $AEC$: $${ang('CAE')} = 90^\\circ - ${deg(C)} = ${deg(90 - C)}$. Unghiul $${ang('CAD')}$ este înscris și cuprinde arcul $CD$: $${arc('CD')} = 2 \\cdot ${deg(90 - C)} = ${deg(180 - 2 * C)}$.`,
    ),
    verify: () => near(cen(q, 'A', 'B'), 2 * C) && near(cen(q, 'C', 'D'), 180 - 2 * C) && near(angOf(q, 'CAD'), 90 - C),
    fig: cfig(q, { s: 'A-B-C-A A-D', l: { D: 's' } }),
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-q-polygons', label: 'Mate 2000+: poligoane regulate înscrise într-un cerc', topic: 'Geometrie', joins: 'vii-regular-polygons',
    forms: { 1: [polygonList, polygonDiagonals], 2: [], 3: [] },
  },
  {
    id: 'vii-m2000-q-length-area', label: 'Mate 2000+: lungimea cercului, aria discului, arce și sectoare', topic: 'Geometrie', joins: 'vii-circle-length-area',
    forms: {
      1: [lengthAreaList, radiusFromLength, arcSectorList, sectorAngle, arcMeasure, polygonArc],
      2: [portionsOfDisc, discFromSector, sectorFromLength, angleFromLengthSector, arcWithMinutes, angleFromSectorArea],
      3: [],
    },
  },
  {
    id: 'vii-m2000-q-arcs', label: 'Mate 2000+: arce și unghiuri înscrise (teste)', topic: 'Geometrie', joins: 'vii-inscribed-angle',
    forms: {
      1: [],
      2: [arcsTriangles, centralFromTriangle, centralToTriangle, arcsQuadAngles, quickArcs, twoDiameters],
      3: [quadByArcs, bisectorArcs, quadRatios, midpointArcsPerp, arcRatiosTriangle, heightArcs, inverseProportionArcs, arcsQuadFull, altitudeArcs],
    },
  },
]
