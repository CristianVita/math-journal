// Grade VII geometry after the workbook "Mate 2000+ Consolidare" (photographed by the user, 18 December 2026,
// `clasa7\Mate2000+ Consolidare partea I\Geometrie`, pp. 123-133): lesson 10 "Aria triunghiului si a patrulaterului"
// (ex. 1-57, pp. 124-128, with the self-evaluation test pp. 129-130), lesson 11 "Probleme de matematica aplicata in
// viata cotidiana" (p. 131, ex. 1-5) and the tests 1-4 of the chapter (pp. 132-133).
// The forms join existing kinds (`joins`): `vii-quad-areas` (areas, applied problems), `vii-parallelogram`,
// `vii-rhombus`, `vii-trapezoid` (by content). Levels by the stars of the book: Intelegere * (ex. 1-10) = 1;
// Aplicare ** (ex. 11-38) = 2 and Aprofundare/Supermate (ex. 39-57) = 3, the tests without stars = 3, the applied
// problems 2. The ** exercises that need the theorem of Pythagoras to get the height (ex. 17, 19, 20, 25, 28, 37, 38,
// 40...) are at level 3, as in grade7puisor24.ts (always whole lengths).
// Left out: ex. 5 (a parallelogram's A_AOB, already in grade7puisor24 `equalAreas`), ex. 14, 16, 21, 53, 54 a), 57,
// self-evaluation III.4 and test 2 ex. 3 b) (proofs), ex. 48 (like grade7puisor24 `trapezoidWords`), ex. 46 (like
// ex. 17), the multiple choice of the self-evaluation (rebuilt as forms of their own: II.2 -> angle15, II.3/II.4 ->
// rectTestRatio, squareFromRectangle). Mistakes in the book: none found in the exercises used (compared with the answers
// pp. 190-193, 19 December 2026; only a doubtful unit in the answer of test 1 ex. 1, "1,134 cm2" for 1,134 m2); ex. 6, 12 and 18 are the same pattern as the 30-degree forms (the test 4 ex. 2 too).
// Figures: drawn from the numbers of the statement; none where the figure would give the answer (the right trapezoid,
// the isosceles right triangle, the bare rectangles, the ortho-diagonal trapezoid) or is just a rectangle.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { frac, gcd, int, pick, surd, type Rng } from './tex'
import { L, close, lines } from './grade7puisor5'
import { foot, meet, mid, plane, type Fig, type Pt } from '../models/figure'

type Pts = Record<string, Pt>
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
/** 12, 7{,}5 */
const fmt = (x: number) => `${Math.round(x * 1e6) / 1e6}`.replace('.', '{,}')
/** p/q as a decimal when it has at most two decimals, else as a fraction (p, q whole) */
const num = (p: number, q = 1) => (Math.abs((p * 100) / q - Math.round((p * 100) / q)) < 1e-9 ? fmt(p / q) : frac(p, q))
/** a length in the text: 7{,}5 cm */
const cmt = (x: number) => `$${fmt(x)}$ cm`
const cm2 = '\\text{ cm}^2'
const ar = (s: string) => `\\mathcal{A}_{${s}}`
const at = (s: string) => `\\mathcal{A}_{\\triangle ${s}}`
const ang = (s: string) => `\\angle ${s}`
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
const area = (...q: Pt[]) => Math.abs(q.reduce((s, p, i) => {
  const r = q[(i + 1) % q.length]
  return s + p[0] * r[1] - r[0] * p[1]
}, 0)) / 2
/** distance from p to the line ab */
const lineDist = (p: Pt, a: Pt, b: Pt) => Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / dist(a, b)
const dot = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[0] - o[0]) + (a[1] - o[1]) * (b[1] - o[1])
/** a plane figure at most about 130 px high and 170 px wide */
function draw(p: Pts, more: Omit<Fig, 'w' | 'h' | 'p'> = {}): Fig {
  const xs = Object.values(p).map((q) => q[0]), ys = Object.values(p).map((q) => q[1])
  const aspect = (Math.max(...ys) - Math.min(...ys) || 1) / (Math.max(...xs) - Math.min(...xs) || 1)
  return plane(p, Math.round(clamp(20 + 125 / aspect, 48, 170)), more)
}

/** right triangles with whole sides, legs up to 60, both ways round */
const TRIPLES: [number, number, number][] = []
for (let x = 3; x <= 60; x++) {
  for (let y = 3; y <= 60; y++) {
    const z = Math.round(Math.hypot(x, y))
    if (z * z === x * x + y * y) TRIPLES.push([x, y, z])
  }
}
const triple = (rng: Rng, ok: (t: [number, number, number]) => boolean) => pick(rng, TRIPLES.filter(ok))
/** two right triangles with the same leg h: [h, x1, z1, x2, z2] */
const sameHeight = (rng: Rng, lo: number, hi: number, maxSum: number): [number, number, number, number, number] => {
  for (;;) {
    const h = int(rng, lo, hi)
    const ts = TRIPLES.filter((t) => t[0] === h && t[1] < t[0] * 3 && t[1] <= maxSum)
    if (!ts.length) continue
    const [, x1, z1] = pick(rng, ts), [, x2, z2] = pick(rng, ts)
    if (x1 + x2 <= maxSum) return [h, x1, z1, x2, z2]
  }
}
/** the right trapezoid with A = D = 90 degrees: AB = B, DC = c, AD = h */
const rtFig = (B: number, c: number, h: number, more: Omit<Fig, 'w' | 'h' | 'p'> = {}) => {
  const p: Pts = { A: [0, 0], B: [B, 0], C: [c, h], D: [0, h] }
  return { p, fig: draw(p, { s: 'A-B-C-D-A', ra: ['DAB', 'ADC'], ...more }) }
}

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 124, ex. 1, 2 a)-c) (units): the areas of three figures, the data in different units */
export function unitAreas(rng: Rng): Made {
  type It = { t: string; s: string; ok: boolean }
  const all: Record<string, () => It> = {
    tri() {
      const a = int(rng, 20, 90), hd = int(rng, 8, 60) / 10, h = hd * 10
      return { t: `aria unui triunghi cu lungimea bazei de ${cmt(a)} și lungimea înălțimii corespunzătoare de $${fmt(hd)}$ dm`, s: `$${fmt(hd)}$ dm $= ${h}$ cm; $${ar('')} = \\frac{b \\cdot h}{2} = \\frac{${a} \\cdot ${h}}{2} = ${fmt((a * h) / 2)}${cm2}$`, ok: close(area([0, 0], [a, 0], [a / 3, h]), (a * h) / 2) }
    },
    par() {
      const s = int(rng, 8, 30), h = int(rng, 3, 12)
      return { t: `aria unui paralelogram cu lungimea unei laturi de $${s * 10}$ mm și lungimea înălțimii corespunzătoare de ${cmt(h)}`, s: `$${s * 10}$ mm $= ${s}$ cm; $${ar('')} = a \\cdot h = ${s} \\cdot ${h} = ${s * h}${cm2}$`, ok: close(area([0, 0], [s, 0], [s + 2, h], [2, h]), s * h) }
    },
    rect() {
      const l = int(rng, 8, 40), wd = int(rng, 6, 40) / 10, w = wd * 10
      return { t: `aria unui dreptunghi cu lungimile laturilor de ${cmt(l)} și $${fmt(wd)}$ dm`, s: `$${fmt(wd)}$ dm $= ${w}$ cm; $${ar('')} = L \\cdot l = ${l} \\cdot ${w} = ${fmt(l * w)}${cm2}$`, ok: close(area([0, 0], [l, 0], [l, w], [0, w]), l * w) }
    },
    sq() {
      const sc = int(rng, 2, 9) + (rng() < 0.5 ? 0.5 : 0)
      return { t: `aria unui pătrat cu latura de $${fmt(sc / 100)}$ m`, s: `$${fmt(sc / 100)}$ m $= ${fmt(sc)}$ cm; $${ar('')} = l^2 = ${fmt(sc)}^2 = ${fmt(sc * sc)}${cm2}$`, ok: close(area([0, 0], [sc, 0], [sc, sc], [0, sc]), sc * sc) }
    },
    rh() {
      const a = int(rng, 6, 40), b = int(rng, 6, 40)
      return { t: `aria unui romb cu lungimile diagonalelor de ${cmt(a)} și ${cmt(b)}`, s: `$${ar('')} = \\frac{d_1 \\cdot d_2}{2} = \\frac{${a} \\cdot ${b}}{2} = ${fmt((a * b) / 2)}${cm2}$`, ok: close(area([-a / 2, 0], [0, -b / 2], [a / 2, 0], [0, b / 2]), (a * b) / 2) }
    },
  }
  const keys = ['tri', 'par', 'rect', 'sq', 'rh'].sort(() => rng() - 0.5).slice(0, 3)
  const its = keys.map((k) => all[k]())
  return {
    text: `Calculați: ${its.map((x, i) => `${L[i]}) ${x.t}`).join('; ')}.`,
    solution: lines(...its.map((x, i) => `${L[i]}) ${x.s}.`)),
    verify: () => its.every((x) => x.ok),
    noFig: true,
  }
}

/** p. 124, ex. 2 c): the right trapezoid from its bases and its two non-parallel sides */
export function rightTrapezoidArea(rng: Rng): Made {
  const [x, y, l] = triple(rng, ([a, b]) => a <= 36 && b <= 36)
  const [h, d] = rng() < 0.5 ? [x, y] : [y, x]
  const b = int(rng, 4, 24), B = b + d
  return {
    text: `Calculați aria unui trapez dreptunghic cu lungimile bazelor de ${cmt(b)} și ${cmt(B)}, iar lungimile laturilor neparalele de ${cmt(h)}, respectiv ${cmt(l)}.`,
    solution: lines(
      `Într-un trapez dreptunghic, latura neparalelă perpendiculară pe baze este înălțimea; cealaltă este oblică (ipotenuza unui triunghi dreptunghic cu înălțimea), deci mai lungă: $h = ${h}$ cm.`,
      `$${ar('')} = \\frac{(B + b) \\cdot h}{2} = \\frac{(${B} + ${b}) \\cdot ${h}}{2} = ${fmt(((B + b) * h) / 2)}${cm2}$.`,
    ),
    verify: () => {
      const p: Pt[] = [[0, 0], [B, 0], [b, h], [0, h]]
      return close(dist(p[1], p[2]), l) && close(area(...p), ((B + b) * h) / 2) && l > h
    },
    noFig: true,
  }
}

/** p. 124, ex. 2 d): the quadrilateral with perpendicular diagonals */
export function perpDiagonals(rng: Rng): Made {
  const d1 = int(rng, 8, 40), d2 = int(rng, 8, 40), o = Math.round(d1 * (0.3 + 0.4 * rng())), r = Math.round(d2 * (0.3 + 0.4 * rng()))
  const p: Pts = { A: [0, 0], B: [o, -r], C: [d1, 0], D: [o, d2 - r], O: [o, 0] }
  return {
    text: `Calculați aria patrulaterului $ABCD$ cu $AC = ${d1}$ cm, $BD = ${d2}$ cm și $AC \\perp BD$, $\\{O\\} = AC \\cap BD$.`,
    solution: lines(
      `Diagonala $AC$ împarte patrulaterul în triunghiurile $ABC$ și $ADC$, cu baza comună $AC$ și înălțimile $BO$ și $DO$ (căci $BD \\perp AC$).`,
      `$${ar('ABCD')} = \\frac{AC \\cdot BO}{2} + \\frac{AC \\cdot DO}{2} = \\frac{AC \\cdot (BO + DO)}{2} = \\frac{AC \\cdot BD}{2} = \\frac{${d1} \\cdot ${d2}}{2} = ${fmt((d1 * d2) / 2)}${cm2}$.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), (d1 * d2) / 2) && close(dist(p.B, p.D), d2) && close(dot(p.O, p.A, p.B), 0),
    fig: draw(p, { s: 'A-B-C-D-A A-C B-D', ra: ['AOB'] }),
  }
}

/** p. 124, ex. 3: the triangle with two of its heights */
export function twoHeightsBook(rng: Rng): Made {
  let a = 24, b = 18, ha = 9, hb = 12
  for (let t = 0; t < 4000; t++) {
    const ha1 = int(rng, 4, 20), b1 = int(rng, ha1 + 1, 40), hb1 = int(rng, 4, 30)
    if ((b1 * hb1) % ha1 !== 0) continue
    const a1 = (b1 * hb1) / ha1
    if (a1 > 60 || hb1 >= a1) continue
    const A: Pt = [a1 - Math.sqrt(b1 * b1 - ha1 * ha1), ha1]
    if (!(A[0] > 0.1 * a1 && dot(A, [0, 0], [a1, 0]) > 0)) continue
    if (dot(A, [0, 0], [a1, 0]) <= 0) continue
    ;[a, b, ha, hb] = [a1, b1, ha1, hb1]
    break
  }
  const S = (b * hb) / 2
  const B: Pt = [0, 0], C: Pt = [a, 0], A: Pt = [a - Math.sqrt(b * b - ha * ha), ha]
  const p: Pts = { A, B, C, M: [A[0], 0], N: foot(B, A, C) }
  const v = pick(rng, ['a', 'b', 'c'] as const)
  const intro = `În triunghiul oarecare $ABC$ se duc $AM \\perp BC$, $M \\in BC$ și $BN \\perp AC$, $N \\in AC$.`
  const fig = draw(p, { s: 'A-B-C-A', d: 'A-M B-N', ra: ['AMC', 'BNC'] })
  const ok = () => close(area(A, B, C), S) && close(dist(p.A, p.M), ha) && close(lineDist(B, A, C), hb) && close(dist(B, C), a)
  if (v === 'a') {
    return {
      text: `${intro} Dacă $AC = ${b}$ cm, $BN = ${hb}$ cm și $AM = ${ha}$ cm, calculați $BC$ și $${ar('ABC')}$.`,
      solution: lines(`$${at('ABC')} = \\frac{AC \\cdot BN}{2} = \\frac{${b} \\cdot ${hb}}{2} = ${fmt(S)}${cm2}$.`, `Aceeași arie cu latura $BC$ și înălțimea $AM$: $${at('ABC')} = \\frac{BC \\cdot AM}{2}$, deci $BC = \\frac{2 \\cdot ${fmt(S)}}{${ha}} = ${a}$ cm.`),
      verify: ok, fig,
    }
  }
  if (v === 'b') {
    return {
      text: `${intro} Dacă $AC = ${b}$ cm, $BN = ${hb}$ cm și $BC = ${a}$ cm, calculați $AM$ și $${ar('ABC')}$.`,
      solution: lines(`$${at('ABC')} = \\frac{AC \\cdot BN}{2} = \\frac{${b} \\cdot ${hb}}{2} = ${fmt(S)}${cm2}$.`, `$${at('ABC')} = \\frac{BC \\cdot AM}{2}$, deci $AM = \\frac{2 \\cdot ${fmt(S)}}{${a}} = ${ha}$ cm.`),
      verify: ok, fig,
    }
  }
  return {
    text: `${intro} Dacă $AM = ${ha}$ cm, $AC = ${b}$ cm și $${ar('ABC')} = ${fmt(S)}${cm2}$, calculați $BC$ și $BN$.`,
    solution: lines(`$${at('ABC')} = \\frac{BC \\cdot AM}{2}$, deci $BC = \\frac{2 \\cdot ${fmt(S)}}{${ha}} = ${a}$ cm.`, `$${at('ABC')} = \\frac{AC \\cdot BN}{2}$, deci $BN = \\frac{2 \\cdot ${fmt(S)}}{${b}} = ${hb}$ cm.`),
    verify: ok, fig,
  }
}

/** p. 124, ex. 4: the right triangle with the height on the hypotenuse, without Pythagoras */
export function rightAltitude(rng: Rng): Made {
  const [x, y, z] = triple(rng, ([a, b, c]) => a < b && (a * b * 100) % c === 0 && c <= 60)
  const S = (x * y) / 2, ad = (x * y) / z
  const p: Pts = { A: [0, 0], B: [x, 0], C: [0, y] }
  p.D = foot(p.A, p.B, p.C)
  const v = pick(rng, ['a', 'b', 'c', 'd'] as const)
  const intro = `În triunghiul dreptunghic $ABC$, $\\angle A = 90^\\circ$, se duce $AD \\perp BC$, $D \\in BC$.`
  const area2 = `$${at('ABC')} = \\frac{BC \\cdot AD}{2}$`
  const ok = () => close(area(p.A, p.B, p.C), S) && close(dist(p.A, p.D), ad) && close(dist(p.B, p.C), z)
  const fig = draw(p, { s: 'A-B-C-A A-D', ra: ['BAC', 'ADB'] })
  if (v === 'a') {
    return {
      text: `${intro} Dacă $AB = ${x}$ cm, $AC = ${y}$ cm și $AD = ${fmt(ad)}$ cm, calculați $${ar('ABC')}$ și $BC$.`,
      solution: lines(`$${at('ABC')} = \\frac{AB \\cdot AC}{2} = \\frac{${x} \\cdot ${y}}{2} = ${fmt(S)}${cm2}$.`, `${area2}, deci $BC = \\frac{2 \\cdot ${fmt(S)}}{${fmt(ad)}} = ${z}$ cm.`),
      verify: ok, fig,
    }
  }
  if (v === 'b') {
    return {
      text: `${intro} Dacă $AC = ${y}$ cm, $BC = ${z}$ cm și $AD = ${fmt(ad)}$ cm, calculați $${ar('ABC')}$ și $AB$.`,
      solution: lines(`${area2} $= \\frac{${z} \\cdot ${fmt(ad)}}{2} = ${fmt(S)}${cm2}$.`, `$${at('ABC')} = \\frac{AB \\cdot AC}{2}$, deci $AB = \\frac{2 \\cdot ${fmt(S)}}{${y}} = ${x}$ cm.`),
      verify: ok, fig,
    }
  }
  if (v === 'c') {
    return {
      text: `${intro} Dacă $AD = ${fmt(ad)}$ cm, $AB = ${x}$ cm și $${ar('ABC')} = ${fmt(S)}${cm2}$, calculați $AC$ și $BC$.`,
      solution: lines(`$${at('ABC')} = \\frac{AB \\cdot AC}{2}$, deci $AC = \\frac{2 \\cdot ${fmt(S)}}{${x}} = ${y}$ cm.`, `${area2}, deci $BC = \\frac{2 \\cdot ${fmt(S)}}{${fmt(ad)}} = ${z}$ cm.`),
      verify: ok, fig,
    }
  }
  return {
    text: `${intro} Dacă $AC = ${y}$ cm, $BC = ${z}$ cm și $${ar('ABC')} = ${fmt(S)}${cm2}$, calculați $AB$ și $AD$.`,
    solution: lines(`$${at('ABC')} = \\frac{AB \\cdot AC}{2}$, deci $AB = \\frac{2 \\cdot ${fmt(S)}}{${y}} = ${x}$ cm.`, `${area2}, deci $AD = \\frac{2 \\cdot ${fmt(S)}}{${z}} = ${fmt(ad)}$ cm.`),
    verify: ok, fig,
  }
}

/** p. 124, ex. 6 and p. 129, I.2: the isosceles right triangle from its hypotenuse */
export function isoscelesRight(rng: Rng): Made {
  const c = int(rng, 4, 60)
  return {
    text: `Calculați aria unui triunghi dreptunghic isoscel cu lungimea ipotenuzei de ${cmt(c)}.`,
    solution: lines(
      `Mediana corespunzătoare ipotenuzei este jumătate din ipotenuză: $${c} : 2 = ${fmt(c / 2)}$ cm. În triunghiul dreptunghic isoscel ea este și înălțime.`,
      `$${ar('')} = \\frac{c \\cdot h}{2} = \\frac{${c} \\cdot ${fmt(c / 2)}}{2} = ${fmt((c * c) / 4)}${cm2}$.`,
    ),
    verify: () => close(((c / Math.SQRT2) ** 2) / 2, (c * c) / 4),
    noFig: true,
  }
}

/** p. 124, ex. 7: the rectangle with decimal sides */
export function rectangleDecimal(rng: Rng): Made {
  const d1 = () => int(rng, 21, 250) / 10
  const a1 = d1(), b1 = int(rng, 5, 30), a2 = d1(), b2 = int(rng, 4, 20), a3 = d1(), b3 = int(rng, 4, 20)
  const S1 = Math.round(a1 * b1 * 100) / 100, S2 = Math.round(a2 * b2 * 100) / 100, S3 = Math.round(a3 * b3 * 100) / 100
  return {
    text: `Fie $ABCD$ un dreptunghi. a) Dacă $AB = ${fmt(a1)}$ cm și $BC = ${b1}$ cm, calculați $${ar('ABCD')}$; b) Dacă $${ar('ABCD')} = ${fmt(S2)}${cm2}$ și $AB = ${fmt(a2)}$ cm, calculați $BC$; c) Dacă $BC = ${b3}$ cm și $${ar('ABCD')} = ${fmt(S3)}${cm2}$, calculați $AB$.`,
    solution: lines(
      `a) $${ar('ABCD')} = AB \\cdot BC = ${fmt(a1)} \\cdot ${b1} = ${fmt(S1)}${cm2}$.`,
      `b) $BC = ${ar('ABCD')} : AB = ${fmt(S2)} : ${fmt(a2)} = ${b2}$ cm.`,
      `c) $AB = ${ar('ABCD')} : BC = ${fmt(S3)} : ${b3} = ${fmt(a3)}$ cm.`,
    ),
    verify: () => close(S1, a1 * b1) && close(S2 / a2, b2) && close(S3 / b3, a3),
    noFig: true,
  }
}

/** p. 124, ex. 8: a median halves the area; the distance from a vertex to a side from the area */
export function medianDistance(rng: Rng): Made {
  const c = int(rng, 6, 30), d = int(rng, 4, 24), S = (c * d) / 2
  const p: Pts = { A: [0, 0], B: [c, 0], C: [c * (0.1 + 0.8 * rng()), d] }
  p.M = mid(p.B, p.C)
  return {
    text: `În triunghiul $ABC$, $AM$ este mediană, $M \\in BC$. Știind că $${ar('ABC')} = ${fmt(S)}${cm2}$ și $AB = ${c}$ cm, calculați: a) distanța de la punctul $C$ la dreapta $AB$; b) aria triunghiului $ACM$.`,
    solution: lines(
      `a) Distanța de la $C$ la $AB$ este înălțimea din $C$: $${at('ABC')} = \\frac{AB \\cdot h}{2}$, deci $h = \\frac{2 \\cdot ${fmt(S)}}{${c}} = ${d}$ cm.`,
      `b) Mediana împarte triunghiul în două triunghiuri echivalente: $${at('ACM')} = ${at('ABC')} : 2 = ${fmt(S)} : 2 = ${fmt(S / 2)}${cm2}$.`,
    ),
    verify: () => close(lineDist(p.C, p.A, p.B), d) && close(area(p.A, p.C, p.M), S / 2) && close(area(p.A, p.B, p.C), S),
    fig: draw(p, { s: 'A-B-C-A A-M' }),
  }
}

interface Ratio { p: number; q: number; txt: string }
const RATIOS: Ratio[] = [
  { p: 1, q: 4, txt: 'un sfert' }, { p: 1, q: 3, txt: 'o treime' }, { p: 1, q: 5, txt: 'o cincime' }, { p: 1, q: 6, txt: 'o șesime' },
  ...[10, 20, 25, 40, 50, 60, 75, 80].map((c) => ({ p: c / gcd(c, 100), q: 100 / gcd(c, 100), txt: `$${c}\\%$` })),
  ...[[5, 7], [3, 8], [4, 9], [5, 12], [2, 7], [3, 11]].map(([p, q]) => ({ p, q, txt: `$\\frac{${p}}{${q}}$` })),
]
/** L + w = sp, w = p/q of L: the steps, L and w */
const ratioSteps = (sp: number, r: Ratio) => {
  const k = sp / (r.p + r.q), Lg = r.q * k, w = r.p * k
  return { Lg, w, s: `$L + l = ${sp}$ și $l = \\frac{${r.p}}{${r.q}} \\cdot L$, deci $L + \\frac{${r.p}}{${r.q}} \\cdot L = ${sp} \\Rightarrow \\frac{${r.p + r.q}}{${r.q}} \\cdot L = ${sp} \\Rightarrow L = ${fmt(Lg)}$ cm, iar $l = ${sp} - ${fmt(Lg)} = ${fmt(w)}$ cm.` }
}
/** p. 124, ex. 10: the area of a rectangle from the perimeter and the width as a part of the length */
export function rectPerimeterFrac(rng: Rng): Made {
  const two = [0, 1].map(() => {
    const r = pick(rng, RATIOS), k = int(rng, 2, 14) * (r.q % 2 === 0 || (r.p + r.q) % 2 === 0 ? 1 : 1), P = 2 * k * (r.p + r.q)
    return { r, k, P, ...ratioSteps(P / 2, r) }
  })
  return {
    text: `Calculați aria unui dreptunghi în fiecare dintre cazurile: ${two.map((t, i) => `${L[i]}) perimetrul dreptunghiului este de ${cmt(t.P)} și lățimea este ${t.r.txt} din lungime`).join('; ')}.`,
    solution: lines(...two.map((t, i) => `${L[i]}) $L + l = P : 2 = ${t.P / 2}$ cm. ${t.s} $${ar('')} = L \\cdot l = ${fmt(t.Lg)} \\cdot ${fmt(t.w)} = ${fmt(t.Lg * t.w)}${cm2}$.`)),
    verify: () => two.every((t) => close(2 * (t.Lg + t.w), t.P) && close(t.w / t.Lg, t.r.p / t.r.q)),
    noFig: true,
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 125, ex. 12, 18 and p. 133 test 4 ex. 2: a triangle with an angle of 30 degrees */
export function angle30Triangle(rng: Rng): Made {
  const [X, Y, Zn] = pick(rng, [['A', 'B', 'C'], ['B', 'C', 'A'], ['C', 'A', 'B']] as const)
  const u = int(rng, 4, 30), w = int(rng, 4, 30), S = (u * w) / 4
  const p: Pts = { [Y]: [0, 0], [X]: [u, 0], [Zn]: [w * Math.cos(Math.PI / 6), w * Math.sin(Math.PI / 6)] }
  return {
    text: `În triunghiul $ABC$, $${ang(Y)} = 30^\\circ$, $${Y}${X} = ${u}$ cm și $${Y}${Zn} = ${w}$ cm. Calculați: a) aria triunghiului $ABC$; b) distanța de la $${Zn}$ la latura $${X}${Y}$.`,
    solution: lines(
      `Fie $H$ piciorul perpendicularei din $${Zn}$ pe $${X}${Y}$. În triunghiul dreptunghic $${Y}H${Zn}$ cateta $${Zn}H$ se opune unghiului de $30^\\circ$, deci este jumătate din ipotenuză: $${Zn}H = ${Y}${Zn} : 2 = ${w} : 2 = ${fmt(w / 2)}$ cm.`,
      `b) Distanța de la $${Zn}$ la $${X}${Y}$ este $${fmt(w / 2)}$ cm.`,
      `a) $${at('ABC')} = \\frac{${Y}${X} \\cdot ${Zn}H}{2} = \\frac{${u} \\cdot ${fmt(w / 2)}}{2} = ${fmt(S)}${cm2}$.`,
    ),
    verify: () => close(area(p.A, p.B, p.C), S) && close(lineDist(p[Zn], p[X], p[Y]), w / 2),
    fig: draw(p, { s: 'A-B-C-A', ang: [`${X}${Y}${Zn}`] }),
  }
}

/** p. 125, ex. 13: AM a median, MN the height of the triangle AMC */
export function medianAltitude(rng: Rng): Made {
  const b = int(rng, 8, 40), mnd = int(rng, 8, 60) / 2, S = (b * mnd) / 2
  const p: Pts = { A: [0, 0], C: [b, 0], B: [b * (0.1 + 0.4 * rng()), 0.9 * b * 0.6 + 2] }
  p.M = mid(p.B, p.C)
  p.N = foot(p.M, p.A, p.C)
  const sc = mnd / lineDist(p.M, p.A, p.C)
  for (const k of Object.keys(p)) p[k] = [p[k][0] * sc, p[k][1] * sc]
  return {
    text: `În triunghiul $ABC$, $AM$ este mediană, $M \\in BC$, iar $MN$ este înălțime în $\\triangle AMC$, $N \\in AC$. Știind că $AC = ${b}$ cm și $MN = ${fmt(mnd / 10)}$ dm, calculați aria $\\triangle ABC$.`,
    solution: lines(
      `$MN = ${fmt(mnd / 10)}$ dm $= ${fmt(mnd)}$ cm.`,
      `$${at('AMC')} = \\frac{AC \\cdot MN}{2} = \\frac{${b} \\cdot ${fmt(mnd)}}{2} = ${fmt(S)}${cm2}$.`,
      `Mediana $AM$ împarte triunghiul $ABC$ în două triunghiuri echivalente, deci $${at('ABC')} = 2 \\cdot ${at('AMC')} = 2 \\cdot ${fmt(S)} = ${fmt(2 * S)}${cm2}$.`,
    ),
    verify: () => close(area(p.A, p.B, p.C), 2 * area(p.A, p.M, p.C)) && close(dist(p.M, p.N), mnd) && close(dot(p.N, p.M, p.A), 0),
    fig: draw(p, { s: 'A-B-C-A A-M', d: 'M-N', ra: ['MNC'] }),
  }
}

/** p. 125, ex. 22: M the midpoint of BC, P the midpoint of AM, BP meets AC in N */
export function midOfMedian(rng: Rng): Made {
  const j = int(rng, 4, 60), S = 3 * j
  const p: Pts = { B: [0, 0], C: [10, 0], A: [2 + 5 * rng(), 6 + 2 * rng()] }
  p.M = mid(p.B, p.C)
  p.P = mid(p.A, p.M)
  p.N = meet(p.B, p.P, p.A, p.C)
  return {
    text: `Aria unui triunghi $ABC$ este de $${S}${cm2}$. Punctul $M$ este mijlocul laturii $BC$, iar $P$ este mijlocul segmentului $AM$. Știind că $BP \\cap AC = \\{N\\}$, calculați aria triunghiului $ABN$.`,
    solution: lines(
      `Ducem $MK \\parallel BN$, $K \\in AC$. În triunghiul $BNC$, $M$ este mijlocul lui $BC$ și $MK \\parallel BN$, deci $K$ este mijlocul lui $NC$ și $NK = KC$.`,
      `În triunghiul $AMK$, $P$ este mijlocul lui $AM$ și $PN \\parallel MK$, deci $N$ este mijlocul lui $AK$ și $AN = NK$.`,
      `Așadar $AN = NK = KC$, adică $AN = \\frac{1}{3} \\cdot AC$. Triunghiurile $ABN$ și $ABC$ au aceeași înălțime din $B$, deci $${at('ABN')} = \\frac{1}{3} \\cdot ${at('ABC')} = ${S} : 3 = ${j}${cm2}$.`,
    ),
    verify: () => close(area(p.A, p.B, p.N), area(p.A, p.B, p.C) / 3) && close(S / 3, j),
    fig: draw(p, { s: 'A-B-C-A A-M B-N', dot: 'P N' }),
  }
}

/** p. 125, ex. 15: a triangle from its sides and a height: the area, a distance, the inscribed radius */
export function triangleSides(rng: Rng): Made {
  const [h, x1, z1, x2, z2] = sameHeight(rng, 5, 30, 40)
  const a = x1 + x2, per = a + z1 + z2, S2 = a * h
  const p: Pts = { B: [0, 0], C: [a, 0], A: [x1, h], D: [x1, 0] }
  return {
    text: `În triunghiul $ABC$, $AB = ${z1}$ cm, $BC = ${a}$ cm și $AC = ${z2}$ cm, iar $AD \\perp BC$, $D \\in BC$, cu $AD = ${h}$ cm. a) Aflați aria triunghiului $ABC$. b) Aflați distanța de la punctul $B$ la latura $AC$. c) Știind că $I$ este centrul cercului înscris în triunghiul $ABC$, aflați raza cercului înscris.`,
    solution: lines(
      `a) $${at('ABC')} = \\frac{BC \\cdot AD}{2} = \\frac{${a} \\cdot ${h}}{2} = ${fmt(S2 / 2)}${cm2}$.`,
      `b) Fie $BE \\perp AC$. $${at('ABC')} = \\frac{AC \\cdot BE}{2}$, deci $BE = \\frac{2 \\cdot ${fmt(S2 / 2)}}{${z2}} = ${num(S2, z2)}$ cm.`,
      `c) Raza cercului înscris este înălțimea triunghiurilor $IAB$, $IBC$, $ICA$ din $I$: $${at('ABC')} = \\frac{r \\cdot (AB + BC + CA)}{2} = r \\cdot p$, cu semiperimetrul $p = \\frac{${z1} + ${a} + ${z2}}{2} = ${fmt(per / 2)}$ cm. Deci $r = \\frac{${fmt(S2 / 2)}}{${fmt(per / 2)}} = ${num(S2, per)}$ cm.`,
    ),
    verify: () => {
      const I: Pt = [(a * p.A[0] + z2 * p.B[0] + z1 * p.C[0]) / per, (a * p.A[1]) / per]
      return close(dist(p.A, p.B), z1) && close(dist(p.A, p.C), z2) && close(lineDist(p.B, p.A, p.C), S2 / z2) && close(I[1], S2 / per) && close(lineDist(I, p.A, p.B), I[1])
    },
    fig: draw(p, { s: 'A-B-C-A A-D', ra: ['ADB'] }),
  }
}

/** p. 125, ex. 23: the isosceles triangle with the height on the base: the area, two distances */
export function isoscelesDistances(rng: Rng): Made {
  const [x, h, z] = triple(rng, ([a, b]) => a <= 30 && b <= 30 && b > a / 2)
  const p: Pts = { N: [0, 0], P: [2 * x, 0], M: [x, h], Q: [x, 0], G: [x, h / 3] }
  const S = x * h
  return {
    text: `Într-un triunghi isoscel $MNP$, $MN = MP = ${z}$ cm, iar latura $NP = ${2 * x}$ cm. Dacă $MQ \\perp NP$, $Q \\in NP$ și $MQ = ${h}$ cm, calculați: a) aria triunghiului $MNP$; b) distanța de la $P$ la latura $MN$; c) distanța de la $G$ la latura $MN$, unde $G$ este centrul de greutate al triunghiului $MNP$.`,
    solution: lines(
      `a) $${at('MNP')} = \\frac{NP \\cdot MQ}{2} = \\frac{${2 * x} \\cdot ${h}}{2} = ${S}${cm2}$.`,
      `b) $${at('MNP')} = \\frac{MN \\cdot d(P, MN)}{2}$, deci $d(P, MN) = \\frac{2 \\cdot ${S}}{${z}} = ${num(2 * S, z)}$ cm.`,
      `c) $G$ este centrul de greutate: cele trei medii împart triunghiul în trei triunghiuri echivalente, deci $${at('GMN')} = ${at('MNP')} : 3 = ${num(S, 3)}${cm2}$. Atunci $d(G, MN) = \\frac{2 \\cdot ${at('GMN')}}{MN} = \\frac{2 \\cdot ${num(S, 3)}}{${z}} = ${num(2 * S, 3 * z)}$ cm.`,
    ),
    verify: () => close(dist(p.M, p.N), z) && close(lineDist(p.P, p.M, p.N), (2 * S) / z) && close(lineDist(p.G, p.M, p.N), (2 * S) / (3 * z)),
    fig: draw(p, { s: 'N-P-M-N M-Q', ra: ['MQP'], dot: 'G' }),
  }
}

/** p. 125, ex. 24 and p. 129, II.2: the right triangle with an angle of 15 degrees */
export function angle15(rng: Rng): Made {
  const v = pick(rng, ['BC', 'AM'] as const)
  const k = int(rng, 2, 30), h = v === 'BC' ? 4 * k : 4 * k
  const hyp = h, ad = hyp / 4, S = (hyp * ad) / 2
  const p: Pts = { B: [0, 0], C: [hyp, 0] }
  const ac = hyp * Math.cos(Math.PI / 12)
  p.A = [hyp - ac * Math.cos(Math.PI / 12), ac * Math.sin(Math.PI / 12)]
  p.D = [p.A[0], 0]
  const given = v === 'BC' ? `$BC = ${hyp}$ cm` : `mediana $AM$, $M \\in BC$, are lungimea de ${hyp / 2} cm`
  return {
    text: `În triunghiul dreptunghic $ABC$, $\\angle A = 90^\\circ$ și $\\angle C = 15^\\circ$, iar ${given}. a) Arătați că înălțimea $AD$, $D \\in BC$, este egală cu un sfert din $BC$ și calculați lungimea ei; b) calculați aria triunghiului $ABC$.`,
    solution: lines(
      v === 'AM' ? `Mediana corespunzătoare ipotenuzei este jumătate din ea: $BC = 2 \\cdot AM = ${hyp}$ cm.` : '',
      `Fie $M$ mijlocul lui $BC$: $AM = MC = BC : 2 = ${hyp / 2}$ cm, deci triunghiul $AMC$ este isoscel și $\\angle MAC = \\angle C = 15^\\circ$. Unghi exterior: $\\angle AMD = 15^\\circ + 15^\\circ = 30^\\circ$.`,
      `În triunghiul dreptunghic $ADM$ cateta $AD$ se opune unghiului de $30^\\circ$: $AD = AM : 2 = ${hyp / 2} : 2 = ${fmt(ad)}$ cm, adică $AD = BC : 4$.`,
      `b) $${at('ABC')} = \\frac{BC \\cdot AD}{2} = \\frac{${hyp} \\cdot ${fmt(ad)}}{2} = ${fmt(S)}${cm2}$.`,
    ),
    verify: () => close(dot(p.A, p.B, p.C), 0) && close(dist(p.A, p.D), ad) && close(area(p.A, p.B, p.C), S) && close(dist(p.B, p.C), hyp),
    fig: draw(p, { s: 'A-B-C-A A-D', ra: ['BAC', 'ADC'], ang: ['ACB'] }),
  }
}

/** p. 126, ex. 26, 42 and p. 132 test 1 ex. 3: A_AOB and a diagonal of a parallelogram */
export function parallelogramDiag(rng: Rng): Made {
  let d = 12, hgt = 12
  do { d = int(rng, 6, 40); hgt = int(rng, 4, 30) } while ((d * hgt) % 4 !== 0)
  const s = (d * hgt) / 4
  const v = pick(rng, ['AC', 'BD'] as const)
  const p: Pts = { A: [0, 0], B: [10, 0], C: [13, 5], D: [3, 5] }
  p.O = mid(p.A, p.C)
  const [far, ln] = v === 'AC' ? ['B', 'AC'] : ['A', 'BD']
  return {
    text: `În paralelogramul $ABCD$, $AC \\cap BD = \\{O\\}$, diagonala $${ln} = ${d}$ cm, iar $${at('AOB')} = ${s}${cm2}$. Calculați: a) aria paralelogramului $ABCD$; b) distanța de la punctul $${far}$ la dreapta $${ln}$.`,
    solution: lines(
      `a) Diagonalele paralelogramului se înjumătățesc, deci cele patru triunghiuri $AOB$, $BOC$, $COD$, $DOA$ au arii egale: $${ar('ABCD')} = 4 \\cdot ${at('AOB')} = 4 \\cdot ${s} = ${4 * s}${cm2}$.`,
      `b) Diagonala $${ln}$ împarte paralelogramul în două triunghiuri echivalente: $${at(v === 'AC' ? 'ABC' : 'ABD')} = ${4 * s} : 2 = ${2 * s}${cm2}$. Cu baza $${ln}$ și înălțimea $h$ din $${far}$: $\\frac{${d} \\cdot h}{2} = ${2 * s}$, deci $h = \\frac{2 \\cdot ${2 * s}}{${d}} = ${hgt}$ cm.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), 4 * area(p.A, p.O, p.B)) && close((2 * 2 * s) / d, hgt) && close(2 * area(p.A, p.B, p.C), area(p.A, p.B, p.C, p.D)),
    fig: draw(p, { s: 'A-B-C-D-A A-C B-D', dot: 'O' }),
  }
}

/** p. 127, ex. 43 and p. 132 test 3 ex. 2: a parallelogram with a right angle between a diagonal and a side */
export function parallelogramRight(rng: Rng): Made {
  const [x, y, z] = triple(rng, ([a, b, c]) => c <= 40 && a <= 40 && b <= 40)
  const k = pick(rng, [1, 1, 1, 2])
  const v = pick(rng, ['A', 'C'] as const)
  const [s1, s2, s3] = [x * k, y * k, z * k]
  const S = s1 * s2
  if (v === 'A') {
    const p: Pts = { A: [0, 0], B: [s1, 0], C: [0, s2], D: [-s1, s2] }
    return {
      text: `În paralelogramul $ABCD$, $AC \\perp AB$, $AC = ${s2}$ cm și $AB = ${s1}$ cm. a) Calculați aria paralelogramului $ABCD$. b) Știind că $BC = ${s3}$ cm, calculați înălțimea paralelogramului dusă la latura $BC$.`,
      solution: lines(
        `a) Diagonala $AC$ împarte paralelogramul în două triunghiuri echivalente, iar $ABC$ este dreptunghic în $A$: $${ar('ABCD')} = 2 \\cdot ${at('ABC')} = 2 \\cdot \\frac{AB \\cdot AC}{2} = ${s1} \\cdot ${s2} = ${S}${cm2}$.`,
        `b) $${ar('ABCD')} = BC \\cdot h$, deci $h = ${S} : ${s3} = ${num(S, s3)}$ cm.`,
      ),
      verify: () => close(area(p.A, p.B, p.C, p.D), S) && close(dist(p.B, p.C), s3) && close(lineDist(p.A, p.B, p.C), S / s3) && close(dot(p.A, p.B, p.C), 0),
      fig: draw(p, { s: 'A-B-C-D-A A-C', ra: ['BAC'] }),
    }
  }
  const p: Pts = { C: [0, 0], B: [s1, 0], A: [0, s2], D: [-s1, s2] }
  return {
    text: `Paralelogramul $ABCD$ are $AC \\perp BC$, cu $AC = ${s2}$ cm și $BC = ${s1}$ cm. a) Calculați aria paralelogramului $ABCD$. b) Dacă $AB = ${s3}$ cm, calculați înălțimea paralelogramului dusă din punctul $C$.`,
    solution: lines(
      `a) Triunghiul $ABC$ este dreptunghic în $C$ și $${ar('ABCD')} = 2 \\cdot ${at('ABC')} = AC \\cdot BC = ${s2} \\cdot ${s1} = ${S}${cm2}$.`,
      `b) Înălțimea din $C$ este perpendiculară pe $AB$: $${ar('ABCD')} = AB \\cdot h$, deci $h = ${S} : ${s3} = ${num(S, s3)}$ cm.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), S) && close(dist(p.A, p.B), s3) && close(lineDist(p.C, p.A, p.B), S / s3) && close(dot(p.C, p.A, p.B), 0),
    fig: draw(p, { s: 'A-B-C-D-A A-C', ra: ['ACB'] }),
  }
}

/** p. 126, ex. 27: the right trapezoid with an angle of 45 degrees */
export function rightTrapezoid45(rng: Rng): Made {
  const h = int(rng, 4, 20), c = int(rng, 2, 20), B = c + h
  const { p, fig } = rtFig(B, c, h, { ang: ['ABC'] })
  return {
    text: `În trapezul dreptunghic $ABCD$, cu $AB \\parallel CD$, $AB > CD$, avem $\\angle A = \\angle D = 90^\\circ$, $AB = ${B}$ cm, $AD = ${h}$ cm și $\\angle ABC = 45^\\circ$. Calculați: a) lungimea bazei mici $CD$; b) aria trapezului $ABCD$; c) aria triunghiului $BCD$.`,
    solution: lines(
      `a) Ducem $CE \\perp AB$, $E \\in AB$. $AECD$ este dreptunghi, deci $CE = AD = ${h}$ cm. Triunghiul $CEB$ este dreptunghic cu $\\angle B = 45^\\circ$, deci isoscel: $EB = CE = ${h}$ cm. $CD = AE = AB - EB = ${B} - ${h} = ${c}$ cm.`,
      `b) $${ar('ABCD')} = \\frac{(AB + CD) \\cdot AD}{2} = \\frac{(${B} + ${c}) \\cdot ${h}}{2} = ${fmt(((B + c) * h) / 2)}${cm2}$.`,
      `c) $${at('BCD')} = \\frac{CD \\cdot AD}{2} = \\frac{${c} \\cdot ${h}}{2} = ${fmt((c * h) / 2)}${cm2}$ (înălțimea din $B$ pe $CD$ este $AD$).`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), ((B + c) * h) / 2) && close(area(p.B, p.C, p.D), (c * h) / 2) && close(Math.atan2(p.C[1], B - p.C[0]), Math.PI / 4),
    fig,
  }
}

/** an isosceles trapezoid with perpendicular diagonals: AB = B, CD = b, height (B + b) / 2 */
const orthoFig = (B: number, b: number, more: Omit<Fig, 'w' | 'h' | 'p'> = {}) => {
  const h = (B + b) / 2
  const p: Pts = { A: [0, 0], B: [B, 0], C: [(B + b) / 2, h], D: [(B - b) / 2, h] }
  p.O = [B / 2, B / 2]
  return { p, h, fig: draw(p, { s: 'A-B-C-D-A A-C B-D', ...more }) }
}
/** p. 126, ex. 36: the isosceles trapezoid with perpendicular diagonals and its midline */
export function orthoTrapezoidMidline(rng: Rng): Made {
  const b = int(rng, 6, 24), B = b + 2 * int(rng, 1, 10)
  const { p, h, fig } = orthoFig(B, b, { ra: ['AOB'] })
  p.M = mid(p.A, p.D); p.N = mid(p.B, p.C)
  p.P = meet(p.M, p.N, p.A, p.C); p.Q = meet(p.M, p.N, p.B, p.D)
  const f = draw(p, { s: 'A-B-C-D-A A-C B-D M-N', ra: ['AOB'] })
  void fig
  return {
    text: `Trapezul isoscel $ABCD$, cu $AB \\parallel CD$, $AB > CD$, $AD \\equiv BC$, are diagonalele $AC$ și $BD$ perpendiculare, $AC \\cap BD = \\{O\\}$, $AB = ${B}$ cm și $CD = ${b}$ cm. Linia mijlocie $MN$ a trapezului, cu $M \\in AD$ și $N \\in BC$, intersectează diagonalele $AC$ și $BD$ în punctele $P$ și $Q$. Calculați: a) înălțimea trapezului $ABCD$; b) aria trapezului $ABCD$; c) lungimea segmentului $PQ$.`,
    solution: lines(
      `a) Trapezul este isoscel, deci $AC = BD$ și $OA = OB$, $OC = OD$. Triunghiul $AOB$ este dreptunghic isoscel (în $O$), deci înălțimea lui din $O$ este mediană: $${fmt(B / 2)}$ cm ($AB : 2$). La fel, în $COD$ înălțimea din $O$ este $CD : 2 = ${fmt(b / 2)}$ cm. Cele două înălțimi sunt pe aceeași perpendiculară pe baze, deci $h = ${fmt(B / 2)} + ${fmt(b / 2)} = ${fmt(h)}$ cm.`,
      `b) $${ar('ABCD')} = \\frac{(AB + CD) \\cdot h}{2} = \\frac{(${B} + ${b}) \\cdot ${fmt(h)}}{2} = ${fmt(h * h)}${cm2}$.`,
      `c) $M$ este mijlocul lui $AD$ și $MP \\parallel DC$ în triunghiul $ADC$: $MP = CD : 2 = ${fmt(b / 2)}$ cm. La fel, în triunghiul $ABD$, $MQ = AB : 2 = ${fmt(B / 2)}$ cm. $PQ = MQ - MP = ${fmt(B / 2)} - ${fmt(b / 2)} = ${fmt((B - b) / 2)}$ cm.`,
    ),
    verify: () => close(dot(p.O, p.A, p.B), 0) && close(dot(p.O, p.B, p.C), 0) && close(area(p.A, p.B, p.C, p.D), h * h) && close(dist(p.P, p.Q), (B - b) / 2) && close(dist(p.A, p.C), dist(p.B, p.D)),
    fig: f,
  }
}

/** p. 127, ex. 41 and p. 132 test 2 ex. 2: the rhombus from the diagonals and the side: area, height */
export function rhombusHeight(rng: Rng): Made {
  const [x, y0, z] = triple(rng, ([a, b, c]) => b % 5 === 0 && a !== b && c <= 60)
  const [x1, y] = rng() < 0.5 ? [x, y0] : [y0, x]
  const d1 = 2 * x1, d2 = 2 * y
  const dmSecond = d2 % 10 === 0 || d2 % 5 === 0
  const S = 2 * x1 * y
  const p: Pts = { A: [-x1, 0], B: [0, -y], C: [x1, 0], D: [0, y] }
  const second = dmSecond ? `$${fmt(d2 / 10)}$ dm` : cmt(d2)
  return {
    text: `Un romb are diagonalele de ${cmt(d1)} și ${second} și latura de ${cmt(z)}. Calculați: a) aria rombului; b) înălțimea rombului.`,
    solution: lines(
      dmSecond ? `$${fmt(d2 / 10)}$ dm $= ${d2}$ cm.` : '',
      `a) $${ar('')} = \\frac{d_1 \\cdot d_2}{2} = \\frac{${d1} \\cdot ${d2}}{2} = ${S}${cm2}$.`,
      `b) Rombul este paralelogram: $${ar('')} = l \\cdot h$, deci $h = ${S} : ${z} = ${num(S, z)}$ cm.`,
    ),
    verify: () => close(dist(p.A, p.B), z) && close(area(p.A, p.B, p.C, p.D), S),
    fig: draw(p, { s: 'A-B-C-D-A A-C B-D' }),
  }
}

// ───────────────────────────── level 2: applied problems (p. 131) ─────────────────────────────

/** p. 131, ex. 1: the number of tiles that cover a rectangular plot */
export function tilesCount(rng: Rng): Made {
  const [a, b] = pick(rng, [[45, 90], [50, 50], [40, 50], [30, 60], [25, 50], [50, 100], [60, 60], [30, 30]] as const)
  let Lg = 54, w = 30
  for (let t = 0; t < 400; t++) {
    const l1 = int(rng, 12, 80), w1 = int(rng, 8, 60)
    if (l1 > w1 && (l1 * w1 * 10000) % (a * b) === 0) { Lg = l1; w = w1; break }
  }
  if ((Lg * w * 10000) % (a * b) !== 0) { Lg = 60; w = 30 }
  const n = (Lg * w * 10000) / (a * b)
  const t = (Lg * w * 10000) % (a * b) === 0
  return {
    text: `Un teren în formă dreptunghiulară are dimensiunile de ${Lg} m și ${w} m. Terenul se acoperă cu dale de pavaj. Aceste dale au formă dreptunghiulară cu dimensiunile de ${a} cm și ${b} cm. Câte dale sunt necesare pentru a acoperi terenul în totalitate?`,
    solution: lines(
      `Aria terenului: $${Lg} \\cdot ${w} = ${Lg * w}\\text{ m}^2 = ${Lg * w * 10000}${cm2}$ (căci $1\\text{ m}^2 = 10000${cm2}$).`,
      `Aria unei dale: $${a} \\cdot ${b} = ${a * b}${cm2}$.`,
      `Numărul de dale: $${Lg * w * 10000} : ${a * b} = ${n}$.`,
    ),
    verify: () => t && n * a * b === Lg * w * 10000 && Number.isInteger(n),
    noFig: true,
  }
}

/** p. 131, ex. 2: a plot made of three squares side by side, the fence and the crops */
export function staircaseTerrain(rng: Rng): Made {
  const s3 = int(rng, 4, 14), s2 = s3 + int(rng, 3, 14), s1 = s2 + int(rng, 3, 20), rows = int(rng, 2, 4)
  const pcts = [10, 20, 25, 30, 40, 50, 60, 75, 80]
  const [c1, c2, c3] = [pick(rng, pcts), pick(rng, pcts), pick(rng, pcts)]
  const W = s1 + s2 + s3, per = 2 * (W + s1), wire = per * rows
  const A1 = (c1 * s1 * s1) / 100, A2 = (c2 * s2 * s2) / 100, A3 = (c3 * s3 * s3) / 100
  const p: Pts = { P0: [0, 0], P1: [s1, 0], P2: [s1 + s2, 0], P3: [W, 0], V3: [W, s3], V2: [s1 + s2, s3], U2: [s1 + s2, s2], U1: [s1, s2], T1: [s1, s1], T0: [0, s1] }
  const hide = Object.fromEntries(Object.keys(p).map((k) => [k, '' as const]))
  const rowWord = ['', '', 'două', 'trei', 'patru'][rows]
  return {
    text: `Un gospodar are terenul format din trei parcele pătrate cu laturile de $${s1}$ m, $${s2}$ m și $${s3}$ m, așezate una lângă alta (cu bazele pe aceeași dreaptă, ca într-o scară). a) Aflați câtă sârmă este necesară pentru împrejmuirea întregului teren, știind că gospodarul vrea să pună ${rowWord} rânduri de sârmă. b) Prima parcelă (cea mare) o cultivă ${c1}% cu cartofi, din parcela mijlocie cultivă ${c2}% cu varză, iar din parcela cea mai mică cultivă ${c3}% cu castraveți. Calculați întreaga suprafață de teren pe care o cultivă gospodarul.`,
    solution: lines(
      `a) Conturul scării are aceeași lungime ca perimetrul dreptunghiului care o cuprinde: lungimea $${s1} + ${s2} + ${s3} = ${W}$ m și înălțimea $${s1}$ m. $P = 2 \\cdot (${W} + ${s1}) = ${per}$ m. Cu ${rowWord} rânduri: $${rows} \\cdot ${per} = ${wire}$ m de sârmă.`,
      `b) $${c1}\\% \\cdot ${s1}^2 = ${fmt(A1)}\\text{ m}^2$, $${c2}\\% \\cdot ${s2}^2 = ${fmt(A2)}\\text{ m}^2$, $${c3}\\% \\cdot ${s3}^2 = ${fmt(A3)}\\text{ m}^2$. Suprafața cultivată: $${fmt(A1)} + ${fmt(A2)} + ${fmt(A3)} = ${fmt(A1 + A2 + A3)}\\text{ m}^2$.`,
    ),
    verify: () => {
      const outline = ['P0', 'P1', 'P2', 'P3', 'V3', 'V2', 'U2', 'U1', 'T1', 'T0']
      let l = 0
      outline.forEach((n, i) => { l += dist(p[n], p[outline[(i + 1) % outline.length]]) })
      return close(l - 2 * 0, per) && close(area(...outline.map((n) => p[n])), s1 * s1 + s2 * s2 + s3 * s3 - 0) && close(per * rows, wire)
    },
    fig: draw(p, { s: 'P0-P1-P2-P3-V3-V2-U2-U1-T1-T0-P0 P1-U1 P2-V2', l: hide }),
  }
}

/** p. 131, ex. 3: a courtyard (a trapezoid) with a house, a lawn and paving stones */
export function courtyard(rng: Rng): Made {
  const tiles = pick(rng, [[40, 50], [40, 50], [50, 50], [25, 40], [20, 25], [50, 100]] as const)
  let [a, b] = tiles
  let h = 12, c = 14, x = 14, e = 8, g = 6
  for (let t = 0; t < 400; t++) {
    h = int(rng, 8, 18); c = int(rng, 8, 20); x = int(rng, 4, 20); e = int(rng, 3, h - 3); g = int(rng, 3, c - 3)
    if (((c * h - e * g) * 10000) % (a * b) === 0) break
    if (t === 399) { a = 40; b = 50 }
  }
  const lawn = (x * h) / 2, pav = c * h - e * g, n = (pav * 10000) / (a * b)
  const p: Pts = { A: [0, 0], B: [c + x, 0], C: [c, h], D: [0, h], H: [c, 0], E: [0, h - e], G: [g, h], F: [g, h - e] }
  return {
    text: `În figură este reprezentată schematic o curte. Curtea are două părți: $ADCH$, un dreptunghi ce conține și casa, și $\\triangle CHB$, teren viran. În interiorul curții, dreptunghiul $DEFG$ reprezintă terenul unde este așezată casa. Porțiunea din curte ($\\triangle CHB$) se cultivă cu gazon, iar restul terenului de lângă casă se acoperă cu pavele. Dacă $DE = ${e}$ m, $DG = ${g}$ m, $AD = ${h}$ m, $DC = ${c}$ m și $AB = ${c + x}$ m, calculați: a) suprafața cultivată cu gazon; b) câte pavele sunt necesare pentru a acoperi întreaga suprafață pavată, dacă o pavea are dimensiunile de ${a} cm lățime și ${b} cm lungime.`,
    solution: lines(
      `a) $HB = AB - AH = AB - DC = ${c + x} - ${c} = ${x}$ m și $CH = AD = ${h}$ m. $${at('CHB')} = \\frac{HB \\cdot CH}{2} = \\frac{${x} \\cdot ${h}}{2} = ${fmt(lawn)}\\text{ m}^2$.`,
      `b) Suprafața pavată: $${ar('ADCH')} - ${ar('DEFG')} = ${c} \\cdot ${h} - ${e} \\cdot ${g} = ${c * h} - ${e * g} = ${pav}\\text{ m}^2 = ${pav * 10000}${cm2}$. O pavea are $${a} \\cdot ${b} = ${a * b}${cm2}$, deci sunt necesare $${pav * 10000} : ${a * b} = ${n}$ pavele.`,
    ),
    verify: () => close(area(p.C, p.H, p.B), lawn) && close(area(p.A, p.H, p.C, p.D) - area(p.D, p.E, p.F, p.G), pav) && Number.isInteger(n) && n * a * b === pav * 10000,
    fig: draw(p, { s: 'A-B-C-D-A C-H E-F-G', ra: ['CHB'] }),
  }
}

/** p. 131, ex. 4: a room (a rectangle) and a terrace (a right isosceles triangle), and the price of the tiles */
export function roomTerrace(rng: Rng): Made {
  const s = int(rng, 3, 12), t = int(rng, 3, 12), price = pick(rng, [40, 50, 60, 80, 90, 100, 120]), disc = pick(rng, [5, 10, 15, 20])
  const ter = (s * s) / 2
  const thr = rng() < 0.7 ? Math.max(1, Math.floor(ter) - int(rng, 1, 5)) : Math.floor(ter) + int(rng, 1, 5)
  const full = ter * price, applies = ter > thr, cost = applies ? (full * (100 - disc)) / 100 : full
  const p: Pts = { A: [0, 0], D: [0, s], C: [t, s], E: [t, 0], B: [t + s, 0] }
  return {
    text: `În figură este reprezentat schematic planul unei camere $ADCE$ și al unei terase $BEC$. Se știe că $ADCE$ este un dreptunghi cu $AD = ${s}$ m și $DC = ${t}$ m, iar $BEC$ este un triunghi dreptunghic isoscel. a) Calculați suprafața camerei. b) Calculați suprafața terasei. c) Dacă terasa se placează cu gresie care costă ${price} lei metrul pătrat, iar vânzătorul acordă un discount de ${disc}% celui care cumpără mai mult de $${thr}\\text{ m}^2$, cât va costa gresia necesară placării întregii terase?`,
    solution: lines(
      `a) $${ar('ADCE')} = AD \\cdot DC = ${s} \\cdot ${t} = ${s * t}\\text{ m}^2$.`,
      `b) $CE = AD = ${s}$ m (laturi opuse ale dreptunghiului). Triunghiul $BEC$ este dreptunghic isoscel (cu unghiul drept în $E$), deci $EB = EC = ${s}$ m. $${at('BEC')} = \\frac{EB \\cdot EC}{2} = \\frac{${s} \\cdot ${s}}{2} = ${fmt(ter)}\\text{ m}^2$.`,
      applies
        ? `c) $${fmt(ter)} > ${thr}$, deci se acordă discount. Fără discount: $${fmt(ter)} \\cdot ${price} = ${fmt(full)}$ lei. Cu discount: $${fmt(full)} - ${disc}\\% \\cdot ${fmt(full)} = ${fmt(cost)}$ lei.`
        : `c) $${fmt(ter)} \\leq ${thr}$, deci nu se acordă discount. Costul: $${fmt(ter)} \\cdot ${price} = ${fmt(cost)}$ lei.`,
    ),
    verify: () => close(area(p.C, p.E, p.B), ter) && close(area(p.A, p.E, p.C, p.D), s * t) && close(dist(p.E, p.B), dist(p.E, p.C)) && close(cost, applies ? ter * price * (1 - disc / 100) : ter * price),
    fig: draw(p, { s: 'A-B-C-D-A C-E', ra: ['CEB'] }),
  }
}

/** p. 131, ex. 5: a garden (an isosceles triangle), its area and a height */
export function garden(rng: Rng): Made {
  const [x, h, z] = triple(rng, ([a, b]) => a <= 30 && b <= 40 && b > a / 2)
  const S = x * h
  const p: Pts = { B: [0, 0], C: [2 * x, 0], A: [x, h], D: [x, 0] }
  p.E = foot(p.B, p.A, p.C)
  return {
    text: `O grădină $ABC$ are forma unui triunghi isoscel cu baza $BC$. Dacă $AB = ${z}$ m, $BC = ${2 * x}$ m, $D$ este mijlocul lui $BC$, $AD = ${h}$ m, iar $BE \\perp AC$, $E \\in AC$, calculați: a) suprafața grădinii; b) lungimea șanțului de alimentare cu apă construit din punctul $B$ și până în punctul $E$.`,
    solution: lines(
      `a) $${at('ABC')} = \\frac{BC \\cdot AD}{2} = \\frac{${2 * x} \\cdot ${h}}{2} = ${S}\\text{ m}^2$ ($AD$ este înălțime, căci în triunghiul isoscel mediana bazei este și înălțime).`,
      `b) $AC = AB = ${z}$ m și $${at('ABC')} = \\frac{AC \\cdot BE}{2}$, deci $BE = \\frac{2 \\cdot ${S}}{${z}} = ${num(2 * S, z)}$ m.`,
    ),
    verify: () => close(dist(p.A, p.B), z) && close(area(p.A, p.B, p.C), S) && close(dist(p.B, p.E), (2 * S) / z),
    fig: draw(p, { s: 'A-B-C-A A-D B-E', ra: ['ADC', 'BEC'] }),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 126, ex. 39: the right trapezoid with BC and an angle of 60 degrees */
export function rightTrapezoid60(rng: Rng): Made {
  const k = int(rng, 2, 14), c = int(rng, 4, 24), BC = 2 * k, AB = c + k
  const p: Pts = { A: [0, 0], B: [AB, 0], C: [c, k * Math.sqrt(3)], D: [0, k * Math.sqrt(3)] }
  const S = ((2 * c + k) * k) / 2, dA = (c + k) / 2
  return {
    text: `În trapezul dreptunghic $ABCD$, cu $AB \\parallel CD$, $AB > CD$, avem $\\angle A = \\angle D = 90^\\circ$, $BC = ${BC}$ cm, $CD = ${c}$ cm și $\\angle ABC = 60^\\circ$. Calculați: a) lungimea segmentului $AD$; b) aria trapezului $ABCD$; c) distanța de la punctul $A$ la dreapta $BC$.`,
    solution: lines(
      `Ducem $CE \\perp AB$, $E \\in AB$: $AECD$ este dreptunghi, $AE = CD = ${c}$ cm și $CE = AD$. În triunghiul $CEB$, dreptunghic în $E$, $\\angle B = 60^\\circ$, deci $\\angle BCE = 30^\\circ$ și $EB = BC : 2 = ${k}$ cm, iar $CE = \\sqrt{BC^2 - EB^2} = \\sqrt{${BC * BC} - ${k * k}} = ${surd(k, 1, 3)}$ cm.`,
      `a) $AD = CE = ${surd(k, 1, 3)}$ cm. Atunci $AB = AE + EB = ${c} + ${k} = ${AB}$ cm.`,
      `b) $${ar('ABCD')} = \\frac{(AB + CD) \\cdot AD}{2} = \\frac{(${AB} + ${c}) \\cdot ${surd(k, 1, 3)}}{2} = ${surd((AB + c) * k, 2, 3)}${cm2}$.`,
      `c) $${at('ABC')} = \\frac{AB \\cdot CE}{2}$ și $${at('ABC')} = \\frac{BC \\cdot d}{2}$, deci $d = \\frac{AB \\cdot CE}{BC} = \\frac{${AB} \\cdot ${surd(k, 1, 3)}}{${BC}} = ${surd(AB, 2, 3)}$ cm.`,
    ),
    verify: () => close(dist(p.B, p.C), BC) && close(area(p.A, p.B, p.C, p.D), S * Math.sqrt(3)) && close(lineDist(p.A, p.B, p.C), dA * Math.sqrt(3)) && Number.isInteger((AB + c) * k),
    fig: draw(p, { s: 'A-B-C-D-A', ra: ['DAB', 'ADC'], ang: ['ABC'] }),
  }
}

/** p. 125, ex. 17, 25 and p. 127, ex. 52, 55: the trapezoid from its four sides (Pythagoras, as in the book) */
export function trapezoidFourSides(rng: Rng): Made {
  const [h, x1, z1, x2, z2] = sameHeight(rng, 6, 30, 36)
  const b = int(rng, 6, 30), B = b + x1 + x2
  const p: Pts = { A: [0, 0], B: [B, 0], C: [x1 + b, h], D: [x1, h] }
  const tri = pick(rng, ['BCD', 'ADC', 'ABD', 'ABC'] as const)
  const onTop = tri === 'BCD' || tri === 'ADC'
  const base = onTop ? 'CD' : 'AB', bv = onTop ? b : B
  return {
    text: `În trapezul $ABCD$, cu $AB \\parallel CD$, $AB > CD$, avem $AB = ${B}$ cm, $BC = ${z2}$ cm, $CD = ${b}$ cm și $AD = ${z1}$ cm. Calculați: a) înălțimea trapezului $ABCD$; b) aria trapezului $ABCD$; c) aria triunghiului $${tri}$.`,
    solution: lines(
      `a) Ducem $DE \\perp AB$ și $CF \\perp AB$, $E, F \\in AB$. $EFCD$ este dreptunghi, deci $EF = CD = ${b}$ cm și $DE = CF = h$. Fie $AE = x$, atunci $FB = ${B} - ${b} - x = ${B - b} - x$.`,
      `Din teorema lui Pitagora în triunghiurile $AED$ și $BFC$: $h^2 = ${z1}^2 - x^2 = ${z2}^2 - (${B - b} - x)^2$. Se obține $x = ${x1}$, deci $FB = ${x2}$ și $h = \\sqrt{${z1}^2 - ${x1}^2} = \\sqrt{${h * h}} = ${h}$ cm.`,
      `b) $${ar('ABCD')} = \\frac{(AB + CD) \\cdot h}{2} = \\frac{(${B} + ${b}) \\cdot ${h}}{2} = ${fmt(((B + b) * h) / 2)}${cm2}$.`,
      `c) Triunghiul $${tri}$ are baza $${base} = ${bv}$ cm și înălțimea $h = ${h}$ cm (distanța dintre bazele trapezului): $${at(tri)} = \\frac{${bv} \\cdot ${h}}{2} = ${fmt((bv * h) / 2)}${cm2}$.`,
    ),
    verify: () => close(dist(p.A, p.D), z1) && close(dist(p.B, p.C), z2) && close(area(p.A, p.B, p.C, p.D), ((B + b) * h) / 2) && close(area(...([...tri].map((n) => p[n]) as [Pt, Pt, Pt])), (bv * h) / 2),
    fig: draw(p, { s: 'A-B-C-D-A' }),
  }
}

/** p. 125, ex. 20 and p. 126, ex. 37, p. 127, ex. 40: the isosceles trapezoid with its sides */
export function isoTrapezoidSides(rng: Rng): Made {
  const [x, h, z] = triple(rng, ([a, b]) => a <= 20 && b <= 30)
  const b = int(rng, 6, 30), B = b + 2 * x, S = ((B + b) * h) / 2
  const v = pick(rng, ['dist', 'tri', 'mid'] as const)
  const p: Pts = { A: [0, 0], B: [B, 0], C: [x + b, h], D: [x, h] }
  p.M = mid(p.B, p.C)
  const ask = v === 'dist' ? 'distanța de la punctul $A$ la dreapta $BC$' : v === 'tri' ? 'aria triunghiului $ADC$' : 'distanța de la punctul $M$ la dreapta $AD$, unde $M$ este mijlocul laturii $BC$'
  const end = v === 'dist'
    ? `c) $${at('ABC')} = \\frac{AB \\cdot h}{2} = \\frac{${B} \\cdot ${h}}{2} = ${fmt((B * h) / 2)}${cm2}$ și $${at('ABC')} = \\frac{BC \\cdot d}{2}$, deci $d = \\frac{${B} \\cdot ${h}}{${z}} = ${num(B * h, z)}$ cm.`
    : v === 'tri'
      ? `c) $${at('ADC')} = \\frac{DC \\cdot h}{2} = \\frac{${b} \\cdot ${h}}{2} = ${fmt((b * h) / 2)}${cm2}$.`
      : `c) Triunghiul $AMD$ are aria jumătate din aria trapezului (observația din teorie, $M$ mijlocul laturii neparalele): $${at('AMD')} = ${fmt(S)} : 2 = ${fmt(S / 2)}${cm2}$. Cu baza $AD = ${z}$ cm: $d = \\frac{2 \\cdot ${fmt(S / 2)}}{${z}} = ${num(S, z)}$ cm.`
  return {
    text: `Trapezul isoscel $ABCD$, cu $AB \\parallel CD$, $AB > CD$, $AD \\equiv BC$, are $AB = ${B}$ cm, $CD = ${b}$ cm și $AD = BC = ${z}$ cm. Calculați: a) înălțimea trapezului $ABCD$; b) aria trapezului $ABCD$; c) ${ask}.`,
    solution: lines(
      `a) Ducem înălțimile $DE$ și $CF$, $E, F \\in AB$. Trapezul este isoscel, deci triunghiurile $AED$ și $BFC$ sunt congruente și $AE = FB = (AB - CD) : 2 = (${B} - ${b}) : 2 = ${x}$ cm. Din teorema lui Pitagora în $AED$: $h = \\sqrt{${z}^2 - ${x}^2} = \\sqrt{${h * h}} = ${h}$ cm.`,
      `b) $${ar('ABCD')} = \\frac{(AB + CD) \\cdot h}{2} = \\frac{(${B} + ${b}) \\cdot ${h}}{2} = ${fmt(S)}${cm2}$.`,
      end,
    ),
    verify: () => close(dist(p.A, p.D), z) && close(dist(p.B, p.C), z) && close(area(p.A, p.B, p.C, p.D), S) && (v === 'dist' ? close(lineDist(p.A, p.B, p.C), (B * h) / z) : v === 'tri' ? close(area(p.A, p.D, p.C), (b * h) / 2) : close(lineDist(p.M, p.A, p.D), S / z)),
    fig: draw(p, { s: v === 'mid' ? 'A-B-C-D-A' : 'A-B-C-D-A', dot: v === 'mid' ? 'M' : '' }),
  }
}

/** p. 126, ex. 38 and p. 127, ex. 51: a square with a triangle cut by two points on its sides */
export function squareCut(rng: Rng): Made {
  if (rng() < 0.5) {
    const k = int(rng, 1, 8), a = 6 * k
    const p: Pts = { A: [0, 0], B: [a, 0], C: [a, a], D: [0, a], M: [0, a / 3], N: [a / 2, a] }
    const S = (a * a) - (a / 3 * a) / 2 - ((2 * a / 3) * (a / 2)) / 2 - (a * (a / 2)) / 2
    const mn = (5 * a) / 6
    return {
      text: `În pătratul $ABCD$, cu latura $AB = ${a}$ cm, punctul $N$ este mijlocul laturii $DC$, iar punctul $M \\in AD$ este astfel încât $DM = \\frac{2}{3} \\cdot AD$. Calculați: a) aria pătratului $ABCD$; b) aria triunghiului $BMN$; c) distanța de la punctul $B$ la dreapta $MN$.`,
      solution: lines(
        `a) $${ar('ABCD')} = ${a}^2 = ${a * a}${cm2}$.`,
        `b) $DM = \\frac{2}{3} \\cdot ${a} = ${4 * k}$ cm, deci $AM = ${a} - ${4 * k} = ${2 * k}$ cm; $DN = NC = ${a / 2}$ cm. Aria $\\triangle BMN$ = aria pătratului minus ariile triunghiurilor dreptunghice $ABM$, $MDN$, $NCB$: $${at('ABM')} = \\frac{${a} \\cdot ${2 * k}}{2} = ${a * k}$, $${at('MDN')} = \\frac{${4 * k} \\cdot ${a / 2}}{2} = ${a * k}$, $${at('NCB')} = \\frac{${a / 2} \\cdot ${a}}{2} = ${(a * a) / 4}$.`,
        `$${at('BMN')} = ${a * a} - ${a * k} - ${a * k} - ${(a * a) / 4} = ${fmt(S)}${cm2}$.`,
        `c) În triunghiul $MDN$, dreptunghic în $D$: $MN = \\sqrt{DM^2 + DN^2} = \\sqrt{${16 * k * k} + ${(a * a) / 4}} = ${fmt(mn)}$ cm. $${at('BMN')} = \\frac{MN \\cdot d}{2}$, deci $d = \\frac{2 \\cdot ${fmt(S)}}{${fmt(mn)}} = ${fmt((2 * S) / mn)}$ cm.`,
      ),
      verify: () => close(area(p.B, p.M, p.N), S) && close(dist(p.M, p.N), mn) && close(lineDist(p.B, p.M, p.N), (2 * S) / mn),
      fig: draw(p, { s: 'A-B-C-D-A M-N B-M B-N' }),
    }
  }
  const [pp, q, r] = triple(rng, ([a, b]) => b < 2 * a && a <= 20 && b <= 30)
  const a = 2 * pp
  const p: Pts = { A: [0, 0], B: [a, 0], C: [a, a], D: [0, a], N: [0, q], M: [pp, 0] }
  const S = a * a - (pp * q) / 2 - ((a - q) * a) / 2 - (pp * a) / 2
  return {
    text: `În pătratul $ABCD$, cu $AB = ${a}$ cm, se ia punctul $N \\in AD$ astfel încât $AN = ${q}$ cm și $M$ mijlocul lui $AB$. Calculați: a) aria triunghiului $MNC$; b) distanța de la punctul $C$ la segmentul $MN$, știind că $MN = ${r}$ cm.`,
    solution: lines(
      `a) $AM = ${a} : 2 = ${pp}$ cm, $ND = ${a} - ${q} = ${a - q}$ cm. Aria $\\triangle MNC$ = aria pătratului minus ariile triunghiurilor dreptunghice $AMN$, $NDC$, $MBC$: $${at('AMN')} = \\frac{${pp} \\cdot ${q}}{2} = ${fmt((pp * q) / 2)}$, $${at('NDC')} = \\frac{${a - q} \\cdot ${a}}{2} = ${fmt(((a - q) * a) / 2)}$, $${at('MBC')} = \\frac{${pp} \\cdot ${a}}{2} = ${fmt((pp * a) / 2)}$.`,
      `$${at('MNC')} = ${a * a} - ${fmt((pp * q) / 2)} - ${fmt(((a - q) * a) / 2)} - ${fmt((pp * a) / 2)} = ${fmt(S)}${cm2}$.`,
      `b) $${at('MNC')} = \\frac{MN \\cdot d}{2}$, deci $d = \\frac{2 \\cdot ${fmt(S)}}{${r}} = ${num(2 * S, r)}$ cm.`,
    ),
    verify: () => close(area(p.M, p.N, p.C), S) && close(dist(p.M, p.N), r) && close(lineDist(p.C, p.M, p.N), (2 * S) / r),
    fig: draw(p, { s: 'A-B-C-D-A M-N N-C M-C' }),
  }
}

/** p. 125, ex. 19: the isosceles triangle with the midpoint of a leg (Pythagoras for the height) */
export function isoscelesMidpoint(rng: Rng): Made {
  const [x, h, z] = triple(rng, ([a, b]) => a <= 30 && b <= 30 && b > a / 2)
  const S = x * h
  const p: Pts = { B: [0, 0], C: [2 * x, 0], A: [x, h] }
  p.M = mid(p.A, p.C)
  p.T = foot(p.M, p.A, p.B)
  return {
    text: `În triunghiul isoscel $ABC$, cu $AB \\equiv AC$, punctul $M$ este mijlocul laturii $AC$, $MT \\perp AB$, $T \\in AB$, $AB = ${z}$ cm și $BC = ${2 * x}$ cm. Calculați: a) aria triunghiului $ABC$; b) aria triunghiului $BCM$; c) lungimea segmentului $MT$.`,
    solution: lines(
      `a) Fie $AD \\perp BC$; în triunghiul isoscel $D$ este mijlocul lui $BC$, $BD = ${x}$ cm. Din teorema lui Pitagora în $ABD$: $AD = \\sqrt{${z}^2 - ${x}^2} = \\sqrt{${h * h}} = ${h}$ cm, deci $${at('ABC')} = \\frac{${2 * x} \\cdot ${h}}{2} = ${S}${cm2}$.`,
      `b) $BM$ este mediană, deci împarte triunghiul $ABC$ în două triunghiuri echivalente: $${at('BCM')} = ${S} : 2 = ${fmt(S / 2)}${cm2}$.`,
      `c) $${at('ABM')} = ${fmt(S / 2)}${cm2}$ (cealaltă jumătate) și $${at('ABM')} = \\frac{AB \\cdot MT}{2}$, deci $MT = \\frac{2 \\cdot ${fmt(S / 2)}}{${z}} = ${num(S, z)}$ cm.`,
    ),
    verify: () => close(dist(p.A, p.B), z) && close(area(p.A, p.B, p.C), S) && close(area(p.B, p.C, p.M), S / 2) && close(dist(p.M, p.T), S / z),
    fig: draw(p, { s: 'A-B-C-A B-M M-T', ra: ['MTB'] }),
  }
}

/** p. 127, ex. 45: a rectangle with the angle between its diagonals */
export function rectangleDiagAngle(rng: Rng): Made {
  const r = int(rng, 2, 20), d = 2 * r
  const w = d * Math.cos(Math.PI / 12), hh = d * Math.sin(Math.PI / 12)
  const p: Pts = { M: [0, 0], N: [w, 0], P: [w, hh], Q: [0, hh] }
  p.O = mid(p.M, p.P)
  return {
    text: `Fie $MNPQ$ un dreptunghi cu diagonala de ${d} cm. Știind că $MP \\cap NQ = \\{O\\}$ și $\\angle MOQ = 30^\\circ$, calculați: a) distanța de la punctul $Q$ la diagonala $MP$; b) aria dreptunghiului $MNPQ$.`,
    solution: lines(
      `Diagonalele dreptunghiului sunt congruente și se înjumătățesc: $OM = ON = OP = OQ = ${d} : 2 = ${r}$ cm.`,
      `a) Fie $QH \\perp MP$, $H \\in MP$. În triunghiul $OHQ$, dreptunghic în $H$, $\\angle HOQ = 30^\\circ$, deci $QH = OQ : 2 = ${r} : 2 = ${fmt(r / 2)}$ cm.`,
      `b) $${at('MOQ')} = \\frac{MO \\cdot QH}{2} = \\frac{${r} \\cdot ${fmt(r / 2)}}{2} = ${fmt((r * r) / 4)}${cm2}$. Diagonalele împart dreptunghiul în 4 triunghiuri echivalente: $${ar('MNPQ')} = 4 \\cdot ${fmt((r * r) / 4)} = ${r * r}${cm2}$.`,
    ),
    verify: () => close(dist(p.M, p.P), d) && close(lineDist(p.Q, p.M, p.P), r / 2) && close(area(p.M, p.N, p.P, p.Q), r * r) && close((Math.acos(dot(p.O, p.M, p.Q) / (dist(p.O, p.M) * dist(p.O, p.Q))) * 180) / Math.PI, 30),
    fig: draw(p, { s: 'M-N-P-Q-M M-P N-Q', ang: ['MOQ'] }),
  }
}

/** p. 127, ex. 49: the area of a trapezoid and a leg; M the midpoint of the other leg */
export function trapezoidMidpointLeg(rng: Rng): Made {
  let l = 21, dd = 18
  do { l = int(rng, 6, 30); dd = int(rng, 4, 30) } while ((l * dd) % 2 !== 0)
  const S = l * dd
  const p: Pts = { A: [0, 0], B: [10, 0], C: [8 + rng(), 5], D: [1 + rng(), 5] }
  p.M = mid(p.A, p.D)
  return {
    text: `Aria trapezului $ABCD$, cu $AB \\parallel CD$, $AB > CD$, este de $${S}${cm2}$ și latura $BC = ${l}$ cm. Fie $M$ mijlocul laturii neparalele $AD$. Calculați: a) aria triunghiului $MBC$; b) distanța de la punctul $M$ la latura $BC$.`,
    solution: lines(
      `a) Fie $h$ înălțimea trapezului. Distanța de la $M$ la fiecare bază este $h : 2$ ($M$ e mijlocul lui $AD$). $${at('MAB')} + ${at('MCD')} = \\frac{AB \\cdot h/2}{2} + \\frac{CD \\cdot h/2}{2} = \\frac{(AB + CD) \\cdot h}{4} = ${ar('ABCD')} : 2 = ${fmt(S / 2)}${cm2}$.`,
      `Deci $${at('MBC')} = ${ar('ABCD')} - ${at('MAB')} - ${at('MCD')} = ${S} - ${fmt(S / 2)} = ${fmt(S / 2)}${cm2}$ (jumătate din aria trapezului).`,
      `b) $${at('MBC')} = \\frac{BC \\cdot d}{2}$, deci $d = \\frac{2 \\cdot ${fmt(S / 2)}}{${l}} = ${dd}$ cm.`,
    ),
    verify: () => {
      const sc = Math.sqrt(S / area(p.A, p.B, p.C, p.D))
      const q: Pts = Object.fromEntries(Object.entries(p).map(([n, v]) => [n, [v[0] * sc, v[1] * sc] as Pt]))
      return close(area(q.M, q.B, q.C), S / 2) && close(S / l, dd)
    },
    fig: draw(p, { s: 'A-B-C-D-A M-B M-C' }),
  }
}

/** p. 128, ex. 56: the square, the midpoint of a side and the area of MNO */
export function squareDiagonalMid(rng: Rng): Made {
  const m = int(rng, 2, 40), S = 24 * m
  const s = Math.sqrt(S)
  const p: Pts = { A: [0, 0], B: [s, 0], C: [s, s], D: [0, s] }
  p.M = mid(p.A, p.B); p.O = mid(p.A, p.C); p.N = meet(p.A, p.C, p.D, p.M)
  return {
    text: `Fie $ABCD$ un pătrat în care $AC \\cap BD = \\{O\\}$, unde $M$ este mijlocul lui $[AB]$, iar $AC \\cap DM = \\{N\\}$. Dacă $${ar('ABCD')} = ${S}${cm2}$, aflați aria triunghiului $MNO$.`,
    solution: lines(
      `$DM$ este mediană în triunghiul $ABD$ și $AO$ este mediană în același triunghi ($O$ este mijlocul lui $BD$), deci $N$ este centrul de greutate al triunghiului $ABD$ și $MN = \\frac{1}{3} \\cdot MD$.`,
      `$${at('ABD')} = ${S} : 2 = ${S / 2}${cm2}$. Mediana $DM$ împarte triunghiul $ABD$ în două triunghiuri echivalente: $${at('MBD')} = ${S / 4}${cm2}$, iar mediana $MO$ a triunghiului $MBD$ îl împarte din nou: $${at('MDO')} = ${S / 8}${cm2}$.`,
      `Triunghiurile $MNO$ și $MDO$ au aceeași înălțime din $O$ și bazele $MN = \\frac{1}{3} \\cdot MD$, deci $${at('MNO')} = \\frac{1}{3} \\cdot ${S / 8} = ${m}${cm2}$.`,
    ),
    verify: () => close(area(p.M, p.N, p.O), m) && close(dist(p.M, p.N), dist(p.M, p.D) / 3),
    fig: draw(p, { s: 'A-B-C-D-A A-C B-D D-M', dot: 'O N M' }),
  }
}

/** p. 126-128, ex. 44, 54 and tests 2-3: the isosceles trapezoid with perpendicular diagonals; the area */
export function orthoTrapezoidArea(rng: Rng): Made {
  const v = pick(rng, ['diag', 'bases', 'equal'] as const)
  if (v === 'diag') {
    const ac = int(rng, 20, 150), bd = int(rng, 20, 150)
    return {
      text: `Trapezul ortodiagonal $ABCD$, cu $AB \\parallel CD$, are diagonalele $AC = ${ac}$ cm și $BD = ${bd}$ cm. Calculați aria trapezului ortodiagonal.`,
      solution: lines(
        `Într-un patrulater cu diagonalele perpendiculare, aria este semiprodusul diagonalelor (diagonala $AC$ împarte patrulaterul în triunghiurile $ABC$ și $ADC$, cu aceeași bază $AC$ și înălțimile pe $BD$): $${ar('ABCD')} = \\frac{AC \\cdot BD}{2} = \\frac{${ac} \\cdot ${bd}}{2} = ${fmt((ac * bd) / 2)}${cm2}$.`,
      ),
      verify: () => {
        const a = 1 + rng(), c = ac - a, b = (bd * a) / ac, d = (c * b) / a
        const A: Pt = [-a, 0], C: Pt = [c, 0], B: Pt = [0, -b], D: Pt = [0, d]
        const cross = (C[1] - D[1]) * (B[0] - A[0]) - (C[0] - D[0]) * (B[1] - A[1])
        return Math.abs(cross) < 1e-6 && close(dist(B, D), bd) && close(area(A, B, C, D), (ac * bd) / 2)
      },
      noFig: true,
    }
  }
  if (v === 'bases') {
    const b = int(rng, 6, 40), B = b + 2 * int(rng, 1, 16), h = (B + b) / 2
    return {
      text: `Trapezul isoscel $ABCD$, cu $AB \\parallel CD$, $AB > CD$ și $AD \\equiv BC$, are bazele $AB = ${B}$ cm și $CD = ${b}$ cm. Știind că diagonalele sale sunt perpendiculare, calculați aria trapezului $ABCD$.`,
      solution: lines(
        `Fie $AC \\cap BD = \\{O\\}$. Triunghiurile $AOB$ și $COD$ sunt dreptunghice isoscele (în $O$), deci înălțimile din $O$ sunt $AB : 2 = ${fmt(B / 2)}$ cm, respectiv $CD : 2 = ${fmt(b / 2)}$ cm. Înălțimea trapezului este suma lor: $h = ${fmt(B / 2)} + ${fmt(b / 2)} = ${fmt(h)}$ cm (adică media aritmetică a bazelor).`,
        `$${ar('ABCD')} = \\frac{(AB + CD) \\cdot h}{2} = \\frac{(${B} + ${b}) \\cdot ${fmt(h)}}{2} = ${fmt(h * h)}${cm2}$.`,
      ),
      verify: () => {
        const { p } = orthoFig(B, b)
        return close(dot(p.O, p.A, p.B), 0) && close(dot(p.O, p.B, p.C), 0) && close(area(p.A, p.B, p.C, p.D), h * h) && close(dist(p.A, p.D), dist(p.B, p.C)) && close(dist(p.A, p.C), dist(p.B, p.D))
      },
      noFig: true,
    }
  }
  const d = int(rng, 6, 60)
  return {
    text: `Trapezul isoscel $ABCD$, cu $AB \\parallel CD$ și $AD \\equiv BC$, are diagonalele perpendiculare, iar diagonala $AC$ are lungimea de ${d} cm. Calculați aria trapezului.`,
    solution: lines(
      `Trapezul este isoscel, deci diagonalele sunt congruente: $BD = AC = ${d}$ cm. Diagonalele sunt perpendiculare, deci $${ar('ABCD')} = \\frac{AC \\cdot BD}{2} = \\frac{${d} \\cdot ${d}}{2} = ${fmt((d * d) / 2)}${cm2}$.`,
    ),
    verify: () => {
      const h = d / Math.SQRT2, B = h + 2, b = h * 2 - B
      const A: Pt = [0, 0], Bq: Pt = [B, 0], C: Pt = [(B + b) / 2, h], D: Pt = [(B - b) / 2, h]
      return close(dist(A, C), d) && close(dot([B / 2, B / 2], A, Bq), 0) && close(area(A, Bq, C, D), (d * d) / 2)
    },
    noFig: true,
  }
}

/** pp. 132, 129: rectangles given by a part of the length and the perimeter or the area (tests) */
export function rectTestRatio(rng: Rng): Made {
  const r = pick(rng, RATIOS.filter((x) => !x.txt.startsWith('un ') && !x.txt.startsWith('o ')))
  const k = int(rng, 3, 30), Lg = r.q * k, w = r.p * k, P = 2 * (Lg + w), S = Lg * w
  const v = pick(rng, ['m2', 'perim', 'Pa'] as const)
  const phrase = `lățimea egală cu ${r.txt} din lungime`
  if (v === 'm2') {
    return {
      text: `Un dreptunghi are ${phrase}, iar perimetrul dreptunghiului egal cu ${P} cm. Calculați aria dreptunghiului exprimată în $\\text{m}^2$.`,
      solution: lines(
        `$L + l = P : 2 = ${P / 2}$ cm și $l = \\frac{${r.p}}{${r.q}} \\cdot L$, deci $\\frac{${r.p + r.q}}{${r.q}} \\cdot L = ${P / 2} \\Rightarrow L = ${Lg}$ cm, iar $l = ${P / 2} - ${Lg} = ${w}$ cm.`,
        `$${ar('')} = ${Lg} \\cdot ${w} = ${S}${cm2} = ${fmt(S / 10000)}\\text{ m}^2$ (căci $1\\text{ m}^2 = 10000${cm2}$).`,
      ),
      verify: () => close(2 * (Lg + w), P) && close(w / Lg, r.p / r.q) && close(S / 10000, Lg * w / 10000),
      noFig: true,
    }
  }
  if (v === 'perim') {
    return {
      text: `Un dreptunghi are ${phrase}, iar aria dreptunghiului este egală cu $${S}${cm2}$. Calculați perimetrul dreptunghiului.`,
      solution: lines(
        `$l = \\frac{${r.p}}{${r.q}} \\cdot L$, deci $${ar('')} = L \\cdot l = \\frac{${r.p}}{${r.q}} \\cdot L^2 = ${S} \\Rightarrow L^2 = ${S} \\cdot \\frac{${r.q}}{${r.p}} = ${Lg * Lg} \\Rightarrow L = ${Lg}$ cm.`,
        `$l = \\frac{${r.p}}{${r.q}} \\cdot ${Lg} = ${w}$ cm și $P = 2 \\cdot (${Lg} + ${w}) = ${P}$ cm.`,
      ),
      verify: () => close(Lg * w, S) && close(w / Lg, r.p / r.q) && close((S * r.q) / r.p, Lg * Lg),
      noFig: true,
    }
  }
  return {
    text: `Un dreptunghi are perimetrul egal cu ${P} m, iar ${phrase}. Calculați aria acestui dreptunghi, în $\\text{m}^2$.`,
    solution: lines(
      `$L + l = ${P / 2}$ m și $l = \\frac{${r.p}}{${r.q}} \\cdot L$, deci $\\frac{${r.p + r.q}}{${r.q}} \\cdot L = ${P / 2} \\Rightarrow L = ${Lg}$ m și $l = ${w}$ m.`,
      `$${ar('')} = ${Lg} \\cdot ${w} = ${S}\\text{ m}^2$.`,
    ),
    verify: () => close(2 * (Lg + w), P) && close(w / Lg, r.p / r.q),
    noFig: true,
  }
}

/** p. 129, II.4: a square with the perimeter of a rectangle (length and width as a part of the length) */
export function squareFromRectangle(rng: Rng): Made {
  const r = pick(rng, RATIOS.filter((x) => x.txt.startsWith('$\\frac')))
  let k = int(rng, 2, 12)
  if ((k * (r.p + r.q)) % 2 !== 0) k += 1
  const Lg = r.q * k, w = r.p * k, side = (Lg + w) / 2
  return {
    text: `Un pătrat are perimetrul egal cu perimetrul unui dreptunghi având lungimea egală cu ${Lg} m, iar lățimea egală cu ${r.txt} din lungimea dreptunghiului. Calculați aria pătratului.`,
    solution: lines(
      `Lățimea dreptunghiului: $l = \\frac{${r.p}}{${r.q}} \\cdot ${Lg} = ${w}$ m. $P_{\\text{dreptunghi}} = 2 \\cdot (${Lg} + ${w}) = ${2 * (Lg + w)}$ m.`,
      `Pătratul are același perimetru: $4l = ${2 * (Lg + w)}$, deci $l = ${side}$ m și $${ar('')} = ${side}^2 = ${side * side}\\text{ m}^2$.`,
    ),
    verify: () => close(4 * side, 2 * (Lg + w)) && close(w, (r.p / r.q) * Lg),
    noFig: true,
  }
}

/** p. 129, III.1: two perpendicular medians of a triangle */
export function perpMedians(rng: Rng): Made {
  const pp = int(rng, 2, 14), q = int(rng, 2, 14), BE = 3 * pp, CF = 3 * q, S = 6 * pp * q
  const u = 2 * pp, v = 2 * q
  const p: Pts = { G: [0, 0], B: [u, 0], C: [0, v], A: [-u, -v] }
  p.E = mid(p.A, p.C); p.F = mid(p.A, p.B)
  return {
    text: `În triunghiul $ABC$, $BE$ și $CF$ sunt mediane, $E \\in AC$ și $F \\in AB$, iar $BE \\perp CF$ și $BE \\cap CF = \\{G\\}$. Calculați aria triunghiului $ABC$, știind că $CF = ${CF}$ cm și $BE = ${BE}$ cm.`,
    solution: lines(
      `$G$ este centrul de greutate al triunghiului, deci $BG = \\frac{2}{3} \\cdot BE = ${u}$ cm și $CG = \\frac{2}{3} \\cdot CF = ${v}$ cm.`,
      `Triunghiul $BGC$ este dreptunghic în $G$: $${at('BGC')} = \\frac{BG \\cdot CG}{2} = \\frac{${u} \\cdot ${v}}{2} = ${u * v / 2}${cm2}$.`,
      `Cele trei mediane împart triunghiul în trei triunghiuri echivalente ($BGC$, $CGA$, $AGB$), deci $${at('ABC')} = 3 \\cdot ${u * v / 2} = ${S}${cm2}$.`,
    ),
    verify: () => close(dist(p.B, p.E), BE) && close(dist(p.C, p.F), CF) && close(dot(p.G, p.B, p.C), 0) && close(area(p.A, p.B, p.C), S) && close(S, (2 * BE * CF) / 3),
    fig: draw(p, { s: 'A-B-C-A B-E C-F', ra: ['BGC'], dot: 'G' }),
  }
}

/** p. 130, III.3: a rectangle whose sides are proportional to two decimals (some periodic) */
const DECS: [string, number, number][] = [
  ['0{,}(3)', 1, 3], ['0{,}8(3)', 5, 6], ['0{,}1(6)', 1, 6], ['0{,}(6)', 2, 3], ['0{,}58(3)', 7, 12], ['0{,}41(6)', 5, 12],
  ['0{,}(2)', 2, 9], ['0{,}(7)', 7, 9], ['0{,}375', 3, 8], ['0{,}25', 1, 4], ['0{,}4', 2, 5], ['0{,}6', 3, 5], ['0{,}125', 1, 8], ['0{,}75', 3, 4],
]
/** the value of 0,ab(c) read from its writing */
const decValue = (s: string) => {
  const t = s.replace('0{,}', ''), i = t.indexOf('(')
  if (i < 0) return Number(t) / 10 ** t.length
  const nr = t.slice(0, i), rp = t.slice(i + 1, -1)
  return (Number(nr + rp) - Number(nr || '0')) / (10 ** nr.length * (10 ** rp.length - 1))
}
export function proportionalRect(rng: Rng): Made {
  let a = DECS[0], b = DECS[8]
  for (;;) {
    a = pick(rng, DECS); b = pick(rng, DECS)
    if (a[1] / a[2] > b[1] / b[2] && (a[0].includes('(') || b[0].includes('('))) break
  }
  const u0 = a[1] * b[2], w0 = b[1] * a[2], g = gcd(u0, w0), u = u0 / g, w = w0 / g
  const k = int(rng, 1, 8), P = 2 * (u + w) * k
  return {
    text: `Lungimea și lățimea unui dreptunghi sunt direct proporționale cu numerele $${a[0]}$ și $${b[0]}$. Știind că perimetrul dreptunghiului este egal cu ${P} cm, calculați aria sa.`,
    solution: lines(
      `Transformăm în fracții: $${a[0]} = \\frac{${a[1]}}{${a[2]}}$ și $${b[0]} = \\frac{${b[1]}}{${b[2]}}$.`,
      `$\\frac{L}{${a[1]}/${a[2]}} = \\frac{l}{${b[1]}/${b[2]}}$, adică $L : l = \\frac{${a[1]}}{${a[2]}} : \\frac{${b[1]}}{${b[2]}} = ${u} : ${w}$. Deci $L = ${u}t$ și $l = ${w}t$.`,
      `$L + l = P : 2 = ${P / 2}$ cm, deci $${u + w}t = ${P / 2} \\Rightarrow t = ${k}$, $L = ${u * k}$ cm, $l = ${w * k}$ cm și $${ar('')} = ${u * k} \\cdot ${w * k} = ${u * w * k * k}${cm2}$.`,
    ),
    verify: () => close(decValue(a[0]), a[1] / a[2]) && close(decValue(b[0]), b[1] / b[2]) && close((u * k) / (w * k), decValue(a[0]) / decValue(b[0])) && close(2 * (u + w) * k, P),
    noFig: true,
  }
}

/** p. 132, test 1 ex. 2 and p. 133, test 4 ex. 1: the half of a regular hexagon as an isosceles trapezoid */
export function halfHexagon(rng: Rng): Made {
  const x = int(rng, 3, 40)
  const p: Pts = { A: [0, 0], B: [2 * x, 0], C: [1.5 * x, (x * Math.sqrt(3)) / 2 * 1], D: [0.5 * x, (x * Math.sqrt(3)) / 2] }
  const geo = () => close(dist(p.A, p.D), x) && close(dist(p.D, p.C), x) && close(dist(p.B, p.C), x) && close(dist(p.A, p.B), 2 * x) && close(dot(p.C, p.A, p.B), 0)
  if (rng() < 0.5) {
    return {
      text: `Trapezul isoscel $ABCD$, cu $AB \\parallel CD$, $AB > CD$, are $AD \\equiv CD \\equiv BC$. Știind că $AC \\perp BC$, iar perimetrul trapezului este egal cu ${5 * x} cm, calculați: a) măsurile unghiurilor trapezului isoscel $ABCD$; b) lungimile laturilor $AB$, $BC$, respectiv $CD$.`,
      solution: lines(
        `a) $AD = CD$, deci $\\angle DAC = \\angle DCA$; $AB \\parallel CD$ dă $\\angle DCA = \\angle CAB$ (alterne interne). Așadar $AC$ este bisectoarea unghiului $A$: $\\angle A = 2 \\cdot \\angle CAB$. Triunghiul $ACB$ este dreptunghic în $C$, deci $\\angle B = 90^\\circ - \\angle CAB$. Trapezul este isoscel, $\\angle A = \\angle B$: $2 \\cdot \\angle CAB = 90^\\circ - \\angle CAB$, de unde $\\angle CAB = 30^\\circ$. Unghiurile: $\\angle A = \\angle B = 60^\\circ$, $\\angle C = \\angle D = 180^\\circ - 60^\\circ = 120^\\circ$.`,
        `b) În triunghiul dreptunghic $ACB$, $\\angle CAB = 30^\\circ$, deci $BC = AB : 2$, adică $AB = 2 \\cdot BC$. Cu $AD = CD = BC = a$: $P = a + a + a + 2a = 5a = ${5 * x}$, deci $a = ${x}$ cm. $BC = CD = ${x}$ cm și $AB = ${2 * x}$ cm.`,
      ),
      verify: geo,
      fig: draw(p, { s: 'A-B-C-D-A A-C', ra: ['ACB'] }),
    }
  }
  return {
    text: `Trapezul isoscel $ABCD$, cu $AB \\parallel CD$, $AB > CD$, are $AD = CD = BC = ${x}$ cm și măsura unghiului $B$ egală cu $60^\\circ$. Calculați: a) măsura unghiului $ACD$; b) perimetrul trapezului.`,
    solution: lines(
      `a) Trapezul este isoscel: $\\angle A = \\angle B = 60^\\circ$, iar $\\angle ADC = 180^\\circ - 60^\\circ = 120^\\circ$. Triunghiul $ADC$ este isoscel ($AD = DC$), deci $\\angle ACD = (180^\\circ - 120^\\circ) : 2 = 30^\\circ$.`,
      `b) $\\angle CAB = \\angle ACD = 30^\\circ$ (alterne interne), deci $\\angle ACB = 180^\\circ - 60^\\circ - 30^\\circ = 90^\\circ$ și în triunghiul $ACB$, cu $\\angle CAB = 30^\\circ$: $AB = 2 \\cdot BC = ${2 * x}$ cm. $P = ${x} + ${x} + ${x} + ${2 * x} = ${5 * x}$ cm.`,
    ),
    verify: geo,
    fig: draw(p, { s: 'A-B-C-D-A A-C', ang: ['ABC'] }),
  }
}

/** p. 133, test 4 ex. 3: the right trapezoid with an angle of 120 degrees and the bisector BD */
export function bisectorTrapezoid(rng: Rng): Made {
  const k = int(rng, 2, 14), c = 2 * k, AB = 3 * k, h = k * Math.sqrt(3)
  const p: Pts = { A: [0, 0], B: [AB, 0], C: [c, h], D: [0, h] }
  const abd = (Math.atan2(h, AB) * 180) / Math.PI
  const bcd = (Math.acos(dot(p.C, p.B, p.D) / (dist(p.C, p.B) * dist(p.C, p.D))) * 180) / Math.PI
  return {
    text: `În trapezul dreptunghic $ABCD$, cu $AB \\parallel CD$, $AB > CD$, unghiul $BCD$ are măsura egală cu $120^\\circ$, diagonala $BD$ este bisectoarea unghiului $ABC$, iar baza mică $DC = ${c}$ cm. Calculați: a) lungimea laturii $BC$; b) lungimea bazei mari $AB$.`,
    solution: lines(
      `$AB \\parallel CD$, deci $\\angle ABC = 180^\\circ - 120^\\circ = 60^\\circ$ (unghiuri interioare de aceeași parte a secantei $BC$). $BD$ este bisectoare: $\\angle ABD = \\angle DBC = 30^\\circ$.`,
      `a) $\\angle BDC = \\angle ABD = 30^\\circ$ (alterne interne), deci $\\angle BDC = \\angle DBC$ și triunghiul $BCD$ este isoscel: $BC = CD = ${c}$ cm.`,
      `b) Ducem $CE \\perp AB$, $E \\in AB$: $AECD$ este dreptunghi, $AE = CD = ${c}$ cm. În triunghiul dreptunghic $CEB$, $\\angle B = 60^\\circ$, deci $\\angle BCE = 30^\\circ$ și $EB = BC : 2 = ${k}$ cm. $AB = AE + EB = ${c} + ${k} = ${AB}$ cm.`,
    ),
    verify: () => close(abd, 30) && close(bcd, 120) && close(dist(p.B, p.C), c) && close(dist(p.D, p.C), c),
    fig: draw(p, { s: 'A-B-C-D-A B-D', ra: ['DAB', 'ADC'], ang: ['BCD'] }),
  }
}

/** p. 132, test 3 ex. 1: a rhombus from the area of BOC and the ratio of the diagonals */
export function rhombusRatio(rng: Rng): Made {
  let mm = 3, nn = 8, t = 6
  for (;;) {
    nn = int(rng, 3, 9); mm = int(rng, 1, nn - 1); t = int(rng, 2, 12)
    if (gcd(mm, nn) === 1 && (mm * nn * t * t) % 8 === 0) break
  }
  const AC = nn * t, BD = mm * t, S = (mm * nn * t * t) / 8
  const p: Pts = { A: [-AC / 2, 0], B: [0, -BD / 2], C: [AC / 2, 0], D: [0, BD / 2], O: [0, 0] }
  return {
    text: `Rombul $ABCD$, cu $AC \\cap BD = \\{O\\}$, are $${at('BOC')} = ${S}${cm2}$. Știind că $BD = \\frac{${mm}}{${nn}} \\cdot AC$, calculați: a) aria rombului; b) lungimea diagonalelor $BD$ și $AC$.`,
    solution: lines(
      `a) Diagonalele rombului se înjumătățesc și sunt perpendiculare, deci cele 4 triunghiuri dreptunghice sunt echivalente: $${ar('ABCD')} = 4 \\cdot ${S} = ${4 * S}${cm2}$.`,
      `b) $${ar('ABCD')} = \\frac{AC \\cdot BD}{2}$, deci $AC \\cdot BD = ${8 * S}$. Cu $BD = \\frac{${mm}}{${nn}} \\cdot AC$: $\\frac{${mm}}{${nn}} \\cdot AC^2 = ${8 * S} \\Rightarrow AC^2 = ${(8 * S * nn) / mm} \\Rightarrow AC = ${AC}$ cm.`,
      `$BD = \\frac{${mm}}{${nn}} \\cdot ${AC} = ${BD}$ cm.`,
    ),
    verify: () => close(area(p.B, p.O, p.C), S) && close(area(p.A, p.B, p.C, p.D), 4 * S) && close(BD / AC, mm / nn) && close(AC * AC, (8 * S * nn) / mm),
    fig: draw(p, { s: 'A-B-C-D-A A-C B-D', dot: 'O' }),
  }
}

/** p. 127, ex. 47: a rhombus from a diagonal and the area of the triangle MNQ */
export function rhombusFromTriangle(rng: Rng): Made {
  let d = 32, nq = 24
  do { d = int(rng, 8, 50); nq = int(rng, 6, 50) } while ((d * nq) % 4 !== 0)
  const S = (d * nq) / 4
  const p: Pts = { M: [-d / 2, 0], N: [0, -nq / 2], P: [d / 2, 0], Q: [0, nq / 2] }
  return {
    text: `Se consideră rombul $MNPQ$ cu diagonala $MP = ${d}$ cm. Știind că $${at('MNQ')} = ${S}${cm2}$, aflați: a) aria rombului; b) lungimea diagonalei $NQ$.`,
    solution: lines(
      `a) Diagonala $NQ$ împarte rombul în două triunghiuri congruente, $MNQ$ și $PNQ$: $${ar('MNPQ')} = 2 \\cdot ${S} = ${2 * S}${cm2}$.`,
      `b) $${ar('MNPQ')} = \\frac{MP \\cdot NQ}{2}$, deci $NQ = \\frac{2 \\cdot ${2 * S}}{${d}} = ${num(4 * S, d)}$ cm.`,
    ),
    verify: () => close(area(p.M, p.N, p.Q), S) && close(area(p.M, p.N, p.P, p.Q), 2 * S) && close(dist(p.N, p.Q), (4 * S) / d),
    fig: draw(p, { s: 'M-N-P-Q-M M-P N-Q' }),
  }
}

/** p. 126, ex. 28: the rhombus from a diagonal and the side (Pythagoras) */
export function rhombusDiagFromSide(rng: Rng): Made {
  const [a, b, z] = triple(rng, ([x, y]) => x < y && y <= 40)
  const BD = 2 * a, AC = 2 * b, S = 2 * a * b
  const p: Pts = { A: [-b, 0], B: [0, -a], C: [b, 0], D: [0, a], O: [0, 0] }
  return {
    text: `În rombul $ABCD$, cu $AC \\cap BD = \\{O\\}$, $AC > BD$, avem $BD = ${BD}$ cm și latura $AB = ${z}$ cm. Calculați: a) lungimea diagonalei $AC$; b) aria rombului $ABCD$; c) distanța de la punctul $D$ la dreapta $AB$.`,
    solution: lines(
      `a) Diagonalele rombului sunt perpendiculare și se înjumătățesc: $OB = ${BD} : 2 = ${a}$ cm. Din teorema lui Pitagora în $AOB$: $OA = \\sqrt{${z}^2 - ${a}^2} = \\sqrt{${b * b}} = ${b}$ cm, deci $AC = 2 \\cdot ${b} = ${AC}$ cm.`,
      `b) $${ar('ABCD')} = \\frac{AC \\cdot BD}{2} = \\frac{${AC} \\cdot ${BD}}{2} = ${S}${cm2}$.`,
      `c) Rombul este paralelogram: $${ar('ABCD')} = AB \\cdot d$, deci $d = ${S} : ${z} = ${num(S, z)}$ cm.`,
    ),
    verify: () => close(dist(p.A, p.B), z) && close(area(p.A, p.B, p.C, p.D), S) && close(lineDist(p.D, p.A, p.B), S / z),
    fig: draw(p, { s: 'A-B-C-D-A A-C B-D', dot: 'O' }),
  }
}

/** p. 127, ex. 50 and p. 133, test 3 ex. 3: the right trapezoid with an angle of 45 degrees, from the bases */
export function rightTrapezoidBases(rng: Rng): Made {
  const c = int(rng, 4, 24)
  if (rng() < 0.5) {
    const h = c, B = 2 * c
    const { p, fig } = rtFig(B, c, h, { ang: ['ABC'] })
    return {
      text: `Trapezul dreptunghic $ABCD$ are $AB \\parallel CD$, $\\angle A = \\angle D = 90^\\circ$ și $\\angle B = 45^\\circ$. Știind că $CD = ${c}$ cm și $AB = 2 \\cdot CD$, aflați: a) înălțimea trapezului; b) aria trapezului.`,
      solution: lines(
        `$AB = 2 \\cdot ${c} = ${B}$ cm. Ducem $CE \\perp AB$, $E \\in AB$: $AE = CD = ${c}$ cm, deci $EB = AB - AE = ${B} - ${c} = ${c}$ cm. Triunghiul $CEB$ este dreptunghic, cu $\\angle B = 45^\\circ$, deci isoscel: $CE = EB = ${c}$ cm.`,
        `a) Înălțimea este $AD = CE = ${c}$ cm.`,
        `b) $${ar('ABCD')} = \\frac{(AB + CD) \\cdot AD}{2} = \\frac{(${B} + ${c}) \\cdot ${c}}{2} = ${fmt((3 * c * c) / 2)}${cm2}$.`,
      ),
      verify: () => close(area(p.A, p.B, p.C, p.D), (3 * c * c) / 2) && close(Math.atan2(p.C[1], B - p.C[0]), Math.PI / 4),
      fig,
    }
  }
  const h = int(rng, 6, 40), B = c + h
  const { p, fig } = rtFig(B, c, h, { ang: ['ABC'] })
  return {
    text: `Trapezul dreptunghic $ABCD$ are $AB \\parallel CD$, $AB = ${B}$ cm, $CD = ${c}$ cm, $\\angle A = \\angle D = 90^\\circ$ și $\\angle B = 45^\\circ$. Calculați: a) înălțimea trapezului; b) aria trapezului; c) aria triunghiului $BCD$.`,
    solution: lines(
      `a) Ducem $CE \\perp AB$, $E \\in AB$: $AE = CD = ${c}$ cm, $EB = ${B} - ${c} = ${h}$ cm. Triunghiul $CEB$ este dreptunghic cu $\\angle B = 45^\\circ$, deci isoscel: $CE = EB = ${h}$ cm; înălțimea este $${h}$ cm.`,
      `b) $${ar('ABCD')} = \\frac{(${B} + ${c}) \\cdot ${h}}{2} = ${fmt(((B + c) * h) / 2)}${cm2}$.`,
      `c) $${at('BCD')} = \\frac{CD \\cdot AD}{2} = \\frac{${c} \\cdot ${h}}{2} = ${fmt((c * h) / 2)}${cm2}$.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), ((B + c) * h) / 2) && close(area(p.B, p.C, p.D), (c * h) / 2) && close(Math.atan2(p.C[1], B - p.C[0]), Math.PI / 4),
    fig,
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-m2000-o-areas', label: 'Perimetre și arii: Mate 2000+ (lecția 10 și problemele aplicate)', topic: 'Geometrie', joins: 'vii-quad-areas',
    forms: {
      1: [unitAreas, perpDiagonals, twoHeightsBook, rightAltitude, isoscelesRight, rectangleDecimal, medianDistance, rectPerimeterFrac],
      2: [angle30Triangle, medianAltitude, midOfMedian, triangleSides, isoscelesDistances, angle15, tilesCount, staircaseTerrain, courtyard, roomTerrace, garden],
      3: [isoscelesMidpoint, squareCut, rectangleDiagAngle, squareDiagonalMid, rectTestRatio, squareFromRectangle, perpMedians, proportionalRect],
    },
  },
  {
    id: 'vii-m2000-o-parallelogram', label: 'Paralelogramul: arii (Mate 2000+)', topic: 'Geometrie', joins: 'vii-parallelogram',
    forms: { 1: [], 2: [parallelogramDiag, parallelogramRight], 3: [] },
  },
  {
    id: 'vii-m2000-o-rhombus', label: 'Rombul: arii (Mate 2000+)', topic: 'Geometrie', joins: 'vii-rhombus',
    forms: { 1: [], 2: [rhombusHeight], 3: [rhombusRatio, rhombusFromTriangle, rhombusDiagFromSide] },
  },
  {
    id: 'vii-m2000-o-trapezoid', label: 'Trapezul: arii (Mate 2000+)', topic: 'Geometrie', joins: 'vii-trapezoid',
    forms: {
      1: [rightTrapezoidArea],
      2: [rightTrapezoid45, orthoTrapezoidMidline],
      3: [rightTrapezoid60, trapezoidFourSides, isoTrapezoidSides, trapezoidMidpointLeg, orthoTrapezoidArea, halfHexagon, bisectorTrapezoid, rightTrapezoidBases],
    },
  },
]
