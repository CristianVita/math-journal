// Grade VII geometry after the workbook "cu puișorul", photographed by the user on 5–6 December 2026
// (`clasa7\Culegerea cu puisorul\Geometrie\8 Relatii metrice in triunghiul dreptunghic (p. 92-106)\8.5 Rezolvarea …`,
// answers p. 131–132): lesson 8.5, solving the right triangle and the practical approximation of distances with the
// metric relations (pp. 101–102, ex. 1–29; the tests of p. 103 are left out). One new kind, `vii-right-triangle-solve`.
// The older kinds are not repeated: `vii-trig` (the ratios from three sides, the legs from 30° and the hypotenuse,
// sums of special values), `vii-pythagoras`, `vii-metric` (the height and leg theorems), lesson 8.4 (the ratios).
// The lesson has no stars: the levels follow the length of the solution. Level 1: ex. 1, 2, 3, 4, 5 (one right
// triangle, a special angle or Pythagoras). Level 2: ex. 6, 7 (one ratio and a side), 8 with 9 (two angles and a side,
// the height splits the triangle), 11, 14, 15, 19 with 22, 24. Level 3: ex. 10 (an obtuse angle, the height falls
// outside), 12, 13, 18, 20, 21, 25, 27, 29 (the last two practical, with the book's figures).
// Left out: ex. 16 (the square inscribed in the right triangle is `inscribedInRight` of 7.3), ex. 17 and 23 (the
// trapezoid's height from Pythagoras or from 60°, as in `vii-quad-areas` and `vii-trapezoid-midline`), ex. 26 and 28
// (areas split in equal parts, no triangle to solve), the tests of p. 103.
// Changed: ex. 13 asks the height on BC (the book's answer; the other one is 12√2); ex. 24 says that ∡C is acute
// (sin C alone allows an obtuse C); ex. 18 gives AB as a number; ex. 19 says that the legs are whole centimetres.
// Book answers: all recomputed and right; ex. 20 is left as 4√6/(1+√3) (here also 6√2 − 2√6, after amplifying with
// √3 − 1, kept at the user's choice, 9 December), ex. 28 prints 3·(6 − x) = (x + 4 + x)·3 without the /2 of the trapezoid (x = 2 m holds with it).
// Figures: every form draws its own, from the numbers, except where the drawing shows the answer or is the student's
// task (`noFig`): ex. 11 (the rhombus), 12 (the right angle at G), 19/22 (a bare right triangle), 21, 25 (the nature
// of the triangle is the question). Heights that are the method (ex. 8–10, 24) are not drawn.
import type { Made } from './generators'
import type { GradeKind } from './grade7puisor1'
import { addExact, exact, frac, gcd, int, pick, reduce, root, rootParts, surd, type Exact, type Rng } from './tex'
import { close, lines } from './grade7puisor5'
import { foot, mid, plane, type Fig, type Pt } from '../models/figure'

/** 12, 7{,}5 */
const fmt = (x: number) => {
  const r = Math.round(x * 100) / 100
  return Number.isInteger(r) ? `${r}` : `${r}`.replace('.', '{,}')
}
/** p/q as a decimal when it has at most two decimals, else as a fraction (p, q whole) */
const num = (p: number, q = 1) => (Math.abs(Math.round((p * 100) / q) - (p * 100) / q) < 1e-7 ? fmt(p / q) : frac(p, q))
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
const area = (...q: Pt[]) => Math.abs(q.reduce((s, p, i) => {
  const r = q[(i + 1) % q.length]
  return s + p[0] * r[1] - r[0] * p[1]
}, 0)) / 2
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
/** a plane figure at most about 130 px high and 170 px wide */
function draw(p: Record<string, Pt>, more: Omit<Fig, 'w' | 'h' | 'p'> = {}): Fig {
  const xs = Object.values(p).map((q) => q[0]), ys = Object.values(p).map((q) => q[1])
  const aspect = (Math.max(...ys) - Math.min(...ys) || 1) / (Math.max(...xs) - Math.min(...xs) || 1)
  return plane(p, Math.round(clamp(20 + 125 / aspect, 60, 180)), more)
}
const cm2 = '\\text{ cm}^2'
const m2 = '\\text{ m}^2'
const AT = (s: string) => `\\mathcal{A}_{\\triangle ${s}}`
const PT = (s: string) => `\\mathcal{P}_{\\triangle ${s}}`
/** a coefficient in front of a letter: 1 is not written */
const co = (n: number) => (n === 1 ? '' : String(n))
const rad = (d: number) => (d * Math.PI) / 180
/** "a = b", or only a when b writes the same */
const eq = (a: string, b: string) => (a === b ? a : a + ' = ' + b)

// ───────────────────────────── one-term radicals (p/q)·√r ─────────────────────────────

type Sd = [number, number, number]
/** (p/q)·√r with the factors taken out of r and the fraction reduced */
const sd = (p: number, q = 1, r = 1): Sd => {
  const [k, m] = rootParts(r)
  const [n, d] = reduce(p * k, q)
  return [n, d, m]
}
const sqrtS = (n: number) => sd(1, 1, n)
const mulS = (a: Sd, b: Sd) => sd(a[0] * b[0], a[1] * b[1], a[2] * b[2])
/** a : b, the root taken off the denominator */
const divS = (a: Sd, b: Sd) => sd(a[0] * b[1], a[1] * b[0] * b[2], a[2] * b[2])
const sv = (a: Sd) => (a[0] / a[1]) * Math.sqrt(a[2])
const st = (a: Sd) => surd(a[0], a[1], a[2])
const whole = (...xs: Sd[]) => xs.every((x) => x[1] === 1)
const ex = (...xs: Sd[]) => xs.reduce<Exact>((s, x) => addExact(s, exact(x[0], x[1], x[2])), new Map())
const mulE = (e: Exact, a: Sd) => [...e].reduce<Exact>((s, [r, [p, q]]) => addExact(s, exact(...sd(p * a[0], q * a[1], r * a[2]))), new Map())
const ev = (e: Exact) => [...e].reduce((s, [r, [p, q]]) => s + (p / q) * Math.sqrt(r), 0)
/** a sum of radicals, the positive terms first: 9 + 9\sqrt{2}, 9\sqrt{3} - 9 */
function et(e: Exact): string {
  const ts = [...e].filter(([, [p]]) => p !== 0).sort((a, b) => (a[1][0] < 0 ? 1 : 0) - (b[1][0] < 0 ? 1 : 0) || a[0] - b[0])
  if (!ts.length) return '0'
  return ts.map(([r, [p, q]], i) => {
    const t = surd(p, q, r)
    return i === 0 ? t : t.startsWith('-') ? ` - ${t.slice(1)}` : ` + ${t}`
  }).join('')
}
/** the special angles */
const SIN: Record<number, Sd> = { 30: sd(1, 2), 45: sd(1, 2, 2), 60: sd(1, 2, 3) }
const COS: Record<number, Sd> = { 30: sd(1, 2, 3), 45: sd(1, 2, 2), 60: sd(1, 2) }

/** the right triangles with whole sides, the hypotenuse at most 100: [leg, leg, hypotenuse], the legs both ways */
const TRIPLES: [number, number, number][] = []
for (let z = 5; z <= 100; z++) for (let x = 3; x < z; x++) {
  const y = Math.round(Math.sqrt(z * z - x * x))
  if (y > 0 && x * x + y * y === z * z && x !== y) TRIPLES.push([x, y, z])
}
const PRIMITIVE = TRIPLES.filter(([x, y]) => gcd(x, y) === 1 && x < y)

// ───────────────────────────── level 1 ─────────────────────────────

/** p. 101, ex. 1: a leg and the hypotenuse, the median to the other leg */
export function medianToLeg(rng: Rng): Made {
  let a: number, u: number
  do [a, u] = [int(rng, 3, 20), int(rng, 1, 10)]; while (2 * u < a / 3 || 2 * u > 3 * a)
  const swap = rng() < 0.5
  // K the given leg, V its vertex, O the other leg, cut in half by the median VM
  const [K, O, V, M] = swap ? ['AC', 'AB', 'C', 'N'] : ['AB', 'AC', 'B', 'M']
  const W = swap ? 'B' : 'C'
  const bc2 = a * a + 4 * u * u, vm2 = a * a + u * u
  const A: Pt = [0, 0], Vp: Pt = [0, a], Wp: Pt = [2 * u, 0], Mp: Pt = [u, 0]
  return {
    text: `Triunghiul dreptunghic $ABC$, $\\angle A = 90^\\circ$, are $${K} = ${a}$ cm și $BC = ${root(bc2)}$ cm. Aflați lungimea medianei $${V}${M}$, $${M} \\in [${O}]$.`,
    solution: lines(
      `Din teorema lui Pitagora în $\\triangle ABC$: $${O}^2 = BC^2 - ${K}^2 = ${bc2} - ${a * a} = ${4 * u * u}$, deci $${O} = ${2 * u}$ cm.`,
      `$${M}$ este mijlocul lui $[${O}]$, deci $A${M} = ${u}$ cm.`,
      `Din teorema lui Pitagora în $\\triangle ${V}A${M}$, dreptunghic în $A$: $${V}${M}^2 = ${K}^2 + A${M}^2 = ${a * a} + ${u * u} = ${vm2}$, deci $${V}${M} = ${root(vm2)}$ cm.`,
    ),
    verify: () => close(dist(Vp, Wp) ** 2, bc2) && close(dist(Vp, Mp), sv(sqrtS(vm2))) && close(dist(Mp, Wp), u),
    fig: draw({ A, [V]: Vp, [W]: Wp, [M]: Mp }, { s: `A-${V}-${W}-A ${V}-${M}`, ra: [`${V}A${W}`] }),
  }
}

/** p. 101, ex. 2: ∡B = 90°, ∡A = 60° or 30° and the median BM: the perimeter or the area */
export function medianAngle(rng: Rng): Made {
  const m = int(rng, 2, 25), a = pick(rng, [60, 30]), askArea = rng() < 0.4
  const [AB, BC] = a === 60 ? [sd(m), sd(m, 1, 3)] : [sd(m, 1, 3), sd(m)]
  const AC = 2 * m
  const B: Pt = [0, 0], A: Pt = [0, sv(AB)], C: Pt = [sv(BC), 0], M = mid(A, C)
  const half = a === 60
    ? `Cateta $AB$ se opune unghiului $C$ de $30^\\circ$: $AB = \\frac{AC}{2} = ${m}$ cm; $BC = AC \\cdot \\sin A = ${AC} \\cdot \\frac{\\sqrt{3}}{2} = ${st(BC)}$ cm.`
    : `Cateta $BC$ se opune unghiului $A$ de $30^\\circ$: $BC = \\frac{AC}{2} = ${m}$ cm; $AB = AC \\cdot \\sin C = ${AC} \\cdot \\frac{\\sqrt{3}}{2} = ${st(AB)}$ cm.`
  const S = mulS(AB, BC)
  return {
    text: `În triunghiul dreptunghic $ABC$, $\\angle B = 90^\\circ$, se știe că $\\angle A = ${a}^\\circ$ și lungimea medianei $BM$ este de ${m} cm, $M \\in [AC]$. Aflați ${askArea ? 'aria' : 'perimetrul'} triunghiului.`,
    solution: lines(
      `Mediana corespunzătoare ipotenuzei este jumătate din ipotenuză: $AC = 2 \\cdot BM = ${AC}$ cm.`,
      `$\\angle C = 90^\\circ - ${a}^\\circ = ${90 - a}^\\circ$.`,
      half,
      askArea
        ? `$${AT('ABC')} = \\frac{AB \\cdot BC}{2} = \\frac{${st(AB)} \\cdot ${st(BC)}}{2} = ${st(sd(S[0], 2 * S[1], S[2]))}${cm2}$.`
        : `$${PT('ABC')} = AB + BC + AC = ${st(AB)} + ${st(BC)} + ${AC} = ${et(ex(AB, BC, sd(AC)))}$ cm.`,
    ),
    verify: () => close(Math.atan2(A[1], C[0]) * 180 / Math.PI, 90 - a) && close(dist(B, M), m)
      && close(dist(A, B) + dist(B, C) + dist(A, C), ev(ex(AB, BC, sd(AC)))) && close(area(A, B, C), sv(S) / 2),
    fig: draw({ A, B, C, M }, { s: 'A-B-C-A B-M', ra: ['ABC'], ang: ['BAC'] }),
  }
}

/** p. 101, ex. 3 a)–c): the areas of triangles with a special angle */
export function specialAreas(rng: Rng): Made {
  const t = int(rng, 2, 15), v = pick(rng, ['a', 'b', 'c'] as const)
  if (v === 'a') {
    // AB = AC = 2t, ∡B = 30°: the height AD = t, BD = t√3
    const B: Pt = [0, 0], C: Pt = [2 * t * Math.sqrt(3), 0], A: Pt = [t * Math.sqrt(3), t]
    return {
      text: `Aflați aria triunghiului isoscel $ABC$ cu $AB = AC = ${2 * t}$ cm și $\\angle B = 30^\\circ$.`,
      solution: lines(
        'Ducem înălțimea $AD \\perp BC$, $D \\in BC$; în triunghiul isoscel ea este și mediană: $BD = DC$.',
        `În $\\triangle ADB$, dreptunghic în $D$: $AD = AB \\cdot \\sin B = ${2 * t} \\cdot \\frac{1}{2} = ${t}$ cm și $BD = AB \\cdot \\cos B = ${2 * t} \\cdot \\frac{\\sqrt{3}}{2} = ${surd(t, 1, 3)}$ cm.`,
        `$BC = 2 \\cdot BD = ${surd(2 * t, 1, 3)}$ cm, deci $${AT('ABC')} = \\frac{BC \\cdot AD}{2} = \\frac{${surd(2 * t, 1, 3)} \\cdot ${t}}{2} = ${surd(t * t, 1, 3)}${cm2}$.`,
      ),
      verify: () => close(dist(A, B), 2 * t) && close(dist(A, C), 2 * t) && close(Math.atan2(A[1], A[0]), rad(30)) && close(area(A, B, C), t * t * Math.sqrt(3)),
      fig: draw({ A, B, C }, { s: 'A-B-C-A', ang: ['ABC'] }),
    }
  }
  if (v === 'b') {
    // ∡C = 90°, ∡A = 30°, AB = 2t: BC = t, AC = t√3
    const C: Pt = [0, 0], A: Pt = [t * Math.sqrt(3), 0], B: Pt = [0, t]
    return {
      text: `Aflați aria triunghiului $ABC$ cu $\\angle C = 90^\\circ$, $\\angle A = 30^\\circ$ și $AB = ${2 * t}$ cm.`,
      solution: lines(
        `Cateta $BC$ se opune unghiului de $30^\\circ$, deci $BC = \\frac{AB}{2} = ${t}$ cm.`,
        `$AC = AB \\cdot \\cos A = ${2 * t} \\cdot \\frac{\\sqrt{3}}{2} = ${surd(t, 1, 3)}$ cm.`,
        `$${AT('ABC')} = \\frac{AC \\cdot BC}{2} = \\frac{${surd(t, 1, 3)} \\cdot ${t}}{2} = ${surd(t * t, 2, 3)}${cm2}$.`,
      ),
      verify: () => close(dist(A, B), 2 * t) && close(Math.atan2(B[1], A[0]), rad(30)) && close(area(A, B, C), (t * t * Math.sqrt(3)) / 2),
      fig: draw({ A, B, C }, { s: 'A-B-C-A', ra: ['ACB'], ang: ['BAC'] }),
    }
  }
  // ∡A = 90°, ∡B = 45°, BC = 2t: AB = AC = t√2
  const A: Pt = [0, 0], B: Pt = [0, t * Math.SQRT2], C: Pt = [t * Math.SQRT2, 0]
  return {
    text: `Aflați aria triunghiului $ABC$ cu $\\angle A = 90^\\circ$, $\\angle B = 45^\\circ$ și $BC = ${2 * t}$ cm.`,
    solution: lines(
      '$\\angle C = 90^\\circ - 45^\\circ = 45^\\circ = \\angle B$, deci triunghiul este dreptunghic isoscel: $AB = AC$.',
      `$AB = BC \\cdot \\cos B = ${2 * t} \\cdot \\frac{\\sqrt{2}}{2} = ${surd(t, 1, 2)}$ cm $= AC$.`,
      `$${AT('ABC')} = \\frac{AB \\cdot AC}{2} = \\frac{${surd(t, 1, 2)} \\cdot ${surd(t, 1, 2)}}{2} = ${t * t}${cm2}$.`,
    ),
    verify: () => close(dist(B, C), 2 * t) && close(area(A, B, C), t * t),
    fig: draw({ A, B, C }, { s: 'A-B-C-A', ra: ['BAC'], ang: ['ABC'] }),
  }
}

/** p. 101, ex. 4: ∡C = 90°, an angle of 60°, 30° or 45° at A and the height CD: the perimeter and the area */
export function altitudeAngle(rng: Rng): Made {
  const t = int(rng, 1, 15), a = pick(rng, [60, 30, 45])
  const b = 90 - a
  const CD = a === 45 ? sd(t) : sd(t, 1, 3)
  const AC = divS(CD, SIN[a]), BC = divS(CD, SIN[b]), AB = divS(AC, COS[a])
  const P = ex(AB, AC, BC), S = sd(sv(AB) === 0 ? 0 : AB[0] * CD[0], 2 * AB[1] * CD[1], AB[2] * CD[2])
  // A at the origin, C up the line of angle a
  const A: Pt = [0, 0], C: Pt = [sv(AC) * Math.cos(rad(a)), sv(AC) * Math.sin(rad(a))], B: Pt = [sv(AB), 0], D = foot(C, A, B)
  return {
    text: `Triunghiul dreptunghic $ABC$, $\\angle C = 90^\\circ$, are $\\angle A = ${a}^\\circ$ și $CD = ${st(CD)}$ cm, unde $CD \\perp AB$, $D \\in [AB]$. Aflați perimetrul și aria triunghiului.`,
    solution: lines(
      `În $\\triangle ADC$, dreptunghic în $D$: $\\sin A = \\frac{CD}{AC}$, deci $AC = CD : \\sin A = ${st(CD)} : ${st(SIN[a])} = ${st(AC)}$ cm.`,
      `$\\angle B = 90^\\circ - ${a}^\\circ = ${b}^\\circ$; în $\\triangle BDC$, dreptunghic în $D$: $BC = CD : \\sin B = ${st(CD)} : ${st(SIN[b])} = ${st(BC)}$ cm.`,
      `În $\\triangle ABC$: $\\cos A = \\frac{AC}{AB}$, deci $AB = AC : \\cos A = ${st(AC)} : ${st(COS[a])} = ${st(AB)}$ cm.`,
      `$${PT('ABC')} = ${st(AB)} + ${st(AC)} + ${st(BC)} = ${et(P)}$ cm, iar $${AT('ABC')} = \\frac{AB \\cdot CD}{2} = \\frac{${st(AB)} \\cdot ${st(CD)}}{2} = ${st(S)}${cm2}$.`,
    ),
    verify: () => close(dist(C, D), sv(CD)) && close((B[0] - C[0]) * (A[0] - C[0]) + (B[1] - C[1]) * (A[1] - C[1]), 0)
      && close(dist(A, B) + dist(B, C) + dist(C, A), ev(P)) && close(area(A, B, C), sv(S)) && whole(AB, AC, BC),
    fig: draw({ A, B, C, D }, { s: 'A-B-C-A C-D', ra: ['ACB', 'CDB'], ang: ['BAC'] }),
  }
}

/** p. 101, ex. 5: the isosceles right triangle from its hypotenuse or a leg: the perimeter and the area */
export function isoscelesRight(rng: Rng): Made {
  const n = int(rng, 2, 30), fromHyp = rng() < 0.6
  const leg = fromHyp ? sd(n, 2, 2) : sd(n), hyp = fromHyp ? sd(n) : sd(n, 1, 2)
  const P = ex(leg, leg, hyp), S = mulS(leg, sd(sv(leg) > 0 ? leg[0] : 0, 2 * leg[1], leg[2]))
  const A: Pt = [0, 0], B: Pt = [0, sv(leg)], C: Pt = [sv(leg), 0]
  return {
    text: fromHyp
      ? `Aflați perimetrul și aria triunghiului dreptunghic isoscel cu ipotenuza de ${n} cm.`
      : `Aflați perimetrul și aria triunghiului dreptunghic isoscel cu o catetă de ${n} cm.`,
    solution: lines(
      'Fie $ABC$ triunghiul, cu $\\angle A = 90^\\circ$ și $AB = AC$; atunci $\\angle B = \\angle C = 45^\\circ$.',
      fromHyp
        ? `$AB = AC = BC \\cdot \\sin 45^\\circ = ${n} \\cdot \\frac{\\sqrt{2}}{2} = ${st(leg)}$ cm.`
        : `Din teorema lui Pitagora: $BC^2 = ${n}^2 + ${n}^2 = ${2 * n * n}$, deci $BC = ${st(hyp)}$ cm.`,
      `$${PT('ABC')} = ${st(leg)} + ${st(leg)} + ${st(hyp)} = ${et(P)}$ cm și $${AT('ABC')} = \\frac{AB \\cdot AC}{2} = ${st(S)}${cm2}$.`,
    ),
    verify: () => close(dist(B, C), sv(hyp)) && close(dist(A, B) + dist(A, C) + dist(B, C), ev(P)) && close(area(A, B, C), sv(S)),
    fig: draw({ A, B, C }, { s: 'A-B-C-A', ra: ['BAC'] }),
  }
}

// ───────────────────────────── level 2 ─────────────────────────────

/** p. 101, ex. 6: ∡A = 90°, a leg and the cosine (or sine) that has it on top: the perimeter */
export function fromCosine(rng: Rng): Made {
  let a: number, s: number, r: Sd
  do {
    [a, s] = [int(rng, 2, 12), int(rng, 2, 60)]
    r = divS(sd(a), sqrtS(a * a + s))
  } while (r[1] > 15 || Math.sqrt(s) < a / 3.5 || Math.sqrt(s) > a * 3.5 || Number.isInteger(Math.sqrt(a * a + s)) && Number.isInteger(Math.sqrt(s)))
  const onAB = rng() < 0.5
  const [K, O] = onAB ? ['AB', 'AC'] : ['AC', 'AB']
  const f = onAB ? pick(rng, ['\\cos B', '\\sin C']) : pick(rng, ['\\sin B', '\\cos C'])
  const BC = sqrtS(a * a + s), Oth = sqrtS(s), both = rng() < 0.35
  const P = ex(sd(a), Oth, BC), S = sd(a * Oth[0], 2 * Oth[1], Oth[2])
  const A: Pt = [0, 0], Kp: Pt = onAB ? [0, a] : [a, 0], Op: Pt = onAB ? [Math.sqrt(s), 0] : [0, Math.sqrt(s)]
  const [B, C] = onAB ? [Kp, Op] : [Op, Kp]
  return {
    text: `Aflați perimetrul ${both ? 'și aria ' : ''}triunghiului $ABC$ știind $\\angle A = 90^\\circ$, $${f} = ${st(r)}$ și $${K} = ${a}$ cm.`,
    solution: lines(
      `În $\\triangle ABC$, dreptunghic în $A$: $${f} = \\frac{${K}}{BC}$, deci $BC = ${K} : ${f} = ${a} : ${st(r)} = ${st(BC)}$ cm.`,
      `Din teorema lui Pitagora: $${O}^2 = BC^2 - ${K}^2 = ${a * a + s} - ${a * a} = ${s}$, deci $${O} = ${st(Oth)}$ cm.`,
      `$${PT('ABC')} = ${eq(`${a} + ${st(Oth)} + ${st(BC)}`, et(P))}$ cm.`,
      both ? `$${AT('ABC')} = \\frac{AB \\cdot AC}{2} = \\frac{${a} \\cdot ${st(Oth)}}{2} = ${st(S)}${cm2}$.` : '',
    ),
    verify: () => close(dist(A, Kp) / dist(B, C), sv(r)) && close(dist(A, B) + dist(B, C) + dist(A, C), ev(P)) && close(area(A, B, C), sv(S)),
    fig: draw({ A, B, C }, { s: 'A-B-C-A', ra: ['BAC'] }),
  }
}

/** p. 101, ex. 7: ∡A = 90°, the tangent of an acute angle and the hypotenuse: the perimeter (and the area) */
export function fromTangent(rng: Rng): Made {
  const PAIRS: [number, number][] = [[1, 2], [1, 3], [2, 3], [3, 4], [1, 4], [2, 5], [3, 5], [4, 5], [3, 8], [5, 12]]
  let [p, q] = pick(rng, PAIRS)
  if (rng() < 0.4) [p, q] = [q, p]
  const s = p * p + q * q, [rr, m] = rootParts(s)
  const u = int(rng, 1, Math.max(1, Math.floor(60 / (rr * m))))
  const BC = rr * m * u
  const atC = rng() < 0.5, both = rng() < 0.35
  // tg C = AB/AC, tg B = AC/AB: the opposite leg has p
  const [X, opp, adj] = atC ? ['C', 'AB', 'AC'] : ['B', 'AC', 'AB']
  const k = sd(u, 1, m), Opp = sd(p * u, 1, m), Adj = sd(q * u, 1, m)
  const P = ex(sd(BC), Opp, Adj), S = sd(p * q * u * u * m, 2)
  const AB = atC ? Opp : Adj, AC = atC ? Adj : Opp
  const A: Pt = [0, 0], B: Pt = [0, sv(AB)], C: Pt = [sv(AC), 0]
  return {
    text: `Calculați perimetrul ${both ? 'și aria ' : ''}triunghiului $ABC$ știind că $\\angle A = 90^\\circ$, $\\operatorname{tg} ${X} = ${num(p, q)}$ și $BC = ${BC}$ cm.`,
    solution: lines(
      `$\\operatorname{tg} ${X} = \\frac{${opp}}{${adj}} = ${frac(p, q)}$, deci $${opp} = ${co(p)}k$ și $${adj} = ${co(q)}k$, cu $k > 0$.`,
      `Din teorema lui Pitagora: $BC^2 = ${opp}^2 + ${adj}^2 = ${co(p * p)}k^2 + ${co(q * q)}k^2 = ${s}k^2$, adică $${BC * BC} = ${s}k^2$, $k^2 = ${m * u * u}$ și $k = ${st(k)}$.`,
      `$${opp} = ${st(Opp)}$ cm, $${adj} = ${st(Adj)}$ cm și $${PT('ABC')} = ${BC} + ${st(Opp)} + ${st(Adj)} = ${et(P)}$ cm.`,
      both ? `$${AT('ABC')} = \\frac{AB \\cdot AC}{2} = \\frac{${st(AB)} \\cdot ${st(AC)}}{2} = ${st(S)}${cm2}$.` : '',
    ),
    verify: () => close(dist(B, C), BC) && close((atC ? B[1] / C[0] : C[0] / B[1]), p / q) && close(dist(A, B) + dist(B, C) + dist(A, C), ev(P)) && close(area(A, B, C), sv(S)),
    fig: draw({ A, B, C }, { s: 'A-B-C-A', ra: ['BAC'], ang: [atC ? 'ACB' : 'ABC'] }),
  }
}

/** p. 101, ex. 8 and 9: two angles and a side; the height AD splits the triangle into two right ones */
export function twoAnglesSide(rng: Rng): Made {
  let b: number, c: number
  do [b, c] = [pick(rng, [30, 45, 60]), pick(rng, [30, 45, 60])]; while (b + c === 90 || b + c === 120)
  const a = 180 - b - c
  const onAB = rng() < 0.5, askArea = rng() < 0.5
  let t = int(rng, 1, 10)
  const solve = (t: number) => {
    const g = sd(2 * t)
    if (onAB) {
      const AD = mulS(g, SIN[b]), BD = mulS(g, COS[b]), AC = divS(AD, SIN[c]), DC = mulS(AC, COS[c])
      return { AB: g, AC, AD, BD, DC }
    }
    const AD = mulS(g, SIN[c]), DC = mulS(g, COS[c]), AB = divS(AD, SIN[b]), BD = mulS(AB, COS[b])
    return { AB, AC: g, AD, BD, DC }
  }
  let L = solve(t)
  if (!whole(L.AB, L.AC, L.BD, L.DC)) { t *= 3; L = solve(t) }
  const { AB, AC, AD, BD, DC } = L
  const BC = ex(BD, DC), P = addExact(ex(AB, AC), BC), S = mulE(BC, sd(AD[0], 2 * AD[1], AD[2]))
  const [K, kV, oV] = onAB ? ['AB', 'B', 'C'] : ['AC', 'C', 'B']
  const B: Pt = [0, 0], C: Pt = [ev(BC), 0], A: Pt = [sv(BD), sv(AD)]
  const first = onAB
    ? `În $\\triangle ADB$, dreptunghic în $D$: $AD = AB \\cdot \\sin B = ${st(AB)} \\cdot ${st(SIN[b])} = ${st(AD)}$ cm și $BD = AB \\cdot \\cos B = ${st(AB)} \\cdot ${st(COS[b])} = ${st(BD)}$ cm.`
    : `În $\\triangle ADC$, dreptunghic în $D$: $AD = AC \\cdot \\sin C = ${st(AC)} \\cdot ${st(SIN[c])} = ${st(AD)}$ cm și $DC = AC \\cdot \\cos C = ${st(AC)} \\cdot ${st(COS[c])} = ${st(DC)}$ cm.`
  const second = onAB
    ? `În $\\triangle ADC$, dreptunghic în $D$: $AC = AD : \\sin C = ${st(AD)} : ${st(SIN[c])} = ${st(AC)}$ cm și $DC = AC \\cdot \\cos C = ${st(DC)}$ cm.`
    : `În $\\triangle ADB$, dreptunghic în $D$: $AB = AD : \\sin B = ${st(AD)} : ${st(SIN[b])} = ${st(AB)}$ cm și $BD = AB \\cdot \\cos B = ${st(BD)}$ cm.`
  return {
    text: `${askArea ? 'Aflați aria' : 'Calculați perimetrul'} triunghiului $ABC$ știind $\\angle A = ${a}^\\circ$, $\\angle ${kV} = ${onAB ? b : c}^\\circ$ și $${K} = ${2 * t}$ cm.`,
    solution: lines(
      `$\\angle ${oV} = 180^\\circ - ${a}^\\circ - ${onAB ? b : c}^\\circ = ${onAB ? c : b}^\\circ$.`,
      'Unghiurile $B$ și $C$ sunt ascuțite, deci înălțimea $AD$, $AD \\perp BC$, are piciorul $D \\in [BC]$.',
      first,
      second,
      `$BC = BD + DC = ${st(BD)} + ${st(DC)} = ${et(BC)}$ cm.`,
      askArea
        ? `$${AT('ABC')} = \\frac{BC \\cdot AD}{2} = \\frac{(${et(BC)}) \\cdot ${st(AD)}}{2} = ${et(S)}${cm2}$.`
        : `$${PT('ABC')} = AB + AC + BC = ${st(AB)} + ${st(AC)} + ${et(BC)} = ${et(P)}$ cm.`,
    ),
    verify: () => {
      // the law of sines, from the given side
      const k = (2 * t) / Math.sin(rad(onAB ? c : b))
      const [ab, ac, bc] = [k * Math.sin(rad(c)), k * Math.sin(rad(b)), k * Math.sin(rad(a))]
      return close(dist(A, B), ab) && close(dist(A, C), ac) && close(ev(BC), bc) && close(ev(P), ab + ac + bc) && close(ev(S), area(A, B, C)) && whole(AB, AC, BD, DC)
    },
    fig: draw({ A, B, C }, { s: 'A-B-C-A', ang: ['BAC', `${kV === 'B' ? 'ABC' : 'ACB'}`] }),
  }
}

/** p. 101, ex. 11: a parallelogram whose half-diagonals and side satisfy Pythagoras is a rhombus */
export function parallelogramRhombus(rng: Rng): Made {
  const [x, y, z] = pick(rng, TRIPLES.filter(([, , w]) => w <= 50))
  const both = rng() < 0.4
  const A: Pt = [-x, 0], C: Pt = [x, 0], B: Pt = [0, -y], D: Pt = [0, y]
  return {
    text: `Aflați perimetrul ${both ? 'și aria ' : ''}paralelogramului $ABCD$ care are $AB = ${z}$ cm, $AC = ${2 * x}$ cm și $BD = ${2 * y}$ cm.`,
    solution: lines(
      `Fie $\\{O\\} = AC \\cap BD$. Diagonalele paralelogramului se înjumătățesc: $AO = ${x}$ cm și $BO = ${y}$ cm.`,
      `$AO^2 + BO^2 = ${x * x} + ${y * y} = ${z * z} = AB^2$, deci, din reciproca teoremei lui Pitagora, $\\triangle AOB$ este dreptunghic în $O$: $AC \\perp BD$.`,
      `Un paralelogram cu diagonalele perpendiculare este romb, deci $${'\\mathcal{P}_{ABCD}'} = 4 \\cdot AB = ${4 * z}$ cm.`,
      both ? `$\\mathcal{A}_{ABCD} = \\frac{AC \\cdot BD}{2} = \\frac{${2 * x} \\cdot ${2 * y}}{2} = ${2 * x * y}${cm2}$.` : '',
    ),
    verify: () => [dist(A, B), dist(B, C), dist(C, D), dist(D, A)].every((d) => close(d, z)) && close(area(A, B, C, D), 2 * x * y),
    noFig: true,
  }
}

/** p. 101, ex. 14: the isosceles triangle from the height BD on a lateral side and the base: the area (or AC) */
export function isoscelesAltitude(rng: Rng): Made {
  // BD = h, DC = d, BC = w, with d the shorter leg so that D lies on [AC]
  const [d, h, w] = pick(rng, TRIPLES.filter(([u, v, z]) => u < v && z <= 60))
  const askP = rng() < 0.35
  const ACn = (w * w) / (2 * d)
  const B: Pt = [0, 0], C: Pt = [w, 0], A: Pt = [w / 2, Math.sqrt(ACn * ACn - (w * w) / 4)], D = foot(B, A, C)
  return {
    text: `În triunghiul isoscel $ABC$, $[AB] \\equiv [AC]$, se știe lungimea înălțimii $BD = ${h}$ cm, $D \\in [AC]$, și $BC = ${w}$ cm. Să se afle ${askP ? 'perimetrul triunghiului' : `$${AT('ABC')}$`}.`,
    solution: lines(
      `În $\\triangle BDC$, dreptunghic în $D$, din teorema lui Pitagora: $DC^2 = BC^2 - BD^2 = ${w * w} - ${h * h} = ${d * d}$, deci $DC = ${d}$ cm și $\\cos C = \\frac{DC}{BC} = ${frac(d, w)}$.`,
      `Ducem $AE \\perp BC$, $E \\in BC$; în triunghiul isoscel înălțimea $AE$ este și mediană: $EC = ${num(w, 2)}$ cm.`,
      `În $\\triangle AEC$, dreptunghic în $E$: $\\cos C = \\frac{EC}{AC}$, deci $AC = EC : \\cos C = ${num(w, 2)} : ${frac(d, w)} = ${num(w * w, 2 * d)}$ cm.`,
      askP
        ? `$AB = AC = ${num(w * w, 2 * d)}$ cm și $${PT('ABC')} = 2 \\cdot ${num(w * w, 2 * d)} + ${w} = ${num(w * w + w * d, d)}$ cm.`
        : `$${AT('ABC')} = \\frac{AC \\cdot BD}{2} = \\frac{${num(w * w, 2 * d)} \\cdot ${h}}{2} = ${num(w * w * h, 4 * d)}${cm2}$.`,
    ),
    verify: () => close(dist(B, D), h) && close(dist(D, C), d) && close(dist(A, C), ACn) && close(area(A, B, C), (ACn * h) / 2)
      && close(2 * dist(A, B) + w, (w * w + w * d) / d) && dist(A, D) < dist(A, C),
    fig: draw({ A, B, C, D }, { s: 'A-B-C-A B-D', ra: ['BDC'] }),
  }
}

/** the right triangles (AB, AC, BC) whose bisector from B cuts AC at a whole AD, the sides at most 100 */
const BISECT: [number, number, number, number][] = []
for (const [x, y, z] of TRIPLES.filter(([u, v, w]) => gcd(u, v) === 1 && w <= 100)) {
  const g = (x + z) / gcd(x * y, x + z)
  for (let k = g; k * z <= 100; k += g) BISECT.push([k * x, k * y, k * z, (k * x * y) / (x + z)])
}

/** p. 101, ex. 15: the bisector BD of the right triangle: the bisector theorem, then Pythagoras */
export function bisectorLeg(rng: Rng): Made {
  const [a, b, c, ad] = pick(rng, BISECT)
  const giveBC = rng() < 0.6
  const bd2 = a * a + ad * ad
  const A: Pt = [0, 0], B: Pt = [0, a], C: Pt = [b, 0], D: Pt = [ad, 0]
  return {
    text: `Să se afle lungimea bisectoarei $BD$ a unghiului $ABC$ din $\\triangle ABC$ dreptunghic, $\\angle A = 90^\\circ$, dacă $AB = ${a}$ cm, ${giveBC ? `$BC = ${c}$` : `$AC = ${b}$`} cm, $D \\in [AC]$.`,
    solution: lines(
      giveBC
        ? `Din teorema lui Pitagora: $AC^2 = BC^2 - AB^2 = ${c * c} - ${a * a} = ${b * b}$, deci $AC = ${b}$ cm.`
        : `Din teorema lui Pitagora: $BC^2 = AB^2 + AC^2 = ${a * a} + ${b * b} = ${c * c}$, deci $BC = ${c}$ cm.`,
      `Din teorema bisectoarei: $\\frac{AD}{DC} = \\frac{AB}{BC} = ${frac(a, c)}$, deci $\\frac{AD}{AC} = \\frac{AB}{AB + BC} = ${frac(a, a + c)}$ și $AD = ${frac(a, a + c)} \\cdot ${b} = ${ad}$ cm.`,
      `În $\\triangle BAD$, dreptunghic în $A$: $BD^2 = AB^2 + AD^2 = ${a * a} + ${ad * ad} = ${bd2}$, deci $BD = ${root(bd2)}$ cm.`,
    ),
    verify: () => close(dist(B, C), c) && bisectorOk(A, B, C, D) && close(dist(B, D), sv(sqrtS(bd2))),
    fig: draw({ A, B, C, D }, { s: 'A-B-C-A B-D', ra: ['BAC'] }),
  }
}
/** BD halves the angle ABC */
function bisectorOk(A: Pt, B: Pt, C: Pt, D: Pt): boolean {
  const ang = (p: Pt, q: Pt) => Math.acos(((p[0] - B[0]) * (q[0] - B[0]) + (p[1] - B[1]) * (q[1] - B[1])) / (dist(p, B) * dist(q, B)))
  return Math.abs(ang(A, D) - ang(D, C)) < 1e-9
}

/** p. 101, ex. 19 and 22: the legs from a ratio and a difference, or from the hypotenuse and their gcd: the area */
export function legsFromConditions(rng: Rng): Made {
  if (rng() < 0.6) {
    const [p, q, r] = pick(rng, PRIMITIVE.filter(([, , w]) => w <= 29))
    const k = int(rng, 1, Math.min(8, Math.floor(100 / r))), d = k * (r - q)
    return {
      text: `Să se afle aria triunghiului dreptunghic $ABC$, $\\angle A = 90^\\circ$, dacă raportul catetelor este $${frac(p, q)}$ și ipotenuza este cu ${d} cm mai mare decât cateta cea mai lungă.`,
      solution: lines(
        `Fie $AB = ${p}k$ și $AC = ${q}k$, cu $k > 0$. Din teorema lui Pitagora: $BC^2 = ${p * p}k^2 + ${q * q}k^2 = ${r * r}k^2$, deci $BC = ${r}k$.`,
        `$BC - AC = ${r}k - ${q}k = ${co(r - q)}k = ${d}$, deci $k = ${k}$: $AB = ${p * k}$ cm, $AC = ${q * k}$ cm, $BC = ${r * k}$ cm.`,
        `$${AT('ABC')} = \\frac{AB \\cdot AC}{2} = \\frac{${p * k} \\cdot ${q * k}}{2} = ${num(p * q * k * k, 2)}${cm2}$.`,
      ),
      verify: () => (p * k) ** 2 + (q * k) ** 2 === (r * k) ** 2 && r * k - q * k === d && p * q === p * q,
      noFig: true,
    }
  }
  const [x, y, r] = pick(rng, PRIMITIVE.filter(([, , w]) => [5, 13, 17].includes(w)))
  const g = int(rng, 2, 9)
  return {
    text: `Ipotenuza unui triunghi dreptunghic are ${g * r} cm. Să se afle aria triunghiului dacă lungimile catetelor, în centimetri, sunt numere naturale cu cel mai mare divizor comun ${g}.`,
    solution: lines(
      `Catetele sunt $${g}x$ și $${g}y$, cu $x, y \\in \\mathbb{N}$ prime între ele. Din teorema lui Pitagora: $${g * g}x^2 + ${g * g}y^2 = ${g * g * r * r}$, deci $x^2 + y^2 = ${r * r}$.`,
      `Încercând $x = 1, 2, 3, \\ldots$ (cu $x < y$), singura soluție este $x = ${x}$, $y = ${y}$; catetele au ${g * x} cm și ${g * y} cm.`,
      `Aria este $\\frac{${g * x} \\cdot ${g * y}}{2} = ${num(g * g * x * y, 2)}${cm2}$.`,
    ),
    verify: () => {
      const sols: number[][] = []
      for (let u = 1; u * u * 2 < r * r; u++) {
        const v = Math.round(Math.sqrt(r * r - u * u))
        if (u * u + v * v === r * r && gcd(u, v) === 1) sols.push([u, v])
      }
      return sols.length === 1 && sols[0][0] === x && sols[0][1] === y
    },
    noFig: true,
  }
}

const lcm = (a: number, b: number) => (a * b) / gcd(a, b)

/** p. 102, ex. 24: AC, sin C and tg B; the height AD gives the two right triangles */
export function sinTanAltitude(rng: Rng): Made {
  const T: [number, number, number][] = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25]]
  let t1: [number, number, number], t2: [number, number, number], L: number
  do {
    [t1, t2] = [pick(rng, T), pick(rng, T)]
    L = lcm(t1[0], t2[0]) * int(rng, 1, 3)
  } while (L * t1[2] / t1[0] > 120 || L * t2[2] / t2[0] > 120 || L * (t1[1] / t1[0] + t2[1] / t2[0]) > 150)
  const [p1, q1, r1] = t1, [p2, q2, r2] = t2
  const AD = L, AC = (L * r1) / p1, DC = (L * q1) / p1, BD = (L * q2) / p2, AB = (L * r2) / p2, BC = BD + DC
  const B: Pt = [0, 0], C: Pt = [BC, 0], A: Pt = [BD, AD], D: Pt = [BD, 0]
  return {
    text: `Aflați aria și perimetrul $\\triangle ABC$ cu $AC = ${AC}$ cm, $\\sin C = ${frac(p1, r1)}$, unghiul $C$ ascuțit, și $\\operatorname{tg} B = ${frac(p2, q2)}$.`,
    solution: lines(
      'Unghiurile $B$ și $C$ sunt ascuțite; ducem $AD \\perp BC$, $D \\in [BC]$.',
      `În $\\triangle ADC$, dreptunghic în $D$: $AD = AC \\cdot \\sin C = ${AC} \\cdot ${frac(p1, r1)} = ${AD}$ cm și, din teorema lui Pitagora, $DC^2 = ${AC * AC} - ${AD * AD} = ${DC * DC}$, $DC = ${DC}$ cm.`,
      `În $\\triangle ADB$, dreptunghic în $D$: $\\operatorname{tg} B = \\frac{AD}{BD}$, deci $BD = AD : \\operatorname{tg} B = ${AD} : ${frac(p2, q2)} = ${BD}$ cm, iar $AB^2 = ${AD * AD} + ${BD * BD} = ${AB * AB}$, $AB = ${AB}$ cm.`,
      `$BC = BD + DC = ${BC}$ cm, $${AT('ABC')} = \\frac{BC \\cdot AD}{2} = \\frac{${BC} \\cdot ${AD}}{2} = ${num(BC * AD, 2)}${cm2}$ și $${PT('ABC')} = ${AB} + ${BC} + ${AC} = ${AB + BC + AC}$ cm.`,
    ),
    verify: () => close(dist(A, C), AC) && close(dist(A, B), AB) && close(AD / dist(A, C), p1 / r1) && close(dist(A, D) / dist(B, D), p2 / q2) && close(area(A, B, C), (BC * AD) / 2) && Number.isInteger(DC) && Number.isInteger(BD),
    fig: draw({ A, B, C }, { s: 'A-B-C-A' }),
  }
}

// ───────────────────────────── level 3 ─────────────────────────────

/** p. 101, ex. 10: an obtuse angle at A; the height from C falls outside, on the extension of BA */
export function obtuseTriangle(rng: Rng): Made {
  const [a, b] = pick(rng, [[135, 30], [120, 45], [120, 30]] as [number, number][])
  const c = 180 - a - b, f = 180 - a
  const askArea = rng() < 0.4
  let t = int(rng, 1, 10)
  const solve = (t: number) => {
    const BC = sd(2 * t), CE = mulS(BC, SIN[b]), BE = mulS(BC, COS[b]), AC = divS(CE, SIN[f]), AE = mulS(AC, COS[f])
    return { BC, CE, BE, AC, AE }
  }
  let L = solve(t)
  if (!whole(L.CE, L.BE, L.AC, L.AE)) { t *= 3; L = solve(t) }
  const { BC, CE, BE, AC, AE } = L
  const AB = addExact(ex(BE), ex(AE), -1)
  const P = addExact(AB, ex(AC, BC)), S = mulE(AB, sd(CE[0], 2 * CE[1], CE[2]))
  const B: Pt = [0, 0], A: Pt = [ev(AB), 0], C: Pt = [sv(BE), sv(CE)]
  return {
    text: `${askArea ? 'Aflați aria' : 'Determinați perimetrul'} triunghiului $ABC$ care are $\\angle A = ${a}^\\circ$, $\\angle B = ${b}^\\circ$ și $BC = ${2 * t}$ cm.`,
    solution: lines(
      `$\\angle C = 180^\\circ - ${a}^\\circ - ${b}^\\circ = ${c}^\\circ$. Unghiul $A$ este obtuz, deci înălțimea din $C$, $CE \\perp AB$, are piciorul $E$ pe prelungirea laturii $[BA]$, dincolo de $A$.`,
      `În $\\triangle CEB$, dreptunghic în $E$: $CE = BC \\cdot \\sin B = ${2 * t} \\cdot ${st(SIN[b])} = ${st(CE)}$ cm și $BE = BC \\cdot \\cos B = ${2 * t} \\cdot ${st(COS[b])} = ${st(BE)}$ cm.`,
      `$\\angle CAE = 180^\\circ - ${a}^\\circ = ${f}^\\circ$. În $\\triangle CEA$, dreptunghic în $E$: $AC = CE : \\sin ${f}^\\circ = ${st(CE)} : ${st(SIN[f])} = ${st(AC)}$ cm și $AE = AC \\cdot \\cos ${f}^\\circ = ${st(AE)}$ cm.`,
      `$AB = BE - AE = ${st(BE)} - ${st(AE)}${et(AB) === `${st(BE)} - ${st(AE)}` ? '' : ` = ${et(AB)}`}$ cm.`,
      askArea
        ? `$${AT('ABC')} = \\frac{AB \\cdot CE}{2} = \\frac{(${et(AB)}) \\cdot ${st(CE)}}{2} = ${et(S)}${cm2}$.`
        : `$${PT('ABC')} = AB + AC + BC = ${et(AB)} + ${st(AC)} + ${2 * t} = ${et(P)}$ cm.`,
    ),
    verify: () => {
      const k = (2 * t) / Math.sin(rad(a))
      const [ab, ac] = [k * Math.sin(rad(c)), k * Math.sin(rad(b))]
      return close(ev(AB), ab) && close(dist(A, C), ac) && close(dist(B, C), 2 * t) && close(ev(P), ab + ac + 2 * t) && close(ev(S), area(A, B, C)) && ev(AB) > 0
    },
    fig: draw({ A, B, C }, { s: 'A-B-C-A', ang: ['ABC', 'BAC'] }),
  }
}

/** p. 101, ex. 12: two medians and the side between their vertices make a right triangle at the centroid */
export function mediansRight(rng: Rng): Made {
  const [p, q, r] = pick(rng, TRIPLES.filter(([, , w]) => w <= 25))
  const AC2 = 16 * p * p + 4 * q * q, BC2 = 4 * p * p + 16 * q * q
  const P = ex(sd(2 * r), sqrtS(AC2), sqrtS(BC2))
  // the centroid at the origin
  const G: Pt = [0, 0], A: Pt = [2 * p, 0], B: Pt = [0, 2 * q], C: Pt = [-2 * p, -2 * q]
  const M = mid(B, C), N = mid(A, C)
  return {
    text: `În triunghiul $ABC$ cu $AB = ${2 * r}$ cm se duc medianele $AM = ${3 * p}$ cm și $BN = ${3 * q}$ cm, $M \\in [BC]$, $N \\in [AC]$. a) Arătați că $\\triangle ABG$ este dreptunghic, $BN \\cap AM = \\{G\\}$. b) Aflați perimetrul și aria triunghiului $ABC$.`,
    solution: lines(
      `a) Centrul de greutate $G$ este la două treimi de vârf pe fiecare mediană: $AG = \\frac{2}{3} \\cdot ${3 * p} = ${2 * p}$ cm, $BG = \\frac{2}{3} \\cdot ${3 * q} = ${2 * q}$ cm, iar $GM = ${p}$ cm, $GN = ${q}$ cm.`,
      `$AG^2 + BG^2 = ${4 * p * p} + ${4 * q * q} = ${4 * r * r} = AB^2$, deci, din reciproca teoremei lui Pitagora, $\\triangle ABG$ este dreptunghic în $G$.`,
      `b) $AM \\perp BN$. În $\\triangle AGN$, dreptunghic în $G$: $AN^2 = ${4 * p * p} + ${q * q} = ${4 * p * p + q * q}$, deci $AC = 2 \\cdot AN = ${root(AC2)}$ cm.`,
      `În $\\triangle BGM$, dreptunghic în $G$: $BM^2 = ${4 * q * q} + ${p * p} = ${4 * q * q + p * p}$, deci $BC = 2 \\cdot BM = ${root(BC2)}$ cm.`,
      `$${PT('ABC')} = ${2 * r} + ${root(AC2)} + ${root(BC2)}${et(P) === `${2 * r} + ${root(AC2)} + ${root(BC2)}` ? '' : ` = ${et(P)}`}$ cm.`,
      `$${AT('ABG')} = \\frac{AG \\cdot BG}{2} = ${2 * p * q}${cm2}$, iar medianele împart triunghiul în șase triunghiuri cu arii egale, dintre care $\\triangle ABG$ cuprinde două, deci $${AT('ABC')} = 3 \\cdot ${AT('ABG')} = ${6 * p * q}${cm2}$.`,
    ),
    verify: () => close(dist(A, M), 3 * p) && close(dist(B, N), 3 * q) && close(dist(A, B), 2 * r) && close(dist(A, B) + dist(B, C) + dist(C, A), ev(P)) && close(area(A, B, C), 6 * p * q) && close(G[0], 0),
    noFig: true,
  }
}

/** p. 101, ex. 13: the height of a parallelogram from two sides and a diagonal (Pythagoras twice) */
export function parallelogramHeight(rng: Rng): Made {
  let c: number, x: number, w: number
  do [c, x, w] = [int(rng, 3, 15), int(rng, 1, 12), int(rng, 4, 30)]; while (x >= c || x >= w || w < c / 2 || w > 3 * c || Number.isInteger(Math.sqrt(c * c - x * x)) && rng() < 0.7)
  const h2 = c * c - x * x, ac2 = h2 + (w - x) ** 2
  const B: Pt = [0, 0], C: Pt = [w, 0], A: Pt = [x, Math.sqrt(h2)], D: Pt = [x + w, Math.sqrt(h2)]
  return {
    text: `Fie paralelogramul $ABCD$ în care $AB = ${c}$ cm, $BC = ${w}$ cm, $AC = ${root(ac2)}$ cm. Să se afle lungimea înălțimii paralelogramului corespunzătoare laturii $BC$.`,
    solution: lines(
      `Ducem $AE \\perp BC$, $E \\in BC$, și notăm $BE = x$; atunci $EC = ${w} - x$.`,
      `Din teorema lui Pitagora în $\\triangle AEB$ și în $\\triangle AEC$: $AE^2 = AB^2 - BE^2 = AC^2 - EC^2$, adică $${c * c} - x^2 = ${ac2} - (${w} - x)^2$.`,
      `$${c * c} - x^2 = ${ac2} - ${w * w} + ${2 * w}x - x^2$, deci $${2 * w}x = ${2 * w * x}$ și $x = ${x}$ cm.`,
      `$AE^2 = ${c * c} - ${x * x} = ${h2}$, deci $AE = ${root(h2)}$ cm.`,
    ),
    verify: () => close(dist(A, C) ** 2, ac2) && close(dist(A, B), c) && close(area(A, B, C, D) / w, sv(sqrtS(h2))) && c * c - ac2 + w * w === 2 * w * x,
    fig: draw({ A, B, C, D }, { s: 'A-B-C-D-A A-C' }),
  }
}

/** p. 101, ex. 18: the right trapezoid with ∡D = 45°; the height AE of the triangle ABD */
export function rightTrapezoidHeight(rng: Rng): Made {
  const equal = rng() < 0.5
  let a: number, b: number
  do [a, b] = equal ? [int(rng, 2, 40), 0] : [int(rng, 2, 20), int(rng, 2, 20)]; while (!equal && a === b)
  if (equal) b = a
  const bd2 = (a + b) ** 2 + b * b, BD = sqrtS(bd2), AE = divS(sd(a * b), BD)
  const B: Pt = [0, 0], A: Pt = [a, 0], C: Pt = [0, -b], D: Pt = [a + b, -b], E = foot(A, B, D)
  return {
    text: `În trapezul $ABCD$, $AB \\parallel CD$, dreptunghic în $\\angle B$ și $\\angle C$, se știe că ${equal ? `$AB = BC = ${a}$ cm` : `$AB = ${a}$ cm, $BC = ${b}$ cm`} și $\\angle D = 45^\\circ$. Să se afle lungimea înălțimii $AE$ a triunghiului $ABD$, $E \\in [BD]$.`,
    solution: lines(
      `Ducem $AF \\perp CD$, $F \\in CD$: $ABCF$ este dreptunghi, deci $CF = AB = ${a}$ cm și $AF = BC = ${b}$ cm.`,
      `În $\\triangle AFD$, dreptunghic în $F$, cu $\\angle D = 45^\\circ$: $FD = AF = ${b}$ cm, deci $CD = ${a} + ${b} = ${a + b}$ cm.`,
      `În $\\triangle BCD$, dreptunghic în $C$: $BD^2 = BC^2 + CD^2 = ${b * b} + ${(a + b) ** 2} = ${bd2}$, deci $BD = ${st(BD)}$ cm.`,
      `$${AT('ABD')} = \\frac{AB \\cdot BC}{2} = \\frac{BD \\cdot AE}{2}$, deci $AE = \\frac{AB \\cdot BC}{BD} = \\frac{${a * b}}{${st(BD)}} = ${st(AE)}$ cm.`,
    ),
    verify: () => close(dist(A, E), sv(AE)) && close(Math.atan2(A[1] - D[1], D[0] - A[0]), rad(45)) && dist(B, E) < dist(B, D),
    fig: draw({ A, B, C, D, E }, { s: 'A-B-C-D-A B-D A-E', ra: ['ABC', 'BCD', 'AEB'], ang: ['ADC'], l: { E: 'sw' } }),
  }
}

/** p. 102, ex. 20: the bisector of the right angle; the square cut off by the perpendiculars from its foot */
export function rightBisector(rng: Rng): Made {
  const steps = (ab: string, ac: string, x: string, ad: string) => [
    'Fie $AD$ bisectoarea, $D \\in BC$, și $DE \\perp AB$, $DF \\perp AC$. $D$ este pe bisectoare, deci $DE = DF$; $AEDF$ este pătrat, cu latura $x$, iar $AD = x\\sqrt{2}$.',
    `$${AT('ABC')} = ${AT('ABD')} + ${AT('ADC')}$: $\\frac{AB \\cdot AC}{2} = \\frac{AB \\cdot x}{2} + \\frac{AC \\cdot x}{2}$, deci $x = \\frac{AB \\cdot AC}{AB + AC} = \\frac{${ab} \\cdot ${ac}}{${ab} + ${ac}} = ${x}$ cm.`,
    `$AD = x\\sqrt{2} = ${ad}$ cm.`,
  ]
  if (rng() < 0.5) {
    // an angle of 30° and the hypotenuse 4t: the legs 2t and 2t√3
    const t = int(rng, 1, 12), at = pick(rng, ['B', 'C'])
    const [AB, AC] = at === 'B' ? [sd(2 * t, 1, 3), sd(2 * t)] : [sd(2 * t), sd(2 * t, 1, 3)]
    const X = ex(sd(3 * t), sd(-t, 1, 3)), AD = ex(sd(3 * t, 1, 2), sd(-t, 1, 6))
    const A: Pt = [0, 0], B: Pt = [0, sv(AB)], C: Pt = [sv(AC), 0], D = meetBis(B, C)
    const [short, long] = at === 'B' ? ['AC', 'AB'] : ['AB', 'AC']
    return {
      text: `Să se calculeze lungimea bisectoarei unghiului de $90^\\circ$ în triunghiul $ABC$, dreptunghic în $A$, cu $\\angle ${at} = 30^\\circ$ și ipotenuza $BC = ${4 * t}$ cm.`,
      solution: lines(
        `Cateta opusă unghiului de $30^\\circ$ este jumătate din ipotenuză: $${short} = ${2 * t}$ cm; $${long} = BC \\cdot \\cos ${at} = ${4 * t} \\cdot \\frac{\\sqrt{3}}{2} = ${surd(2 * t, 1, 3)}$ cm.`,
        ...steps(st(AB), st(AC), `\\frac{${surd(2 * t, 1, 3)}}{1 + \\sqrt{3}}`, `\\frac{${surd(2 * t, 1, 6)}}{1 + \\sqrt{3}}`),
        `Amplificând cu $\\sqrt{3} - 1$: $x = \\frac{${surd(2 * t, 1, 3)}(\\sqrt{3} - 1)}{2} = ${et(X)}$ cm și $AD = ${et(AD)}$ cm.`,
      ),
      verify: () => close(dist(A, D), ev(AD)) && close(dist(B, C), 4 * t) && close(ev(X) * Math.SQRT2, ev(AD)),
      fig: draw({ A, B, C, D }, { s: 'A-B-C-A A-D', ra: ['BAC'], ang: [at === 'B' ? 'ABC' : 'ACB'] }),
    }
  }
  let a: number, b: number
  do [a, b] = [int(rng, 2, 20), int(rng, 2, 20)]; while (a === b || Math.max(a, b) > 3 * Math.min(a, b))
  const x = frac(a * b, a + b), AD = sd(a * b, a + b, 2)
  const A: Pt = [0, 0], B: Pt = [0, a], C: Pt = [b, 0], D = meetBis(B, C)
  return {
    text: `Să se calculeze lungimea bisectoarei unghiului drept al triunghiului $ABC$, dreptunghic în $A$, cu $AB = ${a}$ cm și $AC = ${b}$ cm.`,
    solution: lines(...steps(`${a}`, `${b}`, x, st(AD))),
    verify: () => close(dist(A, D), sv(AD)),
    fig: draw({ A, B, C, D }, { s: 'A-B-C-A A-D', ra: ['BAC'] }),
  }
}
/** the foot on BC of the bisector of the right angle at the origin (B on the y axis, C on the x axis) */
function meetBis(B: Pt, C: Pt): Pt {
  const x = (B[1] * C[0]) / (B[1] + C[0])
  return [x, x]
}

/** p. 102, ex. 21: the perpendicular bisector of AC meets BC at the foot M of the median: the angle A is right */
export function medianSine(rng: Rng): Made {
  let p: number, r: number, u: number
  do [p, r, u] = [int(rng, 1, 6), int(rng, 2, 7), int(rng, 1, 8)]; while (p >= r || gcd(p, r) !== 1 || (u * r) % 2 !== 0 || u * r / 2 < 3)
  const m = (u * r) / 2, AC = u * p, AB = sd(u, 1, r * r - p * p), S = sd(AB[0] * AC, 2 * AB[1], AB[2])
  return {
    text: `Să se afle natura triunghiului $ABC$ în care mediatoarea laturii $AC$, mediana corespunzătoare laturii $BC$ și latura $[BC]$ sunt concurente. Dacă lungimea medianei este de ${m} cm și $\\sin(\\angle BAM) = ${frac(p, r)}$, să se afle aria $\\triangle ABC$, $M$ fiind piciorul medianei.`,
    solution: lines(
      'Mediana $AM$ taie latura $[BC]$ în $M$, deci punctul comun este $M$: el este pe mediatoarea lui $AC$, adică $MA = MC$. Cum $MB = MC$, mediana $AM$ este jumătate din $BC$, deci $\\triangle ABC$ este dreptunghic în $A$.',
      `$BC = 2 \\cdot AM = ${2 * m}$ cm. $MA = MB$, deci $\\angle ABM = \\angle BAM$ și $\\sin B = ${frac(p, r)}$.`,
      `$AC = BC \\cdot \\sin B = ${2 * m} \\cdot ${frac(p, r)} = ${AC}$ cm; din teorema lui Pitagora, $AB^2 = ${4 * m * m} - ${AC * AC} = ${4 * m * m - AC * AC}$, deci $AB = ${st(AB)}$ cm.`,
      `$${AT('ABC')} = \\frac{AB \\cdot AC}{2} = \\frac{${st(AB)} \\cdot ${AC}}{2} = ${st(S)}${cm2}$.`,
    ),
    verify: () => {
      // A at the origin, the legs on the axes; M the midpoint of BC
      const A: Pt = [0, 0], B: Pt = [0, sv(AB)], C: Pt = [AC, 0], M = mid(B, C)
      const ang = Math.acos((M[1] * B[1]) / (dist(A, M) * dist(A, B)))
      return close(dist(A, M), m) && close(Math.sin(ang), p / r) && close(dist(M, A), dist(M, C)) && close(area(A, B, C), sv(S))
    },
    noFig: true,
  }
}

/** p. 102, ex. 25: the perpendicular bisector of BC, the height from B and AC concurrent: ∡C = 45° */
export function concurrentAltitude(rng: Rng): Made {
  const a = pick(rng, [30, 60]), t = int(rng, 1, 8)
  // the height BD = h; h² even for 30°, the area k(√3 + 1) or k(3 + √3)
  const h = a === 30 ? pick(rng, [sd(2 * t), sd(t, 1, 2), sd(2 * t, 1, 3)]) : pick(rng, [sd(2 * t, 1, 3), sd(t, 1, 6)])
  const h2 = sv(h) ** 2
  const H2 = Math.round(h2)
  const AB = divS(h, SIN[a]), AD = mulS(h, divS(COS[a], SIN[a])), BC = mulS(h, sd(1, 1, 2))
  const AC = ex(AD, h), P = addExact(ex(AB, BC), AC), S = mulE(AC, sd(h[0], 2 * h[1], h[2]))
  const areaTex = a === 30 ? `${co(H2 / 2)}(\\sqrt{3} + 1)` : `${frac(H2, 6) === '1' ? '' : frac(H2, 6)}(3 + \\sqrt{3})`
  return {
    text: `Se știe că în $\\triangle ABC$ mediatoarea laturii $BC$, înălțimea din $B$ și latura $AC$ sunt concurente. Dacă $\\angle A = ${a}^\\circ$ și aria triunghiului este de $${areaTex}${cm2}$, aflați perimetrul triunghiului.`,
    solution: lines(
      'Fie $BD \\perp AC$, $D \\in AC$, înălțimea din $B$. Punctul comun este $D$: el este pe mediatoarea lui $BC$, deci $DB = DC$, iar $\\triangle BDC$ este dreptunghic isoscel: $\\angle C = 45^\\circ$.',
      `Notăm $BD = DC = h$. În $\\triangle ADB$, dreptunghic în $D$: $AD = \\frac{h}{\\operatorname{tg} ${a}^\\circ} = ${a === 30 ? 'h\\sqrt{3}' : '\\frac{h\\sqrt{3}}{3}'}$ și $AB = \\frac{h}{\\sin ${a}^\\circ} = ${a === 30 ? '2h' : '\\frac{2h\\sqrt{3}}{3}'}$.`,
      a === 30
        ? `$${AT('ABC')} = \\frac{AC \\cdot BD}{2} = \\frac{(h\\sqrt{3} + h) \\cdot h}{2} = \\frac{h^2(\\sqrt{3} + 1)}{2}$, deci $h^2 = ${H2}$ și $h = ${st(h)}$ cm.`
        : `$${AT('ABC')} = \\frac{AC \\cdot BD}{2} = \\frac{\\left(\\frac{h\\sqrt{3}}{3} + h\\right) \\cdot h}{2} = \\frac{h^2(3 + \\sqrt{3})}{6}$, deci $h^2 = ${H2}$ și $h = ${st(h)}$ cm.`,
      `$AB = ${st(AB)}$ cm, $AC = AD + DC = ${eq(`${st(AD)} + ${st(h)}`, et(AC))}$ cm, iar $BC = h\\sqrt{2} = ${st(BC)}$ cm.`,
      `$${PT('ABC')} = ${st(AB)} + ${et(AC)} + ${st(BC)} = ${et(P)}$ cm.`,
    ),
    verify: () => {
      const A: Pt = [0, 0], D: Pt = [sv(AD), 0], B: Pt = [sv(AD), sv(h)], C: Pt = [sv(AD) + sv(h), 0]
      const S0 = a === 30 ? (H2 / 2) * (Math.sqrt(3) + 1) : (H2 / 6) * (3 + Math.sqrt(3))
      return close(Math.atan2(B[1], B[0]), rad(a)) && close(dist(D, B), dist(D, C)) && close(area(A, B, C), S0) && close(ev(S), S0)
        && close(dist(A, B) + dist(B, C) + dist(A, C), ev(P)) && close(h2, H2) && H2 % 2 === 0
    },
    noFig: true,
  }
}

/** p. 102, ex. 27 (fig. 2): the square house EFGB on the right triangle ABC; the distance from F to AC */
export function houseOnLot(rng: Rng): Made {
  let x: number, y: number, z: number, s: number
  do {
    [x, y, z] = pick(rng, TRIPLES.filter(([, , w]) => w >= 25 && w <= 100))
    s = int(rng, 2, 15)
  } while (s * (x + y) >= 0.7 * x * y)
  // AB = x (vertical), BC = y
  const tot = (x * y) / 2, aef = ((x - s) * s) / 2, fgc = ((y - s) * s) / 2, afc = tot - aef - fgc - s * s
  const B: Pt = [0, 0], A: Pt = [0, x], C: Pt = [y, 0], E: Pt = [0, s], F: Pt = [s, s], G: Pt = [s, 0], M = foot(F, A, C)
  return {
    text: `Triunghiul $ABC$, dreptunghic în $B$, reprezintă un teren, iar pătratul $EFGB$, $E \\in AB$, $G \\in BC$, este o casă pe acest teren. Știind că $AB = ${x}$ m, $BC = ${y}$ m și $BG = ${s}$ m, calculați lungimea celui mai scurt traseu de la $F$ la strada $AC$, necesar amplasării utilităților casei (apă, gaze, curent).`,
    solution: lines(
      `Cel mai scurt traseu este perpendiculara $FM \\perp AC$, $M \\in AC$. Din teorema lui Pitagora, $AC^2 = ${x * x} + ${y * y} = ${z * z}$, deci $AC = ${z}$ m.`,
      `$AE = ${x} - ${s} = ${x - s}$ m și $GC = ${y} - ${s} = ${y - s}$ m.`,
      `$${AT('AFC')} = ${AT('ABC')} - ${AT('AEF')} - ${AT('FGC')} - \\mathcal{A}_{EFGB} = ${num(x * y, 2)} - ${num((x - s) * s, 2)} - ${num((y - s) * s, 2)} - ${s * s} = ${num(2 * afc, 2)}${m2}$.`,
      `$${AT('AFC')} = \\frac{FM \\cdot AC}{2}$, deci $FM = \\frac{2 \\cdot ${num(2 * afc, 2)}}{${z}} = ${num(2 * afc, z)}$ m.`,
    ),
    verify: () => close(dist(F, M), (2 * afc) / z) && close(area(A, F, C), afc) && M[0] > 0 && M[1] > 0,
    fig: draw({ A, B, C, E, F, G }, { s: 'A-B-C-A E-F-G', l: { E: 'w', G: 's' } }),
  }
}

/** p. 102, ex. 29 (fig. 4): the square vegetable garden cut by T, E, M; the areas and the distance from T to ME */
export function garden(rng: Rng): Made {
  let L: number, w: number, z: number, md: number, b: number, d: number
  let A: Pt, B: Pt, C: Pt, D: Pt, T: Pt, E: Pt, M: Pt, Fo: Pt
  do {
    const tr = pick(rng, TRIPLES.filter(([u, v]) => u >= 8 && u <= 30 && v < u - 1))
    ;[L, w, z] = tr
    md = int(rng, 1, L - w - 1)
    b = int(rng, 2, L - 2)
    A = [0, L]; B = [L, L]; C = [L, 0]; D = [0, 0]
    T = [L - b, L]; M = [0, md]; E = [L, md + w]
    Fo = foot(T, M, E)
    d = 0
  } while (Fo[0] <= 1e-9 || Fo[0] >= L - 1e-9)
  const ec = md + w, am = L - md, be = L - ec
  const rosii = ((L - b) * am) / 2, ardei = (b * be) / 2, cartofi = ((md + ec) * L) / 2, vinete = L * L - rosii - ardei - cartofi
  d = (2 * vinete) / z
  const c3 = (...q: Pt[]): Pt => [q.reduce((s, p) => s + p[0], 0) / q.length, q.reduce((s, p) => s + p[1], 0) / q.length]
  return {
    text: `O grădină de legume are forma unui pătrat $ABCD$ cu latura de ${L} m. Punctele $T \\in AB$, $E \\in BC$, $M \\in AD$ o împart în parcele: $\\triangle ATM$ cu roșii, $\\triangle TBE$ cu ardei, $\\triangle TEM$ cu vinete și $MECD$ cu cartofi. Dacă $AM = ${am}$ m, $EC = ${ec}$ m și $TB = ${b}$ m, aflați: a) aria cultivată cu fiecare fel de legumă; b) lungimea drumului cel mai scurt de la $T$ la $ME$.`,
    solution: lines(
      `a) $AT = ${L} - ${b} = ${L - b}$ m, $MD = ${L} - ${am} = ${md}$ m, $BE = ${L} - ${ec} = ${be}$ m.`,
      `Roșii: $${AT('ATM')} = \\frac{${L - b} \\cdot ${am}}{2} = ${num(2 * rosii, 2)}${m2}$; ardei: $${AT('TBE')} = \\frac{${b} \\cdot ${be}}{2} = ${num(2 * ardei, 2)}${m2}$; cartofi: $\\mathcal{A}_{MECD} = \\frac{(${md} + ${ec}) \\cdot ${L}}{2} = ${num(2 * cartofi, 2)}${m2}$ (trapez dreptunghic).`,
      `Vinete: $${AT('TEM')} = ${L * L} - ${num(2 * rosii, 2)} - ${num(2 * ardei, 2)} - ${num(2 * cartofi, 2)} = ${num(2 * vinete, 2)}${m2}$.`,
      `b) Drumul cel mai scurt este perpendiculara din $T$ pe $ME$. Ducem $MN \\perp BC$, $N \\in BC$: $MN = ${L}$ m, $NE = ${ec} - ${md} = ${w}$ m și, din teorema lui Pitagora, $ME^2 = ${L * L} + ${w * w} = ${z * z}$, $ME = ${z}$ m.`,
      `$${AT('TEM')} = \\frac{ME \\cdot d}{2}$, deci $d = \\frac{2 \\cdot ${num(2 * vinete, 2)}}{${z}} = ${num(2 * vinete, z)}$ m.`,
    ),
    verify: () => close(area(T, E, M), vinete) && close(dist(T, Fo), d) && close(dist(M, E), z) && vinete > 0 && close(area(A, T, M) + area(T, B, E) + area(M, E, C, D) + area(T, E, M), L * L),
    fig: draw({ A, B, C, D, T, E, M }, {
      s: 'A-B-C-D-A T-E-M-T',
      t: [
        { at: c3(A, T, M), s: 'roșii', size: 9 }, { at: c3(T, B, E), s: 'ardei', size: 9 },
        { at: c3(T, E, M), s: 'vinete', size: 9 }, { at: c3(M, E, C, D), s: 'cartofi', size: 9 },
      ],
    }),
  }
}

export const KINDS: GradeKind[] = [
  {
    id: 'vii-right-triangle-solve', label: 'Rezolvarea triunghiului dreptunghic; aplicații practice', topic: 'Geometrie',
    forms: {
      1: [medianToLeg, medianAngle, specialAreas, altitudeAngle, isoscelesRight],
      2: [fromCosine, fromTangent, twoAnglesSide, parallelogramRhombus, isoscelesAltitude, bisectorLeg, legsFromConditions, sinTanAltitude],
      3: [obtuseTriangle, mediansRight, parallelogramHeight, rightTrapezoidHeight, rightBisector, medianSine, concurrentAltitude, houseOnLot, garden],
    },
  },
]
