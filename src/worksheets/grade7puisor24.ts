// Grade VII geometry after the workbook "cu puișorul", photographed by the user on 5 December 2026
// (`clasa7\Culegerea cu puisorul\Geometrie\5 Patrulaterul (p. 53-72)\5.9 Perimetre si arii (p. 67-70)`, answers
// p. 127): lesson 5.9, the perimeters and areas of the triangle, parallelogram, rectangle, rhombus, square and trapezoid.
// One new kind, `vii-quad-areas` (the older `vii-areas` of grade7.ts keeps its bare parallelogram, trapezoid and
// rhombus forms; these are the book's). Levels by the book's stars: ex. 1–14 (*) at level 1; ex. 15–42 (**) at
// level 2; the ** exercises that need Pythagoras or Heron's formula (ex. 19, 22, 23, 37 d, 38, 39, 40, 43, 47–49, 51,
// 52, 55, the longest) at level 3, as the book's answers need them, always with whole lengths.
// Left out: ex. 20 (a yes/no on two equal areas, in triangleArea's spirit), ex. 44 (where to place M, no numbers),
// ex. 45 (one fixed figure of three rectangles), ex. 46 (the area 135√7/4 from Heron with fractions), ex. 54
// (Heron and Pythagoras together on one trapezoid), ex. 56–62 (proofs); the evaluation tests on p. 70–72.
// Book error: ex. 21 (AB = 12, AC = 16, BC = 24 and AD = 2 cm) cannot be: the height on BC of that triangle is
// about 7,1 cm (Heron); its answers BE = 3, CF = 4 follow AD = 2. twoHeights builds the triangle from its numbers.
// Figures: drawn from the statement's numbers; none where the figure is a bare rectangle or square (drawn to scale it
// would show the ratio of the sides), a nameless triangle or trapezoid, or where the height is asked from the area.
// Each form names its exercise.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { frac, gcd, int, pick, rootParts, surd, type Rng } from './tex'
import { close, lines } from './grade7puisor5'
import { foot, mid, plane, type Fig, type Pt } from '../models/figure'

type Pts = Record<string, Pt>
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
/** 12, 7{,}5 */
const fmt = (x: number) => {
  const r = Math.round(x * 100) / 100
  return Number.isInteger(r) ? `${r}` : `${r}`.replace('.', '{,}')
}
/** p/q as a decimal when it has at most two decimals, else as a fraction */
const num = (p: number, q = 1) => (Number.isInteger(Math.round((p * 100) / q * 1e6) / 1e6) ? fmt(p / q) : frac(p, q))
const cm2 = '\\text{ cm}^2'
const ar = (s: string) => `\\mathcal{A}_{${s}}`
const at = (s: string) => `\\mathcal{A}_{\\triangle ${s}}`
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
/** the area of a polygon (shoelace) */
const area = (...q: Pt[]) => Math.abs(q.reduce((s, p, i) => {
  const r = q[(i + 1) % q.length]
  return s + p[0] * r[1] - r[0] * p[1]
}, 0)) / 2
/** a plane figure at most about 130 px high and 170 px wide */
function draw(p: Pts, more: Omit<Fig, 'w' | 'h' | 'p'> = {}): Fig {
  const xs = Object.values(p).map((q) => q[0]), ys = Object.values(p).map((q) => q[1])
  const aspect = (Math.max(...ys) - Math.min(...ys) || 1) / (Math.max(...xs) - Math.min(...xs) || 1)
  return plane(p, Math.round(clamp(20 + 125 / aspect, 48, 170)), more)
}
/** the vertex A of a triangle with B = (0, 0), C = (a, 0), AB = c, AC = b */
const apex = (a: number, b: number, c: number): Pt => {
  const x = (c * c - b * b + a * a) / (2 * a)
  return [x, Math.sqrt(c * c - x * x)]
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
/** the primitive ones, both ways round */
const PRIMITIVE = TRIPLES.filter(([x, y]) => gcd(x, y) === 1)

/** scalene triangles with whole sides and a whole area, not right-angled: [a, b, c, area] */
const HERON: [number, number, number, number][] = []
for (let a = 5; a <= 80; a++) for (let b = a + 1; b <= 80; b++) for (let c = b + 1; c < a + b && c <= 80; c++) {
  if (a * a + b * b === c * c) continue
  const s16 = (a + b + c) * (-a + b + c) * (a - b + c) * (a + b - c)
  const S = Math.round(Math.sqrt(s16) / 4)
  if (16 * S * S === s16) HERON.push([a, b, c, S])
}
/** Heron's formula, written out */
const heronSteps = (names: [string, string, string], sides: [number, number, number], tri: string) => {
  const p = (sides[0] + sides[1] + sides[2]) / 2
  const prod = p * (p - sides[0]) * (p - sides[1]) * (p - sides[2])
  return [
    `Semiperimetrul: $p = \\frac{${names[0]} + ${names[1]} + ${names[2]}}{2} = \\frac{${sides.join(' + ')}}{2} = ${p}$ cm.`,
    `Din formula lui Heron: $${at(tri)} = \\sqrt{p(p - ${names[0]})(p - ${names[1]})(p - ${names[2]})} = \\sqrt{${p} \\cdot ${p - sides[0]} \\cdot ${p - sides[1]} \\cdot ${p - sides[2]}} = \\sqrt{${prod}} = ${Math.round(Math.sqrt(prod))}${cm2}$.`,
  ]
}

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 67, ex. 1, 2, 4 and 14: the area of a triangle from a side and its height, the height back from the area */
export function triangleArea(rng: Rng): Made {
  const v = pick(rng, ['alt', 'right', 'back', 'ratio'] as const)
  if (v === 'alt') {
    const a = int(rng, 4, 30), h = int(rng, 3, 24), e = a * (0.2 + 0.6 * rng()), S = (a * h) / 2
    const p: Pts = { A: [0, 0], B: [a, 0], C: [e, h], E: [e, 0] }
    return {
      text: `Să se afle aria triunghiului $ABC$ care are $AB = ${a}$ cm și $CE = ${h}$ cm, $CE \\perp AB$, $E \\in [AB]$.`,
      solution: `$CE$ este înălțimea corespunzătoare laturii $AB$, deci $${at('ABC')} = \\frac{AB \\cdot CE}{2} = \\frac{${a} \\cdot ${h}}{2} = ${fmt(S)}${cm2}$.`,
      verify: () => close(area(p.A, p.B, p.C), S),
      fig: draw(p, { s: 'A-B-C-A', d: 'C-E', ra: ['CEB'] }),
    }
  }
  if (v === 'right') {
    const a = int(rng, 3, 30), c = int(rng, 3, 30), S = (a * c) / 2
    const p: Pts = { B: [0, 0], C: [a, 0], A: [0, c] }
    return {
      text: `Calculați aria triunghiului $ABC$ care are $\\angle B = 90^\\circ$, $BC = ${a}$ cm și $AB = ${c}$ cm.`,
      solution: `Triunghiul $ABC$ este dreptunghic în $B$, cu catetele $AB$ și $BC$: $${at('ABC')} = \\frac{AB \\cdot BC}{2} = \\frac{${c} \\cdot ${a}}{2} = ${fmt(S)}${cm2}$.`,
      verify: () => close(area(p.A, p.B, p.C), S),
      fig: draw(p, { s: 'A-B-C-A', ra: ['ABC'] }),
    }
  }
  if (v === 'back') {
    const a = int(rng, 3, 30), h = int(rng, 2, 24), S = (a * h) / 2
    return {
      text: `Aflați lungimea înălțimii $AD$, $D \\in BC$, a triunghiului $ABC$, dacă $BC = ${a}$ cm și aria triunghiului este de $${fmt(S)}${cm2}$.`,
      solution: lines(
        `$${at('ABC')} = \\frac{BC \\cdot AD}{2}$, deci $AD = \\frac{2 \\cdot ${at('ABC')}}{BC} = \\frac{2 \\cdot ${fmt(S)}}{${a}} = ${h}$ cm.`,
      ),
      verify: () => close((a * h) / 2, S) && close((2 * S) / a, h),
      noFig: true,
    }
  }
  const [x, y, z] = pick(rng, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]] as const)
  const k = int(rng, 1, Math.floor(150 / (x + y + z))), P = (x + y + z) * k, S = (x * k * y * k) / 2
  return {
    text: `Să se afle aria triunghiului dreptunghic care are perimetrul de ${P} cm, iar laturile sunt direct proporționale cu ${x}, ${y} și ${z}.`,
    solution: lines(
      `Fie $a$, $b$, $c$ lungimile laturilor: $\\frac{a}{${x}} = \\frac{b}{${y}} = \\frac{c}{${z}} = k$, deci $a = ${x}k$, $b = ${y}k$, $c = ${z}k$.`,
      `$${x}k + ${y}k + ${z}k = ${P} \\Rightarrow ${x + y + z}k = ${P} \\Rightarrow k = ${k}$, deci laturile au ${x * k} cm, ${y * k} cm și ${z * k} cm.`,
      `Ipotenuza este latura cea mai mare, ${z * k} cm; catetele au ${x * k} cm și ${y * k} cm, deci $\\mathcal{A} = \\frac{${x * k} \\cdot ${y * k}}{2} = ${fmt(S)}${cm2}$.`,
    ),
    verify: () => (x * k) ** 2 + (y * k) ** 2 === (z * k) ** 2 && P === (x + y + z) * k && close(S, (x * y * k * k) / 2),
    noFig: true,
  }
}

/** p. 67, ex. 6–8: the rectangle, its area and perimeter, a side back from the area, half of it cut by a diagonal */
export function rectangleArea(rng: Rng): Made {
  const v = pick(rng, ['LP', 'width', 'tri', 'half'] as const)
  const l = int(rng, 2, 20), Lg = l + int(rng, 1, 20)
  if (v === 'LP') {
    return {
      text: `Să se afle aria și perimetrul unui dreptunghi cu lungimea de ${Lg} cm și lățimea de ${l} cm.`,
      solution: lines(
        `$\\mathcal{A} = L \\cdot l = ${Lg} \\cdot ${l} = ${Lg * l}${cm2}$.`,
        `$P = 2 \\cdot (L + l) = 2 \\cdot (${Lg} + ${l}) = ${2 * (Lg + l)}$ cm.`,
      ),
      verify: () => close(area([0, 0], [Lg, 0], [Lg, l], [0, l]), Lg * l),
      noFig: true,
    }
  }
  if (v === 'width') {
    return {
      text: `Să se afle lățimea unui dreptunghi care are aria de $${Lg * l}${cm2}$ și lungimea de ${Lg} cm.`,
      solution: `$\\mathcal{A} = L \\cdot l$, deci $l = \\mathcal{A} : L = ${Lg * l} : ${Lg} = ${l}$ cm.`,
      verify: () => close((Lg * l) / Lg, l),
      noFig: true,
    }
  }
  const S = int(rng, 6, 200) / (rng() < 0.3 ? 2 : 1), t = pick(rng, ['ABC', 'ACD', 'ABD', 'BCD'])
  const diag = t === 'ABC' || t === 'ACD' ? 'AC' : 'BD'
  const why = `Diagonala $${diag}$ împarte dreptunghiul în două triunghiuri congruente (au laturile opuse ale dreptunghiului și $${diag}$ comună), deci cu arii egale.`
  return v === 'tri'
    ? {
        text: `Să se afle aria dreptunghiului $ABCD$ dacă aria lui $\\triangle ${t}$ este de $${fmt(S)}${cm2}$.`,
        solution: lines(why, `$${ar('ABCD')} = 2 \\cdot ${at(t)} = 2 \\cdot ${fmt(S)} = ${fmt(2 * S)}${cm2}$.`),
        verify: () => close(area([0, 0], [2, 0], [2, S]) * 2, 2 * S),
        noFig: true,
      }
    : {
        text: `Aria dreptunghiului $ABCD$ este de $${fmt(2 * S)}${cm2}$. Aflați aria triunghiului $${t}$.`,
        solution: lines(why, `$${at(t)} = ${ar('ABCD')} : 2 = ${fmt(2 * S)} : 2 = ${fmt(S)}${cm2}$.`),
        verify: () => close(area([0, 0], [4, 0], [4, S / 2]), S),
        noFig: true,
      }
}

/** p. 67, ex. 10, 11: the square, its area from the side or the perimeter, the perimeter from the area */
export function squareArea(rng: Rng): Made {
  const a = int(rng, 2, 25), b = int(rng, 2, 30), P = 4 * b
  const S = rng() < 0.5 ? int(rng, 4, 40) ** 2 : int(rng, 2, 12) ** 2 * pick(rng, [2, 3, 5, 6, 7])
  const [k, m] = rootParts(S)
  return {
    text: `Calculați: a) aria pătratului cu latura de ${a} cm; b) aria pătratului cu perimetrul de ${P} cm; c) perimetrul pătratului cu aria de $${S}${cm2}$.`,
    solution: lines(
      `a) $\\mathcal{A} = l^2 = ${a}^2 = ${a * a}${cm2}$.`,
      `b) $P = 4l$, deci $l = ${P} : 4 = ${b}$ cm și $\\mathcal{A} = ${b}^2 = ${b * b}${cm2}$.`,
      `c) $l^2 = ${S}$, deci $l = \\sqrt{${S}} = ${surd(k, 1, m)}$ cm și $P = 4l = 4 \\cdot ${surd(k, 1, m)} = ${surd(4 * k, 1, m)}$ cm.`,
    ),
    verify: () => close(4 * k * Math.sqrt(m), 4 * Math.sqrt(S)) && close((P / 4) ** 2, b * b),
    noFig: true,
  }
}

/** p. 67, ex. 9: the parallelogram from a side and its height, and back */
export function parallelogramArea(rng: Rng): Made {
  const a = int(rng, 3, 25), h = int(rng, 2, 20), s = a * (0.15 + 0.5 * rng()), S = a * h
  const p: Pts = { A: [0, 0], B: [a, 0], C: [a + s, h], D: [s, h], M: [s, 0] }
  const fig = draw(p, { s: 'A-B-C-D-A', d: 'D-M', ra: ['DMB'] })
  const v = pick(rng, ['area', 'side', 'height'] as const)
  const known = v === 'area' ? `$AB = ${a}$ cm și $DM = ${h}$ cm` : v === 'side' ? `$DM = ${h}$ cm și aria de $${S}${cm2}$` : `$AB = ${a}$ cm și aria de $${S}${cm2}$`
  const ask = v === 'area' ? 'aria paralelogramului' : v === 'side' ? 'lungimea laturii $AB$' : 'lungimea înălțimii $DM$'
  const end = v === 'area'
    ? `$${ar('ABCD')} = AB \\cdot DM = ${a} \\cdot ${h} = ${S}${cm2}$.`
    : v === 'side'
      ? `$${ar('ABCD')} = AB \\cdot DM$, deci $AB = ${S} : ${h} = ${a}$ cm.`
      : `$${ar('ABCD')} = AB \\cdot DM$, deci $DM = ${S} : ${a} = ${h}$ cm.`
  return {
    text: `Un paralelogram $ABCD$ are $DM \\perp AB$, $M \\in [AB]$, ${known}. Să se afle ${ask}.`,
    solution: lines(`$DM$ este înălțimea corespunzătoare laturii $AB$.`, end),
    verify: () => close(area(p.A, p.B, p.C, p.D), S) && close(dist(p.D, p.M), h),
    fig,
  }
}

/** p. 67, ex. 12, 13: the trapezoid from its midline, the isosceles one with an angle of 45° */
export function trapezoidArea(rng: Rng): Made {
  if (rng() < 0.35) {
    const m = int(rng, 3, 30) + (rng() < 0.2 ? 0.5 : 0), h = int(rng, 2, 20)
    return {
      text: `Să se afle aria trapezului cu lungimea liniei mijlocii de $${fmt(m)}$ cm și înălțimea de $${h}$ cm.`,
      solution: lines(
        `Linia mijlocie a trapezului este semisuma bazelor: $m = \\frac{B + b}{2}$.`,
        `$\\mathcal{A} = \\frac{(B + b) \\cdot h}{2} = m \\cdot h = ${fmt(m)} \\cdot ${h} = ${fmt(m * h)}${cm2}$.`,
      ),
      verify: () => close(((m + 1 + (m - 1)) * h) / 2, m * h),
      noFig: true,
    }
  }
  const d = int(rng, 1, 12), b = int(rng, 2, Math.min(20, 3 * d)), B = b + 2 * d, at45 = pick(rng, ['C', 'D'])
  const p: Pts = { D: [0, 0], C: [B, 0], A: [d, d], B: [d + b, d], E: [d, 0], F: [d + b, 0] }
  const S = ((b + B) * d) / 2
  const [tri, leg, h, foot45] = at45 === 'C' ? ['BFC', 'FC', 'BF', 'FBC'] : ['AED', 'DE', 'AE', 'DAE']
  return {
    text: `Aflați aria trapezului isoscel $ABCD$ cu $AB \\parallel CD$, $AB = ${b}$ cm, $DC = ${B}$ cm și $\\angle ${at45} = 45^\\circ$.`,
    solution: lines(
      `Ducem înălțimile $AE$ și $BF$, $E, F \\in DC$. $ABFE$ este dreptunghi, deci $EF = AB = ${b}$ cm.`,
      `Trapezul este isoscel, deci triunghiurile dreptunghice $AED$ și $BFC$ sunt congruente și $DE = FC = (DC - EF) : 2 = (${B} - ${b}) : 2 = ${d}$ cm.`,
      `În triunghiul $${tri}$, dreptunghic, $\\angle ${foot45} = 90^\\circ - 45^\\circ = 45^\\circ$, deci este isoscel: $${h} = ${leg} = ${d}$ cm.`,
      `$${ar('ABCD')} = \\frac{(AB + DC) \\cdot ${h}}{2} = \\frac{(${b} + ${B}) \\cdot ${d}}{2} = ${fmt(S)}${cm2}$.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), S) && close(dist(p.A, p.D), dist(p.B, p.C)) && close(Math.atan2(p.B[1] - p.C[1], p.C[0] - p.B[0]), Math.PI / 4),
    fig: draw(p, { s: 'A-B-C-D-A', d: 'A-E B-F', ra: ['AED', 'BFC'], ang: [at45 === 'C' ? 'BCD' : 'ADC'] }),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 67–68, ex. 15, 18, 21 (with a triangle that exists), 28: the area written with two sides and their heights */
export function twoHeights(rng: Rng): Made {
  const v = pick(rng, ['ex15', 'ex18', 'ex28'] as const)
  if (v === 'ex28') {
    const [l, Lg, d] = triple(rng, ([x, y]) => x < y && y <= 48)
    const S = l * Lg
    const p: Pts = { A: [0, 0], B: [Lg, 0], C: [Lg, l], D: [0, l] }
    p.H = foot(p.B, p.A, p.C)
    return {
      text: `Aria dreptunghiului $ABCD$ este de $${S}${cm2}$, iar lungimea diagonalei $AC$ este de ${d} cm. Să se afle lungimea înălțimii $BH$ a triunghiului $ABC$, corespunzătoare laturii $AC$.`,
      solution: lines(
        `Diagonala $AC$ împarte dreptunghiul în două triunghiuri congruente, deci $${at('ABC')} = ${S} : 2 = ${S / 2}${cm2}$.`,
        `$${at('ABC')} = \\frac{AC \\cdot BH}{2}$, deci $BH = \\frac{2 \\cdot ${S / 2}}{${d}} = ${num(S, d)}$ cm.`,
      ),
      verify: () => close(dist(p.B, p.H), S / d) && close(dist(p.A, p.C), d),
      fig: draw(p, { s: 'A-B-C-D-A A-C', d: 'B-H', ra: ['BHC'] }),
    }
  }
  // a side, its height and a second side: the second height
  let a = 0, h = 0, c = 0
  for (;;) {
    a = int(rng, 5, 30); h = int(rng, 3, 24); c = int(rng, h + 1, 40)
    if ((a * h * 10) % c === 0 && c * c - h * h < 0.8 * a * a && a * Math.sqrt(c * c - h * h) <= 0.95 * c * c && 4 * h >= a && c !== a) break
  }
  const x = (a * h) / c, S = (a * h) / 2
  if (v === 'ex15') {
    const p: Pts = { A: [0, 0], B: [a, 0], C: [a - Math.sqrt(c * c - h * h), h] }
    p.D = [p.C[0], 0]
    p.E = foot(p.A, p.B, p.C)
    return {
      text: `În triunghiul $ABC$ cu $AB = ${a}$ cm, $BC = ${c}$ cm, $CD = ${h}$ cm, $CD \\perp AB$, $D \\in AB$, calculați înălțimea $AE$, unde $E \\in BC$.`,
      solution: lines(
        `$${at('ABC')} = \\frac{AB \\cdot CD}{2} = \\frac{${a} \\cdot ${h}}{2} = ${fmt(S)}${cm2}$.`,
        `Aceeași arie, cu latura $BC$ și înălțimea $AE$: $${at('ABC')} = \\frac{BC \\cdot AE}{2}$, deci $AE = \\frac{2 \\cdot ${fmt(S)}}{${c}} = ${fmt(x)}$ cm.`,
      ),
      verify: () => close(dist(p.A, p.E), x) && close(dist(p.B, p.C), c) && close(dist(p.C, p.D), h),
      fig: draw(p, { s: 'A-B-C-A', d: 'C-D A-E', ra: ['CDB', 'AEC'] }),
    }
  }
  // ex. 18: AC = a, BB′ = h on AC, AB = c: CC′ = a·h/c
  const p: Pts = { A: [0, 0], C: [a, 0], B: [Math.sqrt(c * c - h * h), h] }
  p["B'"] = [p.B[0], 0]
  p["C'"] = foot(p.C, p.A, p.B)
  return {
    text: `În $\\triangle ABC$ se cunosc $AB = ${c}$ cm, $AC = ${a}$ cm, $BB' \\perp AC$, $B' \\in AC$, $CC' \\perp AB$, $C' \\in AB$ și $BB' = ${h}$ cm. Să se afle $CC'$.`,
    solution: lines(
      `$${at('ABC')} = \\frac{AC \\cdot BB'}{2} = \\frac{${a} \\cdot ${h}}{2} = ${fmt(S)}${cm2}$.`,
      `Și $${at('ABC')} = \\frac{AB \\cdot CC'}{2}$, deci $CC' = \\frac{2 \\cdot ${fmt(S)}}{${c}} = ${fmt(x)}$ cm.`,
    ),
    verify: () => close(dist(p.C, p["C'"]), x) && close(dist(p.A, p.B), c) && close(dist(p.B, p["B'"]), h),
    fig: draw(p, { s: 'A-B-C-A', d: "B-B' C-C'", ra: ["BB'C", "CC'B"] }),
  }
}

/** p. 68, ex. 16: the height AD and the parts of BC, given by ratios */
export function heightRatio(rng: Rng): Made {
  let bd: number, dc: number, h: number, data: string, steps: string[]
  if (rng() < 0.5) {
    const k = int(rng, 2, 6)
    bd = int(rng, 1, Math.floor(40 / k)); dc = (k - 1) * bd; h = int(rng, 2, 25)
    data = `$BD = ${bd}$ cm, $BD$ și $BC$ sunt direct proporționale cu 1 și ${k}, $AD = ${h}$ cm`
    steps = [`$\\frac{BD}{1} = \\frac{BC}{${k}}$, deci $BC = ${k} \\cdot ${bd} = ${k * bd}$ cm.`]
  } else {
    let m = 1, n = 2, u = 1, pc = 25
    for (;;) {
      m = int(rng, 1, 5); n = int(rng, m + 1, 7); u = int(rng, 1, 8); pc = pick(rng, [20, 25, 40, 50, 60, 75, 80])
      if (gcd(m, n) === 1 && ((m + n) * u * pc * 10) % 100 === 0 && (m + n) * u <= 48) break
    }
    bd = m * u; dc = n * u; h = ((m + n) * u * pc) / 100
    const d = (n - m) * u
    data = `$AD$ este egală cu ${pc}% din $BC$, $BD$ și $DC$ sunt direct proporționale cu ${m} și ${n}, iar diferența lor este ${d} cm`
    steps = [
      `$\\frac{BD}{${m}} = \\frac{DC}{${n}} = k$, deci $BD = ${m === 1 ? '' : m}k$, $DC = ${n}k$ și $${n}k - ${m === 1 ? '' : m}k = ${d} \\Rightarrow ${n - m === 1 ? '' : n - m}k = ${d} \\Rightarrow k = ${u}$.`,
      `$BD = ${bd}$ cm, $DC = ${dc}$ cm, $BC = ${bd + dc}$ cm și $AD = \\frac{${pc}}{100} \\cdot ${bd + dc} = ${fmt(h)}$ cm.`,
    ]
  }
  const bc = bd + dc, S = (bc * h) / 2
  const p: Pts = { B: [0, 0], C: [bc, 0], D: [bd, 0], A: [bd, h] }
  return {
    text: `În $\\triangle ABC$ se știe $AD \\perp BC$, $D \\in BC$, ${data}. Să se afle aria triunghiului.`,
    solution: lines(...steps, `$${at('ABC')} = \\frac{BC \\cdot AD}{2} = \\frac{${bc} \\cdot ${fmt(h)}}{2} = ${fmt(S)}${cm2}$.`),
    verify: () => close(area(p.A, p.B, p.C), S) && close(dist(p.A, p.D), h),
    fig: draw(p, { s: 'A-B-C-A', d: 'A-D', ra: ['ADC'] }),
  }
}

/** p. 68–69, ex. 24, 25, 30, 36, 50: the median, the three medians, the diagonals cut a figure into equal areas */
export function equalAreas(rng: Rng): Made {
  const v = pick(rng, ['median', 'centroid', 'centroid50', 'square', 'paral'] as const)
  const s = int(rng, 2, 60) / (rng() < 0.3 ? 2 : 1)
  const tri: Pts = { A: [1 + 3 * rng(), 5 + 2 * rng()], B: [0, 0], C: [8 + 2 * rng(), 0] }
  if (v === 'median') {
    const p: Pts = { ...tri, M: mid(tri.B, tri.C) }
    return {
      text: `În triunghiul $ABC$, $M$ este mijlocul laturii $BC$. Dacă aria triunghiului $ABM$ este $${fmt(s)}${cm2}$, aflați aria triunghiului $ABC$.`,
      solution: lines(
        `Triunghiurile $ABM$ și $AMC$ au bazele $BM = MC$ și aceeași înălțime din $A$, deci au arii egale (mediana $AM$ împarte triunghiul în două triunghiuri de arii egale).`,
        `$${at('ABC')} = 2 \\cdot ${at('ABM')} = 2 \\cdot ${fmt(s)} = ${fmt(2 * s)}${cm2}$.`,
      ),
      verify: () => close(area(p.A, p.B, p.C), 2 * area(p.A, p.B, p.M)),
      fig: draw(p, { s: 'A-B-C-A A-M' }),
    }
  }
  if (v === 'centroid') {
    const p: Pts = { ...tri, M: mid(tri.A, tri.C), N: mid(tri.B, tri.C) }
    p.G = [(p.A[0] + p.B[0] + p.C[0]) / 3, (p.A[1] + p.B[1] + p.C[1]) / 3]
    const r = area(p.A, p.B, p.C) / area(p.A, p.G, p.M)
    return {
      text: `În triunghiul $ABC$, $M$ și $N$ sunt mijloacele laturilor $AC$ și, respectiv, $BC$, iar $G$ este centrul de greutate. Dacă $${at('AGM')} = ${fmt(s)}${cm2}$, calculați: a) $${at('ABC')}$; b) $${at('BGC')}$; c) $${at('BGN')}$.`,
      solution: lines(
        `$BM$ și $AN$ sunt mediane și se intersectează în $G$. Cele trei mediane împart triunghiul în 6 triunghiuri de arii egale, iar $AGM$ și $BGN$ sunt două dintre ele.`,
        `a) $${at('ABC')} = 6 \\cdot ${fmt(s)} = ${fmt(6 * s)}${cm2}$.`,
        `b) Triunghiul $BGC$ este format din două dintre ele, $BGN$ și $NGC$: $${at('BGC')} = 2 \\cdot ${fmt(s)} = ${fmt(2 * s)}${cm2}$.`,
        `c) $${at('BGN')} = ${at('AGM')} = ${fmt(s)}${cm2}$.`,
      ),
      verify: () => close(r, 6) && close(area(p.B, p.G, p.C) / area(p.A, p.G, p.M), 2) && close(area(p.B, p.G, p.N), area(p.A, p.G, p.M)),
      fig: draw(p, { s: 'A-B-C-A B-M A-N', dot: 'G' }),
    }
  }
  if (v === 'centroid50') {
    const S = 2 * s
    const p: Pts = { ...tri, M: mid(tri.B, tri.C) }
    p.G = [(p.A[0] + p.B[0] + p.C[0]) / 3, (p.A[1] + p.B[1] + p.C[1]) / 3]
    return {
      text: `Fie triunghiul $ABC$, $G$ centrul lui de greutate și $M$ mijlocul laturii $BC$. Dacă $${at('ABG')} = ${fmt(S)}${cm2}$, aflați aria triunghiului $ABC$ și aria triunghiului $BGM$.`,
      solution: lines(
        `Cele trei mediane împart triunghiul în 6 triunghiuri de arii egale; $ABG$ este format din două dintre ele, deci fiecare are $${fmt(S)} : 2 = ${fmt(s)}${cm2}$.`,
        `$${at('ABC')} = 3 \\cdot ${at('ABG')} = 3 \\cdot ${fmt(S)} = ${fmt(3 * S)}${cm2}$, iar $BGM$ este unul dintre cele 6: $${at('BGM')} = ${fmt(s)}${cm2}$.`,
      ),
      verify: () => close(area(p.A, p.B, p.C), 3 * area(p.A, p.B, p.G)) && close(area(p.B, p.G, p.M) * 2, area(p.A, p.B, p.G)),
      fig: draw(p, { s: 'A-B-C-A A-M', d: 'B-G', dot: 'G' }),
    }
  }
  const sq = v === 'square'
  const p: Pts = sq ? { A: [0, 0], B: [4, 0], C: [4, 4], D: [0, 4] } : { A: [0, 0], B: [6, 0], C: [8, 3.5], D: [2, 3.5] }
  p.O = mid(p.A, p.C)
  const t = sq ? pick(rng, ['ABO', 'BCO']) : pick(rng, ['ADO', 'ABO', 'CDO'])
  const back = rng() < 0.35
  const fig = draw(p, { s: 'A-B-C-D-A A-C B-D', dot: 'O' })
  const name = sq ? 'pătratul' : 'paralelogramul'
  const why = `Diagonalele ${sq ? 'pătratului' : 'paralelogramului'} se înjumătățesc, deci $AO$ este mediană în triunghiul $ABD$ și $CO$ în triunghiul $CBD$: $${at('ABO')} = ${at('ADO')}$ și $${at('CBO')} = ${at('CDO')}$. Diagonala $BD$ împarte ${name} în două triunghiuri congruente, deci toate cele 4 triunghiuri au arii egale.`
  return back
    ? {
        text: `În ${name} $ABCD$, $AC \\cap BD = \\{O\\}$. Dacă $${ar('ABCD')} = ${fmt(4 * s)}${cm2}$, aflați aria triunghiului $${t}$.`,
        solution: lines(why, `$${at(t)} = ${ar('ABCD')} : 4 = ${fmt(4 * s)} : 4 = ${fmt(s)}${cm2}$.`),
        verify: () => close(area(p.A, p.B, p.C, p.D), 4 * area(...([...t].map((n) => p[n]) as [Pt, Pt, Pt]))),
        fig,
      }
    : {
        text: `În ${name} $ABCD$, fie $O$ intersecția diagonalelor. Aflați $${ar('ABCD')}$ dacă $${at(t)} = ${fmt(s)}${cm2}$.`,
        solution: lines(why, `$${ar('ABCD')} = 4 \\cdot ${at(t)} = 4 \\cdot ${fmt(s)} = ${fmt(4 * s)}${cm2}$.`),
        verify: () => close(area(p.A, p.B, p.C, p.D), 4 * area(...([...t].map((n) => p[n]) as [Pt, Pt, Pt]))),
        fig,
      }
}

const PCTS: [string, number, number][] = [['10\\%', 1, 10], ['20\\%', 1, 5], ['25\\%', 1, 4], ['33{,}(3)\\%', 1, 3], ['40\\%', 2, 5], ['50\\%', 1, 2], ['60\\%', 3, 5]]
/** p. 68, ex. 26, 27, 32, 33: rectangles given by percents, units, an area */
export function rectangleWords(rng: Rng): Made {
  const v = pick(rng, ['pctP', 'units', 'dm2', 'pctA', 'change'] as const)
  if (v === 'pctP') {
    const pc = pick(rng, [20, 25, 30, 40, 50, 60, 75, 80]), st = 100 / gcd(pc, 100)
    const Lg = st * int(rng, Math.ceil(5 / st), Math.floor(60 / st)), l = (Lg * pc) / 100, P = 2 * (Lg + l)
    return {
      text: `Aflați aria dreptunghiului cu perimetrul de ${P} cm și cu lățimea ${pc}% din lungime.`,
      solution: lines(
        `$L + l = P : 2 = ${P / 2}$ cm și $l = \\frac{${pc}}{100} \\cdot L$, deci $L + \\frac{${pc}}{100} \\cdot L = ${P / 2} \\Rightarrow \\frac{${100 + pc}}{100} \\cdot L = ${P / 2} \\Rightarrow L = ${Lg}$ cm.`,
        `$l = ${P / 2} - ${Lg} = ${l}$ cm și $\\mathcal{A} = L \\cdot l = ${Lg} \\cdot ${l} = ${Lg * l}${cm2}$.`,
      ),
      verify: () => close(l, (pc / 100) * Lg) && close(2 * (Lg + l), P) && Number.isInteger(l),
      noFig: true,
    }
  }
  if (v === 'units') {
    const l = int(rng, 2, 9), Lg = int(rng, l + 1, 9)
    return {
      text: `Să se afle aria și perimetrul dreptunghiului cu laturile $l = ${l}$ cm și $L = 0{,}${Lg}$ dm.`,
      solution: lines(
        `$L = 0{,}${Lg}$ dm $= ${Lg}$ cm.`,
        `$\\mathcal{A} = L \\cdot l = ${Lg} \\cdot ${l} = ${Lg * l}${cm2}$ și $P = 2 \\cdot (${Lg} + ${l}) = ${2 * (Lg + l)}$ cm.`,
      ),
      verify: () => close(Lg / 10 * 10 * l, Lg * l),
      noFig: true,
    }
  }
  if (v === 'dm2') {
    let l = 2, Lg = 3
    do { l = int(rng, 2, 9); Lg = int(rng, l + 1, 11) } while (Lg * l < 10 || Lg * l >= 100)
    const S = Lg * l
    return {
      text: `Să se afle perimetrul unui dreptunghi care are aria de $0{,}${S}\\text{ dm}^2$ și lățimea $l = ${l}$ cm.`,
      solution: lines(
        `$1\\text{ dm}^2 = 100${cm2}$, deci $\\mathcal{A} = 0{,}${S}\\text{ dm}^2 = ${S}${cm2}$.`,
        `$L = \\mathcal{A} : l = ${S} : ${l} = ${Lg}$ cm și $P = 2 \\cdot (L + l) = 2 \\cdot (${Lg} + ${l}) = ${2 * (Lg + l)}$ cm.`,
      ),
      verify: () => close((S / 100) * 100, Lg * l) && Lg > l,
      noFig: true,
    }
  }
  if (v === 'pctA') {
    const pc = pick(rng, [20, 25, 40, 50, 60, 75, 80]), st = 100 / gcd(pc, 100)
    const Lg = st * int(rng, 1, Math.floor(40 / st)) / (rng() < 0.3 && st === 4 ? 2 : 1), l = (Lg * pc) / 100, S = Lg * l
    const f = frac(pc, 100)
    return {
      text: `Să se afle perimetrul unui dreptunghi care are aria de $${fmt(S)}${cm2}$ și $l = ${pc}\\%$ din $L$.`,
      solution: lines(
        `$l = ${f} \\cdot L$, deci $\\mathcal{A} = L \\cdot l = ${f} \\cdot L^2 = ${fmt(S)} \\Rightarrow L^2 = ${fmt(S)} \\cdot ${frac(100, pc)} = ${fmt(Lg * Lg)} \\Rightarrow L = ${fmt(Lg)}$ cm.`,
        `$l = ${f} \\cdot ${fmt(Lg)} = ${fmt(l)}$ cm și $P = 2 \\cdot (${fmt(Lg)} + ${fmt(l)}) = ${fmt(2 * (Lg + l))}$ cm.`,
      ),
      verify: () => close(Lg * l, S) && close(l, (pc / 100) * Lg) && l >= 1,
      noFig: true,
    }
  }
  // ex. 27: l grows by inc, L shrinks by dec, the perimeter stays: inc·l = dec·L
  let inc = PCTS[0], dec = PCTS[0]
  do { inc = pick(rng, PCTS); dec = pick(rng, PCTS) } while (inc[1] / inc[2] <= dec[1] / dec[2])
  const [u0, v0] = [inc[1] * dec[2], inc[2] * dec[1]], g = gcd(u0, v0), u = u0 / g, w = v0 / g // L : l = u : w
  const t = int(rng, 1, Math.max(1, Math.floor(30 / u))), l = w * t, Lg = u * t, S = Lg * l
  const fi = frac(inc[1], inc[2]), fd = frac(dec[1], dec[2]), r = frac(u, w)
  return {
    text: `Să se afle lungimile laturilor unui dreptunghi cu aria de $${S}${cm2}$, știind că dacă mărim lățimea cu $${inc[0]}$ și micșorăm lungimea cu $${dec[0]}$, perimetrul rămâne neschimbat.`,
    solution: lines(
      `$${inc[0]} = ${fi}$, $${dec[0]} = ${fd}$. Perimetrul rămâne același, deci și semiperimetrul: $l + ${fi} l + L - ${fd} L = l + L \\Rightarrow ${fi} l = ${fd} L \\Rightarrow L = ${r} l$.`,
      `$\\mathcal{A} = L \\cdot l = ${r} l^2 = ${S} \\Rightarrow l^2 = ${S} \\cdot ${frac(w, u)} = ${l * l} \\Rightarrow l = ${l}$ cm, iar $L = ${r} \\cdot ${l} = ${Lg}$ cm.`,
    ),
    verify: () => close(l * (1 + inc[1] / inc[2]) + Lg * (1 - dec[1] / dec[2]), l + Lg) && close(Lg * l, S) && Lg > l,
    noFig: true,
  }
}

/** the parallelogram with AB = a, AD = b and the height h on DC, from A (M ∈ [DC]); AN ⊥ BC */
const leaning = (a: number, b: number, h: number) => {
  const s = -Math.sqrt(b * b - h * h)
  const p: Pts = { A: [0, 0], B: [a, 0], C: [a + s, h], D: [s, h], M: [0, h] }
  p.N = foot(p.A, p.B, p.C)
  return p
}
const fits = (a: number, b: number, h: number) => h < b && Math.sqrt(b * b - h * h) < 0.85 * a && (a * Math.sqrt(b * b - h * h)) / (b * b) < 0.9
/** p. 68–69, ex. 29, 31, 34 c, 35: the parallelogram and its two heights */
export function parallelogramHeights(rng: Rng): Made {
  const v = pick(rng, ['31a', '31b', '31c', '31d', '34c', '29', '35'] as const)
  const intro = `Fie $ABCD$ un paralelogram cu $AM \\perp DC$, $M \\in [DC]$, $AN \\perp BC$, $N \\in [BC]$.`
  const twice = `$${ar('ABCD')} = DC \\cdot AM = BC \\cdot AN$ (latura înmulțită cu înălțimea corespunzătoare ei).`
  if (v === '34c') {
    let a = 0, b = 0
    do { b = 2 * int(rng, 1, 12); a = int(rng, 3, 30) } while (b * Math.cos(Math.PI / 6) >= 0.85 * a)
    const p = leaning(a, b, b / 2), S = (a * b) / 2
    delete p.N
    return {
      text: `Fie $ABCD$ un paralelogram și $AM \\perp DC$, $M \\in [DC]$. Dacă $AD = ${b}$ cm, $DC = ${a}$ cm și $\\angle D = 30^\\circ$, aflați aria paralelogramului.`,
      solution: lines(
        `În triunghiul $AMD$, dreptunghic în $M$, cateta $AM$ se opune unghiului de $30^\\circ$, deci $AM = AD : 2 = ${b / 2}$ cm.`,
        `$${ar('ABCD')} = DC \\cdot AM = ${a} \\cdot ${b / 2} = ${S}${cm2}$.`,
      ),
      verify: () => close(area(p.A, p.B, p.C, p.D), S) && close(dist(p.A, p.D), b),
      fig: draw(p, { s: 'A-B-C-D-A', d: 'A-M', ra: ['AMC'], ang: ['ADC'] }),
    }
  }
  if (v === '29') {
    const pc = pick(rng, [20, 25, 40, 50])
    const h = (pc === 40 ? 2 : 1) * int(rng, 1, Math.floor(12 / (pc === 40 ? 2 : 1))), ab = (h * 100) / pc
    const p: Pts = { A: [0, 0], B: [ab, 0], C: [ab + h, h], D: [h, h], M: [h, 0] }
    return {
      text: `În paralelogramul $ABCD$ se știe că $\\angle DAB = 45^\\circ$. Dacă $DM \\perp AB$, $M \\in [AB]$, $AM$ este ${pc}% din $AB$ și $DM = ${h}$ cm, să se afle aria paralelogramului.`,
      solution: lines(
        `Triunghiul $AMD$ este dreptunghic în $M$, cu $\\angle DAM = 45^\\circ$, deci $\\angle ADM = 45^\\circ$ și este isoscel: $AM = DM = ${h}$ cm.`,
        `$\\frac{${pc}}{100} \\cdot AB = ${h} \\Rightarrow AB = ${ab}$ cm.`,
        `$${ar('ABCD')} = AB \\cdot DM = ${ab} \\cdot ${h} = ${ab * h}${cm2}$.`,
      ),
      verify: () => close(area(p.A, p.B, p.C, p.D), ab * h) && close(dist(p.A, p.M), (pc / 100) * ab),
      fig: draw(p, { s: 'A-B-C-D-A', d: 'D-M', ra: ['DMB'], ang: ['BAD'] }),
    }
  }
  if (v === '35') {
    const a = 2 * int(rng, 1, 15), S = (a * a) / 2
    const p: Pts = { A: [0, 0], B: [a, 0], C: [a / 2, a / 2], D: [-a / 2, a / 2], H: [a / 2, 0] }
    return {
      text: `Să se afle aria unui paralelogram $ABCD$ în care știm că $AC \\perp CB$, $AB = ${a}$ cm și $\\angle D = 45^\\circ$.`,
      solution: lines(
        `$\\angle ABC = \\angle D = 45^\\circ$ (unghiuri opuse ale paralelogramului). Triunghiul $ACB$ este dreptunghic în $C$, cu $\\angle B = 45^\\circ$, deci isoscel.`,
        `Ducem $CH \\perp AB$, $H \\in AB$: în triunghiul isoscel $ACB$ înălțimea $CH$ este și mediană, iar mediana corespunzătoare ipotenuzei este jumătate din ipotenuză: $CH = AB : 2 = ${a / 2}$ cm.`,
        `$${ar('ABCD')} = AB \\cdot CH = ${a} \\cdot ${a / 2} = ${S}${cm2}$.`,
      ),
      verify: () => close(area(p.A, p.B, p.C, p.D), S) && close((p.A[0] - p.C[0]) * (p.B[0] - p.C[0]) + (p.A[1] - p.C[1]) * (p.B[1] - p.C[1]), 0),
      fig: draw(p, { s: 'A-B-C-D-A A-C', d: 'C-H', ra: ['ACB', 'CHB'] }),
    }
  }
  // ex. 31: one parallelogram, read four ways
  let a = 0, b = 0, h = 0, k = 2
  for (;;) {
    a = int(rng, 3, 24); b = int(rng, 3, 24); h = int(rng, 2, 20); k = int(rng, 2, 3)
    if (v === '31d') b = k * a
    if (!fits(a, b, h)) continue
    if ((v === '31b' || v === '31c') && (a * h * 10) % b !== 0) continue
    if (v === '31c' && !Number.isInteger((a * h) / b)) continue
    break
  }
  const S = a * h, an = (a * h) / b, P = 2 * (a + b)
  const p = leaning(a, b, h)
  const fig = draw(p, { s: 'A-B-C-D-A', d: 'A-M A-N', ra: ['AMC', 'ANC'] })
  const ok = () => close(area(p.A, p.B, p.C, p.D), S) && close(dist(p.A, p.N), an) && close(dist(p.A, p.M), h)
  if (v === '31a') {
    return {
      text: `${intro} Știind că $AB = ${a}$ cm și $AM = ${h}$ cm, aflați aria paralelogramului.`,
      solution: lines(`$DC = AB = ${a}$ cm (laturi opuse).`, `$${ar('ABCD')} = DC \\cdot AM = ${a} \\cdot ${h} = ${S}${cm2}$.`),
      verify: ok, fig,
    }
  }
  if (v === '31b') {
    return {
      text: `${intro} Știind că aria paralelogramului este de $${S}${cm2}$ și $AD = ${b}$ cm, aflați $AN$.`,
      solution: lines(`$BC = AD = ${b}$ cm (laturi opuse).`, twice, `$AN = ${ar('ABCD')} : BC = ${S} : ${b} = ${fmt(an)}$ cm.`),
      verify: ok, fig,
    }
  }
  if (v === '31c') {
    return {
      text: `${intro} Știind că aria $ABCD$ este de $${S}${cm2}$, $DC = ${a}$ cm și $AN = ${an}$ cm, aflați perimetrul paralelogramului.`,
      solution: lines(twice, `$BC = ${ar('ABCD')} : AN = ${S} : ${an} = ${b}$ cm.`, `$P_{ABCD} = 2 \\cdot (DC + BC) = 2 \\cdot (${a} + ${b}) = ${P}$ cm.`),
      verify: () => ok() && close(dist(p.B, p.C), b),
      fig,
    }
  }
  return {
    text: `${intro} Știind că perimetrul este de ${P} cm, $AD = ${k} \\cdot DC$ și $AM = ${h}$ cm, aflați aria paralelogramului.`,
    solution: lines(
      `$P_{ABCD} = 2 \\cdot (DC + AD) = 2 \\cdot (DC + ${k} \\cdot DC) = ${2 * (k + 1)} \\cdot DC = ${P}$, deci $DC = ${a}$ cm.`,
      `$${ar('ABCD')} = DC \\cdot AM = ${a} \\cdot ${h} = ${S}${cm2}$.`,
    ),
    verify: () => ok() && close(dist(p.A, p.D), k * dist(p.D, p.C)),
    fig,
  }
}

/** p. 69, ex. 37 a)–c): the rhombus, from its diagonals, a height, an angle of 30° */
export function rhombusArea(rng: Rng): Made {
  const v = pick(rng, ['diag', 'height', '30'] as const)
  if (v === 'diag') {
    const d1 = int(rng, 3, 30), d2 = int(rng, 3, 30)
    const p: Pts = { A: [-d1 / 2, 0], C: [d1 / 2, 0], B: [0, -d2 / 2], D: [0, d2 / 2], O: [0, 0] }
    return {
      text: `Fie $ABCD$ un romb cu $AC = ${d1}$ cm și $BD = ${d2}$ cm. Aflați aria rombului.`,
      solution: `Aria rombului este semiprodusul lungimilor diagonalelor: $${ar('ABCD')} = \\frac{AC \\cdot BD}{2} = \\frac{${d1} \\cdot ${d2}}{2} = ${fmt((d1 * d2) / 2)}${cm2}$.`,
      verify: () => close(area(p.A, p.B, p.C, p.D), (d1 * d2) / 2),
      fig: draw(p, { s: 'A-B-C-D-A', d: 'A-C B-D', ra: ['COD'] }),
    }
  }
  const a = v === '30' ? 2 * int(rng, 1, 15) : int(rng, 4, 30)
  const h = v === '30' ? a / 2 : int(rng, Math.ceil(a / 3), a - 1)
  const p: Pts = { A: [0, 0], B: [a, 0], D: [Math.sqrt(a * a - h * h), h] }
  p.C = [p.B[0] + p.D[0], h]
  p.M = [p.D[0], 0]
  const S = a * h
  const fig = draw(p, { s: 'A-B-C-D-A', d: 'D-M', ra: ['DMB'], ...(v === '30' ? { ang: ['BAD'] } : {}) })
  return v === 'height'
    ? {
        text: `Fie $ABCD$ un romb și $DM \\perp AB$, $M \\in [AB]$. Aflați aria și perimetrul rombului dacă $DM = ${h}$ cm și $DC = ${a}$ cm.`,
        solution: lines(
          `Rombul are toate laturile congruente: $AB = DC = ${a}$ cm, iar $DM$ este înălțimea corespunzătoare laturii $AB$.`,
          `$${ar('ABCD')} = AB \\cdot DM = ${a} \\cdot ${h} = ${S}${cm2}$ și $P_{ABCD} = 4 \\cdot ${a} = ${4 * a}$ cm.`,
        ),
        verify: () => close(area(p.A, p.B, p.C, p.D), S) && close(dist(p.D, p.C), a) && close(dist(p.A, p.D), a),
        fig,
      }
    : {
        text: `Fie $ABCD$ un romb și $DM \\perp AB$, $M \\in [AB]$. Aflați lungimea lui $DM$ și aria rombului dacă $\\angle A = 30^\\circ$ și $AD = ${a}$ cm.`,
        solution: lines(
          `În triunghiul $AMD$, dreptunghic în $M$, cateta $DM$ se opune unghiului de $30^\\circ$, deci $DM = AD : 2 = ${h}$ cm.`,
          `$AB = AD = ${a}$ cm și $${ar('ABCD')} = AB \\cdot DM = ${a} \\cdot ${h} = ${S}${cm2}$.`,
        ),
        verify: () => close(area(p.A, p.B, p.C, p.D), S) && close(dist(p.D, p.M), h) && close(Math.atan2(p.D[1], p.D[0]), Math.PI / 6),
        fig,
      }
}

/** p. 69, ex. 41, 42, 53: trapezoids whose bases come from the area or the perimeter */
export function trapezoidWords(rng: Rng): Made {
  const v = pick(rng, ['41', '42', '53'] as const)
  if (v === '41') {
    const b = int(rng, 2, 20), e = int(rng, 1, 8), h = int(rng, 2, 15), B = b + 2 * e, S = ((b + B) * h) / 2
    const p: Pts = { D: [0, 0], C: [B, 0], A: [e, h], B: [e + b, h], E: [e, 0] }
    return {
      text: `Să se afle bazele trapezului isoscel $ABCD$, $AB \\parallel CD$, $AE \\perp DC$, $E \\in [DC]$, dacă se știe că $AE = ${h}$ cm, aria trapezului este de $${fmt(S)}${cm2}$ și $ED = ${e}$ cm.`,
      solution: lines(
        `$${ar('ABCD')} = \\frac{(AB + DC) \\cdot AE}{2}$, deci $AB + DC = \\frac{2 \\cdot ${fmt(S)}}{${h}} = ${b + B}$ cm.`,
        `Ducem și $BF \\perp DC$, $F \\in [DC]$. $ABFE$ este dreptunghi, deci $EF = AB$, iar trapezul fiind isoscel, $FC = ED = ${e}$ cm: $DC = AB + ${2 * e}$.`,
        `$AB + AB + ${2 * e} = ${b + B} \\Rightarrow 2 \\cdot AB = ${2 * b} \\Rightarrow AB = ${b}$ cm, iar $DC = ${b} + ${2 * e} = ${B}$ cm.`,
      ),
      verify: () => close(area(p.A, p.B, p.C, p.D), S) && close(dist(p.A, p.D), dist(p.B, p.C)) && close(dist(p.E, p.D), e),
      fig: draw(p, { s: 'A-B-C-D-A', d: 'A-E', ra: ['AEC'] }),
    }
  }
  if (v === '42') {
    const a = int(rng, 2, 20), h = int(rng, 2, 20), S = (3 * a * h) / 2
    const p: Pts = { A: [0, h], B: [a, h], D: [0, 0], C: [2 * a, 0], E: [a, 0] }
    return {
      text: `Să se afle aria trapezului dreptunghic $ABCD$ în care $AB \\parallel CD$, $\\angle A = 90^\\circ$, $AB = ${a}$ cm, $AD = ${h}$ cm, dacă $BE \\perp DC$, $E \\in [CD]$ și $E$ este mijlocul lui $[CD]$.`,
      solution: lines(
        `$\\angle A = \\angle D = \\angle BED = 90^\\circ$, deci $ABED$ este dreptunghi și $DE = AB = ${a}$ cm.`,
        `$E$ este mijlocul lui $CD$, deci $DC = 2 \\cdot ${a} = ${2 * a}$ cm, iar înălțimea trapezului este $AD = ${h}$ cm.`,
        `$${ar('ABCD')} = \\frac{(AB + DC) \\cdot AD}{2} = \\frac{(${a} + ${2 * a}) \\cdot ${h}}{2} = ${fmt(S)}${cm2}$.`,
      ),
      verify: () => close(area(p.A, p.B, p.C, p.D), S) && close(dist(p.D, p.E), dist(p.E, p.C)),
      fig: draw(p, { s: 'A-B-C-D-A', d: 'B-E', ra: ['BEC', 'DAB'] }),
    }
  }
  const [h, pr, c] = triple(rng, ([x, y]) => x <= 30 && y <= 30)
  const ab = int(rng, 2, 20), cd = ab + pr, P = ab + cd + h + c, S = ((ab + cd) * h) / 2
  const p: Pts = { A: [0, h], B: [ab, h], D: [0, 0], C: [cd, 0] }
  return {
    text: `Să se calculeze aria trapezului $ABCD$ dreptunghic ($AB \\parallel CD$), $\\angle A = \\angle D = 90^\\circ$, știind că $AD = ${h}$ cm, $BC = ${c}$ cm și $P_{ABCD} = ${P}$ cm.`,
    solution: lines(
      `$AB + CD = P_{ABCD} - AD - BC = ${P} - ${h} - ${c} = ${ab + cd}$ cm.`,
      `$AD \\perp AB$ și $AD \\perp DC$, deci $AD$ este înălțimea trapezului: $${ar('ABCD')} = \\frac{(AB + CD) \\cdot AD}{2} = \\frac{${ab + cd} \\cdot ${h}}{2} = ${fmt(S)}${cm2}$.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D), S) && close(dist(p.B, p.C), c) && close(dist(p.A, p.B) + dist(p.B, p.C) + dist(p.C, p.D) + dist(p.D, p.A), P),
    fig: draw(p, { s: 'A-B-C-D-A', ra: ['DAB', 'ADC'] }),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 68–69, ex. 23 c), 43, 49, 51: Heron's formula; the heights, a median, a parallelogram */
export function heronArea(rng: Rng): Made {
  const v = pick(rng, ['43', '49', '51'] as const)
  if (v === '51') {
    const [x, y, z, T] = pick(rng, HERON.filter(([, , c]) => c <= 60))
    // AB, AD = BC, BD: any order of the three sides
    const [ab, ad, bd] = pick(rng, [[x, y, z], [y, x, z], [x, z, y], [z, x, y], [y, z, x], [z, y, x]])
    const S = 2 * T
    const D = apex(ab, bd, ad) // with A at the origin and B on the axis: AD = ad, BD = bd
    const p: Pts = { A: [0, 0], B: [ab, 0], D, C: [ab + D[0], D[1]] }
    return {
      text: `Aflați aria paralelogramului $ABCD$ și lungimile înălțimilor lui dacă $AB = ${ab}$ cm, $BC = ${ad}$ cm și $BD = ${bd}$ cm.`,
      solution: lines(
        `$AD = BC = ${ad}$ cm. Diagonala $BD$ împarte paralelogramul în două triunghiuri congruente, $ABD$ și $CDB$.`,
        ...heronSteps(['AB', 'AD', 'BD'], [ab, ad, bd], 'ABD'),
        `$${ar('ABCD')} = 2 \\cdot ${T} = ${S}${cm2}$.`,
        `Înălțimea corespunzătoare laturii $AB$: $h_1 = ${ar('ABCD')} : AB = ${S} : ${ab} = ${num(S, ab)}$ cm; cea corespunzătoare laturii $BC$: $h_2 = ${S} : ${ad} = ${num(S, ad)}$ cm.`,
      ),
      verify: () => close(area(p.A, p.B, p.C, p.D), S) && close(dist(p.B, p.D), bd) && close(dist(p.A, p.D), ad),
      fig: draw(p, { s: 'A-B-C-D-A B-D' }),
    }
  }
  const [x, y, z, S] = pick(rng, HERON)
  const [a, b, c] = pick(rng, [[x, y, z], [y, x, z], [x, z, y], [z, x, y], [y, z, x], [z, y, x]]) // BC, AC, AB
  const p: Pts = { B: [0, 0], C: [a, 0], A: apex(a, b, c) }
  const heron = heronSteps(['AB', 'AC', 'BC'], [c, b, a], 'ABC')
  if (v === '43') {
    return {
      text: `În triunghiul $ABC$ se cunosc $AB = ${c}$ cm, $AC = ${b}$ cm și $BC = ${a}$ cm. Să se afle aria și lungimile înălțimilor triunghiului.`,
      solution: lines(
        ...heron,
        `Aria este semiprodusul dintre o latură și înălțimea corespunzătoare ei, deci fiecare înălțime este dublul ariei împărțit la latura ei:`,
        `înălțimea din $A$: $\\frac{2 \\cdot ${S}}{${a}} = ${num(2 * S, a)}$ cm; din $B$: $\\frac{2 \\cdot ${S}}{${b}} = ${num(2 * S, b)}$ cm; din $C$: $\\frac{2 \\cdot ${S}}{${c}} = ${num(2 * S, c)}$ cm.`,
      ),
      verify: () => close(area(p.A, p.B, p.C), S) && close(p.A[1], (2 * S) / a) && close(dist(p.B, foot(p.B, p.A, p.C)), (2 * S) / b),
      fig: draw(p, { s: 'A-B-C-A' }),
    }
  }
  p.M = mid(p.B, p.C)
  return {
    text: `Fie triunghiul $ABC$ cu $AB = ${c}$ cm, $AC = ${b}$ cm, $BC = ${a}$ cm și $M$ mijlocul laturii $BC$. Aflați ariile triunghiurilor: a) $ABC$; b) $ABM$; c) $AMC$.`,
    solution: lines(
      `a) ${heron.join(' ')}`,
      `b) $AM$ este mediană, deci împarte triunghiul în două triunghiuri de arii egale: $${at('ABM')} = ${S} : 2 = ${fmt(S / 2)}${cm2}$.`,
      `c) $${at('AMC')} = ${at('ABM')} = ${fmt(S / 2)}${cm2}$.`,
    ),
    verify: () => close(area(p.A, p.B, p.C), S) && close(area(p.A, p.B, p.M), S / 2) && close(area(p.A, p.M, p.C), S / 2),
    fig: draw(p, { s: 'A-B-C-A A-M' }),
  }
}

/** p. 68–69, ex. 23 a), 47, 48: the isosceles triangle, its height by Pythagoras */
export function isoscelesArea(rng: Rng): Made {
  const v = pick(rng, ['23a', '47', '48'] as const)
  if (v === '48') {
    const [x, y, z] = pick(rng, PRIMITIVE.filter(([, , c]) => c <= 30))
    const q = pick(rng, [2, 3, 4, 5, 6, 8, 9, 12]), [k, m] = rootParts(q), S = x * y * q
    const p: Pts = { B: [-x, 0], C: [x, 0], A: [0, y], D: [0, 0] }
    const t = surd(k, 1, m)
    return {
      text: `Aflați perimetrul $\\triangle ABC$ dacă laturile sunt direct proporționale cu ${z}, ${z}, ${2 * x} și are aria de $${S}${cm2}$.`,
      solution: lines(
        `Fie $AB = AC = ${z}t$ și $BC = ${2 * x}t$; triunghiul este isoscel. Înălțimea $AD$, $D \\in BC$, este și mediană: $BD = ${x === 1 ? '' : x}t$.`,
        `În triunghiul $ABD$, dreptunghic în $D$, din teorema lui Pitagora: $AD^2 = (${z}t)^2 - (${x === 1 ? '' : x}t)^2 = ${y * y}t^2$, deci $AD = ${y === 1 ? '' : y}t$.`,
        `$${at('ABC')} = \\frac{BC \\cdot AD}{2} = \\frac{${2 * x}t \\cdot ${y}t}{2} = ${x * y}t^2 = ${S} \\Rightarrow t^2 = ${q} \\Rightarrow t = ${t}$.`,
        `$P_{\\triangle ABC} = ${2 * z + 2 * x}t = ${surd((2 * z + 2 * x) * k, 1, m)}$ cm.`,
      ),
      verify: () => close(area(p.A, p.B, p.C) * q, S) && close((2 * z + 2 * x) * Math.sqrt(q), (2 * z + 2 * x) * k * Math.sqrt(m)) && close(dist(p.A, p.B), z),
      fig: draw(p, { s: 'A-B-C-A', d: 'A-D', ra: ['ADC'] }),
    }
  }
  const [x, y, z] = triple(rng, ([u, w]) => u <= 30 && w <= 40)
  const p: Pts = { B: [-x, 0], C: [x, 0], A: [0, y], D: [0, 0] }
  const S = x * y
  const pyth = `În triunghiul $ABD$, dreptunghic în $D$, din teorema lui Pitagora:`
  if (v === '23a') {
    return {
      text: `Să se afle aria triunghiului $ABC$ isoscel cu $AB = AC = ${z}$ cm și $BC = ${2 * x}$ cm.`,
      solution: lines(
        `Ducem înălțimea $AD$, $D \\in BC$; în triunghiul isoscel ea este și mediană: $BD = ${2 * x} : 2 = ${x}$ cm.`,
        `${pyth} $AD^2 = AB^2 - BD^2 = ${z * z} - ${x * x} = ${y * y}$, deci $AD = ${y}$ cm.`,
        `$${at('ABC')} = \\frac{BC \\cdot AD}{2} = \\frac{${2 * x} \\cdot ${y}}{2} = ${S}${cm2}$.`,
      ),
      verify: () => close(area(p.A, p.B, p.C), S) && close(dist(p.A, p.B), z),
      fig: draw(p, { s: 'A-B-C-A', d: 'A-D', ra: ['ADC'] }),
    }
  }
  return {
    text: `Aria unui triunghi $ABC$ isoscel, $[AB] \\equiv [AC]$, este de $${S}${cm2}$. Să se afle perimetrul triunghiului $ABC$ dacă se știe că $BC = ${2 * x}$ cm.`,
    solution: lines(
      `Ducem înălțimea $AD$, $D \\in BC$: $${at('ABC')} = \\frac{BC \\cdot AD}{2}$, deci $AD = \\frac{2 \\cdot ${S}}{${2 * x}} = ${y}$ cm.`,
      `În triunghiul isoscel înălțimea este și mediană: $BD = ${x}$ cm. ${pyth} $AB^2 = AD^2 + BD^2 = ${y * y} + ${x * x} = ${z * z}$, deci $AB = AC = ${z}$ cm.`,
      `$P_{\\triangle ABC} = ${z} + ${z} + ${2 * x} = ${2 * z + 2 * x}$ cm.`,
    ),
    verify: () => close(area(p.A, p.B, p.C), S) && close(dist(p.A, p.B) + dist(p.A, p.C) + dist(p.B, p.C), 2 * z + 2 * x),
    fig: draw(p, { s: 'A-B-C-A', d: 'A-D', ra: ['ADC'] }),
  }
}

/** p. 69–70, ex. 37 d), 38, 52: the rhombus with Pythagoras */
export function rhombusPyth(rng: Rng): Made {
  const v = pick(rng, ['37d', '38', '52'] as const)
  if (v === '52') {
    const [e, h, z] = triple(rng, ([u, w]) => u < w && w <= 48)
    const S = z * h, E = S - e * h
    const p: Pts = { A: [0, 0], D: [z, 0], B: [e, h], C: [e + z, h], E: [e, 0], F: [z, h] }
    return {
      text: `În rombul $ABCD$ se consideră înălțimile $BE \\perp AD$, $E \\in [AD]$, și $DF \\perp BC$, $F \\in [BC]$. Să se afle aria patrulaterului $EDFB$ dacă se știe că $AB = ${z}$ cm, aria rombului este de $${S}${cm2}$ și $\\angle A < \\angle B$.`,
      solution: lines(
        `$AD = AB = ${z}$ cm și $${ar('ABCD')} = AD \\cdot BE$, deci $BE = ${S} : ${z} = ${h}$ cm.`,
        `În triunghiul $AEB$, dreptunghic în $E$, din teorema lui Pitagora: $AE^2 = AB^2 - BE^2 = ${z * z} - ${h * h} = ${e * e}$, deci $AE = ${e}$ cm.`,
        `Triunghiurile dreptunghice $AEB$ și $CFD$ sunt congruente (ipotenuzele $AB = CD$, catetele $BE = DF$, înălțimi ale rombului), deci $${at('CFD')} = ${at('AEB')} = \\frac{${e} \\cdot ${h}}{2} = ${fmt((e * h) / 2)}${cm2}$.`,
        `$${ar('EDFB')} = ${ar('ABCD')} - 2 \\cdot ${at('AEB')} = ${S} - ${e * h} = ${E}${cm2}$.`,
      ),
      verify: () => close(area(p.E, p.D, p.F, p.B), E) && close(dist(p.A, p.B), z) && close(area(p.A, p.B, p.C, p.D), S),
      fig: draw(p, { s: 'A-B-C-D-A', d: 'B-E D-F', ra: ['BED', 'DFB'] }),
    }
  }
  const [x, y, z] = triple(rng, ([u, w]) => u <= 30 && w <= 30)
  const p: Pts = { A: [-x, 0], C: [x, 0], B: [0, -y], D: [0, y], O: [0, 0] }
  const fig = draw(p, { s: 'A-B-C-D-A', d: 'A-C B-D', ra: ['COD'] })
  const S = 2 * x * y
  const pyth = (n: string, s1: number) => `În triunghiul $AOD$, dreptunghic în $O$, din teorema lui Pitagora: $${n}^2 = AD^2 - ${n === 'AO' ? 'DO' : 'AO'}^2 = ${z * z} - ${s1 * s1} = ${(n === 'AO' ? x : y) ** 2}$, deci $${n} = ${n === 'AO' ? x : y}$ cm.`
  const diag = `Diagonalele rombului sunt perpendiculare și se înjumătățesc; fie $\\{O\\} = AC \\cap BD$.`
  if (v === '37d') {
    return {
      text: `Fie $ABCD$ un romb. Aflați lungimea diagonalei $[AC]$ și aria rombului dacă $BD = ${2 * y}$ cm și $AD = ${z}$ cm.`,
      solution: lines(
        `${diag} $DO = ${2 * y} : 2 = ${y}$ cm.`,
        pyth('AO', y),
        `$AC = 2 \\cdot ${x} = ${2 * x}$ cm și $${ar('ABCD')} = \\frac{AC \\cdot BD}{2} = \\frac{${2 * x} \\cdot ${2 * y}}{2} = ${S}${cm2}$.`,
      ),
      verify: () => close(dist(p.A, p.C), 2 * x) && close(dist(p.A, p.D), z) && close(area(p.A, p.B, p.C, p.D), S),
      fig,
    }
  }
  return {
    text: `Aflați înălțimea rombului $ABCD$ cu perimetrul de ${4 * z} cm și diagonala $AC$ de ${2 * x} cm.`,
    solution: lines(
      `Latura rombului: $AD = ${4 * z} : 4 = ${z}$ cm. ${diag} $AO = ${2 * x} : 2 = ${x}$ cm.`,
      pyth('DO', x),
      `$BD = 2 \\cdot ${y} = ${2 * y}$ cm și $${ar('ABCD')} = \\frac{AC \\cdot BD}{2} = \\frac{${2 * x} \\cdot ${2 * y}}{2} = ${S}${cm2}$.`,
      `Aria rombului este și latura înmulțită cu înălțimea: $h = ${ar('ABCD')} : AD = ${S} : ${z} = ${num(S, z)}$ cm.`,
    ),
    verify: () => close(area(p.A, p.B, p.C, p.D) / dist(p.A, p.D), S / z) && close(dist(p.A, p.D) * 4, 4 * z),
    fig,
  }
}

/** p. 69–70, ex. 39, 40, 55: trapezoids whose height needs Pythagoras or the perpendicular diagonals */
export function trapezoidHeight(rng: Rng): Made {
  const v = pick(rng, ['39', '40', '55'] as const)
  if (v === '39') {
    const [x, y, z] = triple(rng, ([u, w]) => u <= 24 && w <= 24)
    const b = int(rng, 1, 20), B = b + 2 * x, S = ((b + B) * y) / 2, P = b + B + 2 * z
    const p: Pts = { D: [0, 0], C: [B, 0], A: [x, y], B: [x + b, y], M: [x, 0] }
    return {
      text: `În trapezul isoscel $ABCD$ se știe că $AB \\parallel CD$, $AB < CD$, $AB = ${b}$ cm, $AD = ${z}$ cm și înălțimea $AM = ${y}$ cm, $AM \\perp CD$. Calculați aria și perimetrul trapezului.`,
      solution: lines(
        `În triunghiul $AMD$, dreptunghic în $M$, din teorema lui Pitagora: $DM^2 = AD^2 - AM^2 = ${z * z} - ${y * y} = ${x * x}$, deci $DM = ${x}$ cm.`,
        `Ducem și $BN \\perp CD$, $N \\in CD$: $ABNM$ este dreptunghi ($MN = AB = ${b}$ cm), iar trapezul fiind isoscel, $NC = DM = ${x}$ cm. $CD = ${x} + ${b} + ${x} = ${B}$ cm.`,
        `$${ar('ABCD')} = \\frac{(AB + CD) \\cdot AM}{2} = \\frac{(${b} + ${B}) \\cdot ${y}}{2} = ${fmt(S)}${cm2}$.`,
        `$BC = AD = ${z}$ cm și $P_{ABCD} = ${b} + ${B} + ${z} + ${z} = ${P}$ cm.`,
      ),
      verify: () => close(area(p.A, p.B, p.C, p.D), S) && close(dist(p.A, p.D), z) && close(dist(p.B, p.C), z),
      fig: draw(p, { s: 'A-B-C-D-A', d: 'A-M', ra: ['AMC'] }),
    }
  }
  if (v === '40') {
    const a = int(rng, 2, 20), u = int(rng, 1, 10), c = 2 * u
    const p: Pts = { A: [0, u * Math.sqrt(3)], B: [a, u * Math.sqrt(3)], D: [0, 0], C: [a + u, 0], E: [a, 0] }
    const S = surd((2 * a + u) * u, 2, 3)
    return {
      text: `Trapezul dreptunghic $ABCD$ are $AB \\parallel CD$, $\\angle A = 90^\\circ$, $AB = ${a}$ cm, $BC = ${c}$ cm și $\\angle C = 60^\\circ$. Calculați aria trapezului.`,
      solution: lines(
        `Ducem $BE \\perp DC$, $E \\in DC$. $ABED$ este dreptunghi, deci $DE = AB = ${a}$ cm și $BE = AD$.`,
        `În triunghiul $BEC$, dreptunghic în $E$, $\\angle EBC = 90^\\circ - 60^\\circ = 30^\\circ$, deci $EC = BC : 2 = ${u}$ cm.`,
        `Din teorema lui Pitagora: $BE^2 = BC^2 - EC^2 = ${c * c} - ${u * u} = ${3 * u * u}$, deci $BE = ${surd(u, 1, 3)}$ cm.`,
        `$DC = ${a} + ${u} = ${a + u}$ cm și $${ar('ABCD')} = \\frac{(AB + DC) \\cdot BE}{2} = \\frac{${2 * a + u} \\cdot ${surd(u, 1, 3)}}{2} = ${S}${cm2}$.`,
      ),
      verify: () => close(area(p.A, p.B, p.C, p.D), ((2 * a + u) * u * Math.sqrt(3)) / 2) && close(dist(p.B, p.C), c),
      fig: draw(p, { s: 'A-B-C-D-A', d: 'B-E', ra: ['DAB', 'BEC'], ang: ['BCD'] }),
    }
  }
  const b = int(rng, 2, 20), B = b + int(rng, 2, 20), h = (b + B) / 2, S = h * h
  const p: Pts = { D: [-B / 2, 0], C: [B / 2, 0], A: [-b / 2, h], B: [b / 2, h], O: [0, B / 2], M: [0, h], N: [0, 0] }
  return {
    text: `Aflați aria trapezului isoscel $ABCD$ cu diagonalele perpendiculare, știind că $AB \\parallel CD$, $AB = ${b}$ cm și $CD = ${B}$ cm.`,
    solution: lines(
      `Fie $\\{O\\} = AC \\cap BD$. Trapezul este isoscel, deci $\\triangle ABD \\equiv \\triangle BAC$ și $\\angle OAB = \\angle OBA$: triunghiul $AOB$ este dreptunghic isoscel; la fel triunghiul $DOC$.`,
      `Ducem prin $O$ perpendiculara $MN$ pe baze, $M \\in AB$, $N \\in CD$. În triunghiurile dreptunghice isoscele $AOB$ și $DOC$, înălțimile $OM$ și $ON$ sunt și mediane, deci $OM = AB : 2 = ${fmt(b / 2)}$ cm și $ON = CD : 2 = ${fmt(B / 2)}$ cm.`,
      `Înălțimea trapezului: $MN = ${fmt(b / 2)} + ${fmt(B / 2)} = ${fmt(h)}$ cm, deci $${ar('ABCD')} = \\frac{(AB + CD) \\cdot MN}{2} = \\frac{${b + B} \\cdot ${fmt(h)}}{2} = ${fmt(S)}${cm2}$.`,
    ),
    verify: () => {
      const ac: Pt = [p.C[0] - p.A[0], p.C[1] - p.A[1]], bd: Pt = [p.D[0] - p.B[0], p.D[1] - p.B[1]]
      return close(ac[0] * bd[0] + ac[1] * bd[1], 0) && close(area(p.A, p.B, p.C, p.D), S)
    },
    fig: draw(p, { s: 'A-B-C-D-A A-C B-D', d: 'M-N', ra: ['BOC'] }),
  }
}

/** p. 68, ex. 19, 22, 23 b): the right triangle with Pythagoras, its area and the height on the hypotenuse */
export function rightPyth(rng: Rng): Made {
  const v = pick(rng, ['22', '23b', '19'] as const)
  const [x, y, z] = triple(rng, ([u, w]) => u <= 40 && w <= 40)
  const S = (x * y) / 2
  if (v === '22') {
    return {
      text: `Calculați ipotenuza, aria și înălțimea corespunzătoare ipotenuzei unui triunghi dreptunghic cu catetele de ${x} cm și ${y} cm.`,
      solution: lines(
        `Din teorema lui Pitagora: $i^2 = ${x}^2 + ${y}^2 = ${x * x} + ${y * y} = ${z * z}$, deci $i = ${z}$ cm.`,
        `$\\mathcal{A} = \\frac{c_1 \\cdot c_2}{2} = \\frac{${x} \\cdot ${y}}{2} = ${fmt(S)}${cm2}$.`,
        `$\\mathcal{A} = \\frac{i \\cdot h}{2}$, deci $h = \\frac{c_1 \\cdot c_2}{i} = \\frac{${x} \\cdot ${y}}{${z}} = ${num(x * y, z)}$ cm.`,
      ),
      verify: () => x * x + y * y === z * z && close((2 * S) / z, (x * y) / z),
      noFig: true,
    }
  }
  if (v === '23b') {
    const p: Pts = { B: [0, 0], C: [x, 0], A: [0, y] }
    return {
      text: `Să se afle aria triunghiului $ABC$ cu $\\angle B = 90^\\circ$, $BC = ${x}$ cm și $CA = ${z}$ cm.`,
      solution: lines(
        `Din teorema lui Pitagora: $AB^2 = CA^2 - BC^2 = ${z * z} - ${x * x} = ${y * y}$, deci $AB = ${y}$ cm.`,
        `$${at('ABC')} = \\frac{AB \\cdot BC}{2} = \\frac{${y} \\cdot ${x}}{2} = ${fmt(S)}${cm2}$.`,
      ),
      verify: () => close(area(p.A, p.B, p.C), S) && close(dist(p.A, p.C), z),
      fig: draw(p, { s: 'A-B-C-A', ra: ['ABC'] }),
    }
  }
  const p: Pts = { C: [0, 0], A: [x, 0], B: [0, y] }
  p["C'"] = foot(p.C, p.A, p.B)
  return {
    text: `În $\\triangle ABC$ cu $\\angle C = 90^\\circ$ se cunosc $CA = ${x}$ cm, $CB = ${y}$ cm. Să se afle înălțimea $CC'$, unde $C' \\in [AB]$.`,
    solution: lines(
      `Din teorema lui Pitagora: $AB^2 = CA^2 + CB^2 = ${x * x} + ${y * y} = ${z * z}$, deci $AB = ${z}$ cm.`,
      `$${at('ABC')} = \\frac{CA \\cdot CB}{2} = \\frac{AB \\cdot CC'}{2}$, deci $CC' = \\frac{CA \\cdot CB}{AB} = \\frac{${x} \\cdot ${y}}{${z}} = ${num(x * y, z)}$ cm.`,
    ),
    verify: () => close(dist(p.C, p["C'"]), (x * y) / z),
    fig: draw(p, { s: 'A-B-C-A', d: "C-C'", ra: ['ACB', "CC'B"] }),
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-quad-areas', label: 'Perimetre și arii: triunghi, paralelogram, dreptunghi, romb, pătrat, trapez', topic: 'Geometrie',
    forms: {
      1: [triangleArea, rectangleArea, squareArea, parallelogramArea, trapezoidArea],
      2: [twoHeights, heightRatio, equalAreas, rectangleWords, parallelogramHeights, rhombusArea, trapezoidWords],
      3: [heronArea, isoscelesArea, rhombusPyth, trapezoidHeight, rightPyth],
    },
  },
]
